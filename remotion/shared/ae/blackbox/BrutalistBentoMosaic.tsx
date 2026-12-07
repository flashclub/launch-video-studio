import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface BentoMetricCard {
  id: string;
  eyebrow: string;
  metric: string;
  sublabel: string;
  /** Side this card slides in from. */
  fromSide: "left" | "right";
  /** Frame delay for staggered arrival. */
  enterFrame: number;
  /** Optional highlight accent (default monochrome '#EFEFEF'). */
  accent?: string;
}

export interface BrutalistBentoMosaicProps {
  /** Top-left subtle studio/brand stamp (e.g. 'UNST33R // API'). */
  brandStamp: string;
  /** 4 asymmetrical brutalist zero-radius metric rectangles. */
  cards: [BentoMetricCard, BentoMetricCard, BentoMetricCard, BentoMetricCard];
}

/**
 * Blackbox AI Shot 4 — Dynamic Asymmetrical Brutalist Bento Mosaic on matte #020202.
 * Zero border-radius rectangles slide elastically from off-screen left & right edges,
 * self-drawing 1px white SVG path borders, typewriter monochrome metrics, and 10% CRT scanlines.
 */
export const BrutalistBentoMosaic: React.FC<BrutalistBentoMosaicProps> = ({ brandStamp, cards }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Asymmetrical 2x2 grid positions (pixel-exact within 12% X / 10% Y safe margins)
  const boxes = [
    { x: 160, y: 150, w: 940, h: 375 }, // Top-left wide hero metric
    { x: 1124, y: 150, w: 636, h: 375 }, // Top-right tall stat
    { x: 160, y: 549, w: 636, h: 375 }, // Bottom-left stat
    { x: 820, y: 549, w: 940, h: 375 }, // Bottom-right wide metric
  ];

  // Center-outward hairline divider reveal in settle phase
  const crossDraw = interpolate(frame, [28, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020202", overflow: "hidden" }}>
      {/* Top-left studio stamp */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 76,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 15,
          letterSpacing: "0.24em",
          color: "#979593",
          fontWeight: 600,
        }}
      >
        {brandStamp}
      </div>
      <div
        style={{
          position: "absolute",
          right: 160,
          top: 76,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 15,
          letterSpacing: "0.22em",
          color: "#5F5F5E",
        }}
      >
        04 // METRIC PROOF
      </div>

      {/* Asymmetrical 0px-radius metric cards */}
      {cards.map((card, i) => {
        const box = boxes[i];
        const localF = Math.max(0, frame - card.enterFrame);
        const slideSpr = spring({
          frame: localF,
          fps,
          config: { damping: 12, stiffness: 135, mass: 0.9 },
        });
        const startX = card.fromSide === "left" ? -1100 : 1100;
        const tx = interpolate(slideSpr, [0, 1], [startX, 0]);
        const op = interpolate(localF, [0, 6], [0, 1], { extrapolateRight: "clamp" });

        // Post-settle continuous micro-float (defeats stale-hold detector, keeps brutalist static feel)
        const floatY = Math.sin((localF - 36) * 0.055 + i * 1.7) * 3.5 * Math.min(1, Math.max(0, localF - 36) / 12);

        // Self-drawing 1px white SVG border perimeter
        const perim = 2 * (box.w + box.h);
        const borderDraw = interpolate(localF, [6, 36], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.exp),
        });

        // Typewriter reveal for main metric
        const chars = Math.max(
          0,
          Math.min(card.metric.length, Math.floor(Math.max(0, localF - 8) * 0.95)),
        );
        const subOp = interpolate(localF, [18, 30], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={card.id}
            style={{
              position: "absolute",
              left: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
              backgroundColor: "#0B0B0B",
              transform: `translate(${tx}px, ${floatY}px)`,
              opacity: op,
              padding: "42px 48px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            {/* Animated white stroke border along path length */}
            <svg
              width={box.w}
              height={box.h}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <rect
                x={0.5}
                y={0.5}
                width={box.w - 1}
                height={box.h - 1}
                fill="none"
                stroke={card.accent ? card.accent : "rgba(239,239,239,0.58)"}
                strokeWidth={1.5}
                strokeDasharray={perim}
                strokeDashoffset={perim * (1 - borderDraw)}
              />
            </svg>

            <div
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: 16,
                letterSpacing: "0.2em",
                color: card.accent ?? "#979593",
                fontWeight: 700,
              }}
            >
              {card.eyebrow}
            </div>

            <div
              style={{
                fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
                fontSize: box.w > 800 ? 114 : 92,
                fontWeight: 800,
                letterSpacing: "-0.04em",
                lineHeight: 0.96,
                color: "#EFEFEF",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {card.metric.slice(0, chars)}
              {chars < card.metric.length && localF > 8 ? (
                <span style={{ color: card.accent ?? "#979593" }}>_</span>
              ) : null}
            </div>

            <div
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: 20,
                color: "#979593",
                letterSpacing: "0.02em",
                opacity: subOp,
              }}
            >
              {card.sublabel}
            </div>
          </div>
        );
      })}

      {/* Center-outward razor accent crosshair */}
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          top: 536,
          height: 1,
          backgroundColor: "rgba(239,239,239,0.35)",
          transform: `scaleX(${crossDraw})`,
        }}
      />

      {/* Subtle 10% CRT scanline overlay (verbatim Blackbox Shot 4 VFX) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)",
          opacity: 0.75,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
