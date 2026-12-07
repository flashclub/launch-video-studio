---
name: launch-video-producer
description: Deterministically produce authentic 9:16 vertical or 16:9 horizontal Chinese/English product & GitHub repository launch videos in Launch Video Studio. Activate whenever the user provides a GitHub repo URL, website URL, or localhost app URL and asks to generate, edit, or render a promo/demo/launch video.
---

# Launch Video Producer — 5-Stage Deterministic Pipeline

Produce a product-specific, broadcast-grade launch film (`out/<slug>.mp4` + `out/<slug>-cover.png`) grounded in real source assets, objective optical style matching against the 255-video corpus, F0-pitch-locked narration, frame-accurate cursor choreography, and 5-gate automated + visual QA.

---

## Stage 0: Brief Resolution & Slug Naming

From the user's message, resolve:
- **Target URL(s)**: GitHub repository (`https://github.com/<owner>/<repo>`), live website (`https://...`), and/or local running app (`http://127.0.0.1:<port>`).
- **Aspect Ratio**:
  - `9:16` vertical (`1080×1920 @ 30fps`) when user says `竖版` / `竖屏` / `9:16` / `短视频` / `抖音` / `小红书` / `Reels`.
  - `16:9` horizontal (`1920×1080 @ 30fps`) when user says `横版` / `16:9` / `YouTube` (default to `16:9` if unspecified, or ask if ambiguous).
- **Language**: `zh` (`中文`) or `en` (`English`).
- **Project Slug**: `<brand>-<lang>-<9x16|16x9>` (e.g. `handraw-style-zh-9x16`, `acme-ai-en-16x9`).

If running in a fresh clone for the first time, run `./setup.sh` (or `python3 scripts/doctor.py`) to confirm FFmpeg, Remotion, isolated `chrome-headless-shell`, and required `FISHAUDIO_API_KEY` readiness.

---

## Stage 1: Authentic Repo / Site Extraction & Isolated Headless Capture

Read [references/site-and-repo-capture.md](references/site-and-repo-capture.md) for detailed extraction patterns.

1. **If the target includes a GitHub Repository**:
   - Clone shallowly into an ephemeral temp/scratch directory (outside the workspace):
     ```bash
     git clone --depth 1 https://github.com/<owner>/<repo>.git /tmp/lvs-target-<slug>
     ```
   - Inspect `README*`, package/manifest files, real brand SVGs/icons, real screenshots/webp artworks, and actual source code!
   - **Go deeper than README screenshots**:
     - If the repo ships an interactive HTML gallery or static web app (e.g., `gallery/index.html` or `docs/index.html`), serve it locally on an ephemeral loopback port (`python3 -m http.server <port> --bind 127.0.0.1`) so `capture_site.mjs` and `record_live_demo.mjs` can crawl and record the real live interface!
     - If the repo is a native desktop/CLI/algorithm project (like `DesktopDance`'s Swift mocap & `Choreo.swift`), extract its real data tables, pose coordinates, or CLI outputs into TypeScript (`remotion/projects/<slug>/`) so the film demonstrates the real algorithm in motion!
   - Copy authentic official SVG logos, icons, and real sample images into `public/<slug>/official/`.
     - **Check SVG `viewBox` bounds** on copied wordmarks so right-edge text never clips!
     - **Check real pixel dimensions** via `ffprobe` on copied images so container aspect ratios match 1:1.

2. **Run Isolated Multi-Page 2x Retina Capture**:
   ```bash
   node scripts/capture_site.mjs \
     --url <live_url_or_local_served_url> \
     --out projects/<slug>/captures \
     --max-pages 5
   ```
   - Uses isolated `chrome-headless-shell` ONLY (never touches personal Chrome).
   - Visually inspect (`read_file`) the captured hero/core screenshots in `projects/<slug>/captures/` to confirm zero cookie banners, zero blank lazy-load skeletons, and zero anti-bot challenge screens. (If blocked by CAPTCHA/Turnstile, stop immediately and report to the user.)

---

## Stage 2: Zero-Context-Bias Visual Plan & Weapon Gate

Never reuse styles or weapons from recent chat turns. Compute the objective plan from `site-intelligence.json`:

```bash
python3 scripts/recommend_visual_plan.py \
  --site-intel projects/<slug>/captures/site-intelligence.json \
  --aspect <9:16|16:9> \
  --lang <zh|en> \
  --out projects/<slug>/visual-match-plan.json
```

1. **Mandatory HD Reference Storyboard Inspection**:
   - Open `projects/<slug>/visual-match-plan.json` and read `mandatory_hd_reference_inspection.top_2_hd_storyboards` (e.g. `assets/style-atlas/videos/v100_e6af0db163.jpg`).
   - Call `read_file` on **at least 2** of those single-video `640×360`-per-frame HD storyboards to study their typography hierarchy, card whitespace, surface polarity, and chapter transitions.
2. **Strict Obedience to `weapon_routing_plan.modalities`**:
   - **`headless_live_screen_demo`**:
     - If `REQUIRED` (or when demonstrating an interactive web UI / built-in HTML gallery), author a targeted action script `projects/<slug>/live-actions.json` (top-level JSON array of `move`, `clickAt`, `smoothScroll`, `type`, `wait` actions) and record:
       ```bash
       node scripts/record_live_demo.mjs \
         --url <url> \
         --actions projects/<slug>/live-actions.json \
         --out public/<slug>/live-demo.mp4
       ```
     - Extract 1 check frame from `public/<slug>/live-demo.mp4` and inspect via `read_file` to verify clean Chinese/English UI rendering.
   - **`magpie_2d_image_props`**:
     - When `FORBIDDEN` (sites/repos that already provide abundant authentic visuals), **DO NOT** call `scripts/magpie_image_gen.py`. `qa_video.py` will fail the build with `WEAPON_POLICY_VIOLATION`.
     - When `SELECTIVE` (up to `max_assets: 2`), you may generate transparent RGBA 3D props, conceptual pain-point icons, or cover backdrops via `python3 scripts/magpie_image_gen.py --project <slug> --name <asset> --prompt "..." --background transparent` (see `prompts/magpie-image-guide.md`). Never generate fake product UI screenshots.

---

## Stage 3: Multi-Beat Story Spine & Voiceover Synthesis

1. **Design 5–7 Product-Specific Interactive Scenes** (`45s–78s` typical narrated film, or `20s–35s` punchy launch film):
   - Every number, star count, benchmark, feature name, and command shown on screen must come 100% from the verified website DOM or repository source.
   - Every scene must showcase **cause and effect**: cursor glides -> clicks a real tab/pill/toggle/slider -> UI content updates on that exact frame!
2. **Create `projects/<slug>/voiceover-script.json`**:
   ```json
   {
     "slug": "example-zh-9x16",
     "lang": "zh",
     "fps": 30,
     "width": 1080,
     "height": 1920,
     "voice_gender": "female",
     "tempo": 1.13,
     "bgm_bpm": 116,
     "bgm_style": "Warm Editorial Indie Pop, Instrumental, 116 BPM",
     "scenes": [
       {
         "id": "s01_pain_to_hook",
         "text": "用平缓陈述句撰写解说词，英文缩写如 A I 或 S C 零二一加空格，避免神经语音尾音挑高变调。",
         "caption": "底部单行精炼字幕摘要"
       }
     ]
   }
   ```
   - **TTS Prosody Tip**: Use calm declarative periods (`。`) instead of exclamation marks (`！`), and space out uppercase acronyms (`A I`, `A P I`, `S C 零二一`) in Chinese scripts so neural TTS maintains rock-steady pitch.
3. **Synthesize F0-Locked Audio, Match/Generate BGM & Stage SFX**:
   ```bash
   python3 scripts/build_audio.py --spec projects/<slug>/voiceover-script.json
   ```
   - Outputs `projects/<slug>/audio-manifest.json` with exact `scene_frames`, `start_frame`, `f0_stats`, `bgm_master_path`, and `public/<slug>/vo/*.wav` + `public/<slug>/sfx/*.mp3`.

---

## Stage 4: Remotion Composition Authoring

Read [references/motion-and-qa-checklist.md](references/motion-and-qa-checklist.md) and inspect the 3 reference projects in `remotion/projects/` (`handraw-style-zh-9x16`, `desktopdance-zh-9x16`, `laughing-code-zh-9x16`).

Create `remotion/projects/<slug>/tokens.ts` (frame-locked 1:1 to `audio-manifest.json`) and `remotion/projects/<slug>/<PascalSlug>Film.tsx` (exporting both `<PascalSlug>Film` and `<PascalSlug>Cover`):

1. **Shared Camera Container + `MultiStopCursor` Coordinate Lock**:
   - Wrap the scene's interactive UI cards AND `<MultiStopCursor stops={[...]} />` inside the **same** camera `<AbsoluteFill style={{ transform: \`translateY(\${camY}px) scale(\${camScale})\`, transformOrigin: '540px 960px' }}>` (`'960px 540px'` for `16:9`).
   - Compute exact center `(x, y)` of each clickable tab/button (`left + width/2`, `top + height/2`) so the cursor lands dead-center on the button without teleporting across cuts.
2. **Exact-Frame Click -> UI State Sync & Solid Opacity**:
   - Drive active tabs/filters/modes from the exact `clickFrame`:
     ```tsx
     const activeTab = frame < 92 ? 0 : frame < 192 ? 1 : 2;
     const switchF = activeTab === 0 ? 0 : activeTab === 1 ? 92 : 192;
     const pop = spring({ frame: frame - switchF, fps, config: { damping: 16, stiffness: 195 } });
     ```
   - Use `opacity: interpolate(pop, [0, 1], [0.86, 1])` (never `0 -> 1` on internal tab swaps!) so the exact click frame is crisp and never flashes blank/washed-out.
   - Trigger `evolink_tactile_click_bloom.mp3` `<Sequence from={scene.start + clickFrame} durationInFrames={28}>` on every cursor click!
3. **Zero Stale Holds & Zero Cropped Embedded Typography**:
   - Continuous subtle camera push (`camScale: 0.984 -> 1.022`) + living background/marquee drift + multi-beat interactions ensure zero static hold `> 1.5s`.
   - In the final CTA scene, clamp motion in the last 10 frames (`const activeF = Math.min(frame, totalFrames - 10)`) so the outro hold is `0.33s <= 0.50s`.
   - When displaying `1:1` or `2:3` cards/swatches that contain built-in text, use `objectFit: 'contain'` on a clean `#FAF8F4` / `#FFFFFF` card surface rather than `objectFit: 'cover'` in a mismatched aspect box!
4. **Register Compositions**:
   - Register `<Composition id="<PascalSlug>" ... />` and `<Still id="<PascalSlug>Cover" ... />` in `remotion/Root.tsx`.
   - Add or verify metadata in `src/lib/studio-data.ts` (note: `studio-data.ts` also auto-discovers rendered `out/*.mp4` projects!).

---

## Stage 5: Render, Sidechain Mix, 5-Gate QA & 2-Pass Visual Inspection

1. **Typecheck & Render + Sidechain Mix + Automated 5-Gate QA**:
   ```bash
   npx tsc -p tsconfig.remotion.json --noEmit && \
   python3 scripts/render_and_mix.py \
     --project <slug> \
     --comp <MainCompId> \
     --cover-comp <CoverCompId>
   ```
   - Confirm `qa_video.py` prints `"passed": true`, `"holds_detected": []`, and `"violations": []`.
2. **Mandatory Visual Inspection (`read_file` — DO NOT SKIP!)**:
   - Call `read_file` on:
     - `out/<slug>-cover.png`
     - `projects/<slug>/qa/<slug>-1fps.png`
     - **Every** `projects/<slug>/qa/<slug>-settled-*.png` 1080p frame!
   - Check every frame for:
     - Clipped SVG logos or side-cropped artwork text
     - Cursor click misalignment or unresponsive UI state
     - Excessive empty whitespace inside cards or overlapping elements
   - If ANY visual defect is spotted, fix the TSX/SVG and re-run `python3 scripts/render_and_mix.py` (`Pass-2` polish) + re-verify the affected frames!
3. **Final Delivery**:
   - Deliver clickable `file://` links to `out/<slug>.mp4`, `out/<slug>-cover.png`, `projects/<slug>/qa/<slug>-1fps.png`, and `projects/<slug>/visual-match-plan.json`. (Run `pnpm run build` only if you also modified the optional Next.js showcase under `src/`.)
