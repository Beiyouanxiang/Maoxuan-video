import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage } from '../components/CameraImage';
import { SceneProps } from '../OpposeBookWorship';
import { THEME } from '../styles/theme';

export const Act5Ending: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const quoteP = spring({
    frame: frame - 18,
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  const fadeToBlack = interpolate(
    frame,
    [durationInFrames - 28, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill>
      <CameraImage
        src="images/shot5_yanan_lamp.jpg"
        keys={[{ x: 0.47, y: 0.45, z: 1.0, at: 0 }]}
        drift={0.12}
      />

      {/* Closing quote overlaid in calm upper-left, matching archival parchment card style */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 110,
          maxWidth: 740,
          opacity: quoteP,
          transform: `translateY(${(1 - quoteP) * 16}px)`,
          backgroundColor: 'rgba(247, 239, 224, 0.94)',
          border: `2px solid ${THEME.ink}`,
          borderLeft: `6px solid ${THEME.vermilion}`,
          boxShadow: '6px 6px 0 rgba(28, 24, 21, 0.24)',
          padding: '22px 32px',
        }}
      >
        <div
          style={{
            fontFamily: THEME.fontSerif,
            fontSize: 33,
            fontWeight: 800,
            color: THEME.ink,
            lineHeight: 1.55,
            letterSpacing: '0.04em',
          }}
        >
          “迈开你的两脚，到你的工作范围的各部分各地方去走走。”
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: THEME.fontSans,
            fontSize: 20,
            color: THEME.inkMuted,
          }}
        >
          —— 毛泽东《反对本本主义》· 1930年5月
        </div>
      </div>

      {/* Gentle fade to dark at end */}
      <AbsoluteFill
        style={{
          backgroundColor: '#120F0D',
          opacity: fadeToBlack,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
