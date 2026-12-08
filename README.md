<div align="center">

# 🎬 Launch Video Studio

**丢给 AI 一个网址或 GitHub 链接，几分钟自动产出 1080p 产品宣传片 + 封面图**

<p>
  <a href="#-快速启动"><img src="https://img.shields.io/badge/Antigravity-Native-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Antigravity Native" /></a>
  <a href="#-为什么用-launch-video-studio"><img src="https://img.shields.io/badge/Remotion-4.0-0B84F3?style=for-the-badge&logo=react&logoColor=white" alt="Remotion 4" /></a>
  <a href="#-怎么让-ai-帮你生片"><img src="https://img.shields.io/badge/Format-9%3A16%20%7C%2016%3A9%201080p-111827?style=for-the-badge" alt="1080p Vertical & Horizontal" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <a href="#-为什么用-launch-video-studio">✨ 核心能力</a> ·
  <a href="#-快速启动">🚀 快速启动</a> ·
  <a href="#-密钥与配置说明">🔑 密钥说明</a> ·
  <a href="#-怎么让-ai-帮你生片">🎬 一句话生片</a> ·
  <a href="#-可选3-分钟搭一个-gpt-生图号池">🎨 免费生图号池</a> ·
  <a href="#-开发者与进阶用法">🛠️ 进阶命令</a>
</p>

<br />

<img src="./docs/images/hero-infographic.jpg" alt="Launch Video Studio — 发一个链接，自动生成 1080p 产品宣传片" width="920" />

</div>

---

## 💡 为什么用 Launch Video Studio？

| 能力 | 传统剪辑 / 模板工具 | Launch Video Studio |
| --- | --- | --- |
| **素材来源** | 手动截屏、抠 Logo、挨个贴文案 | 自动读取你的官网页面或 GitHub 源码，提取真实图标、界面与数据 |
| **视觉风格** | 套固定 PPT 模板，换个项目长得一样 | 内置 **255 支**商业参考图谱，按产品真实配色与气质自动定调 |
| **交互与节奏** | 干瘪的图片淡入淡出 | 真实录制网页交互，支持光标点击与界面状态同帧切换 |
| **声音与成片** | 自己找配音、踩点剪配乐、调音量 | 自动生成自然中英旁白、自动配乐避让人声、自带 **6 首配乐 + 20 组音效** |
| **交付质检** | 肉眼翻看，发朋友圈才发现黑屏/静音 | 出片前自动检测停顿帧、音画同步与微信/手机兼容封装 |

---

## 🚀 快速启动

### 第 1 步：克隆项目

```bash
git clone https://github.com/flashclub/launch-video-studio.git
cd launch-video-studio
```

### 第 2 步：一键初始化并启动（任选一种方式）

#### 方式 A：直接让 AI 帮你启动（推荐 · 零命令）

用 **Google Antigravity** 打开 `launch-video-studio` 文件夹，直接在对话框发一句：

```text
帮我启动项目
```

AI 会自动帮你完成全部准备工作：
- **智能检测包管理器**：本机有 `pnpm` 自动用 `pnpm`，没装 `pnpm` 自动用 Node 自带 `npm`，不用额外折腾；
- **智能检测 Python 与 FFmpeg**：自动寻找 `Python >= 3.10`、安装所需依赖（自动兼容 `uv` / `pip` / 虚拟环境），macOS 缺 FFmpeg 会自动补齐；
- **下载独立无头浏览器**：完全隔离运行，绝不触碰你自己的 Chrome 浏览器；
- **创建并引导配置 `.env`**：缺配音密钥时直接告诉你怎么免费获取并帮你写进 `.env`。

#### 方式 B：终端一条命令一键启动

如果你习惯在终端操作，在仓库根目录直接运行：

```bash
./setup.sh
```

脚本会交互式完成环境检测、依赖安装、`.env` 密钥配置与最终自检；看到 `READY!` 即表示准备就绪。

> **日常只用来做视频？到这里就结束了！** 直接跳到下面「[一句话生片](#-怎么让-ai-帮你生片)」，**不需要启动任何 Web 前端服务**。

#### 可选：启动本地展映台 / 动画时间轴预览

如果你想在浏览器里浏览作品、查看 255 套风格图谱，或逐帧微调某个动画镜头，可按需运行：

```bash
npm run dev      # 启动本地作品展映台与风格图谱浏览器 -> http://localhost:3025
npm run studio   # 启动 Remotion Studio 逐帧预览时间轴
```

---

## 🔑 密钥与配置说明

所有配置统一放在根目录的 `.env` 中（由「帮我启动项目」或 `./setup.sh` 自动生成，模板见 [`.env.example`](./.env.example)）：

| 配置项 | 是否必填 | 费用 | 作用 |
| --- | :---: | :---: | --- |
| **`FISHAUDIO_API_KEY`** | **必填** | **免费额度** | 生成自然流畅的中英文解说配音，在 [fish.audio](https://fish.audio/zh-CN/app/api-keys) 注册即可免费获取 |
| **`KIE_API_KEY`** | 可选 | 付费 | 想为每支视频单独定制全新配乐时填写；**留空也能直接出片**（自动匹配仓库自带的 6 首高质量配乐 + 20 组音效） |
| **Magpie GPT 生图号池** | 可选 | 复用号池 | 需要额外生成透明底 3D 道具、概念图标或封面氛围图时使用，接本机 Magpie 即可 |

---

## 🎬 怎么让 AI 帮你生片

环境就绪后，在 Antigravity 对话框里把 **链接 + 你想要的风格/方向** 直接发给 AI 即可：

**示例 1：中文竖版短视频（适合抖音 / 小红书 / 视频号）**
```text
竖版 中文
https://github.com/your-org/your-repo
```

**示例 2：指定重点卖点**
```text
给 https://your-product.com 做个 45 秒中文竖版宣传片，
重点突出一键上手、实时预览和开源免费三大卖点
```

**示例 3：英文横版发布片（适合 YouTube / X / Product Hunt）**
```text
Make a 45-second 16:9 English launch video for https://your-product.com
focusing on developer experience and live interactive playground
```

制作完成后，AI 会自动把成片与封面放到 `out/` 目录并给出直达链接：
- 🎞️ 成片视频：`out/<项目名>.mp4`（`1080p`、`30fps`、兼容微信 / Telegram / Safari / iOS 秒开播放）
- 🖼️ 配套封面：`out/<项目名>-cover.png`

---

## 🎨 可选：3 分钟搭一个 GPT 生图号池

如果想让 AI 在制作视频时能随时调用最新 GPT 生图模型生成透明底道具或封面氛围背景，推荐使用开源 Magpie 插件 [**`yang0/magpie-gptfree`**](https://github.com/yang0/magpie-gptfree) 搭建本地多账号轮询号池：

1. **安装插件**：打开 [Magpie](https://github.com/yetone/magpie) → 点击顶部 **「插件」→「发现」** → 在底部输入框填入仓库地址：
   ```text
   https://github.com/yang0/magpie-gptfree
   ```
   （简写 `github:yang0/magpie-gptfree` 同样有效）→ 点击 **「安装」**。
2. **导入账号入池**：点击 **「GPT号池」→「批量导入」**，粘贴账号文本（支持 `邮箱----密码----2FA密钥`）或网页授权登录；插件自动接管后台登录、多账号轮询、限流自动切换和实时生图额度统计。
3. **验证连通**：本项目默认已指向本地 Magpie 地址（`http://127.0.0.1:3425/v1`）及 **`gptfree-pool/gpt-image-2.6`** 模型（亦支持 `gpt-image-2.6-flare` / `gpt-image-2.6-sunburst` / `gpt-image-2`），运行以下命令即可测试：
   ```bash
   python3 scripts/magpie_image_gen.py --check
   ```

---

## 🛠️ 开发者与进阶用法

<details>
<summary>展开查看常用 CLI 工具、渲染命令与项目目录结构</summary>

### 常用维护命令

```bash
./setup.sh                    # 交互式一键检测环境、安装依赖与配置 .env
./setup.sh --reconfigure      # 重新配置 .env 中的各项密钥
./setup.sh --check            # 仅运行环境就绪体检（scripts/doctor.py）
npm run typecheck             # 检查 TypeScript 与 Remotion 类型
```

### 一键渲染并混音任意项目

```bash
python3 scripts/render_and_mix.py \
  --project <project-slug> \
  --comp <MainCompId> \
  --cover-comp <CoverCompId>
```

### 核心脚本工具箱

| 脚本 | 说明 |
| --- | --- |
| `./setup.sh` | 自动检测 Node（`pnpm`/`npm`）、Python（`uv`/`pip`/`.venv`）、FFmpeg 与无头浏览器并配置 `.env` |
| `scripts/doctor.py` | 一键体检全部依赖、素材图谱、Fish Audio 密钥与 Magpie 网关配置 |
| `scripts/capture_site.mjs` | 隔离无头浏览器抓取页面多屏截图、配色、文案与交互评分 |
| `scripts/record_live_demo.mjs` | 无头真机交互录屏（自动加速等待帧） |
| `scripts/recommend_visual_plan.py` | 按页面实测特征匹配 255 套视觉参考并生成项目武器方案 |
| `scripts/build_audio.py` | 合成 Fish Audio 稳音高旁白、匹配/生成 BGM 并准备交互音效 |
| `scripts/magpie_image_gen.py` | 调用本地 Magpie GPT 号池生成/编辑图片（支持透明底 RGBA PNG） |
| `scripts/render_and_mix.py` | 一键渲染封面与 1080p 成片、执行人声避让混音并运行自动质检 |
| `scripts/qa_video.py` | 检查静止停顿帧、音轨连续性与全平台兼容编码，导出质检关键帧 |

### 目录结构

```text
launch-video-studio/
├── setup.sh                              # 智能一键初始化脚本
├── GEMINI.md / AGENTS.md                 # Antigravity 自动加载规则（含「帮我启动项目」响应）
├── .agents/skills/launch-video-producer/ # 核心五阶段出片工作流 Skill
├── assets/
│   ├── style-atlas/                      # 255 套视觉参考分镜图谱
│   ├── bgm-library/                      # 6 首完整高质量器乐配乐
│   └── sfx-library/                      # 20 组交互与转场音效
├── docs/images/                          # README 宣传信息图
├── projects/<slug>/                      # 各视频项目的采集档案、视觉方案与配音脚本
├── public/<slug>/                        # Remotion 加载的官方素材、旁白与音效
├── remotion/                             # Remotion 动画共享组件、风格引擎与各项目源码
├── scripts/                              # 全流程自动化 CLI 脚本
└── src/                                  # 可选的本地作品展映与风格图谱 Web 界面
```

</details>

---

<div align="center">

如果这个项目帮你省下了做产品宣传片的时间，欢迎点一颗 ⭐ **Star** 支持！

MIT License © Launch Video Studio

</div>
