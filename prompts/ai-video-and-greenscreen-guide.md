# AI 生视频、真人口播、绿幕抠像与永久资产沉淀手册

> **核心引擎**：`python3 scripts/mulerun_video_studio.py`  
> **路由真值表**：`catalog-data/mulerun-models.json`（实测 62 条存活 Studio 多模态路由：41 视频 + 17 图像 + 4 音频，加 30 款存活前沿 LLM）  
> **永久资产库**：`assets/video-library/` + `assets/video-library/manifest.json`  
> **Remotion 组件**：`remotion/shared/AlphaPresenterOverlay.tsx` + `CatalogComposer.tsx`（全系 22 个原子模块原生支持 `cutoutPresenter` 与 `backdropVideo`）

---

## 0. 零号门禁：由项目 `visual-match-plan.json` 决定是否启用，严禁凭会话印象硬塞！

**手拿锤子看啥都是钉子是业余行为。** 任何项目在调用 `mulerun_video_studio.py` 前，**必须先运行 `recommend_visual_plan.py`** 生成 `projects/<slug>/visual-match-plan.json` 并检查 `weapon_routing_plan.modalities`：
- **`mulerun_greenscreen_talking_head` 默认 `FORBIDDEN`**：在 255 部商业标杆片中，82%+ 的科技/SaaS/图库产品片**完全不使用角落真人口播**。开发者 CLI/API、B2B 工作台、高定服装/设计画册（观众要看满幅高清卡片与排版细节）严禁强塞角落口播人像！仅当产品本身聚焦数字人/教练/语音主播（`ai_avatar_or_creator_social`），或用户明确要求真人口播时才启用（且最多 `<=2` 段、总时长占比 `<=24%`）。
- **`mulerun_ai_broll_or_morph` 对纯软件/API/B2B SaaS 一律 `FORBIDDEN`**：绝不生成“假办公室白领敲发光电脑”的廉价素材感画面；仅对实体硬件、穿戴/服装上身动态、线下实景空间放行最多 `1` 段 `<=5s`（`<=14%` 时长）的高契合实拍感镜头。
- **代码硬拦截**：`mulerun_video_studio.py --project <slug>`、`compose_from_catalog.py` 与 `qa_video.py` 已内置自动门禁——若 `visual-match-plan.json` 判定 `FORBIDDEN`，脚本将直接拒绝调用 API 或在 QA 阶段判败（`WEAPON_POLICY_VIOLATION`）。

---

## 1. 铁律：一切获准生成的内容必须沉淀为可复用资产

1. **先查后生（避免重复花钱）**：每次制作新片前，先检索本地视频资产库：
   ```bash
   python3 scripts/mulerun_video_studio.py --list-assets
   python3 scripts/mulerun_video_studio.py --search-assets presenter
   ```
2. **严禁直接引用远程临时 CDN URL**：MuleRun 产物 OSS URL 具有时效性。所有通过 `mulerun_video_studio.py` 生成的视频都会**自动下载落盘**到 `assets/video-library/<category>/`，并把模型、Prompt、分辨率、时长、绿幕取色与消溢色指标追加记录进 `assets/video-library/manifest.json`。
3. **渲染前按需 Stage 到项目 `public/`**：永不移动或删除 `assets/video-library/` 中的母带，使用 `--project <slug>` 或 `--stage-asset <asset_id> --project <slug>` 将副本同步至 `public/<slug>/video-assets/` 供 Remotion `staticFile()` 调用。

---

## 2. 六大高阶视频武器与发挥姿势

### 武器 A：无边框绿幕真人口播（`talking-head --green-screen`）
告别呆板的方形画中画小框，让真人主理人或技术讲解员**无边框直接站在 3D UI 舞台前方讲解**：
```bash
# 1) 文生绿幕真人口播（自动注入 #00FF00 棚拍补光/白边轮廓光/禁绿衣负向词 + 自动抠像消溢色）
python3 scripts/mulerun_video_studio.py \
  --mode talking-head --green-screen \
  --model wan2.6-t2v-spark \
  --slug tech-founder-explain \
  --tags "founder,talking-head,cutout" \
  --prompt "Confident East Asian SaaS founder in matte navy sweater gesturing toward product UI while speaking clearly" \
  --aspect 16:9 --duration 5 \
  --project my-launch

# 2) 静态人像 + 语音驱动口型图生视频（支持传入 Fish Audio 生成的音频做口型同步）
python3 scripts/mulerun_video_studio.py \
  --mode talking-head --green-screen \
  --model wan2.6-i2v-spark \
  --image public/my-launch/founder-portrait.png \
  --audio-url public/my-launch/vo/hook.wav \
  --slug founder-lipsync-hook \
  --prompt "Founder speaking warmly to camera with subtle head nods and natural hand gesture" \
  --project my-launch
```
**自适应广播级绿幕管线（内置于 `mulerun_video_studio.py`）**：
- **三帧外框自动取色**：自动采样首/中/尾帧边缘背景的真实中位 RGB（解决 AI 将 `#00FF00` 渲染成 `#15E622` 等色偏问题）。
- **自适应容差自愈 + `despill` 消绿边**：自动检测抠像透明占比与主体保留率，抑制发丝与肩膀的绿色反光，输出 VP9 透明通道 `.alpha.webm` 及三联质检图 `*-key-qa.png`（原片 | Alpha 遮罩 | 深浅双底合成预览）。**上片前务必查看 `*-key-qa.png`！**

### 武器 B：绿幕吉祥物 / 真人手势 / 悬浮 3D 动态道具（`--mode green-screen`）
除了真人口播，任何难用纯 CSS 画出的灵动元素都可以走绿幕抠像叠上 UI：
- **品牌 IP / 3D 吉祥物**：角落挥手、点赞、指向 CTA 按钮的 3D 吉祥物（草稿打样可用 `wan2.2-t2v-plus`，仅 2¢/秒！）。
- **真人手势交互**：真实人手点击悬浮全息按钮、打响指触发深浅色切换（Polarity Wipe）。

### 武器 C：黑底自发光特效层（`--mode broll --black-vfx` + `blendMode: "screen"`）
对于粒子流、金色能量波、激光扫描、全息光斑等半透明发光特效，**黑底滤色（Screen Blend）比绿幕更干净、无任何边缘色阶**：
```bash
python3 scripts/mulerun_video_studio.py \
  --mode broll --black-vfx \
  --model wan2.2-t2v-plus \
  --slug emerald-particle-burst \
  --prompt "Subtle glowing emerald optical data particles drifting upward in slow motion" \
  --project my-launch
```
在 `catalog-pack.json` 任意镜头挂载：
```json
"backdropVideo": {
  "videoSrc": "my-launch/video-assets/emerald-particle-burst-xxxxxxxx.mp4",
  "blendMode": "screen",
  "opacity": 0.55
}
```

### 武器 D：首尾关键帧跨维丝滑变形（`--mode keyframe-morph`）
利用 `alibaba/wan2.1-kf2v-plus`，把「混乱旧界面截图」作为首帧、「清爽新产品 3D 渲染图」作为尾帧，生成 5 秒物理级跨维变形转场：
```bash
python3 scripts/mulerun_video_studio.py \
  --mode keyframe-morph \
  --image projects/my-launch/captures/legacy.png \
  --last-frame projects/my-launch/captures/hero-clean.png \
  --slug chaos-to-clarity-morph \
  --prompt "Cluttered legacy windows dissolving and reorganizing into a sleek minimal glass dashboard"
```

### 武器 E：静态角色动作驱动与换人（`--mode character-animate`）
利用 `carrothub/wan-animate`，用一段实拍真人演讲手势视频去驱动任意品牌形象图（`--animate-mode animate`），或将参考视频中的人物替换为目标主理人（`--animate-mode replace`）。

### 武器 F：VACE 16:9 -> 9:16 智能扩画幅 & FlashVSR 视频超分
- **横版素材改竖版短视频**：`--mode vace-edit --vace-function video_outpainting --size 720*1280 --video ...`
- **低清素材超分至高清 1080P**：`--mode upscale --video ... --resolution 1080p`（调用 `mulerouter/flashvsr`）

---

## 3. 在 Remotion 22 个原子模块中挂载透明口播与视频层

任意 Catalog 镜头（如 `live-demo-stage`、`code-diff-split`、`stacked-3d-cascade`、`cost-bill-compare`）均可零改动叠加无边框真人/吉祥物：

```json
{
  "id": "shot-live-demo",
  "brick": "live-demo-stage",
  "durationFrames": 150,
  "kicker": "LIVE WORKFLOW",
  "headline": "3 秒完成全站多模态构建",
  "urlBar": "https://app.example.com",
  "videoSrc": "my-launch/live-demo.mp4",
  "cutoutPresenter": {
    "videoSrc": "my-launch/video-assets/tech-founder-explain-xxxxxxxx.alpha.webm",
    "speakerName": "Alex Chen",
    "speakerRole": "Founder & CEO",
    "position": "bottom-right",
    "scale": 1.0
  }
}
```

> **双保险透明渲染**：`AlphaPresenterOverlay.tsx` 对 `.alpha.webm` / `.mov` 自动启用 `<OffthreadVideo transparent />`；若直接传入未离线转码的绿幕 `.mp4`（或显式设 `"liveChromaKey": true`），组件会在渲染时通过帧同步 HTML5 `<canvas>` 自动采样四角背景绿并逐像素抠像消溢色，确保预览与导出 100% 透明无绿框。
