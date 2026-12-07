import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

export interface VenueSlide {
  name: string;
  tag: string;
  /** Path relative to public/ (passed to staticFile). */
  img: string;
  startFrame: number;
  endFrame: number;
  pillAt: number;
}

export interface MultiVenueSplitProps {
  eyebrow: string;
  headline: string;
  venues: VenueSlide[];
  /** Frame when all N venues lock into the panoramic split-screen finale + CTA pill. */
  splitStartFrame: number;
  splitHeaderTag: string;
  ctaText: string;
  totalFrames?: number;
  accentColor?: string;
  displayFont?: string;
  monoFont?: string;
}

/**
 * Syllable-synced N-Venue Architectural Showcase:
 * Cuts across N distinct full-bleed worlds on exact spoken word frames, then locks all N
 * simultaneously into an editorial split-screen panorama behind the glowing CTA ribbon.
 */
export const MultiVenueSplit: React.FC<MultiVenueSplitProps> = ({
  eyebrow,
  headline,
  venues,
  splitStartFrame,
  splitHeaderTag,
  ctaText,
  totalFrames = 143,
  accentColor = '#FF872C',
  displayFont = 'Inter, system-ui, sans-serif',
  monoFont = 'ui-monospace, SFMono-Regular, monospace',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isSplit = frame >= splitStartFrame;
  let activeIdx = 0;
  for (let i = 0; i < venues.length; i++) {
    if (frame >= venues[i].startFrame) activeIdx = i;
  }
  const splitReveal = spring({ frame: Math.max(0, frame - splitStartFrame), fps, config: { damping: 16, stiffness: 180 } });
  const ctaPop = spring({ frame: Math.max(0, frame - splitStartFrame), fps, config: { damping: 14, stiffness: 200 } });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#070606' }}>
      {!isSplit &&
        venues.map((v, i) => {
          if (frame < v.startFrame || frame >= v.endFrame + 6) return null;
          const local = frame - v.startFrame;
          const enterOp = i === 0 ? 1 : interpolate(local, [0, 5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const scale = interpolate(local, [0, Math.max(12, v.endFrame - v.startFrame + 6)], [1.01, 1.09], {
            extrapolateRight: 'clamp',
            easing: OUT_EXPO,
          });
          const slideX = i === 0 ? 0 : interpolate(local, [0, 6], [42, 0], { extrapolateRight: 'clamp', easing: OUT_EXPO });
          return (
            <div key={v.name} style={{ position: 'absolute', inset: 0, opacity: enterOp, zIndex: i + 1 }}>
              <Img
                src={staticFile(v.img)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `translateX(${slideX.toFixed(1)}px) scale(${scale.toFixed(4)})`,
                  filter: 'brightness(0.68) contrast(1.08)',
                }}
              />
            </div>
          );
        })}

      {isSplit && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            gridTemplateColumns: `repeat(${venues.length}, 1fr)`,
            gap: 3,
            background: `${accentColor}73`,
            transform: `scale(${interpolate(splitReveal, [0, 1], [1.06, 1.01]).toFixed(4)})`,
          }}
        >
          {venues.map((v, i) => {
            const colScale = interpolate(frame - splitStartFrame, [0, Math.max(12, totalFrames - splitStartFrame)], [1.04 + i * 0.01, 1.1]);
            return (
              <div key={v.name} style={{ position: 'relative', overflow: 'hidden', background: '#070606' }}>
                <Img
                  src={staticFile(v.img)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${colScale.toFixed(4)})`, filter: 'brightness(0.58) contrast(1.1)' }}
                />
              </div>
            );
          })}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 8,
          background: 'linear-gradient(180deg, rgba(6,6,8,0.72) 0%, rgba(6,6,8,0.18) 44%, rgba(6,6,8,0.86) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 12,
          height: '100%',
          padding: '84px 116px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontFamily: monoFont, fontSize: 18, fontWeight: 800, color: accentColor, letterSpacing: '0.2em' }}>{eyebrow}</div>
            <div style={{ fontFamily: displayFont, fontSize: 84, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', marginTop: 8 }}>{headline}</div>
          </div>
          <div
            style={{
              padding: '12px 24px',
              borderRadius: 999,
              background: 'rgba(14,12,11,0.74)',
              backdropFilter: 'blur(18px)',
              border: `1px solid ${accentColor}85`,
              fontFamily: monoFont,
              fontSize: 15,
              fontWeight: 800,
              color: '#F8FAFC',
              letterSpacing: '0.14em',
            }}
          >
            {isSplit ? splitHeaderTag : `● ${String(activeIdx + 1).padStart(2, '0')} / ${String(venues.length).padStart(2, '0')} · ${venues[activeIdx]?.tag ?? ''}`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${venues.length}, 1fr)`, gap: 20 }}>
            {venues.map((v, i) => {
              const isCurrent = !isSplit && i === activeIdx;
              const isLit = isSplit || frame >= v.pillAt;
              return (
                <div
                  key={v.name}
                  style={{
                    padding: '24px 26px',
                    borderRadius: 22,
                    background: isCurrent
                      ? `linear-gradient(135deg, ${accentColor}42 0%, rgba(18,16,15,0.92) 100%)`
                      : isLit
                        ? 'rgba(18,16,15,0.82)'
                        : 'rgba(18,16,15,0.42)',
                    backdropFilter: 'blur(18px)',
                    border: `2px solid ${isCurrent || isSplit ? accentColor : isLit ? `${accentColor}8C` : 'rgba(255,255,255,0.18)'}`,
                    boxShadow: isCurrent ? `0 18px 48px ${accentColor}5C` : 'none',
                    transform: isCurrent ? 'translateY(-4px)' : 'translateY(0px)',
                    fontFamily: displayFont,
                    fontSize: 32,
                    fontWeight: 900,
                    color: isLit ? '#FFFFFF' : 'rgba(255,255,255,0.42)',
                    textAlign: 'center',
                  }}
                >
                  {v.name}
                </div>
              );
            })}
          </div>

          <div
            style={{
              alignSelf: 'center',
              opacity: isSplit ? 1 : 0,
              transform: `scale(${interpolate(ctaPop, [0, 1], [0.85, 1]).toFixed(4)})`,
              padding: '18px 44px',
              borderRadius: 999,
              background: accentColor,
              color: '#000000',
              fontFamily: displayFont,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '0.08em',
              boxShadow: `0 18px 54px ${accentColor}85`,
            }}
          >
            {ctaText}
          </div>
        </div>
      </div>
    </div>
  );
};
