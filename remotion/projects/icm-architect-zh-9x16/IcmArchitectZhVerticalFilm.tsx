import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { MultiStopCursor } from '../../shared/MultiStopCursor';
import {
  KineticStompHeadline,
  MacroViewportStage,
  PolarityWipe,
  ReadingCard,
  SplitCompareWipe,
  SvgDataflowRail,
  TabularOdometer,
  WhipPanIn,
} from '../../shared/ae';
import {
  ICM_AGENTS,
  ICM_FONT_MONO,
  ICM_FONT_SANS,
  ICM_FORMS,
  ICM_LAYERS,
  ICM_PALETTE,
  ICM_SCENES,
  ICM_SFX,
  ICM_ZH_HEIGHT,
  ICM_ZH_TOTAL_FRAMES,
  ICM_ZH_WIDTH,
  type IcmSceneSpec,
} from './tokens';

const TOTEM_SRC = 'icm-architect-zh-9x16/magpie/icm-folder-totem.png';
const LIVE_DEMO_SRC = 'icm-architect-zh-9x16/live-demo.mp4';

/* ============================================================================
 * Shared Precision Chrome (Polarity-Adaptive Header + Caption Bar)
 * ========================================================================== */
const TopChapterPill: React.FC<{
  tag: string;
  rightText: string;
  dark?: boolean;
  accent?: string;
}> = ({ tag, rightText, dark = false, accent = '#2563EB' }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 64,
        left: 56,
        right: 56,
        height: 58,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 18px',
          borderRadius: 999,
          background: dark ? 'rgba(30, 41, 59, 0.86)' : '#FFFFFF',
          border: `1.5px solid ${dark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(15, 23, 42, 0.12)'}`,
          boxShadow: dark ? '0 10px 24px rgba(0,0,0,0.34)' : '0 8px 20px rgba(15,23,42,0.06)',
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            background: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <span
          style={{
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 0.6,
            color: dark ? '#F8FAFC' : '#0F172A',
          }}
        >
          {tag}
        </span>
      </div>

      <div
        style={{
          padding: '8px 16px',
          borderRadius: 999,
          background: dark ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.9)',
          border: `1px solid ${dark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(15, 23, 42, 0.1)'}`,
          fontFamily: ICM_FONT_MONO,
          fontSize: 18,
          fontWeight: 700,
          color: dark ? '#93C5FD' : '#1D4ED8',
        }}
      >
        {rightText}
      </div>
    </div>
  );
};

const BottomCaptionBar: React.FC<{
  caption: string;
  dark?: boolean;
  accent?: string;
}> = ({ caption, dark = false, accent = '#2563EB' }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        bottom: 62,
        height: 86,
        borderRadius: 24,
        padding: '0 28px',
        background: dark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.94)',
        border: `1.5px solid ${dark ? 'rgba(96, 165, 250, 0.32)' : 'rgba(30, 41, 59, 0.9)'}`,
        boxShadow: '0 18px 40px rgba(2, 6, 23, 0.30)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        zIndex: 40,
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          background: accent,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: 25,
          fontWeight: 800,
          color: '#F8FAFC',
          letterSpacing: 0.3,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {caption}
      </span>
    </div>
  );
};

const DaylightBackdrop: React.FC<{ tint?: string }> = ({ tint = '#EFF6FF' }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 82% 14%, ${tint} 0%, ${ICM_PALETTE.bg} 56%)`,
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'radial-gradient(rgba(15, 23, 42, 0.08) 1.25px, transparent 1.25px)',
        backgroundSize: '28px 28px',
      }}
    />
  </AbsoluteFill>
);

const ObsidianBackdrop: React.FC<{ glow?: string }> = ({ glow = 'rgba(37, 99, 235, 0.26)' }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 22%, ${glow} 0%, #090D16 62%)`,
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
      }}
    />
  </AbsoluteFill>
);

/* ============================================================================
 * ACT 1 (0..367f): Chiaroscuro Polarity Inversion + Tabular Odometer Slam + 3D Totem
 * ========================================================================== */
const Scene01PolarityHook: React.FC<{ scene: IcmSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const FLIP_FRAME = 114;
  const isDaylight = frame >= FLIP_FRAME;

  const overloadPct = interpolate(frame, [0, 96], [28, 98], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jitterX = !isDaylight ? Math.sin(frame * 0.85) * interpolate(overloadPct, [50, 98], [0, 4.5], { extrapolateLeft: 'clamp' }) : 0;

  // Daylight reveal entrance spring after f=114
  const rev = spring({
    frame: frame - FLIP_FRAME,
    fps,
    config: { damping: 15, stiffness: 210, mass: 0.82 },
  });
  const totemFloatY = Math.sin((frame - FLIP_FRAME) * 0.14) * 14;
  const totemTiltDeg = Math.cos((frame - FLIP_FRAME) * 0.10) * 2.2;
  const activeBadgeIdx = frame < 188 ? 0 : frame < 226 ? 1 : 2;

  const chaosItems = [
    { code: 'StateGraph.compile()', err: '19,400 tok · 循环膨胀', col: '#EF4444' },
    { code: 'GLOBAL_SYSTEM_PROMPT', err: '18,200 tok · 全量倾倒', col: '#F97316' },
    { code: 'MemoryStore.injectAll()', err: '15,200 tok · 上下文污染', col: '#F43F5E' },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: ICM_FONT_SANS }}>
      {!isDaylight ? (
        <>
          <ObsidianBackdrop glow="rgba(220, 38, 38, 0.24)" />
          <TopChapterPill
            tag={scene.tag}
            rightText="CONTEXT BLOAT · >50K"
            dark
            accent="#EF4444"
          />

          <div style={{ position: 'absolute', top: 154, left: 56, right: 56 }}>
            <KineticStompHeadline
              lines={['堆叠复杂编排代码', '单步塞爆 50,000+ 词元']}
              color="#F8FAFC"
              accentLineIndex={1}
              accentColor="#F87171"
              fontSize={62}
            />
          </div>

          {/* Giant Overload Odometer Card */}
          <ReadingCard
            delayFrames={6}
            style={{
              position: 'absolute',
              top: 368,
              left: 56,
              right: 56,
              height: 360,
              borderRadius: 30,
              padding: '32px 36px',
              background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.94) 0%, rgba(15, 23, 42, 0.96) 100%)',
              border: '1.5px solid rgba(239, 68, 68, 0.5)',
              boxShadow: '0 24px 60px rgba(220, 38, 38, 0.20)',
              transform: `translateX(${jitterX.toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 21, fontWeight: 700, color: '#FCA5A5' }}>
                SINGLE-STEP CONTEXT LOAD
              </span>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: 'rgba(239, 68, 68, 0.22)',
                  border: '1px solid #EF4444',
                  color: '#FCA5A5',
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                OVERFLOW {Math.round(overloadPct)}%
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <TabularOdometer
                from={14200}
                to={52800}
                startFrame={4}
                durationFrames={82}
                style={{
                  fontSize: 108,
                  fontWeight: 900,
                  letterSpacing: -3,
                  color: '#F87171',
                  fontFamily: ICM_FONT_MONO,
                }}
              />
              <span style={{ fontSize: 32, fontWeight: 800, color: '#CBD5E1' }}>Tokens</span>
            </div>

            <div
              style={{
                width: '100%',
                height: 22,
                borderRadius: 999,
                background: 'rgba(15, 23, 42, 0.9)',
                overflow: 'hidden',
                border: '1px solid rgba(248, 113, 113, 0.35)',
              }}
            >
              <div
                style={{
                  width: `${overloadPct.toFixed(1)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #F97316 0%, #EF4444 65%, #DC2626 100%)',
                  boxShadow: '0 0 24px #EF4444',
                }}
              />
            </div>
          </ReadingCard>

          {/* 3 Tangled Orchestration Friction Rows + Live Red Telemetry */}
          <div
            style={{
              position: 'absolute',
              top: 762,
              left: 56,
              right: 56,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {chaosItems.map((it, idx) => (
              <ReadingCard
                key={it.code}
                delayFrames={14 + idx * 7}
                style={{
                  height: 164,
                  borderRadius: 24,
                  padding: '0 30px',
                  background: 'rgba(15, 23, 42, 0.88)',
                  border: `1.5px solid ${it.col}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 27, fontWeight: 800, color: '#F8FAFC' }}>
                    {it.code}
                  </span>
                  <span style={{ fontSize: 22, fontWeight: 600, color: '#94A3B8' }}>
                    编排状态耦合 · 失败链路难以定位
                  </span>
                </div>
                <div
                  style={{
                    padding: '10px 18px',
                    borderRadius: 14,
                    background: `${it.col}22`,
                    border: `1px solid ${it.col}`,
                    color: '#FECACA',
                    fontFamily: ICM_FONT_MONO,
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  {it.err}
                </div>
              </ReadingCard>
            ))}
          </div>

          {/* Interactive Polarity-Switch Trigger Button (center: x=540, y=1596) */}
          <div
            style={{
              position: 'absolute',
              left: 56,
              right: 56,
              top: 1536,
              height: 120,
              borderRadius: 28,
              background: 'linear-gradient(90deg, #1D4ED8 0%, #2563EB 50%, #0EA5E9 100%)',
              boxShadow: '0 20px 48px rgba(37, 99, 235, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              color: '#FFFFFF',
              fontSize: 30,
              fontWeight: 900,
            }}
          >
            <span>切换 I C M 文件夹架构</span>
            <span style={{ fontFamily: ICM_FONT_MONO }}>→</span>
          </div>
        </>
      ) : (
        <>
          <DaylightBackdrop tint="#DBEAFE" />
          <TopChapterPill
            tag="01 · 架构反转"
            rightText="RinDig/icm-architect · 8.1k ★"
            accent="#1D4ED8"
          />

          <div style={{ position: 'absolute', top: 152, left: 56, right: 56 }}>
            <KineticStompHeadline
              lines={['文件夹结构本身', '就是智能体架构']}
              startFrame={FLIP_FRAME + 2}
              color="#0F172A"
              accentLineIndex={1}
              accentColor="#1D4ED8"
              fontSize={66}
            />
          </div>

          {/* Hero Centerpiece: RGBA 3D Folder-Prism Totem + Ambient Vector Conduits */}
          <div
            style={{
              position: 'absolute',
              top: 365,
              left: 56,
              right: 56,
              height: 820,
              borderRadius: 36,
              background: 'linear-gradient(180deg, #FFFFFF 0%, #EFF6FF 100%)',
              border: '1.5px solid rgba(29, 78, 216, 0.18)',
              boxShadow: '0 28px 64px rgba(15, 23, 42, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <SvgDataflowRail
              width={900}
              height={220}
              pathD="M 80 110 C 260 20, 640 200, 820 110"
              strokeColor="rgba(37, 99, 235, 0.16)"
              packetColor="#2563EB"
              strokeWidth={3}
              cycleFrames={34}
              style={{ position: 'absolute', top: 70, left: 34 }}
            />
            <SvgDataflowRail
              width={900}
              height={220}
              pathD="M 820 110 C 640 20, 260 200, 80 110"
              strokeColor="rgba(14, 165, 233, 0.16)"
              packetColor="#0EA5E9"
              strokeWidth={3}
              cycleFrames={40}
              style={{ position: 'absolute', bottom: 90, left: 34 }}
            />

            <Img
              src={staticFile(TOTEM_SRC)}
              style={{
                width: 540,
                height: 540,
                objectFit: 'contain',
                transform: `translateY(${totemFloatY.toFixed(1)}px) rotate(${totemTiltDeg.toFixed(2)}deg) scale(${interpolate(rev, [0, 1], [0.88, 1]).toFixed(3)})`,
                filter: 'drop-shadow(0 28px 44px rgba(29, 78, 216, 0.22))',
              }}
            />

            <div
              style={{
                marginTop: 12,
                display: 'flex',
                gap: 14,
              }}
            >
              {['零编排框架依赖', '纯 Markdown + 目录契约', 'arXiv:2603.16021'].map((b, bIdx) => {
                const isLit = bIdx === activeBadgeIdx;
                return (
                  <div
                    key={b}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 999,
                      background: isLit ? '#1D4ED8' : '#FFFFFF',
                      border: isLit ? '1.5px solid #1D4ED8' : '1.5px solid #BFDBFE',
                      color: isLit ? '#FFFFFF' : '#1E3A8A',
                      fontSize: 21,
                      fontWeight: 800,
                      boxShadow: isLit
                        ? '0 12px 26px rgba(29, 78, 216, 0.28)'
                        : '0 8px 18px rgba(29, 78, 216, 0.08)',
                    }}
                  >
                    {b}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quantified Tabular Odometer Slam Card (y: 1220..1710) */}
          <div
            style={{
              position: 'absolute',
              top: 1220,
              left: 56,
              right: 56,
              height: 490,
              borderRadius: 34,
              padding: '36px 42px',
              background: '#0F172A',
              border: '1.5px solid #1E3A8A',
              boxShadow: '0 26px 56px rgba(15, 23, 42, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 22, fontWeight: 700, color: '#93C5FD' }}>
                INTERPRETED CONTEXT METHODOLOGY (ICM)
              </span>
              <span
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: 'rgba(16, 185, 129, 0.18)',
                  border: '1px solid #10B981',
                  color: '#6EE7B7',
                  fontFamily: ICM_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                -92% TOKENS
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
              <TabularOdometer
                from={52800}
                to={4200}
                startFrame={FLIP_FRAME + 6}
                durationFrames={34}
                style={{
                  fontSize: 122,
                  fontWeight: 900,
                  letterSpacing: -4,
                  color: '#38BDF8',
                  fontFamily: ICM_FONT_MONO,
                }}
              />
              <span style={{ fontSize: 36, fontWeight: 800, color: '#E2E8F0' }}>
                Tokens / 单步
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: 18,
                borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#CBD5E1',
                fontSize: 25,
                fontWeight: 700,
              }}
            >
              <span>50,000 词元乱炖 ➔ 按层精准路由</span>
              <span style={{ fontFamily: ICM_FONT_MONO, color: '#34D399' }}>8.1k ★ MIT</span>
            </div>
          </div>
        </>
      )}

      <PolarityWipe startFrame={108} endFrame={114} clearEndFrame={120} color="#2563EB" />

      <MultiStopCursor
        stops={[
          { x: 780, y: 920, arriveFrame: 14, departFrame: 76 },
          { x: 540, y: 1596, arriveFrame: 102, clickFrame: 108, departFrame: 128, rippleColor: '#38BDF8' },
          { x: 235, y: 1098, arriveFrame: 148, clickFrame: 154, departFrame: 168, rippleColor: '#1D4ED8' },
          { x: 535, y: 1098, arriveFrame: 184, clickFrame: 188, departFrame: 206, rippleColor: '#1D4ED8' },
          { x: 835, y: 1098, arriveFrame: 222, clickFrame: 226, departFrame: 238, rippleColor: '#1D4ED8' },
          { x: 720, y: 1450, arriveFrame: 254 },
        ]}
        fadeOutAtFrame={256}
      />

      <BottomCaptionBar caption={scene.caption} dark={!isDaylight} accent={isDaylight ? '#2563EB' : '#EF4444'} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 2 (367..732f): WhipPanIn + L0-L4 Interactive Stack + Live Token Budget Meter
 * ========================================================================== */
const Scene02FiveLayerStack: React.FC<{ scene: IcmSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exact click frames for L0 -> L2 -> L3 -> L4 (288f scene)
  const activeIdx = frame < 90 ? 0 : frame < 164 ? 2 : frame < 232 ? 3 : 4;
  const switchF = frame < 90 ? 18 : frame < 164 ? 90 : frame < 232 ? 164 : 232;
  const pop = spring({
    frame: Math.max(0, frame - switchF),
    fps,
    config: { damping: 16, stiffness: 215 },
  });

  const activeLayer = ICM_LAYERS[activeIdx];
  const budgetValues = [650, 1100, 2400, 4600, 5800];
  const prevBudget = frame < 116 ? 650 : frame < 212 ? 650 : frame < 300 ? 2400 : 4600;
  const targetBudget = budgetValues[activeIdx];
  const barPct = interpolate(pop, [0, 1], [(prevBudget / 8000) * 100, (targetBudget / 8000) * 100]);

  return (
    <WhipPanIn dir="right" frames={8}>
      <AbsoluteFill style={{ fontFamily: ICM_FONT_SANS }}>
        <DaylightBackdrop tint="#DBEAFE" />
        <TopChapterPill tag={scene.tag} rightText="PROGRESSIVE DISCLOSURE · L0–L4" accent={activeLayer.color} />

        <div style={{ position: 'absolute', top: 148, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['五层目录渐进披露', '单步稳压 < 8,000 词元']}
            fontSize={60}
            accentLineIndex={1}
            accentColor="#15803D"
          />
        </div>

        {/* 5 Interactive Layer Rows: top = 344 + i * 134, height = 118 -> center y = 403 + i * 134 */}
        {ICM_LAYERS.map((ly, i) => {
          const isSelected = i === activeIdx;
          const rowTop = 344 + i * 134;
          return (
            <ReadingCard
              key={ly.layer}
              delayFrames={4 + i * 3}
              style={{
                position: 'absolute',
                left: 56,
                width: 968,
                top: rowTop,
                height: 118,
                borderRadius: 24,
                padding: '0 28px',
                background: isSelected ? '#FFFFFF' : 'rgba(255, 255, 255, 0.78)',
                border: isSelected ? `2.5px solid ${ly.color}` : '1.5px solid #CBD5E1',
                boxShadow: isSelected
                  ? `0 18px 38px ${ly.color}26`
                  : '0 6px 16px rgba(15, 23, 42, 0.04)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 18,
                    background: isSelected ? ly.color : ly.bg,
                    color: isSelected ? '#FFFFFF' : ly.color,
                    fontFamily: ICM_FONT_MONO,
                    fontSize: 28,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {ly.layer}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 25, fontWeight: 800, color: '#0F172A' }}>
                      {ly.file}
                    </span>
                    <span
                      style={{
                        padding: '3px 12px',
                        borderRadius: 999,
                        background: ly.bg,
                        color: ly.color,
                        fontSize: 18,
                        fontWeight: 800,
                      }}
                    >
                      {ly.role}
                    </span>
                  </div>
                  <span style={{ fontSize: 21, fontWeight: 600, color: '#475569' }}>{ly.question}</span>
                </div>
              </div>

              <div
                style={{
                  padding: '10px 18px',
                  borderRadius: 14,
                  background: isSelected ? ly.color : '#F1F5F9',
                  color: isSelected ? '#FFFFFF' : '#334155',
                  fontFamily: ICM_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {ly.tokens} tok
              </div>
            </ReadingCard>
          );
        })}

        {/* Bottom Contract & Live Token Budget Inspector (y: 1030..1710, height: 680) */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            top: 1030,
            height: 680,
            borderRadius: 32,
            padding: '32px 36px',
            background: '#0F172A',
            border: `2px solid ${activeLayer.color}`,
            boxShadow: '0 26px 60px rgba(15, 23, 42, 0.24)',
            opacity: interpolate(pop, [0, 1], [0.88, 1]),
            transform: `translateY(${interpolate(pop, [0, 1], [12, 0]).toFixed(1)}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: 999,
                  background: activeLayer.color,
                  color: '#FFFFFF',
                  fontFamily: ICM_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                {activeLayer.layer} ACTIVE CONTRACT
              </span>
              <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 22, fontWeight: 700, color: '#E2E8F0' }}>
                {activeLayer.file}
              </span>
            </div>
            <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 19, fontWeight: 700, color: '#34D399' }}>
              ISOLATED ✓
            </span>
          </div>

          {/* Crisp 3-4 line Contract Code Box */}
          <div
            style={{
              padding: '24px 28px',
              borderRadius: 22,
              background: '#1E293B',
              border: '1px solid rgba(148, 163, 184, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {activeLayer.snippet.map((ln, idx) => (
              <div
                key={idx}
                style={{
                  fontFamily: ICM_FONT_MONO,
                  fontSize: 23,
                  fontWeight: 600,
                  color: idx === 0 ? '#93C5FD' : '#F1F5F9',
                  lineHeight: 1.4,
                }}
              >
                {ln}
              </div>
            ))}
          </div>

          {/* Live Animated Token Budget Gauge + Ambient Dataflow Conduit */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <SvgDataflowRail
              width={896}
              height={24}
              pathD="M 0 12 L 896 12"
              strokeColor="rgba(148, 163, 184, 0.22)"
              packetColor="#38BDF8"
              strokeWidth={3}
              cycleFrames={28}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 23, fontWeight: 700, color: '#CBD5E1' }}>
                当前阶段累计加载词元
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <TabularOdometer
                  from={prevBudget}
                  to={targetBudget}
                  startFrame={switchF}
                  durationFrames={20}
                  style={{
                    fontFamily: ICM_FONT_MONO,
                    fontSize: 54,
                    fontWeight: 900,
                    color: '#34D399',
                  }}
                />
                <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 26, fontWeight: 700, color: '#94A3B8' }}>
                  / 8,000 MAX
                </span>
              </div>
            </div>

            <div
              style={{
                width: '100%',
                height: 22,
                borderRadius: 999,
                background: '#090D16',
                border: '1px solid rgba(52, 211, 153, 0.4)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${barPct.toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #2563EB 0%, #10B981 100%)',
                }}
              />
            </div>
          </div>
        </div>

        <MultiStopCursor
          stops={[
            { x: 890, y: 403, arriveFrame: 10, clickFrame: 18, departFrame: 68, rippleColor: '#1D4ED8' },
            { x: 890, y: 671, arriveFrame: 84, clickFrame: 90, departFrame: 142, rippleColor: '#15803D' },
            { x: 890, y: 805, arriveFrame: 158, clickFrame: 164, departFrame: 210, rippleColor: '#C2410C' },
            { x: 890, y: 939, arriveFrame: 226, clickFrame: 232, rippleColor: '#7E22CE' },
          ]}
          fadeOutAtFrame={270}
        />

        <BottomCaptionBar caption={scene.caption} accent={activeLayer.color} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 3 (732..1096f): WhipPanIn + 3 Primitives Triad × Interactive Blueprint Stage
 * ========================================================================== */
const Scene03PrimitivesAndForms: React.FC<{ scene: IcmSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tabIdx = frame < 82 ? 0 : frame < 152 ? 1 : frame < 220 ? 2 : 3;
  const switchF = frame < 82 ? 16 : frame < 152 ? 82 : frame < 220 ? 152 : 220;
  const pop = spring({
    frame: Math.max(0, frame - switchF),
    fps,
    config: { damping: 16, stiffness: 215 },
  });

  const activeForm = ICM_FORMS[tabIdx];
  const primitives = [
    { id: 'Sequence', zh: '编号序列', code: '01_ → 02_ → 03_', col: '#1D4ED8', active: tabIdx === 0 },
    { id: 'Shelf', zh: '同构文件架', code: 'records/{slug}/', col: '#15803D', active: tabIdx === 1 || tabIdx === 2 },
    { id: 'Catalog', zh: '路由目录', code: 'AGENTS / _index', col: '#7E22CE', active: tabIdx === 2 || tabIdx === 3 },
  ];

  return (
    <WhipPanIn dir="left" frames={8}>
      <AbsoluteFill style={{ fontFamily: ICM_FONT_SANS }}>
        <DaylightBackdrop tint="#E0E7FF" />
        <TopChapterPill tag={scene.tag} rightText="3 PRIMITIVES × 5 FORMS" accent={activeForm.color} />

        <div style={{ position: 'absolute', top: 148, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['三大目录原语拼装', '一套结构直通五种形态']}
            fontSize={58}
            accentLineIndex={0}
            accentColor="#1D4ED8"
          />
        </div>

        {/* Top 3-Primitive Triad + Live Connecting Vector Rail (y: 344..584) */}
        <SvgDataflowRail
          width={800}
          height={40}
          pathD="M 60 20 L 740 20"
          strokeColor="rgba(29, 78, 216, 0.24)"
          packetColor={activeForm.color}
          strokeWidth={4}
          cycleFrames={30}
          style={{ position: 'absolute', top: 444, left: 140 }}
        />
        <div
          style={{
            position: 'absolute',
            top: 344,
            left: 56,
            right: 56,
            height: 236,
            display: 'flex',
            gap: 20,
          }}
        >
          {primitives.map((pr, idx) => (
            <ReadingCard
              key={pr.id}
              delayFrames={4 + idx * 4}
              style={{
                flex: 1,
                borderRadius: 26,
                padding: '24px 22px',
                background: pr.active ? '#FFFFFF' : 'rgba(255,255,255,0.82)',
                border: pr.active ? `2.5px solid ${pr.col}` : '1.5px solid #CBD5E1',
                boxShadow: pr.active ? `0 20px 42px ${pr.col}24` : '0 8px 20px rgba(15,23,42,0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  alignSelf: 'flex-start',
                  padding: '5px 13px',
                  borderRadius: 999,
                  background: pr.active ? pr.col : '#F1F5F9',
                  color: pr.active ? '#FFFFFF' : '#475569',
                  fontFamily: ICM_FONT_MONO,
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                {pr.id}
              </span>
              <div style={{ fontSize: 30, fontWeight: 900, color: '#0F172A' }}>{pr.zh}</div>
              <div style={{ fontFamily: ICM_FONT_MONO, fontSize: 19, fontWeight: 700, color: pr.col }}>
                {pr.code}
              </div>
            </ReadingCard>
          ))}
        </div>

        {/* 4-Tab Form Switcher Bar: left=56, top=612, height=84, each width=230 + gap=16 -> center x = 56 + k*246 + 115, y = 654 */}
        <div
          style={{
            position: 'absolute',
            top: 612,
            left: 56,
            width: 968,
            height: 84,
            display: 'flex',
            gap: 16,
          }}
        >
          {ICM_FORMS.map((fm, k) => {
            const active = k === tabIdx;
            return (
              <div
                key={fm.id}
                style={{
                  width: 230,
                  height: 84,
                  borderRadius: 22,
                  background: active ? fm.color : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#1E293B',
                  border: active ? `2px solid ${fm.color}` : '1.5px solid #CBD5E1',
                  boxShadow: active ? `0 14px 30px ${fm.color}38` : '0 4px 12px rgba(15,23,42,0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {fm.label}
              </div>
            );
          })}
        </div>

        {/* Hero Directory Architecture Blueprint Stage (y: 724..1710, height: 986) */}
        <div
          style={{
            position: 'absolute',
            top: 724,
            left: 56,
            right: 56,
            height: 986,
            borderRadius: 34,
            padding: '34px 40px',
            background: '#0F172A',
            border: `2px solid ${activeForm.color}`,
            boxShadow: '0 28px 64px rgba(15, 23, 42, 0.24)',
            opacity: interpolate(pop, [0, 1], [0.88, 1]),
            transform: `translateY(${interpolate(pop, [0, 1], [14, 0]).toFixed(1)}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 34, fontWeight: 900, color: '#F8FAFC' }}>{activeForm.label}</span>
              <span style={{ fontSize: 22, fontWeight: 600, color: '#94A3B8' }}>{activeForm.desc}</span>
            </div>
            <div
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                background: activeForm.soft,
                color: activeForm.color,
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              {activeForm.primitive}
            </div>
          </div>

          <div
            style={{
              padding: '30px 34px',
              borderRadius: 26,
              background: '#1E293B',
              border: '1px solid rgba(148, 163, 184, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            {activeForm.tree.slice(0, 8).map((line, i) => {
              const treeLen = Math.min(8, activeForm.tree.length);
              const scanIdx = Math.floor(((frame - switchF + 360) % 48) / (48 / treeLen));
              const isScanned = i === scanIdx;
              const lineReveal = spring({
                frame: Math.max(0, frame - switchF - i * 2),
                fps,
                config: { damping: 18, stiffness: 250 },
              });
              return (
                <div
                  key={i}
                  style={{
                    fontFamily: ICM_FONT_MONO,
                    fontSize: 24,
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: 10,
                    background: isScanned ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
                    color: i === 0 ? '#38BDF8' : isScanned ? '#FFFFFF' : line.includes('#') ? '#E2E8F0' : '#93C5FD',
                    transform: `translateX(${interpolate(lineReveal, [0, 1], [14, 0]).toFixed(1)}px)`,
                    opacity: interpolate(lineReveal, [0, 1], [0.7, 1]),
                    whiteSpace: 'pre',
                  }}
                >
                  {line}
                </div>
              );
            })}
          </div>

          {/* Fifth Hybrid Form Callout Footer */}
          <div
            style={{
              padding: '20px 26px',
              borderRadius: 22,
              background: 'rgba(37, 99, 235, 0.14)',
              border: '1px solid rgba(96, 165, 250, 0.34)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 800, color: '#DBEAFE' }}>
              + 第 5 形态：Pipeline × Library 混合工作区
            </span>
            <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 20, fontWeight: 800, color: '#38BDF8' }}>
              ls 即读全局状态
            </span>
          </div>
        </div>

        <MultiStopCursor
          stops={[
            { x: 171, y: 654, arriveFrame: 9, clickFrame: 16, departFrame: 32, rippleColor: '#1D4ED8' },
            { x: 540, y: 1120, arriveFrame: 48, departFrame: 62 },
            { x: 417, y: 654, arriveFrame: 76, clickFrame: 82, departFrame: 98, rippleColor: '#15803D' },
            { x: 560, y: 1180, arriveFrame: 116, departFrame: 132 },
            { x: 663, y: 654, arriveFrame: 146, clickFrame: 152, departFrame: 168, rippleColor: '#C2410C' },
            { x: 520, y: 1150, arriveFrame: 186, departFrame: 200 },
            { x: 909, y: 654, arriveFrame: 214, clickFrame: 220, departFrame: 238, rippleColor: '#7E22CE' },
            { x: 620, y: 1615, arriveFrame: 256 },
          ]}
          fadeOutAtFrame={272}
        />

        <BottomCaptionBar caption={scene.caption} accent={activeForm.color} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 4 (1096..1473f): Chiaroscuro Obsidian Cinema Stage + Macro Live viz.html
 * ========================================================================== */
const Scene04LiveVizAndGates: React.FC<{ scene: IcmSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gatePassed = frame >= 96;
  const gatePop = spring({
    frame: Math.max(0, frame - 96),
    fps,
    config: { damping: 14, stiffness: 230 },
  });

  const stages = [
    { code: '01_research', status: 'DONE', ok: true },
    { code: '02_script', status: 'DRAFT', ok: true },
    { code: 'check.md', status: gatePassed ? 'PASS ✓' : 'HOLD !', ok: gatePassed },
    { code: '03_render', status: gatePassed ? 'UNLOCKED' : 'LOCKED', ok: gatePassed },
  ];

  return (
    <WhipPanIn dir="right" frames={8}>
      <AbsoluteFill style={{ fontFamily: ICM_FONT_SANS }}>
        <ObsidianBackdrop glow={gatePassed ? 'rgba(16, 185, 129, 0.24)' : 'rgba(245, 158, 11, 0.22)'} />
        <TopChapterPill
          tag={scene.tag}
          rightText="ZERO-DEP STDLIB · links.py + viz.py"
          dark
          accent={gatePassed ? '#10B981' : '#F59E0B'}
        />

        <div style={{ position: 'absolute', top: 148, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['Check 门禁当场拦偏', '零依赖生成交互图谱']}
            color="#F8FAFC"
            accentLineIndex={1}
            accentColor="#38BDF8"
            fontSize={60}
          />
        </div>

        {/* Stage-Gate Interceptor Telemetry Rail (y: 344..604) */}
        <div
          style={{
            position: 'absolute',
            top: 344,
            left: 56,
            right: 56,
            height: 256,
            borderRadius: 28,
            padding: '26px 30px',
            background: 'rgba(15, 23, 42, 0.90)',
            border: `1.5px solid ${gatePassed ? 'rgba(16, 185, 129, 0.48)' : 'rgba(245, 158, 11, 0.48)'}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 20, fontWeight: 800, color: '#93C5FD' }}>
              STAGE-GATE EXECUTION PIPELINE
            </span>
            <span
              style={{
                padding: '5px 14px',
                borderRadius: 999,
                background: gatePassed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                border: `1px solid ${gatePassed ? '#10B981' : '#F59E0B'}`,
                color: gatePassed ? '#6EE7B7' : '#FCD34D',
                fontFamily: ICM_FONT_MONO,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {gatePassed ? 'check.md == PASS ➔ 放行下游' : '偏差拦截中 · 严禁带病流转'}
            </span>
          </div>

          <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', gap: 14 }}>
            <SvgDataflowRail
              width={860}
              height={30}
              pathD={gatePassed ? 'M 30 15 L 830 15' : 'M 30 15 L 540 15'}
              strokeColor="rgba(148, 163, 184, 0.22)"
              packetColor={gatePassed ? '#10B981' : '#F59E0B'}
              strokeWidth={3.5}
              cycleFrames={26}
              style={{ position: 'absolute', top: 44, left: 24 }}
            />
            {stages.map((st, idx) => {
              const isGate = idx === 2;
              const col = st.ok ? '#10B981' : '#F59E0B';
              return (
                <div
                  key={st.code}
                  style={{
                    flex: 1,
                    height: 118,
                    borderRadius: 20,
                    padding: '16px 14px',
                    background: isGate ? `${col}24` : '#1E293B',
                    border: `2px solid ${isGate ? col : st.ok ? 'rgba(56, 189, 248, 0.4)' : 'rgba(148, 163, 184, 0.2)'}`,
                    transform: isGate ? `scale(${interpolate(gatePop, [0, 0.5, 1], [1, 1.06, 1]).toFixed(3)})` : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    zIndex: 2,
                  }}
                >
                  <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 19, fontWeight: 800, color: '#F8FAFC' }}>
                    {st.code}
                  </span>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: 999,
                      background: `${col}26`,
                      color: st.ok ? '#6EE7B7' : '#FDE68A',
                      fontFamily: ICM_FONT_MONO,
                      fontSize: 17,
                      fontWeight: 900,
                    }}
                  >
                    {st.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hero 2x Macro-Viewport Live Recording of viz.html (y: 626..1710, height: 1084) */}
        <div style={{ position: 'absolute', top: 626, left: 56, right: 56 }}>
          <MacroViewportStage
            title="python -I _tools/viz.py graph.jsonl → viz.html"
            badgeText="2× MACRO FORCE GRAPH"
            badgeColor="#38BDF8"
            dark
            height={1084}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: '#0F172A',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 745,
                  background: '#FFFFFF',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <Loop durationInFrames={146}>
                  <OffthreadVideo
                    src={staticFile(LIVE_DEMO_SRC)}
                    muted
                    playbackRate={1.0}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                </Loop>
              </div>

              {/* Bottom CLI Verification Readout inside MacroViewportStage */}
              <div
                style={{
                  flex: 1,
                  padding: '22px 30px',
                  background: '#0B1120',
                  borderTop: '1px solid rgba(148, 163, 184, 0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontFamily: ICM_FONT_MONO, fontSize: 22, fontWeight: 700, color: '#38BDF8' }}>
                  $ python -I _tools/links.py . --graph graph.jsonl
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 23, fontWeight: 800, color: '#34D399' }}>
                    ✓ 8 files · 17 links checked · 0 broken
                  </span>
                  <span
                    style={{
                      padding: '8px 16px',
                      borderRadius: 12,
                      background: 'rgba(56, 189, 248, 0.16)',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      color: '#BAE6FD',
                      fontFamily: ICM_FONT_MONO,
                      fontSize: 19,
                      fontWeight: 800,
                    }}
                  >
                    Python 标准库零依赖
                  </span>
                </div>
              </div>
            </div>
          </MacroViewportStage>
        </div>

        <MultiStopCursor
          stops={[
            { x: 185, y: 505, arriveFrame: 10, clickFrame: 18, departFrame: 34, rippleColor: '#38BDF8' },
            { x: 418, y: 505, arriveFrame: 50, clickFrame: 56, departFrame: 72, rippleColor: '#F59E0B' },
            { x: 654, y: 505, arriveFrame: 88, clickFrame: 96, departFrame: 120, rippleColor: '#10B981' },
            { x: 888, y: 505, arriveFrame: 138, clickFrame: 144, departFrame: 168, rippleColor: '#10B981' },
            { x: 815, y: 1626, arriveFrame: 196, clickFrame: 204, departFrame: 226, rippleColor: '#38BDF8' },
            { x: 654, y: 505, arriveFrame: 248, clickFrame: 254, rippleColor: '#10B981' },
          ]}
          fadeOutAtFrame={266}
        />

        <BottomCaptionBar caption={scene.caption} dark accent="#38BDF8" />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 5 (1473..1898f): WhipPanIn + SplitCompareWipe (Chaos ⇄ ICM) + Walk Test
 * ========================================================================== */
const Scene05SplitRestructureAndWalkTest: React.FC<{ scene: IcmSceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dynamic split-slider trajectory: sweeps 0.86 -> 0.14 (f=20..160), then subtle live inspection oscillation (0.14 -> 0.30 -> 0.12)
  const splitRatio =
    frame < 120
      ? interpolate(frame, [16, 120], [0.86, 0.14], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0.18 + Math.sin((frame - 120) * 0.055) * 0.08;

  const sliderScreenX = 56 + 968 * splitRatio;

  const walkChecks = [
    {
      frameAt: 128,
      title: '零记忆入口盲走',
      detail: '全新智能体仅读 AGENTS.md 3 秒锁定当前 Stage',
      metric: '< 3s 定位',
    },
    {
      frameAt: 184,
      title: '单步词元硬边界',
      detail: '仅按契约加载 Working + Reference，拒绝全库扫描',
      metric: '< 8,000 tok',
    },
    {
      frameAt: 238,
      title: '五类归档零误删',
      detail: '旧杂乱文档自动归入 _archive/，保留完整溯源链路',
      metric: '0 文件丢失',
    },
  ];

  const legacyFiles = [
    { name: 'prompt_final_v7_copy.md', tag: '19.4k tok · 重复冲突' },
    { name: 'meeting_notes_misc.txt', tag: '无入口路由 · 孤立文件' },
    { name: 'all_rules_dump.md', tag: '24.8k tok · 全局塞爆' },
    { name: 'old_draft_broken.md', tag: '4 处断链 · 状态不明' },
    { name: 'todo_agent_hack.py', tag: '硬编码路径 · 不可迁移' },
  ];

  const cleanFolders = [
    { name: 'AGENTS.md', role: 'L0 入口路由表 · 42 行极简导航', col: '#1D4ED8' },
    { name: 'CONTEXT.md', role: 'L1 全局管线图 · 阶段依赖一屏看清', col: '#0E7490' },
    { name: 'stages/01..03/', role: 'L2 独立契约 + check.md 门禁', col: '#15803D' },
    { name: '_shared/ & _templates/', role: 'L3 稳定规则与空白复制母版', col: '#C2410C' },
    { name: '_archive/', role: '旧库历史文件无损封存 · 零删除', col: '#7E22CE' },
  ];

  return (
    <WhipPanIn dir="left" frames={8}>
      <AbsoluteFill style={{ fontFamily: ICM_FONT_SANS }}>
        <DaylightBackdrop tint="#DCFCE7" />
        <TopChapterPill tag={scene.tag} rightText="BUILD × RESTRUCTURE × WALK TEST" accent="#15803D" />

        <div style={{ position: 'absolute', top: 148, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['无损重构杂乱旧仓库', '零记忆盲走测试验收']}
            fontSize={60}
            accentLineIndex={0}
            accentColor="#1D4ED8"
          />
        </div>

        {/* Optical SplitCompareWipe (y: 344..1074, height: 730) */}
        <div style={{ position: 'absolute', top: 344, left: 56, right: 56 }}>
          <SplitCompareWipe
            splitRatio={splitRatio}
            height={730}
            accentColor="#2563EB"
            beforeLabel="重构前 · 杂乱旧目录"
            afterLabel="重构后 · ICM 五层架构"
            beforeLayer={
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '74px 34px 30px',
                  background: '#18181B',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {legacyFiles.map((lf) => (
                  <div
                    key={lf.name}
                    style={{
                      height: 108,
                      borderRadius: 20,
                      padding: '0 26px',
                      background: 'rgba(39, 39, 42, 0.92)',
                      border: '1.5px solid rgba(239, 68, 68, 0.42)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 24, fontWeight: 700, color: '#FCA5A5' }}>
                      ✗ {lf.name}
                    </span>
                    <span
                      style={{
                        padding: '6px 14px',
                        borderRadius: 10,
                        background: 'rgba(239, 68, 68, 0.2)',
                        color: '#FECACA',
                        fontSize: 19,
                        fontWeight: 800,
                      }}
                    >
                      {lf.tag}
                    </span>
                  </div>
                ))}
              </div>
            }
            afterLayer={
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '74px 34px 30px',
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #EFF6FF 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {cleanFolders.map((cf) => (
                  <div
                    key={cf.name}
                    style={{
                      height: 108,
                      borderRadius: 20,
                      padding: '0 26px',
                      background: '#FFFFFF',
                      border: `2px solid ${cf.col}44`,
                      boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 25, fontWeight: 900, color: cf.col }}>
                      ✓ {cf.name}
                    </span>
                    <span style={{ fontSize: 21, fontWeight: 800, color: '#1E293B' }}>{cf.role}</span>
                  </div>
                ))}
              </div>
            }
          />
        </div>

        {/* Bottom Zero-Memory Walk Test 3-Row Sequential Lock (y: 1104..1710, height: 606) */}
        <div
          style={{
            position: 'absolute',
            top: 1104,
            left: 56,
            right: 56,
            height: 606,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {walkChecks.map((wc, idx) => {
            const passed = frame >= wc.frameAt;
            const sp = spring({
              frame: Math.max(0, frame - wc.frameAt),
              fps,
              config: { damping: 14, stiffness: 220 },
            });
            return (
              <div
                key={wc.title}
                style={{
                  height: 186,
                  borderRadius: 28,
                  padding: '0 32px',
                  background: passed ? '#0F172A' : '#FFFFFF',
                  border: passed ? '2px solid #10B981' : '1.5px solid #CBD5E1',
                  boxShadow: passed
                    ? '0 20px 44px rgba(16, 185, 129, 0.18)'
                    : '0 8px 20px rgba(15, 23, 42, 0.05)',
                  transform: `scale(${passed ? interpolate(sp, [0, 0.45, 1], [0.985, 1.015, 1]).toFixed(3) : '1'})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 20,
                      background: passed ? '#10B981' : '#E2E8F0',
                      color: passed ? '#FFFFFF' : '#64748B',
                      fontSize: 30,
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {passed ? '✓' : `0${idx + 1}`}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: passed ? '#F8FAFC' : '#0F172A',
                      }}
                    >
                      {wc.title}
                    </span>
                    <span
                      style={{
                        fontSize: 21,
                        fontWeight: 600,
                        color: passed ? '#CBD5E1' : '#475569',
                      }}
                    >
                      {wc.detail}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    background: passed ? 'rgba(16, 185, 129, 0.2)' : '#F1F5F9',
                    border: passed ? '1px solid #10B981' : '1px solid #CBD5E1',
                    color: passed ? '#6EE7B7' : '#475569',
                    fontFamily: ICM_FONT_MONO,
                    fontSize: 21,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  {passed ? `PASS · ${wc.metric}` : wc.metric}
                </div>
              </div>
            );
          })}
        </div>

        {/* Cursor grabs SplitCompareWipe handle and inspects Walk Test */}
        <MultiStopCursor
          stops={[
            { x: Math.round(sliderScreenX), y: 709, arriveFrame: 12, clickFrame: 18, departFrame: 24, rippleColor: '#2563EB' },
            { x: 192, y: 709, arriveFrame: 118, departFrame: 124 },
            { x: 850, y: 1197, arriveFrame: 136, clickFrame: 140, departFrame: 170, rippleColor: '#10B981' },
            { x: 850, y: 1407, arriveFrame: 190, clickFrame: 194, departFrame: 224, rippleColor: '#10B981' },
            { x: 850, y: 1617, arriveFrame: 244, clickFrame: 248, rippleColor: '#10B981' },
          ]}
          fadeOutAtFrame={294}
        />

        <BottomCaptionBar caption={scene.caption} accent="#15803D" />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 6 (1898..2273f): Obsidian Brand Lockup Finale + 3D Totem + Universal CTA
 * ========================================================================== */
const Scene06UniversalInstallCta: React.FC<{ scene: IcmSceneSpec }> = ({ scene }) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Settle cleanly in final 10 frames (0.33s <= 0.50s outro hold rule!)
  const frame = Math.min(rawFrame, scene.duration - 10);

  const clickedCta = frame >= 168;
  const ctaPop = spring({
    frame: Math.max(0, frame - 168),
    fps,
    config: { damping: 14, stiffness: 230 },
  });
  const floatY = Math.sin(frame * 0.08) * 7;

  return (
    <WhipPanIn dir="right" frames={8}>
      <AbsoluteFill style={{ fontFamily: ICM_FONT_SANS }}>
        <ObsidianBackdrop glow="rgba(37, 99, 235, 0.32)" />
        <TopChapterPill tag={scene.tag} rightText="AGENT SKILLS OPEN STANDARD" dark accent="#38BDF8" />

        {/* Hero Totem + Brand Lockup Card (y: 148..740) */}
        <div
          style={{
            position: 'absolute',
            top: 148,
            left: 56,
            right: 56,
            height: 584,
            borderRadius: 36,
            padding: '32px 38px',
            background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.90) 0%, rgba(15, 23, 42, 0.96) 100%)',
            border: '1.5px solid rgba(96, 165, 250, 0.34)',
            boxShadow: '0 28px 64px rgba(2, 6, 23, 0.52)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Img
            src={staticFile(TOTEM_SRC)}
            style={{
              width: 300,
              height: 300,
              objectFit: 'contain',
              transform: `translateY(${floatY.toFixed(1)}px)`,
              filter: 'drop-shadow(0 22px 38px rgba(56, 189, 248, 0.30))',
            }}
          />

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                fontFamily: ICM_FONT_MONO,
                fontSize: 56,
                fontWeight: 900,
                color: '#F8FAFC',
                letterSpacing: -1.5,
              }}
            >
              RinDig/icm-architect
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#93C5FD' }}>
              把任何流程与问题沉淀为自驱动的智能体目录架构
            </div>
          </div>

          <div style={{ display: 'flex', gap: 16 }}>
            {['★ 8.1k GitHub Stars', 'MIT 开源协议', 'Python 标准库零依赖'].map((pill) => (
              <div
                key={pill}
                style={{
                  padding: '9px 20px',
                  borderRadius: 999,
                  background: 'rgba(37, 99, 235, 0.20)',
                  border: '1px solid rgba(96, 165, 250, 0.45)',
                  color: '#E0F2FE',
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        </div>

        {/* 2x3 Universal Agent Compatibility Matrix (y: 760..1210) */}
        <div
          style={{
            position: 'absolute',
            top: 760,
            left: 56,
            right: 56,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 18,
          }}
        >
          {ICM_AGENTS.map((ag, idx) => {
            const lit = frame >= 14 + idx * 14;
            return (
              <div
                key={ag.name}
                style={{
                  height: 136,
                  borderRadius: 24,
                  padding: '0 26px',
                  background: lit ? 'rgba(30, 41, 59, 0.92)' : 'rgba(15, 23, 42, 0.7)',
                  border: lit ? '1.5px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(148, 163, 184, 0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 26, fontWeight: 900, color: '#F8FAFC' }}>{ag.name}</span>
                  <span
                    style={{
                      padding: '3px 11px',
                      borderRadius: 999,
                      background: lit ? 'rgba(16, 185, 129, 0.2)' : 'rgba(148, 163, 184, 0.14)',
                      color: lit ? '#6EE7B7' : '#94A3B8',
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    {ag.badge}
                  </span>
                </div>
                <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 18, fontWeight: 600, color: '#93C5FD' }}>
                  {ag.path}
                </span>
              </div>
            );
          })}
        </div>

        {/* Install Terminal Card + Tactile CTA Button (y: 1236..1710) */}
        <div
          style={{
            position: 'absolute',
            top: 1236,
            left: 56,
            right: 56,
            height: 268,
            borderRadius: 28,
            padding: '26px 32px',
            background: '#050811',
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 19, fontWeight: 800, color: '#38BDF8' }}>
              ONE-LINE UNIVERSAL SKILL INSTALL
            </span>
            <SvgDataflowRail
              width={280}
              height={20}
              pathD="M 0 10 L 280 10"
              strokeColor="rgba(56, 189, 248, 0.2)"
              packetColor="#38BDF8"
              strokeWidth={3}
              cycleFrames={26}
            />
          </div>
          <div
            style={{
              fontFamily: ICM_FONT_MONO,
              fontSize: 23,
              fontWeight: 700,
              color: '#F1F5F9',
              lineHeight: 1.5,
            }}
          >
            <div>$ git clone https://github.com/RinDig/icm-architect \</div>
            <div style={{ color: '#6EE7B7' }}>    ~/.agents/skills/icm-architect</div>
          </div>
        </div>

        {/* CTA Button: left=56, top=1534, width=968, height=144 -> center (540, 1606) */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            width: 968,
            top: 1534,
            height: 144,
            borderRadius: 32,
            background: clickedCta
              ? 'linear-gradient(90deg, #059669 0%, #10B981 100%)'
              : 'linear-gradient(90deg, #1D4ED8 0%, #2563EB 55%, #0284C7 100%)',
            boxShadow: clickedCta
              ? '0 24px 56px rgba(16, 185, 129, 0.45)'
              : '0 24px 56px rgba(37, 99, 235, 0.45)',
            transform: `scale(${clickedCta ? interpolate(ctaPop, [0, 0.45, 1], [0.97, 1.03, 1]).toFixed(3) : '1'})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 42px',
            color: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 32, fontWeight: 900 }}>
              {clickedCta ? '已复制仓库地址 · 立即开源部署 ✓' : '立即获取 I C M 架构师'}
            </span>
            <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 22, fontWeight: 700, opacity: 0.92 }}>
              github.com/RinDig/icm-architect
            </span>
          </div>
          <div
            style={{
              padding: '14px 26px',
              borderRadius: 20,
              background: 'rgba(255, 255, 255, 0.18)',
              fontFamily: ICM_FONT_MONO,
              fontSize: 24,
              fontWeight: 900,
            }}
          >
            {clickedCta ? 'STARRED ★' : 'STAR 8.1k →'}
          </div>
        </div>

        <MultiStopCursor
          stops={[
            { x: 300, y: 970, arriveFrame: 18, departFrame: 126 },
            { x: 540, y: 1606, arriveFrame: 160, clickFrame: 168, departFrame: 204, rippleColor: '#34D399' },
            { x: 820, y: 1606, arriveFrame: 236 },
          ]}
          fadeOutAtFrame={256}
        />

        <BottomCaptionBar caption={scene.caption} dark accent="#34D399" />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * Main 9:16 Vertical Composition (`IcmArchitectZhVerticalFilm`)
 * ========================================================================== */
export const IcmArchitectZhVerticalFilm: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: ICM_ZH_WIDTH,
        height: ICM_ZH_HEIGHT,
        backgroundColor: '#090D16',
        overflow: 'hidden',
      }}
    >
      {/* Scene Visuals */}
      <Sequence from={ICM_SCENES[0].start} durationInFrames={ICM_SCENES[0].duration}>
        <Scene01PolarityHook scene={ICM_SCENES[0]} />
      </Sequence>
      <Sequence from={ICM_SCENES[1].start} durationInFrames={ICM_SCENES[1].duration}>
        <Scene02FiveLayerStack scene={ICM_SCENES[1]} />
      </Sequence>
      <Sequence from={ICM_SCENES[2].start} durationInFrames={ICM_SCENES[2].duration}>
        <Scene03PrimitivesAndForms scene={ICM_SCENES[2]} />
      </Sequence>
      <Sequence from={ICM_SCENES[3].start} durationInFrames={ICM_SCENES[3].duration}>
        <Scene04LiveVizAndGates scene={ICM_SCENES[3]} />
      </Sequence>
      <Sequence from={ICM_SCENES[4].start} durationInFrames={ICM_SCENES[4].duration}>
        <Scene05SplitRestructureAndWalkTest scene={ICM_SCENES[4]} />
      </Sequence>
      <Sequence from={ICM_SCENES[5].start} durationInFrames={ICM_SCENES[5].duration}>
        <Scene06UniversalInstallCta scene={ICM_SCENES[5]} />
      </Sequence>

      {/* Dual-Gate F0-Locked Voiceover Track */}
      {ICM_SCENES.map((sc) => (
        <Sequence
          key={`vo-${sc.id}`}
          from={sc.start + sc.voOffset}
          durationInFrames={Math.max(10, sc.duration - sc.voOffset)}
        >
          <Audio src={staticFile(sc.wav)} volume={1.0} />
        </Sequence>
      ))}

      {/* Motivated Optical Transition Whooshes (1:1 synced with PolarityWipe & WhipPanIn) */}
      <Sequence from={108} durationInFrames={28}>
        <Audio src={staticFile(ICM_SFX.whip)} volume={0.36} />
      </Sequence>
      {ICM_SCENES.slice(1).map((sc, idx) => (
        <Sequence key={`tr-${sc.id}`} from={sc.start} durationInFrames={26}>
          <Audio src={staticFile(idx % 2 === 0 ? ICM_SFX.whip : ICM_SFX.whoosh)} volume={0.32} />
        </Sequence>
      ))}

      {/* Tactile Click & Gate Lock Foley (1:1 synced with MultiStopCursor clickFrames) */}
      {[
        108,
        154,
        188,
        226,
        ICM_SCENES[1].start + 18,
        ICM_SCENES[1].start + 90,
        ICM_SCENES[1].start + 164,
        ICM_SCENES[1].start + 232,
        ICM_SCENES[2].start + 16,
        ICM_SCENES[2].start + 82,
        ICM_SCENES[2].start + 152,
        ICM_SCENES[2].start + 220,
        ICM_SCENES[3].start + 18,
        ICM_SCENES[3].start + 56,
        ICM_SCENES[3].start + 96,
        ICM_SCENES[3].start + 144,
        ICM_SCENES[3].start + 204,
        ICM_SCENES[4].start + 18,
        ICM_SCENES[4].start + 140,
        ICM_SCENES[4].start + 194,
        ICM_SCENES[4].start + 248,
        ICM_SCENES[5].start + 168,
      ]
        .filter((f) => f < ICM_ZH_TOTAL_FRAMES - 15)
        .map((f) => (
          <Sequence key={`clk-${f}`} from={f} durationInFrames={26}>
            <Audio src={staticFile(ICM_SFX.click)} volume={0.36} />
          </Sequence>
        ))}

      {/* Gate Pass & Walk-Test Certification Locks */}
      {[
        ICM_SCENES[3].start + 96,
        ICM_SCENES[4].start + 128,
        ICM_SCENES[4].start + 184,
        ICM_SCENES[4].start + 238,
      ].map((f) => (
        <Sequence key={`lck-${f}`} from={f} durationInFrames={32}>
          <Audio src={staticFile(ICM_SFX.lock)} volume={0.30} />
        </Sequence>
      ))}

      <Sequence from={ICM_SCENES[5].start + 168} durationInFrames={45}>
        <Audio src={staticFile(ICM_SFX.chime)} volume={0.34} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 9:16 Cover Still (`IcmArchitectZhCover9x16`) — Zero Dead-Air Flex Voids
 * ========================================================================== */
export const IcmArchitectZhCover9x16: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: ICM_ZH_WIDTH,
        height: ICM_ZH_HEIGHT,
        fontFamily: ICM_FONT_SANS,
        background: 'linear-gradient(180deg, #090E1A 0%, #0F1C3A 50%, #F6F8FC 50%, #EFF6FF 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Top Dark Chiaroscuro Hero Stage (0..960px) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 980,
          background: 'radial-gradient(circle at 50% 58%, rgba(37, 99, 235, 0.40) 0%, #090D16 70%)',
          padding: '64px 56px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(37, 99, 235, 0.24)',
              border: '1.5px solid rgba(96, 165, 250, 0.5)',
              color: '#BAE6FD',
              fontFamily: ICM_FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            RinDig/icm-architect
          </div>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.20)',
              border: '1.5px solid #10B981',
              color: '#6EE7B7',
              fontFamily: ICM_FONT_MONO,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            ★ 8.1k · MIT
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -2.2,
              color: '#FFFFFF',
            }}
          >
            文件夹结构
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -2.2,
              color: '#38BDF8',
            }}
          >
            就是智能体架构
          </div>
        </div>

        {/* Centerpiece RGBA 3D Architectural Totem + Token Impact Pill */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 500 }}>
            <div
              style={{
                padding: '16px 24px',
                borderRadius: 22,
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1.5px solid #38BDF8',
                boxShadow: '0 16px 36px rgba(2, 132, 199, 0.28)',
              }}
            >
              <div style={{ fontSize: 19, fontWeight: 700, color: '#93C5FD', marginBottom: 4 }}>
                单步上下文体积直降 92%
              </div>
              <div style={{ fontFamily: ICM_FONT_MONO, fontSize: 38, fontWeight: 900, color: '#34D399' }}>
                50K → &lt;8K tok
              </div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#CBD5E1', lineHeight: 1.4 }}>
              告别重型编排代码 · 五层目录渐进披露
            </div>
          </div>

          <Img
            src={staticFile(TOTEM_SRC)}
            style={{
              width: 430,
              height: 430,
              objectFit: 'contain',
              filter: 'drop-shadow(0 24px 44px rgba(56, 189, 248, 0.36))',
            }}
          />
        </div>
      </div>

      {/* Bottom Daylight Blueprint L0–L4 Tight Stack (980..1920px — Zero Empty Flex Voids!) */}
      <div
        style={{
          position: 'absolute',
          top: 980,
          left: 0,
          right: 0,
          bottom: 0,
          background: '#F6F8FC',
          padding: '38px 56px 56px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 22, fontWeight: 900, color: '#0F172A' }}>
            L0–L4 PROGRESSIVE CONTEXT STACK
          </span>
          <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 20, fontWeight: 800, color: '#1D4ED8' }}>
            arXiv:2603.16021
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {ICM_LAYERS.map((ly) => (
            <div
              key={ly.layer}
              style={{
                height: 122,
                borderRadius: 22,
                padding: '0 26px',
                background: '#FFFFFF',
                border: `2px solid ${ly.color}38`,
                boxShadow: '0 10px 24px rgba(15, 23, 42, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: 16,
                    background: ly.color,
                    color: '#FFFFFF',
                    fontFamily: ICM_FONT_MONO,
                    fontSize: 26,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {ly.layer}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontFamily: ICM_FONT_MONO, fontSize: 24, fontWeight: 900, color: '#0F172A' }}>
                    {ly.file}
                  </span>
                  <span style={{ fontSize: 20, fontWeight: 700, color: '#475569' }}>
                    {ly.role} · {ly.question}
                  </span>
                </div>
              </div>
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 12,
                  background: ly.bg,
                  color: ly.color,
                  fontFamily: ICM_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                {ly.tokens} tok
              </span>
            </div>
          ))}
        </div>

        <div
          style={{
            height: 74,
            borderRadius: 20,
            padding: '0 28px',
            background: '#0F172A',
            color: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 22,
            fontWeight: 800,
          }}
        >
          <span>Codex · Claude Code · Gemini CLI · Cursor 通用</span>
          <span style={{ fontFamily: ICM_FONT_MONO, color: '#38BDF8' }}>Agent Skills 标准</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
