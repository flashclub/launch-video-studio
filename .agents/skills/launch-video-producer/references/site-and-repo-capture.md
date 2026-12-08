# Source Extraction & Isolated Macro-Viewport Capture Reference

## 1. GitHub Repository Deep-Extraction Protocol
1. **Ephemeral Shallow Clone**: `git clone --depth 1 https://github.com/<owner>/<repo>.git /tmp/lvs-repo-<slug>`.
2. **Zero-Hallucination Telemetry**:
   - Query live metadata via `curl -s https://api.github.com/repos/<owner>/<repo>` (exact stars, license, language breakdown).
   - Extract official brand SVGs/PNGs (`public/<slug>/official/`), inspect `<svg viewBox>` right-edge clearance, and probe pixel ratios via `ffprobe`.
3. **Surface Elevation Strategy (Anti-Static-README)**:
   - **Live Homepage / Docs URL**: Crawl directly with `scripts/capture_site.mjs`.
   - **Bundled HTML Visualizer / Gallery (`viz.html`, `gallery/index.html`)**: Serve on ephemeral loopback (`python3 -m http.server <port> --bind 127.0.0.1` with cleanup `trap`), then record at **Macro-Viewport** (`node scripts/record_live_demo.mjs --width 1080 --height 960 --dpr 2` for `9:16`, or `1920×1080` for `16:9`) so graph/UI labels render `>= 22px` with zero `Postage-Stamp Ant-Text`.
   - **Pure CLI / SDK / Markdown Skill Repo (`Low-Visual-Density Repo`)**: Port authentic schemas/algorithms into `remotion/projects/<slug>/` AND, when `magpie_2d_image_props = SELECTIVE`, synthesize 1–2 studio **RGBA 3D Hero Totems** (`scripts/magpie_image_gen.py --background transparent`) for Cover & Hook visual anchoring.

## 2. Isolated Headless Browser Guarantees (`scripts/lib/headless_browser.mjs`)
- **Profile Isolation & Repo-Relative Telemetry**: Executes bundled `node_modules/.remotion/chrome-headless-shell` in disposable `/tmp/lvs-isolated-shell-*` storage; never touches `/Applications/Google Chrome.app` or emits machine-absolute paths into `site-intelligence.json`.
- **DOM Sanitization (`DEEP_SANITIZE_JS`) & Full Scroll Hydration (`hydrateLazyPage`)**: Strips OneTrust/Cookiebot/Intercom overlays, unlocks `overflow: hidden`, promotes `loading="lazy"`, triggers `IntersectionObserver` / `whileInView`, and awaits `document.fonts.ready` + `img.decode()`.
- **Challenge-Gate Abort (`DETECT_CHALLENGE_JS`)**: Aborts immediately on Cloudflare Turnstile / reCAPTCHA / hCaptcha — never bypass; report block to user.
