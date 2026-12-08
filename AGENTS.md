# AGENTS.md — Launch Video Studio

Turns a product/GitHub URL + brief direction (e.g. `"竖版 中文 https://github.com/owner/repo"`) into a broadcast-ready Remotion MP4 + Cover PNG.

## 0. One-Sentence Project Startup ("帮我启动项目")
On `"帮我启动项目"`, `"帮我初始化"`, or `"setup"`:
1. Run `./setup.sh --non-interactive` (resolves `pnpm`/`npm`, Python `>=3.10`, FFmpeg, isolated `chrome-headless-shell`, `.env`, and `scripts/doctor.py`).
2. If `FISHAUDIO_API_KEY` is unset, guide the user to get a free key at `https://fish.audio/zh-CN/app/api-keys/` and save it to `.env` (`KIE_API_KEY` and Magpie GPT pool `127.0.0.1:3425` are optional).
3. Confirm video production readiness in Antigravity (optional preview UI: `http://localhost:3025`).

## 1. Mandatory 5-Stage Production Pipeline
Read `.agents/skills/launch-video-producer/SKILL.md` before writing scene code:
1. **Source Extraction & Isolated 2x Capture**: Shallow-clone GitHub targets (`/tmp/lvs-repo-<slug>`) for authentic SVGs, algorithms, and built-in HTML apps; run `node scripts/capture_site.mjs` (isolated `chrome-headless-shell` only, repo-relative paths, abort on CAPTCHA).
2. **Zero-Context-Bias Style & Weapon Routing**: Run `python3 scripts/recommend_visual_plan.py`; inspect Top-2 `640×360` HD storyboards (`assets/style-atlas/videos/`); obey `weapon_routing_plan.modalities` (`REQUIRED` / `SELECTIVE` / `FORBIDDEN`).
3. **Dual-Gate F0 Audio & RGBA Hero Totems**: Run `python3 scripts/build_audio.py` (enforces `<= 16 Hz` inter-cue AND intra-cue F0 stability + negative-valence-guarded BGM matching); synthesize up to 2 RGBA 3D totems via `scripts/magpie_image_gen.py --background transparent` when `SELECTIVE` on low-visual-density repos.
4. **Anti-PPT Motion Choreography (`remotion/shared/ae`)**:
   - Compose with `Chiaroscuro Polarity Inversion`, `Shot-Scale Alternation`, `Motivated Optical Transitions` (`WhipPanIn`, `PolarityWipe`, `PortalZoomOut`), `SplitCompareWipe`, `TabularOdometer`, `KineticStompHeadline`, `MacroViewportStage`, and `SvgDataflowRail`.
   - Enforce `Single Focal Anchor` (`<= 12` headline words, `<= 3` chunks, `>= 22px` body/mono), `Macro-Viewport Reframing` (zero `16:9`-in-`9:16` ant-text), `>= 82%` vertical safe-zone fill (zero `Dead-Air Flex Floor`), `1:1 Pixel-Locked Settled Planes` (zero full-page `Ken Burns` drift), and `Same-Frame Causal State Mutation` via `MultiStopCursor`.
5. **Sidechain Mix, 6-Gate Anti-PPT QA & 2-Pass Frame Audit**:
   - Register in `remotion/Root.tsx`, typecheck (`npx tsc -p tsconfig.remotion.json --noEmit`), and run `python3 scripts/render_and_mix.py --project <slug> --comp <MainComp> --cover-comp <CoverComp>`.
   - Visually audit `out/<slug>-cover.png`, `1fps.png`, and every `settled-*.png` via `read_file` before delivery.
