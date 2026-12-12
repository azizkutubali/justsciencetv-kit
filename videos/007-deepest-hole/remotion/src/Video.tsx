// 007 long-form: one picture per narration beat (timing.json), eight of them drawn in code.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import timing from "./timing.json";
import * as A from "./art";

export const FPS = 30;
type Word = { word: string; para: number; start: number; end: number };
const WORDS = timing.words as Word[];
const BEATS = timing.beats as { para: number; start: number; end: number; text: string }[];
const END = Math.max(WORDS[WORDS.length - 1].end + 1.2, 481); // 8:01, over the 8-minute mid-roll limit
export const TOTAL_FRAMES = Math.ceil(END * FPS);
const starts = BEATS.map((b, i) => (i === 0 ? 0 : b.start - 0.12));
const fr = (s: number) => Math.round(s * FPS);
const ease = (x: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, x)));

type P = { p: number; t: number };
const CODE: Record<number, (s: P) => React.ReactNode> = {
  14: ({ t, p }) => <A.Mantle t={t} k={ease(p * 1.6)} />,
  22: ({ t }) => <A.Turbodrill t={t} labels="mud" />,
  24: ({ t }) => <A.Turbodrill t={t} labels="parts" />,
  60: ({ t, p }) => <A.Branch t={t} k={ease((p - 0.45) * 2.2) * 0.45} label />,
  61: ({ t, p }) => <A.Branch t={t} k={0.45 + 0.55 * ease(p)} />,
  66: ({ t, p }) => <A.Deeper t={t} k={ease((p - 0.25) * 2)} />,
  72: ({ t }) => <A.RecapOne t={t} />,
  73: ({ t }) => <A.RecapTwo t={t} />,
  74: ({ t, p }) => <A.Heat t={t} k={ease(p * 1.2)} />,
};
const CARDS = new Set([72, 73]); // panels: no camera move

// Labels on pictures, only where the narration states the figure.
const TAGS: Record<number, [string, number, number]> = {
  2: ["about 23 cm wide", 960, 190], 3: ["more than 12 km", 560, 190], 5: ["what can stop it?", 960, 190],
  57: ["1984", 250, 190], 64: ["expected: about 100 °C", 720, 190],
  65: ["found: about 180 °C", 720, 190], 80: ["the screams: a hoax", 960, 190], 84: ["less than 0.2%", 1460, 190],
};

// Camera: slow push or pan, alternating so neighbours differ. No shake.
const Picture: React.FC<{ i: number; p: number }> = ({ i, p }) => {
  const m = i % 4;
  const k = p;
  const scale = m === 0 ? 1.03 + 0.09 * k : m === 1 ? 1.12 - 0.09 * k : 1.1;
  const x = m === 2 ? -55 + 110 * k : m === 3 ? 55 - 110 * k : 0;
  return <Img src={staticFile(`frames/shot_${String(i).padStart(2, "0")}.png`)} style={{ width: 1920, height: 1080, objectFit: "cover", transform: `translateX(${x}px) scale(${scale})` }} />;
};

const Shot: React.FC<{ i: number; dur: number }> = ({ i, dur }) => {
  const f = useCurrentFrame();
  const p = f / Math.max(1, dur - 1);
  const t = f / FPS;
  const fade = interpolate(f, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const tag = TAGS[i];
  return (
    <AbsoluteFill style={{ opacity: fade, background: A.C.plum }}>
      {CODE[i] ? (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ transform: CARDS.has(i) ? undefined : `scale(${1 + 0.05 * p})` }}>{CODE[i]({ p, t })}</svg>
      ) : (
        <Picture i={i} p={p} />
      )}
      {tag && tag[0] && (
        <AbsoluteFill>
          <svg width={1920} height={1080}><A.Label x={tag[1]} y={tag[2]} text={tag[0]} size={88} color={A.C.mustard} o={interpolate(t, [0.6, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// Depth counter, only across the chapters where the script gives real depths.
// [beat, seconds into it, km]: about 5 km of pipe is lost in beat 57, then the new branch goes deeper.
const DEPTH: [number, number, number][] = [[52, 0, 12], [57, 1.5, 12], [57, 2.6, 7], [61, 0.8, 7], [62, 0.8, 12.262]];
const Depth: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < starts[52] || t > starts[75]) return null;
  const km = interpolate(t, DEPTH.map(([b, s]) => starts[b] + s), DEPTH.map(([, , v]) => v), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 40, right: 50, fontFamily: "Fira Sans, sans-serif", textAlign: "right", background: "rgba(17,16,20,0.82)", border: `5px solid ${A.C.mustard}`, borderRadius: 22, padding: "12px 30px" }}>
      <div style={{ color: A.C.cream, fontSize: 26, fontWeight: 700, letterSpacing: 4 }}>DEPTH</div>
      <div style={{ color: A.C.mustard, fontSize: 60, fontWeight: 900 }}>{km > 12.2 ? "12,262 m" : `${km.toFixed(1)} km`}</div>
    </div>
  );
};

const CHAPTERS = ["", "Why dig a hole at all?", "You cannot spin 12 km of pipe", "The pipe that tries to break itself", "Twelve kilometres to change one part",
  "The rock that was not supposed to be there", "The day the pipe broke", "The heat nobody planned for", "Why it really ended", ""];
const paraStart = CHAPTERS.map((_, p) => WORDS.find((w) => w.para === p)!.start);
export const Chapter: React.FC<{ right?: boolean }> = ({ right }) => {
  const t = useCurrentFrame() / FPS;
  const p = paraStart.findIndex((s, i) => CHAPTERS[i] && t >= s - 0.3 && t < s + 3.2);
  if (p < 0) return null;
  const o = interpolate(t, [paraStart[p] - 0.3, paraStart[p], paraStart[p] + 2.8, paraStart[p] + 3.2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 44, ...(right ? { right: 50 } : { left: 50 }), opacity: o, fontFamily: "Fira Sans, sans-serif", fontWeight: 900, fontSize: 46, color: A.C.ink, background: A.C.mustard, border: `5px solid ${A.C.ink}`, borderRadius: 18, padding: "14px 28px" }}>
      {p}. {CHAPTERS[p]}
    </div>
  );
};

type Page = { start: number; end: number; words: Omit<Word, "para">[] };
export const paginate = (words: Omit<Word, "para">[]): Page[] => {
  const pages: Page[] = [];
  let cur: Omit<Word, "para">[] = [];
  let chars = 0;
  for (const w of words) {
    cur.push(w);
    chars += w.word.length + 1;
    if (/[.?!]$/.test(w.word) || cur.length >= 9 || chars > 46) {
      pages.push({ start: cur[0].start, end: w.end, words: cur });
      cur = [];
      chars = 0;
    }
  }
  return pages.map((pg, i) => ({ ...pg, end: i + 1 < pages.length ? pages[i + 1].start : pg.end + 0.4 }));
};
const PAGES = paginate(WORDS);
export const Captions: React.FC<{ pages?: Page[] }> = ({ pages: PAGES_ = PAGES }) => {
  const t = useCurrentFrame() / FPS;
  const page = PAGES_.find((pg) => t >= pg.start - 0.05 && t < pg.end);
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 70, textAlign: "center", fontFamily: "Fira Sans, sans-serif", fontSize: 62, fontWeight: 800, lineHeight: 1.15 }}>
      {page.words.map((w, i) => (
        <span key={i} style={{ marginRight: 16, display: "inline-block", color: t >= w.start && t < w.end + 0.05 ? A.C.mustard : A.C.cream, textShadow: "0 4px 0 #111014, 0 0 14px #111014, 0 0 28px #111014", opacity: interpolate(t, [w.start - 0.08, w.start], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          {w.word}
        </span>
      ))}
    </div>
  );
};

// Sound: whoosh into each chapter, a loud ding on the key reveals. No music.
const word = (beat: number, needle: string) => WORDS.find((w) => w.start >= BEATS[beat].start - 0.05 && w.word.toLowerCase().startsWith(needle))!.start;
const CUES = [
  ...paraStart.slice(1).map((s) => ({ sound: "whoosh", at: s - 0.85, len: 1.4, volume: 0.4 })),
  ...[word(3, "kilometres"), word(24, "turbodrill"), word(46, "appear"), word(57, "broke"), word(62, "metres"), word(65, "eighty"), word(81, "hoax")].map((s) => ({ sound: "ding", at: s - 0.1, len: 1.1, volume: 0.85 })),
];

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: A.C.plum }}>
    {BEATS.map((_, i) => {
      const from = fr(starts[i]);
      const to = i + 1 < BEATS.length ? fr(starts[i + 1]) : TOTAL_FRAMES;
      return (
        <Sequence key={i} from={from} durationInFrames={to - from} name={`shot ${i}`}>
          <Shot i={i} dur={to - from} />
        </Sequence>
      );
    })}
    <Chapter />
    <Depth />
    <Captions />
    <Audio src={staticFile("voiceover.mp3")} />
    {CUES.map((c, i) => (
      <Sequence key={"c" + i} from={Math.max(0, fr(c.at))} durationInFrames={fr(c.len)} name={c.sound}>
        <Audio src={staticFile(`sfx/${c.sound}.mp3`)} volume={c.volume} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
