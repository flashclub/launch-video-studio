import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const IN_OUT_CUBIC = Easing.bezier(0.65, 0, 0.35, 1);

/* ============================================================================
 * 1. TabularOdometer — Tabular-Nums Exponential Odometer Slam
 * ========================================================================== */
export interface TabularOdometerProps {
  from: number;
  to: number;
  startFrame?: number;
  durationFrames?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  useGrouping?: boolean;
  style?: React.CSSProperties;
}

/**
 * Kinetic numeric proof primitive (`font-variant-numeric: tabular-nums`) with
 * exponential settle and subtle impact pop — replaces static metric text boxes.
 */
export const TabularOdometer: React.FC<TabularOdometerProps> = ({
  from,
  to,
  startFrame = 0,
  durationFrames = 26,
  decimals = 0,
  prefix = '',
  suffix = '',
  useGrouping = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [startFrame, startFrame + Math.max(4, durationFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const val = from + (to - from) * p;
  const formatted = val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  });
  const settleFrame = startFrame + Math.max(4, durationFrames) - 4;
  const slam =
    frame >= settleFrame
      ? spring({
          frame: frame - settleFrame,
          fps,
          config: { damping: 13, stiffness: 260, mass: 0.7 },
        })
      : 0;
  const scale = frame >= settleFrame ? interpolate(slam, [0, 0.45, 1], [1.045, 0.992, 1]) : 1;

  return (
    <span
      style={{
        display: 'inline-block',
        fontVariantNumeric: 'tabular-nums',
        fontFeatureSettings: '"tnum" 1',
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: 'left center',
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/* ============================================================================
 * 2. KineticStompHeadline — Staggered Baseline Mask-Reveal Typography
 * ========================================================================== */
export interface KineticStompHeadlineProps {
  lines: string[];
  startFrame?: number;
  staggerFrames?: number;
  accentLineIndex?: number;
  accentColor?: string;
  color?: string;
  fontSize?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
}

/**
 * Editorial mask-clipped staggered headline entrance (`wordBreak: keep-all`).
 * Eliminates static PPT `<h1 />` blocks without needing full-page camera zoom.
 */
export const KineticStompHeadline: React.FC<KineticStompHeadlineProps> = ({
  lines,
  startFrame = 0,
  staggerFrames = 4,
  accentLineIndex,
  accentColor = '#2563EB',
  color = '#0F172A',
  fontSize = 62,
  lineHeight = 1.16,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, ...style }}>
      {lines.map((line, idx) => {
        const local = frame - (startFrame + idx * staggerFrames);
        const sp = spring({
          frame: local,
          fps,
          config: { damping: 16, stiffness: 230, mass: 0.78 },
        });
        const ty = interpolate(sp, [0, 1], [fontSize * 1.08, 0]);
        const op = interpolate(sp, [0, 0.35, 1], [0, 1, 1]);
        return (
          <div
            key={idx}
            style={{
              overflow: 'hidden',
              paddingBottom: 4,
            }}
          >
            <div
              style={{
                fontSize,
                fontWeight: 900,
                lineHeight,
                letterSpacing: -1.4,
                wordBreak: 'keep-all',
                color: idx === accentLineIndex ? accentColor : color,
                transform: `translateY(${ty.toFixed(1)}px)`,
                opacity: op,
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 3. SplitCompareWipe — Optical Before/After Split-Slider Wipe
 * ========================================================================== */
export interface SplitCompareWipeProps {
  /** Split position in [0..1]: 0 = 100% afterLayer, 1 = 100% beforeLayer, 0.5 = 50/50 split. */
  splitRatio?: number;
  /** Optional automatic sweep range [startFrame, endFrame] from `fromRatio` -> `toRatio`. */
  sweepStartFrame?: number;
  sweepEndFrame?: number;
  fromRatio?: number;
  toRatio?: number;
  accentColor?: string;
  beforeLabel?: string;
  afterLabel?: string;
  height: number;
  borderRadius?: number;
  beforeLayer: React.ReactNode;
  afterLayer: React.ReactNode;
}

/**
 * Optical horizontal split-slider wipe contrasting legacy chaos (`beforeLayer`)
 * against structured output (`afterLayer`). Replaces static 2-column comparison tables.
 */
export const SplitCompareWipe: React.FC<SplitCompareWipeProps> = ({
  splitRatio,
  sweepStartFrame = 18,
  sweepEndFrame = 78,
  fromRatio = 0.86,
  toRatio = 0.14,
  accentColor = '#2563EB',
  beforeLabel,
  afterLabel,
  height,
  borderRadius = 28,
  beforeLayer,
  afterLayer,
}) => {
  const frame = useCurrentFrame();
  const computedRatio =
    typeof splitRatio === 'number'
      ? splitRatio
      : interpolate(frame, [sweepStartFrame, sweepEndFrame], [fromRatio, toRatio], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: IN_OUT_CUBIC,
        });
  const clamped = Math.max(0.02, Math.min(0.98, computedRatio));
  const rightInsetPct = (1 - clamped) * 100;
  const dividerLeftPct = clamped * 100;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius,
        overflow: 'hidden',
        border: '1.5px solid rgba(15, 23, 42, 0.14)',
        boxShadow: '0 24px 56px rgba(15, 23, 42, 0.12)',
      }}
    >
      {/* Base: Transformed AFTER state */}
      <div style={{ position: 'absolute', inset: 0 }}>{afterLayer}</div>

      {/* Clipped overlay: Legacy BEFORE state */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `inset(0 ${rightInsetPct.toFixed(2)}% 0 0)`,
        }}
      >
        {beforeLayer}
      </div>

      {/* Labels */}
      {beforeLabel && clamped > 0.22 && (
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            padding: '6px 14px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.84)',
            color: '#FCA5A5',
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 0.5,
            zIndex: 12,
          }}
        >
          {beforeLabel}
        </div>
      )}
      {afterLabel && clamped < 0.82 && (
        <div
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            padding: '6px 14px',
            borderRadius: 999,
            background: accentColor,
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 0.5,
            boxShadow: `0 8px 20px ${accentColor}55`,
            zIndex: 12,
          }}
        >
          {afterLabel}
        </div>
      )}

      {/* Optical Razor Divider + Handle */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${dividerLeftPct.toFixed(2)}%`,
          width: 4,
          transform: 'translateX(-50%)',
          background: '#FFFFFF',
          boxShadow: `0 0 0 2px ${accentColor}, 0 0 24px ${accentColor}88`,
          zIndex: 15,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: accentColor,
            border: '3px solid #FFFFFF',
            boxShadow: '0 10px 26px rgba(15, 23, 42, 0.34)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: 22,
            fontWeight: 900,
          }}
        >
          ⇄
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. SvgDataflowRail — Continuous Ambient Vector Telemetry Conduit
 * ========================================================================== */
export interface SvgDataflowRailProps {
  width: number;
  height: number;
  pathD: string;
  strokeColor?: string;
  packetColor?: string;
  strokeWidth?: number;
  cycleFrames?: number;
  style?: React.CSSProperties;
}

/**
 * Ambient vector telemetry rail driving continuous active-stage motion
 * across node/architecture diagrams while keeping text crisp at `scale = 1`.
 */
export const SvgDataflowRail: React.FC<SvgDataflowRailProps> = ({
  width,
  height,
  pathD,
  strokeColor = 'rgba(148, 163, 184, 0.34)',
  packetColor = '#38BDF8',
  strokeWidth = 3,
  cycleFrames = 36,
  style,
}) => {
  const frame = useCurrentFrame();
  const dashOffset = -((frame % Math.max(8, cycleFrames)) / Math.max(8, cycleFrames)) * 120;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', pointerEvents: 'none', ...style }}
    >
      <path d={pathD} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path
        d={pathD}
        fill="none"
        stroke={packetColor}
        strokeWidth={strokeWidth + 1.2}
        strokeLinecap="round"
        strokeDasharray="24 96"
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
};

/* ============================================================================
 * 5. MacroViewportStage — Aspect-Fitted Macro Window (Zero Postage-Stamp UI)
 * ========================================================================== */
export interface MacroViewportStageProps {
  title: string;
  badgeText?: string;
  badgeColor?: string;
  dark?: boolean;
  height: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * High-legibility Macro-Viewport window shell for 1:1 / 4:3 interactive captures
 * or live demos inside 9:16 vertical compositions.
 */
export const MacroViewportStage: React.FC<MacroViewportStageProps> = ({
  title,
  badgeText = 'LIVE MACRO VIEWPORT',
  badgeColor = '#10B981',
  dark = true,
  height,
  style,
  children,
}) => {
  const bg = dark ? '#0B1120' : '#FFFFFF';
  const chromeBg = dark ? '#111827' : '#F1F5F9';
  const borderCol = dark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.12)';
  const titleCol = dark ? '#E2E8F0' : '#0F172A';

  return (
    <div
      style={{
        width: '100%',
        height,
        borderRadius: 28,
        overflow: 'hidden',
        background: bg,
        border: `1.5px solid ${borderCol}`,
        boxShadow: dark
          ? '0 28px 64px rgba(2, 6, 23, 0.48)'
          : '0 24px 56px rgba(15, 23, 42, 0.10)',
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
    >
      <div
        style={{
          height: 54,
          padding: '0 22px',
          background: chromeBg,
          borderBottom: `1px solid ${borderCol}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: '#EF4444' }} />
          <span style={{ width: 12, height: 12, borderRadius: 6, background: '#F59E0B' }} />
          <span style={{ width: 12, height: 12, borderRadius: 6, background: '#10B981' }} />
          <span
            style={{
              marginLeft: 10,
              fontSize: 19,
              fontWeight: 700,
              color: titleCol,
              fontFamily: '"JetBrains Mono", "SF Mono", Menlo, monospace',
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 13px',
            borderRadius: 999,
            background: `${badgeColor}22`,
            border: `1px solid ${badgeColor}66`,
            color: badgeColor,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: 0.6,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: 4, background: badgeColor }} />
          {badgeText}
        </div>
      </div>
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>{children}</div>
    </div>
  );
};
