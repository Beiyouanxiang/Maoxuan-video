import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PaperBackdrop } from '../components/PaperBackdrop';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

const RAW_POINTS = [
  { label: '5家盐店账本', x: 210, y: 365, phase: 0 },
  { label: '131种洋货', x: 350, y: 455, phase: 1.2 },
  { label: '豆腐干1角7块', x: 180, y: 545, phase: 2.1 },
  { label: '小商贩生计', x: 340, y: 635, phase: 0.7 },
  { label: '11人口述记录', x: 225, y: 725, phase: 1.8 },
];

// 收敛路径的起始角度（度）、收敛点与箭头终点
const CONVERGE_ANGLES = [-48, -26, -8, 10, 28, 48];
const CONVERGE_X = 1450;
const ARROW_TIP = 1760;

export const Act4ConceptFlow: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b1 = beatStart(beats, 1);
  const b2 = beatStart(beats, 2);
  const b3 = beatStart(beats, 3);

  const headerP = spring({
    frame: frame - 8,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const stage1P = spring({
    frame: frame - 20,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const stage2P = spring({
    frame: frame - b1,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const stage3P = spring({
    frame: frame - b2,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const bannerP = spring({
    frame: frame - b3,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  // 「是」：多条路径收敛 → 一支箭头
  const convergeDraw = interpolate(frame, [b2 + 6, b2 + 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const arrowDraw = interpolate(frame, [b2 + 44, b2 + 74], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Rotating ring for the central "求" lens
  const lensRot = frame * 0.45;

  return (
    <AbsoluteFill>
      <PaperBackdrop showLedgerGrid>
        {/* Top section header */}
        <div
          style={{
            position: 'absolute',
            top: 140,
            left: 110,
            opacity: headerP,
            transform: `translateY(${(1 - headerP) * 16}px)`,
            display: 'flex',
            alignItems: 'baseline',
            gap: 20,
          }}
        >
          <span
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 44,
              fontWeight: 900,
              color: THEME.ink,
            }}
          >
            从田野调查到「实事求是」
          </span>
        </div>

        {/* Central SVG Flow Diagram */}
        <svg
          width="1920"
          height="1080"
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Flow guide lines from raw points into the lens */}
          {RAW_POINTS.map((pt, i) => {
            const floatY = Math.sin(frame * 0.06 + pt.phase) * 7;
            const py = pt.y + floatY;
            const flowOpacity = interpolate(frame, [b1, b1 + 24], [0, 0.7], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <g key={i}>
                <path
                  d={`M ${pt.x + 95} ${py} C 640 ${py}, 720 510, 860 510`}
                  fill="none"
                  stroke={THEME.ink}
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity={flowOpacity}
                />
                {/* Moving charcoal particle along stream */}
                {frame > b1 && (
                  <circle
                    cx={
                      pt.x +
                      95 +
                      ((frame * 4 + i * 75) % 460) * (460 / 460)
                    }
                    cy={
                      py +
                      (510 - py) *
                        Math.min(1, ((frame * 4 + i * 75) % 460) / 460)
                    }
                    r={4.5}
                    fill={THEME.vermilion}
                    opacity={flowOpacity}
                  />
                )}
              </g>
            );
          })}

          {/* Central Lens ("求") */}
          <g
            transform={`translate(960, 510) scale(${0.6 + 0.4 * stage2P})`}
            opacity={stage2P}
          >
            <circle
              r={122}
              fill={THEME.paperCard}
              stroke={THEME.ink}
              strokeWidth="4"
            />
            <circle
              r={104}
              fill="none"
              stroke={THEME.vermilion}
              strokeWidth="2.5"
              strokeDasharray="14 8"
              transform={`rotate(${lensRot})`}
            />
            <circle
              r={84}
              fill={THEME.vermilionSoft}
              stroke={THEME.ink}
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="18"
              textAnchor="middle"
              fill={THEME.vermilion}
              fontFamily={THEME.fontSerif}
              fontSize="74"
              fontWeight="900"
            >
              求
            </text>
          </g>

          {/* 「是」：从「求」出发的多条杂乱路径，收敛成一条确定的方向 */}
          <g opacity={stage3P}>
            {CONVERGE_ANGLES.map((deg, i) => {
              const a = (deg * Math.PI) / 180;
              const sx = 960 + 122 * Math.cos(a);
              const sy = 510 + 122 * Math.sin(a);
              const off = 122 * Math.sin(a);
              const wob = (i % 2 === 0 ? 1 : -1) * 38;
              return (
                <path
                  key={i}
                  d={`M ${sx} ${sy} C ${sx + 130} ${sy + off * 1.4 + wob}, ${CONVERGE_X - 140} ${510 + off * 0.35 - wob}, ${CONVERGE_X} 510`}
                  fill="none"
                  stroke={THEME.ink}
                  strokeWidth="2.2"
                  strokeOpacity={0.55}
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - convergeDraw}
                />
              );
            })}
            {/* 收敛点 */}
            <circle cx={CONVERGE_X} cy={510} r={10 * convergeDraw} fill={THEME.vermilion} />
            {/* 朱砂红箭头 */}
            <line
              x1={CONVERGE_X}
              y1={510}
              x2={CONVERGE_X + (ARROW_TIP - 26 - CONVERGE_X) * arrowDraw}
              y2={510}
              stroke={THEME.vermilion}
              strokeWidth="12"
              strokeLinecap="round"
            />
            <polygon
              points={`${ARROW_TIP},510 ${ARROW_TIP - 44},482 ${ARROW_TIP - 44},538`}
              fill={THEME.vermilion}
              opacity={arrowDraw >= 1 ? 1 : 0}
            />
          </g>
        </svg>

        {/* Left Column: 实事 Labels */}
        <div
          style={{
            position: 'absolute',
            top: 240,
            left: 110,
            opacity: stage1P,
            transform: `translateY(${(1 - stage1P) * 18}px)`,
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 48,
              fontWeight: 900,
              color: THEME.ink,
            }}
          >
            实事
          </div>
          <div
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 22,
              color: THEME.inkMuted,
            }}
          >
            客观存在的一手事实
          </div>
        </div>

        {/* Floating raw fact pills */}
        {RAW_POINTS.map((pt, i) => {
          const floatY = Math.sin(frame * 0.06 + pt.phase) * 7;
          const p = spring({
            frame: frame - (25 + i * 6),
            fps,
            config: { damping: 16, stiffness: 130 },
          });
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: pt.x - 75,
                top: pt.y + floatY - 22,
                opacity: p,
                transform: `scale(${0.85 + 0.15 * p})`,
                backgroundColor: THEME.paperCard,
                border: `2px solid ${THEME.ink}`,
                padding: '8px 18px',
                fontFamily: THEME.fontSans,
                fontSize: 22,
                fontWeight: 700,
                color: THEME.ink,
                boxShadow: '4px 4px 0 rgba(28,24,21,0.18)',
              }}
            >
              ● {pt.label}
            </div>
          );
        })}

        {/* Center subtitle under "求" */}
        <div
          style={{
            position: 'absolute',
            top: 660,
            left: 760,
            width: 400,
            textAlign: 'center',
            opacity: stage2P,
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 28,
              fontWeight: 800,
              color: THEME.ink,
            }}
          >
            眼睛向下 · 系统调查
          </div>
          <div
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 21,
              color: THEME.inkMuted,
              marginTop: 6,
            }}
          >
            讨论剖析 · 去粗取精 · 去伪存真
          </div>
        </div>

        {/* Right Column: 是 Label */}
        <div
          style={{
            position: 'absolute',
            top: 395,
            left: CONVERGE_X + 20,
            opacity: arrowDraw,
            transform: `translateY(${(1 - stage3P) * 18}px)`,
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 48,
              fontWeight: 900,
              color: THEME.vermilion,
            }}
          >
            是
          </div>
          <div
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 22,
              color: THEME.inkMuted,
            }}
          >
            内在规律与正确决策路线
          </div>
        </div>

        {/* Final Archival Banner: 实 事 求 是 */}
        <div
          style={{
            position: 'absolute',
            bottom: 165,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: bannerP,
            transform: `scale(${0.9 + 0.1 * bannerP})`,
          }}
        >
          <div
            style={{
              backgroundColor: THEME.vermilion,
              color: '#F7EFE0',
              padding: '16px 64px',
              border: `3px solid ${THEME.ink}`,
              boxShadow: '8px 8px 0 rgba(28,24,21,0.28)',
              fontFamily: THEME.fontSerif,
              fontSize: 52,
              fontWeight: 900,
              letterSpacing: '0.42em',
              paddingLeft: 86,
            }}
          >
            实事求是
          </div>
        </div>
      </PaperBackdrop>
    </AbsoluteFill>
  );
};
