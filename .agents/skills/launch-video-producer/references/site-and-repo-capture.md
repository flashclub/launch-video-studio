# Site & GitHub Repository Extraction Guide

## 1. GitHub Repository Targets (`https://github.com/<owner>/<repo>`)

When the user gives a GitHub repository URL (with or without a companion website URL):

1. **Clone Shallowly to Temp Directory**:
   ```bash
   git clone --depth 1 https://github.com/<owner>/<repo>.git /tmp/lvs-repo-<slug>
   ```
2. **Extract Verified Truths (Zero Hallucination)**:
   - Fetch exact live GitHub star count / release version via `curl -s https://api.github.com/repos/<owner>/<repo>` (or from the captured GitHub page) — never guess star counts.
   - Read `README.md` / `README.zh-CN.md`, `package.json`, `Cargo.toml`, `Package.swift`, or `pyproject.toml`.
   - Locate authentic SVG icons/wordmarks (`assets/`, `public/`, `docs/`, `images/`), real sample outputs, and CLI commands.
3. **Choose the Richest Visual Surface to Crawl**:
   - **Has an official homepage / GitHub Pages URL?** Crawl that live URL with `node scripts/capture_site.mjs` (and also inspect the cloned repo for high-res original SVGs/WebPs/algorithms!).
   - **Ships a built-in static HTML gallery / docs / web UI inside the repo?** Serve the repo locally on an ephemeral port, run `capture_site.mjs` + `record_live_demo.mjs` against `http://127.0.0.1:<port>/...`, and shut the local server down via `trap` on exit!
   - **Pure native desktop / CLI / Swift / Rust / Python repo with no web UI?** Crawl the GitHub repo page (`https://github.com/<owner>/<repo>`) with `capture_site.mjs` for brand intelligence, AND inspect its real source files (e.g. `.swift`, `.rs`, `.ts`, `.py`) to port real data structures, terminal outputs, or visual simulations directly into Remotion!

## 2. Isolated Headless Browser Policy

`scripts/lib/headless_browser.mjs` enforces 4 hard guarantees:
1. **Strict Profile Isolation**: Uses `node_modules/.remotion/chrome-headless-shell` (installed by `pnpm run setup` / `npx remotion browser ensure`) in an ephemeral `/tmp/lvs-isolated-shell-*` directory wiped on exit. Never launches `/Applications/Google Chrome.app`.
2. **3-Stage Banner & Cookie Scrubbing (`DEEP_SANITIZE_JS`)**: Dismisses OneTrust / Cookiebot / Intercom / Crisp overlays and unlocks scroll before Frame 0.
3. **Full Lazy-Load Hydration (`hydrateLazyPage`)**: Steps down `100%` of dynamic `scrollHeight`, promotes `loading="lazy"` & `data-src`, triggers `IntersectionObserver` / Framer Motion `whileInView`, waits for web fonts and image decoding, and returns to `scrollY = 0`.
4. **Anti-Bot Guardrail (`DETECT_CHALLENGE_JS`)**: Immediately aborts if a Cloudflare Turnstile / reCAPTCHA / hCaptcha gate is encountered. Never attempt to solve or bypass a CAPTCHA; report the block clearly to the user.
