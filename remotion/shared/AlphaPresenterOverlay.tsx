import React, { useCallback, useRef } from 'react';
import {
  Easing,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';
const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

export type CutoutPresenterPosition = 'bottom-right' | 'bottom-left' | 'bottom-center';

export type CutoutPresenterProps = {
  /** Path under `public/` (e.g. `demo/video-assets/founder.alpha.webm`) or full HTTP/data URL. */
  videoSrc: string;
  speakerName?: string;
  speakerRole?: string;
  position?: CutoutPresenterPosition;
  /** Multiplier on default responsive cutout size (default `1`). */
  scale?: number;
  /** Mute presenter video track when external Fish Audio / Studio VO drives narration (default `true`). */
  muted?: boolean;
  /** Accent color for subtle rim halo & equalizer bars. */
  accentColor?: string;
  /** Total shot duration in frames for smooth exit transition. */
  totalFrames?: number;
  /**
   * Enable real-time per-pixel Canvas chroma-key + green spill suppression when `videoSrc`
   * is an unkeyed raw green-screen `.mp4` instead of a pre-keyed `.alpha.webm` / `.mov`.
   */
  liveChromaKey?: boolean;
  /** Optional sensitivity override for `liveChromaKey` (`0.12`..`0.45`, default `0.24`). */
  chromaSimilarity?: number;
};

function resolveVideoUrl(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:') || src.startsWith('/')) {
    return src;
  }
  return staticFile(src);
}

/**
 * Borderless Chroma-Keyed Human Presenter / 3D Mascot / Hand-Gesture Overlay (`<AlphaPresenterOverlay>`).
 *
 * Supports:
 * 1. Pre-keyed VP9 alpha `.alpha.webm` / ProRes 4444 `.mov` via `<OffthreadVideo transparent />`.
 * 2. Real-time frame-accurate HTML5 `<canvas>` green-screen chroma-key + despill (`liveChromaKey`)
 *    for raw `#00FF00` `.mp4` clips.
 */
export const AlphaPresenterOverlay: React.FC<CutoutPresenterProps> = ({
  videoSrc,
  speakerName,
  speakerRole,
  position = 'bottom-right',
  scale = 1,
  muted = true,
  accentColor = '#3B82F6',
  totalFrames = 150,
  liveChromaKey,
  chromaSimilarity = 0.24,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shouldUseLiveKey =
    liveChromaKey ?? (!videoSrc.toLowerCase().endsWith('.webm') && !videoSrc.toLowerCase().endsWith('.mov'));

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.85 },
  });
  const exitProgress = interpolate(
    frame,
    [Math.max(1, totalFrames - 9), Math.max(2, totalFrames)],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: OUT_EXPO,
    }
  );

  const translateY = interpolate(enter, [0, 1], [90, 0]) + exitProgress * 64;
  const opacity = Math.min(enter, 1 - exitProgress);

  const baseW = (isPortrait ? 450 : 480) * scale;
  const baseH = (isPortrait ? 560 : 520) * scale;

  const handleVideoFrame = useCallback(
    (source: CanvasImageSource) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const srcW =
        (source as HTMLVideoElement).videoWidth ||
        (source as HTMLImageElement).naturalWidth ||
        (source as HTMLCanvasElement).width ||
        640;
      const srcH =
        (source as HTMLVideoElement).videoHeight ||
        (source as HTMLImageElement).naturalHeight ||
        (source as HTMLCanvasElement).height ||
        640;

      if (canvas.width !== srcW || canvas.height !== srcH) {
        canvas.width = srcW;
        canvas.height = srcH;
      }
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.clearRect(0, 0, srcW, srcH);
      ctx.drawImage(source, 0, 0, srcW, srcH);
      const imgData = ctx.getImageData(0, 0, srcW, srcH);
      const data = imgData.data;

      // Auto-sample 4 upper corners to measure exact background normalized green excess
      const sampleOffsets = [
        (8 * srcW + 8) * 4,
        (8 * srcW + Math.max(8, srcW - 9)) * 4,
        (Math.min(srcH - 1, 36) * srcW + 8) * 4,
        (Math.min(srcH - 1, 36) * srcW + Math.max(8, srcW - 9)) * 4,
      ];
      let bgNormExcess = 0.42;
      let sumExcess = 0;
      let validSamples = 0;
      for (const off of sampleOffsets) {
        const sr = data[off] ?? 0;
        const sg = data[off + 1] ?? 255;
        const sb = data[off + 2] ?? 0;
        const maxRb = Math.max(sr, sb);
        if (sg > 80 && sg > maxRb * 1.18) {
          sumExcess += (sg - maxRb) / Math.max(sg, 32);
          validSamples++;
        }
      }
      if (validSamples > 0) {
        bgNormExcess = Math.max(0.16, sumExcess / validSamples);
      }

      // AE Keylight Normalized Green-Difference Matte (never touches R>G>B skin or neutral clothing!)
      const low = Math.max(0.052, bgNormExcess * (chromaSimilarity * 0.85));
      const high = Math.max(low + 0.075, bgNormExcess * 0.56);
      const span = Math.max(0.01, high - low);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const maxRb = Math.max(r, b);
        const excess = g - maxRb;
        if (excess < 6.5) {
          continue;
        }
        const normExcess = excess / Math.max(g, 32);
        if (normExcess >= high) {
          data[i + 3] = 0;
          continue;
        }
        if (normExcess > low) {
          const alpha = Math.round((1 - (normExcess - low) / span) * 255);
          data[i + 3] = Math.min(data[i + 3], alpha);
        }
        // Luminance-preserving despill on visible/edge pixels
        const spill = Math.max(0, g - (r * 0.45 + b * 0.45 + maxRb * 0.1));
        if (spill > 0) {
          data[i] = Math.min(255, Math.round(r + spill * 0.22));
          data[i + 1] = Math.max(0, Math.min(255, Math.round(g - spill * 0.8 + spill * 0.12)));
          data[i + 2] = Math.min(255, Math.round(b + spill * 0.22));
        }
      }
      ctx.putImageData(imgData, 0, 0);
    },
    [chromaSimilarity]
  );

  const posStyle: React.CSSProperties =
    position === 'bottom-left'
      ? { left: isPortrait ? 12 : 32 }
      : position === 'bottom-center'
      ? { left: '50%', transform: `translate(-50%, ${translateY.toFixed(1)}px)` }
      : { right: isPortrait ? 12 : 32 };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        width: baseW,
        height: baseH,
        zIndex: 65,
        pointerEvents: 'none',
        opacity: Math.max(0, Math.min(1, opacity)),
        transform: position === 'bottom-center' ? posStyle.transform : `translateY(${translateY.toFixed(1)}px)`,
        ...posStyle,
      }}
    >
      {/* Subtle Studio Rim Halo Behind Cutout Presenter */}
      <div
        style={{
          position: 'absolute',
          left: '14%',
          right: '14%',
          bottom: '8%',
          height: '68%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}36 0%, transparent 70%)`,
          filter: 'blur(26px)',
        }}
      />

      {/* Cutout Video Layer (Borderless Silhouette with Studio Drop-Shadow) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          filter: 'drop-shadow(0 22px 38px rgba(0, 0, 0, 0.52))',
        }}
      >
        {shouldUseLiveKey ? (
          <>
            <OffthreadVideo
              src={resolveVideoUrl(videoSrc)}
              muted={muted}
              onVideoFrame={handleVideoFrame}
              style={{
                position: 'absolute',
                width: 1,
                height: 1,
                opacity: 0,
                pointerEvents: 'none',
              }}
            />
            <canvas
              ref={canvasRef}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'bottom center',
              }}
            />
          </>
        ) : (
          <OffthreadVideo
            src={resolveVideoUrl(videoSrc)}
            transparent
            muted={muted}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'bottom center',
            }}
          />
        )}
      </div>

      {/* Optional Floating Frosted-Glass Lower-Third Speaker Pill */}
      {speakerName && (
        <div
          style={{
            position: 'absolute',
            bottom: isPortrait ? 26 : 22,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '9px 18px',
            borderRadius: 999,
            background: 'rgba(9, 9, 11, 0.84)',
            border: `1.5px solid ${accentColor}AA`,
            boxShadow: `0 16px 40px rgba(0,0,0,0.46), 0 0 22px ${accentColor}33`,
            backdropFilter: 'blur(14px)',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#10B981',
              boxShadow: '0 0 10px #10B981',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span
              style={{
                fontFamily: SANS,
                fontSize: isPortrait ? 16 : 15,
                fontWeight: 700,
                color: '#FAFAFA',
                letterSpacing: '-0.02em',
              }}
            >
              {speakerName}
            </span>
            {speakerRole && (
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#A1A1AA',
                }}
              >
                {speakerRole}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2.5, height: 14, marginLeft: 4 }}>
            {[0, 1, 2, 3].map((bar) => {
              const h = 4 + Math.abs(Math.sin(frame * 0.44 + bar * 1.2)) * 10;
              return (
                <span
                  key={bar}
                  style={{
                    width: 2.8,
                    height: h,
                    borderRadius: 2,
                    background: accentColor,
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
