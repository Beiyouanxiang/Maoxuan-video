import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PaperBackdrop } from '../../components/PaperBackdrop';
import { beatStart } from '../../data/storyboard';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

const CONTRADICTIONS = [
  { label: '帝国主义争夺', y: 490 },
  { label: '各派军阀混战', y: 565 },
  { label: '劳资阶层对立', y: 640 },
  { label: '农民土地危机', y: 715 },
];

export const Ep2Act4Essence: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const b0 = beatStart(beats, 0);
  const b1 = beatStart(beats, 1);
  const b2 = beatStart(beats, 2);

  const p0 = spring({ frame: frame - b0 - 6, fps, config: { damping: 16, stiffness: 120 } });
  const p1 = spring({ frame: frame - b1 - 4, fps, config: { damping: 16, stiffness: 120 } });
  const p2 = spring({ frame: frame - b2 - 4, fps, config: { damping: 15, stiffness: 120 } });

  const arrowDraw = interpolate(frame - b2, [4, 28], [460, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <PaperBackdrop showLedgerGrid>
        {/* Main title */}
        <div
          style={{
            position: 'absolute',
            top: 128,
            left: 110,
            opacity: p0,
            fontFamily: THEME.fontSerif,
            fontSize: 44,
            fontWeight: 900,
            color: THEME.ink,
          }}
        >
          穿透表象：为什么“星星之火，可以燎原”？
        </div>

        {/* TOP LAYER: 表层现象（静态快照） */}
        <div
          style={{
            position: 'absolute',
            top: 215,
            left: 110,
            right: 110,
            height: 150,
            opacity: p0,
            transform: `translateY(${(1 - p0) * 16}px)`,
            backgroundColor: 'rgba(28, 24, 21, 0.05)',
            border: `2px dashed ${THEME.inkMuted}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 48px',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: THEME.fontSans,
                fontSize: 20,
                fontWeight: 700,
                color: THEME.inkMuted,
                letterSpacing: '0.12em',
              }}
            >
              表层视角 · 静态快照
            </div>
            <div
              style={{
                fontFamily: THEME.fontSerif,
                fontSize: 34,
                fontWeight: 800,
                color: THEME.ink,
                marginTop: 6,
              }}
            >
              敌强我弱 · 兵力悬殊 · 根据地狭小
            </div>
          </div>

          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 30,
              fontWeight: 700,
              color: THEME.inkMuted,
              border: `2px solid ${THEME.inkMuted}`,
              padding: '10px 26px',
              textDecoration: frame >= b1 ? 'line-through' : 'none',
            }}
          >
            误判：红旗打不了多久
          </div>
        </div>

        {/* SVG Converging Arrows from 4 contradictions -> Spark -> Prairie Fire */}
        <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
          {/* Downward penetration arrow from surface to deep layer */}
          {frame >= b1 && (
            <g opacity={p1}>
              <line
                x1="990"
                y1="365"
                x2="990"
                y2="474"
                stroke={THEME.vermilion}
                strokeWidth="4"
                strokeDasharray="7 5"
              />
              <polygon points="980,468 1000,468 990,486" fill={THEME.vermilion} />
            </g>
          )}

          {/* 4 contradiction lines converging into the central spark node */}
          {frame >= b1 &&
            CONTRADICTIONS.map((c, idx) => (
              <path
                key={idx}
                d={`M 480 ${c.y} C 680 ${c.y}, 740 600, 880 600`}
                fill="none"
                stroke={THEME.ink}
                strokeWidth="2.5"
                strokeDasharray="6 5"
                opacity={p1 * 0.78}
              />
            ))}

          {/* Central "满地干柴 + 星火" circle */}
          {frame >= b1 && (
            <g transform={`translate(990, 600) scale(${0.75 + 0.25 * p1})`} opacity={p1}>
              <circle r={108} fill={THEME.paperCard} stroke={THEME.ink} strokeWidth="4" />
              <circle
                r={92}
                fill={THEME.vermilionSoft}
                stroke={THEME.vermilion}
                strokeWidth="2.5"
                strokeDasharray="12 6"
              />
              <text
                x="0"
                y="-6"
                textAnchor="middle"
                fill={THEME.vermilion}
                fontFamily={THEME.fontSerif}
                fontSize="40"
                fontWeight="900"
              >
                满地干柴
              </text>
              <text
                x="0"
                y="34"
                textAnchor="middle"
                fill={THEME.ink}
                fontFamily={THEME.fontSans}
                fontSize="22"
                fontWeight="700"
              >
                一点星火即燃
              </text>
            </g>
          )}

          {/* Right converging vermilion arrow pointing to 燎原 */}
          {frame >= b2 && (
            <g opacity={p2}>
              <line
                x1="1102"
                y1="600"
                x2="1420"
                y2="600"
                stroke={THEME.vermilion}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray="460"
                strokeDashoffset={arrowDraw}
              />
              <polygon points="1410,582 1410,618 1446,600" fill={THEME.vermilion} />
            </g>
          )}
        </svg>

        {/* Bottom-left: 4 structural contradiction pills */}
        {frame >= b1 && (
          <div
            style={{
              position: 'absolute',
              top: 416,
              left: 110,
              fontFamily: THEME.fontSans,
              fontSize: 20,
              fontWeight: 700,
              color: THEME.vermilion,
              letterSpacing: '0.12em',
              opacity: p1,
            }}
          >
            本质洞察 · 底层四重结构性矛盾
          </div>
        )}

        {frame >= b1 &&
          CONTRADICTIONS.map((c, idx) => {
            const q = spring({
              frame: frame - (b1 + idx * 8),
              fps,
              config: { damping: 16, stiffness: 135 },
            });
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: 110,
                  top: c.y - 26,
                  width: 360,
                  opacity: q,
                  transform: `translateX(${(1 - q) * -20}px)`,
                  backgroundColor: THEME.paperCard,
                  border: `2px solid ${THEME.ink}`,
                  borderLeft: `6px solid ${THEME.vermilion}`,
                  padding: '10px 20px',
                  fontFamily: THEME.fontSerif,
                  fontSize: 25,
                  fontWeight: 800,
                  color: THEME.ink,
                  boxShadow: '4px 4px 0 rgba(28,24,21,0.16)',
                }}
              >
                {c.label}
              </div>
            );
          })}

        {/* Right Finale Box: 可以燎原 */}
        {frame >= b2 && (
          <div
            style={{
              position: 'absolute',
              left: 1465,
              top: 505,
              width: 345,
              opacity: p2,
              transform: `scale(${0.88 + 0.12 * p2})`,
              backgroundColor: THEME.vermilion,
              color: '#F7EFE0',
              border: `3px solid ${THEME.ink}`,
              boxShadow: '8px 8px 0 rgba(28, 24, 21, 0.28)',
              padding: '28px 32px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: THEME.fontSerif,
                fontSize: 52,
                fontWeight: 900,
                letterSpacing: '0.14em',
              }}
            >
              可以燎原
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: THEME.fontSans,
                fontSize: 22,
                color: 'rgba(247, 239, 224, 0.9)',
              }}
            >
              根据地波浪式推进 · 促成高潮
            </div>
          </div>
        )}
      </PaperBackdrop>
    </AbsoluteFill>
  );
};
