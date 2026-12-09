import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../../components/CameraImage';
import { RedSeal } from '../../components/RedSeal';
import { beatStart } from '../../data/storyboard';
import { SceneProps } from '../../OpposeBookWorship';
import { THEME } from '../../styles/theme';

export const Ep2Act2MaoLetter: React.FC<SceneProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const keys = keysFromBeats(beats, [
    { x: 0.52, y: 0.5, z: 1.0 }, // 完整版画与左账本构图
    { x: 0.64, y: 0.48, z: 1.18 }, // 温和推近毛泽东阅信神态（仍保留左侧文字空间）
  ]);

  const b1 = beatStart(beats, 1);

  const p1 = spring({
    frame: frame - 10,
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const p2 = spring({
    frame: frame - b1 - 6,
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  return (
    <AbsoluteFill>
      <CameraImage src="images/ep2/ep2_shot2_mao_letter.jpg" keys={keys} moveFrames={40} />

      {/* Left ledger-paper archival metadata block */}
      <div
        style={{
          position: 'absolute',
          top: 160,
          left: 110,
          width: 520,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div
          style={{
            opacity: p1,
            transform: `translateY(${(1 - p1) * 18}px)`,
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontSans,
              fontSize: 22,
              fontWeight: 700,
              color: THEME.vermilion,
              letterSpacing: '0.16em',
            }}
          >
            1930年1月5日 · 上杭古田赖坊
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: THEME.fontSerif,
              fontSize: 58,
              fontWeight: 900,
              color: THEME.ink,
              lineHeight: 1.24,
            }}
          >
            《星星之火，
            <br />
            可以燎原》
          </div>
        </div>

        {frame >= b1 && (
          <div
            style={{
              opacity: p2,
              transform: `translateY(${(1 - p2) * 18}px)`,
              borderLeft: `5px solid ${THEME.vermilion}`,
              paddingLeft: 22,
              backgroundColor: 'rgba(247, 239, 224, 0.85)',
              paddingTop: 12,
              paddingBottom: 12,
              paddingRight: 18,
              fontFamily: THEME.fontSerif,
              fontSize: 26,
              color: THEME.inkMuted,
              lineHeight: 1.65,
            }}
          >
            原题《时局估量和红军行动问题》
            <br />
            古田“协成店”油灯下连夜写成
            <br />
            七千余字长信 · 冷静剖析全局
          </div>
        )}

        <RedSeal
          lines={['古田', '长信']}
          delayFrames={b1 + 24}
          size={108}
          rotation={-5}
        />
      </div>
    </AbsoluteFill>
  );
};
