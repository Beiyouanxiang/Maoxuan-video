import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../styles/theme';

/**
 * Morris 式细小页眉：左上「片名 · 第几幕」+ 一道短红线，右上小字写地点/时间。
 * 不加框、不加底色；只用一圈纸色柔光保证在插画上也能看清。
 */
export const RunningHeader: React.FC<{ left: string; right?: string }> = ({
  left,
  right,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [8, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const text: React.CSSProperties = {
    fontFamily: THEME.fontSerif,
    fontSize: 22,
    fontWeight: 600,
    color: 'rgba(42, 34, 26, 0.9)',
    letterSpacing: '0.12em',
    backgroundColor: 'rgba(242, 231, 211, 0.82)',
    padding: '4px 12px',
    borderRadius: 3,
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 52,
        left: 110,
        right: 110,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div>
        <div style={text}>{left}</div>
        <div
          style={{
            width: 34,
            height: 2.5,
            marginTop: 10,
            backgroundColor: THEME.vermilion,
            opacity: 0.9,
          }}
        />
      </div>
      {right && <div style={text}>{right}</div>}
    </div>
  );
};
