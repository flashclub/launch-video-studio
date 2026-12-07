#!/usr/bin/env python3
"""
MuleRun Multimodal Video, Green-Screen Chroma-Key & Permanent Asset Library Engine
(`apps/launch-video-studio/scripts/mulerun_video_studio.py`)

Distilled from verified live probes in `docs/apis/mulerun/models.json` (62 live Studio routes:
41 video, 17 image, 4 audio + 30 live LLMs on `https://api.mulerun.com`).

Core Studio Capabilities:
1. Talking-Head A-Roll (`--mode talking-head`):
   - T2V real-human founder/presenter narration with optional native speech/audio (`wan2.6-t2v-spark`, `wan2.6-t2v`, `seedance-2.0`, `kling-v3`).
   - Portrait + Audio/Motion I2V (`wan2.6-i2v-spark`, `wan2.6-i2v`, `wan2.7-i2v-spicy`).
   - Combine with `--green-screen` to generate a studio green-screen presenter and auto-key into a borderless `.alpha.webm` transparent cutout!
2. Green-Screen Chroma-Key Factory (`--mode green-screen` or `--key-existing <mp4>`):
   - Auto-wraps subject prompt in studio #00FF00 chroma-key lighting & anti-spill negative prompts.
   - Samples actual perimeter backdrop RGB pixels across multiple frames (defeating AI green-hue drift),
     applies broadcast FFmpeg `colorkey` + `despill` spill-suppression, encodes VP9 alpha `.alpha.webm`
     (compatible with Remotion `<OffthreadVideo transparent>` and Chrome `<video>`), optional ProRes 4444 `.alpha.mov`,
     and renders a 3-panel `<id>-key-qa.png` proof sheet with self-healing similarity calibration.
3. Creative AI Video Arsenal:
   - `broll`: Cinematic macro/environment B-roll or `--black-vfx` (pure black bg for `mix-blend-mode: screen`).
   - `keyframe-morph`: First-to-last frame morph (`alibaba/wan2.1-kf2v-plus/generation`).
   - `character-animate`: Drive static portrait with motion video or replace actor (`carrothub/wan-animate`).
   - `vace-edit`: 5-mode VACE video outpainting (16:9 -> 9:16), extension, repainting, local edit (`alibaba/wan2.1-vace-plus/generation`).
   - `upscale`: Video super-resolution (`mulerouter/flashvsr`).
   - `tts`: Backup 40+ language emotional TTS (`minimax/speech-2.8-hd` / `speech-2.8-turbo`, handles hex-MP3 & URL outputs).
4. Mandatory Permanent Asset Archival (`assets/video-library/` + `manifest.json`):
   - Every generated raw `.mp4` / `.mp3` and keyed `.alpha.webm` is permanently archived under
     `apps/launch-video-studio/assets/video-library/<category>/` and indexed in `manifest.json`.
   - Includes `--list-assets`, `--search-assets`, and `--stage-asset <id> --project <slug>` for zero-cost reuse.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import hashlib
import json
import mimetypes
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

STUDIO_ROOT = pathlib.Path(__file__).resolve().parents[1]
MONOBOARD_ROOT = STUDIO_ROOT.parents[1]
MODELS_JSON_PATH = STUDIO_ROOT / "catalog-data" / "mulerun-models.json"
ASSET_LIB_ROOT = STUDIO_ROOT / "assets" / "video-library"
MANIFEST_PATH = ASSET_LIB_ROOT / "manifest.json"
FFMPEG_BIN = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
FFPROBE_BIN = shutil.which("ffprobe") or "/opt/homebrew/bin/ffprobe"

MULERUN_BASE_URL = "https://api.mulerun.com"

# Convenient studio aliases -> exact `id` in `docs/apis/mulerun/models.json`
MODEL_ALIASES: dict[str, str] = {
    "wan2.6-t2v": "alibaba/wan2.6-t2v/generation",
    "wan2.6-t2v-spark": "mulerouter/wan2.6-t2v-spark",
    "wan2.6-i2v": "alibaba/wan2.6-i2v/generation",
    "wan2.6-i2v-spark": "mulerouter/wan2.6-i2v-spark",
    "wan2.5-t2v": "alibaba/wan2.5-t2v-preview/generation",
    "wan2.5-t2v-spark": "mulerouter/wan2.5-t2v-spark",
    "wan2.5-i2v": "alibaba/wan2.5-i2v-preview/generation",
    "wan2.5-i2v-spark": "mulerouter/wan2.5-i2v-spark",
    "wan2.2-t2v-plus": "alibaba/wan2.2-t2v-plus/generation",
    "wan2.2-i2v-plus": "alibaba/wan2.2-i2v-plus/generation",
    "wan2.2-i2v-flash": "alibaba/wan2.2-i2v-flash/generation",
    "wan2.7-i2v": "carrothub/wan2.7-i2v-spicy",
    "wan2.7-i2v-spicy": "carrothub/wan2.7-i2v-spicy",
    "wan2.2-i2v-spicy": "carrothub/wan2.2-i2v-spicy",
    "wan-animate": "carrothub/wan-animate",
    "kf2v": "alibaba/wan2.1-kf2v-plus/generation",
    "wan2.1-kf2v-plus": "alibaba/wan2.1-kf2v-plus/generation",
    "vace": "alibaba/wan2.1-vace-plus/generation",
    "wan2.1-vace-plus": "alibaba/wan2.1-vace-plus/generation",
    "happy-horse-t2v": "alibaba/happy-horse-1-0-t2v/generation",
    "happy-horse-i2v": "alibaba/happy-horse-1-0-i2v/generation",
    "seedance-2.0": "bytedance/seedance-2.0/text-to-video",
    "seedance-2.0-t2v": "bytedance/seedance-2.0/text-to-video",
    "seedance-2.0-i2v": "bytedance/seedance-2.0/image-to-video",
    "seedance-2.0-ref2v": "bytedance/seedance-2.0/reference-to-video",
    "seedance-2.0-fast": "bytedance/seedance-2.0-fast/text-to-video",
    "seedance-2.0-fast-t2v": "bytedance/seedance-2.0-fast/text-to-video",
    "seedance-2.0-fast-i2v": "bytedance/seedance-2.0-fast/image-to-video",
    "kling-v3": "klingai/kling-v3-t2v/generation",
    "kling-v3-t2v": "klingai/kling-v3-t2v/generation",
    "kling-v3-i2v": "klingai/kling-v3-i2v/generation",
    "kling-v3-omni-t2v": "klingai/kling-v3-omni-t2v/generation",
    "kling-v3-omni-i2v": "klingai/kling-v3-omni-i2v/generation",
    "kling-v3-omni-ref2v": "klingai/kling-v3-omni-ref2v/generation",
    "kling-v3-omni-v2v": "klingai/kling-v3-omni-v2v/generation",
    "kling-v3-omni-edit": "klingai/kling-v3-omni-v2v-edit/generation",
    "flashvsr": "mulerouter/flashvsr",
    "veo-3.1": "google/veo-3.1",
    "veo-3.1-fast": "google/veo-3.1-fast",
    "speech-2.8-hd": "minimax/speech-2.8-hd/generation",
    "speech-2.8-turbo": "minimax/speech-2.8-turbo/generation",
    "music-2.5": "minimax/music-2.5/generation",
    "music-2.0": "minimax/music-2.0/generation",
}

GREEN_SCREEN_PROMPT_SUFFIX = (
    ", filmed inside a professional broadcast studio in front of a completely flat solid bright #00FF00 "
    "chromakey green cyclorama wall, natural soft studio key lighting, zero green color spill on skin or clothes, "
    "zero shadows or gradients on the green wall, photorealistic live-action camera footage, "
    "locked static tripod camera, subject centered with clean headroom"
)

GREEN_SCREEN_NEGATIVE_PROMPT = (
    "white sticker outline, die-cut cutout border, white halo stroke, sticker contour, "
    "green clothing, green shirt, green tie, green eyes, green jewelry, green props, "
    "uneven background, studio equipment visible, floor crease, vignette, heavy shadows on backdrop, "
    "green rim light, blurry edges, watermark, subtitles, text overlay, split screen, frame border"
)

BLACK_VFX_PROMPT_SUFFIX = (
    ", isolated on a pure pitch-black #000000 void background, high-contrast self-luminous emission, "
    "zero background gray haze, clean falloff to pure black for screen blend compositing, no text or watermark"
)


def load_api_key() -> str:
    """Load MULERUN_API_KEY from environment or repo .env without ever printing it."""
    if os.environ.get("MULERUN_API_KEY"):
        return os.environ["MULERUN_API_KEY"].strip()
    env_p = STUDIO_ROOT / ".env"
    if env_p.exists():
        for raw in env_p.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("export "):
                line = line[7:].strip()
            if line.startswith("MULERUN_API_KEY="):
                val = line.split("=", 1)[1].strip().strip('"').strip("'")
                if val:
                    return val
    raise RuntimeError(
        "MULERUN_API_KEY not found in environment or .env. Copy .env.example to .env and set MULERUN_API_KEY if this project requires AI video / green-screen cutouts."
    )


def load_models_catalog() -> dict[str, Any]:
    if not MODELS_JSON_PATH.exists():
        raise FileNotFoundError(f"MuleRun model catalog missing at {MODELS_JSON_PATH}")
    return json.loads(MODELS_JSON_PATH.read_text(encoding="utf-8"))


def resolve_route(model_query: str, catalog: dict[str, Any]) -> dict[str, Any]:
    canonical = MODEL_ALIASES.get(model_query, model_query)
    live_routes: list[dict[str, Any]] = catalog.get("studio", {}).get("live", [])
    for route in live_routes:
        if route["id"] == canonical or route["api_path"] == canonical:
            return route
    # Substring fallback if unambiguous
    matches = [r for r in live_routes if canonical.lower() in r["id"].lower()]
    if len(matches) == 1:
        return matches[0]
    if len(matches) > 1:
        ids = ", ".join(r["id"] for r in matches[:8])
        raise ValueError(f"Ambiguous model '{model_query}'. Matches: {ids}")
    raise ValueError(
        f"Unknown MuleRun Studio route '{model_query}'. Run with --list-models to inspect all 62 live routes."
    )


def encode_media_input(val: str | None) -> str | None:
    """Pass HTTP(S)/data URLs straight through, or convert local image/audio/video file to a data URI."""
    if not val:
        return None
    if val.startswith(("http://", "https://", "data:")):
        return val
    path = pathlib.Path(val).expanduser()
    if not path.is_absolute():
        path = (pathlib.Path.cwd() / path).resolve()
    if not path.exists():
        raise FileNotFoundError(f"Input media file does not exist: {path}")
    mime, _ = mimetypes.guess_type(str(path))
    mime = mime or "application/octet-stream"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def slugify(text: str, max_len: int = 38) -> str:
    clean = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    if not clean:
        clean = "clip"
    return clean[:max_len].strip("-")


def load_manifest() -> dict[str, Any]:
    ASSET_LIB_ROOT.mkdir(parents=True, exist_ok=True)
    if MANIFEST_PATH.exists():
        try:
            return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            pass
    return {
        "schema": "launch-video-studio.video-library.v1",
        "policy": (
            "Permanent studio archive of all AI-generated raw video/audio masters and chroma-keyed "
            "transparent .alpha.webm overlays. NEVER delete raw takes or leave assets on expiring CDN URLs; "
            "stage copies into public/<slug>/video-assets/ for Remotion rendering."
        ),
        "updated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "assets": [],
    }


def save_manifest(manifest: dict[str, Any]) -> None:
    ASSET_LIB_ROOT.mkdir(parents=True, exist_ok=True)
    manifest["updated_at"] = dt.datetime.now(dt.timezone.utc).isoformat()
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def upsert_asset_record(record: dict[str, Any]) -> None:
    manifest = load_manifest()
    assets: list[dict[str, Any]] = manifest.setdefault("assets", [])
    for idx, existing in enumerate(assets):
        if existing.get("id") == record["id"]:
            merged = {**existing, **record}
            assets[idx] = merged
            save_manifest(manifest)
            return
    assets.append(record)
    save_manifest(manifest)


def probe_media(path: pathlib.Path) -> dict[str, Any]:
    cmd = [
        FFPROBE_BIN,
        "-v",
        "error",
        "-show_entries",
        "format=duration,size:stream=index,codec_name,codec_type,width,height,pix_fmt,r_frame_rate",
        "-of",
        "json",
        str(path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        return {}
    try:
        data = json.loads(res.stdout)
    except json.JSONDecodeError:
        return {}

    info: dict[str, Any] = {
        "duration_sec": round(float(data.get("format", {}).get("duration", 0.0) or 0.0), 3),
        "bytes": int(data.get("format", {}).get("size", 0) or path.stat().st_size),
        "has_audio": False,
    }
    for stream in data.get("streams", []):
        if stream.get("codec_type") == "video" and "width" not in info:
            info["width"] = int(stream.get("width", 0) or 0)
            info["height"] = int(stream.get("height", 0) or 0)
            info["codec"] = stream.get("codec_name")
            info["pix_fmt"] = stream.get("pix_fmt")
            r_fps = stream.get("r_frame_rate", "0/1")
            if "/" in r_fps:
                num, den = r_fps.split("/", 1)
                info["fps"] = round(float(num) / max(1.0, float(den)), 2)
        elif stream.get("codec_type") == "audio":
            info["has_audio"] = True
    return info


def extract_poster_frame(video_path: pathlib.Path, poster_path: pathlib.Path, at_sec: float = 0.5) -> None:
    poster_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        FFMPEG_BIN,
        "-y",
        "-ss",
        f"{max(0.0, at_sec):.2f}",
        "-i",
        str(video_path),
        "-frames:v",
        "1",
        str(poster_path),
    ]
    subprocess.run(cmd, capture_output=True, check=False)


def sample_perimeter_green_hex(video_path: pathlib.Path, duration_sec: float) -> str:
    """
    Sample outer perimeter pixels across 3 timestamps (start, middle, end) to measure
    the exact RGB color of the generated green backdrop (defeating AI #00FF00 hue drift).
    """
    timestamps = sorted({0.15, max(0.2, duration_sec * 0.5), max(0.25, duration_sec - 0.25)})
    green_samples: list[tuple[int, int, int]] = []

    with tempfile.TemporaryDirectory() as tmpdir:
        for idx, ts in enumerate(timestamps):
            frame_png = pathlib.Path(tmpdir) / f"sample_{idx}.png"
            subprocess.run(
                [
                    FFMPEG_BIN,
                    "-y",
                    "-ss",
                    f"{ts:.2f}",
                    "-i",
                    str(video_path),
                    "-frames:v",
                    "1",
                    str(frame_png),
                ],
                capture_output=True,
                check=False,
            )
            if not frame_png.exists():
                continue
            img = Image.open(frame_png).convert("RGB")
            w, h = img.size
            margin_x = max(8, int(w * 0.06))
            margin_y = max(8, int(h * 0.06))
            # Sample top border, left border, right border (avoid bottom center where presenter torso stands!)
            coords: list[tuple[int, int]] = []
            for x in range(4, w - 4, max(8, w // 32)):
                for y in range(4, margin_y, max(4, margin_y // 3)):
                    coords.append((x, y))
            for y in range(margin_y, int(h * 0.78), max(8, h // 24)):
                for x in list(range(4, margin_x, max(4, margin_x // 3))) + list(
                    range(w - margin_x, w - 4, max(4, margin_x // 3))
                ):
                    coords.append((x, y))

            px = img.load()
            for x, y in coords:
                r, g, b = px[x, y]
                # Keep pixels where green clearly dominates red & blue
                if g > 85 and g > r * 1.22 and g > b * 1.22:
                    green_samples.append((r, g, b))

    if not green_samples:
        return "00FF00"

    rs = sorted(p[0] for p in green_samples)
    gs = sorted(p[1] for p in green_samples)
    bs = sorted(p[2] for p in green_samples)
    mid = len(green_samples) // 2
    return f"{rs[mid]:02X}{gs[mid]:02X}{bs[mid]:02X}"


def evaluate_alpha_frame(
    raw_frame_path: pathlib.Path,
    alpha_webm_path: pathlib.Path,
    qa_out_path: pathlib.Path,
    at_sec: float,
) -> dict[str, float]:
    """
    Decode a mid-clip RGBA frame from `.alpha.webm` explicitly using `-c:v libvpx-vp9`
    (required so FFmpeg decodes the WebM VP9 alpha side-data plane!), measure matte ratios,
    and render a 3-panel visual QA card (`Raw Green Screen` | `Alpha Matte` | `UI Composite`).
    """
    with tempfile.TemporaryDirectory() as tmpdir:
        rgba_png = pathlib.Path(tmpdir) / "decoded_rgba.png"
        subprocess.run(
            [
                FFMPEG_BIN,
                "-y",
                "-c:v",
                "libvpx-vp9",
                "-ss",
                f"{max(0.0, at_sec):.2f}",
                "-i",
                str(alpha_webm_path),
                "-frames:v",
                "1",
                str(rgba_png),
            ],
            capture_output=True,
            check=False,
        )
        if not rgba_png.exists():
            return {"transparent_ratio": 0.0, "opaque_ratio": 1.0, "semi_ratio": 0.0}

        rgba = Image.open(rgba_png).convert("RGBA")
        raw_img = Image.open(raw_frame_path).convert("RGBA") if raw_frame_path.exists() else rgba.copy()

        w, h = rgba.size
        alpha_band = rgba.getchannel("A")
        hist = alpha_band.histogram()
        total_px = max(1, w * h)
        transparent_px = sum(hist[:20])
        opaque_px = sum(hist[225:])
        semi_px = total_px - transparent_px - opaque_px

        # Build 3-panel QA inspection card scaled to height 540
        target_h = 540
        target_w = max(240, int(round(w * (target_h / max(1, h)))))
        raw_s = raw_img.resize((target_w, target_h), Image.Resampling.LANCZOS)
        rgba_s = rgba.resize((target_w, target_h), Image.Resampling.LANCZOS)
        alpha_s = rgba_s.getchannel("A").convert("RGB")

        # Panel 3: Top half dark studio slate (#0F172A), bottom half warm editorial paper (#F8FAFC) + grid
        comp_bg = Image.new("RGBA", (target_w, target_h), (15, 23, 42, 255))
        draw = ImageDraw.Draw(comp_bg)
        tile = 24
        for yy in range(0, target_h, tile):
            for xx in range(0, target_w, tile):
                is_alt = ((xx // tile) + (yy // tile)) % 2 == 0
                if yy < target_h // 2:
                    col = (24, 34, 58, 255) if is_alt else (15, 23, 42, 255)
                else:
                    col = (241, 245, 249, 255) if is_alt else (226, 232, 240, 255)
                draw.rectangle([xx, yy, xx + tile, yy + tile], fill=col)
        comp_s = Image.alpha_composite(comp_bg, rgba_s)

        gap = 12
        sheet = Image.new("RGB", (target_w * 3 + gap * 4, target_h + gap * 2), (9, 9, 11))
        sheet.paste(raw_s.convert("RGB"), (gap, gap))
        sheet.paste(alpha_s, (gap * 2 + target_w, gap))
        sheet.paste(comp_s.convert("RGB"), (gap * 3 + target_w * 2, gap))
        qa_out_path.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(qa_out_path, format="PNG")

        return {
            "transparent_ratio": round(transparent_px / total_px, 4),
            "opaque_ratio": round(opaque_px / total_px, 4),
            "semi_ratio": round(semi_px / total_px, 4),
        }


def keylight_process_frame(
    arr_u8: np.ndarray,
    bg_norm_excess: float,
    low_mult: float = 0.20,
    high_mult: float = 0.55,
    despill_strength: float = 0.92,
    auto_peel_sticker: bool = True,
) -> tuple[np.ndarray, bool]:
    """
    AE Keylight-grade Normalized Green-Difference Matte + Luminance-Preserving Despill
    + Automatic AI White-Sticker-Outline Peeler.

    Why Normalized Green-Difference `(G - max(R, B)) / max(G, 32)` beats RGB `colorkey` & YUV `chromakey`:
    - Human skin (`R > G > B`), charcoal/black/white clothing (`G - max(R, B) <= 3`), hair, and eyes
      NEVER have positive green dominance, so foreground subjects remain 100.0% solid opaque with zero pinholes,
      even when AI video models tone-map `#00FF00` to desaturated olive studio green (`#61A54D`).
    """
    arr = arr_u8.astype(np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    max_rb = np.maximum(r, b)
    excess = g - max_rb
    norm_excess = excess / np.maximum(g, 32.0)

    low = max(0.052, bg_norm_excess * low_mult)
    high = max(low + 0.075, bg_norm_excess * high_mult)

    alpha_f = 1.0 - np.clip((norm_excess - low) / (high - low), 0.0, 1.0)
    alpha_f = np.where(excess < 6.5, 1.0, alpha_f)

    did_peel = False
    if auto_peel_sticker:
        min_rgb = np.minimum(np.minimum(r, g), b)
        max_rgb = np.maximum(max_rb, g)
        bg_bool = alpha_f < 0.85
        white_candidate = (min_rgb > 175.0) & ((max_rgb - min_rgb) < 55.0)

        # Quick check: is there an outer white die-cut ring immediately adjacent to the green background?
        ring = bg_bool.copy()
        ring[1:, :] |= bg_bool[:-1, :]
        ring[:-1, :] |= bg_bool[1:, :]
        ring[:, 1:] |= bg_bool[:, :-1]
        ring[:, :-1] |= bg_bool[:, 1:]
        outer_contact = ring & (~bg_bool)
        contact_count = int(outer_contact.sum())
        white_contact_ratio = (
            float((outer_contact & white_candidate).sum()) / max(1, contact_count)
        )

        if white_contact_ratio > 0.38:
            frontier = bg_bool.copy()
            # Also seed bottom-edge closed under-arm white sticker pockets
            frontier[-1, :] |= white_candidate[-1, :]
            peeled = frontier & (~bg_bool)
            for _ in range(72):
                dil = frontier.copy()
                dil[1:, :] |= frontier[:-1, :]
                dil[:-1, :] |= frontier[1:, :]
                dil[:, 1:] |= frontier[:, :-1]
                dil[:, :-1] |= frontier[:, 1:]
                newly = dil & white_candidate & (~bg_bool) & (~peeled)
                if not newly.any():
                    break
                peeled |= newly
                frontier = newly

            if peeled.mean() > 0.0015:
                did_peel = True
                alpha_f = np.where(peeled | bg_bool, 0.0, alpha_f)
                alpha_u8 = (alpha_f * 255.0).astype(np.uint8)
                alpha_img = (
                    Image.fromarray(alpha_u8, mode="L")
                    .filter(ImageFilter.MinFilter(3))
                    .filter(ImageFilter.GaussianBlur(radius=1.0))
                )
                alpha_f = np.array(alpha_img, dtype=np.float32) / 255.0

    # Luminance-preserving Keylight despill (restores perceived luma so hair/skin edges stay natural)
    spill = np.maximum(0.0, g - (r * 0.45 + b * 0.45 + max_rb * 0.10))
    g_clean = g - spill * despill_strength
    r_clean = np.clip(r + spill * 0.22, 0, 255)
    g_clean = np.clip(g_clean + spill * 0.12, 0, 255)
    b_clean = np.clip(b + spill * 0.22, 0, 255)

    rgba_u8 = np.stack([r_clean, g_clean, b_clean, np.clip(alpha_f * 255.0, 0, 255)], axis=-1).astype(np.uint8)
    return rgba_u8, did_peel


def run_broadcast_chroma_key(
    input_mp4: pathlib.Path,
    output_alpha_webm: pathlib.Path,
    qa_png_path: pathlib.Path,
    key_hex_override: str | None = None,
    similarity: float = 0.20,
    blend: float = 0.07,
    despill_mix: float = 0.92,
    export_prores4444: bool = False,
) -> dict[str, Any]:
    """
    Convert a green-screen `.mp4` into a despilled, pinhole-free VP9 `.alpha.webm`
    (plus optional ProRes 4444 `.alpha.mov`) using streaming NumPy AE-Keylight
    Normalized Green-Difference Matte + Luminance-Preserving Despill + Sticker-Halo Peeling.
    """
    meta = probe_media(input_mp4)
    w = int(meta.get("width") or 1920)
    h = int(meta.get("height") or 1080)
    fps = float(meta.get("fps") or 30.0)
    dur = float(meta.get("duration_sec") or 5.0)
    mid_sec = max(0.15, dur * 0.45)

    sampled_hex = (key_hex_override or sample_perimeter_green_hex(input_mp4, dur)).upper().lstrip("#")
    sr = int(sampled_hex[0:2], 16)
    sg = int(sampled_hex[2:4], 16)
    sb = int(sampled_hex[4:6], 16)
    bg_norm_excess = max(0.16, (sg - max(sr, sb)) / max(float(sg), 32.0))

    output_alpha_webm.parent.mkdir(parents=True, exist_ok=True)

    # Stream raw RGB24 frames out of FFmpeg -> process via vectorized NumPy Keylight -> pipe RGBA into VP9 encoder
    decoder_cmd = [
        FFMPEG_BIN,
        "-v",
        "error",
        "-i",
        str(input_mp4),
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ]
    encoder_cmd = [
        FFMPEG_BIN,
        "-y",
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgba",
        "-s",
        f"{w}x{h}",
        "-r",
        f"{fps:.3f}",
        "-i",
        "-",
    ]
    if meta.get("has_audio"):
        encoder_cmd += ["-i", str(input_mp4), "-map", "0:v:0", "-map", "1:a:0", "-c:a", "libopus", "-b:a", "128k"]
    else:
        encoder_cmd += ["-an"]

    encoder_cmd += [
        "-c:v",
        "libvpx-vp9",
        "-pix_fmt",
        "yuva420p",
        "-b:v",
        "0",
        "-crf",
        "22",
        "-row-mt",
        "1",
        "-auto-alt-ref",
        "0",
        str(output_alpha_webm),
    ]

    frame_bytes = w * h * 3
    frame_count = 0
    sticker_peeled_frames = 0

    dec = subprocess.Popen(decoder_cmd, stdout=subprocess.PIPE)
    enc = subprocess.Popen(encoder_cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    assert dec.stdout is not None and enc.stdin is not None

    try:
        while True:
            buf = dec.stdout.read(frame_bytes)
            if not buf or len(buf) < frame_bytes:
                break
            rgb = np.frombuffer(buf, dtype=np.uint8).reshape((h, w, 3))
            rgba, did_peel = keylight_process_frame(
                rgb,
                bg_norm_excess=bg_norm_excess,
                low_mult=similarity,
                despill_strength=despill_mix,
                auto_peel_sticker=True,
            )
            if did_peel:
                sticker_peeled_frames += 1
            enc.stdin.write(rgba.tobytes())
            frame_count += 1
    finally:
        dec.stdout.close()
        enc.stdin.close()
        dec.wait()
        enc_err = enc.stderr.read() if enc.stderr else b""
        if enc.stderr:
            enc.stderr.close()
        enc.wait()

    if enc.returncode != 0:
        raise RuntimeError(f"FFmpeg VP9 alpha encode failed:\n{enc_err.decode('utf-8', errors='replace')[-800:]}")

    with tempfile.TemporaryDirectory() as tmpdir:
        raw_mid_png = pathlib.Path(tmpdir) / "raw_mid.png"
        extract_poster_frame(input_mp4, raw_mid_png, at_sec=mid_sec)
        stats = evaluate_alpha_frame(raw_mid_png, output_alpha_webm, qa_png_path, at_sec=mid_sec)

    prores_path_rel: str | None = None
    if export_prores4444:
        prores_out = output_alpha_webm.with_suffix(".mov")
        subprocess.run(
            [
                FFMPEG_BIN,
                "-y",
                "-c:v",
                "libvpx-vp9",
                "-i",
                str(output_alpha_webm),
                "-c:v",
                "prores_ks",
                "-profile:v",
                "4444",
                "-pix_fmt",
                "yuva444p10le",
                "-c:a",
                "pcm_s16le" if meta.get("has_audio") else "copy",
                str(prores_out),
            ],
            capture_output=True,
            check=False,
        )
        if prores_out.exists():
            prores_path_rel = str(prores_out.relative_to(STUDIO_ROOT))

    return {
        "engine": "keylight-green-difference-v2",
        "sampled_bg_hex": f"#{sampled_hex}",
        "bg_norm_excess": round(bg_norm_excess, 4),
        "frames_processed": frame_count,
        "sticker_halo_peeled": sticker_peeled_frames > 0,
        "despill_mix": despill_mix,
        "prores4444_mov": prores_path_rel,
        **stats,
    }


def normalize_payload_for_route(route: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    """
    Auto-normalize tricky vendor parameter differences documented in `docs/apis/mulerun/models.json`:
    - `size`: convert `1920x1080` <-> `1920*1080` to match route `param_enums.size`.
    - `resolution`: convert `1080p` <-> `1080P` to match Alibaba (`1080P`) vs CarrotHub (`1080p`).
    """
    norm = dict(payload)
    enums = route.get("param_enums") or {}

    if "size" in norm and isinstance(norm["size"], str):
        raw_size = norm["size"].strip()
        size_enums: list[str] = enums.get("size", [])
        if size_enums:
            if any("*" in e for e in size_enums):
                raw_size = raw_size.lower().replace("x", "*")
            elif any("x" in e for e in size_enums):
                raw_size = raw_size.lower().replace("*", "x")
        elif route.get("family") == "wan":
            raw_size = raw_size.lower().replace("x", "*")
        norm["size"] = raw_size

    if "resolution" in norm and isinstance(norm["resolution"], str):
        raw_res = norm["resolution"].strip()
        res_enums: list[str] = enums.get("resolution", [])
        if res_enums:
            for candidate in res_enums:
                if candidate.lower() == raw_res.lower():
                    raw_res = candidate
                    break
        elif route.get("provider") == "carrothub":
            raw_res = raw_res.lower()
        elif route.get("provider") in ("alibaba", "mulerouter"):
            raw_res = raw_res.upper()
        norm["resolution"] = raw_res

    # Validate required_params before spending credits
    missing = [k for k in route.get("required_params", []) if k not in norm or norm[k] in (None, "")]
    if missing:
        raise ValueError(
            f"Route '{route['id']}' ({route['api_path']}) requires missing params: {missing}. "
            f"Provided keys: {sorted(norm.keys())}"
        )
    return norm


def http_json(
    method: str,
    url: str,
    api_key: str,
    payload: dict[str, Any] | None = None,
    timeout: int = 45,
) -> tuple[int, dict[str, Any]]:
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
        "User-Agent": "LaunchVideoStudio-MuleRun/1.0",
    }
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except json.JSONDecodeError:
            parsed = {"raw_error": body}
        return err.code, parsed


def submit_and_poll_studio_task(
    route: dict[str, Any],
    payload: dict[str, Any],
    api_key: str,
    timeout_sec: int = 600,
    poll_interval_sec: float = 4.0,
) -> tuple[str, Any, dict[str, Any]]:
    submit_url = f"{MULERUN_BASE_URL}{route['api_path']}"
    status_code, created = http_json("POST", submit_url, api_key, payload=payload)

    # Self-heal integer vs string `duration` if OpenAPI schema expects the opposite type
    if status_code == 400 and "duration" in payload:
        alt_payload = dict(payload)
        alt_payload["duration"] = (
            str(payload["duration"]) if isinstance(payload["duration"], int) else int(str(payload["duration"]))
        )
        status_code2, created2 = http_json("POST", submit_url, api_key, payload=alt_payload)
        if 200 <= status_code2 < 300:
            status_code, created, payload = status_code2, created2, alt_payload

    if not (200 <= status_code < 300):
        raise RuntimeError(
            f"MuleRun task creation failed [{status_code}] on {route['api_path']}: "
            f"{json.dumps(created, ensure_ascii=False)}"
        )

    task_info = created.get("task_info") or {}
    task_id = task_info.get("id") or created.get("id")
    if not task_id:
        raise RuntimeError(f"Unexpected task creation response (no task_info.id): {created}")

    poll_template = route.get("poll_path") or f"{route['api_path']}/{{task_id}}"
    poll_url = f"{MULERUN_BASE_URL}{poll_template.replace('{task_id}', str(task_id))}"
    result_key = route.get("result_key", "videos")

    print(f"[MuleRun] Submitted {route['id']} -> task_id={task_id} (polling {poll_template})")
    t0 = time.time()
    last_status = ""
    while time.time() - t0 < timeout_sec:
        time.sleep(poll_interval_sec)
        p_code, p_data = http_json("GET", poll_url, api_key, timeout=45)
        if p_code == 429:
            time.sleep(poll_interval_sec * 2)
            continue
        if not (200 <= p_code < 300):
            raise RuntimeError(f"Poll HTTP {p_code} for {task_id}: {p_data}")

        p_info = p_data.get("task_info") or {}
        st = str(p_info.get("status") or p_data.get("status") or "").lower()
        if st != last_status:
            elapsed = int(time.time() - t0)
            print(f"  [{elapsed:3d}s] status={st}")
            last_status = st

        if st in ("completed", "succeeded", "success"):
            items = p_data.get(result_key)
            if not items and isinstance(p_data.get("output"), dict):
                items = p_data["output"].get(result_key)
            if not items:
                raise RuntimeError(
                    f"Task {task_id} succeeded, but '{result_key}' is empty in response: {p_data}"
                )
            first_output = items[0] if isinstance(items, list) else items
            return str(task_id), first_output, p_data

        if st in ("failed", "error", "canceled", "cancelled"):
            err_detail = p_info.get("error") or p_data.get("error") or p_data
            raise RuntimeError(f"Task {task_id} failed: {json.dumps(err_detail, ensure_ascii=False)}")

    raise TimeoutError(f"MuleRun task {task_id} timed out after {timeout_sec}s")


def download_output_to_file(output_val: Any, dest_path: pathlib.Path) -> None:
    """Download CDN URL OR decode hex-encoded bytes (e.g. MiniMax Speech default hex MP3)."""
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(output_val, dict):
        output_val = output_val.get("url") or output_val.get("video_url") or output_val.get("audio_url")
    if not isinstance(output_val, str) or not output_val:
        raise ValueError(f"Unsupported task output value: {type(output_val)}")

    # MiniMax Speech without output_format="url" returns hex-encoded MP3 bytes ("494433..." = ID3)
    if not output_val.startswith(("http://", "https://")) and re.fullmatch(r"[0-9a-fA-F]{64,}", output_val):
        dest_path.write_bytes(bytes.fromhex(output_val))
        return

    req = urllib.request.Request(
        output_val,
        headers={"User-Agent": "LaunchVideoStudio-AssetArchiver/1.0"},
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        dest_path.write_bytes(resp.read())


def stage_asset_to_project(asset_id: str, project_slug: str) -> dict[str, str]:
    """Copy an archived asset (raw + alpha_webm + poster) into `public/<project_slug>/video-assets/`."""
    manifest = load_manifest()
    rec = next((a for a in manifest.get("assets", []) if a.get("id") == asset_id), None)
    if not rec:
        raise KeyError(f"Asset '{asset_id}' not found in {MANIFEST_PATH}")

    stage_dir = STUDIO_ROOT / "public" / project_slug / "video-assets"
    stage_dir.mkdir(parents=True, exist_ok=True)
    staged: dict[str, str] = {}

    for key in ("raw_file", "alpha_webm", "poster_png"):
        rel = rec.get(key)
        if not rel:
            continue
        src = STUDIO_ROOT / rel
        if not src.exists():
            continue
        dst = stage_dir / src.name
        shutil.copy2(src, dst)
        # Remotion staticFile() path is relative to `public/`
        staged[key] = f"{project_slug}/video-assets/{dst.name}"

    staged_map = rec.setdefault("staged_copies", {})
    staged_map[project_slug] = staged
    upsert_asset_record(rec)
    return staged


def cmd_list_models(args: argparse.Namespace) -> None:
    catalog = load_models_catalog()
    live = catalog.get("studio", {}).get("live", [])
    if args.modality:
        live = [r for r in live if r.get("modality") == args.modality]
    print(f"MuleRun Verified Live Studio Routes ({len(live)}):")
    for r in live:
        req = ",".join(r.get("required_params", [])) or "-"
        tags = f" [{' '.join(r.get('tags', []))}]" if r.get("tags") else ""
        print(f"  {r['id']:44s} | {r['modality']:5s} | {r['category']:24s} | req={req}{tags}")


def cmd_list_or_search_assets(args: argparse.Namespace) -> None:
    manifest = load_manifest()
    assets: list[dict[str, Any]] = manifest.get("assets", [])
    kw = (args.search_assets or "").strip().lower()
    cat = (args.category or "").strip().lower()

    filtered = []
    for a in assets:
        if cat and a.get("category", "").lower() != cat:
            continue
        if kw:
            hay = json.dumps(a, ensure_ascii=False).lower()
            if kw not in hay:
                continue
        filtered.append(a)

    print(f"Studio Video Asset Library ({len(filtered)}/{len(assets)} assets in {MANIFEST_PATH}):")
    for a in filtered:
        alpha_badge = " [ALPHA .webm]" if a.get("alpha_webm") else ""
        dims = f"{a.get('width', '?')}x{a.get('height', '?')} {a.get('duration_sec', '?')}s"
        print(f"  - {a['id']} ({a.get('category')}, {a.get('model_id')}, {dims}){alpha_badge}")
        if a.get("raw_file"):
            print(f"      raw:   {a['raw_file']}")
        if a.get("alpha_webm"):
            print(f"      alpha: {a['alpha_webm']}")
        if a.get("prompt"):
            p_short = a["prompt"][:110] + ("..." if len(a["prompt"]) > 110 else "")
            print(f"      prompt: {p_short}")


def cmd_key_existing(args: argparse.Namespace) -> None:
    src = pathlib.Path(args.key_existing).expanduser().resolve()
    if not src.exists():
        raise FileNotFoundError(f"Video file not found: {src}")

    category = args.category or "green-screen"
    cat_dir = ASSET_LIB_ROOT / category
    cat_dir.mkdir(parents=True, exist_ok=True)

    digest = hashlib.sha256(src.read_bytes()).hexdigest()[:8]
    base_slug = slugify(args.slug or src.stem)
    asset_id = f"{base_slug}-{digest}"

    archived_mp4 = cat_dir / f"{asset_id}.mp4"
    if src != archived_mp4:
        shutil.copy2(src, archived_mp4)

    alpha_webm = cat_dir / f"{asset_id}.alpha.webm"
    poster_png = cat_dir / f"{asset_id}-poster.png"
    qa_png = cat_dir / f"{asset_id}-key-qa.png"

    extract_poster_frame(archived_mp4, poster_png, at_sec=0.5)
    key_stats = run_broadcast_chroma_key(
        input_mp4=archived_mp4,
        output_alpha_webm=alpha_webm,
        qa_png_path=qa_png,
        key_hex_override=args.key_color,
        similarity=args.similarity,
        blend=args.blend,
        despill_mix=args.despill_mix,
        export_prores4444=args.prores4444,
    )
    meta = probe_media(archived_mp4)
    tags = [t.strip() for t in (args.tags or "").split(",") if t.strip()]

    record: dict[str, Any] = {
        "id": asset_id,
        "category": category,
        "mode": "key-existing",
        "model_id": "offline-ffmpeg-chromakey",
        "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "prompt": args.prompt or f"Chroma-keyed from {src.name}",
        "raw_file": str(archived_mp4.relative_to(STUDIO_ROOT)),
        "alpha_webm": str(alpha_webm.relative_to(STUDIO_ROOT)),
        "poster_png": str(poster_png.relative_to(STUDIO_ROOT)),
        "qa_sheet_png": str(qa_png.relative_to(STUDIO_ROOT)),
        "has_alpha": True,
        "chroma_key_stats": key_stats,
        "tags": tags,
        **meta,
    }
    upsert_asset_record(record)
    if args.project:
        staged = stage_asset_to_project(asset_id, args.project)
        print(f"[Staged -> public/{args.project}/video-assets/] {json.dumps(staged, ensure_ascii=False)}")

    print(f"[Archived Green-Screen Asset] id={asset_id}")
    print(f"  Raw MP4:    {record['raw_file']}")
    print(f"  Alpha WebM: {record['alpha_webm']}")
    print(f"  QA Sheet:   {record['qa_sheet_png']}")
    print(f"  Key Stats:  {json.dumps(key_stats, ensure_ascii=False)}")


def build_generation_plan(
    args: argparse.Namespace,
    catalog: dict[str, Any],
) -> tuple[dict[str, Any], dict[str, Any], str, bool]:
    """
    Determine `(route, payload, archive_category, should_chroma_key)` from `--mode` and CLI flags.
    """
    mode = args.mode
    use_green_screen = bool(args.green_screen or mode == "green-screen")
    use_black_vfx = bool(args.black_vfx)

    # Pick smart default model per creative mode when `--model` is not specified
    default_model_by_mode: dict[str, str] = {
        "talking-head": "wan2.6-i2v-spark" if args.image else "wan2.6-t2v-spark",
        "green-screen": "wan2.6-i2v-spark" if args.image else "wan2.6-t2v-spark",
        "broll": "wan2.6-i2v-spark" if args.image else "wan2.6-t2v-spark",
        "draft": "wan2.2-t2v-plus",
        "keyframe-morph": "wan2.1-kf2v-plus",
        "character-animate": "wan-animate",
        "vace-edit": "wan2.1-vace-plus",
        "upscale": "flashvsr",
        "tts": "speech-2.8-turbo",
    }
    chosen_model = args.model or default_model_by_mode.get(mode, "wan2.6-t2v-spark")
    route = resolve_route(chosen_model, catalog)

    category_by_mode = {
        "talking-head": "talking-head",
        "green-screen": "green-screen",
        "broll": "broll",
        "draft": "broll",
        "keyframe-morph": "morph-and-edit",
        "character-animate": "morph-and-edit",
        "vace-edit": "morph-and-edit",
        "upscale": "morph-and-edit",
        "tts": "audio",
    }
    category = args.category or category_by_mode.get(mode, "broll")

    # Engineer prompt & negative prompt
    raw_prompt = (args.prompt or "").strip()
    neg_prompt = (args.negative_prompt or "").strip()

    if mode == "talking-head" and raw_prompt and "camera" not in raw_prompt.lower():
        raw_prompt = (
            f"{raw_prompt}, natural confident founder speaking directly to camera lens, "
            "authentic micro-expressions and subtle conversational hand gestures, sharp eye contact, "
            "cinematic 50mm portrait lens"
        )

    if use_green_screen and raw_prompt:
        raw_prompt = f"{raw_prompt}{GREEN_SCREEN_PROMPT_SUFFIX}"
        neg_prompt = f"{neg_prompt}, {GREEN_SCREEN_NEGATIVE_PROMPT}".strip(", ")
    elif use_black_vfx and raw_prompt:
        raw_prompt = f"{raw_prompt}{BLACK_VFX_PROMPT_SUFFIX}"

    payload: dict[str, Any] = {}
    accepted = set(route.get("accepted_params") or [])

    if mode == "tts":
        if not raw_prompt:
            raise ValueError("--prompt (the spoken text) is required for --mode tts")
        payload = {
            "prompt": raw_prompt,
            "voice_setting": {"voice_id": args.voice_id or "Wise_Woman"},
            "output_format": "url",
        }
    elif mode == "upscale":
        if not args.video:
            raise ValueError("--video <url_or_path> is required for --mode upscale (FlashVSR)")
        payload = {
            "video": encode_media_input(args.video),
            "resolution": args.resolution or "1080p",
        }
    elif mode == "character-animate":
        if not (args.image and args.video):
            raise ValueError("--image <portrait> and --video <driver_video> are required for --mode character-animate")
        payload = {
            "image": encode_media_input(args.image),
            "video": encode_media_input(args.video),
            "mode": args.animate_mode or "animate",
            "resolution": args.resolution or "720p",
        }
        if raw_prompt:
            payload["prompt"] = raw_prompt
    elif mode == "keyframe-morph":
        if not (args.image and args.last_frame and raw_prompt):
            raise ValueError("--image, --last-frame, and --prompt are required for --mode keyframe-morph")
        payload = {
            "prompt": raw_prompt,
            "image": encode_media_input(args.image),
            "last_frame": encode_media_input(args.last_frame),
            "resolution": args.resolution or "720P",
            "duration": args.duration or 5,
        }
    elif mode == "vace-edit":
        payload = {
            "model": "wan2.1-vace-plus",
            "function": args.vace_function or "video_outpainting",
            "prompt": raw_prompt or "seamlessly extend scene with matching lighting and motion",
            "size": args.size or "720*1280",
            "duration": args.duration or 5,
        }
        if args.ref_images:
            payload["ref_images_url"] = [encode_media_input(x) for x in args.ref_images]
        elif args.image:
            payload["ref_images_url"] = [encode_media_input(args.image)]
        if args.video:
            payload["video_url"] = encode_media_input(args.video)
    else:
        # Standard T2V / I2V (`talking-head`, `green-screen`, `broll`, `draft`)
        if raw_prompt:
            payload["prompt"] = raw_prompt
        if neg_prompt and (not accepted or "negative_prompt" in accepted):
            payload["negative_prompt"] = neg_prompt

        if args.image:
            img_val = encode_media_input(args.image)
            if "first_frame" in route.get("required_params", []):
                payload["first_frame"] = img_val
            else:
                payload["image"] = img_val

        # Aspect / size / resolution handling
        if args.size:
            if not accepted or "size" in accepted:
                payload["size"] = args.size
        elif args.aspect == "9:16":
            if "size" in accepted:
                size_enums = (route.get("param_enums") or {}).get("size", [])
                payload["size"] = "1080*1920" if (not size_enums or "1080*1920" in size_enums) else size_enums[0]
            elif "aspect_ratio" in accepted:
                payload["aspect_ratio"] = "9:16"
        elif args.aspect == "16:9":
            if "size" in accepted:
                size_enums = (route.get("param_enums") or {}).get("size", [])
                payload["size"] = "1920*1080" if (not size_enums or "1920*1080" in size_enums) else size_enums[0]
            elif "aspect_ratio" in accepted:
                payload["aspect_ratio"] = "16:9"

        if args.resolution and (not accepted or "resolution" in accepted):
            payload["resolution"] = args.resolution
        elif "resolution" in accepted and "size" not in payload:
            res_enums = (route.get("param_enums") or {}).get("resolution", [])
            payload["resolution"] = res_enums[-1] if res_enums else "1080P"

        if args.duration and (not accepted or "duration" in accepted):
            payload["duration"] = args.duration

        if args.shot_type and (not accepted or "shot_type" in accepted):
            payload["shot_type"] = args.shot_type

        if args.audio_url and (not accepted or "audio_url" in accepted):
            payload["audio_url"] = encode_media_input(args.audio_url)
        elif args.native_audio and (not accepted or "audio" in accepted):
            payload["audio"] = True

        if args.seed is not None and (not accepted or "seed" in accepted):
            payload["seed"] = args.seed

    # Merge any raw JSON overrides (`--extra-json '{"shot_type":"multi"}'`)
    if args.extra_json:
        extra = json.loads(args.extra_json)
        if not isinstance(extra, dict):
            raise ValueError("--extra-json must decode to a JSON object")
        payload.update(extra)

    payload = normalize_payload_for_route(route, payload)
    return route, payload, category, use_green_screen


def cmd_generate(args: argparse.Namespace) -> None:
    catalog = load_models_catalog()
    route, payload, category, should_key = build_generation_plan(args, catalog)

    if args.dry_run:
        print("[Dry Run] Validated MuleRun Studio Request:")
        print(f"  Endpoint: POST {MULERUN_BASE_URL}{route['api_path']}")
        print(f"  Poll:     GET  {MULERUN_BASE_URL}{route['poll_path']}")
        print(f"  Category: {category} | ChromaKey={should_key}")
        # Truncate any base64 data URIs in dry-run preview
        preview = {
            k: (v[:48] + "...<base64>" if isinstance(v, str) and v.startswith("data:") else v)
            for k, v in payload.items()
        }
        print(f"  Payload:  {json.dumps(preview, indent=2, ensure_ascii=False)}")
        return

    api_key = load_api_key()
    task_id, first_output, raw_task_data = submit_and_poll_studio_task(
        route=route,
        payload=payload,
        api_key=api_key,
        timeout_sec=args.timeout,
    )

    short_task = re.sub(r"[^a-zA-Z0-9]", "", task_id)[:8] or hashlib.sha256(task_id.encode()).hexdigest()[:8]
    base_slug = slugify(args.slug or args.prompt or route["id"].split("/")[0])
    asset_id = f"{base_slug}-{short_task}"

    cat_dir = ASSET_LIB_ROOT / category
    cat_dir.mkdir(parents=True, exist_ok=True)

    is_audio = route.get("modality") == "audio"
    ext = ".mp3" if is_audio else ".mp4"
    raw_dest = cat_dir / f"{asset_id}{ext}"
    download_output_to_file(first_output, raw_dest)
    meta = probe_media(raw_dest)

    poster_rel: str | None = None
    alpha_rel: str | None = None
    qa_rel: str | None = None
    key_stats: dict[str, Any] | None = None

    if not is_audio:
        poster_png = cat_dir / f"{asset_id}-poster.png"
        extract_poster_frame(raw_dest, poster_png, at_sec=min(0.5, max(0.1, float(meta.get("duration_sec", 1)) * 0.25)))
        if poster_png.exists():
            poster_rel = str(poster_png.relative_to(STUDIO_ROOT))

        if should_key:
            alpha_webm = cat_dir / f"{asset_id}.alpha.webm"
            qa_png = cat_dir / f"{asset_id}-key-qa.png"
            print(f"[ChromaKey] Sampling green backdrop & despilling {raw_dest.name} -> {alpha_webm.name} ...")
            key_stats = run_broadcast_chroma_key(
                input_mp4=raw_dest,
                output_alpha_webm=alpha_webm,
                qa_png_path=qa_png,
                key_hex_override=args.key_color,
                similarity=args.similarity,
                blend=args.blend,
                despill_mix=args.despill_mix,
                export_prores4444=args.prores4444,
            )
            alpha_rel = str(alpha_webm.relative_to(STUDIO_ROOT))
            qa_rel = str(qa_png.relative_to(STUDIO_ROOT))

    tags = [t.strip() for t in (args.tags or "").split(",") if t.strip()]
    if should_key and "green-screen" not in tags:
        tags.append("green-screen")
    if args.black_vfx and "black-vfx" not in tags:
        tags.append("black-vfx")

    # Redact base64 blobs before logging payload to manifest
    clean_params = {
        k: ("<inline-data-uri>" if isinstance(v, str) and v.startswith("data:") else v)
        for k, v in payload.items()
    }

    record: dict[str, Any] = {
        "id": asset_id,
        "category": category,
        "mode": args.mode,
        "provider": f"MuleRun ({route.get('provider')})",
        "model_id": route["id"],
        "api_path": route["api_path"],
        "task_id": task_id,
        "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "prompt": payload.get("prompt", args.prompt or ""),
        "negative_prompt": payload.get("negative_prompt", ""),
        "params": clean_params,
        "raw_file": str(raw_dest.relative_to(STUDIO_ROOT)),
        "alpha_webm": alpha_rel,
        "poster_png": poster_rel,
        "qa_sheet_png": qa_rel,
        "has_alpha": bool(alpha_rel),
        "chroma_key_stats": key_stats,
        "tags": tags,
        **meta,
    }
    upsert_asset_record(record)

    print(f"\n[Asset Permanently Archived] id={asset_id}")
    print(f"  Manifest:   {MANIFEST_PATH.relative_to(STUDIO_ROOT)}")
    print(f"  Raw Master: {record['raw_file']} ({meta.get('width', '?')}x{meta.get('height', '?')}, {meta.get('duration_sec', '?')}s)")
    if alpha_rel:
        print(f"  Alpha WebM: {alpha_rel}")
        print(f"  Key QA PNG: {qa_rel}")
        print(f"  Key Stats:  {json.dumps(key_stats, ensure_ascii=False)}")

    if args.project:
        staged = stage_asset_to_project(asset_id, args.project)
        print(f"  Staged for Remotion (`staticFile`): {json.dumps(staged, ensure_ascii=False)}")


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="MuleRun Multimodal Video, Green-Screen Chroma-Key & Permanent Studio Asset Engine"
    )
    p.add_argument("--list-models", action="store_true", help="List all 62 verified live MuleRun Studio routes")
    p.add_argument("--modality", choices=["video", "image", "audio"], help="Filter --list-models by modality")
    p.add_argument("--list-assets", action="store_true", help="List archived assets in assets/video-library/manifest.json")
    p.add_argument("--search-assets", metavar="KW", help="Search archived video/alpha assets by keyword/tag")
    p.add_argument("--stage-asset", metavar="ASSET_ID", help="Copy archived asset into public/<project>/video-assets/")
    p.add_argument("--key-existing", metavar="MP4_PATH", help="Run broadcast chroma-key + archive on an existing MP4")

    p.add_argument(
        "--mode",
        default="broll",
        choices=[
            "talking-head",
            "green-screen",
            "broll",
            "draft",
            "keyframe-morph",
            "character-animate",
            "vace-edit",
            "upscale",
            "tts",
        ],
        help="Creative production preset (default: broll)",
    )
    p.add_argument("--model", help="MuleRun model ID or shorthand alias (e.g. wan2.6-t2v-spark, seedance-2.0, kling-v3)")
    p.add_argument("--prompt", help="Scene/presenter prompt (or spoken text for --mode tts)")
    p.add_argument("--negative-prompt", help="Optional negative prompt")
    p.add_argument("--slug", help="Human-readable asset slug prefix (e.g. founder-intro-zh)")
    p.add_argument("--category", help="Override archive subfolder under assets/video-library/")
    p.add_argument("--tags", help="Comma-separated searchable tags for manifest.json")
    p.add_argument("--project", help="Optional project slug to stage copy into public/<project>/video-assets/")

    # Media & format options
    p.add_argument("--image", help="Input portrait / first frame URL or local file path (for I2V / KF2V / Animate)")
    p.add_argument("--last-frame", help="Target end keyframe URL or local file path (for --mode keyframe-morph)")
    p.add_argument("--video", help="Input reference/source video URL or local file (for wan-animate / vace / flashvsr)")
    p.add_argument("--ref-images", nargs="+", help="Reference image URLs/paths for VACE")
    p.add_argument("--audio-url", help="Audio URL/path to drive Wan 2.6 / 2.7 lip-sync or accompaniment")
    p.add_argument("--native-audio", action="store_true", default=True, help="Enable native Wan 2.6 audio generation")
    p.add_argument("--no-native-audio", dest="native_audio", action="store_false", help="Disable native audio")
    p.add_argument("--aspect", choices=["16:9", "9:16", "1:1"], default="16:9", help="Target aspect ratio")
    p.add_argument("--size", help="Explicit pixel size (auto-normalizes * vs x per vendor)")
    p.add_argument("--resolution", help="Explicit resolution tier (auto-normalizes 1080P vs 1080p per vendor)")
    p.add_argument("--duration", type=int, default=5, help="Clip duration in seconds (5, 10, 15)")
    p.add_argument("--shot-type", choices=["single", "multi"], help="Wan 2.6 single vs multi-cut shot mode")
    p.add_argument("--animate-mode", choices=["animate", "replace"], default="animate", help="CarrotHub wan-animate mode")
    p.add_argument(
        "--vace-function",
        choices=["image_reference", "video_repainting", "video_edit", "video_extension", "video_outpainting"],
        default="video_outpainting",
        help="Wan 2.1 VACE editing function",
    )
    p.add_argument("--voice-id", default="Wise_Woman", help="MiniMax Speech 2.8 voice_id")
    p.add_argument("--seed", type=int, help="Optional deterministic seed")
    p.add_argument("--extra-json", help="Raw JSON object merged into request payload")

    # Green-screen & VFX options
    p.add_argument(
        "--green-screen",
        action="store_true",
        help="Shoot on #00FF00 chroma-key backdrop and auto-convert to despilled transparent .alpha.webm",
    )
    p.add_argument("--black-vfx", action="store_true", help="Shoot on pure #000000 void for screen-blend VFX")
    p.add_argument("--key-color", help="Override auto-sampled green hex (e.g. 00FF00)")
    p.add_argument("--similarity", type=float, default=0.23, help="Initial FFmpeg colorkey similarity (0.10-0.40)")
    p.add_argument("--blend", type=float, default=0.07, help="FFmpeg colorkey edge feather blend (0.02-0.15)")
    p.add_argument("--despill-mix", type=float, default=0.72, help="Green spill suppression mix (0.0-1.0)")
    p.add_argument("--prores4444", action="store_true", help="Also export Apple ProRes 4444 .mov alpha master")

    p.add_argument("--timeout", type=int, default=600, help="Max polling timeout in seconds")
    p.add_argument("--dry-run", action="store_true", help="Validate route & payload without calling MuleRun API")
    p.add_argument(
        "--force-override-plan",
        action="store_true",
        help="Explicitly override projects/<project>/visual-match-plan.json FORBIDDEN weapon gate",
    )
    return p


def enforce_project_weapon_plan(project_slug: str | None, mode: str, black_vfx: bool, force_override: bool) -> None:
    """Block chat-recency weapon misuse when a project's visual-match-plan.json forbids a modality."""
    if not project_slug or force_override:
        return
    plan_file = STUDIO_ROOT / "projects" / project_slug / "visual-match-plan.json"
    if not plan_file.exists():
        return
    try:
        plan = json.loads(plan_file.read_text(encoding="utf-8"))
    except Exception:
        return
    mods = ((plan.get("weapon_routing_plan") or {}).get("modalities")) or {}
    if not mods:
        return

    if mode in ("talking-head", "green-screen", "character-animate"):
        rule = mods.get("mulerun_greenscreen_talking_head") or {}
        if rule.get("decision") == "FORBIDDEN":
            raise SystemExit(
                f"[WEAPON_POLICY_BLOCKED] Project '{project_slug}' visual-match-plan.json forbids "
                f"'mulerun_greenscreen_talking_head': {rule.get('reason')}\n"
                f"Do NOT rely on chat recency. Pass --force-override-plan ONLY if the user explicitly requested a presenter."
            )
    elif mode in ("broll", "keyframe-morph", "draft"):
        rule = mods.get("mulerun_ai_broll_or_morph") or {}
        if rule.get("decision") == "FORBIDDEN":
            raise SystemExit(
                f"[WEAPON_POLICY_BLOCKED] Project '{project_slug}' visual-match-plan.json forbids "
                f"'mulerun_ai_broll_or_morph': {rule.get('reason')}"
            )
        allowed_sub = rule.get("allowed_submodes") or []
        if allowed_sub == ["black_screen_vfx_only"] and not black_vfx:
            raise SystemExit(
                f"[WEAPON_POLICY_BLOCKED] Project '{project_slug}' only permits --black-vfx particle/light layers, "
                f"not live-action stock B-roll: {rule.get('reason')}"
            )


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()

    # Ensure permanent library skeleton exists on first run
    if not MANIFEST_PATH.exists():
        save_manifest(load_manifest())

    if args.list_models:
        cmd_list_models(args)
        return
    if args.list_assets or args.search_assets is not None:
        cmd_list_or_search_assets(args)
        return
    if args.stage_asset:
        if not args.project:
            parser.error("--stage-asset requires --project <slug>")
        rec = next((a for a in load_manifest().get("assets", []) if a.get("asset_id") == args.stage_asset), None)
        cat_mode = "talking-head" if (rec and rec.get("category") in ("talking-head", "green-screen")) else "broll"
        enforce_project_weapon_plan(args.project, cat_mode, False, args.force_override_plan)
        staged = stage_asset_to_project(args.stage_asset, args.project)
        print(json.dumps(staged, indent=2, ensure_ascii=False))
        return
    if args.key_existing:
        cmd_key_existing(args)
        return

    if not args.prompt and args.mode not in ("upscale", "character-animate"):
        parser.error("--prompt is required when generating new assets (or pass --list-models / --list-assets)")

    enforce_project_weapon_plan(args.project, args.mode, bool(args.black_vfx), args.force_override_plan)
    cmd_generate(args)


if __name__ == "__main__":
    main()
