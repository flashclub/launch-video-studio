import React from 'react';
import { Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AlphaPresenterOverlay } from '../../shared/AlphaPresenterOverlay';
import { AnchoredCursor } from '../../shared/AnchoredCursor';
import { BeatSweepGrid } from '../../shared/ae/BeatSweepGrid';
import { ReadingCard, SharedStage3D } from '../../shared/Stage3D';
import { UniversalBrandLockup } from '../../templates/BrandMark';
import type {
  ARollAnchorShot,
  BeatSweepGridShot,
  CatalogBrandSpec,
  CatalogSurface,
  CatalogThemeSpec,
  StrobeCtaShot,
} from '../schema';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';

/**
 * 6. FOUNDER / AVATAR A-ROLL ANCHOR BRICK (`aroll-anchor`)
 * Supports HeyGen Avatar 6 / real talking-head video (`videoSrc`), OR zero-cost
 * MkBoard-style Animatic silhouette + animated speech equalizer when `videoSrc` is omitted!
 */
export const ARollAnchorBrick: React.FC<{
  shot: ARollAnchorShot;
  theme: CatalogThemeSpec;
  surface: CatalogSurface;
}> = ({ shot, theme, surface }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.max(45, shot.durationFrames);
  const isDark = surface === 'dark';
  const bg = isDark ? theme.darkBg : '#F4F4F7';
  const fg = isDark ? '#FAFAFA' : '#09090B';

  return (
    <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>
      <SharedStage3D
        enterTiltXDeg={7}
        settleTiltXDeg={0}
        scaleStart={0.96}
        scaleEnd={1.03}
        totalFrames={total}
      >
        <div
          style={{
            width: 1620,
            display: 'grid',
            gridTemplateColumns: '0.88fr 1.12fr',
            gap: 36,
            alignItems: 'center',
          }}
        >
          {/* Left Studio A-Roll Frame (Borderless 3D Cutout when `transparentVideoSrc` is set!) */}
          <ReadingCard
            tilt={{ axis: 'x', enterDeg: 8 }}
            style={
              shot.transparentVideoSrc
                ? {
                    height: 700,
                    position: 'relative',
                    background: 'transparent',
                    border: 'none',
                    boxShadow: 'none',
                    overflow: 'visible',
                  }
                : {
                    height: 700,
                    borderRadius: 32,
                    overflow: 'hidden',
                    position: 'relative',
                    background: 'radial-gradient(circle at 50% 32%, #27272A 0%, #09090B 82%)',
                    border: `2.5px solid ${theme.accent}`,
                    boxShadow: `0 36px 96px rgba(0,0,0,0.6), 0 0 40px ${theme.accent}33`,
                  }
            }
          >
            {shot.transparentVideoSrc ? (
              <AlphaPresenterOverlay
                videoSrc={shot.transparentVideoSrc}
                position="bottom-center"
                scale={1.32}
                accentColor={theme.accent}
                totalFrames={total}
                liveChromaKey={shot.liveChromaKey}
              />
            ) : shot.videoSrc ? (
              <OffthreadVideo
                src={staticFile(shot.videoSrc)}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : shot.posterSrc ? (
              <Img
                src={staticFile(shot.posterSrc)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${interpolate(frame, [0, total], [1.0, 1.05]).toFixed(4)})`,
                }}
              />
            ) : (
              /* Pre-Render Animatic Studio Silhouette + Live Voiceover Bars */
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 24,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 22,
                    left: 22,
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    fontFamily: MONO,
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#D4D4D8',
                  }}
                >
                  A-ROLL SLOT · HEYGEN AVATAR / CAMERA
                </div>

                <svg viewBox="0 0 200 200" style={{ width: 220, height: 220 }}>
                  <circle cx="100" cy="72" r="36" fill="rgba(255,255,255,0.72)" />
                  <path d="M36 186 C36 132, 164 132, 164 186 Z" fill="rgba(255,255,255,0.72)" />
                </svg>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 40 }}>
                  {Array.from({ length: 14 }, (_, i) => {
                    const barH = 8 + Math.abs(Math.sin(frame * 0.36 + i * 0.65)) * 30;
                    return (
                      <span
                        key={i}
                        style={{
                          width: 5,
                          height: barH,
                          borderRadius: 999,
                          background: theme.accent,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Speaker Lower-Third */}
            <div
              style={{
                position: 'absolute',
                left: 22,
                right: 22,
                bottom: 22,
                padding: '16px 22px',
                borderRadius: 20,
                background: 'rgba(9,9,11,0.84)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255,255,255,0.12)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontFamily: SANS, fontSize: 22, fontWeight: 780, color: '#FAFAFA' }}>
                  {shot.speakerName}
                </div>
                <div style={{ fontFamily: MONO, fontSize: 13, color: theme.accent, marginTop: 2 }}>
                  {shot.speakerRole}
                </div>
              </div>
              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: '#10B98124',
                  color: '#10B981',
                  fontFamily: MONO,
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                ● ON AIR
              </span>
            </div>
          </ReadingCard>

          {/* Right Key Narrative Points */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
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
                fontSize: 58,
                fontWeight: 830,
                lineHeight: 1.08,
                letterSpacing: '-0.038em',
                color: fg,
              }}
            >
              {shot.headline}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
              {shot.keyPoints.map((pt, idx) => {
                const ptPop = spring({
                  frame: Math.max(0, frame - (10 + idx * 8)),
                  fps,
                  config: { damping: 16, stiffness: 200 },
                });
                return (
                  <div
                    key={pt}
                    style={{
                      padding: '20px 26px',
                      borderRadius: 20,
                      background: isDark ? '#14141A' : '#FFFFFF',
                      border: `1.5px solid ${isDark ? 'rgba(255,255,255,0.10)' : 'rgba(9,9,11,0.09)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      opacity: ptPop,
                      transform: `translateX(${interpolate(ptPop, [0, 1], [28, 0]).toFixed(1)}px)`,
                    }}
                  >
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: `${theme.accent}22`,
                        color: theme.accent,
                        fontFamily: MONO,
                        fontSize: 15,
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      style={{
                        fontFamily: SANS,
                        fontSize: 25,
                        fontWeight: 660,
                        color: fg,
                      }}
                    >
                      {pt}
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
 * 8. BEAT SWEEP GRID BRICK (`beat-sweep-grid`)
 */
export const BeatSweepGridBrick: React.FC<{
  shot: BeatSweepGridShot;
  theme: CatalogThemeSpec;
}> = ({ shot, theme }) => {
  const total = Math.max(45, shot.durationFrames);
  const count = Math.max(1, shot.items.length);
  const beatMarks = shot.items.map((_, i) =>
    Math.round(4 + ((total - 16) * i) / Math.max(1, count))
  );

  return (
    <BeatSweepGrid
      headline={shot.headline}
      headlineAccent={shot.headlineAccent}
      items={shot.items.map((it) => ({
        tag: `${it.code} · ${it.metric}`,
        title: it.title,
        subtitle: it.detail,
      }))}
      beatMarks={beatMarks}
      totalFrames={total}
      accentColor={theme.accent}
      backgroundColor={theme.darkBg}
    />
  );
};

/**
 * 10. STROBE CTA FINALE BRICK (`strobe-cta`)
 * AnchoredCursor CTA click -> 4-beat polarity strobe with living scale push
 * so `qa_video.py` `max_outro_hold <= 0.5s` always passes cleanly!
 */
export const StrobeCtaBrick: React.FC<{
  shot: StrobeCtaShot;
  theme: CatalogThemeSpec;
  brand: CatalogBrandSpec;
}> = ({ shot, theme, brand }) => {
  const frame = useCurrentFrame();
  const total = Math.max(54, shot.durationFrames);

  const b1 = Math.round(total * 0.38);
  const b2 = Math.round(total * 0.56);
  const b3 = Math.round(total * 0.74);
  const clickFrame = Math.max(6, b1 - 6);

  // Beat 1: CTA click on dark/light stage
  if (frame < b1) {
    const scale = interpolate(frame, [0, b1], [0.95, 1.04]);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.darkBg,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 34,
          transform: `scale(${scale.toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: 72,
            fontWeight: 820,
            letterSpacing: '-0.04em',
            color: '#FAFAFA',
            textAlign: 'center',
          }}
        >
          {shot.preHeadline}
        </div>
        <div
          style={{
            position: 'relative',
            padding: '24px 56px',
            borderRadius: 999,
            background: theme.accent,
            color: '#FFFFFF',
            fontFamily: SANS,
            fontSize: 34,
            fontWeight: 800,
            boxShadow: `0 24px 68px ${theme.accent}66`,
          }}
        >
          {brand.ctaLabel} →
          <AnchoredCursor
            moveStartFrame={Math.max(1, clickFrame - 16)}
            moveEndFrame={Math.max(3, clickFrame - 2)}
            clickFrame={clickFrame}
            fromOffsetX={180}
            fromOffsetY={130}
            rippleColor="#FFFFFF"
          />
        </div>
      </div>
    );
  }

  // Beat 2: Accent Polarity Flash
  if (frame < b2) {
    const p = interpolate(frame, [b1, b2], [0.94, 1.06]);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.accent,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: 168,
            fontWeight: 900,
            letterSpacing: '-0.055em',
            color: '#09090B',
            transform: `scale(${p.toFixed(4)})`,
          }}
        >
          {shot.beat2Word}
        </div>
      </div>
    );
  }

  // Beat 3: Obsidian Polarity Flash
  if (frame < b3) {
    const p = interpolate(frame, [b2, b3], [1.06, 0.96]);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#09090B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: 168,
            fontWeight: 900,
            letterSpacing: '-0.055em',
            color: '#FAFAFA',
            transform: `scale(${p.toFixed(4)})`,
          }}
        >
          {shot.beat3Word}
        </div>
      </div>
    );
  }

  // Beat 4: Crisp Brand Lockup + Continuous Micro-Push (guarantees <=0.33s static tail)
  const outroDrift = interpolate(frame, [b3, total], [0.96, 1.045]);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: theme.lightBg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
      }}
    >
      <div
        style={{
          transform: `scale(${outroDrift.toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <UniversalBrandLockup
          brand={brand}
          width={440}
          accentColor={theme.accent}
          textColor="#09090B"
          showBadgeBox
        />
        <div
          style={{
            padding: '12px 30px',
            borderRadius: 999,
            background: '#09090B',
            color: '#FAFAFA',
            fontFamily: MONO,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {brand.domain}
        </div>
        {shot.subNote && (
          <div style={{ fontFamily: SANS, fontSize: 22, fontWeight: 600, color: '#52525B' }}>
            {shot.subNote}
          </div>
        )}
      </div>
    </div>
  );
};
