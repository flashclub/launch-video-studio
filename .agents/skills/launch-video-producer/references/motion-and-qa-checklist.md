# Remotion Choreography & 5-Gate Visual QA Checklist

Use this checklist before and after running `python3 scripts/render_and_mix.py` to avoid the 5 classic launch-video defects:

## 1. Zero Cursor Teleportation & Dead Clicks
- **Defect**: Cursor jumps instantaneously to a new spot mid-scene, or clicks a tab while the page content underneath fails to change.
- **Engineering Fix**:
  - Use a single `<MultiStopCursor stops={[...]} />` per scene inside the **same** scaled/translated camera container as the UI cards.
  - Give every stop an explicit `arriveFrame`, optional `clickFrame`, and `departFrame` (`departFrame >= clickFrame + 35` so the viewer sees the newly switched content before the cursor glides to the next tab).
  - Bind active UI state directly to `clickFrame` (`const activeIdx = frame < 92 ? 0 : frame < 190 ? 1 : 2`) and mount `<Sequence from={scene.start + clickFrame}><Audio src={staticFile('<slug>/sfx/evolink_tactile_click_bloom.mp3')} volume={0.38} /></Sequence>`.

## 2. Zero Washed-Out Tab-Swap Flash Frames
- **Defect**: Using `opacity: pop` where `spring()` starts at `0` on `switchFrame` makes the card `0%–15%` transparent on the exact click frame (producing a faded ghost card in settled frame captures).
- **Engineering Fix**:
  - For internal tab/filter swaps inside an already-mounted scene, interpolate opacity from `0.85 -> 1`:
    ```tsx
    opacity: interpolate(pop, [0, 1], [0.85, 1]),
    transform: `translateY(${interpolate(pop, [0, 1], [16, 0]).toFixed(1)}px) scale(${interpolate(pop, [0, 1], [0.986, 1]).toFixed(3)})`,
    ```

## 3. Zero Cropped Embedded Text or Clipped Brand SVGs
- **Defect**: Putting a `1:1` square style card or `224×387` color swatch with built-in typography inside a mismatched container with `objectFit: 'cover'` slices off left/right/top letters; or an upstream SVG has a slightly narrow `viewBox` that clips the last letter of `.COM`.
- **Engineering Fix**:
  - Run `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 public/<slug>/official/*` to check native pixel ratios.
  - Use `objectFit: 'contain'` on a clean `#FAF8F4` / `#FFFFFF` card frame whenever an image contains embedded labels or captions.
  - Inspect `<svg viewBox="...">` on official wordmarks and widen `viewBox` width if trailing text extends past the right edge.

## 4. Zero Voiceover Mid-Video Pitch Shifts
- **Defect**: Neural TTS occasionally generates one sentence 30–50 Hz higher/squeakier than adjacent sentences (especially around exclamation marks or unspaced English acronyms inside Chinese sentences).
- **Engineering Fix**:
  - Write voiceover cues with calm declarative punctuation (`。`, `，`) and spaced acronyms (`A I`, `C L I`, `S C 零二一`).
  - Always generate narration via `python3 scripts/build_audio.py`, which measures `median_f0`, `half1_f0`, and `half2_f0` via 16kHz autocorrelation and rejects outlier takes outside `±16 Hz` of the narrator's natural baseline!

## 5. Automated 5-Gate QA (`scripts/qa_video.py`)
Every delivered `out/<slug>.mp4` must pass all 5 automated gates:
1. `stale_holds`: `0` mid-film static runs `> 1.5s`, and outro static tail `<= 0.5s`.
2. `audio_continuity`: Continuous BGM through `duration - 0.5s`, zero mid-film loudness cliffs (`> 18 dB`), and audible `120–4000 Hz` laptop/phone speaker energy in the final `2.0s`.
3. `web_playback_compat`: `h264` + `yuv420p` + `+faststart` (`moov` before `mdat`) + Telegram/Safari/iOS-safe 2-byte AAC-LC (`aac_at` on macOS).
4. `storyboard_continuity`: No backward scale jumps across push-in match cuts.
5. `weapon_policy_compliance`: Zero `FORBIDDEN` modalities mounted against `projects/<slug>/visual-match-plan.json`.
