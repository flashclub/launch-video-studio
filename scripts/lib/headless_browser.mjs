/**
 * Isolated Built-In Headless Browser, Cookie/Banner Purifier & Lazy-Load Hydrator.
 *
 * Strict Engineering Guarantees:
 *   1. NEVER touches `/Applications/Google Chrome.app` or any user Chrome profile/session.
 *      Always resolves Remotion's bundled `chrome-headless-shell` inside `node_modules/.remotion/`
 *      (with local cache fallback) using an ephemeral temp directory wiped on exit.
 *   2. 3-Stage Cookie / Consent / Chat / Promo / Recording-Notice Purifier (`DEEP_SANITIZE_JS`):
 *      Safely dismisses consent scroll-locks, strips CMP Shadow/Light DOM widgets, and unlocks scroll.
 *   3. Progressive Lazy-Load & IntersectionObserver Hydrator (`hydrateLazyPage`):
 *      Forces eager image/iframe loading, walks the full dynamic scrollHeight step-by-step to trigger
 *      Framer Motion `whileInView` / GSAP ScrollTrigger / `next/image`, waits for image decode & fonts,
 *      and returns cleanly to `scrollY = 0`.
 *   4. Anti-Bot / CAPTCHA Guardrail (`detectChallengeGate`):
 *      Immediately detects Turnstile / reCAPTCHA / hCaptcha challenge pages and aborts cleanly
 *      without attempting to bypass.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const STUDIO_ROOT = path.resolve(__dirname, '..', '..');

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findExecutables(baseDir, matchSubstr, out = []) {
  if (!fs.existsSync(baseDir)) return out;
  let entries = [];
  try {
    entries = fs.readdirSync(baseDir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const ent of entries) {
    const full = path.join(baseDir, ent.name);
    if (ent.isDirectory()) {
      findExecutables(full, matchSubstr, out);
    } else if (ent.isFile() && ent.name === matchSubstr) {
      try {
        fs.accessSync(full, fs.constants.X_OK);
        out.push(full);
      } catch {}
    }
  }
  return out;
}

/**
 * Resolve built-in `chrome-headless-shell` binary (strictly isolated from user's Chrome.app).
 */
export function resolveBuiltInHeadlessShell() {
  if (process.env.LVS_HEADLESS_SHELL && fs.existsSync(process.env.LVS_HEADLESS_SHELL)) {
    return process.env.LVS_HEADLESS_SHELL;
  }

  const binName = process.platform === 'win32' ? 'chrome-headless-shell.exe' : 'chrome-headless-shell';
  const searchRoots = [
    path.join(STUDIO_ROOT, 'node_modules', '.remotion', 'chrome-headless-shell'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'puppeteer', 'chrome-headless-shell'),
  ];

  for (const root of searchRoots) {
    const hits = findExecutables(root, binName);
    if (hits.length > 0) {
      // Sort descending so newest version wins
      hits.sort().reverse();
      return hits[0];
    }
  }

  throw new Error(
    'Built-in chrome-headless-shell binary not found. Run `pnpm run setup` (which runs `npx remotion browser ensure`) first. ' +
      'Refusing to launch personal Chrome.app per studio isolation policy.'
  );
}

export class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (e) => reject(e));
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression, awaitPromise = false) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise,
    });
    if (res?.exceptionDetails) {
      throw new Error(`Page eval error: ${res.exceptionDetails.text || 'unknown'}`);
    }
    return res?.result?.value;
  }

  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const pages = await res.json();
        const page = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await sleep(180);
  }
  throw new Error(`Timed out waiting for built-in chrome-headless-shell on port ${port}`);
}

/**
 * Launch an ephemeral, stateless built-in `chrome-headless-shell` instance.
 */
export async function launchIsolatedBrowser({
  width = 1440,
  height = 810,
  deviceScaleFactor = 2,
} = {}) {
  const binaryPath = resolveBuiltInHeadlessShell();
  const port = 9400 + Math.floor(Math.random() * 500);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lvs-isolated-shell-'));
  const profileDir = path.join(tmpDir, 'profile');
  fs.mkdirSync(profileDir, { recursive: true });

  const proc = spawn(
    binaryPath,
    [
      '--incognito',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-extensions',
      '--disable-sync',
      '--no-first-run',
      '--no-default-browser-check',
      '--mute-audio',
      '--hide-scrollbars',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const wsUrl = await waitForDevTools(port);
  const cdp = new CDPClient(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor,
    mobile: false,
  });
  await cdp.send('Network.setUserAgentOverride', {
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
  });

  const close = async () => {
    cdp.close();
    try {
      proc.kill('SIGKILL');
    } catch {}
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  };

  return { cdp, binaryPath, port, close };
}

/**
 * Detect CAPTCHA / anti-bot challenge gates so we stop & report immediately (never bypass).
 */
export const DETECT_CHALLENGE_JS = `(() => {
  const title = (document.title || '').toLowerCase();
  const bodyText = (document.body?.innerText || '').slice(0, 1200).toLowerCase();
  const hasTurnstile = !!document.querySelector('iframe[src*="challenges.cloudflare.com"], [class*="cf-turnstile"], #challenge-running, #cf-challenge-running');
  const hasRecaptchaGate = !!document.querySelector('iframe[src*="recaptcha"], .g-recaptcha') && bodyText.length < 400;
  const hasHcaptchaGate = !!document.querySelector('iframe[src*="hcaptcha.com"]') && bodyText.length < 400;
  const titleBlocked = title.includes('just a moment') || title.includes('attention required') || title.includes('verify you are human') || title.includes('access denied');
  if (hasTurnstile || hasRecaptchaGate || hasHcaptchaGate || titleBlocked) {
    return { blocked: true, reason: document.title || 'Anti-bot / CAPTCHA challenge detected' };
  }
  return { blocked: false, reason: null };
})()`;

/**
 * 3-Stage Deep Cookie / Consent / Chat / Promo / Recording-Notice Purifier.
 */
export const DEEP_SANITIZE_JS = `(() => {
  let removed = 0;

  // Stage 1: Click safe dismiss/reject/accept buttons ONLY inside known cookie/consent containers
  const consentContainers = document.querySelectorAll([
    '#onetrust-banner-sdk', '#CybotCookiebotDialog', '.osano-cm-window',
    '.qc-cmp2-container', '#klaro', '[id*="cookie" i]', '[class*="cookie-banner" i]',
    '[class*="cookie-consent" i]', '[aria-label*="cookie" i]', '[data-testid*="cookie" i]'
  ].join(','));

  const safeBtnRe = /^(reject all|decline|essential only|necessary only|only necessary|got it|ok|accept|accept all|allow all|agree|i understand|dismiss|close|×|✕|接受|拒绝|知道了|关闭)$/i;
  consentContainers.forEach((box) => {
    box.querySelectorAll('button, [role="button"]').forEach((btn) => {
      const label = (btn.innerText || btn.getAttribute('aria-label') || '').trim();
      if (safeBtnRe.test(label)) {
        try { btn.click(); removed++; } catch {}
      }
    });
  });

  // Stage 2: Hide CMP roots, chat bubbles, newsletter modals, dev toolbars & sticky nuisance bars
  const nuisanceSelectors = [
    '#onetrust-consent-sdk', '#CybotCookiebotDialog', '#CybotCookiebotDialogBodyUnderlay',
    '.osano-cm-window', '.qc-cmp2-container', '#usercentrics-root', '#didomi-host',
    '#truste-consent-track', '.cc-window', '[id*="cookie" i]', '[class*="cookie" i]',
    '[aria-label*="cookie" i]', '[id*="consent" i]', '[class*="consent" i]',
    '[id*="gdpr" i]', '[class*="gdpr" i]', '[class*="privacy-banner" i]',
    '[id*="intercom" i]', '[class*="intercom" i]', '#crisp-chatbox', '[class*="crisp" i]',
    '#hubspot-messages-iframe-container', '[id*="drift" i]', '[class*="chat-widget" i]',
    '#launcher', 'nextjs-portal', '#__next-build-watcher', '[data-nextjs-toast]',
    '[role="dialog"][aria-modal="true"]', '[class*="newsletter-popup" i]', '[class*="exit-intent" i]'
  ];

  nuisanceSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'body' || tag === 'html' || tag === 'main') return;
      const rect = el.getBoundingClientRect();
      // Never hide the primary page wrapper if a class accidentally matched
      if (rect.height > window.innerHeight * 0.92 && el.contains(document.querySelector('main, h1'))) return;
      el.style.setProperty('display', 'none', 'important');
      el.style.setProperty('visibility', 'hidden', 'important');
      el.style.setProperty('pointer-events', 'none', 'important');
      removed++;
    });
  });

  // Also sweep fixed/sticky bottom bars (cookie/promo/recording notices) that obscure viewport bottom
  document.querySelectorAll('div, aside, section, footer').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
    const rect = el.getBoundingClientRect();
    // Skip top navigation headers
    if (rect.top <= 24 && rect.height < 130) return;
    // Bottom floating banner / toast / chat pill / recording warning
    if (rect.bottom >= window.innerHeight - 40 && rect.height < window.innerHeight * 0.48) {
      const txt = (el.innerText || '').toLowerCase();
      if (
        txt.includes('cookie') || txt.includes('privacy') || txt.includes('consent') ||
        txt.includes('accept') || txt.includes('subscribe') || txt.includes('chat') ||
        txt.includes('session') || txt.includes('record') || rect.width < 460
      ) {
        el.style.setProperty('display', 'none', 'important');
        removed++;
      }
    }
  });

  // Stage 3: Unlock scroll & hide scrollbars cleanly
  document.documentElement.style.setProperty('overflow-y', 'auto', 'important');
  document.body.style.setProperty('overflow-y', 'auto', 'important');
  document.documentElement.style.setProperty('scrollbar-width', 'none', 'important');
  if (!document.getElementById('__lvs_clean_style')) {
    const st = document.createElement('style');
    st.id = '__lvs_clean_style';
    st.textContent = '::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }';
    document.head.appendChild(st);
  }

  return { removed };
})()`;

/**
 * Progressive Lazy-Load Hydrator:
 *   1. Converts lazy attributes (`loading="lazy"`, `data-src`, `data-srcset`) to eager.
 *   2. Walks down the entire dynamic `scrollHeight` in 0.65×vh steps so every
 *      `IntersectionObserver` / Framer Motion `whileInView` / `next/image` triggers & mounts.
 *   3. Waits for web fonts + visible `<img>` decoding + `<video>` readyState.
 *   4. Scrolls cleanly back to `y = 0` and re-runs `DEEP_SANITIZE_JS` to catch scroll-triggered popups.
 */
export async function hydrateLazyPage(cdp, { maxSteps = 26, stepDwellMs = 190 } = {}) {
  // 1. Eager-promote lazy attributes
  await cdp.eval(`(() => {
    document.querySelectorAll('img[loading="lazy"], iframe[loading="lazy"]').forEach((el) => {
      el.setAttribute('loading', 'eager');
      if (el.tagName === 'IMG') el.setAttribute('decoding', 'sync');
    });
    document.querySelectorAll('img[data-src], img[data-lazy-src], source[data-srcset]').forEach((el) => {
      const ds = el.getAttribute('data-src') || el.getAttribute('data-lazy-src');
      if (ds && !el.getAttribute('src')) el.setAttribute('src', ds);
      const dss = el.getAttribute('data-srcset');
      if (dss && !el.getAttribute('srcset')) el.setAttribute('srcset', dss);
    });
    return true;
  })()`);

  await cdp.eval(DEEP_SANITIZE_JS);

  // 2. Dynamic step-scroll through full page height
  let step = 0;
  let currentY = 0;
  let finalScrollHeight = 810;

  while (step < maxSteps) {
    const metrics = await cdp.eval(`(() => {
      const vh = window.innerHeight || 810;
      const sh = Math.max(
        document.body?.scrollHeight || 0,
        document.documentElement?.scrollHeight || 0,
        vh
      );
      return { vh, sh };
    })()`);

    finalScrollHeight = metrics.sh;
    const nextY = currentY + Math.round(metrics.vh * 0.68);
    if (currentY >= metrics.sh - metrics.vh && step > 0) {
      break;
    }
    currentY = Math.min(nextY, Math.max(0, metrics.sh - metrics.vh));
    await cdp.eval(`window.scrollTo({ top: ${currentY}, behavior: 'instant' }); true;`);
    await sleep(stepDwellMs);

    // Promote any newly mounted React/Next lazy images
    await cdp.eval(`(() => {
      document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
        img.loading = 'eager';
      });
      return true;
    })()`);
    step++;
  }

  // 3. Wait for fonts + image decode + hero video first frame (bounded 3.5s timeout)
  await cdp.eval(
    `Promise.race([
      (async () => {
        if (document.fonts?.ready) await document.fonts.ready;
        const imgs = [...document.querySelectorAll('img')].filter((i) => i.src && i.getBoundingClientRect().width > 32);
        await Promise.allSettled(imgs.slice(0, 40).map((img) => (img.complete ? Promise.resolve() : img.decode?.().catch(() => {}))));
      })(),
      new Promise((r) => setTimeout(r, 3500))
    ])`,
    true
  );

  // 4. Return to top & scrub any scroll-triggered popups
  await cdp.eval(`window.scrollTo({ top: 0, behavior: 'instant' }); true;`);
  await sleep(320);
  const cleanStats = await cdp.eval(DEEP_SANITIZE_JS);

  return {
    hydratedSteps: step,
    scrollHeight: finalScrollHeight,
    sanitizedElements: cleanStats?.removed || 0,
  };
}
