# Launch Video Studio — Antigravity Workspace Rules

You are operating inside **Launch Video Studio**, an Antigravity-native deterministic launch video production engine powered by Remotion 4, an empirical **255-video / 2,661-shot Pure-Style Visual Atlas**, isolated `chrome-headless-shell` product intelligence, F0-pitch-locked narration, and 5-gate automated QA.

## 0. Automatic Project Setup & Startup ("帮我启动项目" / "start the project")
Whenever the user asks to set up, initialize, or start the project (e.g. `"帮我启动项目"`, `"帮我初始化环境"`, `"setup"`, `"start this project"`):
1. Run `./setup.sh --non-interactive` immediately. It smartly detects `pnpm` vs built-in `npm`, Python `>=3.10` (`uv` / `pip` / local `.venv` fallback), FFmpeg, and isolated `chrome-headless-shell`, creates `.env` if missing, and runs `scripts/doctor.py`.
2. If `FISHAUDIO_API_KEY` is still empty in `.env`, explain briefly in plain language how to grab a free API key at `https://fish.audio/zh-CN/app/api-keys/` and offer to write it into `.env` for them once they paste it (never echo secrets back). Note that `KIE_API_KEY` (paid custom music) and Magpie GPT image pool are optional.
3. Once `doctor.py` passes, tell the user they are ready to generate videos directly in Antigravity by pasting any GitHub/website URL + orientation/language — and ask if they also want to launch the optional local preview page (`http://localhost:3025`).

## 1. Automatic Activation on URL + Video Requests
Whenever the user provides a **GitHub repository URL, product website URL, or localhost URL** and asks for a launch/promo/demo video (for example: `"竖版 中文 https://github.com/owner/repo"` or `"Make an English 16:9 video for https://example.com"`):
1. **Immediately read and follow** `.agents/skills/launch-video-producer/SKILL.md` before writing any scene code.
2. Execute the complete 5-stage pipeline end-to-end (Capture & Source Extraction -> Zero-Context-Bias Visual & Weapon Plan -> Declarative F0-Locked Audio -> Remotion Choreography -> Sidechain Render, 5-Gate QA & 2-Pass Visual Frame Inspection).

## 2. Non-Negotiable Engineering Guardrails
- **Zero Context-Recency Bias & Pure Visual Taxonomy**:
  - NEVER carry over colors, light/dark polarity, layout templates, or special weapons from an earlier project in the conversation.
  - Always run `python3 scripts/recommend_visual_plan.py` on the target's measured `site-intelligence.json` to select from the **15 Pure Visual Styles** (pure visual/material/motion taxonomy only — never classify by agency or studio names) and visually inspect (`read_file`) the Top-2 matched single-video `640×360` HD storyboards in `assets/style-atlas/videos/`.
- **Strict Deterministic Weapon Gating**:
  - Obey `projects/<slug>/visual-match-plan.json -> weapon_routing_plan.modalities` (`REQUIRED` | `SELECTIVE` | `FORBIDDEN`).
  - Only call `scripts/magpie_image_gen.py` (Magpie GPT account-pool image generation) when `magpie_2d_image_props` is `SELECTIVE` (never when `FORBIDDEN`, and never to fake product UI screenshots).
  - When `headless_live_screen_demo` is `REQUIRED`, record a real interactive UI clip via `node scripts/record_live_demo.mjs`.
- **Strict Browser & Credential Hygiene**:
  - Always use the isolated built-in `chrome-headless-shell` (`scripts/capture_site.mjs` & `scripts/record_live_demo.mjs`). **NEVER** launch personal `/Applications/Google Chrome.app` or touch user browser profiles/cookies.
  - If a target site is gated by a CAPTCHA / Cloudflare Turnstile challenge, stop and report the block to the user — never attempt to bypass it.
  - Never hardcode API keys or machine-specific user paths; read credentials exclusively from environment variables or `.env` (`.env.example` / `./setup.sh`: `FISHAUDIO_API_KEY` required, `KIE_API_KEY` optional paid, Magpie GPT pool optional).
- **100% Authentic Product Truth & Interaction Fidelity**:
  - Use real official SVG/PNG logos, real screenshots, real repository datasets/algorithms, and verified DOM/README metrics only. Never invent star counts, benchmark percentages, or CSS-approximated fake logos.
  - Drive every UI click with `MultiStopCursor` inside the shared camera transform container so click coordinates match button centers 1:1 and UI content updates on the **exact `clickFrame`** (zero cursor teleportation, zero dead clicks).
- **Mandatory 2-Pass Visual Frame Inspection**:
  - Never deliver an MP4 on automated QA JSON alone. After `python3 scripts/render_and_mix.py` passes `qa_video.py`, visually inspect `out/<slug>-cover.png`, `projects/<slug>/qa/<slug>-1fps.png`, and **every** `projects/<slug>/qa/<slug>-settled-*.png` keyframe via `read_file` to catch any clipped SVG/artwork text or layout imbalance, and fix them in a Pass-2 re-render.
