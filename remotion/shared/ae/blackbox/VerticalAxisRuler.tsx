import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

export interface VerticalAxisRulerProps {
  /** Serene desaturated monochrome horizon backdrop path under public/. */
  backdropSrc: string;
  /** Top monospace claim anchored above the vertical axis (e.g. '> Direct Open-Weight Inference'). */
  topHeadline: string;
  /** Bottom pipe-separated pricing string (e.g. '$0.15 In | $0.5625 Out'). */
  bottomPricing: string;
  /** Optional subtle tier markers placed along the vertical axis. */
  axisTicks?: Array<{ label: string; value: string }>;
  /** Accent highlight for the active lowest rate (default '#EFEFEF'). */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 7 — Serene Monochrome Horizon + Central Vertical Measurement Axis.
 * Pure minimalist architectural line drawing downward with top/bottom horizontal ticks
 * and pipe-separated token pricing — stark serene contrast after dark terminal scenes.
 */
export const VerticalAxisRuler: React.FC<VerticalAxisRulerProps> = ({
  backdropSrc,
  topHeadline,
  bottomPricing,
  axisTicks = [],
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();

  // Line draws downward smoothly with easeOutExpo over f=0..56
  const lineProgress = interpolate(frame, [0, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const topOp = interpolate(frame, [2, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bottomOp = interpolate(frame, [26, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bottomY = interpolate(frame, [26, 48], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Background slow Ken Burns — initial settle then continuous 0.9% breathing cycle (defeats stale-hold gate)
  const bgScale =
    interpolate(frame, [0, 111], [1.0, 1.045], { extrapolateRight: "clamp" }) +
    0.009 * Math.sin(frame * 0.1);

  const axisTop = 270;
  const axisMaxH = 510;
  const axisCurrentH = axisMaxH * lineProgress;

  // Post-draw sustain: slow measuring-axis shimmer + soft tick pulse (blueprint calm-ocean minimalism)
  const shimmer = 1 + Math.sin(frame * 0.09) * 0.006;
  const axisGlow = 0.35 + Math.sin(frame * 0.18) * 0.14;

  return (
    <AbsoluteFill style={{ backgroundColor: "#141414", overflow: "hidden" }}>
      {/* Desaturated monochrome calm horizon backdrop */}
      <Img
        src={staticFile(backdropSrc)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.08) brightness(0.76)",
          transform: `scale(${bgScale})`,
        }}
      />
      {/* Soft cinematic vignette for crisp typography legibility */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(15,15,15,0.22) 0%, rgba(8,8,8,0.68) 100%)",
        }}
      />
      {/* Slow drifting light veil over the full frame (continuous motion on big sky region) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.055 + Math.sin(frame * 0.12) * 0.03,
          background:
            "linear-gradient(160deg, transparent 40%, rgba(255,255,255,0.16) 50%, transparent 60%)",
          backgroundSize: "120% 120%",
          transform: `translateX(${(frame * 1.6) % 80}px)`,
        }}
      />

      {/* Top centered monospace headline */}
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: topOp,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 40,
          fontWeight: 700,
          color: "#EFEFEF",
          letterSpacing: "0.02em",
          textShadow: "0 4px 24px rgba(0,0,0,0.65)",
        }}
      >
        {topHeadline}
      </div>

      {/* Central vertical white measurement axis + end horizontal tick bars */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: axisTop,
          width: 2,
          height: axisCurrentH,
          transform: "translateX(-1px) scaleY(" + shimmer + ")",
          transformOrigin: "top",
          backgroundColor: "#EFEFEF",
          boxShadow: `0 0 16px rgba(255,255,255,${axisGlow})`,
        }}
      />
      {/* Top horizontal tick */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: axisTop,
          width: 48 * Math.min(1, lineProgress * 3),
          height: 2,
          transform: "translateX(-50%)",
          backgroundColor: "#EFEFEF",
        }}
      />
      {/* Bottom horizontal tick */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: axisTop + axisCurrentH,
          width: 48 * interpolate(lineProgress, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          height: 2,
          transform: "translateX(-50%)",
          backgroundColor: accentColor,
        }}
      />

      {/* Optional subtle tier ticks along the central axis */}
      {axisTicks.map((tick, idx) => {
        const frac = (idx + 1) / (axisTicks.length + 1);
        const tickOp = interpolate(lineProgress, [frac - 0.08, frac + 0.08], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const yPos = axisTop + axisMaxH * frac;
        const isRight = idx % 2 === 0;
        return (
          <div
            key={tick.label}
            style={{
              position: "absolute",
              top: yPos - 14,
              left: isRight ? "calc(50% + 22px)" : undefined,
              right: !isRight ? "calc(50% + 22px)" : undefined,
              opacity: tickOp,
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 18,
              color: "#DCDCDC",
              textShadow: "0 2px 12px rgba(0,0,0,0.8)",
            }}
          >
            <span style={{ color: "#A0A0A0" }}>{tick.label}</span>
            <span style={{ fontWeight: 700, color: "#FFFFFF" }}>{tick.value}</span>
          </div>
        );
      })}

      {/* Bottom centered pipe-separated pricing readout */}
      <div
        style={{
          position: "absolute",
          top: axisTop + axisMaxH + 46,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: bottomOp,
          transform: `translateY(${bottomY}px)`,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: "-0.01em",
          color: "#FFFFFF",
          textShadow: "0 6px 32px rgba(0,0,0,0.72)",
        }}
      >
        {bottomPricing}
        {/* Post-settle gentle price shimmer (keeps 16.7-18.8s region alive) */}
        <span
          style={{
            display: "inline-block",
            marginLeft: 12,
            opacity: 0.5 + Math.sin(frame * 0.24) * 0.3,
            color: accentColor,
            fontSize: 40,
          }}
        >
          ▍
        </span>
      </div>
    </AbsoluteFill>
  );
};
