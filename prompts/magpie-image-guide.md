# Magpie GPT Image Pool & RGBA 3D Hero Totem Spec (`scripts/magpie_image_gen.py`)

> **Gateway**: Local [Magpie](https://github.com/yetone/magpie) + [`yang0/magpie-gptfree`](https://github.com/yang0/magpie-gptfree) (`http://127.0.0.1:3425/v1`, default model `gptfree-pool/gpt-image-2.6`).

---

## 1. Anti-PPT Role: `RGBA 3D Hero Totem Synthesis`
Pure code/CLI/Markdown repositories often lack visual photography, causing agents to fall back to dry `Wall-of-Text` wireframes. When `visual-match-plan.json` marks `magpie_2d_image_props = SELECTIVE` (`max_assets: 2`):
- Synthesize **isolated transparent RGBA 3D Hero Totems** (`--background transparent --size 1024x1024 --quality high`) to serve as the **Single Focal Anchor** on the Cover (`<Still />`) and Act 1 Hook / Act 6 Brand Lockup.
- **Strict Redlines**:
  - Blocked automatically (`WEAPON_POLICY_VIOLATION`) when `magpie_2d_image_props = FORBIDDEN` (sites/repos that already ship rich visual galleries).
  - **NEVER** synthesize fake product UI screenshots, fake charts, or baked-in garbled typography (`"no text, no watermark"` in every prompt).

---

## 2. Configuration & Commands (`.env`)
```dotenv
MAGPIE_BASE_URL=http://127.0.0.1:3425/v1
MAGPIE_API_KEY=
MAGPIE_IMAGE_MODEL=gptfree-pool/gpt-image-2.6
```

```bash
# 1. Preflight gateway & model check
python3 scripts/magpie_image_gen.py --check

# 2. Synthesize transparent RGBA 3D Hero Totem (auto-archived to public/<slug>/magpie/<name>.png)
python3 scripts/magpie_image_gen.py \
  --project <slug> \
  --name architectural-prism \
  --prompt "Isometric translucent frosted glass & brushed anodized aluminum modular folder prism with glowing cobalt data conduits inside, studio rim lighting, crisp specular highlights, centered isolated 3D object, no text" \
  --size 1024x1024 \
  --quality high \
  --background transparent
```
