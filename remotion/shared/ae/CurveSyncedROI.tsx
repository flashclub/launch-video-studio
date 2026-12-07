import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ReadingCard, SharedStage3D } from '../Stage3D';

const SMOOTH_EASE = Easing.bezier(0.25, 0.1, 0.25, 1);

function sampleCurveY(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 224 - c * c * (3 - 2 * c) * 204;
}

const ROI_PATHS = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    pts.push(`${i === 0 ? 'M' : 'L'} ${(t * 1540).toFixed(1)} ${sampleCurveY(t).toFixed(1)}`);
  }
  const lineD = pts.join(' ');
  return { lineD, areaD: `${lineD} L 1540 246 L 0 246 Z` };
})();

export interface CurveSyncedROIProps {
  leftLabel: string;
  leftStart: number;
  leftEnd: number;
  leftUnit: string;
  leftFinalDisplay: string;
  leftLockedBadge: string;
  leftSub: string;
  rightLabel: string;
  rightStart: number;
  rightEnd: number;
  rightUnit: string;
  rightBeforeBadge: string;
  rightSettledBadge: string;
  rightSub: string;
  chartTitle: string;
  /** Mathematically verified percentage gain (e.g. 200 for 8h -> 24h = 3x = +200%). */
  chartGainPct: number;
  chartGainSuffix: string;
  totalFrames?: number;
  accentColor?: string;
  emeraldColor?: string;
  displayFont?: string;
  bodyFont?: string;
  monoFont?: string;
}

/**
 * Apple Keynote-grade Curve-Synchronized ROI Dashboard:
 * Every number moves monotonically in lockstep with the rising SVG curve & tracking dot
 * (zero pre-spoiled destination numbers, zero backward jumps!).
 */
export const CurveSyncedROI: React.FC<CurveSyncedROIProps> = ({
  leftLabel,
  leftStart,
  leftEnd,
  leftUnit,
  leftFinalDisplay,
  leftLockedBadge,
  leftSub,
  rightLabel,
  rightStart,
  rightEnd,
  rightUnit,
  rightBeforeBadge,
  rightSettledBadge,
  rightSub,
  chartTitle,
  chartGainPct,
  chartGainSuffix,
  totalFrames = 136,
  accentColor = '#FF872C',
  emeraldColor = '#10B981',
  displayFont = 'Inter, system-ui, sans-serif',
  bodyFont = 'Inter, system-ui, sans-serif',
  monoFont = 'ui-monospace, SFMono-Regular, monospace',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const curveEnd = Math.round(totalFrames * 0.80);
  const leftLockFrame = Math.round(totalFrames * 0.42);
  const rightFlipFrame = Math.round(totalFrames * 0.54);

  const curveT = interpolate(frame, [4, curveEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: SMOOTH_EASE,
  });

  const leftVal = Math.round(
    interpolate(frame, [4, leftLockFrame], [leftStart, leftEnd], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: SMOOTH_EASE,
    })
  );
  const leftLocked = frame >= leftLockFrame;
  const leftPop = spring({ frame: Math.max(0, frame - leftLockFrame), fps, config: { damping: 14, stiffness: 200 } });

  const rightVal = Math.round(interpolate(curveT, [0, 1], [rightStart, rightEnd]));
  const isDarkRight = frame >= rightFlipFrame;
  const rightSettled = frame >= curveEnd - 4;
  const rightPop = spring({ frame: Math.max(0, frame - (curveEnd - 6)), fps, config: { damping: 14, stiffness: 220 } });

  const gainVal = Math.round(interpolate(curveT, [0, 1], [0, chartGainPct]));
  const dotX = curveT * 1540;
  const dotY = sampleCurveY(curveT);
  const dotPulse = 1 + Math.sin(frame * 0.25) * 0.14;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#FAF9F7', overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={7} settleTiltXDeg={0} scaleStart={0.97} scaleEnd={1.03} totalFrames={totalFrames}>
        <div style={{ width: 1620, display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
            <ReadingCard
              tilt={{ axis: 'x', enterDeg: 8 }}
              delayFrames={0}
              style={{
                background: '#FFFFFF',
                border: `2px solid ${leftLocked ? emeraldColor : 'rgba(17,17,19,0.12)'}`,
                borderRadius: 26,
                padding: '32px 40px',
                boxShadow: leftLocked ? '0 22px 58px rgba(16,185,129,0.14)' : '0 20px 54px rgba(17,17,19,0.06)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontFamily: monoFont, fontSize: 16, fontWeight: 800, color: '#059669' }}>{leftLabel}</div>
                {leftLocked && (
                  <div
                    style={{
                      transform: `scale(${interpolate(leftPop, [0, 1], [0.8, 1]).toFixed(4)})`,
                      padding: '5px 14px',
                      borderRadius: 999,
                      background: 'rgba(16,185,129,0.12)',
                      fontFamily: monoFont,
                      fontSize: 13,
                      fontWeight: 800,
                      color: '#059669',
                    }}
                  >
                    {leftLockedBadge}
                  </div>
                )}
              </div>
              <div style={{ fontFamily: displayFont, fontSize: 108, fontWeight: 900, color: '#111113', lineHeight: 0.96, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>
                {leftLocked ? leftFinalDisplay : `${leftVal} ${leftUnit}`}
              </div>
              <div style={{ fontFamily: bodyFont, fontSize: 22, color: '#52525B', marginTop: 6 }}>{leftSub}</div>
            </ReadingCard>

            <ReadingCard
              tilt={{ axis: 'x', enterDeg: 8 }}
              delayFrames={4}
              style={{
                background: isDarkRight ? '#111113' : '#FFFFFF',
                border: `2px solid ${isDarkRight ? accentColor : 'rgba(17,17,19,0.12)'}`,
                borderRadius: 26,
                padding: '32px 40px',
                boxShadow: isDarkRight ? `0 24px 64px ${accentColor}47` : '0 20px 54px rgba(17,17,19,0.06)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontFamily: monoFont, fontSize: 16, fontWeight: 800, color: accentColor }}>{rightLabel}</div>
                {rightSettled ? (
                  <div
                    style={{
                      transform: `scale(${interpolate(rightPop, [0, 1], [0.75, 1]).toFixed(4)})`,
                      padding: '5px 14px',
                      borderRadius: 999,
                      background: 'rgba(42,211,154,0.18)',
                      border: '1px solid rgba(42,211,154,0.45)',
                      fontFamily: monoFont,
                      fontSize: 13,
                      fontWeight: 800,
                      color: '#2AD39A',
                    }}
                  >
                    {rightSettledBadge}
                  </div>
                ) : (
                  <div style={{ fontFamily: monoFont, fontSize: 13, fontWeight: 700, color: isDarkRight ? '#A1A1AA' : '#71717A' }}>
                    {rightBeforeBadge}
                  </div>
                )}
              </div>
              <div style={{ fontFamily: displayFont, fontSize: 108, fontWeight: 900, color: isDarkRight ? accentColor : '#18181B', lineHeight: 0.96, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>
                {rightVal} {rightUnit}
              </div>
              <div style={{ fontFamily: bodyFont, fontSize: 22, color: isDarkRight ? '#E4E4E7' : '#52525B', marginTop: 6 }}>{rightSub}</div>
            </ReadingCard>
          </div>

          <div style={{ background: '#FFFFFF', border: '1.5px solid rgba(17,17,19,0.1)', borderRadius: 28, padding: '28px 36px', boxShadow: '0 20px 54px rgba(17,17,19,0.07)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontFamily: monoFont, fontSize: 16, fontWeight: 800, color: '#111113' }}>{chartTitle}</span>
              <span style={{ fontFamily: monoFont, fontSize: 17, fontWeight: 800, color: '#059669', fontVariantNumeric: 'tabular-nums' }}>
                +{gainVal}% {chartGainSuffix}
              </span>
            </div>
            <svg width="1540" height="260" viewBox="0 0 1540 260" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="aeRoiFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={emeraldColor} stopOpacity="0.38" />
                  <stop offset="100%" stopColor={emeraldColor} stopOpacity="0.02" />
                </linearGradient>
                <clipPath id="aeRoiClip">
                  <rect x="0" y="0" width={dotX} height="260" />
                </clipPath>
              </defs>
              {[48, 108, 168, 228].map((y) => (
                <line key={y} x1="0" y1={y} x2="1540" y2={y} stroke="rgba(17,17,19,0.08)" strokeWidth="1.5" />
              ))}
              <path d={ROI_PATHS.lineD} fill="none" stroke="rgba(16,185,129,0.14)" strokeWidth="3" strokeDasharray="8 8" />
              <g clipPath="url(#aeRoiClip)">
                <path d={ROI_PATHS.areaD} fill="url(#aeRoiFill)" />
                <path d={ROI_PATHS.lineD} fill="none" stroke={emeraldColor} strokeWidth="6" strokeLinecap="round" />
              </g>
              <line x1={dotX} y1={dotY} x2={dotX} y2={246} stroke="rgba(16,185,129,0.45)" strokeWidth="2" strokeDasharray="5 5" />
              <circle cx={dotX} cy={dotY} r={(16 * dotPulse).toFixed(1)} fill="rgba(16,185,129,0.22)" />
              <circle cx={dotX} cy={dotY} r="8" fill={emeraldColor} stroke="#FFFFFF" strokeWidth="3.5" />
            </svg>
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};
