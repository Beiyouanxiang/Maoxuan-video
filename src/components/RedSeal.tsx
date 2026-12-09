import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../styles/theme';

export const RedSeal: React.FC<{
  lines: string[];
  delayFrames?: number;
  size?: number;
  rotation?: number;
  style?: React.CSSProperties;
}> = ({ lines, delayFrames = 15, size = 132, rotation = -6, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delayFrames,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.9 },
  });

  if (frame < delayFrames) return null;

  const scale = 1.55 - 0.55 * progress;
  const opacity = Math.min(1, progress * 1.4);

  return (
    <div
      style={{
        width: size,
        height: size,
        border: `5px solid ${THEME.vermilion}`,
        borderRadius: 6,
        backgroundColor: 'rgba(184, 50, 39, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `rotate(${rotation}deg) scale(${scale})`,
        opacity,
        boxShadow: 'inset 0 0 0 2px rgba(184, 50, 39, 0.35)',
        ...style,
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            color: THEME.vermilion,
            fontFamily: THEME.fontSerif,
            fontWeight: 900,
            fontSize: size * 0.31,
            lineHeight: 1.15,
            letterSpacing: '0.08em',
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};
