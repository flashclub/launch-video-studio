#!/usr/bin/env python3
"""
One-Command Remotion Renderer + Broadcast Sidechain Ducking Mixer + 5-Gate Delivery QA
(`scripts/render_and_mix.py`).

Workflow:
  1. Optional 9:16 / 16:9 Cover PNG render (`--cover-comp`).
  2. Remotion H.264 `yuv420p` CRF-18 raw video+VO+SFX render (`--comp`).
  3. Broadcast BGM Sidechain Mix:
     - 3.1kHz vocal-pocket EQ (`-4.5 dB`) on instrumental BGM
     - `sidechaincompress` ducking keyed by voiceover/SFX track (`ratio=4.5`, `attack=22ms`, `release=250ms`)
     - Smooth `0.35s` fade-in & `0.44s` tail fade-out + `-0.8 dB` true-peak limiter
     - Universal AAC-LC (`aac_at` 2-byte `esds` on macOS; `aac -profile:a aac_low` on Linux/Windows) + `+faststart`
  4. Automated 5-Gate Delivery QA (`scripts/qa_video.py`) exporting `1fps` storyboard & `1080p` settled frames.

Usage:
  python3 scripts/render_and_mix.py \
    --project handraw-style-zh-9x16 \
    --comp HandrawStyleZh9x16 \
    --cover-comp HandrawStyleZhCover9x16
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import shutil
import subprocess
import sys

STUDIO_ROOT = pathlib.Path(__file__).resolve().parent.parent
FFMPEG = os.environ.get("FFMPEG_BIN") or shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
FFPROBE = os.environ.get("FFPROBE_BIN") or shutil.which("ffprobe") or "/opt/homebrew/bin/ffprobe"


def supports_aac_at() -> bool:
    try:
        r = subprocess.run([FFMPEG, "-hide_banner", "-encoders"], capture_output=True, text=True, check=True)
        return "aac_at" in r.stdout
    except Exception:
        return False


def probe_duration(mp4_path: pathlib.Path) -> float:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp4_path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(r.stdout.strip())


def resolve_bgm(project: str, explicit_bgm: str | None) -> pathlib.Path:
    if explicit_bgm:
        p = pathlib.Path(explicit_bgm)
        return p if p.is_absolute() else (STUDIO_ROOT / p)
    manifest_p = STUDIO_ROOT / "projects" / project / "audio-manifest.json"
    if manifest_p.exists():
        data = json.loads(manifest_p.read_text(encoding="utf-8"))
        bgm_rel = data.get("bgm_master_path")
        if bgm_rel:
            p = pathlib.Path(bgm_rel)
            cand = p if p.is_absolute() else (STUDIO_ROOT / p)
            if cand.exists():
                return cand
            by_name = STUDIO_ROOT / "assets" / "bgm-library" / pathlib.Path(bgm_rel).name
            if by_name.exists():
                return by_name
    mp3s = sorted((STUDIO_ROOT / "assets" / "bgm-library").glob("*.mp3"))
    if not mp3s:
        raise RuntimeError("No BGM file found. Supply --bgm or run scripts/build_audio.py first.")
    return mp3s[0]


def main() -> None:
    ap = argparse.ArgumentParser(description="Render Remotion composition, mix BGM with sidechain ducking, and run 5-gate QA.")
    ap.add_argument("--project", required=True, help="Project slug under projects/<slug>")
    ap.add_argument("--comp", required=True, help="Remotion main video composition ID")
    ap.add_argument("--cover-comp", default="", help="Optional Remotion cover still composition ID")
    ap.add_argument("--bgm", default="", help="Optional explicit BGM MP3/WAV path (defaults to audio-manifest.json)")
    ap.add_argument("--bgm-volume", type=float, default=0.33, help="Pre-ducking BGM gain (default: 0.33)")
    ap.add_argument("--skip-qa", action="store_true", help="Skip automated qa_video.py run")
    args = ap.parse_args()

    slug = args.project
    out_dir = STUDIO_ROOT / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    npx_bin = shutil.which("npx") or "npx"

    if args.cover_comp:
        cover_out = out_dir / f"{slug}-cover.png"
        print(f"[1/4] Rendering cover still -> {cover_out.relative_to(STUDIO_ROOT)}")
        subprocess.run(
            [npx_bin, "remotion", "still", "remotion/index.ts", args.cover_comp, str(cover_out)],
            cwd=str(STUDIO_ROOT),
            check=True,
        )

    raw_mp4 = out_dir / f"{slug}-raw.mp4"
    final_mp4 = out_dir / f"{slug}.mp4"
    print(f"[2/4] Rendering Remotion H.264 composition `{args.comp}` -> {raw_mp4.relative_to(STUDIO_ROOT)}")
    subprocess.run(
        [
            npx_bin, "remotion", "render", "remotion/index.ts", args.comp, str(raw_mp4),
            "--codec=h264", "--crf=18", "--pixel-format=yuv420p", "--color-space=bt709",
        ],
        cwd=str(STUDIO_ROOT),
        check=True,
    )

    # Probe raw pix_fmt; if Remotion emitted full-range `yuvj420p`, normalize to TV-range `yuv420p` for web/Safari/Telegram compat
    raw_pix_fmt = subprocess.run(
        [FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt", "-of", "default=noprint_wrappers=1:nokey=1", str(raw_mp4)],
        capture_output=True,
        text=True,
        check=True,
    ).stdout.strip()
    video_enc_args = (
        ["-c:v", "copy"]
        if raw_pix_fmt == "yuv420p"
        else ["-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
    )

    bgm_path = resolve_bgm(slug, args.bgm or None)
    dur = probe_duration(raw_mp4)
    fade_st = max(0.1, round(dur - 0.44, 3))
    use_aac_at = supports_aac_at()
    audio_enc_args = ["-c:a", "aac_at", "-b:a", "192k"] if use_aac_at else ["-c:a", "aac", "-profile:a", "aac_low", "-b:a", "192k"]

    print(f"[3/4] Sidechain-mixing BGM ({bgm_path.name}, encoder={'aac_at' if use_aac_at else 'aac_low'}) -> {final_mp4.relative_to(STUDIO_ROOT)}")
    filter_graph = (
        f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo_sc][vo_mix];"
        f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,"
        f"equalizer=f=3100:t=q:w=1.2:g=-4.5,volume={args.bgm_volume:.2f},"
        f"afade=t=in:st=0:d=0.35,afade=t=out:st={fade_st:.3f}:d=0.44[bgm_pre];"
        f"[bgm_pre][vo_sc]sidechaincompress=threshold=0.025:ratio=3.5:attack=22:release=160[bgm_duck];"
        f"[vo_mix][bgm_duck]amix=inputs=2:normalize=0:duration=first:dropout_transition=0,"
        f"alimiter=limit=0.92:attack=5:release=50[aout]"
    )
    subprocess.run(
        [
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(raw_mp4),
            "-i", str(bgm_path),
            "-filter_complex", filter_graph,
            "-map", "0:v", "-map", "[aout]",
            *video_enc_args,
            *audio_enc_args,
            "-ar", "48000",
            "-brand", "mp42",
            "-movflags", "+faststart",
            str(final_mp4),
        ],
        check=True,
    )
    raw_mp4.unlink(missing_ok=True)

    if not args.skip_qa:
        qa_dir = STUDIO_ROOT / "projects" / slug / "qa"
        if qa_dir.exists():
            shutil.rmtree(qa_dir)
        print(f"[4/4] Running 5-Gate Delivery QA -> {qa_dir.relative_to(STUDIO_ROOT)}")
        subprocess.run(
            [sys.executable, str(STUDIO_ROOT / "scripts" / "qa_video.py"), str(final_mp4), "--qa-dir", str(qa_dir)],
            cwd=str(STUDIO_ROOT),
            check=True,
        )


if __name__ == "__main__":
    main()
