import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../components/CameraImage';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

const QUOTES = [
  {
    tag: '原文 · 第一节',
    headline: '没有调查，\n就没有发言权。',
    note: '开篇第一句 · 直击教条主义要害',
  },
  {
    tag: '原文 · 第二节',
    headline: '调查就像“十月怀胎”，\n解决问题就像“一朝分娩”。',
    note: '调查就是解决问题',
  },
  {
    tag: '原文 · 第四节',
    headline: '离开实际调查，\n就要产生唯心的工作指导。',
    note: '结果不是机会主义，便是盲动主义',
  },
  {
    tag: '原文 · 第六节',
    headline: '中国革命斗争的胜利，\n要靠中国同志了解中国情况。',
    note: '马克思主义的“本本”必须同中国实际相结合',
  },
];

export const Act3Quotes: React.FC<SceneProps> = ({ durationInFrames, beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 当前金句由 beat 决定
  let activeIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (frame >= beats[i].startFrame) activeIdx = Math.min(i, QUOTES.length - 1);
  }
  const localFrame = Math.max(0, frame - beatStart(beats, activeIdx));

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const lineWidth = interpolate(localFrame, [0, 22], [0, 120], {
    extrapolateRight: 'clamp',
  });

  const quote = QUOTES[activeIdx];

  return (
    <AbsoluteFill>
      <CameraImage
        src="images/shot3_investigation.jpg"
        keys={keysFromBeats(beats, [
          { x: 0.5, y: 0.5, z: 1.0 },
          { x: 0.55, y: 0.5, z: 1.06 },
          { x: 0.6, y: 0.48, z: 1.1 },
          { x: 0.58, y: 0.55, z: 1.14 },
        ])}
      />

      {/* Left-half kinetic typography */}
      <div
        style={{
          position: 'absolute',
          top: 160,
          left: 100,
          width: 820,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {QUOTES.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === activeIdx ? 42 : 12,
                height: 10,
                borderRadius: 5,
                backgroundColor:
                  i === activeIdx ? THEME.vermilion : 'rgba(28, 24, 21, 0.22)',
              }}
            />
          ))}
        </div>

        <div
          key={activeIdx}
          style={{
            opacity: enter,
            transform: `translateY(${(1 - enter) * 28}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              alignSelf: 'flex-start',
              backgroundColor: THEME.vermilion,
              color: '#F7EFE0',
              padding: '8px 20px',
              fontFamily: THEME.fontSans,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.12em',
            }}
          >
            {quote.tag}
          </div>

          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: activeIdx === 0 ? 78 : 58,
              fontWeight: 900,
              color: THEME.ink,
              lineHeight: 1.32,
              whiteSpace: 'pre-line',
              letterSpacing: '0.03em',
            }}
          >
            {quote.headline}
          </div>

          <div
            style={{
              width: lineWidth,
              height: 5,
              backgroundColor: THEME.vermilion,
            }}
          />

          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 30,
              fontWeight: 600,
              color: THEME.inkMuted,
            }}
          >
            {quote.note}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
