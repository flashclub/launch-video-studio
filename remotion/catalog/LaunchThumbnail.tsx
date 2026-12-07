import React from 'react';
import { Img, staticFile } from 'remotion';
import { UniversalBrandLockup } from '../templates/BrandMark';
import type { CatalogFilmPack, LaunchThumbnailPack } from './schema';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';

/**
 * High-CTR 16:9 Launch Thumbnail (`LaunchThumbnail16x9`)
 * Inspired by Higgsfield / YouTube / X creator launch covers:
 * Reuses the exact same brand pack, hero UI/3D visual, and punchy 3–5 word promise
 * to export a 1920×1080 PNG cover alongside every rendered video.
 */
export const LaunchThumbnail16x9: React.FC<LaunchThumbnailPack | CatalogFilmPack> = (props) => {
  const { theme, brand, thumbnail } = props;
  const isDark = (thumbnail.surface ?? 'dark') === 'dark';
  const bg = isDark ? theme.darkBg : theme.lightBg;
  const fg = isDark ? '#FAFAFA' : '#09090B';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: bg,
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: thumbnail.heroVisualSrc ? '1.08fr 0.92fr' : '1fr',
        alignItems: 'center',
        padding: '72px 84px',
        gap: 48,
      }}
    >
      {/* Dramatic diagonal rim glow */}
      <div
        style={{
          position: 'absolute',
          right: -180,
          top: -160,
          width: 920,
          height: 920,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}42 0%, ${theme.accentSecondary}14 44%, transparent 72%)`,
          filter: 'blur(24px)',
          pointerEvents: 'none',
        }}
      />

      {/* Left: High-contrast scannable promise */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 28,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <UniversalBrandLockup
            brand={brand}
            width={230}
            accentColor={theme.accent}
            textColor={fg}
            showBadgeBox
          />
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              background: `${theme.accent}26`,
              border: `1.5px solid ${theme.accent}`,
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: theme.accent,
            }}
          >
            {thumbnail.kickerBadge}
          </span>
        </div>

        <div
          style={{
            fontFamily: SANS,
            fontSize: thumbnail.heroVisualSrc ? 96 : 118,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: '-0.048em',
            color: fg,
          }}
        >
          <div>{thumbnail.headlineTop}</div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 12,
              padding: '6px 24px 12px',
              borderRadius: 20,
              background: theme.accent,
              color: '#FFFFFF',
              boxShadow: `0 22px 60px ${theme.accent}66`,
            }}
          >
            {thumbnail.headlineAccent}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 6 }}>
          <div
            style={{
              padding: '14px 28px',
              borderRadius: 999,
              background: theme.accentSecondary,
              color: '#052E16',
              fontFamily: MONO,
              fontSize: 22,
              fontWeight: 900,
              boxShadow: `0 16px 44px ${theme.accentSecondary}55`,
            }}
          >
            {thumbnail.metricBadge}
          </div>
          {thumbnail.subCaption && (
            <span
              style={{
                fontFamily: SANS,
                fontSize: 26,
                fontWeight: 650,
                color: isDark ? '#A1A1AA' : '#52525B',
              }}
            >
              {thumbnail.subCaption}
            </span>
          )}
        </div>
      </div>

      {/* Right: Tilted Hero Visual + Floating 3D Tactile Prop */}
      {thumbnail.heroVisualSrc && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            perspective: 1400,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 620,
              borderRadius: 28,
              overflow: 'hidden',
              border: `3px solid ${theme.accent}`,
              boxShadow: `0 44px 110px rgba(0,0,0,0.75), 0 0 60px ${theme.accent}44`,
              transform: 'rotateY(-9deg) rotateX(4deg)',
              background: '#111116',
            }}
          >
            <Img
              src={staticFile(thumbnail.heroVisualSrc)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top left' }}
            />
          </div>

          {thumbnail.floatingPropSrc && (
            <Img
              src={staticFile(thumbnail.floatingPropSrc)}
              style={{
                position: 'absolute',
                left: -46,
                bottom: -36,
                width: 168,
                height: 168,
                objectFit: 'contain',
                filter: 'drop-shadow(0 24px 36px rgba(0,0,0,0.6))',
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};
