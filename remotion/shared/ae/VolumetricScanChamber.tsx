import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SharedStage3D } from '../Stage3D';

export interface ComplianceBadge {
  code: string;
  label: string;
  triggerFrame: number;
  accentColor: string;
}

export interface VolumetricScanChamberProps {
  /** Official product cutout/render path relative to public/. */
  productImage: string;
  eyebrow: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  scanLabel: string;
  activeStatusText: string;
  completeStatusText: string;
  /** Local start/end frames of the volumetric optical sweep (e.g. [4, 72]). */
  sweepFrames?: [number, number];
  /** Phrase-synced compliance/trust badges stamping in with metallic sheen. */
  badges?: ComplianceBadge[];
  totalFrames?: number;
  beamColor?: string;
  completeColor?: string;
  displayFont?: string;
  bodyFont?: string;
  monoFont?: string;
}

const MOTES = Array.from({ length: 18 }, (_, i) => {
  const gx = ((i * 137.508) % 100) / 100;
  const gy = ((i * 73.137 + 19) % 100) / 100;
  return {
    id: i,
    x: 110 + gx * 640,
    y: 75 + gy * 450,
    r: 1.8 + (i % 4) * 1.1,
    driftY: 16 + (i % 5) * 9,
  };
});

/**
 * 5-Layer Pure-Code AE Volumetric Optical Scan Chamber:
 *   1. Before/After clarity clipPath reveal over real client hardware
 *   2. Masked SVG hexagonal optical lattice strictly trailing the beam
 *   3. 18 procedural ionized light motes
 *   4. Angled 7-deg volumetric light curtain + razor specular edge + contact lens flares
 *   5. Live telemetry bar + phrase-synced machined glass badges with diagonal sheen
 */
export const VolumetricScanChamber: React.FC<VolumetricScanChamberProps> = ({
  productImage,
  eyebrow,
  headlineTop,
  headlineAccent,
  description,
  scanLabel,
  activeStatusText,
  completeStatusText,
  sweepFrames = [4, 72],
  badges = [],
  totalFrames = 144,
  beamColor = '#67E8F9',
  completeColor = '#2AD39A',
  displayFont = 'Inter, system-ui, sans-serif',
  bodyFont = 'Inter, system-ui, sans-serif',
  monoFont = 'ui-monospace, SFMono-Regular, monospace',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [swStart, swEnd] = sweepFrames;

  const sweepProg = interpolate(frame, [swStart, swEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.35, 0, 0.25, 1),
  });
  const laserX = interpolate(sweepProg, [0, 1], [60, 810]);
  const sweepPct = interpolate(sweepProg, [0, 1], [7, 94]);
  const beamAlpha = interpolate(frame, [Math.max(0, swStart - 1), swStart + 8, swEnd - 8, swEnd + 6], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pct = Math.round(sweepProg * 100);
  const done = frame >= swEnd - 2;
  const imgScale = interpolate(frame, [0, totalFrames], [0.96, 1.04]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(ellipse at 32% 38%, #0C1824 0%, #05070B 62%, #020305 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '14%',
          top: -160,
          width: 780,
          height: 360,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56,189,248,0.20) 0%, rgba(56,189,248,0) 70%)',
          filter: 'blur(30px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <SharedStage3D enterTiltXDeg={6} settleTiltXDeg={0} scaleStart={0.97} scaleEnd={1.02} totalFrames={totalFrames}>
        <div style={{ width: 1680, display: 'grid', gridTemplateColumns: '1.12fr 0.88fr', gap: 56, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                position: 'relative',
                width: 870,
                height: 600,
                borderRadius: 30,
                overflow: 'hidden',
                background: 'linear-gradient(165deg, rgba(16,24,36,0.88) 0%, rgba(7,10,15,0.95) 100%)',
                border: `1.5px solid ${done ? `${completeColor}73` : 'rgba(56,189,248,0.32)'}`,
                boxShadow: '0 36px 90px rgba(0,0,0,0.75)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile(productImage)}
                style={{
                  position: 'absolute',
                  width: 780,
                  height: 510,
                  objectFit: 'contain',
                  transform: `scale(${imgScale.toFixed(4)})`,
                  filter: 'brightness(0.84) saturate(0.90)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  clipPath: `inset(0 ${(100 - sweepPct).toFixed(2)}% 0 0)`,
                }}
              >
                <Img
                  src={staticFile(productImage)}
                  style={{
                    width: 780,
                    height: 510,
                    objectFit: 'contain',
                    transform: `scale(${imgScale.toFixed(4)})`,
                    filter: 'brightness(1.12) contrast(1.06) drop-shadow(0 0 26px rgba(56,189,248,0.26))',
                  }}
                />
              </div>

              <svg width="870" height="600" viewBox="0 0 870 600" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: beamAlpha }}>
                <defs>
                  <pattern id="aeVolHex" width="36" height="31.18" patternUnits="userSpaceOnUse">
                    <path
                      d="M18 0 L36 10.39 L36 31.18 M18 0 L0 10.39 L0 31.18 M0 10.39 L18 20.78 L36 10.39"
                      fill="none"
                      stroke="rgba(103, 232, 249, 0.42)"
                      strokeWidth="0.9"
                    />
                  </pattern>
                  <linearGradient id="aeVolMaskGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="white" stopOpacity="0" />
                    <stop offset="55%" stopColor="white" stopOpacity="0.65" />
                    <stop offset="94%" stopColor="white" stopOpacity="1" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </linearGradient>
                  <mask id="aeVolMask">
                    <rect x={laserX - 185} y="0" width="195" height="600" fill="url(#aeVolMaskGrad)" />
                  </mask>
                </defs>
                <rect x="0" y="0" width="870" height="600" fill="url(#aeVolHex)" mask="url(#aeVolMask)" />
                {MOTES.map((m) => {
                  const d = laserX - m.x;
                  if (d <= -12 || d >= 170) return null;
                  const op =
                    d < 10
                      ? interpolate(d, [-12, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
                      : interpolate(d, [10, 170], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                  const rise = interpolate(d, [0, 170], [0, -m.driftY], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                  return <circle key={m.id} cx={m.x} cy={m.y + rise} r={m.r} fill={m.id % 3 === 0 ? '#FFFFFF' : beamColor} opacity={(op * 0.9).toFixed(2)} />;
                })}
              </svg>

              <div
                style={{
                  position: 'absolute',
                  top: -30,
                  bottom: -30,
                  left: laserX - 175,
                  width: 190,
                  opacity: beamAlpha,
                  transform: 'skewX(-7deg)',
                  background:
                    'linear-gradient(90deg, rgba(99,102,241,0) 0%, rgba(56,189,248,0.14) 45%, rgba(103,232,249,0.44) 88%, rgba(255,255,255,0.95) 97%, rgba(56,189,248,0) 100%)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: laserX - 1,
                  width: 3,
                  opacity: beamAlpha,
                  transform: 'skewX(-7deg)',
                  background: '#FFFFFF',
                  boxShadow: `0 0 14px 2px ${beamColor}, 0 0 38px 6px rgba(56,189,248,0.85)`,
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 24,
                  top: 22,
                  fontFamily: monoFont,
                  fontSize: 13,
                  fontWeight: 700,
                  color: done ? completeColor : beamColor,
                  letterSpacing: '0.16em',
                }}
              >
                {done ? completeStatusText : activeStatusText}
              </div>
            </div>

            <div
              style={{
                width: 870,
                padding: '16px 24px',
                borderRadius: 18,
                background: 'rgba(12,17,26,0.86)',
                border: `1px solid ${done ? `${completeColor}60` : 'rgba(56,189,248,0.28)'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <span style={{ fontFamily: monoFont, fontSize: 14, fontWeight: 800, color: beamColor, whiteSpace: 'nowrap' }}>
                {scanLabel}
              </span>
              <div style={{ flex: 1, height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: done
                      ? `linear-gradient(90deg, #38BDF8 0%, ${completeColor} 100%)`
                      : 'linear-gradient(90deg, #6366F1 0%, #38BDF8 65%, #E0F2FE 100%)',
                  }}
                />
              </div>
              <span style={{ fontFamily: monoFont, fontSize: 15, fontWeight: 800, color: done ? completeColor : '#F8FAFC', fontVariantNumeric: 'tabular-nums', minWidth: 225, textAlign: 'right' }}>
                {done ? completeStatusText : `SCANNING · ${pct}%`}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ fontFamily: monoFont, fontSize: 17, fontWeight: 800, color: beamColor, letterSpacing: '0.18em' }}>
              {eyebrow}
            </div>
            <div style={{ fontFamily: displayFont, fontSize: 84, fontWeight: 900, color: '#FFFFFF', lineHeight: 0.96, letterSpacing: '-0.035em' }}>
              {headlineTop}
              <br />
              <span style={{ color: completeColor }}>{headlineAccent}</span>
            </div>
            <div style={{ fontFamily: bodyFont, fontSize: 22, color: '#94A3B8', lineHeight: 1.45 }}>{description}</div>

            {badges.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${badges.length}, 1fr)`, gap: 20, marginTop: 8 }}>
                {badges.map((b) => {
                  const active = frame >= b.triggerFrame;
                  const pop = spring({ frame: Math.max(0, frame - b.triggerFrame), fps, config: { damping: 14, stiffness: 210 } });
                  const sheen = interpolate(frame, [b.triggerFrame + 2, b.triggerFrame + 22], [-120, 420], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  return (
                    <div
                      key={b.code}
                      style={{
                        position: 'relative',
                        overflow: 'hidden',
                        opacity: active ? 1 : 0.16,
                        transform: `scale(${(active ? interpolate(pop, [0, 1], [1.18, 1]) : 0.95).toFixed(4)})`,
                        padding: '26px 28px',
                        borderRadius: 22,
                        background: active ? `linear-gradient(145deg, ${b.accentColor}33 0%, rgba(15,23,36,0.9) 100%)` : 'rgba(255,255,255,0.03)',
                        border: `1.5px solid ${active ? b.accentColor : 'rgba(255,255,255,0.12)'}`,
                      }}
                    >
                      <div style={{ fontFamily: displayFont, fontSize: 48, fontWeight: 900, color: '#FFFFFF' }}>{b.code}</div>
                      <div style={{ fontFamily: monoFont, fontSize: 14, fontWeight: 800, color: b.accentColor, marginTop: 4, letterSpacing: '0.1em' }}>
                        {b.label}
                      </div>
                      {active && (
                        <div
                          style={{
                            position: 'absolute',
                            top: -20,
                            bottom: -20,
                            left: sheen,
                            width: 68,
                            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)',
                            transform: 'skewX(-22deg)',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};
