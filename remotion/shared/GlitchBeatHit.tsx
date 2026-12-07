/**
 * GlitchBeatHit.tsx — Launch Video Studio 共享高潮卡点抖动与 RGB 色散组件
 *
 * 用途：
 *   复刻 `focusos-20s-v31-en.mp4` 在 14.8s BGM Drop 处的高燃 Logo 抖动效果：
 *   1. 非对称高频微震（奇偶帧 X 轴 +11/-9px、3 帧周期 Y 轴 -4/+3px、1.06x/0.97x 脉冲缩放），
 *      默认持续 10 帧（30fps 下约 0.33s），干净利落不拖沓；
 *   2. 零模糊双色 RGB Split 色散（利用透明底 RGBA PNG 边缘直接拉出青/绿或紫/蓝锐利重影）；
 *   3. 同帧触发径向冲击波光环（scale 0.5 → 2.3）强化打击感；
 *   4. 可选自动绑定 0.16s 短静电故障音效（CC0 `fs_456827_Quick-static-noise.mp3`），实现音画零偏差咬合。
 *
 * 最佳实践（配合 BGM Drop 使用）：
 *   - 先用 FFmpeg `ebur128` 找到 BGM 真实峰值 Drop 时间点，使之对齐到目标秒数；
 *   - 传给 `triggerFrame` 对应的本地帧号（建议视觉比鼓点提前 0~2 帧）；
 *   - 搭配 Magpie 生成的原生透明底 RGBA PNG（如 3D Logo/棱镜）效果最佳。
 *
 * 用法示例：
 *   <GlitchBeatHit
 *     triggerFrame={64}
 *     leftColor="rgba(56, 189, 248, 0.92)"
 *     rightColor="rgba(58, 213, 171, 0.95)"
 *     enableAudio
 *   >
 *     <Img src={staticFile('focusos/focusos-prism-3d.png')} style={{ width: 220, height: 220 }} />
 *   </GlitchBeatHit>
 */
import React from 'react';
import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);

export interface GlitchBeatOptions {
  /** 抖动持续帧数（默认 10 帧 ≈ 0.33s @ 30fps） */
  durationFrames?: number;
  /** 抖动与色散强度倍率（默认 1.0） */
  intensity?: number;
  /** 左侧 RGB 色散颜色（默认青蓝） */
  leftColor?: string;
  /** 右侧 RGB 色散颜色（默认翠绿） */
  rightColor?: string;
  /** 非抖动时的默认 CSS filter */
  idleFilter?: string;
  /** 冲击波扩散时长帧数（默认 27 帧） */
  ringDurationFrames?: number;
}

export interface GlitchBeatState {
  isActive: boolean;
  dx: number;
  dy: number;
  scale: number;
  filter: string;
  ringScale: number;
  ringOpacity: number;
}

/**
 * 底层 Hook：便于让主 Logo 与下方标语共享同一拍子的非对称抖动与 RGB 色散状态。
 */
export function useGlitchBeat(
  triggerFrame: number,
  options: GlitchBeatOptions = {},
): GlitchBeatState {
  const frame = useCurrentFrame();
  const {
    durationFrames = 10,
    intensity = 1.0,
    leftColor = 'rgba(56, 189, 248, 0.92)',
    rightColor = 'rgba(58, 213, 171, 0.95)',
    idleFilter = 'drop-shadow(0 18px 54px rgba(51, 197, 154, 0.48))',
    ringDurationFrames = 27,
  } = options;

  const local = frame - triggerFrame;
  const isActive = local >= 0 && local <= durationFrames;

  const dx = isActive ? Math.round((local % 2 === 0 ? 11 : -9) * intensity) : 0;
  const dy = isActive ? Math.round((local % 3 === 0 ? -4 : 3) * intensity) : 0;
  const scale = isActive ? (local % 2 === 0 ? 1 + 0.06 * intensity : 1 - 0.03 * intensity) : 1.0;

  const splitPx = Math.max(3, Math.round(9 * intensity));
  const filter = isActive
    ? `drop-shadow(${-splitPx}px 0 0 ${leftColor}) drop-shadow(${splitPx}px 0 0 ${rightColor})`
    : idleFilter;

  const ringStart = triggerFrame + 1;
  const ringEnd = ringStart + ringDurationFrames;
  const ringScale = interpolate(frame, [ringStart, ringEnd], [0.5, 2.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: OUT_EXPO,
  });
  const ringOpacity = interpolate(frame, [ringStart, ringStart + 5, ringEnd], [0, 0.54, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return { isActive, dx, dy, scale, filter, ringScale, ringOpacity };
}

export interface GlitchBeatHitProps extends GlitchBeatOptions {
  /** 触发卡点的本地帧号（相对于当前 Sequence） */
  triggerFrame: number;
  /** 是否在背后渲染同步炸开的径向冲击波光环（默认 true） */
  showShockwave?: boolean;
  /** 冲击波初始直径 px（默认 230） */
  ringSize?: number;
  /** 冲击波光环颜色（默认 '#89DCEB'） */
  ringColor?: string;
  /** 是否内置触发短静电故障音效（默认 false，若已由外部 Soundtrack 统一管理则保持 false） */
  enableAudio?: boolean;
  /** 静电音效在 public/ 下的相对路径 */
  sfxSrc?: string;
  /** 静电音效音量（默认 0.34，做质感点缀不抢 BGM） */
  sfxVolume?: number;
  /** 额外叠加的外部位移或缩放样式 */
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const GlitchBeatHit: React.FC<GlitchBeatHitProps> = ({
  triggerFrame,
  durationFrames = 10,
  intensity = 1.0,
  leftColor = 'rgba(56, 189, 248, 0.92)',
  rightColor = 'rgba(58, 213, 171, 0.95)',
  idleFilter = 'drop-shadow(0 18px 54px rgba(51, 197, 154, 0.48))',
  ringDurationFrames = 27,
  showShockwave = true,
  ringSize = 230,
  ringColor = '#89DCEB',
  enableAudio = false,
  sfxSrc = 'focusos/sfx/fs_456827_Quick-static-noise.mp3',
  sfxVolume = 0.34,
  style,
  children,
}) => {
  const beat = useGlitchBeat(triggerFrame, {
    durationFrames,
    intensity,
    leftColor,
    rightColor,
    idleFilter,
    ringDurationFrames,
  });

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {showShockwave && (
        <div
          style={{
            position: 'absolute',
            width: ringSize,
            height: ringSize,
            borderRadius: '50%',
            border: `2.5px solid ${ringColor}`,
            opacity: beat.ringOpacity,
            transform: `scale(${beat.ringScale})`,
            boxShadow: `0 0 44px ${ringColor}`,
            pointerEvents: 'none',
          }}
        />
      )}

      <div
        style={{
          transform: `translate(${beat.dx}px, ${beat.dy}px) scale(${beat.scale})`,
          filter: beat.filter,
        }}
      >
        {children}
      </div>

      {enableAudio && (
        <Sequence from={Math.max(0, triggerFrame + 2)} durationInFrames={Math.max(12, durationFrames + 2)}>
          <Audio src={staticFile(sfxSrc)} volume={sfxVolume} />
        </Sequence>
      )}
    </div>
  );
};
