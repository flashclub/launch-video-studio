import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { SharedStage3D } from '../Stage3D';
import { WhipPanIn } from './Transitions';

export interface BeatSweepItem {
  title: string;
  subtitle: string;
  tag?: string;
}

export interface BeatSweepGridProps {
  /** Headline leading text. */
  headline: string;
  /** Highlighted accent phrase at end of headline. */
  headlineAccent: string;
  /** Items rendered in a 3-column grid (typically 6 items). */
  items: BeatSweepItem[];
  /** Exact local frame offsets from `scripts/analyze_beats.py beats` for each item's kick-drum highlight! */
  beatMarks: number[];
  /** Total duration of this scene in frames. */
  totalFrames: number;
  accentColor?: string;
  backgroundColor?: string;
  displayFont?: string;
  bodyFont?: string;
  monoFont?: string;
  whipDir?: 'left' | 'right';
}

/** Beat-locked spotlight grid: lights up exactly ONE item per measured kick drum frame (zero random multi-highlight!). */
export const BeatSweepGrid: React.FC<BeatSweepGridProps> = ({
  headline,
  headlineAccent,
  items,
  beatMarks,
  totalFrames,
  accentColor = '#FF872C',
  backgroundColor = '#070709',
  displayFont = 'Inter, system-ui, sans-serif',
  bodyFont = 'Inter, system-ui, sans-serif',
  monoFont = 'ui-monospace, SFMono-Regular, monospace',
  whipDir = 'left',
}) => {
  const frame = useCurrentFrame();
  let activeIdx = 0;
  for (let i = 0; i < Math.min(beatMarks.length, items.length); i++) {
    if (frame >= beatMarks[i]) activeIdx = i;
  }
  const beatAge = Math.max(0, frame - (beatMarks[activeIdx] ?? 0));

  return (
    <div style={{ position: 'absolute', inset: 0, background: backgroundColor, overflow: 'hidden' }}>
      <WhipPanIn dir={whipDir} frames={6}>
        <SharedStage3D enterTiltXDeg={10} settleTiltXDeg={0} scaleStart={0.96} scaleEnd={1.04} totalFrames={totalFrames}>
          <div style={{ width: 1640, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: displayFont, fontSize: 66, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em' }}>
                {headline} <span style={{ color: accentColor }}>{headlineAccent}</span>
              </div>
              <div style={{ fontFamily: monoFont, fontSize: 18, color: accentColor, fontWeight: 800 }}>
                BEAT {String(activeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {items.map((item, i) => {
                const isLit = i === activeIdx;
                const pop = isLit
                  ? interpolate(beatAge, [0, 4, 12], [1.07, 1.03, 1.01], { extrapolateRight: 'clamp' })
                  : 0.98;
                return (
                  <div
                    key={item.title}
                    style={{
                      transform: `scale(${pop.toFixed(4)})`,
                      padding: '38px 34px',
                      borderRadius: 26,
                      background: isLit
                        ? `linear-gradient(135deg, ${accentColor}47 0%, ${accentColor}1E 100%)`
                        : 'rgba(255,255,255,0.035)',
                      border: `2px solid ${isLit ? accentColor : 'rgba(255,255,255,0.1)'}`,
                      boxShadow: isLit ? `0 0 54px ${accentColor}57` : 'none',
                    }}
                  >
                    <div style={{ fontFamily: monoFont, fontSize: 15, fontWeight: 800, color: isLit ? accentColor : '#71717A' }}>
                      {item.tag ?? `${String(i + 1).padStart(2, '0')} · FEATURE`}
                    </div>
                    <div style={{ fontFamily: displayFont, fontSize: 38, fontWeight: 900, color: '#FFFFFF', marginTop: 8 }}>
                      {item.title}
                    </div>
                    <div style={{ fontFamily: bodyFont, fontSize: 21, color: isLit ? '#FFFFFF' : '#A1A1AA', marginTop: 6 }}>
                      {item.subtitle}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </SharedStage3D>
      </WhipPanIn>
    </div>
  );
};
