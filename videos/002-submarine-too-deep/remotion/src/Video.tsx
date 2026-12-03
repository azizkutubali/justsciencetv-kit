// Video 002: submarine too deep. NEW drawings for this video (cartoon cutaway house style, navy + coral).
// Plumbing (Sequence per scene, captions, audio) comes from remotion-starter.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { Captions } from "./Captions";
import { C } from "./theme";
import { FPS } from "./timing";
import { Water, S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14 } from "./Cutaway";

export { FPS };
const scenes = spec.scenes;
export const TOTAL_FRAMES = Math.ceil(scenes[scenes.length - 1].end * FPS) + 15 + 15;
// Rule D6: 0.5 s cover card at the very start (pick it as the Shorts thumbnail). Everything else starts after it.
export const COVER_FRAMES = 15;
const CoverCard: React.FC = () => <Img src={staticFile("cover.png")} style={{ width: 1080, height: 1920 }} />;


const SceneVisual: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame();
  const d = (a: number, b: number) => interpolate(f, [0, dur], [a, b]);
  const body = (() => {
    switch (id) {
      case "S01_hook": return { depth: d(0.1, 0.5), el: <S01 dur={dur} /> };
      case "S02_setup": return { depth: d(0.2, 0.55), el: <S02 dur={dur} /> };
      case "S03_pressure": return { depth: d(0.3, 0.6), el: <S03 dur={dur} /> };
      case "S04_picture": return { depth: 0.65, el: <S04 /> };
      case "S05_tanks": return { depth: 0.3, el: <S05 /> };
      case "S06_limit": return { depth: 0.75, el: <S06 /> };
      case "S07_thresher": return { depth: 0.4, el: <S07 /> };
      case "S08_leak": return { depth: 0.7, el: <S08 /> };
      case "S09_ice": return { depth: 0.85, el: <S09 dur={dur} /> };
      case "S10_choke": return { depth: d(0.85, 1), el: <S10 dur={dur} /> };
      case "S11_loss": return { depth: 1, el: <S11 /> };
      case "S12_fix": return { depth: 0.5, el: <S12 /> };
      case "S13_result": return { depth: d(0.7, 0.05), el: <S13 dur={dur} /> };
      default: return { depth: 0.1, el: <S14 /> };
    }
  })();
  return (
    <>
      <Water depth={body.depth} />
      {body.el}
    </>
  );
};

export const Video: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => {
  const starts = scenes.map((s) => Math.round(s.start * FPS));
  return (
    <AbsoluteFill style={{ background: C.navyDeep }}>
      <Sequence durationInFrames={COVER_FRAMES} name="cover card">
        <CoverCard />
      </Sequence>
      <Sequence from={COVER_FRAMES} name="video">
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
      <Audio src={staticFile("final_mix.mp3")} />
      </Sequence>
    </AbsoluteFill>
  );
};
