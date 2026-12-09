import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../styles/theme';
import { Caption } from '../data/storyboard';

export const SubtitleBar: React.FC<{
  captions: Caption[];
}> = ({ captions }) => {
  const frame = useCurrentFrame();

  const active = captions.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame + 6
  );
  if (!active) return null;

  const fadeIn = interpolate(
    frame,
    [active.startFrame, active.startFrame + 6],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const fadeOut = interpolate(
    frame,
    [active.endFrame, active.endFrame + 6],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 42,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 120px',
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(24, 20, 16, 0.84)',
          border: '1px solid rgba(242, 231, 211, 0.22)',
          borderRadius: 8,
          padding: '14px 32px',
          maxWidth: 1520,
          boxShadow: '0 8px 28px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            color: '#F7EFE0',
            fontFamily: THEME.fontSans,
            fontSize: 34,
            fontWeight: 500,
            lineHeight: 1.48,
            textAlign: 'center',
            letterSpacing: '0.03em',
          }}
        >
          {active.text}
        </div>
      </div>
    </div>
  );
};
