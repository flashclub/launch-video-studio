import React from 'react';
import { Composition, Still } from 'remotion';
import {
  CatalogComposer,
  DEFAULT_CATALOG_PACK,
  computeCatalogTotalFrames,
  type CatalogFilmPack,
} from './catalog';

import {
  HandrawStyleZhCover9x16,
  HandrawStyleZhVerticalFilm,
} from './projects/handraw-style-zh-9x16/HandrawStyleZhVerticalFilm';
import {
  HD_ZH_FPS,
  HD_ZH_HEIGHT,
  HD_ZH_TOTAL_FRAMES,
  HD_ZH_WIDTH,
} from './projects/handraw-style-zh-9x16/tokens';

import {
  DesktopDanceZhCover9x16,
  DesktopDanceZhVerticalFilm,
} from './projects/desktopdance-zh-9x16/DesktopDanceZhVerticalFilm';
import {
  DD_ZH_FPS,
  DD_ZH_HEIGHT,
  DD_ZH_TOTAL_FRAMES,
  DD_ZH_WIDTH,
} from './projects/desktopdance-zh-9x16/tokens';

import {
  LaughingCodeZhCover9x16,
  LaughingCodeZhVerticalFilm,
} from './projects/laughing-code-zh-9x16/LaughingCodeZhVerticalFilm';
import {
  LC_ZH_FPS,
  LC_ZH_HEIGHT,
  LC_ZH_TOTAL_FRAMES,
  LC_ZH_WIDTH,
} from './projects/laughing-code-zh-9x16/tokens';

import {
  IcmArchitectZhCover9x16,
  IcmArchitectZhVerticalFilm,
} from './projects/icm-architect-zh-9x16/IcmArchitectZhVerticalFilm';
import {
  ICM_ZH_FPS,
  ICM_ZH_HEIGHT,
  ICM_ZH_TOTAL_FRAMES,
  ICM_ZH_WIDTH,
} from './projects/icm-architect-zh-9x16/tokens';

import {
  EchoMimicV3ZhCover9x16,
  EchoMimicV3ZhVerticalFilm,
} from './projects/echomimic-v3-zh-9x16/EchoMimicV3ZhVerticalFilm';
import {
  EM3_ZH_FPS,
  EM3_ZH_HEIGHT,
  EM3_ZH_TOTAL_FRAMES,
  EM3_ZH_WIDTH,
} from './projects/echomimic-v3-zh-9x16/tokens';

const TypedCatalogComposer = CatalogComposer as unknown as React.FC<Record<string, unknown>>;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* =====================================================================
       * SHOWCASE 01: 手绘风 Handraw (`https://github.com/yang0/handraw-style`)
       * Pure Visual Style: `warm-archival-paper` (#F7F5F0 × #B74227) · 9:16 ZH
       * =================================================================== */}
      <Composition
        id="HandrawStyleZh9x16"
        component={HandrawStyleZhVerticalFilm}
        durationInFrames={HD_ZH_TOTAL_FRAMES}
        fps={HD_ZH_FPS}
        width={HD_ZH_WIDTH}
        height={HD_ZH_HEIGHT}
      />
      <Still
        id="HandrawStyleZhCover9x16"
        component={HandrawStyleZhCover9x16}
        width={HD_ZH_WIDTH}
        height={HD_ZH_HEIGHT}
      />

      {/* =====================================================================
       * SHOWCASE 02: 桌面图标跳舞 DesktopDance (`https://github.com/paipiange/desktopdance`)
       * Pure Visual Style: `crisp-daylight-hairline` × `airy-cobalt-elevation` · 9:16 ZH
       * =================================================================== */}
      <Composition
        id="DesktopDanceZh9x16"
        component={DesktopDanceZhVerticalFilm}
        durationInFrames={DD_ZH_TOTAL_FRAMES}
        fps={DD_ZH_FPS}
        width={DD_ZH_WIDTH}
        height={DD_ZH_HEIGHT}
      />
      <Still
        id="DesktopDanceZhCover9x16"
        component={DesktopDanceZhCover9x16}
        width={DD_ZH_WIDTH}
        height={DD_ZH_HEIGHT}
      />

      {/* =====================================================================
       * SHOWCASE 03: X 年终总结 Web App (`@laughing_code`)
       * Pure Visual Style: `warm-archival-paper` × Dark-Ember SSR · 9:16 ZH
       * =================================================================== */}
      <Composition
        id="LaughingCodeZh9x16"
        component={LaughingCodeZhVerticalFilm}
        durationInFrames={LC_ZH_TOTAL_FRAMES}
        fps={LC_ZH_FPS}
        width={LC_ZH_WIDTH}
        height={LC_ZH_HEIGHT}
      />
      <Still
        id="LaughingCodeZhCover9x16"
        component={LaughingCodeZhCover9x16}
        width={LC_ZH_WIDTH}
        height={LC_ZH_HEIGHT}
      />

      {/* =====================================================================
       * ATOMIC MOTION LEGO COMPOSER (28 Core Bricks × 15 Pure Visual Styles)
       * =================================================================== */}
      <Composition
        id="CatalogPreview"
        component={TypedCatalogComposer}
        durationInFrames={computeCatalogTotalFrames(DEFAULT_CATALOG_PACK)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_CATALOG_PACK as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const pack = props as unknown as CatalogFilmPack;
          return {
            fps: pack.fps || 30,
            durationInFrames: computeCatalogTotalFrames(pack),
          };
        }}
      />

      {/* Register new generated launch video compositions below */}
      <Composition
        id="IcmArchitectZh9x16"
        component={IcmArchitectZhVerticalFilm}
        durationInFrames={ICM_ZH_TOTAL_FRAMES}
        fps={ICM_ZH_FPS}
        width={ICM_ZH_WIDTH}
        height={ICM_ZH_HEIGHT}
      />
      <Still
        id="IcmArchitectZhCover9x16"
        component={IcmArchitectZhCover9x16}
        width={ICM_ZH_WIDTH}
        height={ICM_ZH_HEIGHT}
      />

      <Composition
        id="EchoMimicV3Zh9x16"
        component={EchoMimicV3ZhVerticalFilm}
        durationInFrames={EM3_ZH_TOTAL_FRAMES}
        fps={EM3_ZH_FPS}
        width={EM3_ZH_WIDTH}
        height={EM3_ZH_HEIGHT}
      />
      <Still
        id="EchoMimicV3ZhCover9x16"
        component={EchoMimicV3ZhCover9x16}
        width={EM3_ZH_WIDTH}
        height={EM3_ZH_HEIGHT}
      />
    </>
  );
};
