// Video 003: black box Short (~3 min). New drawings in Scenes.tsx; plumbing from remotion-starter.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { Captions } from "./Captions";
import { C } from "./theme";
import { FPS } from "./timing";
import * as Sc from "./Scenes";

export { FPS };
const scenes = spec.scenes;
export const COVER_FRAMES = 15; // Rule D6: 0.5 s cover card.
export const TOTAL_FRAMES = COVER_FRAMES + Math.ceil(scenes[scenes.length - 1].end * FPS) + 20;

const MAP: Record<string, React.FC<{ dur: number }>> = {
  S01_hook: Sc.S01, S02_myth: Sc.S02, S03_what: Sc.S03, S04_break: Sc.S04, S05_module: Sc.S05,
  S06_layers: Sc.S06, S07_chips: Sc.S07, S08_test_intro: Sc.S08, S09_impact: Sc.S09, S10_crush: Sc.S10,
  S11_fire: Sc.S11, S12_slowburn: Sc.S12, S13_water: Sc.S13, S14_tail: Sc.S14, S15_beacon: Sc.S15,
  S16_orange: Sc.S16, S17_lab: Sc.S17, S18_ending: Sc.S18,
};

export const Video: React.FC<{ noCaptions?: boolean; noCover?: boolean }> = ({ noCaptions, noCover }) => {
  const starts = scenes.map((s) => Math.round(s.start * FPS));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {!noCover && (
        <Sequence durationInFrames={COVER_FRAMES} name="cover card">
          <Img src={staticFile("cover.png")} style={{ width: 1080, height: 1920 }} />
        </Sequence>
      )}
      <Sequence from={noCover ? 0 : COVER_FRAMES} name="video">
        {scenes.map((s, i) => {
          const from = i === 0 ? 0 : starts[i];
          const to = i + 1 < scenes.length ? starts[i + 1] : TOTAL_FRAMES;
          const Comp = MAP[s.id];
          return (
            <Sequence key={s.id} from={from} durationInFrames={to - from} name={s.id}>
              <Comp dur={to - from} />
            </Sequence>
          );
        })}
        {!noCaptions && <Captions />}
        {!noCover && <Audio src={staticFile("final_mix.mp3")} />}
      </Sequence>
    </AbsoluteFill>
  );
};
