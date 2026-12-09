import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PaperBackdrop } from '../../components/PaperBackdrop';
import { RedSeal } from '../../components/RedSeal';
import { beatStart } from '../../data/storyboard';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

const TAKEAWAYS = [
  {
    num: '01',
    title: '别用“静态快照”预测未来',
    body: '低谷时只盯着眼前强弱对比，必然悲观；要看懂底层的结构性矛盾与长期趋势。',
  },
  {
    num: '02',
    title: '真正的乐观来自冷静分析，而非盲目打气',
    body: '信心不是靠喊口号喊出来的，而是把局势拆透、看清底层逻辑之后的笃定。',
  },
  {
    num: '03',
    title: '先扎牢小根据地，再谈燎原',
    body: '别坐等完美时机从天而降，先把手里的一小块根据地做实，用局部突破撬动全局。',
  },
];

export const Ep2Act5Takeaway: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame: frame - 6,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <AbsoluteFill>
      <PaperBackdrop showLedgerGrid>
        <div
          style={{
            position: 'absolute',
            inset: '78px 110px 110px 110px',
            backgroundColor: THEME.paperCard,
            border: `3.5px solid ${THEME.ink}`,
            boxShadow: '12px 12px 0 rgba(28, 24, 21, 0.22)',
            padding: '48px 64px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: cardEnter,
            transform: `translateY(${(1 - cardEnter) * 20}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 12,
              border: `1.5px solid ${THEME.ledgerRedLine}`,
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: `2.5px solid ${THEME.ink}`,
              paddingBottom: 22,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: THEME.fontSans,
                  fontSize: 22,
                  fontWeight: 700,
                  color: THEME.vermilion,
                  letterSpacing: '0.16em',
                }}
              >
                一页总结 · 学习心得卡片（可截图收藏）
              </div>
              <div
                style={{
                  fontFamily: THEME.fontSerif,
                  fontSize: 50,
                  fontWeight: 900,
                  color: THEME.ink,
                  marginTop: 8,
                }}
              >
                读《星星之火，可以燎原》（1930）· 我们能学到什么？
              </div>
            </div>

            <RedSeal
              lines={['毛选', '笔记']}
              delayFrames={16}
              size={108}
              rotation={-6}
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              marginTop: 24,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            {TAKEAWAYS.map((item, idx) => {
              const trigger = beatStart(beats, idx + 1);
              if (frame < trigger) return null;
              const p = spring({
                frame: frame - trigger,
                fps,
                config: { damping: 16, stiffness: 125 },
              });

              return (
                <div
                  key={idx}
                  style={{
                    opacity: p,
                    transform: `translateX(${(1 - p) * -28}px)`,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 28,
                    backgroundColor: 'rgba(242, 231, 211, 0.65)',
                    borderLeft: `7px solid ${THEME.vermilion}`,
                    padding: '22px 28px',
                  }}
                >
                  <div
                    style={{
                      fontFamily: THEME.fontSerif,
                      fontSize: 48,
                      fontWeight: 900,
                      color: THEME.vermilion,
                      lineHeight: 1.05,
                      minWidth: 74,
                    }}
                  >
                    {item.num}
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: THEME.fontSerif,
                        fontSize: 33,
                        fontWeight: 800,
                        color: THEME.ink,
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontFamily: THEME.fontSans,
                        fontSize: 24,
                        color: THEME.inkMuted,
                        marginTop: 8,
                        lineHeight: 1.5,
                      }}
                    >
                      {item.body}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              borderTop: `1.5px dashed ${THEME.inkMuted}`,
              paddingTop: 16,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: THEME.fontSerif,
              fontSize: 22,
              color: THEME.inkMuted,
            }}
          >
            <span>核心金句：穿透现象看本质 · 建设根据地波浪式推进</span>
            <span>篇目档案 · 1930年1月5日 · 福建古田</span>
          </div>
        </div>
      </PaperBackdrop>
    </AbsoluteFill>
  );
};
