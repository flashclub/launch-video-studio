import React from 'react';
import { Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CatalogThemeSpec, PipAnchorSpec } from './schema';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';

/**
 * Floating Founder / HeyGen Avatar PIP bubble over B-Roll shots.
 * Automatically falls back to an animated studio silhouette + live voice waveform
 * when `videoSrc` is omitted (MkBoard-style zero-cost pre-render Animatic mode).
 */
export const PipOverlay: React.FC<{
  pip: PipAnchorSpec;
  theme: CatalogThemeSpec;
  totalFrames: number;
}> = ({ pip, theme, totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.8 },
  });
  const exitAlpha = interpolate(frame, [Math.max(1, totalFrames - 7), totalFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(enter, [0, 1], [0.76, 1]);
  const isRight = (pip.position ?? 'bottom-right') === 'bottom-right';
  const pulse = 1 + Math.sin(frame * 0.28) * 0.035;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 42,
        right: isRight ? 48 : undefined,
        left: isRight ? undefined : 48,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 22px 12px 12px',
        borderRadius: 999,
        background: 'rgba(9, 9, 11, 0.86)',
        border: `2px solid ${theme.accent}`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.45), 0 0 28px ${theme.accent}44`,
        backdropFilter: 'blur(16px)',
        transform: `scale(${scale.toFixed(4)})`,
        opacity: Math.min(enter, exitAlpha),
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: '50%',
          overflow: 'hidden',
          position: 'relative',
          border: `2.5px solid ${theme.accent}`,
          background: 'radial-gradient(circle at 50% 35%, #27272A 0%, #09090B 100%)',
          transform: `scale(${pulse.toFixed(4)})`,
          flexShrink: 0,
        }}
      >
        {pip.videoSrc ? (
          <OffthreadVideo
            src={staticFile(pip.videoSrc)}
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : pip.avatarSrc ? (
          <Img
            src={staticFile(pip.avatarSrc)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          /* Clean Studio Founder Silhouette for Pre-Render Animatic */
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
            <circle cx="50" cy="37" r="17" fill="rgba(255,255,255,0.78)" />
            <path d="M20 92 C20 66, 80 66, 80 92 Z" fill="rgba(255,255,255,0.78)" />
          </svg>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#10B981',
              boxShadow: '0 0 10px #10B981',
            }}
          />
          <span
            style={{
              fontFamily: SANS,
              fontSize: 18,
              fontWeight: 700,
              color: '#FAFAFA',
              letterSpacing: '-0.02em',
            }}
          >
            {pip.speakerName}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {pip.speakerRole && (
            <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: '#A1A1AA' }}>
              {pip.speakerRole}
            </span>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 14 }}>
            {[0, 1, 2, 3, 4].map((bar) => {
              const h = 4 + Math.abs(Math.sin(frame * 0.42 + bar * 1.15)) * 10;
              return (
                <span
                  key={bar}
                  style={{
                    width: 3,
                    height: h,
                    borderRadius: 2,
                    background: theme.accent,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
