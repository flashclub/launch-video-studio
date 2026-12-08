#!/usr/bin/env python3
"""Automated 6-Gate Anti-PPT Delivery QA for Launch Video Studio.

Enforces hard motion-design & broadcast engineering checks before any MP4 is delivered:
1. Active-Stage ROI Kinematics & Stale-Hold Gate (`stale_holds`, 4fps on `y:12%..86%, x:4%..96%`):
   - Crops out persistent top header chrome & bottom caption progress bars so 5px progress bars
     or 4px blinking carets NEVER mask a frozen slide.
   - Non-outro static hold > 1.75s -> FAIL; Outro static tail > 0.5s -> FAIL.
   - Requires >= 55% Active-Stage Motion Ratio across the timeline (via genuine UI choreography,
     cursor trajectories, spring cascades, dataflow pulses, odometer rolls, or live viewport clips —
     NEVER whole-page slow Ken Burns scale drift).
2. Anti-PPT Polarity & Stage-Fill Variety Gate (`anti_ppt_layout`):
   - Rejects top-heavy slides that leave >50% of non-outro scenes with a blank dead-air lower third
     (`y:74%..86%` texture std < 0.038).
   - Rejects cookie-cutter decks with flat luminance polarity AND uniform wireframe silhouettes.
3. Settled 1080p keyframe & 1fps contact-sheet extractor (`extract_qa_visuals`).
4. Full-duration BGM continuity, loudness-cliff & 120Hz–4kHz speaker-band audibility (`audio_continuity`).
5. Universal Web/Safari/Telegram playback compatibility (`web_playback_compat`: `h264`, `yuv420p`, `+faststart`, 2-byte `esds` AAC-LC).
6. Deterministic Weapon Router policy compliance (`weapon_policy_compliance`).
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
    max_non_outro_hold: float = 1.75,
    max_outro_hold: float = 0.5,
    is_portrait: bool = False,
    min_active_motion_ratio: float = 0.55,
) -> Dict[str, Any]:
    """Sample 4fps aspect-matched grayscale frames inside Active Stage ROI and detect static slide holds."""
    fps = 4.0
    w, h = (96, 170) if is_portrait else (170, 96)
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
        return {"ok": False, "reason": "Too few frames decoded", "holds": [], "violations": ["TOO_FEW_FRAMES"]}

    frames = np.frombuffer(r.stdout[: n * frame_bytes], dtype=np.uint8).reshape(n, h, w).astype(np.float32)
    # Active Stage ROI excludes top persistent chrome (0..12%) and bottom caption/progress bar (86..100%)
    y0, y1 = int(h * 0.12), int(h * 0.86)
    x0, x1 = int(w * 0.04), int(w * 0.96)
    stage_roi = frames[:, y0:y1, x0:x1]

    abs_diffs = np.abs(np.diff(stage_roi, axis=0))
    stage_mean_diffs = np.mean(abs_diffs, axis=(1, 2))
    # Fraction of active-stage pixels changing by >= 7/255 (~55+ ROI pixels required -> immune to 4px blinking carets)
    active_pixel_ratios = np.mean(abs_diffs >= 7.0, axis=(1, 2))

    static_mean_thresh = 0.26
    static_area_thresh = 0.0045
    is_static_step = (stage_mean_diffs < static_mean_thresh) & (active_pixel_ratios < static_area_thresh)
    active_motion_ratio = float(np.mean(~is_static_step))

    holds: List[Dict[str, Any]] = []
    run_start: Optional[int] = None
    for i, st in enumerate(is_static_step):
        if bool(st):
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
        span_sec = (len(is_static_step) - run_start) / fps
        holds.append({
            "start_sec": round(run_start / fps, 2),
            "end_sec": round(len(is_static_step) / fps, 2),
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

    if active_motion_ratio < min_active_motion_ratio:
        violations.append(
            f"LOW_ACTIVE_STAGE_KINEMATICS: active_stage_motion_ratio={active_motion_ratio:.1%} < {min_active_motion_ratio:.0%} "
            "(static PPT slide holds detected; add cursor choreography, staggered spring reveals, live dataflow, or odometer motion)"
        )

    # Anti-PPT Visual Polarity & Stage-Fill Diagnostics on 7 settled timeline anchors
    n_anchors = min(8, max(4, int(round(duration / 10.0)) + 1))
    anchor_idx = [min(n - 1, int(n * (i + 0.75) / n_anchors)) for i in range(n_anchors)]
    settled_rois = stage_roi[anchor_idx] / 255.0
    scene_lumas = [round(float(np.mean(x)), 3) for x in settled_rois]
    luma_span = round(max(scene_lumas) - min(scene_lumas), 3) if scene_lumas else 0.0
    adj_structural_mad = round(float(np.mean(np.abs(np.diff(settled_rois, axis=0)))), 3) if len(settled_rois) >= 2 else 0.0

    # Lower-stage dead-air check (y: 74%..86% right above caption zone, excluding final outro anchor)
    ly0, ly1 = int(h * 0.74), int(h * 0.86)
    lx0, lx1 = int(w * 0.08), int(w * 0.92)
    non_outro_anchors = anchor_idx[:-1] if len(anchor_idx) > 2 else anchor_idx
    low_stds = [round(float(np.std(frames[idx, ly0:ly1, lx0:lx1] / 255.0)), 3) for idx in non_outro_anchors]
    dead_air_count = sum(1 for s in low_stds if s < 0.038)
    dead_air_ratio = dead_air_count / max(1, len(low_stds))

    anti_ppt_violations: List[str] = []
    if len(low_stds) >= 4 and dead_air_ratio > 0.50:
        anti_ppt_violations.append(
            f"PPT_DEAD_AIR_FLOOR_VIOLATION: {dead_air_count}/{len(low_stds)} non-outro scenes leave blank dead-air "
            f"above the caption bar (lower_stage_stds={low_stds}; fill >=82% of vertical safe zone)"
        )
    if len(scene_lumas) >= 4 and luma_span < 0.10 and adj_structural_mad < 0.13:
        anti_ppt_violations.append(
            f"PPT_COOKIE_CUTTER_MONOTONY_VIOLATION: stage_luma_span={luma_span} (<0.10) and "
            f"adjacent_structural_mad={adj_structural_mad} (<0.13) — introduce Chiaroscuro Polarity Inversion "
            "or Shot-Scale Alternation across acts"
        )

    return {
        "ok": len(violations) == 0,
        "max_non_outro_hold_limit_sec": max_non_outro_hold,
        "max_outro_hold_limit_sec": max_outro_hold,
        "active_stage_motion_ratio": round(active_motion_ratio, 3),
        "holds_detected": holds,
        "violations": violations,
        "anti_ppt_layout": {
            "ok": len(anti_ppt_violations) == 0,
            "scene_stage_lumas": scene_lumas,
            "stage_luma_span": luma_span,
            "adjacent_structural_mad": adj_structural_mad,
            "non_outro_lower_stage_stds": low_stds,
            "dead_air_floor_scenes": f"{dead_air_count}/{len(low_stds)}",
            "violations": anti_ppt_violations,
        },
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

    l_rule = mods.get("headless_live_screen_demo") or {}
    uses_live_demo = ("live-demo.mp4" in tsx_blob) or any(s.get("brick") == "live-demo-stage" for s in pack_shots)
    if l_rule.get("decision") == "FORBIDDEN" and uses_live_demo:
        violations.append(
            f"WEAPON_POLICY_VIOLATION: Mounted headless live-demo recording on low-interactivity static site "
            f"({l_rule.get('reason')})"
        )

    img_rule = mods.get("magpie_2d_image_props") or {}
    uses_magpie_img = (f"{slug}/magpie/" in tsx_blob) or ("/magpie/" in tsx_blob)
    if img_rule.get("decision") == "FORBIDDEN" and uses_magpie_img:
        violations.append(
            f"WEAPON_POLICY_VIOLATION: Mounted Magpie AI 2D image props when FORBIDDEN by {plan_path.name} "
            f"({img_rule.get('reason')})"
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
    ap.add_argument("--max-hold", type=float, default=1.75, help="Max non-outro active-stage static hold seconds (default 1.75)")
    ap.add_argument("--max-outro-hold", type=float, default=0.5, help="Max outro trailing static hold seconds (default 0.5)")
    ap.add_argument("--min-active-ratio", type=float, default=0.55, help="Min fraction of 0.25s steps with active-stage motion (default 0.55)")
    args = ap.parse_args()

    if not args.mp4.exists():
        raise SystemExit(f"MP4 not found: {args.mp4}")

    meta = probe_video(args.mp4)
    is_portrait = int(meta.get("height") or 0) > int(meta.get("width") or 0)
    holds_raw = check_stale_holds(
        args.mp4,
        meta["duration_sec"],
        args.max_hold,
        args.max_outro_hold,
        is_portrait=is_portrait,
        min_active_motion_ratio=args.min_active_ratio,
    )
    anti_ppt = holds_raw.pop("anti_ppt_layout")
    holds = holds_raw
    audio = check_audio_continuity(args.mp4, meta["duration_sec"])
    web_compat = check_web_playback_compat(args.mp4)
    sb = check_storyboard_continuity(args.storyboard) if args.storyboard else {"ok": True, "violations": []}
    weapon_gate = check_weapon_plan_compliance(args.mp4, args.plan)
    visuals = (
        extract_qa_visuals(args.mp4, args.qa_dir, meta["duration_sec"], args.storyboard, is_portrait=is_portrait)
        if args.qa_dir
        else None
    )

    all_violations = [
        *holds["violations"],
        *anti_ppt["violations"],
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
        "anti_ppt_layout": anti_ppt,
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
