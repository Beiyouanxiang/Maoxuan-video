import React from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CameraImage, keysFromBeats } from '../components/CameraImage';
import { SceneProps } from '../OpposeBookWorship';
import { beatStart } from '../data/storyboard';
import { THEME } from '../styles/theme';

export const Act2MaoXunwu: React.FC<SceneProps> = ({
  durationInFrames,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badge1P = spring({
    frame: frame - beatStart(beats, 1),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const badge2P = spring({
    frame: frame - beatStart(beats, 2),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <AbsoluteFill>
      <CameraImage
        src="images/shot_mao_xunwu.jpg"
        keys={keysFromBeats(beats, [
          // 新图：人物画框在右侧（x 0.39–0.97），左侧空白纸面放信息卡
          { x: 0.5, y: 0.5, z: 1.0 }, // 全景
          { x: 0.65, y: 0.45, z: 1.3 }, // 推向围坐讲述的群众，毛泽东仍在画内
          { x: 0.56, y: 0.46, z: 1.35 }, // 毛泽东与笔记本，头顶留空间
        ])}
      />

      {/* 左侧空白纸面上的排版文字（不加框） */}
      <div
        style={{
          position: 'absolute',
          top: 300,
          left: 110,
          width: 380,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div
          style={{
            opacity: badge1P,
            transform: `translateY(${(1 - badge1P) * 16}px)`,
          }}
        >
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 58,
              fontWeight: 800,
              color: THEME.ink,
              letterSpacing: '0.04em',
            }}
          >
            11 人调查会
          </div>
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 30,
              color: THEME.inkMuted,
              marginTop: 10,
            }}
          >
            历时十余天
          </div>
          <div
            style={{
              fontFamily: THEME.fontSerif,
              fontSize: 24,
              color: THEME.inkMuted,
              marginTop: 18,
              lineHeight: 1.7,
            }}
          >
            老秀才 · 杂货店伙计 · 手工业者
            <br />
            穷苦农民 · 当地干部
          </div>
        </div>

        <div
          style={{
            opacity: badge2P,
            transform: `translateY(${(1 - badge2P) * 16}px)`,
            marginTop: 18,
            borderLeft: `4px solid ${THEME.vermilion}`,
            paddingLeft: 20,
            fontFamily: THEME.fontSerif,
            fontSize: 32,
            fontWeight: 700,
            color: THEME.vermilion,
            letterSpacing: '0.04em',
            lineHeight: 1.5,
          }}
        >
          “眼睛向下，
          <br />
          自称小学生”
        </div>
      </div>
    </AbsoluteFill>
  );
};
