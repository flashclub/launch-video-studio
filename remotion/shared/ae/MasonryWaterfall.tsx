import React from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

export interface MasonryCardItem {
  title: string;
  subtitle: string;
  /** Path relative to public/ (passed to staticFile). */
  img: string;
  dark?: boolean;
}

export interface MasonryWaterfallProps {
  /** 3 columns of cards scrolling in opposing vertical directions. */
  columns: [MasonryCardItem[], MasonryCardItem[], MasonryCardItem[]];
  /** Center floating badge text highlight (e.g. '50+'). */
  badgeAccent: string;
  /** Center floating badge trailing copy (e.g. 'HANDCRAFTED DRINKS'). */
  badgeText: string;
  totalFrames: number;
  accentColor?: string;
  backgroundColor?: string;
  displayFont?: string;
  monoFont?: string;
}

/** SeekLab-style high-contrast editorial 3-column opposing masonry waterfall with floating center pill. */
export const MasonryWaterfall: React.FC<MasonryWaterfallProps> = ({
  columns,
  badgeAccent,
  badgeText,
  totalFrames,
  accentColor = '#FF872C',
  backgroundColor = '#F7F5F2',
  displayFont = 'Inter, system-ui, sans-serif',
  monoFont = 'ui-monospace, SFMono-Regular, monospace',
}) => {
  const frame = useCurrentFrame();
  const zoomOut = interpolate(frame, [0, totalFrames], [1.24, 0.96], { easing: OUT_EXPO });
  const scrollA = interpolate(frame, [0, totalFrames], [0, -280]);
  const scrollB = interpolate(frame, [0, totalFrames], [-240, 40]);

  return (
    <div style={{ position: 'absolute', inset: 0, background: backgroundColor, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: -120,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 28,
          transform: `scale(${zoomOut.toFixed(4)}) rotate(-4deg)`,
        }}
      >
        {columns.map((col, ci) => (
          <div
            key={ci}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 26,
              transform: `translateY(${(ci === 1 ? scrollB : scrollA).toFixed(1)}px)`,
            }}
          >
            {col.map((card, idx) => (
              <div
                key={idx}
                style={{
                  borderRadius: 28,
                  padding: 26,
                  background: card.dark ? '#111114' : '#FFFFFF',
                  border: `1.5px solid ${card.dark ? `${accentColor}66` : 'rgba(17,17,19,0.1)'}`,
                  boxShadow: '0 22px 48px rgba(0,0,0,0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  height: 290,
                }}
              >
                <div>
                  <div style={{ fontFamily: monoFont, fontSize: 15, fontWeight: 800, color: accentColor }}>
                    {card.subtitle}
                  </div>
                  <div
                    style={{
                      fontFamily: displayFont,
                      fontSize: 38,
                      fontWeight: 900,
                      color: card.dark ? '#FFFFFF' : '#111113',
                      marginTop: 6,
                    }}
                  >
                    {card.title}
                  </div>
                </div>
                <Img
                  src={staticFile(card.img)}
                  style={{ width: 190, height: 190, objectFit: 'cover', borderRadius: 20 }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            padding: '22px 48px',
            borderRadius: 999,
            background: 'rgba(12,12,14,0.92)',
            border: `2px solid ${accentColor}`,
            boxShadow: '0 24px 70px rgba(0,0,0,0.48)',
            fontFamily: displayFont,
            fontSize: 58,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '-0.03em',
          }}
        >
          <span style={{ color: accentColor }}>{badgeAccent}</span> {badgeText}
        </div>
      </div>
    </div>
  );
};
