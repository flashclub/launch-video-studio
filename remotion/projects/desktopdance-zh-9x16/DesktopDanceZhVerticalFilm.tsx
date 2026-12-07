import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { MultiStopCursor } from '../../shared/MultiStopCursor';
import { WhipPanIn } from '../../shared/ae/Transitions';
import { DesktopDanceStage, sampleBasketballSkeleton } from './DesktopDanceStage';
import { SHOWCASE_AI_POSES } from './motionData';
import {
  DD_FONTS,
  DD_PALETTE,
  DD_SCENES,
  DD_ZH_HEIGHT,
  DD_ZH_WIDTH,
} from './tokens';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/* ============================================================================
 * AIRY COBALT DAYLIGHT STUDIO STAGE (`airy-cobalt-elevation` × `crisp-daylight-hairline`)
 * ========================================================================== */
const AiryCobaltStage: React.FC<{ sceneNo: number }> = ({ sceneNo }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.045) * 26;
  const driftY = Math.cos(frame * 0.038) * 18;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(175deg, ${DD_PALETTE.bgTop} 0%, ${DD_PALETTE.bgMid} 54%, ${DD_PALETTE.bgBottom} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Crisp 1px Cobalt-Slate Hairline Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(37, 99, 235, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.055) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          backgroundPosition: `0px ${(frame * 0.5).toFixed(1)}px`,
        }}
      />

      {/* Ambient Cobalt & Basketball-Orange Soft Wash */}
      {[
        { x: 730, y: 150, r: 340, c: '#BFD7FF' },
        { x: -100, y: 1220, r: 310, c: '#FED7AA' },
      ].map((orb, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: orb.x + driftX * (i === 0 ? 1 : -0.8),
            top: orb.y + driftY,
            width: orb.r,
            height: orb.r,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${orb.c} 0%, transparent 70%)`,
            opacity: 0.62,
            filter: 'blur(38px)',
          }}
        />
      ))}

      {/* Top Product App Header (`DesktopDance · 拍片哥版` + Scene Pill) */}
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 54,
          right: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img
            src={staticFile('desktopdance-zh-9x16/official/app-icon.png')}
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              boxShadow: '0 8px 18px rgba(30, 43, 107, 0.22)',
            }}
          />
          <span
            style={{
              fontFamily: DD_FONTS.sans,
              fontSize: 24,
              fontWeight: 900,
              color: DD_PALETTE.ink,
            }}
          >
            DesktopDance
          </span>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: '#EEF2FF',
              border: '1px solid #C7D2FE',
              color: DD_PALETTE.violet,
              fontFamily: DD_FONTS.sans,
              fontSize: 14,
              fontWeight: 850,
            }}
          >
            拍片哥版 · v1.1.1
          </span>
        </div>

        <div
          style={{
            padding: '7px 18px',
            borderRadius: 999,
            background: '#FFFFFF',
            border: `1.5px solid ${DD_PALETTE.hairline}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: DD_FONTS.mono,
            fontSize: 15,
            fontWeight: 800,
            color: DD_PALETTE.muted,
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: DD_PALETTE.emerald }} />
          <span>Mac + Win 开源</span>
          <span style={{ opacity: 0.55 }}>{`0${sceneNo}/06`}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SYMMETRIC CAPTION BAR
 * ========================================================================== */
const CobaltCaptionBar: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 18, stiffness: 200 } });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 82,
        left: 48,
        right: 48,
        zIndex: 80,
        display: 'flex',
        justifyContent: 'center',
        opacity: pop,
        transform: `translateY(${interpolate(pop, [0, 1], [18, 0]).toFixed(1)}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '14px 28px',
          borderRadius: 20,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1.5px solid rgba(148, 163, 184, 0.24)',
          boxShadow: '0 18px 42px rgba(15, 23, 42, 0.24)',
          fontFamily: DD_FONTS.sans,
          fontSize: 24,
          fontWeight: 760,
          lineHeight: 1.38,
          color: '#FFFFFF',
          textAlign: 'center',
          wordBreak: 'keep-all',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ============================================================================
 * SCENE 1: CLICK `开始蹦迪` -> DESKTOP ICONS FLY OUT & DRIBBLE BASKETBALL (273f)
 * ========================================================================== */
const Scene01HookAssemble: React.FC = () => {
  const frame = useCurrentFrame();
  const clicked = frame >= 54;
  const assembleProgress = interpolate(frame, [54, 88], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });

  const camScale = interpolate(frame, [0, 273], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 273], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const clipTimeSec = Math.max(0, (frame - 54) / 30);
  const skel = sampleBasketballSkeleton(clipTimeSec);

  return (
    <AbsoluteFill>
      <AiryCobaltStage sceneNo={1} />

      <AbsoluteFill
        style={{
          transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
          transformOrigin: '540px 960px',
        }}
      >
        {/* Editorial Headline (`paipiange.com/software/desktopdance.html` 1:1) */}
        <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
          <div
            style={{
              fontFamily: DD_FONTS.sans,
              fontSize: 18,
              fontWeight: 850,
              color: DD_PALETTE.violet,
              marginBottom: 8,
            }}
          >
            开源推荐 · 桌面图标跳舞 · 99 个 AI 姿势
          </div>
          <div
            style={{
              fontFamily: DD_FONTS.sans,
              fontSize: 54,
              fontWeight: 900,
              lineHeight: 1.15,
              color: DD_PALETTE.ink,
              wordBreak: 'keep-all',
            }}
          >
            把桌面图标拼成小人
            <br />
            <span style={{ color: DD_PALETTE.cobalt }}>让它在桌面上自己打篮球</span>
          </div>
        </div>

        {/* Authentic Midnight-Indigo Desktop Stage (`docs/demo.gif` + `Choreo.swift`) */}
        <div style={{ position: 'absolute', top: 310, left: 54 }}>
          <DesktopDanceStage
            width={972}
            height={796}
            iconCount={48}
            assembleProgress={assembleProgress}
            skeletonRow={skel}
            hasBall={true}
            ballIndex={0}
            clipTimeSec={clipTimeSec}
            showLabels={true}
            poseBadgeText={clicked ? '🏀 动作：打篮球（低位运球 → 换手 → 转身）' : undefined}
          />
        </div>

        {/* Authentic `desktopdance-拍片哥版` Native Control Window (`open-win-panel.png` 1:1) */}
        <div
          style={{
            position: 'absolute',
            top: 1134,
            left: 54,
            right: 54,
            height: 492,
            borderRadius: 30,
            background: '#FFFFFF',
            border: `1.5px solid ${DD_PALETTE.hairline}`,
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.09)',
            overflow: 'hidden',
          }}
        >
          {/* Native Window Title Bar */}
          <div
            style={{
              height: 54,
              padding: '0 24px',
              background: '#F8FAFC',
              borderBottom: `1px solid ${DD_PALETTE.hairline}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Img
                src={staticFile('desktopdance-zh-9x16/official/app-icon.png')}
                style={{ width: 26, height: 26, borderRadius: 6 }}
              />
              <span style={{ fontFamily: DD_FONTS.sans, fontSize: 19, fontWeight: 850, color: DD_PALETTE.ink }}>
                desktopdance-拍片哥版
              </span>
            </div>
            <span style={{ fontFamily: DD_FONTS.mono, fontSize: 15, color: DD_PALETTE.muted }}>
              github.com/paipiange/desktopdance
            </span>
          </div>

          <div style={{ padding: '18px 32px', fontFamily: DD_FONTS.sans, fontSize: 18, color: DD_PALETTE.muted }}>
            {clicked
              ? '状态：跳舞中 · 桌面真实图标 22 + 应用补位 26（共 48 个图标上场）'
              : '状态：就绪 · 检测到桌面 22 个文件（不足 48 个时自动借用已装软件图标补位）'}
          </div>

          {/* Control Metadata Rows Below Buttons */}
          <div
            style={{
              position: 'absolute',
              top: 234,
              left: 32,
              right: 32,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
            }}
          >
            <div
              style={{
                padding: '18px 22px',
                borderRadius: 20,
                background: '#F8FAFC',
                border: `1px solid ${DD_PALETTE.hairline}`,
              }}
            >
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 16, color: DD_PALETTE.muted }}>当前动作 & 篮球图标</div>
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 23, fontWeight: 850, color: DD_PALETTE.ink, marginTop: 6 }}>
                🏀 打篮球 · 启动台.app
              </div>
            </div>
            <div
              style={{
                padding: '18px 22px',
                borderRadius: 20,
                background: clicked ? '#F0FDF4' : '#F8FAFC',
                border: `1px solid ${clicked ? '#86EFAC' : DD_PALETTE.hairline}`,
              }}
            >
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 16, color: DD_PALETTE.muted }}>系统音乐节拍同步</div>
              <div
                style={{
                  fontFamily: DD_FONTS.mono,
                  fontSize: 22,
                  fontWeight: 850,
                  color: clicked ? DD_PALETTE.emerald : DD_PALETTE.ink,
                  marginTop: 6,
                }}
              >
                {clicked ? '✓ 120 BPM · 120 fps' : '✓ 跟着电脑正在放的歌跳'}
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 24,
              left: 32,
              right: 32,
              padding: '14px 22px',
              borderRadius: 16,
              background: '#EEF2FF',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: DD_FONTS.sans,
              fontSize: 19,
              fontWeight: 800,
              color: DD_PALETTE.violet,
            }}
          >
            <span>⌨️ 随时按键盘左上角 Esc 键：所有图标立刻飞回原位</span>
            <span>不改任何真实文件</span>
          </div>
        </div>

        {/* Explicit Absolute `开始蹦迪 / 暂停 / 恢复桌面` Buttons (`开始蹦迪` center = x:232, y:1302!) */}
        <div
          style={{
            position: 'absolute',
            top: 1266,
            left: 86,
            right: 86,
            height: 72,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 16,
            zIndex: 45,
          }}
        >
          <div
            style={{
              borderRadius: 18,
              background: clicked ? '#E2E8F0' : DD_PALETTE.cobalt,
              color: clicked ? '#64748B' : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: DD_FONTS.sans,
              fontSize: 24,
              fontWeight: 850,
              boxShadow: clicked ? 'none' : '0 14px 30px rgba(37, 99, 235, 0.30)',
            }}
          >
            {clicked ? '✓ 蹦迪进行中' : '▶ 开始蹦迪'}
          </div>
          <div
            style={{
              borderRadius: 18,
              background: clicked ? '#F1F5F9' : '#F8FAFC',
              border: `1.5px solid ${clicked ? '#94A3B8' : DD_PALETTE.hairline}`,
              color: clicked ? DD_PALETTE.ink : '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: DD_FONTS.sans,
              fontSize: 23,
              fontWeight: 800,
            }}
          >
            暂停
          </div>
          <div
            style={{
              borderRadius: 18,
              background: clicked ? '#FEF2F2' : '#F8FAFC',
              border: `1.5px solid ${clicked ? '#FCA5A5' : DD_PALETTE.hairline}`,
              color: clicked ? '#DC2626' : '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: DD_FONTS.sans,
              fontSize: 23,
              fontWeight: 800,
            }}
          >
            恢复桌面
          </div>
        </div>

        {/* Continuous Bezier Cursor Landing Dead-Center on `开始蹦迪` (x:232, y:1302) */}
        <MultiStopCursor
          stops={[
            { x: 640, y: 860, arriveFrame: 12, departFrame: 26 },
            {
              x: 232,
              y: 1302,
              arriveFrame: 53,
              clickFrame: 54,
              rippleColor: '#FFFFFF',
            },
          ]}
        />
      </AbsoluteFill>

      <CobaltCaptionBar text={DD_SCENES[0].caption} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 2: 17-JOINT MOCAP + PICK ANY DESKTOP ICON AS THE BASKETBALL (273f)
 * ========================================================================== */
const Scene02BasketballPick: React.FC = () => {
  const frame = useCurrentFrame();

  // Cursor switches ball at f=68 (网易云音乐) and f=156 (甲方需求_终版.pdf)
  const activeBallIdx = frame < 68 ? 0 : frame < 156 ? 1 : 2;
  const ballOptions = [
    { idx: 0, glyph: '🚀', name: '启动台.app', sub: '默认第一个应用图标', accent: DD_PALETTE.cobalt },
    { idx: 1, glyph: '🎵', name: '网易云音乐', sub: '红胶唱片旋转运球', accent: '#E11D48' },
    { idx: 2, glyph: 'PDF', name: '甲方需求_终版.pdf', sub: '把桌面文档拿来拍球', accent: DD_PALETTE.orange },
  ];

  const camScale = interpolate(frame, [0, 273], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 273], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Start at 4.2s into the mocap loop so viewer sees crossover -> fingertip spin -> overhead toss!
  const clipTimeSec = 4.2 + frame / 30;
  const skel = sampleBasketballSkeleton(clipTimeSec);

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <AiryCobaltStage sceneNo={2} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: DD_FONTS.mono, fontSize: 18, fontWeight: 850, color: DD_PALETTE.orange, marginBottom: 8 }}>
              VISION 17-JOINT MOTION CAPTURE · 420 FRAMES
            </div>
            <div style={{ fontFamily: DD_FONTS.sans, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: DD_PALETTE.ink }}>
              17 关节真实动捕运球
              <br />
              <span style={{ color: ballOptions[activeBallIdx].accent }}>哪个图标当篮球由你挑</span>
            </div>
          </div>

          <div style={{ position: 'absolute', top: 300, left: 54 }}>
            <DesktopDanceStage
              width={972}
              height={796}
              iconCount={48}
              assembleProgress={1}
              skeletonRow={skel}
              hasBall={true}
              ballIndex={activeBallIdx}
              highlightBallRing={true}
              clipTimeSec={clipTimeSec}
              showLabels={true}
              showSkeletonOverlay={true}
              poseBadgeText={`🏀 当前篮球：${ballOptions[activeBallIdx].name}（17 关节动捕骨架已对齐）`}
            />
          </div>

          {/* Ball Picker Control Card */}
          <div
            style={{
              position: 'absolute',
              top: 1122,
              left: 54,
              right: 54,
              height: 504,
              borderRadius: 30,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.09)',
              padding: '28px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontFamily: DD_FONTS.sans, fontSize: 30, fontWeight: 900, color: DD_PALETTE.ink }}>
                  篮球下拉菜单 · 点击即刻换球
                </div>
                <div style={{ fontFamily: DD_FONTS.sans, fontSize: 19, color: DD_PALETTE.muted, marginTop: 4 }}>
                  列出你桌面上真实存在的文件与已装软件，跳舞途中切换立竿见影
                </div>
              </div>
              <span
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: '#FFF7ED',
                  border: '1.5px solid #FDBA74',
                  color: '#C2410C',
                  fontFamily: DD_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 850,
                }}
              >
                16.8s 无缝循环
              </span>
            </div>

            <div
              style={{
                padding: '20px 24px',
                borderRadius: 22,
                background: '#F8FAFC',
                border: `1.5px solid ${DD_PALETTE.hairline}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 21, fontWeight: 780, color: DD_PALETTE.ink }}>
                动作序列：低位运球 → 胯下换手 → 指尖转球 → 抛球转身
              </div>
              <span style={{ fontFamily: DD_FONTS.mono, fontSize: 18, fontWeight: 850, color: ballOptions[activeBallIdx].accent }}>
                {`正在拍：${ballOptions[activeBallIdx].name}`}
              </span>
            </div>
          </div>

          {/* Explicit Absolute 3-Column Ball Selector (`centers`: x=232, x=540, x=848, y=1344!) */}
          <div
            style={{
              position: 'absolute',
              top: 1296,
              left: 86,
              right: 86,
              height: 96,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 16,
              zIndex: 45,
            }}
          >
            {ballOptions.map((opt) => {
              const sel = opt.idx === activeBallIdx;
              return (
                <div
                  key={opt.name}
                  style={{
                    borderRadius: 22,
                    background: sel ? opt.accent : '#F8FAFC',
                    border: `2px solid ${sel ? opt.accent : DD_PALETTE.hairline}`,
                    color: sel ? '#FFFFFF' : DD_PALETTE.ink,
                    padding: '0 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    boxShadow: sel ? `0 14px 30px ${opt.accent}40` : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 13,
                      background: sel ? 'rgba(255,255,255,0.22)' : '#FFFFFF',
                      border: '1px solid rgba(0,0,0,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: opt.glyph === 'PDF' ? DD_FONTS.mono : DD_FONTS.sans,
                      fontSize: opt.glyph === 'PDF' ? 15 : 24,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {opt.glyph}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontFamily: DD_FONTS.sans, fontSize: 20, fontWeight: 850, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {opt.name}
                    </div>
                    <div style={{ fontFamily: DD_FONTS.sans, fontSize: 14, opacity: sel ? 0.9 : 0.65, marginTop: 2 }}>
                      {opt.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <MultiStopCursor
            stops={[
              { x: 232, y: 1344, arriveFrame: 8, departFrame: 42 },
              {
                x: 540,
                y: 1344,
                arriveFrame: 67,
                clickFrame: 68,
                departFrame: 126,
                rippleColor: '#FFFFFF',
              },
              {
                x: 848,
                y: 1344,
                arriveFrame: 155,
                clickFrame: 156,
                rippleColor: '#FFFFFF',
              },
            ]}
          />
        </AbsoluteFill>

        <CobaltCaptionBar text={DD_SCENES[1].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 3: PAIPIANGE EXCLUSIVE `AI 姿势秀` (99 POSES + LIVE LINE-ART SYNC) (322f)
 * ========================================================================== */
const Scene03AiPoseGallery: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Four showcase poses: indices [0, 1, 3, 4] of SHOWCASE_AI_POSES (`pose_02`, `pose_10`, `pose_25`, `pose_45`)
  const galleryPoses = [
    SHOWCASE_AI_POSES[0], // 站立・回眸顾盼 (3/99)
    SHOWCASE_AI_POSES[1], // 站立・单臂上举顶胯 (11/99)
    SHOWCASE_AI_POSES[3], // 跪立・一手撩发一手扶腰 (26/99)
    SHOWCASE_AI_POSES[4], // 三角坐・双膝左倾 (46/99)
  ];

  // f < 36: Basketball mode; f >= 36: AI Pose Show!
  // Cursor clicks AI Pose Show tab at f=36, then clicks gallery cards at f=112, f=184, f=252!
  const isPoseMode = frame >= 36;
  const activeCardIdx = frame < 112 ? 0 : frame < 184 ? 1 : frame < 252 ? 2 : 3;
  const switchFrame = !isPoseMode ? 0 : frame < 112 ? 36 : frame < 184 ? 112 : frame < 252 ? 184 : 252;

  const basketSkel = sampleBasketballSkeleton(2.0 + frame / 30);
  const currentPose = galleryPoses[activeCardIdx];
  const prevSkel =
    !isPoseMode
      ? basketSkel
      : activeCardIdx === 0
      ? basketSkel
      : galleryPoses[activeCardIdx - 1].skeleton;

  // Add subtle natural breathing sway to held AI pose so figure feels alive!
  const breath = Math.sin(frame * 0.12) * 0.008;
  const targetSkel = isPoseMode
    ? currentPose.skeleton.map((v, idx) => (idx % 2 === 1 && idx < 30 ? v + breath : v))
    : basketSkel;

  const morphBlend = isPoseMode
    ? interpolate(frame - switchFrame, [0, 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: OUT_EXPO,
      })
    : 1;

  const cardPop = spring({ frame: frame - switchFrame, fps, config: { damping: 16, stiffness: 200 } });
  const camScale = interpolate(frame, [0, 322], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 322], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="right">
      <AbsoluteFill>
        <AiryCobaltStage sceneNo={3} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: DD_FONTS.mono, fontSize: 18, fontWeight: 850, color: DD_PALETTE.violet, marginBottom: 8 }}>
              AI-POSE-GALLERY-ZH · 99 POSES × LINE-ART THUMBNAILS
            </div>
            <div style={{ fontFamily: DD_FONTS.sans, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: DD_PALETTE.ink }}>
              拍片哥版独家 <span style={{ color: DD_PALETTE.violet }}>99 种 AI 姿势秀</span>
              <br />
              图标造型与手绘线稿实时同步
            </div>
          </div>

          {/* Explicit 2-Tab Motion Preset Switcher (`centers`: x=298, x=782, y=335!) */}
          <div
            style={{
              position: 'absolute',
              top: 292,
              left: 54,
              right: 54,
              height: 86,
              padding: 8,
              borderRadius: 24,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
              zIndex: 45,
            }}
          >
            <div
              style={{
                borderRadius: 17,
                background: !isPoseMode ? DD_PALETTE.ink : 'transparent',
                color: !isPoseMode ? '#FFFFFF' : DD_PALETTE.muted,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: DD_FONTS.sans,
                fontSize: 23,
                fontWeight: 850,
              }}
            >
              🏀 动作：打篮球
            </div>
            <div
              style={{
                borderRadius: 17,
                background: isPoseMode ? DD_PALETTE.violet : 'transparent',
                color: isPoseMode ? '#FFFFFF' : DD_PALETTE.ink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: DD_FONTS.sans,
                fontSize: 23,
                fontWeight: 850,
                boxShadow: isPoseMode ? '0 10px 24px rgba(91, 70, 246, 0.30)' : 'none',
              }}
            >
              🎨 动作：AI 姿势秀 (99 种)
            </div>
          </div>

          {/* Side-by-Side Stage (Left 612px) + Live Panel Line-Art Reference Card (Right 340px) */}
          <div
            style={{
              position: 'absolute',
              top: 398,
              left: 54,
              right: 54,
              height: 770,
              display: 'flex',
              gap: 20,
            }}
          >
            <DesktopDanceStage
              width={612}
              height={770}
              iconCount={48}
              assembleProgress={1}
              skeletonRow={targetSkel}
              prevSkeletonRow={prevSkel}
              skeletonBlend={morphBlend}
              hasBall={!isPoseMode}
              ballIndex={0}
              clipTimeSec={frame / 30}
              showLabels={false}
              poseBadgeText={isPoseMode ? `🎨 ${currentPose.name} (${currentPose.displayNo})` : '🏀 打篮球模式'}
            />

            {/* Authentic `Panel.swift` Pose Preview Card (`poseCaption` + `poseImage`) */}
            <div
              style={{
                width: 340,
                height: 770,
                borderRadius: 32,
                background: '#FFFFFF',
                border: `2px solid ${isPoseMode ? '#C7D2FE' : DD_PALETTE.hairline}`,
                boxShadow: '0 24px 56px rgba(15, 23, 42, 0.08)',
                padding: '24px 22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span
                    style={{
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: '#EEF2FF',
                      color: DD_PALETTE.violet,
                      fontFamily: DD_FONTS.mono,
                      fontSize: 14,
                      fontWeight: 850,
                    }}
                  >
                    {isPoseMode ? `姿势 ${currentPose.displayNo}` : '待切换姿势库'}
                  </span>
                  <span style={{ fontFamily: DD_FONTS.mono, fontSize: 13, color: DD_PALETTE.muted }}>线稿同步</span>
                </div>
                <div
                  style={{
                    fontFamily: DD_FONTS.sans,
                    fontSize: 25,
                    fontWeight: 900,
                    color: DD_PALETTE.ink,
                    lineHeight: 1.28,
                  }}
                >
                  {isPoseMode ? currentPose.name : '点击上方切换 AI 姿势秀'}
                </div>
              </div>

              <div
                style={{
                  height: 470,
                  borderRadius: 22,
                  background: '#FFFFFF',
                  border: `1.5px solid ${DD_PALETTE.hairline}`,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${interpolate(cardPop, [0, 1], [0.92, 1]).toFixed(3)})`,
                }}
              >
                <Img
                  src={staticFile(currentPose.thumb)}
                  style={{
                    width: '92%',
                    height: '92%',
                    objectFit: 'contain',
                    opacity: isPoseMode ? 1 : 0.32,
                  }}
                />
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 16,
                  background: '#F8FAFC',
                  fontFamily: DD_FONTS.sans,
                  fontSize: 16,
                  color: DD_PALETTE.muted,
                  lineHeight: 1.4,
                }}
              >
                站立 → 前倾 → 蹲 → 跪 → 坐
                <br />
                绘画构图与桌面蹦迪二合一
              </div>
            </div>
          </div>

          {/* Bottom 4-Pose Interactive Gallery Strip (`centers`: x=195, 425, 655, 885; y=1442!) */}
          <div
            style={{
              position: 'absolute',
              top: 1190,
              left: 54,
              right: 54,
              height: 436,
              borderRadius: 30,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              boxShadow: '0 22px 54px rgba(15, 23, 42, 0.07)',
              padding: '22px 32px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: DD_FONTS.sans, fontSize: 25, fontWeight: 900, color: DD_PALETTE.ink }}>
                99 组人体线稿实时对照（点选即摆）
              </span>
              <span style={{ fontFamily: DD_FONTS.mono, fontSize: 16, fontWeight: 800, color: DD_PALETTE.violet }}>
                215 秒完整一轮
              </span>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 1272,
              left: 86,
              right: 86,
              height: 326,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 1fr',
              gap: 12,
              zIndex: 45,
            }}
          >
            {galleryPoses.map((gp, idx) => {
              const sel = isPoseMode && idx === activeCardIdx;
              return (
                <div
                  key={gp.poseIndex}
                  style={{
                    borderRadius: 22,
                    background: sel ? '#EEF2FF' : '#F8FAFC',
                    border: `2.5px solid ${sel ? DD_PALETTE.violet : DD_PALETTE.hairline}`,
                    padding: '12px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: sel ? '0 14px 28px rgba(91, 70, 246, 0.18)' : 'none',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: 222,
                      borderRadius: 14,
                      background: '#FFFFFF',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Img src={staticFile(gp.thumb)} style={{ width: '92%', height: '92%', objectFit: 'contain' }} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: DD_FONTS.mono, fontSize: 13, fontWeight: 850, color: DD_PALETTE.violet }}>
                      {gp.displayNo}
                    </div>
                    <div
                      style={{
                        fontFamily: DD_FONTS.sans,
                        fontSize: 15,
                        fontWeight: 820,
                        color: DD_PALETTE.ink,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: 196,
                      }}
                    >
                      {gp.name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <MultiStopCursor
            stops={[
              { x: 298, y: 335, arriveFrame: 6, departFrame: 14 },
              {
                x: 782,
                y: 335,
                arriveFrame: 35,
                clickFrame: 36,
                departFrame: 80,
                rippleColor: '#FFFFFF',
              },
              {
                x: 425,
                y: 1435,
                arriveFrame: 111,
                clickFrame: 112,
                departFrame: 154,
                rippleColor: DD_PALETTE.violet,
              },
              {
                x: 655,
                y: 1435,
                arriveFrame: 183,
                clickFrame: 184,
                departFrame: 222,
                rippleColor: DD_PALETTE.violet,
              },
              {
                x: 885,
                y: 1435,
                arriveFrame: 251,
                clickFrame: 252,
                rippleColor: DD_PALETTE.violet,
              },
            ]}
          />
        </AbsoluteFill>

        <CobaltCaptionBar text={DD_SCENES[2].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 4: SYSTEM AUDIO SYNC (NO MIC) + LIVE AMPLITUDE / COUNT / LABELS (275f)
 * ========================================================================== */
const Scene04MusicAndSliders: React.FC = () => {
  const frame = useCurrentFrame();

  // Live synchronized slider & checkbox values!
  const ampVal = interpolate(frame, [26, 76], [1.0, 1.68], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const iconCountVal = Math.round(
    interpolate(frame, [98, 148], [32, 64], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const showLabels = frame < 192;
  const liveBpm = Math.round(
    interpolate(frame, [0, 140], [116, 132], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // Slider track geometry: left=230, width=630 (`x: 230..860`)
  const ampPct = (ampVal - 0.3) / (2.0 - 0.3); // 1.0 -> 0.412, 1.68 -> 0.812
  const ampKnobX = Math.round(230 + ampPct * 630);
  const cntPct = (iconCountVal - 12) / (96 - 12); // 32 -> 0.238, 64 -> 0.619
  const cntKnobX = Math.round(230 + cntPct * 630);

  const camScale = interpolate(frame, [0, 275], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 275], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const clipTimeSec = 1.0 + (frame / 30) * 1.18;
  const skel = sampleBasketballSkeleton(clipTimeSec);

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <AiryCobaltStage sceneNo={4} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: DD_FONTS.mono, fontSize: 18, fontWeight: 850, color: DD_PALETTE.emerald, marginBottom: 8 }}>
              CORE AUDIO PROCESS TAP · ZERO MICROPHONE · ZERO RECORDING
            </div>
            <div style={{ fontFamily: DD_FONTS.sans, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: DD_PALETTE.ink }}>
              免麦克风直连系统音乐
              <br />
              <span style={{ color: DD_PALETTE.cobalt }}>幅度、数量与名称现场即调</span>
            </div>
          </div>

          <div style={{ position: 'absolute', top: 294, left: 54 }}>
            <DesktopDanceStage
              width={972}
              height={758}
              iconCount={iconCountVal}
              assembleProgress={1}
              skeletonRow={skel}
              hasBall={true}
              ballIndex={1}
              amp={ampVal}
              clipTimeSec={clipTimeSec}
              showLabels={showLabels}
              bpmText={`跟随系统声音 · ${liveBpm} BPM · ${iconCountVal} 个图标`}
              poseBadgeText={`幅度 ${ampVal.toFixed(2)}× · 数量 ${iconCountVal} · 名称 ${showLabels ? '显示' : '已隐藏（适合录屏）'}`}
            />
          </div>

          {/* Interactive Sliders & Checkboxes Card */}
          <div
            style={{
              position: 'absolute',
              top: 1076,
              left: 54,
              right: 54,
              height: 552,
              borderRadius: 30,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.09)',
              padding: '26px 34px',
            }}
          >
            {/* System Audio Spectrum Header */}
            <div
              style={{
                padding: '16px 22px',
                borderRadius: 22,
                background: '#0F172A',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontFamily: DD_FONTS.sans, fontSize: 22, fontWeight: 850 }}>
                  ☑ 跟着电脑正在播放的音乐跳（网易云 / B站 / 抖音）
                </div>
                <div style={{ fontFamily: DD_FONTS.mono, fontSize: 15, color: '#86EFAC', marginTop: 4 }}>
                  {`只听节拍不录音 · 实时锁定 ${liveBpm} BPM (速度 ${(liveBpm / 100).toFixed(2)}×)`}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 42 }}>
                {Array.from({ length: 14 }).map((_, bi) => {
                  const h = 10 + Math.round(Math.abs(Math.sin(frame * 0.24 + bi * 0.65)) * 30);
                  return (
                    <div
                      key={bi}
                      style={{
                        width: 6,
                        height: h,
                        borderRadius: 99,
                        background: bi % 2 === 0 ? '#38BDF8' : '#86EFAC',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Explicit Slider 1: `幅度` (`y = 1284`, track `x = 230..860`) */}
          <div
            style={{
              position: 'absolute',
              top: 1256,
              left: 88,
              right: 88,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              zIndex: 45,
            }}
          >
            <span style={{ width: 142, fontFamily: DD_FONTS.sans, fontSize: 24, fontWeight: 850, color: DD_PALETTE.ink }}>
              动作幅度
            </span>
            <div style={{ width: 630, height: 14, borderRadius: 999, background: '#E2E8F0', position: 'relative' }}>
              <div
                style={{
                  width: `${(ampPct * 100).toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: DD_PALETTE.cobalt,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: ampPct * 630 - 18,
                  top: -11,
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  border: `4px solid ${DD_PALETTE.cobalt}`,
                  boxShadow: '0 6px 16px rgba(37,99,235,0.35)',
                }}
              />
            </div>
            <span
              style={{
                flex: 1,
                textAlign: 'right',
                fontFamily: DD_FONTS.mono,
                fontSize: 24,
                fontWeight: 900,
                color: DD_PALETTE.cobalt,
              }}
            >
              {`${ampVal.toFixed(2)}×`}
            </span>
          </div>

          {/* Explicit Slider 2: `数量` (`y = 1384`, track `x = 230..860`) */}
          <div
            style={{
              position: 'absolute',
              top: 1356,
              left: 88,
              right: 88,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              zIndex: 45,
            }}
          >
            <span style={{ width: 142, fontFamily: DD_FONTS.sans, fontSize: 24, fontWeight: 850, color: DD_PALETTE.ink }}>
              图标数量
            </span>
            <div style={{ width: 630, height: 14, borderRadius: 999, background: '#E2E8F0', position: 'relative' }}>
              <div
                style={{
                  width: `${(cntPct * 100).toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: DD_PALETTE.violet,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: cntPct * 630 - 18,
                  top: -11,
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  border: `4px solid ${DD_PALETTE.violet}`,
                  boxShadow: '0 6px 16px rgba(91,70,246,0.35)',
                }}
              />
            </div>
            <span
              style={{
                flex: 1,
                textAlign: 'right',
                fontFamily: DD_FONTS.mono,
                fontSize: 24,
                fontWeight: 900,
                color: DD_PALETTE.violet,
              }}
            >
              {`${iconCountVal} 个`}
            </span>
          </div>

          {/* Explicit Checkboxes Row (`图标名称` center = x:298, y:1508!) */}
          <div
            style={{
              position: 'absolute',
              top: 1468,
              left: 88,
              right: 88,
              height: 80,
              display: 'grid',
              gridTemplateColumns: '420px 1fr',
              gap: 18,
              zIndex: 45,
            }}
          >
            <div
              style={{
                borderRadius: 20,
                background: showLabels ? '#F8FAFC' : '#EEF2FF',
                border: `2px solid ${showLabels ? DD_PALETTE.hairline : DD_PALETTE.violet}`,
                padding: '0 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontFamily: DD_FONTS.sans, fontSize: 22, fontWeight: 850, color: DD_PALETTE.ink }}>
                {showLabels ? '☑ 显示图标名称' : '☐ 图标名称（已隐藏）'}
              </span>
              <span style={{ fontFamily: DD_FONTS.sans, fontSize: 16, fontWeight: 800, color: DD_PALETTE.violet }}>
                {showLabels ? '点击隐藏' : '轮廓更干净 ✓'}
              </span>
            </div>

            <div
              style={{
                borderRadius: 20,
                background: '#F0FDF4',
                border: '1.5px solid #86EFAC',
                padding: '0 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontFamily: DD_FONTS.sans, fontSize: 21, fontWeight: 820, color: '#166534' }}>
                ☑ 截屏 / 录屏时隐藏控制窗口
              </span>
              <span style={{ fontFamily: DD_FONTS.mono, fontSize: 15, fontWeight: 800, color: DD_PALETTE.emerald }}>
                直播免遮挡
              </span>
            </div>
          </div>

          <MultiStopCursor
            stops={[
              { x: 482, y: 1284, arriveFrame: 22, clickFrame: 26, departFrame: 26, rippleColor: DD_PALETTE.cobalt },
              { x: ampKnobX, y: 1284, arriveFrame: 76, departFrame: 82 },
              { x: 380, y: 1384, arriveFrame: 96, clickFrame: 98, departFrame: 98, rippleColor: DD_PALETTE.violet },
              { x: cntKnobX, y: 1384, arriveFrame: 148, departFrame: 160 },
              {
                x: 298,
                y: 1508,
                arriveFrame: 191,
                clickFrame: 192,
                rippleColor: DD_PALETTE.violet,
              },
            ]}
          />
        </AbsoluteFill>

        <CobaltCaptionBar text={DD_SCENES[3].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 5: ZERO-RISK ISOLATED OVERLAY LAYER + 1-KEY `Esc` INSTANT RESTORE (308f)
 * ========================================================================== */
const Scene05ZeroRiskEsc: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const restored = frame >= 160;
  const assembleProgress = restored
    ? interpolate(frame, [160, 180], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: OUT_EXPO,
      })
    : 1;

  const escPress = restored
    ? interpolate(frame, [160, 166, 176], [0, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const toastPop = spring({ frame: frame - 178, fps, config: { damping: 15, stiffness: 210 } });

  const camScale = interpolate(frame, [0, 308], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 308], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const clipTimeSec = restored ? 5.3 : frame / 30;
  const skel = sampleBasketballSkeleton(clipTimeSec);

  return (
    <WhipPanIn dir="right">
      <AbsoluteFill>
        <AiryCobaltStage sceneNo={5} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: DD_FONTS.mono, fontSize: 18, fontWeight: 850, color: DD_PALETTE.emerald, marginBottom: 8 }}>
              NON-DESTRUCTIVE OVERLAY ARCHITECTURE · ZERO FILE MUTATION
            </div>
            <div style={{ fontFamily: DD_FONTS.sans, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: DD_PALETTE.ink }}>
              绝不动真实桌面文件分毫
              <br />
              <span style={{ color: restored ? DD_PALETTE.emerald : DD_PALETTE.cobalt }}>
                {restored ? '✓ 已瞬间归位，一个像素都不差' : '按一下 Esc，所有图标瞬间归位'}
              </span>
            </div>
          </div>

          {/* 2-Layer Isometric Safety Architecture Card */}
          <div
            style={{
              position: 'absolute',
              top: 292,
              left: 54,
              right: 54,
              height: 368,
              borderRadius: 30,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              boxShadow: '0 22px 52px rgba(15, 23, 42, 0.07)',
              padding: '24px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: restored ? '#F1F5F9' : '#EEF2FF',
                border: `2px dashed ${restored ? '#94A3B8' : DD_PALETTE.violet}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                opacity: restored ? 0.55 : 1,
              }}
            >
              <div>
                <div style={{ fontFamily: DD_FONTS.mono, fontSize: 15, fontWeight: 850, color: DD_PALETTE.violet }}>
                  上层 · 本进程独立舞台窗口 (StageWindow)
                </div>
                <div style={{ fontFamily: DD_FONTS.sans, fontSize: 22, fontWeight: 850, color: DD_PALETTE.ink, marginTop: 4 }}>
                  {restored ? '舞台窗口已撤销 · 副本已清除' : '只绘制图标副本跳舞 · 就算强杀 / 断电重启也自动消失'}
                </div>
              </div>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: '#FFFFFF',
                  fontFamily: DD_FONTS.mono,
                  fontSize: 15,
                  fontWeight: 850,
                  color: DD_PALETTE.violet,
                }}
              >
                {restored ? 'CLOSED' : 'OVERLAY'}
              </span>
            </div>

            <div
              style={{
                padding: '10px 20px',
                borderRadius: 14,
                background: '#F8FAFC',
                border: `1px solid ${DD_PALETTE.hairline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontFamily: DD_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
                color: DD_PALETTE.muted,
              }}
            >
              <span>🔒 单向只读隔离带 · desktop-snapshot.json 坐标校验</span>
              <span style={{ color: DD_PALETTE.emerald }}>ZERO WRITE</span>
            </div>

            <div
              style={{
                padding: '18px 24px',
                borderRadius: 22,
                background: '#F0FDF4',
                border: '2px solid #86EFAC',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontFamily: DD_FONTS.mono, fontSize: 15, fontWeight: 850, color: DD_PALETTE.emerald }}>
                  底层 · 真实桌面文件系统 (~/Desktop)
                </div>
                <div style={{ fontFamily: DD_FONTS.sans, fontSize: 22, fontWeight: 850, color: '#14532D', marginTop: 4 }}>
                  不移动 · 不改名 · 不删除 · 无需 killall Finder 补救
                </div>
              </div>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: '#DCFCE7',
                  fontFamily: DD_FONTS.mono,
                  fontSize: 15,
                  fontWeight: 900,
                  color: '#15803D',
                }}
              >
                100% 只读安全
              </span>
            </div>
          </div>

          {/* Live Desktop Stage Restoring to Exact Home Coordinates */}
          <div style={{ position: 'absolute', top: 682, left: 54, positionAnchor: 'none' }}>
            <DesktopDanceStage
              width={972}
              height={748}
              iconCount={48}
              assembleProgress={assembleProgress}
              skeletonRow={skel}
              hasBall={true}
              ballIndex={0}
              clipTimeSec={clipTimeSec}
              showLabels={true}
              poseBadgeText={restored ? undefined : '跳舞中 · 按 Esc 随时恢复原桌面'}
            />

            {frame >= 178 && (
              <div
                style={{
                  position: 'absolute',
                  left: 110,
                  right: 110,
                  bottom: 42,
                  zIndex: 3500,
                  padding: '20px 28px',
                  borderRadius: 24,
                  background: 'rgba(20, 83, 45, 0.95)',
                  border: '2px solid #86EFAC',
                  boxShadow: '0 22px 48px rgba(0,0,0,0.42)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transform: `scale(${toastPop.toFixed(3)})`,
                }}
              >
                <span style={{ fontFamily: DD_FONTS.sans, fontSize: 23, fontWeight: 850 }}>
                  ✓ 已恢复桌面 · 22/22 真实文件坐标核对零偏移
                </span>
                <span style={{ fontFamily: DD_FONTS.mono, fontSize: 16, color: '#86EFAC', fontWeight: 850 }}>
                  0 px DRIFT
                </span>
              </div>
            )}
          </div>

          {/* Bottom Tactile `Esc` Keycap + Explicit `恢复桌面` Button (`center` = x:766, y:1544!) */}
          <div
            style={{
              position: 'absolute',
              top: 1456,
              left: 54,
              right: 54,
              height: 176,
              borderRadius: 30,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              boxShadow: '0 22px 54px rgba(15, 23, 42, 0.08)',
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: 1498,
              left: 88,
              right: 88,
              height: 92,
              display: 'grid',
              gridTemplateColumns: '420px 1fr',
              gap: 28,
              zIndex: 45,
            }}
          >
            {/* Tactile 3D Esc Keycap */}
            <div
              style={{
                borderRadius: 22,
                background: restored ? '#0F172A' : '#1E293B',
                color: '#FFFFFF',
                borderBottom: `${Math.round(8 - escPress * 6)}px solid #020617`,
                transform: `translateY(${(escPress * 6).toFixed(1)}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                boxShadow: '0 14px 28px rgba(15, 23, 42, 0.22)',
              }}
            >
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.14)',
                  fontFamily: DD_FONTS.mono,
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                Esc
              </span>
              <span style={{ fontFamily: DD_FONTS.sans, fontSize: 22, fontWeight: 820 }}>全局热键秒回原位</span>
            </div>

            {/* Clickable `恢复桌面` Button: x spans [536..992] -> center x=764, y=1544! */}
            <div
              style={{
                borderRadius: 22,
                background: restored ? DD_PALETTE.emerald : DD_PALETTE.cobalt,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: DD_FONTS.sans,
                fontSize: 26,
                fontWeight: 900,
                boxShadow: restored
                  ? '0 14px 32px rgba(22, 163, 74, 0.32)'
                  : '0 14px 32px rgba(37, 99, 235, 0.30)',
              }}
            >
              {restored ? '✓ 桌面已完整恢复原样' : '↺ 恢复桌面 (Esc)'}
            </div>
          </div>

          <MultiStopCursor
            stops={[
              { x: 540, y: 1080, arriveFrame: 18, departFrame: 122 },
              {
                x: 764,
                y: 1544,
                arriveFrame: 159,
                clickFrame: 160,
                rippleColor: '#FFFFFF',
              },
            ]}
          />
        </AbsoluteFill>

        <CobaltCaptionBar text={DD_SCENES[4].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 6: MAC & WINDOWS FREE OPEN-SOURCE CTA LOCKUP (200f)
 * ========================================================================== */
const Scene06CrossPlatformCta: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const clicked = frame >= 96;
  const ringP = interpolate(frame, [96, 134], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Settle motion cleanly in final 10 frames (0.33s <= 0.5s QA outro hold limit!)
  const activeF = Math.min(frame, Math.max(1, totalFrames - 10));
  const camScale = interpolate(activeF, [0, Math.max(10, totalFrames - 10)], [0.965, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shift = activeF * 4.5;

  return (
    <AbsoluteFill>
      <AiryCobaltStage sceneNo={6} />

      {/* Living Background Marquee of Real AI Pose Line-Art Cards */}
      {[170, 1435].map((topY, rIdx) => (
        <div
          key={topY}
          style={{
            position: 'absolute',
            top: topY,
            left: -420,
            display: 'flex',
            gap: 20,
            opacity: 0.24,
            transform: `translateX(${((rIdx === 0 ? -shift : shift * 0.85) % 480).toFixed(1)}px)`,
          }}
        >
          {[...SHOWCASE_AI_POSES, ...SHOWCASE_AI_POSES, ...SHOWCASE_AI_POSES].map((p, i) => (
            <div
              key={`${rIdx}-${i}`}
              style={{
                width: 220,
                height: 210,
                borderRadius: 22,
                background: '#FFFFFF',
                border: `1.5px solid ${DD_PALETTE.hairline}`,
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Img src={staticFile(p.thumb)} style={{ width: '88%', height: '88%', objectFit: 'contain' }} />
            </div>
          ))}
        </div>
      ))}

      <AbsoluteFill
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: '540px 1310px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 420,
            left: 60,
            right: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Img
            src={staticFile('desktopdance-zh-9x16/official/app-icon.png')}
            style={{
              width: 168,
              height: 168,
              borderRadius: 40,
              boxShadow: '0 28px 64px rgba(30, 43, 107, 0.30)',
              transform: `scale(${enter.toFixed(3)})`,
              marginBottom: 24,
            }}
          />

          <div
            style={{
              padding: '8px 22px',
              borderRadius: 999,
              background: '#EEF2FF',
              border: `1.5px solid ${DD_PALETTE.violet}`,
              color: DD_PALETTE.violet,
              fontFamily: DD_FONTS.mono,
              fontSize: 19,
              fontWeight: 850,
              marginBottom: 16,
            }}
          >
            ✦ 17 关节动捕打篮球 × 99 种 AI 姿势秀
          </div>

          <div
            style={{
              fontFamily: DD_FONTS.sans,
              fontSize: 76,
              fontWeight: 900,
              color: DD_PALETTE.ink,
              letterSpacing: '-0.03em',
              marginBottom: 10,
            }}
          >
            DesktopDance
          </div>

          <div
            style={{
              fontFamily: DD_FONTS.sans,
              fontSize: 28,
              fontWeight: 760,
              color: DD_PALETTE.muted,
              marginBottom: 34,
            }}
          >
            桌面图标跳舞（拍片哥版）· 免费开源 · 不动真实文件
          </div>

          {/* Dual Platform Cards (`Mac` + `Windows`) */}
          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div
              style={{
                padding: '22px 24px',
                borderRadius: 24,
                background: '#FFFFFF',
                border: `1.5px solid ${DD_PALETTE.hairline}`,
                boxShadow: '0 14px 34px rgba(15, 23, 42, 0.06)',
              }}
            >
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 24, fontWeight: 900, color: DD_PALETTE.ink }}>
                 macOS 通用版
              </div>
              <div style={{ fontFamily: DD_FONTS.mono, fontSize: 16, color: DD_PALETTE.cobalt, fontWeight: 800, marginTop: 6 }}>
                DesktopDance-mac.zip
              </div>
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 17, color: DD_PALETTE.muted, marginTop: 4 }}>
                Apple 芯片 & Intel 原生 120fps
              </div>
            </div>

            <div
              style={{
                padding: '22px 24px',
                borderRadius: 24,
                background: '#FFFFFF',
                border: `1.5px solid ${DD_PALETTE.hairline}`,
                boxShadow: '0 14px 34px rgba(15, 23, 42, 0.06)',
              }}
            >
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 24, fontWeight: 900, color: DD_PALETTE.ink }}>
                ⊞ Windows 免安装
              </div>
              <div style={{ fontFamily: DD_FONTS.mono, fontSize: 16, color: DD_PALETTE.violet, fontWeight: 800, marginTop: 6 }}>
                DesktopDance.exe
              </div>
              <div style={{ fontFamily: DD_FONTS.sans, fontSize: 17, color: DD_PALETTE.muted, marginTop: 4 }}>
                Win 10 / 11 单文件双击即玩
              </div>
            </div>
          </div>
        </div>

        {/* Explicit CTA Button (Exact geometric center = x:540, y:1310!) */}
        <div
          style={{
            position: 'absolute',
            top: 1263,
            left: 108,
            right: 108,
            height: 94,
            zIndex: 45,
          }}
        >
          {clicked && (
            <div
              style={{
                position: 'absolute',
                inset: -10,
                borderRadius: 999,
                border: `3px solid ${DD_PALETTE.cobalt}`,
                transform: `scale(${(1 + ringP * 0.36).toFixed(3)})`,
                opacity: 1 - ringP,
              }}
            />
          )}
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
              background: clicked
                ? `linear-gradient(90deg, ${DD_PALETTE.cobalt} 0%, ${DD_PALETTE.violet} 100%)`
                : DD_PALETTE.ink,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: DD_FONTS.sans,
              fontSize: 31,
              fontWeight: 900,
              boxShadow: '0 24px 56px rgba(15, 23, 42, 0.24)',
            }}
          >
            免费下载 DesktopDance · 免登录直链 →
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 1378,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: DD_FONTS.mono,
            fontSize: 21,
            fontWeight: 800,
            color: DD_PALETTE.muted,
          }}
        >
          github.com/paipiange/desktopdance
        </div>

        <MultiStopCursor
          stops={[
            { x: 820, y: 1480, arriveFrame: 18, departFrame: 48 },
            {
              x: 540,
              y: 1310,
              arriveFrame: 95,
              clickFrame: 96,
              rippleColor: '#FFFFFF',
            },
          ]}
        />
      </AbsoluteFill>

      <CobaltCaptionBar text={DD_SCENES[5].caption} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * FULL 9:16 VERTICAL COMPOSITION (`DesktopDanceZhVerticalFilm`)
 * ========================================================================== */
export const DesktopDanceZhVerticalFilm: React.FC = () => {
  const cutFrames = DD_SCENES.slice(1).map((s) => s.start);
  const clickFrames = [
    DD_SCENES[0].start + 54,
    DD_SCENES[1].start + 68,
    DD_SCENES[1].start + 156,
    DD_SCENES[2].start + 36,
    DD_SCENES[2].start + 112,
    DD_SCENES[2].start + 184,
    DD_SCENES[2].start + 252,
    DD_SCENES[3].start + 26,
    DD_SCENES[3].start + 98,
    DD_SCENES[3].start + 192,
    DD_SCENES[4].start + 160,
    DD_SCENES[5].start + 96,
  ];

  return (
    <AbsoluteFill style={{ width: DD_ZH_WIDTH, height: DD_ZH_HEIGHT, background: DD_PALETTE.bgTop }}>
      <Sequence from={DD_SCENES[0].start} durationInFrames={DD_SCENES[0].frames}>
        <Scene01HookAssemble />
      </Sequence>
      <Sequence from={DD_SCENES[1].start} durationInFrames={DD_SCENES[1].frames}>
        <Scene02BasketballPick />
      </Sequence>
      <Sequence from={DD_SCENES[2].start} durationInFrames={DD_SCENES[2].frames}>
        <Scene03AiPoseGallery />
      </Sequence>
      <Sequence from={DD_SCENES[3].start} durationInFrames={DD_SCENES[3].frames}>
        <Scene04MusicAndSliders />
      </Sequence>
      <Sequence from={DD_SCENES[4].start} durationInFrames={DD_SCENES[4].frames}>
        <Scene05ZeroRiskEsc />
      </Sequence>
      <Sequence from={DD_SCENES[5].start} durationInFrames={DD_SCENES[5].frames}>
        <Scene06CrossPlatformCta totalFrames={DD_SCENES[5].frames} />
      </Sequence>

      {/* Frame-Locked & F0-Pitch-Locked (160-169Hz) Chinese Voiceover Cues */}
      {DD_SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.start + 3} durationInFrames={sc.frames - 3}>
          <Audio src={staticFile(sc.voWav)} volume={1} />
        </Sequence>
      ))}

      {/* Crisp Chapter Whooshes */}
      {cutFrames.map((cf) => (
        <Sequence key={`whoosh-${cf}`} from={Math.max(0, cf - 3)} durationInFrames={40}>
          <Audio src={staticFile('desktopdance-zh-9x16/sfx/evolink_silk_whoosh.mp3')} volume={0.30} />
        </Sequence>
      ))}

      {/* Assemble Launch & Esc Instant Restore Accents */}
      <Sequence from={DD_SCENES[0].start + 55} durationInFrames={54}>
        <Audio src={staticFile('desktopdance-zh-9x16/sfx/evolink_crystalline_resolve.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={DD_SCENES[4].start + 160} durationInFrames={48}>
        <Audio src={staticFile('desktopdance-zh-9x16/sfx/el_cert_lock_v2.mp3')} volume={0.42} />
      </Sequence>

      {/* Tactile Clicks Synced to Exact MultiStopCursor Click Frames */}
      {clickFrames.map((clk) => (
        <Sequence key={`clk-${clk}`} from={clk} durationInFrames={28}>
          <Audio src={staticFile('desktopdance-zh-9x16/sfx/evolink_tactile_click_bloom.mp3')} volume={0.40} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * HIGH-CTR 9:16 VERTICAL COVER (`DesktopDanceZhCover9x16`)
 * ========================================================================== */
export const DesktopDanceZhCover9x16: React.FC = () => {
  const coverSkel = sampleBasketballSkeleton(5.1);

  return (
    <AbsoluteFill
      style={{
        width: DD_ZH_WIDTH,
        height: DD_ZH_HEIGHT,
        background: `linear-gradient(175deg, ${DD_PALETTE.bgTop} 0%, ${DD_PALETTE.bgMid} 54%, ${DD_PALETTE.bgBottom} 100%)`,
        padding: '78px 54px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(37, 99, 235, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.06) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          pointerEvents: 'none',
        }}
      />

      {/* Top Header & Headline */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Img
              src={staticFile('desktopdance-zh-9x16/official/app-icon.png')}
              style={{ width: 62, height: 62, borderRadius: 16, boxShadow: '0 10px 24px rgba(30,43,107,0.25)' }}
            />
            <span
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                background: DD_PALETTE.violet,
                color: '#FFFFFF',
                fontFamily: DD_FONTS.sans,
                fontSize: 19,
                fontWeight: 850,
              }}
            >
              DesktopDance · 拍片哥版
            </span>
          </div>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              background: '#FFFFFF',
              border: `1.5px solid ${DD_PALETTE.hairline}`,
              fontFamily: DD_FONTS.mono,
              fontSize: 17,
              fontWeight: 850,
              color: DD_PALETTE.emerald,
            }}
          >
            Mac + Win 免费开源
          </span>
        </div>

        <div
          style={{
            fontFamily: DD_FONTS.sans,
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.11,
            letterSpacing: '-0.03em',
            color: DD_PALETTE.ink,
            marginBottom: 18,
          }}
        >
          你的桌面图标
          <br />
          <span style={{ color: DD_PALETTE.cobalt }}>会自己打篮球 🏀</span>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {['17 关节动作捕捉', '99 种 AI 姿势秀 + 线稿', '跟随系统音乐', '按 Esc 瞬间归位'].map((tag) => (
            <span
              key={tag}
              style={{
                padding: '9px 18px',
                borderRadius: 999,
                background: '#FFFFFF',
                border: `1.5px solid ${DD_PALETTE.hairline}`,
                fontFamily: DD_FONTS.sans,
                fontSize: 19,
                fontWeight: 820,
                color: DD_PALETTE.ink,
              }}
            >
              ✦ {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Center Hero Stage + Floating AI Pose Line-Art Card */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <DesktopDanceStage
          width={972}
          height={860}
          iconCount={48}
          assembleProgress={1}
          skeletonRow={coverSkel}
          hasBall={true}
          ballIndex={1}
          highlightBallRing={true}
          clipTimeSec={5.1}
          showLabels={false}
          showSkeletonOverlay={true}
          poseBadgeText="🏀 17 关节动捕运球 × 99 组人体线稿"
        />

        {/* Floating AI Pose Line-Art Card Overlay */}
        <div
          style={{
            position: 'absolute',
            right: 24,
            bottom: 26,
            width: 224,
            padding: '14px 14px',
            borderRadius: 24,
            background: 'rgba(255, 255, 255, 0.96)',
            border: '2px solid #C7D2FE',
            boxShadow: '0 22px 48px rgba(0, 0, 0, 0.34)',
            zIndex: 3500,
          }}
        >
          <div style={{ fontFamily: DD_FONTS.mono, fontSize: 13, fontWeight: 850, color: DD_PALETTE.violet, marginBottom: 6 }}>
            AI 姿势秀 · 11/99
          </div>
          <div style={{ height: 210, borderRadius: 14, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Img
              src={staticFile('desktopdance-zh-9x16/poses/pose_10.jpg')}
              style={{ width: '92%', height: '92%', objectFit: 'contain' }}
            />
          </div>
          <div style={{ fontFamily: DD_FONTS.sans, fontSize: 16, fontWeight: 850, color: DD_PALETTE.ink, textAlign: 'center', marginTop: 8 }}>
            站立・单臂上举顶胯
          </div>
        </div>
      </div>

      {/* Bottom Safety Promise + Repo Bar */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            padding: '18px 26px',
            borderRadius: 22,
            background: '#FFFFFF',
            border: `1.5px solid ${DD_PALETTE.hairline}`,
            fontFamily: DD_FONTS.sans,
            fontSize: 22,
            fontWeight: 800,
            color: DD_PALETTE.ink,
          }}
        >
          <span style={{ color: DD_PALETTE.emerald, fontWeight: 900 }}>🔒 零风险独立图层：</span>
          不移动、不改名、不删任何真实文件，按 Esc 一秒回原位
        </div>

        <div
          style={{
            padding: '24px 34px',
            borderRadius: 26,
            background: DD_PALETTE.ink,
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: DD_FONTS.sans, fontSize: 25, fontWeight: 850 }}>
            桌面图标跳舞 · 免安装即开即玩
          </span>
          <span style={{ fontFamily: DD_FONTS.mono, fontSize: 20, color: '#93C5FD', fontWeight: 850 }}>
            paipiange/desktopdance →
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
