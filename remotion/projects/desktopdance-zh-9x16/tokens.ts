export const DD_ZH_FPS = 30;
export const DD_ZH_WIDTH = 1080;
export const DD_ZH_HEIGHT = 1920;

export interface DesktopDanceSceneSpec {
  id: string;
  start: number;
  frames: number;
  voWav: string;
  caption: string;
}

// Frame-locked to projects/desktopdance-zh-9x16/audio-manifest.json (total = 1,651f = 55.03s @ 30fps)
export const DD_SCENES: DesktopDanceSceneSpec[] = [
  {
    id: 's01_hook_assemble',
    start: 0,
    frames: 273,
    voWav: 'desktopdance-zh-9x16/vo/01_s01_hook_assemble.wav',
    caption: '点一下「开始蹦迪」，桌面文件与应用图标立刻拼成小人打篮球',
  },
  {
    id: 's02_basketball_pick',
    start: 273,
    frames: 273,
    voWav: 'desktopdance-zh-9x16/vo/02_s02_basketball_pick.wav',
    caption: '17 关节真实动捕 · 哪个桌面文件或软件当篮球由你自由挑',
  },
  {
    id: 's03_ai_pose_gallery',
    start: 546,
    frames: 322,
    voWav: 'desktopdance-zh-9x16/vo/03_s03_ai_pose_gallery.wav',
    caption: '拍片哥版新增 99 种 AI 姿势秀 · 实时同步姿势名与手绘线稿',
  },
  {
    id: 's04_music_and_sliders',
    start: 868,
    frames: 275,
    voWav: 'desktopdance-zh-9x16/vo/04_s04_music_and_sliders.wav',
    caption: '免麦克风直连系统音乐节拍 · 幅度、数量与图标名称现场可调',
  },
  {
    id: 's05_zero_risk_esc',
    start: 1143,
    frames: 308,
    voWav: 'desktopdance-zh-9x16/vo/05_s05_zero_risk_esc.wav',
    caption: '独立图层绝不动真实文件分毫 · 按一下 Esc 所有图标瞬间归位',
  },
  {
    id: 's06_cross_platform_cta',
    start: 1451,
    frames: 200,
    voWav: 'desktopdance-zh-9x16/vo/06_s06_cross_platform_cta.wav',
    caption: '支持 Mac 与 Windows 双平台 · 免费开源免安装即开即玩',
  },
];

export const DD_ZH_TOTAL_FRAMES = 1651;

export const DD_PALETTE = {
  bgTop: '#F7FAFF',
  bgMid: '#EEF4FF',
  bgBottom: '#E5EEFF',
  hairline: '#D5E1F5',
  ink: '#0F172A',
  muted: '#526077',
  cobalt: '#2563EB',
  violet: '#5B46F6',
  orange: '#F97316',
  emerald: '#16A34A',
  emeraldSoft: '#DCFCE7',
  stageTop: '#2B3B8C',
  stageBottom: '#0A0D29',
};

export const DD_FONTS = {
  sans: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif',
  mono: '"JetBrains Mono", "SF Mono", Menlo, monospace',
};
