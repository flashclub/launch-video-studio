import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export interface BinaryMatrixFieldProps {
  /** Density of columns (default 28). */
  columns?: number;
  /** Vertical scroll speed in px/frame (default 2.2). */
  speed?: number;
  /** Mode: 'binary' (0/1), 'digits' (0-9 spaced), or 'ascii' (alphanumeric symbols). */
  mode?: "binary" | "digits" | "ascii";
  /** Background color (default '#030303'). */
  bgColor?: string;
  /** Primary glyph color (default '#777776'). */
  glyphColor?: string;
  /** Overall opacity of the glyph layer (default 0.34). */
  opacity?: number;
  /** Optional height cap (default '100%'). */
  height?: number | string;
}

const ASCII_CHARS = "0123456789ABCDEF!>+=:;[]#/%@$&";

function seededGlyph(col: number, row: number, mode: "binary" | "digits" | "ascii"): string {
  const h = Math.abs((col * 73856093) ^ (row * 19349663) ^ 0x5bd1e995);
  if (mode === "binary") return (h & 1) === 0 ? "0" : "1";
  if (mode === "digits") return String(h % 10);
  return ASCII_CHARS[h % ASCII_CHARS.length];
}

/**
 * Blackbox AI Blueprint Primitive — Volumetric Sparse Binary / ASCII Matrix Field.
 * Used across Shots 1, 8, 9, and 10 of Obin Studio's Blackbox AI film.
 */
export const BinaryMatrixField: React.FC<BinaryMatrixFieldProps> = ({
  columns = 28,
  speed = 2.2,
  mode = "binary",
  bgColor = "#030303",
  glyphColor = "#777776",
  opacity = 0.34,
  height = "100%",
}) => {
  const frame = useCurrentFrame();
  const rowsPerCol = 24;
  const rowStep = 46;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        height,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "space-between",
          padding: "0 26px",
          opacity,
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: mode === "digits" ? 17 : 15,
          lineHeight: `${rowStep}px`,
          letterSpacing: mode === "digits" ? "0.28em" : "0.14em",
          color: glyphColor,
          userSelect: "none",
        }}
      >
        {Array.from({ length: columns }).map((_, c) => {
          const colSpeed = speed * (0.72 + ((c * 17) % 7) * 0.11);
          const scrollPx = (frame * colSpeed + c * 97) % (rowsPerCol * rowStep);
          const colOpacity = 0.38 + ((c * 13) % 5) * 0.14;
          const phaseFlip = Math.floor(frame / (4 + (c % 5)));

          return (
            <div
              key={c}
              style={{
                position: "relative",
                width: 22,
                height: "100%",
                opacity: colOpacity,
                transform: `translateY(${scrollPx - rowsPerCol * rowStep * 0.5}px)`,
              }}
            >
              {Array.from({ length: rowsPerCol * 2 }).map((__, r) => {
                const isBright = ((c * 11 + r * 7 + phaseFlip) % 19) === 0;
                const isBlank = mode === "binary" && ((c * 5 + r * 3) % 4) === 0;
                if (isBlank) {
                  return (
                    <div key={r} style={{ height: rowStep }}>
                      {" "}
                    </div>
                  );
                }
                const ch = seededGlyph(c, r + (isBright ? phaseFlip : 0), mode);
                return (
                  <div
                    key={r}
                    style={{
                      height: rowStep,
                      color: isBright ? "#EFEFEF" : glyphColor,
                      fontWeight: isBright ? 700 : 400,
                    }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
