# Audio Prosody, Valence-Matched BGM & Sidechain Mixing Spec

> **Pipeline Stage**: Stage 3 (`scripts/build_audio.py`) -> Stage 5 (`scripts/render_and_mix.py`)

---

## 1. Dual-Gate F0 Pitch-Locked Narration (`scripts/build_audio.py`)
- **Provider**: Required free-tier Fish Audio (`FISHAUDIO_API_KEY` in `.env`).
- **Locked Studio Narrator Roster (Never Substitute Aged Documentary Voices)**:
  - `zh` + `male`: `5928fe2a0ee04cecad343c0af1089f12`（活力科技男声，`F0 ~ 160–185 Hz`，`DesktopDance` / `LaughingCode` 同款）
  - `zh` + `female`: `7f92f8afb8ec43bf81429cc1c9199cb1`（AD学姐 年轻知性女声，`F0 ~ 210–230 Hz`，`HandrawStyle` 同款）
  - `en` + `male`: `a80cf1a25ee848c78d61ebcbe68be474`（American Tech Review Voice，年轻科技测评男声）
  - `en` + `female`: `0af969cba6c24e74b5600d6df78e8975`（English Editorial Female）
- **Dual Autocorrelation Gate (`measure_f0` @ 16kHz)**:
  Every synthesized cue must simultaneously pass:
  1. **`Inter-Cue Pitch Lock`**: `max(|median_f0 - baseline_f0|, |half1_f0 - baseline_f0|, |half2_f0 - baseline_f0|) <= 16.0 Hz`
  2. **`Intra-Cue Prosody Stability`**: `|half1_f0 - half2_f0| <= 16.0 Hz` (prevents mid-sentence pitch drops or squeaky tail inflection across up to 6 takes).
- **Script Authoring Hygiene**: Use calm declarative periods (`。`) instead of `！`, and space out uppercase acronyms (`I C M`, `A P I`, `C L I`) in Chinese scripts.

---

## 2. Semantic Valence BGM Routing (`assets/bgm-library/manifest.json`)
1. **Library-First + Negative-Valence Guard**:
   `scripts/build_audio.py` matches `bgm_bpm` + semantic domain `tags` while applying `-14.0` per-keyword penalties on `avoid_keywords`:
   - `clean-minimal-tech-130bpm` / `dark-cyber-electro-128bpm`: DevTools, CLI/API, Agent Architecture, Infrastructure, Security.
   - `laughing-wrapped-indie-116bpm-t0` / `handraw-art-gallery-112bpm-t0`: Creator SaaS, Warm Editorial, Illustration Catalogs.
   - `desktopdance-disco-bounce-120bpm-t0` / `chic-lookbook-disco-124bpm`: Playful Desktop Apps, Fashion Lookbooks (penalized on technical/architecture targets).
2. **Optional Custom Suno V6 (`KIE_API_KEY`)**:
   When `KIE_API_KEY` and `bgm_prompt` are provided in `voiceover-script.json`, `build_audio.py` submits `model: "V6", instrumental: true` (`[Immediate Groove Intro]`) and permanently archives **both** raw takes (`<slug>-custom-t0.mp3`, `<slug>-custom-t1.mp3`) into `assets/bgm-library/manifest.json`. Never delete raw takes.

---

## 3. Broadcast Sidechain Ducking & Universal AAC-LC (`scripts/render_and_mix.py`)
- **1:1 Full-Timeline Coverage**: Continuous instrumental bed from `0.0s` to `duration_sec` (`0.35s` fade-in, `0.44s` tail fade-out; zero early cutoffs or sub-bass sine padding).
- **Vocal-Pocket EQ & Sidechain Compression**: `-4.5 dB` surgical dip at `3.1 kHz` (`Q=1.2`) + `sidechaincompress` (`ratio=3.5, attack=22ms, release=160ms`) + `-0.8 dB` true-peak limiter.
- **Cross-Platform Codec Hygiene**: Encodes 2-byte `esds` AAC-LC (`aac_at` on macOS, `aac_low` on Linux) + `yuv420p` + `+faststart`, verified by `qa_video.py -> audio_continuity` & `web_playback_compat`.
