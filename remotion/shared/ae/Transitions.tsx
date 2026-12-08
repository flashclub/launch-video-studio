import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const IN_EXPO = Easing.bezier(0.7, 0, 0.84, 0);

export interface WhipPanInProps {
  /** Entrance direction (default 'right' slides from +distance -> 0). */
  dir?: 'left' | 'right';
  /** Duration of whip-pan entrance in frames (default 7). */
  frames?: number;
  /** Starting pixel offset (default 520). */
  distancePx?: number;
  children: React.ReactNode;
}

/** AE-style horizontal whip-pan entrance (kinetic slide + directional blur + subtle stretch settle). */
export const WhipPanIn: React.FC<WhipPanInProps> = ({
  dir = 'right',
  frames = 7,
  distancePx = 520,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, frames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const tx = interpolate(p, [0, 1], [dir === 'right' ? distancePx : -distancePx, 0]);
  const blur = interpolate(p, [0, 0.7, 1], [14, 3, 0]);
  const scaleX = interpolate(p, [0, 0.5, 1], [1.14, 1.04, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translateX(${tx.toFixed(1)}px) scaleX(${scaleX.toFixed(4)})`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </div>
  );
};

export interface PortalZoomOutProps {
  /** Frame when camera begins punching straight through the target UI element. */
  startFrame: number;
  /** Frame when zoom-through completes (typically scene end). */
  endFrame: number;
  /** Maximum scale factor at endFrame (default 3.8). */
  maxScale?: number;
  /** CSS transform-origin pointing at the target button/bar (e.g. '50% 62%'). */
  origin?: string;
  /** Optional full-bleed flash overlay color during final frames (e.g. '#FF872C'). */
  flashColor?: string;
  /** Frame when flash starts (default endFrame - 10). */
  flashStartFrame?: number;
  children: React.ReactNode;
}

/** SeekLab-style Zoom-Through Portal: camera accelerates straight into a button or search pill into the next world. */
export const PortalZoomOut: React.FC<PortalZoomOutProps> = ({
  startFrame,
  endFrame,
  maxScale = 3.8,
  origin = '50% 50%',
  flashColor,
  flashStartFrame,
  children,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [startFrame, endFrame], [1, maxScale], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: IN_EXPO,
  });
  const fStart = flashStartFrame ?? Math.max(startFrame, endFrame - 10);
  const flashOp = flashColor
    ? interpolate(frame, [fStart, endFrame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: origin,
        }}
      >
        {children}
      </div>
      {flashColor && flashOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: flashColor,
            opacity: flashOp,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        />
      )}
    </>
  );
};

export interface PolarityWipeProps {
  /** Start frame of fast polarity snap wipe. */
  startFrame: number;
  /** Frame when incoming curtain covers 100% of screen. */
  endFrame: number;
  /**
   * Optional frame when curtain finishes wiping away to reveal the new polarity scene underneath.
   * Omit when used at the very end of an outgoing `<Sequence>`; set (e.g. `endFrame + 7`) when used mid-scene!
   */
  clearEndFrame?: number;
  /** Wipe curtain solid color (default '#000000'). */
  color?: string;
}

/** Hard editorial polarity wipe (outgoing end-of-shot cover OR transient mid-shot shutter). */
export const PolarityWipe: React.FC<PolarityWipeProps> = ({
  startFrame,
  endFrame,
  clearEndFrame,
  color = '#000000',
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  if (clearEndFrame !== undefined && frame > clearEndFrame) return null;

  const topPct = interpolate(frame, [startFrame, endFrame], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bottomPct =
    clearEndFrame !== undefined && frame > endFrame
      ? interpolate(frame, [endFrame, clearEndFrame], [0, 100], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: color,
        clipPath: `inset(${topPct.toFixed(1)}% 0 ${bottomPct.toFixed(1)}% 0)`,
        zIndex: 35,
        pointerEvents: 'none',
      }}
    />
  );
};
