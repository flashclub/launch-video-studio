import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface EditorialIntertitleSplitProps {
  /** Top 50% desaturated monochrome photo path under public/. */
  topImageSrc: string;
  /** Huge ultra-bold typographic intertitle anchored in bottom 50% black void. */
  intertitle: string;
  /** Optional crisp monospace eyebrow above the intertitle. */
  eyebrow?: string;
  /** Optional accent color for trailing period or eyebrow (default '#EFEFEF'). */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 2 — Top 50% monochrome aerial/architectural frame over Bottom 50%
 * matte black void (#040404) with 140px bold typographic intertitle.
 */
export const EditorialIntertitleSplit: React.FC<EditorialIntertitleSplitProps> = ({
  topImageSrc,
  intertitle,
  eyebrow,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imgScale = interpolate(frame, [0, 48], [1.06, 1.0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.85 },
  });
  const textScale = interpolate(textSpring, [0, 1], [0.94, 1.0]);
  const textOp = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040404" }}>
      {/* Top 50% monochrome high-contrast editorial plate */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "50%",
          overflow: "hidden",
          borderBottom: "1px solid rgba(255,255,255,0.22)",
        }}
      >
        <Img
          src={staticFile(topImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "grayscale(100%) contrast(1.22) brightness(0.84)",
            transform: `scale(${imgScale})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(4,4,4,0.18) 0%, rgba(4,4,4,0.05) 65%, rgba(4,4,4,0.55) 100%)",
          }}
        />
      </div>

      {/* Bottom 50% pure matte black void + 140px minimalist typographic intertitle */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          opacity: textOp,
          transform: `scale(${textScale})`,
        }}
      >
        {eyebrow && (
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 16,
              letterSpacing: "0.26em",
              color: accentColor,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
        )}
        <div
          style={{
            fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: 138,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 0.95,
            color: "#EFEFEF",
          }}
        >
          {intertitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export interface HorizontalBisectSplitProps {
  /** Top archival B&W image path under public/. */
  topImageSrc: string;
  /** Top archival caption (e.g. 'BASELINE SAFETY GATE'). */
  topLabel: string;
  /** Bottom CRT terminal lines revealed below the razor 2px bisect line. */
  bootLines: string[];
  /** Accent color for active boot status line. */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 3 — Full-frame archival B&W plate bisected horizontally at 35%
 * by a razor-sharp 2px white line revealing a CRT-scanline raw-weights boot console below.
 */
export const HorizontalBisectSplit: React.FC<HorizontalBisectSplitProps> = ({
  topImageSrc,
  topLabel,
  bootLines,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();

  // Enter 0-30%: full frame archival; Action 30-75%: split line animates to 50% revealing bottom CRT
  const splitProgress = interpolate(frame, [6, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const topHeightPct = interpolate(splitProgress, [0, 1], [100, 50]);
  const lineScaleX = interpolate(frame, [6, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060606" }}>
      {/* Bottom layer: CRT scanline raw-weights console */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#070809",
          padding: "56px 140px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 14,
          overflow: "hidden",
        }}
      >
        {/* Subtle CRT scanline texture */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 4px)",
            pointerEvents: "none",
          }}
        />
        {bootLines.map((line, i) => {
          const lineStart = 12 + i * 4;
          const visibleChars = Math.max(0, Math.min(line.length, Math.floor((frame - lineStart) * 3.4)));
          const isLast = i === bootLines.length - 1;
          return (
            <div
              key={i}
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: isLast ? 28 : 22,
                fontWeight: isLast ? 700 : 500,
                color: isLast ? accentColor : "#C9C9C9",
                letterSpacing: "0.04em",
                opacity: frame >= lineStart ? 1 : 0,
              }}
            >
              {line.slice(0, visibleChars)}
              {isLast && visibleChars >= line.length && frame % 8 < 4 ? " █" : ""}
            </div>
          );
        })}
      </div>

      {/* Top layer: grainy B&W archival plate shrinking from 100% -> 50% height */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: `${topHeightPct}%`,
          overflow: "hidden",
          backgroundColor: "#0E0E0E",
        }}
      >
        <Img
          src={staticFile(topImageSrc)}
          style={{
            width: "100%",
            height: 1080,
            objectFit: "cover",
            filter: "grayscale(100%) contrast(1.28) brightness(0.74)",
            transform: `scale(${interpolate(frame, [0, 39], [1.0, 1.05])})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 44,
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 15,
            letterSpacing: "0.22em",
            color: "#EFEFEF",
            backgroundColor: "rgba(0,0,0,0.72)",
            border: "1px solid rgba(255,255,255,0.28)",
            padding: "8px 16px",
          }}
        >
          {topLabel}
        </div>
      </div>

      {/* Razor-sharp 2px white bisect line */}
      <div
        style={{
          position: "absolute",
          top: `${topHeightPct}%`,
          left: 0,
          right: 0,
          height: 2,
          backgroundColor: "#EFEFEF",
          transform: `scaleX(${lineScaleX})`,
          boxShadow: "0 0 18px rgba(255,255,255,0.45)",
        }}
      />
    </AbsoluteFill>
  );
};
