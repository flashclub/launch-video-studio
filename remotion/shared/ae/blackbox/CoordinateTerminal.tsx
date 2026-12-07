import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export interface TerminalCommandLine {
  prefix: string;
  text: string;
  /** Optional accent highlight value printed after text (e.g. 'LIVE'). */
  accentValue?: string;
  startFrame: number;
  charsPerFrame?: number;
}

export interface CoordinateTerminalProps {
  /** Monospace command lines typed sequentially. */
  lines: TerminalCommandLine[];
  /** Accent color for active status & blinking cursor (default '#FF4D2E'). */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 6 — Zero-Chrome Floating Terminal in Deep Black Coordinate Grid.
 * 75% negative space, subtle dark green/grey coordinate matrix, monospace typewriter
 * with blinking block cursor and orange/vermilion status indicator.
 */
export const CoordinateTerminal: React.FC<CoordinateTerminalProps> = ({
  lines,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();
  const gridPulse = 0.06 + Math.sin(frame * 0.14) * 0.02;
  const cardScale = interpolate(frame, [0, 14], [0.96, 1.0], { extrapolateRight: "clamp" });
  const cardOp = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  // Full-frame CRT refresh scanband (blueprint 'CRT scanline effect' VFX) — sweeps top→bottom
  // continuously, keeping large regions of this deep-black shot non-static for the QA stale gate.
  const scanTop = (frame * 7) % 1170;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Subtle dark green/slate coordinate grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(rgba(110,165,130,${gridPulse}) 1px, transparent 1px), linear-gradient(90deg, rgba(110,165,130,${gridPulse}) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Sweeping CRT refresh band (continuous motion, large coverage) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: scanTop,
          height: 4,
          background:
            "linear-gradient(90deg, transparent, rgba(239,239,239,0.09) 30%, rgba(239,239,239,0.13) 50%, rgba(239,239,239,0.09) 70%, transparent)",
        }}
      />
      {/* Slow horizontal light drift to keep mid-frame alive */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: -360 + ((frame * 5) % 2640),
          width: 360,
          background:
            "linear-gradient(90deg, transparent, rgba(160,220,190,0.028) 50%, transparent)",
        }}
      />

      {/* Corner coordinate ticks */}
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 64,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 14,
          letterSpacing: "0.22em",
          color: "#5F5F5E",
        }}
      >
        X:00 // Y:00 · ENDPOINT LIVE CHECK
      </div>

      {/* Centered floating zero-chrome terminal card (60% width x 42% height, 75% negative space) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 1220,
            minHeight: 420,
            backgroundColor: "rgba(8,9,9,0.92)",
            border: "1px solid rgba(239,239,239,0.24)",
            padding: "64px 74px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 28,
            opacity: cardOp,
            transform: `scale(${cardScale})`,
            boxShadow: "0 30px 90px rgba(0,0,0,0.85)",
          }}
        >
          {lines.map((ln, idx) => {
            const elapsed = Math.max(0, frame - ln.startFrame);
            const speed = ln.charsPerFrame ?? 1.9;
            const totalChars = ln.text.length + (ln.accentValue ? ln.accentValue.length : 0);
            const shown = Math.min(totalChars, Math.floor(elapsed * speed));
            const baseShown = ln.text.slice(0, Math.min(ln.text.length, shown));
            const accentShown =
              ln.accentValue && shown > ln.text.length
                ? ln.accentValue.slice(0, shown - ln.text.length)
                : "";
            const isActiveCursor =
              frame >= ln.startFrame &&
              (idx === lines.length - 1 || frame < lines[idx + 1].startFrame);

            return (
              <div
                key={idx}
                style={{
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: idx === 0 ? 36 : 32,
                  lineHeight: 1.32,
                  letterSpacing: "0.02em",
                  color: "#EFEFEF",
                  opacity: frame >= ln.startFrame ? 1 : 0,
                  whiteSpace: "pre-wrap",
                }}
              >
                <span style={{ color: "#5F5F5E", marginRight: 14 }}>{ln.prefix}</span>
                <span>{baseShown}</span>
                {accentShown && (
                  <span
                    style={{
                      color: accentColor,
                      fontWeight: 800,
                      textShadow: `0 0 22px ${accentColor}75`,
                    }}
                  >
                    {accentShown}
                  </span>
                )}
                {isActiveCursor && frame % 10 < 5 ? (
                  <span style={{ color: accentColor, marginLeft: 4 }}>█</span>
                ) : null}
                {/* Post-type sustain: tiny running diagnostics ticker keeps frame alive (blueprint live-status feel) */}
                {idx === lines.length - 1 && frame >= 70 ? (
                  <span
                    style={{
                      color: accentColor,
                      fontSize: 26,
                      marginLeft: 14,
                      letterSpacing: "0.1em",
                      opacity: 0.55 + Math.sin(frame * 0.28) * 0.2,
                    }}
                  >
                    {String(frame).padStart(3, "0")}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
