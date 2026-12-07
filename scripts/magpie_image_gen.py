#!/usr/bin/env python3
"""
Magpie GPT Account-Pool 2D Image Prop & Cover Backdrop Generator
(`scripts/magpie_image_gen.py`).

Uses a local/remote Magpie OpenAI-compatible gateway (default `http://127.0.0.1:3425/v1`)
backed by a GPT account pool (`/v1/images/generations` & `/v1/images/edits`).

Key Guarantees:
  1. Weapon Gate Enforcement: When `--project <slug>` is supplied, checks
     `projects/<slug>/visual-match-plan.json` -> `magpie_2d_image_props`.
     Blocks generation if marked `FORBIDDEN` or if `max_assets` is exceeded
     (unless `--force` is explicitly passed).
  2. Native Transparent RGBA PNG Support: Supports `background=transparent`
     for GPT-Image models (`gpt-image-1`, `gpt-image-1.5`, `gpt-image-2`, etc.)
     for crisp floating 3D props / editorial icons in Remotion.
  3. Permanent Local Archiving: Saves assets directly into `public/<slug>/magpie/`
     (or `--out`) and records metadata in `assets/image-library/manifest.json`.

Usage:
  # Check Magpie gateway reachability & available models
  python3 scripts/magpie_image_gen.py --check

  # Generate a transparent RGBA prop for a project
  python3 scripts/magpie_image_gen.py \
    --project my-app-zh-9x16 \
    --name prism-icon \
    --prompt "Minimalist matte obsidian glass prism, subtle studio rim light, isolated centered object, no text" \
    --size 1024x1024 \
    --background transparent

  # Edit / transform an existing reference image via /v1/images/edits
  python3 scripts/magpie_image_gen.py \
    --project my-app-zh-9x16 \
    --name cover-backdrop \
    --edit public/my-app-zh-9x16/official/logo.png \
    --prompt "Warm archival paper desk scene softly framing the emblem, studio top-down daylight" \
    --size 1024x1536
"""
from __future__ import annotations

import argparse
import base64
import datetime as dt
import json
import mimetypes
import os
import pathlib
import sys
import urllib.error
import urllib.request
import uuid
from typing import Any

STUDIO_ROOT = pathlib.Path(__file__).resolve().parent.parent
IMAGE_LIB_DIR = STUDIO_ROOT / "assets" / "image-library"
MANIFEST_PATH = IMAGE_LIB_DIR / "manifest.json"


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


def resolve_magpie_config(env: dict[str, str], args: argparse.Namespace) -> tuple[str, str, str]:
    base_url = (
        getattr(args, "base_url", None)
        or env.get("MAGPIE_BASE_URL")
        or "http://127.0.0.1:3425/v1"
    ).strip().rstrip("/")
    if not base_url.endswith("/v1"):
        base_url = f"{base_url}/v1"
    api_key = (getattr(args, "api_key", None) or env.get("MAGPIE_API_KEY") or "").strip()
    model = (getattr(args, "model", None) or env.get("MAGPIE_IMAGE_MODEL") or "gptfree-pool/gpt-image-2.6").strip()
    return base_url, api_key, model


def build_headers(api_key: str, content_type: str | None = None) -> dict[str, str]:
    headers = {"User-Agent": "LaunchVideoStudio-Magpie/1.0"}
    if content_type:
        headers["Content-Type"] = content_type
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    return headers


def check_gateway(base_url: str, api_key: str, timeout: float = 3.0) -> tuple[bool, str, list[str]]:
    url = f"{base_url}/models"
    req = urllib.request.Request(url, headers=build_headers(api_key), method="GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="ignore")
            data = json.loads(raw) if raw.strip() else {}
            models = [str(m.get("id")) for m in (data.get("data") or []) if isinstance(m, dict) and m.get("id")]
            return True, f"HTTP {resp.status}", models
    except urllib.error.HTTPError as e:
        return False, f"HTTP {e.code} ({e.reason})", []
    except Exception as e:
        return False, str(e), []


def check_weapon_gate(project: str, force: bool = False) -> None:
    if not project or force:
        return
    plan_path = STUDIO_ROOT / "projects" / project / "visual-match-plan.json"
    if not plan_path.exists():
        return
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    mods = ((plan.get("weapon_routing_plan") or {}).get("modalities")) or {}
    rule = mods.get("magpie_2d_image_props") or {}
    decision = rule.get("decision")
    if decision == "FORBIDDEN":
        raise RuntimeError(
            f"WEAPON_POLICY_VIOLATION for '{project}': magpie_2d_image_props is FORBIDDEN "
            f"by {plan_path.relative_to(STUDIO_ROOT)} ({rule.get('reason')}). "
            f"Pass --force only if explicitly instructed by the user."
        )
    max_assets = rule.get("max_assets")
    if max_assets is not None:
        out_dir = STUDIO_ROOT / "public" / project / "magpie"
        existing = list(out_dir.glob("*.png")) + list(out_dir.glob("*.webp")) + list(out_dir.glob("*.jpg")) if out_dir.exists() else []
        if len(existing) >= int(max_assets):
            raise RuntimeError(
                f"WEAPON_QUOTA_EXCEEDED for '{project}': {len(existing)} Magpie assets already exist "
                f"(max_assets={max_assets}). Reuse existing assets or pass --force."
            )


def encode_multipart(fields: list[tuple[str, str]], files: list[tuple[str, pathlib.Path]]) -> tuple[bytes, str]:
    boundary = f"----LVSBoundary{uuid.uuid4().hex}"
    chunks: list[bytes] = []
    for k, v in fields:
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode("utf-8"))
        chunks.append(f"{v}\r\n".encode("utf-8"))
    for field_name, fpath in files:
        ctype = mimetypes.guess_type(fpath.name)[0] or "application/octet-stream"
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(
            f'Content-Disposition: form-data; name="{field_name}"; filename="{fpath.name}"\r\n'
            f"Content-Type: {ctype}\r\n\r\n".encode("utf-8")
        )
        chunks.append(fpath.read_bytes())
        chunks.append(b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


def call_generations(
    base_url: str,
    api_key: str,
    model: str,
    prompt: str,
    size: str,
    quality: str,
    background: str,
    output_format: str,
    timeout: int,
) -> dict[str, Any]:
    url = f"{base_url}/images/generations"
    payload: dict[str, Any] = {
        "model": model,
        "prompt": prompt,
        "n": 1,
        "size": size,
    }
    if quality and quality != "auto":
        payload["quality"] = quality
    if background and background != "auto":
        payload["background"] = background
    if output_format:
        payload["output_format"] = output_format

    def _post(body_dict: dict[str, Any]) -> dict[str, Any]:
        req = urllib.request.Request(
            url,
            data=json.dumps(body_dict).encode("utf-8"),
            headers=build_headers(api_key, "application/json"),
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))

    try:
        return _post(payload)
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        # Fallback for gateways/models that reject GPT-Image extended keys like `output_format` or `background`
        if e.code == 400 and ("output_format" in err_body or "background" in err_body or "Unknown parameter" in err_body):
            slim_payload = {
                "model": model,
                "prompt": prompt,
                "n": 1,
                "size": size,
                "response_format": "b64_json",
            }
            if quality and quality != "auto":
                slim_payload["quality"] = quality
            print("[Magpie] Retrying with standard OpenAI image payload (omitting extended fields)...")
            return _post(slim_payload)
        raise RuntimeError(f"Magpie image generation failed [HTTP {e.code}]: {err_body[:600]}") from e


def call_edits(
    base_url: str,
    api_key: str,
    model: str,
    prompt: str,
    edit_files: list[pathlib.Path],
    size: str,
    quality: str,
    background: str,
    output_format: str,
    timeout: int,
) -> dict[str, Any]:
    url = f"{base_url}/images/edits"
    fields: list[tuple[str, str]] = [
        ("model", model),
        ("prompt", prompt),
        ("size", size),
        ("n", "1"),
    ]
    if quality and quality != "auto":
        fields.append(("quality", quality))
    if background and background != "auto":
        fields.append(("background", background))
    if output_format:
        fields.append(("output_format", output_format))

    field_name = "image[]" if len(edit_files) > 1 else "image"
    file_entries = [(field_name, p) for p in edit_files]
    body, ctype = encode_multipart(fields, file_entries)
    req = urllib.request.Request(
        url,
        data=body,
        headers=build_headers(api_key, ctype),
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"Magpie image edit failed [HTTP {e.code}]: {err_body[:600]}") from e


def extract_image_bytes(res: dict[str, Any], api_key: str) -> bytes:
    items = res.get("data") or []
    if not items or not isinstance(items[0], dict):
        raise RuntimeError(f"Unexpected Magpie image response (no `data[0]`): {json.dumps(res)[:400]}")
    first = items[0]
    if first.get("b64_json"):
        return base64.b64decode(first["b64_json"])
    if first.get("url"):
        req = urllib.request.Request(str(first["url"]), headers=build_headers(api_key))
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.read()
    raise RuntimeError(f"Magpie image response missing both `b64_json` and `url`: {json.dumps(first)[:400]}")


def probe_image_size(path: pathlib.Path) -> tuple[int, int] | None:
    try:
        from PIL import Image  # type: ignore

        with Image.open(path) as im:
            return im.size
    except Exception:
        return None


def record_manifest(entry: dict[str, Any]) -> None:
    IMAGE_LIB_DIR.mkdir(parents=True, exist_ok=True)
    if MANIFEST_PATH.exists():
        try:
            manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            manifest = {"assets": []}
    else:
        manifest = {"assets": []}
    assets = manifest.get("assets") or []
    assets.append(entry)
    manifest["assets"] = assets
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description="Magpie GPT Account-Pool 2D Image Generator for Launch Video Studio")
    ap.add_argument("--check", action="store_true", help="Check Magpie gateway reachability and list models")
    ap.add_argument("--list-assets", action="store_true", help="List previously archived Magpie assets")
    ap.add_argument("--project", default="", help="Project slug under projects/<slug> (enforces weapon gate)")
    ap.add_argument("--name", default="", help="Output asset base name (saved to public/<slug>/magpie/<name>.<ext>)")
    ap.add_argument("--out", default="", help="Explicit output file path (overrides --project/--name path)")
    ap.add_argument("--prompt", default="", help="Image generation / editing prompt")
    ap.add_argument("--edit", action="append", default=[], help="Reference image path(s) for /v1/images/edits")
    ap.add_argument("--model", default="", help="Magpie image model ID (default: MAGPIE_IMAGE_MODEL or gptfree-pool/gpt-image-2.6)")
    ap.add_argument("--size", default="1024x1024", help="Image size (e.g. 1024x1024, 1024x1536, 1536x1024)")
    ap.add_argument("--quality", default="high", choices=["auto", "low", "medium", "high"], help="Generation quality")
    ap.add_argument("--background", default="auto", choices=["auto", "transparent", "opaque"], help="Background mode")
    ap.add_argument("--output-format", default="png", choices=["png", "webp", "jpeg"], help="Output format")
    ap.add_argument("--base-url", default="", help="Override MAGPIE_BASE_URL")
    ap.add_argument("--api-key", default="", help="Override MAGPIE_API_KEY")
    ap.add_argument("--timeout", type=int, default=180, help="Request timeout in seconds (default: 180)")
    ap.add_argument("--force", action="store_true", help="Bypass visual-match-plan.json magpie_2d_image_props gate")
    args = ap.parse_args()

    env = load_env()
    base_url, api_key, model = resolve_magpie_config(env, args)

    if args.list_assets:
        if not MANIFEST_PATH.exists():
            print("No Magpie image assets archived yet.")
            return
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        for a in manifest.get("assets") or []:
            print(f"- [{a.get('project') or 'shared'}] {a.get('path')} | {a.get('model')} | {a.get('dimensions')} | {a.get('prompt', '')[:70]}")
        return

    if args.check:
        ok, status, models = check_gateway(base_url, api_key)
        if ok:
            img_models = [
                m for m in models
                if any(k in m.lower() for k in ("image", "dall", "flux", "imagen", "sdxl", "recraft", "ideogram"))
            ]
            print(f"[OK] Magpie gateway reachable at {base_url} ({status})")
            print(f"     Default model : {model}")
            if img_models:
                print(f"     Image models  : {', '.join(img_models[:12])}")
            elif models:
                print(f"     Models count  : {len(models)}")
            return
        print(f"[OFFLINE] Magpie gateway unreachable at {base_url} ({status})")
        sys.exit(1)

    if not args.prompt.strip():
        ap.error("--prompt is required unless using --check or --list-assets")

    check_weapon_gate(args.project, force=args.force)

    ext = args.output_format
    if args.out:
        out_path = pathlib.Path(args.out)
        if not out_path.is_absolute():
            out_path = STUDIO_ROOT / out_path
    elif args.project and args.name:
        safe_name = args.name.removesuffix(f".{ext}")
        out_path = STUDIO_ROOT / "public" / args.project / "magpie" / f"{safe_name}.{ext}"
    else:
        slug_part = args.project or "shared"
        ts = dt.datetime.now().strftime("%Y%m%d_%H%M%S")
        out_path = IMAGE_LIB_DIR / f"{slug_part}_{ts}.{ext}"

    edit_paths = []
    for ep in args.edit:
        p = pathlib.Path(ep)
        if not p.is_absolute():
            p = STUDIO_ROOT / p
        if not p.exists():
            raise FileNotFoundError(f"Reference image not found for --edit: {p}")
        edit_paths.append(p)

    mode = "edits" if edit_paths else "generations"
    print(f"[Magpie] POST {base_url}/images/{mode} | model={model} | size={args.size} | bg={args.background}")

    if edit_paths:
        res = call_edits(
            base_url=base_url,
            api_key=api_key,
            model=model,
            prompt=args.prompt.strip(),
            edit_files=edit_paths,
            size=args.size,
            quality=args.quality,
            background=args.background,
            output_format=args.output_format,
            timeout=args.timeout,
        )
    else:
        res = call_generations(
            base_url=base_url,
            api_key=api_key,
            model=model,
            prompt=args.prompt.strip(),
            size=args.size,
            quality=args.quality,
            background=args.background,
            output_format=args.output_format,
            timeout=args.timeout,
        )

    img_bytes = extract_image_bytes(res, api_key)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(img_bytes)

    dims = probe_image_size(out_path)
    dim_str = f"{dims[0]}x{dims[1]}" if dims else args.size
    rel_out = os.path.relpath(out_path, STUDIO_ROOT)

    record_manifest({
        "project": args.project or "shared",
        "path": rel_out,
        "mode": mode,
        "model": model,
        "size_requested": args.size,
        "dimensions": dim_str,
        "background": args.background,
        "prompt": args.prompt.strip(),
        "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
    })

    print(json.dumps({
        "ok": True,
        "output": rel_out,
        "dimensions": dim_str,
        "bytes": len(img_bytes),
        "model": model,
    }, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
