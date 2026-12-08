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
  EM3_ASSETS,
  EM3_CHANNELS,
  EM3_FLASH_CARDS,
  EM3_FONT_MONO,
  EM3_FONT_SANS,
  EM3_GALLERY_SCENES,
  EM3_PALETTE,
  EM3_SCENES,
  EM3_SFX,
  EM3_SOUP_TASKS,
  EM3_ZH_HEIGHT,
  EM3_ZH_TOTAL_FRAMES,
  EM3_ZH_WIDTH,
  type Em3SceneSpec,
} from './tokens';

/* ============================================================================
 * Shared Editorial Chrome (Polarity-Adaptive Chapter Header + Caption Bar)
 * ========================================================================== */
const TopChapterPill: React.FC<{
  tag: string;
  rightText: string;
  dark?: boolean;
  accent?: string;
}> = ({ tag, rightText, dark = false, accent = '#1677FF' }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 58,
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
          background: dark ? 'rgba(30, 41, 59, 0.88)' : '#FFFFFF',
          border: `1.5px solid ${dark ? 'rgba(148, 163, 184, 0.30)' : 'rgba(15, 23, 42, 0.12)'}`,
          boxShadow: dark ? '0 10px 24px rgba(0,0,0,0.36)' : '0 8px 20px rgba(15,23,42,0.06)',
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
            letterSpacing: 0.5,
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
          background: dark ? 'rgba(15, 23, 42, 0.80)' : 'rgba(255, 255, 255, 0.94)',
          border: `1px solid ${dark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(22, 119, 255, 0.22)'}`,
          fontFamily: EM3_FONT_MONO,
          fontSize: 18,
          fontWeight: 800,
          color: dark ? '#93C5FD' : '#1677FF',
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
}> = ({ caption, dark = false, accent = '#1677FF' }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        bottom: 56,
        height: 86,
        borderRadius: 24,
        padding: '0 26px',
        background: dark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.95)',
        border: `1.5px solid ${dark ? 'rgba(96, 165, 250, 0.34)' : 'rgba(30, 41, 59, 0.92)'}`,
        boxShadow: '0 18px 40px rgba(2, 6, 23, 0.32)',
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
          boxShadow: `0 0 10px ${accent}`,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: 24,
          fontWeight: 800,
          color: '#F8FAFC',
          letterSpacing: 0.2,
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

const DaylightBackdrop: React.FC<{ tint?: string }> = ({ tint = '#DCEBFF' }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 84% 12%, ${tint} 0%, ${EM3_PALETTE.bg} 58%)`,
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.075) 1.3px, transparent 1.3px)',
        backgroundSize: '28px 28px',
      }}
    />
  </AbsoluteFill>
);

const ObsidianBackdrop: React.FC<{ glow?: string }> = ({ glow = 'rgba(22, 119, 255, 0.28)' }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 20%, ${glow} 0%, ${EM3_PALETTE.obsidian} 64%)`,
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
 * ACT 1 (0..364f): Chiaroscuro Polarity Inversion (14B Bloat -> 1.3B Unified)
 * ========================================================================== */
const Scene01PolarityHook: React.FC<{ scene: Em3SceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const FLIP_FRAME = 148;
  const isDaylight = frame >= FLIP_FRAME;

  const overloadPct = interpolate(frame, [0, 126], [34, 98], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jitterX = !isDaylight
    ? Math.sin(frame * 0.82) *
      interpolate(overloadPct, [55, 98], [0, 4.2], { extrapolateLeft: 'clamp' })
    : 0;

  const rev = spring({
    frame: Math.max(0, frame - FLIP_FRAME),
    fps,
    config: { damping: 15, stiffness: 215, mass: 0.82 },
  });
  const mascotFloatY = Math.sin((frame - FLIP_FRAME) * 0.13) * 8;
  const activeMottoIdx = frame < 248 ? 0 : frame < 300 ? 1 : 2;

  const painRows = [
    {
      title: 'Talking-Head LipSync 模型',
      sub: '仅限头部嘴唇重绘 · 缺乏自然双手与半身姿态',
      err: '动作僵硬 · 割裂',
      col: '#EF4444',
    },
    {
      title: 'Semi-Body 姿态驱动网络',
      sub: '强依赖人脸位置掩码与骨骼预处理 · 手指易崩坏',
      err: '需 Mask · 易畸变',
      col: '#F97316',
    },
    {
      title: '弹唱 / 卡通 / 商品交互管线',
      sub: '多套独立百亿权重来回切换 · 显存占用飙破 40GB',
      err: '>40G VRAM · 臃肿',
      col: '#F43F5E',
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: EM3_FONT_SANS }}>
      {!isDaylight ? (
        <>
          <ObsidianBackdrop glow="rgba(239, 68, 68, 0.25)" />
          <TopChapterPill
            tag={scene.tag}
            rightText="MULTI-MODEL BLOAT · >14B"
            dark
            accent="#EF4444"
          />

          <div style={{ position: 'absolute', top: 146, left: 56, right: 56 }}>
            <KineticStompHeadline
              lines={['百亿模型臃肿吃显存', '多任务还要拼凑工具']}
              color="#F8FAFC"
              accentLineIndex={1}
              accentColor="#F87171"
              fontSize={62}
            />
          </div>

          {/* Heavy 14B Parameter & VRAM Overload Card (y: 356..696) */}
          <ReadingCard
            delayFrames={5}
            style={{
              position: 'absolute',
              top: 356,
              left: 56,
              right: 56,
              height: 340,
              borderRadius: 30,
              padding: '28px 34px',
              background:
                'linear-gradient(180deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.97) 100%)',
              border: '1.5px solid rgba(239, 68, 68, 0.52)',
              boxShadow: '0 24px 56px rgba(220, 38, 38, 0.22)',
              transform: `translateX(${jitterX.toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 21,
                  fontWeight: 800,
                  color: '#FCA5A5',
                }}
              >
                LEGACY VIDEO DIFFUSION FOOTPRINT
              </span>
              <span
                style={{
                  padding: '6px 15px',
                  borderRadius: 999,
                  background: 'rgba(239, 68, 68, 0.22)',
                  border: '1px solid #EF4444',
                  color: '#FECACA',
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                VRAM ALERT {Math.round(overloadPct)}%
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
              <TabularOdometer
                from={4.2}
                to={14.0}
                decimals={1}
                suffix="B+"
                startFrame={4}
                durationFrames={96}
                style={{
                  fontSize: 108,
                  fontWeight: 900,
                  letterSpacing: -3,
                  color: '#F87171',
                  fontFamily: EM3_FONT_MONO,
                }}
              />
              <span style={{ fontSize: 32, fontWeight: 800, color: '#CBD5E1' }}>
                参数规模 / 多模型堆叠
              </span>
            </div>

            <div
              style={{
                width: '100%',
                height: 22,
                borderRadius: 999,
                background: 'rgba(15, 23, 42, 0.92)',
                overflow: 'hidden',
                border: '1px solid rgba(248, 113, 113, 0.36)',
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

          {/* 3 Fragmented Legacy Workflow Friction Rows (y: 722..1492) */}
          <div
            style={{
              position: 'absolute',
              top: 722,
              left: 56,
              right: 56,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {painRows.map((row, idx) => (
              <ReadingCard
                key={row.title}
                delayFrames={12 + idx * 8}
                style={{
                  height: 242,
                  borderRadius: 26,
                  padding: '26px 32px',
                  background: 'rgba(15, 23, 42, 0.90)',
                  border: `1.5px solid ${row.col}55`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 29, fontWeight: 900, color: '#F8FAFC' }}>
                    {row.title}
                  </span>
                  <span
                    style={{
                      padding: '8px 16px',
                      borderRadius: 12,
                      background: `${row.col}24`,
                      border: `1px solid ${row.col}`,
                      color: '#FECACA',
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 20,
                      fontWeight: 800,
                    }}
                  >
                    {row.err}
                  </span>
                </div>
                <span style={{ fontSize: 23, fontWeight: 600, color: '#94A3B8', lineHeight: 1.4 }}>
                  {row.sub}
                </span>
                <SvgDataflowRail
                  width={900}
                  height={14}
                  pathD="M 0 7 L 900 7"
                  strokeColor="rgba(239, 68, 68, 0.16)"
                  packetColor={row.col}
                  strokeWidth={2.5}
                  cycleFrames={30 + idx * 6}
                />
              </ReadingCard>
            ))}
          </div>

          {/* Interactive Polarity-Switch Trigger Button (center: x=540, y=1614) */}
          <div
            style={{
              position: 'absolute',
              left: 56,
              right: 56,
              top: 1532,
              height: 164,
              borderRadius: 30,
              background: 'linear-gradient(90deg, #1D4ED8 0%, #1677FF 52%, #0EA5E9 100%)',
              boxShadow: '0 22px 52px rgba(22, 119, 255, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              color: '#FFFFFF',
              fontSize: 32,
              fontWeight: 900,
            }}
          >
            <span>切换蚂蚁 EchoMimicV3 统一 1.3B 架构</span>
            <span style={{ fontFamily: EM3_FONT_MONO }}>→</span>
          </div>
        </>
      ) : (
        <>
          <DaylightBackdrop tint="#D6E8FF" />
          <TopChapterPill
            tag="01 · 架构反转"
            rightText="AAAI 2026 · 蚂蚁集团开源"
            accent="#1677FF"
          />

          {/* Official EchoMimicV3 Wordmark + Kinetic Headline */}
          <div
            style={{
              position: 'absolute',
              top: 138,
              left: 56,
              right: 56,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Img
                src={staticFile(EM3_ASSETS.logoDark)}
                style={{
                  height: 48,
                  width: 368,
                  objectFit: 'contain',
                  objectPosition: 'left center',
                }}
              />
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: 999,
                  background: '#DBEAFE',
                  color: '#1D4ED8',
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                arXiv:2507.03905
              </span>
            </div>

            <KineticStompHeadline
              lines={['仅 1.3B 轻量级参数', '一统多模态人体动画']}
              startFrame={FLIP_FRAME + 2}
              color="#0F172A"
              accentLineIndex={1}
              accentColor="#1677FF"
              fontSize={62}
            />
          </div>

          {/* Centerpiece Live Dual-Portrait Unified Stage (y: 382..1192, height: 810) */}
          <div
            style={{
              position: 'absolute',
              top: 382,
              left: 56,
              right: 56,
              height: 810,
              borderRadius: 34,
              padding: '26px 28px',
              background: 'linear-gradient(180deg, #FFFFFF 0%, #EFF6FF 100%)',
              border: '1.5px solid rgba(22, 119, 255, 0.22)',
              boxShadow: '0 26px 60px rgba(15, 23, 42, 0.08)',
              transform: `scale(${interpolate(rev, [0, 1], [0.96, 1]).toFixed(4)})`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: '#1677FF',
                    color: '#FFFFFF',
                    fontFamily: EM3_FONT_MONO,
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  ONE 1.3B MODEL
                </span>
                <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>
                  音频 + 文本 + 图像统一驱动实拍
                </span>
              </div>
              <Img
                src={staticFile(EM3_ASSETS.antMascot)}
                style={{
                  width: 74,
                  height: 74,
                  objectFit: 'contain',
                  transform: `translateY(${mascotFloatY.toFixed(1)}px)`,
                }}
              />
            </div>

            {/* Dual Real EchoMimicV3 Portrait Video Windows (scale=1, rotate=0) */}
            <div style={{ display: 'flex', gap: 22, height: 586 }}>
              <div
                style={{
                  flex: 1,
                  borderRadius: 24,
                  overflow: 'hidden',
                  position: 'relative',
                  border: '2px solid rgba(22, 119, 255, 0.28)',
                  background: '#0F172A',
                }}
              >
                <Loop durationInFrames={150}>
                  <OffthreadVideo
                    muted
                    src={staticFile(EM3_ASSETS.clipChSpeaker)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 16%',
                    }}
                  />
                </Loop>
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    right: 14,
                    bottom: 14,
                    padding: '10px 16px',
                    borderRadius: 16,
                    background: 'rgba(15, 23, 42, 0.86)',
                    color: '#F8FAFC',
                    fontSize: 20,
                    fontWeight: 800,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>自然演讲手势</span>
                  <span style={{ color: '#38BDF8', fontFamily: EM3_FONT_MONO }}>SPEECH</span>
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  borderRadius: 24,
                  overflow: 'hidden',
                  position: 'relative',
                  border: '2px solid rgba(124, 58, 237, 0.28)',
                  background: '#0F172A',
                }}
              >
                <Loop durationInFrames={170}>
                  <OffthreadVideo
                    muted
                    src={staticFile(EM3_ASSETS.clipGuitar)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 18%',
                    }}
                  />
                </Loop>
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    right: 14,
                    bottom: 14,
                    padding: '10px 16px',
                    borderRadius: 16,
                    background: 'rgba(15, 23, 42, 0.86)',
                    color: '#F8FAFC',
                    fontSize: 20,
                    fontWeight: 800,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>吉他指法弹唱</span>
                  <span style={{ color: '#C4B5FD', fontFamily: EM3_FONT_MONO }}>SINGING</span>
                </div>
              </div>
            </div>

            {/* 3 Interactive Olympic Motto Badges (center y ≈ 1138; x = 230, 540, 850) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              {['Faster 更快推理', 'Higher 更高画质', 'Stronger 更强泛化'].map((pill, bIdx) => {
                const isLit = bIdx === activeMottoIdx;
                return (
                  <div
                    key={pill}
                    style={{
                      height: 64,
                      borderRadius: 18,
                      background: isLit ? '#1677FF' : '#FFFFFF',
                      border: isLit ? '2px solid #1677FF' : '1.5px solid #BFDBFE',
                      color: isLit ? '#FFFFFF' : '#1E3A8A',
                      fontSize: 22,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: isLit
                        ? '0 12px 26px rgba(22, 119, 255, 0.28)'
                        : '0 6px 14px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    {pill}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Quantified 1.3B Tabular Odometer Slam Card (y: 1216..1714, height: 498) */}
          <div
            style={{
              position: 'absolute',
              top: 1216,
              left: 56,
              right: 56,
              height: 498,
              borderRadius: 34,
              padding: '34px 40px',
              background: '#0F172A',
              border: '1.5px solid #1E3A8A',
              boxShadow: '0 26px 56px rgba(15, 23, 42, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#93C5FD',
                }}
              >
                UNIFIED HUMAN ANIMATION BACKBONE
              </span>
              <span
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: 'rgba(16, 185, 129, 0.20)',
                  border: '1px solid #10B981',
                  color: '#6EE7B7',
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                -90.7% PARAMS
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
              <TabularOdometer
                from={14.0}
                to={1.3}
                decimals={1}
                suffix="B"
                startFrame={FLIP_FRAME + 6}
                durationFrames={38}
                style={{
                  fontSize: 132,
                  fontWeight: 900,
                  letterSpacing: -4,
                  color: '#38BDF8',
                  fontFamily: EM3_FONT_MONO,
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 36, fontWeight: 900, color: '#F8FAFC' }}>
                  13 亿轻量级参数
                </span>
                <span style={{ fontFamily: EM3_FONT_MONO, fontSize: 22, color: '#94A3B8' }}>
                  Wan2.1-Fun-V1.1-1.3B-InP
                </span>
              </div>
            </div>

            <SvgDataflowRail
              width={888}
              height={18}
              pathD="M 0 9 L 888 9"
              strokeColor="rgba(56, 189, 248, 0.20)"
              packetColor="#38BDF8"
              strokeWidth={3}
              cycleFrames={28}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#CBD5E1',
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              <span>支付宝终端技术部研发 · 单一权重通吃多任务</span>
              <span style={{ fontFamily: EM3_FONT_MONO, color: '#34D399' }}>Apache 2.0</span>
            </div>
          </div>
        </>
      )}

      <PolarityWipe startFrame={144} endFrame={150} clearEndFrame={156} color="#1677FF" />

      <MultiStopCursor
        stops={[
          { x: 760, y: 920, arriveFrame: 16, departFrame: 102 },
          {
            x: 540,
            y: 1614,
            arriveFrame: 136,
            clickFrame: 144,
            departFrame: 176,
            rippleColor: '#38BDF8',
          },
          {
            x: 230,
            y: 1138,
            arriveFrame: 196,
            clickFrame: 202,
            departFrame: 236,
            rippleColor: '#1677FF',
          },
          {
            x: 540,
            y: 1138,
            arriveFrame: 246,
            clickFrame: 252,
            departFrame: 286,
            rippleColor: '#1677FF',
          },
          {
            x: 850,
            y: 1138,
            arriveFrame: 298,
            clickFrame: 304,
            departFrame: 334,
            rippleColor: '#1677FF',
          },
          { x: 680, y: 1460, arriveFrame: 350 },
        ]}
        fadeOutAtFrame={352}
      />

      <BottomCaptionBar
        caption={scene.caption}
        dark={!isDaylight}
        accent={isDaylight ? '#1677FF' : '#EF4444'}
      />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * ACT 2 (364..740f, 376f): Soup-of-Tasks × Soup-of-Modals + Timestep PhDA
 * ========================================================================== */
const Scene02SoupArchitecture: React.FC<{ scene: Em3SceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 5 interactive Soup-of-Tasks tabs: 0 -> 1 -> 2 -> 3 -> 4
  const activeTaskIdx =
    frame < 84 ? 0 : frame < 158 ? 1 : frame < 232 ? 2 : frame < 304 ? 3 : 4;
  const switchFrame =
    frame < 84 ? 20 : frame < 158 ? 84 : frame < 232 ? 158 : frame < 304 ? 232 : 304;
  const pop = spring({
    frame: Math.max(0, frame - switchFrame),
    fps,
    config: { damping: 16, stiffness: 220 },
  });
  const activeTask = EM3_SOUP_TASKS[activeTaskIdx];

  // Continuous denoising timestep sweep t: 1000 -> 0 across the 376f scene
  const denoiseProg = interpolate(frame, [10, 356], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const currentTimestep = Math.round(1000 * (1 - denoiseProg));

  // Phase-specific Modal Importance curves (faithful to Multi-Modal PhDA in paper Fig. 2)
  const imgWeight = Math.round(
    interpolate(denoiseProg, [0, 0.45, 1], [96, 84, 68], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const txtWeight = Math.round(
    interpolate(denoiseProg, [0, 0.35, 0.75, 1], [92, 86, 58, 44], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const audWeight = Math.round(
    interpolate(denoiseProg, [0, 0.3, 0.7, 1], [48, 76, 96, 99], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const phaseLabel =
    denoiseProg < 0.34
      ? '阶段 1 · 全局姿态与身份构图期 (t: 1000→660)'
      : denoiseProg < 0.68
        ? '阶段 2 · 双手手势与肢体协同去噪期 (t: 660→320)'
        : '阶段 3 · 声学专家主导唇形微表情精修 (t: 320→0)';

  const experts = [
    {
      name: 'Image Expert  W(I)',
      role: '身份纹理与空间构图保持',
      pct: imgWeight,
      col: '#38BDF8',
    },
    {
      name: 'Text Expert   W(T)',
      role: '语义动作与镜头指令注入',
      pct: txtWeight,
      col: '#A78BFA',
    },
    {
      name: 'Audio Expert  W(A)',
      role: 'Wav2Vec2 唇形与节拍驱动',
      pct: audWeight,
      col: '#34D399',
    },
  ];

  return (
    <WhipPanIn dir="right" frames={8}>
      <AbsoluteFill style={{ fontFamily: EM3_FONT_SANS }}>
        <DaylightBackdrop tint="#DBEAFE" />
        <TopChapterPill
          tag={scene.tag}
          rightText="SOUP-OF-TASKS × SOUP-OF-MODALS"
          accent={activeTask.color}
        />

        <div style={{ position: 'absolute', top: 144, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['双融合架构一统全局', '阶段感知动态分配模态']}
            fontSize={60}
            accentLineIndex={1}
            accentColor="#1677FF"
          />
        </div>

        {/* 5 Interactive Soup-of-Tasks Pills (top: 332, height: 84 -> center y = 374) */}
        <div
          style={{
            position: 'absolute',
            top: 332,
            left: 56,
            right: 56,
            height: 84,
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 12,
          }}
        >
          {EM3_SOUP_TASKS.map((tk, idx) => {
            const isSel = idx === activeTaskIdx;
            return (
              <div
                key={tk.code}
                style={{
                  borderRadius: 20,
                  background: isSel ? tk.color : '#FFFFFF',
                  border: isSel ? `2px solid ${tk.color}` : '1.5px solid #CBD5E1',
                  boxShadow: isSel
                    ? `0 14px 28px ${tk.color}38`
                    : '0 6px 14px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: EM3_FONT_MONO,
                    fontSize: 19,
                    fontWeight: 900,
                    color: isSel ? '#FFFFFF' : tk.color,
                  }}
                >
                  {tk.code}
                </span>
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: isSel ? 'rgba(255,255,255,0.94)' : '#334155',
                  }}
                >
                  {tk.zh}
                </span>
              </div>
            );
          })}
        </div>

        {/* Official High-Res Architecture Diagram inside MacroViewportStage (y: 434..1040, height: 606) */}
        <div style={{ position: 'absolute', top: 434, left: 56, right: 56 }}>
          <MacroViewportStage
            title="EchoMimicV3 · 1.3B DiT Framework (Fig. 2)"
            badgeText={`${activeTask.code} ACTIVE`}
            badgeColor={activeTask.color}
            dark={false}
            height={606}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                background: '#FFFFFF',
                padding: '14px 20px 18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 432,
                  borderRadius: 18,
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <Img
                  src={staticFile(EM3_ASSETS.algoFramework)}
                  style={{
                    width: '98%',
                    height: '96%',
                    objectFit: 'contain',
                  }}
                />
              </div>

              <SvgDataflowRail
                width={924}
                height={14}
                pathD="M 8 7 L 916 7"
                strokeColor="rgba(22, 119, 255, 0.16)"
                packetColor={activeTask.color}
                strokeWidth={3}
                cycleFrames={30}
              />

              {/* Same-Frame Causal Task Mask Bar (Zero Ghost-Flash: opacity 0.88 -> 1) */}
              <div
                style={{
                  height: 68,
                  borderRadius: 18,
                  padding: '0 22px',
                  background: '#0F172A',
                  border: `2px solid ${activeTask.color}`,
                  opacity: interpolate(pop, [0, 1], [0.88, 1]),
                  transform: `translateY(${interpolate(pop, [0, 1], [10, 0]).toFixed(1)}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      padding: '5px 14px',
                      borderRadius: 999,
                      background: activeTask.color,
                      color: '#FFFFFF',
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {activeTask.code}
                  </span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#F8FAFC' }}>
                    {activeTask.maskHint}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: EM3_FONT_MONO,
                    fontSize: 19,
                    fontWeight: 800,
                    color: '#34D399',
                  }}
                >
                  3D VAE + DiT ✓
                </span>
              </div>
            </div>
          </MacroViewportStage>
        </div>

        {/* Bottom Coupled-Decoupled Cross-Attn & Multi-Modal PhDA Live Telemetry (y: 1062..1714, height: 652) */}
        <div
          style={{
            position: 'absolute',
            top: 1062,
            left: 56,
            right: 56,
            height: 652,
            borderRadius: 34,
            padding: '30px 36px',
            background: '#0F172A',
            border: '1.5px solid #1E3A8A',
            boxShadow: '0 26px 60px rgba(15, 23, 42, 0.24)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#93C5FD',
                }}
              >
                COUPLED-DECOUPLED CROSS-ATTN · MULTI-MODAL PhDA
              </span>
              <span style={{ fontSize: 24, fontWeight: 800, color: '#F8FAFC' }}>{phaseLabel}</span>
            </div>
            <div
              style={{
                padding: '10px 18px',
                borderRadius: 16,
                background: 'rgba(22, 119, 255, 0.22)',
                border: '1.5px solid #38BDF8',
                fontFamily: EM3_FONT_MONO,
                fontSize: 24,
                fontWeight: 900,
                color: '#38BDF8',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              t = {currentTimestep}
            </div>
          </div>

          {/* 3 Live Dynamic Modal Expert Weight Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {experts.map((ex) => (
              <div
                key={ex.name}
                style={{
                  padding: '18px 24px',
                  borderRadius: 22,
                  background: '#1E293B',
                  border: '1px solid rgba(148, 163, 184, 0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span
                      style={{
                        fontFamily: EM3_FONT_MONO,
                        fontSize: 22,
                        fontWeight: 900,
                        color: ex.col,
                      }}
                    >
                      {ex.name}
                    </span>
                    <span style={{ fontSize: 21, fontWeight: 700, color: '#CBD5E1' }}>
                      {ex.role}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 22,
                      fontWeight: 900,
                      color: '#F8FAFC',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {(ex.pct / 100).toFixed(2)}
                  </span>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: 16,
                    borderRadius: 999,
                    background: '#090D16',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${ex.pct}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: ex.col,
                      boxShadow: `0 0 18px ${ex.col}`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#94A3B8',
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            <span>反直觉多任务配比 · 零多模型冲突</span>
            <span style={{ fontFamily: EM3_FONT_MONO, color: '#6EE7B7' }}>
              W(I) ⊕ W(T) ⊕ W(A) → DiT
            </span>
          </div>
        </div>

        {/* Cursor clicks across all 5 Soup-of-Tasks pills (centers at y=374; x=143, 341, 540, 739, 937) */}
        <MultiStopCursor
          stops={[
            {
              x: 143,
              y: 374,
              arriveFrame: 14,
              clickFrame: 20,
              departFrame: 66,
              rippleColor: '#1677FF',
            },
            {
              x: 341,
              y: 374,
              arriveFrame: 78,
              clickFrame: 84,
              departFrame: 140,
              rippleColor: '#0EA5E9',
            },
            {
              x: 540,
              y: 374,
              arriveFrame: 152,
              clickFrame: 158,
              departFrame: 214,
              rippleColor: '#7C3AED',
            },
            {
              x: 739,
              y: 374,
              arriveFrame: 226,
              clickFrame: 232,
              departFrame: 286,
              rippleColor: '#059669',
            },
            {
              x: 937,
              y: 374,
              arriveFrame: 298,
              clickFrame: 304,
              departFrame: 344,
              rippleColor: '#F43F5E',
            },
            { x: 640, y: 1260, arriveFrame: 360 },
          ]}
          fadeOutAtFrame={362}
        />

        <BottomCaptionBar caption={scene.caption} accent={activeTask.color} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 3 (740..1031f, 291f): Obsidian Cinema 2x2 Multi-Task Live Gallery
 * ========================================================================== */
const Scene03MultiSceneGallery: React.FC<{ scene: Em3SceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor clicks across 4 live quadrants: 0 -> 1 -> 2 -> 3
  const activeQuad = frame < 84 ? 0 : frame < 154 ? 1 : frame < 222 ? 2 : 3;
  const switchF = frame < 84 ? 20 : frame < 154 ? 84 : frame < 222 ? 154 : 222;
  const pop = spring({
    frame: Math.max(0, frame - switchF),
    fps,
    config: { damping: 16, stiffness: 220 },
  });
  const activeItem = EM3_GALLERY_SCENES[activeQuad];

  return (
    <WhipPanIn dir="left" frames={8}>
      <AbsoluteFill style={{ fontFamily: EM3_FONT_SANS }}>
        <ObsidianBackdrop glow="rgba(56, 189, 248, 0.28)" />
        <TopChapterPill
          tag={scene.tag}
          rightText="LIVE MULTI-MODAL BENCHMARK"
          dark
          accent={activeItem.color}
        />

        <div style={{ position: 'absolute', top: 144, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['四大真实场景全覆盖', '眼神拨弦唇形丝滑同步']}
            color="#F8FAFC"
            accentLineIndex={1}
            accentColor="#38BDF8"
            fontSize={60}
          />
        </div>

        {/* 2x2 Live Official Video Bento Grid (top: 338..1450, height: 1112) */}
        <div
          style={{
            position: 'absolute',
            top: 338,
            left: 56,
            right: 56,
            height: 1112,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: 22,
          }}
        >
          {EM3_GALLERY_SCENES.map((item, idx) => {
            const isSel = idx === activeQuad;
            return (
              <ReadingCard
                key={item.id}
                delayFrames={3 + idx * 4}
                style={{
                  position: 'relative',
                  borderRadius: 28,
                  overflow: 'hidden',
                  background: '#0F172A',
                  border: isSel
                    ? `3px solid ${item.color}`
                    : '1.5px solid rgba(148, 163, 184, 0.24)',
                  boxShadow: isSel
                    ? `0 20px 44px ${item.color}40`
                    : '0 14px 32px rgba(0, 0, 0, 0.40)',
                }}
              >
                <Loop durationInFrames={144 + idx * 12}>
                  <OffthreadVideo
                    muted
                    src={staticFile(item.video)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 16%',
                    }}
                  />
                </Loop>

                {/* Top Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    right: 16,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      background: isSel ? item.color : 'rgba(15, 23, 42, 0.82)',
                      color: isSel ? '#090D16' : '#E2E8F0',
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 17,
                      fontWeight: 900,
                    }}
                  >
                    {item.badge}
                  </span>
                  {isSel && (
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        background: 'rgba(15, 23, 42, 0.88)',
                        border: `1px solid ${item.color}`,
                        color: item.color,
                        fontFamily: EM3_FONT_MONO,
                        fontSize: 16,
                        fontWeight: 900,
                      }}
                    >
                      SYNC ✓
                    </span>
                  )}
                </div>

                {/* Bottom Glass Title Strip */}
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    right: 14,
                    bottom: 14,
                    padding: '12px 18px',
                    borderRadius: 18,
                    background: 'rgba(9, 13, 22, 0.86)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: 23, fontWeight: 900, color: '#F8FAFC' }}>
                    {item.title}
                  </span>
                </div>
              </ReadingCard>
            );
          })}
        </div>

        {/* Bottom Live Audio-Visual Sync Inspector (y: 1474..1714, height: 240) */}
        <div
          style={{
            position: 'absolute',
            top: 1474,
            left: 56,
            right: 56,
            height: 240,
            borderRadius: 30,
            padding: '24px 32px',
            background: 'rgba(15, 23, 42, 0.95)',
            border: `2px solid ${activeItem.color}`,
            boxShadow: '0 22px 48px rgba(0, 0, 0, 0.45)',
            opacity: interpolate(pop, [0, 1], [0.88, 1]),
            transform: `translateY(${interpolate(pop, [0, 1], [12, 0]).toFixed(1)}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: 999,
                  background: activeItem.color,
                  color: '#090D16',
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 19,
                  fontWeight: 900,
                }}
              >
                {activeItem.title}
              </span>
              <span
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  color: '#93C5FD',
                }}
              >
                {activeItem.cfg}
              </span>
            </div>

            {/* Live Acoustic Waveform Equalizer Bars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 34 }}>
              {Array.from({ length: 14 }).map((_, b) => {
                const h = 10 + Math.abs(Math.sin(frame * 0.34 + b * 0.7)) * 24;
                return (
                  <span
                    key={b}
                    style={{
                      width: 5,
                      height: Math.round(h),
                      borderRadius: 3,
                      background: activeItem.color,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div
            style={{
              padding: '14px 20px',
              borderRadius: 18,
              background: '#090D16',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              fontFamily: EM3_FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: '#F1F5F9',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Prompt: {activeItem.prompt}
          </div>
        </div>

        {/* Cursor clicks across all 4 live video quadrants */}
        <MultiStopCursor
          stops={[
            {
              x: 292,
              y: 610,
              arriveFrame: 12,
              clickFrame: 20,
              departFrame: 66,
              rippleColor: '#38BDF8',
            },
            {
              x: 788,
              y: 610,
              arriveFrame: 78,
              clickFrame: 84,
              departFrame: 136,
              rippleColor: '#A78BFA',
            },
            {
              x: 292,
              y: 1180,
              arriveFrame: 148,
              clickFrame: 154,
              departFrame: 204,
              rippleColor: '#34D399',
            },
            {
              x: 788,
              y: 1180,
              arriveFrame: 216,
              clickFrame: 222,
              departFrame: 262,
              rippleColor: '#FB7185',
            },
            { x: 540, y: 1580, arriveFrame: 276 },
          ]}
          fadeOutAtFrame={278}
        />

        <BottomCaptionBar caption={scene.caption} dark accent={activeItem.color} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 4 (1031..1342f, 311f): Live Video SplitCompareWipe (OmniAvatar vs EchoMimicV3)
 * ========================================================================== */
const Scene04SplitCompareNdpo: React.FC<{ scene: Em3SceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();

  // Smooth optical split-slider trajectory across live comparison videos
  const splitRatio =
    frame < 120
      ? interpolate(frame, [18, 114], [0.84, 0.16], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame < 200
        ? interpolate(frame, [126, 188], [0.16, 0.48], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : interpolate(frame, [202, 262], [0.48, 0.12], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

  // SplitCompareWipe container starts at left=356, width=668 -> handle screen X:
  const handleScreenX = Math.round(356 + 668 * splitRatio);

  const checks = [
    {
      title: '双手手指与茶具交互结构',
      detail: 'NDPO 负向偏好优化彻底消除手指粘连与重影',
      metric: '零畸变 PASS',
      lockF: 108,
    },
    {
      title: '眼镜框与面部银发高频纹理',
      detail: '1.3B 模型比 14B OmniAvatar 保留更锐利微表情',
      metric: '超清保真 PASS',
      lockF: 176,
    },
    {
      title: '>138 帧长视频时序稳定性',
      detail: 'Phase-aware Negative CFG 抑制色彩过曝与漂移',
      metric: '长时稳定 PASS',
      lockF: 236,
    },
  ];

  return (
    <WhipPanIn dir="right" frames={8}>
      <AbsoluteFill style={{ fontFamily: EM3_FONT_SANS }}>
        <DaylightBackdrop tint="#DCEBFF" />
        <TopChapterPill
          tag={scene.tag}
          rightText="14B BASELINE vs 1.3B ECHOMIMICV3"
          accent="#1677FF"
        />

        <div style={{ position: 'absolute', top: 144, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['NDPO 循环训练抑畸变', '同台对决百亿模型完胜']}
            fontSize={60}
            accentLineIndex={1}
            accentColor="#1677FF"
          />
        </div>

        {/* Left Reference Portrait Input Card (x: 56..334, y: 338..1198, height: 860) */}
        <ReadingCard
          delayFrames={4}
          style={{
            position: 'absolute',
            top: 338,
            left: 56,
            width: 278,
            height: 860,
            borderRadius: 28,
            padding: 16,
            background: '#FFFFFF',
            border: '1.5px solid #CBD5E1',
            boxShadow: '0 20px 44px rgba(15, 23, 42, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 14,
              background: '#EFF6FF',
              color: '#1D4ED8',
              fontFamily: EM3_FONT_MONO,
              fontSize: 18,
              fontWeight: 900,
              textAlign: 'center',
            }}
          >
            INPUT · 参考原图
          </div>

          <div
            style={{
              width: '100%',
              height: 676,
              borderRadius: 20,
              overflow: 'hidden',
              border: '1px solid #E2E8F0',
            }}
          >
            <Img
              src={staticFile(EM3_ASSETS.compareRefImg)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>

          <div
            style={{
              padding: '10px 12px',
              borderRadius: 14,
              background: '#0F172A',
              color: '#E2E8F0',
              fontSize: 19,
              fontWeight: 800,
              textAlign: 'center',
            }}
          >
            单图 + 音频驱动 →
          </div>
        </ReadingCard>

        {/* Right Live Synchronized Video SplitCompareWipe (x: 356..1024, y: 338..1198, height: 860) */}
        <div
          style={{
            position: 'absolute',
            top: 338,
            left: 356,
            width: 668,
            height: 860,
          }}
        >
          <SplitCompareWipe
            splitRatio={splitRatio}
            height={860}
            borderRadius={28}
            accentColor="#1677FF"
            beforeLabel="OmniAvatar 14B"
            afterLabel="EchoMimicV3 (1.3B 锐利)"
            beforeLayer={
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <Loop durationInFrames={134}>
                  <OffthreadVideo
                    muted
                    src={staticFile(EM3_ASSETS.compareOmniVideo)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Loop>
                {splitRatio > 0.30 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 16,
                      bottom: 18,
                      padding: '8px 14px',
                      borderRadius: 14,
                      background: 'rgba(127, 29, 29, 0.90)',
                      color: '#FECACA',
                      fontSize: 18,
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    14B 模糊重影
                  </div>
                )}
              </div>
            }
            afterLayer={
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                <Loop durationInFrames={134}>
                  <OffthreadVideo
                    muted
                    src={staticFile(EM3_ASSETS.compareEchoVideo)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Loop>
                <div
                  style={{
                    position: 'absolute',
                    right: 18,
                    bottom: 18,
                    padding: '8px 16px',
                    borderRadius: 14,
                    background: 'rgba(15, 23, 42, 0.90)',
                    border: '1.5px solid #38BDF8',
                    color: '#E0F2FE',
                    fontSize: 19,
                    fontWeight: 800,
                  }}
                >
                  镜框锐利 · 手势唇形精准 ✓
                </div>
              </div>
            }
          />
        </div>

        {/* Bottom NDPO-SFT Cycle Training & Certification Card (y: 1222..1714, height: 492) */}
        <div
          style={{
            position: 'absolute',
            top: 1222,
            left: 56,
            right: 56,
            height: 492,
            borderRadius: 32,
            padding: '26px 32px',
            background: '#0F172A',
            border: '1.5px solid #1E3A8A',
            boxShadow: '0 24px 56px rgba(15, 23, 42, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* NDPO-SFT Cycle Header + Dataflow Rail */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {['Pretrain', 'SFT', 'NDPO', 'SFT', 'NDPO'].map((st, idx) => (
                <React.Fragment key={`${st}-${idx}`}>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 10,
                      background: st === 'NDPO' ? '#1677FF' : '#1E293B',
                      border: st === 'NDPO' ? '1px solid #60A5FA' : '1px solid #334155',
                      color: '#F8FAFC',
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {st}
                  </span>
                  {idx < 4 && (
                    <span style={{ color: '#60A5FA', fontFamily: EM3_FONT_MONO, fontSize: 18 }}>
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <SvgDataflowRail
              width={260}
              height={18}
              pathD="M 0 9 L 260 9"
              strokeColor="rgba(56, 189, 248, 0.18)"
              packetColor="#38BDF8"
              strokeWidth={3}
              cycleFrames={26}
            />
          </div>

          {/* 3 Verification Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {checks.map((ck) => {
              const passed = frame >= ck.lockF;
              return (
                <div
                  key={ck.title}
                  style={{
                    height: 112,
                    borderRadius: 20,
                    padding: '0 24px',
                    background: passed ? 'rgba(16, 185, 129, 0.12)' : '#1E293B',
                    border: passed
                      ? '1.5px solid rgba(16, 185, 129, 0.55)'
                      : '1px solid rgba(148, 163, 184, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontSize: 24, fontWeight: 900, color: '#F8FAFC' }}>
                      {ck.title}
                    </span>
                    <span style={{ fontSize: 20, fontWeight: 600, color: '#94A3B8' }}>
                      {ck.detail}
                    </span>
                  </div>
                  <span
                    style={{
                      padding: '9px 18px',
                      borderRadius: 999,
                      background: passed ? 'rgba(16, 185, 129, 0.24)' : '#0F172A',
                      border: passed ? '1px solid #10B981' : '1px solid #475569',
                      color: passed ? '#6EE7B7' : '#94A3B8',
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 19,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {passed ? `✓ ${ck.metric}` : 'VERIFYING...'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cursor grabs SplitCompareWipe handle & certifies NDPO rows */}
        <MultiStopCursor
          stops={[
            {
              x: handleScreenX,
              y: 768,
              arriveFrame: 12,
              clickFrame: 18,
              departFrame: 24,
              rippleColor: '#1677FF',
            },
            { x: 463, y: 768, arriveFrame: 114, departFrame: 120 },
            {
              x: 870,
              y: 1368,
              arriveFrame: 136,
              clickFrame: 142,
              departFrame: 174,
              rippleColor: '#10B981',
            },
            {
              x: 870,
              y: 1494,
              arriveFrame: 188,
              clickFrame: 194,
              departFrame: 226,
              rippleColor: '#10B981',
            },
            {
              x: 870,
              y: 1620,
              arriveFrame: 240,
              clickFrame: 246,
              departFrame: 278,
              rippleColor: '#10B981',
            },
            { x: 690, y: 768, arriveFrame: 294 },
          ]}
          fadeOutAtFrame={296}
        />

        <BottomCaptionBar caption={scene.caption} accent="#1677FF" />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 5 (1342..1665f, 323f): EchoMimicV3-Flash 8-Step · No Mask · 12G VRAM Slam
 * ========================================================================== */
const Scene05FlashSpeedVram: React.FC<{ scene: Em3SceneSpec }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCardIdx = frame < 176 ? 0 : frame < 248 ? 1 : 2;
  const switchF = frame < 176 ? 104 : frame < 248 ? 176 : 248;
  const pop = spring({
    frame: Math.max(0, frame - switchF),
    fps,
    config: { damping: 16, stiffness: 220 },
  });

  // Continuous 8-step inference progress pulse
  const activeStepBar = Math.floor((frame / 8) % 8);

  return (
    <WhipPanIn dir="left" frames={8}>
      <AbsoluteFill style={{ fontFamily: EM3_FONT_SANS }}>
        <DaylightBackdrop tint="#D1FAE5" />
        <TopChapterPill
          tag={scene.tag}
          rightText="ECHOMIMICV3-FLASH · 2026 UPGRADE"
          accent="#059669"
        />

        <div style={{ position: 'absolute', top: 144, left: 56, right: 56 }}>
          <KineticStompHeadline
            lines={['Flash 极速版打穿门槛', '8 步采样 · 12G 显存即跑']}
            fontSize={60}
            accentLineIndex={1}
            accentColor="#059669"
          />
        </div>

        {/* Dual Bauhaus Giant Odometer Cards (top: 338, height: 544 -> y: 338..882) */}
        <div
          style={{
            position: 'absolute',
            top: 338,
            left: 56,
            right: 56,
            height: 544,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
          }}
        >
          {/* Left Odometer: 8-Step Flash Sampling */}
          <ReadingCard
            delayFrames={4}
            style={{
              borderRadius: 32,
              padding: '30px 32px',
              background: '#0F172A',
              border: '2px solid #1677FF',
              boxShadow: '0 24px 52px rgba(22, 119, 255, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#93C5FD',
                }}
              >
                FLASH SAMPLING
              </span>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'rgba(56, 189, 248, 0.18)',
                  color: '#38BDF8',
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 17,
                  fontWeight: 900,
                }}
              >
                5x FASTER
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <TabularOdometer
                from={40}
                to={8}
                startFrame={10}
                durationFrames={42}
                style={{
                  fontSize: 138,
                  fontWeight: 900,
                  letterSpacing: -4,
                  color: '#38BDF8',
                  fontFamily: EM3_FONT_MONO,
                }}
              />
              <span style={{ fontSize: 34, fontWeight: 900, color: '#F8FAFC' }}>步采样</span>
            </div>

            {/* 8-Step Kinetic Pulse Segments */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 8 }}>
              {Array.from({ length: 8 }).map((_, sIdx) => {
                const lit = sIdx <= activeStepBar;
                return (
                  <div
                    key={sIdx}
                    style={{
                      height: 18,
                      borderRadius: 6,
                      background: lit ? '#38BDF8' : '#1E293B',
                      boxShadow: lit ? '0 0 12px rgba(56, 189, 248, 0.65)' : 'none',
                    }}
                  />
                );
              })}
            </div>

            <div style={{ fontSize: 22, fontWeight: 700, color: '#CBD5E1', whiteSpace: 'nowrap' }}>
              超越 Preview · 头部口播最快 5 步
            </div>
          </ReadingCard>

          {/* Right Odometer: 12G Consumer GPU VRAM */}
          <ReadingCard
            delayFrames={10}
            style={{
              borderRadius: 32,
              padding: '30px 32px',
              background: 'linear-gradient(180deg, #064E3B 0%, #0F172A 100%)',
              border: '2px solid #10B981',
              boxShadow: '0 24px 52px rgba(16, 185, 129, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#A7F3D0',
                }}
              >
                VRAM REQUIREMENT
              </span>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'rgba(16, 185, 129, 0.24)',
                  color: '#6EE7B7',
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 17,
                  fontWeight: 900,
                }}
              >
                768×768 HD
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <TabularOdometer
                from={40}
                to={12}
                suffix="G"
                startFrame={36}
                durationFrames={44}
                style={{
                  fontSize: 126,
                  fontWeight: 900,
                  letterSpacing: -4,
                  color: '#34D399',
                  fontFamily: EM3_FONT_MONO,
                }}
              />
              <span style={{ fontSize: 32, fontWeight: 900, color: '#F8FAFC' }}>显存</span>
            </div>

            <SvgDataflowRail
              width={408}
              height={18}
              pathD="M 0 9 L 408 9"
              strokeColor="rgba(52, 211, 153, 0.2)"
              packetColor="#34D399"
              strokeWidth={3.5}
              cycleFrames={26}
            />

            <div style={{ fontSize: 22, fontWeight: 700, color: '#D1FAE5', whiteSpace: 'nowrap' }}>
              RTX 消费卡畅跑 · TeaCache 缓存加速
            </div>
          </ReadingCard>
        </div>

        {/* Bottom 3 Interactive Zero-Mask & Ecosystem Workflow Cards (y: 908..1714, height: 806) */}
        <div
          style={{
            position: 'absolute',
            top: 908,
            left: 56,
            right: 56,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {EM3_FLASH_CARDS.map((card, idx) => {
            const isSel = idx === activeCardIdx;
            return (
              <ReadingCard
                key={card.id}
                delayFrames={16 + idx * 6}
                style={{
                  height: 254,
                  borderRadius: 28,
                  padding: '24px 32px',
                  background: isSel ? '#FFFFFF' : 'rgba(255, 255, 255, 0.84)',
                  border: isSel ? `3px solid ${card.color}` : '1.5px solid #CBD5E1',
                  boxShadow: isSel
                    ? `0 22px 44px ${card.color}28`
                    : '0 8px 20px rgba(15, 23, 42, 0.05)',
                  opacity: isSel ? interpolate(pop, [0, 1], [0.9, 1]) : 0.94,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span
                      style={{
                        padding: '6px 15px',
                        borderRadius: 999,
                        background: isSel ? card.color : card.soft,
                        color: isSel ? '#FFFFFF' : card.color,
                        fontFamily: EM3_FONT_MONO,
                        fontSize: 18,
                        fontWeight: 900,
                      }}
                    >
                      {card.badge}
                    </span>
                    <span style={{ fontSize: 28, fontWeight: 900, color: '#0F172A' }}>
                      {card.title}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: EM3_FONT_MONO,
                      fontSize: 20,
                      fontWeight: 900,
                      color: isSel ? card.color : '#64748B',
                    }}
                  >
                    {isSel ? 'READY ✓' : 'SUPPORTED'}
                  </span>
                </div>

                <div style={{ fontSize: 22, fontWeight: 600, color: '#334155', lineHeight: 1.38 }}>
                  {card.desc}
                </div>

                <div
                  style={{
                    padding: '12px 18px',
                    borderRadius: 14,
                    background: '#0F172A',
                    fontFamily: EM3_FONT_MONO,
                    fontSize: 21,
                    fontWeight: 700,
                    color: '#6EE7B7',
                  }}
                >
                  {card.cmd}
                </div>
              </ReadingCard>
            );
          })}
        </div>

        {/* Cursor clicks across all 3 Flash workflow cards (centers at y=1035, 1309, 1583) */}
        <MultiStopCursor
          stops={[
            { x: 290, y: 580, arriveFrame: 16, departFrame: 86 },
            {
              x: 540,
              y: 1035,
              arriveFrame: 98,
              clickFrame: 104,
              departFrame: 158,
              rippleColor: '#1677FF',
            },
            {
              x: 540,
              y: 1309,
              arriveFrame: 170,
              clickFrame: 176,
              departFrame: 230,
              rippleColor: '#059669',
            },
            {
              x: 540,
              y: 1583,
              arriveFrame: 242,
              clickFrame: 248,
              departFrame: 292,
              rippleColor: '#7C3AED',
            },
            { x: 780, y: 1583, arriveFrame: 308 },
          ]}
          fadeOutAtFrame={310}
        />

        <BottomCaptionBar caption={scene.caption} accent="#059669" />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * ACT 6 (1665..1961f, 296f): Obsidian AAAI 2026 Finale & Open-Source CTA
 * ========================================================================== */
const Scene06OpenSourceCta: React.FC<{ scene: Em3SceneSpec }> = ({ scene }) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Settle cleanly in final 10 frames (0.33s <= 0.50s qa_video outro hold limit!)
  const frame = Math.min(rawFrame, scene.duration - 10);
  const isOutroSettled = rawFrame >= scene.duration - 10;

  const clickedCta = frame >= 174;
  const ctaPop = spring({
    frame: Math.max(0, frame - 174),
    fps,
    config: { damping: 14, stiffness: 230 },
  });
  const mascotFloatY = Math.sin(frame * 0.1) * 9;

  return (
    <WhipPanIn dir="right" frames={8}>
      <AbsoluteFill style={{ fontFamily: EM3_FONT_SANS }}>
        <ObsidianBackdrop glow="rgba(22, 119, 255, 0.34)" />
        <TopChapterPill
          tag={scene.tag}
          rightText="AAAI 2026 · APACHE 2.0 OPEN SOURCE"
          dark
          accent="#38BDF8"
        />

        {/* Hero Official Brand Lockup + Live Portrait + Ant Mascot (y: 144..746, height: 602) */}
        <div
          style={{
            position: 'absolute',
            top: 144,
            left: 56,
            right: 56,
            height: 602,
            borderRadius: 36,
            padding: '30px 36px',
            background:
              'linear-gradient(180deg, rgba(30, 41, 59, 0.92) 0%, rgba(15, 23, 42, 0.97) 100%)',
            border: '1.5px solid rgba(96, 165, 250, 0.38)',
            boxShadow: '0 28px 64px rgba(2, 6, 23, 0.54)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Img
              src={staticFile(EM3_ASSETS.logoLight)}
              style={{
                height: 62,
                width: 480,
                objectFit: 'contain',
                objectPosition: 'left center',
              }}
            />
            <span
              style={{
                padding: '9px 18px',
                borderRadius: 999,
                background: 'rgba(22, 119, 255, 0.25)',
                border: '1.5px solid #38BDF8',
                color: '#E0F2FE',
                fontFamily: EM3_FONT_MONO,
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              AAAI 2026
            </span>
          </div>

          {/* Visual Pair: Live Portrait Video + Official Ant Group 3D Mascot */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 26,
              height: 332,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 240,
                height: 324,
                borderRadius: 24,
                overflow: 'hidden',
                border: '2px solid rgba(56, 189, 248, 0.45)',
                flexShrink: 0,
              }}
            >
              {isOutroSettled ? (
                <Img
                  src={staticFile(EM3_ASSETS.posterChHostess)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 15%',
                  }}
                />
              ) : (
                <Loop durationInFrames={160}>
                  <OffthreadVideo
                    muted
                    src={staticFile(EM3_ASSETS.clipChHostess)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 15%',
                    }}
                  />
                </Loop>
              )}
            </div>

            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 14,
              }}
            >
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: '#F8FAFC',
                  lineHeight: 1.22,
                  letterSpacing: -0.8,
                }}
              >
                13 亿参数统一
                <br />
                <span style={{ color: '#38BDF8' }}>多模态多任务人体动画</span>
              </div>
              <div style={{ fontSize: 23, fontWeight: 700, color: '#93C5FD' }}>
                蚂蚁集团 · 支付宝终端技术部
              </div>
            </div>

            <Img
              src={staticFile(EM3_ASSETS.antMascot)}
              style={{
                width: 210,
                height: 210,
                objectFit: 'contain',
                transform: `translateY(${mascotFloatY.toFixed(1)}px)`,
                filter: 'drop-shadow(0 20px 36px rgba(56, 189, 248, 0.34))',
                flexShrink: 0,
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 14 }}>
            {['★ 1,151+ GitHub Stars', 'Apache 2.0 免费商用', '12G 显存 · 8 步 Flash'].map(
              (pill) => (
                <div
                  key={pill}
                  style={{
                    padding: '9px 20px',
                    borderRadius: 999,
                    background: 'rgba(22, 119, 255, 0.18)',
                    border: '1px solid rgba(96, 165, 250, 0.44)',
                    color: '#E0F2FE',
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  {pill}
                </div>
              )
            )}
          </div>
        </div>

        {/* 2x2 Official Open-Source Channels Matrix (y: 768..1192, height: 424) */}
        <div
          style={{
            position: 'absolute',
            top: 768,
            left: 56,
            right: 56,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 18,
          }}
        >
          {EM3_CHANNELS.map((ch, idx) => {
            const lit = frame >= 14 + idx * 18;
            return (
              <div
                key={ch.name}
                style={{
                  height: 202,
                  borderRadius: 26,
                  padding: '22px 26px',
                  background: lit ? 'rgba(30, 41, 59, 0.94)' : 'rgba(15, 23, 42, 0.72)',
                  border: lit
                    ? '1.5px solid rgba(56, 189, 248, 0.52)'
                    : '1px solid rgba(148, 163, 184, 0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 6,
                      }}
                    >
                      <Img
                        src={staticFile(ch.icon)}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </div>
                    <span style={{ fontSize: 25, fontWeight: 900, color: '#F8FAFC' }}>
                      {ch.name}
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    fontFamily: EM3_FONT_MONO,
                    fontSize: 20,
                    fontWeight: 700,
                    color: '#93C5FD',
                  }}
                >
                  {ch.sub}
                </span>

                <span
                  style={{
                    alignSelf: 'flex-start',
                    padding: '5px 14px',
                    borderRadius: 999,
                    background: lit ? 'rgba(16, 185, 129, 0.20)' : 'rgba(148, 163, 184, 0.14)',
                    color: lit ? '#6EE7B7' : '#94A3B8',
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  {ch.badge}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick-Start CLI Terminal (y: 1214..1498, height: 284) */}
        <div
          style={{
            position: 'absolute',
            top: 1214,
            left: 56,
            right: 56,
            height: 284,
            borderRadius: 28,
            padding: '24px 32px',
            background: '#050811',
            border: '1.5px solid rgba(56, 189, 248, 0.36)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                fontFamily: EM3_FONT_MONO,
                fontSize: 19,
                fontWeight: 800,
                color: '#38BDF8',
              }}
            >
              QUICK START · FLASH &amp; GRADIO WEBUI
            </span>
            {!isOutroSettled && (
              <SvgDataflowRail
                width={260}
                height={18}
                pathD="M 0 9 L 260 9"
                strokeColor="rgba(56, 189, 248, 0.2)"
                packetColor="#38BDF8"
                strokeWidth={3}
                cycleFrames={24}
              />
            )}
          </div>

          <div
            style={{
              fontFamily: EM3_FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: '#F1F5F9',
              lineHeight: 1.56,
            }}
          >
            <div>$ git clone https://github.com/antgroup/echomimic_v3</div>
            <div style={{ color: '#6EE7B7' }}>
              $ bash run_flash.sh &nbsp;# 8-Step · 12G VRAM · 768×768
            </div>
            <div style={{ color: '#93C5FD' }}>
              $ python app_mm.py &nbsp;&nbsp;# 12G 量化 Gradio 交互界面
            </div>
          </div>
        </div>

        {/* Tactile Closing CTA Button (y: 1522..1676, height: 154 -> center x=540, y=1599) */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            width: 968,
            top: 1522,
            height: 154,
            borderRadius: 32,
            background: clickedCta
              ? 'linear-gradient(90deg, #059669 0%, #10B981 100%)'
              : 'linear-gradient(90deg, #1D4ED8 0%, #1677FF 55%, #0284C7 100%)',
            boxShadow: clickedCta
              ? '0 24px 56px rgba(16, 185, 129, 0.45)'
              : '0 24px 56px rgba(22, 119, 255, 0.45)',
            transform: `scale(${clickedCta ? interpolate(ctaPop, [0, 0.45, 1], [0.97, 1.03, 1]).toFixed(3) : '1'})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 40px',
            color: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 32, fontWeight: 900 }}>
              {clickedCta
                ? '已解锁全套开源权重 · 立即部署 ✓'
                : '立即获取 EchoMimicV3 开源模型'}
            </span>
            <span style={{ fontFamily: EM3_FONT_MONO, fontSize: 22, fontWeight: 700, opacity: 0.94 }}>
              antgroup.github.io/ai/echomimic_v3
            </span>
          </div>
          <div
            style={{
              padding: '14px 26px',
              borderRadius: 20,
              background: 'rgba(255, 255, 255, 0.20)',
              fontFamily: EM3_FONT_MONO,
              fontSize: 23,
              fontWeight: 900,
            }}
          >
            {clickedCta ? 'OPEN SOURCE ★' : 'STAR 1.2k →'}
          </div>
        </div>

        <MultiStopCursor
          stops={[
            { x: 290, y: 870, arriveFrame: 18, departFrame: 124 },
            {
              x: 540,
              y: 1599,
              arriveFrame: 164,
              clickFrame: 174,
              departFrame: 222,
              rippleColor: '#34D399',
            },
            { x: 820, y: 1599, arriveFrame: 274 },
          ]}
          fadeOutAtFrame={278}
        />

        <BottomCaptionBar caption={scene.caption} dark accent="#34D399" />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * Main 9:16 Vertical Composition (`EchoMimicV3ZhVerticalFilm`)
 * ========================================================================== */
export const EchoMimicV3ZhVerticalFilm: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: EM3_ZH_WIDTH,
        height: EM3_ZH_HEIGHT,
        backgroundColor: EM3_PALETTE.obsidian,
        overflow: 'hidden',
      }}
    >
      {/* 6 Choreographed Scenes */}
      <Sequence from={EM3_SCENES[0].start} durationInFrames={EM3_SCENES[0].duration}>
        <Scene01PolarityHook scene={EM3_SCENES[0]} />
      </Sequence>
      <Sequence from={EM3_SCENES[1].start} durationInFrames={EM3_SCENES[1].duration}>
        <Scene02SoupArchitecture scene={EM3_SCENES[1]} />
      </Sequence>
      <Sequence from={EM3_SCENES[2].start} durationInFrames={EM3_SCENES[2].duration}>
        <Scene03MultiSceneGallery scene={EM3_SCENES[2]} />
      </Sequence>
      <Sequence from={EM3_SCENES[3].start} durationInFrames={EM3_SCENES[3].duration}>
        <Scene04SplitCompareNdpo scene={EM3_SCENES[3]} />
      </Sequence>
      <Sequence from={EM3_SCENES[4].start} durationInFrames={EM3_SCENES[4].duration}>
        <Scene05FlashSpeedVram scene={EM3_SCENES[4]} />
      </Sequence>
      <Sequence from={EM3_SCENES[5].start} durationInFrames={EM3_SCENES[5].duration}>
        <Scene06OpenSourceCta scene={EM3_SCENES[5]} />
      </Sequence>

      {/* Dual-Gate F0-Locked Voiceover Cues */}
      {EM3_SCENES.map((sc) => (
        <Sequence
          key={`vo-${sc.id}`}
          from={sc.start + sc.voOffset}
          durationInFrames={Math.max(10, sc.duration - sc.voOffset)}
        >
          <Audio src={staticFile(sc.wav)} volume={1.0} />
        </Sequence>
      ))}

      {/* Motivated Optical Transition Whooshes (1:1 synced with PolarityWipe & WhipPanIn) */}
      <Sequence from={144} durationInFrames={28}>
        <Audio src={staticFile(EM3_SFX.whip)} volume={0.35} />
      </Sequence>
      {EM3_SCENES.slice(1).map((sc, idx) => (
        <Sequence key={`tr-${sc.id}`} from={sc.start} durationInFrames={26}>
          <Audio src={staticFile(idx % 2 === 0 ? EM3_SFX.whip : EM3_SFX.whoosh)} volume={0.32} />
        </Sequence>
      ))}

      {/* Tactile Click Foley (1:1 synced with MultiStopCursor clickFrames) */}
      {[
        144,
        202,
        252,
        304,
        EM3_SCENES[1].start + 20,
        EM3_SCENES[1].start + 84,
        EM3_SCENES[1].start + 158,
        EM3_SCENES[1].start + 232,
        EM3_SCENES[1].start + 304,
        EM3_SCENES[2].start + 20,
        EM3_SCENES[2].start + 84,
        EM3_SCENES[2].start + 154,
        EM3_SCENES[2].start + 222,
        EM3_SCENES[3].start + 18,
        EM3_SCENES[3].start + 142,
        EM3_SCENES[3].start + 194,
        EM3_SCENES[3].start + 246,
        EM3_SCENES[4].start + 104,
        EM3_SCENES[4].start + 176,
        EM3_SCENES[4].start + 248,
        EM3_SCENES[5].start + 174,
      ]
        .filter((f) => f < EM3_ZH_TOTAL_FRAMES - 15)
        .map((f) => (
          <Sequence key={`clk-${f}`} from={f} durationInFrames={26}>
            <Audio src={staticFile(EM3_SFX.click)} volume={0.35} />
          </Sequence>
        ))}

      {/* NDPO Quality Gate Certification Locks */}
      {[
        EM3_SCENES[3].start + 108,
        EM3_SCENES[3].start + 176,
        EM3_SCENES[3].start + 236,
      ].map((f) => (
        <Sequence key={`lck-${f}`} from={f} durationInFrames={32}>
          <Audio src={staticFile(EM3_SFX.lock)} volume={0.30} />
        </Sequence>
      ))}

      {/* Brand Finale Chime */}
      <Sequence from={EM3_SCENES[5].start + 174} durationInFrames={45}>
        <Audio src={staticFile(EM3_SFX.chime)} volume={0.34} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 9:16 Cover Still (`EchoMimicV3ZhCover9x16`) — Zero Dead-Air Flex Voids
 * ========================================================================== */
export const EchoMimicV3ZhCover9x16: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: EM3_ZH_WIDTH,
        height: EM3_ZH_HEIGHT,
        fontFamily: EM3_FONT_SANS,
        background: '#090D16',
        overflow: 'hidden',
      }}
    >
      {/* Top Dark Chiaroscuro Hero Stage (0..980px) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 980,
          background:
            'radial-gradient(circle at 52% 56%, rgba(22, 119, 255, 0.42) 0%, #090D16 72%)',
          padding: '60px 56px 40px',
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
              background: 'rgba(22, 119, 255, 0.24)',
              border: '1.5px solid rgba(96, 165, 250, 0.55)',
              color: '#BAE6FD',
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            蚂蚁集团 · 支付宝终端技术部
          </div>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.22)',
              border: '1.5px solid #10B981',
              color: '#6EE7B7',
              fontFamily: EM3_FONT_MONO,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            AAAI 2026 · Apache 2.0
          </div>
        </div>

        {/* Official Light-Ink EchoMimicV3 Wordmark + Impact Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Img
            src={staticFile(EM3_ASSETS.logoLight)}
            style={{
              height: 58,
              width: 446,
              objectFit: 'contain',
              objectPosition: 'left center',
            }}
          />
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -2.2,
              color: '#FFFFFF',
            }}
          >
            13 亿轻量参数
          </div>
          <div
            style={{
              fontSize: 80,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -2.2,
              color: '#38BDF8',
            }}
          >
            一统多模态人体动画
          </div>
        </div>

        {/* Centerpiece KPI Pill + Portrait Showcase + Ant Group 3D Mascot */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 536 }}>
            <div
              style={{
                padding: '18px 26px',
                borderRadius: 24,
                background: 'rgba(15, 23, 42, 0.94)',
                border: '2px solid #38BDF8',
                boxShadow: '0 18px 40px rgba(2, 132, 199, 0.30)',
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: '#93C5FD', marginBottom: 6 }}>
                Flash 极速版 · 无需人脸位置掩码
              </div>
              <div
                style={{
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 35,
                  fontWeight: 900,
                  color: '#34D399',
                  whiteSpace: 'nowrap',
                }}
              >
                1.3B · 8 步 · 12G 显存
              </div>
            </div>
            <div
              style={{
                fontSize: 23,
                fontWeight: 700,
                color: '#CBD5E1',
                whiteSpace: 'nowrap',
              }}
            >
              一套权重通吃口播 · 弹唱 · 卡通 · 商品交互
            </div>
          </div>

          <div style={{ position: 'relative', width: 420, height: 320 }}>
            <div
              style={{
                position: 'absolute',
                left: 10,
                top: 0,
                width: 228,
                height: 312,
                borderRadius: 26,
                overflow: 'hidden',
                border: '2.5px solid #38BDF8',
                boxShadow: '0 22px 44px rgba(0, 0, 0, 0.5)',
              }}
            >
              <Img
                src={staticFile(EM3_ASSETS.compareEchoPoster)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <Img
              src={staticFile(EM3_ASSETS.antMascot)}
              style={{
                position: 'absolute',
                right: -6,
                bottom: -6,
                width: 230,
                height: 230,
                objectFit: 'contain',
                filter: 'drop-shadow(0 20px 36px rgba(56, 189, 248, 0.42))',
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Daylight Multi-Task & Architecture Bento (980..1920px — Content-Hugged!) */}
      <div
        style={{
          position: 'absolute',
          top: 980,
          left: 0,
          right: 0,
          bottom: 0,
          background: '#F6F9FF',
          padding: '36px 56px 52px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: EM3_FONT_MONO,
              fontSize: 22,
              fontWeight: 900,
              color: '#0F172A',
            }}
          >
            FASTER · HIGHER · STRONGER — TOGETHER
          </span>
          <span
            style={{
              fontFamily: EM3_FONT_MONO,
              fontSize: 20,
              fontWeight: 800,
              color: '#1677FF',
            }}
          >
            arXiv:2507.03905
          </span>
        </div>

        {/* 4 Authentic Multi-Task Portrait Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {EM3_GALLERY_SCENES.map((item) => (
            <div
              key={item.id}
              style={{
                height: 334,
                borderRadius: 22,
                overflow: 'hidden',
                position: 'relative',
                border: '2px solid rgba(22, 119, 255, 0.22)',
                boxShadow: '0 12px 28px rgba(15, 23, 42, 0.08)',
              }}
            >
              <Img
                src={staticFile(item.poster)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 16%',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 10,
                  right: 10,
                  bottom: 10,
                  padding: '8px 10px',
                  borderRadius: 14,
                  background: 'rgba(15, 23, 42, 0.90)',
                  color: '#FFFFFF',
                  fontSize: 19,
                  fontWeight: 800,
                  textAlign: 'center',
                }}
              >
                {item.shortTitle}
              </div>
            </div>
          ))}
        </div>

        {/* 3 Core Architectural Pillars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            {
              tag: 'Soup-of-Tasks',
              desc: 'T2V · I2V · 首尾帧 · 全身音画 · 唇同步五合一',
              col: '#1677FF',
              bg: '#DBEAFE',
            },
            {
              tag: 'Soup-of-Modals',
              desc: '耦合解耦交叉注意力 × 阶段感知动态模态分配',
              col: '#7C3AED',
              bg: '#F3E8FF',
            },
            {
              tag: 'NDPO-SFT 训练',
              desc: '彻底抑制手部崩坏 · >138 帧长视频稳定清晰',
              col: '#059669',
              bg: '#DCFCE7',
            },
          ].map((p) => (
            <div
              key={p.tag}
              style={{
                height: 102,
                borderRadius: 20,
                padding: '0 24px',
                background: '#FFFFFF',
                border: `2px solid ${p.col}36`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  padding: '8px 16px',
                  borderRadius: 12,
                  background: p.bg,
                  color: p.col,
                  fontFamily: EM3_FONT_MONO,
                  fontSize: 21,
                  fontWeight: 900,
                }}
              >
                {p.tag}
              </span>
              <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{p.desc}</span>
            </div>
          ))}
        </div>

        {/* Bottom Open-Source Footer */}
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
          <span>GitHub · HuggingFace · ModelScope 全量开源</span>
          <span style={{ fontFamily: EM3_FONT_MONO, color: '#38BDF8' }}>
            antgroup/echomimic_v3
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
