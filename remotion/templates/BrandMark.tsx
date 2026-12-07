import React from 'react';
import { Img, staticFile } from 'remotion';
import type { BrandMarkSpec } from './schema';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';

/** Universal authentic brand icon renderer (never fabricates logos; uses exact official SVG/PNG in `public/`). */
export const UniversalBrandIcon: React.FC<{
  brand: BrandMarkSpec;
  size?: number;
  tone?: 'original' | 'white' | 'black';
  style?: React.CSSProperties;
}> = ({ brand, size = 64, tone = 'original', style }) => {
  let filter = 'none';
  if (tone === 'white') {
    filter = brand.invertIconOnDark ? 'invert(1) brightness(1.08)' : 'brightness(0) invert(1)';
  } else if (tone === 'black') {
    filter = 'brightness(0)';
  }
  return (
    <Img
      src={staticFile(brand.iconSrc)}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        filter,
        flexShrink: 0,
        ...style,
      }}
    />
  );
};

/** Universal brand lockup renderer (supports full official SVG wordmark OR badge-box + brandName). */
export const UniversalBrandLockup: React.FC<{
  brand: BrandMarkSpec;
  width?: number;
  accentColor?: string;
  textColor?: string;
  showBadgeBox?: boolean;
  style?: React.CSSProperties;
}> = ({
  brand,
  width = 480,
  accentColor = '#B74227',
  textColor = '#FFFFFF',
  showBadgeBox = false,
  style,
}) => {
  if (!showBadgeBox && brand.wordmarkSrc) {
    return (
      <Img
        src={staticFile(brand.wordmarkSrc)}
        style={{
          width,
          height: 'auto',
          maxHeight: Math.round(width * 0.22),
          objectFit: 'contain',
          ...style,
        }}
      />
    );
  }

  const boxSize = Math.round(width * 0.22);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(boxSize * 0.24),
        ...style,
      }}
    >
      <div
        style={{
          width: boxSize,
          height: boxSize,
          borderRadius: Math.round(boxSize * 0.22),
          backgroundColor: accentColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 16px 40px ${accentColor}58`,
        }}
      >
        <UniversalBrandIcon brand={brand} size={Math.round(boxSize * 0.68)} tone="black" />
      </div>
      <span
        style={{
          fontFamily: SANS,
          fontSize: Math.round(boxSize * 0.84),
          fontWeight: 720,
          letterSpacing: '-0.04em',
          color: textColor,
          lineHeight: 1,
        }}
      >
        {brand.brandName}
      </span>
    </div>
  );
};
