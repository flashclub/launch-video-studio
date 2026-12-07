import type { CatalogSurface, CatalogThemeSpec } from './schema';

/**
 * 15 Pure Visual & Motion Design Styles distilled from frame-level visual audit of 255 videos.
 *
 * STRICT ARCHITECTURAL RULE:
 *   Classified 100% by visual material physics, lighting polarity, surface craft, typography,
 *   and motion grammar — NEVER named after or bucketed by agency/studio/channel!
 */
export type VisualStyleId =
  | 'crisp-daylight-hairline'
  | 'warm-archival-paper'
  | 'obsidian-specular-matte'
  | 'neon-frosted-glass'
  | 'iridescent-aurora-macos'
  | 'polarity-kinetic-stomp'
  | 'airy-cobalt-elevation'
  | 'ultraviolet-hype-glow'
  | 'tactile-pastel-clay'
  | 'acid-pop-colorblock'
  | 'isometric-spatial-diorama'
  | 'editorial-vector-story'
  | 'handdrawn-ink-sketch'
  | 'cyber-terminal-hud'
  | 'live-cinema-ar-hybrid';

export type VisualDesignTokens = {
  preset: VisualStyleId;
  label: string;
  zhLabel: string;
  craftFamily:
    | 'minimal-ui'
    | 'editorial-print'
    | 'dark-precision'
    | 'glass-atmosphere'
    | 'kinetic-contrast'
    | 'tactile-3d'
    | 'spatial-diagram'
    | 'illustrated-story'
    | 'cinema-hybrid';
  isDark: boolean;
  fg: string;
  muted: string;
  accent: string;
  accentSecondary: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  cardRadius: number;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
};

const SANS = '"SF Pro Display", "Inter", "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const EDITORIAL = '"Georgia", "Iowan Old Style", "Times New Roman", serif';
const ROUNDED = '"SF Pro Rounded", "Nunito", "Inter", -apple-system, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, monospace';

export const VISUAL_STYLE_CATALOG: Array<{
  styleId: VisualStyleId;
  zhLabel: string;
  craftFamily: VisualDesignTokens['craftFamily'];
  defaultPolarity: 'light' | 'dark' | 'mixed';
  bestForDomains: string;
  summary: string;
}> = [
  {
    styleId: 'crisp-daylight-hairline',
    zhLabel: '极简白昼细线 UI',
    craftFamily: 'minimal-ui',
    defaultPolarity: 'light',
    bestForDomains: 'Modern SaaS, CRM, Productivity, AI Workspace, macOS/Desktop Tools',
    summary: 'Alabaster #FAFAFA canvas, razor-sharp 1px #E4E4E7 hairlines, zero glow clutter & micro-UI focus.',
  },
  {
    styleId: 'warm-archival-paper',
    zhLabel: '暖米纸媒瑞士网格',
    craftFamily: 'editorial-print',
    defaultPolarity: 'light',
    bestForDomains: 'AI Research, Legal/FinTech, Knowledge Tools, Architectural Platforms',
    summary: 'Warm cream archival paper (#F5F2EB), 1.5px ink borders, offset hard shadows & ochre/emerald accents.',
  },
  {
    styleId: 'obsidian-specular-matte',
    zhLabel: '曜石暗黑微高光',
    craftFamily: 'dark-precision',
    defaultPolarity: 'dark',
    bestForDomains: 'Issue Trackers, Pro DevTools, Hardware Flagships, Enterprise Infrastructure',
    summary: 'Pitch-black #050507 dark-on-dark matte planes with 1px silver specular rims and restrained luxury.',
  },
  {
    styleId: 'neon-frosted-glass',
    zhLabel: '深渊霓虹磨砂玻璃',
    craftFamily: 'glass-atmosphere',
    defaultPolarity: 'dark',
    bestForDomains: 'AI Agents, Data Platforms, Web3/Crypto, Cloud Security',
    summary: 'Deep abyssal slate radial glow, translucent frosted glass cards, emerald/cyan rim light & matrix dust.',
  },
  {
    styleId: 'iridescent-aurora-macos',
    zhLabel: '弥散极光桌面玻璃',
    craftFamily: 'glass-atmosphere',
    defaultPolarity: 'light',
    bestForDomains: 'Voice AI, Creative Apps, No-Code Builders, Consumer AI Assistants',
    summary: 'Drifting coral-amber & periwinkle aurora mesh behind translucent macOS frosted white glass windows.',
  },
  {
    styleId: 'polarity-kinetic-stomp',
    zhLabel: '黑白极性反转快切',
    craftFamily: 'kinetic-contrast',
    defaultPolarity: 'mixed',
    bestForDomains: '15-30s Launch Hype, API Gateways, Speed/Performance Announcements',
    summary: 'High-contrast white <-> pitch-black frame polarity flips, oversized kinetic stomp type & single bold accent.',
  },
  {
    styleId: 'airy-cobalt-elevation',
    zhLabel: '云冰蓝轻盈悬浮',
    craftFamily: 'minimal-ui',
    defaultPolarity: 'light',
    bestForDomains: 'B2B Workflows, HR/Ops SaaS, Healthcare, FinTech Dashboards',
    summary: 'Soft cloud-ice daylight gradient (#EFF6FF), diffused cobalt shadows, rounded cards & crisp pills.',
  },
  {
    styleId: 'ultraviolet-hype-glow',
    zhLabel: '紫光景深快节奏',
    craftFamily: 'kinetic-contrast',
    defaultPolarity: 'dark',
    bestForDomains: 'GenAI Media, Marketing Automation, Creator Tools, Social Hype Reels',
    summary: 'Ultraviolet/magenta optical bloom, camera viewfinder corner brackets & optical depth blur.',
  },
  {
    styleId: 'tactile-pastel-clay',
    zhLabel: '马卡龙柔彩 3D 软胶',
    craftFamily: 'tactile-3d',
    defaultPolarity: 'light',
    bestForDomains: 'Consumer Apps, Commerce, Creator Monetization, EdTech, Friendly SaaS',
    summary: 'Soft peach/lavender candy canvas, rounded 3D matte-clay elevation shadows & bouncy spring cards.',
  },
  {
    styleId: 'acid-pop-colorblock',
    zhLabel: '高饱和波普大色块',
    craftFamily: 'kinetic-contrast',
    defaultPolarity: 'mixed',
    bestForDomains: 'Payments, Instant Transfers, Zero-Fee FinTech, Bold Rebrands',
    summary: 'Saturated electric lime / mustard Bauhaus color blocks, brutalist hard ink shadows & giant Swiss numerals.',
  },
  {
    styleId: 'isometric-spatial-diorama',
    zhLabel: '等轴测空间蓝图',
    craftFamily: 'spatial-diagram',
    defaultPolarity: 'dark',
    bestForDomains: 'Cloud Infrastructure, Blockchain/Protocols, Supply Chain, Data Pipelines',
    summary: '30-deg isometric spatial coordinate grid, modular 3D platform cards & glowing circuit pipelines.',
  },
  {
    styleId: 'editorial-vector-story',
    zhLabel: '扁平矢量叙事插画',
    craftFamily: 'illustrated-story',
    defaultPolarity: 'light',
    bestForDomains: 'Team Collaboration, Customer Support, SMB Operations, Human-Centric Explainers',
    summary: 'Warm stone-ivory canvas with organic mid-century vector geometry, clean outlines & narrative clarity.',
  },
  {
    styleId: 'handdrawn-ink-sketch',
    zhLabel: '手绘墨线草图风',
    craftFamily: 'illustrated-story',
    defaultPolarity: 'light',
    bestForDomains: 'Notes/Docs, Brainstorming, Scheduling, Indie Tools, Knowledge Wikis',
    summary: 'Dot-grid sketchbook paper (#FDFDFB), crisp 2px black marker borders & warm highlighter yellow callouts.',
  },
  {
    styleId: 'cyber-terminal-hud',
    zhLabel: '终端代码雷达 HUD',
    craftFamily: 'dark-precision',
    defaultPolarity: 'dark',
    bestForDomains: 'CLI Tools, Cybersecurity, Compilers/SDKs, Observability & Threat Detection',
    summary: 'Tactical #04080E terminal grid, radar range rings, monospace primary HUD & phosphor green/amber signals.',
  },
  {
    styleId: 'live-cinema-ar-hybrid',
    zhLabel: '实景电影空间玻璃',
    craftFamily: 'cinema-hybrid',
    defaultPolarity: 'dark',
    bestForDomains: 'Founder-Led Launches, Spatial Computing, Field Hardware, Enterprise Customer Stories',
    summary: 'Anamorphic cinema vignette & warm bokeh lighting paired with VisionOS spatial translucent glass HUDs.',
  },
];

export function resolveVisualStyleTokens(
  preset: VisualStyleId | undefined,
  theme: CatalogThemeSpec,
  surfaceOverride?: CatalogSurface
): VisualDesignTokens {
  const activePreset: VisualStyleId = preset ?? 'crisp-daylight-hairline';

  switch (activePreset) {
    case 'crisp-daylight-hairline': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Crisp Daylight Hairline',
        zhLabel: '极简白昼细线 UI',
        craftFamily: 'minimal-ui',
        isDark: dark,
        fg: dark ? '#FAFAFA' : '#09090B',
        muted: dark ? '#A1A1AA' : '#52525B',
        accent: theme.accent || '#18181B',
        accentSecondary: theme.accentSecondary || '#3B82F6',
        cardBg: dark ? '#121215' : '#FFFFFF',
        cardBorder: dark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #E4E4E7',
        cardShadow: dark ? '0 20px 50px rgba(0,0,0,0.50)' : '0 12px 36px rgba(9, 9, 11, 0.05)',
        cardRadius: 16,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'warm-archival-paper': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Warm Archival Paper',
        zhLabel: '暖米纸媒瑞士网格',
        craftFamily: 'editorial-print',
        isDark: dark,
        fg: dark ? '#F5F2EB' : '#181715',
        muted: dark ? '#A8A29E' : '#57534E',
        accent: '#D97706',
        accentSecondary: '#059669',
        cardBg: dark ? '#211F1C' : '#FFFEFA',
        cardBorder: dark ? '1.5px solid rgba(245,242,235,0.28)' : '1.5px solid #181715',
        cardShadow: dark ? '6px 6px 0px rgba(0,0,0,0.45)' : '6px 6px 0px rgba(24,23,21,0.12)',
        cardRadius: 12,
        fontDisplay: EDITORIAL,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'obsidian-specular-matte': {
      return {
        preset: activePreset,
        label: 'Obsidian Specular Matte',
        zhLabel: '曜石暗黑微高光',
        craftFamily: 'dark-precision',
        isDark: true,
        fg: '#F4F4F5',
        muted: '#71717A',
        accent: '#E4E4E7',
        accentSecondary: '#6366F1',
        cardBg: 'linear-gradient(180deg, rgba(24,24,28,0.94) 0%, rgba(11,11,14,0.96) 100%)',
        cardBorder: '1px solid rgba(255, 255, 255, 0.14)',
        cardShadow: '0 32px 90px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.16)',
        cardRadius: 18,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'neon-frosted-glass': {
      return {
        preset: activePreset,
        label: 'Neon Frosted Glass',
        zhLabel: '深渊霓虹磨砂玻璃',
        craftFamily: 'glass-atmosphere',
        isDark: true,
        fg: '#ECFEFF',
        muted: '#94A3B8',
        accent: '#33C59A',
        accentSecondary: '#38BDF8',
        cardBg: 'rgba(9, 26, 32, 0.78)',
        cardBorder: '1.5px solid rgba(51, 197, 154, 0.58)',
        cardShadow: '0 30px 84px rgba(0,0,0,0.68), 0 0 38px rgba(51,197,154,0.20)',
        cardRadius: 24,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'iridescent-aurora-macos': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Iridescent Aurora Glass',
        zhLabel: '弥散极光桌面玻璃',
        craftFamily: 'glass-atmosphere',
        isDark: dark,
        fg: dark ? '#FAFAFA' : '#111827',
        muted: dark ? '#D1D5DB' : '#4B5563',
        accent: '#FF5A1F',
        accentSecondary: '#4F46E5',
        cardBg: dark ? 'rgba(17, 24, 39, 0.76)' : 'rgba(255, 255, 255, 0.84)',
        cardBorder: dark ? '1.5px solid rgba(255,255,255,0.18)' : '1.5px solid rgba(255,255,255,0.94)',
        cardShadow: '0 32px 88px rgba(17, 24, 39, 0.16)',
        cardRadius: 26,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'polarity-kinetic-stomp': {
      const dark = (surfaceOverride ?? theme.defaultSurface) === 'dark';
      return {
        preset: activePreset,
        label: 'Polarity Kinetic Stomp',
        zhLabel: '黑白极性反转快切',
        craftFamily: 'kinetic-contrast',
        isDark: dark,
        fg: dark ? '#FAFAFA' : '#09090B',
        muted: dark ? '#A1A1AA' : '#52525B',
        accent: theme.accent || '#E5484D',
        accentSecondary: theme.accentSecondary || '#0A7AFF',
        cardBg: dark ? '#141418' : '#FFFFFF',
        cardBorder: `1.5px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(9,9,11,0.12)'}`,
        cardShadow: dark ? '0 30px 84px rgba(0,0,0,0.62)' : '0 24px 64px rgba(9,9,11,0.09)',
        cardRadius: 24,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'airy-cobalt-elevation': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Airy Cobalt Elevation',
        zhLabel: '云冰蓝轻盈悬浮',
        craftFamily: 'minimal-ui',
        isDark: dark,
        fg: dark ? '#F8FAFC' : '#0F172A',
        muted: dark ? '#94A3B8' : '#475569',
        accent: '#2563EB',
        accentSecondary: '#0EA5E9',
        cardBg: dark ? '#0F172A' : '#FFFFFF',
        cardBorder: dark ? '1.5px solid rgba(59,130,246,0.35)' : '1.5px solid rgba(37,99,235,0.14)',
        cardShadow: '0 26px 68px rgba(37, 99, 235, 0.12)',
        cardRadius: 28,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'ultraviolet-hype-glow': {
      const dark = (surfaceOverride ?? 'dark') === 'dark';
      return {
        preset: activePreset,
        label: 'Ultraviolet Hype Glow',
        zhLabel: '紫光景深快节奏',
        craftFamily: 'kinetic-contrast',
        isDark: dark,
        fg: dark ? '#F5F3FF' : '#1E1B4B',
        muted: dark ? '#C4B5FD' : '#6D28D9',
        accent: '#8B5CF6',
        accentSecondary: '#EC4899',
        cardBg: dark ? 'rgba(28, 14, 56, 0.80)' : 'rgba(255, 255, 255, 0.90)',
        cardBorder: dark ? '1.5px solid rgba(167,139,250,0.48)' : '1.5px solid rgba(124,58,237,0.22)',
        cardShadow: '0 28px 76px rgba(124, 58, 237, 0.24)',
        cardRadius: 24,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'tactile-pastel-clay': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Tactile Pastel Clay',
        zhLabel: '马卡龙柔彩 3D 软胶',
        craftFamily: 'tactile-3d',
        isDark: dark,
        fg: dark ? '#FAF5FF' : '#1E1B4B',
        muted: dark ? '#CBD5E1' : '#64748B',
        accent: '#F43F5E',
        accentSecondary: '#8B5CF6',
        cardBg: dark ? '#1E1B2E' : '#FFFFFF',
        cardBorder: dark ? '2px solid rgba(244,63,94,0.35)' : '2px solid rgba(255,255,255,0.95)',
        cardShadow: dark
          ? '0 24px 60px rgba(0,0,0,0.5)'
          : '0 22px 48px rgba(139, 92, 246, 0.14), inset 0 -4px 0 rgba(226, 232, 240, 0.7)',
        cardRadius: 32,
        fontDisplay: ROUNDED,
        fontBody: ROUNDED,
        fontMono: MONO,
      };
    }

    case 'acid-pop-colorblock': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Acid Pop Colorblock',
        zhLabel: '高饱和波普大色块',
        craftFamily: 'kinetic-contrast',
        isDark: dark,
        fg: dark ? '#FAFAFA' : '#09090B',
        muted: dark ? '#D4D4D8' : '#27272A',
        accent: '#16A34A',
        accentSecondary: '#FACC15',
        cardBg: dark ? '#18181B' : '#FFFFFF',
        cardBorder: dark ? '2.5px solid #A3E635' : '2.5px solid #09090B',
        cardShadow: dark ? '8px 8px 0px #A3E635' : '8px 8px 0px #09090B',
        cardRadius: 18,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'isometric-spatial-diorama': {
      const dark = (surfaceOverride ?? 'dark') === 'dark';
      return {
        preset: activePreset,
        label: 'Isometric Spatial Diorama',
        zhLabel: '等轴测空间蓝图',
        craftFamily: 'spatial-diagram',
        isDark: dark,
        fg: dark ? '#F0FDFA' : '#0F172A',
        muted: dark ? '#94A3B8' : '#475569',
        accent: '#14B8A6',
        accentSecondary: '#38BDF8',
        cardBg: dark ? 'rgba(13, 31, 45, 0.86)' : '#FFFFFF',
        cardBorder: dark ? '1.5px solid rgba(20, 184, 166, 0.48)' : '1.5px solid rgba(15, 23, 42, 0.14)',
        cardShadow: dark
          ? '0 28px 72px rgba(2, 8, 23, 0.75), 0 10px 0 rgba(20, 184, 166, 0.18)'
          : '0 20px 50px rgba(15, 23, 42, 0.10), 0 8px 0 rgba(20, 184, 166, 0.22)',
        cardRadius: 20,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'editorial-vector-story': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Editorial Vector Story',
        zhLabel: '扁平矢量叙事插画',
        craftFamily: 'illustrated-story',
        isDark: dark,
        fg: dark ? '#F8FAFC' : '#1E293B',
        muted: dark ? '#94A3B8' : '#475569',
        accent: '#EA580C',
        accentSecondary: '#2563EB',
        cardBg: dark ? '#1E293B' : '#FFFFFF',
        cardBorder: dark ? '2px solid rgba(248,250,252,0.22)' : '2px solid #1E293B',
        cardShadow: dark ? '0 20px 48px rgba(0,0,0,0.45)' : '0 16px 36px rgba(30, 41, 59, 0.08)',
        cardRadius: 22,
        fontDisplay: ROUNDED,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'handdrawn-ink-sketch': {
      const dark = surfaceOverride === 'dark';
      return {
        preset: activePreset,
        label: 'Hand-Drawn Ink Sketch',
        zhLabel: '手绘墨线草图风',
        craftFamily: 'illustrated-story',
        isDark: dark,
        fg: dark ? '#FAFAFA' : '#111827',
        muted: dark ? '#A1A1AA' : '#4B5563',
        accent: '#EAB308',
        accentSecondary: '#2563EB',
        cardBg: dark ? '#18181B' : '#FFFFFF',
        cardBorder: dark ? '2px solid #FAFAFA' : '2.2px solid #111827',
        cardShadow: dark ? '4px 4px 0px #EAB308' : '4px 4px 0px #111827',
        cardRadius: 14,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'cyber-terminal-hud': {
      return {
        preset: activePreset,
        label: 'Cyber Terminal HUD',
        zhLabel: '终端代码雷达 HUD',
        craftFamily: 'dark-precision',
        isDark: true,
        fg: '#E2E8F0',
        muted: '#64748B',
        accent: '#22C55E',
        accentSecondary: '#38BDF8',
        cardBg: 'rgba(4, 12, 20, 0.90)',
        cardBorder: '1px solid rgba(34, 197, 94, 0.48)',
        cardShadow: '0 24px 64px rgba(0,0,0,0.80), 0 0 24px rgba(34, 197, 94, 0.14)',
        cardRadius: 10,
        fontDisplay: MONO,
        fontBody: SANS,
        fontMono: MONO,
      };
    }

    case 'live-cinema-ar-hybrid': {
      return {
        preset: activePreset,
        label: 'Live Cinema & Spatial Glass',
        zhLabel: '实景电影空间玻璃',
        craftFamily: 'cinema-hybrid',
        isDark: true,
        fg: '#FAFAFA',
        muted: '#CBD5E1',
        accent: '#38BDF8',
        accentSecondary: '#F59E0B',
        cardBg: 'rgba(24, 28, 38, 0.62)',
        cardBorder: '1.5px solid rgba(255, 255, 255, 0.28)',
        cardShadow: '0 32px 80px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        cardRadius: 28,
        fontDisplay: SANS,
        fontBody: SANS,
        fontMono: MONO,
      };
    }
  }
}
