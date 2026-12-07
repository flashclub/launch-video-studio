import { Easing, interpolate } from 'remotion';

export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

export const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOutQuart = Easing.bezier(0.76, 0, 0.24, 1);
export const easeOutBack = Easing.bezier(0.34, 1.4, 0.64, 1);
export const easeInCubic = Easing.bezier(0.32, 0, 0.67, 0);

export function progress(frame: number, start: number, end: number, easing = easeOutExpo): number {
  if (end <= start) return frame >= end ? 1 : 0;
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}

export function fadeEnvelope(
  frame: number,
  duration: number,
  fadeInFrames = 8,
  fadeOutFrames = 8
): number {
  const inAlpha =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const outAlpha =
    fadeOutFrames > 0
      ? interpolate(frame, [duration - fadeOutFrames, duration], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  return Math.min(inAlpha, outAlpha);
}
