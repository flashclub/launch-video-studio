import React from 'react';
import { Img, staticFile } from 'remotion';
import { BASKETBALL_FRAMES } from './motionData';
import { DD_FONTS, DD_PALETTE } from './tokens';

export interface DesktopIconSpec {
  id: string;
  label: string;
  bg: string;
  fg: string;
  glyph: string;
  isGuest: boolean;
  isDoc?: boolean;
}

const BASE_ICONS: DesktopIconSpec[] = [
  { id: 'launchpad', label: '启动台', bg: 'linear-gradient(145deg, #27272A, #111827)', fg: '#FFFFFF', glyph: '🚀', isGuest: true },
  { id: 'netease', label: '网易云音乐', bg: 'linear-gradient(145deg, #F43F5E, #BE123C)', fg: '#FFFFFF', glyph: '🎵', isGuest: true },
  { id: 'client-pdf', label: '甲方需求_终版.pdf', bg: 'linear-gradient(145deg, #FFFFFF, #FEE2E2)', fg: '#DC2626', glyph: 'PDF', isGuest: false, isDoc: true },
  { id: 'finder', label: '访达', bg: 'linear-gradient(145deg, #38BDF8, #1D4ED8)', fg: '#FFFFFF', glyph: '😊', isGuest: true },
  { id: 'safari', label: 'Safari', bg: 'linear-gradient(145deg, #3B82F6, #1E40AF)', fg: '#FFFFFF', glyph: '🧭', isGuest: true },
  { id: 'figma', label: '主视觉稿.fig', bg: 'linear-gradient(145deg, #A855F7, #EC4899)', fg: '#FFFFFF', glyph: '✦', isGuest: false },
  { id: 'vscode', label: 'VS Code', bg: 'linear-gradient(145deg, #0EA5E9, #0369A1)', fg: '#FFFFFF', glyph: '{ }', isGuest: true },
  { id: 'wechat', label: '微信', bg: 'linear-gradient(145deg, #22C55E, #15803D)', fg: '#FFFFFF', glyph: '💬', isGuest: true },
  { id: 'folder-src', label: '项目源码', bg: 'linear-gradient(145deg, #60A5FA, #2563EB)', fg: '#FFFFFF', glyph: '📁', isGuest: false },
  { id: 'notes', label: '灵感备忘.txt', bg: 'linear-gradient(145deg, #FACC15, #EAB308)', fg: '#1E293B', glyph: '📝', isGuest: false },
  { id: 'photos', label: '壁纸图集', bg: 'linear-gradient(145deg, #FB7185, #F97316)', fg: '#FFFFFF', glyph: '🌸', isGuest: false },
  { id: 'terminal', label: '终端', bg: 'linear-gradient(145deg, #334155, #0F172A)', fg: '#38BDF8', glyph: '>_', isGuest: true },
  { id: 'sheet', label: '年度排期.xlsx', bg: 'linear-gradient(145deg, #34D399, #059669)', fg: '#FFFFFF', glyph: '📊', isGuest: false, isDoc: true },
  { id: 'calendar', label: '12月日程', bg: 'linear-gradient(145deg, #FFFFFF, #F1F5F9)', fg: '#EF4444', glyph: '07', isGuest: true },
  { id: 'bilibili', label: 'Bilibili', bg: 'linear-gradient(145deg, #F472B6, #DB2777)', fg: '#FFFFFF', glyph: '📺', isGuest: true },
  { id: 'cursor', label: 'Cursor', bg: 'linear-gradient(145deg, #4F46E5, #1E1B4B)', fg: '#FFFFFF', glyph: '⚡', isGuest: true },
  { id: 'zip', label: '素材包_v3.zip', bg: 'linear-gradient(145deg, #FBBF24, #D97706)', fg: '#FFFFFF', glyph: 'ZIP', isGuest: false, isDoc: true },
  { id: 'mail', label: '邮件', bg: 'linear-gradient(145deg, #60A5FA, #1D4ED8)', fg: '#FFFFFF', glyph: '✉️', isGuest: true },
  { id: 'shot1', label: '分镜草图.png', bg: 'linear-gradient(145deg, #818CF8, #4338CA)', fg: '#FFFFFF', glyph: '🖼️', isGuest: false },
  { id: 'appstore', label: 'App Store', bg: 'linear-gradient(145deg, #38BDF8, #0284C7)', fg: '#FFFFFF', glyph: 'A', isGuest: true },
  { id: 'clock', label: '时钟', bg: 'linear-gradient(145deg, #1E293B, #090D16)', fg: '#F8FAFC', glyph: '🕒', isGuest: true },
  { id: 'settings', label: '系统设置', bg: 'linear-gradient(145deg, #94A3B8, #475569)', fg: '#FFFFFF', glyph: '⚙️', isGuest: true },
  { id: 'md', label: 'README.md', bg: 'linear-gradient(145deg, #E2E8F0, #CBD5E1)', fg: '#0F172A', glyph: 'MD', isGuest: false, isDoc: true },
  { id: 'dd', label: 'DesktopDance', bg: '#1E2B6B', fg: '#FFFFFF', glyph: 'DD', isGuest: false },
];

export function getIconPool(count: number): DesktopIconSpec[] {
  const out: DesktopIconSpec[] = [];
  for (let i = 0; i < count; i++) {
    const base = BASE_ICONS[i % BASE_ICONS.length];
    const suffix = i >= BASE_ICONS.length ? `_${Math.floor(i / BASE_ICONS.length) + 1}` : '';
    out.push({
      ...base,
      id: `${base.id}-${i}`,
      label: suffix ? `${base.label}${suffix}` : base.label,
      // Exact 22 real desktop items (0..21) + borrowed Applications icons (22+)
      isGuest: i >= 22,
    });
  }
  return out;
}

interface Pt {
  x: number;
  y: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smooth01(x: number): number {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** Exact port of `Sources/Choreo.swift` `allocate(_ total: Int, _ weights: [F])` */
function allocateIcons(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const counts = weights.map((w) => Math.max(1, Math.round((total * w) / sum)));
  let guard = 0;
  while (counts.reduce((a, b) => a + b, 0) > total && guard < 300) {
    let bestIdx = -1;
    let bestRatio = -1;
    for (let i = 0; i < counts.length; i++) {
      if (counts[i] > 1) {
        const r = counts[i] / weights[i];
        if (r > bestRatio) {
          bestRatio = r;
          bestIdx = i;
        }
      }
    }
    if (bestIdx < 0) break;
    counts[bestIdx] -= 1;
    guard++;
  }
  while (counts.reduce((a, b) => a + b, 0) < total && guard < 600) {
    let bestIdx = 0;
    let bestRatio = Infinity;
    for (let i = 0; i < counts.length; i++) {
      const r = counts[i] / weights[i];
      if (r < bestRatio) {
        bestRatio = r;
        bestIdx = i;
      }
    }
    counts[bestIdx] += 1;
    guard++;
  }
  return counts;
}

/** Exact port of `Sources/Choreo.swift` `samplePolyline(_ pts: [CGPoint], _ t: F)` */
function samplePolyline(pts: Pt[], t: number): Pt {
  if (pts.length <= 1) return pts[0] || { x: 0, y: 0 };
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(l);
    total += l;
  }
  let want = clamp(t, 0, 1) * total;
  for (let i = 0; i < lens.length; i++) {
    if (want <= lens[i] || i === lens.length - 1) {
      return lerpPt(pts[i], pts[i + 1], lens[i] > 0 ? want / lens[i] : 0);
    }
    want -= lens[i];
  }
  return pts[pts.length - 1];
}

function interpolateSkeletonRow(a: number[], b: number[], t: number): number[] {
  const s = smooth01(t);
  return a.map((va, idx) => lerp(va, b[idx] ?? va, s));
}

export function sampleBasketballSkeleton(clipTimeSec: number): number[] {
  const totalFrames = BASKETBALL_FRAMES.length;
  const fExact = ((clipTimeSec * 30) % totalFrames + totalFrames) % totalFrames;
  const f0 = Math.floor(fExact) % totalFrames;
  const f1 = (f0 + 1) % totalFrames;
  const frac = fExact - Math.floor(fExact);
  return interpolateSkeletonRow(BASKETBALL_FRAMES[f0], BASKETBALL_FRAMES[f1], frac);
}

interface IconRenderPose {
  x: number;
  y: number;
  rotRad: number;
  scale: number;
  alpha: number;
  z: number;
  isBall: boolean;
}

/**
 * Exact port of `Sources/Choreo.swift` `figure()` onto a stage rectangle (`width x height`, Y-down CSS pixels).
 */
function computeFigurePoses(params: {
  n: number;
  stageW: number;
  stageH: number;
  skeletonRow: number[];
  hasBall: boolean;
  ballIndex: number;
  amp: number;
  clipTimeSec: number;
}): { poses: IconRenderPose[]; jointsScreen: Record<string, Pt> } {
  const { n, stageW, stageH, skeletonRow, hasBall, ballIndex, amp, clipTimeSec } = params;
  const ex = amp <= 1 ? Math.max(amp, 0.3) : 1 + (Math.min(amp, 2) - 1) * 0.65;

  const hip0: Pt = { x: skeletonRow[4], y: skeletonRow[5] };
  const ampPt = (ix: number): Pt => {
    const raw: Pt = { x: skeletonRow[ix], y: skeletonRow[ix + 1] };
    return {
      x: hip0.x + (raw.x - hip0.x) * ex,
      y: Math.max(0.02, hip0.y + (raw.y - hip0.y) * ex),
    };
  };

  const head = ampPt(0);
  const neck = ampPt(2);
  const hip = ampPt(4);
  const shP = ampPt(6);
  const elbP = ampPt(8);
  const handP = ampPt(10);
  const shM = ampPt(12);
  const elbM = ampPt(14);
  const handM = ampPt(16);
  const hipP = ampPt(18);
  const kneeP = ampPt(20);
  const footP = ampPt(22);
  const hipM = ampPt(24);
  const kneeM = ampPt(26);
  const footM = ampPt(28);
  const ball = ampPt(30);
  const ballAlpha = hasBall ? clamp(skeletonRow[32] ?? 1, 0, 1) : 0;

  // Exact Choreo.swift line 328 auto-fit: shrink H proportionally when ex > 1 so wide swings stay clear of menu bar
  const H = (stageH * 0.74) / (1 + Math.max(0, ex - 1) * 0.44);
  const originX = stageW * 0.5;
  const groundY = stageH * 0.90;
  const scr = (p: Pt): Pt => ({
    x: clamp(originX + p.x * H, 44, stageW - 44),
    y: clamp(groundY - p.y * H, 68, stageH - 44),
  });

  const lean = Math.atan2(neck.x - hip.x, Math.max(neck.y - hip.y, 0.01));
  const headR = 0.086;
  const weights = [2 * Math.PI * headR, 0.30, 0.40, 0.40, 0.43, 0.43];
  const bodyTotal = hasBall ? Math.max(8, n - 1) : Math.max(8, n);
  const counts = allocateIcons(bodyTotal, weights);
  const iconBasePx = 46;
  const spacing = (weights.reduce((a, b) => a + b, 0) * H) / bodyTotal;
  const k = clamp((spacing / iconBasePx) * 1.24, 0.58, 1.02);

  const bodyPoses: IconRenderPose[] = [];
  // Head circle
  const hc = counts[0];
  for (let j = 0; j < hc; j++) {
    const a = (2 * Math.PI * j) / hc + Math.PI / 2;
    const p = hc < 3 ? head : { x: head.x + Math.cos(a) * headR, y: head.y + Math.sin(a) * headR };
    const sp = scr(p);
    bodyPoses.push({ x: sp.x, y: sp.y, rotRad: lean * 0.5, scale: k, alpha: 1, z: 900 + j, isBall: false });
  }
  const addChain = (pts: Pt[], cnt: number, zBase: number, rot: number) => {
    for (let j = 0; j < cnt; j++) {
      const sp = scr(samplePolyline(pts, (j + 0.5) / cnt));
      bodyPoses.push({ x: sp.x, y: sp.y, rotRad: rot, scale: k, alpha: 1, z: zBase + j, isBall: false });
    }
  };
  addChain([neck, hip], counts[1], 500, lean * 0.55);
  addChain([neck, shP, elbP, handP], counts[2], 1000, 0);
  addChain([neck, shM, elbM, handM], counts[3], 1100, 0);
  addChain([hipP, kneeP, footP], counts[4], 300, 0);
  addChain([hipM, kneeM, footM], counts[5], 200, 0);

  const poses: IconRenderPose[] = new Array(n);
  if (hasBall) {
    const sb = scr(ball);
    const ballPose: IconRenderPose = {
      x: sb.x,
      y: sb.y,
      rotRad: -clipTimeSec * 5.2,
      scale: Math.min(k * 1.62, 1.32),
      alpha: ballAlpha,
      z: 2200,
      isBall: true,
    };
    const bi = clamp(ballIndex, 0, n - 1);
    let src = 0;
    for (let i = 0; i < n; i++) {
      if (i === bi) {
        poses[i] = ballPose;
      } else {
        poses[i] = bodyPoses[Math.min(src, bodyPoses.length - 1)];
        src++;
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      poses[i] = bodyPoses[Math.min(i, bodyPoses.length - 1)];
    }
  }

  return {
    poses,
    jointsScreen: {
      head: scr(head),
      neck: scr(neck),
      hip: scr(hip),
      shP: scr(shP),
      elbP: scr(elbP),
      handP: scr(handP),
      shM: scr(shM),
      elbM: scr(elbM),
      handM: scr(handM),
      hipP: scr(hipP),
      kneeP: scr(kneeP),
      footP: scr(footP),
      hipM: scr(hipM),
      kneeM: scr(kneeM),
      footM: scr(footM),
      ball: scr(ball),
    },
  };
}

function computeDesktopGridHome(index: number, stageW: number, stageH: number): Pt {
  // Authentic macOS right-aligned & left-project desktop grid columns
  const cols = 8;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const padX = 76;
  const topY = 86;
  const cellW = (stageW - padX * 2) / (cols - 1);
  const cellH = Math.min(102, (stageH - 165) / 6.2);
  return {
    x: padX + col * cellW,
    y: topY + row * cellH,
  };
}

export const DesktopDanceStage: React.FC<{
  width: number;
  height: number;
  iconCount?: number;
  assembleProgress: number; // 0 = sitting on desktop grid, 1 = full dancing figure
  skeletonRow: number[];
  prevSkeletonRow?: number[];
  skeletonBlend?: number; // 0..1 blend from prevSkeletonRow -> skeletonRow
  hasBall: boolean;
  ballIndex?: number;
  highlightBallRing?: boolean;
  amp?: number;
  clipTimeSec: number;
  showLabels?: boolean;
  showSkeletonOverlay?: boolean;
  bpmText?: string;
  poseBadgeText?: string;
}> = ({
  width,
  height,
  iconCount = 48,
  assembleProgress,
  skeletonRow,
  prevSkeletonRow,
  skeletonBlend = 1,
  hasBall,
  ballIndex = 0,
  highlightBallRing = false,
  amp = 1,
  clipTimeSec,
  showLabels = true,
  showSkeletonOverlay = false,
  bpmText = '跟随系统声音 · 120 BPM · 120 fps',
  poseBadgeText,
}) => {
  const icons = getIconPool(iconCount);
  const blendedRow =
    prevSkeletonRow && skeletonBlend < 0.999
      ? interpolateSkeletonRow(prevSkeletonRow, skeletonRow, skeletonBlend)
      : skeletonRow;

  const { poses, jointsScreen } = computeFigurePoses({
    n: iconCount,
    stageW: width,
    stageH: height,
    skeletonRow: blendedRow,
    hasBall,
    ballIndex,
    amp,
    clipTimeSec,
  });

  const stagger = 0.36;
  const bones: Array<[string, string]> = [
    ['head', 'neck'],
    ['neck', 'hip'],
    ['neck', 'shP'],
    ['shP', 'elbP'],
    ['elbP', 'handP'],
    ['neck', 'shM'],
    ['shM', 'elbM'],
    ['elbM', 'handM'],
    ['hip', 'hipP'],
    ['hipP', 'kneeP'],
    ['kneeP', 'footP'],
    ['hip', 'hipM'],
    ['hipM', 'kneeM'],
    ['kneeM', 'footM'],
  ];

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 32,
        overflow: 'hidden',
        position: 'relative',
        background: `linear-gradient(180deg, ${DD_PALETTE.stageTop} 0%, #19245E 56%, ${DD_PALETTE.stageBottom} 100%)`,
        border: '2.5px solid rgba(255,255,255,0.85)',
        boxShadow: '0 28px 68px rgba(15, 23, 42, 0.18)',
      }}
    >
      {/* Subtle Ambient Stage Spotlight */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          width: width * 0.78,
          height: height * 0.72,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.28) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Authentic macOS Top Menu Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 40,
          padding: '0 20px',
          background: 'rgba(10, 14, 38, 0.56)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.10)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 3000,
          color: '#E2E8F0',
          fontFamily: DD_FONTS.sans,
          fontSize: 15,
          fontWeight: 700,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 17 }}></span>
          <span style={{ fontWeight: 850, color: '#FFFFFF' }}>DesktopDance</span>
          <span style={{ opacity: 0.72 }}>访达</span>
          <span style={{ opacity: 0.72 }}>显示</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: DD_FONTS.mono, fontSize: 13 }}>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              background: assembleProgress > 0.1 ? 'rgba(34,197,94,0.22)' : 'rgba(255,255,255,0.12)',
              color: assembleProgress > 0.1 ? '#86EFAC' : '#CBD5E1',
              fontWeight: 800,
            }}
          >
            {assembleProgress > 0.1 ? bpmText : '就绪 · 桌面 22 个真实文件'}
          </span>
        </div>
      </div>

      {/* Optional 17-Joint Mocap Skeleton Vector Overlay */}
      {showSkeletonOverlay && assembleProgress > 0.7 && (
        <svg
          width={width}
          height={height}
          style={{ position: 'absolute', inset: 0, zIndex: 120, pointerEvents: 'none', opacity: 0.55 }}
        >
          {bones.map(([a, b]) => {
            const pa = jointsScreen[a];
            const pb = jointsScreen[b];
            if (!pa || !pb) return null;
            return (
              <line
                key={`${a}-${b}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke="#38BDF8"
                strokeWidth={3}
                strokeDasharray="6 5"
              />
            );
          })}
          {Object.entries(jointsScreen).map(([k, p]) =>
            k === 'ball' && !hasBall ? null : (
              <circle
                key={k}
                cx={p.x}
                cy={p.y}
                r={k === 'ball' ? 9 : 5}
                fill={k === 'ball' ? '#F97316' : '#38BDF8'}
              />
            )
          )}
        </svg>
      )}

      {/* Optional Top-Left Pose Badge */}
      {poseBadgeText && (
        <div
          style={{
            position: 'absolute',
            top: 54,
            left: 20,
            zIndex: 2800,
            padding: '8px 16px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.76)',
            border: '1.5px solid rgba(165, 180, 252, 0.45)',
            color: '#FFFFFF',
            fontFamily: DD_FONTS.sans,
            fontSize: 17,
            fontWeight: 820,
          }}
        >
          {poseBadgeText}
        </div>
      )}

      {/* Dancing Desktop & Borrowed App Icons */}
      {icons.map((ic, i) => {
        const home = computeDesktopGridHome(i, width, height);
        const target = poses[i];
        const ti = smooth01((assembleProgress * (1 + stagger) - stagger * (i / Math.max(1, iconCount))) / 1);
        const x = lerp(home.x, target.x, ti);
        const y = lerp(home.y, target.y, ti);
        const rot = lerp(0, target.rotRad, ti);
        const sc = lerp(0.92, target.scale, ti);
        // Just like Controller.swift `homePoses(guestAlpha: 0)`: borrowed app icons fade out when idle on desktop!
        const idleAlpha = ic.isGuest ? 0 : 1;
        const alpha = lerp(idleAlpha, target.alpha, ti);
        if (alpha <= 0.01) return null;

        const isBallNow = target.isBall && ti > 0.4;
        const sizePx = 48;

        return (
          <div
            key={ic.id}
            style={{
              position: 'absolute',
              left: x - sizePx / 2,
              top: y - sizePx / 2,
              width: sizePx,
              height: sizePx,
              zIndex: Math.round(lerp(10 + i, target.z, ti)),
              opacity: alpha,
              transform: `scale(${sc.toFixed(3)}) rotate(${((rot * 180) / Math.PI).toFixed(1)}deg)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            {isBallNow && highlightBallRing && (
              <div
                style={{
                  position: 'absolute',
                  inset: -11,
                  borderRadius: '50%',
                  border: '3px solid #FB923C',
                  boxShadow: '0 0 22px rgba(249, 115, 22, 0.75)',
                }}
              />
            )}
            {ic.glyph === 'DD' ? (
              <Img
                src={staticFile('desktopdance-zh-9x16/official/app-icon.png')}
                style={{
                  width: sizePx,
                  height: sizePx,
                  borderRadius: 12,
                  boxShadow: '0 6px 14px rgba(0,0,0,0.32)',
                }}
              />
            ) : (
              <div
                style={{
                  width: sizePx,
                  height: sizePx,
                  borderRadius: ic.isDoc ? 10 : 13,
                  background: ic.bg,
                  color: ic.fg,
                  border: isBallNow ? '2.5px solid #FDBA74' : '1px solid rgba(255,255,255,0.28)',
                  boxShadow: isBallNow
                    ? '0 10px 24px rgba(249, 115, 22, 0.55)'
                    : '0 6px 14px rgba(0, 0, 0, 0.30)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: ic.isDoc ? DD_FONTS.mono : DD_FONTS.sans,
                  fontSize: ic.isDoc ? 14 : 23,
                  fontWeight: 900,
                }}
              >
                {ic.glyph}
              </div>
            )}

            {/* Authentic `图标名称` Toggle (hidden on ball icon just like Controller.swift line 499!) */}
            {showLabels && !isBallNow && (
              <div
                style={{
                  marginTop: 3,
                  padding: '1px 5px',
                  borderRadius: 4,
                  background: 'rgba(10, 14, 38, 0.58)',
                  color: '#F8FAFC',
                  fontFamily: DD_FONTS.sans,
                  fontSize: 10,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  maxWidth: 74,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {ic.label}
              </div>
            )}
          </div>
        );
      })}

      {/* Floor Shadow Under Dancing Figure */}
      {assembleProgress > 0.35 && (
        <div
          style={{
            position: 'absolute',
            bottom: 34,
            left: '50%',
            width: 240,
            height: 22,
            transform: 'translateX(-50%)',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.45) 0%, transparent 72%)',
            opacity: assembleProgress,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};
