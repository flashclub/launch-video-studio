import React from 'react';
import { Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AlphaPresenterOverlay } from '../shared/AlphaPresenterOverlay';
import { PolarityWipe, WhipPanIn } from '../shared/ae/Transitions';
import { PipOverlay } from './PipOverlay';
import type { CatalogFilmPack, CatalogShotSpec, CatalogSurface, CatalogThemeSpec } from './schema';
import {
  ChaosBubbleAgitationBrick,
  ChatDialogueFlowBrick,
  HubSpokeEcosystemBrick,
  KineticSlotDrumBrick,
  MobileSplitStepperBrick,
  Stacked3DCascadeBrick,
} from './shots/AgencyVaultBricksA';
import {
  AuroraGlassContextBrick,
  CodeDiffSplitBrick,
  CommandOmniboxZoomBrick,
  CrossDeviceTrioBrick,
  EditorialDiagramTreeBrick,
  GlobalNetworkGlobeBrick,
} from './shots/AgencyVaultBricksB';
import { KineticHookBrick, LiveDemoStageBrick, PromptStreamBrick } from './shots/CoreBricks';
import { ARollAnchorBrick, BeatSweepGridBrick, StrobeCtaBrick } from './shots/HybridAndCtaBricks';
import {
  CostBillCompareBrick,
  CurveRoiBrick,
  SocialProof3DWallBrick,
  VolumetricScanBrick,
} from './shots/ProofAndValueBricks';
import {
  BauhausNumeralSlamBrick,
  CollabCanvasCursorsBrick,
  IsometricDioramaPipelineBrick,
  LivingDocChecklistBrick,
  SpatialArCalloutsBrick,
  SplitSliderWipeBrick,
} from './shots/FullCorpusBricksC';
import { StudioBackdrop } from './StudioBackdrop';
import { resolveVisualStyleTokens } from './themes';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

export function computeCatalogTotalFrames(pack: CatalogFilmPack): number {
  const sum = (pack.shots ?? []).reduce((acc, s) => acc + Math.max(15, s.durationFrames || 60), 0);
  return Math.max(30, sum);
}

const WhipUpIn: React.FC<{ frames?: number; children: React.ReactNode }> = ({
  frames = 8,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, frames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const ty = interpolate(p, [0, 1], [420, 0]);
  const blur = interpolate(p, [0, 0.7, 1], [12, 2, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translateY(${ty.toFixed(1)}px)`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </div>
  );
};

const ShotRenderer: React.FC<{
  shot: CatalogShotSpec;
  pack: CatalogFilmPack;
  nextShot?: CatalogShotSpec;
}> = ({ shot, pack, nextShot }) => {
  const activePreset = shot.stylePreset ?? pack.theme.stylePreset ?? 'polarity-kinetic-stomp';
  const tokens = resolveVisualStyleTokens(activePreset, pack.theme, shot.surface);
  const surface: CatalogSurface = tokens.isDark ? 'dark' : 'light';
  const dur = Math.max(15, shot.durationFrames);

  const effectiveTheme: CatalogThemeSpec =
    activePreset === 'polarity-kinetic-stomp' || activePreset === 'crisp-daylight-hairline'
      ? pack.theme
      : {
          ...pack.theme,
          stylePreset: activePreset,
          accent: tokens.accent,
          accentSecondary: tokens.accentSecondary,
        };

  let content: React.ReactNode;
  switch (shot.brick) {
    case 'kinetic-hook':
      content = <KineticHookBrick shot={shot} theme={effectiveTheme} brand={pack.brand} surface={surface} />;
      break;
    case 'prompt-stream':
      content = <PromptStreamBrick shot={shot} theme={effectiveTheme} surface={surface} />;
      break;
    case 'social-proof-3d-wall':
      content = <SocialProof3DWallBrick shot={shot} theme={effectiveTheme} surface={surface} />;
      break;
    case 'cost-bill-compare':
      content = <CostBillCompareBrick shot={shot} theme={effectiveTheme} surface={surface} />;
      break;
    case 'live-demo-stage':
      content = <LiveDemoStageBrick shot={shot} theme={effectiveTheme} surface={surface} />;
      break;
    case 'aroll-anchor':
      content = <ARollAnchorBrick shot={shot} theme={effectiveTheme} surface={surface} />;
      break;
    case 'curve-roi':
      content = <CurveRoiBrick shot={shot} theme={effectiveTheme} />;
      break;
    case 'beat-sweep-grid':
      content = <BeatSweepGridBrick shot={shot} theme={effectiveTheme} />;
      break;
    case 'volumetric-scan':
      content = <VolumetricScanBrick shot={shot} theme={effectiveTheme} />;
      break;
    case 'strobe-cta':
      content = <StrobeCtaBrick shot={shot} theme={effectiveTheme} brand={pack.brand} />;
      break;
    case 'chaos-bubble-agitation':
      content = <ChaosBubbleAgitationBrick shot={shot} tokens={tokens} />;
      break;
    case 'stacked-3d-cascade':
      content = <Stacked3DCascadeBrick shot={shot} tokens={tokens} />;
      break;
    case 'chat-dialogue-flow':
      content = <ChatDialogueFlowBrick shot={shot} tokens={tokens} />;
      break;
    case 'hub-spoke-ecosystem':
      content = <HubSpokeEcosystemBrick shot={shot} tokens={tokens} brand={pack.brand} />;
      break;
    case 'mobile-split-stepper':
      content = <MobileSplitStepperBrick shot={shot} tokens={tokens} />;
      break;
    case 'kinetic-slot-drum':
      content = <KineticSlotDrumBrick shot={shot} tokens={tokens} />;
      break;
    case 'aurora-glass-context':
      content = <AuroraGlassContextBrick shot={shot} tokens={tokens} />;
      break;
    case 'editorial-diagram-tree':
      content = <EditorialDiagramTreeBrick shot={shot} tokens={tokens} />;
      break;
    case 'command-omnibox-zoom':
      content = <CommandOmniboxZoomBrick shot={shot} tokens={tokens} />;
      break;
    case 'global-network-globe':
      content = <GlobalNetworkGlobeBrick shot={shot} tokens={tokens} />;
      break;
    case 'code-diff-split':
      content = <CodeDiffSplitBrick shot={shot} tokens={tokens} />;
      break;
    case 'cross-device-trio':
      content = <CrossDeviceTrioBrick shot={shot} tokens={tokens} />;
      break;
    case 'isometric-diorama-pipeline':
      content = <IsometricDioramaPipelineBrick shot={shot} tokens={tokens} />;
      break;
    case 'collab-canvas-cursors':
      content = <CollabCanvasCursorsBrick shot={shot} tokens={tokens} />;
      break;
    case 'living-doc-checklist':
      content = <LivingDocChecklistBrick shot={shot} tokens={tokens} />;
      break;
    case 'split-slider-wipe':
      content = <SplitSliderWipeBrick shot={shot} tokens={tokens} />;
      break;
    case 'spatial-ar-callouts':
      content = <SpatialArCalloutsBrick shot={shot} tokens={tokens} />;
      break;
    case 'bauhaus-numeral-slam':
      content = <BauhausNumeralSlamBrick shot={shot} tokens={tokens} />;
      break;
  }

  const sceneWithBackdrop = (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <StudioBackdrop tokens={tokens} theme={effectiveTheme} />
      {shot.backdropVideo && (
        <OffthreadVideo
          src={
            shot.backdropVideo.videoSrc.startsWith('http') || shot.backdropVideo.videoSrc.startsWith('/')
              ? shot.backdropVideo.videoSrc
              : staticFile(shot.backdropVideo.videoSrc)
          }
          muted
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: shot.backdropVideo.opacity ?? 0.42,
            mixBlendMode: shot.backdropVideo.blendMode ?? 'normal',
            filter: shot.backdropVideo.blurPx ? `blur(${shot.backdropVideo.blurPx}px)` : undefined,
            pointerEvents: 'none',
          }}
        />
      )}
      {content}
    </div>
  );

  let wrapped: React.ReactNode = sceneWithBackdrop;
  if (shot.transitionIn === 'whip-left') {
    wrapped = <WhipPanIn dir="left">{sceneWithBackdrop}</WhipPanIn>;
  } else if (shot.transitionIn === 'whip-right') {
    wrapped = <WhipPanIn dir="right">{sceneWithBackdrop}</WhipPanIn>;
  } else if (shot.transitionIn === 'whip-up') {
    wrapped = <WhipUpIn>{sceneWithBackdrop}</WhipUpIn>;
  }

  const nextTokens = nextShot
    ? resolveVisualStyleTokens(
        nextShot.stylePreset ?? pack.theme.stylePreset ?? 'polarity-kinetic-stomp',
        pack.theme,
        nextShot.surface
      )
    : undefined;
  const hasOutgoingPolarityWipe = nextShot?.transitionIn === 'polarity-wipe';
  const wipeColor = nextTokens?.isDark ? pack.theme.darkBg : pack.theme.lightBg;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {wrapped}
      {shot.cutoutPresenter && (
        <AlphaPresenterOverlay
          {...shot.cutoutPresenter}
          accentColor={tokens.accent}
          totalFrames={dur}
        />
      )}
      {shot.pipAnchor && (
        <PipOverlay pip={shot.pipAnchor} theme={effectiveTheme} totalFrames={dur} />
      )}
      {hasOutgoingPolarityWipe && (
        <PolarityWipe startFrame={Math.max(2, dur - 7)} endFrame={dur} color={wipeColor} />
      )}
    </div>
  );
};

/**
 * Dynamic Lego-Brick Film Composer (`CatalogComposer` v4.0).
 * Supports 28 core atomic modules × 15 pure visual & motion styles.
 */
export const CatalogComposer: React.FC<CatalogFilmPack> = (pack) => {
  let cursor = 0;
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: pack.theme.defaultSurface === 'dark' ? pack.theme.darkBg : pack.theme.lightBg,
        overflow: 'hidden',
      }}
    >
      {pack.shots.map((shot, idx) => {
        const dur = Math.max(15, shot.durationFrames || 60);
        const from = cursor;
        cursor += dur;
        return (
          <Sequence key={`${shot.id}-${idx}`} from={from} durationInFrames={dur}>
            <ShotRenderer shot={shot} pack={pack} nextShot={pack.shots[idx + 1]} />
          </Sequence>
        );
      })}
    </div>
  );
};
