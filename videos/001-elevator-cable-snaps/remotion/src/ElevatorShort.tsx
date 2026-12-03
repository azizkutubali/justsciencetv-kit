import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { Captions } from "./Captions";
import { Stage } from "./Stage";
import { sceneState } from "./states";

export const FPS = 30;
const scenes = spec.scenes;
export const TOTAL_FRAMES =
  Math.ceil(scenes[scenes.length - 1].end * FPS) + 15;

const Clouds: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (frame / FPS) * 6;
  const cloud = (x: number, y: number, k: number) => (
    <g transform={`translate(${((x + drift * k) % 1500) - 200} ${y}) scale(${k})`} opacity={0.92}>
      <ellipse cx={0} cy={0} rx={110} ry={42} fill="#fff" />
      <ellipse cx={-60} cy={-24} rx={62} ry={44} fill="#fff" />
      <ellipse cx={30} cy={-34} rx={72} ry={50} fill="#fff" />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {cloud(100, 180, 1.1)}
      {cloud(700, 330, 0.8)}
      {cloud(1000, 520, 0.9)}
      {cloud(380, 600, 0.7)}
    </svg>
  );
};

const SceneVisual: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame();
  const st = sceneState(id, f, dur, FPS);
  return <Stage st={st} />;
};

export const ElevatorShort: React.FC = () => {
  const starts = scenes.map((s) => Math.round(s.start * FPS));
  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(180deg, #8ecae6 0%, #cfe9fb 45%, #eaf6ff 100%)" }}
    >
      <Clouds />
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
