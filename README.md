# Launch Video Studio 🎬

> **Antigravity 原生开源产品宣传片生产引擎** —— 克隆仓库后在 **Google Antigravity** 中打开，直接发一个 **GitHub 仓库链接 / 官网链接 / 本地应用地址** 并说一句方向（如 `竖版 中文` 或 `16:9 英文`），即可自动完成源码与光学采集、255 部纯视觉标杆匹配、F0 锁频配音、Remotion 帧级交互编排、侧链闪避混音与五重 QA 验收，确定性产出 `1080p` 成片与封面。

---

## ✨ 为什么做出来的视频不像“套壳模板”？

1. **零上下文惯性 + 255 部高清单视频分镜图谱（`assets/style-atlas/`）**
   - 每次接新链接时完全脱离聊天历史，由 `scripts/capture_site.mjs`（内置隔离无头浏览器，绝不触碰个人 Chrome）实测目标页面背景相对亮度、主色饱和度、代码块与交互评分；
   - 由 `scripts/recommend_visual_plan.py` 在 **15 大纯视觉与动效风格** × **255 部单视频独立高清分镜表（共 7,218 帧 `640×360` 实测镜头）** 中客观打分匹配，并强制 Agent 动工前目检 Top-2 高清参考分镜表。
2. **源码级真实资产提取（拒绝假 Logo 与编造数据）**
   - 面对 GitHub 仓库会自动浅克隆提取真实官方 SVG 图标、真实样张/数据集甚至直接将核心算法（如 Swift 骨骼动捕与编舞逻辑）1:1 移植进 Remotion 舞台；若仓库内置离线 HTML 画廊，则自动本地起服务做无头真机交互变速录屏（`scripts/record_live_demo.mjs`）。
3. **项目级确定性武器门禁（`REQUIRED` / `SELECTIVE` / `FORBIDDEN`）**
   - 由目标产品形态自动决定该启用哪些武器（例如开发者 CLI / 提示词图鉴默认 `FORBIDDEN` 角落真人口播与泛化 AI 视频素材，高交互页面 `REQUIRED` 真机无头录屏），并由 `scripts/qa_video.py` 做代码级拦截。
4. **同帧级光标点击联动 + F0 基频锁死旁白 + 广播级侧链混音**
   - `MultiStopCursor` 与 UI 卡片共享同一摄像机变换坐标系，点击瞬间零帧延迟切换页面状态且同步触发触感音效；
   - `scripts/build_audio.py` 内置 `16kHz` 自相关基频（F0）一致性门禁，彻底杜绝神经 TTS 中途破音或变调；
   - `scripts/render_and_mix.py` 自动执行 `3.1kHz` 人声避让 EQ + `sidechaincompress` 动态压限 + 全平台快启兼容封装（macOS 自动启用 `aac_at` 2-byte AAC-LC，完美兼容微信 / Telegram Web / Safari / iOS）。

---

## 🚀 3 分钟快速上手（支持零 API Key 免费开箱即用！）

### 1. 环境前置依赖

- **Node.js** `>= 20` & **pnpm**
- **Python** `>= 3.10` + `numpy` + `edge-tts`（免费神经网络中英配音）
- **FFmpeg**（含 `ffprobe` 与 `sidechaincompress` 滤镜）

macOS 一键准备环境：
```bash
brew install ffmpeg
pip3 install -r requirements.txt
```

### 2. 克隆与初始化

```bash
git clone <your-fork-or-repo-url> launch-video-studio
cd launch-video-studio

pnpm install
pnpm run setup   # 自动下载隔离版 chrome-headless-shell 并运行 doctor 环境自检
```

> 💡 **零密钥免费模式 vs 专业工作室模式（`.env`）**
> - **不配置任何 API Key 也能直接出片**：默认自动使用免费 `edge-tts` 神经网络配音 + 仓库自带的 **6 首跨风格完整器乐母带（`112–130 BPM`）** + **20 组高品质交互/转场音效**。
> - **追求商业级音色与定制配乐**：执行 `cp .env.example .env`，按需填入 `FISHAUDIO_API_KEY`（启用多抽 F0 基频锁死配音）、`KIE_API_KEY`（Suno V6 定制生成并永久归档配乐）或 `MULERUN_API_KEY`（受门禁控制的绿幕真人口播/AI 动态镜头）。

### 3. 在 Antigravity 中一句话生片

用 **Google Antigravity** 打开 `launch-video-studio` 目录（仓库根目录的 [`GEMINI.md`](./GEMINI.md)、[`AGENTS.md`](./AGENTS.md) 与 [`.agents/skills/launch-video-producer/SKILL.md`](./.agents/skills/launch-video-producer/SKILL.md) 会被自动识别挂载），直接在对话框发送：

```text
竖版 中文
https://github.com/yang0/handraw-style
```

或指定更多方向：

```text
给 https://github.com/paipiange/desktopdance 做个中文竖版视频，重点展示真实打篮球动捕、桌面文件当球和音乐节拍同步
```

```text
Make a 45-second 16:9 English launch film for https://your-product.com focusing on developer DX and live playground
```

---

## 📦 内置 3 个真实标杆案例（含完整源码与真实素材）

| 项目 Slug | 目标产品 / 仓库 | 实测命中纯视觉风格 | 亮点特征 |
| --- | --- | --- | --- |
| `handraw-style-zh-9x16` | [`yang0/handraw-style`](https://github.com/yang0/handraw-style)（手绘风 8.6K★） | `warm-archival-paper` (`#F7F5F0 × #B74227`) | 内置离线 HTML 画廊无头录屏 + `372×170×36` 三元提示词组装 + 1:1 无裁切样张展示 |
| `desktopdance-zh-9x16` | [`paipiange/desktopdance`](https://github.com/paipiange/desktopdance)（桌面图标跳舞） | `crisp-daylight-hairline × airy-cobalt-elevation` | 1:1 移植 Swift `Choreo.swift` 骨骼分配算法、420 帧 17 关节真实打篮球动捕与 99 组手绘线稿 |
| `laughing-code-zh-9x16` | `@laughing_code` 年度创作者总结 Web App | `warm-archival-paper × Dark-Ember SSR` | 多区块 DOM 实测数据提取、暖宣纸与暗金 SSR 战报双极反差、四季三部曲点击联动 |

本地预览工作台或单项目重渲：

```bash
pnpm dev          # 启动 Web 展映台与 255 视频纯视觉分镜浏览器 -> http://localhost:3025
pnpm studio       # 启动 Remotion Studio 逐帧时间轴预览

# 一键重渲任意内置标杆成片 + 封面 + 侧链混音 + 五重 QA 验收
python3 scripts/render_and_mix.py \
  --project handraw-style-zh-9x16 \
  --comp HandrawStyleZh9x16 \
  --cover-comp HandrawStyleZhCover9x16
```

---

## 🛠️ 核心流水线 CLI 工具箱

| 脚本 | 作用 |
| --- | --- |
| `python3 scripts/doctor.py` | 检查 Node、Python、FFmpeg 编码器、隔离无头浏览器、255 视觉图谱与 TTS/BGM 模式 |
| `node scripts/capture_site.mjs` | 隔离无头浏览器多页 `2x Retina` 懒加载水合抓拍、CSS 亮度/色板提取与交互评分 |
| `node scripts/record_live_demo.mjs` | 真实 CDP 光标交互录屏 + 静止等待帧最高 `5×` 自适应变速抽帧 |
| `python3 scripts/recommend_visual_plan.py` | 零上下文偏见计算 15 套纯视觉风格得分、链接单视频高清分镜表并生成 `weapon_routing_plan` |
| `python3 scripts/build_audio.py` | 读取 `voiceover-script.json` 合成 F0 锁频旁白、匹配/生成 BGM 并同步交互音效 |
| `python3 scripts/render_and_mix.py` | 一键渲染封面与 H.264 视频、执行 3.1kHz 避让侧链混音快启封装并运行五重 QA |
| `python3 scripts/qa_video.py` | 检测静止停顿帧（`>1.5s` / 片尾 `>0.5s`）、音轨掉底与外放频段、快启编码兼容与武器违规 |

---

## 📁 目录结构

```text
launch-video-studio/
├── GEMINI.md / AGENTS.md                 # Antigravity / Coding Agent 自动加载工作区规则
├── .agents/skills/launch-video-producer/ # 核心五阶段确定性生片 Skill 与核验清单
├── assets/
│   ├── style-atlas/                      # 255 部单视频 640×360 高清分镜表 + index.json
│   ├── bgm-library/                      # 6 首跨风格 (112–130 BPM) 完整器乐配乐母带
│   ├── sfx-library/                      # 20 组触感点击、丝滑转场、印章锁定等 UI 音效
│   └── video-library/                    # 可选绿幕抠像 / AI 动态素材归档目录
├── catalog-data/                         # 255 视频光学审计表与 2,661 镜头原子检索索引
├── projects/<slug>/                      # 每个视频项目的采集档案、视觉武器方案与配音脚本
├── public/<slug>/                        # 供 Remotion 加载的真实官方 SVG/图片、旁白与音效
├── remotion/
│   ├── shared/                           # MultiStopCursor、转场、透明绿幕图层等共享原语
│   ├── catalog/                          # 28 核心原子镜头模块 × 15 纯视觉风格主题引擎
│   └── projects/<slug>/                  # 各视频项目的帧级确定性 Remotion 组件源码
├── scripts/                              # 跨平台采集、路由、F0 锁频配音、混音与 QA 脚本
└── src/                                  # Next.js 16 本地展映与 255 纯视觉图谱浏览界面
```

---

## 📄 License

[MIT License](./LICENSE)
