import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const W = 1920;
const H = 1080;

/** 镜头：x/y 为画面焦点（0–1，相对原图），z 为缩放（≥1） */
export interface Shot {
  x: number;
  y: number;
  z: number;
}

/** 在第 at 帧开始移向该镜头 */
export interface CameraKey extends Shot {
  at: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = Easing.inOut(Easing.cubic);

/** 限制焦点，保证画面始终铺满不露边 */
const clampShot = (s: Shot): Shot => {
  const z = Math.max(1, s.z);
  const hx = 0.5 / z;
  const hy = 0.5 / z;
  return {
    z,
    x: Math.min(1 - hx, Math.max(hx, s.x)),
    y: Math.min(1 - hy, Math.max(hy, s.y)),
  };
};

export const cameraAt = (
  frame: number,
  keys: CameraKey[],
  moveFrames = 36,
  drift = 0.03
): Shot => {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (frame >= keys[k].at) i = k;
  const cur = clampShot(keys[i]);
  const prev = clampShot(keys[Math.max(0, i - 1)]);
  const t = i === 0 ? 1 : ease(clamp01((frame - keys[i].at) / moveFrames));
  const end = keys[i + 1]?.at ?? keys[i].at + 180;
  const d = clamp01((frame - keys[i].at) / Math.max(1, end - keys[i].at));
  return clampShot({
    x: lerp(prev.x, cur.x, t),
    y: lerp(prev.y, cur.y, t),
    z: lerp(prev.z, cur.z, t) * (1 + drift * d),
  });
};

/** 原图坐标（0–1）→ 当前镜头下的屏幕像素坐标 */
export const toScreen = (nx: number, ny: number, s: Shot) => ({
  x: (nx - s.x) * W * s.z + W / 2,
  y: (ny - s.y) * H * s.z + H / 2,
});

export const CameraImage: React.FC<{
  src: string;
  keys: CameraKey[];
  moveFrames?: number;
  drift?: number;
  /** 画在原图坐标系里的叠加层（1920×1080），会跟随镜头一起移动 */
  children?: React.ReactNode;
}> = ({ src, keys, moveFrames, drift, children }) => {
  const frame = useCurrentFrame();
  const s = cameraAt(frame, keys, moveFrames, drift);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#1C1815' }}>
      <div
        style={{
          position: 'absolute',
          width: W,
          height: H,
          transformOrigin: '0 0',
          transform: `translate(${W / 2}px, ${H / 2}px) scale(${s.z}) translate(${-s.x * W}px, ${-s.y * H}px)`,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{ width: W, height: H, objectFit: 'fill', display: 'block' }}
        />
        {children}
      </div>
      {/* 底部渐变，保证字幕可读 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(22,18,14,0.58) 0%, rgba(22,18,14,0.12) 22%, rgba(22,18,14,0) 42%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/** 便捷写法：每个 beat 一个镜头 */
export const keysFromBeats = (
  beats: { startFrame: number }[],
  shots: Shot[]
): CameraKey[] =>
  shots.map((s, i) => ({ ...s, at: beats[Math.min(i, beats.length - 1)]?.startFrame ?? 0 }));
