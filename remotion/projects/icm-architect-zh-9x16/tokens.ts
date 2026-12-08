/**
 * Frame-locked tokens & verified repository data for `icm-architect-zh-9x16`.
 * Source: https://github.com/RinDig/icm-architect (8,059 Stars · 735 Forks · MIT · arXiv:2603.16021)
 * Visual Style: `crisp-daylight-hairline` × `airy-cobalt-elevation` (#F8FAFC / #FFFFFF × #1D4ED8 / #15803D / #C2410C)
 */

export const ICM_ZH_WIDTH = 1080;
export const ICM_ZH_HEIGHT = 1920;
export const ICM_ZH_FPS = 30;
export const ICM_ZH_TOTAL_FRAMES = 1714;

export const ICM_PALETTE = {
  bg: '#F6F8FC',
  bgGrid: '#E2E8F0',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  surfaceTint: '#EFF6FF',
  border: '#CBD5E1',
  borderStrong: '#94A3B8',
  ink: '#0F172A',
  inkSecondary: '#475569',
  inkMuted: '#64748B',
  // Exact palette from icm-architect/scripts/viz.py + GitHub daylight accent
  cobalt: '#1D4ED8',
  cobaltLight: '#3B82F6',
  cobaltSoft: '#DBEAFE',
  emerald: '#15803D',
  emeraldSoft: '#DCFCE7',
  terracotta: '#C2410C',
  terracottaSoft: '#FFEDD5',
  violet: '#7E22CE',
  violetSoft: '#F3E8FF',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  teal: '#0E7490',
  tealSoft: '#CFFAFE',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  darkCard: '#0F172A',
  darkSurface: '#1E293B',
  darkBorder: '#334155',
} as const;

export const ICM_FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
export const ICM_FONT_MONO =
  '"JetBrains Mono", "SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

export interface IcmSceneSpec {
  id: string;
  start: number;
  duration: number;
  voOffset: number;
  wav: string;
  caption: string;
  tag: string;
}

export const ICM_SCENES: IcmSceneSpec[] = [
  {
    id: 's01_pain_to_hook',
    start: 0,
    duration: 268,
    voOffset: 3,
    wav: 'icm-architect-zh-9x16/vo/01_s01_pain_to_hook.wav',
    caption: '别再堆编排代码：文件夹本身就是智能体架构',
    tag: '01 · 范式重构',
  },
  {
    id: 's02_five_layer_hierarchy',
    start: 268,
    duration: 288,
    voOffset: 3,
    wav: 'icm-architect-zh-9x16/vo/02_s02_five_layer_hierarchy.wav',
    caption: 'L0–L4 五层上下文隔离 · 单步稳压 < 8,000 Tokens',
    tag: '02 · 五层上下文',
  },
  {
    id: 's03_three_primitives_five_forms',
    start: 556,
    duration: 289,
    voOffset: 3,
    wav: 'icm-architect-zh-9x16/vo/03_s03_three_primitives_five_forms.wav',
    caption: '3 大原语 × 5 种工程形态 · 文件夹一开即懂状态',
    tag: '03 · 原语与形态',
  },
  {
    id: 's04_live_viz_and_gates',
    start: 845,
    duration: 282,
    voOffset: 3,
    wav: 'icm-architect-zh-9x16/vo/04_s04_live_viz_and_gates.wav',
    caption: '每步自带 Check 门禁 · links.py + viz.py 零依赖可视化',
    tag: '04 · 门禁与图谱',
  },
  {
    id: 's05_two_modes_walk_test',
    start: 1127,
    duration: 313,
    voOffset: 3,
    wav: 'icm-architect-zh-9x16/vo/05_s05_two_modes_walk_test.wav',
    caption: 'Build 从零搭建 × Restructure 旧库重构 · 零记忆盲走验收',
    tag: '05 · 双模式验收',
  },
  {
    id: 's06_universal_install_cta',
    start: 1440,
    duration: 274,
    voOffset: 3,
    wav: 'icm-architect-zh-9x16/vo/06_s06_universal_install_cta.wav',
    caption: '开放 Agent Skills 标准 · 全主流智能体无缝通用',
    tag: '06 · 跨平台即装',
  },
];

export const ICM_SFX = {
  click: 'icm-architect-zh-9x16/sfx/evolink_tactile_click_bloom.mp3',
  whoosh: 'icm-architect-zh-9x16/sfx/evolink_silk_whoosh.mp3',
  whip: 'icm-architect-zh-9x16/sfx/el_whip_whoosh.mp3',
  lock: 'icm-architect-zh-9x16/sfx/el_cert_lock_v2.mp3',
  resolve: 'icm-architect-zh-9x16/sfx/evolink_crystalline_resolve.mp3',
  chime: 'icm-architect-zh-9x16/sfx/el_brand_chime.mp3',
} as const;

export const ICM_LAYERS = [
  {
    layer: 'L0',
    file: 'AGENTS.md',
    question: '我在哪里？去哪儿找任务？',
    role: '全局路由入口',
    tokens: '300–800',
    color: '#1D4ED8',
    bg: '#DBEAFE',
    snippet: [
      '# Content Launch Workspace',
      '| 任务场景        | 跳转目录                    | 停止门禁      |',
      '| 启动新任务      | stages/01_research/CONTEXT  | 人工核验事实  |',
      '| 查看当前进度    | 扫描 stages/*/output/       | 汇报 check.md |',
    ],
  },
  {
    layer: 'L1',
    file: 'CONTEXT.md',
    question: '整条流水线怎么流转？',
    role: '管线总览图',
    tokens: '200–500',
    color: '#0E7490',
    bg: '#CFFAFE',
    snippet: [
      '# Pipeline Schema',
      '01_research -> 02_script -> 03_production',
      '规则：上一步 check.md 未写 pass，绝不进入下一步。',
    ],
  },
  {
    layer: 'L2',
    file: 'stages/02_script/CONTEXT.md',
    question: '这一步读什么、做什么、怎么验？',
    role: '核心控制点',
    tokens: '200–500',
    color: '#15803D',
    bg: '#DCFCE7',
    snippet: [
      '## Inputs',
      '- Working:   ../01_research/output/research.md',
      '- Reference: ../../_shared/voice.md',
      'Do NOT load: 其他阶段参考、历史产物、整个 _shared/',
      '## Check: 朗读确认逻辑，合格后写入 check.md -> pass',
    ],
  },
  {
    layer: 'L3',
    file: '_shared/ & references/',
    question: '每次都要遵守哪些稳定规则？',
    role: '工厂规则层',
    tokens: '500–2k',
    color: '#C2410C',
    bg: '#FFEDD5',
    snippet: [
      '_shared/voice.md          # 品牌口吻与禁用词',
      '_shared/design-system.md  # 配色色板与字号规范',
      '_templates/stage-CONTEXT  # 空白复制母版（绝不从零写）',
    ],
  },
  {
    layer: 'L4',
    file: 'stages/*/output/',
    question: '本次运行产出了什么工件？',
    role: '单次产物层',
    tokens: '按需加载',
    color: '#7E22CE',
    bg: '#F3E8FF',
    snippet: [
      'stages/01_research/output/research.md   [已完成]',
      'stages/02_script/output/script_draft.md [已修订]',
      'stages/02_script/output/check.md        [pass ✓]',
    ],
  },
] as const;

export const ICM_FORMS = [
  {
    id: 'pipeline',
    label: 'Pipeline 流水线',
    primitive: 'Sequence 编号序列',
    color: '#1D4ED8',
    soft: '#DBEAFE',
    desc: '按 01_ / 02_ / 03_ 依次流转，每步输出即下一步输入',
    tree: [
      'workspace/',
      '├─ AGENTS.md               # < 60 行全局路由',
      '├─ CONTEXT.md              # 一屏看懂全管线',
      '├─ stages/',
      '│  ├─ 01_research/         # {CONTEXT.md, output/}',
      '│  ├─ 02_script/           # {CONTEXT.md, check.md}',
      '│  └─ 03_production/       # 最终交付产物',
      '├─ _shared/                # 稳定工厂规则',
      '└─ _tools/links.py         # 自动断链检查',
    ],
  },
  {
    id: 'library',
    label: 'Record 档案库',
    primitive: 'Shelf 同构文件架',
    color: '#15803D',
    soft: '#DCFCE7',
    desc: '每份客户/项目档案从模板复制，自带状态行自动生成索引',
    tree: [
      'workspace/',
      '├─ AGENTS.md               # 身份与查询路由',
      '├─ _templates/record/      # 统一结构母版',
      '├─ _tools/index.py         # 自动重建 _index.md',
      '└─ records/',
      '   ├─ _index.md            # 脚本生成，严禁手改',
      '   ├─ acme-corp/           # status: active',
      '   └─ jane-doe/            # status: briefed',
    ],
  },
  {
    id: 'bundle',
    label: 'Knowledge 知识包',
    primitive: 'Shelf + Catalog 图谱',
    color: '#C2410C',
    soft: '#FFEDD5',
    desc: '访谈/论文原文零篡改，每条引用由 quotes.py 逐字溯源校验',
    tree: [
      'workspace/',
      '├─ sources/raw/            # 逐字原稿（只读）',
      '├─ concepts/               # 单概念卡片 + YAML 标签',
      '├─ claims/                 # 外部事实核验清单',
      '├─ plans/                  # 讲义/脚本路由路径',
      '└─ _tools/',
      '   ├─ quotes.py            # 逐字核对引用出处',
      '   └─ viz.py               # 生成交互知识图谱',
    ],
  },
  {
    id: 'sysmap',
    label: 'System Map 系统图',
    primitive: 'Catalog 影响索引',
    color: '#7E22CE',
    soft: '#F3E8FF',
    desc: '用 consumes/produces 映射组织与代码库，改一处秒知影响面',
    tree: [
      'workspace/',
      '├─ AGENTS.md               # 系统审计入口',
      '├─ objects/                # 核心数据实体与契约',
      '├─ processes/              # 业务流 consumes/produces',
      '├─ impact-index.md         # 变更波及范围图',
      '└─ _tools/links.py --graph # 输出 graph.jsonl',
    ],
  },
] as const;

export const ICM_AGENTS = [
  { name: 'Codex', path: '~/.agents/skills/icm-architect', badge: '原生通用目录' },
  { name: 'Gemini CLI', path: 'gemini skills install <repo>', badge: '一条命令直装' },
  { name: 'Claude Code', path: '~/.claude/skills/icm-architect', badge: '零改动复用' },
  { name: 'Cursor', path: '.cursor/skills/icm-architect', badge: '项目级共享' },
  { name: 'GitHub Copilot', path: 'Agent Skills 标准目录', badge: '开放协议' },
  { name: 'Hermes Agent', path: '~/.hermes/skills/icm-architect', badge: '跨模型兼容' },
] as const;
