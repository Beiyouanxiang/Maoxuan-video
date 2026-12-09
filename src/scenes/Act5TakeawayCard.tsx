import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PaperBackdrop } from '../components/PaperBackdrop';
import { RedSeal } from '../components/RedSeal';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

const TAKEAWAYS = [
  {
    num: '01',
    title: '警惕现代版的“本本主义”',
    body: '权威结论、流行方法论，甚至 AI 给的漂亮方案，未经一手验证，都是新式“本本”。',
  },
  {
    num: '02',
    title: '把“调研”当成解题本身',
    body: '答案不在会议室和 PPT 里，而在一线用户、真实账本和具体细节里。',
  },
  {
    num: '03',
    title: '结合自己的真实处境做判断',
    body: '好理论要和自身条件结合，照搬“标准答案”往往水土不服。',
  },
];

export const Act5TakeawayCard: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame: frame - 6,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  // Trigger each takeaway card right when its corresponding line starts
  const getItemTrigger = (idx: number) => beatStart(beats, idx + 1);

  return (
    <AbsoluteFill>
      <PaperBackdrop showLedgerGrid>
        <div
          style={{
            position: 'absolute',
            inset: '78px 110px 145px 110px',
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
          {/* Inner archival red border */}
          <div
            style={{
              position: 'absolute',
              inset: 12,
              border: `1.5px solid ${THEME.ledgerRedLine}`,
              pointerEvents: 'none',
            }}
          />

          {/* Card Header */}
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
                  fontSize: 52,
                  fontWeight: 900,
                  color: THEME.ink,
                  marginTop: 8,
                }}
              >
                读《反对本本主义》（1930）· 我们能学到什么？
              </div>
            </div>

            <RedSeal
              lines={['毛选', '笔记']}
              delayFrames={18}
              size={108}
              rotation={-6}
            />
          </div>

          {/* 3 Takeaway Items */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              marginTop: 26,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            {TAKEAWAYS.map((item, idx) => {
              const trigger = getItemTrigger(idx);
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
                    padding: '20px 28px',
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

          {/* Card Footer */}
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
            <span>核心金句：没有调查，就没有发言权 · 调查就是解决问题</span>
            <span>篇目档案 · 1930年5月 · 江西寻乌</span>
          </div>
        </div>
      </PaperBackdrop>
    </AbsoluteFill>
  );
};
