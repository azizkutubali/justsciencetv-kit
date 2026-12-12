// The rebuilt video: the new opening, then the shaft with one animated scene per idea.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Opening, OPENING_FRAMES } from "./Opening";
import { Captions, Chapter, FPS, paginate } from "./Video";
import { Shaft, SHAFT_W } from "./shaft";
import { B, C, W, WORDS } from "./kit";
import { SCENES1 } from "./scenes1";
import { SCENES2 } from "./scenes2";
import { SCENES3 } from "./scenes3";

const SCENES = [...SCENES1, ...SCENES2, ...SCENES3];
const RESUME = 39.75; // where paragraph 2 begins in the original recording
const SRC0 = Math.round(RESUME * FPS);
export const FULL_FRAMES = 481 * FPS;
export const SHIFT = RESUME - OPENING_FRAMES / FPS; // video time = recording time - SHIFT
const PAGES = paginate(WORDS.filter((w) => w.para > 0));
const starts = SCENES.map((s) => B(s.from) - 0.15);

const Stage: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0;
  while (i < SCENES.length - 1 && t >= starts[i + 1]) i++;
  const scene = SCENES[i];
  const since = t - starts[i];
  const k = interpolate(since, [0, 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = 1 + Math.min(0.035, Math.max(0, since) * 0.004);
  return (
    <AbsoluteFill style={{ background: C.plum }}>
      <svg width={1920} height={1080}>
        {!scene.full && <clipPath id="stage"><rect x={SHAFT_W} y={0} width={1920 - SHAFT_W} height={1080} /></clipPath>}
        <g clipPath={scene.full ? undefined : "url(#stage)"}>
          <g opacity={k} transform={`translate(${(1 - k) * (scene.full ? 0 : 140)} 0) translate(${scene.full ? 960 : 1240} 540) scale(${push}) translate(${scene.full ? -960 : -1240} -540)`}>
            {scene.draw(Math.max(t, B(scene.from)))}
          </g>
        </g>
        {!scene.full && <Shaft t={t} />}
      </svg>
    </AbsoluteFill>
  );
};

const at = (beat: number, word: string) => W(beat, word) - 0.1;
const CUES: [string, number, number][] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((p): [string, number, number] => ["whoosh", WORDS.find((w) => w.para === p)!.start - 0.45, 0.4]),
  ["ding", at(24, "turbodrill"), 0.85], ["ding", at(46, "basalt"), 0.8], ["ding", at(57, "broke"), 0.85],
  ["ding", at(62, "metres"), 0.85], ["ding", at(65, "eighty"), 0.85], ["ding", at(81, "hoax"), 0.85],
  ...([[20, "snap"], [33, "third"], [53, "september"]] as const).map(([b, w]): [string, number, number] => ["whoosh", at(b, w), 0.5]),
];

export const Full: React.FC = () => (
  <AbsoluteFill style={{ background: C.plum }}>
    <Sequence durationInFrames={OPENING_FRAMES} name="opening">
      <Opening />
    </Sequence>
    <Sequence from={OPENING_FRAMES} name="main">
      {/* a negative offset makes the clock inside equal the recording's own time */}
      <Sequence from={-SRC0} layout="none">
        <FromRecording />
      </Sequence>
    </Sequence>
  </AbsoluteFill>
);

// Everything below counts frames from the start of the original recording.
const FromRecording: React.FC = () => (
  <>
    <Stage />
    <Chapter right />
    <Captions pages={PAGES} />
    <Audio src={staticFile("voiceover.mp3")} />
    {CUES.map(([sound, when, volume], i) => (
      <Sequence key={i} from={Math.round(when * FPS)} durationInFrames={Math.round((sound === "ding" ? 1.1 : 1.4) * FPS)}>
        <Audio src={staticFile(`sfx/${sound}.mp3`)} volume={volume} />
      </Sequence>
    ))}
  </>
);
