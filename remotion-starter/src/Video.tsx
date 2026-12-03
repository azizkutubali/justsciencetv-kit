// STARTER PLUMBING ONLY. Captions, scene sequencing and audio are here.
// Replace <SceneVisual> with NEW drawings made for THIS video (see CHANNEL_RULES.md section A).
// Never copy a previous video's drawings and just change the labels.
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json"; // replace with videos/NNN/audio/scenes_timed.json
import { Captions } from "./Captions";

export const FPS = 30;
const scenes = spec.scenes;
export const TOTAL_FRAMES = Math.ceil(scenes[scenes.length - 1].end * FPS) + 15;

// TODO: build this per video. 'id' tells you which scene; 'f' is the frame inside the scene.
const SceneVisual: React.FC<{ id: string; dur: number }> = ({ id }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", color: "#fff", fontSize: 48, fontFamily: "sans-serif" }}>
      {id} (frame {f})
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const starts = scenes.map((s) => Math.round(s.start * FPS));
  return (
    <AbsoluteFill style={{ background: "#1d3557" }}>
      {scenes.map((s, i) => {
        const from = starts[i];
        const to = i + 1 < scenes.length ? starts[i + 1] : TOTAL_FRAMES;
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from} name={s.id}>
            <SceneVisual id={s.id} dur={to - from} />
          </Sequence>
        );
      })}
      <Captions />
      <Audio src={staticFile("voiceover.mp3")} />
    </AbsoluteFill>
  );
};
