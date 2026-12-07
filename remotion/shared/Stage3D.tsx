import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

/**
 * Compile-time Euler-Roll Guard:
 * A readable card with text may tilt on AT MOST ONE axis (rotateX OR rotateY),
 * NEVER both simultaneously — eliminating accidental CSS Z-axis text roll.
 */
export type SingleAxisEnterTilt =
  | { axis: 'x'; enterDeg: number }
  | { axis: 'y'; enterDeg: number }
  | { axis: 'none'; enterDeg?: 0 };

export interface SharedStage3DProps {
  /** Perspective depth in px (e.g. 900 or 1200). */
  perspectivePx?: number;
  /** Enter X tilt in degrees; smoothly settles to `settleTiltXDeg` (default 0°). */
  enterTiltXDeg?: number;
  /** Settled reading X tilt (default 0° for razor-flat horizontal baselines). */
  settleTiltXDeg?: number;
  /** Enter Y pan in degrees; smoothly settles to `settlePanYDeg` (default 0°). */
  enterPanYDeg?: number;
  /** Settled reading Y pan (default 0°). */
  settlePanYDeg?: number;
  /** Frame when 3D settle reaches 100% (typically ~30% of shot duration). */
  settleFrame?: number;
  /** Continuous scale progression (avoid backwards scale resets across match-cuts). */
  scaleStart?: number;
  scaleEnd?: number;
  totalFrames: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Unified 3D Stage Container (Unified Plane Rule):
 * Wrap sibling UI elements (e.g. header search bar + stacked cards, or multi-card rows)
 * inside ONE SharedStage3D so baselines stay coplanar and settle cleanly to 0°.
 */
export const SharedStage3D: React.FC<SharedStage3DProps> = ({
  perspectivePx = 1000,
  enterTiltXDeg = 14,
  settleTiltXDeg = 0,
  enterPanYDeg = 0,
  settlePanYDeg = 0,
  settleFrame,
  scaleStart = 0.94,
  scaleEnd = 1.0,
  totalFrames,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const sf = Math.max(4, settleFrame ?? Math.round(totalFrames * 0.3));
  const settleProgress = interpolate(frame, [0, sf], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const rx = interpolate(settleProgress, [0, 1], [enterTiltXDeg, settleTiltXDeg]);
  const ry = interpolate(settleProgress, [0, 1], [enterPanYDeg, settlePanYDeg]);
  const sc = interpolate(frame, [0, Math.max(1, totalFrames)], [scaleStart, scaleEnd], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        perspective: `${perspectivePx}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: `scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export interface ReadingCardProps {
  /** Single-axis entry tilt only (compile-time guarantee against rotateX + rotateY Euler roll). */
  tilt?: SingleAxisEnterTilt;
  /** Delay frames before entry starts. */
  delayFrames?: number;
  /** Frames until card settles strictly flat to 0° for crisp text readability. */
  settleFrames?: number;
  /** Entry vertical rise in px (default 28px). */
  risePx?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Reading-Safe UI Card (Settle-to-0° Rule + Zero Euler Roll):
 * Enters with subtle 3D depth on at most ONE axis and locks strictly to 0° during reading hold.
 */
export const ReadingCard: React.FC<ReadingCardProps> = ({
  tilt = { axis: 'x', enterDeg: 10 },
  delayFrames = 0,
  settleFrames = 14,
  risePx = 28,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - delayFrames);
  const p = interpolate(local, [0, Math.max(1, settleFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const deg = tilt.axis === 'none' ? 0 : interpolate(p, [0, 1], [tilt.enterDeg, 0]);
  const rot =
    tilt.axis === 'x'
      ? `rotateX(${deg.toFixed(2)}deg)`
      : tilt.axis === 'y'
        ? `rotateY(${deg.toFixed(2)}deg)`
        : '';
  const ty = interpolate(p, [0, 1], [risePx, 0]);
  const op = interpolate(local, [0, Math.max(1, Math.round(settleFrames * 0.45))], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        opacity: op,
        transform: `translateY(${ty.toFixed(2)}px) ${rot}`.trim(),
        willChange: 'transform, opacity',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
