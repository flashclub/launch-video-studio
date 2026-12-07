import React from 'react';
import {
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ReadingCard, SharedStage3D } from '../../shared/Stage3D';
import type {
  BauhausNumeralSlamShot,
  CollabCanvasCursorsShot,
  IsometricDioramaPipelineShot,
  LivingDocChecklistShot,
  SpatialArCalloutsShot,
  SplitSliderWipeShot,
} from '../schema';
import type { VisualDesignTokens } from '../themes';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

function resolveAssetSrc(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
    return src;
  }
  return staticFile(src);
}

/* ============================================================================
 * 23. ISOMETRIC DIORAMA PIPELINE (`isometric-diorama-pipeline`)
 * Distilled from full 255-video corpus (#155, #181, #210, #222):
 * True 3D isometric spatial stage where modular architectural plinths extrude
 * sequentially with glowing data packets gliding along orthogonal rails.
 * ========================================================================== */
export const IsometricDioramaPipelineBrick: React.FC<{
  shot: IsometricDioramaPipelineShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const nodes = shot.nodes.slice(0, 4);

  const stageRise = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });

  const pulsePos = (frame * 2.4) % 100;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '56px 84px',
      }}
    >
      {/* Top Camera-Facing Architectural Header */}
      <div style={{ textAlign: 'center', marginBottom: 38, zIndex: 10 }}>
        <div
          style={{
            fontFamily: tokens.fontMono,
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.16em',
            color: tokens.accent,
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          {shot.kicker}
        </div>
        <div
          style={{
            fontFamily: tokens.fontDisplay,
            fontSize: 52,
            fontWeight: 820,
            color: tokens.fg,
            letterSpacing: '-0.03em',
          }}
        >
          {shot.headline}
        </div>
      </div>

      {/* Isometric 3D Spatial Plinth Platform */}
      <div
        style={{
          position: 'relative',
          width: 1480,
          height: 560,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1600,
        }}
      >
        {/* Tilted Isometric Base Plate */}
        <div
          style={{
            position: 'absolute',
            width: 1180,
            height: 430,
            borderRadius: 34,
            background: tokens.isDark
              ? 'linear-gradient(135deg, rgba(15,32,48,0.88) 0%, rgba(7,16,28,0.92) 100%)'
              : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(241,245,249,0.95) 100%)',
            border: `2px solid ${tokens.accent}55`,
            boxShadow: tokens.isDark
              ? `0 44px 96px rgba(0,0,0,0.75), 0 14px 0 ${tokens.accent}28`
              : `0 36px 80px rgba(15,23,42,0.14), 0 14px 0 ${tokens.accent}22`,
            transform: `rotateX(52deg) rotateZ(-14deg) scale(${interpolate(stageRise, [0, 1], [0.88, 1]).toFixed(3)})`,
          }}
        >
          {/* Glowing Signal Rail Across Base Plate */}
          <div
            style={{
              position: 'absolute',
              left: 90,
              right: 90,
              top: '50%',
              height: 4,
              borderRadius: 4,
              background: `${tokens.accent}2E`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: `${pulsePos.toFixed(1)}%`,
                top: -4,
                width: 48,
                height: 12,
                borderRadius: 999,
                background: tokens.accent,
                boxShadow: `0 0 22px ${tokens.accent}`,
              }}
            />
          </div>
        </div>

        {/* Upright Distortion-Free Plinth Cards Anchored Across the Isometric Deck */}
        <div
          style={{
            position: 'relative',
            zIndex: 5,
            width: '100%',
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, nodes.length)}, 1fr)`,
            gap: 28,
            padding: '0 44px',
          }}
        >
          {nodes.map((nd, idx) => {
            const pop = spring({
              frame: frame - idx * 6,
              fps,
              config: { damping: 15, stiffness: 185, mass: 0.8 },
            });
            const bob = Math.sin(frame * 0.1 + idx * 1.3) * 5;
            const isCore = nd.tier === 'core' || idx === Math.floor(nodes.length / 2);

            return (
              <div
                key={idx}
                style={{
                  transform: `translateY(${(interpolate(pop, [0, 1], [70, 0]) + bob - idx * 10).toFixed(1)}px)`,
                  opacity: pop,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    padding: '24px 24px',
                    borderRadius: tokens.cardRadius,
                    background: tokens.cardBg,
                    border: isCore ? `2px solid ${tokens.accent}` : tokens.cardBorder,
                    boxShadow: tokens.cardShadow,
                    position: 'relative',
                  }}
                >
                  {nd.badge && (
                    <div
                      style={{
                        display: 'inline-block',
                        padding: '4px 11px',
                        borderRadius: 999,
                        background: `${tokens.accent}22`,
                        color: tokens.accent,
                        fontFamily: tokens.fontMono,
                        fontSize: 11,
                        fontWeight: 800,
                        marginBottom: 12,
                      }}
                    >
                      {nd.badge}
                    </div>
                  )}
                  <div
                    style={{
                      fontFamily: tokens.fontDisplay,
                      fontSize: 23,
                      fontWeight: 780,
                      color: tokens.fg,
                      marginBottom: 8,
                    }}
                  >
                    {nd.title}
                  </div>
                  <div
                    style={{
                      fontFamily: tokens.fontBody,
                      fontSize: 15,
                      lineHeight: 1.45,
                      color: tokens.muted,
                    }}
                  >
                    {nd.subtitle}
                  </div>
                </div>

                {/* Vertical Laser Pedestal Pin Connecting Card to Isometric Deck */}
                <div
                  style={{
                    width: 2.5,
                    height: 44,
                    background: `linear-gradient(180deg, ${tokens.accent} 0%, transparent 100%)`,
                  }}
                />
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: tokens.accent,
                    boxShadow: `0 0 18px ${tokens.accent}`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {shot.throughputBadge && (
        <div
          style={{
            marginTop: 12,
            padding: '10px 22px',
            borderRadius: 999,
            background: `${tokens.accent}1C`,
            border: `1.5px solid ${tokens.accent}66`,
            fontFamily: tokens.fontMono,
            fontSize: 14,
            fontWeight: 800,
            color: tokens.accent,
          }}
        >
          {shot.throughputBadge}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 24. MULTIPLAYER / MULTI-AGENT COLLAB CANVAS (`collab-canvas-cursors`)
 * Distilled from full 255-video corpus (#188, #104, #218):
 * Infinite dot-grid workspace with bezier links and named real-time cursors.
 * ========================================================================== */
export const CollabCanvasCursorsBrick: React.FC<{
  shot: CollabCanvasCursorsShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const cards = shot.cards.slice(0, 3);

  const cardAnchors = [
    { x: 260, y: 470 },
    { x: 780, y: 390 },
    { x: 1290, y: 495 },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 68, left: 96, right: 96 }}>
        <div
          style={{
            fontFamily: tokens.fontMono,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: '0.15em',
            color: tokens.accent,
            marginBottom: 10,
          }}
        >
          {shot.kicker}
        </div>
        <div
          style={{
            fontFamily: tokens.fontDisplay,
            fontSize: 50,
            fontWeight: 820,
            color: tokens.fg,
            letterSpacing: '-0.03em',
          }}
        >
          {shot.headline}
        </div>
      </div>

      {/* Bezier Connector Threads Between Workspace Cards */}
      <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <path
          d="M 590 520 C 670 520, 690 450, 780 450"
          fill="none"
          stroke={tokens.accent}
          strokeWidth="2.5"
          strokeDasharray="8 8"
          strokeDashoffset={-frame * 1.8}
          opacity={0.7}
        />
        <path
          d="M 1120 455 C 1200 455, 1210 545, 1290 545"
          fill="none"
          stroke={tokens.accentSecondary}
          strokeWidth="2.5"
          strokeDasharray="8 8"
          strokeDashoffset={-frame * 1.8}
          opacity={0.7}
        />
      </svg>

      {/* Canvas Cards */}
      {cards.map((c, idx) => {
        const anchor = cardAnchors[idx] ?? cardAnchors[0];
        const enter = spring({
          frame: frame - idx * 5,
          fps,
          config: { damping: 16, stiffness: 190 },
        });
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: anchor.x,
              top: anchor.y,
              width: 350,
              padding: '24px 26px',
              borderRadius: tokens.cardRadius,
              background: tokens.cardBg,
              border: tokens.cardBorder,
              boxShadow: tokens.cardShadow,
              transform: `scale(${interpolate(enter, [0, 1], [0.85, 1]).toFixed(3)})`,
              opacity: enter,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                padding: '4px 10px',
                borderRadius: 999,
                background: `${tokens.accent}20`,
                color: tokens.accent,
                fontFamily: tokens.fontMono,
                fontSize: 11,
                fontWeight: 800,
                marginBottom: 12,
              }}
            >
              {c.statusPill}
            </div>
            <div
              style={{
                fontFamily: tokens.fontDisplay,
                fontSize: 23,
                fontWeight: 780,
                color: tokens.fg,
                marginBottom: 8,
              }}
            >
              {c.title}
            </div>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 15, color: tokens.muted, lineHeight: 1.45 }}>
              {c.detail}
            </div>
          </div>
        );
      })}

      {/* Gliding Multiplayer / Agent Named Cursors */}
      {shot.cursors.slice(0, 4).map((cur, idx) => {
        const tgt = cardAnchors[cur.targetCardIndex % cardAnchors.length] ?? cardAnchors[0];
        const moveP = interpolate(frame, [6 + idx * 5, Math.min(total - 10, 38 + idx * 7)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: OUT_EXPO,
        });
        const startX = idx % 2 === 0 ? 180 : 1680;
        const startY = 260 + idx * 170;
        const cx = interpolate(moveP, [0, 1], [startX, tgt.x + 250]) + Math.sin(frame * 0.12 + idx * 2) * 8;
        const cy = interpolate(moveP, [0, 1], [startY, tgt.y + 125]) + Math.cos(frame * 0.1 + idx) * 6;

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              zIndex: 40,
              pointerEvents: 'none',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.35))' }}>
              <path d="M3 2 L21 10 L13 13 L10 21 Z" fill={cur.color} stroke="#FFFFFF" strokeWidth="1.6" />
            </svg>
            <div
              style={{
                marginLeft: 16,
                marginTop: -4,
                padding: '5px 12px',
                borderRadius: '4px 14px 14px 14px',
                background: cur.color,
                color: '#FFFFFF',
                fontFamily: tokens.fontBody,
                fontSize: 13,
                fontWeight: 700,
                boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
                whiteSpace: 'nowrap',
              }}
            >
              {cur.name} · {cur.roleOrAction}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 25. LIVING DOCUMENT & AGENT CHECKLIST (`living-doc-checklist`)
 * Distilled from full 255-video corpus (#233 Linear->Cursor & #245 Notion AI):
 * Precision workspace document where checkboxes auto-complete sequentially.
 * ========================================================================== */
export const LivingDocChecklistBrick: React.FC<{
  shot: LivingDocChecklistShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const tasks = shot.tasks.slice(0, 5);

  return (
    <SharedStage3D enterTiltXDeg={6} settleTiltXDeg={0} scaleStart={0.95} scaleEnd={1.02} totalFrames={total}>
      <ReadingCard
        tilt={{ axis: 'x', enterDeg: 6 }}
        style={{
          width: 1220,
          padding: '44px 54px',
          borderRadius: tokens.cardRadius,
          background: tokens.cardBg,
          border: tokens.cardBorder,
          boxShadow: tokens.cardShadow,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 20,
            marginBottom: 24,
            borderBottom: tokens.cardBorder,
          }}
        >
          <span style={{ fontFamily: tokens.fontMono, fontSize: 14, color: tokens.muted }}>{shot.docPath}</span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              background: `${tokens.accent}1E`,
              color: tokens.accent,
              fontFamily: tokens.fontMono,
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            {shot.completedSummaryBadge}
          </span>
        </div>

        <div
          style={{
            fontFamily: tokens.fontDisplay,
            fontSize: 40,
            fontWeight: 820,
            color: tokens.fg,
            letterSpacing: '-0.025em',
            marginBottom: 28,
          }}
        >
          {shot.docTitle}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {tasks.map((t, idx) => {
            const checkFrame = 14 + idx * Math.max(10, Math.floor((total - 32) / Math.max(1, tasks.length)));
            const checkedP = spring({
              frame: frame - checkFrame,
              fps,
              config: { damping: 14, stiffness: 240 },
            });
            const isChecked = frame >= checkFrame;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 20px',
                  borderRadius: 14,
                  background: tokens.isDark ? 'rgba(255,255,255,0.035)' : 'rgba(9,9,11,0.025)',
                  border: isChecked ? `1px solid ${tokens.accent}66` : '1px solid transparent',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: isChecked ? tokens.accent : 'transparent',
                      border: `2px solid ${isChecked ? tokens.accent : tokens.muted}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: `scale(${(isChecked ? interpolate(checkedP, [0, 0.6, 1], [0.7, 1.15, 1]) : 1).toFixed(3)})`,
                    }}
                  >
                    {isChecked && (
                      <span style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 900 }}>✓</span>
                    )}
                  </div>
                  <span
                    style={{
                      fontFamily: tokens.fontBody,
                      fontSize: 21,
                      fontWeight: 600,
                      color: tokens.fg,
                      opacity: isChecked ? 0.92 : 0.75,
                    }}
                  >
                    {t.label}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      padding: '4px 11px',
                      borderRadius: 999,
                      background: isChecked ? '#10B98122' : 'rgba(148,163,184,0.16)',
                      color: isChecked ? '#10B981' : tokens.muted,
                      fontFamily: tokens.fontMono,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {t.ownerOrAgent}
                  </span>
                  {t.timeTag && (
                    <span style={{ fontFamily: tokens.fontMono, fontSize: 12, color: tokens.muted }}>
                      {t.timeTag}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Agent Delegation Activity Bar */}
        <div
          style={{
            marginTop: 26,
            padding: '14px 20px',
            borderRadius: 14,
            background: `${tokens.accent}14`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              border: `2.5px solid ${tokens.accent}`,
              borderTopColor: 'transparent',
              transform: `rotate(${(frame * 14) % 360}deg)`,
            }}
          />
          <span style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 700, color: tokens.fg }}>
            {shot.agentStatusText}
          </span>
        </div>
      </ReadingCard>
    </SharedStage3D>
  );
};

/* ============================================================================
 * 26. SPLIT BEFORE/AFTER SLIDER WIPE (`split-slider-wipe`)
 * Distilled from full 255-video corpus (#029 AutoHDR, #114, #157, #192):
 * Sweeping vertical laser divider wiping raw Before state into crisp After result.
 * ========================================================================== */
export const SplitSliderWipeBrick: React.FC<{
  shot: SplitSliderWipeShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const total = Math.max(45, shot.durationFrames);

  const sweep = interpolate(
    frame,
    [0, Math.round(total * 0.42), Math.round(total * 0.78), total],
    [22, 82, 54, 58],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 88px',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ fontFamily: tokens.fontMono, fontSize: 13, fontWeight: 800, color: tokens.accent, letterSpacing: '0.15em', marginBottom: 8 }}>
          {shot.kicker}
        </div>
        <div style={{ fontFamily: tokens.fontDisplay, fontSize: 48, fontWeight: 820, color: tokens.fg, letterSpacing: '-0.03em' }}>
          {shot.headline}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          width: 1460,
          height: 700,
          borderRadius: 28,
          overflow: 'hidden',
          border: tokens.cardBorder,
          boxShadow: tokens.cardShadow,
        }}
      >
        {/* Full Layer 1: BEFORE (Desaturated / Legacy) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#18181B',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '56px 76px',
          }}
        >
          {shot.beforeImageSrc ? (
            <Img
              src={resolveAssetSrc(shot.beforeImageSrc)}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.75) brightness(0.68)' }}
            />
          ) : null}
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 560 }}>
            <span style={{ padding: '6px 14px', borderRadius: 999, background: 'rgba(239,68,68,0.22)', color: '#FCA5A5', fontFamily: tokens.fontMono, fontSize: 12, fontWeight: 800 }}>
              {shot.beforeLabel}
            </span>
            <div style={{ fontFamily: tokens.fontDisplay, fontSize: 40, fontWeight: 800, color: '#E4E4E7', marginTop: 18, marginBottom: 18 }}>
              {shot.beforeTitle}
            </div>
            {(shot.beforeBullets ?? []).map((b, i) => (
              <div key={i} style={{ fontFamily: tokens.fontBody, fontSize: 20, color: '#A1A1AA', marginBottom: 10 }}>
                ✕ {b}
              </div>
            ))}
          </div>
        </div>

        {/* Clipped Layer 2: AFTER (Crisp Modern Result, revealed up to `sweep`%) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${(100 - sweep).toFixed(2)}% 0 0)`,
            background: tokens.isDark ? '#071921' : '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '56px 76px',
          }}
        >
          {shot.afterImageSrc ? (
            <Img
              src={resolveAssetSrc(shot.afterImageSrc)}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : null}
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 620 }}>
            <span style={{ padding: '6px 14px', borderRadius: 999, background: `${tokens.accent}26`, color: tokens.accent, fontFamily: tokens.fontMono, fontSize: 12, fontWeight: 800 }}>
              {shot.afterLabel}
            </span>
            <div style={{ fontFamily: tokens.fontDisplay, fontSize: 42, fontWeight: 840, color: shot.afterImageSrc ? '#FFFFFF' : tokens.fg, marginTop: 18, marginBottom: 18 }}>
              {shot.afterTitle}
            </div>
            {(shot.afterBullets ?? []).map((b, i) => (
              <div key={i} style={{ fontFamily: tokens.fontBody, fontSize: 21, fontWeight: 600, color: shot.afterImageSrc ? '#F8FAFC' : tokens.fg, marginBottom: 10 }}>
                ✓ {b}
              </div>
            ))}
          </div>
        </div>

        {/* Glowing Vertical Scrub Handle */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${sweep.toFixed(2)}%`,
            width: 4,
            background: tokens.accent,
            boxShadow: `0 0 28px ${tokens.accent}`,
            zIndex: 10,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: '#FFFFFF',
              border: `3px solid ${tokens.accent}`,
              boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: tokens.fontMono,
              fontSize: 18,
              fontWeight: 900,
              color: '#09090B',
            }}
          >
            ↔
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 27. LIVE CINEMA / AI VIDEO + SPATIAL GLASS AR CALLOUTS (`spatial-ar-callouts`)
 * Distilled from full 255-video corpus (#028, #074, #123, #131, #132, #241):
 * Real-world or AI-generated video background overlaid with VisionOS spatial glass HUD pins.
 * ========================================================================== */
export const SpatialArCalloutsBrick: React.FC<{
  shot: SpatialArCalloutsShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const bgScale = interpolate(frame, [0, total], [1.0, 1.06]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {shot.bgVideoSrc ? (
        <OffthreadVideo
          src={resolveAssetSrc(shot.bgVideoSrc)}
          muted
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${bgScale.toFixed(4)})`,
          }}
        />
      ) : shot.bgImageSrc ? (
        <Img
          src={resolveAssetSrc(shot.bgImageSrc)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${bgScale.toFixed(4)})`,
          }}
        />
      ) : null}

      {/* Cinema Contrast Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(8,10,16,0.62) 0%, rgba(8,10,16,0.22) 48%, rgba(8,10,16,0.72) 100%)',
        }}
      />

      {/* Top Cinema Super-Title */}
      <div style={{ position: 'absolute', top: 68, left: 92, zIndex: 10 }}>
        <div style={{ fontFamily: tokens.fontMono, fontSize: 13, fontWeight: 800, color: tokens.accent, letterSpacing: '0.16em', marginBottom: 10 }}>
          {shot.kicker}
        </div>
        <div style={{ fontFamily: tokens.fontDisplay, fontSize: 52, fontWeight: 820, color: '#FFFFFF', letterSpacing: '-0.03em', maxWidth: 980 }}>
          {shot.headline}
        </div>
      </div>

      {/* Floating VisionOS Spatial Frosted Glass Callout Pins */}
      {shot.callouts.slice(0, 4).map((pin, idx) => {
        const pop = spring({
          frame: frame - 8 - idx * 7,
          fps,
          config: { damping: 16, stiffness: 185 },
        });
        const floatY = Math.sin(frame * 0.09 + idx * 1.6) * 6;

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${pin.xPct}%`,
              top: `${pin.yPct}%`,
              transform: `translate(-50%, calc(-50% + ${floatY.toFixed(1)}px)) scale(${interpolate(pop, [0, 1], [0.78, 1]).toFixed(3)})`,
              opacity: pop,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            {/* Pulsing Target Reticle */}
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: tokens.accent,
                boxShadow: `0 0 0 6px ${tokens.accent}33, 0 0 20px ${tokens.accent}`,
                flexShrink: 0,
              }}
            />
            <div
              style={{
                padding: '16px 24px',
                borderRadius: 22,
                background: 'rgba(18, 22, 32, 0.66)',
                backdropFilter: 'blur(20px)',
                border: '1.5px solid rgba(255, 255, 255, 0.32)',
                boxShadow: '0 24px 56px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.28)',
              }}
            >
              <div style={{ fontFamily: tokens.fontMono, fontSize: 11, fontWeight: 800, color: tokens.accent, letterSpacing: '0.1em' }}>
                {pin.label}
              </div>
              <div style={{ fontFamily: tokens.fontDisplay, fontSize: 28, fontWeight: 820, color: '#FFFFFF', marginTop: 2 }}>
                {pin.value}
              </div>
              {pin.subtext && (
                <div style={{ fontFamily: tokens.fontBody, fontSize: 13, color: '#CBD5E1', marginTop: 2 }}>
                  {pin.subtext}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 28. BAUHAUS / SWISS GIANT NUMERAL SLAM (`bauhaus-numeral-slam`)
 * Distilled from full 255-video corpus (#030 "0,00", #052 "44", #053 "187,000", #250 "55%"):
 * Oversized 210px tabular odometer slam + proof pill bar.
 * ========================================================================== */
export const BauhausNumeralSlamBrick: React.FC<{
  shot: BauhausNumeralSlamShot;
  tokens: VisualDesignTokens;
}> = ({ shot, tokens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(40, shot.durationFrames);

  const countP = interpolate(frame, [2, Math.min(total - 14, 34)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const slam = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.9 },
  });

  const val = shot.targetNumber * countP;
  const formatted =
    shot.decimals && shot.decimals > 0
      ? val.toFixed(shot.decimals)
      : Math.round(val).toLocaleString('en-US');

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 96px',
      }}
    >
      <div
        style={{
          fontFamily: tokens.fontMono,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: '0.18em',
          color: tokens.accent,
          textTransform: 'uppercase',
          marginBottom: 16,
        }}
      >
        {shot.kicker}
      </div>

      <div
        style={{
          fontFamily: tokens.fontDisplay,
          fontSize: 214,
          fontWeight: 900,
          lineHeight: 0.96,
          letterSpacing: '-0.05em',
          fontVariantNumeric: 'tabular-nums',
          color: tokens.fg,
          transform: `scale(${interpolate(slam, [0, 1], [0.74, 1]).toFixed(4)})`,
          marginBottom: 22,
        }}
      >
        {shot.prefix ?? ''}
        {formatted}
        <span style={{ color: tokens.accent }}>{shot.suffix}</span>
      </div>

      <div
        style={{
          fontFamily: tokens.fontDisplay,
          fontSize: 40,
          fontWeight: 760,
          color: tokens.fg,
          letterSpacing: '-0.02em',
          marginBottom: 34,
          textAlign: 'center',
        }}
      >
        {shot.headline}
      </div>

      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
        {shot.proofPills.slice(0, 4).map((pill, idx) => {
          const pPop = spring({
            frame: frame - 14 - idx * 4,
            fps,
            config: { damping: 16, stiffness: 200 },
          });
          return (
            <div
              key={idx}
              style={{
                padding: '14px 26px',
                borderRadius: tokens.cardRadius,
                background: tokens.cardBg,
                border: tokens.cardBorder,
                boxShadow: tokens.cardShadow,
                fontFamily: tokens.fontMono,
                fontSize: 15,
                fontWeight: 800,
                color: tokens.fg,
                transform: `translateY(${interpolate(pPop, [0, 1], [24, 0]).toFixed(1)}px)`,
                opacity: pPop,
              }}
            >
              {pill}
            </div>
          );
        })}
      </div>
    </div>
  );
};
