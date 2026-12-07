# Magpie GPT 号池生图指南 (`scripts/magpie_image_gen.py`)

> **核心引擎**：`python3 scripts/magpie_image_gen.py`
> **底层网关**：本地 [Magpie](https://github.com/yetone/magpie) + 开源号池插件 [**`yang0/magpie-gptfree`**](https://github.com/yang0/magpie-gptfree)（默认 `http://127.0.0.1:3425/v1`），复用你的 GPT 号池 `/v1/images/generations` 与 `/v1/images/edits` 能力。

---

## 0. 快速搭建 Magpie GPT 生图号池（`yang0/magpie-gptfree`）

1. 在 Magpie 顶部点击 **「插件」→「发现」**，底部填入 `https://github.com/yang0/magpie-gptfree`（或 `github:yang0/magpie-gptfree`）并安装。
2. 进入 **「GPT号池」→「批量导入」**，粘贴/拖入账号文本（`邮箱----密码----2FA密钥`）或网页登录授权入池，自动获得多账号轮询、限流切换与实时额度统计。
3. 号池支持的图像模型：`gptfree-pool/gpt-image-2`、`gptfree-pool/gpt-image-2.6`、`gptfree-pool/gpt-image-2.6-flare`、`gptfree-pool/gpt-image-2.6-sunburst`。

---

## 1. 武器门禁先行（绝不画蛇添足）

在调用 `scripts/magpie_image_gen.py` 前，必须先运行 `recommend_visual_plan.py` 并查看 `projects/<slug>/visual-match-plan.json` 中的 `weapon_routing_plan.modalities.magpie_2d_image_props`：

- **`FORBIDDEN`**：当目标站点/仓库本身已具备丰富真实视觉卡片或高交互画廊（如 `interactivityScore >= 80` 或海量样张图库）时，严禁用 AI 生图稀释真实产品画面；脚本与 `qa_video.py` 会直接报错拦截。
- **`SELECTIVE`（默认上限 `<= 2` 张）**：仅用于**概念痛点视觉图标、原生透明底 RGBA 3D 道具、或封面背景氛围补强**；**严禁生成伪造的产品 UI 截图**。

---

## 2. 环境变量配置（`.env`）

```dotenv
MAGPIE_BASE_URL=http://127.0.0.1:3425/v1
MAGPIE_API_KEY=                         # 如 Magpie 未开启鉴权可留空；开启局域网共享或密钥时填入
MAGPIE_IMAGE_MODEL=gptfree-pool/gpt-image-2.6  # 默认最新 2.6，亦可选 flare / sunburst / gpt-image-2
```

---

## 3. 常用命令

### 检测 Magpie 网关与可用生图模型
```bash
python3 scripts/magpie_image_gen.py --check
```

### 生成原生透明底 RGBA 道具（适配 `GlitchBeatHit` / 悬浮 3D 元素）
```bash
python3 scripts/magpie_image_gen.py \
  --project <slug> \
  --name hero-prism \
  --prompt "Minimalist frosted glass geometric prism with subtle cobalt rim lighting, centered isolated 3D object, clean studio render, no text" \
  --size 1024x1024 \
  --quality high \
  --background transparent
```

### 基于真实官方素材做图生图 / 封面氛围合成（`/v1/images/edits`）
```bash
python3 scripts/magpie_image_gen.py \
  --project <slug> \
  --name cover-atmosphere \
  --edit public/<slug>/official/emblem.png \
  --prompt "Warm tactile editorial paper desk composition framing the emblem, crisp soft daylight shadows, zero extra text" \
  --size 1024x1536
```

所有产出自动落盘至 `public/<slug>/magpie/` 并在 `assets/image-library/manifest.json` 登记归档，可直接通过 Remotion `staticFile('<slug>/magpie/<name>.png')` 确定性加载。
