// 009 rail switch: one drawing per shot in scenes.json, each with its own camera move (rule I2).
// Shot engine (cut matching, camera tuple, whip) follows the 006 plumbing; every drawing is new (A3).
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import spec from "./scenes.json";
import { Captions } from "./Captions";
import * as A from "./art";
import { Cover } from "./Cover";

export const FPS = 30;
export const COVER = 15; // rule D6: 0.5 s cover card before narration
type Cap = { word: string; start: number };
type Shot = { on: string; cut?: boolean; join?: string };
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}_']/gu, "");

// Same in-order trigger matching as tools/place_sfx.py and check_format.py.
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

type P = { p: number; t: number; r: number };
type Cam = [number, number, number, number, number, number]; // scale from/to, x from/to, y from/to
const ease = (x: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, x)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => Math.max(0, Math.min(1, x));
// Camera that frames point (px, py) at scale s, moving from the first framing to the second.
const F = (s0: number, px0: number, py0: number, s1: number, px1: number, py1: number): Cam => [s0, s1, -s0 * (px0 - 540), -s1 * (px1 - 540), -s0 * (py0 - 960), -s1 * (py1 - 960)];

const train = (lead: number, n: number, route: "s" | "d") =>
  Array.from({ length: n }, (_, i) => ({ y: lead + i * 560, route, kind: i === 0 ? ("loco" as const) : ("hopper" as const) }));
const splitFront = (p: number) => (p < 0.55 ? lerp(1500, 500, ease(p / 0.55)) : p < 0.68 ? 500 : lerp(500, 1500, ease((p - 0.68) / 0.32)));

const RedFrame: React.FC<{ rewind: boolean }> = ({ rewind }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
    <rect x={30} y={30} width={1020} height={1860} rx={40} fill="none" stroke={A.C.red} strokeWidth={26} />
    {rewind && <A.Label x={540} y={1320} text="◀◀" size={160} color={A.C.cream} />}
  </svg>
);

const SHOTS: [Cam, (s: P) => React.ReactNode, ((s: P) => React.ReactNode)?][] = [
  // S01 hook
  [[1.0, 1.12, 0, -40, 0, 0], ({ t }) => <A.SideTrain t={t} />],
  [F(0.62, 540, 900, 0.7, 540, 1000), ({ t, p }) => <A.TopFork t={t} s={0} arrows={1} cars={train(lerp(2350, 1800, p), 3, "s")} />],
  [[1.0, 1.1, 0, 0, 0, -40], ({ t }) => <A.Cab t={t} ghost={t / 0.6} />],
  [[1.0, 1.15, 0, 0, 0, 30], ({ t, p }) => <A.RailFork t={t} q={cl(t * 3)} light={ease(p)} />],
  // S02 answer one
  [[1.0, 1.18, 0, 0, 0, 0], ({ t }) => <A.TrackPanel t={t} k={0} chalk={{ n: "1", k: t / 0.6 }} />],
  [[1.15, 1.25, 0, 0, -150, -200], ({ t }) => <A.Cab t={t} pat x={cl((t - 0.7) / 0.25)} />],
  [[1.0, 1.15, 0, 0, 0, 0], ({ t }) => <A.Wheelset t={t} />],
  [[1.0, 1.08, 0, 0, 0, -20], ({ t }) => <A.CarVsTrain t={t} />],
  // S03 answer two
  [[1.0, 0.9, 0, 0, 0, 0], ({ t, p }) => <A.TrackPanel t={t} k={ease(p)} chalk={{ n: "2", k: t / 0.6 }} />],
  [[1.0, 1.06, 0, 0, 0, 0], ({ t }) => (
    <>
      <A.TrackPanel t={t} k={1} dim={1} />
      <A.AlmostTick t={t} />
    </>
  )],
  [[1.1, 1.0, 0, 0, 0, 0], ({ t, p }) => <A.Shove t={t} p={p} />],
  // S04 answer three: the points
  [F(0.7, 540, 1000, 1.6, 540, 1180), ({ t }) => <A.TopFork t={t} s={0} chalk={{ n: "3", k: t / 0.6 }} />],
  [F(1.5, 540, 950, 1.7, 540, 950), ({ t }) => <A.TopFork t={t} s={0} hl="blades" />],
  [F(1.5, 650, 1020, 1.6, 650, 1020), ({ t, p }) => <A.TopFork t={t} machine s={p < 0.5 ? ease(p * 2.2) : 1 - ease((p - 0.55) * 2.4)} />],
  [[1.0, 1.08, 0, 0, 0, 0], ({ t }) => <A.GapMacro t={t} mode="hand" k={1} />],
  [F(1.7, 540, 1000, 1.9, 540, 1020), ({ t }) => <A.TopFork t={t} machine s={ease(t / 1.2)} flash={t > 1.15 && t < 1.7 ? (t - 1.15) / 0.55 : 0} gapGlow={t > 1.2 ? "l" : undefined} />],
  // S05 the flange
  [[1.0, 1.1, 0, 0, 0, 0], ({ t }) => <A.WheelSide t={t} />],
  [F(1.3, 640, 1300, 1.45, 640, 1320), ({ t }) => <A.WheelSide t={t} hi={1} bar={ease(t / 0.6)} />],
  [F(1.5, 620, 1000, 1.55, 600, 950), ({ t, p }) => <A.TopFork t={t} s={1} wheels={[{ y: lerp(1750, 450, p), route: "d", trail: 700 }]} flange="r" />],
  [F(1.8, 430, 1050, 1.8, 420, 1000), ({ t, p }) => <A.TopFork t={t} s={1} wheels={[{ y: lerp(1650, 600, p), route: "d" }]} flange="l" gapGlow="l" />],
  [F(0.6, 480, 820, 0.66, 470, 780), ({ t, p }) => <A.TopFork t={t} s={1} cars={train(lerp(2600, -1200, p), 7, "d")} />,
    ({ p }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}><A.Label x={540} y={720} text={`${Math.min(40, Math.floor(1 + p * 40))}`} size={190} color={A.C.stripe} /></svg>],
  // S06 the real danger
  [F(2.2, 430, 1080, 2.3, 430, 1060), ({ t }) => {
    const s = t < 1.2 ? 1 - 0.92 * ease(t / 1.2) : 0.08 + Math.sin((t - 1.2) * 30) * 0.03 * Math.exp(-(t - 1.2) * 4);
    return <A.TopFork t={t} s={s} machine />;
  }],
  [[1.0, 1.12, 0, 0, 0, 0], ({ t, r }) => <A.GapMacro t={t} mode="crack" r={r} />],
  [F(1.0, 520, 1000, 1.05, 520, 980), ({ t, p }) => <A.TopFork t={t} s={0.08} split={{ front: splitFront(p), rear: splitFront(p) + 420 }} />,
    ({ p }) => <RedFrame rewind={p > 0.68} />],
  [[1.0, 1.1, 0, 0, 0, 0], ({ t }) => <A.Lock t={t} k={t / 1.0} />],
  [[1.0, 1.12, 0, -60, 0, 0], ({ t }) => <A.Signal t={t} g={cl((t - 0.4) / 0.3)} />],
  // S07 ending
  [[1.0, 1.06, 0, 0, 0, 0], ({ t }) => <A.Passenger t={t} />],
  [F(1.3, 540, 1000, 1.45, 540, 1000), ({ t, p }) => (
    <A.TopFork t={t} s={0} xray bladeGlow={p > 0.25 && p < 0.75 ? 1 : 0} wheels={[0, 1, 2, 3].map((i) => ({ y: lerp(2400, -600, p) + i * 650, route: "s" as const }))} />
  )],
];
if (SHOTS.length !== CUTS.length) throw new Error(`${SHOTS.length} drawings for ${CUTS.length} shots`);

const ShotView: React.FC<{ i: number; dur: number }> = ({ i, dur }) => {
  const f = useCurrentFrame();
  const [cam, draw, over] = SHOTS[i];
  const p = f / Math.max(1, dur - 1);
  const t = f / FPS;
  const cut = CUTS[i];
  const r = cut.reveal === undefined ? 0 : interpolate(t, [cut.reveal - cut.start, cut.reveal - cut.start + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [s0, s1, x0, x1, y0, y1] = cam;
  const k = ease(p);
  const whip = cut.whip ? Math.max(0, 1 - f / 5) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateY(${-170 * whip * whip}px)`, filter: whip > 0.02 ? `blur(${20 * whip}px)` : undefined }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${540 + lerp(x0, x1, k)} ${960 + lerp(y0, y1, k)}) scale(${lerp(s0, s1, k)}) translate(-540 -960)`}>{draw({ p, t, r })}</g>
      </svg>
      {over && over({ p, t, r })}
    </AbsoluteFill>
  );
};

type Cue = { frame: number; from_frame: number; frames: number; sound: string; volume: number };
const CUES: Cue[] = (spec as { sfx_cues?: Cue[] }).sfx_cues ?? [];

export const Video: React.FC = () => {
  const starts = CUTS.map((c, i) => (i === 0 ? 0 : Math.round(c.start * FPS)));
  return (
    <AbsoluteFill style={{ background: A.C.ballast }}>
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
