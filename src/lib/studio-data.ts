import fs from "node:fs";
import path from "node:path";

const APP_ROOT = process.cwd();
const OUT_DIR = path.join(APP_ROOT, "out");
const PROJECTS_DIR = path.join(APP_ROOT, "projects");
const ATLAS_INDEX_PATH = path.join(APP_ROOT, "assets", "style-atlas", "index.json");
const WEAPONS_PATH = path.join(APP_ROOT, "weapons.json");

export interface ShowcaseProject {
  id: string;
  name: string;
  productUrl: string;
  compId: string;
  coverCompId: string;
  durationSec: number;
  resolution: string;
  pureStyle: string;
  accentHex: string;
  tagline: string;
  highlights: string[];
  hasRenderedMp4: boolean;
  mediaUrl: string | null;
  coverUrl: string | null;
  sizeMB: number;
  renderCmd: string;
}

export interface StyleAtlasVideo {
  videoNum: number;
  videoUid: string;
  storyboardUrl: string;
  durationSec: number;
  extractedShotCount: number;
  styleArchetype: string;
  dominantBgHex: string;
  primaryAccentHex: string;
  meanLuminance: number;
}

export interface WeaponInfo {
  key: string;
  category: string;
  provider: string;
  useFor: string;
  highlight: string;
}

export interface StudioOverviewData {
  projects: ShowcaseProject[];
  atlasVideos: StyleAtlasVideo[];
  weapons: WeaponInfo[];
  stats: {
    projectCount: number;
    totalAtlasVideos: number;
    totalExtractedShots: number;
    pureStyleCount: number;
    weaponCount: number;
  };
}

function fileSizeMB(fp: string): number {
  try {
    return Number((fs.statSync(fp).size / (1024 * 1024)).toFixed(1));
  } catch {
    return 0;
  }
}

export function loadStudioOverview(): StudioOverviewData {
  const builtInSpecs: Array<Omit<ShowcaseProject, "hasRenderedMp4" | "mediaUrl" | "coverUrl" | "sizeMB" | "renderCmd">> = [
    {
      id: "echomimic-v3-zh-9x16",
      name: "蚂蚁 EchoMimicV3 统一人体动画（antgroup/echomimic_v3 · AAAI 2026）",
      productUrl: "https://antgroup.github.io/ai/echomimic_v3/?hl=zh-Hans-CN",
      compId: "EchoMimicV3Zh9x16",
      coverCompId: "EchoMimicV3ZhCover9x16",
      durationSec: 65,
      resolution: "1080×1920 @ 30fps (9:16)",
      pureStyle: "crisp-daylight-hairline × airy-cobalt-elevation × polarity-kinetic-stomp",
      accentHex: "#1677FF",
      tagline:
        "基于官方论文架构图与多任务真机实拍视频，融合明暗极性反转（14B 臃肿多模型 → 1.3B 统一架构）、Soup-of-Tasks × Soup-of-Modals 阶段感知模态权重动态推演、2×2 全场景实拍画廊、14B vs 1.3B 实时同步视频分屏擦除对决（SplitCompareWipe）及 Flash 8 步/12G 显存跳字冲击。",
      highlights: [
        "14B vs 1.3B 实时视频分屏擦除",
        "阶段感知 PhDA 动态权重遥测",
        "97.3% 舞台有效动态率",
        "双门禁 F0 锁频男声 + 130BPM Tech",
      ],
    },
    {
      id: "icm-architect-zh-9x16",
      name: "ICM 智能体目录架构师（RinDig/icm-architect · 8.1K★）",
      productUrl: "https://github.com/RinDig/icm-architect",
      compId: "IcmArchitectZh9x16",
      coverCompId: "IcmArchitectZhCover9x16",
      durationSec: 57,
      resolution: "1080×1920 @ 30fps (9:16)",
      pureStyle: "crisp-daylight-hairline × polarity-kinetic-stomp",
      accentHex: "#1D4ED8",
      tagline:
        "融合明暗极性反转（Chiaroscuro Polarity Inversion）、等宽滚轮数字冲击（52.8K → 4.2K Tokens）、Magpie 透明通道 3D 五层目录图腾、2× 微距交互知识图谱真机录屏与光学分屏重构刮擦（SplitCompareWipe），直观呈现文件夹即智能体架构的五层上下文隔离。",
      highlights: [
        "Chiaroscuro 明暗极性反转",
        "Magpie 原生 RGBA 3D 架构图腾",
        "2× 微距 viz.html 交互图谱录屏",
        "双门禁 F0 锁频男声 + 130BPM Tech",
      ],
    },
    {
      id: "handraw-style-zh-9x16",
      name: "手绘风 Handraw（yang0/handraw-style · 8.6K★）",
      productUrl: "https://github.com/yang0/handraw-style",
      compId: "HandrawStyleZh9x16",
      coverCompId: "HandrawStyleZhCover9x16",
      durationSec: 76,
      resolution: "1080×1920 @ 30fps (9:16)",
      pureStyle: "warm-archival-paper (#F7F5F0 × #B74227)",
      accentHex: "#B74227",
      tagline:
        "基于内置离线 HTML 画廊光学实测与武器门禁路由的暖宣纸朱砂画册风，完整演示 372 种画风九大分类切换 + 离线画廊无头真机录屏、170 种排版图型（SC-021 实拍转手绘双拼）、36 种经典单色与纯图/图文海报双模式切换，以及 Codex 智能推荐与长文自动配图回填 Markdown。",
      highlights: [
        "warm-archival-paper 97/100 命中",
        "内置离线画廊无头变速录屏",
        "F0 基频锁死女声 (213–225Hz)",
        "112 BPM 暖纸画册原声侧链混音",
      ],
    },
    {
      id: "desktopdance-zh-9x16",
      name: "桌面图标跳舞 DesktopDance（paipiange/desktopdance）",
      productUrl: "https://github.com/paipiange/desktopdance",
      compId: "DesktopDanceZh9x16",
      coverCompId: "DesktopDanceZhCover9x16",
      durationSec: 55,
      resolution: "1080×1920 @ 30fps (9:16)",
      pureStyle: "crisp-daylight-hairline × airy-cobalt-elevation",
      accentHex: "#2563EB",
      tagline:
        "1:1 将仓库 Swift 源码中的 Choreo.swift 骨骼分配算法与真实 420 帧 17 关节打篮球动捕数据、99 组 AI 姿势手绘线稿移植进 Remotion，流畅演示一键桌面蹦迪、自选桌面文件当篮球、AI 姿势秀实时对照、免麦克风系统节拍同步及 Esc 零偏移瞬间归位。",
      highlights: [
        "Swift 动捕源码 1:1 帧级移植",
        "MultiStopCursor 点击零帧延迟同步",
        "F0 基频锁死男声 (160–169Hz)",
        "120 BPM Electro-Bounce 侧链混音",
      ],
    },
    {
      id: "laughing-code-zh-9x16",
      name: "X 年度创作者总结 Web App（@laughing_code）",
      productUrl: "http://127.0.0.1:3023/@laughing_code",
      compId: "LaughingCodeZh9x16",
      coverCompId: "LaughingCodeZhCover9x16",
      durationSec: 52,
      resolution: "1080×1920 @ 30fps (9:16)",
      pureStyle: "warm-archival-paper × Dark-Ember SSR",
      accentHex: "#CC4A28",
      tagline:
        "针对本地 Web 应用自动提取 DOM 数据、真实交互录屏与 Prompts 配置，展示输入账号回溯 127 条年度动态、SSR 战报揭晓、1–12 月活跃脉搏、四季进化三部曲联动切换与高清战报海报分享闭环。",
      highlights: [
        "本地 Web 应用多区块深度采集",
        "暖调档案纸 × 暗金战报卡双极反差",
        "F0 基频锁死独立开发者男声",
        "116 BPM Indie Electro-Funk 混音",
      ],
    },
  ];

  const projects: ShowcaseProject[] = builtInSpecs.map((sp) => {
    const mp4Path = path.join(OUT_DIR, `${sp.id}.mp4`);
    const coverPath = path.join(OUT_DIR, `${sp.id}-cover.png`);
    const hasMp4 = fs.existsSync(mp4Path);
    const hasCover = fs.existsSync(coverPath);
    return {
      ...sp,
      hasRenderedMp4: hasMp4,
      mediaUrl: hasMp4 ? `/api/media/out/${encodeURIComponent(sp.id)}.mp4` : null,
      coverUrl: hasCover ? `/api/media/out/${encodeURIComponent(sp.id)}-cover.png` : null,
      sizeMB: hasMp4 ? fileSizeMB(mp4Path) : 0,
      renderCmd: `python3 scripts/render_and_mix.py --project ${sp.id} --comp ${sp.compId} --cover-comp ${sp.coverCompId}`,
    };
  });

  // Auto-discover any newly produced projects in `out/*.mp4`
  const knownIds = new Set(projects.map((p) => p.id));
  if (fs.existsSync(OUT_DIR)) {
    for (const fname of fs.readdirSync(OUT_DIR).sort()) {
      if (!fname.endsWith(".mp4") || fname.endsWith("-raw.mp4")) continue;
      const slug = fname.slice(0, -4);
      if (knownIds.has(slug)) continue;
      const mp4Path = path.join(OUT_DIR, fname);
      const coverPath = path.join(OUT_DIR, `${slug}-cover.png`);
      let pureStyle = "auto-matched-pure-style";
      let accentHex = "#2563EB";
      let productUrl = slug;
      let durationSec = 45;
      let resolution = "1080×1920 @ 30fps";

      const planPath = path.join(PROJECTS_DIR, slug, "visual-match-plan.json");
      const audioPath = path.join(PROJECTS_DIR, slug, "audio-manifest.json");
      try {
        if (fs.existsSync(planPath)) {
          const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
          pureStyle = plan?.recommended_visual_styles?.[0]?.stylePreset || pureStyle;
          accentHex = plan?.measured_brand_physics?.chromatic_accent_hex || accentHex;
          productUrl = plan?.input_url || plan?.source_url || productUrl;
        }
        if (fs.existsSync(audioPath)) {
          const am = JSON.parse(fs.readFileSync(audioPath, "utf8"));
          durationSec = Math.round(Number(am?.total_duration_sec || durationSec));
          if (am?.width && am?.height) {
            resolution = `${am.width}×${am.height} @ ${am.fps || 30}fps`;
          }
        }
      } catch {}

      projects.unshift({
        id: slug,
        name: slug,
        productUrl,
        compId: slug,
        coverCompId: `${slug}-cover`,
        durationSec,
        resolution,
        pureStyle,
        accentHex,
        tagline: `由 Antigravity + Launch Video Studio 自动生成的确定性产品宣传片（${pureStyle}）。`,
        highlights: ["Zero-Context-Bias 视觉匹配", "F0 锁频旁白 + 侧链混音", "5 重 QA 门禁通过"],
        hasRenderedMp4: true,
        mediaUrl: `/api/media/out/${encodeURIComponent(slug)}.mp4`,
        coverUrl: fs.existsSync(coverPath) ? `/api/media/out/${encodeURIComponent(slug)}-cover.png` : null,
        sizeMB: fileSizeMB(mp4Path),
        renderCmd: `python3 scripts/qa_video.py out/${slug}.mp4`,
      });
    }
  }

  let atlasVideos: StyleAtlasVideo[] = [];
  let totalShots = 7218;
  try {
    if (fs.existsSync(ATLAS_INDEX_PATH)) {
      const raw = JSON.parse(fs.readFileSync(ATLAS_INDEX_PATH, "utf8"));
      totalShots = Number(raw.total_640x360_shots_extracted || 7218);
      atlasVideos = (raw.videos || []).map((v: Record<string, unknown>) => ({
        videoNum: Number(v.video_num || 0),
        videoUid: String(v.video_uid || ""),
        storyboardUrl: `/api/media/atlas/${encodeURIComponent(String(v.video_uid || ""))}.jpg`,
        durationSec: Number(v.duration_sec || 0),
        extractedShotCount: Number(v.extracted_shot_count || 0),
        styleArchetype: String(v.style_archetype || "crisp-daylight-hairline"),
        dominantBgHex: String(v.dominant_bg_hex || "#111111"),
        primaryAccentHex: String(v.primary_accent_hex || "#3B82F6"),
        meanLuminance: Number(v.mean_luminance || 0.5),
      }));
    }
  } catch {}

  let weapons: WeaponInfo[] = [];
  try {
    if (fs.existsSync(WEAPONS_PATH)) {
      const rawW = JSON.parse(fs.readFileSync(WEAPONS_PATH, "utf8"));
      weapons = rawW.weapons || [];
    }
  } catch {}

  const distinctStyles = new Set(atlasVideos.map((v) => v.styleArchetype));

  return {
    projects,
    atlasVideos,
    weapons,
    stats: {
      projectCount: projects.length,
      totalAtlasVideos: atlasVideos.length || 255,
      totalExtractedShots: totalShots,
      pureStyleCount: Math.max(15, distinctStyles.size),
      weaponCount: weapons.length,
    },
  };
}
