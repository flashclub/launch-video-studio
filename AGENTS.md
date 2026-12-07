# AGENTS.md — Launch Video Studio

This repository turns a single product or GitHub URL + brief direction (e.g. `"竖版 中文 https://github.com/owner/repo"` or `"16:9 English launch video for https://example.com"`) into a broadcast-ready Remotion MP4 + Cover PNG.

## One-Sentence Project Startup ("帮我启动项目")
When a user says `"帮我启动项目"`, `"帮我初始化"`, `"setup"`, or `"start the project"`:
1. Run `./setup.sh --non-interactive` (automatically detects `pnpm` vs `npm`, Python `>=3.10` + `uv`/`pip`/`.venv`, FFmpeg, isolated `chrome-headless-shell`, and creates `.env`).
2. Check the final `doctor.py` output. If `FISHAUDIO_API_KEY` is missing, guide the user in plain language to get a free key at `https://fish.audio/zh-CN/app/api-keys/` and write it into `.env` once provided.
3. Confirm the project is ready for video generation in Antigravity (or start the optional preview UI on port `3025` if they ask for it).

## Mandatory Skill Activation
Before producing or modifying any launch video, **read `.agents/skills/launch-video-producer/SKILL.md`** and follow its 5-stage deterministic pipeline:

1. **Preflight & Source/Site Intelligence**:
   - Run `./setup.sh` (one-click setup) or `python3 scripts/doctor.py` if starting fresh in a new environment.
   - For GitHub repos, `git clone --depth 1` into an ephemeral scratch folder to extract authentic SVG logos, real sample artworks/screenshots, verified README metrics, and core source-code data structures/HTML demos.
   - Crawl the live URL (or locally served repo HTML/app) via `node scripts/capture_site.mjs --url <url> --out projects/<slug>/captures` (strictly isolated `chrome-headless-shell`; never touch personal Chrome).
2. **Zero-Context-Bias Visual & Weapon Routing**:
   - Run `python3 scripts/recommend_visual_plan.py --site-intel projects/<slug>/captures/site-intelligence.json --aspect <9:16|16:9> --lang <zh|en> --out projects/<slug>/visual-match-plan.json`.
   - Visually inspect (`read_file`) the Top-2 matched `640×360` single-video HD storyboards (`assets/style-atlas/videos/vXXX_*.jpg`).
   - Strictly obey `weapon_routing_plan.modalities` (`REQUIRED` / `SELECTIVE` / `FORBIDDEN`).
3. **Declarative F0-Locked Voiceover, BGM & SFX**:
   - Author `projects/<slug>/voiceover-script.json` and run `python3 scripts/build_audio.py --spec projects/<slug>/voiceover-script.json` (uses required free-tier Fish Audio multi-take F0 lock via `FISHAUDIO_API_KEY` + 6 bundled studio BGMs + 20 SFX, or optional paid Suno V6 via `KIE_API_KEY`).
   - When `magpie_2d_image_props` is `SELECTIVE` in `visual-match-plan.json` and conceptual 2D/transparent RGBA props are needed, generate them via `python3 scripts/magpie_image_gen.py` (Magpie local GPT account pool).
4. **Authentic Remotion Choreography**:
   - Reference the 3 flagship showcase implementations under `remotion/projects/`:
     - `handraw-style-zh-9x16` (warm archival paper catalog + live headless gallery demo + 3-tuple prompt assembler)
     - `desktopdance-zh-9x16` (crisp daylight macOS native app + 1:1 Swift mocap/choreography port)
     - `laughing-code-zh-9x16` (warm paper × dark-ember interactive web app showcase)
   - Keep `MultiStopCursor` inside the same camera transform container as interactive tabs/buttons, switch UI state on exact `clickFrame`, maintain continuous motion (`<=1.5s` mid-film hold, `<=0.5s` outro hold), and prevent side-cropping on text-bearing `1:1` / `2:3` artworks (`objectFit: 'contain'`).
5. **One-Command Render, Sidechain Mix, 5-Gate QA & Visual Inspection**:
   - Register compositions in `remotion/Root.tsx` and `src/lib/studio-data.ts`.
   - Run `npx tsc -p tsconfig.remotion.json --noEmit` (or `pnpm run typecheck`) and `python3 scripts/render_and_mix.py --project <slug> --comp <MainComp> --cover-comp <CoverComp>`.
   - Visually inspect `out/<slug>-cover.png`, `1fps.png`, and all `settled-*.png` frames before final delivery.
