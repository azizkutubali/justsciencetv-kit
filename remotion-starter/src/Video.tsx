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

// Rule I2: whip join. Wrap a shot's drawing in <WhipIn> to smear it in over 5 frames.
export const WhipIn: React.FC<{ from?: "up" | "down" | "left" | "right"; children: React.ReactNode }> = ({ from = "up", children }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, 1 - f / 5);
  const d = 160 * k * k;
  const [x, y] = { up: [0, -d], down: [0, d], left: [-d, 0], right: [d, 0] }[from];
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px)`, filter: k > 0.02 ? `blur(${24 * k}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// Rule I5: tools/place_sfx.py writes sfx_cues (start frame, offset into the file, length, volume) so each
// whoosh or ding peaks exactly on its word. This track only plays them; edit shots, not frames.
type Cue = { frame: number; from_frame: number; frames: number; sound: string; volume: number };
const CUES: Cue[] = ((spec as { sfx_cues?: Cue[] }).sfx_cues ?? []);
const SfxTrack: React.FC = () => (
  <>
    {CUES.map((c, i) => (
      <Sequence key={i} from={c.frame} durationInFrames={c.frames} name={`sfx ${c.sound}`}>
        <Audio
          src={staticFile(`sfx/${c.sound}.mp3`)}
          trimBefore={c.from_frame}
          volume={(f) => c.volume * Math.min(1, (c.frames - f) / 3)}
        />
      </Sequence>
    ))}
  </>
);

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
      <SfxTrack />
    </AbsoluteFill>
  );
};
