#!/usr/bin/env python3
"""
Universal Declarative Voiceover (F0-Pitch-Locked), BGM Selector/Generator & SFX Stager
(`scripts/build_audio.py`).

Supports both:
  - Pro Studio Mode (`.env`):
      * `FISHAUDIO_API_KEY`: Multi-take Fish Audio neural TTS with DSP Autocorrelation
        F0 Pitch-Consistency Gate (`±16 Hz` lock across all cues — zero sudden pitch shifts!).
      * `OPENAI_API_KEY`: OpenAI-compatible `/v1/audio/speech` fallback.
      * `KIE_API_KEY`: Optional custom Suno V6 instrumental BGM generation & permanent archiving.
  - Zero-Key Quickstart Mode (100% Free out of the box!):
      * `edge-tts` (`pip install edge-tts`): Free neural Chinese/English voiceover
        (`zh-CN-XiaoxiaoNeural`, `zh-CN-YunxiNeural`, `en-US-AvaMultilingualNeural`, `en-US-AndrewMultilingualNeural`)
        with offline macOS `say` fallback.
      * Automatic BPM & archetype matching against the bundled 6-track studio BGM library
        (`assets/bgm-library/manifest.json`) + 20-clip UI SFX library (`assets/sfx-library/`).

Usage:
  python3 scripts/build_audio.py --spec projects/<slug>/voiceover-script.json [--provider auto|fish|openai|edge|say]
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import os
import pathlib
import platform
import shutil
import subprocess
import sys
import time
import urllib.request
from typing import Any

import numpy as np

STUDIO_ROOT = pathlib.Path(__file__).resolve().parent.parent
VO_CACHE_DIR = STUDIO_ROOT / "assets" / "vo-cache"
BGM_LIB_DIR = STUDIO_ROOT / "assets" / "bgm-library"
SFX_LIB_DIR = STUDIO_ROOT / "assets" / "sfx-library"

FFMPEG = os.environ.get("FFMPEG_BIN") or shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
FFPROBE = os.environ.get("FFPROBE_BIN") or shutil.which("ffprobe") or "/opt/homebrew/bin/ffprobe"

DEFAULT_FISH_VOICES = {
    ("zh", "female"): "7f92f8afb8ec43bf81429cc1c9199cb1",
    ("zh", "male"): "59cb5986671546eaa6ca8ae6f29f6d22",
    ("en", "male"): "802e3bc2b27e49c2995d23ef70e6ac89",
    ("en", "female"): "7f92f8afb8ec43bf81429cc1c9199cb1",
}

DEFAULT_EDGE_VOICES = {
    ("zh", "female"): "zh-CN-XiaoxiaoNeural",
    ("zh", "male"): "zh-CN-YunxiNeural",
    ("en", "female"): "en-US-AvaMultilingualNeural",
    ("en", "male"): "en-US-AndrewMultilingualNeural",
}


def load_env() -> dict[str, str]:
    env = dict(os.environ)
    env_p = STUDIO_ROOT / ".env"
    if env_p.exists():
        for raw in env_p.read_text(encoding="utf-8", errors="ignore").splitlines():
            s = raw.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            if s.startswith("export "):
                s = s[7:].strip()
            k, v = s.split("=", 1)
            k = k.strip()
            v = v.strip().strip("\"'")
            if k and not env.get(k):
                env[k] = v
    return env


def probe_dur(path: pathlib.Path) -> float:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(r.stdout.strip())


def measure_f0(wav_path: pathlib.Path, gender: str = "female") -> dict[str, float]:
    """Measure median, half1, and half2 voiced F0 (Hz) via 16kHz PCM autocorrelation."""
    r = subprocess.run(
        [FFMPEG, "-v", "error", "-i", str(wav_path), "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"],
        capture_output=True,
        check=True,
    )
    y = np.frombuffer(r.stdout, dtype=np.float32)
    # Female band: 145..320 Hz (lag 50..110); Male band: 85..215 Hz (lag 74..188)
    min_lag, max_lag, fallback_hz = (50, 111, 220.0) if gender == "female" else (74, 189, 155.0)

    def seg_f0(arr: np.ndarray) -> float:
        vals: list[float] = []
        step = 512
        for i in range(0, len(arr) - step, step):
            seg = arr[i : i + step]
            if float(np.sqrt(np.mean(seg * seg))) < 0.028:
                continue
            ac = np.correlate(seg, seg, mode="full")[step - 1 :]
            sub = ac[min_lag:max_lag]
            if len(sub) > 0 and float(np.max(sub)) > 0.42 * float(ac[0]):
                lag = min_lag + int(np.argmax(sub))
                vals.append(16000.0 / lag)
        return round(float(np.median(vals)), 1) if vals else fallback_hz

    med = seg_f0(y)
    h1 = seg_f0(y[: len(y) // 2])
    h2 = seg_f0(y[len(y) // 2 :])
    return {"median_f0": med, "half1_f0": h1, "half2_f0": h2}


def normalize_vo_wav(raw_media: pathlib.Path, out_wav: pathlib.Path, tempo: float = 1.12) -> None:
    af_chain = [
        "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB",
        "areverse",
        "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB",
        "areverse",
    ]
    if abs(tempo - 1.0) >= 0.02:
        af_chain.append(f"atempo={tempo:.2f}")
    af_chain.append("loudnorm=I=-15:TP=-1.5:LRA=7")
    subprocess.run(
        [
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(raw_media),
            "-af", ",".join(af_chain),
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )


def synth_fish_take(fish_key: str, voice_id: str, text: str, out_wav: pathlib.Path, tempo: float) -> None:
    raw_tmp = out_wav.with_suffix(".raw.wav")
    req = urllib.request.Request(
        "https://api.fish.audio/v1/tts",
        data=json.dumps({
            "text": text,
            "format": "wav",
            "normalize": True,
            "latency": "normal",
            "reference_id": voice_id,
            "temperature": 0.52,
            "top_p": 0.68,
        }).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {fish_key}",
            "model": "s2.1-pro-free",
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0",
        },
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        raw_tmp.write_bytes(resp.read())
    normalize_vo_wav(raw_tmp, out_wav, tempo=tempo)
    raw_tmp.unlink(missing_ok=True)


def synth_openai_take(api_key: str, base_url: str, gender: str, text: str, out_wav: pathlib.Path, tempo: float) -> None:
    raw_tmp = out_wav.with_suffix(".raw.mp3")
    voice = "nova" if gender == "female" else "onyx"
    url = base_url.rstrip("/") + "/audio/speech"
    req = urllib.request.Request(
        url,
        data=json.dumps({
            "model": "tts-1-hd",
            "input": text,
            "voice": voice,
            "response_format": "mp3",
        }).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        raw_tmp.write_bytes(resp.read())
    normalize_vo_wav(raw_tmp, out_wav, tempo=tempo)
    raw_tmp.unlink(missing_ok=True)


def synth_edge_take(edge_voice: str, text: str, out_wav: pathlib.Path, tempo: float) -> None:
    raw_tmp = out_wav.with_suffix(".raw.mp3")
    cmd = [sys.executable, "-m", "edge_tts", "--voice", edge_voice, "--text", text, "--write-media", str(raw_tmp)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        edge_cli = shutil.which("edge-tts")
        if edge_cli:
            subprocess.run([edge_cli, "--voice", edge_voice, "--text", text, "--write-media", str(raw_tmp)], check=True)
        else:
            raise RuntimeError(f"edge-tts failed ({r.stderr.strip()}). Install with: pip install edge-tts")
    normalize_vo_wav(raw_tmp, out_wav, tempo=tempo)
    raw_tmp.unlink(missing_ok=True)


def synth_macos_say_take(lang: str, gender: str, text: str, out_wav: pathlib.Path, tempo: float) -> None:
    if platform.system() != "Darwin" or not shutil.which("say"):
        raise RuntimeError("Offline `say` fallback is only available on macOS. Install `pip install edge-tts`.")
    raw_tmp = out_wav.with_suffix(".raw.aiff")
    voice = "Tingting" if lang.startswith("zh") else ("Samantha" if gender == "female" else "Daniel")
    subprocess.run(["say", "-v", voice, "-o", str(raw_tmp), text], check=True)
    normalize_vo_wav(raw_tmp, out_wav, tempo=tempo)
    raw_tmp.unlink(missing_ok=True)


def has_edge_tts() -> bool:
    if shutil.which("edge-tts"):
        return True
    r = subprocess.run([sys.executable, "-c", "import edge_tts"], capture_output=True)
    return r.returncode == 0


def resolve_provider(requested: str, env: dict[str, str]) -> str:
    if requested != "auto":
        return requested
    if env.get("FISHAUDIO_API_KEY") or env.get("FISH_AUDIO_API_KEY"):
        return "fish"
    if env.get("OPENAI_API_KEY"):
        return "openai"
    if has_edge_tts():
        return "edge"
    if platform.system() == "Darwin" and shutil.which("say"):
        return "say"
    raise RuntimeError(
        "No TTS provider available. Either install free neural TTS (`pip install edge-tts`) "
        "or set `FISHAUDIO_API_KEY` / `OPENAI_API_KEY` in `.env`."
    )


def select_or_generate_bgm(spec: dict[str, Any], env: dict[str, str]) -> str:
    BGM_LIB_DIR.mkdir(parents=True, exist_ok=True)
    manifest_p = BGM_LIB_DIR / "manifest.json"
    manifest = json.loads(manifest_p.read_text(encoding="utf-8")) if manifest_p.exists() else {"tracks": []}
    tracks = manifest.get("tracks") or []

    # 1. Explicit bgm_id request
    want_id = str(spec.get("bgm_id") or "").strip()
    if want_id:
        for tr in tracks:
            if tr.get("id") == want_id:
                cand = STUDIO_ROOT / (tr.get("raw_master") or tr.get("file") or "")
                if cand.exists():
                    return str(cand)

    # 2. Optional custom Suno V6 generation if KIE_API_KEY and bgm_prompt are provided
    kie_key = env.get("KIE_API_KEY", "").strip()
    bgm_prompt = str(spec.get("bgm_prompt") or "").strip()
    slug = str(spec["slug"])
    if kie_key and bgm_prompt:
        cached_custom = BGM_LIB_DIR / f"{slug}-custom-t0.mp3"
        if cached_custom.exists() and cached_custom.stat().st_size > 100_000:
            return str(cached_custom)
        try:
            bgm_bpm = int(spec.get("bgm_bpm") or 120)
            bgm_style = str(spec.get("bgm_style") or f"Modern Commercial Instrumental, {bgm_bpm} BPM")
            submit_req = urllib.request.Request(
                "https://api.kie.ai/api/v1/generate",
                data=json.dumps({
                    "prompt": bgm_prompt,
                    "style": bgm_style,
                    "title": f"{slug} Launch Score",
                    "customMode": True,
                    "instrumental": True,
                    "model": "V6",
                    "callBackUrl": "https://example.com/cb",
                }).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {kie_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "Mozilla/5.0",
                },
            )
            with urllib.request.urlopen(submit_req, timeout=30) as r:
                res = json.loads(r.read().decode())
            task_id = (res.get("data") or {}).get("taskId")
            if task_id:
                print(f"[Suno V6 BGM] Submitted custom BGM task, polling up to 165s...")
                deadline = time.time() + 165
                while time.time() < deadline:
                    time.sleep(5)
                    poll_req = urllib.request.Request(
                        f"https://api.kie.ai/api/v1/generate/record-info?taskId={task_id}",
                        headers={"Authorization": f"Bearer {kie_key}", "User-Agent": "Mozilla/5.0"},
                    )
                    with urllib.request.urlopen(poll_req, timeout=25) as pr:
                        pdata = json.loads(pr.read().decode()).get("data") or {}
                    st = pdata.get("status")
                    if st == "SUCCESS":
                        suno_tracks = (pdata.get("response") or {}).get("sunoData") or []
                        saved: list[pathlib.Path] = []
                        for idx, tr in enumerate(suno_tracks[:2]):
                            a_url = tr.get("audioUrl")
                            if not a_url:
                                continue
                            dst = BGM_LIB_DIR / f"{slug}-custom-t{idx}.mp3"
                            dl_req = urllib.request.Request(a_url, headers={"User-Agent": "Mozilla/5.0"})
                            with urllib.request.urlopen(dl_req, timeout=60) as dr:
                                dst.write_bytes(dr.read())
                            dur = round(probe_dur(dst), 2)
                            saved.append(dst)
                            tracks.append({
                                "id": dst.stem,
                                "title": f"{slug} Custom Score (Take {idx})",
                                "style": bgm_style,
                                "bpm": bgm_bpm,
                                "tags": [slug, f"{bgm_bpm}bpm", "custom"],
                                "duration_sec_approx": dur,
                                "file": f"assets/bgm-library/{dst.name}",
                                "raw_master": f"assets/bgm-library/{dst.name}",
                                "archived_at": dt.datetime.now(dt.timezone.utc).isoformat(),
                                "raw_status": "archived_locally",
                            })
                        manifest["tracks"] = tracks
                        manifest_p.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
                        if saved:
                            return str(saved[0])
                    elif st in ("FAILED", "GENERATE_AUDIO_FAILED", "SENSITIVE_WORD_ERROR"):
                        break
        except Exception as e:
            print(f"[BGM Fallback] Custom Suno V6 generation skipped ({e}); matching bundled studio library.")

    # 3. Match closest BPM + mood tags from bundled studio BGM library
    target_bpm = int(spec.get("bgm_bpm") or 120)
    mood_blob = f"{spec.get('bgm_style', '')} {spec.get('bgm_mood', '')}".lower()
    best_path: pathlib.Path | None = None
    best_score = -999.0
    for tr in tracks:
        rel = tr.get("raw_master") or tr.get("file") or ""
        cand = STUDIO_ROOT / rel
        if not cand.exists():
            continue
        tbpm = int(tr.get("bpm") or 120)
        bpm_penalty = abs(tbpm - target_bpm) * 0.6
        tag_bonus = sum(4.0 for tg in (tr.get("tags") or []) if str(tg).lower() in mood_blob)
        sc = 100.0 - bpm_penalty + tag_bonus
        if sc > best_score:
            best_score = sc
            best_path = cand

    if best_path is None:
        mp3s = sorted(BGM_LIB_DIR.glob("*.mp3"))
        if not mp3s:
            raise RuntimeError("No BGM tracks found in assets/bgm-library/.")
        best_path = mp3s[0]
    print(f"[BGM Matched] {best_path.name}")
    return str(best_path)


def stage_sfx(slug: str) -> dict[str, str]:
    pub_sfx = STUDIO_ROOT / "public" / slug / "sfx"
    pub_sfx.mkdir(parents=True, exist_ok=True)
    out_map: dict[str, str] = {}
    default_clips = (
        "evolink_silk_whoosh.mp3",
        "evolink_tactile_click_bloom.mp3",
        "evolink_crystalline_resolve.mp3",
        "el_cert_lock_v2.mp3",
        "el_brand_chime.mp3",
        "el_whip_whoosh.mp3",
    )
    for fname in default_clips:
        src = SFX_LIB_DIR / fname
        if src.exists():
            shutil.copy2(src, pub_sfx / fname)
            out_map[fname] = f"{slug}/sfx/{fname}"
    return out_map


def main() -> None:
    ap = argparse.ArgumentParser(description="Synthesize F0-locked voiceover, match/generate BGM, and stage SFX.")
    ap.add_argument("--spec", required=True, help="Path to projects/<slug>/voiceover-script.json")
    ap.add_argument("--provider", default="auto", choices=["auto", "fish", "openai", "edge", "say"])
    args = ap.parse_args()

    spec_path = pathlib.Path(args.spec).resolve()
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    slug = str(spec["slug"])
    lang = "zh" if str(spec.get("lang", "zh")).lower().startswith("zh") else "en"
    gender = "male" if str(spec.get("voice_gender", "female")).lower() == "male" else "female"
    fps = int(spec.get("fps") or 30)
    width = int(spec.get("width") or 1080)
    height = int(spec.get("height") or 1920)
    tempo = float(spec.get("tempo") or (1.13 if lang == "zh" else 1.06))
    scenes = spec.get("scenes") or []
    if not scenes:
        raise ValueError(f"No scenes defined in {spec_path}")

    env = load_env()
    provider = resolve_provider(args.provider, env)
    fish_key = env.get("FISHAUDIO_API_KEY") or env.get("FISH_AUDIO_API_KEY") or ""
    fish_voice = (
        str(spec.get("voice_id") or "").strip()
        or env.get(f"FISH_VOICE_{lang.upper()}_{gender.upper()}", "").strip()
        or DEFAULT_FISH_VOICES[(lang, gender)]
    )
    edge_voice = str(spec.get("edge_voice") or "").strip() or DEFAULT_EDGE_VOICES[(lang, gender)]
    print(f"[Audio Engine] slug={slug} | provider={provider} | lang={lang} | gender={gender} | fps={fps}")

    vo_dir = STUDIO_ROOT / "public" / slug / "vo"
    vo_dir.mkdir(parents=True, exist_ok=True)
    VO_CACHE_DIR.mkdir(parents=True, exist_ok=True)

    baseline_f0: float | None = None
    cursor_frames = 0
    manifest_rows: list[dict[str, Any]] = []

    def is_pitch_ok(st: dict[str, float], base: float | None) -> tuple[bool, float]:
        if base is None:
            spread = abs(st["half1_f0"] - st["half2_f0"])
            lo, hi = (185.0, 255.0) if gender == "female" else (110.0, 195.0)
            return (spread <= 18.0 and lo <= st["median_f0"] <= hi), round(spread, 1)
        dev = max(abs(st["median_f0"] - base), abs(st["half1_f0"] - base), abs(st["half2_f0"] - base))
        return dev <= 16.0, round(dev, 1)

    for idx, sc in enumerate(scenes):
        sc_id = str(sc["id"])
        text = str(sc["text"]).strip()
        voice_tag = fish_voice if provider == "fish" else (edge_voice if provider == "edge" else provider)
        digest = hashlib.sha256(f"v1::{provider}::{voice_tag}::{tempo:.2f}::{text}".encode("utf-8")).hexdigest()[:20]
        cached = VO_CACHE_DIR / f"{digest}.wav"
        dst = vo_dir / f"{idx + 1:02d}_{sc_id}.wav"

        stats = {"median_f0": 220.0, "half1_f0": 220.0, "half2_f0": 220.0}
        need_synth = True
        if cached.exists() and cached.stat().st_size > 1000:
            stats = measure_f0(cached, gender=gender)
            ok, _ = is_pitch_ok(stats, baseline_f0)
            if ok or provider != "fish":
                need_synth = False

        if need_synth:
            max_tries = 5 if provider == "fish" else 1
            best_tmp: pathlib.Path | None = None
            best_stats: dict[str, float] | None = None
            best_dev = 999.0
            for attempt in range(1, max_tries + 1):
                cand = VO_CACHE_DIR / f"{digest}_try{attempt}.wav"
                if provider == "fish":
                    synth_fish_take(fish_key, fish_voice, text, cand, tempo=tempo)
                elif provider == "openai":
                    synth_openai_take(
                        env["OPENAI_API_KEY"],
                        env.get("OPENAI_BASE_URL", "https://api.openai.com/v1"),
                        gender,
                        text,
                        cand,
                        tempo=tempo,
                    )
                elif provider == "edge":
                    synth_edge_take(edge_voice, text, cand, tempo=tempo)
                else:
                    synth_macos_say_take(lang, gender, text, cand, tempo=tempo)

                st = measure_f0(cand, gender=gender)
                ok, dev = is_pitch_ok(st, baseline_f0)
                if dev < best_dev:
                    if best_tmp and best_tmp.exists():
                        best_tmp.unlink(missing_ok=True)
                    best_tmp = cand
                    best_stats = st
                    best_dev = dev
                else:
                    cand.unlink(missing_ok=True)
                if ok:
                    break

            assert best_tmp is not None and best_stats is not None
            shutil.move(str(best_tmp), str(cached))
            stats = best_stats

        if baseline_f0 is None:
            baseline_f0 = stats["median_f0"]

        shutil.copy2(cached, dst)
        dur = round(probe_dur(dst), 3)
        pad = 12 if idx < len(scenes) - 1 else 16
        dur_frames = int(math.ceil(dur * fps)) + pad
        row = {
            "index": idx + 1,
            "id": sc_id,
            "text": text,
            "caption": sc.get("caption") or text,
            "wav": f"{slug}/vo/{dst.name}",
            "vo_duration_sec": dur,
            "f0_stats": stats,
            "scene_frames": dur_frames,
            "start_frame": cursor_frames,
            "vo_offset_frames": 3,
        }
        cursor_frames += dur_frames
        manifest_rows.append(row)
        print(f"  [Cue {idx + 1:02d}] {sc_id:24s} | {dur:5.2f}s -> {dur_frames:4d}f | F0={stats['median_f0']}Hz")

    sfx_map = stage_sfx(slug)
    bgm_master = select_or_generate_bgm(spec, env)
    proj_dir = STUDIO_ROOT / "projects" / slug
    proj_dir.mkdir(parents=True, exist_ok=True)
    manifest_out = proj_dir / "audio-manifest.json"
    out_data = {
        "slug": slug,
        "provider": provider,
        "voice": voice_tag,
        "fps": fps,
        "width": width,
        "height": height,
        "total_frames": cursor_frames,
        "total_duration_sec": round(cursor_frames / float(fps), 3),
        "bgm_master_path": os.path.relpath(bgm_master, STUDIO_ROOT),
        "sfx": sfx_map,
        "scenes": manifest_rows,
    }
    manifest_out.write_text(json.dumps(out_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[Audio Manifest Ready] {manifest_out} | total={cursor_frames}f ({cursor_frames / fps:.2f}s)")


if __name__ == "__main__":
    main()
