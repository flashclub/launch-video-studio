import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BinaryMatrixField } from "./BinaryMatrixField";

export interface PartnerBadgeItem {
  name: string;
  logoSrc?: string;
}

export interface TelemetryRadarFinaleProps {
  /** Official brand SVG/PNG logo path under public/. */
  brandLogoSrc: string;
  /** Main editorial product headline (bottom-left block, e.g. 'UNST33R'). */
  productHeadline: string;
  /** Platform URL / call-to-action subline (e.g. 'Now live at unst33r.si'). */
  platformSubline: string;
  /** Ecosystem partner badges appearing in settle phase. */
  partners: PartnerBadgeItem[];
  /** Signature accent color (default '#FF4D2E'). */
  accentColor?: string;
}

/**
 * Blackbox AI Shot 10 — Brutalist Telemetry Finale.
 * Deep void black (#010101) + slow binary rain + upper-center 3D tilted-to-flat circular
 * segmented telemetry visualization (rotateX 15deg -> 0deg) + asymmetrical bottom-left
 * editorial brand block + bottom-right ecosystem integration strip + signature glitch lock.
 */
export const TelemetryRadarFinale: React.FC<TelemetryRadarFinaleProps> = ({
  brandLogoSrc,
  productHeadline,
  platformSubline,
  partners,
  accentColor = "#FF4D2E",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slow camera push-in
  const stageScale = interpolate(frame, [0, 183], [0.98, 1.03], { extrapolateRight: "clamp" });

  // Circular telemetry radar settles from 15deg tilt -> flat 0deg
  const tiltX = interpolate(frame, [0, 48], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const radarScale = interpolate(frame, [0, 44], [0.82, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const radarRot = frame * 0.42;

  // Bottom-left editorial brand block slides up at f=38
  const blockSpr = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.9 },
  });
  const blockY = interpolate(blockSpr, [0, 1], [64, 0]);
  const blockOp = interpolate(frame, [36, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Ecosystem partner strip fades/scales in at f=74
  const partnerOp = interpolate(frame, [72, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Signature Blackbox digital glitch right before abrupt cut (f=172..177)
  const isEndGlitch = frame >= 172 && frame <= 177;
  const glitchX = isEndGlitch ? (frame % 2 === 0 ? 6 : -6) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#010101", overflow: "hidden" }}>
      <BinaryMatrixField
        columns={26}
        speed={1.4}
        mode="binary"
        bgColor="#010101"
        glyphColor="#4B4B4A"
        opacity={0.28}
      />

      <AbsoluteFill
        style={{
          transform: `scale(${stageScale}) translateX(${glitchX}px)`,
          transformOrigin: "50% 50%",
        }}
      >
        {/* Upper-center 3D tilted-to-flat circular segmented telemetry visualization */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 90,
            width: 470,
            height: 470,
            marginLeft: -235,
            perspective: 900,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 470,
              height: 470,
              transform: `rotateX(${tiltX}deg) scale(${radarScale})`,
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width={470} height={470} viewBox="0 0 470 470">
              {/* Outer segmented telemetry ring */}
              <g transform={`rotate(${radarRot} 235 235)`}>
                <circle
                  cx={235}
                  cy={235}
                  r={210}
                  fill="none"
                  stroke="rgba(241,241,241,0.22)"
                  strokeWidth={1.5}
                  strokeDasharray="34 14 8 14"
                />
                <circle
                  cx={235}
                  cy={235}
                  r={174}
                  fill="none"
                  stroke="rgba(241,241,241,0.42)"
                  strokeWidth={2}
                  strokeDasharray="110 38"
                />
                <circle cx={445} cy={235} r={5} fill={accentColor} />
                <circle cx={25} cy={235} r={4} fill="#F1F1F1" />
              </g>
              {/* Counter-rotating inner precision ring */}
              <g transform={`rotate(${-radarRot * 1.45} 235 235)`}>
                <circle
                  cx={235}
                  cy={235}
                  r={132}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth={2}
                  strokeDasharray="62 28 14 28"
                  opacity={0.85}
                />
                <circle
                  cx={235}
                  cy={235}
                  r={92}
                  fill="none"
                  stroke="rgba(241,241,241,0.24)"
                  strokeWidth={1}
                />
              </g>
              {/* Axis crosshairs */}
              <line x1={235} y1={10} x2={235} y2={62} stroke="rgba(241,241,241,0.45)" strokeWidth={1.5} />
              <line x1={235} y1={408} x2={235} y2={460} stroke="rgba(241,241,241,0.45)" strokeWidth={1.5} />
              <line x1={10} y1={235} x2={62} y2={235} stroke="rgba(241,241,241,0.45)" strokeWidth={1.5} />
              <line x1={408} y1={235} x2={460} y2={235} stroke="rgba(241,241,241,0.45)" strokeWidth={1.5} />
            </svg>
            {/* Center crisp official UNST33R emblem */}
            <Img
              src={staticFile(brandLogoSrc)}
              style={{
                position: "absolute",
                width: 146,
                height: "auto",
                filter: "drop-shadow(0 0 24px rgba(255,77,46,0.35))",
              }}
            />
          </div>
        </div>

        {/* Hairline horizontal divider separating radar from asymmetrical editorial footer */}
        <div
          style={{
            position: "absolute",
            left: 160,
            right: 160,
            top: 630,
            height: 1,
            backgroundColor: "rgba(241,241,241,0.18)",
            opacity: blockOp,
          }}
        />

        {/* Lower-left editorial product name block (exact Blackbox Shot 10 asymmetry) */}
        <div
          style={{
            position: "absolute",
            left: 160,
            top: 676,
            opacity: blockOp,
            transform: `translateY(${blockY}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 15,
              letterSpacing: "0.26em",
              color: accentColor,
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            ONE INDEPENDENT PATH
          </div>
          <div
            style={{
              fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
              fontSize: 84,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              color: "#F1F1F1",
              lineHeight: 0.96,
            }}
          >
            {productHeadline}
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 28,
              color: "#B4B4B4",
              marginTop: 18,
              letterSpacing: "0.02em",
            }}
          >
            {platformSubline}
          </div>
        </div>

        {/* Lower-right ecosystem partnership strip */}
        <div
          style={{
            position: "absolute",
            right: 160,
            top: 704,
            width: 680,
            opacity: partnerOp,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 20,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 14,
              letterSpacing: "0.24em",
              color: "#777776",
            }}
          >
            NATIVE AGENT INTEGRATIONS
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "flex-end",
              gap: 12,
            }}
          >
            {partners.map((p) => (
              <div
                key={p.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 18px",
                  border: "1px solid rgba(241,241,241,0.22)",
                  backgroundColor: "rgba(255,255,255,0.03)",
                }}
              >
                {p.logoSrc && (
                  <Img
                    src={staticFile(p.logoSrc)}
                    style={{
                      width: 22,
                      height: 22,
                      objectFit: "contain",
                      filter:
                        p.name === "CYBERSTRIKE"
                          ? "invert(1) brightness(1.4)"
                          : "none",
                    }}
                  />
                )}
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#EFEFEF",
                    letterSpacing: "0.06em",
                  }}
                >
                  {p.name}
                </span>
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 10,
              padding: "14px 28px",
              backgroundColor: accentColor,
              color: "#050505",
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.14em",
            }}
          >
            GET API KEY → UNST33R.SI
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
