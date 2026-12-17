// Pilot: the same video layers, but the background is the Blender render of seconds 50.5-70.5 instead of Scene3D.
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FPS, SHOTS, shotIndex, clamp01 } from "./state";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import spec from "./scenes.json";

export const PILOT_START_S = 50.5;
const START = Math.round(PILOT_START_S * FPS);

const Whip: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const i = shotIndex(t), sh = SHOTS[i];
  const k = sh.join === "whip" && i > 0 ? clamp01(1 - ((t - sh.t) * FPS) / 5) : 0;
  return <AbsoluteFill style={{ transform: `translateY(${-170 * k * k}px)`, filter: k > 0.02 ? `blur(${26 * k}px)` : undefined }}>{children}</AbsoluteFill>;
};

type Cue = { frame: number; from_frame: number; frames: number; sound: string; volume: number };
const CUES: Cue[] = ((spec as { sfx_cues?: Cue[] }).sfx_cues ?? []);

const Inner: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#161616" }}>
      <Whip t={t}>
        <Sequence from={START}><OffthreadVideo src={staticFile("pilot_blender.mp4")} style={{ width: 1080, height: 1920 }} muted /></Sequence>
      </Whip>
      <Overlays t={t} />
      <Captions t={t} />
      <Audio src={staticFile("voiceover.mp3")} />
      {CUES.filter((c) => c.frame >= START - 10 && c.frame < START + 600).map((c, i) => (
        <Sequence key={i} from={c.frame} durationInFrames={c.frames}>
          <Audio src={staticFile(`sfx/${c.sound === "ding" ? "ding-loud" : c.sound}.mp3`)} trimBefore={c.from_frame} volume={(f) => (c.sound === "ding" ? 1 : c.volume) * Math.min(1, (c.frames - f) / 3)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Pilot: React.FC = () => (
  <Sequence from={-START} durationInFrames={START + 600}><Inner /></Sequence>
);
