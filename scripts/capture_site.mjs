#!/usr/bin/env node
/**
 * Multi-Page 2x Retina Site Intelligence Crawler & Lazy-Load Hydrated Capture Engine (`capture_site.mjs` v2.0)
 *
 * Key Upgrades:
 *   1. Built-In Isolated Browser ONLY: Uses `node_modules/.remotion/chrome-headless-shell` via
 *      `scripts/lib/headless_browser.mjs` — NEVER touches `/Applications/Google Chrome.app` or user cookies.
 *   2. Full Lazy-Load Hydration: Dynamically walks 100% of `scrollHeight`, promotes `loading="lazy"` &
 *      `data-src`, triggers `IntersectionObserver` / Framer Motion `whileInView`, and awaits image decode.
 *   3. Multi-Page Commercial Route Discovery (`--max-pages 5`): Automatically discovers and crawls high-value
 *      subpages (`/pricing`, `/features`, `/models`, `/integrations`, `/docs`, `/playground`, `/customers`).
 *   4. Section-Snapped 2880×1620 Captures + Interactive Live-Demo Action Generator:
 *      Snaps scroll stops to semantic `<section>` boundaries (preventing mid-card cuts) and outputs both
 *      `site-intelligence.json` and `recommended-live-actions.json` for `record_live_demo.mjs`.
 *
 * Usage:
 *   node scripts/capture_site.mjs --url https://unst33r.si --out projects/unst33r/captures [--max-pages 5]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEEP_SANITIZE_JS,
  DETECT_CHALLENGE_JS,
  hydrateLazyPage,
  launchIsolatedBrowser,
  sleep,
} from './lib/headless_browser.mjs';

const STUDIO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function toRepoRel(p) {
  const rel = path.relative(STUDIO_ROOT, p);
  return rel && !rel.startsWith('..') ? rel : path.basename(p);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[k] = v;
    }
  }
  return args;
}

const EXTRACT_PAGE_INTELLIGENCE_JS = `(() => {
  const rgbToHex = (rgb) => {
    const s = String(rgb || '').trim();
    const ma = s.match(/rgba\\((\\d+),\\s*(\\d+),\\s*(\\d+),\\s*([0-9.]+)\\)/i);
    if (ma && Number(ma[4]) <= 0.02) return null;
    const m = s.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/i);
    if (!m) return null;
    return '#' + [1, 2, 3].map((i) => Number(m[i]).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const cleanText = (el) => (el?.innerText || '').replace(/\\s+/g, ' ').trim();
  const uniq = (arr) => [...new Set(arr.filter(Boolean))];

  const bodyCs = getComputedStyle(document.body);
  const htmlCs = getComputedStyle(document.documentElement);
  const h1 = document.querySelector('h1');
  const h1Cs = h1 ? getComputedStyle(h1) : null;

  const colorCounts = new Map();
  const accentColors = new Map();
  document.querySelectorAll('body, header, section, main, a, button, h1, h2, span, div').forEach((el, idx) => {
    if (idx > 700) return;
    const cs = getComputedStyle(el);
    const bg = rgbToHex(cs.backgroundColor);
    if (bg && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      colorCounts.set(bg, (colorCounts.get(bg) || 0) + 1);
      if (el.tagName === 'BUTTON' || el.tagName === 'A') {
        accentColors.set(bg, (accentColors.get(bg) || 0) + 1);
      }
    }
  });

  // Brand logo (SVG or high-res IMG)
  const headerLogoImg = (() => {
    const img = document.querySelector('header a img, nav a img, header img[alt*="logo" i], nav img[alt*="logo" i]');
    return img ? (img.currentSrc || img.src || null) : null;
  })();

  const headerLogoSvg = (() => {
    const svg = document.querySelector('header a svg, nav a svg');
    if (!svg) return null;
    const cls = (svg.getAttribute('class') || '').toLowerCase();
    if (cls.includes('lucide-') || cls.includes('hamburger') || cls.includes('menu')) return null;
    let raw = svg.outerHTML.slice(0, 12000);
    if (!raw.includes('xmlns=')) {
      raw = raw.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return raw;
  })();

  // Semantic section boundaries for clean non-clipped screenshot stops
  const sectionAnchors = [...document.querySelectorAll('main section, section, main > div, [id]')]
    .map((el) => {
      const r = el.getBoundingClientRect();
      const absTop = Math.round(r.top + window.scrollY);
      const heading = cleanText(el.querySelector('h1, h2, h3'));
      return {
        top: absTop,
        height: Math.round(r.height),
        id: el.id || '',
        heading: heading.slice(0, 80),
      };
    })
    .filter((s) => s.height >= 260 && s.top >= 0)
    .sort((a, b) => a.top - b.top);

  // Deduplicate anchors within 360px of each other
  const distinctSections = [];
  for (const s of sectionAnchors) {
    if (!distinctSections.length || s.top - distinctSections[distinctSections.length - 1].top >= 380) {
      distinctSections.push(s);
    }
  }

  // Same-origin links for multi-page discovery
  const origin = location.origin;
  const internalLinks = [];
  const seenUrls = new Set();
  document.querySelectorAll('header a[href], nav a[href], main a[href], footer a[href]').forEach((a) => {
    try {
      const u = new URL(a.getAttribute('href'), location.href);
      if (u.origin !== origin) return;
      u.hash = '';
      // Strip tracking params
      ['utm_source', 'utm_medium', 'utm_campaign', 'ref'].forEach((p) => u.searchParams.delete(p));
      const norm = u.href.replace(/\\/+$/, '') || origin;
      if (norm === location.href.replace(/\\/+$/, '') || seenUrls.has(norm)) return;
      seenUrls.add(norm);
      internalLinks.push({
        url: norm,
        path: u.pathname,
        label: cleanText(a).slice(0, 50),
        inNav: !!a.closest('header, nav'),
      });
    } catch {}
  });

  // Extract structured pricing signals, code blocks, metrics & interactive demo hotspots
  const codeSnippets = uniq(
    [...document.querySelectorAll('pre, code')]
      .map((el) => (el.innerText || '').trim())
      .filter((t) => t.length >= 24 && t.length <= 600 && (t.includes('\\n') || t.includes('curl ') || t.includes('import ') || t.includes('const ')))
  ).slice(0, 8);

  const pricingSnippets = uniq(
    [...document.querySelectorAll('section, div, article')]
      .filter((el) => {
        const t = el.innerText || '';
        return t.length >= 20 && t.length <= 420 && (/\\$\\d+|€\\d+|¥\\d+|\\/\\s*(mo|month|1M|token|seat|yr)/i.test(t));
      })
      .map((el) => cleanText(el))
  ).slice(0, 12);

  const metricsLines = uniq(
    (document.body.innerText || '')
      .split('\\n')
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && s.length <= 140 && (/\\b\\d+(\\.\\d+)?(%|x|ms|s|k|M|B|\\+)\\b|\\$\\d+/i.test(s)))
  ).slice(0, 50);

  // Interactive hotspots for record_live_demo.mjs
  const buildSelector = (el) => {
    if (el.id && /^[a-zA-Z][\\w-]*$/.test(el.id)) return '#' + el.id;
    const testId = el.getAttribute('data-testid');
    if (testId) return '[data-testid="' + testId.replace(/"/g, '') + '"]';
    const role = el.getAttribute('role');
    const txt = cleanText(el);
    if (role === 'tab' && txt) return '[role="tab"]';
    return null;
  };

  const hotspots = [];
  document.querySelectorAll('[role="tab"], [role="switch"], button, input[type="text"], input[type="search"], textarea').forEach((el) => {
    if (hotspots.length >= 16) return;
    const r = el.getBoundingClientRect();
    const absY = Math.round(r.top + window.scrollY);
    if (r.width < 36 || r.height < 22 || r.width > 1200 || absY < 0) return;
    const label = cleanText(el) || el.getAttribute('placeholder') || el.getAttribute('aria-label') || '';
    if (/cookie|consent|privacy|login|sign in|log in|accept/i.test(label)) return;
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute('role') || (tag === 'input' || tag === 'textarea' ? 'input' : 'button');
    hotspots.push({
      kind: role,
      tag,
      label: label.slice(0, 48),
      selector: buildSelector(el),
      absX: Math.round(r.left + r.width / 2),
      absY,
      width: Math.round(r.width),
      height: Math.round(r.height),
    });
  });

  const hasCanvasOrVideo = document.querySelectorAll('canvas, video').length > 0;

  const images = [...document.querySelectorAll('img')]
    .map((img) => ({
      src: img.currentSrc || img.src,
      alt: img.alt || '',
      width: img.naturalWidth,
      height: img.naturalHeight,
    }))
    .filter((i) => i.src && i.width >= 120)
    .slice(0, 30);

  return {
    finalUrl: location.href,
    pathname: location.pathname,
    title: document.title,
    metaDescription: document.querySelector('meta[name="description"]')?.content || '',
    ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
    ogDescription: document.querySelector('meta[property="og:description"]')?.content || '',
    ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
    scrollHeight: Math.max(document.body.scrollHeight, document.documentElement.scrollHeight),
    viewportHeight: window.innerHeight,
    computedStyles: {
      htmlBg: rgbToHex(htmlCs.backgroundColor),
      bodyBg: rgbToHex(bodyCs.backgroundColor),
      bodyColor: rgbToHex(bodyCs.color),
      bodyFont: bodyCs.fontFamily,
      h1Font: h1Cs?.fontFamily || null,
      h1Color: h1Cs ? rgbToHex(h1Cs.color) : null,
      h1Size: h1Cs?.fontSize || null,
      topBgColors: [...colorCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12),
      topButtonColors: [...accentColors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
    },
    headings: {
      h1: uniq([...document.querySelectorAll('h1')].map(cleanText)).slice(0, 6),
      h2: uniq([...document.querySelectorAll('h2')].map(cleanText)).slice(0, 18),
      h3: uniq([...document.querySelectorAll('h3')].map(cleanText)).slice(0, 24),
    },
    ctas: uniq(
      [...document.querySelectorAll('a, button')]
        .map(cleanText)
        .filter((t) => t.length >= 2 && t.length <= 42)
    ).slice(0, 25),
    metricsLines,
    pricingSnippets,
    codeSnippets,
    hotspots,
    hasCanvasOrVideo,
    distinctSections: distinctSections.slice(0, 14),
    internalLinks,
    bodyTextSnippet: (document.body.innerText || '').slice(0, 12000),
    images,
    headerLogoImg,
    headerLogoSvg,
  };
})()`;

const SKIP_ROUTE_RE =
  /\/(login|signin|sign-in|signup|sign-up|register|auth|forgot|reset|privacy|terms|legal|cookie|gdpr|imprint|Unsubscribe|status|careers|jobs|press)(\/|$)/i;

const ROUTE_BUCKETS = [
  { role: 'playground', score: 98, re: /\/(playground|demo|sandbox|try|live|studio|interactive)(\/|$)/i },
  { role: 'pricing', score: 95, re: /\/(pricing|plans|billing|rates|cost)(\/|$)/i },
  { role: 'features', score: 90, re: /\/(features|product|platform|models|capabilities|solutions|how-it-works|workflow)(\/|$)/i },
  { role: 'integrations', score: 84, re: /\/(integrations|ecosystem|connectors|plugins|apps|marketplace)(\/|$)/i },
  { role: 'docs', score: 80, re: /\/(docs|documentation|quickstart|api|developers|sdk|reference)(\/|$)/i },
  { role: 'customers', score: 76, re: /\/(customers|case-studies|testimonials|wall-of-love|showcase|security|enterprise)(\/|$)/i },
];

function rankSubpages(internalLinks, maxSubpages) {
  if (maxSubpages <= 0) return [];
  const candidates = [];
  for (const link of internalLinks || []) {
    if (!link.path || link.path === '/' || SKIP_ROUTE_RE.test(link.path)) continue;
    // Avoid deep blog/changelog post permalinks unless top-level
    const segments = link.path.split('/').filter(Boolean);
    if (segments.length > 3) continue;
    if (segments[0] === 'blog' && segments.length > 1) continue;

    let bestRole = 'subpage';
    let score = link.inNav ? 55 : 30;
    for (const b of ROUTE_BUCKETS) {
      if (b.re.test(link.path) || b.re.test(`/${link.label.toLowerCase()}`)) {
        bestRole = b.role;
        score = b.score + (link.inNav ? 8 : 0);
        break;
      }
    }
    candidates.push({ ...link, role: bestRole, score });
  }

  candidates.sort((a, b) => b.score - a.score);

  // Pick diverse roles first, then fill up to maxSubpages
  const picked = [];
  const usedRoles = new Set();
  for (const c of candidates) {
    if (picked.length >= maxSubpages) break;
    if (c.role !== 'subpage' && !usedRoles.has(c.role)) {
      picked.push(c);
      usedRoles.add(c.role);
    }
  }
  for (const c of candidates) {
    if (picked.length >= maxSubpages) break;
    if (!picked.some((p) => p.url === c.url)) {
      picked.push(c);
    }
  }
  return picked;
}

/**
 * Compute 4 non-overlapping section-snapped vertical scroll stops for the root page.
 */
function computeSmartHomeStops(domData, vh = 810) {
  const totalH = Math.max(vh, Number(domData.scrollHeight || vh * 4));
  const maxScroll = Math.max(0, totalH - vh);
  if (maxScroll < 200) {
    return [{ name: '01-hero.png', y: 0, section: 'Hero' }];
  }

  const anchors = (domData.distinctSections || [])
    .map((s) => ({ y: Math.min(maxScroll, Math.max(0, s.top - 44)), heading: s.heading }))
    .filter((s) => s.y >= 240);

  const pickNear = (idealRatio, usedYs) => {
    const targetY = Math.round(maxScroll * idealRatio);
    let best = targetY;
    let bestDist = 360;
    for (const a of anchors) {
      if (usedYs.some((u) => Math.abs(u - a.y) < 340)) continue;
      const d = Math.abs(a.y - targetY);
      if (d < bestDist) {
        bestDist = d;
        best = a.y;
      }
    }
    return best;
  };

  const stops = [{ name: '01-hero.png', y: 0 }];
  const used = [0];
  for (const [name, ratio] of [
    ['02-core-ui.png', 0.28],
    ['03-proof-metrics.png', 0.56],
    ['04-workflow-or-pricing.png', 0.84],
  ]) {
    const y = pickNear(ratio, used);
    if (!used.some((u) => Math.abs(u - y) < 220)) {
      stops.push({ name, y });
      used.push(y);
    }
  }
  return stops;
}

/**
 * Synthesize an intelligent `live_demo_plan` + `recommended-live-actions.json`
 * deciding WHETHER and HOW `record_live_demo.mjs` should record live UI interactions.
 */
function buildLiveDemoRecommendation(pages) {
  let bestPage = pages[0];
  let bestScore = -1;

  for (const p of pages) {
    const tabs = (p.hotspots || []).filter((h) => h.kind === 'tab' || h.kind === 'switch').length;
    const inputs = (p.hotspots || []).filter((h) => h.kind === 'input').length;
    const buttons = (p.hotspots || []).length;
    const isPlayground = p.role === 'playground' ? 35 : 0;
    const canvasBonus = p.hasCanvasOrVideo ? 18 : 0;
    const score = isPlayground + tabs * 18 + inputs * 20 + Math.min(24, buttons * 3) + canvasBonus;
    if (score > bestScore) {
      bestScore = score;
      bestPage = p;
    }
  }

  const shouldRecord = bestScore >= 24;
  const actions = [];
  const hotspots = bestPage?.hotspots || [];
  const interactiveTabs = hotspots.filter((h) => h.kind === 'tab' || h.kind === 'switch').slice(0, 3);
  const firstInput = hotspots.find((h) => h.kind === 'input');

  if (firstInput && firstInput.absY < 1600) {
    if (firstInput.absY > 650) {
      actions.push({ type: 'smoothScroll', toY: Math.max(0, firstInput.absY - 260), durationMs: 700 });
    }
    actions.push({
      type: 'clickAt',
      absX: firstInput.absX,
      absY: firstInput.absY,
      selector: firstInput.selector || undefined,
      label: firstInput.label,
      waitMs: 260,
    });
  }

  for (const tab of interactiveTabs) {
    actions.push({
      type: 'smoothScroll',
      toY: Math.max(0, tab.absY - 280),
      durationMs: 650,
    });
    actions.push({
      type: 'clickAt',
      absX: tab.absX,
      absY: tab.absY,
      selector: tab.selector || undefined,
      label: tab.label,
      waitMs: 520,
    });
  }

  if (actions.length < 3) {
    const maxY = Math.min(2200, Math.max(600, (bestPage?.scrollHeight || 2400) - 1080));
    actions.push(
      { type: 'move', x: 960, y: 440, durationMs: 380 },
      { type: 'smoothScroll', toY: Math.round(maxY * 0.48), durationMs: 950 },
      { type: 'wait', ms: 380 },
      { type: 'smoothScroll', toY: maxY, durationMs: 950 }
    );
  }

  return {
    shouldRecordLiveDemo: shouldRecord,
    interactivityScore: bestScore,
    recommendedBrick: shouldRecord ? 'live-demo-stage' : 'stacked-3d-cascade',
    targetUrl: bestPage?.finalUrl,
    targetRole: bestPage?.role || 'home',
    rationale: shouldRecord
      ? `Detected interactive UI controls (score=${bestScore}) on ${bestPage?.pathname || '/'}; live recording with idle speed-ramp adds authentic product proof.`
      : `Site is primarily editorial/static copy (score=${bestScore}); prefer native AE catalog bricks (stacked-3d-cascade / cost-bill-compare) over raw screen-recording.`,
    actions,
  };
}

async function main() {
  const args = parseArgs(process.argv);
  const url = args.url;
  const outDir = path.resolve(args.out || 'projects/site/captures');
  const maxPages = args['single-page'] === 'true' ? 1 : Math.max(1, Math.min(10, Number(args['max-pages'] || 5)));

  if (!url || args.help) {
    console.log(
      'Usage: node scripts/capture_site.mjs --url <https://...> --out <dir> [--max-pages 5] [--single-page]'
    );
    process.exit(args.help ? 0 : 1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const pagesDir = path.join(outDir, 'pages');
  fs.mkdirSync(pagesDir, { recursive: true });

  const { cdp, binaryPath, close } = await launchIsolatedBrowser({
    width: 1440,
    height: 810,
    deviceScaleFactor: 2,
  });

  try {
    // 1. Crawl & Hydrate Entry Page
    await cdp.send('Page.navigate', { url });
    await sleep(2200);

    const gate = await cdp.eval(DETECT_CHALLENGE_JS);
    if (gate?.blocked) {
      throw new Error(`BLOCKED_BY_CHALLENGE_GATE: ${gate.reason} on ${url} (stopping per guardrail)`);
    }

    const homeHydration = await hydrateLazyPage(cdp);
    const homeDom = await cdp.eval(EXTRACT_PAGE_INTELLIGENCE_JS);
    homeDom.role = 'home';
    homeDom.hydration = homeHydration;

    // Backwards-compatible dom-extract.json + logo.svg
    fs.writeFileSync(path.join(outDir, 'dom-extract.json'), JSON.stringify(homeDom, null, 2));
    if (homeDom.headerLogoSvg) {
      fs.writeFileSync(path.join(outDir, 'logo.svg'), homeDom.headerLogoSvg);
    }

    // Section-snapped 2880×1620 Retina captures on Home
    const homeStops = computeSmartHomeStops(homeDom, 810);
    const captured = [];
    for (const stop of homeStops) {
      await cdp.eval(`window.scrollTo({ top: ${stop.y}, behavior: 'instant' }); true;`);
      await sleep(380);
      await cdp.eval(DEEP_SANITIZE_JS);
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const fp = path.join(outDir, stop.name);
      fs.writeFileSync(fp, Buffer.from(shot.data, 'base64'));
      captured.push({ role: 'home', file: toRepoRel(fp), y: stop.y });
    }

    // 2. Discover & Crawl High-Value Subpages (Pricing, Features, Docs, Integrations, Playground...)
    const subTargets = rankSubpages(homeDom.internalLinks, maxPages - 1);
    const crawledPages = [homeDom];

    for (let i = 0; i < subTargets.length; i++) {
      const target = subTargets[i];
      try {
        await cdp.send('Page.navigate', { url: target.url });
        await sleep(1800);
        const subGate = await cdp.eval(DETECT_CHALLENGE_JS);
        if (subGate?.blocked) continue;

        const subHydration = await hydrateLazyPage(cdp, { maxSteps: 18, stepDwellMs: 160 });
        const subDom = await cdp.eval(EXTRACT_PAGE_INTELLIGENCE_JS);
        subDom.role = target.role;
        subDom.hydration = subHydration;

        const safeSlug =
          target.path.replace(/^\/+|\/+$/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-') || `sub-${i + 1}`;
        const heroFile = path.join(pagesDir, `${String(i + 1).padStart(2, '0')}-${target.role}-${safeSlug}.png`);
        await cdp.eval('window.scrollTo({ top: 0, behavior: "instant" }); true;');
        await sleep(280);
        await cdp.eval(DEEP_SANITIZE_JS);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(heroFile, Buffer.from(shot.data, 'base64'));
        captured.push({ role: target.role, url: subDom.finalUrl, file: toRepoRel(heroFile), y: 0 });

        // If subpage is tall (e.g. pricing cards below fold), also capture fold #2
        if (subDom.scrollHeight > 1350) {
          const foldY = Math.min(subDom.scrollHeight - 810, 680);
          await cdp.eval(`window.scrollTo({ top: ${foldY}, behavior: 'instant' }); true;`);
          await sleep(280);
          const shot2 = await cdp.send('Page.captureScreenshot', { format: 'png' });
          const foldFile = path.join(pagesDir, `${String(i + 1).padStart(2, '0')}-${target.role}-${safeSlug}-detail.png`);
          fs.writeFileSync(foldFile, Buffer.from(shot2.data, 'base64'));
          captured.push({ role: `${target.role}_detail`, url: subDom.finalUrl, file: toRepoRel(foldFile), y: foldY });
        }

        crawledPages.push(subDom);
      } catch (subErr) {
        // Non-fatal if an auxiliary subpage times out
        console.error(`[capture_site] Subpage skipped (${target.url}):`, subErr.message || subErr);
      }
    }

    // 3. Aggregate Cross-Site Commercial Intelligence + Live Demo Plan
    const liveDemoPlan = buildLiveDemoRecommendation(crawledPages);
    const actionsPath = path.join(outDir, 'recommended-live-actions.json');
    fs.writeFileSync(actionsPath, JSON.stringify(liveDemoPlan.actions, null, 2));

    const uniqStrings = (arr) => [...new Set(arr.filter(Boolean))];
    const intelligence = {
      schema: 'launch-video-studio.site-intelligence.v2',
      isolatedBrowserBinary: toRepoRel(binaryPath),
      entryUrl: homeDom.finalUrl || url,
      pagesCrawledCount: crawledPages.length,
      pagesSummary: crawledPages.map((p) => ({
        role: p.role,
        url: p.finalUrl,
        title: p.title,
        scrollHeight: p.scrollHeight,
        hydratedSteps: p.hydration?.hydratedSteps || 0,
        sanitizedElements: p.hydration?.sanitizedElements || 0,
        h1: p.headings?.h1 || [],
        h2Count: p.headings?.h2?.length || 0,
      })),
      brand: {
        title: homeDom.title,
        metaDescription: homeDom.metaDescription,
        headerLogoSvgSaved: !!homeDom.headerLogoSvg,
        headerLogoImg: homeDom.headerLogoImg,
        computedStyles: homeDom.computedStyles,
      },
      aggregatedFacts: {
        allMetricsQuotes: uniqStrings(
          crawledPages.flatMap((p) => (p.metricsLines || []).map((m) => `[${p.pathname}] ${m}`))
        ).slice(0, 80),
        pricingSignals: uniqStrings(crawledPages.flatMap((p) => p.pricingSnippets || [])).slice(0, 20),
        codeExamples: uniqStrings(crawledPages.flatMap((p) => p.codeSnippets || [])).slice(0, 12),
        allHeadingsH2: uniqStrings(crawledPages.flatMap((p) => p.headings?.h2 || [])).slice(0, 40),
        allCtas: uniqStrings(crawledPages.flatMap((p) => p.ctas || [])).slice(0, 30),
      },
      liveDemoPlan: {
        ...liveDemoPlan,
        actionsFile: toRepoRel(actionsPath),
      },
      capturedFiles: captured,
    };

    const intelPath = path.join(outDir, 'site-intelligence.json');
    fs.writeFileSync(intelPath, JSON.stringify(intelligence, null, 2));

    console.log(
      JSON.stringify(
        {
          ok: true,
          isolatedBrowser: path.basename(binaryPath),
          entryUrl: intelligence.entryUrl,
          pagesCrawled: crawledPages.map((p) => `${p.role}:${p.pathname}`),
          screenshotsCount: captured.length,
          pricingSignalsFound: intelligence.aggregatedFacts.pricingSignals.length,
          codeExamplesFound: intelligence.aggregatedFacts.codeExamples.length,
          shouldRecordLiveDemo: liveDemoPlan.shouldRecordLiveDemo,
          liveDemoTargetUrl: liveDemoPlan.targetUrl,
          siteIntelligenceJson: toRepoRel(intelPath),
          recommendedActionsJson: toRepoRel(actionsPath),
        },
        null,
        2
      )
    );
  } finally {
    await close();
  }
}

main().catch((err) => {
  console.error('[capture_site] ERROR:', err.message || err);
  process.exit(1);
});
