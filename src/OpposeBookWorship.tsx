import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { SubtitleBar } from './components/SubtitleBar';
import { Act1Crisis } from './scenes/Act1Crisis';
import { Act2MaoXunwu } from './scenes/Act2MaoXunwu';
import { Act2XunwuData } from './scenes/Act2XunwuData';
import { Act3MaoWriting } from './scenes/Act3MaoWriting';
import { Act3Quotes } from './scenes/Act3Quotes';
import { Act4ConceptFlow } from './scenes/Act4ConceptFlow';
import { Act5TakeawayCard } from './scenes/Act5TakeawayCard';
import { Act5Ending } from './scenes/Act5Ending';
import { THEME } from './styles/theme';
import { BeatTiming, SceneTiming, STORYBOARD, TIMELINE } from './data/storyboard';
import { ChapterCard } from './scenes/ChapterCard';
import { RunningHeader } from './components/RunningHeader';
import { PaperBackdrop } from './components/PaperBackdrop';

// 无配音版：时长由 src/data/storyboard.ts 的阅读时长决定。
// 配乐由 scripts/generate_score.py 按分镜生成（Morris 方法：纯钢琴，换幕换和弦）；分镜改动后需重新运行。
// 配音定稿后再加回旁白 <Audio>，并让时间轴跟随配音时间戳。
const BGM_VOLUME = 1; // 配乐已按 loudnorm -18 LUFS 处理；加回旁白时再压低

export interface SceneProps {
  durationInFrames: number;
  beats: BeatTiming[];
}

/**
 * Morris 式转场：不做交叉溶解。
 * 每幕最后 0.8 s 全部内容（含页眉）以 smoothstep 淡回同一张纸面；
 * 下一幕先停在纸面 0.1 s，再用 0.7 s 三次 ease-out 淡入。
 */
const FADE_IN_DELAY = 3; // 0.1 s 纸面停顿
const FADE_IN = 21; // 0.7 s
const FADE_OUT = 24; // 0.8 s
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

const SceneFade: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const a =
    easeOut((frame - FADE_IN_DELAY) / FADE_IN) *
    smooth((durationInFrames - frame) / FADE_OUT);
  return <AbsoluteFill style={{ opacity: a }}>{children}</AbsoluteFill>;
};

const SCENES: Record<string, React.FC<SceneProps>> = {
  act1_crisis: Act1Crisis,
  act2a_mao_xunwu: Act2MaoXunwu,
  act2b_xunwu_data: Act2XunwuData,
  act3a_mao_writing: Act3MaoWriting,
  act3b_quotes: Act3Quotes,
  act4_concept_flow: Act4ConceptFlow,
  act5a_takeaway_card: Act5TakeawayCard,
  act5b_ending: Act5Ending,
};

export const OpposeBookWorship: React.FC = () => {
  const renderScene = (scene: SceneTiming) => {
    const def = STORYBOARD.find((d) => d.id === scene.id);
    if (def?.chapter) {
      return <ChapterCard durationInFrames={scene.durationInFrames} {...def.chapter} />;
    }
    const Comp = SCENES[scene.id];
    return Comp ? (
      <>
        <Comp durationInFrames={scene.durationInFrames} beats={scene.beats} />
        {def?.header && <RunningHeader {...def.header} />}
      </>
    ) : null;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.paperBg }}>
      {/* 所有幕共用同一张纸：转场时内容淡出后露出的就是它 */}
      <PaperBackdrop showLedgerGrid={false} />
      <Audio src={staticFile('audio/score.mp3')} volume={BGM_VOLUME} />

      {TIMELINE.scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={scene.title}
        >
          <SceneFade durationInFrames={scene.durationInFrames}>
            {renderScene(scene)}
          </SceneFade>
        </Sequence>
      ))}

      <SubtitleBar captions={TIMELINE.captions} />
    </AbsoluteFill>
  );
};
