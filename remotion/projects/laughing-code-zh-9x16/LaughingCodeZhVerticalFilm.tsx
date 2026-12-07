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
  LC_FONTS,
  LC_PALETTE,
  LC_SCENES,
  LC_ZH_HEIGHT,
  LC_ZH_WIDTH,
} from './tokens';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

const MONTHLY_DATA = [
  { m: '1月', count: 0, views: 0 },
  { m: '2月', count: 0, views: 0 },
  { m: '3月', count: 33, views: 2252 },
  { m: '4月', count: 25, views: 8771 },
  { m: '5月', count: 22, views: 1075 },
  { m: '6月', count: 13, views: 735 },
  { m: '7月', count: 9, views: 570 },
  { m: '8月', count: 2, views: 92 },
  { m: '9月', count: 0, views: 0 },
  { m: '10月', count: 1, views: 21 },
  { m: '11月', count: 21, views: 450 },
  { m: '12月', count: 1, views: 39 },
];

/* ============================================================================
 * WARM ARCHIVAL PAPER STAGE (`#F6F4EF` + `#E4DFD4` 1px Swiss Grid + App Bar)
 * ========================================================================== */
const WarmArchivalStage: React.FC<{
  darkEmber?: boolean;
  sceneNo: number;
}> = ({ darkEmber = false, sceneNo }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.045) * 24;
  const driftY = Math.cos(frame * 0.038) * 18;
  const lineCol = darkEmber ? 'rgba(255, 179, 107, 0.06)' : 'rgba(204, 74, 40, 0.06)';

  return (
    <AbsoluteFill
      style={{
        background: darkEmber
          ? 'radial-gradient(ellipse at 65% 22%, #3B1F18 0%, #181720 56%, #0F0F14 100%)'
          : `linear-gradient(175deg, #FAF8F4 0%, ${LC_PALETTE.paperBg} 55%, #EFECE4 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Swiss Editorial 1px Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(to right, ${lineCol} 1px, transparent 1px), linear-gradient(to bottom, ${lineCol} 1px, transparent 1px)`,
          backgroundSize: '88px 88px',
          backgroundPosition: `0px ${(frame * 0.45).toFixed(1)}px`,
        }}
      />

      {/* Warm Terracotta / Amber Ambient Wash */}
      {[
        { x: 760, y: 180, r: 320, c: darkEmber ? '#FF6B3D' : '#F6D5C3', ph: 0 },
        { x: -90, y: 1260, r: 290, c: darkEmber ? '#CC4A28' : '#E8E2D2', ph: 2.1 },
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
            opacity: darkEmber ? 0.24 : 0.65,
            filter: 'blur(36px)',
          }}
        />
      ))}

      {/* Authentic Top App Header (`[X] 年终总结` + `提示词调试 ●`) */}
      <div
        style={{
          position: 'absolute',
          top: 62,
          left: 54,
          right: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 25,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: darkEmber ? '#FFFFFF' : '#17171B',
              color: darkEmber ? '#17171B' : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: LC_FONTS.mono,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            𝕏
          </div>
          <span
            style={{
              fontFamily: LC_FONTS.sans,
              fontSize: 24,
              fontWeight: 850,
              color: darkEmber ? '#F6F4EF' : LC_PALETTE.ink,
            }}
          >
            年终总结
          </span>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: darkEmber ? 'rgba(255,107,61,0.18)' : LC_PALETTE.emeraldBg,
              color: darkEmber ? '#FF956B' : LC_PALETTE.emeraldInk,
              fontFamily: LC_FONTS.mono,
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            /@laughing_code
          </span>
        </div>

        <div
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            background: darkEmber ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
            border: `1.5px solid ${darkEmber ? 'rgba(255,255,255,0.16)' : LC_PALETTE.hairline}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: LC_FONTS.sans,
            fontSize: 16,
            fontWeight: 760,
            color: darkEmber ? '#E5E7EB' : LC_PALETTE.ink,
          }}
        >
          <span>提示词调试</span>
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#22924E' }} />
          <span style={{ fontFamily: LC_FONTS.mono, opacity: 0.55, marginLeft: 4 }}>{`0${sceneNo}/07`}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SYMMETRIC CAPTION BAR
 * ========================================================================== */
const ArchivalCaptionBar: React.FC<{ text: string; darkEmber?: boolean }> = ({
  text,
  darkEmber = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 18, stiffness: 200 } });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 84,
        left: 50,
        right: 50,
        zIndex: 75,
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
          background: darkEmber ? 'rgba(255, 248, 240, 0.94)' : 'rgba(23, 23, 27, 0.90)',
          border: darkEmber ? '1.5px solid #FF956B' : '1.5px solid rgba(255,255,255,0.15)',
          boxShadow: '0 18px 42px rgba(0,0,0,0.22)',
          fontFamily: LC_FONTS.sans,
          fontSize: 24,
          fontWeight: 760,
          lineHeight: 1.38,
          color: darkEmber ? '#17171B' : '#FFFFFF',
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
 * SCENE 1: AUTHENTIC HOMEPAGE INPUT -> 1-CLICK CRAWL & LLM PIPELINE (200f)
 * ========================================================================== */
const Scene01InputHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const typedTarget = 'https://x.com/laughing_code';
  const charCount = Math.floor(
    interpolate(frame, [8, 50], [0, typedTarget.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const clicked = frame >= 64;
  const stageScale = interpolate(frame, [0, 200], [0.972, 1.036], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stageY = interpolate(frame, [0, 200], [16, -18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tokenProgress = interpolate(frame, [66, 194], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const streamedTokens = Math.round(8417 * tokenProgress);

  const logs = [
    { at: 68, badge: 'CACHE HIT', text: '命中本地推文缓存：回溯 164 条记录，锁定 127 条 2026 年度动态' },
    { at: 102, badge: 'ANALYTICS', text: '统计 47 个活跃日、14,005 次浏览与 1–12 月热力脉搏' },
    { at: 136, badge: 'AUTO/GPT-6', text: '按 prompts/system.md (3,283 字) 生成毒舌长文与 SSR 病毒战报卡' },
    { at: 166, badge: 'SSR READY', text: `流式输出完成：${streamedTokens.toLocaleString()} tokens · 即将揭晓年度精神状态 →` },
  ];

  return (
    <AbsoluteFill>
      <WarmArchivalStage sceneNo={1} />

      <AbsoluteFill
        style={{
          transform: `translateY(${stageY.toFixed(1)}px) scale(${stageScale.toFixed(4)})`,
          transformOrigin: '540px 634px',
        }}
      >

      {/* Top System Status Strip (`ui-home-input.png` 1:1) */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 54,
          right: 54,
          padding: '14px 22px',
          borderRadius: 20,
          background: '#FFFFFF',
          border: `1.5px solid ${LC_PALETTE.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          {['X 数据源: scraper-tech', '模型: auto/gpt-6', '提示词: 3283 字'].map((p) => (
            <span
              key={p}
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                background: LC_PALETTE.emeraldBg,
                color: LC_PALETTE.emeraldInk,
                fontFamily: LC_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              {p}
            </span>
          ))}
        </div>
        <span style={{ fontFamily: LC_FONTS.mono, fontSize: 15, fontWeight: 800, color: LC_PALETTE.terracotta }}>
          prompts/system.md
        </span>
      </div>

      {/* Main Input Card (`ui-home-input.png` faithful) */}
      <div
        style={{
          position: 'absolute',
          top: 222,
          left: 54,
          right: 54,
          height: 505,
          borderRadius: 32,
          background: '#FFFFFF',
          border: `1.5px solid ${LC_PALETTE.hairline}`,
          boxShadow: '0 24px 60px rgba(23, 23, 27, 0.06)',
          padding: '38px 36px',
        }}
      >
        <div
          style={{
            fontFamily: LC_FONTS.mono,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: '0.06em',
            color: LC_PALETTE.terracotta,
            marginBottom: 14,
          }}
        >
          X ANNUAL ARCHIVE & REVIEW
        </div>
        <div
          style={{
            fontFamily: LC_FONTS.sans,
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.18,
            color: LC_PALETTE.ink,
            marginBottom: 16,
            wordBreak: 'keep-all',
          }}
        >
          输入你的 X 主页链接
          <br />
          生成专属年终总结
        </div>
        <div
          style={{
            fontFamily: LC_FONTS.sans,
            fontSize: 22,
            color: LC_PALETTE.muted,
            lineHeight: 1.45,
          }}
        >
          自动回溯全年公开推文、统计月度节奏与高光时刻，按自定义毒舌提示词生成年度人格战报。
        </div>
      </div>

      {/* Explicit Absolute Input + Button Row (Button geometric center = x:856, y:634!) */}
      <div
        style={{
          position: 'absolute',
          top: 594,
          left: 90,
          right: 90,
          height: 80,
          display: 'flex',
          gap: 14,
          zIndex: 30,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 80,
            borderRadius: 20,
            background: '#FAF9F6',
            border: `2px solid ${clicked ? LC_PALETTE.terracotta : '#D6D1C4'}`,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            fontFamily: LC_FONTS.mono,
            fontSize: 24,
            fontWeight: 700,
            color: LC_PALETTE.ink,
          }}
        >
          {typedTarget.slice(0, charCount)}
          <span style={{ color: LC_PALETTE.terracotta, opacity: frame % 14 < 7 ? 1 : 0 }}>|</span>
        </div>

        {/* Clickable CTA Button: x spans [722..990] -> center x=856, y=634 */}
        <div
          style={{
            width: 268,
            height: 80,
            borderRadius: 20,
            background: clicked ? '#A8381B' : LC_PALETTE.terracotta,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: LC_FONTS.sans,
            fontSize: 25,
            fontWeight: 850,
            boxShadow: '0 14px 32px rgba(204, 74, 40, 0.30)',
          }}
        >
          {clicked ? '⚡ 正在生成战报...' : '生成年终总结'}
        </div>
      </div>

      {/* Live Pipeline Execution Logs (`job.logs`) + Streaming Progress Meter */}
      <div
        style={{
          position: 'absolute',
          top: 748,
          left: 54,
          right: 54,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {clicked && (
          <div
            style={{
              height: 8,
              borderRadius: 999,
              background: '#E6E1D6',
              overflow: 'hidden',
              marginBottom: 2,
            }}
          >
            <div
              style={{
                width: `${Math.max(8, tokenProgress * 100).toFixed(1)}%`,
                height: '100%',
                borderRadius: 999,
                background: `linear-gradient(90deg, ${LC_PALETTE.terracotta} 0%, #FF7849 100%)`,
              }}
            />
          </div>
        )}
        {logs.map((lg) => {
          const p = spring({
            frame: frame - lg.at,
            fps,
            config: { damping: 16, stiffness: 205 },
          });
          if (frame < lg.at - 2) return null;
          return (
            <div
              key={lg.badge}
              style={{
                padding: '16px 22px',
                borderRadius: 20,
                background: '#FFFFFF',
                border: `1.5px solid ${LC_PALETTE.hairline}`,
                boxShadow: '0 12px 28px rgba(23,23,27,0.05)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [22, 0]).toFixed(1)}px)`,
              }}
            >
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: '#EAF6EE',
                  color: '#22924E',
                  fontFamily: LC_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                ✓ {lg.badge}
              </span>
              <span style={{ fontFamily: LC_FONTS.sans, fontSize: 21, fontWeight: 740, color: LC_PALETTE.ink }}>
                {lg.text}
              </span>
            </div>
          );
        })}
      </div>

      {/* Authentic `最近生成记录` Card (`laughing_code` & `yetone`) */}
      <div
        style={{
          position: 'absolute',
          top: 1218,
          left: 54,
          right: 54,
          padding: '24px 30px',
          borderRadius: 28,
          background: '#FFFFFF',
          border: `1.5px solid ${LC_PALETTE.hairline}`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <span style={{ fontFamily: LC_FONTS.sans, fontSize: 25, fontWeight: 850, color: LC_PALETTE.ink }}>
            最近生成记录
          </span>
          <span style={{ fontFamily: LC_FONTS.sans, fontSize: 19, fontWeight: 760, color: LC_PALETTE.terracotta }}>
            本地秒开缓存
          </span>
        </div>
        {[
          {
            av: 'laughing-code-zh-9x16/official/avatar-laughing-code.jpg',
            name: 'laughing code @laughing_code',
            sub: '2026 · ZH · 「月球造梦产品经理」 · 127 posts',
            hi: true,
          },
          {
            av: 'laughing-code-zh-9x16/official/avatar-yetone.jpg',
            name: 'yetone @yetone',
            sub: '2026 · ZH · 「凌晨造物永动机」 · 1026 posts',
            hi: false,
          },
        ].map((row) => (
          <div
            key={row.name}
            style={{
              padding: '16px 20px',
              borderRadius: 20,
              background: row.hi ? '#FAF6F2' : LC_PALETTE.paperWarm,
              border: row.hi ? `1.5px solid ${LC_PALETTE.terracotta}66` : '1px solid rgba(0,0,0,0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Img
                src={staticFile(row.av)}
                style={{ width: 54, height: 54, borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 22, fontWeight: 820, color: LC_PALETTE.ink }}>
                  {row.name}
                </div>
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: LC_PALETTE.muted, marginTop: 2 }}>
                  {row.sub}
                </div>
              </div>
            </div>
            <span
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                background: LC_PALETTE.emeraldBg,
                color: LC_PALETTE.emeraldInk,
                fontFamily: LC_FONTS.sans,
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              已完成
            </span>
          </div>
        ))}
      </div>

      {/* Exact Button-Centered Continuous Cursor */}
      <MultiStopCursor
        stops={[
          { x: 430, y: 634, arriveFrame: 12, departFrame: 42 },
          {
            x: 856,
            y: 634,
            arriveFrame: 63,
            clickFrame: 64,
            rippleColor: '#FFFFFF',
          },
        ]}
      />
      </AbsoluteFill>

      <ArchivalCaptionBar text={LC_SCENES[0].caption} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 2: SSR VIRAL BATTLE CARD UNVEIL (`月球造梦产品经理`) (275f)
 * ========================================================================== */
const Scene02SsrCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const countP = interpolate(frame, [18, 68], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });

  const stats = [
    { label: '全年公开动态', val: `${Math.round(127 * countP)}`, sub: '原创 22 · 活跃 47 天', accent: false },
    { label: '累计获赞', val: `${Math.round(148 * countP)}`, sub: '原创均赞 3', accent: false },
    { label: '累计浏览', val: `${(1.4 * countP).toFixed(1)}万`, sub: '14,005 · 收藏 23', accent: false },
    { label: '凌晨发帖率', val: `${Math.round(2 * countP)}%`, sub: '巅峰: 3 月 (33 条)', accent: true },
  ];

  const floatMoonY = Math.sin(frame * 0.07) * 9;
  const ssrZoom = interpolate(frame, [0, 275], [0.965, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <WarmArchivalStage darkEmber sceneNo={2} />

        {/* Authentic Dark-Ember SSR Viral Battle Card (`01-hero.png` & `battle-poster.svg` 1:1) */}
        <div
          style={{
            position: 'absolute',
            top: 146,
            left: 48,
            right: 48,
            padding: '38px 36px',
            borderRadius: 38,
            background: 'linear-gradient(145deg, #16161F 0%, #1F1B24 55%, #351E18 100%)',
            border: '2px solid rgba(255, 149, 107, 0.36)',
            boxShadow: '0 40px 100px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.12)',
            transform: `translateY(${interpolate(cardEnter, [0, 1], [54, 0]).toFixed(1)}px) scale(${(
              interpolate(cardEnter, [0, 1], [0.94, 1]) * ssrZoom
            ).toFixed(4)})`,
            opacity: cardEnter,
          }}
        >
          {/* Floating Transparent 3D Moon-in-Browser Emblem */}
          <Img
            src={staticFile('laughing-code-zh-9x16/official/moon-browser-emblem.png')}
            style={{
              position: 'absolute',
              top: -26,
              right: -12,
              width: 228,
              height: 228,
              objectFit: 'contain',
              transform: `translateY(${floatMoonY.toFixed(1)}px) rotate(${(Math.sin(frame * 0.04) * 3).toFixed(1)}deg)`,
              filter: 'drop-shadow(0 18px 36px rgba(255,107,61,0.35))',
              pointerEvents: 'none',
            }}
          />

          {/* Profile Header Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24 }}>
            <Img
              src={staticFile('laughing-code-zh-9x16/official/avatar-laughing-code.jpg')}
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                border: '3px solid #FF8A5B',
                objectFit: 'cover',
              }}
            />
            <div>
              <div style={{ fontFamily: LC_FONTS.sans, fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>
                laughing code
              </div>
              <div style={{ fontFamily: LC_FONTS.mono, fontSize: 19, color: '#B4B0BE', marginTop: 4 }}>
                @laughing_code · 169 粉丝 · Indie Hacker
              </div>
            </div>
          </div>

          {/* SSR Tier Pill */}
          <div
            style={{
              display: 'inline-block',
              padding: '8px 22px',
              borderRadius: 999,
              background: 'rgba(255, 107, 61, 0.16)',
              border: '1.5px solid rgba(255, 149, 107, 0.55)',
              color: '#FFA07A',
              fontFamily: LC_FONTS.sans,
              fontSize: 20,
              fontWeight: 850,
              marginBottom: 18,
            }}
          >
            ✦ SSR · 独立开发永动机
          </div>

          <div
            style={{
              fontFamily: LC_FONTS.mono,
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: '#FF7849',
              marginBottom: 10,
            }}
          >
            2026 X 年度精神状态鉴定
          </div>

          <div
            style={{
              fontFamily: LC_FONTS.sans,
              fontSize: 74,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
              marginBottom: 22,
            }}
          >
            月球造梦产品经理
          </div>

          {/* Sharp Roast Quote */}
          <div
            style={{
              padding: '22px 26px',
              borderRadius: 24,
              background: 'rgba(255,255,255,0.055)',
              borderLeft: '5px solid #FF6B3D',
              fontFamily: LC_FONTS.sans,
              fontSize: 26,
              fontWeight: 680,
              lineHeight: 1.48,
              color: '#F3EFE8',
              marginBottom: 22,
              wordBreak: 'keep-all',
            }}
          >
            “别人花 23 亿美元造 Sphere，你花几晚搬月亮进浏览器；然后发现用户不买月亮，只想解决自己的痛点。”
          </div>

          {/* 3 Keyword Chips */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 26 }}>
            {['月球特效出圈', 'PMF重度依赖', '浏览器插件永动机'].map((kw, i) => {
              const kp = spring({ frame: frame - 16 - i * 6, fps, config: { damping: 15, stiffness: 200 } });
              return (
                <span
                  key={kw}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    color: '#E5E2EC',
                    fontFamily: LC_FONTS.sans,
                    fontSize: 20,
                    fontWeight: 760,
                    transform: `scale(${kp.toFixed(3)})`,
                    opacity: kp,
                  }}
                >
                  {kw}
                </span>
              );
            })}
          </div>

          {/* 2x2 Bento Stat Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            {stats.map((st) => (
              <div
                key={st.label}
                style={{
                  padding: '22px 24px',
                  borderRadius: 24,
                  background: 'rgba(255,255,255,0.045)',
                  border: '1px solid rgba(255,255,255,0.11)',
                }}
              >
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 19, color: '#9E9AA8', fontWeight: 700 }}>
                  {st.label}
                </div>
                <div
                  style={{
                    fontFamily: LC_FONTS.mono,
                    fontSize: 54,
                    fontWeight: 900,
                    color: st.accent ? '#FF8A5B' : '#FFFFFF',
                    margin: '6px 0 4px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {st.val}
                </div>
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: '#FF956B', fontWeight: 700 }}>
                  {st.sub}
                </div>
              </div>
            ))}
          </div>

          {/* 1-12 Monthly Pulse Heatmap Inside Battle Card */}
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 24,
              background: 'rgba(0,0,0,0.28)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: '#A19DAE', fontWeight: 700 }}>
                1–12 月输出热力脉搏
              </span>
              <span style={{ fontFamily: LC_FONTS.sans, fontSize: 17, color: '#FFB36B', fontWeight: 760 }}>
                🤝 @TTrimoreau：年度互动冠军搭子
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 8, alignItems: 'end', height: 90 }}>
              {MONTHLY_DATA.map((d, idx) => {
                const barGrow = spring({
                  frame: frame - 28 - idx * 3,
                  fps,
                  config: { damping: 15, stiffness: 190 },
                });
                const hPx = Math.max(8, Math.round((d.count / 33) * 74 * barGrow));
                return (
                  <div key={d.m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: '100%',
                        height: hPx,
                        borderRadius: 7,
                        background:
                          d.count > 0
                            ? 'linear-gradient(180deg, #FF8759 0%, #CC4A28 100%)'
                            : 'rgba(255,255,255,0.10)',
                      }}
                    />
                    <span style={{ fontFamily: LC_FONTS.mono, fontSize: 14, color: '#8E8A9B' }}>{idx + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <ArchivalCaptionBar text={LC_SCENES[1].caption} darkEmber />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 3: ANNUAL DATA OVERVIEW, 20:00 PEAK MYTH-BUSTER & LIVE DEMO (238f)
 * ========================================================================== */
const Scene03DataPulse: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor inspects March (idx 2) -> April (idx 3) -> November (idx 10)
  const focusMonthIdx = frame < 68 ? 2 : frame < 138 ? 3 : 10;
  const focusSummaries: Record<number, { title: string; detail: string }> = {
    2: { title: '3 月巅峰 · 33 条动态 (原创 7)', detail: '2,252 次浏览 · 50+ 次迭代死磕粒子超空间跃迁' },
    3: { title: '4 月出圈 · 25 条动态 (8,771 浏览)', detail: '单条浏览器月球特效揽下 6,610 浏览 + @threejs 转发' },
    10: { title: '11 月转型 · 21 条动态 (业务协作)', detail: '主动向 @omo_usagi 挖掘并递交 5 个精准潜在客户线索' },
  };

  return (
    <WhipPanIn dir="right">
      <AbsoluteFill>
        <WarmArchivalStage sceneNo={3} />

        <div style={{ position: 'absolute', top: 138, left: 54, right: 54 }}>
          <div
            style={{
              fontFamily: LC_FONTS.sans,
              fontSize: 58,
              fontWeight: 900,
              lineHeight: 1.15,
              color: LC_PALETTE.ink,
            }}
          >
            年度数据与作息罪证
            <br />
            <span style={{ color: LC_PALETTE.terracotta }}>晚 8 点才是你的第二职业</span>
          </div>
        </div>

        {/* Interactive Monthly Rhythm Card (`ui-data-overview.png` faithful) */}
        <div
          style={{
            position: 'absolute',
            top: 304,
            left: 54,
            right: 54,
            height: 550,
            borderRadius: 32,
            background: '#FFFFFF',
            border: `1.5px solid ${LC_PALETTE.hairline}`,
            boxShadow: '0 22px 54px rgba(23,23,27,0.06)',
            padding: '28px 30px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontFamily: LC_FONTS.sans, fontSize: 26, fontWeight: 850, color: LC_PALETTE.ink }}>
              月度发文节奏 (活跃 47 天)
            </span>
            <span
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                background: '#FDF1EC',
                color: LC_PALETTE.terracotta,
                fontFamily: LC_FONTS.mono,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              Asia/Shanghai
            </span>
          </div>

          {/* 12 Capsule Pillars (x=84..996 -> 76px per column!) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gap: 12,
              height: 248,
              alignItems: 'end',
              marginBottom: 22,
            }}
          >
            {MONTHLY_DATA.map((d, idx) => {
              const grow = spring({ frame: frame - idx * 2, fps, config: { damping: 16, stiffness: 190 } });
              const isFocus = idx === focusMonthIdx;
              const fillPct = Math.max(6, Math.round((d.count / 33) * 100 * grow));
              return (
                <div key={d.m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontFamily: LC_FONTS.mono,
                      fontSize: 17,
                      fontWeight: 800,
                      color: isFocus ? LC_PALETTE.terracotta : LC_PALETTE.muted,
                    }}
                  >
                    {d.count}
                  </span>
                  <div
                    style={{
                      width: 44,
                      height: 176,
                      borderRadius: 16,
                      background: LC_PALETTE.paperWarm,
                      border: isFocus ? `2.5px solid ${LC_PALETTE.terracotta}` : '1px solid transparent',
                      display: 'flex',
                      alignItems: 'flex-end',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: `${d.count === 0 ? 0 : fillPct}%`,
                        borderRadius: 13,
                        background: isFocus ? '#FF5A2C' : LC_PALETTE.terracotta,
                      }}
                    />
                  </div>
                  <span style={{ fontFamily: LC_FONTS.sans, fontSize: 16, fontWeight: 760, color: LC_PALETTE.muted }}>
                    {d.m}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Dynamic Selected Month Inspector Banner */}
          <div
            style={{
              padding: '18px 22px',
              borderRadius: 20,
              background: '#FAF6F2',
              border: `1.5px solid ${LC_PALETTE.terracotta}55`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontFamily: LC_FONTS.sans, fontSize: 23, fontWeight: 850, color: LC_PALETTE.terracotta }}>
                {focusSummaries[focusMonthIdx].title}
              </div>
              <div style={{ fontFamily: LC_FONTS.sans, fontSize: 19, color: LC_PALETTE.ink, marginTop: 4 }}>
                {focusSummaries[focusMonthIdx].detail}
              </div>
            </div>
          </div>
        </div>

        {/* Schedule Myth-Buster Banner (`20:00–21:00 高峰 vs 2% 凌晨`) */}
        <div
          style={{
            position: 'absolute',
            top: 878,
            left: 54,
            right: 54,
            padding: '22px 28px',
            borderRadius: 26,
            background: '#17171B',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: LC_FONTS.mono, fontSize: 16, color: '#FF956B', fontWeight: 800 }}>
              🌙 作息反常识铁证
            </div>
            <div style={{ fontFamily: LC_FONTS.sans, fontSize: 25, fontWeight: 850, marginTop: 4 }}>
              发帖最高峰 20:00–21:00 (15 条) · 凌晨仅 2%
            </div>
          </div>
          <div
            style={{
              padding: '10px 18px',
              borderRadius: 16,
              background: 'rgba(255,107,61,0.2)',
              color: '#FFB36B',
              fontFamily: LC_FONTS.sans,
              fontSize: 19,
              fontWeight: 800,
            }}
          >
            非熬夜型 Hacker
          </div>
        </div>

        {/* Real Headless Speed-Ramped Live Demo Window (`live-demo.mp4` <= 110f active / clean framing) */}
        <div
          style={{
            position: 'absolute',
            top: 1026,
            left: 54,
            right: 54,
            height: 615,
            borderRadius: 30,
            overflow: 'hidden',
            background: '#FFFFFF',
            border: `2px solid ${LC_PALETTE.hairline}`,
            boxShadow: '0 26px 64px rgba(23,23,27,0.10)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              height: 52,
              padding: '0 22px',
              background: LC_PALETTE.paperWarm,
              borderBottom: `1px solid ${LC_PALETTE.hairline}`,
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
            <span style={{ fontFamily: LC_FONTS.mono, fontSize: 16, fontWeight: 700, color: LC_PALETTE.ink }}>
              http://127.0.0.1:3023/@laughing_code
            </span>
            <span
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                background: LC_PALETTE.terracotta,
                color: '#FFFFFF',
                fontFamily: LC_FONTS.mono,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              LIVE 实录
            </span>
          </div>
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <Loop durationInFrames={110}>
              <OffthreadVideo
                src={staticFile('laughing-code-zh-9x16/live-demo.mp4')}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Loop>
          </div>
        </div>

        {/* Continuous Cursor Clicking 3月 -> 4月 -> 11月 Pillars */}
        <MultiStopCursor
          stops={[
            { x: 274, y: 540, arriveFrame: 8, departFrame: 44 },
            {
              x: 350,
              y: 548,
              arriveFrame: 67,
              clickFrame: 68,
              departFrame: 108,
              rippleColor: LC_PALETTE.terracotta,
            },
            {
              x: 882,
              y: 556,
              arriveFrame: 137,
              clickFrame: 138,
              rippleColor: LC_PALETTE.terracotta,
            },
          ]}
        />

        <ArchivalCaptionBar text={LC_SCENES[2].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 4: INTERACTIVE 4-SEASON INDIE EVOLUTION SWITCHER (286f)
 * (100% SYNCHRONIZED TAB + FULL PAGE CONTENT TRANSITIONS!)
 * ========================================================================== */
const Scene04FourActs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor clicks Tab 1 (4月月球反差) at frame 76, Tab 2 (5-12月产品脑接管) at frame 168!
  const activeAct = frame < 76 ? 0 : frame < 168 ? 1 : 2;
  const actSwitchFrame = activeAct === 0 ? 0 : activeAct === 1 ? 76 : 168;
  const cardPop = spring({
    frame: frame - actSwitchFrame,
    fps,
    config: { damping: 16, stiffness: 195 },
  });
  const actDriftScale = interpolate(frame - actSwitchFrame, [0, 130], [0.98, 1.035], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const tabDefs = [
    { pill: '第一幕 · 3月炫技', sub: '33 条动态巅峰', color: '#17171B' },
    { pill: '第二幕 · 4月月球出圈', sub: '占全年 47% 浏览', color: LC_PALETTE.terracotta },
    { pill: '三四幕 · 产品脑接管', sub: '1.9 万用户与转化', color: '#22924E' },
  ];

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <WarmArchivalStage sceneNo={4} />

        <div style={{ position: 'absolute', top: 138, left: 54, right: 54 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '6px 16px',
              borderRadius: 999,
              background: '#FDF1EC',
              color: LC_PALETTE.terracotta,
              fontFamily: LC_FONTS.mono,
              fontSize: 16,
              fontWeight: 800,
              marginBottom: 10,
            }}
          >
            📈 2026 四季折腾主线 · 进化三部曲
          </div>
          <div
            style={{
              fontFamily: LC_FONTS.sans,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.16,
              color: LC_PALETTE.ink,
              wordBreak: 'keep-all',
            }}
          >
            从「跟宇宙争审美」
            <br />
            到<span style={{ color: tabDefs[activeAct].color }}>「替用户真解决问题」</span>
          </div>
        </div>

        {/* 3 Interactive Act Tabs (explicit centers: x=216, x=540, x=864, y=396!) */}
        <div
          style={{
            position: 'absolute',
            top: 348,
            left: 54,
            right: 54,
            height: 96,
            padding: 8,
            borderRadius: 26,
            background: '#FFFFFF',
            border: `1.5px solid ${LC_PALETTE.hairline}`,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 10,
          }}
        >
          {tabDefs.map((t, idx) => {
            const act = idx === activeAct;
            return (
              <div
                key={t.pill}
                style={{
                  borderRadius: 18,
                  background: act ? t.color : 'transparent',
                  color: act ? '#FFFFFF' : LC_PALETTE.ink,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 21, fontWeight: 850 }}>{t.pill}</div>
                <div style={{ fontFamily: LC_FONTS.mono, fontSize: 14, opacity: act ? 0.9 : 0.6, marginTop: 2 }}>
                  {t.sub}
                </div>
              </div>
            );
          })}
        </div>

        {/* Synchronized Act Story Card — 100% Swaps Content on Every Cursor Click! */}
        <div
          key={`act-panel-${activeAct}`}
          style={{
            position: 'absolute',
            top: 472,
            left: 54,
            right: 54,
            height: 1155,
            borderRadius: 36,
            background: '#FFFFFF',
            border: `2px solid ${tabDefs[activeAct].color}44`,
            boxShadow: '0 30px 76px rgba(23,23,27,0.08)',
            padding: '38px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translateY(${interpolate(cardPop, [0, 1], [36, 0]).toFixed(1)}px) scale(${(
              interpolate(cardPop, [0, 1], [0.95, 1]) * actDriftScale
            ).toFixed(4)})`,
            opacity: cardPop,
          }}
        >
          {activeAct === 0 && (
            <>
              <div>
                <div style={{ fontFamily: LC_FONTS.mono, fontSize: 18, fontWeight: 800, color: '#6E6B65', marginBottom: 10 }}>
                  ACT 01 · MARCH 2026 · CREATIVE CODER 兴奋期
                </div>
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 44, fontWeight: 900, color: LC_PALETTE.ink, marginBottom: 24 }}>
                  50+ 次调参死磕粒子跃迁
                </div>
                <div
                  style={{
                    padding: '26px 28px',
                    borderRadius: 24,
                    background: LC_PALETTE.paperWarm,
                    borderLeft: `5px solid ${LC_PALETTE.ink}`,
                    fontFamily: LC_FONTS.mono,
                    fontSize: 24,
                    lineHeight: 1.5,
                    color: LC_PALETTE.ink,
                    marginBottom: 26,
                  }}
                >
                  “After 50+ iterations, I think I finally nailed that hyperspace jump into a dead stop.”
                </div>
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 26, lineHeight: 1.55, color: '#333338', fontWeight: 650, marginBottom: 26 }}>
                  别人写代码是为了完成需求，你写代码像在跟宇宙争夺审美解释权；同月作为 MuleRun 早期创作者已实现多次提现。
                </div>

                {/* Authentic March Creative-Coder Sprint Milestones */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { tag: '03.11', title: '粒子超空间急停动效', desc: '连续 50+ 次物理曲线调参，只为捏出急停顿挫感' },
                    { tag: '03.19', title: 'MuleRun 早期创作者提现', desc: '在 AI Agent 市场跑通首批商业变现闭环' },
                    { tag: '03.28', title: '浏览器视觉实验密集连发', desc: '单月轰出 33 条动态，创下 2026 全年输出最高峰' },
                  ].map((item) => (
                    <div
                      key={item.tag}
                      style={{
                        padding: '18px 22px',
                        borderRadius: 20,
                        background: '#FAF8F4',
                        border: `1px solid ${LC_PALETTE.hairline}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                      }}
                    >
                      <span
                        style={{
                          padding: '6px 14px',
                          borderRadius: 999,
                          background: '#17171B',
                          color: '#FFFFFF',
                          fontFamily: LC_FONTS.mono,
                          fontSize: 15,
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {item.tag}
                      </span>
                      <div>
                        <div style={{ fontFamily: LC_FONTS.sans, fontSize: 22, fontWeight: 850, color: LC_PALETTE.ink }}>
                          {item.title}
                        </div>
                        <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: LC_PALETTE.muted, marginTop: 2 }}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                <div style={{ padding: '24px', borderRadius: 24, background: '#FAF8F4', border: `1.5px solid ${LC_PALETTE.hairline}` }}>
                  <div style={{ fontFamily: LC_FONTS.sans, fontSize: 19, color: LC_PALETTE.muted }}>3 月公开记录</div>
                  <div style={{ fontFamily: LC_FONTS.mono, fontSize: 52, fontWeight: 900, color: LC_PALETTE.ink, marginTop: 6 }}>33 条</div>
                  <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: LC_PALETTE.terracotta }}>全年最高产月份</div>
                </div>
                <div style={{ padding: '24px', borderRadius: 24, background: '#FAF8F4', border: `1.5px solid ${LC_PALETTE.hairline}` }}>
                  <div style={{ fontFamily: LC_FONTS.sans, fontSize: 19, color: LC_PALETTE.muted }}>粒子调参迭代</div>
                  <div style={{ fontFamily: LC_FONTS.mono, fontSize: 52, fontWeight: 900, color: LC_PALETTE.ink, marginTop: 6 }}>50+ 次</div>
                  <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: LC_PALETTE.terracotta }}>超空间急停动效</div>
                </div>
              </div>
            </>
          )}

          {activeAct === 1 && (
            <>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: LC_FONTS.mono, fontSize: 18, fontWeight: 800, color: LC_PALETTE.terracotta, marginBottom: 10 }}>
                      ACT 02 · APRIL 7–24 · 年度最大反差现场
                    </div>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 44, fontWeight: 900, color: LC_PALETTE.ink, marginBottom: 18 }}>
                      月球特效爆火 vs 插件冷清
                    </div>
                  </div>
                  <Img
                    src={staticFile('laughing-code-zh-9x16/official/moon-browser-emblem.png')}
                    style={{ width: 136, height: 136, objectFit: 'contain', marginTop: -12 }}
                  />
                </div>

                <div
                  style={{
                    padding: '22px 26px',
                    borderRadius: 24,
                    background: '#17171B',
                    color: '#FFFFFF',
                    fontFamily: LC_FONTS.mono,
                    fontSize: 21,
                    lineHeight: 1.48,
                    marginBottom: 22,
                  }}
                >
                  “Vegas spent $2.3B to build the Sphere. I spent a few nights, a cup of coffee, and a 13-inch laptop to bring it to the browser.”
                </div>

                {/* Stark Split Comparison */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 22 }}>
                  <div style={{ padding: '22px', borderRadius: 24, background: '#FDF1EC', border: `2px solid ${LC_PALETTE.terracotta}` }}>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 21, fontWeight: 850, color: LC_PALETTE.terracotta }}>
                      🌕 浏览器月球特效
                    </div>
                    <div style={{ fontFamily: LC_FONTS.mono, fontSize: 44, fontWeight: 900, color: LC_PALETTE.ink, margin: '8px 0 4px' }}>
                      6,610 浏览
                    </div>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: '#474540', fontWeight: 700 }}>
                      71 赞 · 21 收藏 · @threejs 转发
                    </div>
                  </div>
                  <div style={{ padding: '22px', borderRadius: 24, background: '#F4F3EF', border: `1.5px solid ${LC_PALETTE.hairline}` }}>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 21, fontWeight: 850, color: LC_PALETTE.muted }}>
                      🔌 API 统计浏览器插件
                    </div>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 38, fontWeight: 900, color: '#52525B', margin: '12px 0 6px' }}>
                      几乎无人问津
                    </div>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: LC_PALETTE.muted }}>
                      看月亮的人多，掏钱的人少
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '22px 26px',
                  borderRadius: 22,
                  background: LC_PALETTE.paperWarm,
                  borderLeft: `5px solid ${LC_PALETTE.terracotta}`,
                }}
              >
                <div style={{ fontFamily: LC_FONTS.mono, fontSize: 16, fontWeight: 800, color: LC_PALETTE.terracotta }}>
                  4 月 24 日 · 贴在显示器上的年度顿悟
                </div>
                <div style={{ fontFamily: LC_FONTS.mono, fontSize: 22, fontWeight: 800, color: LC_PALETTE.ink, marginTop: 6 }}>
                  “Nobody cares about what you built. They only care about their own problems.”
                </div>
              </div>
            </>
          )}

          {activeAct === 2 && (
            <>
              <div>
                <div style={{ fontFamily: LC_FONTS.mono, fontSize: 18, fontWeight: 800, color: LC_PALETTE.emeraldInk, marginBottom: 10 }}>
                  ACT 03 & 04 · MAY–DEC · 产品经营脑全面接管
                </div>
                <div style={{ fontFamily: LC_FONTS.sans, fontSize: 44, fontWeight: 900, color: LC_PALETTE.ink, marginBottom: 22 }}>
                  真实安装、留存与付费转化
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 24 }}>
                  {[
                    { k: 'ChatGPT 导出插件', v: '19,000', u: '积累真实用户' },
                    { k: '零推广自然增长', v: '20+/天', u: '每日自然安装' },
                    { k: '新用户高级版', v: '50%', u: '主动开启试用' },
                  ].map((m) => (
                    <div
                      key={m.k}
                      style={{
                        padding: '22px 16px',
                        borderRadius: 24,
                        background: LC_PALETTE.emeraldBg,
                        border: '1.5px solid rgba(34,146,78,0.28)',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontFamily: LC_FONTS.sans, fontSize: 17, fontWeight: 760, color: '#166534' }}>{m.k}</div>
                      <div style={{ fontFamily: LC_FONTS.mono, fontSize: 40, fontWeight: 900, color: LC_PALETTE.ink, margin: '8px 0 4px' }}>
                        {m.v}
                      </div>
                      <div style={{ fontFamily: LC_FONTS.sans, fontSize: 16, fontWeight: 760, color: LC_PALETTE.emeraldInk }}>{m.u}</div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    padding: '22px 26px',
                    borderRadius: 24,
                    background: LC_PALETTE.paperWarm,
                    borderLeft: '5px solid #22924E',
                    fontFamily: LC_FONTS.mono,
                    fontSize: 23,
                    fontWeight: 800,
                    color: LC_PALETTE.ink,
                    marginBottom: 24,
                  }}
                >
                  “Nothing makes me happier than receiving an order.”
                </div>

                {/* Authentic May–Dec Product PM Matrix */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { badge: '19K USERS', title: 'ChatGPT 导出插件长尾复利', desc: '零推广靠搜索与口碑实现每日 20+ 自然安装' },
                    { badge: '50% TRIAL', title: '工具痛点直击真实付费意愿', desc: '半数新用户主动开启高级版试用，订单正反馈拉满' },
                    { badge: 'B2B LEADS', title: '11 月主动出击挖掘客户线索', desc: '向 @omo_usagi 递交 5 个潜在客户，转向真实业务协作' },
                  ].map((row) => (
                    <div
                      key={row.badge}
                      style={{
                        padding: '17px 22px',
                        borderRadius: 20,
                        background: '#F6FBF7',
                        border: '1px solid rgba(34,146,78,0.22)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                      }}
                    >
                      <span
                        style={{
                          padding: '6px 12px',
                          borderRadius: 999,
                          background: LC_PALETTE.emeraldBg,
                          color: LC_PALETTE.emeraldInk,
                          fontFamily: LC_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {row.badge}
                      </span>
                      <div>
                        <div style={{ fontFamily: LC_FONTS.sans, fontSize: 21, fontWeight: 850, color: LC_PALETTE.ink }}>
                          {row.title}
                        </div>
                        <div style={{ fontFamily: LC_FONTS.sans, fontSize: 18, color: '#4B5563', marginTop: 2 }}>
                          {row.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 22,
                  background: '#17171B',
                  color: '#FFFFFF',
                  fontFamily: LC_FONTS.sans,
                  fontSize: 21,
                  lineHeight: 1.45,
                }}
              >
                <span style={{ color: '#FFB36B', fontWeight: 850 }}>12 月 2 日本性难移彩蛋：</span>
                嫌 agy 底部不显示当前目录路径，当晚直接搓了个状态栏插件（“遇到小问题 → 直接开个新项目”）。
              </div>
            </>
          )}
        </div>

        {/* Continuous Bezier Cursor Clicking Across All 3 Season Tabs */}
        <MultiStopCursor
          stops={[
            { x: 216, y: 396, arriveFrame: 8, departFrame: 50 },
            {
              x: 540,
              y: 396,
              arriveFrame: 75,
              clickFrame: 76,
              departFrame: 140,
              rippleColor: LC_PALETTE.terracotta,
            },
            {
              x: 864,
              y: 396,
              arriveFrame: 167,
              clickFrame: 168,
              rippleColor: '#22924E',
            },
          ]}
        />

        <ArchivalCaptionBar text={LC_SCENES[3].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 5: CYBER BESTIES NETWORK & 2027 CURSOR PROPHECY (224f)
 * ========================================================================== */
const Scene05BestiesProphecy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const besties = [
    { handle: '@TTrimoreau', count: '4 次互动', role: '年度互动冠军 · 主动递作品顺手送网站介绍视频的友好搭子', top: true },
    { handle: '@nhrdev', count: '3 次互动', role: '技术之外也能聊生活的同行 · 提醒你不要只顾着写代码', top: false },
    { handle: '@omo_usagi', count: '2 次互动', role: '11 月主动递上 5 个潜在客户线索 · 升级为真实业务协作', top: true },
    { handle: '@MotherlyDaisy · @tibo_maker', count: '各 2 次', role: '独立开发者生态时间线上的熟悉交集', top: false },
  ];

  const stampPop = spring({
    frame: frame - 84,
    fps,
    config: { damping: 13, stiffness: 220 },
  });
  const prophecyZoom = interpolate(frame, [0, 224], [0.97, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="right">
      <AbsoluteFill>
        <WarmArchivalStage sceneNo={5} />

        {/* Top Card: Cyber Besties Network (`🤝 年度赛博搭子鉴赏`) */}
        <div
          style={{
            position: 'absolute',
            top: 140,
            left: 54,
            right: 54,
            padding: '30px 32px',
            borderRadius: 34,
            background: '#FFFFFF',
            border: `1.5px solid ${LC_PALETTE.hairline}`,
            boxShadow: '0 22px 54px rgba(23,23,27,0.06)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div style={{ fontFamily: LC_FONTS.sans, fontSize: 36, fontWeight: 900, color: LC_PALETTE.ink }}>
              🤝 年度赛博搭子鉴赏
            </div>
            <span
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                background: '#FDF1EC',
                color: LC_PALETTE.terracotta,
                fontFamily: LC_FONTS.sans,
                fontSize: 17,
                fontWeight: 850,
              }}
            >
              赛博工具人兼免费调研顾问
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {besties.map((b, idx) => {
              const p = spring({ frame: frame - 6 - idx * 8, fps, config: { damping: 16, stiffness: 195 } });
              return (
                <div
                  key={b.handle}
                  style={{
                    padding: '18px 22px',
                    borderRadius: 22,
                    background: b.top ? '#FAF6F2' : LC_PALETTE.paperWarm,
                    border: b.top ? `1.5px solid ${LC_PALETTE.terracotta}55` : '1px solid rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    transform: `translateX(${interpolate(p, [0, 1], [-46, 0]).toFixed(1)}px)`,
                    opacity: p,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: LC_FONTS.mono, fontSize: 23, fontWeight: 850, color: LC_PALETTE.ink }}>
                      {b.handle}
                    </div>
                    <div style={{ fontFamily: LC_FONTS.sans, fontSize: 19, color: '#4B4843', marginTop: 4 }}>
                      {b.role}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      background: '#FFFFFF',
                      border: `1px solid ${LC_PALETTE.hairline}`,
                      fontFamily: LC_FONTS.mono,
                      fontSize: 16,
                      fontWeight: 800,
                      color: LC_PALETTE.terracotta,
                      flexShrink: 0,
                    }}
                  >
                    {b.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Card: `🔮 2027 精神状态预言` */}
        <div
          style={{
            position: 'absolute',
            top: 954,
            left: 54,
            right: 54,
            height: 676,
            padding: '38px 36px',
            borderRadius: 36,
            background: 'linear-gradient(150deg, #17171F 0%, #2B1914 100%)',
            border: '2px solid rgba(255, 149, 107, 0.42)',
            boxShadow: '0 32px 84px rgba(23,23,27,0.24)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `scale(${prophecyZoom.toFixed(4)})`,
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span
                style={{
                  padding: '8px 20px',
                  borderRadius: 999,
                  background: 'rgba(255,107,61,0.2)',
                  border: '1px solid rgba(255,149,107,0.5)',
                  color: '#FFB36B',
                  fontFamily: LC_FONTS.mono,
                  fontSize: 17,
                  fontWeight: 850,
                }}
              >
                🔮 2027 精神状态预言
              </span>
              {frame >= 84 && (
                <span
                  style={{
                    padding: '6px 16px',
                    borderRadius: 10,
                    border: '2px solid #FF6B3D',
                    color: '#FF8A5B',
                    fontFamily: LC_FONTS.mono,
                    fontSize: 16,
                    fontWeight: 900,
                    transform: `scale(${interpolate(stampPop, [0, 1], [1.6, 1]).toFixed(3)}) rotate(-4deg)`,
                    opacity: stampPop,
                  }}
                >
                  ODDLY ACCURATE ✓
                </span>
              )}
            </div>

            <div style={{ fontFamily: LC_FONTS.sans, fontSize: 28, lineHeight: 1.52, color: '#D6D2DF', marginBottom: 26 }}>
              你会越来越少问「这个技术能不能实现」，越来越多问「有没有人愿意持续付费」。
            </div>

            <div
              style={{
                padding: '28px 30px',
                borderRadius: 26,
                background: 'rgba(255,255,255,0.06)',
                borderLeft: '6px solid #FF6B3D',
                fontFamily: LC_FONTS.sans,
                fontSize: 36,
                fontWeight: 900,
                lineHeight: 1.38,
                color: '#FFFFFF',
                wordBreak: 'keep-all',
              }}
            >
              “你终于学会不是什么需求都亲自写代码解决——
              <span style={{ color: '#FFB36B' }}>但前提是，先忍住打开 Cursor 的手。</span>”
            </div>
          </div>

          <div style={{ fontFamily: LC_FONTS.mono, fontSize: 17, color: '#9E9AA8', display: 'flex', justifyContent: 'space-between' }}>
            <span>MODEL: group/auto-gpt-6 · 8,417 TOKENS</span>
            <span>GENERATED IN 61.1s</span>
          </div>
        </div>

        <ArchivalCaptionBar text={LC_SCENES[4].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 6: HOT-RELOAD `prompts/system.md` & 1-CLICK X RELAY SHARE (206f)
 * ========================================================================== */
const Scene06PromptAndShare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const downloadedPoster = frame >= 54;
  const clickedShareX = frame >= 122;
  const posterToast = spring({ frame: frame - 54, fps, config: { damping: 14, stiffness: 220 } });
  const xRelayPop = spring({ frame: frame - 122, fps, config: { damping: 15, stiffness: 210 } });
  const s6Scale = interpolate(frame, [0, 206], [0.972, 1.042], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s6ShiftY = interpolate(frame, [0, 206], [18, -22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const relayProgress = interpolate(frame, [124, 198], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <WhipPanIn dir="left">
      <AbsoluteFill>
        <WarmArchivalStage sceneNo={6} />

        <AbsoluteFill
          style={{
            transform: `translateY(${s6ShiftY.toFixed(1)}px) scale(${s6Scale.toFixed(4)})`,
            transformOrigin: '540px 836px',
          }}
        >

        {/* Top Card: `系统提示词调试` (`ui-prompt-modal.png` faithful) */}
        <div
          style={{
            position: 'absolute',
            top: 140,
            left: 54,
            right: 54,
            padding: '28px 32px',
            borderRadius: 32,
            background: '#FFFFFF',
            border: `1.5px solid ${LC_PALETTE.hairline}`,
            boxShadow: '0 22px 54px rgba(23,23,27,0.06)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: LC_FONTS.sans, fontSize: 34, fontWeight: 900, color: LC_PALETTE.ink }}>
                系统提示词热加载调试
              </div>
              <div style={{ fontFamily: LC_FONTS.mono, fontSize: 17, color: LC_PALETTE.muted, marginTop: 4 }}>
                直接读写 prompts/system.md · 保存即热生效并可一键重跑当前用户
              </div>
            </div>
            <span
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                background: LC_PALETTE.emeraldBg,
                color: LC_PALETTE.emeraldInk,
                fontFamily: LC_FONTS.mono,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              已保存 3283 字
            </span>
          </div>

          <div
            style={{
              padding: '20px 24px',
              borderRadius: 22,
              background: '#FAF7F2',
              border: `1.5px solid ${LC_PALETTE.terracotta}44`,
              fontFamily: LC_FONTS.mono,
              fontSize: 19,
              lineHeight: 1.52,
              color: '#27272A',
            }}
          >
            {`\`\`\`viral-card\n{\n  "archetype": "月球造梦产品经理",\n  "badge": "SSR · 独立开发永动机",\n  "roast": "毒舌锐评/反差暴击判词 (≤60字)",\n  "shareTweet": "预填 @TTrimoreau @nhrdev 接力推文"\n}\n\`\`\``}
          </div>
        </div>

        {/* Bottom Card: `一键晒出你的年度战报（点名搭子接力）` (`ui-share-and-overview.png` 1:1) */}
        <div
          style={{
            position: 'absolute',
            top: 664,
            left: 54,
            right: 54,
            height: 966,
            padding: '32px 34px',
            borderRadius: 34,
            background: '#FFFFFF',
            border: `1.5px solid ${LC_PALETTE.hairline}`,
            boxShadow: '0 26px 64px rgba(23,23,27,0.08)',
          }}
        >
          <div style={{ fontFamily: LC_FONTS.sans, fontSize: 36, fontWeight: 900, color: LC_PALETTE.ink, marginBottom: 8 }}>
            一键晒出年度战报 · 点名搭子接力
          </div>
          <div style={{ fontFamily: LC_FONTS.sans, fontSize: 20, color: LC_PALETTE.muted }}>
            1. 下载高清战报图 PNG → 2. 点击「一键发推」粘贴海报直接触发好友接力
          </div>

          {/* Pre-filled 138-char Viral Tweet Box */}
          <div
            style={{
              marginTop: 150,
              padding: '24px 26px',
              borderRadius: 24,
              background: clickedShareX ? '#FFF9F5' : LC_PALETTE.paperWarm,
              border: `2px solid ${clickedShareX ? LC_PALETTE.terracotta : LC_PALETTE.hairline}`,
              fontFamily: LC_FONTS.sans,
              fontSize: 24,
              lineHeight: 1.52,
              color: LC_PALETTE.ink,
            }}
          >
            我的 X 2026 人格鉴定：<strong style={{ color: LC_PALETTE.terracotta }}>月球造梦产品经理 🌕</strong>{' '}
            一条月球特效推文拿下 6,610 次浏览、21 次收藏，但我真正的执念居然是 PMF！
            <span style={{ color: '#0284C7', fontWeight: 800 }}> @TTrimoreau @nhrdev </span>
            你们的年度人格是什么？
          </div>

          {/* Exported Battle Poster Preview Card (`battle-poster.svg`) */}
          <div
            style={{
              marginTop: 22,
              height: 360,
              borderRadius: 24,
              overflow: 'hidden',
              border: `2px solid ${downloadedPoster ? LC_PALETTE.emeraldInk : LC_PALETTE.hairline}`,
              boxShadow: downloadedPoster ? '0 20px 48px rgba(34,146,78,0.18)' : 'none',
              position: 'relative',
              background: '#111116',
            }}
          >
            <Img
              src={staticFile('laughing-code-zh-9x16/official/battle-poster.svg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${interpolate(frame, [0, 206], [0.98, 1.06]).toFixed(4)})`,
              }}
            />
            {downloadedPoster && (
              <div
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: LC_PALETTE.emeraldInk,
                  color: '#FFFFFF',
                  fontFamily: LC_FONTS.sans,
                  fontSize: 18,
                  fontWeight: 850,
                  transform: `scale(${posterToast.toFixed(3)})`,
                }}
              >
                ✓ 1200×630 高清战报 PNG 已就绪
              </div>
            )}
            {clickedShareX && (
              <div
                style={{
                  position: 'absolute',
                  left: 18,
                  right: 18,
                  bottom: 16,
                  padding: '14px 20px',
                  borderRadius: 20,
                  background: 'rgba(23, 23, 27, 0.94)',
                  border: '1.5px solid #FF8A5B',
                  color: '#FFFFFF',
                  transform: `translateY(${interpolate(xRelayPop, [0, 1], [28, 0]).toFixed(1)}px) scale(${xRelayPop.toFixed(3)})`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontFamily: LC_FONTS.sans, fontSize: 18, fontWeight: 850, color: '#FFB36B' }}>
                    𝕏 已唤起 x.com/intent/tweet · 点名 @TTrimoreau @nhrdev
                  </span>
                  <span style={{ fontFamily: LC_FONTS.mono, fontSize: 15, color: '#A1A1AA' }}>
                    {`${Math.round(138 * relayProgress)}/138 字`}
                  </span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.max(12, relayProgress * 100).toFixed(1)}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: 'linear-gradient(90deg, #FF6B3D 0%, #22924E 100%)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Explicit Absolute Action Buttons Row (Left center = x:308, y:836 | Right center = x:772, y:836!) */}
        <div
          style={{
            position: 'absolute',
            top: 798,
            left: 88,
            right: 88,
            height: 76,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            zIndex: 35,
          }}
        >
          <div
            style={{
              borderRadius: 18,
              background: downloadedPoster ? LC_PALETTE.emeraldBg : LC_PALETTE.paperWarm,
              border: `2px solid ${downloadedPoster ? LC_PALETTE.emeraldInk : '#D6D1C4'}`,
              color: downloadedPoster ? LC_PALETTE.emeraldInk : LC_PALETTE.ink,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: LC_FONTS.sans,
              fontSize: 23,
              fontWeight: 850,
            }}
          >
            {downloadedPoster ? '✓ 已下载高清战报 PNG' : '⬇ 下载高清战报图 PNG'}
          </div>
          <div
            style={{
              borderRadius: 18,
              background: clickedShareX ? LC_PALETTE.terracotta : '#17171B',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: LC_FONTS.sans,
              fontSize: 23,
              fontWeight: 850,
              boxShadow: '0 12px 28px rgba(23,23,27,0.20)',
            }}
          >
            {clickedShareX ? '𝕏 发推接力已就绪 →' : '𝕏 一键发推点名搭子'}
          </div>
        </div>

        {/* Exact Button-Centered Continuous Cursor */}
        <MultiStopCursor
          stops={[
            { x: 540, y: 540, arriveFrame: 10, departFrame: 28 },
            {
              x: 308,
              y: 836,
              arriveFrame: 53,
              clickFrame: 54,
              departFrame: 90,
              rippleColor: LC_PALETTE.emeraldInk,
            },
            {
              x: 772,
              y: 836,
              arriveFrame: 121,
              clickFrame: 122,
              rippleColor: '#FFFFFF',
            },
          ]}
        />
        </AbsoluteFill>

        <ArchivalCaptionBar text={LC_SCENES[5].caption} />
      </AbsoluteFill>
    </WhipPanIn>
  );
};

/* ============================================================================
 * SCENE 7: LIVING WRAPPED MARQUEE & CLOSING CTA LOCKUP (150f+)
 * ========================================================================== */
const Scene07Cta: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const clicked = frame >= 74;
  const ringP = interpolate(frame, [74, 108], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camScale = interpolate(frame, [0, Math.max(10, totalFrames - 10)], [0.96, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Living background marquee moves smoothly until final 10 frames (0.33s <= 0.5s outro hold limit!)
  const activeF = Math.min(frame, Math.max(1, totalFrames - 10));
  const shift = activeF * 4.4;
  const marqueeCards = [
    'laughing-code-zh-9x16/official/ui-battle-card.png',
    'laughing-code-zh-9x16/official/battle-poster.svg',
    'laughing-code-zh-9x16/official/ui-home-input.png',
    'laughing-code-zh-9x16/official/ui-share-and-overview.png',
  ];

  return (
    <AbsoluteFill>
      <WarmArchivalStage sceneNo={7} />

      {[175, 1370].map((topY, rIdx) => (
        <div
          key={topY}
          style={{
            position: 'absolute',
            top: topY,
            left: -460,
            display: 'flex',
            gap: 24,
            opacity: 0.22,
            transform: `translateX(${((rIdx === 0 ? -shift : shift * 0.85) % 520).toFixed(1)}px)`,
          }}
        >
          {[...marqueeCards, ...marqueeCards, ...marqueeCards].map((src, i) => (
            <div
              key={`${rIdx}-${i}`}
              style={{
                width: 340,
                height: 220,
                borderRadius: 22,
                overflow: 'hidden',
                border: `1.5px solid ${LC_PALETTE.hairline}`,
                background: '#FFFFFF',
                flexShrink: 0,
              }}
            >
              <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      ))}

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 64px',
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      >
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <div
            style={{
              width: 144,
              height: 144,
              borderRadius: 36,
              background: '#17171B',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: LC_FONTS.mono,
              fontSize: 78,
              fontWeight: 900,
              boxShadow: '0 28px 64px rgba(23,23,27,0.26)',
              transform: `scale(${enter.toFixed(3)})`,
            }}
          >
            𝕏
          </div>
          <Img
            src={staticFile('laughing-code-zh-9x16/official/moon-browser-emblem.png')}
            style={{
              position: 'absolute',
              right: -56,
              top: -34,
              width: 120,
              height: 120,
              objectFit: 'contain',
            }}
          />
        </div>

        <div
          style={{
            padding: '8px 22px',
            borderRadius: 999,
            background: '#FDF1EC',
            border: `1.5px solid ${LC_PALETTE.terracotta}`,
            color: LC_PALETTE.terracotta,
            fontFamily: LC_FONTS.mono,
            fontSize: 19,
            fontWeight: 850,
            marginBottom: 18,
          }}
        >
          ✦ SSR · 月球造梦产品经理 · 2026 X WRAPPED
        </div>

        <div
          style={{
            fontFamily: LC_FONTS.sans,
            fontSize: 80,
            fontWeight: 900,
            color: LC_PALETTE.ink,
            letterSpacing: '-0.03em',
            marginBottom: 12,
          }}
        >
          X 年终总结
        </div>

        <div
          style={{
            fontFamily: LC_FONTS.sans,
            fontSize: 30,
            fontWeight: 720,
            color: LC_PALETTE.muted,
            textAlign: 'center',
            marginBottom: 140,
          }}
        >
          输入 @账号一键回溯全年动态 · 自定义提示词与病毒战报卡
        </div>
      </AbsoluteFill>

      {/* Explicit Absolute CTA Button (Exact geometric center = x:540, y:1182!) */}
      <div
        style={{
          position: 'absolute',
          top: 1136,
          left: 116,
          right: 116,
          height: 92,
          zIndex: 35,
        }}
      >
        {clicked && (
          <div
            style={{
              position: 'absolute',
              inset: -10,
              borderRadius: 999,
              border: `3px solid ${LC_PALETTE.terracotta}`,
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
            background: clicked ? LC_PALETTE.terracotta : '#17171B',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: LC_FONTS.sans,
            fontSize: 31,
            fontWeight: 850,
            boxShadow: '0 24px 56px rgba(23,23,27,0.24)',
          }}
        >
          测测你的 2026 X 年度人格 →
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1252,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: LC_FONTS.mono,
          fontSize: 22,
          fontWeight: 750,
          color: LC_PALETTE.muted,
        }}
      >
        127.0.0.1:3023/@laughing_code
      </div>

      <MultiStopCursor
        stops={[
          { x: 820, y: 1410, arriveFrame: 18, departFrame: 38 },
          {
            x: 540,
            y: 1182,
            arriveFrame: 73,
            clickFrame: 74,
            rippleColor: LC_PALETTE.terracotta,
          },
        ]}
      />

      <ArchivalCaptionBar text={LC_SCENES[6].caption} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * FULL 9:16 VERTICAL COMPOSITION (`LaughingCodeZhVerticalFilm`)
 * ========================================================================== */
export const LaughingCodeZhVerticalFilm: React.FC = () => {
  const cutFrames = LC_SCENES.slice(1).map((s) => s.start);
  const clickFrames = [
    LC_SCENES[0].start + 64,
    LC_SCENES[2].start + 68,
    LC_SCENES[2].start + 138,
    LC_SCENES[3].start + 76,
    LC_SCENES[3].start + 168,
    LC_SCENES[5].start + 54,
    LC_SCENES[5].start + 122,
    LC_SCENES[6].start + 74,
  ];

  return (
    <AbsoluteFill style={{ width: LC_ZH_WIDTH, height: LC_ZH_HEIGHT, background: LC_PALETTE.paperBg }}>
      <Sequence from={LC_SCENES[0].start} durationInFrames={LC_SCENES[0].frames}>
        <Scene01InputHook />
      </Sequence>
      <Sequence from={LC_SCENES[1].start} durationInFrames={LC_SCENES[1].frames}>
        <Scene02SsrCard />
      </Sequence>
      <Sequence from={LC_SCENES[2].start} durationInFrames={LC_SCENES[2].frames}>
        <Scene03DataPulse totalFrames={LC_SCENES[2].frames} />
      </Sequence>
      <Sequence from={LC_SCENES[3].start} durationInFrames={LC_SCENES[3].frames}>
        <Scene04FourActs />
      </Sequence>
      <Sequence from={LC_SCENES[4].start} durationInFrames={LC_SCENES[4].frames}>
        <Scene05BestiesProphecy />
      </Sequence>
      <Sequence from={LC_SCENES[5].start} durationInFrames={LC_SCENES[5].frames}>
        <Scene06PromptAndShare />
      </Sequence>
      <Sequence from={LC_SCENES[6].start} durationInFrames={LC_SCENES[6].frames}>
        <Scene07Cta totalFrames={LC_SCENES[6].frames} />
      </Sequence>

      {/* Frame-Locked & F0-Pitch-Locked Chinese Voiceover Cues */}
      {LC_SCENES.map((sc) => (
        <Sequence key={sc.id} from={sc.start + 3} durationInFrames={sc.frames - 3}>
          <Audio src={staticFile(sc.voWav)} volume={1} />
        </Sequence>
      ))}

      {/* Subtle Editorial Silk Whoosh on Chapter Cuts */}
      {cutFrames.map((cf) => (
        <Sequence key={`whoosh-${cf}`} from={Math.max(0, cf - 3)} durationInFrames={40}>
          <Audio src={staticFile('laughing-code-zh-9x16/sfx/evolink_silk_whoosh.mp3')} volume={0.30} />
        </Sequence>
      ))}

      {/* SSR Card Reveal & 2027 Prophecy Stamp Accents */}
      <Sequence from={LC_SCENES[1].start + 4} durationInFrames={54}>
        <Audio src={staticFile('laughing-code-zh-9x16/sfx/evolink_crystalline_resolve.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={LC_SCENES[4].start + 84} durationInFrames={45}>
        <Audio src={staticFile('laughing-code-zh-9x16/sfx/el_cert_lock_v2.mp3')} volume={0.38} />
      </Sequence>

      {/* Tactile Clicks Locked to Exact MultiStopCursor Click Frames */}
      {clickFrames.map((clk) => (
        <Sequence key={`clk-${clk}`} from={clk} durationInFrames={28}>
          <Audio src={staticFile('laughing-code-zh-9x16/sfx/evolink_tactile_click_bloom.mp3')} volume={0.42} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * HIGH-CTR 9:16 VERTICAL COVER (`LaughingCodeZhCover9x16`)
 * ========================================================================== */
export const LaughingCodeZhCover9x16: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: LC_ZH_WIDTH,
        height: LC_ZH_HEIGHT,
        background: `linear-gradient(170deg, #FAF8F3 0%, ${LC_PALETTE.paperBg} 52%, #EAE5D9 100%)`,
        padding: '82px 58px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      {/* Swiss Editorial 1px Grid + Soft Terracotta Wash */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(204,74,40,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(204,74,40,0.06) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 260,
          right: -120,
          width: 480,
          height: 480,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,61,0.20) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: '#17171B',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: LC_FONTS.mono,
                fontSize: 32,
                fontWeight: 900,
              }}
            >
              𝕏
            </div>
            <span
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                background: LC_PALETTE.terracotta,
                color: '#FFFFFF',
                fontFamily: LC_FONTS.mono,
                fontSize: 18,
                fontWeight: 850,
              }}
            >
              2026 X 年度精神状态鉴定
            </span>
          </div>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              background: '#FFFFFF',
              border: `1.5px solid ${LC_PALETTE.hairline}`,
              fontFamily: LC_FONTS.mono,
              fontSize: 17,
              fontWeight: 800,
              color: LC_PALETTE.emeraldInk,
            }}
          >
            SSR 战报
          </span>
        </div>

        <div
          style={{
            fontFamily: LC_FONTS.sans,
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: LC_PALETTE.ink,
            marginBottom: 18,
          }}
        >
          月球造梦
          <br />
          <span style={{ color: LC_PALETTE.terracotta }}>产品经理 🌕</span>
        </div>

        <div
          style={{
            fontFamily: LC_FONTS.sans,
            fontSize: 25,
            fontWeight: 720,
            color: LC_PALETTE.muted,
            marginBottom: 20,
          }}
        >
          @laughing_code · 发布 20+ 浏览器插件的独立开发者年度复盘
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {['月球特效出圈', 'PMF重度依赖', '浏览器插件永动机'].map((kw) => (
            <span
              key={kw}
              style={{
                padding: '9px 20px',
                borderRadius: 999,
                background: '#FFFFFF',
                border: `1.5px solid ${LC_PALETTE.hairline}`,
                fontFamily: LC_FONTS.sans,
                fontSize: 20,
                fontWeight: 800,
                color: LC_PALETTE.ink,
              }}
            >
              # {kw}
            </span>
          ))}
        </div>
      </div>

      {/* Center Dark-Ember SSR Hero Card + Floating 3D Moon-in-Browser Emblem */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '40px 38px',
          borderRadius: 40,
          background: 'linear-gradient(145deg, #15151E 0%, #201C26 55%, #381F18 100%)',
          border: '3px solid rgba(255, 149, 107, 0.5)',
          boxShadow: '0 36px 88px rgba(23,23,27,0.26)',
        }}
      >
        <Img
          src={staticFile('laughing-code-zh-9x16/official/moon-browser-emblem.png')}
          style={{
            position: 'absolute',
            top: -76,
            right: -14,
            width: 244,
            height: 244,
            objectFit: 'contain',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22 }}>
          <Img
            src={staticFile('laughing-code-zh-9x16/official/avatar-laughing-code.jpg')}
            style={{ width: 86, height: 86, borderRadius: '50%', border: '3px solid #FF8A5B' }}
          />
          <div>
            <div style={{ fontFamily: LC_FONTS.sans, fontSize: 34, fontWeight: 900, color: '#FFFFFF' }}>
              laughing code
            </div>
            <div style={{ fontFamily: LC_FONTS.mono, fontSize: 20, color: '#FFB36B', marginTop: 4 }}>
              ✦ SSR · 独立开发永动机 · 169 粉丝
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '20px 24px',
            borderRadius: 22,
            background: 'rgba(255,255,255,0.06)',
            borderLeft: '5px solid #FF6B3D',
            fontFamily: LC_FONTS.sans,
            fontSize: 28,
            lineHeight: 1.46,
            color: '#F3EFE8',
            fontWeight: 720,
            marginBottom: 24,
          }}
        >
          “别人花 23 亿美元造 Sphere，你花几晚搬月亮进浏览器；然后发现用户不买月亮，只想解决自己的痛点。”
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 22 }}>
          {[
            { k: '全年动态', v: '127' },
            { k: '累计浏览', v: '1.4万' },
            { k: '单条爆款', v: '6,610' },
            { k: '插件用户', v: '1.9万' },
          ].map((s) => (
            <div
              key={s.k}
              style={{
                padding: '18px 12px',
                borderRadius: 20,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.14)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: LC_FONTS.sans, fontSize: 17, color: '#A19DAE' }}>{s.k}</div>
              <div style={{ fontFamily: LC_FONTS.mono, fontSize: 34, fontWeight: 900, color: '#FFFFFF', marginTop: 6 }}>
                {s.v}
              </div>
            </div>
          ))}
        </div>

        {/* 1-12 Monthly Activity Mini Pulse */}
        <div
          style={{
            padding: '16px 20px',
            borderRadius: 20,
            background: 'rgba(0,0,0,0.28)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontFamily: LC_FONTS.mono, fontSize: 16, color: '#A19DAE' }}>
              1–12 月输出热力 · 晚 20:00 高峰 (凌晨仅 2%)
            </span>
            <span style={{ fontFamily: LC_FONTS.mono, fontSize: 16, color: '#FFB36B', fontWeight: 800 }}>
              3月巅峰 33 条
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 8, alignItems: 'end', height: 64 }}>
            {MONTHLY_DATA.map((d, idx) => (
              <div key={d.m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div
                  style={{
                    width: '100%',
                    height: Math.max(6, Math.round((d.count / 33) * 48)),
                    borderRadius: 6,
                    background: d.count > 0 ? 'linear-gradient(180deg, #FF8759 0%, #CC4A28 100%)' : 'rgba(255,255,255,0.10)',
                  }}
                />
                <span style={{ fontFamily: LC_FONTS.mono, fontSize: 12, color: '#8E8A9B' }}>{idx + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 2027 Prophecy + Action Strip */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            padding: '18px 26px',
            borderRadius: 22,
            background: '#FFFFFF',
            border: `1.5px solid ${LC_PALETTE.hairline}`,
            fontFamily: LC_FONTS.sans,
            fontSize: 22,
            fontWeight: 780,
            color: LC_PALETTE.ink,
          }}
        >
          <span style={{ color: LC_PALETTE.terracotta, fontWeight: 900 }}>🔮 2027 预言：</span>
          学会不是什么需求都亲自写代码——前提是先忍住打开 Cursor 的手。
        </div>

        <div
          style={{
            padding: '24px 34px',
            borderRadius: 26,
            background: '#17171B',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: LC_FONTS.sans, fontSize: 26, fontWeight: 820 }}>
            X 年终总结 · 输入主页一键生成
          </span>
          <span style={{ fontFamily: LC_FONTS.mono, fontSize: 21, color: '#FFB36B', fontWeight: 850 }}>
            /@laughing_code →
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
