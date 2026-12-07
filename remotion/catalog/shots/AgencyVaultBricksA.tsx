import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnchoredCursor } from '../../shared/AnchoredCursor';
import { ReadingCard, SharedStage3D } from '../../shared/Stage3D';
import type {
  CatalogBrandSpec,
  ChaosBubbleAgitationShot,
  ChatDialogueFlowShot,
  HubSpokeEcosystemShot,
  KineticSlotDrumShot,
  MobileSplitStepperShot,
  Stacked3DCascadeShot,
} from '../schema';
import type { VisualDesignTokens } from '../themes';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * 11. CHAOS BUBBLE AGITATION (`chaos-bubble-agitation`)
 * Benchmark ref: Solair Workly S01 ("Where's the latest file? / Did anyone fix this yet?") — 146 vault shots.
 * Tilted problem pills pop in with spring physics, wobble with tension, then converge cleanly.
 */
export const ChaosBubbleAgitationBrick: React.FC<{
  shot: ChaosBubbleAgitationShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);

  const offsets = [
    { x: -420, y: -165, tilt: -6 },
    { x: 410, y: -155, tilt: 5 },
    { x: 0, y: -255, tilt: -2 },
    { x: -430, y: 185, tilt: 5 },
    { x: 410, y: 180, tilt: -4 },
    { x: 0, y: 265, tilt: 3 },
  ];

  const resolveStart = Math.round(total * 0.76);
  const collapse = interpolate(frame, [resolveStart, total - 4], [1, 0.88], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          position: 'relative',
          width: 1680,
          height: 860,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${collapse.toFixed(4)})`,
        }}
      >
        {/* Central headline */}
        <div style={{ zIndex: 10, textAlign: 'center', maxWidth: 980, pointerEvents: 'none' }}>
          {shot.kicker && (
            <div
              style={{
                fontFamily: tokens.fontMono,
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: tokens.accent,
                marginBottom: 10,
              }}
            >
              {shot.kicker}
            </div>
          )}
          <div
            style={{
              fontFamily: tokens.fontBody,
              fontSize: 64,
              fontWeight: 860,
              letterSpacing: '-0.04em',
              lineHeight: 1.06,
              color: tokens.fg,
              padding: '16px 32px',
              borderRadius: 24,
              background: tokens.isDark ? 'rgba(9,9,11,0.72)' : 'rgba(255,255,255,0.82)',
              backdropFilter: 'blur(14px)',
            }}
          >
            {shot.headline}
          </div>
        </div>

        {/* Scattered bouncy chaos pills */}
        {shot.bubbles.slice(0, 6).map((b, idx) => {
          const slot = offsets[idx % offsets.length];
          const pop = spring({
            frame: Math.max(0, frame - idx * 5),
            fps,
            config: { damping: 12, stiffness: 210, mass: 0.75 },
          });
          const wobble = Math.sin(frame * 0.22 + idx * 1.4) * 2.2;
          const tilt = (b.tiltDeg ?? slot.tilt) + wobble;

          const isAccent = b.tone === 'accent' || (b.tone === undefined && idx % 2 === 0);
          const isDanger = b.tone === 'danger';
          const pillBg = isDanger
            ? '#EF4444'
            : isAccent
              ? tokens.accent
              : tokens.cardBg;
          const pillFg = isDanger || isAccent ? '#FFFFFF' : tokens.fg;

          return (
            <div
              key={`${b.text}-${idx}`}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${(slot.x * pop).toFixed(1)}px), calc(-50% + ${(slot.y * pop).toFixed(1)}px)) rotate(${tilt.toFixed(2)}deg) scale(${pop.toFixed(4)})`,
                padding: '22px 38px',
                borderRadius: 999,
                background: pillBg,
                color: pillFg,
                border: isAccent || isDanger ? 'none' : tokens.cardBorder,
                boxShadow: tokens.cardShadow,
                fontFamily: tokens.fontBody,
                fontSize: 30,
                fontWeight: 760,
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
                opacity: pop,
              }}
            >
              {b.text}
            </div>
          );
        })}

        {shot.resolveBadge && frame >= resolveStart - 6 && (
          <div
            style={{
              position: 'absolute',
              bottom: 34,
              zIndex: 20,
              padding: '12px 28px',
              borderRadius: 999,
              background: tokens.accentSecondary,
              color: '#FFFFFF',
              fontFamily: tokens.fontMono,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            {shot.resolveBadge}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 12. STACKED 3D CASCADE (`stacked-3d-cascade`)
 * Benchmark ref: Zelios Doks.ai S02 (476 vault occurrences — #1 most frequent SaaS pattern!).
 * Top search/context pill + 3 layered Z-space cards cascading forward with neon rim highlights.
 */
export const Stacked3DCascadeBrick: React.FC<{
  shot: Stacked3DCascadeShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const cards = shot.cards.slice(0, 3);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D
        enterTiltXDeg={11}
        settleTiltXDeg={0}
        scaleStart={0.94}
        scaleEnd={1.035}
        totalFrames={total}
      >
        <div style={{ width: 1380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 38 }}>
          {/* Top Search / Omnibox Pill */}
          {shot.topPillQuery && (
            <div
              style={{
                width: 880,
                padding: '16px 22px 16px 30px',
                borderRadius: 999,
                background: tokens.cardBg,
                border: tokens.cardBorder,
                boxShadow: tokens.cardShadow,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backdropFilter: 'blur(20px)',
              }}
            >
              <span style={{ fontFamily: tokens.fontBody, fontSize: 23, color: tokens.muted, fontWeight: 560 }}>
                🔍 {shot.topPillQuery}
              </span>
              {shot.topPillBadge && (
                <span
                  style={{
                    padding: '10px 24px',
                    borderRadius: 999,
                    background: tokens.accent,
                    color: '#FFFFFF',
                    fontFamily: tokens.fontBody,
                    fontSize: 18,
                    fontWeight: 780,
                  }}
                >
                  ✦ {shot.topPillBadge}
                </span>
              )}
            </div>
          )}

          {/* 3-Layer Z-Space Card Stack */}
          <div style={{ position: 'relative', width: 1220, height: 540 }}>
            {cards.map((c, idx) => {
              // Render back-to-front: idx 0 is back, last idx is hero front card
              const depthFromFront = cards.length - 1 - idx;
              const pop = spring({
                frame: Math.max(0, frame - idx * 8),
                fps,
                config: { damping: 15, stiffness: 190 },
              });
              const targetY = depthFromFront * -54;
              const targetScale = 1 - depthFromFront * 0.065;
              const isFront = depthFromFront === 0;
              const cardTextColor = tokens.fg;

              return (
                <div
                  key={`${c.title}-${idx}`}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: 110,
                    width: 1120,
                    padding: '38px 46px',
                    borderRadius: tokens.cardRadius,
                    background:
                      depthFromFront === 2
                        ? tokens.isDark
                          ? '#0E3338'
                          : '#DBEAFE'
                        : depthFromFront === 1
                          ? tokens.isDark
                            ? '#134E4A'
                            : '#BFDBFE'
                          : tokens.cardBg,
                    border: isFront ? `2px solid ${tokens.accent}` : tokens.cardBorder,
                    boxShadow: isFront ? tokens.cardShadow : '0 16px 40px rgba(0,0,0,0.22)',
                    backdropFilter: 'blur(22px)',
                    transform: `translate(-50%, ${interpolate(pop, [0, 1], [120, targetY]).toFixed(1)}px) scale(${(
                      interpolate(pop, [0, 1], [0.86, targetScale])
                    ).toFixed(4)})`,
                    opacity: pop,
                    zIndex: idx + 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <span
                      style={{
                        padding: '6px 16px',
                        borderRadius: 999,
                        background: `${tokens.accent}24`,
                        color: tokens.accent,
                        fontFamily: tokens.fontMono,
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      {c.badge}
                    </span>
                    <span style={{ fontFamily: tokens.fontMono, fontSize: 13, color: tokens.muted }}>
                      LAYER 0{idx + 1}
                    </span>
                  </div>

                  <div
                    style={{
                      fontFamily: tokens.fontBody,
                      fontSize: 42,
                      fontWeight: 820,
                      letterSpacing: '-0.03em',
                      color: cardTextColor,
                    }}
                  >
                    {c.title}
                  </div>
                  <div
                    style={{
                      fontFamily: tokens.fontBody,
                      fontSize: 23,
                      color: tokens.muted,
                      marginTop: 10,
                      lineHeight: 1.4,
                    }}
                  >
                    {c.subtitle}
                  </div>

                  {isFront && c.codeOrDetail && (
                    <div
                      style={{
                        marginTop: 22,
                        padding: '16px 22px',
                        borderRadius: 14,
                        background: tokens.isDark ? 'rgba(0,0,0,0.38)' : 'rgba(15,23,42,0.05)',
                        fontFamily: tokens.fontMono,
                        fontSize: 19,
                        color: tokens.accent,
                      }}
                    >
                      {c.codeOrDetail}
                    </div>
                  )}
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
 * 13. CHAT DIALOGUE FLOW (`chat-dialogue-flow`)
 * Benchmark ref: Zelios Doks.ai S04 & ObiN Atelico S12 (voice waveform + structured AI reply).
 */
export const ChatDialogueFlowBrick: React.FC<{
  shot: ChatDialogueFlowShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const cardText = tokens.fg;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={8} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.03} totalFrames={total}>
        <div style={{ width: 1380, display: 'flex', flexDirection: 'column', gap: 24 }}>
          {shot.headline && (
            <div style={{ marginBottom: 6 }}>
              {shot.kicker && (
                <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 800, color: tokens.accent, letterSpacing: '0.12em' }}>
                  {shot.kicker}
                </div>
              )}
              <div style={{ fontFamily: tokens.fontBody, fontSize: 48, fontWeight: 820, color: tokens.fg, letterSpacing: '-0.03em' }}>
                {shot.headline}
              </div>
            </div>
          )}

          {shot.messages.slice(0, 3).map((m, idx) => {
            const isAi = m.sender === 'ai';
            const pop = spring({
              frame: Math.max(0, frame - idx * 14),
              fps,
              config: { damping: 16, stiffness: 200 },
            });

            return (
              <div
                key={`${m.name}-${idx}`}
                style={{
                  alignSelf: isAi ? 'flex-end' : 'flex-start',
                  width: isAi ? '82%' : '68%',
                  display: 'flex',
                  gap: 18,
                  flexDirection: isAi ? 'row-reverse' : 'row',
                  opacity: pop,
                  transform: `translateY(${interpolate(pop, [0, 1], [28, 0]).toFixed(1)}px)`,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius:
                      tokens.craftFamily === 'editorial-print' || tokens.preset === 'handdrawn-ink-sketch'
                        ? 10
                        : '50%',
                    background: isAi ? tokens.accent : tokens.cardBg,
                    border: tokens.cardBorder,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: tokens.fontMono,
                    fontSize: 17,
                    fontWeight: 800,
                    color: isAi ? '#FFFFFF' : cardText,
                    flexShrink: 0,
                  }}
                >
                  {isAi ? 'AI' : m.name.slice(0, 2).toUpperCase()}
                </div>

                <div
                  style={{
                    flex: 1,
                    padding: '24px 30px',
                    borderRadius: tokens.cardRadius,
                    background: tokens.cardBg,
                    border: isAi ? `2px solid ${tokens.accent}` : tokens.cardBorder,
                    boxShadow: tokens.cardShadow,
                    backdropFilter: 'blur(18px)',
                  }}
                >
                  <div style={{ fontFamily: tokens.fontMono, fontSize: 13, fontWeight: 700, color: tokens.muted, marginBottom: 8 }}>
                    {m.name}
                  </div>
                  <div style={{ fontFamily: tokens.fontBody, fontSize: 25, fontWeight: 620, color: cardText, lineHeight: 1.38 }}>
                    {m.text}
                  </div>
                  {m.codeSnippet && (
                    <div
                      style={{
                        marginTop: 14,
                        padding: '12px 18px',
                        borderRadius: 10,
                        background: tokens.isDark ? 'rgba(0,0,0,0.42)' : 'rgba(15,23,42,0.06)',
                        fontFamily: tokens.fontMono,
                        fontSize: 18,
                        color: tokens.accent,
                      }}
                    >
                      {m.codeSnippet}
                    </div>
                  )}
                  {m.showWaveform && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 16, height: 24 }}>
                      {Array.from({ length: 22 }, (_, b) => {
                        const bh = 4 + Math.abs(Math.sin(frame * 0.35 + b * 0.7)) * 18;
                        return (
                          <span
                            key={b}
                            style={{ width: 4, height: bh, borderRadius: 2, background: tokens.accent }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 14. HUB-AND-SPOKE ECOSYSTEM (`hub-spoke-ecosystem`)
 * Benchmark ref: Cleomo 5SIM S03 & Zelios Doks.ai S06 ("Connect any source").
 * Central glowing brand hub + SVG circuit traces with animated signal pulses to 4–6 satellite nodes.
 */
export const HubSpokeEcosystemBrick: React.FC<{
  shot: HubSpokeEcosystemShot;
  tokens: VisualDesignTokens;
  brand: CatalogBrandSpec;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const nodes = shot.nodes.slice(0, 6);

  const slots = [
    { x: 260, y: 270 },
    { x: 260, y: 500 },
    { x: 260, y: 730 },
    { x: 1660, y: 270 },
    { x: 1660, y: 500 },
    { x: 1660, y: 730 },
  ];
  const cx = 960;
  const cy = 500;
  const cardText = tokens.fg;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={9} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.03} totalFrames={total}>
        <div style={{ position: 'relative', width: 1920, height: 1000 }}>
          {/* Header */}
          <div style={{ position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center' }}>
            <div style={{ fontFamily: tokens.fontMono, fontSize: 15, fontWeight: 800, color: tokens.accent, letterSpacing: '0.14em' }}>
              {shot.kicker}
            </div>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 54, fontWeight: 840, color: tokens.fg, letterSpacing: '-0.035em', marginTop: 6 }}>
              {shot.headline}
            </div>
          </div>

          {/* SVG Circuit Connector Traces + Traveling Pulses */}
          <svg viewBox="0 0 1920 1000" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            {nodes.map((_, idx) => {
              const pt = slots[idx];
              const midX = idx < 3 ? 610 : 1310;
              const d = `M ${pt.x} ${pt.y} L ${midX} ${pt.y} L ${midX} ${cy} L ${cx} ${cy}`;
              const pulseT = ((frame * 0.032 + idx * 0.17) % 1);
              const px = pt.x + (cx - pt.x) * pulseT;
              const py = pt.y + (cy - pt.y) * Math.pow(pulseT, 1.4);
              return (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke={tokens.accent}
                    strokeOpacity={0.38}
                    strokeWidth={2.5}
                    strokeDasharray="8 8"
                  />
                  <circle cx={px} cy={py} r={6} fill={tokens.accentSecondary} />
                </g>
              );
            })}
          </svg>

          {/* Central Brand Hub */}
          <div
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              transform: `translate(-50%, -50%) scale(${(1 + Math.sin(frame * 0.14) * 0.035).toFixed(4)})`,
              width: 300,
              height: 190,
              borderRadius: 34,
              background: tokens.accent,
              color: '#FFFFFF',
              boxShadow: `0 30px 90px ${tokens.accent}77`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              zIndex: 10,
            }}
          >
            <div style={{ fontFamily: tokens.fontMono, fontSize: 13, fontWeight: 800, opacity: 0.86 }}>
              UNIFIED HUB
            </div>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 40, fontWeight: 880, letterSpacing: '-0.03em' }}>
              {shot.hubTitle}
            </div>
          </div>

          {/* Satellite Nodes */}
          {nodes.map((n, idx) => {
            const pt = slots[idx];
            const pop = spring({
              frame: Math.max(0, frame - idx * 4),
              fps,
              config: { damping: 15, stiffness: 210 },
            });
            return (
              <div
                key={`${n.label}-${idx}`}
                style={{
                  position: 'absolute',
                  left: pt.x,
                  top: pt.y,
                  transform: `translate(-50%, -50%) scale(${pop.toFixed(4)})`,
                  width: 310,
                  padding: '20px 26px',
                  borderRadius: tokens.cardRadius,
                  background: tokens.cardBg,
                  border: tokens.cardBorder,
                  boxShadow: tokens.cardShadow,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: pop,
                }}
              >
                <span style={{ fontFamily: tokens.fontBody, fontSize: 24, fontWeight: 760, color: cardText }}>
                  {n.label}
                </span>
                {n.tag && (
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      background: `${tokens.accent}22`,
                      color: tokens.accent,
                      fontFamily: tokens.fontMono,
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {n.tag}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 15. MOBILE SPLIT STEPPER (`mobile-split-stepper`)
 * Benchmark ref: Cleomo 5SIM S04–S05 & Solair Workly S05 (75 vault shots).
 * Left 3D iPhone bezel with interactive row click + floating verification toast; Right numbered checkmark steps.
 */
export const MobileSplitStepperBrick: React.FC<{
  shot: MobileSplitStepperShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(48, shot.durationFrames);
  const clickFrame = Math.round(total * 0.42);
  const toastPop = spring({
    frame: Math.max(0, frame - (clickFrame + 4)),
    fps,
    config: { damping: 14, stiffness: 210 },
  });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SharedStage3D enterTiltXDeg={8} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.03} totalFrames={total}>
        <div
          style={{
            width: 1580,
            display: 'grid',
            gridTemplateColumns: '0.92fr 1.08fr',
            gap: 56,
            alignItems: 'center',
          }}
        >
          {/* Left: 3D Handset Bezel */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <ReadingCard
              tilt={{ axis: 'y', enterDeg: 12 }}
              style={{
                width: 470,
                padding: '26px 24px 32px',
                borderRadius: 46,
                background: '#FFFFFF',
                border: '8px solid #18181B',
                boxShadow: '0 40px 100px rgba(0,0,0,0.42)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              {/* Dynamic Island pill */}
              <div
                style={{
                  alignSelf: 'center',
                  width: 110,
                  height: 24,
                  borderRadius: 999,
                  background: '#09090B',
                  marginBottom: 8,
                }}
              />
              <div style={{ fontFamily: tokens.fontBody, fontSize: 22, fontWeight: 820, color: '#09090B', padding: '0 8px' }}>
                {shot.phoneHeader}
              </div>

              {shot.phoneRows.slice(0, 4).map((r, idx) => {
                const isTarget = r.active ?? idx === 1;
                const lit = isTarget && frame >= clickFrame;
                return (
                  <div
                    key={r.label}
                    style={{
                      position: 'relative',
                      padding: '18px 20px',
                      borderRadius: 18,
                      background: lit ? `${tokens.accent}18` : '#F4F4F5',
                      border: `2px solid ${lit ? tokens.accent : 'transparent'}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontFamily: tokens.fontBody, fontSize: 20, fontWeight: 720, color: '#09090B' }}>
                      {r.label}
                    </span>
                    <span style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 700, color: tokens.accent }}>
                      {r.meta}
                    </span>
                    {isTarget && (
                      <AnchoredCursor
                        moveStartFrame={Math.max(2, clickFrame - 16)}
                        moveEndFrame={Math.max(4, clickFrame - 2)}
                        clickFrame={clickFrame}
                        fromOffsetX={130}
                        fromOffsetY={110}
                        rippleColor={tokens.accent}
                      />
                    )}
                  </div>
                );
              })}
            </ReadingCard>

            {/* Pop-out Verification Toast */}
            {shot.toastValue && frame >= clickFrame + 2 && (
              <div
                style={{
                  position: 'absolute',
                  right: -24,
                  bottom: 36,
                  padding: '20px 28px',
                  borderRadius: 22,
                  background: '#FFFFFF',
                  border: `2.5px solid ${tokens.accentSecondary}`,
                  boxShadow: '0 28px 70px rgba(0,0,0,0.32)',
                  transform: `scale(${toastPop.toFixed(4)})`,
                  opacity: toastPop,
                  zIndex: 20,
                }}
              >
                <div style={{ fontFamily: tokens.fontMono, fontSize: 13, fontWeight: 800, color: '#059669' }}>
                  ✓ {shot.toastLabel ?? 'INSTANT RESULT'}
                </div>
                <div style={{ fontFamily: tokens.fontMono, fontSize: 36, fontWeight: 900, color: '#09090B', marginTop: 4 }}>
                  {shot.toastValue}
                </div>
              </div>
            )}
          </div>

          {/* Right: Numbered Stepper */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ fontFamily: tokens.fontMono, fontSize: 15, fontWeight: 800, color: tokens.accent, letterSpacing: '0.12em' }}>
              {shot.kicker}
            </div>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 56, fontWeight: 850, color: tokens.fg, letterSpacing: '-0.035em', lineHeight: 1.08 }}>
              {shot.headline}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
              {shot.steps.map((st, idx) => {
                const activeFrame = Math.round((total * 0.65 * idx) / Math.max(1, shot.steps.length));
                const done = frame >= activeFrame + 12;
                return (
                  <div
                    key={st}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                      padding: '18px 24px',
                      borderRadius: 20,
                      background: tokens.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.82)',
                      border: `1.5px solid ${done ? tokens.accent : 'rgba(148,163,184,0.22)'}`,
                    }}
                  >
                    <span
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: done ? tokens.accent : 'rgba(148,163,184,0.25)',
                        color: '#FFFFFF',
                        fontFamily: tokens.fontMono,
                        fontSize: 16,
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {done ? '✓' : idx + 1}
                    </span>
                    <span style={{ fontFamily: tokens.fontBody, fontSize: 28, fontWeight: 740, color: tokens.fg }}>
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 16. KINETIC SLOT DRUM (`kinetic-slot-drum`)
 * Benchmark ref: Flash Motion Appspace S01/S04/S10 (260 vault occurrences).
 * Viewfinder corner crop brackets `[ ... ]` + vertical slot-machine word drum with optical depth blur.
 */
export const KineticSlotDrumBrick: React.FC<{
  shot: KineticSlotDrumShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const total = Math.max(40, shot.durationFrames);
  const words = shot.words.length >= 3 ? shot.words : ['create', 'collaborate', 'connect'];
  const landed = Math.min(words.length - 1, shot.landedIndex ?? Math.floor(words.length / 2));

  const spinEnd = Math.round(total * 0.56);
  const prog = interpolate(frame, [2, spinEnd], [0, landed], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const driftScale = interpolate(frame, [0, total], [0.95, 1.05]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${driftScale.toFixed(4)})`,
      }}
    >
      {shot.leadPrefix && (
        <div
          style={{
            fontFamily: tokens.fontMono,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: tokens.muted,
            marginBottom: 24,
          }}
        >
          {shot.leadPrefix}
        </div>
      )}

      {/* Viewfinder Bracket Frame */}
      <div
        style={{
          position: 'relative',
          padding: '44px 86px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        {/* 4 Corner Viewfinder Brackets */}
        {[
          { left: 0, top: 0, borderTop: `3px solid ${tokens.accent}`, borderLeft: `3px solid ${tokens.accent}` },
          { right: 0, top: 0, borderTop: `3px solid ${tokens.accent}`, borderRight: `3px solid ${tokens.accent}` },
          { left: 0, bottom: 0, borderBottom: `3px solid ${tokens.accent}`, borderLeft: `3px solid ${tokens.accent}` },
          { right: 0, bottom: 0, borderBottom: `3px solid ${tokens.accent}`, borderRight: `3px solid ${tokens.accent}` },
        ].map((st, i) => (
          <span key={i} style={{ position: 'absolute', width: 28, height: 28, ...st }} />
        ))}

        {words.map((w, idx) => {
          const dist = Math.abs(idx - prog);
          const isCenter = dist < 0.35;
          const blurPx = Math.min(10, dist * 5.5);
          const alpha = Math.max(0.18, 1 - dist * 0.52);
          const scale = Math.max(0.72, 1.08 - dist * 0.22);

          return (
            <div
              key={`${w}-${idx}`}
              style={{
                fontFamily: tokens.fontBody,
                fontSize: 96,
                fontWeight: isCenter ? 880 : 650,
                letterSpacing: '-0.045em',
                lineHeight: 1.05,
                color: isCenter ? tokens.accent : tokens.fg,
                opacity: alpha,
                transform: `scale(${scale.toFixed(4)})`,
                filter: blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
              }}
            >
              {w}
            </div>
          );
        })}
      </div>

      {shot.caption && (
        <div
          style={{
            marginTop: 28,
            fontFamily: tokens.fontBody,
            fontSize: 26,
            fontWeight: 620,
            color: tokens.muted,
          }}
        >
          ✦ {shot.caption}
        </div>
      )}
    </div>
  );
};
