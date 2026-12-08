# Anti-PPT Choreography & 6-Gate QA Reference

 Technical motion-design specifications enforced by `remotion/shared/ae` and `scripts/qa_video.py`.

## 1. Anti-PPT Cinematography Matrix

| Defect Archetype (Forbidden) | Motion-Design Countermeasure (Required) | Shared Primitive / Rule |
| --- | --- | --- |
| `Cookie-Cutter Monotony` (6 scenes on identical `#F8FAFC` background) | **`Chiaroscuro Polarity Inversion`** (`>= 1` dark-slate `#090D16` ⇄ daylight `#F8FAFC` flip) + **`Shot-Scale Alternation`** | `PolarityWipe`, full-bleed contrast acts |
| `Unmotivated Hard-Cut + Orphan Whoosh` | **`Motivated Optical Transitions`** synchronized 1:1 with `el_whip_whoosh` / `evolink_silk_whoosh` | `WhipPanIn`, `PolarityWipe`, `PortalZoomOut` |
| `Static Two-Column Comparison Table` | **`Optical Split-Slider Transformation`** sweeping legacy chaos into structured architecture | `SplitCompareWipe` |
| `Static Metric Callout Box` | **`Tabular Odometer Impact Slam`** (`tabular-nums` exponential roll + spring settle) | `TabularOdometer`, `KineticStompHeadline` |
| `16:9-in-9:16 Postage-Stamp Ant-Text` | **`Macro-Viewport Reframing`** (`1080×960 @ 2x DPR` capture or focal crop, labels `>= 22px`) | `MacroViewportStage`, `record_live_demo.mjs --width 1080 --height 960 --dpr 2` |
| `Wall-of-Text Bilingual Slide` | **`Single Focal Anchor & Hick's-Law Budget`** (`<= 12` headline words, `<= 3` chunks, `wordBreak: keep-all`) | Content-hugged bento cards |
| `Dead-Air Flex Floor` (`>200px` empty void above caption or inside cover card) | **`85% Vertical Safe-Zone Occupancy`** (`y: 135..1730` stage fill; content-hugged cover shell + RGBA 3D totem) | `qa_video.py -> anti_ppt_layout` |
| `Full-Page Ken Burns Drift` (`camScale: 0.98 -> 1.02` subpixel shimmer) | **`1:1 Pixel-Locked Settled Planes`** (`scale = 1, rotate = 0°`) + **`Ambient Vector Telemetry`** | `ReadingCard`, `SvgDataflowRail`, `MultiStopCursor` |

## 2. Frame-Accurate Interaction & Opacity Laws
- **`Same-Frame Causal State Mutation`**: Mount `<MultiStopCursor stops={[...]} />` in the exact `1080×1920` / `1920×1080` coordinate container of interactive controls (`departFrame >= clickFrame + 35`). Derive active UI state directly from `clickFrame` (`frame < c1 ? 0 : frame < c2 ? 1 : 2`) and trigger `evolink_tactile_click_bloom.mp3` at `scene.start + clickFrame`.
- **`Zero Ghost-Flash Swap`**: On internal tab/layer switches, interpolate `opacity: [0.86, 1]` + `translateY: [14, 0]` (`damping: 16, stiffness: 210`) — never `opacity: 0 -> 1`.
- **`Aspect-Preserving Artwork Containment`**: Verify asset ratios via `ffprobe`; use `objectFit: 'contain'` on text-bearing `1:1` / `2:3` cards and verify `<svg viewBox>` right-edge clearance.

## 3. Dual-Gate F0 Prosody & Automated 6-Gate QA (`scripts/qa_video.py`)
- **`Dual-Gate F0 Pitch Lock` (`scripts/build_audio.py`)**: Rejects neural TTS takes failing either **inter-cue lock** (`max_dev_from_baseline <= 16 Hz`) or **intra-cue stability** (`|half1_f0 - half2_f0| <= 16 Hz`). Use declarative `。` punctuation and spaced acronyms (`I C M`, `A P I`).
- **6 Automated Delivery Gates**:
  1. `stale_holds`: Active-Stage ROI (`y: 12%..86%, x: 4%..96%`) static hold `<= 1.75s`, outro tail `<= 0.50s`, and `active_stage_motion_ratio >= 55%` (immune to 5px progress bars or 4px blinking carets).
  2. `anti_ppt_layout`: Flags `PPT_DEAD_AIR_FLOOR_VIOLATION` (`> 50%` non-outro scenes blank in `y: 74%..86%`) and `PPT_COOKIE_CUTTER_MONOTONY_VIOLATION` (`stage_luma_span < 0.10` & `adjacent_structural_mad < 0.13`).
  3. `audio_continuity`: Continuous BGM through `duration - 0.5s`, zero `> 18 dB` mid-film cliffs, and audible `120–4000 Hz` speaker-band tail energy.
  4. `web_playback_compat`: `h264` + `yuv420p` + `+faststart` (`moov < mdat`) + 2-byte `esds` AAC-LC (`aac_at` on macOS).
  5. `storyboard_continuity`: Zero backward scale resets across push-in match cuts.
  6. `weapon_policy_compliance`: Zero `FORBIDDEN` modalities mounted vs `visual-match-plan.json`.
