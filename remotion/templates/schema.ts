export interface ShotWindow {
  start: number;
  end: number;
}

export interface BrandMarkSpec {
  /** Path under `public/` (passed to `staticFile()`), e.g. `"handraw-style-zh-9x16/official/brand-icon.svg"`. */
  iconSrc: string;
  /** Optional full horizontal wordmark under `public/`, e.g. `"handraw-style-zh-9x16/official/brand-lockup-light.svg"`. */
  wordmarkSrc?: string;
  /** Brand display name (used when `wordmarkSrc` is omitted or alongside icon badge). */
  brandName: string;
  /** Apply CSS `invert(1)` when rendering monochrome black PNGs on dark/colored surfaces. */
  invertIconOnDark?: boolean;
  /** Apply CSS `brightness(0)` to force light/colored SVGs into solid ink black on bright brand surfaces. */
  forceBlackOnAccent?: boolean;
}
