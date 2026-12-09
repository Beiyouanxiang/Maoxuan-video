import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../components/CameraImage';
import { RedSeal } from '../components/RedSeal';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

export const Act1Crisis: React.FC<SceneProps> = ({ durationInFrames, beats }) => {
  const frame = useCurrentFrame();

  const q = beatStart(beats, 2);
  const quoteOpacity = interpolate(frame, [q, q + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <CameraImage
        src="images/shot1_dogmatism.jpg"
        keys={keysFromBeats(beats, [
          { x: 0.5, y: 0.5, z: 1.12 }, // 全景：书悬在村庄上空
          { x: 0.33, y: 0.38, z: 1.38 }, // 推近大书
          { x: 0.62, y: 0.52, z: 1.22 }, // 移到村庄，右上留出纸色天空放引文
        ])}
      />

      {/* Vermilion Red Seal stamped in upper-right negative space */}
      <RedSeal
        lines={['本本', '主义']}
        delayFrames={beatStart(beats, 1) + 4}
        size={156}
        rotation={-7}
        style={{
          position: 'absolute',
          top: 110,
          right: 175,
        }}
      />

      {/* Original text callout badge */}
      <div
        style={{
          position: 'absolute',
          top: 175,
          right: 400, // 红章左侧的纸色天空
          opacity: quoteOpacity,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            fontFamily: THEME.fontSerif,
            fontSize: 38,
            fontWeight: 800,
            color: THEME.ink,
            lineHeight: 1.45,
          }}
        >
          “以为上了书的
          <br />
          <span style={{ color: THEME.vermilion }}>就是对的</span>”
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: THEME.fontSans,
            fontSize: 20,
            color: THEME.inkMuted,
          }}
        >
          ——《反对本本主义》· 1930年5月
        </div>
      </div>
    </AbsoluteFill>
  );
};
