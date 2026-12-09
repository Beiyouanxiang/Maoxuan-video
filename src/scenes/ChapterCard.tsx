import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { PaperBackdrop } from '../components/PaperBackdrop';
import { THEME } from '../styles/theme';

/**
 * 居中标题页（参考 Morris 系列每集开头的标题页）：
 *   小字标签 / 大标题 / 年份地点 / 朱砂小签
 */
export const ChapterCard: React.FC<{
  durationInFrames: number;
  label: string;
  title: string;
  meta?: string;
  /** 片头封面：标题更大，底部加朱砂小签 */
  cover?: boolean;
  badge?: string;
}> = ({ label, title, meta, cover, badge }) => {
  const frame = useCurrentFrame();
  const fade = (start: number) => ({
    opacity: interpolate(frame, [start, start + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    transform: `translateY(${interpolate(frame, [start, start + 18], [10, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })}px)`,
  });
  const ruleW = interpolate(frame, [14, 34], [0, 56], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <PaperBackdrop showLedgerGrid={false}>
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              ...fade(4),
              fontFamily: THEME.fontSerif,
              fontSize: 26,
              color: 'rgba(60, 50, 40, 0.7)',
              letterSpacing: '0.3em',
              paddingLeft: '0.3em',
            }}
          >
            {label}
          </div>
          <div
            style={{
              ...fade(10),
              fontFamily: THEME.fontSerif,
              fontSize: cover ? 104 : 84,
              fontWeight: 800,
              color: THEME.ink,
              letterSpacing: '0.08em',
              paddingLeft: '0.08em',
              marginTop: 26,
            }}
          >
            {title}
          </div>
          <div
            style={{
              width: ruleW,
              height: 3,
              backgroundColor: THEME.vermilion,
              marginTop: 30,
            }}
          />
          {meta && (
            <div
              style={{
                ...fade(18),
                fontFamily: THEME.fontSerif,
                fontSize: 28,
                color: 'rgba(60, 50, 40, 0.72)',
                letterSpacing: '0.2em',
                paddingLeft: '0.2em',
                marginTop: 26,
              }}
            >
              {meta}
            </div>
          )}
          {badge && (
            <div
              style={{
                ...fade(24),
                marginTop: 30,
                backgroundColor: THEME.vermilion,
                color: '#F7EFE0',
                fontFamily: THEME.fontSerif,
                fontSize: 22,
                padding: '6px 16px',
                letterSpacing: '0.12em',
              }}
            >
              {badge}
            </div>
          )}
        </AbsoluteFill>
      </PaperBackdrop>
    </AbsoluteFill>
  );
};
