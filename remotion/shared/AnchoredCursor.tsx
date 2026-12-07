import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

export interface AnchoredCursorProps {
  /** Starting offset (px) relative to the target button's click anchor (default bottom-right approach). */
  fromOffsetX?: number;
  fromOffsetY?: number;
  /** Target anchor point inside parent element (default center-ish 52%, 56% of button). */
  anchorX?: string;
  anchorY?: string;
  moveStartFrame: number;
  moveEndFrame: number;
  clickFrame: number;
  rippleColor?: string;
}

/**
 * Zero-Offset Button-Anchored Cursor:
 * MUST be placed as a child inside the target clickable button/card (`position: relative`).
 * Because its end destination is anchored directly to `anchorX/anchorY` of the target element itself,
 * it is mathematically immune to font-metric reflow, flex/grid centering, or SharedStage3D scaling!
 */
export const AnchoredCursor: React.FC<AnchoredCursorProps> = ({
  fromOffsetX = -210,
  fromOffsetY = 135,
  anchorX = '52%',
  anchorY = '58%',
  moveStartFrame,
  moveEndFrame,
  clickFrame,
  rippleColor = '#FF872C',
}) => {
  const frame = useCurrentFrame();
  const mp = interpolate(frame, [moveStartFrame, moveEndFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Subtle natural arc while moving toward target
  const arcY = Math.sin(mp * Math.PI) * -22;
  const dx = interpolate(mp, [0, 1], [fromOffsetX, 0]);
  const dy = interpolate(mp, [0, 1], [fromOffsetY, 0]) + arcY;

  const op = interpolate(frame, [moveStartFrame - 4, moveStartFrame + 3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const clickLocal = frame - clickFrame;
  const pressScale =
    clickLocal >= 0 && clickLocal <= 8
      ? interpolate(clickLocal, [0, 3, 8], [1, 0.78, 1])
      : 1;
  const rippleP = interpolate(clickLocal, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: anchorX,
        top: anchorY,
        transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`,
        opacity: op,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {clickLocal >= 0 && clickLocal <= 20 && (
        <div
          style={{
            position: 'absolute',
            left: -28,
            top: -28,
            width: 56,
            height: 56,
            borderRadius: '50%',
            border: `3.5px solid ${rippleColor}`,
            transform: `scale(${(0.3 + rippleP * 1.65).toFixed(3)})`,
            opacity: 1 - rippleP,
          }}
        />
      )}
      <svg
        width="40"
        height="46"
        viewBox="0 0 38 44"
        style={{
          transform: `translate(-4px, -3px) scale(${pressScale.toFixed(3)})`,
          transformOrigin: '4px 3px',
          filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.6))',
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
  );
};
