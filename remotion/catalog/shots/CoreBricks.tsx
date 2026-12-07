import React from 'react';
import { Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnchoredCursor } from '../../shared/AnchoredCursor';
import { ReadingCard, SharedStage3D } from '../../shared/Stage3D';
import { UniversalBrandLockup } from '../../templates/BrandMark';
import type {
  CatalogBrandSpec,
  CatalogSurface,
  CatalogThemeSpec,
  KineticHookShot,
  LiveDemoStageShot,
  PromptStreamShot,
} from '../schema';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';
const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * 1. KINETIC HOOK BRICK (`kinetic-hook`)
 * Vellum-grade blue-needle selection highlight + continuous subtle zoom + 3D prop pill.
 * Note: Continuous drift guarantees zero >1.5s stale frames in `qa_video.py`.
 */
export const KineticHookBrick: React.FC<{
  shot: KineticHookShot;
  theme: CatalogThemeSpec;
  brand: CatalogBrandSpec;
  surface: CatalogSurface;
}> = ({ shot, theme, brand, surface }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(30, shot.durationFrames);
  const isDark = surface === 'dark';
  const bg = isDark ? theme.darkBg : theme.lightBg;
  const fg = isDark ? '#FAFAFA' : '#09090B';
  const muted = isDark ? '#A1A1AA' : '#52525B';

  const cameraDrift = interpolate(frame, [0, total], [0.97, 1.045]);
  const selectStart = Math.round(total * 0.24);
  const selectEnd = Math.round(total * 0.48);
  const selectProg = interpolate(frame, [selectStart, selectEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });

  const subPop = spring({
    frame: Math.max(0, frame - Math.round(total * 0.44)),
    fps,
    config: { damping: 15, stiffness: 200 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: bg,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Ambient radial glow */}
      <div
        style={{
          position: 'absolute',
          width: 980,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}${isDark ? '28' : '18'} 0%, transparent 70%)`,
          transform: `scale(${(1 + Math.sin(frame * 0.14) * 0.06).toFixed(4)})`,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          transform: `scale(${cameraDrift.toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
          maxWidth: 1560,
          padding: '0 64px',
        }}
      >
        {shot.kicker ? (
          <div
            style={{
              padding: '10px 24px',
              borderRadius: 999,
              border: `1.5px solid ${theme.accent}66`,
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(9,9,11,0.04)',
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: theme.accent,
            }}
          >
            {shot.kicker}
          </div>
        ) : (
          <UniversalBrandLockup
            brand={brand}
            width={250}
            accentColor={theme.accent}
            textColor={fg}
            showBadgeBox
          />
        )}

        {/* Headline row with kinetic blue-needle selection */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '14px 26px',
            fontFamily: SANS,
            fontSize: 108,
            fontWeight: 820,
            letterSpacing: '-0.045em',
            lineHeight: 1.04,
            color: fg,
          }}
        >
          {shot.leadWords.map((word, idx) => {
            const wPop = spring({
              frame: Math.max(0, frame - idx * 4),
              fps,
              config: { damping: 16, stiffness: 220 },
            });
            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  display: 'inline-block',
                  opacity: wPop,
                  transform: `translateY(${interpolate(wPop, [0, 1], [36, 0]).toFixed(1)}px)`,
                }}
              >
                {word}
              </span>
            );
          })}

          {/* Highlighted target word with animated selection box + needles */}
          <span
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px 20px',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: 0,
                top: 4,
                bottom: 4,
                width: `${(selectProg * 100).toFixed(2)}%`,
                background: `${theme.selectBlue}28`,
                borderLeft: selectProg > 0.02 ? `4px solid ${theme.selectBlue}` : 'none',
                borderRight: selectProg > 0.02 ? `4px solid ${theme.selectBlue}` : 'none',
                borderRadius: 6,
              }}
            />
            {selectProg > 0.04 && (
              <>
                <span
                  style={{
                    position: 'absolute',
                    left: -6,
                    top: -4,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: theme.selectBlue,
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: `calc(${(selectProg * 100).toFixed(2)}% - 8px)`,
                    bottom: -4,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: theme.selectBlue,
                  }}
                />
              </>
            )}
            <span style={{ position: 'relative', color: selectProg > 0.5 ? theme.accent : fg }}>
              {shot.highlightWord}
            </span>
          </span>
        </div>

        {/* Subline + optional 3D tactile prop pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: '16px 32px',
            borderRadius: 999,
            background: isDark ? '#18181B' : '#FFFFFF',
            border: `1.5px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(9,9,11,0.10)'}`,
            boxShadow: isDark
              ? '0 24px 64px rgba(0,0,0,0.55)'
              : '0 22px 54px rgba(9,9,11,0.09)',
            opacity: subPop,
            transform: `translateY(${interpolate(subPop, [0, 1], [24, 0]).toFixed(1)}px) scale(${interpolate(
              subPop,
              [0, 1],
              [0.9, 1]
            ).toFixed(4)})`,
          }}
        >
          {shot.propSrc && (
            <Img
              src={staticFile(shot.propSrc)}
              style={{
                width: 54,
                height: 54,
                objectFit: 'contain',
                transform: `rotate(${(Math.sin(frame * 0.18) * 6).toFixed(2)}deg)`,
              }}
            />
          )}
          <span
            style={{
              fontFamily: SANS,
              fontSize: 32,
              fontWeight: 650,
              letterSpacing: '-0.02em',
              color: muted,
            }}
          >
            {shot.subline}
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * 2. PROMPT STREAM BRICK (`prompt-stream`)
 * Signature LaunchMotion scene: Live typewriter query -> AnchoredCursor click ->
 * ultra-fast token/response streaming card + TTFT latency badge.
 */
export const PromptStreamBrick: React.FC<{
  shot: PromptStreamShot;
  theme: CatalogThemeSpec;
  surface: CatalogSurface;
}> = ({ shot, theme, surface }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const isDark = surface === 'dark';
  const bg = isDark ? theme.darkBg : '#F4F4F6';
  const cardBg = isDark ? '#121216' : '#FFFFFF';
  const fg = isDark ? '#FAFAFA' : '#09090B';

  const typeEnd = Math.round(total * 0.34);
  const clickFrame = Math.round(total * 0.42);
  const streamStart = clickFrame + 4;
  const streamEnd = Math.round(total * 0.82);

  const typedChars = Math.round(
    interpolate(frame, [3, typeEnd], [0, shot.promptText.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const visiblePrompt = shot.promptText.slice(0, typedChars);
  const caretOn = frame < clickFrame && Math.floor(frame / 6) % 2 === 0;

  const responsePop = spring({
    frame: Math.max(0, frame - streamStart),
    fps,
    config: { damping: 16, stiffness: 210 },
  });

  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>
      <SharedStage3D
        enterTiltXDeg={9}
        settleTiltXDeg={0}
        scaleStart={0.95}
        scaleEnd={1.035}
        totalFrames={total}
      >
        <div style={{ width: 1520, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {/* Prompt Input Box */}
          <ReadingCard
            tilt={{ axis: 'x', enterDeg: 8 }}
            style={{
              background: cardBg,
              borderRadius: 28,
              padding: '28px 36px',
              border: `2px solid ${frame >= clickFrame ? theme.accent : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(9,9,11,0.10)'}`,
              boxShadow: isDark
                ? '0 32px 90px rgba(0,0,0,0.62)'
                : '0 26px 70px rgba(9,9,11,0.10)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444' }} />
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10B981' }} />
                <span
                  style={{
                    marginLeft: 10,
                    fontFamily: MONO,
                    fontSize: 15,
                    fontWeight: 700,
                    color: isDark ? '#A1A1AA' : '#71717A',
                  }}
                >
                  {shot.windowTitle}
                </span>
              </div>
              <div
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: `${theme.accent}1F`,
                  color: theme.accent,
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                {shot.latencyBadge}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 28,
                  fontWeight: 600,
                  color: fg,
                  lineHeight: 1.38,
                  minHeight: 42,
                  flex: 1,
                }}
              >
                <span style={{ color: theme.accent, marginRight: 12 }}>&gt;</span>
                {visiblePrompt}
                {caretOn && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 12,
                      height: 28,
                      marginLeft: 4,
                      verticalAlign: 'middle',
                      background: theme.accent,
                    }}
                  />
                )}
              </div>

              {/* Target button with zero-offset AnchoredCursor */}
              <div
                style={{
                  position: 'relative',
                  padding: '16px 32px',
                  borderRadius: 18,
                  background: theme.accent,
                  color: '#FFFFFF',
                  fontFamily: SANS,
                  fontSize: 22,
                  fontWeight: 760,
                  boxShadow: `0 14px 36px ${theme.accent}55`,
                  flexShrink: 0,
                }}
              >
                {shot.actionButtonLabel}
                <AnchoredCursor
                  moveStartFrame={Math.max(2, clickFrame - 18)}
                  moveEndFrame={Math.max(4, clickFrame - 2)}
                  clickFrame={clickFrame}
                  fromOffsetX={160}
                  fromOffsetY={120}
                  rippleColor="#FFFFFF"
                />
              </div>
            </div>
          </ReadingCard>

          {/* Streamed Output Card */}
          {frame >= streamStart - 2 && (
            <div
              style={{
                background: isDark ? '#18181F' : '#FFFFFF',
                borderRadius: 28,
                padding: '30px 38px',
                border: `1.5px solid ${theme.accentSecondary}66`,
                boxShadow: isDark
                  ? '0 28px 80px rgba(0,0,0,0.55)'
                  : '0 22px 60px rgba(9,9,11,0.08)',
                opacity: responsePop,
                transform: `translateY(${interpolate(responsePop, [0, 1], [28, 0]).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                }}
              >
                <span
                  style={{
                    fontFamily: SANS,
                    fontSize: 24,
                    fontWeight: 780,
                    color: fg,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {shot.responseTitle}
                </span>
                <div style={{ display: 'flex', gap: 10 }}>
                  {(shot.resultTags ?? ['STREAMING', 'VERIFIED']).map((tag) => (
                    <span
                      key={tag}
                      style={{
                        padding: '5px 14px',
                        borderRadius: 999,
                        background: `${theme.accentSecondary}22`,
                        color: theme.accentSecondary,
                        fontFamily: MONO,
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {shot.responseLines.map((line, idx) => {
                  const lineStart =
                    streamStart +
                    Math.round(((streamEnd - streamStart) * idx) / Math.max(1, shot.responseLines.length));
                  const lProg = interpolate(frame, [lineStart, lineStart + 10], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                    easing: OUT_EXPO,
                  });
                  return (
                    <div
                      key={`${line}-${idx}`}
                      style={{
                        padding: '12px 18px',
                        borderRadius: 14,
                        background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(9,9,11,0.035)',
                        fontFamily: MONO,
                        fontSize: 20,
                        color: isDark ? '#E4E4E7' : '#27272A',
                        opacity: lProg,
                        transform: `translateX(${interpolate(lProg, [0, 1], [-18, 0]).toFixed(1)}px)`,
                      }}
                    >
                      {line}
                    </div>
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
 * 5. LIVE DEMO STAGE BRICK (`live-demo-stage`)
 * Renders speed-ramped real screen-recordings (`record_live_demo.mjs` -> `<OffthreadVideo>`)
 * or 2x Retina captures inside an AE 3D glass browser frame with continuous push-in.
 */
export const LiveDemoStageBrick: React.FC<{
  shot: LiveDemoStageShot;
  theme: CatalogThemeSpec;
  surface: CatalogSurface;
}> = ({ shot, theme, surface }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const isDark = surface === 'dark';
  const bg = isDark ? theme.darkBg : '#F4F4F7';
  const fg = isDark ? '#FAFAFA' : '#09090B';

  const badgePop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 15, stiffness: 210 },
  });

  const mediaDrift = interpolate(frame, [0, total], [1.0, 1.045]);

  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>
      <SharedStage3D
        enterTiltXDeg={10}
        settleTiltXDeg={0}
        scaleStart={0.94}
        scaleEnd={1.03}
        totalFrames={total}
      >
        <div style={{ width: 1620, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Top header bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: theme.accent,
                  marginBottom: 6,
                }}
              >
                {shot.kicker}
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 48,
                  fontWeight: 800,
                  letterSpacing: '-0.035em',
                  color: fg,
                }}
              >
                {shot.headline}
              </div>
            </div>

            {shot.speedBadge && (
              <div
                style={{
                  padding: '10px 20px',
                  borderRadius: 999,
                  background: `${theme.accent}20`,
                  border: `1.5px solid ${theme.accent}`,
                  fontFamily: MONO,
                  fontSize: 15,
                  fontWeight: 800,
                  color: theme.accent,
                  transform: `scale(${interpolate(badgePop, [0, 1], [0.8, 1]).toFixed(4)})`,
                }}
              >
                ⚡ {shot.speedBadge}
              </div>
            )}
          </div>

          {/* Browser / App Chrome Frame */}
          <ReadingCard
            tilt={{ axis: 'x', enterDeg: 8 }}
            style={{
              width: 1620,
              height: 790,
              borderRadius: 26,
              overflow: 'hidden',
              background: isDark ? '#111115' : '#FFFFFF',
              border: `2px solid ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(9,9,11,0.12)'}`,
              boxShadow: isDark
                ? '0 40px 110px rgba(0,0,0,0.72)'
                : '0 32px 90px rgba(9,9,11,0.14)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* URL Chrome Bar */}
            <div
              style={{
                height: 52,
                padding: '0 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(9,9,11,0.08)'}`,
                background: isDark ? '#18181D' : '#F8F8FA',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444' }} />
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10B981' }} />
              </div>
              <div
                style={{
                  padding: '6px 28px',
                  borderRadius: 999,
                  background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(9,9,11,0.05)',
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 600,
                  color: isDark ? '#D4D4D8' : '#3F3F46',
                }}
              >
                🔒 {shot.urlBar}
              </div>
              <div style={{ width: 52 }} />
            </div>

            {/* Viewport Media */}
            <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
              {shot.videoSrc ? (
                <OffthreadVideo
                  src={staticFile(shot.videoSrc)}
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${mediaDrift.toFixed(4)})`,
                  }}
                />
              ) : shot.imageSrc ? (
                <Img
                  src={staticFile(shot.imageSrc)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    transform: `scale(${mediaDrift.toFixed(4)})`,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: MONO,
                    fontSize: 22,
                    color: '#71717A',
                  }}
                >
                  {shot.urlBar}
                </div>
              )}

              {shot.calloutBadge && (
                <div
                  style={{
                    position: 'absolute',
                    top: 24,
                    right: 24,
                    padding: '12px 22px',
                    borderRadius: 16,
                    background: 'rgba(9,9,11,0.86)',
                    border: `1.5px solid ${theme.accentSecondary}`,
                    color: '#FAFAFA',
                    fontFamily: SANS,
                    fontSize: 19,
                    fontWeight: 720,
                    boxShadow: '0 18px 44px rgba(0,0,0,0.45)',
                    opacity: badgePop,
                  }}
                >
                  {shot.calloutBadge}
                </div>
              )}
            </div>
          </ReadingCard>
        </div>
      </SharedStage3D>
    </div>
  );
};
