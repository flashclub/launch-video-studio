/**
 * Exact F0-Pitch-Locked VO Timeline & Visual Tokens for `laughing-code-zh-9x16`
 * (`http://127.0.0.1:3023/@laughing_code` · X 年终总结 2026 · 「月球造梦产品经理」 · 1080x1920 @ 30fps).
 *
 * Pure Visual Style System (Zero Context Bias · Measured from Target DOM):
 *   `warm-archival-paper` (`#F6F4EF` / `#F1EEE7` canvas, `#E4DFD4` 1px Swiss hairlines, `#CC4A28` terracotta)
 *   × Dark-Ember SSR Battle Card Contrast (`#111116` -> `#2A1915`, `#FF6B3D` ember glow).
 */

export const LC_ZH_WIDTH = 1080;
export const LC_ZH_HEIGHT = 1920;
export const LC_ZH_FPS = 30;

export const LC_SCENES = [
  {
    id: 's01_input_hook',
    start: 0,
    frames: 200,
    voWav: 'laughing-code-zh-9x16/vo/01_s01_input_hook.wav',
    caption: '输入 X 主页链接一键回溯全年推文，生成毒舌年度精神状态鉴定',
  },
  {
    id: 's02_ssr_card',
    start: 200,
    frames: 275,
    voWav: 'laughing-code-zh-9x16/vo/02_s02_ssr_card.wav',
    caption: '@laughing_code 抽出 SSR「月球造梦产品经理」：几晚把月亮搬进浏览器',
  },
  {
    id: 's03_data_pulse',
    start: 475,
    frames: 238,
    voWav: 'laughing-code-zh-9x16/vo/03_s03_data_pulse.wav',
    caption: '全年 127 条动态 · 1.4 万浏览 · 晚 8 点发帖高峰，凌晨仅占 2%',
  },
  {
    id: 's04_four_acts',
    start: 713,
    frames: 286,
    voWav: 'laughing-code-zh-9x16/vo/04_s04_four_acts.wav',
    caption: '从死磕粒子与月球爆火却无人买单，进化到 1.9 万用户与 50% 付费试用',
  },
  {
    id: 's05_besties_prophecy',
    start: 999,
    frames: 224,
    voWav: 'laughing-code-zh-9x16/vo/05_s05_besties_prophecy.wav',
    caption: '盘点年度赛博搭子 · 2027 预言：学会忍住逢需求就打开 Cursor 的手',
  },
  {
    id: 's06_prompt_and_share',
    start: 1223,
    frames: 206,
    voWav: 'laughing-code-zh-9x16/vo/06_s06_prompt_and_share.wav',
    caption: '支持热改 prompts/system.md 重跑 · 一键导出高清海报点名搭子接力',
  },
  {
    id: 's07_cta',
    start: 1429,
    frames: 140,
    voWav: 'laughing-code-zh-9x16/vo/07_s07_cta.wav',
    caption: '打开 X 年终总结输入你的 @账号，测测 2026 专属年度人格',
  },
] as const;

export const LC_ZH_TOTAL_FRAMES = 1569; // 52.30s @ 30fps

export const LC_PALETTE = {
  paperBg: '#F6F4EF',
  paperWarm: '#F1EEE7',
  cardWhite: '#FFFFFF',
  hairline: '#E4DFD4',
  ink: '#17171B',
  muted: '#6E6B65',
  terracotta: '#CC4A28',
  ember: '#FF6B3D',
  emberGold: '#FFB36B',
  emeraldBg: '#EAF6EE',
  emeraldInk: '#22924E',
  ssrDark1: '#111116',
  ssrDark2: '#1B1924',
  ssrDark3: '#2C1914',
};

export const LC_FONTS = {
  sans: '-apple-system, "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "SF Pro Display", sans-serif',
  mono: '"JetBrains Mono", "SF Mono", ui-monospace, monospace',
};
