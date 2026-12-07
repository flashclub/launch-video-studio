#!/usr/bin/env python3
"""Automated Delivery QA Gate for Launch Video Studio.

Enforces hard engineering checks before any MP4 is delivered:
1. Stale-hold detector (pixel-diff every 0.25s):
   - Non-outro static hold > 1.5s -> FAIL (prevents 3-4s sluggish pauses)
   - Outro trailing static hold > 0.5s -> FAIL (user rule: crisp <=0.5s tail)
2. Settled 1080p keyframe extractor:
   - Uses storyboard.json (or evenly spaced fallback) to extract 80% settled 1080p frames
     plus a 1fps contact sheet for visual alignment QA.
3. Full-duration BGM continuity & laptop-speaker audibility check:
   - Computes 200ms RMS loudness envelope across 100% of video duration.
   - Fails if audio drops to silence (< -48 dBFS) anywhere before (duration - 0.5s)
     or suffers an abrupt mid-video cliff (> 18 dB drop across 100ms before duration - 0.6s).
   - Verifies 120Hz-4000Hz (laptop/phone speaker band) carries energy in the final 2s
     so audio never relies on inaudible 50Hz sub-bass alone.
4. Storyboard continuity check (when --storyboard is supplied):
   - Checks adjacent match-cut / push-in shots so scale never jumps backwards.
"""
import argparse
import json
import math
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np

FFMPEG = os.environ.get("FFMPEG_BIN") or shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
FFPROBE = os.environ.get("FFPROBE_BIN") or shutil.which("ffprobe") or "/opt/homebrew/bin/ffprobe"


def probe_video(mp4_path: Path) -> Dict[str, Any]:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", str(mp4_path)],
        capture_output=True, text=True, check=True,
    )
    data = json.loads(r.stdout)
    v = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), {})
    a = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    dur = float(data.get("format", {}).get("duration") or v.get("duration") or 0.0)
    return {
        "duration_sec": round(dur, 3),
        "width": int(v.get("width") or 0),
        "height": int(v.get("height") or 0),
        "video_codec": v.get("codec_name"),
        "has_audio": a is not None,
        "audio_codec": a.get("codec_name") if a else None,
        "size_mb": round(mp4_path.stat().st_size / (1024 * 1024), 2),
    }


def check_stale_holds(
    mp4_path: Path,
    duration: float,
    max_non_outro_hold: float = 1.5,
    max_outro_hold: float = 0.5,
) -> Dict[str, Any]:
    """Sample 4fps (every 0.25s) grayscale 160x90 frames and detect static runs."""
    fps = 4.0
    w, h = 160, 90
    cmd = [
        FFMPEG, "-hide_banner", "-loglevel", "error",
        "-i", str(mp4_path),
        "-vf", f"fps={fps},scale={w}:{h},format=gray",
        "-f", "rawvideo", "-pix_fmt", "gray", "pipe:1",
    ]
    r = subprocess.run(cmd, capture_output=True, check=True)
    frame_bytes = w * h
    n = len(r.stdout) // frame_bytes
    if n < 2:
        return {"ok": False, "reason": "Too few frames decoded", "holds": []}

    frames = np.frombuffer(r.stdout[: n * frame_bytes], dtype=np.uint8).reshape(n, h, w).astype(np.float32)
    diffs = np.mean(np.abs(np.diff(frames, axis=0)), axis=(1, 2))

    # Threshold: mean pixel diff < 0.35 (out of 255) indicates virtually static frame
    static_thresh = 0.35
    holds: List[Dict[str, Any]] = []
    run_start: Optional[int] = None
    for i, d in enumerate(diffs):
        if d < static_thresh:
            if run_start is None:
                run_start = i
        else:
            if run_start is not None:
                span_sec = (i - run_start) / fps
                if span_sec >= 0.5:
                    holds.append({
                        "start_sec": round(run_start / fps, 2),
                        "end_sec": round(i / fps, 2),
                        "duration_sec": round(span_sec, 2),
                        "is_outro_tail": False,
                    })
                run_start = None
    if run_start is not None:
        span_sec = (len(diffs) - run_start) / fps
        holds.append({
            "start_sec": round(run_start / fps, 2),
            "end_sec": round(len(diffs) / fps, 2),
            "duration_sec": round(span_sec, 2),
            "is_outro_tail": True,
        })

    violations = []
    for h_item in holds:
        limit = max_outro_hold if h_item["is_outro_tail"] else max_non_outro_hold
        if h_item["duration_sec"] > limit:
            tag = "OUTRO_STALE_HOLD" if h_item["is_outro_tail"] else "STALE_HOLD"
            violations.append(
                f"{tag}: {h_item['start_sec']}s-{h_item['end_sec']}s ({h_item['duration_sec']}s > {limit}s limit)"
            )

    return {
        "ok": len(violations) == 0,
        "max_non_outro_hold_limit_sec": max_non_outro_hold,
        "max_outro_hold_limit_sec": max_outro_hold,
        "holds_detected": holds,
        "violations": violations,
    }


def check_audio_continuity(mp4_path: Path, duration: float) -> Dict[str, Any]:
    """Decode mono 16kHz float32 PCM and check full-duration BGM continuity, cliffs, and speaker band."""
    sr = 16000
    cmd = [
        FFMPEG, "-hide_banner", "-loglevel", "error",
        "-i", str(mp4_path),
        "-vn", "-ac", "1", "-ar", str(sr),
        "-f", "f32le", "pipe:1",
    ]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0 or len(r.stdout) < sr * 4:
        return {"ok": False, "violations": ["MISSING_OR_EMPTY_AUDIO_TRACK"]}

    y = np.frombuffer(r.stdout, dtype=np.float32)
    actual_dur = len(y) / sr
    # 100ms hop, 200ms window RMS dBFS
    win = int(0.20 * sr)
    hop = int(0.10 * sr)
    rms_db = []
    times = []
    for start in range(0, max(1, len(y) - win), hop):
        seg = y[start : start + win]
        rms = float(np.sqrt(np.mean(seg * seg) + 1e-12))
        db = 20.0 * math.log10(max(rms, 1e-6))
        rms_db.append(db)
        times.append(round((start + win * 0.5) / sr, 2))

    violations = []

    # 1. BGM must run continuously through (duration - 0.5s): no dead silence (< -48 dBFS) in [0.4s, duration - 0.5s]
    silent_spans = []
    s_start = None
    for t, db in zip(times, rms_db):
        if 0.4 <= t <= max(0.5, actual_dur - 0.55):
            if db < -48.0:
                if s_start is None:
                    s_start = t
            else:
                if s_start is not None:
                    if t - s_start >= 0.3:
                        silent_spans.append((s_start, t))
                    s_start = None
    if s_start is not None and (actual_dur - 0.55 - s_start) >= 0.25:
        silent_spans.append((s_start, round(actual_dur - 0.55, 2)))
    for a, b in silent_spans:
        violations.append(
            f"BGM_DROPPED_EARLY_OR_SILENCE: silent audio (< -48 dBFS) at {a}s-{b}s (BGM must span 100% of video)"
        )

    # 2. Abrupt mid-video loudness cliff (> 18 dB drop across 100ms before final 0.6s fade-out)
    cliffs = []
    for i in range(1, len(rms_db)):
        t = times[i]
        if 0.4 <= t <= max(0.5, actual_dur - 0.6):
            drop = rms_db[i - 1] - rms_db[i]
            if drop > 18.0 and rms_db[i] < -32.0:
                cliffs.append((t, round(drop, 1)))
    if cliffs:
        t0, d0 = cliffs[0]
        violations.append(
            f"AUDIO_CLIFF: abrupt {d0} dB loudness drop at {t0}s (use smooth continuous BGM, never abrupt cut)"
        )

    # 3. Laptop/phone speaker band (120Hz-4000Hz) audibility in the final 2.0s (excluding last 0.35s fade)
    tail_s = max(0, int((actual_dur - 2.0) * sr))
    tail_e = max(tail_s + 512, int((actual_dur - 0.35) * sr))
    tail = y[tail_s:tail_e]
    spec = np.abs(np.fft.rfft(tail))
    freqs = np.fft.rfftfreq(len(tail), d=1.0 / sr)
    total_e = float(np.sum(spec * spec) + 1e-12)
    mid_mask = (freqs >= 120.0) & (freqs <= 4000.0)
    mid_ratio = float(np.sum(spec[mid_mask] ** 2) / total_e)
    tail_rms_db = 20.0 * math.log10(max(float(np.sqrt(np.mean(tail * tail) + 1e-12)), 1e-6))
    if tail_rms_db < -42.0 or mid_ratio < 0.25:
        violations.append(
            f"WEAK_SPEAKER_TAIL: final 2s tail_db={tail_rms_db:.1f} dBFS, 120-4000Hz ratio={mid_ratio:.2f} (inaudible on laptop speakers)"
        )

    return {
        "ok": len(violations) == 0,
        "audio_duration_sec": round(actual_dur, 2),
        "tail_2s_rms_db": round(tail_rms_db, 1),
        "tail_speaker_band_ratio": round(mid_ratio, 3),
        "violations": violations,
    }


def check_storyboard_continuity(storyboard_path: Path) -> Dict[str, Any]:
    """Check adjacent push-in / match-cut shots do not reset scale backwards."""
    if not storyboard_path.exists():
        return {"ok": True, "skipped": True, "violations": []}
    sb = json.loads(storyboard_path.read_text())
    shots = sb.get("shots") or []
    violations = []
    for i in range(1, len(shots)):
        prev = shots[i - 1]
        curr = shots[i]
        cont_txt = json.dumps(curr.get("continuity") or curr.get("transition_in") or "").lower()
        if any(k in cont_txt for k in ("push", "match", "zoom", "converg", "推镜", "承接")):
            p_end = prev.get("scale_end")
            c_start = curr.get("scale_start")
            if isinstance(p_end, (int, float)) and isinstance(c_start, (int, float)) and c_start < p_end - 0.05:
                violations.append(
                    f"SCALE_BACKWARDS_RESET: Shot {curr.get('shot_id', i+1)} scale_start={c_start} < prev scale_end={p_end}"
                )
    return {"ok": len(violations) == 0, "violations": violations}


def check_web_playback_compat(mp4_path: Path) -> Dict[str, Any]:
    """Verify MP4 is 100% playable on Telegram Web, Safari, Chrome & iOS progressive streaming.

    Guards against Homebrew FFmpeg 8 (`Lavf62`) `-c:a aac` writing a 5-byte `esds`
    AudioSpecificConfig (`1190 56e5 00`, `ext obj 5 / ext sample rate 0`) which triggers
    `MediaError` code 3/4 ("Unfortunately, this video can't be played on Telegram Web").
    """
    import struct

    violations: List[str] = []
    # 1. Verify moov comes before mdat (+faststart)
    moov_pos = None
    mdat_pos = None
    with open(mp4_path, "rb") as f:
        total = f.seek(0, 2)
        f.seek(0)
        while f.tell() + 8 <= total:
            pos = f.tell()
            sz, typ = struct.unpack(">I4s", f.read(8))
            if sz == 1:
                sz = struct.unpack(">Q", f.read(8))[0]
            if typ == b"moov" and moov_pos is None:
                moov_pos = pos
            elif typ == b"mdat" and mdat_pos is None:
                mdat_pos = pos
            if sz <= 0:
                break
            f.seek(pos + sz)
    faststart_ok = moov_pos is not None and (mdat_pos is None or moov_pos < mdat_pos)
    if not faststart_ok:
        violations.append(f"MOOV_NOT_FASTSTART: moov_pos={moov_pos}, mdat_pos={mdat_pos}")

    # 2. Check stream codecs, pixel format, and AAC AudioSpecificConfig length
    raw = subprocess.check_output([
        FFPROBE, "-v", "error", "-show_streams", "-of", "json", str(mp4_path)
    ]).decode()
    streams = json.loads(raw).get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    pix_fmt = v_stream.get("pix_fmt") if v_stream else None
    v_codec = v_stream.get("codec_name") if v_stream else None
    a_codec = a_stream.get("codec_name") if a_stream else None
    a_extra = int(a_stream.get("extradata_size") or 0) if a_stream else 0

    if v_codec != "h264":
        violations.append(f"WEB_UNSAFE_VIDEO_CODEC: {v_codec} (expected h264)")
    if pix_fmt != "yuv420p":
        violations.append(f"WEB_UNSAFE_PIX_FMT: {pix_fmt} (expected yuv420p)")
    if a_stream and a_codec == "aac" and platform.system() == "Darwin" and a_extra != 2:
        violations.append(
            f"TELEGRAM_WEB_UNSAFE_AAC_ESDS: extradata_size={a_extra} (expected 2-byte AAC-LC via `-c:a aac_at`; "
            "FFmpeg 8 `-c:a aac` writes 5-byte ext obj 5 SBR header that breaks Telegram Web playback)"
        )

    return {
        "ok": len(violations) == 0,
        "faststart_moov_before_mdat": faststart_ok,
        "video_codec": v_codec,
        "pix_fmt": pix_fmt,
        "audio_codec": a_codec,
        "audio_extradata_size": a_extra,
        "violations": violations,
    }


def compute_contact_sheet_grid(duration: float, cols: int = 5) -> tuple[int, int]:
    """Compute (cols, rows) large enough for 1fps frames of any video duration (avoiding ffmpeg >25f tile crash)."""
    total_frames = max(1, int(math.ceil(max(1.0, float(duration)) + 1.0)))
    rows = max(1, int(math.ceil(total_frames / cols)))
    return cols, rows


def extract_qa_visuals(
    mp4_path: Path,
    out_dir: Path,
    duration: float,
    storyboard_path: Optional[Path],
    is_portrait: bool = False,
) -> Dict[str, Any]:
    out_dir.mkdir(parents=True, exist_ok=True)
    sheet_1fps = out_dir / f"{mp4_path.stem}-1fps.png"
    cols, rows = compute_contact_sheet_grid(duration, cols=7 if is_portrait else 5)
    tile_scale = "270:480" if is_portrait else "480:270"
    subprocess.run(
        [
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(mp4_path),
            "-vf", f"fps=1,scale={tile_scale},tile={cols}x{rows}",
            "-frames:v", "1",
            str(sheet_1fps),
        ],
        check=True,
    )

    # Extract 80% settled 1080p frames for each shot
    sample_times: List[float] = []
    if storyboard_path and storyboard_path.exists():
        sb = json.loads(storyboard_path.read_text())
        cursor = 0.0
        for sh in sb.get("shots") or []:
            d = float(sh.get("duration_sec") or 0.0)
            if d > 0:
                sample_times.append(min(duration - 0.05, cursor + d * 0.80))
                cursor += d
    if not sample_times:
        n_pts = min(8, max(3, int(round(duration / 3.0))))
        sample_times = [round(duration * (i + 0.8) / n_pts, 2) for i in range(n_pts)]

    settled_files = []
    for idx, ts in enumerate(sample_times[:12], 1):
        fp = out_dir / f"{mp4_path.stem}-settled-{idx:02d}-{ts:.1f}s.png"
        subprocess.run(
            [
                FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
                "-ss", f"{max(0.0, ts):.3f}", "-i", str(mp4_path),
                "-frames:v", "1", str(fp),
            ],
            check=True,
        )
        settled_files.append(str(fp))

    return {"sheet_1fps": str(sheet_1fps), "settled_1080p_frames": settled_files}


def check_weapon_plan_compliance(mp4_path: Path, explicit_plan: Optional[Path] = None) -> Dict[str, Any]:
    """Verify rendered project obeys deterministic weapon_routing_plan in visual-match-plan.json."""
    studio_root = Path(__file__).resolve().parent.parent
    slug = mp4_path.stem
    plan_path = explicit_plan
    if plan_path is None:
        cand = studio_root / "projects" / slug / "visual-match-plan.json"
        if cand.exists():
            plan_path = cand
    if plan_path is None or not plan_path.exists():
        return {"ok": True, "checked": False, "plan_path": None, "violations": []}

    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    mods = ((plan.get("weapon_routing_plan") or {}).get("modalities")) or {}
    if not mods:
        return {"ok": True, "checked": False, "plan_path": str(plan_path), "violations": []}

    tsx_dir = studio_root / "remotion" / "projects" / slug
    tsx_blob = ""
    if tsx_dir.exists():
        for fp in sorted(tsx_dir.rglob("*.tsx")):
            tsx_blob += "\n" + fp.read_text(encoding="utf-8", errors="ignore")

    pack_path = studio_root / "projects" / slug / "catalog-pack.json"
    pack_shots: List[Dict[str, Any]] = []
    if pack_path.exists():
        try:
            raw_p = json.loads(pack_path.read_text(encoding="utf-8"))
            pack_shots = (raw_p.get("pack") or raw_p).get("shots") or []
        except Exception:
            pass

    violations: List[str] = []

    p_rule = mods.get("mulerun_greenscreen_talking_head") or {}
    uses_presenter = (
        ("AlphaPresenterOverlay" in tsx_blob or ".alpha.webm" in tsx_blob)
        or any(s.get("cutoutPresenter") or s.get("brick") == "aroll-anchor" for s in pack_shots)
    )
    if p_rule.get("decision") == "FORBIDDEN" and uses_presenter:
        violations.append(
            f"WEAPON_POLICY_VIOLATION: Mounted green-screen talking-head presenter, "
            f"which is FORBIDDEN by {plan_path.name} ({p_rule.get('reason')})"
        )

    b_rule = mods.get("mulerun_ai_broll_or_morph") or {}
    broll_refs = set()
    for line in tsx_blob.splitlines():
        if "video-assets/" in line and ".mp4" in line:
            broll_refs.add(line.strip())
    for s in pack_shots:
        if s.get("backdropVideo"):
            broll_refs.add(str(s["backdropVideo"]))
    if b_rule.get("decision") == "FORBIDDEN" and len(broll_refs) > 0:
        violations.append(
            f"WEAPON_POLICY_VIOLATION: Mounted AI B-roll video ({len(broll_refs)} refs), "
            f"which is FORBIDDEN by {plan_path.name} ({b_rule.get('reason')})"
        )

    l_rule = mods.get("headless_live_screen_demo") or {}
    uses_live_demo = ("live-demo.mp4" in tsx_blob) or any(s.get("brick") == "live-demo-stage" for s in pack_shots)
    if l_rule.get("decision") == "FORBIDDEN" and uses_live_demo:
        violations.append(
            f"WEAPON_POLICY_VIOLATION: Mounted headless live-demo recording on low-interactivity static site "
            f"({l_rule.get('reason')})"
        )

    return {
        "ok": len(violations) == 0,
        "checked": True,
        "plan_path": str(plan_path),
        "product_archetype": (plan.get("weapon_routing_plan") or {}).get("product_archetype"),
        "violations": violations,
    }


def main():
    ap = argparse.ArgumentParser(description="Automated Launch Video Studio QA Gate")
    ap.add_argument("mp4", type=Path, help="Path to rendered MP4 file")
    ap.add_argument("--storyboard", type=Path, default=None, help="Optional storyboard.json path")
    ap.add_argument("--plan", type=Path, default=None, help="Optional visual-match-plan.json path (auto-detected by slug)")
    ap.add_argument("--qa-dir", type=Path, default=None, help="Optional output directory for 1fps + 80% settled frames")
    ap.add_argument("--max-hold", type=float, default=1.5, help="Max non-outro static hold seconds (default 1.5)")
    ap.add_argument("--max-outro-hold", type=float, default=0.5, help="Max outro trailing static hold seconds (default 0.5)")
    args = ap.parse_args()

    if not args.mp4.exists():
        raise SystemExit(f"MP4 not found: {args.mp4}")

    meta = probe_video(args.mp4)
    holds = check_stale_holds(args.mp4, meta["duration_sec"], args.max_hold, args.max_outro_hold)
    audio = check_audio_continuity(args.mp4, meta["duration_sec"])
    web_compat = check_web_playback_compat(args.mp4)
    sb = check_storyboard_continuity(args.storyboard) if args.storyboard else {"ok": True, "violations": []}
    weapon_gate = check_weapon_plan_compliance(args.mp4, args.plan)
    is_portrait = int(meta.get("height") or 0) > int(meta.get("width") or 0)
    visuals = (
        extract_qa_visuals(args.mp4, args.qa_dir, meta["duration_sec"], args.storyboard, is_portrait=is_portrait)
        if args.qa_dir
        else None
    )

    all_violations = [
        *holds["violations"],
        *audio["violations"],
        *web_compat["violations"],
        *sb["violations"],
        *weapon_gate["violations"],
    ]
    report = {
        "file": str(args.mp4),
        "passed": len(all_violations) == 0,
        "meta": meta,
        "stale_holds": holds,
        "audio_continuity": audio,
        "web_playback_compat": web_compat,
        "storyboard_continuity": sb,
        "weapon_policy_compliance": weapon_gate,
        "visual_qa_exports": visuals,
        "violations": all_violations,
    }
    print(json.dumps(report, indent=2, ensure_ascii=False))
    raise SystemExit(0 if report["passed"] else 1)


if __name__ == "__main__":
    main()
