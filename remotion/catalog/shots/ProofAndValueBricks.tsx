import React from 'react';
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CurveSyncedROI } from '../../shared/ae/CurveSyncedROI';
import { VolumetricScanChamber } from '../../shared/ae/VolumetricScanChamber';
import { ReadingCard, SharedStage3D } from '../../shared/Stage3D';
import type {
  CatalogSurface,
  CatalogThemeSpec,
  CostBillCompareShot,
  CurveRoiShot,
  SocialPostCard,
  SocialProof3DWallShot,
  VolumetricScanShot,
} from '../schema';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';
const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

function renderHighlightedQuote(quote: string, highlight: string | undefined, accent: string) {
  if (!highlight || !quote.toLowerCase().includes(highlight.toLowerCase())) {
    return quote;
  }
  const idx = quote.toLowerCase().indexOf(highlight.toLowerCase());
  const before = quote.slice(0, idx);
  const match = quote.slice(idx, idx + highlight.length);
  const after = quote.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span
        style={{
          background: `${accent}29`,
          color: accent,
          padding: '2px 8px',
          borderRadius: 6,
          fontWeight: 760,
        }}
      >
        {match}
      </span>
      {after}
    </>
  );
}

/**
 * 3. 3D SOCIAL PROOF WALL BRICK (`social-proof-3d-wall`)
 * Renders real X / Reddit / Product Hunt posts in a 3D perspective masonry wall
 * that settles cleanly to 0° while spot-lighting featured posts sequentially.
 */
export const SocialProof3DWallBrick: React.FC<{
  shot: SocialProof3DWallShot;
  theme: CatalogThemeSpec;
  surface: CatalogSurface;
}> = ({ shot, theme, surface }) => {
  const frame = useCurrentFrame();
  const total = Math.max(45, shot.durationFrames);
  const isDark = surface === 'dark';
  const bg = isDark ? theme.darkBg : '#F6F6F9';
  const fg = isDark ? '#FAFAFA' : '#09090B';
  const posts = shot.posts.slice(0, 6);

  const cols = posts.length <= 4 ? 2 : 3;
  const activeCardIdx = Math.min(
    posts.length - 1,
    Math.floor((frame / Math.max(1, total)) * posts.length)
  );

  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>
      <SharedStage3D
        enterTiltXDeg={12}
        settleTiltXDeg={0}
        scaleStart={0.93}
        scaleEnd={1.04}
        totalFrames={total}
      >
        <div style={{ width: 1640, display: 'flex', flexDirection: 'column', gap: 28 }}>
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
                  marginBottom: 8,
                }}
              >
                {shot.kicker}
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 54,
                  fontWeight: 820,
                  letterSpacing: '-0.035em',
                  color: fg,
                }}
              >
                {shot.headline}
              </div>
            </div>
            <div
              style={{
                padding: '8px 18px',
                borderRadius: 999,
                background: `${theme.accent}1C`,
                fontFamily: MONO,
                fontSize: 14,
                fontWeight: 800,
                color: theme.accent,
              }}
            >
              VERIFIED PUBLIC POSTS
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gap: 22,
            }}
          >
            {posts.map((post: SocialPostCard, idx: number) => {
              const isSpotlight = idx === activeCardIdx;
              const sourceLabel =
                post.source === 'reddit' ? 'REDDIT' : post.source === 'ph' ? 'PRODUCT HUNT' : '𝕏';
              return (
                <ReadingCard
                  key={`${post.handle}-${idx}`}
                  tilt={{ axis: 'x', enterDeg: 10 }}
                  delayFrames={idx * 4}
                  style={{
                    padding: '26px 30px',
                    borderRadius: 24,
                    background: isDark ? '#141419' : '#FFFFFF',
                    border: `2px solid ${
                      isSpotlight
                        ? theme.accent
                        : isDark
                          ? 'rgba(255,255,255,0.10)'
                          : 'rgba(9,9,11,0.09)'
                    }`,
                    boxShadow: isSpotlight
                      ? `0 24px 64px ${theme.accent}33`
                      : isDark
                        ? '0 20px 50px rgba(0,0,0,0.48)'
                        : '0 16px 44px rgba(9,9,11,0.07)',
                    transform: `scale(${isSpotlight ? 1.02 : 0.99})`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 18,
                  }}
                >
                  {/* Author Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {post.avatarSrc ? (
                        <Img
                          src={staticFile(post.avatarSrc)}
                          style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 46,
                            height: 46,
                            borderRadius: '50%',
                            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: SANS,
                            fontSize: 20,
                            fontWeight: 800,
                            color: '#FFFFFF',
                          }}
                        >
                          {post.authorName.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            style={{
                              fontFamily: SANS,
                              fontSize: 19,
                              fontWeight: 760,
                              color: fg,
                            }}
                          >
                            {post.authorName}
                          </span>
                          {(post.verified ?? true) && (
                            <span style={{ color: '#1D9BF0', fontSize: 16 }}>✔</span>
                          )}
                        </div>
                        <div style={{ fontFamily: MONO, fontSize: 13, color: '#71717A' }}>
                          {post.handle}
                        </div>
                      </div>
                    </div>

                    <span
                      style={{
                        fontFamily: MONO,
                        fontSize: 14,
                        fontWeight: 800,
                        color: isDark ? '#A1A1AA' : '#52525B',
                      }}
                    >
                      {sourceLabel}
                    </span>
                  </div>

                  {/* Post Quote */}
                  <div
                    style={{
                      fontFamily: SANS,
                      fontSize: cols === 2 ? 24 : 20,
                      fontWeight: 560,
                      lineHeight: 1.42,
                      color: isDark ? '#E4E4E7' : '#27272A',
                      letterSpacing: '-0.015em',
                    }}
                  >
                    {renderHighlightedQuote(post.quote, post.highlightPhrase, theme.accent)}
                  </div>

                  {post.metricLabel && (
                    <div
                      style={{
                        fontFamily: MONO,
                        fontSize: 13,
                        fontWeight: 700,
                        color: theme.accentSecondary,
                      }}
                    >
                      {post.metricLabel}
                    </div>
                  )}
                </ReadingCard>
              );
            })}
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 4. COST BILL COMPARE BRICK (`cost-bill-compare`)
 * CreatorMotion / LaunchMotion value closer: Legacy bloated stack gets struck through
 * while the modern product bill drops in with a spring savings multiplier badge.
 */
export const CostBillCompareBrick: React.FC<{
  shot: CostBillCompareShot;
  theme: CatalogThemeSpec;
  surface: CatalogSurface;
}> = ({ shot, theme, surface }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const isDark = surface === 'dark';
  const bg = isDark ? theme.darkBg : '#FAFAFA';
  const fg = isDark ? '#FAFAFA' : '#09090B';

  const flipFrame = Math.round(total * 0.34);
  const strikeProg = interpolate(frame, [flipFrame - 4, flipFrame + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const modernPop = spring({
    frame: Math.max(0, frame - flipFrame),
    fps,
    config: { damping: 14, stiffness: 210 },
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
        <div style={{ width: 1580, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: theme.accent,
                }}
              >
                {shot.kicker}
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 56,
                  fontWeight: 820,
                  letterSpacing: '-0.035em',
                  color: fg,
                  marginTop: 6,
                }}
              >
                {shot.headline}
              </div>
            </div>

            <div
              style={{
                padding: '12px 26px',
                borderRadius: 999,
                background: theme.accentSecondary,
                color: '#052E16',
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 900,
                transform: `scale(${interpolate(modernPop, [0, 1], [0.7, 1]).toFixed(4)})`,
                opacity: modernPop,
                boxShadow: `0 18px 46px ${theme.accentSecondary}55`,
              }}
            >
              {shot.savingsBadge}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.12fr', gap: 30 }}>
            {/* Legacy Stack Receipt */}
            <ReadingCard
              tilt={{ axis: 'x', enterDeg: 8 }}
              style={{
                padding: '38px 42px',
                borderRadius: 28,
                background: isDark ? '#141418' : '#F4F4F5',
                border: '2px solid rgba(239, 68, 68, 0.35)',
                opacity: interpolate(strikeProg, [0, 1], [1, 0.62]),
                transform: `scale(${interpolate(strikeProg, [0, 1], [1, 0.965]).toFixed(4)})`,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 800, color: '#EF4444' }}>
                {shot.legacyLabel}
              </div>
              <div
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontFamily: SANS,
                  fontSize: 82,
                  fontWeight: 840,
                  letterSpacing: '-0.04em',
                  color: '#EF4444',
                  margin: '12px 0 24px',
                }}
              >
                {shot.legacyPrice}
                <span
                  style={{
                    position: 'absolute',
                    left: -6,
                    top: '52%',
                    height: 7,
                    width: `${(strikeProg * 104).toFixed(1)}%`,
                    background: '#EF4444',
                    borderRadius: 4,
                    transform: 'rotate(-5deg)',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {shot.legacyItems.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      fontFamily: SANS,
                      fontSize: 22,
                      color: isDark ? '#A1A1AA' : '#52525B',
                    }}
                  >
                    <span style={{ color: '#EF4444', fontWeight: 800 }}>✕</span>
                    {item}
                  </div>
                ))}
              </div>
            </ReadingCard>

            {/* Modern Product Card */}
            <ReadingCard
              tilt={{ axis: 'x', enterDeg: 10 }}
              delayFrames={6}
              style={{
                padding: '38px 44px',
                borderRadius: 28,
                background: isDark ? '#16161E' : '#FFFFFF',
                border: `2.5px solid ${theme.accent}`,
                boxShadow: `0 34px 90px ${theme.accent}33`,
                transform: `scale(${interpolate(modernPop, [0, 1], [0.96, 1.02]).toFixed(4)})`,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 800, color: theme.accent }}>
                {shot.modernLabel}
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 92,
                  fontWeight: 860,
                  letterSpacing: '-0.045em',
                  color: fg,
                  margin: '8px 0 22px',
                }}
              >
                {shot.modernPrice}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {shot.modernItems.map((item, idx) => {
                  const itemPop = spring({
                    frame: Math.max(0, frame - (flipFrame + idx * 4)),
                    fps,
                    config: { damping: 16, stiffness: 220 },
                  });
                  return (
                    <div
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        fontFamily: SANS,
                        fontSize: 24,
                        fontWeight: 650,
                        color: fg,
                        opacity: Math.max(0.35, itemPop),
                        transform: `translateX(${interpolate(itemPop, [0, 1], [16, 0]).toFixed(1)}px)`,
                      }}
                    >
                      <span style={{ color: theme.accentSecondary, fontWeight: 900 }}>✓</span>
                      {item}
                    </div>
                  );
                })}
              </div>
            </ReadingCard>
          </div>
        </div>
      </SharedStage3D>
    </div>
  );
};

/**
 * 7. CURVE-SYNCED ROI BRICK (`curve-roi`)
 */
export const CurveRoiBrick: React.FC<{
  shot: CurveRoiShot;
  theme: CatalogThemeSpec;
}> = ({ shot, theme }) => {
  return (
    <CurveSyncedROI
      leftLabel={shot.leftLabel}
      leftStart={shot.leftStart}
      leftEnd={shot.leftEnd}
      leftUnit={shot.leftUnit}
      leftFinalDisplay={shot.leftFinalDisplay}
      leftLockedBadge={shot.leftLockedBadge}
      leftSub={shot.leftSub}
      rightLabel={shot.rightLabel}
      rightStart={shot.rightStart}
      rightEnd={shot.rightEnd}
      rightUnit={shot.rightUnit}
      rightBeforeBadge={shot.rightBeforeBadge}
      rightSettledBadge={shot.rightSettledBadge}
      rightSub={shot.rightSub}
      chartTitle={shot.chartTitle}
      chartGainPct={shot.chartGainPct}
      chartGainSuffix={shot.chartGainSuffix}
      totalFrames={shot.durationFrames}
      accentColor={theme.accent}
      emeraldColor={theme.accentSecondary}
    />
  );
};

/**
 * 9. VOLUMETRIC SCAN BRICK (`volumetric-scan`)
 */
export const VolumetricScanBrick: React.FC<{
  shot: VolumetricScanShot;
  theme: CatalogThemeSpec;
}> = ({ shot, theme }) => {
  const total = Math.max(48, shot.durationFrames);
  const sweepEnd = Math.round(total * 0.62);
  return (
    <VolumetricScanChamber
      productImage={shot.productImage}
      eyebrow={shot.eyebrow}
      headlineTop={shot.headlineTop}
      headlineAccent={shot.headlineAccent}
      description={shot.description}
      scanLabel={shot.scanLabel}
      activeStatusText={shot.activeStatusText}
      completeStatusText={shot.completeStatusText}
      sweepFrames={[4, sweepEnd]}
      badges={shot.badges.map((b, idx) => ({
        code: b.code,
        label: b.label,
        triggerFrame: Math.round(total * (b.triggerRatio ?? 0.34 + idx * 0.16)),
        accentColor: b.accentColor ?? theme.accent,
      }))}
      totalFrames={total}
      beamColor={theme.accent}
      completeColor={theme.accentSecondary}
    />
  );
};
