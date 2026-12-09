import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../../components/CameraImage';
import { RedSeal } from '../../components/RedSeal';
import { beatStart } from '../../data/storyboard';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

export const Ep2Act1Question: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const keys = keysFromBeats(beats, [
    { x: 0.5, y: 0.52, z: 1.02 }, // 全景群山包围
    { x: 0.45, y: 0.62, z: 1.24 }, // 推近山谷中的孤旗
    { x: 0.5, y: 0.5, z: 1.08 }, // 略拉远留出上方提问空间
  ]);

  const b1 = beatStart(beats, 1);
  const b2 = beatStart(beats, 2);

  const qEnter = spring({
    frame: frame - b1 - 6,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const subEnter = spring({
    frame: frame - b2 - 8,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <AbsoluteFill>
      <CameraImage src="images/ep2/ep2_shot1_question.jpg" keys={keys} moveFrames={36} />

      {/* Center-top dramatic question in the clean ledger-paper sky */}
      {frame >= b1 && (
        <div
          style={{
            position: 'absolute',
            top: 155,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: qEnter,
            transform: `translateY(${(1 - qEnter) * 20}px)`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 74,
              fontWeight: 900,
              color: THEME.ink,
              letterSpacing: '0.08em',
            }}
          >
            “<span style={{ color: THEME.vermilion }}>红旗</span>到底打得多久？”
          </div>

          {frame >= b2 && (
            <div
              style={{
                marginTop: 18,
                opacity: subEnter,
                transform: `translateY(${(1 - subEnter) * 12}px)`,
                fontFamily: THEME.fontSans,
                fontSize: 24,
                color: THEME.inkMuted,
                letterSpacing: '0.1em',
                backgroundColor: 'rgba(247, 239, 224, 0.88)',
                padding: '6px 20px',
                borderBottom: `2px solid ${THEME.vermilion}`,
              }}
            >
              1930年冬 · 党内与红军内部蔓延的悲观之问
            </div>
          )}
        </div>
      )}

      <RedSeal
        lines={['悲观', '迷雾']}
        delayFrames={b2 + 12}
        size={134}
        rotation={-6}
        style={{
          position: 'absolute',
          top: 148,
          right: 130,
        }}
      />
    </AbsoluteFill>
  );
};
