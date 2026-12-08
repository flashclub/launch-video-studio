/**
 * Frame-locked tokens & verified product/paper data for `echomimic-v3-zh-9x16`.
 * Official Site: https://antgroup.github.io/ai/echomimic_v3/?hl=zh-Hans-CN
 * Official Repo: https://github.com/antgroup/echomimic_v3 (1,151 Stars · 139 Forks · Apache-2.0 · AAAI 2026 · arXiv:2507.03905)
 * Organization: Terminal Technology Department, Alipay, Ant Group (蚂蚁集团 · 支付宝终端技术部)
 * Visual Style: `crisp-daylight-hairline` × `airy-cobalt-elevation` × `polarity-kinetic-stomp`
 */

export const EM3_ZH_WIDTH = 1080;
export const EM3_ZH_HEIGHT = 1920;
export const EM3_ZH_FPS = 30;
export const EM3_ZH_TOTAL_FRAMES = 1961;

export const EM3_PALETTE = {
  bg: '#F6F9FF',
  bgPure: '#FFFFFF',
  surfaceTint: '#EFF6FF',
  surfaceMuted: '#F1F5F9',
  border: '#CBD5E1',
  ink: '#0F172A',
  inkSecondary: '#334155',
  inkMuted: '#64748B',
  // Ant Group / Alipay cobalt + EchoMimicV3 paper highlight (#8EADDE)
  antCobalt: '#1677FF',
  cobaltDeep: '#1D4ED8',
  cobaltSoft: '#DBEAFE',
  echoBlue: '#8EADDE',
  cyan: '#0EA5E9',
  emerald: '#10B981',
  emeraldDeep: '#059669',
  emeraldSoft: '#DCFCE7',
  coral: '#F43F5E',
  amber: '#F59E0B',
  violet: '#7C3AED',
  obsidian: '#090D16',
  darkCard: '#0F172A',
  darkElevated: '#1E293B',
} as const;

export const EM3_FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
export const EM3_FONT_MONO =
  '"JetBrains Mono", "SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

export interface Em3SceneSpec {
  id: string;
  start: number;
  duration: number;
  voOffset: number;
  wav: string;
  caption: string;
  tag: string;
}

export const EM3_SCENES: Em3SceneSpec[] = [
  {
    id: 's01_polarity_hook',
    start: 0,
    duration: 364,
    voOffset: 3,
    wav: 'echomimic-v3-zh-9x16/vo/01_s01_polarity_hook.wav',
    caption: '告别百亿参数臃肿拼凑 · 1.3B 单一模型统一多任务人体动画',
    tag: '01 · 范式破局',
  },
  {
    id: 's02_soup_of_tasks_modals',
    start: 364,
    duration: 376,
    voOffset: 3,
    wav: 'echomimic-v3-zh-9x16/vo/02_s02_soup_of_tasks_modals.wav',
    caption: 'Soup-of-Tasks × Soup-of-Modals · 五类任务与三路模态一统',
    tag: '02 · 双融合架构',
  },
  {
    id: 's03_multiscene_live_gallery',
    start: 740,
    duration: 291,
    voOffset: 3,
    wav: 'echomimic-v3-zh-9x16/vo/03_s03_multiscene_live_gallery.wav',
    caption: '中英口播 · 吉他弹唱 · 卡通角色 · 人景交互全场景实测',
    tag: '03 · 全场景实测',
  },
  {
    id: 's04_split_compare_ndpo',
    start: 1031,
    duration: 311,
    voOffset: 3,
    wav: 'echomimic-v3-zh-9x16/vo/04_s04_split_compare_ndpo.wav',
    caption: 'NDPO 循环训练抑畸变 · 同台对比重型模型细节完胜',
    tag: '04 · 同台画质对决',
  },
  {
    id: 's05_flash_12g_speed',
    start: 1342,
    duration: 323,
    voOffset: 3,
    wav: 'echomimic-v3-zh-9x16/vo/05_s05_flash_12g_speed.wav',
    caption: 'Flash 极速版：8 步采样 · 零人脸掩码 · 12G 显存开箱即跑',
    tag: '05 · Flash 极速版',
  },
  {
    id: 's06_open_source_cta',
    start: 1665,
    duration: 296,
    voOffset: 3,
    wav: 'echomimic-v3-zh-9x16/vo/06_s06_open_source_cta.wav',
    caption: '入选 AAAI 2026 · Apache 2.0 开源 · antgroup/echomimic_v3',
    tag: '06 · 全面开源',
  },
];

export const EM3_SFX = {
  click: 'echomimic-v3-zh-9x16/sfx/evolink_tactile_click_bloom.mp3',
  whoosh: 'echomimic-v3-zh-9x16/sfx/evolink_silk_whoosh.mp3',
  whip: 'echomimic-v3-zh-9x16/sfx/el_whip_whoosh.mp3',
  lock: 'echomimic-v3-zh-9x16/sfx/el_cert_lock_v2.mp3',
  resolve: 'echomimic-v3-zh-9x16/sfx/evolink_crystalline_resolve.mp3',
  chime: 'echomimic-v3-zh-9x16/sfx/el_brand_chime.mp3',
} as const;

export const EM3_ASSETS = {
  logoDark: 'echomimic-v3-zh-9x16/official/logo-dark-ink.png',
  logoLight: 'echomimic-v3-zh-9x16/official/logo-light-ink.png',
  algoFramework: 'echomimic-v3-zh-9x16/official/algo_framework.jpg',
  teaserMatrix: 'echomimic-v3-zh-9x16/official/teaser.jpg',
  iconGithub: 'echomimic-v3-zh-9x16/official/github.png',
  iconHf: 'echomimic-v3-zh-9x16/official/hugface.png',
  iconModelscope: 'echomimic-v3-zh-9x16/official/modelscope.png',
  iconArxiv: 'echomimic-v3-zh-9x16/official/arxiv.png',
  antMascot: 'echomimic-v3-zh-9x16/clips/ant_mascot_rgba.png',
  compareRefImg: 'echomimic-v3-zh-9x16/clips/compare_refimg.png',
  compareOmniVideo: 'echomimic-v3-zh-9x16/clips/compare_omniavatar.mp4',
  compareEchoVideo: 'echomimic-v3-zh-9x16/clips/compare_echomimicv3.mp4',
  compareEchoPoster: 'echomimic-v3-zh-9x16/clips/compare_echomimicv3.png',
  clipChSpeaker: 'echomimic-v3-zh-9x16/clips/ch_speaker.mp4',
  posterChSpeaker: 'echomimic-v3-zh-9x16/clips/ch_speaker.png',
  clipChHostess: 'echomimic-v3-zh-9x16/clips/ch_hostess.mp4',
  posterChHostess: 'echomimic-v3-zh-9x16/clips/ch_hostess.png',
  clipGuitar: 'echomimic-v3-zh-9x16/clips/guitar_sing.mp4',
  posterGuitar: 'echomimic-v3-zh-9x16/clips/guitar_sing.png',
  clipCartoon: 'echomimic-v3-zh-9x16/clips/cartoon_3d.mp4',
  posterCartoon: 'echomimic-v3-zh-9x16/clips/cartoon_3d.png',
  clipHoi: 'echomimic-v3-zh-9x16/clips/hoi_product.mp4',
  posterHoi: 'echomimic-v3-zh-9x16/clips/hoi_product.png',
} as const;

export const EM3_SOUP_TASKS = [
  {
    code: 'T2V',
    zh: '文生视频',
    maskHint: '全空时空掩码 · 文本驱动人体动态生成',
    color: '#1677FF',
  },
  {
    code: 'I2V',
    zh: '图生视频',
    maskHint: '首帧锚定掩码 · 单张人像唤醒自然动作',
    color: '#0EA5E9',
  },
  {
    code: 'FLF2V',
    zh: '首尾帧控制',
    maskHint: '首尾双帧掩码 · 精准过渡手势与姿态轨迹',
    color: '#7C3AED',
  },
  {
    code: 'Avatar Sync',
    zh: '全身音画同步',
    maskHint: '音频 + 文本协同 · 双手自然比划与躯干呼吸',
    color: '#059669',
  },
  {
    code: 'Lip Sync',
    zh: '局部唇形精修',
    maskHint: '嘴部局部重绘 · 毫秒级中英双语口型贴合',
    color: '#F43F5E',
  },
] as const;

export const EM3_GALLERY_SCENES = [
  {
    id: 'bilingual',
    title: '中英双语自然口播',
    shortTitle: '双语口播',
    badge: 'CH / EN SPEECH',
    video: EM3_ASSETS.clipChSpeaker,
    poster: EM3_ASSETS.posterChSpeaker,
    color: '#38BDF8',
    prompt: 'Actively gesturing with both hands · 眼神注视镜头 · 双手自然开合讲解',
    cfg: 'audio_cfg: 2.5 · text_cfg: 4.5 · 25fps',
  },
  {
    id: 'singing',
    title: '真人吉他弹唱律动',
    shortTitle: '吉他弹唱',
    badge: 'SINGING & GUITAR',
    video: EM3_ASSETS.clipGuitar,
    poster: EM3_ASSETS.posterGuitar,
    color: '#A78BFA',
    prompt: 'Left hand pressing fretboard chords · 右手节奏扫弦 + 歌唱呼吸同步',
    cfg: 'Wav2Vec2 声学特征 · 琴弦指法零穿模',
  },
  {
    id: 'cartoon',
    title: '3D / 2D 卡通跨风驱动',
    shortTitle: '3D 卡通',
    badge: 'CARTOON & MASCOT',
    video: EM3_ASSETS.clipCartoon,
    poster: EM3_ASSETS.posterCartoon,
    color: '#34D399',
    prompt: 'Stylized 3D character animation · 夸张微表情与肢体弹性泛化',
    cfg: '零专属微调 · 跨画风泛化 Stronger',
  },
  {
    id: 'hoi',
    title: '人景商品真实交互',
    shortTitle: '人景交互',
    badge: 'HUMAN-OBJECT HOI',
    video: EM3_ASSETS.clipHoi,
    poster: EM3_ASSETS.posterHoi,
    color: '#FB7185',
    prompt: 'Holding skincare bottle steadily · 手指握持商品零变形 · 电商口播',
    cfg: 'Coupled-Decoupled Attention · 物体结构锁死',
  },
] as const;

export const EM3_FLASH_CARDS = [
  {
    id: 'nomask',
    badge: 'NO FACE MASK',
    title: '无需人脸位置掩码',
    desc: '告别繁琐人脸检测框预处理，单图 + 音频直接推理，侧脸遮挡更稳健',
    cmd: 'use_un_ip_mask = False  # Flash 端到端直出',
    color: '#1677FF',
    soft: '#DBEAFE',
  },
  {
    id: 'gradio',
    badge: '12G GRADIO UI',
    title: '12G 量化网页界面即开即用',
    desc: '内置 mmgp 显存自动调度与 TeaCache 缓存加速，消费级显卡流畅出片',
    cmd: '$ python app_mm.py --max_vram 0.9',
    color: '#059669',
    soft: '#DCFCE7',
  },
  {
    id: 'comfyui',
    badge: 'COMFYUI WORKFLOW',
    title: 'ComfyUI 节点生态无缝集成',
    desc: '支持 768×768 高清输出与 >138 帧 Long Video CFG 长视频连贯生成',
    cmd: 'ComfyUI_EchoMimic · bash run_flash.sh',
    color: '#7C3AED',
    soft: '#F3E8FF',
  },
] as const;

export const EM3_CHANNELS = [
  {
    name: 'GitHub 代码仓',
    sub: 'antgroup/echomimic_v3',
    badge: '★ 1.2k · Apache 2.0',
    icon: EM3_ASSETS.iconGithub,
  },
  {
    name: 'HuggingFace',
    sub: 'BadToBest/EchoMimicV3',
    badge: 'Flash-Pro 权重',
    icon: EM3_ASSETS.iconHf,
  },
  {
    name: 'ModelScope 魔搭',
    sub: 'BadToBest/EchoMimicV3',
    badge: '国内高速直连 + Studio',
    icon: EM3_ASSETS.iconModelscope,
  },
  {
    name: 'AAAI 2026 论文',
    sub: 'arXiv: 2507.03905',
    badge: '支付宝终端技术部',
    icon: EM3_ASSETS.iconArxiv,
  },
] as const;
