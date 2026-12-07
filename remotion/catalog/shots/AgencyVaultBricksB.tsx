import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnchoredCursor } from '../../shared/AnchoredCursor';
import { PortalZoomOut } from '../../shared/ae/Transitions';
import { ReadingCard, SharedStage3D } from '../../shared/Stage3D';
import type {
  AuroraGlassContextShot,
  CodeDiffSplitShot,
  CommandOmniboxZoomShot,
  CrossDeviceTrioShot,
  EditorialDiagramTreeShot,
  GlobalNetworkGlobeShot,
} from '../schema';
import type { VisualDesignTokens } from '../themes';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * 17. AURORA GLASS CONTEXT (`aurora-glass-context`)
 * Benchmark ref: Base44 S02–S03 / Wispr Flow (83 vault shots).
 * Translucent macOS glass card floating over living aurora mesh or atmospheric photography.
 */
export const AuroraGlassContextBrick: React.FC<{
  shot: AuroraGlassContextShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const bgScale = interpolate(frame, [0, total], [1.0, 1.07]);
  const cardText = tokens.fg;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {shot.backdropSrc && (
        <Img
          src={staticFile(shot.backdropSrc)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${bgScale.toFixed(4)})`,
            filter: 'brightness(0.84) saturate(1.12)',
          }}
        />
      )}

      <SharedStage3D enterTiltXDeg={9} settleTiltXDeg={0} scaleStart={0.94} scaleEnd={1.03} totalFrames={total}>
        <ReadingCard
          tilt={{ axis: 'x', enterDeg: 9 }}
          style={{
            width: 1460,
            padding: '38px 48px 44px',
            borderRadius: 30,
            background: shot.backdropSrc
              ? 'rgba(15, 23, 42, 0.72)'
              : tokens.cardBg,
            border: shot.backdropSrc
              ? '1.5px solid rgba(255,255,255,0.28)'
              : tokens.cardBorder,
            boxShadow: '0 40px 110px rgba(0,0,0,0.34)',
            backdropFilter: 'blur(28px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {/* macOS Window Top Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444' }} />
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#F59E0B' }} />
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10B981' }} />
              <span
                style={{
                  marginLeft: 12,
                  fontFamily: tokens.fontMono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: shot.backdropSrc ? '#CBD5E1' : tokens.muted,
                }}
              >
                {shot.windowTitle}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {(shot.pills ?? ['LIVE CONTEXT']).map((p) => (
                <span
                  key={p}
                  style={{
                    padding: '6px 16px',
                    borderRadius: 999,
                    background: `${tokens.accent}26`,
                    color: shot.backdropSrc ? '#FFFFFF' : tokens.accent,
                    fontFamily: tokens.fontMono,
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Content Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.18fr 0.82fr', gap: 40, alignItems: 'center' }}>
            <div>
              <div
                style={{
                  fontFamily: tokens.fontMono,
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: tokens.accent,
                  marginBottom: 10,
                }}
              >
                {shot.eyebrow}
              </div>
              <div
                style={{
                  fontFamily: tokens.fontBody,
                  fontSize: 54,
                  fontWeight: 850,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.08,
                  color: shot.backdropSrc ? '#FFFFFF' : cardText,
                }}
              >
                {shot.headline}
              </div>
              <div
                style={{
                  fontFamily: tokens.fontBody,
                  fontSize: 23,
                  lineHeight: 1.45,
                  color: shot.backdropSrc ? '#E2E8F0' : tokens.muted,
                  marginTop: 16,
                }}
              >
                {shot.description}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
              {shot.metrics.slice(0, 3).map((m, idx) => {
                const pop = spring({
                  frame: Math.max(0, frame - (2 + idx * 3)),
                  fps,
                  config: { damping: 16, stiffness: 210 },
                });
                return (
                  <div
                    key={m.label}
                    style={{
                      padding: '20px 26px',
                      borderRadius: 20,
                      background: shot.backdropSrc
                        ? 'rgba(255,255,255,0.10)'
                        : tokens.isDark
                          ? 'rgba(255,255,255,0.05)'
                          : 'rgba(15,23,42,0.045)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      opacity: pop,
                      transform: `translateX(${interpolate(pop, [0, 1], [24, 0]).toFixed(1)}px)`,
                    }}
                  >
                    <span style={{ fontFamily: tokens.fontMono, fontSize: 15, color: shot.backdropSrc ? '#CBD5E1' : tokens.muted }}>
                      {m.label}
                    </span>
                    <span
                      style={{
                        fontFamily: tokens.fontBody,
                        fontSize: 34,
                        fontWeight: 860,
                        color: shot.backdropSrc ? '#FFFFFF' : cardText,
                      }}
                    >
                      {m.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </ReadingCard>
      </SharedStage3D>
    </div>
  );
};

/**
 * 18. EDITORIAL DIAGRAM TREE (`editorial-diagram-tree`)
 * Benchmark ref: ObiN Studio Atelico S04–S06 (Warm archival cream paper + 1.5px ink tree + segmented load meter).
 */
export const EditorialDiagramTreeBrick: React.FC<{
  shot: EditorialDiagramTreeShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(48, shot.durationFrames);
  const branches = shot.branches.slice(0, 4);
  const segCount = shot.meterSegments ?? 12;
  const targetFilled = Math.min(segCount, shot.meterFilled ?? 3);
  const animatedFilled = Math.round(
    interpolate(frame, [6, Math.round(total * 0.65)], [segCount - 1, targetFilled], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: OUT_EXPO,
    })
  );

  const lineStroke = tokens.isDark ? 'rgba(245,242,235,0.38)' : '#181715';
  const cardText = tokens.fg;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={7} settleTiltXDeg={0} scaleStart={0.96} scaleEnd={1.025} totalFrames={total}>
        <div style={{ width: 1560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          {/* Editorial Header */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 800, color: tokens.accent, letterSpacing: '0.14em' }}>
              {shot.kicker}
            </div>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 52, fontWeight: 840, color: tokens.fg, letterSpacing: '-0.035em', marginTop: 4 }}>
              {shot.headline}
            </div>
          </div>

          {/* Root Dispatch Node */}
          <div
            style={{
              padding: '16px 36px',
              borderRadius: tokens.cardRadius,
              background: tokens.accent,
              color: '#FFFFFF',
              border: tokens.cardBorder,
              boxShadow: tokens.cardShadow,
              fontFamily: tokens.fontMono,
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            {shot.rootLabel}
          </div>

          {/* SVG Vertical Drop Stems + Animated Data Dots */}
          <div style={{ position: 'relative', width: 1440, height: 96 }}>
            <svg viewBox="0 0 1440 96" style={{ width: '100%', height: '100%' }}>
              {branches.map((_, idx) => {
                const bx = ((idx + 0.5) / branches.length) * 1440;
                const packetT = (frame * 0.045 + idx * 0.22) % 1;
                const py = packetT * 96;
                return (
                  <g key={idx}>
                    <path
                      d={`M 720 0 L 720 32 L ${bx} 32 L ${bx} 96`}
                      fill="none"
                      stroke={lineStroke}
                      strokeWidth={2}
                    />
                    <circle cx={packetT < 0.35 ? 720 : bx} cy={py} r={5.5} fill={tokens.accent} />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Branch Cards */}
          <div
            style={{
              width: 1480,
              display: 'grid',
              gridTemplateColumns: `repeat(${branches.length}, 1fr)`,
              gap: 22,
            }}
          >
            {branches.map((b, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - (2 + idx * 3)),
                fps,
                config: { damping: 16, stiffness: 210 },
              });
              return (
                <div
                  key={b.title}
                  style={{
                    padding: '24px 26px',
                    borderRadius: tokens.cardRadius,
                    background: tokens.cardBg,
                    border: tokens.cardBorder,
                    boxShadow: tokens.cardShadow,
                    opacity: pop,
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0]).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: tokens.fontMono, fontSize: 13, fontWeight: 800, color: tokens.accent }}>
                    NODE 0{idx + 1} · {b.status}
                  </div>
                  <div style={{ fontFamily: tokens.fontBody, fontSize: 28, fontWeight: 800, color: cardText, marginTop: 8 }}>
                    {b.title}
                  </div>
                  <div style={{ fontFamily: tokens.fontMono, fontSize: 22, fontWeight: 700, color: tokens.accentSecondary, marginTop: 12 }}>
                    {b.metric}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Atelico-style Segmented Cost / Latency Meter */}
          {shot.meterLabel && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 12 }}>
              <span style={{ fontFamily: tokens.fontMono, fontSize: 16, fontWeight: 800, color: tokens.fg }}>
                {shot.meterLabel}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                {Array.from({ length: segCount }, (_, s) => {
                  const active = s < animatedFilled;
                  return (
                    <span
                      key={s}
                      style={{
                        width: 34,
                        height: 22,
                        borderRadius: 4,
                        background: active ? tokens.accentSecondary : 'rgba(148,163,184,0.22)',
                        border: tokens.cardBorder,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 19. COMMAND OMNIBOX ZOOM (`command-omnibox-zoom`)
 * Benchmark ref: Zelios Doks.ai S03 & Solair SeekLab (53 vault shots).
 * Macro Ask AI / Cmd+K bar -> typewriter query -> AnchoredCursor click -> instant dropdown + PortalZoomOut!
 */
export const CommandOmniboxZoomBrick: React.FC<{
  shot: CommandOmniboxZoomShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);

  const typeEnd = Math.round(total * 0.36);
  const clickFrame = Math.round(total * 0.46);
  const chars = Math.round(
    interpolate(frame, [2, typeEnd], [0, shot.typedQuery.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const cardText = tokens.fg;

  const inner = (
    <div style={{ width: 1320, display: 'flex', flexDirection: 'column', gap: 22 }}>
      {shot.kicker && (
        <div style={{ textAlign: 'center', fontFamily: tokens.fontMono, fontSize: 15, fontWeight: 800, color: tokens.accent, letterSpacing: '0.14em' }}>
          {shot.kicker}
        </div>
      )}

      {/* Giant Omnibox Pill */}
      <div
        style={{
          padding: '22px 26px 22px 42px',
          borderRadius: 999,
          background: tokens.cardBg,
          border: `2.5px solid ${frame >= clickFrame ? tokens.accent : 'rgba(148,163,184,0.32)'}`,
          boxShadow: tokens.cardShadow,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backdropFilter: 'blur(24px)',
        }}
      >
        <span style={{ fontFamily: tokens.fontBody, fontSize: 34, fontWeight: 650, color: cardText }}>
          🔍 {shot.typedQuery.slice(0, chars)}
        </span>

        <div
          style={{
            position: 'relative',
            padding: '18px 40px',
            borderRadius: 999,
            background: tokens.accent,
            color: '#FFFFFF',
            fontFamily: tokens.fontBody,
            fontSize: 26,
            fontWeight: 800,
            boxShadow: `0 16px 44px ${tokens.accent}66`,
          }}
        >
          ✦ {shot.buttonLabel}
          <AnchoredCursor
            moveStartFrame={Math.max(2, clickFrame - 15)}
            moveEndFrame={Math.max(4, clickFrame - 2)}
            clickFrame={clickFrame}
            fromOffsetX={150}
            fromOffsetY={110}
            rippleColor="#FFFFFF"
          />
        </div>
      </div>

      {/* Instant Autocomplete Results */}
      {frame >= clickFrame + 2 && (
        <div
          style={{
            padding: '22px 28px',
            borderRadius: 28,
            background: tokens.cardBg,
            border: tokens.cardBorder,
            boxShadow: tokens.cardShadow,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {shot.results.slice(0, 3).map((r, idx) => {
            const rPop = spring({
              frame: Math.max(0, frame - (clickFrame + 2 + idx * 4)),
              fps,
              config: { damping: 16, stiffness: 220 },
            });
            return (
              <div
                key={r.title}
                style={{
                  padding: '16px 22px',
                  borderRadius: 16,
                  background: idx === 0 ? `${tokens.accent}1A` : 'transparent',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  opacity: rPop,
                }}
              >
                <span style={{ fontFamily: tokens.fontBody, fontSize: 24, fontWeight: 700, color: cardText }}>
                  {r.title}
                </span>
                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: `${tokens.accentSecondary}24`,
                    color: tokens.accentSecondary,
                    fontFamily: tokens.fontMono,
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {r.badge}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  if (shot.punchZoomOut ?? true) {
    return (
      <PortalZoomOut
        startFrame={Math.max(clickFrame + 14, total - 12)}
        endFrame={total}
        maxScale={3.4}
        origin="78% 42%"
      >
        {inner}
      </PortalZoomOut>
    );
  }
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {inner}
    </div>
  );
};

/**
 * 20. GLOBAL NETWORK GLOBE (`global-network-globe`)
 * Benchmark ref: Cleomo 5SIM S06 ("180+ countries" + dotted 3D sphere & region beacons).
 */
export const GlobalNetworkGlobeBrick: React.FC<{
  shot: GlobalNetworkGlobeShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const total = Math.max(45, shot.durationFrames);
  const rot = frame * 0.024;
  const r = 250;

  // Procedural 3D orthographic spherical dot projection
  const dots: Array<{ x: number; y: number; z: number }> = [];
  for (let lat = -70; lat <= 70; lat += 20) {
    const phi = (lat * Math.PI) / 180;
    for (let lon = 0; lon < 360; lon += 20) {
      const theta = (lon * Math.PI) / 180 + rot;
      const x = r * Math.cos(phi) * Math.sin(theta);
      const y = r * Math.sin(phi);
      const z = Math.cos(phi) * Math.cos(theta);
      if (z > -0.15) {
        dots.push({ x, y, z });
      }
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={7} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.035} totalFrames={total}>
        <div
          style={{
            width: 1580,
            display: 'grid',
            gridTemplateColumns: '0.95fr 1.05fr',
            alignItems: 'center',
            gap: 48,
          }}
        >
          {/* Left Giant Scale Stat */}
          <div>
            <div
              style={{
                fontFamily: tokens.fontBody,
                fontSize: 152,
                fontWeight: 900,
                letterSpacing: '-0.055em',
                lineHeight: 0.95,
                color: tokens.fg,
              }}
            >
              {shot.giantStat}
            </div>
            <div
              style={{
                fontFamily: tokens.fontBody,
                fontSize: 54,
                fontWeight: 800,
                color: tokens.accent,
                marginTop: 8,
              }}
            >
              {shot.unitHeadline}
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 28,
                padding: '12px 24px',
                borderRadius: 999,
                background: 'rgba(16,185,129,0.16)',
                border: '1.5px solid #10B981',
                fontFamily: tokens.fontMono,
                fontSize: 16,
                fontWeight: 800,
                color: '#10B981',
              }}
            >
              ● {shot.statusPill}
            </div>
          </div>

          {/* Right Procedural 3D Dotted Globe + Region Beacons */}
          <div style={{ position: 'relative', height: 620, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="-320 -320 640 640" style={{ width: 600, height: 600 }}>
              <circle
                cx={0}
                cy={0}
                r={r}
                fill={tokens.isDark ? 'rgba(15,23,42,0.55)' : 'rgba(37,99,235,0.08)'}
                stroke={tokens.accent}
                strokeOpacity={0.45}
                strokeWidth={2}
              />
              {dots.map((d, idx) => (
                <circle
                  key={idx}
                  cx={d.x}
                  cy={d.y}
                  r={d.z > 0.5 ? 4.2 : 2.6}
                  fill={idx % 9 === 0 ? tokens.accentSecondary : tokens.accent}
                  fillOpacity={Math.max(0.22, d.z)}
                />
              ))}
            </svg>

            {shot.beacons.slice(0, 4).map((b, idx) => {
              const pos = [
                { left: 30, top: 90 },
                { right: 20, top: 130 },
                { left: 50, bottom: 90 },
                { right: 40, bottom: 80 },
              ][idx];
              return (
                <div
                  key={b}
                  style={{
                    position: 'absolute',
                    ...pos,
                    padding: '10px 18px',
                    borderRadius: 999,
                    background: tokens.cardBg,
                    border: tokens.cardBorder,
                    boxShadow: tokens.cardShadow,
                    fontFamily: tokens.fontMono,
                    fontSize: 15,
                    fontWeight: 800,
                    color: tokens.fg,
                  }}
                >
                  🌐 {b}
                </div>
              );
            })}
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 21. CODE DIFF SPLIT (`code-diff-split`)
 * Benchmark ref: Flash Motion AI Coding Assistant (Split Red Legacy vs Emerald SDK Drop-In).
 */
export const CodeDiffSplitBrick: React.FC<{
  shot: CodeDiffSplitShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const pop = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 210 } });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={8} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.03} totalFrames={total}>
        <div style={{ width: 1620, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 800, color: tokens.accent, letterSpacing: '0.12em' }}>
                {shot.kicker} · {shot.fileName}
              </div>
              <div style={{ fontFamily: tokens.fontBody, fontSize: 50, fontWeight: 840, color: tokens.fg, letterSpacing: '-0.035em', marginTop: 4 }}>
                {shot.headline}
              </div>
            </div>
            <span
              style={{
                padding: '10px 22px',
                borderRadius: 999,
                background: '#10B981',
                color: '#052E16',
                fontFamily: tokens.fontMono,
                fontSize: 16,
                fontWeight: 900,
              }}
            >
              {shot.impactBadge}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
            {/* Before Red Diff */}
            <ReadingCard
              tilt={{ axis: 'x', enterDeg: 8 }}
              style={{
                padding: '28px 32px',
                borderRadius: 22,
                background: '#141115',
                border: '1.5px solid rgba(239,68,68,0.42)',
              }}
            >
              <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 800, color: '#F87171', marginBottom: 16 }}>
                − {shot.beforeTitle}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {shot.beforeLines.map((ln, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 8,
                      background: 'rgba(239,68,68,0.12)',
                      fontFamily: tokens.fontMono,
                      fontSize: 18,
                      color: '#FCA5A5',
                    }}
                  >
                    - {ln}
                  </div>
                ))}
              </div>
            </ReadingCard>

            {/* After Emerald Diff */}
            <ReadingCard
              tilt={{ axis: 'x', enterDeg: 8 }}
              delayFrames={6}
              style={{
                padding: '28px 32px',
                borderRadius: 22,
                background: '#0D1714',
                border: '2px solid #10B981',
                boxShadow: '0 28px 80px rgba(16,185,129,0.22)',
                transform: `scale(${interpolate(pop, [0, 1], [0.95, 1.01]).toFixed(4)})`,
              }}
            >
              <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 800, color: '#34D399', marginBottom: 16 }}>
                + {shot.afterTitle}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {shot.afterLines.map((ln, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      background: 'rgba(16,185,129,0.15)',
                      fontFamily: tokens.fontMono,
                      fontSize: 19,
                      fontWeight: 700,
                      color: '#ECFDF5',
                    }}
                  >
                    + {ln}
                  </div>
                ))}
              </div>
            </ReadingCard>
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 22. CROSS-DEVICE TRIO (`cross-device-trio`)
 * Benchmark ref: ObiN Studio Atelico S10 ("Runs on anything") & Heygrow.
 * Synchronized Desktop Display + Handheld/Tablet + Smartphone frames pulsing in lockstep.
 */
export const CrossDeviceTrioBrick: React.FC<{
  shot: CrossDeviceTrioShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const cardText = tokens.fg;

  const sizes = [
    { w: 660, h: 420, radius: 22 },
    { w: 470, h: 310, radius: 34 },
    { w: 280, h: 410, radius: 38 },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={8} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.03} totalFrames={total}>
        <div style={{ width: 1640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
          <div style={{ textAlign: 'center' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '8px 22px',
                borderRadius: 999,
                background: tokens.accent,
                color: '#FFFFFF',
                fontFamily: tokens.fontMono,
                fontSize: 15,
                fontWeight: 800,
                marginBottom: 14,
              }}
            >
              {shot.statusPill}
            </span>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 58, fontWeight: 850, color: tokens.fg, letterSpacing: '-0.035em' }}>
              {shot.headline}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 32 }}>
            {shot.devices.map((dev, idx) => {
              const sz = sizes[idx];
              const pop = spring({
                frame: Math.max(0, frame - idx * 6),
                fps,
                config: { damping: 15, stiffness: 200 },
              });
              return (
                <div
                  key={dev.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    opacity: pop,
                    transform: `translateY(${interpolate(pop, [0, 1], [40, 0]).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      width: sz.w,
                      height: sz.h,
                      borderRadius: sz.radius,
                      overflow: 'hidden',
                      background: tokens.cardBg,
                      border: `4px solid ${tokens.isDark ? '#3F3F46' : '#181715'}`,
                      boxShadow: tokens.cardShadow,
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {shot.screenSrc ? (
                      <Img
                        src={staticFile(shot.screenSrc)}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', padding: 24 }}>
                        <div style={{ fontFamily: tokens.fontMono, fontSize: 15, color: tokens.accent, fontWeight: 800 }}>
                          ● SYNCED
                        </div>
                        <div style={{ fontFamily: tokens.fontBody, fontSize: 32, fontWeight: 840, color: cardText, marginTop: 8 }}>
                          {dev.label}
                        </div>
                      </div>
                    )}
                  </div>
                  <div style={{ fontFamily: tokens.fontMono, fontSize: 16, fontWeight: 800, color: tokens.fg }}>
                    {dev.label} · <span style={{ color: tokens.accent }}>{dev.metric}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};
