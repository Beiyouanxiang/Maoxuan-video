import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { PaperBackdrop } from './components/PaperBackdrop';
import { RunningHeader } from './components/RunningHeader';
import { SubtitleBar } from './components/SubtitleBar';
import { EP2_STORYBOARD, EP2_TIMELINE } from './data/ep2_storyboard';
import { SceneTiming } from './data/storyboard';
import { SceneProps } from './OpposeBookWorship';
import { ChapterCard } from './scenes/ChapterCard';
import { Ep2Act1Question } from './scenes/ep2/Ep2Act1Question';
import { Ep2Act2MaoLetter } from './scenes/ep2/Ep2Act2MaoLetter';
import { Ep2Act3DryWood } from './scenes/ep2/Ep2Act3DryWood';
import { Ep2Act3Expansion } from './scenes/ep2/Ep2Act3Expansion';
import { Ep2Act4Essence } from './scenes/ep2/Ep2Act4Essence';
import { Ep2Act5Ending } from './scenes/ep2/Ep2Act5Ending';
import { Ep2Act5Takeaway } from './scenes/ep2/Ep2Act5Takeaway';
import { THEME } from './styles/theme';

const FADE_IN_DELAY = 3;
const FADE_IN = 21;
const FADE_OUT = 24;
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

const EP2_SCENES: Record<string, React.FC<SceneProps>> = {
  ep2_act1_question: Ep2Act1Question,
  ep2_act2_mao_letter: Ep2Act2MaoLetter,
  ep2_act3a_dry_wood: Ep2Act3DryWood,
  ep2_act3b_expansion: Ep2Act3Expansion,
  ep2_act4_essence: Ep2Act4Essence,
  ep2_act5a_takeaway: Ep2Act5Takeaway,
  ep2_act5b_ending: Ep2Act5Ending,
};

export const SingleSpark: React.FC = () => {
  const renderScene = (scene: SceneTiming) => {
    const def = EP2_STORYBOARD.find((d) => d.id === scene.id);
    if (def?.chapter) {
      return <ChapterCard durationInFrames={scene.durationInFrames} {...def.chapter} />;
    }
    const Comp = EP2_SCENES[scene.id];
    return Comp ? (
      <>
        <Comp durationInFrames={scene.durationInFrames} beats={scene.beats} />
        {def?.header && <RunningHeader {...def.header} />}
      </>
    ) : null;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.paperBg }}>
      <PaperBackdrop showLedgerGrid={false} />
      <Audio src={staticFile('audio/ep2_score.mp3')} volume={1} />

      {EP2_TIMELINE.scenes.map((scene) => (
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

      <SubtitleBar captions={EP2_TIMELINE.captions} />
    </AbsoluteFill>
  );
};
