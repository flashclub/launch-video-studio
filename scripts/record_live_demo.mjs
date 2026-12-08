#!/usr/bin/env node
/**
 * Isolated Live Product Interaction Recorder + Adaptive Idle Speed-Ramp (`record_live_demo.mjs` v2.0)
 *
 * Key Engineering Guarantees:
 *   1. Built-In Isolated Browser ONLY: Uses Remotion's bundled `chrome-headless-shell` via
 *      `scripts/lib/headless_browser.mjs` — NEVER touches `/Applications/Google Chrome.app` or user sessions.
 *   2. Pre-Roll Lazy Hydration & Banner Scrubbing: Hydrates all lazy-loaded images/sections and scrubs
 *      cookie/GDPR/chat/recording-notice banners BEFORE Frame 0 is recorded.
 *   3. Real CDP Pointer Events + Smooth SVG Cursor: Consumes `recommended-live-actions.json` from
 *      `capture_site.mjs` (or auto-discovers interactive tabs/toggles on the page), glides an SVG arrow
 *      cursor along eased trajectories, and fires genuine CDP `Input.dispatchMouseEvent` clicks.
 *   4. Two-Tier Adaptive Speed-Ramp: Preserves 1.0x motion during cursor glides, clicks, and UI transitions,
 *      while decimating static waiting/loading plateaus up to `--max-speedup` (default 5x) into a 30fps BT.709 MP4.
 *
 * Usage:
 *   node scripts/record_live_demo.mjs --url https://unst33r.si --actions projects/unst33r/captures/recommended-live-actions.json --out public/unst33r/live-demo.mp4
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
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

function resolveFfmpegBin() {
  if (process.env.FFMPEG_BIN && fs.existsSync(process.env.FFMPEG_BIN)) return process.env.FFMPEG_BIN;
  for (const cand of ['ffmpeg', '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg']) {
    const chk = spawnSync(cand, ['-version'], { stdio: 'ignore' });
    if (chk.status === 0) return cand;
  }
  return 'ffmpeg';
}
const FFMPEG_BIN = resolveFfmpegBin();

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

const INJECT_SVG_CURSOR_JS = `(() => {
  if (document.getElementById('__lvs_svg_cursor')) return true;
  const wrap = document.createElement('div');
  wrap.id = '__lvs_svg_cursor';
  wrap.style.cssText = [
    'position:fixed',
    'left:960px',
    'top:480px',
    'width:34px',
    'height:34px',
    'pointer-events:none',
    'z-index:2147483647',
    'transform:translate(-3px,-3px) scale(1)',
    'filter:drop-shadow(0 6px 14px rgba(0,0,0,0.42))'
  ].join(';');
  wrap.innerHTML = '<svg viewBox="0 0 32 32" width="34" height="34"><path d="M5 3 L5 26 L11.8 19.8 L16.5 29 L20.4 27.1 L15.6 17.8 L24.5 17.8 Z" fill="#111115" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/></svg>';

  const ring = document.createElement('div');
  ring.id = '__lvs_click_ring';
  ring.style.cssText = [
    'position:fixed',
    'left:960px',
    'top:480px',
    'width:44px',
    'height:44px',
    'border-radius:50%',
    'border:2.5px solid #3B82F6',
    'pointer-events:none',
    'z-index:2147483646',
    'opacity:0',
    'transform:translate(-50%,-50%) scale(0.4)'
  ].join(';');

  document.body.appendChild(ring);
  document.body.appendChild(wrap);
  return true;
})()`;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

async function glideCursor(cdp, state, targetX, targetY, durationMs = 360) {
  const steps = Math.max(6, Math.round(durationMs / 32));
  const x0 = state.x;
  const y0 = state.y;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = easeInOutCubic(t);
    // Subtle natural arc
    const arcY = Math.sin(t * Math.PI) * -18;
    const cx = Math.round(x0 + (targetX - x0) * e);
    const cy = Math.round(y0 + (targetY - y0) * e + arcY);
    await cdp.eval(`(() => {
      const c = document.getElementById('__lvs_svg_cursor');
      if (c) { c.style.left = '${cx}px'; c.style.top = '${cy}px'; }
    })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cx, y: cy });
    await sleep(Math.round(durationMs / steps));
  }
  state.x = targetX;
  state.y = targetY;
}

async function performRealClick(cdp, state, vx, vy) {
  await glideCursor(cdp, state, vx, vy, 340);
  await cdp.eval(`(() => {
    const c = document.getElementById('__lvs_svg_cursor');
    const r = document.getElementById('__lvs_click_ring');
    if (c) {
      c.style.transition = 'transform 90ms ease-out';
      c.style.transform = 'translate(-3px,-3px) scale(0.82)';
      setTimeout(() => { c.style.transform = 'translate(-3px,-3px) scale(1)'; }, 120);
    }
    if (r) {
      r.style.transition = 'none';
      r.style.left = '${vx}px';
      r.style.top = '${vy}px';
      r.style.opacity = '0.95';
      r.style.transform = 'translate(-50%,-50%) scale(0.35)';
      requestAnimationFrame(() => {
        r.style.transition = 'transform 320ms ease-out, opacity 320ms ease-out';
        r.style.transform = 'translate(-50%,-50%) scale(1.45)';
        r.style.opacity = '0';
      });
    }
  })()`);
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: vx,
    y: vy,
    button: 'left',
    clickCount: 1,
  });
  await sleep(55);
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: vx,
    y: vy,
    button: 'left',
    clickCount: 1,
  });
}

async function smoothScrollTo(cdp, targetY, durationMs = 850) {
  const startY = await cdp.eval('Math.round(window.scrollY || 0)');
  const delta = targetY - startY;
  if (Math.abs(delta) < 12) return;
  const steps = Math.max(10, Math.round(durationMs / 40));
  for (let i = 1; i <= steps; i++) {
    const y = Math.round(startY + delta * easeInOutCubic(i / steps));
    await cdp.eval(`window.scrollTo({ top: ${y}, behavior: 'instant' }); true;`);
    await sleep(Math.round(durationMs / steps));
  }
}

function speedRampFrames(framePaths, captureFps, maxSpeedup) {
  if (framePaths.length < 4) {
    return { keptIndices: framePaths.map((_, i) => i), idleDropped: 0 };
  }
  const patternDir = path.dirname(framePaths[0]);
  const w = 160;
  const h = 90;
  const rawRes = spawnSync(
    FFMPEG_BIN,
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-framerate',
      String(captureFps),
      '-i',
      path.join(patternDir, 'raw_%05d.jpg'),
      '-vf',
      `scale=${w}:${h},format=gray`,
      '-f',
      'rawvideo',
      '-pix_fmt',
      'gray',
      'pipe:1',
    ],
    { maxBuffer: 64 * 1024 * 1024 }
  );

  if (rawRes.status !== 0 || !rawRes.stdout) {
    return { keptIndices: framePaths.map((_, i) => i), idleDropped: 0 };
  }

  const frameBytes = w * h;
  const count = Math.min(framePaths.length, Math.floor(rawRes.stdout.length / frameBytes));
  const keptIndices = [0];
  let idleStreak = 0;
  let idleDropped = 0;

  for (let i = 1; i < count; i++) {
    const prevOff = (i - 1) * frameBytes;
    const currOff = i * frameBytes;
    let diffSum = 0;
    let peakDiff = 0;
    for (let p = 0; p < frameBytes; p++) {
      const d = Math.abs(rawRes.stdout[currOff + p] - rawRes.stdout[prevOff + p]);
      diffSum += d;
      if (d > peakDiff) peakDiff = d;
    }
    const meanDiff = diffSum / frameBytes;

    if (meanDiff < 0.18 && peakDiff < 16) {
      idleStreak++;
      if (maxSpeedup <= 1 || idleStreak <= 3 || idleStreak % maxSpeedup === 0) {
        keptIndices.push(i);
      } else {
        idleDropped++;
      }
    } else {
      idleStreak = 0;
      keptIndices.push(i);
    }
  }

  return { keptIndices, idleDropped };
}

async function autoDiscoverActions(cdp) {
  return cdp.eval(`(() => {
    const clean = (el) => (el?.innerText || '').replace(/\\s+/g, ' ').trim();
    const tabs = [...document.querySelectorAll('[role="tab"], [role="switch"]')]
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { label: clean(el), absX: Math.round(r.left + r.width / 2), absY: Math.round(r.top + window.scrollY + r.height / 2), w: r.width };
      })
      .filter((t) => t.w > 30 && t.absY > 0 && t.absY < 2600)
      .slice(0, 3);

    const acts = [];
    for (const t of tabs) {
      acts.push({ type: 'smoothScroll', toY: Math.max(0, t.absY - 320), durationMs: 650 });
      acts.push({ type: 'clickAt', absX: t.absX, absY: t.absY, waitMs: 480 });
    }
    if (acts.length < 2) {
      const sh = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      const stop1 = Math.min(900, Math.max(300, Math.round((sh - 1080) * 0.4)));
      const stop2 = Math.min(1800, Math.max(600, Math.round((sh - 1080) * 0.78)));
      acts.push(
        { type: 'move', x: 980, y: 460, durationMs: 320 },
        { type: 'smoothScroll', toY: stop1, durationMs: 950 },
        { type: 'wait', ms: 350 },
        { type: 'smoothScroll', toY: stop2, durationMs: 950 }
      );
    }
    return acts;
  })()`);
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.url || !args.out) {
    console.log(
      'Usage: node scripts/record_live_demo.mjs --url <https://...> --out <path.mp4> [--actions <actions.json>] [--width 1920] [--height 1080] [--dpr 1] [--max-speedup 5]'
    );
    process.exit(args.help ? 0 : 1);
  }

  const outMp4 = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const maxSpeedup = Math.max(1, Math.round(Number(args['max-speedup'] || 5)));
  const vpWidth = Math.max(480, Math.round(Number(args.width || 1920)));
  const vpHeight = Math.max(480, Math.round(Number(args.height || 1080)));
  const dpr = Math.max(1, Math.min(2, Number(args.dpr || 1)));
  const encW = Math.round((vpWidth * dpr) / 2) * 2;
  const encH = Math.round((vpHeight * dpr) / 2) * 2;
  const captureFps = 15;

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lvs-live-rec-'));
  const framesDir = path.join(tmpRoot, 'frames');
  const rampedDir = path.join(tmpRoot, 'ramped');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(rampedDir, { recursive: true });

  const { cdp, binaryPath, close } = await launchIsolatedBrowser({
    width: vpWidth,
    height: vpHeight,
    deviceScaleFactor: dpr,
  });

  let recording = false;
  const capturedFiles = [];
  const cursorState = { x: Math.round(vpWidth * 0.5), y: Math.round(vpHeight * 0.45) };

  try {
    await cdp.send('Page.navigate', { url: args.url });
    await sleep(2000);

    const gate = await cdp.eval(DETECT_CHALLENGE_JS);
    if (gate?.blocked) {
      throw new Error(`BLOCKED_BY_CHALLENGE_GATE: ${gate.reason} on ${args.url}`);
    }

    // Hydrate lazy images/sections & scrub cookie/recording banners BEFORE Frame 0!
    await hydrateLazyPage(cdp, { maxSteps: 18, stepDwellMs: 150 });
    await cdp.eval(DEEP_SANITIZE_JS);
    await cdp.eval(INJECT_SVG_CURSOR_JS);

    const rawActions = args.actions
      ? JSON.parse(fs.readFileSync(path.resolve(args.actions), 'utf8'))
      : await autoDiscoverActions(cdp);
    const actions = Array.isArray(rawActions) ? rawActions : (rawActions.actions || []);

    // Start frame capture loop
    recording = true;
    const sampler = (async () => {
      let idx = 0;
      const intervalMs = Math.round(1000 / captureFps);
      while (recording) {
        const t0 = Date.now();
        try {
          const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
          const fPath = path.join(framesDir, `raw_${String(idx).padStart(5, '0')}.jpg`);
          fs.writeFileSync(fPath, Buffer.from(shot.data, 'base64'));
          capturedFiles.push(fPath);
          idx++;
        } catch {}
        const elapsed = Date.now() - t0;
        if (elapsed < intervalMs) await sleep(intervalMs - elapsed);
      }
    })();

    for (const act of actions) {
      if (act.type === 'goto') {
        await cdp.send('Page.navigate', { url: act.url });
        await sleep(act.waitMs || 1400);
        await hydrateLazyPage(cdp, { maxSteps: 12, stepDwellMs: 140 });
        await cdp.eval(DEEP_SANITIZE_JS);
        await cdp.eval(INJECT_SVG_CURSOR_JS);
      } else if (act.type === 'wait') {
        await sleep(act.ms || 400);
      } else if (act.type === 'move') {
        await glideCursor(cdp, cursorState, Number(act.x || 960), Number(act.y || 480), act.durationMs || 340);
      } else if (act.type === 'smoothScroll') {
        if (typeof act.toY === 'number') {
          await smoothScrollTo(cdp, act.toY, act.durationMs || 850);
        } else {
          const curY = await cdp.eval('Math.round(window.scrollY || 0)');
          await smoothScrollTo(cdp, Math.max(0, curY + Number(act.deltaY || 600)), act.durationMs || 850);
        }
      } else if (act.type === 'eval' && act.js) {
        await cdp.eval(String(act.js));
        if (act.waitMs) await sleep(Number(act.waitMs));
      } else if (act.type === 'clickAt' || act.type === 'clickPulse') {
        let vx = Number(act.x ?? act.absX ?? 960);
        let vy = Number(act.y ?? 480);
        if (act.cyNodeId) {
          const box = await cdp.eval(`(() => {
            const g = document.getElementById('graph') || document.querySelector('[id*="cy"], [class*="cy"]');
            const cy = (g && g._cyreg && g._cyreg.cy) || window.cy;
            if (!cy || !g) return null;
            const n = cy.getElementById(${JSON.stringify(act.cyNodeId)});
            if (!n || !n.length) return null;
            const r = g.getBoundingClientRect();
            const p = n.renderedPosition();
            return { x: Math.round(r.left + p.x), y: Math.round(r.top + p.y) };
          })()`);
          if (box) {
            vx = box.x;
            vy = box.y;
          }
        } else if (act.selector) {
          const box = await cdp.eval(`(() => {
            const el = document.querySelector(${JSON.stringify(act.selector)});
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
          })()`);
          if (box) {
            vx = box.x;
            vy = box.y;
          }
        } else if (typeof act.absY === 'number') {
          const scrollY = await cdp.eval('Math.round(window.scrollY || 0)');
          vy = Math.max(40, Math.min(1040, act.absY - scrollY));
        }
        await performRealClick(cdp, cursorState, vx, vy);
        await sleep(act.waitMs || act.pauseMs || 420);
        await cdp.eval(DEEP_SANITIZE_JS);
      } else if (act.type === 'type' && act.selector) {
        const box = await cdp.eval(`(() => {
          const el = document.querySelector(${JSON.stringify(act.selector)});
          if (!el) return null;
          el.focus();
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.left + Math.min(80, r.width / 2)), y: Math.round(r.top + r.height / 2) };
        })()`);
        if (box) await performRealClick(cdp, cursorState, box.x, box.y);
        const text = String(act.text || '');
        for (let i = 1; i <= text.length; i++) {
          const sub = text.slice(0, i);
          await cdp.eval(`(() => {
            const el = document.querySelector(${JSON.stringify(act.selector)});
            if (el) { el.value = ${JSON.stringify(sub)}; el.dispatchEvent(new Event('input', { bubbles: true })); }
          })()`);
          await sleep(42);
        }
        await sleep(act.waitMs || 350);
      }
    }

    await sleep(220);
    recording = false;
    await sampler;

    if (capturedFiles.length < 2) {
      throw new Error('Too few frames captured');
    }

    const { keptIndices, idleDropped } = speedRampFrames(capturedFiles, captureFps, maxSpeedup);
    keptIndices.forEach((origIdx, outIdx) => {
      fs.copyFileSync(
        capturedFiles[origIdx],
        path.join(rampedDir, `ramped_${String(outIdx).padStart(5, '0')}.jpg`)
      );
    });

    const enc = spawnSync(
      FFMPEG_BIN,
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-framerate',
        String(captureFps),
        '-i',
        path.join(rampedDir, 'ramped_%05d.jpg'),
        '-vf',
        `fps=30,scale=${encW}:${encH}:flags=lanczos,format=yuv420p`,
        '-c:v',
        'libx264',
        '-profile:v',
        'high',
        '-crf',
        '18',
        '-g',
        '30',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-colorspace',
        'bt709',
        '-movflags',
        '+faststart',
        outMp4,
      ],
      { stdio: 'inherit' }
    );
    if (enc.status !== 0) throw new Error('FFmpeg MP4 encoding failed');

    const rawSec = Number((capturedFiles.length / captureFps).toFixed(2));
    const rampedSec = Number((keptIndices.length / captureFps).toFixed(2));
    const ratio = Number((rawSec / Math.max(0.2, rampedSec)).toFixed(2));
    const meta = {
      isolatedBrowser: path.basename(binaryPath),
      url: args.url,
      out_mp4: toRepoRel(outMp4),
      viewport: `${vpWidth}x${vpHeight}@${dpr}x`,
      encoded_resolution: `${encW}x${encH}`,
      raw_frames: capturedFiles.length,
      kept_frames: keptIndices.length,
      idle_frames_dropped: idleDropped,
      raw_duration_sec: rawSec,
      ramped_duration_sec: rampedSec,
      effective_speedup: ratio,
      speed_badge: ratio > 1.15 ? `${ratio}× LIVE SPEED-RAMP` : 'LIVE INTERACTION',
    };
    fs.writeFileSync(`${outMp4}.meta.json`, JSON.stringify(meta, null, 2));
    console.log(JSON.stringify(meta, null, 2));
  } finally {
    recording = false;
    await close();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[record_live_demo] ERROR:', err.message || err);
  process.exit(1);
});
