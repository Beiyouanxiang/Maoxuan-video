import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../../components/CameraImage';
import { beatStart } from '../../data/storyboard';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

const QUOTES = [
  {
    tag: '原文 · 直指病根',
    headline: '他们看事情的方法，\n只看到现象，\n没有看到本质。',
    note: '被眼前暂时的强弱假象遮住了眼睛',
  },
  {
    tag: '原文 · 四重矛盾',
    headline: '帝国主义争夺 · 军阀混战\n劳资对立 · 土地危机',
    note: '旧中国底层压着四座随时爆发的火山',
  },
  {
    tag: '原文 · 战略断言',
    headline: '中国是全国都布满了干柴，\n很快就会燃成烈火。',
    note: '不是毫无希望，而是高潮正在酝酿',
  },
];

export const Ep2Act3DryWood: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const keys = keysFromBeats(beats, [
    { x: 0.5, y: 0.5, z: 1.0 },
    { x: 0.54, y: 0.54, z: 1.08 },
    { x: 0.58, y: 0.58, z: 1.15 },
  ]);

  let activeIdx = 0;
  for (let i = 0; i < QUOTES.length; i++) {
    if (frame >= beatStart(beats, i)) activeIdx = i;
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
      <CameraImage src="images/ep2/ep2_shot3_dry_wood.jpg" keys={keys} moveFrames={36} />

      <div
        style={{
          position: 'absolute',
          top: 170,
          left: 110,
          width: 780,
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
        }}
      >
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
            transform: `translateY(${(1 - enter) * 24}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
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
              fontSize: activeIdx === 1 ? 52 : 60,
              fontWeight: 900,
              color: THEME.ink,
              lineHeight: 1.35,
              whiteSpace: 'pre-line',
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
              fontSize: 28,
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
