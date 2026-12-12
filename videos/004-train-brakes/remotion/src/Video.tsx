import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { FPS, SHOTS, shotIndex, clamp01 } from "./state";
import { Scene3D } from "./Train3D";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";

export { FPS };

// Rule I2: whip join. Smear in over 5 frames.
const Whip: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const i = shotIndex(t);
  const sh = SHOTS[i];
  const f = (t - sh.t) * FPS;
  const k = sh.join === "whip" && i > 0 ? clamp01(1 - f / 5) : 0;
  const d = 170 * k * k;
  return <AbsoluteFill style={{ transform: `translateY(${-d}px)`, filter: k > 0.02 ? `blur(${26 * k}px)` : undefined }}>{children}</AbsoluteFill>;
};

type Cue = { frame: number; from_frame: number; frames: number; sound: string; volume: number };
const CUES: Cue[] = ((spec as { sfx_cues?: Cue[] }).sfx_cues ?? []);
const SfxTrack: React.FC = () => (
  <>
    {CUES.map((c, i) => (
      <Sequence key={i} from={c.frame} durationInFrames={c.frames} name={`sfx ${c.sound}`}>
        <Audio src={staticFile(`sfx/${c.sound === "ding" ? "ding-loud" : c.sound}.mp3`)} trimBefore={c.from_frame} volume={(f) => (c.sound === "ding" ? 1 : c.volume) * Math.min(1, (c.frames - f) / 3)} />
      </Sequence>
    ))}
  </>
);

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: "#161616" }}>
      <Whip t={t}><Scene3D t={t} /></Whip>
      <Overlays t={t} />
      <Captions t={t} />
      <Audio src={staticFile("voiceover.mp3")} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
