// Video 002 long-form: submarine too deep. NEW drawings (Parts.tsx, Scenes.tsx); plumbing from remotion-starter-16x9.
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { Captions } from "./Captions";
import { C } from "./theme";
import { FPS } from "./timing";
import { Frame } from "./Parts";
import { SCENES } from "./Scenes";

export { FPS };
const scenes = spec.scenes;
export const TOTAL_FRAMES = Math.ceil(scenes[scenes.length - 1].end * FPS) + 30;

const SceneVisual: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame();
  const S = SCENES[id];
  return <Frame>{S ? <S f={f} dur={dur} /> : null}</Frame>;
};

export const Video: React.FC<{ noCaptions?: boolean; music?: boolean }> = ({ noCaptions, music }) => {
  const starts = scenes.map((s) => Math.round(s.start * FPS));
  return (
    <AbsoluteFill style={{ background: C.waterDeep }}>
      {scenes.map((s, i) => {
        const from = i === 0 ? 0 : starts[i];
        const to = i + 1 < scenes.length ? starts[i + 1] : TOTAL_FRAMES;
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from} name={s.id}>
            <SceneVisual id={s.id} dur={to - from} />
          </Sequence>
        );
      })}
      {!noCaptions && <Captions />}
      <Audio src={staticFile(music ? "final_mix.mp3" : "voiceover.mp3")} />
    </AbsoluteFill>
  );
};
