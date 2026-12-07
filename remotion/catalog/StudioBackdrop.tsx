import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { CatalogThemeSpec } from './schema';
import type { VisualDesignTokens } from './themes';

/**
 * Procedural Visual Style Canvas Backdrop (`<StudioBackdrop>`)
 * Renders 15 distinct, non-studio-named environmental physics & material atmospheres
 * derived from frame-level audit across all 255 benchmark films.
 */
export const StudioBackdrop: React.FC<{
  tokens: VisualDesignTokens;
  theme: CatalogThemeSpec;
}> = ({ tokens, theme }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.045) * 38;
  const driftY = Math.cos(frame * 0.038) * 26;

  switch (tokens.preset) {
    case 'crisp-daylight-hairline': {
      const bg = tokens.isDark ? '#0B0B0E' : '#FAFAFA';
      const line = tokens.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(24,24,27,0.042)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
            backgroundSize: '120px 120px',
            pointerEvents: 'none',
          }}
        />
      );
    }

    case 'warm-archival-paper': {
      const bg = tokens.isDark ? '#161513' : '#F5F2EB';
      const line = tokens.isDark ? 'rgba(245,242,235,0.055)' : 'rgba(24,23,21,0.055)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
            backgroundSize: '96px 96px',
            backgroundPosition: `${(frame * 0.35).toFixed(1)}px 0px`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: 48,
              top: 42,
              fontFamily: tokens.fontMono,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: tokens.muted,
            }}
          >
            + ARCHIVAL GRID · 30FPS
          </div>
        </div>
      );
    }

    case 'obsidian-specular-matte': {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#050507',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {/* Gliding Anodized Silver Specular Sheen */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '-30%',
              width: 1400,
              height: 900,
              transform: `translate(calc(-50% + ${(driftX * 1.6).toFixed(1)}px), ${(driftY * 0.6).toFixed(1)}px) rotate(-14deg)`,
              background:
                'radial-gradient(ellipse, rgba(255,255,255,0.075) 0%, rgba(161,161,170,0.025) 45%, transparent 70%)',
              filter: 'blur(40px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 64,
              right: 64,
              top: 56,
              height: 1,
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.16) 50%, transparent 100%)',
            }}
          />
        </div>
      );
    }

    case 'neon-frosted-glass': {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#051015',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'radial-gradient(rgba(51,197,154,0.14) 1.2px, transparent 1.2px)',
              backgroundSize: '44px 44px',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '18%',
              top: '-18%',
              width: 1180,
              height: 760,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(51,197,154,0.34) 0%, rgba(14,56,56,0.28) 45%, transparent 72%)',
              filter: 'blur(34px)',
              transform: `translate(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px)`,
            }}
          />
          {[
            { x: 148, y: 180, s: 26, ph: 0 },
            { x: 1740, y: 230, s: 32, ph: 1.8 },
            { x: 1660, y: 840, s: 22, ph: 3.1 },
          ].map((sp, idx) => {
            const sc = 0.82 + Math.sin(frame * 0.14 + sp.ph) * 0.22;
            return (
              <svg
                key={idx}
                viewBox="0 0 40 40"
                style={{
                  position: 'absolute',
                  left: sp.x,
                  top: sp.y,
                  width: sp.s,
                  height: sp.s,
                  transform: `scale(${sc.toFixed(3)}) rotate(${(frame * 0.8).toFixed(1)}deg)`,
                }}
              >
                <path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill="#33C59A" />
              </svg>
            );
          })}
        </div>
      );
    }

    case 'iridescent-aurora-macos': {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: tokens.isDark ? '#0F131C' : '#F4F1EA',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: -140 + driftX * 1.4,
              top: -180 + driftY,
              width: 1120,
              height: 820,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,90,31,0.50) 0%, rgba(251,191,36,0.28) 46%, transparent 72%)',
              filter: 'blur(46px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -160 - driftX,
              bottom: -200 - driftY,
              width: 1180,
              height: 860,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(99,102,241,0.34) 0%, rgba(165,180,252,0.24) 48%, transparent 74%)',
              filter: 'blur(52px)',
            }}
          />
        </div>
      );
    }

    case 'airy-cobalt-elevation': {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: tokens.isDark
              ? 'linear-gradient(145deg, #090D16 0%, #0F172A 100%)'
              : 'linear-gradient(145deg, #F8FAFC 0%, #EFF6FF 55%, #DBEAFE 100%)',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -140 + driftX,
              bottom: -180 + driftY,
              width: 780,
              height: 780,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(37,99,235,0.20) 0%, transparent 68%)',
            }}
          />
        </div>
      );
    }

    case 'ultraviolet-hype-glow': {
      const bracketColor = tokens.isDark ? 'rgba(196,181,253,0.42)' : 'rgba(109,40,217,0.32)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: tokens.isDark
              ? 'radial-gradient(ellipse at 50% 42%, #241046 0%, #0D061A 72%)'
              : 'radial-gradient(ellipse at 50% 35%, #FFFFFF 0%, #F3E8FF 68%, #EDE9FE 100%)',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 920,
              height: 540,
              transform: `translate(calc(-50% + ${driftX.toFixed(1)}px), calc(-50% + ${driftY.toFixed(1)}px))`,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(139,92,246,0.30) 0%, rgba(236,72,153,0.14) 48%, transparent 72%)',
              filter: 'blur(36px)',
            }}
          />
          {/* Optical Viewfinder Corner Brackets */}
          {[
            { top: 38, left: 42, bt: true, bl: true },
            { top: 38, right: 42, bt: true, br: true },
            { bottom: 38, left: 42, bb: true, bl: true },
            { bottom: 38, right: 42, bb: true, br: true },
          ].map((b, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: b.top,
                bottom: b.bottom,
                left: b.left,
                right: b.right,
                width: 26,
                height: 26,
                borderTop: b.bt ? `2.5px solid ${bracketColor}` : undefined,
                borderBottom: b.bb ? `2.5px solid ${bracketColor}` : undefined,
                borderLeft: b.bl ? `2.5px solid ${bracketColor}` : undefined,
                borderRight: b.br ? `2.5px solid ${bracketColor}` : undefined,
              }}
            />
          ))}
        </div>
      );
    }

    case 'tactile-pastel-clay': {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: tokens.isDark
              ? 'linear-gradient(135deg, #161224 0%, #231934 100%)'
              : 'linear-gradient(135deg, #FFF7ED 0%, #FDF2F8 52%, #EEF2FF 100%)',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {[
            { x: 110, y: 150, r: 120, c1: '#FBCFE8', c2: '#F472B6', ph: 0 },
            { x: 1690, y: 760, r: 150, c1: '#DDD6FE', c2: '#A78BFA', ph: 2.1 },
            { x: 1640, y: 130, r: 86, c1: '#FED7AA', c2: '#FB923C', ph: 4.0 },
          ].map((orb, idx) => {
            const bob = Math.sin(frame * 0.07 + orb.ph) * 18;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: orb.x,
                  top: orb.y + bob,
                  width: orb.r,
                  height: orb.r,
                  borderRadius: '50%',
                  opacity: tokens.isDark ? 0.25 : 0.72,
                  background: `radial-gradient(circle at 32% 30%, #FFFFFF 0%, ${orb.c1} 38%, ${orb.c2} 100%)`,
                  boxShadow: `0 24px 48px ${orb.c2}33, inset -8px -10px 20px rgba(0,0,0,0.08)`,
                }}
              />
            );
          })}
        </div>
      );
    }

    case 'acid-pop-colorblock': {
      const bg = tokens.isDark ? '#111113' : '#ECFCCB';
      const slab = tokens.isDark ? '#166534' : '#84CC16';
      const dot = tokens.isDark ? 'rgba(163,230,53,0.16)' : 'rgba(9,9,11,0.12)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -180,
              top: -120,
              width: 760,
              height: '140%',
              background: slab,
              transform: `rotate(11deg) translateX(${(driftX * 0.4).toFixed(1)}px)`,
              borderLeft: tokens.isDark ? '3px solid #A3E635' : '4px solid #09090B',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(${dot} 2px, transparent 2px)`,
              backgroundSize: '28px 28px',
            }}
          />
        </div>
      );
    }

    case 'isometric-spatial-diorama': {
      const bg = tokens.isDark ? '#06131F' : '#F1F5F9';
      const stroke = tokens.isDark ? 'rgba(20, 184, 166, 0.16)' : 'rgba(15, 23, 42, 0.08)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {/* True 30-Degree Isometric Blueprint Lattice */}
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <pattern
                id="iso-spatial-grid"
                width="104"
                height="60"
                patternUnits="userSpaceOnUse"
                patternTransform={`translate(${(frame * 0.45).toFixed(1)}, 0)`}
              >
                <path
                  d="M 52 0 L 104 30 L 52 60 L 0 30 Z"
                  fill="none"
                  stroke={stroke}
                  strokeWidth="1.2"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#iso-spatial-grid)" />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: tokens.isDark
                ? 'radial-gradient(circle at 50% 48%, transparent 25%, #06131F 92%)'
                : 'radial-gradient(circle at 50% 48%, transparent 30%, #F1F5F9 94%)',
            }}
          />
        </div>
      );
    }

    case 'editorial-vector-story': {
      const bg = tokens.isDark ? '#0F172A' : '#FAF8F5';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {/* Mid-Century Flat Geometric Illustration Shapes */}
          <div
            style={{
              position: 'absolute',
              left: -80,
              bottom: -90,
              width: 360,
              height: 360,
              borderRadius: '0 100% 0 0',
              background: tokens.isDark ? 'rgba(234,88,12,0.18)' : '#FFEDD5',
              border: tokens.isDark ? '2px solid rgba(234,88,12,0.35)' : '2px solid #FDBA74',
              transform: `scale(${(1 + Math.sin(frame * 0.04) * 0.03).toFixed(3)})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -60,
              top: -60,
              width: 300,
              height: 300,
              borderRadius: '0 0 0 100%',
              background: tokens.isDark ? 'rgba(37,99,235,0.18)' : '#DBEAFE',
              border: tokens.isDark ? '2px solid rgba(59,130,246,0.35)' : '2px solid #93C5FD',
            }}
          />
        </div>
      );
    }

    case 'handdrawn-ink-sketch': {
      const bg = tokens.isDark ? '#141416' : '#FDFDFB';
      const dot = tokens.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(17,24,39,0.16)';
      const ink = tokens.isDark ? 'rgba(250,204,21,0.55)' : 'rgba(17,24,39,0.22)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            backgroundImage: `radial-gradient(${dot} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {/* Hand-Sketched Margin Doodle Accents */}
          <svg
            viewBox="0 0 220 90"
            style={{ position: 'absolute', left: 54, top: 44, width: 170, height: 70 }}
          >
            <path
              d="M 8 48 Q 45 14, 92 44 T 185 34"
              fill="none"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="8 8"
            />
          </svg>
        </div>
      );
    }

    case 'cyber-terminal-hud': {
      const sweepDeg = (frame * 2.4) % 360;
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#03080E',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(to bottom, rgba(34,197,94,0.04) 1px, transparent 1px), linear-gradient(to right, rgba(34,197,94,0.035) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          {/* Radar Range Rings */}
          {[420, 760, 1120].map((sz) => (
            <div
              key={sz}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: sz,
                height: sz,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: '1px dashed rgba(34, 197, 94, 0.16)',
              }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 960,
              height: 960,
              transform: `translate(-50%, -50%) rotate(${sweepDeg.toFixed(1)}deg)`,
              borderRadius: '50%',
              background: 'conic-gradient(from 0deg, rgba(34,197,94,0.12) 0deg, transparent 58deg)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 44,
              top: 36,
              fontFamily: tokens.fontMono,
              fontSize: 12,
              color: 'rgba(34,197,94,0.72)',
              letterSpacing: '0.12em',
            }}
          >
            {`SYS.TELEMETRY // FRAME_${String(frame).padStart(4, '0')}`}
          </div>
        </div>
      );
    }

    case 'live-cinema-ar-hybrid': {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 45%, #1F2430 0%, #0B0D13 78%)',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {/* Warm Anamorphic Bokeh Light Leak */}
          <div
            style={{
              position: 'absolute',
              left: '10%',
              top: '12%',
              width: 680,
              height: 440,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245,158,11,0.22) 0%, transparent 70%)',
              filter: 'blur(48px)',
              transform: `translate(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: '8%',
              bottom: '10%',
              width: 760,
              height: 480,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(56,189,248,0.20) 0%, transparent 72%)',
              filter: 'blur(52px)',
              transform: `translate(${(-driftX).toFixed(1)}px, ${(-driftY).toFixed(1)}px)`,
            }}
          />
        </div>
      );
    }

    case 'polarity-kinetic-stomp':
    default: {
      const bg = tokens.isDark ? theme.darkBg : theme.lightBg;
      const mark = tokens.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(9,9,11,0.22)';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: bg,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 44,
              bottom: 38,
              width: 36,
              height: 3,
              background: mark,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 44,
              top: 38,
              width: 36,
              height: 3,
              background: mark,
            }}
          />
        </div>
      );
    }
  }
};
