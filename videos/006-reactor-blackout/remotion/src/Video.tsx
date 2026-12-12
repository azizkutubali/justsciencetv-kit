// 006 reactor blackout: one picture per shot in scenes.json, each with its own camera move (rule I2).
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { Captions } from "./Captions";
import * as A from "./art";

export const FPS = 30;
export const COVER = 15; // rule D6: 0.5 s cover card before narration
type Cap = { word: string; start: number };
type Shot = { on: string; cut?: boolean; join?: string };
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}_']/gu, "");

// Same in-order trigger matching as tools/place_sfx.py, so pictures and sounds agree.
const CUTS: { start: number; whip: boolean; reveal?: number }[] = [];
for (const s of spec.scenes) {
  let i = 0;
  const caps = s.captions as Cap[];
  for (const sh of s.shots as Shot[]) {
    while (clean(caps[i].word) !== clean(sh.on)) i++;
    if (sh.cut === false) CUTS[CUTS.length - 1].reveal = caps[i].start;
    else CUTS.push({ start: caps[i].start, whip: sh.join === "whip" });
  }
}
const END = spec.scenes[spec.scenes.length - 1].end;
export const TOTAL_FRAMES = COVER + Math.ceil(END * FPS) + 12;

type P = { p: number; t: number; r: number }; // p: 0..1 through the shot, t: seconds in shot, r: 0..1 after the reveal
// [scale from, scale to, x from, x to, y from, y to]. No camera shake (owner, 2026-12-12).
type Cam = [number, number, number, number, number, number];

const ease = (x: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, x)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const SHOTS: [Cam, (s: P) => React.ReactNode][] = [
  [[1.0, 1.22, 0, 0, 0, 0], ({ p, t }) => <A.Plant t={t} on={1 - ease((p - 0.35) * 3)} />],
  [[1.0, 1.3, 0, 80, 0, 90], ({ p, t }) => <A.Switch throwK={ease(t * 2.2 - 0.3)} />],
  [[1.12, 1.12, 0, 0, 140, -60], ({ t }) => <A.Reactor t={t} rods={ease(t / 1.2)} heat={0.9} />],
  [[1.0, 1.35, 0, 0, 0, -130], ({ t }) => <A.Reactor t={t} rods={1} heat={1} lamp />],
  [[1.45, 1.6, 90, -90, -150, -150], ({ t }) => <A.Reactor t={t} rods={1} heat={1} />],
  [[1.05, 1.3, 0, 0, 0, 0], ({ t }) => <A.Atoms t={t} />],
  [[1.0, 1.2, 0, 0, 0, 0], ({ t }) => <A.Atoms t={t} split={ease(t * 1.6)} />],
  [[1.0, 1.08, -40, 30, 0, 0], ({ p }) => <A.Gauge value={lerp(100, 6, ease(p * 1.5))} />],
  [[1.3, 1.5, 0, 0, -60, -90], () => <A.Gauge value={6} />],
  [[1.25, 1.0, 0, 0, 0, 0], ({ t, p }) => <A.HeatTown t={t} k={p} />],
  [[1.18, 1.0, 0, 0, -60, 0], ({ t, p }) => <A.HeatTown t={t} town k={ease(p * 1.4)} />],
  [[1.5, 1.0, 120, 0, 150, 0], ({ t, p }) => <A.Kettles t={t} count={lerp(5, 30, ease(p * 1.3))} />],
  [[1.0, 1.12, 0, 0, 0, 0], ({ t }) => <A.Kettles t={t} count={30} over />],
  [[1.3, 1.3, 0, 0, -220, 60], ({ t }) => <A.Reactor t={t} rods={1} heat={0.8} flow={1} />],
  [[1.15, 1.25, 0, 0, 90, -80], ({ t, p }) => <A.Reactor t={t} rods={1} heat={1} boil water={lerp(1, 0.38, ease(p))} />],
  [[1.35, 1.35, 240, -180, -60, 40], ({ t }) => <A.PumpCable t={t} run broken={false} />],
  [[1.1, 1.25, -120, -40, 0, -40], ({ t }) => <A.PumpCable t={t} run={t < 0.5} broken={t > 0.35} />],
  [[1.0, 1.22, 0, 0, 90, 0], ({ t }) => <A.Diesel t={t} run={ease(t * 1.4)} />],
  [[1.3, 1.3, -40, -90, -40, 220], ({ t }) => <A.Diesel t={t} run={1} />],
  [[1.45, 1.05, 0, 0, 0, 0], ({ t }) => <A.Impeller t={t} />],
  [[1.25, 1.0, 0, 0, 0, 0], ({ t }) => <A.Board t={t} />],
  [[1.6, 1.0, -260, 0, -200, 0], ({ t }) => <A.Plant t={t} on={1} sea tag="MARCH 2011" />],
  [[1.25, 1.55, 80, 0, -80, -150], ({ t }) => <A.Plant t={t} on={1} sea />],
  [[1.1, 1.18, 40, -40, -90, -90], ({ t }) => <A.Diesel t={t} run={1} />],
  [[1.0, 1.5, 0, 0, 0, 0], ({ t }) => <A.Board t={t} big />],
  [[1.0, 1.2, 0, -90, 0, -100], ({ t, p }) => <A.Shore t={t} wave={0.12 + 0.18 * p} />],
  [[1.75, 1.9, 420, 380, -170, -200], ({ t, p }) => <A.Shore t={t} wave={0.35 + 0.15 * p} />],
  [[1.15, 1.0, 0, -20, -130, 40], ({ t, p, r }) => <A.Shore t={t} wave={lerp(0.55, 0.85, ease(p))} line={r} />],
  [[1.2, 1.3, -60, -220, 0, -90], ({ t, p }) => <A.Shore t={t} wave={1} over={ease(p * 1.5)} />],
  [[1.0, 1.2, 0, 0, 180, -200], ({ t }) => <A.Basement t={t} flood={0} off={0} />],
  [[1.3, 1.3, 190, -190, -150, -150], ({ t }) => <A.Basement t={t} flood={0} off={0} focus="switch" />],
  [[1.05, 1.15, 0, 0, -40, -90], ({ t, p }) => <A.Basement t={t} flood={lerp(0.1, 0.85, ease(p))} off={ease(p)} />],
  [[1.1, 1.45, 0, 0, -120, -300], ({ t }) => <A.Basement t={t} flood={0.5} off={0.8} focus="pump" spin={t < 0.6} />],
  [[1.0, 1.4, 0, 0, 0, 0], ({ t, p }) => <A.Rod t={t} heat={ease(p * 1.2)} crack={0} gas={0} />],
  [[1.35, 1.35, -90, -90, 190, -190], ({ t, p }) => <A.Rod t={t} heat={1} crack={ease(p * 1.4)} gas={0} />],
  [[1.2, 1.3, -170, -190, -100, 120], ({ t }) => <A.Rod t={t} heat={1} crack={1} gas={7} />],
  [[1.15, 1.3, 0, 0, -60, 190], ({ t, p }) => <A.Building t={t} cloud={ease(p * 1.1)} />],
  [[1.35, 1.0, 270, 0, -420, 0], ({ t }) => <A.Building t={t} cloud={1} lamp />],
  [[1.2, 0.98, 0, 0, 60, 0], ({ t }) => <A.Building t={t} cloud={0.4} boom={Math.max(0.02, ease(t / 1.3))} />],
  [[1.25, 1.55, 0, 0, 120, 190], ({ t, p }) => <A.Building t={t} cloud={0} boom={lerp(0.55, 1, p)} />],
  [[0.95, 1.35, 0, 0, 0, -60], ({ t }) => <A.Diesel t={t} run={1} alone />],
  [[1.15, 1.25, -90, -120, 110, 130], ({ t, r }) => (
    <>
      <A.Diesel t={t} run={1} fan alone />
      <A.Label x={690} y={560} text="AIR-COOLED" size={74} color={A.C.amber} o={r} />
    </>
  )],
  [[1.3, 1.0, 0, 0, -80, 0], ({ t, p }) => <A.Units t={t} on={ease(p * 1.6)} />],
  [[1.15, 1.25, 0, 0, -120, 260], ({ t }) => <A.Passive t={t} flow={0} />],
  [[1.35, 1.35, 60, 60, 300, -180], ({ t }) => <A.Passive t={t} flow={1} />],
  [[1.3, 1.15, 390, -120, -250, -100], ({ t }) => <A.Passive t={t} flow={1} dark chair />],
  [[1.0, 1.18, 0, 0, 0, 0], ({ p }) => <A.Clock hours={lerp(0, 72, ease(p * 1.3))} />],
  [[1.35, 1.0, -200, 0, -100, 0], ({ t, r }) => (
    <>
      <A.Passive t={t} flow={1} pump={1 - r} />
      <A.Label x={540} y={520} text="NO PUMP" size={120} color={A.C.orange} o={r} />
    </>
  )],
];
if (SHOTS.length !== CUTS.length) throw new Error(`${SHOTS.length} drawings for ${CUTS.length} shots`);

const ShotView: React.FC<{ i: number; dur: number }> = ({ i, dur }) => {
  const f = useCurrentFrame();
  const [cam, draw] = SHOTS[i];
  const p = f / Math.max(1, dur - 1);
  const t = f / FPS;
  const cut = CUTS[i];
  const r = cut.reveal === undefined ? 0 : interpolate(t, [cut.reveal - cut.start, cut.reveal - cut.start + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [s0, s1, x0, x1, y0, y1] = cam;
  const k = ease(p);
  const x = lerp(x0, x1, k);
  const y = lerp(y0, y1, k);
  const whip = cut.whip ? Math.max(0, 1 - f / 5) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateY(${-170 * whip * whip}px)`, filter: whip > 0.02 ? `blur(${20 * whip}px)` : undefined }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${540 + x} ${960 + y}) scale(${lerp(s0, s1, k)}) translate(-540 -960)`}>{draw({ p, t, r })}</g>
      </svg>
    </AbsoluteFill>
  );
};

/** 0.5 s cover card: 3 words, large, top; subject below (rules D5, D6). */
export const Cover: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(0 170)">
        <A.Reactor t={0.4} rods={1} heat={1} />
      </g>
      <rect x={0} y={0} width={1080} height={600} fill={A.C.deep} opacity={0.9} />
      <A.Label x={540} y={300} text="STILL TOO" size={150} />
      <A.Label x={540} y={530} text="HOT" size={260} color={A.C.orange} />
    </svg>
  </AbsoluteFill>
);

type Cue = { frame: number; from_frame: number; frames: number; sound: string; volume: number };
const CUES: Cue[] = (spec as { sfx_cues?: Cue[] }).sfx_cues ?? [];

export const Video: React.FC = () => {
  const starts = CUTS.map((c, i) => (i === 0 ? 0 : Math.round(c.start * FPS)));
  return (
    <AbsoluteFill style={{ background: A.C.deep }}>
      <Sequence durationInFrames={COVER} name="cover">
        <Cover />
      </Sequence>
      <Sequence from={COVER} name="video">
        {starts.map((from, i) => {
          const dur = (i + 1 < starts.length ? starts[i + 1] : TOTAL_FRAMES - COVER) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`shot ${i}`}>
              <ShotView i={i} dur={dur} />
            </Sequence>
          );
        })}
        <Captions />
        <Audio src={staticFile("voiceover.mp3")} />
        {CUES.map((c, i) => (
          <Sequence key={"s" + i} from={c.frame} durationInFrames={c.frames} name={`sfx ${c.sound}`}>
            <Audio src={staticFile(`sfx/${c.sound}.mp3`)} trimBefore={c.from_frame} volume={(f) => c.volume * Math.min(1, (c.frames - f) / 3)} />
          </Sequence>
        ))}
      </Sequence>
    </AbsoluteFill>
  );
};
