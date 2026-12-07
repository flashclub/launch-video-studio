#!/usr/bin/env python3
"""Atomic Shot Lego Composer & 255-Video Pure-Style Vault Search CLI (`compose_from_catalog.py` v3.0).

Unlocks free-form, multi-style beat-by-beat video assembly across 28 Core Atomic Modules
and 15 Pure Visual & Motion Design Styles distilled from 255 benchmark videos (2,661 shots):
  1. `--list-bricks`: Discover all 28 atomic motion modules & craft archetypes.
  2. `--list-styles`: List all 15 Pure Visual & Motion Styles (zero studio-named buckets!).
  3. `--search-vault`: Search the 2,661-shot `catalog-data/atomic-shot-index.json` by `--brick`, `--style`,
     `--role`, or `--query` keyword to retrieve real measured palettes, durations & craft recipes.
  4. `--export-starter`: Export both `catalog-starter.json` and `pure-multistyle-starter.json`.
  5. `--fetch-x-posts <url...> --slug <slug>`: Pull real X posts & avatars into a `social-proof-3d-wall` brick.
  6. `--pack <spec.json>`: Synthesize SHA-256 cached VO, export 16:9 thumbnail, render `MasterCatalogFilm`,
     mix 4-Act BGM + sidechain VO (`mix_film.py`), and enforce `qa_video.py` delivery gates!
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = "ffmpeg"
FFPROBE = "ffprobe"
VO_CACHE_DIR = ROOT / "assets" / "vo-cache"
ATOMIC_INDEX_PATH = ROOT / "catalog-data" / "atomic-shot-index.json"
DEFAULT_VOICE_ID = "8ef4a238714b45718ce04243307c57a7"


def load_ts_export(module_rel: str, export_name: str) -> Any:
    js = f"import {{ {export_name} }} from './{module_rel}'; console.log(JSON.stringify({export_name}, null, 2));"
    res = subprocess.run(["node", "-e", js], cwd=str(ROOT), capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


def load_keys() -> dict[str, str]:
    out: dict[str, str] = dict(os.environ)
    env_path = ROOT / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            s = line.strip()
            if "=" in s and not s.startswith("#"):
                if s.startswith("export "):
                    s = s[7:].strip()
                k, v = s.split("=", 1)
                if k.strip() and not out.get(k.strip()):
                    out[k.strip()] = v.strip().strip("'\"")
    return out


def probe_dur(fp: Path) -> float:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(fp)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(r.stdout.strip())


def synth_cached_vo(api_key: str, voice_id: str, text: str, dst_wav: Path) -> float:
    """Synthesize VO with MkBoard-style local SHA-256 content-addressed caching."""
    VO_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    dst_wav.parent.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256(f"{voice_id}::{text.strip()}".encode("utf-8")).hexdigest()[:20]
    cached_wav = VO_CACHE_DIR / f"{digest}.wav"

    if not cached_wav.exists() or cached_wav.stat().st_size < 1000:
        raw_tmp = VO_CACHE_DIR / f"{digest}.raw.wav"
        req = urllib.request.Request(
            "https://api.fish.audio/v1/tts",
            data=json.dumps({
                "text": text.strip(),
                "format": "wav",
                "normalize": True,
                "latency": "normal",
                "reference_id": voice_id,
            }).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {api_key}",
                "model": "s2.1-pro-free",
                "Content-Type": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=90) as resp:
            raw_tmp.write_bytes(resp.read())
        subprocess.run(
            [
                FFMPEG,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(raw_tmp),
                "-af",
                "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB,"
                "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,"
                "areverse,loudnorm=I=-15:TP=-1.5:LRA=7",
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(cached_wav),
            ],
            check=True,
        )
        raw_tmp.unlink(missing_ok=True)

    shutil.copy2(cached_wav, dst_wav)
    return probe_dur(dst_wav)


def export_starters() -> list[Path]:
    starters_dir = ROOT / "projects" / "_master-starters"
    starters_dir.mkdir(parents=True, exist_ok=True)
    outputs: list[Path] = []
    for export_name, filename in [
        ("DEFAULT_CATALOG_PACK", "catalog-starter.json"),
        ("AGENCY_VAULT_SHOWCASE_PACK", "pure-multistyle-starter.json"),
    ]:
        data = load_ts_export("remotion/catalog/defaults.ts", export_name)
        out_file = starters_dir / filename
        wrapped = {
            "bgm": "public/unst33r-v3/bgm.mp3",
            "voiceId": DEFAULT_VOICE_ID,
            "pack": data,
        }
        out_file.write_text(json.dumps(wrapped, indent=2, ensure_ascii=False) + "\n")
        outputs.append(out_file)
    return outputs


def search_vault(
    brick: str | None,
    style: str | None,
    role: str | None,
    query: str | None,
    limit: int,
) -> dict[str, Any]:
    if not ATOMIC_INDEX_PATH.exists():
        subprocess.run([sys.executable, str(ROOT / "scripts" / "atomize_motion_library.py")], check=True)
    idx = json.loads(ATOMIC_INDEX_PATH.read_text())
    shots = idx.get("shots", [])

    matches = []
    q_low = query.lower() if query else None
    for s in shots:
        if brick and s.get("brick") != brick:
            continue
        if style and s.get("stylePreset") != style:
            continue
        if role and s.get("narrative_role") != role:
            continue
        if q_low:
            hay = f"{s.get('source_file','')} {s.get('layout','')} {s.get('reusable_highlight','')}".lower()
            if q_low not in hay:
                continue
        matches.append(s)

    return {
        "total_matches": len(matches),
        "showing": min(limit, len(matches)),
        "results": matches[:limit],
    }


def fetch_x_posts(urls: list[str], slug: str) -> dict[str, Any]:
    pub_social = ROOT / "public" / slug / "social"
    pub_social.mkdir(parents=True, exist_ok=True)
    posts: list[dict[str, Any]] = []

    for u in urls:
        m = re.search(r"(?:x\.com|twitter\.com)/([^/]+)/status/(\d+)", u)
        if not m:
            raise ValueError(f"Invalid X status URL: {u}")
        user, status_id = m.group(1), m.group(2)
        api_url = f"https://api.fxtwitter.com/{user}/status/{status_id}"
        req = urllib.request.Request(api_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        tw = payload.get("tweet") or {}
        author = tw.get("author") or {}
        avatar_url = author.get("avatar_url")
        avatar_rel = None
        if avatar_url:
            try:
                av_req = urllib.request.Request(avatar_url, headers={"User-Agent": "Mozilla/5.0"})
                av_bytes = urllib.request.urlopen(av_req, timeout=10).read()
                av_file = pub_social / f"avatar_{status_id}.jpg"
                av_file.write_bytes(av_bytes)
                avatar_rel = f"{slug}/social/avatar_{status_id}.jpg"
            except Exception:
                avatar_rel = None

        raw_text = re.sub(r"https?://\S+", "", (tw.get("text") or "")).strip()
        if not raw_text and tw.get("article"):
            raw_text = (tw["article"].get("title") or "") + " — " + (tw["article"].get("preview_text") or "")
        clean_quote = re.sub(r"https?://\S+", "", raw_text).strip()
        if len(clean_quote) > 190:
            clean_quote = clean_quote[:187].rstrip() + "..."

        likes = tw.get("likes") or 0
        views = tw.get("views") or 0
        views_str = f"{views / 1000:.1f}K views" if views >= 1000 else f"{views} views"
        card: dict[str, Any] = {
            "authorName": author.get("name") or user,
            "handle": f"@{author.get('screen_name') or user}",
            "verified": True,
            "source": "x",
            "quote": clean_quote,
            "metricLabel": f"♥ {likes} · {views_str}",
        }
        if avatar_rel:
            card["avatarSrc"] = avatar_rel
        posts.append(card)

    return {
        "id": "s-social-proof",
        "brick": "social-proof-3d-wall",
        "durationFrames": 105,
        "surface": "dark",
        "transitionIn": "whip-right",
        "kicker": "REAL COMMUNITY SIGNAL",
        "headline": "What builders are saying on X",
        "posts": posts,
    }


def compile_and_render(
    spec_path: Path,
    dry_compile: bool = False,
    thumbnail_only: bool = False,
    render_still_frame: int | None = None,
) -> dict[str, Any]:
    raw_spec = json.loads(spec_path.read_text())
    pack: dict[str, Any] = copy.deepcopy(raw_spec.get("pack", raw_spec))
    slug = pack.get("slug") or spec_path.stem
    fps = int(pack.get("fps") or 30)
    voice_id = raw_spec.get("voiceId") or DEFAULT_VOICE_ID
    bgm_path = raw_spec.get("bgm") or "public/unst33r-v3/bgm.mp3"

    build_dir = ROOT / "projects" / slug / "build"
    vo_pub_dir = ROOT / "public" / slug / "vo"
    out_dir = ROOT / "out"
    build_dir.mkdir(parents=True, exist_ok=True)
    out_dir.mkdir(parents=True, exist_ok=True)

    # Enforce deterministic project weapon routing plan if visual-match-plan.json exists
    plan_path = ROOT / "projects" / slug / "visual-match-plan.json"
    if plan_path.exists():
        vplan = json.loads(plan_path.read_text(encoding="utf-8"))
        wmods = ((vplan.get("weapon_routing_plan") or {}).get("modalities")) or {}
        shots_list = pack.get("shots", [])
        presenter_shots = [s["id"] for s in shots_list if s.get("cutoutPresenter") or s.get("brick") == "aroll-anchor"]
        broll_shots = [s["id"] for s in shots_list if s.get("backdropVideo")]
        livedemo_shots = [s["id"] for s in shots_list if s.get("brick") == "live-demo-stage"]

        p_rule = wmods.get("mulerun_greenscreen_talking_head") or {}
        if p_rule.get("decision") == "FORBIDDEN" and presenter_shots:
            raise RuntimeError(
                f"WEAPON_POLICY_VIOLATION in '{slug}': cutoutPresenter/aroll-anchor mounted on {presenter_shots}, "
                f"but visual-match-plan.json marks mulerun_greenscreen_talking_head FORBIDDEN ({p_rule.get('reason')})"
            )
        if p_rule.get("max_clips") is not None and len(presenter_shots) > int(p_rule["max_clips"]):
            raise RuntimeError(
                f"WEAPON_QUOTA_EXCEEDED in '{slug}': {len(presenter_shots)} presenter shots > max_clips={p_rule['max_clips']}"
            )

        b_rule = wmods.get("mulerun_ai_broll_or_morph") or {}
        if b_rule.get("decision") == "FORBIDDEN" and broll_shots:
            raise RuntimeError(
                f"WEAPON_POLICY_VIOLATION in '{slug}': backdropVideo mounted on {broll_shots}, "
                f"but visual-match-plan.json marks mulerun_ai_broll_or_morph FORBIDDEN ({b_rule.get('reason')})"
            )

        l_rule = wmods.get("headless_live_screen_demo") or {}
        if l_rule.get("decision") == "FORBIDDEN" and livedemo_shots:
            raise RuntimeError(
                f"WEAPON_POLICY_VIOLATION in '{slug}': live-demo-stage mounted on {livedemo_shots}, "
                f"but visual-match-plan.json marks headless_live_screen_demo FORBIDDEN ({l_rule.get('reason')})"
            )

    keys = load_keys()
    fish_key = keys.get("FISHAUDIO_API_KEY") or keys.get("FISH_API_KEY") or ""

    vo_cues: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    storyboard_shots: list[dict[str, Any]] = []

    cursor_frames = 0
    for idx, shot in enumerate(pack.get("shots", [])):
        vo_text = (shot.get("voText") or "").strip()
        if vo_text and fish_key and not dry_compile:
            wav_dst = vo_pub_dir / f"{shot['id']}.wav"
            dur_s = synth_cached_vo(fish_key, voice_id, vo_text, wav_dst)
            min_frames = int(shot.get("durationFrames") or 60)
            shot["durationFrames"] = max(min_frames, int(math.ceil((dur_s + 0.42) * fps)))
            start_ms = int(round((cursor_frames / fps) * 1000)) + 80
            vo_cues.append({
                "file": f"public/{slug}/vo/{shot['id']}.wav",
                "start_ms": start_ms,
                "gain": 1.18,
            })

        dur_f = max(15, int(shot.get("durationFrames") or 60))
        shot["durationFrames"] = dur_f
        start_f = cursor_frames
        end_f = cursor_frames + dur_f

        if idx > 0 and shot.get("transitionIn", "none") != "none":
            whoosh = ROOT / "public" / "sfx" / "whoosh-soft.mp3"
            if whoosh.exists():
                sfx_cues.append({
                    "file": "public/sfx/whoosh-soft.mp3",
                    "start_ms": max(0, int(round((start_f / fps) * 1000)) - 40),
                    "volume": 0.28,
                    "vocal_pocket_eq": True,
                })

        storyboard_shots.append({
            "id": shot["id"],
            "brick": shot["brick"],
            "stylePreset": shot.get("stylePreset") or pack.get("theme", {}).get("stylePreset", "polarity-kinetic-stomp"),
            "start_frame": start_f,
            "end_frame": end_f,
            "start_sec": round(start_f / fps, 2),
            "end_sec": round(end_f / fps, 2),
        })
        cursor_frames = end_f

    total_frames = max(30, cursor_frames)
    duration_sec = round(total_frames / fps, 3)

    props_file = build_dir / "remotion-props.json"
    storyboard_file = build_dir / "storyboard.json"
    mix_file = build_dir / "mix.json"
    thumb_png = out_dir / f"{slug}-thumbnail.png"
    raw_mp4 = out_dir / f"{slug}-raw.mp4"
    final_mp4 = out_dir / f"{slug}-en.mp4"

    props_file.write_text(json.dumps(pack, indent=2, ensure_ascii=False) + "\n")
    storyboard_file.write_text(
        json.dumps({"slug": slug, "fps": fps, "total_frames": total_frames, "shots": storyboard_shots}, indent=2) + "\n"
    )

    has_vo = len(vo_cues) > 0
    mix_spec = {
        "raw_video": str(raw_mp4.relative_to(ROOT)),
        "out_video": str(final_mp4.relative_to(ROOT)),
        "duration_sec": duration_sec,
        "bgm": bgm_path,
        "bgm_envelope": [
            {"until_sec": round(duration_sec * 0.85, 2), "level": 0.44 if has_vo else 0.78},
            {"until_sec": round(duration_sec - 0.45, 2), "ramp_to": 0.62 if has_vo else 0.84},
            {"until_sec": duration_sec, "ramp_to": 0.16},
        ],
        "vo_cues": vo_cues,
        "sfx_cues": sfx_cues,
    }
    mix_file.write_text(json.dumps(mix_spec, indent=2) + "\n")

    result: dict[str, Any] = {
        "slug": slug,
        "total_frames": total_frames,
        "duration_sec": duration_sec,
        "props_json": str(props_file),
        "storyboard_json": str(storyboard_file),
        "mix_json": str(mix_file),
    }

    if dry_compile:
        return result

    subprocess.run(
        [
            "pnpm",
            "exec",
            "remotion",
            "still",
            "remotion/index.ts",
            "LaunchThumbnail16x9",
            str(thumb_png),
            f"--props={props_file}",
        ],
        cwd=str(ROOT),
        check=True,
    )
    result["thumbnail_png"] = str(thumb_png)
    if thumbnail_only:
        return result

    if render_still_frame is not None:
        still_out = out_dir / f"{slug}-frame-{render_still_frame}.png"
        subprocess.run(
            [
                "pnpm",
                "exec",
                "remotion",
                "still",
                "remotion/index.ts",
                "MasterCatalogFilm",
                str(still_out),
                f"--frame={render_still_frame}",
                f"--props={props_file}",
            ],
            cwd=str(ROOT),
            check=True,
        )
        result["still_png"] = str(still_out)
        return result

    subprocess.run(
        [
            "pnpm",
            "exec",
            "remotion",
            "render",
            "remotion/index.ts",
            "MasterCatalogFilm",
            str(raw_mp4),
            f"--props={props_file}",
            "--codec=h264",
            "--crf=18",
            "--pixel-format=yuv420p",
        ],
        cwd=str(ROOT),
        check=True,
    )

    subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "mix_film.py"), "--spec", str(mix_file)],
        cwd=str(ROOT),
        check=True,
    )

    qa_dir = build_dir / "qa"
    qa_run = subprocess.run(
        [
            sys.executable,
            str(ROOT / "scripts" / "qa_video.py"),
            str(final_mp4),
            "--qa-dir",
            str(qa_dir),
        ],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
    )
    result["final_mp4"] = str(final_mp4)
    result["qa_passed"] = qa_run.returncode == 0
    if qa_run.returncode != 0:
        print(qa_run.stdout)
        print(qa_run.stderr, file=sys.stderr)
        raise RuntimeError(f"QA gate failed for {final_mp4}")

    return result


def main() -> None:
    parser = argparse.ArgumentParser(description="Atomic Shot Catalog v3.0 (28 Bricks × 15 Pure Visual Styles + 255-Video / 2,661-Shot Vault)")
    parser.add_argument("--list-bricks", action="store_true", help="List all 28 core atomic motion bricks")
    parser.add_argument("--list-styles", action="store_true", help="List all 15 pure visual & motion style presets")
    parser.add_argument("--search-vault", action="store_true", help="Search the 2,661 atomized benchmark shots across 255 videos")
    parser.add_argument("--brick", help="Filter vault search by brick ID")
    parser.add_argument("--style", help="Filter vault search by pure visual stylePreset")
    parser.add_argument("--role", help="Filter vault search by narrative_role")
    parser.add_argument("--query", help="Keyword filter across layout & reusable_highlight")
    parser.add_argument("--limit", type=int, default=5, help="Max results for --search-vault")
    parser.add_argument("--export-starter", action="store_true", help="Export starter JSON packs")
    parser.add_argument("--fetch-x-posts", nargs="+", help="Fetch real X status URLs into a 3D social wall brick")
    parser.add_argument("--slug", default="custom-launch", help="Project slug for --fetch-x-posts")
    parser.add_argument("--pack", type=Path, help="Path to catalog film JSON spec")
    parser.add_argument("--dry-compile", action="store_true", help="Compile JSONs without rendering")
    parser.add_argument("--thumbnail-only", action="store_true", help="Render only 1920x1080 thumbnail PNG")
    parser.add_argument("--still-frame", type=int, help="Render a single verification frame")
    args = parser.parse_args()

    if args.list_bricks:
        print(json.dumps(load_ts_export("remotion/catalog/schema.ts", "BRICK_CATALOG_INDEX"), indent=2))
        return

    if args.list_styles:
        print(json.dumps(load_ts_export("remotion/catalog/themes.ts", "VISUAL_STYLE_CATALOG"), indent=2))
        return

    if args.search_vault:
        print(json.dumps(
            search_vault(args.brick, args.style, args.role, args.query, args.limit),
            indent=2,
            ensure_ascii=False,
        ))
        return

    if args.export_starter:
        for p in export_starters():
            print(f"Exported starter pack -> {p}")
        return

    if args.fetch_x_posts:
        print(json.dumps(fetch_x_posts(args.fetch_x_posts, args.slug), indent=2, ensure_ascii=False))
        return

    if args.pack:
        info = compile_and_render(
            args.pack.resolve(),
            dry_compile=args.dry_compile,
            thumbnail_only=args.thumbnail_only,
            render_still_frame=args.still_frame,
        )
        print(json.dumps(info, indent=2, ensure_ascii=False))
        return

    parser.print_help()


if __name__ == "__main__":
    main()
