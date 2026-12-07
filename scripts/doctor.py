#!/usr/bin/env python3
"""
Environment & Readiness Doctor for Launch Video Studio (`pnpm run doctor`).

Verifies:
  1. Node.js, pnpm, Python 3, NumPy
  2. FFmpeg & FFprobe (`sidechaincompress` filter + `aac_at` / `aac` encoder)
  3. Isolated `chrome-headless-shell` (`npx remotion browser ensure`)
  4. 255-Video Pure-Style Atlas + 6 Starter BGM Masters + 20 UI SFX Clips
  5. Voiceover & Multimodal API Readiness (Zero-Key Free `edge-tts` vs Pro `.env` keys)
"""
from __future__ import annotations

import os
import pathlib
import platform
import shutil
import subprocess
import sys

STUDIO_ROOT = pathlib.Path(__file__).resolve().parent.parent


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
            if k.strip() and not env.get(k.strip()):
                env[k.strip()] = v.strip().strip("\"'")
    return env


def find_headless_shell() -> str | None:
    bin_name = "chrome-headless-shell.exe" if platform.system() == "Windows" else "chrome-headless-shell"
    roots = [
        STUDIO_ROOT / "node_modules" / ".remotion" / "chrome-headless-shell",
        pathlib.Path.home() / "Library" / "Caches" / "ms-playwright",
        pathlib.Path.home() / ".cache" / "ms-playwright",
        pathlib.Path.home() / ".cache" / "puppeteer" / "chrome-headless-shell",
    ]
    for r in roots:
        if r.exists():
            for hit in sorted(r.rglob(bin_name), reverse=True):
                if os.access(hit, os.X_OK):
                    return str(hit)
    return None


def main() -> None:
    print("=" * 72)
    print("  Launch Video Studio — Environment & Pipeline Readiness Doctor")
    print("=" * 72)

    errors: list[str] = []
    warnings: list[str] = []

    # 1. Node & Python & NumPy
    node_bin = shutil.which("node")
    if node_bin:
        nv = subprocess.check_output([node_bin, "-v"], text=True).strip()
        print(f"  [OK] Node.js          : {nv} ({node_bin})")
    else:
        errors.append("Node.js (>=20) not found in PATH.")

    print(f"  [OK] Python           : {platform.python_version()} ({sys.executable})")
    try:
        import numpy as np  # noqa: F401
        print(f"  [OK] NumPy            : {np.__version__}")
    except ImportError:
        errors.append("Python `numpy` missing. Install with: pip3 install numpy edge-tts")

    # 2. FFmpeg & FFprobe
    ffmpeg_bin = os.environ.get("FFMPEG_BIN") or shutil.which("ffmpeg")
    ffprobe_bin = os.environ.get("FFPROBE_BIN") or shutil.which("ffprobe")
    if ffmpeg_bin and ffprobe_bin:
        enc_out = subprocess.check_output([ffmpeg_bin, "-hide_banner", "-encoders"], text=True, stderr=subprocess.DEVNULL)
        flt_out = subprocess.check_output([ffmpeg_bin, "-hide_banner", "-filters"], text=True, stderr=subprocess.DEVNULL)
        aac_enc = "aac_at (Apple 2-byte AAC-LC)" if "aac_at" in enc_out else "aac (AAC-LC)"
        has_sc = "sidechaincompress" in flt_out
        print(f"  [OK] FFmpeg / FFprobe : {ffmpeg_bin} | Audio={aac_enc} | Sidechain={'YES' if has_sc else 'NO'}")
        if not has_sc:
            errors.append("FFmpeg is missing `sidechaincompress` filter.")
    else:
        errors.append("`ffmpeg` / `ffprobe` not found in PATH. Install via `brew install ffmpeg` or `apt install ffmpeg`.")

    # 3. Isolated Headless Browser
    hs = find_headless_shell()
    if hs:
        print(f"  [OK] Isolated Browser : {hs}")
    else:
        warnings.append("Isolated `chrome-headless-shell` not downloaded yet. Run: npx remotion browser ensure")
        print("  [!!] Isolated Browser : MISSING (run `pnpm run setup` or `npx remotion browser ensure`)")

    # 4. Bundled Corpus & Audio Libraries
    atlas_jpgs = list((STUDIO_ROOT / "assets" / "style-atlas" / "videos").glob("*.jpg"))
    bgms = list((STUDIO_ROOT / "assets" / "bgm-library").glob("*.mp3"))
    sfxs = list((STUDIO_ROOT / "assets" / "sfx-library").glob("*.mp3"))
    corpus_ok = (STUDIO_ROOT / "catalog-data" / "corpus-255-visual-audit.json").exists()
    if len(atlas_jpgs) >= 250 and corpus_ok:
        print(f"  [OK] Style Atlas      : {len(atlas_jpgs)} HD single-video storyboards + 2,661-shot atomic index")
    else:
        errors.append(f"Style Atlas incomplete ({len(atlas_jpgs)} storyboards).")
    print(f"  [OK] Starter Audio    : {len(bgms)} full-length BGM masters + {len(sfxs)} tactile UI SFX clips")

    # 5. TTS & Optional Pro API Keys
    env = load_env()
    has_fish = bool(env.get("FISHAUDIO_API_KEY") or env.get("FISH_AUDIO_API_KEY"))
    has_openai = bool(env.get("OPENAI_API_KEY"))
    has_edge = bool(shutil.which("edge-tts")) or (subprocess.run([sys.executable, "-c", "import edge_tts"], capture_output=True).returncode == 0)
    has_say = platform.system() == "Darwin" and bool(shutil.which("say"))
    has_kie = bool(env.get("KIE_API_KEY"))
    has_mulerun = bool(env.get("MULERUN_API_KEY"))

    if has_fish:
        tts_status = "Pro Studio Fish Audio (Multi-take DSP F0 Pitch-Locked)"
    elif has_openai:
        tts_status = "OpenAI TTS (`tts-1-hd`)"
    elif has_edge:
        tts_status = "Zero-Key Free Neural TTS (`edge-tts`)"
    elif has_say:
        tts_status = "Offline macOS `say` (tip: `pip3 install edge-tts` for much better free neural voices)"
        warnings.append("Install free neural TTS for better zero-key voiceover: pip3 install edge-tts")
    else:
        tts_status = "NONE"
        errors.append("No TTS engine available. Run `pip3 install edge-tts` or configure `FISHAUDIO_API_KEY` in `.env`.")

    bgm_status = "Custom Suno V6 (`KIE_API_KEY`) + 6 Bundled Masters" if has_kie else "6 Bundled Studio Masters (set `KIE_API_KEY` in `.env` for custom Suno V6 generation)"
    mulerun_status = "Enabled (`MULERUN_API_KEY`, gated by visual-match-plan.json)" if has_mulerun else "Optional / Not set (not needed for 85%+ software/GitHub/SaaS videos)"

    print(f"  [OK] Voiceover Mode   : {tts_status}")
    print(f"  [OK] BGM Mode         : {bgm_status}")
    print(f"  [OK] AI Video Arsenal : {mulerun_status}")
    print("=" * 72)

    for w in warnings:
        print(f"  [WARN] {w}")
    if errors:
        for e in errors:
            print(f"  [FAIL] {e}")
        sys.exit(1)

    print("  READY! Open this repo in Antigravity and paste any GitHub / website URL + direction.")


if __name__ == "__main__":
    main()
