export const HD_ZH_FPS = 30;
export const HD_ZH_WIDTH = 1080;
export const HD_ZH_HEIGHT = 1920;

export interface HandrawSceneSpec {
  id: string;
  start: number;
  frames: number;
  voWav: string;
  caption: string;
}

// Frame-locked to projects/handraw-style-zh-9x16/audio-manifest.json (total = 2,282f = 76.07s @ 30fps)
export const HD_SCENES: HandrawSceneSpec[] = [
  {
    id: 's01_pain_to_brand_hook',
    start: 0,
    frames: 409,
    voWav: 'handraw-style-zh-9x16/vo/01_s01_pain_to_brand_hook.wav',
    caption: '8,600+ 星开源「手绘风」：372 种画风 × 170 种排版 × 36 种单色编号词典',
  },
  {
    id: 's02_gallery_live_filter',
    start: 409,
    frames: 395,
    voWav: 'handraw-style-zh-9x16/vo/02_s02_gallery_live_filter.wav',
    caption: '内置离线画廊九大分类秒级检索 · 点击放大一键复制中英双语提示词',
  },
  {
    id: 's03_layouts_and_sc021',
    start: 804,
    frames: 406,
    voWav: 'handraw-style-zh-9x16/vo/03_s03_layouts_and_sc021.wav',
    caption: '170 种排版开箱即用 · SC-021 双拼图型将实拍照片自然转译为手绘故事',
  },
  {
    id: 's04_colors_and_dual_mode',
    start: 1210,
    frames: 427,
    voWav: 'handraw-style-zh-9x16/vo/04_s04_colors_and_dual_mode.wav',
    caption: '36 种经典单色统领高级基调 · 纯图模式与图文一体海报随时切换',
  },
  {
    id: 's05_smart_skill_workflows',
    start: 1637,
    frames: 399,
    voWav: 'handraw-style-zh-9x16/vo/05_s05_smart_skill_workflows.wav',
    caption: '零门槛智能推荐 · 文章字幕提炼隐喻封面 · 长文批量配图自动回填 Markdown',
  },
  {
    id: 's06_cta_open_source',
    start: 2036,
    frames: 246,
    voWav: 'handraw-style-zh-9x16/vo/06_s06_cta_open_source.wav',
    caption: '免费开源且支持商业使用 · GitHub 搜索 yang0/handraw-style',
  },
];

export const HD_ZH_TOTAL_FRAMES = 2282;

export const HD_PALETTE = {
  paperBg: '#F7F5F0',
  paperWarm: '#EFEAE0',
  cardWhite: '#FFFDF9',
  hairline: '#E3DDD1',
  ink: '#24211E',
  muted: '#766D62',
  cinnabar: '#B74227',
  cinnabarSoft: '#FCEEE9',
  klein: '#002FA7',
  sage: '#5F7A61',
  persimmon: '#D95B26',
  emerald: '#1E7E48',
  emeraldSoft: '#E7F6EC',
};

export const HD_FONTS = {
  serif: '"Songti SC", "Noto Serif CJK SC", "STSong", Georgia, serif',
  sans: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif',
  mono: '"JetBrains Mono", "SF Mono", Menlo, monospace',
};
