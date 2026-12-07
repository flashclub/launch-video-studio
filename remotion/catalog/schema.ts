/**
 * Atomic Shot Catalog & Free-Form Film Composer Schema (v3.0 — 28 Core Modules × 15 Pure Visual Styles).
 *
 * Distilled from frame-level visual audit across 255 benchmark videos (2,661 analyzed shots).
 * Classified 100% by pure visual material physics, lighting, and motion craft — ZERO studio buckets.
 *
 * NOTE: Top-level composition props use `type` (not `interface`) to satisfy Remotion's
 * `Record<string, unknown>` constraint under TypeScript strict mode.
 */
import type { BrandMarkSpec } from '../templates/schema';
import type { VisualStyleId } from './themes';

export type CatalogSurface = 'light' | 'dark';

export type CatalogTransitionIn =
  | 'none'
  | 'whip-left'
  | 'whip-right'
  | 'whip-up'
  | 'polarity-wipe';

export type CatalogThemeSpec = {
  /** Pure visual & motion style ID (classified strictly by visual craft, NEVER by studio name). */
  stylePreset?: VisualStyleId;
  defaultSurface: CatalogSurface;
  accent: string;
  accentSecondary: string;
  lightBg: string;
  darkBg: string;
  selectBlue: string;
};

export type CatalogBrandSpec = BrandMarkSpec & {
  domain: string;
  ctaLabel: string;
};

/** Optional floating Founder / Avatar PIP bubble over any B-Roll shot. */
export type PipAnchorSpec = {
  speakerName: string;
  speakerRole?: string;
  videoSrc?: string;
  avatarSrc?: string;
  position?: 'bottom-right' | 'bottom-left';
};

/**
 * Borderless Chroma-Keyed Human Presenter / 3D Mascot / Hand-Gesture Cutout Overlay.
 * Supports pre-keyed `.alpha.webm` (`<OffthreadVideo transparent>`) AND live Canvas green-screen keying (`liveChromaKey`).
 */
export type CutoutPresenterSpec = {
  videoSrc: string;
  speakerName?: string;
  speakerRole?: string;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  scale?: number;
  muted?: boolean;
  liveChromaKey?: boolean;
  chromaSimilarity?: number;
};

/**
 * Optional AI-generated cinematic B-Roll / Keyframe Morph / Black-BG Screen-Blend VFX backdrop layer.
 */
export type BackdropVideoSpec = {
  videoSrc: string;
  opacity?: number;
  blendMode?: 'normal' | 'screen' | 'lighten';
  blurPx?: number;
};

export type ShotBase = {
  id: string;
  durationFrames: number;
  /** Optional per-shot pure visual style override (enables multi-style reels or mood shifts). */
  stylePreset?: VisualStyleId;
  surface?: CatalogSurface;
  transitionIn?: CatalogTransitionIn;
  pipAnchor?: PipAnchorSpec;
  /** Borderless green-screen chroma-keyed presenter / mascot standing directly in the scene. */
  cutoutPresenter?: CutoutPresenterSpec;
  /** Cinematic AI B-roll or screen-blended VFX video layered over the studio canvas backdrop. */
  backdropVideo?: BackdropVideoSpec;
  voText?: string;
};

/* ============================================================================
 * PART A: ORIGINAL 10 CORE BRICKS
 * ========================================================================== */

export type KineticHookShot = ShotBase & {
  brick: 'kinetic-hook';
  kicker?: string;
  leadWords: string[];
  highlightWord: string;
  subline: string;
  propSrc?: string;
};

export type PromptStreamShot = ShotBase & {
  brick: 'prompt-stream';
  windowTitle: string;
  promptText: string;
  actionButtonLabel: string;
  latencyBadge: string;
  responseTitle: string;
  responseLines: string[];
  resultTags?: string[];
};

export type SocialPostCard = {
  authorName: string;
  handle: string;
  avatarSrc?: string;
  verified?: boolean;
  source?: 'x' | 'reddit' | 'ph';
  quote: string;
  highlightPhrase?: string;
  metricLabel?: string;
};

export type SocialProof3DWallShot = ShotBase & {
  brick: 'social-proof-3d-wall';
  kicker: string;
  headline: string;
  posts: SocialPostCard[];
};

export type CostBillCompareShot = ShotBase & {
  brick: 'cost-bill-compare';
  kicker: string;
  headline: string;
  legacyLabel: string;
  legacyPrice: string;
  legacyItems: string[];
  modernLabel: string;
  modernPrice: string;
  modernItems: string[];
  savingsBadge: string;
};

export type LiveDemoStageShot = ShotBase & {
  brick: 'live-demo-stage';
  kicker: string;
  headline: string;
  urlBar: string;
  videoSrc?: string;
  imageSrc?: string;
  speedBadge?: string;
  calloutBadge?: string;
};

export type ARollAnchorShot = ShotBase & {
  brick: 'aroll-anchor';
  speakerName: string;
  speakerRole: string;
  videoSrc?: string;
  /** Chroma-keyed `.alpha.webm` (or green-screen `.mp4` with `liveChromaKey`) rendered borderlessly in 3D space! */
  transparentVideoSrc?: string;
  liveChromaKey?: boolean;
  posterSrc?: string;
  kicker: string;
  headline: string;
  keyPoints: string[];
};

export type CurveRoiShot = ShotBase & {
  brick: 'curve-roi';
  leftLabel: string;
  leftStart: number;
  leftEnd: number;
  leftUnit: string;
  leftFinalDisplay: string;
  leftLockedBadge: string;
  leftSub: string;
  rightLabel: string;
  rightStart: number;
  rightEnd: number;
  rightUnit: string;
  rightBeforeBadge: string;
  rightSettledBadge: string;
  rightSub: string;
  chartTitle: string;
  chartGainPct: number;
  chartGainSuffix: string;
};

export type BeatSweepGridShot = ShotBase & {
  brick: 'beat-sweep-grid';
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  columns?: 2 | 3;
  items: Array<{
    code: string;
    title: string;
    metric: string;
    detail: string;
    accent?: string;
  }>;
};

export type VolumetricScanShot = ShotBase & {
  brick: 'volumetric-scan';
  productImage: string;
  eyebrow: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  scanLabel: string;
  activeStatusText: string;
  completeStatusText: string;
  badges: Array<{
    code: string;
    label: string;
    triggerRatio?: number;
    accentColor?: string;
  }>;
};

export type StrobeCtaShot = ShotBase & {
  brick: 'strobe-cta';
  preHeadline: string;
  beat2Word: string;
  beat3Word: string;
  subNote?: string;
};

/* ============================================================================
 * PART B: 12 BENCHMARK VAULT MODULES (DISTILLED FROM 1,904 SHOTS ACROSS 8 STUDIOS)
 * ========================================================================== */

/** 11. Solair Workly / Raynet: Chaotic piling pain-point bubbles & alerts -> clean convergence. */
export type ChaosBubbleAgitationShot = ShotBase & {
  brick: 'chaos-bubble-agitation';
  kicker?: string;
  headline: string;
  bubbles: Array<{
    text: string;
    tone?: 'accent' | 'neutral' | 'danger';
    tiltDeg?: number;
  }>;
  resolveBadge?: string;
};

/** 12. Zelios Doks.ai / Covera (476 shots in vault): Z-space stacked 3D cards cascading frontward. */
export type Stacked3DCascadeShot = ShotBase & {
  brick: 'stacked-3d-cascade';
  topPillQuery?: string;
  topPillBadge?: string;
  cards: Array<{
    badge: string;
    title: string;
    subtitle: string;
    codeOrDetail?: string;
  }>;
};

/** 13. Zelios Doks.ai / ObiN Atelico (63 shots): Conversational user -> AI structured reply + waveform. */
export type ChatDialogueFlowShot = ShotBase & {
  brick: 'chat-dialogue-flow';
  kicker?: string;
  headline?: string;
  messages: Array<{
    sender: 'user' | 'ai';
    name: string;
    text: string;
    codeSnippet?: string;
    showWaveform?: boolean;
  }>;
};

/** 14. Cleomo 5SIM / Zelios Doks.ai (59 shots): Central brand hub + animated circuit traces to ecosystem nodes. */
export type HubSpokeEcosystemShot = ShotBase & {
  brick: 'hub-spoke-ecosystem';
  kicker: string;
  headline: string;
  hubTitle: string;
  nodes: Array<{
    label: string;
    tag?: string;
  }>;
};

/** 15. Cleomo 5SIM / Solair Workly (75 shots): 3D tilted iPhone UI interaction + numbered workflow stepper. */
export type MobileSplitStepperShot = ShotBase & {
  brick: 'mobile-split-stepper';
  kicker: string;
  headline: string;
  phoneHeader: string;
  phoneRows: Array<{
    label: string;
    meta: string;
    active?: boolean;
  }>;
  toastLabel?: string;
  toastValue?: string;
  steps: string[];
};

/** 16. Flash Motion Appspace (260 shots): Viewfinder brackets + vertical slot-machine word drum & blur-to-focus. */
export type KineticSlotDrumShot = ShotBase & {
  brick: 'kinetic-slot-drum';
  leadPrefix?: string;
  words: string[];
  landedIndex?: number;
  caption?: string;
};

/** 17. Base44 / Wispr Flow (83 shots): Translucent macOS glass card over living aurora / photography context. */
export type AuroraGlassContextShot = ShotBase & {
  brick: 'aurora-glass-context';
  windowTitle: string;
  backdropSrc?: string;
  eyebrow: string;
  headline: string;
  description: string;
  metrics: Array<{ label: string; value: string }>;
  pills?: string[];
};

/** 18. ObiN Studio Atelico (Warm Editorial / Flat Vector): Architectural node tree + animated request packets & cost bar. */
export type EditorialDiagramTreeShot = ShotBase & {
  brick: 'editorial-diagram-tree';
  kicker: string;
  headline: string;
  rootLabel: string;
  branches: Array<{
    title: string;
    status: string;
    metric: string;
  }>;
  meterLabel?: string;
  meterSegments?: number;
  meterFilled?: number;
};

/** 19. Zelios Doks.ai S03 / SeekLab (53 shots): Macro Cmd+K / Ask AI omnibox -> click -> instant results & zoom punch. */
export type CommandOmniboxZoomShot = ShotBase & {
  brick: 'command-omnibox-zoom';
  kicker?: string;
  typedQuery: string;
  buttonLabel: string;
  results: Array<{
    title: string;
    badge: string;
  }>;
  punchZoomOut?: boolean;
};

/** 20. Cleomo 5SIM S06 (24 shots): Giant global scale counter + rotating 3D dotted latitude globe & region beacons. */
export type GlobalNetworkGlobeShot = ShotBase & {
  brick: 'global-network-globe';
  giantStat: string;
  unitHeadline: string;
  statusPill: string;
  beacons: string[];
};

/** 21. Flash Motion Coding Assistant: Split red legacy boilerplate diff vs clean emerald SDK drop-in. */
export type CodeDiffSplitShot = ShotBase & {
  brick: 'code-diff-split';
  kicker: string;
  headline: string;
  fileName: string;
  beforeTitle: string;
  beforeLines: string[];
  afterTitle: string;
  afterLines: string[];
  impactBadge: string;
};

/** 22. ObiN Atelico S10 / Heygrow: Synchronized Desktop + Handheld/Tablet + Mobile cross-device trio. */
export type CrossDeviceTrioShot = ShotBase & {
  brick: 'cross-device-trio';
  headline: string;
  statusPill: string;
  screenSrc?: string;
  devices: [
    { kind: 'desktop'; label: string; metric: string },
    { kind: 'tablet'; label: string; metric: string },
    { kind: 'mobile'; label: string; metric: string },
  ];
};

export type CatalogShotSpec =
  | KineticHookShot
  | PromptStreamShot
  | SocialProof3DWallShot
  | CostBillCompareShot
  | LiveDemoStageShot
  | ARollAnchorShot
  | CurveRoiShot
  | BeatSweepGridShot
  | VolumetricScanShot
  | StrobeCtaShot
  | ChaosBubbleAgitationShot
  | Stacked3DCascadeShot
  | ChatDialogueFlowShot
  | HubSpokeEcosystemShot
  | MobileSplitStepperShot
  | KineticSlotDrumShot
  | AuroraGlassContextShot
  | EditorialDiagramTreeShot
  | CommandOmniboxZoomShot
  | GlobalNetworkGlobeShot
  | CodeDiffSplitShot
  | CrossDeviceTrioShot
  | IsometricDioramaPipelineShot
  | CollabCanvasCursorsShot
  | LivingDocChecklistShot
  | SplitSliderWipeShot
  | SpatialArCalloutsShot
  | BauhausNumeralSlamShot;

/* ============================================================================
 * PART C: 6 NEW CORE MODULES DISTILLED FROM FULL 255-VIDEO CORPUS AUDIT
 * ========================================================================== */

export type IsometricNodeItem = {
  title: string;
  subtitle: string;
  badge?: string;
  tier?: 'input' | 'core' | 'output';
};

export type IsometricDioramaPipelineShot = ShotBase & {
  brick: 'isometric-diorama-pipeline';
  kicker: string;
  headline: string;
  nodes: IsometricNodeItem[];
  throughputBadge?: string;
};

export type CollabCursorActor = {
  name: string;
  roleOrAction: string;
  color: string;
  targetCardIndex: number;
};

export type CollabCanvasCard = {
  title: string;
  detail: string;
  statusPill: string;
};

export type CollabCanvasCursorsShot = ShotBase & {
  brick: 'collab-canvas-cursors';
  kicker: string;
  headline: string;
  cards: CollabCanvasCard[];
  cursors: CollabCursorActor[];
};

export type DocChecklistTask = {
  label: string;
  ownerOrAgent: string;
  timeTag?: string;
};

export type LivingDocChecklistShot = ShotBase & {
  brick: 'living-doc-checklist';
  docPath: string;
  docTitle: string;
  tasks: DocChecklistTask[];
  agentStatusText: string;
  completedSummaryBadge: string;
};

export type SplitSliderWipeShot = ShotBase & {
  brick: 'split-slider-wipe';
  kicker: string;
  headline: string;
  beforeLabel: string;
  beforeTitle: string;
  beforeBullets?: string[];
  beforeImageSrc?: string;
  afterLabel: string;
  afterTitle: string;
  afterBullets?: string[];
  afterImageSrc?: string;
};

export type SpatialArCalloutPin = {
  label: string;
  value: string;
  subtext?: string;
  /** Target anchor percentages (15..85) on the cinema canvas. */
  xPct: number;
  yPct: number;
};

export type SpatialArCalloutsShot = ShotBase & {
  brick: 'spatial-ar-callouts';
  kicker: string;
  headline: string;
  bgVideoSrc?: string;
  bgImageSrc?: string;
  callouts: SpatialArCalloutPin[];
};

export type BauhausNumeralSlamShot = ShotBase & {
  brick: 'bauhaus-numeral-slam';
  kicker: string;
  prefix?: string;
  targetNumber: number;
  decimals?: number;
  suffix: string;
  headline: string;
  proofPills: string[];
};

/* ============================================================================
 * 16:9 HIGH-CTR THUMBNAIL & TOP-LEVEL PACK
 * ========================================================================== */

export type LaunchThumbnailSpec = {
  kickerBadge: string;
  headlineTop: string;
  headlineAccent: string;
  metricBadge: string;
  subCaption?: string;
  heroVisualSrc?: string;
  floatingPropSrc?: string;
  surface?: CatalogSurface;
};

export type LaunchThumbnailPack = {
  theme: CatalogThemeSpec;
  brand: CatalogBrandSpec;
  thumbnail: LaunchThumbnailSpec;
};

export type CatalogFilmPack = {
  catalogVersion: '1.0' | '2.0';
  slug: string;
  fps: number;
  theme: CatalogThemeSpec;
  brand: CatalogBrandSpec;
  shots: CatalogShotSpec[];
  thumbnail: LaunchThumbnailSpec;
};

export type BrickCatalogEntry = {
  brick: CatalogShotSpec['brick'];
  category: 'hook' | 'agitation' | 'demo' | 'architecture' | 'proof' | 'value' | 'aroll' | 'kinetic' | 'cta';
  vaultOccurrences: number;
  recommendedSeconds: [number, number];
  craftArchetype: string;
  summary: string;
};

export const BRICK_CATALOG_INDEX: BrickCatalogEntry[] = [
  { brick: 'stacked-3d-cascade', category: 'demo', vaultOccurrences: 476, recommendedSeconds: [2.8, 4.8], craftArchetype: 'Layered 3D UI', summary: 'Z-space stacked 3D UI cards cascading frontward with glowing search header.' },
  { brick: 'strobe-cta', category: 'cta', vaultOccurrences: 277, recommendedSeconds: [2.4, 3.6], craftArchetype: 'Kinetic Polarity Finale', summary: 'AnchoredCursor CTA click + 4-beat polarity brand lockup finale.' },
  { brick: 'kinetic-slot-drum', category: 'kinetic', vaultOccurrences: 260, recommendedSeconds: [2.0, 3.8], craftArchetype: 'Optical Kinetic Type', summary: 'Viewfinder brackets + vertical slot-machine word drum with optical depth blur.' },
  { brick: 'social-proof-3d-wall', category: 'proof', vaultOccurrences: 151, recommendedSeconds: [3.2, 5.0], craftArchetype: '3D Masonry Proof', summary: '3D perspective masonry wall of real X / Reddit / PH posts settling to 0-deg.' },
  { brick: 'chaos-bubble-agitation', category: 'agitation', vaultOccurrences: 146, recommendedSeconds: [2.5, 4.2], craftArchetype: 'Spring Pain Agitation', summary: 'Tilted pain-point chat bubbles & alerts piling up before snapping to order.' },
  { brick: 'isometric-diorama-pipeline', category: 'architecture', vaultOccurrences: 94, recommendedSeconds: [3.2, 5.4], craftArchetype: 'Isometric 3D Spatial', summary: 'True 3D isometric modular platform with extruding nodes & animated signal rails.' },
  { brick: 'spatial-ar-callouts', category: 'demo', vaultOccurrences: 88, recommendedSeconds: [3.2, 5.5], craftArchetype: 'Live Cinema + Spatial Glass', summary: 'Live-action / AI cinema backdrop overlaid with VisionOS frosted glass HUD callout pins.' },
  { brick: 'aurora-glass-context', category: 'demo', vaultOccurrences: 83, recommendedSeconds: [3.0, 5.0], craftArchetype: 'Desktop Aurora Glass', summary: 'Translucent macOS glass card floating over living aurora mesh or photography.' },
  { brick: 'bauhaus-numeral-slam', category: 'value', vaultOccurrences: 79, recommendedSeconds: [2.2, 4.0], craftArchetype: 'Oversized Swiss Metric', summary: 'Giant 200px tabular odometer slam + rising vector trend & bold proof pills.' },
  { brick: 'mobile-split-stepper', category: 'demo', vaultOccurrences: 75, recommendedSeconds: [3.5, 5.5], craftArchetype: '3D Handset Walkthrough', summary: '3D mobile device interactive row selection + toast pop paired with numbered steps.' },
  { brick: 'split-slider-wipe', category: 'value', vaultOccurrences: 68, recommendedSeconds: [2.8, 4.6], craftArchetype: 'Optical Before/After Wipe', summary: 'Sweeping vertical laser slider wiping raw Before state into crisp After result.' },
  { brick: 'chat-dialogue-flow', category: 'demo', vaultOccurrences: 63, recommendedSeconds: [3.2, 5.2], craftArchetype: 'Conversational UI', summary: 'User prompt bubble -> structured AI reply card with code & live voice waveform.' },
  { brick: 'hub-spoke-ecosystem', category: 'architecture', vaultOccurrences: 59, recommendedSeconds: [3.2, 5.0], craftArchetype: 'Radial Circuit Hub', summary: 'Central glowing brand hub connected via pulsing circuit traces to 4-8 integrations.' },
  { brick: 'living-doc-checklist', category: 'demo', vaultOccurrences: 56, recommendedSeconds: [3.0, 5.0], craftArchetype: 'Micro-UI Agent Delegation', summary: 'Clean workspace doc where checkboxes auto-complete sequentially with live Agent execution drawer.' },
  { brick: 'command-omnibox-zoom', category: 'demo', vaultOccurrences: 53, recommendedSeconds: [2.6, 4.2], craftArchetype: 'Macro Omnibox Punch', summary: 'Macro Cmd+K / Ask AI bar -> cursor click -> instant results & zoom punch-through.' },
  { brick: 'curve-roi', category: 'value', vaultOccurrences: 51, recommendedSeconds: [3.5, 5.0], craftArchetype: 'Hermite Data Chart', summary: 'Monotonically curve-locked KPI counter & Hermite growth chart.' },
  { brick: 'collab-canvas-cursors', category: 'demo', vaultOccurrences: 44, recommendedSeconds: [3.2, 5.0], craftArchetype: 'Multiplayer Infinite Canvas', summary: 'Dot-grid collaborative workspace with gliding named multiplayer/agent cursors & bezier links.' },
  { brick: 'kinetic-hook', category: 'hook', vaultOccurrences: 32, recommendedSeconds: [2.0, 3.5], craftArchetype: 'Selection Needle Hook', summary: 'Text selection highlight drag + kinetic word reveal + 3D prop pill.' },
  { brick: 'aroll-anchor', category: 'aroll', vaultOccurrences: 30, recommendedSeconds: [3.0, 8.0], craftArchetype: 'Talking-Head / Alpha Cutout', summary: 'Real-human / borderless green-screen cutout presenter paired with kinetic key points.' },
  { brick: 'cost-bill-compare', category: 'value', vaultOccurrences: 25, recommendedSeconds: [3.0, 4.8], craftArchetype: 'Unit Economics Split', summary: 'Legacy bloated bill strike-through vs modern price drop + savings badge.' },
  { brick: 'cross-device-trio', category: 'architecture', vaultOccurrences: 24, recommendedSeconds: [3.2, 4.8], craftArchetype: 'Multi-Device Sync', summary: 'Synchronized Desktop + Tablet/Console + Mobile trio proving universal runtime.' },
  { brick: 'global-network-globe', category: 'proof', vaultOccurrences: 24, recommendedSeconds: [3.2, 5.0], craftArchetype: '3D Dot-Matrix Globe', summary: 'Giant global scale metric + rotating 3D latitude dot-matrix globe & beacons.' },
  { brick: 'editorial-diagram-tree', category: 'architecture', vaultOccurrences: 19, recommendedSeconds: [3.5, 5.5], craftArchetype: 'Archival Node Diagram', summary: 'Architectural node tree with animated request packets & load meter.' },
  { brick: 'volumetric-scan', category: 'proof', vaultOccurrences: 18, recommendedSeconds: [3.8, 5.5], craftArchetype: 'Optical Security Scan', summary: '5-layer optical laser scan reveal + phrase-synced metallic compliance badges.' },
  { brick: 'live-demo-stage', category: 'demo', vaultOccurrences: 16, recommendedSeconds: [3.5, 7.0], craftArchetype: 'Speed-Ramped Capture', summary: '3D browser/terminal frame playing speed-ramped live interaction MP4.' },
  { brick: 'beat-sweep-grid', category: 'demo', vaultOccurrences: 9, recommendedSeconds: [3.2, 5.0], craftArchetype: 'Laser Bento Grid', summary: 'Beat-locked laser-swept 4- or 6-card capability bento grid.' },
  { brick: 'prompt-stream', category: 'demo', vaultOccurrences: 8, recommendedSeconds: [3.0, 5.0], craftArchetype: 'CLI / Prompt Stream', summary: 'Typewriter prompt -> AnchoredCursor send -> streamed response & TTFT badge.' },
  { brick: 'code-diff-split', category: 'demo', vaultOccurrences: 5, recommendedSeconds: [3.2, 5.0], craftArchetype: 'Syntax Diff Split', summary: 'Split red legacy boilerplate diff vs clean emerald 3-line SDK integration.' },
];
