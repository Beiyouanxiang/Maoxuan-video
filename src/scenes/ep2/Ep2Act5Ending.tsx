import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage } from '../../components/CameraImage';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

export const Ep2Act5Ending: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const quoteP = spring({
    frame: frame - 16,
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
        src="images/ep2/ep2_shot5_ship_sunrise.jpg"
        keys={[{ x: 0.56, y: 0.45, z: 1.0, at: 0 }]}
        drift={0.12}
      />

      {/* Archival parchment quote card in the clean upper-left sky */}
      <div
        style={{
          position: 'absolute',
          top: 86,
          left: 100,
          maxWidth: 940,
          opacity: quoteP,
          transform: `translateY(${(1 - quoteP) * 16}px)`,
          backgroundColor: 'rgba(247, 239, 224, 0.93)',
          border: `2px solid ${THEME.ink}`,
          borderLeft: `6px solid ${THEME.vermilion}`,
          boxShadow: '6px 6px 0 rgba(28, 24, 21, 0.22)',
          padding: '22px 32px',
        }}
      >
        <div
          style={{
            fontFamily: THEME.fontSerif,
            fontSize: 30,
            fontWeight: 800,
            color: THEME.ink,
            lineHeight: 1.6,
            letterSpacing: '0.03em',
          }}
        >
          “它是站在海岸遥望海中已经看得见桅杆尖头了的一只航船，
          <br />
          它是立于高山之巅远看东方已见光芒四射喷薄欲出的一轮朝日。”
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: THEME.fontSans,
            fontSize: 19,
            color: THEME.inkMuted,
          }}
        >
          —— 毛泽东《星星之火，可以燎原》· 1930年1月5日
        </div>
      </div>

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
