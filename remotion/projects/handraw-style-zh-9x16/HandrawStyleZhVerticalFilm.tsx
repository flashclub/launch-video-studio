import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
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
import { WhipPanIn } from '../../shared/ae/Transitions';
import {
  HD_FONTS,
  HD_PALETTE,
  HD_SCENES,
  HD_ZH_HEIGHT,
  HD_ZH_WIDTH,
} from './tokens';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

/* ============================================================================
 * WARM ARCHIVAL SKETCHBOOK STAGE (`#F7F5F0` × `#B74227` Cinnabar Seal)
 * ========================================================================== */
const SketchbookStage: React.FC<{ sceneNo: number }> = ({ sceneNo }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.045) * 24;
  const driftY = Math.cos(frame * 0.036) * 18;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(176deg, #FBF9F5 0%, ${HD_PALETTE.paperBg} 54%, ${HD_PALETTE.paperWarm} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Warm Editorial 1px Sketchbook Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(183, 66, 39, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(183, 66, 39, 0.055) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          backgroundPosition: `0px ${(frame * 0.48).toFixed(1)}px`,
        }}
      />

      {/* Ambient Cinnabar & Sage Wash */}
      {[
        { x: 740, y: 150, r: 340, c: '#F5D0C5' },
        { x: -100, y: 1220, r: 310, c: '#DCE7DC' },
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
            opacity: 0.66,
            filter: 'blur(38px)',
          }}
        />
      ))}

      {/* Authentic Top Brand Header (`brand-lockup-light.svg` + `★ 8.6K Stars`) */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 54,
          right: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 45,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img
            src={staticFile('handraw-style-zh-9x16/official/brand-icon.svg')}
            style={{ width: 46, height: 46 }}
          />
          <span
            style={{
              fontFamily: HD_FONTS.serif,
              fontSize: 27,
              fontWeight: 900,
              color: HD_PALETTE.ink,
              letterSpacing: '0.04em',
            }}
          >
            手绘风
          </span>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: HD_PALETTE.cinnabarSoft,
              border: '1px solid rgba(183,66,39,0.28)',
              color: HD_PALETTE.cinnabar,
              fontFamily: HD_FONTS.mono,
              fontSize: 14,
              fontWeight: 850,
            }}
          >
            ★ 8,595+ Stars
          </span>
        </div>

        <div
          style={{
            padding: '7px 18px',
            borderRadius: 999,
            background: HD_PALETTE.cardWhite,
            border: `1.5px solid ${HD_PALETTE.hairline}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: HD_FONTS.mono,
            fontSize: 15,
            fontWeight: 800,
            color: HD_PALETTE.muted,
          }}
        >
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: HD_PALETTE.cinnabar }} />
          <span>开源可商用</span>
          <span style={{ opacity: 0.55 }}>{`0${sceneNo}/06`}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SYMMETRIC CAPTION BAR
 * ========================================================================== */
const SketchbookCaptionBar: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 18, stiffness: 200 } });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 82,
        left: 46,
        right: 46,
        zIndex: 85,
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
          background: 'rgba(36, 33, 30, 0.93)',
          border: '1.5px solid rgba(255, 253, 249, 0.16)',
          boxShadow: '0 18px 42px rgba(36, 33, 30, 0.24)',
          fontFamily: HD_FONTS.sans,
          fontSize: 23,
          fontWeight: 760,
          lineHeight: 1.38,
          color: '#FFFDF9',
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
 * SCENE 1: VAGUE PROMPT PAIN -> 3-PILLAR NUMBERED DICTIONARY & FORMULA (409f)
 * ========================================================================== */
const Scene01PainToBrandHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camScale = interpolate(frame, [0, 409], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 409], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const countP = interpolate(frame, [30, 96], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });

  // 3-step interactive formula clicks at f=152, f=234, f=312!
  const step1On = frame >= 152;
  const step2On = frame >= 234;
  const step3On = frame >= 312;
  const posterPop = spring({ frame: frame - 312, fps, config: { damping: 15, stiffness: 195 } });

  const stripShift = frame * 1.8;
  const stripImgs = [
    'handraw-style-zh-9x16/official/style-FA-013.webp',
    'handraw-style-zh-9x16/official/style-FB-031.webp',
    'handraw-style-zh-9x16/official/style-FC-004.webp',
    'handraw-style-zh-9x16/official/style-FE-001.webp',
    'handraw-style-zh-9x16/official/layout-SC-021.webp',
    'handraw-style-zh-9x16/official/color-C-01.webp',
  ];

  return (
    <AbsoluteFill>
      <SketchbookStage sceneNo={1} />

      <AbsoluteFill
        style={{
          transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
          transformOrigin: '540px 960px',
        }}
      >
        <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
          <div style={{ fontFamily: HD_FONTS.mono, fontSize: 18, fontWeight: 850, color: HD_PALETTE.cinnabar, marginBottom: 8 }}>
            告别“画得可爱一点、文艺一点”的玄学生图 ✕
          </div>
          <div
            style={{
              fontFamily: HD_FONTS.serif,
              fontSize: 54,
              fontWeight: 900,
              lineHeight: 1.16,
              color: HD_PALETTE.ink,
              wordBreak: 'keep-all',
            }}
          >
            不会描述画风？排不好构图？
            <br />
            <span style={{ color: HD_PALETTE.cinnabar }}>选个编号，直出大师级提示词</span>
          </div>
        </div>

        {/* 3-Pillar Numbered Dictionary Bento (`372 × 170 × 36`) */}
        <div
          style={{
            position: 'absolute',
            top: 308,
            left: 54,
            right: 54,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 16,
          }}
        >
          {[
            { num: Math.round(372 * countP), unit: '种视觉画风', code: 'FA~FI · 001–372', accent: HD_PALETTE.cinnabar },
            { num: Math.round(170 * countP), unit: '种排版图型', code: 'SC / IG / SB / IP / EC', accent: HD_PALETTE.klein },
            { num: Math.round(36 * countP), unit: '种经典单色', code: 'C-01 克莱因蓝~C-36', accent: HD_PALETTE.sage },
          ].map((b, i) => {
            const p = spring({ frame: frame - 12 - i * 8, fps, config: { damping: 16, stiffness: 190 } });
            return (
              <div
                key={b.unit}
                style={{
                  padding: '24px 20px',
                  borderRadius: 28,
                  background: HD_PALETTE.cardWhite,
                  border: `1.5px solid ${HD_PALETTE.hairline}`,
                  boxShadow: '0 18px 44px rgba(36,33,30,0.06)',
                  transform: `translateY(${interpolate(p, [0, 1], [28, 0]).toFixed(1)}px)`,
                  opacity: p,
                }}
              >
                <div
                  style={{
                    fontFamily: HD_FONTS.mono,
                    fontSize: 58,
                    fontWeight: 900,
                    color: b.accent,
                    lineHeight: 1.05,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {b.num}
                </div>
                <div style={{ fontFamily: HD_FONTS.sans, fontSize: 23, fontWeight: 850, color: HD_PALETTE.ink, marginTop: 8 }}>
                  {b.unit}
                </div>
                <div style={{ fontFamily: HD_FONTS.mono, fontSize: 14, color: HD_PALETTE.muted, marginTop: 4 }}>
                  {b.code}
                </div>
              </div>
            );
          })}
        </div>

        {/* Continuous Living Artwork Filmstrip */}
        <div
          style={{
            position: 'absolute',
            top: 524,
            left: 54,
            right: 54,
            height: 256,
            borderRadius: 28,
            background: HD_PALETTE.cardWhite,
            border: `1.5px solid ${HD_PALETTE.hairline}`,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: 16,
              padding: '0 16px',
              transform: `translateX(${(-stripShift % 1160).toFixed(1)}px)`,
            }}
          >
            {[...stripImgs, ...stripImgs, ...stripImgs].map((src, idx) => (
              <div
                key={idx}
                style={{
                  width: 218,
                  height: 218,
                  borderRadius: 18,
                  overflow: 'hidden',
                  border: `1px solid ${HD_PALETTE.hairline}`,
                  flexShrink: 0,
                  background: '#FAF8F4',
                  padding: 6,
                }}
              >
                <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
            ))}
          </div>
        </div>

        {/* Interactive 3-Tuple Formula Assembler Card (`top: 804..1628`) */}
        <div
          style={{
            position: 'absolute',
            top: 804,
            left: 54,
            right: 54,
            height: 822,
            borderRadius: 32,
            background: HD_PALETTE.cardWhite,
            border: `1.5px solid ${HD_PALETTE.hairline}`,
            boxShadow: '0 24px 60px rgba(36,33,30,0.08)',
            padding: '26px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 30, fontWeight: 900, color: HD_PALETTE.ink }}>
                三元编号精准组装 · 点选即出双语提示词
              </div>
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 18, color: HD_PALETTE.muted, marginTop: 4 }}>
                风格编号 + 排版模式 + 经典主题色 → 彻底告别生图抽卡漂移
              </div>
            </div>
            <span
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                background: step3On ? HD_PALETTE.emeraldSoft : HD_PALETTE.cinnabarSoft,
                color: step3On ? HD_PALETTE.emerald : HD_PALETTE.cinnabar,
                fontFamily: HD_FONTS.mono,
                fontSize: 15,
                fontWeight: 850,
              }}
            >
              {step3On ? '✓ 实测出图已生成' : '点选下方编号组装'}
            </span>
          </div>

          {/* Live Prompt Preview + Resulting Real Poster Split (`marginTop` leaves space for absolute pills at top:944!) */}
          <div
            style={{
              marginTop: 122,
              height: 552,
              display: 'grid',
              gridTemplateColumns: '1.1fr 0.9fr',
              gap: 20,
            }}
          >
            <div
              style={{
                padding: '22px 24px',
                borderRadius: 24,
                background: '#FAF7F2',
                border: `1.5px solid ${HD_PALETTE.hairline}`,
                fontFamily: HD_FONTS.mono,
                fontSize: 19,
                lineHeight: 1.56,
                color: HD_PALETTE.ink,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ color: HD_PALETTE.cinnabar, fontWeight: 850, marginBottom: 10 }}>
                  &gt; 主题：秋分 · 昼夜均而寒暑平
                </div>
                <div style={{ opacity: step1On ? 1 : 0.32, marginBottom: 10 }}>
                  <strong>【画风】</strong>#FE-061 (#268) · 当代人文水墨漫画（毛笔枯湿墨线、大面积留白、朱红印章）
                </div>
                <div style={{ opacity: step2On ? 1 : 0.32, marginBottom: 10 }}>
                  <strong>【版式】</strong>AI 海报图文一体模式（书法大字标题与人物意象融合构图）
                </div>
                <div style={{ opacity: step3On ? 1 : 0.32 }}>
                  <strong>【配色】</strong>主色 C-26 柿子橙 + 点缀 C-03 普鲁士蓝
                </div>
              </div>

              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: step3On ? HD_PALETTE.ink : '#EFEAE0',
                  color: step3On ? '#FFFDF9' : HD_PALETTE.muted,
                  fontFamily: HD_FONTS.sans,
                  fontSize: 17,
                  fontWeight: 800,
                  textAlign: 'center',
                }}
              >
                {step3On ? '✓ 中英双语提示词已就绪 · 支持 GPT / MJ / Flux' : '正在依次锁定三元设计参数…'}
              </div>
            </div>

            {/* Real Official `poster-autumn.webp` Output Preview */}
            <div
              style={{
                borderRadius: 24,
                overflow: 'hidden',
                border: `2px solid ${step3On ? HD_PALETTE.cinnabar : HD_PALETTE.hairline}`,
                background: '#F3EFE6',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile('handraw-style-zh-9x16/official/poster-autumn.webp')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: step3On ? 1 : step2On ? 0.45 : 0.18,
                  filter: step3On ? 'none' : 'grayscale(55%) blur(2px)',
                  transform: `scale(${step3On ? interpolate(posterPop, [0, 1], [1.08, 1]).toFixed(3) : '1'})`,
                }}
              />
              {step3On && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 14,
                    left: 14,
                    right: 14,
                    padding: '8px 14px',
                    borderRadius: 12,
                    background: 'rgba(36,33,30,0.86)',
                    color: '#FFFDF9',
                    fontFamily: HD_FONTS.sans,
                    fontSize: 15,
                    fontWeight: 800,
                    textAlign: 'center',
                  }}
                >
                  官方实测出图：#FE-061 × C-26 柿子橙
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Explicit 3-Pill Assembler Row (`centers`: x=232, x=540, x=848, y=976!) */}
        <div
          style={{
            position: 'absolute',
            top: 936,
            left: 86,
            right: 86,
            height: 80,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 16,
            zIndex: 50,
          }}
        >
          {[
            { on: step1On, tag: '① 画风 #FE-061', sub: '当代人文水墨', col: HD_PALETTE.cinnabar },
            { on: step2On, tag: '② 图文一体海报', sub: '书法参与构图', col: HD_PALETTE.ink },
            { on: step3On, tag: '③ 主题色 C-26', sub: '柿子橙 + 普鲁士蓝', col: HD_PALETTE.persimmon },
          ].map((p) => (
            <div
              key={p.tag}
              style={{
                borderRadius: 20,
                background: p.on ? p.col : '#F5F1E8',
                border: `2px solid ${p.on ? p.col : HD_PALETTE.hairline}`,
                color: p.on ? '#FFFDF9' : HD_PALETTE.ink,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: p.on ? '0 12px 26px rgba(36,33,30,0.16)' : 'none',
              }}
            >
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 20, fontWeight: 850 }}>{p.tag}</div>
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 14, opacity: p.on ? 0.9 : 0.65 }}>{p.sub}</div>
            </div>
          ))}
        </div>

        <MultiStopCursor
          stops={[
            { x: 540, y: 650, arriveFrame: 24, departFrame: 118 },
            { x: 232, y: 976, arriveFrame: 151, clickFrame: 152, departFrame: 196, rippleColor: '#FFFFFF' },
            { x: 540, y: 976, arriveFrame: 233, clickFrame: 234, departFrame: 274, rippleColor: '#FFFFFF' },
            { x: 848, y: 976, arriveFrame: 311, clickFrame: 312, rippleColor: '#FFFFFF' },
          ]}
        />
      </AbsoluteFill>

      <SketchbookCaptionBar text={HD_SCENES[0].caption} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 2: 372-STYLE OFFLINE GALLERY + LIVE HEADLESS DEMO (`REQUIRED` WEAPON) (395f)
 * ========================================================================== */
const Scene02GalleryLiveFilter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor switches category tabs at f=92, f=192, f=288 -> 100% synchronous card swap!
  const activeCat = frame < 92 ? 0 : frame < 192 ? 1 : frame < 288 ? 2 : 3;
  const switchFrame = activeCat === 0 ? 0 : activeCat === 1 ? 92 : activeCat === 2 ? 192 : 288;
  const gridPop = spring({ frame: frame - switchFrame, fps, config: { damping: 16, stiffness: 195 } });

  const categories = [
    {
      tab: 'FA 社论幽默 · 40',
      cards: [
        {
          code: '#FA-001',
          author: 'Gemma Correll',
          title: '冷面怪萌日常吐槽',
          trait: '手写呆萌黑线 · 平涂暖红点缀 · 自嘲幽默分镜',
          img: 'handraw-style-zh-9x16/official/style-FA-001.webp',
        },
        {
          code: '#FA-013',
          author: 'Jean Jullien',
          title: '粗黑轮廓现代讽刺',
          trait: '毛刷粗墨轮廓 · 高饱和色块 · 一针见血视觉隐喻',
          img: 'handraw-style-zh-9x16/official/style-FA-013.webp',
        },
        {
          code: '#FA-018',
          author: 'Poorly Drawn Lines',
          title: '极简荒诞冷幽默对话',
          trait: '极简松弛细线 · 低饱和淡彩 · 冷面荒诞留白',
          img: 'handraw-style-zh-9x16/official/style-FA-018.webp',
        },
      ],
    },
    {
      tab: 'FB 经典绘本 · 66',
      cards: [
        {
          code: '#FB-006',
          author: 'Dr. Seuss',
          title: '弯曲奇想童书叙事',
          trait: '夸张流线建筑 · 复古排线阴影 · 奇幻童趣韵律',
          img: 'handraw-style-zh-9x16/official/style-FB-006.webp',
        },
        {
          code: '#FB-031',
          author: '几米 Jimmy Liao',
          title: '温柔水彩诗意绘本',
          trait: '细腻水彩晕染 · 梦幻星空柔光 · 治愈城市童话',
          img: 'handraw-style-zh-9x16/official/style-FB-031.webp',
        },
        {
          code: '#FB-045',
          author: '酒井驹子',
          title: '肌理丙烯炭笔绘本',
          trait: '深色底肌理刮擦 · 炭笔柔和轮廓 · 静谧文学质感',
          img: 'handraw-style-zh-9x16/official/style-FB-045.webp',
        },
      ],
    },
    {
      tab: 'FC 现代平面 · 33',
      cards: [
        {
          code: '#FC-004',
          author: 'Olimpia Zagnoli',
          title: '高饱和几何时尚插画',
          trait: '圆润波普几何 · 无描边大胆撞色 · 杂志封面张力',
          img: 'handraw-style-zh-9x16/official/style-FC-004.webp',
        },
        {
          code: '#FC-006',
          author: 'Noma Bar',
          title: '高反差正负形视觉双关',
          trait: '极简正负形嵌套 · 双重图形隐喻 · 社论封面锐度',
          img: 'handraw-style-zh-9x16/official/style-FC-006.webp',
        },
        {
          code: '#FF-003',
          author: '3D 羊毛毡定格',
          title: '手工毛毡微缩实体肌理',
          trait: '细密绒毛纤维 · 微距柔光景深 · 温暖手作定格感',
          img: 'handraw-style-zh-9x16/official/style-FF-003.webp',
        },
      ],
    },
    {
      tab: 'FE 国风传统 · 68',
      cards: [
        {
          code: '#FE-001',
          author: '卤猫 Oamul',
          title: '温柔手绘人与自然节气',
          trait: '颗粒水彩笔触 · 四季草木光影 · 温暖治愈日常',
          img: 'handraw-style-zh-9x16/official/style-FE-001.webp',
        },
        {
          code: '#FE-002',
          author: 'Tango / 高幼军',
          title: '黑白极简视觉双关漫画',
          trait: '利落黑白单线 · 日常器物脑洞 · 无字妙趣反转',
          img: 'handraw-style-zh-9x16/official/style-FE-002.webp',
        },
        {
          code: '#FE-061',
          author: '当代人文水墨',
          title: '写意枯湿墨线与朱印',
          trait: '宣纸枯湿墨韵 · 书法留白入画 · 东方文人意境',
          img: 'handraw-style-zh-9x16/official/poster-autumn.webp',
        },
      ],
    },
  ];

  const camScale = interpolate(frame, [0, 395], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 395], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <SketchbookStage sceneNo={2} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: HD_FONTS.mono, fontSize: 18, fontWeight: 850, color: HD_PALETTE.cinnabar, marginBottom: 8 }}>
              OFFLINE HTML GALLERY · FA~FI 9 MAJOR CATEGORIES · 372 STYLES
            </div>
            <div style={{ fontFamily: HD_FONTS.serif, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: HD_PALETTE.ink }}>
              372 种手绘与写实画风图鉴
              <br />
              <span style={{ color: HD_PALETTE.cinnabar }}>九大分类秒搜，点开即复制</span>
            </div>
          </div>

          {/* Explicit 4-Tab Category Switcher (`centers`: x=171, 417, 663, 909; y=335!) */}
          <div
            style={{
              position: 'absolute',
              top: 294,
              left: 54,
              right: 54,
              height: 82,
              padding: 8,
              borderRadius: 24,
              background: HD_PALETTE.cardWhite,
              border: `1.5px solid ${HD_PALETTE.hairline}`,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 1fr',
              gap: 10,
              zIndex: 50,
            }}
          >
            {categories.map((cat, idx) => {
              const sel = idx === activeCat;
              return (
                <div
                  key={cat.tab}
                  style={{
                    borderRadius: 16,
                    background: sel ? HD_PALETTE.cinnabar : 'transparent',
                    color: sel ? '#FFFDF9' : HD_PALETTE.ink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: HD_FONTS.sans,
                    fontSize: 20,
                    fontWeight: 850,
                  }}
                >
                  {cat.tab}
                </div>
              );
            })}
          </div>

          {/* Synchronized 3-Card Real Style Showcase (`key={activeCat}`) */}
          <div
            key={`cat-${activeCat}`}
            style={{
              position: 'absolute',
              top: 396,
              left: 54,
              right: 54,
              height: 590,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 16,
              opacity: interpolate(gridPop, [0, 1], [0.85, 1]),
              transform: `translateY(${interpolate(gridPop, [0, 1], [16, 0]).toFixed(1)}px) scale(${interpolate(gridPop, [0, 1], [0.985, 1]).toFixed(3)})`,
            }}
          >
            {categories[activeCat].cards.map((c) => (
              <div
                key={c.code}
                style={{
                  borderRadius: 26,
                  background: HD_PALETTE.cardWhite,
                  border: `1.5px solid ${HD_PALETTE.hairline}`,
                  boxShadow: '0 18px 44px rgba(36,33,30,0.07)',
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    height: 294,
                    borderRadius: 18,
                    overflow: 'hidden',
                    background: '#FAF8F4',
                    border: `1px solid ${HD_PALETTE.hairline}`,
                    padding: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Img src={staticFile(c.img)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ padding: '6px 4px 2px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: HD_FONTS.mono, fontSize: 19, fontWeight: 900, color: HD_PALETTE.cinnabar }}>
                      {c.code}
                    </span>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: HD_PALETTE.cinnabarSoft,
                        color: HD_PALETTE.cinnabar,
                        fontFamily: HD_FONTS.mono,
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      双语特征
                    </span>
                  </div>
                  <div style={{ fontFamily: HD_FONTS.sans, fontSize: 20, fontWeight: 850, color: HD_PALETTE.ink, lineHeight: 1.25 }}>
                    {c.title}
                  </div>
                  <div style={{ fontFamily: HD_FONTS.sans, fontSize: 15, color: HD_PALETTE.muted, fontWeight: 700 }}>
                    参考：{c.author}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      padding: '10px 12px',
                      borderRadius: 14,
                      background: '#FAF7F2',
                      border: `1px solid ${HD_PALETTE.hairline}`,
                      fontFamily: HD_FONTS.sans,
                      fontSize: 14,
                      lineHeight: 1.42,
                      color: HD_PALETTE.ink,
                      fontWeight: 680,
                    }}
                  >
                    {c.trait}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Real Isolated Headless Speed-Ramped Live Demo Window (`live-demo.mp4` REQUIRED by weapon router) */}
          <div
            style={{
              position: 'absolute',
              top: 1008,
              left: 54,
              right: 54,
              height: 618,
              borderRadius: 30,
              overflow: 'hidden',
              background: HD_PALETTE.cardWhite,
              border: `2px solid ${HD_PALETTE.hairline}`,
              boxShadow: '0 26px 64px rgba(36,33,30,0.11)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                height: 52,
                padding: '0 22px',
                background: '#EFEAE0',
                borderBottom: `1px solid ${HD_PALETTE.hairline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444' }} />
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10B981' }} />
              </div>
              <span style={{ fontFamily: HD_FONTS.mono, fontSize: 15, fontWeight: 750, color: HD_PALETTE.ink }}>
                gallery/index.html · 本地离线交互画廊实录
              </span>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: HD_PALETTE.cinnabar,
                  color: '#FFFDF9',
                  fontFamily: HD_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 850,
                }}
              >
                LIVE 实录
              </span>
            </div>
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <Loop durationInFrames={162}>
                <OffthreadVideo
                  src={staticFile('handraw-style-zh-9x16/live-demo.mp4')}
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Loop>
            </div>
          </div>

          <MultiStopCursor
            stops={[
              { x: 171, y: 335, arriveFrame: 12, departFrame: 62 },
              { x: 417, y: 335, arriveFrame: 91, clickFrame: 92, departFrame: 158, rippleColor: '#FFFFFF' },
              { x: 663, y: 335, arriveFrame: 191, clickFrame: 192, departFrame: 254, rippleColor: '#FFFFFF' },
              { x: 909, y: 335, arriveFrame: 287, clickFrame: 288, rippleColor: '#FFFFFF' },
            ]}
          />
        </AbsoluteFill>

        <SketchbookCaptionBar text={HD_SCENES[1].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 3: 170 READY-MADE LAYOUTS + HERO `SC-021` PHOTO-TO-HANDRAW SPLIT (406f)
 * ========================================================================== */
const Scene03LayoutsAndSc021: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor switches across 4 iconic layout patterns at f=94, f=190, f=280!
  const activeLay = frame < 94 ? 0 : frame < 190 ? 1 : frame < 280 ? 2 : 3;
  const switchFrame = activeLay === 0 ? 0 : activeLay === 1 ? 94 : activeLay === 2 ? 190 : 280;
  const cardPop = spring({ frame: frame - switchFrame, fps, config: { damping: 16, stiffness: 195 } });

  const layouts = [
    {
      tab: 'IG 信息图 · 35',
      code: 'IG-001 · 标题金字塔图标信息图',
      desc: '适合知识科普、层级拆解与流程对比，支持“万能海报思维法”把时间轴与手帐便签融为一体。',
      cmd: '图型：IG-001，风格：FA-013，主题：行业核心层级科普',
      img: 'handraw-style-zh-9x16/official/layout-IG-001.webp',
      accent: HD_PALETTE.klein,
    },
    {
      tab: 'SB 漫画分镜 · 68',
      code: 'SB-002 · 四格起承转合条漫',
      desc: '68 种专业漫画分镜（规则四格、对角切割、大格情绪爆发），零绘画基础也能稳定输出剧情条漫。',
      cmd: '图型：SB-002，风格：FD-008，主题：早起晨跑抢最后一份葱油饼',
      img: 'handraw-style-zh-9x16/official/layout-SB-002.webp',
      accent: HD_PALETTE.persimmon,
    },
    {
      tab: 'EC 电商与 IP · 37',
      code: 'EC-001 / IP-001 · 商业主图与 IP 设定集',
      desc: '覆盖 24 种高转化电商单品/卖点拆解图型，以及 13 种品牌吉祥物三视图与周边衍生手册。',
      cmd: '图型：EC-001，主题：极简磨砂保温杯卖点主图',
      img: 'handraw-style-zh-9x16/official/layout-EC-001.webp',
      accent: HD_PALETTE.sage,
    },
    {
      tab: '★ SC-021 双拼转译',
      code: 'SC-021 · 自适应双拼照片转译社媒卡',
      desc: '竖版自动上下 1:1 双拼（上方实拍摄影 × 下方暖象牙纸手绘续绘），内置撕纸裂变、越界破框等 7 大空间语法。',
      cmd: '图型：SC-021（类型 01 视线锚点续绘），垫入林荫道回眸实拍照',
      img: 'handraw-style-zh-9x16/official/layout-SC-021.webp',
      accent: HD_PALETTE.cinnabar,
    },
  ];

  const cur = layouts[activeLay];
  const camScale = interpolate(frame, [0, 406], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 406], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="right">
      <AbsoluteFill>
        <SketchbookStage sceneNo={3} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: HD_FONTS.mono, fontSize: 18, fontWeight: 850, color: cur.accent, marginBottom: 8 }}>
              170 LAYOUT PATTERNS · SOCIAL / INFOGRAPHIC / COMIC / IP / E-COMMERCE
            </div>
            <div style={{ fontFamily: HD_FONTS.serif, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: HD_PALETTE.ink }}>
              170 种专业排版开箱即用
              <br />
              <span style={{ color: cur.accent }}>SC-021 把实拍一键转手绘故事</span>
            </div>
          </div>

          {/* Explicit 4-Tab Layout Bar (`centers`: x=171, 417, 663, 909; y=336!) */}
          <div
            style={{
              position: 'absolute',
              top: 294,
              left: 54,
              right: 54,
              height: 84,
              padding: 8,
              borderRadius: 24,
              background: HD_PALETTE.cardWhite,
              border: `1.5px solid ${HD_PALETTE.hairline}`,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 1fr',
              gap: 10,
              zIndex: 50,
            }}
          >
            {layouts.map((l, idx) => {
              const sel = idx === activeLay;
              return (
                <div
                  key={l.tab}
                  style={{
                    borderRadius: 16,
                    background: sel ? l.accent : 'transparent',
                    color: sel ? '#FFFDF9' : HD_PALETTE.ink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: HD_FONTS.sans,
                    fontSize: 19,
                    fontWeight: 850,
                  }}
                >
                  {l.tab}
                </div>
              );
            })}
          </div>

          {/* Giant Synchronized Layout Artwork + Prompt Inspector */}
          <div
            key={`lay-${activeLay}`}
            style={{
              position: 'absolute',
              top: 400,
              left: 54,
              right: 54,
              height: 1226,
              borderRadius: 34,
              background: HD_PALETTE.cardWhite,
              border: `2px solid ${cur.accent}44`,
              boxShadow: '0 28px 68px rgba(36,33,30,0.09)',
              padding: '26px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: interpolate(cardPop, [0, 1], [0.86, 1]),
              transform: `translateY(${interpolate(cardPop, [0, 1], [18, 0]).toFixed(1)}px) scale(${interpolate(cardPop, [0, 1], [0.986, 1]).toFixed(3)})`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: HD_FONTS.sans, fontSize: 30, fontWeight: 900, color: HD_PALETTE.ink }}>
                {cur.code}
              </span>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: 999,
                  background: `${cur.accent}15`,
                  color: cur.accent,
                  fontFamily: HD_FONTS.mono,
                  fontSize: 16,
                  fontWeight: 850,
                }}
              >
                {activeLay === 3 ? '7 大转译空间语法' : '双语版式模板直出'}
              </span>
            </div>

            <div
              style={{
                height: 856,
                borderRadius: 24,
                overflow: 'hidden',
                background: '#FAF8F4',
                border: `1.5px solid ${HD_PALETTE.hairline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile(cur.img)}
                style={{
                  width: '96%',
                  height: '96%',
                  objectFit: 'contain',
                  transform: `scale(${interpolate(frame - switchFrame, [0, 120], [0.985, 1.03], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }).toFixed(4)})`,
                }}
              />
            </div>

            <div>
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 22, color: HD_PALETTE.ink, lineHeight: 1.45, marginBottom: 14, fontWeight: 680 }}>
                {cur.desc}
              </div>
              <div
                style={{
                  padding: '16px 22px',
                  borderRadius: 18,
                  background: HD_PALETTE.ink,
                  color: '#FFFDF9',
                  fontFamily: HD_FONTS.mono,
                  fontSize: 19,
                  fontWeight: 750,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{`> ${cur.cmd}`}</span>
                <span style={{ color: '#FDBA74', fontWeight: 850 }}>一键复制</span>
              </div>
            </div>
          </div>

          <MultiStopCursor
            stops={[
              { x: 171, y: 336, arriveFrame: 12, departFrame: 62 },
              { x: 417, y: 336, arriveFrame: 93, clickFrame: 94, departFrame: 156, rippleColor: '#FFFFFF' },
              { x: 663, y: 336, arriveFrame: 189, clickFrame: 190, departFrame: 246, rippleColor: '#FFFFFF' },
              { x: 909, y: 336, arriveFrame: 279, clickFrame: 280, rippleColor: '#FFFFFF' },
            ]}
          />
        </AbsoluteFill>

        <SketchbookCaptionBar text={HD_SCENES[2].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 4: 36 CLASSIC MONOCHROME COLORS + PURE-IMAGE ⇄ GRAPHIC-TEXT MODE (427f)
 * ========================================================================== */
const Scene04ColorsAndDualMode: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Color swatch clicks at f=86 and f=172; Graphic-Text Mode toggle click at f=268!
  const activeColIdx = frame < 86 ? 0 : frame < 172 ? 1 : 2;
  const colSwitchF = activeColIdx === 0 ? 0 : activeColIdx === 1 ? 86 : 172;
  const isGraphicText = frame >= 268;
  const modePop = spring({ frame: frame - (isGraphicText ? 268 : 0), fps, config: { damping: 16, stiffness: 195 } });
  const colPop = spring({ frame: frame - colSwitchF, fps, config: { damping: 16, stiffness: 200 } });

  const swatches = [
    { id: 'C-01', name: '克莱因蓝', en: 'Klein Blue', hex: '#002FA7', quote: '纯粹之蓝 · 通向无限', img: 'handraw-style-zh-9x16/official/color-C-01.webp' },
    { id: 'C-10', name: '鼠尾草绿', en: 'Sage Green', hex: '#5F7A61', quote: '柔和的力量 · 让生活回归本真', img: 'handraw-style-zh-9x16/official/color-C-10.webp' },
    { id: 'C-26', name: '柿子橙', en: 'Persimmon Orange', hex: '#D95B26', quote: '温暖的时光 · 总是带来好心情', img: 'handraw-style-zh-9x16/official/color-C-26.webp' },
  ];
  const curCol = swatches[activeColIdx];

  const camScale = interpolate(frame, [0, 427], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 427], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <SketchbookStage sceneNo={4} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: HD_FONTS.mono, fontSize: 18, fontWeight: 850, color: curCol.hex, marginBottom: 8 }}>
              36 CLASSIC MONOCHROME PALETTES · PURE-IMAGE ⇄ GRAPHIC-TEXT DUAL MODE
            </div>
            <div style={{ fontFamily: HD_FONTS.serif, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: HD_PALETTE.ink }}>
              36 种经典单色统领画面
              <br />
              <span style={{ color: curCol.hex }}>纯图与图文海报双模式随心切</span>
            </div>
          </div>

          {/* Upper Card: 36 Classic Monochrome Theme Colors (`top: 294, height: 548`) */}
          <div
            style={{
              position: 'absolute',
              top: 294,
              left: 54,
              right: 54,
              height: 548,
              borderRadius: 32,
              background: HD_PALETTE.cardWhite,
              border: `1.5px solid ${HD_PALETTE.hairline}`,
              boxShadow: '0 22px 54px rgba(36,33,30,0.07)',
              padding: '24px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* Leave 86px top slot for explicit swatch pills (`top: 318..392`) */}
            <div
              style={{
                marginTop: 94,
                height: 396,
                display: 'grid',
                gridTemplateColumns: '230px 1fr',
                gap: 26,
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  height: 396,
                  borderRadius: 22,
                  overflow: 'hidden',
                  background: '#FAF8F4',
                  boxShadow: '0 16px 36px rgba(0,0,0,0.14)',
                  transform: `scale(${interpolate(colPop, [0, 1], [0.94, 1]).toFixed(3)})`,
                }}
              >
                <Img src={staticFile(curCol.img)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: curCol.hex,
                      display: 'inline-block',
                    }}
                  />
                  <span style={{ fontFamily: HD_FONTS.mono, fontSize: 22, fontWeight: 900, color: curCol.hex }}>
                    {`${curCol.id} · ${curCol.en}`}
                  </span>
                </div>
                <div style={{ fontFamily: HD_FONTS.serif, fontSize: 42, fontWeight: 900, color: HD_PALETTE.ink }}>
                  {curCol.name}
                </div>
                <div style={{ fontFamily: HD_FONTS.sans, fontSize: 23, color: HD_PALETTE.muted, fontWeight: 680 }}>
                  “{curCol.quote}”
                </div>
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 16,
                    background: '#FAF7F2',
                    border: `1.5px solid ${curCol.hex}44`,
                    fontFamily: HD_FONTS.mono,
                    fontSize: 18,
                    color: HD_PALETTE.ink,
                  }}
                >
                  {`注入指令 -> 主题色：${curCol.name}（${curCol.en}）`}
                </div>
              </div>
            </div>
          </div>

          {/* Explicit 3-Swatch Selector Row (`centers`: x=232, x=540, x=848, y=354!) */}
          <div
            style={{
              position: 'absolute',
              top: 318,
              left: 86,
              right: 86,
              height: 72,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 16,
              zIndex: 50,
            }}
          >
            {swatches.map((sw, idx) => {
              const sel = idx === activeColIdx;
              return (
                <div
                  key={sw.id}
                  style={{
                    borderRadius: 18,
                    background: sel ? sw.hex : '#F5F1E8',
                    color: sel ? '#FFFFFF' : HD_PALETTE.ink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    fontFamily: HD_FONTS.sans,
                    fontSize: 21,
                    fontWeight: 850,
                    boxShadow: sel ? `0 10px 24px ${sw.hex}44` : 'none',
                  }}
                >
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: sel ? '#FFFFFF' : sw.hex,
                    }}
                  />
                  <span>{`${sw.id} ${sw.name}`}</span>
                </div>
              );
            })}
          </div>

          {/* Lower Card: Dual Mode (`纯图模式` ⇄ `图文一体模式`) (`top: 864, height: 762`) */}
          <div
            style={{
              position: 'absolute',
              top: 864,
              left: 54,
              right: 54,
              height: 762,
              borderRadius: 32,
              background: HD_PALETTE.cardWhite,
              border: `1.5px solid ${HD_PALETTE.hairline}`,
              boxShadow: '0 24px 60px rgba(36,33,30,0.08)',
              padding: '24px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ marginTop: 94, flex: 1, display: 'flex', gap: 20, opacity: interpolate(modePop, [0, 1], [0.85, 1]) }}>
              {!isGraphicText ? (
                <>
                  <div
                    style={{
                      width: 520,
                      height: '100%',
                      borderRadius: 24,
                      overflow: 'hidden',
                      border: `1.5px solid ${HD_PALETTE.hairline}`,
                    }}
                  >
                    <Img
                      src={staticFile('handraw-style-zh-9x16/official/style-FB-031.webp')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
                    <span
                      style={{
                        alignSelf: 'flex-start',
                        padding: '6px 14px',
                        borderRadius: 999,
                        background: '#EEF2FF',
                        color: HD_PALETTE.klein,
                        fontFamily: HD_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 850,
                      }}
                    >
                      PURE-IMAGE MODE
                    </span>
                    <div style={{ fontFamily: HD_FONTS.sans, fontSize: 32, fontWeight: 900, color: HD_PALETTE.ink }}>
                      纯图插画模式
                    </div>
                    <div style={{ fontFamily: HD_FONTS.sans, fontSize: 22, color: HD_PALETTE.muted, lineHeight: 1.5 }}>
                      画面不嵌入任何文字，纯粹靠笔触、水彩肌理与构图呈现故事氛围，适合文章配图与绘本原画。
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      flex: 1.15,
                      height: '100%',
                      borderRadius: 24,
                      overflow: 'hidden',
                      border: `2px solid ${HD_PALETTE.cinnabar}`,
                      background: '#FFFFFF',
                    }}
                  >
                    <Img
                      src={staticFile('handraw-style-zh-9x16/official/graphic-text-duck.webp')}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  <div
                    style={{
                      flex: 0.85,
                      height: '100%',
                      borderRadius: 24,
                      overflow: 'hidden',
                      border: `2px solid ${HD_PALETTE.persimmon}`,
                    }}
                  >
                    <Img
                      src={staticFile('handraw-style-zh-9x16/official/poster-autumn.webp')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Explicit 2-Mode Toggle Bar (`纯图` center x=308, `图文一体` center x=772, y=926!) */}
          <div
            style={{
              position: 'absolute',
              top: 888,
              left: 86,
              right: 86,
              height: 76,
              padding: 6,
              borderRadius: 22,
              background: '#EFEAE0',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
              zIndex: 50,
            }}
          >
            <div
              style={{
                borderRadius: 16,
                background: !isGraphicText ? HD_PALETTE.ink : 'transparent',
                color: !isGraphicText ? '#FFFDF9' : HD_PALETTE.muted,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: HD_FONTS.sans,
                fontSize: 22,
                fontWeight: 850,
              }}
            >
              🖼️ 纯图模式（纯插画表现）
            </div>
            <div
              style={{
                borderRadius: 16,
                background: isGraphicText ? HD_PALETTE.cinnabar : 'transparent',
                color: isGraphicText ? '#FFFDF9' : HD_PALETTE.ink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: HD_FONTS.sans,
                fontSize: 22,
                fontWeight: 850,
                boxShadow: isGraphicText ? '0 10px 24px rgba(183,66,39,0.28)' : 'none',
              }}
            >
              ✍️ 图文模式（书法金句入画）
            </div>
          </div>

          <MultiStopCursor
            stops={[
              { x: 232, y: 354, arriveFrame: 12, departFrame: 56 },
              { x: 540, y: 354, arriveFrame: 85, clickFrame: 86, departFrame: 138, rippleColor: '#FFFFFF' },
              { x: 848, y: 354, arriveFrame: 171, clickFrame: 172, departFrame: 226, rippleColor: '#FFFFFF' },
              { x: 772, y: 926, arriveFrame: 267, clickFrame: 268, rippleColor: '#FFFFFF' },
            ]}
          />
        </AbsoluteFill>

        <SketchbookCaptionBar text={HD_SCENES[3].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 5: AGENT SKILL SUITE — SMART RECOMMEND, COVER METAPHOR & AUTO MD BACKFILL (399f)
 * ========================================================================== */
const Scene05SmartSkillWorkflows: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cmdText = '帮我安装这个 Skill：https://github.com/yang0/handraw-style';
  const typedLen = Math.floor(
    interpolate(frame, [6, 56], [0, cmdText.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // Cursor switches workflow tabs at f=128 and f=256!
  const activeWf = frame < 128 ? 0 : frame < 256 ? 1 : 2;
  const switchF = activeWf === 0 ? 0 : activeWf === 1 ? 128 : 256;
  const wfPop = spring({ frame: frame - switchF, fps, config: { damping: 16, stiffness: 195 } });

  const camScale = interpolate(frame, [0, 399], [0.984, 1.022], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camY = interpolate(frame, [0, 399], [10, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const wfTabs = ['💡 零门槛智能推荐', '🎬 文章/字幕隐喻封面', '📝 长文配图自动回填'];

  return (
    <WhipPanIn dir="right">
      <AbsoluteFill>
        <SketchbookStage sceneNo={5} />

        <AbsoluteFill
          style={{
            transform: `translateY(${camY.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
            transformOrigin: '540px 960px',
          }}
        >
          <div style={{ position: 'absolute', top: 134, left: 54, right: 54 }}>
            <div style={{ fontFamily: HD_FONTS.mono, fontSize: 18, fontWeight: 850, color: HD_PALETTE.cinnabar, marginBottom: 8 }}>
              12 ROUTED SUB-SKILLS · CODEX & CLAUDE READY · MODEL CAPABILITY FALLBACK
            </div>
            <div style={{ fontFamily: HD_FONTS.serif, fontSize: 52, fontWeight: 900, lineHeight: 1.15, color: HD_PALETTE.ink }}>
              一句话装进 Codex 免记编号
              <br />
              <span style={{ color: HD_PALETTE.cinnabar }}>封面设计、长文回填全自动闭环</span>
            </div>
          </div>

          {/* 1-Line Codex Install Prompt Box */}
          <div
            style={{
              position: 'absolute',
              top: 294,
              left: 54,
              right: 54,
              padding: '20px 26px',
              borderRadius: 24,
              background: HD_PALETTE.ink,
              color: '#FFFDF9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 18px 42px rgba(36,33,30,0.14)',
            }}
          >
            <div style={{ fontFamily: HD_FONTS.mono, fontSize: 20, fontWeight: 750 }}>
              <span style={{ color: '#FDBA74' }}>&gt; </span>
              {cmdText.slice(0, typedLen)}
              <span style={{ color: HD_PALETTE.cinnabar, opacity: frame % 14 < 7 ? 1 : 0 }}>|</span>
            </div>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(30, 126, 72, 0.28)',
                color: '#86EFAC',
                fontFamily: HD_FONTS.mono,
                fontSize: 14,
                fontWeight: 850,
                flexShrink: 0,
              }}
            >
              12 子技能已就绪
            </span>
          </div>

          {/* Explicit 3-Tab Agent Workflow Bar (`centers`: x=216, x=540, x=864; y=436!) */}
          <div
            style={{
              position: 'absolute',
              top: 394,
              left: 54,
              right: 54,
              height: 84,
              padding: 8,
              borderRadius: 24,
              background: HD_PALETTE.cardWhite,
              border: `1.5px solid ${HD_PALETTE.hairline}`,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 10,
              zIndex: 50,
            }}
          >
            {wfTabs.map((t, idx) => {
              const sel = idx === activeWf;
              return (
                <div
                  key={t}
                  style={{
                    borderRadius: 16,
                    background: sel ? HD_PALETTE.cinnabar : 'transparent',
                    color: sel ? '#FFFDF9' : HD_PALETTE.ink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: HD_FONTS.sans,
                    fontSize: 21,
                    fontWeight: 850,
                  }}
                >
                  {t}
                </div>
              );
            })}
          </div>

          {/* Synchronized Workflow Execution Stage (`top: 500, height: 1124`) */}
          <div
            key={`wf-${activeWf}`}
            style={{
              position: 'absolute',
              top: 500,
              left: 54,
              right: 54,
              height: 1124,
              borderRadius: 34,
              background: HD_PALETTE.cardWhite,
              border: `2px solid ${HD_PALETTE.hairline}`,
              boxShadow: '0 26px 64px rgba(36,33,30,0.08)',
              padding: '32px 34px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: interpolate(wfPop, [0, 1], [0.86, 1]),
              transform: `translateY(${interpolate(wfPop, [0, 1], [18, 0]).toFixed(1)}px) scale(${interpolate(wfPop, [0, 1], [0.986, 1]).toFixed(3)})`,
            }}
          >
            {activeWf === 0 && (
              <>
                <div>
                  <div style={{ fontFamily: HD_FONTS.mono, fontSize: 17, fontWeight: 850, color: HD_PALETTE.cinnabar, marginBottom: 8 }}>
                    WORKFLOW 01 · DYNAMIC OPEN-LIBRARY AESTHETIC REASONING
                  </div>
                  <div style={{ fontFamily: HD_FONTS.sans, fontSize: 38, fontWeight: 900, color: HD_PALETTE.ink, marginBottom: 20 }}>
                    不输编号，AI 实时匹配最佳画风与主题色
                  </div>

                  <div
                    style={{
                      padding: '20px 24px',
                      borderRadius: 22,
                      background: '#FAF7F2',
                      borderLeft: `5px solid ${HD_PALETTE.cinnabar}`,
                      fontFamily: HD_FONTS.sans,
                      fontSize: 24,
                      fontWeight: 760,
                      color: HD_PALETTE.ink,
                      marginBottom: 22,
                    }}
                  >
                    用户输入：“帮我生成猫咪在窗台晒太阳的治愈插画提示词，你帮我选风格和颜色”
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                    <div style={{ padding: '22px', borderRadius: 24, background: '#FFFDF9', border: `1.5px solid ${HD_PALETTE.hairline}` }}>
                      <div style={{ height: 420, borderRadius: 16, overflow: 'hidden', marginBottom: 16, background: '#FAF8F4', padding: 10 }}>
                        <Img src={staticFile('handraw-style-zh-9x16/official/style-FA-018.webp')} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>
                      <div style={{ fontFamily: HD_FONTS.mono, fontSize: 19, fontWeight: 900, color: HD_PALETTE.cinnabar }}>
                        自动推荐画风 #FA-018
                      </div>
                      <div style={{ fontFamily: HD_FONTS.sans, fontSize: 21, fontWeight: 800, color: HD_PALETTE.ink, marginTop: 4 }}>
                        极简圆头松弛治愈线条
                      </div>
                    </div>

                    <div style={{ padding: '22px', borderRadius: 24, background: '#FFFDF9', border: `1.5px solid ${HD_PALETTE.hairline}` }}>
                      <div style={{ height: 420, borderRadius: 16, overflow: 'hidden', marginBottom: 16, background: '#FAF8F4', padding: 10 }}>
                        <Img src={staticFile('handraw-style-zh-9x16/official/color-C-26.webp')} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>
                      <div style={{ fontFamily: HD_FONTS.mono, fontSize: 19, fontWeight: 900, color: HD_PALETTE.persimmon }}>
                        自动推荐配色 C-26 柿子橙
                      </div>
                      <div style={{ fontFamily: HD_FONTS.sans, fontSize: 21, fontWeight: 800, color: HD_PALETTE.ink, marginTop: 4 }}>
                        烘托午后暖阳慵懒暖意
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '20px 24px',
                    borderRadius: 22,
                    background: HD_PALETTE.ink,
                    color: '#FFFDF9',
                    fontFamily: HD_FONTS.sans,
                    fontSize: 21,
                    fontWeight: 760,
                  }}
                >
                  ✦ 模型能力分层兜底：gpt-image-2 原生特征激发 · Midjourney / Flux 自动附带 4-Grid 参考垫图高保真还原
                </div>
              </>
            )}

            {activeWf === 1 && (
              <>
                <div>
                  <div style={{ fontFamily: HD_FONTS.mono, fontSize: 17, fontWeight: 850, color: HD_PALETTE.klein, marginBottom: 8 }}>
                    WORKFLOW 02 · ARTICLE-COVER-DESIGNER SUB-SKILL
                  </div>
                  <div style={{ fontFamily: HD_FONTS.sans, fontSize: 38, fontWeight: 900, color: HD_PALETTE.ink, marginBottom: 20 }}>
                    丢入全文或 .srt 字幕，先设计视觉隐喻再出封面
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {[
                      { step: 'STEP 01', title: '自动提炼 200 字核心论点与读者画像', desc: '兼容公众号 2.35:1、X 头图 5:2、小红书 3:4 与短视频 9:16 / 16:9 封面' },
                      { step: 'STEP 02', title: '动态注入全库 372 画风 × 36 经典单色', desc: '告别文案与画面两张皮，按文章情绪精准锁定视觉基调' },
                      { step: 'STEP 03', title: '强制注入网感视觉隐喻指令', desc: '“先设计隐喻再出图，主标题明显，小字少或没有小字”——支持复制提示词或回复“全自动出图”' },
                    ].map((s) => (
                      <div
                        key={s.step}
                        style={{
                          padding: '22px 24px',
                          borderRadius: 22,
                          background: '#FAF7F2',
                          border: `1.5px solid ${HD_PALETTE.hairline}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 18,
                        }}
                      >
                        <span
                          style={{
                            padding: '8px 14px',
                            borderRadius: 12,
                            background: HD_PALETTE.klein,
                            color: '#FFFFFF',
                            fontFamily: HD_FONTS.mono,
                            fontSize: 15,
                            fontWeight: 900,
                            flexShrink: 0,
                          }}
                        >
                          {s.step}
                        </span>
                        <div>
                          <div style={{ fontFamily: HD_FONTS.sans, fontSize: 24, fontWeight: 850, color: HD_PALETTE.ink }}>{s.title}</div>
                          <div style={{ fontFamily: HD_FONTS.sans, fontSize: 19, color: HD_PALETTE.muted, marginTop: 4 }}>{s.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    padding: '22px 26px',
                    borderRadius: 22,
                    background: '#EEF2FF',
                    border: `1.5px solid ${HD_PALETTE.klein}44`,
                    fontFamily: HD_FONTS.sans,
                    fontSize: 22,
                    fontWeight: 820,
                    color: HD_PALETTE.klein,
                  }}
                >
                  📸 另有「摄影写真企划模式」：情侣/婚纱/汉服首轮出齐 3 套跨时空方案，回复 A/B/C 直出 8 宫格样片
                </div>
              </>
            )}

            {activeWf === 2 && (
              <>
                <div>
                  <div style={{ fontFamily: HD_FONTS.mono, fontSize: 17, fontWeight: 850, color: HD_PALETTE.emerald, marginBottom: 8 }}>
                    WORKFLOW 03 · ARTICLE-ILLUSTRATION-PLANNER & AUTO BACKFILL
                  </div>
                  <div style={{ fontFamily: HD_FONTS.sans, fontSize: 38, fontWeight: 900, color: HD_PALETTE.ink, marginBottom: 20 }}>
                    长文批量配图规划 · 全篇统一画风自动回填 Markdown
                  </div>

                  <div
                    style={{
                      padding: '24px 26px',
                      borderRadius: 24,
                      background: '#FAF7F2',
                      border: `1.5px solid ${HD_PALETTE.hairline}`,
                      fontFamily: HD_FONTS.mono,
                      fontSize: 20,
                      lineHeight: 1.6,
                      color: HD_PALETTE.ink,
                      marginBottom: 20,
                    }}
                  >
                    <div># 深度长文定稿 (article_illustrated.md)</div>
                    <div style={{ color: HD_PALETTE.emerald, fontWeight: 850, marginTop: 8 }}>
                      ✓ 全局锁定：画风 #FE-001 (卤猫自然手绘) × 主题色 C-10 鼠尾草绿 × 4:3 比例
                    </div>
                    <div style={{ marginTop: 10 }}>├── [锚点 1 · 开篇立意] ![cover](./illustrations/01_intro.webp)</div>
                    <div>├── [锚点 2 · 概念隐喻] ![metaphor](./illustrations/02_core.webp)</div>
                    <div>└── [锚点 3 · 流程收尾] ![summary](./illustrations/03_outro.webp)</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                    {[
                      { src: 'handraw-style-zh-9x16/official/style-FE-001.webp', label: '01_intro · #FE-001 卤猫' },
                      { src: 'handraw-style-zh-9x16/official/color-C-10.webp', label: '02_core · C-10 鼠尾草绿' },
                      { src: 'handraw-style-zh-9x16/official/layout-SC-021.webp', label: '03_outro · 自然手绘叙事' },
                    ].map((item) => (
                      <div
                        key={item.src}
                        style={{
                          padding: 12,
                          borderRadius: 22,
                          background: '#FAF8F4',
                          border: `2px solid ${HD_PALETTE.sage}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                        }}
                      >
                        <div style={{ height: 326, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', padding: 6 }}>
                          <Img src={staticFile(item.src)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div style={{ fontFamily: HD_FONTS.mono, fontSize: 15, fontWeight: 850, color: HD_PALETTE.sage, textAlign: 'center' }}>
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    padding: '20px 24px',
                    borderRadius: 22,
                    background: HD_PALETTE.emeraldSoft,
                    border: '1.5px solid #86EFAC',
                    fontFamily: HD_FONTS.sans,
                    fontSize: 22,
                    fontWeight: 850,
                    color: HD_PALETTE.emerald,
                  }}
                >
                  ✓ 回复“全自动生图”，整套配图批量生成并精准回填至对应段落后
                </div>
              </>
            )}
          </div>

          <MultiStopCursor
            stops={[
              { x: 216, y: 436, arriveFrame: 16, departFrame: 92 },
              { x: 540, y: 436, arriveFrame: 127, clickFrame: 128, departFrame: 220, rippleColor: '#FFFFFF' },
              { x: 864, y: 436, arriveFrame: 255, clickFrame: 256, rippleColor: '#FFFFFF' },
            ]}
          />
        </AbsoluteFill>

        <SketchbookCaptionBar text={HD_SCENES[4].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 6: FREE OPEN-SOURCE & COMMERCIAL-FRIENDLY CTA LOCKUP (246f)
 * ========================================================================== */
const Scene06CtaOpenSource: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const clicked = frame >= 112;
  const ringP = interpolate(frame, [112, 152], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Settle cleanly in final 10 frames (0.33s <= 0.5s QA outro hold limit!)
  const activeF = Math.min(frame, Math.max(1, totalFrames - 10));
  const camScale = interpolate(activeF, [0, Math.max(10, totalFrames - 10)], [0.968, 1.042], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shift = activeF * 4.2;

  const marqueeImgs = [
    'handraw-style-zh-9x16/official/poster-autumn.webp',
    'handraw-style-zh-9x16/official/layout-SC-021.webp',
    'handraw-style-zh-9x16/official/style-FB-031.webp',
    'handraw-style-zh-9x16/official/color-C-01.webp',
    'handraw-style-zh-9x16/official/layout-SB-002.webp',
    'handraw-style-zh-9x16/official/color-C-26.webp',
  ];

  return (
    <AbsoluteFill>
      <SketchbookStage sceneNo={6} />

      {[168, 1438].map((topY, rIdx) => (
        <div
          key={topY}
          style={{
            position: 'absolute',
            top: topY,
            left: -440,
            display: 'flex',
            gap: 20,
            opacity: 0.25,
            transform: `translateX(${((rIdx === 0 ? -shift : shift * 0.86) % 520).toFixed(1)}px)`,
          }}
        >
          {[...marqueeImgs, ...marqueeImgs, ...marqueeImgs].map((src, i) => (
            <div
              key={`${rIdx}-${i}`}
              style={{
                width: 224,
                height: 214,
                borderRadius: 22,
                overflow: 'hidden',
                background: '#FAF8F4',
                border: `1.5px solid ${HD_PALETTE.hairline}`,
                flexShrink: 0,
                padding: 6,
              }}
            >
              <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
          ))}
        </div>
      ))}

      <AbsoluteFill
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: '540px 1315px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 430,
            left: 60,
            right: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Img
            src={staticFile('handraw-style-zh-9x16/official/brand-lockup-light.svg')}
            style={{
              width: 460,
              height: 112,
              objectFit: 'contain',
              transform: `scale(${enter.toFixed(3)})`,
              marginBottom: 24,
            }}
          />

          <div
            style={{
              padding: '9px 24px',
              borderRadius: 999,
              background: HD_PALETTE.cinnabarSoft,
              border: `1.5px solid ${HD_PALETTE.cinnabar}`,
              color: HD_PALETTE.cinnabar,
              fontFamily: HD_FONTS.mono,
              fontSize: 19,
              fontWeight: 850,
              marginBottom: 20,
            }}
          >
            ★ 8,595+ Stars · 免费开源 · 保留署名即可自由商用
          </div>

          <div
            style={{
              fontFamily: HD_FONTS.serif,
              fontSize: 60,
              fontWeight: 900,
              color: HD_PALETTE.ink,
              textAlign: 'center',
              lineHeight: 1.18,
              marginBottom: 28,
            }}
          >
            372 画风 × 170 排版 × 36 单色
            <br />
            你的 AI 专属视觉总监
          </div>

          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div
              style={{
                padding: '22px 24px',
                borderRadius: 24,
                background: HD_PALETTE.cardWhite,
                border: `1.5px solid ${HD_PALETTE.hairline}`,
              }}
            >
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 24, fontWeight: 900, color: HD_PALETTE.ink }}>
                ⚡ Codex / Claude Skill
              </div>
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 18, color: HD_PALETTE.muted, marginTop: 6 }}>
                一句话自动拉取安装，内含 12 个专业创作子技能
              </div>
            </div>
            <div
              style={{
                padding: '22px 24px',
                borderRadius: 24,
                background: HD_PALETTE.cardWhite,
                border: `1.5px solid ${HD_PALETTE.hairline}`,
              }}
            >
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 24, fontWeight: 900, color: HD_PALETTE.ink }}>
                🖼️ 离线速查画廊 + 飞书库
              </div>
              <div style={{ fontFamily: HD_FONTS.sans, fontSize: 18, color: HD_PALETTE.muted, marginTop: 6 }}>
                本地 HTML 秒搜大图，中英双语提示词开箱即用
              </div>
            </div>
          </div>

          <div
            style={{
              width: '100%',
              marginTop: 22,
              padding: '20px 26px',
              borderRadius: 22,
              background: '#FAF7F2',
              border: `1.5px solid ${HD_PALETTE.hairline}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontFamily: HD_FONTS.mono, fontSize: 20, fontWeight: 800, color: HD_PALETTE.ink }}>
              &gt; npx skills add yang0/handraw-style
            </span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                background: HD_PALETTE.emeraldSoft,
                color: HD_PALETTE.emerald,
                fontFamily: HD_FONTS.sans,
                fontSize: 16,
                fontWeight: 850,
              }}
            >
              或把链接发给 Codex / Claude
            </span>
          </div>
        </div>

        {/* Explicit CTA Button (`center` = x:540, y:1315!) */}
        <div
          style={{
            position: 'absolute',
            top: 1268,
            left: 106,
            right: 106,
            height: 94,
            zIndex: 50,
          }}
        >
          {clicked && (
            <div
              style={{
                position: 'absolute',
                inset: -10,
                borderRadius: 999,
                border: `3px solid ${HD_PALETTE.cinnabar}`,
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
              background: clicked ? HD_PALETTE.cinnabar : HD_PALETTE.ink,
              color: '#FFFDF9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: HD_FONTS.sans,
              fontSize: 31,
              fontWeight: 900,
              boxShadow: '0 24px 56px rgba(36,33,30,0.24)',
            }}
          >
            立即免费安装手绘风 Skill →
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 1382,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: HD_FONTS.mono,
            fontSize: 22,
            fontWeight: 850,
            color: HD_PALETTE.muted,
          }}
        >
          github.com/yang0/handraw-style
        </div>

        <MultiStopCursor
          stops={[
            { x: 820, y: 1490, arriveFrame: 20, departFrame: 62 },
            { x: 540, y: 1315, arriveFrame: 111, clickFrame: 112, rippleColor: '#FFFFFF' },
          ]}
        />
      </AbsoluteFill>

      <SketchbookCaptionBar text={HD_SCENES[5].caption} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * FULL 9:16 VERTICAL COMPOSITION (`HandrawStyleZhVerticalFilm`)
 * ========================================================================== */
export const HandrawStyleZhVerticalFilm: React.FC = () => {
  const cutFrames = HD_SCENES.slice(1).map((s) => s.start);
  const clickFrames = [
    HD_SCENES[0].start + 152,
    HD_SCENES[0].start + 234,
    HD_SCENES[0].start + 312,
    HD_SCENES[1].start + 92,
    HD_SCENES[1].start + 192,
    HD_SCENES[1].start + 288,
    HD_SCENES[2].start + 94,
    HD_SCENES[2].start + 190,
    HD_SCENES[2].start + 280,
    HD_SCENES[3].start + 86,
    HD_SCENES[3].start + 172,
    HD_SCENES[3].start + 268,
    HD_SCENES[4].start + 128,
    HD_SCENES[4].start + 256,
    HD_SCENES[5].start + 112,
  ];

  return (
    <AbsoluteFill style={{ width: HD_ZH_WIDTH, height: HD_ZH_HEIGHT, background: HD_PALETTE.paperBg }}>
      <Sequence from={HD_SCENES[0].start} durationInFrames={HD_SCENES[0].frames}>
        <Scene01PainToBrandHook />
      </Sequence>
      <Sequence from={HD_SCENES[1].start} durationInFrames={HD_SCENES[1].frames}>
        <Scene02GalleryLiveFilter />
      </Sequence>
      <Sequence from={HD_SCENES[2].start} durationInFrames={HD_SCENES[2].frames}>
        <Scene03LayoutsAndSc021 />
      </Sequence>
      <Sequence from={HD_SCENES[3].start} durationInFrames={HD_SCENES[3].frames}>
        <Scene04ColorsAndDualMode />
      </Sequence>
      <Sequence from={HD_SCENES[4].start} durationInFrames={HD_SCENES[4].frames}>
        <Scene05SmartSkillWorkflows />
      </Sequence>
      <Sequence from={HD_SCENES[5].start} durationInFrames={HD_SCENES[5].frames}>
        <Scene06CtaOpenSource totalFrames={HD_SCENES[5].frames} />
      </Sequence>

      {/* Frame-Locked & F0-Pitch-Locked (213-225Hz) Chinese Female Editorial Voiceover */}
      {HD_SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.start + 3} durationInFrames={sc.frames - 3}>
          <Audio src={staticFile(sc.voWav)} volume={1} />
        </Sequence>
      ))}

      {/* Chapter Silk Page-Turn Whooshes */}
      {cutFrames.map((cf) => (
        <Sequence key={`whoosh-${cf}`} from={Math.max(0, cf - 3)} durationInFrames={40}>
          <Audio src={staticFile('handraw-style-zh-9x16/sfx/evolink_silk_whoosh.mp3')} volume={0.28} />
        </Sequence>
      ))}

      {/* Poster Reveal & SC-021 Split Highlights */}
      <Sequence from={HD_SCENES[0].start + 312} durationInFrames={54}>
        <Audio src={staticFile('handraw-style-zh-9x16/sfx/evolink_crystalline_resolve.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={HD_SCENES[2].start + 280} durationInFrames={48}>
        <Audio src={staticFile('handraw-style-zh-9x16/sfx/el_cert_lock_v2.mp3')} volume={0.36} />
      </Sequence>

      {/* Tactile Clicks Synced to Exact MultiStopCursor Click Frames */}
      {clickFrames.map((clk) => (
        <Sequence key={`clk-${clk}`} from={clk} durationInFrames={28}>
          <Audio src={staticFile('handraw-style-zh-9x16/sfx/evolink_tactile_click_bloom.mp3')} volume={0.38} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * HIGH-CTR 9:16 VERTICAL COVER (`HandrawStyleZhCover9x16`)
 * ========================================================================== */
export const HandrawStyleZhCover9x16: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: HD_ZH_WIDTH,
        height: HD_ZH_HEIGHT,
        background: `linear-gradient(175deg, #FBF9F5 0%, ${HD_PALETTE.paperBg} 54%, ${HD_PALETTE.paperWarm} 100%)`,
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
            'linear-gradient(to right, rgba(183, 66, 39, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(183, 66, 39, 0.06) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          pointerEvents: 'none',
        }}
      />

      {/* Top Brand Header + Hero Headline */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <Img
            src={staticFile('handraw-style-zh-9x16/official/brand-lockup-light.svg')}
            style={{ width: 268, height: 66, objectFit: 'contain' }}
          />
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              background: HD_PALETTE.cinnabar,
              color: '#FFFDF9',
              fontFamily: HD_FONTS.mono,
              fontSize: 18,
              fontWeight: 850,
            }}
          >
            ★ 8,595+ Stars
          </span>
        </div>

        <div
          style={{
            fontFamily: HD_FONTS.serif,
            fontSize: 80,
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            color: HD_PALETTE.ink,
            marginBottom: 18,
          }}
        >
          选个编号
          <br />
          <span style={{ color: HD_PALETTE.cinnabar }}>直出大师级手绘图</span>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {['372 种手绘与写实画风', '170 种排版图型', '36 种经典单色', '长文自动配图回填'].map((tag) => (
            <span
              key={tag}
              style={{
                padding: '9px 18px',
                borderRadius: 999,
                background: HD_PALETTE.cardWhite,
                border: `1.5px solid ${HD_PALETTE.hairline}`,
                fontFamily: HD_FONTS.sans,
                fontSize: 19,
                fontWeight: 820,
                color: HD_PALETTE.ink,
              }}
            >
              ✦ {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Center Bento Collage of Real Official Artworks (`poster-autumn`, `SC-021`, `C-01`, `SB-002`) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: 920,
          display: 'grid',
          gridTemplateColumns: '1.08fr 0.92fr',
          gap: 18,
        }}
      >
        <div
          style={{
            borderRadius: 32,
            overflow: 'hidden',
            border: `2.5px solid ${HD_PALETTE.cinnabar}`,
            boxShadow: '0 28px 64px rgba(36,33,30,0.16)',
            position: 'relative',
          }}
        >
          <Img
            src={staticFile('handraw-style-zh-9x16/official/poster-autumn.webp')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              right: 16,
              padding: '10px 14px',
              borderRadius: 16,
              background: 'rgba(36,33,30,0.88)',
              color: '#FFFDF9',
              fontFamily: HD_FONTS.mono,
              fontSize: 15,
              fontWeight: 850,
              textAlign: 'center',
            }}
          >
            #FE-061 当代水墨 × C-26 柿子橙
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              flex: 1.04,
              borderRadius: 28,
              overflow: 'hidden',
              border: `2px solid ${HD_PALETTE.hairline}`,
              boxShadow: '0 20px 46px rgba(36,33,30,0.10)',
              position: 'relative',
              background: '#FAF8F4',
              padding: 8,
            }}
          >
            <Img
              src={staticFile('handraw-style-zh-9x16/official/layout-SC-021.webp')}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
            <span
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                padding: '5px 12px',
                borderRadius: 999,
                background: HD_PALETTE.cinnabar,
                color: '#FFFDF9',
                fontFamily: HD_FONTS.mono,
                fontSize: 13,
                fontWeight: 850,
              }}
            >
              SC-021 双拼转译
            </span>
          </div>

          <div style={{ flex: 0.96, display: 'grid', gridTemplateColumns: '0.92fr 1.08fr', gap: 14 }}>
            <div style={{ borderRadius: 24, overflow: 'hidden', border: `1.5px solid ${HD_PALETTE.hairline}`, background: '#FAF8F4' }}>
              <Img
                src={staticFile('handraw-style-zh-9x16/official/color-C-01.webp')}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            <div style={{ borderRadius: 24, overflow: 'hidden', border: `1.5px solid ${HD_PALETTE.hairline}`, background: '#FAF8F4', padding: 6 }}>
              <Img
                src={staticFile('handraw-style-zh-9x16/official/style-FB-031.webp')}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Install & License Strip */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            padding: '18px 26px',
            borderRadius: 22,
            background: HD_PALETTE.cardWhite,
            border: `1.5px solid ${HD_PALETTE.hairline}`,
            fontFamily: HD_FONTS.sans,
            fontSize: 22,
            fontWeight: 800,
            color: HD_PALETTE.ink,
          }}
        >
          <span style={{ color: HD_PALETTE.cinnabar, fontWeight: 900 }}>⚡ Codex / Claude 一键安装：</span>
          支持智能推荐、隐喻封面、8 宫格写真与商业化使用
        </div>

        <div
          style={{
            padding: '24px 34px',
            borderRadius: 26,
            background: HD_PALETTE.ink,
            color: '#FFFDF9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: HD_FONTS.sans, fontSize: 25, fontWeight: 850 }}>
            手绘风格与排版图型提示词库
          </span>
          <span style={{ fontFamily: HD_FONTS.mono, fontSize: 20, color: '#FDBA74', fontWeight: 850 }}>
            yang0/handraw-style →
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
