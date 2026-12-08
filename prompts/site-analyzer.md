# Site Analyzer & Zero-Context-Bias Visual Routing Spec

> **Pipeline Stage**: Stage 1 (Isolated 2x Retina Capture) -> Stage 2 (`scripts/recommend_visual_plan.py`)
> **Outputs**:
> - `projects/<slug>/captures/{01-hero..04-workflow-or-pricing}.png` + `site-intelligence.json` (repo-relative paths)
> - `projects/<slug>/visual-match-plan.json` (15 Pure Visual Styles + `weapon_routing_plan` + `anti_ppt_choreography_contract`)

---

## 1. Hard Engineering Invariants
- **`Zero-Hallucination Telemetry`**: Every displayed metric, star count, benchmark, or command must trace 1:1 to `site-intelligence.json` DOM quotes or cloned repository source.
- **`Isolated Headless Browser`**: Run `node scripts/capture_site.mjs --url <url> --out projects/<slug>/captures --max-pages 5` (bundled `chrome-headless-shell` only; zero `/Applications/Google Chrome.app` access; abort and report on CAPTCHA/Turnstile).
- **`Computed-Style Optical Physics`**: Extract real `getComputedStyle` luminance, contrast polarity (`light` | `warm_light` | `colorblock` | `dark` | `obsidian_dark`), and chromatic accents — never guess brand HEX values.

---

## 2. Macro-Viewport Live Demo Policy (`scripts/record_live_demo.mjs`)
- **`REQUIRED` (`interactivityScore >= 20`) / `SELECTIVE` (`6..19`)**:
  Record real CDP cursor trajectories with idle speed-ramping (`<= 5×`).
  - For **`9:16` vertical films**, enforce **`Macro-Viewport Reframing`** (`--width 1080 --height 960 --dpr 2`) so interactive graphs/dashboards fill the vertical stage at `>= 22px` readable type (eliminating `16:9`-in-`9:16` `Postage-Stamp Ant-Text`).
  - For **`16:9` horizontal films**, record at `--width 1920 --height 1080 --dpr 1`.
- **`FORBIDDEN` (`interactivityScore < 6`)**: Ban lazy scroll-recording of static prose/docs; choreograph structured facts via `remotion/shared/ae` primitives (`TabularOdometer`, `SplitCompareWipe`, `SvgDataflowRail`).

---

## 3. Zero-Context-Bias Style & Weapon Router (`scripts/recommend_visual_plan.py`)
```bash
python3 scripts/recommend_visual_plan.py \
  --site-intel projects/<slug>/captures/site-intelligence.json \
  --aspect <9:16|16:9> --lang <zh|en> \
  --out projects/<slug>/visual-match-plan.json
```
1. **15 Pure Visual Styles**: Objective optical scoring against `catalog-data/corpus-255-visual-audit.json` & `catalog-data/atomic-shot-index.json` (zero studio-name buckets, zero chat-recency carryover).
2. **Mandatory HD Corpus Calibration**: Visually inspect (`read_file`) both `mandatory_hd_reference_inspection.top_2_hd_storyboards` (`assets/style-atlas/videos/vXXX_*.jpg`, true `640×360` per shot) before authoring TSX.
3. **Code-Enforced Weapon Gate (`weapon_routing_plan.modalities`)**:
   - `magpie_2d_image_props`: `FORBIDDEN` on rich visual catalogs; `SELECTIVE` (`<= 2` assets via `scripts/magpie_image_gen.py`) for **RGBA 3D Hero Totems** (`--background transparent`) on code/text-heavy targets.
   - Enforced across `magpie_image_gen.py`, `compose_from_catalog.py`, and `qa_video.py`.
