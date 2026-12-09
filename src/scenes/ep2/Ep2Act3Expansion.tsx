import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../../components/CameraImage';
import { beatStart } from '../../data/storyboard';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

const STEPS = [
  {
    num: '01',
    title: '反对“流寇主义”',
    desc: '拒绝单纯流动游击、坐等全国高潮从天而降',
  },
  {
    num: '02',
    title: '建立红色根据地',
    desc: '有计划地建设政权，深入开展土地革命',
  },
  {
    num: '03',
    title: '波浪式稳步推进',
    desc: '用局部红色政权的扩大，主动促成全国高潮',
  },
];

export const Ep2Act3Expansion: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const keys = keysFromBeats(beats, [
    { x: 0.34, y: 0.48, z: 1.32 }, // 聚焦山间红色星火核心
    { x: 0.48, y: 0.5, z: 1.16 }, // 镜头拉远展现波浪环向外扩散
    { x: 0.54, y: 0.5, z: 1.02 }, // 全景冲破黑色封锁线
  ]);

  let active = 0;
  for (let i = 0; i < STEPS.length; i++) {
    if (frame >= beatStart(beats, i)) active = i;
  }

  return (
    <AbsoluteFill>
      <CameraImage src="images/ep2/ep2_shot4_base_expansion.jpg" keys={keys} moveFrames={36} />

      {/* Right-side archival strategy stack */}
      <div
        style={{
          position: 'absolute',
          top: 145,
          right: 110,
          width: 470,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {STEPS.map((st, idx) => {
          const at = beatStart(beats, idx);
          if (frame < at) return null;
          const p = spring({
            frame: frame - at,
            fps,
            config: { damping: 16, stiffness: 135 },
          });
          const isCurrent = idx === active;

          return (
            <div
              key={idx}
              style={{
                opacity: p,
                transform: `translateX(${(1 - p) * 28}px)`,
                backgroundColor: 'rgba(247, 239, 224, 0.95)',
                border: `2.5px solid ${isCurrent ? THEME.vermilion : THEME.ink}`,
                borderLeft: `7px solid ${THEME.vermilion}`,
                padding: '18px 24px',
                boxShadow: '6px 6px 0 rgba(28, 24, 21, 0.25)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    fontFamily: THEME.fontSerif,
                    fontSize: 28,
                    fontWeight: 900,
                    color: THEME.vermilion,
                  }}
                >
                  {st.num}
                </span>
                <span
                  style={{
                    fontFamily: THEME.fontSerif,
                    fontSize: 30,
                    fontWeight: 800,
                    color: THEME.ink,
                  }}
                >
                  {st.title}
                </span>
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: THEME.fontSans,
                  fontSize: 20,
                  color: THEME.inkMuted,
                  lineHeight: 1.45,
                }}
              >
                {st.desc}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
