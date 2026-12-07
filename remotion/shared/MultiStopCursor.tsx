import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

export interface CursorStop {
  x: number;
  y: number;
  /** Frame when cursor arrives at (x, y). For stop 0, initial spawn frame. */
  arriveFrame: number;
  /** Optional frame when cursor starts moving toward the NEXT stop. */
  departFrame?: number;
  /** Optional frame when cursor clicks at this stop. */
  clickFrame?: number;
  rippleColor?: string;
}

export interface MultiStopCursorProps {
  stops: CursorStop[];
  fadeInFrames?: number;
  fadeOutAtFrame?: number;
  defaultRippleColor?: string;
}

const HUMAN_EASE = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * C0/C1-Continuous Multi-Waypoint Human Cursor:
 * Eliminates 1-frame teleportation jumps and duplicate cursor spawns when clicking
 * sequentially across multiple tabs, filter pills, and cards within a single scene.
 */
export const MultiStopCursor: React.FC<MultiStopCursorProps> = ({
  stops,
  fadeInFrames = 8,
  fadeOutAtFrame,
  defaultRippleColor = '#BE5A78',
}) => {
  const frame = useCurrentFrame();
  if (!stops.length) return null;

  const first = stops[0];
  let cx = first.x;
  let cy = first.y;

  for (let i = 0; i < stops.length - 1; i++) {
    const cur = stops[i];
    const nxt = stops[i + 1];
    const autoDepart = Math.min(
      nxt.arriveFrame - 6,
      (cur.clickFrame ?? cur.arriveFrame) + 8
    );
    const t0 = cur.departFrame ?? Math.max(cur.arriveFrame, autoDepart);
    const t1 = Math.max(t0 + 1, nxt.arriveFrame);

    if (frame >= t0 && frame <= t1) {
      const p = interpolate(frame, [t0, t1], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: HUMAN_EASE,
      });
      const dist = Math.hypot(nxt.x - cur.x, nxt.y - cur.y);
      const arcLift = Math.min(26, dist * 0.075);
      cx = interpolate(p, [0, 1], [cur.x, nxt.x]);
      cy = interpolate(p, [0, 1], [cur.y, nxt.y]) - Math.sin(p * Math.PI) * arcLift;
      break;
    } else if (frame > t1) {
      cx = nxt.x;
      cy = nxt.y;
    }
  }

  // Subtle living hand micro-drift while dwelling
  const microX = Math.sin(frame * 0.11) * 1.2;
  const microY = Math.cos(frame * 0.09) * 1.2;

  const fadeIn = interpolate(
    frame,
    [first.arriveFrame - 2, first.arriveFrame + Math.max(2, fadeInFrames)],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const fadeOut =
    fadeOutAtFrame !== undefined
      ? interpolate(frame, [fadeOutAtFrame, fadeOutAtFrame + 10], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  let pressScale = 1;
  for (const st of stops) {
    if (st.clickFrame !== undefined) {
      const dt = frame - st.clickFrame;
      if (dt >= 0 && dt <= 8) {
        pressScale = interpolate(dt, [0, 3, 8], [1, 0.78, 1]);
      }
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 85,
        opacity: fadeIn * fadeOut,
      }}
    >
      {/* Click Ripple Rings anchored at exact stop coordinates */}
      {stops.map((st, idx) => {
        if (st.clickFrame === undefined) return null;
        const dt = frame - st.clickFrame;
        if (dt < 0 || dt > 20) return null;
        const rp = interpolate(dt, [0, 20], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const col = st.rippleColor || defaultRippleColor;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: st.x - 30,
              top: st.y - 30,
              width: 60,
              height: 60,
              borderRadius: '50%',
              border: `3.5px solid ${col}`,
              transform: `scale(${(0.32 + rp * 1.7).toFixed(3)})`,
              opacity: 1 - rp,
            }}
          />
        );
      })}

      {/* Smooth Continuous Pointer SVG */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: `translate3d(${(cx + microX).toFixed(1)}px, ${(cy + microY).toFixed(1)}px, 0)`,
        }}
      >
        <svg
          width="42"
          height="48"
          viewBox="0 0 38 44"
          style={{
            transform: `translate(-4px, -3px) scale(${pressScale.toFixed(3)})`,
            transformOrigin: '4px 3px',
            filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.42))',
          }}
        >
          <path
            d="M4 3L33 22.5L19.5 25.5L13.5 39.5L4 3Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
