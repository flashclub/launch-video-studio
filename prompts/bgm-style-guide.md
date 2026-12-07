# BGM Style Guide System Prompt — 音乐复用、Suno V6 创作与 1:1 贯穿母带规范

> **定位**：Launch Video Studio 生产管线 **Stage 3（音乐与音画律动制作）** 的标准执行模块。
> **核心原则**：**先查库复用，再按需新生成；双轨永久归档，绝不删原曲；全片 1:1 贯穿，严禁中途断崖。**

---

## 一、四条不可违背的音频铁律

1. **复用优先决策树（Reuse-First）**：
   - 调用 kie.ai Suno V6 生成新曲前，**必须先读取 `assets/bgm-library/manifest.json`**！
   - 若库中已有 `raw_status == "archived_locally"`、且风格 / BPM / `instrumental` 匹配当前模板 `bgm_style_preset` 的本地母带，**优先直接基于本地母带用 `scripts/master_bgm.py` 裁剪不同时间段/Drop 切片复用**（既省时间与额度，又能稳定复用已验证的高质感音轨）；
   - 仅当库中无匹配风格、或用户明确要求“全新定制原创配乐”时，才调用 kie.ai Suno V6 生成新曲。
2. **双版本原曲永久归档（NEVER DELETE RAW TAKES）**：
   - kie.ai Suno V6 每次请求返回 **2 首完整母带**（`sunoData[0]` 与 `sunoData[1]`，约 1.5–2.5 分钟）。
   - **两首都必须全部永久下载并归档至 `assets/bgm-library/<track_id>-t0.mp3` 和 `<track_id>-t1.mp3`**，并完整登记 `taskId / title / style / bpm / duration / raw_master` 到 `assets/bgm-library/manifest.json`；
   - **绝对禁止对任何原始生成音乐执行 `rm`**！只有裁剪后的成片专用副本才放进 `public/<slug>/bgm.mp3`。
3. **1:1 全片贯穿铁律（严禁中途掐断拼正弦波）**：
   - BGM 必须 **100% 覆盖成片全长（`0.0s` 至 `duration_sec`）**，仅在最后 `0.35s–0.45s` 做柔和音乐淡出（`qsin` 曲线）；
   - **严禁**把 BGM 在片尾前几秒截断，也**严禁**拼接合成 52Hz 等纯正弦波充当收尾低音（外放笔记本扬声器会呈现尴尬静音）。
4. **防 20 秒空洞前奏（Immediate Musical Entry）**：
   - Suno 默认容易写出 15–25 秒慢热空前奏；必须在 `prompt` 开头显式写 `[Immediate Groove Intro]` / `[Instant Crisp Beat Entry]`，并配合 `scripts/master_bgm.py --drop-at <sec>` 自动锁定最佳能量段 + 下拍点（Downbeat）切片。

---

## 二、kie.ai Suno V6 调用与参数映射

接口详见 `weapons.json` → `weapons.bgm_music`（读取 `.env` 中的 `KIE_API_KEY`，严禁明文硬编码）：
- **Submit**：`POST https://api.kie.ai/api/v1/generate`（**必填** `"callBackUrl": "https://example.com/cb"`，否则 HTTP 422；`"customMode": true`, `"model": "V6"`）
- **Poll**：`GET https://api.kie.ai/api/v1/generate/record-info?taskId=<taskId>` 直到 `data.status == "SUCCESS"`

### `instrumental` 开关决策
- 当 `audio_experience == "narrated_vo"`（有专业旁白）：**强制 `"instrumental": true`**，绝不让带唱词的歌曲与口播人声打架；
- 当 `audio_experience == "music_and_type"`（纯音乐 + 大字）：**`"instrumental": true`**；
- 当 `audio_experience == "music_with_vocals"`（节奏歌曲 / 人声切片）：**放开 `"instrumental": false`**，用结构标签控制人声只在 Hook/Drop 出现，并在 `prompt` 中写入精炼无版权冲突的氛围短句或 vocal chops 指示。

---

## 三、按 `bgm_style_preset` 映射的 Suno V6 配方库

从 `template-catalog.json` 读取 `engine_profile.asset_requirements.bgm_profile.bgm_style_preset` 与参考 `bpm`：

| `bgm_style_preset` | `instrumental` | 推荐 BPM | `style` 标签 | `prompt` 结构模板 |
| --- | --- | --- | --- | --- |
| `dark_cyber_instrumental` | `true` | 120–126 | `Future Bass, Cyber Tech Commercial, Crisp Electronic, Punchy Sub, Instrumental` | `[Immediate Groove Intro] Tight futuristic synth arpeggio and crisp percussive click [Build] Rising analog filter sweep and tight snare roll [Drop] Powerful sleek future bass chord hit, punchy kick, sparkling high-tech synth lead [Outro] Clean resolving synth tail` |
| `dark_hype_vocal_chops` | `false` | 100–132 | `Electro-House, Modern Tech Hype, Rhythmic Vocal Chops, Heavy Bass Groove` | `[Instant Beat Intro] Driving bass groove with crisp percussive snaps [Build] Energetic riser with rhythmic chopped vocal textures [Drop] High-impact electro-house drop, catchy sliced vocal hook, crisp kick and clap [Outro] Tight rhythmic hit` |
| `dark_tech_vo_bed` | `true` | 118–124 | `Minimal Tech House, Sleek AI Documentary, Clean Pulse, Instrumental` | `[Immediate Pulse Intro] Steady restrained electronic pulse with warm sub bass, spacious midrange for voiceover [Build] Subtle hi-hat momentum and bright pluck lift [Drop] Confident modern tech groove without busy lead melodies [Outro] Smooth warm chord resolve` |
| `clean_saas_pulse` | `true` | 116–122 | `Modern Pop Electronic, Clean SaaS Commercial, Apple Keynote Style, Crisp Plucks, Instrumental` | `[Immediate Bright Intro] Clean marimba-like synth plucks and crisp four-on-the-floor snap [Build] Uplifting chord progression with light shaker groove [Drop] Polished modern commercial pop-electronic chorus, bright airy pads, crisp bassline [Outro] Clean uplifting cadence` |
| `upbeat_electro_vocal` | `false` | 118–124 | `Upbeat Electro-Pop, Bright Modern Indie Electronic, Catchy Vocal Chops` | `[Immediate Groove Intro] Crisp upbeat indie-electronic beat with bright keys [Build] Rising claps and airy chopped vocal motif [Drop] Infectious sunny electro-pop hook with energetic vocal chops and tight bass [Outro] Crisp upbeat resolve` |
| `clean_saas_vo_bed` | `true` | 112–118 | `Corporate Modern Minimal, Clean Acoustic-Electronic Hybrid, Light Tech Pulse, Instrumental` | `[Immediate Light Intro] Warm muted guitar plucks and soft electronic percussion, open clean midrange for narration [Build] Gentle uplifting bass and crisp snaps [Drop] Confident forward-moving SaaS explainer groove [Outro] Warm clean ending chord` |
| `editorial_electropop_inst` | `true` | 114–120 | `Melodic Electro-Pop, French Touch, Chic Indie Electronic, Crisp Bass, Instrumental` | `[Immediate Chic Intro] Stylish funky muted bassline and crisp vintage drum machine groove [Build] Warm Rhodes chords and playful synth arps [Drop] Effortlessly cool French-touch electro-pop groove, crisp and refined [Outro] Stylish clean chord fade` |
| `editorial_indie_vocal` | `false` | 112–120 | `Chic Indie Electronic, Nu-Disco, Stylish Vocal Hook, Design Studio Commercial` | `[Immediate Stylish Intro] Crisp nu-disco bass and dry snare pocket [Build] Playful analog synth lift [Drop] Stylish catchy indie-electronic chorus with light airy vocal hook [Outro] Clean chic resolve` |
| `warm_editorial_vo_bed` | `true` | 108–116 | `Warm Indie Electronic, Lo-Fi Crisp Percussion, Editorial Documentary Bed, Instrumental` | `[Immediate Warm Intro] Tactile warm Rhodes keys and crisp dry percussion, wide open midrange for narration [Build] Smooth melodic bass groove [Drop] Refined upbeat studio momentum without distracting leads [Outro] Gentle warm chord` |
| `playful_future_funk` | `true` | 120–128 | `Future Funk, Bright Nu-Disco, Bouncy Synth Pop, Consumer App Commercial, Instrumental` | `[Immediate Bouncy Intro] Snappy funky bassline and playful bouncy synth stabs [Build] Crisp claps and bubbly rising arpeggio [Drop] Joyful high-energy future funk groove with bright chords and tight drums [Outro] Punchy happy finish` |
| `playful_pop_chops` | `false` | 122–128 | `Hyper-Clean Pop House, Bright Vocal Chops, Energetic Consumer Commercial` | `[Immediate Snappy Intro] Bouncy pop house kick and bright chord stabs [Build] Playful riser and bright chopped vocal syllables [Drop] Vibrant high-energy chorus with sparkling synths and bouncy vocal chops [Outro] Crisp punchy ending` |
| `upbeat_commerce_vo_bed` | `true` | 118–124 | `Upbeat Modern Pop Groove, Clean Funky Bass, Friendly Tech Bed, Instrumental` | `[Immediate Friendly Intro] Crisp clean beat with bouncy muted bass, uncluttered midrange for narration [Build] Bright chord lift and snappy percussion [Drop] Confident cheerful commercial groove [Outro] Clean bright cadence` |
| `cinematic_pulse_score` | `true` | 116–128 | `Modern Cinematic Electronic, Hybrid Orchestral Pulse, Hans Zimmer Meets Tech, Instrumental` | `[Immediate Tension Intro] Deep pulsing analog bass and ticking percussive precision [Build] Rising strings and wide cinematic synth swell [Drop] Epic modern commercial score peak with crisp hybrid percussion and soaring brass-synth [Outro] Resonant cinematic hit` |
| `cinematic_anthem_vocal` | `false` | 118–126 | `Cinematic Electronic Anthem, Atmospheric Vocal Choir Chops, Bold Brand Film` | `[Immediate Atmospheric Intro] Wide cinematic sub pulse and crisp rhythmic percussion [Build] Dramatic orchestral-electronic swell [Drop] Bold anthemic drop with soaring atmospheric vocal textures and massive punchy drums [Outro] Deep resonant resolve` |
| `cinematic_story_vo_bed` | `true` | 110–122 | `Cinematic Tech Documentary, Minimal Piano and Hybrid Pulse, Emotional Brand Score, Instrumental` | `[Immediate Emotional Intro] Minimal intimate piano motif over subtle warm sub pulse, spacious room for voiceover [Build] Steady rhythmic synth pulse and soft string tension [Drop] Inspiring expansive hybrid score momentum [Outro] Clean emotional piano resolve` |

---

## 四、母带归档、鼓点锁帧与四幕混音标准命令

### 1. 归档双母带 + 1:1 裁剪（必须走 `scripts/master_bgm.py`）
先把 Take 0 和 Take 1 都归档进 `assets/bgm-library/`，再选听感最佳的一版输出到 `public/<slug>/bgm.mp3`：
```bash
# 归档选中的主版本并按成片精准时长 + Drop 高潮点裁剪
python3 scripts/master_bgm.py \
  --raw /tmp/<slug>-t0-raw.mp3 \
  --out public/<slug>/bgm.mp3 \
  --duration <EXACT_VIDEO_SEC> \
  --drop-at <TARGET_DROP_SEC> \
  --fade-out 0.45 \
  --id <slug>-bgm-t0 \
  --title "<Track Title> (Take 0)" \
  --style "<Style + BPM>" \
  --task-id "<kie_task_id>"

# 务必把另一首 Take 1 也永久归档进 assets/bgm-library/（不覆盖最终 public/<slug>/bgm.mp3）
python3 scripts/master_bgm.py \
  --raw /tmp/<slug>-t1-raw.mp3 \
  --out /tmp/<slug>-t1-preview.mp3 \
  --duration <EXACT_VIDEO_SEC> \
  --fade-out 0.45 \
  --id <slug>-bgm-t1 \
  --title "<Track Title> (Take 1)" \
  --style "<Style + BPM>" \
  --task-id "<kie_task_id>"
```

### 2. 抽真实鼓点帧（禁止拍脑袋写卡点帧号）
```bash
python3 scripts/analyze_beats.py beats public/<slug>/bgm.mp3
```
将返回的 `beats_frames[]` 直接写入 Remotion 场景切镜、扫光与 `<GlitchBeatHit>` 触发帧。

### 3. 四幕混音与外放质检
- 若含口播旁白：使用 `scripts/mix_film.py --spec projects/<slug>/mix.json` 执行 4 幕动态 BGM 包络（Act II 高燃无口播段推满 100% BGM，口播段侧链闪避 + `vocal_pocket_eq: true` 3.2kHz 避让）并强制 `aac_at` 编码；
- 成片导出后必须通过 `scripts/qa_video.py`，确认全片无音频断崖、片尾淡出自然、外放中频有能量。
