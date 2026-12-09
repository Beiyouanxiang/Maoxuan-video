import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, Shot, cameraAt, keysFromBeats, toScreen } from '../components/CameraImage';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

interface DataItem {
  label: string;
  value: string;
  sub: string;
  /** 图钉在原图上的位置（0–1），对准画中真实物件 */
  pin: [number, number];
  /** 该条目的镜头 */
  shot: Shot;
  /** 卡片左上角相对图钉屏幕位置的偏移（px） */
  card: [number, number];
}

const ITEMS: DataItem[] = [
  {
    label: '盐业贸易',
    value: '5 家盐店',
    sub: '年销 10 万块银元',
    pin: [0.12, 0.64], // 左下筐里的白盐
    shot: { x: 0.24, y: 0.6, z: 1.35 },
    card: [130, -330],
  },
  {
    label: '商品流通',
    value: '131 种洋货',
    sub: '逐一记录品名与价格',
    pin: [0.32, 0.43], // 店铺货架
    shot: { x: 0.4, y: 0.48, z: 1.35 },
    card: [150, -270],
  },
  {
    label: '市井物价',
    value: '豆腐干 1角7块',
    sub: '精确到日常百姓生计',
    pin: [0.555, 0.5], // 摊位上的货盘
    shot: { x: 0.56, y: 0.46, z: 1.35 },
    card: [130, -330],
  },
  {
    label: '田野成果',
    value: '8 万余字',
    sub: '《寻乌调查》纠正“一刀切”',
    pin: [0.79, 0.82], // 桌上摊开的调查笔记
    shot: { x: 0.68, y: 0.6, z: 1.25 },
    card: [-900, -330],
  },
];

const CARD_W = 340;
const CARD_H = 124;
const MOVE = 36; // 镜头移动帧数

export const Act2XunwuData: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const keys = keysFromBeats(
    beats,
    ITEMS.map((it) => it.shot)
  );
  const cam = cameraAt(frame, keys, MOVE);

  let active = 0;
  for (let i = 0; i < ITEMS.length; i++) if (frame >= beatStart(beats, i)) active = i;
  const item = ITEMS[active];
  // 镜头到位后再出卡片
  const appear = beatStart(beats, active) + Math.round(MOVE * 0.7);
  const p = spring({ frame: frame - appear, fps, config: { damping: 16, stiffness: 150 } });
  const pin = toScreen(item.pin[0], item.pin[1], cam);
  const cardX = pin.x + item.card[0];
  const cardY = pin.y + item.card[1];
  const anchorX = cardX + CARD_W / 2;
  const anchorY = cardY + CARD_H;
  const lineP = interpolate(frame - appear, [4, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <CameraImage src="images/shot2_xunwu_survey.jpg" keys={keys} moveFrames={MOVE} />

      {/* 引线 + 图钉（屏幕坐标，由镜头换算） */}
      {frame >= appear && (
        <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
          {/* 浅宣纸底描边，保证红虚线在密集木刻线条上也清晰可读 */}
          <line
            x1={anchorX}
            y1={anchorY}
            x2={anchorX + (pin.x - anchorX) * lineP}
            y2={anchorY + (pin.y - anchorY) * lineP}
            stroke="#F7EFE0"
            strokeOpacity="0.88"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <line
            x1={anchorX}
            y1={anchorY}
            x2={anchorX + (pin.x - anchorX) * lineP}
            y2={anchorY + (pin.y - anchorY) * lineP}
            stroke={THEME.vermilion}
            strokeWidth="4.5"
            strokeDasharray="10 6"
            strokeLinecap="round"
          />
          <circle
            cx={pin.x}
            cy={pin.y}
            r={12 * lineP + 18 * (1 - p) * lineP}
            fill="none"
            stroke={THEME.vermilion}
            strokeWidth="3"
            opacity={lineP * (1 - p * 0.6)}
          />
          <circle
            cx={pin.x}
            cy={pin.y}
            r={9 * lineP}
            fill={THEME.vermilion}
            stroke="#F7EFE0"
            strokeWidth="3"
          />
        </svg>
      )}

      {/* 当前数据卡片 */}
      {frame >= appear && (
        <div
          style={{
            position: 'absolute',
            left: cardX,
            top: cardY,
            width: CARD_W,
            height: CARD_H,
            boxSizing: 'border-box',
            opacity: p,
            transform: `scale(${0.88 + 0.12 * p}) translateY(${(1 - p) * 16}px)`,
            backgroundColor: 'rgba(247, 239, 224, 0.96)',
            border: `2.5px solid ${THEME.ink}`,
            borderTop: `6px solid ${THEME.vermilion}`,
            padding: '12px 22px',
            boxShadow: '6px 6px 0 rgba(28, 24, 21, 0.28)',
          }}
        >
          <div style={{ fontFamily: THEME.fontSans, fontSize: 18, fontWeight: 700, color: THEME.vermilion, letterSpacing: '0.1em' }}>
            {item.label}
          </div>
          <div style={{ fontFamily: THEME.fontSerif, fontSize: 36, fontWeight: 900, color: THEME.ink, marginTop: 2 }}>
            {item.value}
          </div>
          <div style={{ fontFamily: THEME.fontSans, fontSize: 19, color: THEME.inkMuted, marginTop: 2 }}>
            {item.sub}
          </div>
        </div>
      )}

      {/* 左上角账本：已经记下的条目逐条累积 */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 110,
          width: 330,
          backgroundColor: 'rgba(247, 239, 224, 0.94)',
          border: `2px solid ${THEME.ink}`,
          boxShadow: '5px 5px 0 rgba(28,24,21,0.2)',
          padding: '14px 20px',
          opacity: interpolate(frame, [6, 20], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            fontFamily: THEME.fontSerif,
            fontSize: 24,
            fontWeight: 800,
            color: THEME.ink,
            borderBottom: `2px solid ${THEME.vermilion}`,
            paddingBottom: 6,
            marginBottom: 6,
          }}
        >
          寻乌调查 · 账本
        </div>
        {ITEMS.map((it, i) => {
          const at = beatStart(beats, i) + Math.round(MOVE * 0.7);
          const q = spring({ frame: frame - at, fps, config: { damping: 18, stiffness: 140 } });
          if (frame < at) return null;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: THEME.fontSans,
                fontSize: 19,
                color: i === active ? THEME.vermilion : THEME.inkMuted,
                fontWeight: i === active ? 700 : 500,
                lineHeight: 1.7,
                opacity: q,
                transform: `translateX(${(1 - q) * -12}px)`,
              }}
            >
              <span>{it.label}</span>
              <span>{it.value}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
