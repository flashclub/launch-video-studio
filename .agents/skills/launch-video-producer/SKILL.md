---
name: launch-video-producer
description: Deterministically produce commercial-grade 9:16 vertical or 16:9 horizontal Chinese/English product & GitHub launch films in Launch Video Studio. Activate whenever the user provides a GitHub repo URL, website URL, or localhost app URL and asks to generate, optimize, or render a launch/promo/demo video.
---

# Launch Video Producer — 5-Stage Anti-PPT Cinema Pipeline

Produce an authentic, broadcast-grade launch film (`out/<slug>.mp4` + `out/<slug>-cover.png`) driven by source-verified product truth, 255-video optical style matching, dual-gate F0-locked narration, editorial motion-design choreography, and 6-gate automated + 2-pass visual QA.

---

## Stage 0: Brief Resolution & Preflight
- **Aspect Ratio**: `9:16` (`1080×1920 @ 30fps` for `竖版/短视频/Reels`) or `16:9` (`1920×1080 @ 30fps`, default).
- **Language & Slug**: `zh` or `en` -> `<brand>-<lang>-<9x16|16x9>`.
- Run `./setup.sh --non-interactive` or `python3 scripts/doctor.py` if starting in an unverified environment.

---

## Stage 1: Deep Source Extraction & Isolated 2x Capture
Read [references/site-and-repo-capture.md](references/site-and-repo-capture.md).
1. **GitHub Deep Dive**: `git clone --depth 1 <repo_url> /tmp/lvs-target-<slug>`. Extract verified metrics (`api.github.com/repos/...`), official SVGs (verify `viewBox` right-edge clearance + `ffprobe` pixel ratios), real datasets/algorithms, and any built-in HTML visualizers/galleries (serve locally on `127.0.0.1:<port>` with exit `trap`).
2. **Isolated Retina Crawl**:
   ```bash
   node scripts/capture_site.mjs --url <url> --out projects/<slug>/captures --max-pages 5
   ```
   Visually inspect (`read_file`) `01-hero.png` & `02-core-ui.png` (zero cookie overlays, zero skeleton placeholders; abort immediately if gated by CAPTCHA/Turnstile).

---

## Stage 2: Zero-Context-Bias Visual Plan, Macro Capture & RGBA Totem Synthesis
```bash
python3 scripts/recommend_visual_plan.py \
  --site-intel projects/<slug>/captures/site-intelligence.json \
  --aspect <9:16|16:9> --lang <zh|en> \
  --out projects/<slug>/visual-match-plan.json
```
1. **HD Corpus Calibration**: `read_file` **at least 2** single-video `640×360` HD storyboards in `mandatory_hd_reference_inspection.top_2_hd_storyboards` (`assets/style-atlas/videos/vXXX_*.jpg`).
2. **Macro-Viewport Live Recording (`headless_live_screen_demo`)**:
   - Never shrink a `1920×1080` desktop capture into a `9:16` postage stamp. For `9:16` films, record interactive web UIs/visualizers at **Macro-Viewport** (`1:1` or `4:3` @ `1.5x–2x` DPR):
     ```bash
     node scripts/record_live_demo.mjs \
       --url <url> \
       --actions projects/<slug>/live-actions.json \
       --width 1080 --height 960 --dpr 2 \
       --out public/<slug>/live-demo.mp4
     ```
   - Inspect 1 extracted frame via `read_file` to verify `>= 22px` crisp UI labels and `0%` edge clipping.
3. **RGBA 3D Hero Totem Synthesis (`magpie_2d_image_props`)**:
   - If `FORBIDDEN`: never call `magpie_image_gen.py`.
   - If `SELECTIVE` on a code/markdown-heavy repo lacking rich photography, check `python3 scripts/magpie_image_gen.py --check`; when online, synthesize 1–2 studio **RGBA 3D Hero Totems** (`--background transparent --size 1024x1024`) to anchor the Cover and Hook (never synthesize fake UI screenshots).

---

## Stage 3: Dual-Gate F0 Narration & Valence-Matched BGM
1. Author `projects/<slug>/voiceover-script.json` (`5–6` causal acts; declarative `。` punctuation; spaced acronyms like `I C M` / `A P I` to prevent TTS pitch spikes).
2. Run:
   ```bash
   python3 scripts/build_audio.py --spec projects/<slug>/voiceover-script.json
   ```
   Enforces **both** inter-cue (`<= 16 Hz` vs baseline) and intra-cue (`|half1_f0 - half2_f0| <= 16 Hz`) pitch locks across every cue, plus negative-keyword-guarded BGM valence matching.

---

## Stage 4: Anti-PPT Remotion Choreography
Read [references/motion-and-qa-checklist.md](references/motion-and-qa-checklist.md) and compose from `remotion/shared/ae` (`WhipPanIn`, `PolarityWipe`, `PortalZoomOut`, `KineticStompHeadline`, `TabularOdometer`, `SplitCompareWipe`, `SvgDataflowRail`, `MacroViewportStage`, `SharedStage3D`, `ReadingCard`) + `MultiStopCursor`.

Enforce all **8 Anti-PPT Motion-Design Laws**:
1. **`Chiaroscuro Polarity Inversion`**: Execute `>= 1` full-bleed dark-to-light or light-to-dark surface polarity flip across acts (e.g. Obsidian `#090D16` Agitation/Cinema Stage ⇄ Daylight `#F8FAFC` Architectural Bento). Never render 6 scenes on one static background color.
2. **`Shot-Scale Alternation`**: Alternate composition topology across adjacent scenes:
   - *Full-Bleed Kinetic Odometer Slam* (`TabularOdometer` + RGBA 3D Hero Totem)
   - *Interactive Progressive Stack* (`MultiStopCursor` + live budget/telemetry meter)
   - *Macro-Viewport Live Stage* (`MacroViewportStage` + `SvgDataflowRail` gate pipeline)
   - *Optical Before/After Transformation* (`SplitCompareWipe` sweeping legacy chaos into clean architecture)
   - *High-Contrast Strobe Brand Lockup* (Cover/Finale focal lockup + tactile CTA click)
3. **`Motivated Optical Transitions`**: Every chapter `whoosh` SFX must coincide with an optical transition (`WhipPanIn`, `PolarityWipe`, or `PortalZoomOut`). Zero static hard-cut slide swaps.
4. **`Single Focal Anchor & Cognitive Budget`**: Per beat: `1` focal visual + `<= 12` headline words (`KineticStompHeadline`, `wordBreak: 'keep-all'`) + `<= 3` structured chunks (`>= 22px` body/mono). Ban dense multi-bullet text walls.
5. **`85% Vertical Safe-Zone Occupancy`**: Fill `y: 135..1730` cleanly (`Zero Dead-Air Flex Floor`); never center a fixed-height card inside a blank `flex: 1` void or leave `> 200px` empty floor above the caption bar.
6. **`1:1 Pixel-Locked Settled Planes` (Zero Ken Burns)**: Settled UI/code planes lock strictly to `scale = 1, rotate = 0°`. Never apply slow full-page `camScale` zoom drift.
7. **`Same-Frame Causal State Mutation`**: Place `<MultiStopCursor />` inside the exact coordinate plane of interactive controls; mutate active state on `clickFrame` (`opacity: 0.86 -> 1`, never `0 -> 1` ghost flash) and fire `evolink_tactile_click_bloom.mp3`.
8. **`Continuous Ambient Micro-Kinematics`**: Sustain `>= 55%` Active-Stage Motion Ratio (`<= 1.75s` mid-film hold, `<= 0.50s` outro tail via `Math.min(frame, totalFrames - 10)`) using cursor glides, `TabularOdometer`, `SplitCompareWipe`, `SvgDataflowRail`, and live video playback — never a lone 4px blinking caret.

---

## Stage 5: Render, Sidechain Mix, 6-Gate QA & 2-Pass Visual Frame Audit
1. Register `<Composition />` and `<Still />` in `remotion/Root.tsx`, then run:
   ```bash
   npx tsc -p tsconfig.remotion.json --noEmit && \
   python3 scripts/render_and_mix.py \
     --project <slug> \
     --comp <MainCompId> \
     --cover-comp <CoverCompId>
   ```
   Verify `qa_video.py` passes all 6 gates (`stale_holds`, `anti_ppt_layout`, `audio_continuity`, `web_playback_compat`, `storyboard_continuity`, `weapon_policy_compliance`) with `"passed": true` and `"violations": []`.
2. **Mandatory 2-Pass Visual Inspection (`read_file`)**:
   - Inspect `out/<slug>-cover.png`, `projects/<slug>/qa/<slug>-1fps.png`, and **every** `projects/<slug>/qa/<slug>-settled-*.png`.
   - Audit for: `Dead-Air Flex Floor`, `Postage-Stamp Ant-Text`, clipped SVG/graph labels, cursor-target offset, or flat slide monotony. Fix any defect and execute Pass-2 re-render before delivery.
