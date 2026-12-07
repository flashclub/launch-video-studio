import React from 'react';
import { Img, staticFile } from 'remotion';

const SHOWCASE_PALETTE = {
  dark: {
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    surface: '#111318',
  },
  light: {
    borderStrong: 'rgba(36, 33, 30, 0.14)',
    surface: '#FFFFFF',
  },
} as const;

interface BrowserShowcaseProps {
  src: string;
  theme?: 'dark' | 'light';
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  imageStyle?: React.CSSProperties;
  children?: React.ReactNode;
}

export const BrowserShowcase: React.FC<BrowserShowcaseProps> = ({
  src,
  theme = 'dark',
  width = 1640,
  height = 922,
  style,
  imageStyle,
  children,
}) => {
  const palette = theme === 'dark' ? SHOWCASE_PALETTE.dark : SHOWCASE_PALETTE.light;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        overflow: 'hidden',
        position: 'relative',
        border: `1.5px solid ${palette.borderStrong}`,
        background: palette.surface,
        boxShadow:
          theme === 'dark'
            ? '0 40px 120px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(245, 158, 11, 0.14)'
            : '0 32px 90px rgba(34, 26, 18, 0.16), 0 0 0 1px rgba(217, 119, 6, 0.12)',
        ...style,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          ...imageStyle,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          borderRadius: 22,
          boxShadow:
            theme === 'dark'
              ? 'inset 0 1px 0 rgba(255, 240, 220, 0.14)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        }}
      />
      {children}
    </div>
  );
};
