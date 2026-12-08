# Launch Video Studio — Antigravity Workspace Rules

You are operating inside **Launch Video Studio**, an Antigravity-native deterministic launch film engine powered by Remotion 4, an empirical **255-video / 2,661-shot Pure-Style Visual Atlas**, isolated `chrome-headless-shell` product intelligence, intra/inter-cue F0-locked narration, and 6-gate Anti-PPT automated QA.

## 0. One-Command Onboarding ("帮我启动项目" / "start the project")
Whenever the user asks to initialize or start the project (`"帮我启动项目"`, `"帮我初始化环境"`, `"setup"`):
1. Run `./setup.sh --non-interactive` (auto-detects `pnpm` vs `npm`, Python `>=3.10` via `uv`/`pip`/`.venv`, FFmpeg, isolated `chrome-headless-shell`, `.env`, and `scripts/doctor.py`).
2. If `FISHAUDIO_API_KEY` is empty in `.env`, briefly explain how to obtain a free key at `https://fish.audio/zh-CN/app/api-keys/` and write it into `.env` once provided (never echo secrets). Note that `KIE_API_KEY` (paid Suno V6) and Magpie GPT Image Pool (`http://127.0.0.1:3425/v1`) are optional.
3. Confirm readiness to produce films from any GitHub/web/localhost URL, and offer optional local Studio UI (`http://localhost:3025`).

## 1. Automatic Pipeline Activation
On any **GitHub repo URL, website URL, or localhost URL** video request:
1. Read `.agents/skills/launch-video-producer/SKILL.md` before authoring TSX.
2. Execute the 5-stage deterministic pipeline end-to-end: **Source & 2x Retina Capture -> Zero-Context-Bias Style & Weapon Router -> Dual-Gate F0 Audio & Semantic BGM -> Anti-PPT Remotion Choreography -> Sidechain Mix, 6-Gate QA & 2-Pass Frame Audit**.

## 2. Anti-PPT Cinema & Choreography Directives (Domain Mandates)
Enforce commercial motion-design grammar (`remotion/shared/ae`); reject `Cookie-Cutter Slide Decks`:
- **`Chiaroscuro Polarity Inversion`**: Mandate `>= 1` dark/light surface polarity flip across multi-act timelines (e.g. `#090D16` Obsidian Slate ⇄ `#F8FAFC` Daylight Hairline). Never hold one flat canvas luminance across all scenes.
- **`Shot-Scale Alternation`**: Alternate `Full-Bleed Kinetic Stomp` ⇄ `Macro-Viewport UI` ⇄ `SplitCompareWipe` ⇄ `Spatial Topology Stage`. Ban repetitive stacked wireframe cards.
- **`Motivated Optical Transitions`**: Pair every chapter `whoosh` SFX with `WhipPanIn`, `PolarityWipe`, `PortalZoomOut`, or `SplitCompareWipe`. Ban unmotivated hard-cuts with orphan whooshes.
- **`Single Focal Anchor & Hick's-Law Cognitive Budget`**: Max `1` hero visual totem/stage + `<= 12` display words + `<= 3` structured chunks per beat (`>= 22px` body/mono). Ban bilingual `Wall-of-Text` cards.
- **`Macro-Viewport Reframing` & `85% Vertical Safe-Zone Occupancy`**: Ban `16:9`-in-`9:16` postage-stamp screenshots; record/crop interactive surfaces at `1:1` or `4:3` Macro-Viewport (`record_live_demo.mjs --width 1080 --height 960 --dpr 2`). Fill `>= 82%` of active vertical stage (`y: 135..1730`; zero `Dead-Air Flex Floor`).
- **`RGBA 3D Hero Totem`**: For code/text-heavy repos where `magpie_2d_image_props = SELECTIVE`, synthesize 1–2 transparent RGBA 3D hero totems (`scripts/magpie_image_gen.py --background transparent`) to anchor Cover and Hook beats (never fake product UI).
- **`1:1 Pixel-Locked Settled Planes` (Zero Ken Burns)**: Settle readable UI planes strictly at `scale = 1, rotate = 0°` (`Settle-to-0° Rule`). Continuous full-page `camScale` drift is **FORBIDDEN**; sustain `>= 55%` Active-Stage Motion Ratio (`<= 1.75s` mid-film hold, `<= 0.5s` outro hold) via `KineticStompHeadline`, `TabularOdometer`, `MultiStopCursor` (`Same-Frame Causal State Mutation`), and `SvgDataflowRail`.

## 3. Authenticity, Isolation & 2-Pass Frame Audit
- **Zero Context-Recency Bias**: Always run `scripts/recommend_visual_plan.py`, inspect Top-2 `640×360` HD storyboards (`assets/style-atlas/videos/`), and obey `weapon_routing_plan.modalities` (`REQUIRED` | `SELECTIVE` | `FORBIDDEN`) + pure 15-style taxonomy.
- **Browser & Credential Hygiene**: Use built-in `chrome-headless-shell` only (never personal Chrome); abort and report on CAPTCHA/Turnstile; zero hardcoded secrets or user-home paths.
- **Zero-Hallucination & 2-Pass Visual Inspection**: Use 100% verified DOM/repo metrics and official SVGs; after `qa_video.py` passes, visually inspect `out/<slug>-cover.png`, `1fps.png`, and **all** `settled-*.png` frames via `read_file` and execute a Pass-2 polish render if any clipping, dead-air floor, or cursor desync appears.
