import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../components/CameraImage';
import { RedSeal } from '../components/RedSeal';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

export const Act3MaoWriting: React.FC<SceneProps> = ({
  durationInFrames,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p2 = spring({
    frame: frame - 30,
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const p3 = spring({
    frame: frame - beatStart(beats, 1),
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  return (
    <AbsoluteFill>
      <CameraImage
        src="images/shot_mao_writing.jpg"
        keys={keysFromBeats(beats, [
          { x: 0.55, y: 0.5, z: 1.0 },
          { x: 0.6, y: 0.5, z: 1.12 },
        ])}
      />

      {/* Editorial typography aligned on the left vertical ledger paper space */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 110,
          width: 580,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >

        <div
          style={{
            opacity: p2,
            transform: `translateY(${(1 - p2) * 24}px)`,
            fontFamily: THEME.fontSerif,
            fontSize: 60,
            fontWeight: 900,
            color: THEME.ink,
            lineHeight: 1.2,
            letterSpacing: '0.06em',
          }}
        >
          《反对本本主义》
        </div>

        <div
          style={{
            opacity: p3,
            transform: `translateY(${(1 - p3) * 20}px)`,
            borderLeft: `5px solid ${THEME.vermilion}`,
            paddingLeft: 24,
            fontFamily: THEME.fontSerif,
            fontSize: 28,
            color: THEME.inkMuted,
            lineHeight: 1.65,
          }}
        >
          原题《调查工作》
          <br />
          诞生于八万字《寻乌调查》之后
          <br />
          毛泽东思想活的灵魂之起点
        </div>

        <RedSeal
          lines={['调查', '工作']}
          delayFrames={beatStart(beats, 1) + 24}
          size={112}
          rotation={-5}
          style={{ marginTop: 12 }}
        />
      </div>
    </AbsoluteFill>
  );
};
