import React from 'react';
import { Composition } from 'remotion';
import { OpposeBookWorship } from './OpposeBookWorship';
import { SingleSpark } from './SingleSpark';
import { TIMELINE } from './data/storyboard';
import { EP2_TIMELINE } from './data/ep2_storyboard';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="OpposeBookWorship"
        component={OpposeBookWorship}
        durationInFrames={TIMELINE.totalFrames}
        fps={TIMELINE.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="SingleSpark"
        component={SingleSpark}
        durationInFrames={EP2_TIMELINE.totalFrames}
        fps={EP2_TIMELINE.fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
