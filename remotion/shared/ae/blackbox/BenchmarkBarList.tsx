import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export interface BenchmarkRow {
  index: string;
  label: string;
  note: string;
  /** Target fill percentage (0-100). */
  fillPct: number;
  /** Highlight this row with crisp 1px white border + signature orange/vermilion fast-fill bar. */
  highlight?: boolean;
}

export interface BenchmarkBarListProps {
  /** Top monospace section headline. */
  title: string;
  /** Sub-caption explaining the metric being measured. */
  subtitle: string;
  /** 7-row comparison list (exact Blackbox Shot 5 structure). */
  rows: BenchmarkRow[];
  /** Bold landing metric printed on the highlighted bar (e.g. '100%'). */
  heroMetric: string;
  /** Accent color once fill exceeds 90% (default '#FF4D2E'). */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 5 — Left-aligned 7-row monospaced comparison list paired with
 * high-velocity horizontal progress bars. Highlighted row locks a crisp 1px white border,
 * fills 0% -> 100%, flips from steel grey to vermilion/orange past 90%, pulses 1.0->1.05->1.0,
 * and lands a subtle digital glitch on the final metric.
 */
export const BenchmarkBarList: React.FC<BenchmarkBarListProps> = ({
  title,
  subtitle,
  rows,
  heroMetric,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();

  // Fast-fill progress from f=24 to f=76
  const fillT = interpolate(frame, [24, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Bar scale pulse when highlighted row lands at 100% (f=76..92)
  const pulseScale = interpolate(frame, [76, 82, 92], [1.0, 1.045, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Brief digital glitch offset right on metric land (f=74..81)
  const isGlitch = frame >= 74 && frame <= 81;
  const glitchDx = isGlitch ? ((frame % 2 === 0 ? 1 : -1) * 5) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Subtle coordinate grid backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          top: 108,
          bottom: 108,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header block */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: 15,
                letterSpacing: "0.24em",
                color: "#979593",
                marginBottom: 10,
              }}
            >
              05 // AUTHORIZED EVAL COMPLETION
            </div>
            <div
              style={{
                fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
                fontSize: 52,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                color: "#EFEFEF",
              }}
            >
              {title}
            </div>
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 17,
              color: "#979593",
              letterSpacing: "0.08em",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* 7-Row comparison table + horizontal fast-fill bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {rows.map((row, idx) => {
            const rowEnter = idx * 4;
            const rowOp = interpolate(frame, [rowEnter, rowEnter + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const rowX = interpolate(frame, [rowEnter, rowEnter + 12], [-34, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            const currentPct = row.fillPct * fillT;
            const flippedAccent = Boolean(row.highlight) && currentPct >= 90;

            return (
              <div
                key={row.index}
                style={{
                  display: "grid",
                  gridTemplateColumns: "64px 370px 1fr 160px",
                  alignItems: "center",
                  gap: 24,
                  padding: "16px 24px",
                  backgroundColor: row.highlight ? "rgba(255,255,255,0.045)" : "rgba(255,255,255,0.015)",
                  border: row.highlight ? "1.5px solid #EFEFEF" : "1px solid rgba(255,255,255,0.1)",
                  opacity: rowOp,
                  transform: `translateX(${rowX}px) scale(${row.highlight ? pulseScale : 1})`,
                  transformOrigin: "left center",
                }}
              >
                <div
                  style={{
                    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                    fontSize: 18,
                    color: row.highlight ? "#EFEFEF" : "#5F5F5E",
                    fontWeight: 700,
                  }}
                >
                  {row.index}
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: 22,
                      fontWeight: row.highlight ? 700 : 500,
                      color: row.highlight ? "#EFEFEF" : "#979593",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {row.label}
                  </div>
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: 13,
                      color: "#5F5F5E",
                      marginTop: 2,
                    }}
                  >
                    {row.note}
                  </div>
                </div>

                {/* Progress track */}
                <div
                  style={{
                    height: row.highlight ? 34 : 22,
                    backgroundColor: "#141414",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: 0,
                      width: `${currentPct}%`,
                      backgroundColor: flippedAccent
                        ? accentColor
                        : row.highlight
                          ? "#979593"
                          : "#3D3C3B",
                      boxShadow: flippedAccent ? `0 0 28px ${accentColor}80` : "none",
                    }}
                  />
                </div>

                {/* Right numeric readout */}
                <div
                  style={{
                    textAlign: "right",
                    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                    fontSize: row.highlight ? 34 : 22,
                    fontWeight: 800,
                    color: flippedAccent ? accentColor : row.highlight ? "#EFEFEF" : "#5F5F5E",
                    fontVariantNumeric: "tabular-nums",
                    transform: row.highlight ? `translateX(${glitchDx}px)` : "none",
                    textShadow:
                      row.highlight && isGlitch
                        ? `3px 0 rgba(255,255,255,0.85), -3px 0 ${accentColor}`
                        : "none",
                  }}
                >
                  {row.highlight && currentPct >= 99.5
                    ? heroMetric
                    : `${Math.round(currentPct)}%`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle 5% scanline overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
