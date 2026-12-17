// Test opening: one world, one camera. 600 world px = 1 km, surface at y = 0, the hole at x = 0.
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import data from "./opening.json";
import { C, Label, Bit } from "./art";
import { Captions, FPS, paginate } from "./Video";

export const OPENING_FRAMES = Math.ceil(data.duration * FPS);
const PAGES = paginate(data.words);
const BOTTOM = 12.262 * 600;
const EVEREST = 8.849 * 600;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const rand = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };

// [time, x, y, zoom]
const CAM: [number, number, number, number][] = [
  [0, 0, -15, 5], [2.7, 0, -15, 6], [3.7, 0, 40, 3.2], [5.5, 0, 110, 2.6], [8.2, 0, BOTTOM - 110, 2.2], [8.9, 0, BOTTOM - 50, 3.6],
  [11.2, 0, BOTTOM - 30, 4.6], [12.4, 0, -2, 8.6], [17.4, 0, -2, 9.4], [18.7, 1500, 4100, 0.108], [22.5, 1500, 4100, 0.112],
  [23.7, 0, -100, 2], [34.4, 0, -100, 2.5],
];
const camera = (t: number) => {
  let i = 0;
  while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
  const [a, b] = [CAM[i], CAM[i + 1]];
  const k = ramp(t, a[0], b[0]);
  const z = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k);
  // while zooming by a large factor, move with the zoom so the target stays in frame
  const r = a[3] / b[3];
  const m = r > 3 || r < 1 / 3 ? (1 / z - 1 / a[3]) / (1 / b[3] - 1 / a[3]) : k;
  return { x: a[1] + (b[1] - a[1]) * m, y: a[2] + (b[2] - a[2]) * m, z };
};

const World: React.FC<{ t: number }> = ({ t }) => {
  const cam = camera(t);
  const sw = Math.min(5, 7 / cam.z);
  const S = { stroke: C.ink, strokeWidth: sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const top = cam.y - 600 / cam.z, bottom = cam.y + 600 / cam.z, half = 1000 / cam.z;
  const layers = [C.clay, C.brown, "#7d4a2c", C.grey, "#5c3a33", "#453036", "#4f3038", "#3d2a33"];
  const holeW = Math.max(60, 9 / cam.z);
  const rocks: React.ReactNode[] = [];
  if (cam.z > 0.6) {
    for (let row = Math.max(0, Math.floor(top / 110)); row * 110 < bottom; row++) {
      for (let j = 0; j < 4; j++) {
        const n = row * 4 + j;
        const x = (rand(n) - 0.5) * 2 * half;
        if (Math.abs(x) < 70) continue;
        const y = row * 110 + 30 + rand(n + 0.5) * 80, r = 8 + rand(n + 0.25) * 22;
        rocks.push(<path key={n} d={`M${x - r} ${y} L${x - r / 3} ${y - r * 0.7} L${x + r} ${y - r / 4} L${x + r / 2} ${y + r * 0.6} Z`} fill={rand(n + 0.7) > 0.5 ? "#8b7a70" : "#2f2328"} {...S} />);
      }
    }
  }
  const open = ramp(t, 3.0, 3.5);
  const years = ramp(t, 22.8, 23.6);
  const bitStop = 10.95;
  const bitT = Math.min(t, bitStop) + (t < bitStop ? 0 : 0.0001);
  const mtnY = interpolate(ramp(t, 18.1, 19.9), [0, 1], [-4200, 0]);
  return (
    <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
      <rect x={-20000} y={-20000} width={40000} height={20000} fill={C.plum2} />
      {/* sky: sun, far hills, ruins */}
      <circle cx={230} cy={-170} r={55} fill={C.mustard} {...S} />
      <path d="M-900 0 L-600 -90 L-380 -20 L-200 -70 L0 -10 L260 -80 L520 -15 L900 -60 L900 0 Z" fill={C.plum} {...S} />
      {[-240, -165, 150].map((x, i) => (
        <g key={i}>
          {/* ruins today; whole buildings while the rig is working */}
          <path d={t > 22.6 ? `M${x} 0 v${-86 - i * 14} h62 v${86 + i * 14} Z` : `M${x} 0 v${-70 - i * 14} h22 v18 h16 v-30 h24 v${82 + i * 14} Z`} fill="#4a3b47" {...S} />
          {t > 22.6 && [0, 1, 2].map((r) => <rect key={r} x={x + 12} y={-70 - i * 14 + r * 22} width={38} height={9} fill={C.mustard} />)}
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M-12000 ${i * 660} Q-3000 ${i * 660 - 70} 0 ${i * 660} T12000 ${i * 660} V9400 H-12000 Z`} fill={layers[i % layers.length]} {...S} />
      ))}
      {rocks}
      {/* the hole and the pipe */}
      <rect x={-holeW / 2} y={0} width={holeW} height={BOTTOM} fill={C.ink} />
      <rect x={-holeW / 6} y={0} width={holeW / 3} height={BOTTOM - 20} fill={C.steel} />
      {cam.z > 1 && Array.from({ length: 16 }, (_, i) => {
        const y = Math.floor(top / 90) * 90 + i * 90;
        return y > 0 && y < BOTTOM - 40 ? <rect key={i} x={-14} y={y} width={28} height={9} rx={3} fill={C.steelD} {...S} /> : null;
      })}
      <ellipse cx={0} cy={BOTTOM} rx={150} ry={70} fill={C.mustard} opacity={0.3 * ramp(t, 8, 8.6)} />
      <Bit x={0} y={BOTTOM - 18} s={0.3} t={bitT} />
      {/* surface: snow, broken concrete, the cap */}
      <rect x={-20000} y={-5} width={40000} height={9} fill="#eef2fb" {...S} />
      <path d={`M-150 -16 H${-holeW / 2} V4 H-158 Z M${holeW / 2} -16 H145 L156 4 H${holeW / 2} Z`} fill="#9a979a" {...S} />
      <path d="M-215 0 l14 -34 l30 8 l6 26 Z M175 0 l8 -22 l38 -6 l10 28 Z" fill="#7d7a7e" {...S} />
      <g transform={`translate(${open * 95} ${-open * 45}) rotate(${open * 115} 42 -16)`} opacity={t < 11.6 ? 1 : 0}>
        <rect x={-42} y={-34} width={84} height={18} rx={4} fill="#9a4a20" {...S} />
        <rect x={-54} y={-21} width={108} height={7} rx={2} fill="#7c3a1a" {...S} />
        {[-32, -11, 10, 31].map((x) => <rect key={x} x={x - 5} y={-42} width={10} height={9} rx={2} fill="#7c3a1a" {...S} />)}
      </g>
      {/* 30 cm ruler across the 23 cm hole: 60 world px = 23 cm */}
      {t > 15.1 && t < 17.9 && (
        <g transform={`translate(${interpolate(ramp(t, 15.1, 15.9), [0, 1], [-220, 0])} 0)`}>
          <rect x={-39} y={-24} width={78} height={13} rx={1} fill="#e8c36a" {...S} />
          {Array.from({ length: 31 }, (_, i) => <path key={i} d={`M${-39 + i * 2.6} -24 v${i % 5 === 0 ? 5 : 3}`} stroke={C.ink} strokeWidth={0.45} />)}
        </g>
      )}
      {/* rig and crew for "years of time" */}
      {years > 0 && (
        <g transform={`translate(0 ${(1 - years) * -500})`}>
          <path d="M-70 -16 L-24 -250 H24 L70 -16 M-58 -80 H58 M-45 -145 H45 M-33 -205 H33 M-58 -80 L45 -145 L-33 -205" fill="none" stroke={C.mustard} strokeWidth={9} strokeLinejoin="round" />
          {[-130, -100, 110].map((x, i) => (
            <g key={x} transform={`translate(${x} ${-4 - Math.abs(Math.sin(t * 5 + i)) * 4})`}>
              <path d="M-12 0 L-10 -40 H10 L12 0 Z" fill={["#3f6b4a", "#2f5d8a", "#a4472f"][i]} {...S} />
              <circle cy={-52} r={11} fill="#e8b58c" {...S} />
              <path d="M-13 -56 a13 13 0 0 1 26 0 Z" fill={C.mustard} {...S} />
            </g>
          ))}
        </g>
      )}
      {/* Everest, to scale beside the hole, base level with the bottom */}
      {t > 18.1 && t < 23.4 && (
        <g transform={`translate(0 ${mtnY})`}>
          <path d={`M500 ${BOTTOM} L1500 ${BOTTOM - 2900} L1900 ${BOTTOM - 2500} L2600 ${BOTTOM - EVEREST} L3300 ${BOTTOM - 3400} L3700 ${BOTTOM - 3800} L4700 ${BOTTOM} Z`} fill="#6d6a78" stroke={C.ink} strokeWidth={8 / cam.z} strokeLinejoin="round" />
          <path d={`M2600 ${BOTTOM - EVEREST} L2980 ${BOTTOM - 4300} L2750 ${BOTTOM - 4450} L2550 ${BOTTOM - 4100} L2300 ${BOTTOM - 4420} Z`} fill="#eef2fb" stroke={C.ink} strokeWidth={8 / cam.z} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

const show = (t: number, a: number, b: number) => interpolate(t, [a, a + 0.2, b - 0.2, b], [0, 1, 1, 0], clamp);

const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const cam = camera(t);
  const sx = (x: number) => (x - cam.x) * cam.z + 960;
  const sy = (y: number) => (y - cam.y) * cam.z + 540;
  const summit = sy(BOTTOM - EVEREST), floor = sy(BOTTOM);
  const links = ["PIPE TWISTS", "TOO HEAVY", "BIT WEARS", "PIPE BREAKS", "HEAT"];
  const year = Math.round(interpolate(t, [23.6, 27.6], [1970, 1990], clamp));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {t > 5.5 && t < 8.4 && (
        <g opacity={show(t, 5.5, 8.4)}>
          {Array.from({ length: 22 }, (_, i) => {
            const x = (i < 11 ? 90 : 1180) + rand(i) * 640;
            const y = 1300 - ((t * (2400 + rand(i + 3) * 1400) + rand(i + 9) * 1500) % 1500);
            return <path key={i} d={`M${x} ${y} v${90 + rand(i + 5) * 150}`} stroke={C.cream} strokeWidth={5} strokeLinecap="round" opacity={0.45} />;
          })}
        </g>
      )}
      {t > 5.2 && t < 11.4 && Array.from({ length: 12 }, (_, i) => {
        const y = sy((i + 1) * 600);
        return y > -60 && y < 1140 ? (
          <g key={i}>
            <path d={`M${sx(-30) - 200} ${y} H${sx(-30) - 14}`} stroke={C.cream} strokeWidth={8} />
            <Label x={sx(-30) - 220} y={y + 22} text={`${i + 1} km`} size={64} anchor="end" />
          </g>
        ) : null;
      })}
      {t < 2.9 && (
        <g transform={`translate(960 210) scale(${interpolate(t, [0, 0.25], [1.25, 1], clamp)}) translate(-960 -210)`}>
          <Label x={960} y={240} text="DEEPER THAN EVEREST" size={130} color={C.mustard} />
        </g>
      )}
      {t > 9.2 && t < 11.4 && <Label x={960} y={440} text="SO WHAT STOPPED IT?" size={130} color={C.mustard} o={show(t, 9.2, 11.4)} />}
      {t > 10.95 && t < 11.25 && <rect width={1920} height={1080} fill={C.cream} opacity={interpolate(t, [10.95, 11.25], [0.7, 0], clamp)} />}
      {t > 12.6 && t < 17.5 && (
        <g opacity={show(t, 12.6, 17.5)}>
          <path d={`M${sx(-30)} 640 H${sx(30)} M${sx(-30)} 610 V670 M${sx(30)} 610 V670`} stroke={C.cream} strokeWidth={10} />
          <Label x={960} y={745} text="23 cm" size={100} color={C.mustard} />
          <Label x={960} y={sy(-30)} text="a school ruler: 30 cm" size={60} o={show(t, 15.9, 17.5)} />
        </g>
      )}
      {t > 18.7 && t < 22.9 && (
        <g opacity={show(t, 18.7, 22.9)}>
          <path d={`M0 ${sy(0)} H1920`} stroke={C.cream} strokeWidth={5} strokeDasharray="22 18" />
          <path d={`M${sx(-500)} ${floor} H1920`} stroke={C.cream} strokeWidth={5} strokeDasharray="22 18" />
          <Label x={sx(0) - 40} y={sy(BOTTOM / 2)} text="the hole: 12.2 km" size={60} color={C.mustard} anchor="end" />
          <Label x={sx(4700)} y={floor - 100} anchor="start" text="Everest: 8.8 km" size={60} o={ramp(t, 19.9, 20.3)} />
          <g opacity={ramp(t, 21.0, 21.4)}>
            <path d={`M${sx(2600)} ${sy(0) + 8} V${summit - 8}`} stroke={C.mustard} strokeWidth={10} />
            <Label x={sx(2600) + 30} y={(sy(0) + summit) / 2 + 20} text="still 3.4 km below ground" size={54} color={C.mustard} anchor="start" />
          </g>
        </g>
      )}
      {t > 23.7 && t < 28.4 && <Label x={960} y={220} text={String(year)} size={150} color={C.mustard} o={show(t, 23.7, 28.4)} />}
      {t > 28.6 && (
        <g>
          <rect width={1920} height={1080} fill={C.ink} opacity={0.72 * ramp(t, 28.6, 29)} />
          {links.map((name, i) => {
            const at = 29.3 + i * 0.75;
            const k = ramp(t, at, at + 0.3);
            const x = 260 + i * 350;
            return (
              <g key={name} opacity={k} transform={`translate(${x} ${430 - (1 - k) * 200})`}>
                <rect x={-190} y={-75} width={380} height={150} rx={75} fill="none" stroke={i === 4 ? C.orange : C.mustard} strokeWidth={26} />
                <Label x={0} y={i % 2 ? 175 : -115} text={name} size={50} />
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
};

const Depth: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.4 || t > 11.5) return null;
  const m = Math.round(12262 * ramp(t, 5.5, 8.2));
  return (
    <div style={{ position: "absolute", top: 40, right: 50, minWidth: 380, fontFamily: "Fira Sans, sans-serif", textAlign: "right", background: "rgba(17,16,20,0.85)", border: `6px solid ${C.mustard}`, borderRadius: 24, padding: "14px 36px", fontVariantNumeric: "tabular-nums" }}>
      <div style={{ color: C.cream, fontSize: 30, fontWeight: 700, letterSpacing: 5 }}>DEPTH</div>
      <div style={{ color: C.mustard, fontSize: 88, fontWeight: 900 }}>{m.toLocaleString("en-US")} m</div>
    </div>
  );
};

const CUES: [string, number, number][] = [["whoosh", 2.6, 0.45], ["whoosh", 5.3, 0.55], ["ding", 7.9, 0.85], ["ding", 10.9, 0.85], ["whoosh", 11.2, 0.45], ["whoosh", 17.2, 0.45], ["ding", 21.0, 0.8], ["whoosh", 22.6, 0.45], ["whoosh", 28.4, 0.45]];

export const Opening: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: C.plum }}>
      <svg width={1920} height={1080}><World t={t} /></svg>
      <Overlay t={t} />
      <Depth t={t} />
      <Captions pages={PAGES} />
      <Audio src={staticFile("opening.mp3")} />
      {CUES.map(([sound, at, volume], i) => (
        <Sequence key={i} from={Math.round(at * FPS)} durationInFrames={Math.round((sound === "ding" ? 1.1 : 1.4) * FPS)}>
          <Audio src={staticFile(`sfx/${sound}.mp3`)} volume={volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
