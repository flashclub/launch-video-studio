import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BinaryMatrixField } from "./BinaryMatrixField";

export interface DataStreamPolaritySplitProps {
  /** Short punchy headline typed inside the bottom matte-black card (<= 20 chars). */
  cardHeadline: string;
  /** Concise single-sentence technical explanation. */
  cardSubcopy: string;
  /** Floating code-snippet box anchored over the split seam (right side). */
  floatingCodeLines: string[];
  /** Optional accent tag color (default '#FF4D2E'). */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 8 — 50/50 Top-vs-Bottom Polarity Split.
 * Top 50%: high-velocity vertically scrolling monochrome digit matrix on #020202.
 * Bottom 50%: stark white horizontal strip (#EBEBEB) where a matte-black 0px-radius
 * rectangular card slides in from the left typing bold white text + floating code box right.
 */
export const DataStreamPolaritySplit: React.FC<DataStreamPolaritySplitProps> = ({
  cardHeadline,
  cardSubcopy,
  floatingCodeLines,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();

  const cardX = interpolate(frame, [0, 14], [-680, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const typedChars = Math.min(cardHeadline.length, Math.floor(Math.max(0, frame - 6) * 1.45));
  const subOp = interpolate(frame, [16, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const floatOp = interpolate(frame, [10, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const floatY = interpolate(frame, [10, 22], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020202", overflow: "hidden" }}>
      {/* Top 50%: dense monochrome scrolling digit stream */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "50%", overflow: "hidden" }}>
        <BinaryMatrixField
          columns={36}
          speed={5.2}
          mode="digits"
          bgColor="#020202"
          glyphColor="#6E6D6D"
          opacity={0.78}
        />
      </div>

      {/* Bottom 50%: stark white #EBEBEB horizontal band */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#EBEBEB",
        }}
      >
        {/* Sliding matte-black 0px-radius card from left edge */}
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 86,
            width: 960,
            height: 368,
            backgroundColor: "#050505",
            padding: "52px 58px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            transform: `translateX(${cardX}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 15,
              letterSpacing: "0.24em",
              color: accentColor,
              fontWeight: 700,
            }}
          >
            08 // STRUCTURED OUTPUT LAYER
          </div>
          <div
            style={{
              fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
              fontSize: 68,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              lineHeight: 1.02,
            }}
          >
            {cardHeadline.slice(0, typedChars)}
            {typedChars < cardHeadline.length ? <span style={{ color: accentColor }}>█</span> : null}
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 21,
              color: "#B4B4B4",
              lineHeight: 1.45,
              opacity: subOp,
            }}
          >
            {cardSubcopy}
          </div>
        </div>
      </div>

      {/* Floating dark ASCII/JSON code window bridging right seam */}
      <div
        style={{
          position: "absolute",
          right: 140,
          top: 430,
          width: 560,
          backgroundColor: "#0B0B0B",
          border: "1.5px solid #EFEFEF",
          padding: "28px 32px",
          boxSizing: "border-box",
          opacity: floatOp,
          transform: `translateY(${floatY}px)`,
          boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 13,
            letterSpacing: "0.2em",
            color: accentColor,
            marginBottom: 14,
          }}
        >
          LIVE STREAM · TOOL_CALLS
        </div>
        {floatingCodeLines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 18,
              color: idx === 0 ? "#EFEFEF" : "#9E9E9E",
              lineHeight: 1.55,
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export interface MatrixOverlayWhiteCardProps {
  /** Dominant 84px bold black headline inside the stark-white left card. */
  headline: string;
  /** Concise explanation below headline. */
  subcopy: string;
  /** Tag badge inside card (e.g. 'AUTHORIZED EVALS · AGENT WORKFLOWS'). */
  tag: string;
  /** Flickering top-right dark terminal stream lines. */
  terminalLines: string[];
  accentColor?: string;
}

/**
 * Blackbox AI Shot 9 — Continuous Full-Screen ASCII Matrix Carryover + Stark White Left Card.
 * High-density scrolling ASCII rain (#0B0B0B) persists beneath a sharp 0px-radius #FAF9F9
 * white card sliding rapidly from -10% X with a flickering top-right SSE overlay.
 */
export const MatrixOverlayWhiteCard: React.FC<MatrixOverlayWhiteCardProps> = ({
  headline,
  subcopy,
  tag,
  terminalLines,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();

  const cardX = interpolate(frame, [0, 15], [-192, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const cardOp = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const typedChars = Math.min(headline.length, Math.floor(Math.max(0, frame - 6) * 1.4));
  const bodyOp = interpolate(frame, [20, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flickerOp = 0.88 + (frame % 7 === 0 ? -0.14 : 0.08);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0B", overflow: "hidden" }}>
      {/* Continuous full-screen scrolling ASCII matrix */}
      <BinaryMatrixField
        columns={34}
        speed={4.6}
        mode="ascii"
        bgColor="#0B0B0B"
        glyphColor="#4A4949"
        opacity={0.72}
      />

      {/* Dominant stark-white #FAF9F9 left-aligned card (border-radius: 0) */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 295,
          width: 920,
          minHeight: 490,
          backgroundColor: "#FAF9F9",
          padding: "56px 64px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateX(${cardX}px)`,
          opacity: cardOp,
          boxShadow: "0 36px 96px rgba(0,0,0,0.68)",
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 15,
            letterSpacing: "0.22em",
            color: accentColor,
            fontWeight: 700,
          }}
        >
          {tag}
        </div>
        <div
          style={{
            fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: 82,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: "#050505",
          }}
        >
          {headline.slice(0, typedChars)}
          {typedChars < headline.length ? <span style={{ color: accentColor }}>_</span> : null}
        </div>
        <div
          style={{
            fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: 25,
            lineHeight: 1.45,
            color: "#333333",
            fontWeight: 500,
            opacity: bodyOp,
          }}
        >
          {subcopy}
        </div>
      </div>

      {/* Top-right flickering dark terminal stream overlay */}
      <div
        style={{
          position: "absolute",
          right: 140,
          top: 150,
          width: 560,
          backgroundColor: "rgba(5,5,5,0.94)",
          border: "1px solid rgba(250,249,249,0.35)",
          padding: "26px 30px",
          boxSizing: "border-box",
          opacity: flickerOp,
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 13,
            letterSpacing: "0.22em",
            color: "#979593",
            marginBottom: 14,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>SSE // STREAM ACTIVE</span>
          <span style={{ color: accentColor }}>● 200 OK</span>
        </div>
        {terminalLines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 16,
              color: idx === terminalLines.length - 1 ? "#FAF9F9" : "#8A8A8A",
              lineHeight: 1.6,
              opacity: frame >= idx * 7 ? 1 : 0,
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
