// Shared drawing helpers for the rebuilt video. Times are seconds in the ORIGINAL recording.
import React from "react";
import { Easing, interpolate } from "remotion";
import timing from "./timing.json";
import { C, Label } from "./art";

export { C, Label };
export const WORDS = timing.words;
export const BEATS = timing.beats;
export const B = (i: number) => BEATS[i].start;
/** time of the first word starting with `needle` at or after beat i */
export const W = (i: number, needle: string) => WORDS.find((w) => w.start >= B(i) - 0.05 && w.word.toLowerCase().startsWith(needle))!.start;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
export const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
export const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const pop = (t: number, a: number) => interpolate(t, [a, a + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
export const rand = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
export const S = { stroke: C.ink, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Scale in from the middle of (x, y) at time `at`. */
export const Pop: React.FC<{ t: number; at: number; x?: number; y?: number; children: React.ReactNode }> = ({ t, at, x = 0, y = 0, children }) =>
  t < at ? null : <g transform={`translate(${x} ${y}) scale(${pop(t, at)})`}>{children}</g>;

export const Burst: React.FC<{ x: number; y: number; r: number; t?: number; color?: string }> = ({ x, y, r, t = 0, color = C.mustard }) => (
  <path transform={`translate(${x} ${y}) rotate(${t * 40})`} d={Array.from({ length: 20 }, (_, i) => { const a = (i * Math.PI) / 10, q = i % 2 ? r * 0.45 : r; return `${i ? "L" : "M"}${Math.cos(a) * q} ${Math.sin(a) * q}`; }).join(" ") + "Z"} fill={color} {...S} />
);
export const Cross: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 70 }) => (
  <path d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} stroke={C.red} strokeWidth={r / 3} strokeLinecap="round" />
);
export const Tick: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 80 }) => (
  <path d={`M${x - r} ${y} L${x - r / 4} ${y + r * 0.7} L${x + r} ${y - r * 0.7}`} fill="none" stroke="#5fae5a" strokeWidth={r / 3} strokeLinecap="round" strokeLinejoin="round" />
);
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, color = C.cream, w = 16 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.4;
  return <path d={`M${x1} ${y1} L${x2} ${y2} M${x2 - h * Math.cos(a - 0.6)} ${y2 - h * Math.sin(a - 0.6)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.6)} ${y2 - h * Math.sin(a + 0.6)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
};
/** Circular arrow that turns with `angle` degrees. */
export const Spin: React.FC<{ x: number; y: number; r: number; angle: number; color?: string }> = ({ x, y, r, angle, color = C.mustard }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d={`M${r} 0 A${r} ${r} 0 1 1 0 ${-r}`} fill="none" stroke={color} strokeWidth={r / 5} strokeLinecap="round" />
    <path d={`M${-r / 4} ${-r - r / 4} L${r / 5} ${-r} L${-r / 4} ${-r + r / 4}`} fill="none" stroke={color} strokeWidth={r / 6} strokeLinecap="round" />
  </g>
);
/** A vertical pipe with moving stripes so that rotation is visible. */
export const Pipe: React.FC<{ x: number; y0: number; y1: number; w?: number; phase?: number; color?: string }> = ({ x, y0, y1, w = 60, phase = 0, color = C.steel }) => (
  <g>
    <rect x={x - w / 2} y={y0} width={w} height={Math.max(0, y1 - y0)} fill={color} {...S} />
    {Array.from({ length: Math.ceil((y1 - y0) / 70) }, (_, i) => {
      const y = y0 + ((i * 70 + (((phase % 70) + 70) % 70)) % Math.max(70, y1 - y0));
      return y + 26 < y1 ? <path key={i} d={`M${x - w / 2 + 6} ${y} L${x + w / 2 - 6} ${y + 22}`} stroke={C.steelD} strokeWidth={10} strokeLinecap="round" /> : null;
    })}
  </g>
);
export const Person: React.FC<{ x: number; y: number; s?: number; shirt?: string; hat?: boolean }> = ({ x, y, s = 1, shirt = "#2f5d8a", hat }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20 0 L-10 -45 M20 0 L10 -45" stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
    <path d="M-24 -40 L-18 -108 H18 L24 -40 Z" fill={shirt} {...S} />
    <circle cy={-134} r={28} fill="#e8b58c" {...S} />
    {hat && <path d="M-32 -142 a32 32 0 0 1 64 0 Z" fill={C.mustard} {...S} />}
  </g>
);
export const Thermo: React.FC<{ x: number; y: number; h?: number; k: number; label?: string }> = ({ x, y, h = 500, k, label }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-36} y={0} width={72} height={h} rx={36} fill={C.cream} {...S} />
    <circle cx={0} cy={h + 30} r={66} fill={C.red} {...S} />
    <rect x={-17} y={h - 20 - (h - 70) * k} width={34} height={(h - 70) * k + 50} fill={C.red} />
    {label && <Label x={0} y={-30} text={label} size={72} color={C.mustard} />}
  </g>
);
