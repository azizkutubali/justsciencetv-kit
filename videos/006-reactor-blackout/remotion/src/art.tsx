// New drawings for 006 (reactor blackout). Palette: night green + sodium orange. All SVG, 1080x1920.
import React from "react";
import { random } from "remotion";

export const C = {
  night: "#0b2a24", deep: "#061a17", ink: "#04110f", green: "#1f5a4a", mint: "#6fd3a5", orange: "#ff9e2c",
  amber: "#ffc861", red: "#ff4d3d", cream: "#f4ead2", water: "#2fb3c6", foam: "#c8f3f5", steel: "#8aa39c", dark: "#2b403b",
};
const S = { stroke: C.ink, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export const Bg: React.FC<{ top?: string; bottom?: string; dots?: boolean }> = ({ top = C.deep, bottom = C.night, dots = true }) => (
  <>
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
      <radialGradient id="glow">
        <stop offset="0" stopColor={C.orange} stopOpacity="0.85" />
        <stop offset="1" stopColor={C.orange} stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-700} y={-700} width={2480} height={3320} fill="url(#bg)" />
    {dots &&
      Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={random("x" + i) * 1080} cy={random("y" + i) * 900} r={1.5 + random("r" + i) * 3} fill={C.cream} opacity={0.35} />
      ))}
  </>
);

const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number }> = ({ x, y, text, size = 80, color = C.cream, o = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Fira Sans, sans-serif" fontWeight={900} fontSize={size} fill={color} stroke={C.ink} strokeWidth={size / 7} paintOrder="stroke" opacity={o}>
    {text}
  </text>
);
export { Label };

export const Lamp: React.FC<{ x: number; y: number; r?: number; on?: boolean; color?: string }> = ({ x, y, r = 40, on = true, color = C.mint }) => (
  <g>
    {on && <circle cx={x} cy={y} r={r * 2.6} fill={color} opacity={0.22} />}
    <circle cx={x} cy={y} r={r} fill={on ? color : C.dark} {...S} />
  </g>
);

const Tower: React.FC<{ x: number; y: number; s?: number; t: number; steam: boolean }> = ({ x, y, s = 1, t, steam }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 0 C-90 -170 -75 -300 -100 -440 L100 -440 C75 -300 90 -170 150 0 Z" fill={C.steel} {...S} />
    {steam && [0, 1, 2].map((i) => {
      const k = (t * 0.35 + i / 3) % 1;
      return <circle key={i} cx={k * 90 - 20 + i * 14} cy={-470 - k * 200} r={55 + k * 60} fill={C.cream} opacity={0.3 * (1 - k)} />;
    })}
  </g>
);

export const Pylon: React.FC<{ x: number; y: number; s?: number; lean?: number }> = ({ x, y, s = 1, lean = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${s})`} fill="none" stroke={C.steel} strokeWidth={12} strokeLinecap="round">
    <path d="M-80 0 L-20 -420 L20 -420 L80 0 M-62 -110 L55 -260 M62 -110 L-55 -260 M-120 -340 L120 -340 M-95 -400 L95 -400" />
  </g>
);

/** Night plant with town. on = share of lights still on (1 to 0). */
export const Plant: React.FC<{ on: number; t: number; tag?: string; sea?: boolean }> = ({ on, t, tag, sea }) => (
  <g>
    <Bg />
    <Tower x={220} y={1240} s={1.05} t={t} steam={on > 0.4} />
    <Tower x={880} y={1240} s={0.9} t={t + 0.3} steam={on > 0.4} />
    <path d="M400 1240 V960 A145 150 0 0 1 690 960 V1240 Z" fill={C.cream} {...S} />
    <rect x={690} y={1100} width={200} height={140} fill={C.green} {...S} />
    {[0, 1, 2, 3].map((i) => <Lamp key={i} x={715 + i * 50} y={1150} r={13} color={C.amber} on={on > 0.25 * (3 - i)} />)}
    <rect x={495} y={1150} width={100} height={90} fill={on > 0.3 ? C.amber : C.dark} {...S} />
    <rect x={-700} y={1240} width={2480} height={1400} fill={sea ? C.water : C.ink} />
    {sea && [0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${-100 + ((t * 40 + i * 230) % 1300)} ${1340 + i * 110} q60 -30 120 0 t120 0`} fill="none" stroke={C.foam} strokeWidth={10} opacity={0.6} />
    ))}
    {!sea && Array.from({ length: 9 }, (_, i) => (
      <g key={i} transform={`translate(${40 + i * 122} ${1420 + (i % 2) * 90})`}>
        <path d="M0 60 V0 L50 -45 L100 0 V60 Z" fill={C.green} {...S} />
        <rect x={32} y={5} width={36} height={32} fill={random("h" + i) < on ? C.amber : C.dark} />
      </g>
    ))}
    <Pylon x={990} y={1240} s={0.9} />
    {tag && <Label x={540} y={620} text={tag} size={110} color={C.orange} />}
  </g>
);

/** Big red off switch. throwK 0 = up, 1 = down. */
export const Switch: React.FC<{ throwK: number; zoomLamp?: boolean }> = ({ throwK }) => (
  <g>
    <Bg dots={false} />
    <rect x={180} y={560} width={720} height={900} rx={40} fill={C.green} {...S} />
    <rect x={480} y={800} width={120} height={440} rx={50} fill={C.ink} />
    <g transform={`translate(540 1020) rotate(${-38 + 76 * clamp(throwK)})`}>
      <rect x={-28} y={-300} width={56} height={300} rx={26} fill={C.steel} {...S} />
      <circle cy={-310} r={90} fill={C.red} {...S} />
    </g>
    <Lamp x={340} y={720} r={62} on={throwK > 0.7} />
    <Label x={340} y={880} text="OFF" size={90} color={throwK > 0.7 ? C.mint : C.steel} />
  </g>
);

/** Reactor cutaway. rods: 0 out, 1 fully in. heat 0..1. water: 1 covers core, 0 empty. flow moves bubbles. */
export const Reactor: React.FC<{ rods: number; heat: number; water?: number; flow?: number; t: number; boil?: boolean; lamp?: boolean; white?: number }> = ({
  rods, heat, water = 1, flow = 0, t, boil, lamp, white = 0,
}) => {
  const top = 700 + (1 - water) * 640;
  return (
    <g>
      <Bg dots={false} />
      <path d="M90 1600 V700 A450 420 0 0 1 990 700 V1600 Z" fill="none" stroke={C.cream} strokeWidth={34} />
      <path d="M250 640 Q540 420 830 640 V1330 Q540 1520 250 1330 Z" fill={C.dark} {...S} />
      <clipPath id="vessel"><path d="M270 650 Q540 450 810 650 V1315 Q540 1490 270 1315 Z" /></clipPath>
      <g clipPath="url(#vessel)">
        <rect x={200} y={top} width={700} height={900} fill={C.water} opacity={0.8} />
        <path d={`M200 ${top} q90 ${-18 + 10 * Math.sin(t * 5)} 180 0 t180 0 t180 0 t180 0`} fill="none" stroke={C.foam} strokeWidth={12} />
        {(flow > 0 || boil) && Array.from({ length: 26 }, (_, i) => {
          const k = (random("b" + i) + t * (boil ? 0.9 : 0.45)) % 1;
          const y = 1430 - k * (1430 - top);
          return <circle key={i} cx={320 + random("bx" + i) * 440} cy={y} r={boil ? 12 + 20 * random("br" + i) : 10} fill={C.foam} opacity={0.75} />;
        })}
      </g>
      <circle cx={540} cy={1110} r={330} fill="url(#glow)" opacity={heat * (0.85 + 0.15 * Math.sin(t * 7))} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={355 + i * 56} y={930} width={34} height={380} rx={14} fill={heat > 0.05 ? (white > 0.5 ? "#fff1c9" : C.orange) : C.steel} {...S} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${392 + i * 56} ${560 + rods * 370})`}>
          <rect width={16} height={360} rx={8} fill={C.ink} stroke={C.cream} strokeWidth={5} />
        </g>
      ))}
      {flow > 0 && (
        <g fill="none" stroke={C.water} strokeWidth={46}>
          <path d="M270 1250 H150 V1500 H930 V860 H810" />
          <path d="M270 1250 H150 V1500 H930 V860 H810" stroke={C.foam} strokeWidth={14} strokeDasharray="40 70" strokeDashoffset={-t * 260} />
        </g>
      )}
      {lamp && <><Lamp x={220} y={1560} r={46} /><Label x={360} y={1590} text="OFF" size={80} color={C.mint} /></>}
    </g>
  );
};

/** Atoms in the fuel. spin = fragments flying. frozen = chain reaction stopped. */
export const Atoms: React.FC<{ t: number; split?: number; chain?: boolean }> = ({ t, split = 0, chain = true }) => (
  <g>
    <Bg dots={false} />
    <rect x={120} y={560} width={840} height={940} rx={200} fill={C.dark} {...S} />
    <circle cx={540} cy={1030} r={480} fill="url(#glow)" opacity={0.6 + 0.2 * Math.sin(t * 6)} />
    {Array.from({ length: 12 }, (_, i) => {
      const x = 260 + (i % 3) * 280;
      const y = 700 + Math.floor(i / 3) * 210;
      const hit = chain && (t * 1.3 + random("a" + i)) % 1 < 0.35;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={58} fill={hit ? C.amber : C.orange} {...S} />
          <circle cx={-18} cy={-18} r={14} fill={C.cream} opacity={0.7} />
          {hit && [0, 1, 2].map((j) => <circle key={j} cx={Math.cos(j * 2.1 + i) * 105} cy={Math.sin(j * 2.1 + i) * 105} r={14} fill={C.cream} />)}
        </g>
      );
    })}
    {split > 0 && (
      <g transform="translate(540 1030)">
        <circle cx={-190 * split} cy={-40 * split} r={130} fill={C.amber} {...S} />
        <circle cx={190 * split} cy={40 * split} r={115} fill={C.orange} {...S} />
        {Array.from({ length: 10 }, (_, i) => (
          <line key={i} x1={Math.cos(i * 0.63) * 120} y1={Math.sin(i * 0.63) * 120} x2={Math.cos(i * 0.63) * (150 + 240 * split)} y2={Math.sin(i * 0.63) * (150 + 240 * split)} stroke={C.cream} strokeWidth={14} strokeLinecap="round" />
        ))}
      </g>
    )}
  </g>
);

export const Gauge: React.FC<{ value: number }> = ({ value }) => {
  const a = -90 + 180 * (value / 100);
  return (
    <g>
      <Bg dots={false} />
      <circle cx={540} cy={1060} r={440} fill={C.green} {...S} />
      <path d="M180 1060 A360 360 0 0 1 900 1060" fill="none" stroke={C.cream} strokeWidth={50} />
      <path d="M180 1060 A360 360 0 0 1 195 955" fill="none" stroke={C.red} strokeWidth={50} />
      <g transform={`translate(540 1060) rotate(${a})`}>
        <path d="M-18 0 L0 -330 L18 0 Z" fill={C.orange} {...S} />
      </g>
      <circle cx={540} cy={1060} r={44} fill={C.cream} {...S} />
      <Label x={540} y={1280} text={`${Math.round(value)}%`} size={190} color={C.orange} />
      <Label x={540} y={1400} text="of full power" size={60} />
    </g>
  );
};

/** Heat number over the core, and a town it could be compared with. */
export const HeatTown: React.FC<{ t: number; town?: boolean; k: number }> = ({ t, town, k }) => (
  <g>
    <Bg />
    <circle cx={540} cy={town ? 760 : 1060} r={420} fill="url(#glow)" />
    <Label x={540} y={town ? 850 : 1010} text="≈200 MW" size={170} color={C.orange} />
    <Label x={540} y={town ? 960 : 1130} text="of heat" size={80} />
    {!town && Array.from({ length: 7 }, (_, i) => <rect key={i} x={355 + i * 56} y={1230} width={34} height={320} rx={14} fill={C.orange} {...S} />)}
    {town && Array.from({ length: 40 }, (_, i) => (
      <g key={i} transform={`translate(${30 + (i % 8) * 132} ${1110 + Math.floor(i / 8) * 150})`}>
        <path d="M0 80 V20 L55 -30 L110 20 V80 Z" fill={C.green} {...S} />
        <rect x={38} y={25} width={34} height={32} fill={i / 40 < k + 0.02 * Math.sin(t * 8 + i) ? C.amber : C.dark} />
      </g>
    ))}
  </g>
);

const Kettle: React.FC<{ x: number; y: number; s: number; t: number; i: number }> = ({ x, y, s, t, i }) => {
  const k = (t * 1.2 + random("k" + i)) % 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 80 L-52 -60 Q0 -92 52 -60 L70 80 Z" fill={C.cream} {...S} />
      <path d="M52 -40 q70 0 52 76" fill="none" {...S} strokeWidth={18} />
      <path d="M-55 -30 L-110 -62" fill="none" {...S} strokeWidth={20} />
      <rect x={-78} y={80} width={156} height={26} rx={10} fill={C.orange} {...S} />
      <circle cx={-112 - 10 * k} cy={-78 - 80 * k} r={16 + 26 * k} fill={C.foam} opacity={0.75 * (1 - k)} />
    </g>
  );
};
export const Kettles: React.FC<{ t: number; count: number; over?: boolean }> = ({ t, count, over }) => (
  <g>
    <Bg dots={false} />
    {Array.from({ length: Math.round(count) }, (_, i) => (
      <Kettle key={i} i={i} t={t} x={150 + (i % 5) * 200} y={760 + Math.floor(i / 5) * 190} s={0.76} />
    ))}
    {over && Array.from({ length: 18 }, (_, i) => {
      const k = (t * 0.8 + random("o" + i)) % 1;
      return <circle key={i} cx={random("ox" + i) * 1080} cy={1600 - k * 1100} r={60 + 90 * k} fill={C.foam} opacity={0.35 * (1 - k)} />;
    })}
    <Label x={540} y={610} text="100,000 kettles" size={84} color={C.orange} />
  </g>
);

export const PumpCable: React.FC<{ t: number; run: boolean; broken: boolean }> = ({ t, run, broken }) => (
  <g>
    <Bg />
    <rect x={-700} y={1380} width={2480} height={900} fill={C.ink} />
    <rect x={120} y={1010} width={420} height={370} rx={60} fill={C.green} {...S} />
    <circle cx={330} cy={1195} r={130} fill={C.dark} {...S} />
    <g transform={`translate(330 1195) rotate(${run ? t * 420 : 25})`}>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-16} y={-112} width={32} height={112} rx={14} fill={C.cream} {...S} transform={`rotate(${i * 90})`} />)}
    </g>
    <path d={broken ? "M540 1100 C640 1110 660 1360 760 1378" : "M540 1100 C700 1100 760 760 900 720"} fill="none" stroke={C.ink} strokeWidth={34} />
    <path d={broken ? "M540 1100 C640 1110 660 1360 760 1378" : "M540 1100 C700 1100 760 760 900 720"} fill="none" stroke={broken ? C.steel : C.amber} strokeWidth={14} strokeDasharray={broken ? undefined : "46 34"} strokeDashoffset={-t * 220} />
    <Pylon x={900} y={1380} s={1.6} lean={broken ? 34 : 0} />
    <Lamp x={200} y={940} r={34} on={run} />
  </g>
);

export const Diesel: React.FC<{ t: number; run: number; fan?: boolean; alone?: boolean }> = ({ t, run, fan, alone }) => {
  return (
    <g>
      <Bg top={C.ink} />
      {alone && <circle cx={540} cy={1080} r={560} fill="url(#glow)" />}
      <rect x={-700} y={1350} width={2480} height={900} fill={C.ink} />
      <g>
        <rect x={140} y={960} width={800} height={390} rx={40} fill={C.orange} {...S} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={190 + i * 120} y={860} width={90} height={120} rx={18} fill={C.steel} {...S} />)}
        <circle cx={300} cy={1160} r={120} fill={C.dark} {...S} />
        <g transform={`translate(300 1160) rotate(${t * 600 * run})`}>
          {[0, 1, 2].map((i) => <ellipse key={i} cy={-52} rx={28} ry={56} fill={C.cream} {...S} strokeWidth={6} transform={`rotate(${i * 120})`} />)}
        </g>
        {[0, 1, 2].map((i) => <rect key={i} x={480 + i * 140} y={1030} width={100} height={230} rx={14} fill={C.dark} {...S} />)}
      </g>
      {run > 0 && [0, 1, 2].map((i) => {
        const k = (t * 0.9 + i / 3) % 1;
        return <circle key={i} cx={840 + k * 60} cy={820 - k * 320} r={40 + 80 * k} fill={C.steel} opacity={0.55 * (1 - k) * run} />;
      })}
      {fan && (
        <g transform={`translate(810 760) rotate(${t * 500})`}>
          <circle r={130} fill="none" stroke={C.cream} strokeWidth={14} />
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cy={-66} rx={34} ry={64} fill={C.foam} {...S} strokeWidth={6} transform={`rotate(${i * 90})`} />)}
        </g>
      )}
    </g>
  );
};

export const Impeller: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Bg dots={false} />
    <circle cx={540} cy={1060} r={430} fill={C.water} {...S} />
    <g transform={`translate(540 1060) rotate(${t * 480})`}>
      {Array.from({ length: 7 }, (_, i) => <path key={i} d="M0 0 C60 -130 210 -200 330 -150 C240 -90 150 -30 0 0 Z" fill={C.cream} {...S} transform={`rotate(${i * 51.4})`} />)}
      <circle r={70} fill={C.orange} {...S} />
    </g>
    {[0, 1, 2, 3].map((i) => <Lamp key={i} x={240 + i * 200} y={1600} r={34} on={t > i * 0.15} />)}
  </g>
);

export const Board: React.FC<{ t: number; big?: boolean }> = ({ t, big }) => (
  <g>
    <Bg dots={false} />
    <rect x={90} y={640} width={900} height={860} rx={40} fill={C.green} {...S} />
    {big ? (
      <>
        <Lamp x={540} y={980} r={170} />
        <Label x={540} y={1340} text="DIESELS ON" size={100} color={C.mint} />
      </>
    ) : (
      Array.from({ length: 20 }, (_, i) => <Lamp key={i} x={210 + (i % 5) * 165} y={760 + Math.floor(i / 5) * 170} r={42} on={Math.sin(t * 3 + i * 1.7) > -0.9} />)
    )}
    <rect x={170} y={1530} width={740} height={70} rx={20} fill={C.dark} {...S} />
  </g>
);

/** Side view of the shore: sea on the left, wall, building. wave 0..1 moves and grows the wave. */
export const Shore: React.FC<{ t: number; wave: number; over?: number; line?: number }> = ({ t, wave, over = 0, line = 0 }) => {
  const h = 120 + wave * 520;
  const x = -250 + wave * 650;
  return (
    <g>
      <Bg />
      <rect x={-700} y={1320} width={2480} height={1400} fill={C.ink} />
      <g>
        <rect x={700} y={880} width={280} height={440} fill={C.cream} {...S} />
        {[0, 1, 2, 3].map((i) => <g key={i}>{[0, 1, 2].map((j) => <rect key={j} x={730 + j * 82} y={910 + i * 105} width={52} height={60} fill={C.amber} {...S} strokeWidth={5} />)}</g>)}
      </g>
      <rect x={560} y={1170} width={60} height={150} fill={C.steel} {...S} />
      <path d={`M-700 1700 V1240 H${x - 180} C${x - 40} ${1240 - h * 0.3} ${x} ${1320 - h} ${x + 190} ${1320 - h} C${x + 300} ${1320 - h} ${x + 290} ${1320 - h * 0.7} ${x + 190} ${1320 - h * 0.72} C${x + 260} ${1320 - h * 0.45} ${x + 250} 1260 ${560} 1300 V1700 Z`} fill={C.water} {...S} />
      <path d={`M${x} ${1320 - h} q120 -40 250 30`} fill="none" stroke={C.foam} strokeWidth={30} strokeLinecap="round" />
      {over > 0 && (
        <g>
          <path d={`M330 1320 Q430 ${1150 - over * 260} 610 ${1120 - over * 200} Q820 ${1060 - over * 120} ${640 + over * 460} 1320 Z`} fill={C.water} {...S} />
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={540 + random("s" + i) * 500 * over} cy={1200 - random("sy" + i) * 420 * over} r={8 + 14 * random("sr" + i)} fill={C.foam} />)}
        </g>
      )}
      {line > 0 && (
        <g opacity={line}>
          <path d="M1020 1320 V680 M990 1320 H1050 M990 680 H1050" stroke={C.orange} strokeWidth={16} fill="none" />
          <Label x={880} y={650} text="≈15 m" size={110} color={C.orange} />
        </g>
      )}
    </g>
  );
};

/** Basement cutaway. flood 0..1 raises water; off = share of lamps dead. */
export const Basement: React.FC<{ t: number; flood: number; off: number; focus?: "gen" | "switch" | "pump"; spin?: boolean }> = ({ t, flood, off, focus = "gen", spin }) => {
  const level = 1650 - flood * 620;
  return (
    <g>
      <Bg />
      <rect x={-700} y={900} width={2480} height={1600} fill={C.dark} />
      <path d="M300 900 V700 H780 V900" fill={C.cream} {...S} />
      <rect x={70} y={960} width={940} height={690} fill={C.night} {...S} />
      {focus === "gen" && [0, 1].map((i) => (
        <g key={i} transform={`translate(${120 + i * 450} 1350)`}>
          <rect width={380} height={240} rx={30} fill={focus === "gen" ? C.orange : C.dark} {...S} />
          <circle cx={90} cy={120} r={66} fill={C.dark} {...S} />
          {[0, 1, 2].map((j) => <rect key={j} x={180 + j * 62} y={50} width={44} height={140} fill={C.steel} {...S} strokeWidth={6} />)}
        </g>
      ))}
      {focus === "switch" && [0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${130 + i * 215} 1040)`}>
          <rect width={180} height={270} fill={C.green} {...S} />
          <rect x={25} y={170} width={130} height={70} fill={i % 2 ? C.amber : C.steel} {...S} strokeWidth={6} />
        </g>
      ))}
      {focus === "switch" && [0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${140 + i * 165} 1400)`}>
          <rect x={40} y={-30} width={50} height={30} fill={C.steel} {...S} strokeWidth={6} />
          <rect width={130} height={210} rx={18} fill={C.orange} {...S} />
          <path d="M45 60 H85 M65 40 V80 M45 150 H85" stroke={C.ink} strokeWidth={12} fill="none" />
        </g>
      ))}
      {focus === "pump" && (
        <g transform="translate(540 1330)">
          <circle r={200} fill={C.green} {...S} />
          <g transform={`rotate(${spin ? t * 300 : 20})`}>
            {[0, 1, 2, 3].map((i) => <rect key={i} x={-22} y={-165} width={44} height={165} rx={18} fill={C.cream} {...S} transform={`rotate(${i * 90})`} />)}
          </g>
        </g>
      )}
      {[0, 1, 2, 3].map((i) => <Lamp key={i} x={200 + i * 225} y={1005} r={26} color={C.amber} on={off < (i + 1) / 4.2} />)}
      {flood > 0 && (
        <g>
          <path d={`M75 ${level} q117 ${24 * Math.sin(t * 5)} 235 0 t235 0 t235 0 t225 0 V1645 H75 Z`} fill={C.water} opacity={0.78} />
          <path d="M70 960 q80 120 40 300" fill="none" stroke={C.water} strokeWidth={60} />
          <path d={`M70 960 q80 120 40 300`} fill="none" stroke={C.foam} strokeWidth={16} strokeDasharray="40 50" strokeDashoffset={-t * 300} />
        </g>
      )}
    </g>
  );
};

/** One fuel rod close up. heat 0..1, crack 0..1, gas = number of hydrogen bubbles. */
export const Rod: React.FC<{ t: number; heat: number; crack: number; gas: number }> = ({ t, heat, crack, gas }) => (
  <g>
    <Bg dots={false} />
    <circle cx={540} cy={1060} r={500} fill="url(#glow)" opacity={0.5 + heat * 0.5} />
    <rect x={60} y={520} width={180} height={1240} rx={80} fill={C.orange} opacity={0.35} {...S} />
    <rect x={840} y={520} width={180} height={1240} rx={80} fill={C.orange} opacity={0.35} {...S} />
    <rect x={400} y={460} width={280} height={1300} rx={120} fill={heat > 0.7 ? "#ffe9b0" : C.orange} {...S} />
    <rect x={440} y={520} width={60} height={1180} rx={30} fill={C.cream} opacity={0.5} />
    {crack > 0 && <path d="M680 700 l-90 90 l70 80 l-110 110 l80 90 l-90 130" fill="none" stroke={C.ink} strokeWidth={18} strokeDasharray={900} strokeDashoffset={900 * (1 - clamp(crack))} />}
    {crack > 0 && Array.from({ length: 12 }, (_, i) => {
      const k = (t * 0.7 + random("st" + i)) % 1;
      return <circle key={i} cx={(i % 2 ? 320 : 760) + 40 * Math.sin(i)} cy={1600 - k * 1000} r={30 + 40 * k} fill={C.cream} opacity={0.4 * (1 - k)} />;
    })}
    {Array.from({ length: gas }, (_, i) => {
      const k = (t * 0.45 + random("g" + i)) % 1;
      const x = 700 + random("gx" + i) * 260;
      return (
        <g key={i} transform={`translate(${x} ${1500 - k * 900})`}>
          <circle r={52} fill={C.foam} {...S} strokeWidth={6} />
          <text textAnchor="middle" y={17} fontSize={46} fontWeight={900} fill={C.ink} fontFamily="Fira Sans, sans-serif">H₂</text>
        </g>
      );
    })}
  </g>
);

/** Reactor building. cloud 0..1 gas under the roof, boom 0..1 explosion. */
export const Building: React.FC<{ t: number; cloud: number; boom?: number; lamp?: boolean }> = ({ t, cloud, boom = 0, lamp }) => (
  <g>
    <Bg />
    <rect x={-700} y={1500} width={2480} height={900} fill={C.ink} />
    <rect x={210} y={760} width={660} height={740} fill={C.cream} {...S} />
    <rect x={250} y={800} width={580} height={660} fill={C.dark} {...S} />
    <path d="M400 1460 V1150 Q540 1020 680 1150 V1460 Z" fill={C.steel} {...S} />
    <ellipse cx={540} cy={880} rx={290 * cloud} ry={95 * cloud} fill={C.foam} opacity={0.65} />
    {cloud > 0.3 && boom === 0 && <Label x={540} y={910} text="H₂" size={90} />}
    <g transform={`translate(${-260 * boom} ${-520 * boom}) rotate(${-34 * boom} 380 700)`}><path d="M180 760 L540 640 L540 760 Z" fill={C.green} {...S} /></g>
    <g transform={`translate(${280 * boom} ${-440 * boom}) rotate(${40 * boom} 720 700)`}><path d="M540 640 L900 760 L540 760 Z" fill={C.green} {...S} /></g>
    {boom > 0 && (
      <g>
        <circle cx={540} cy={790} r={130 + 420 * boom} fill="url(#glow)" />
        {Array.from({ length: 34 }, (_, i) => {
          const a = -Math.PI * random("d" + i);
          const r = 120 + 800 * boom * (0.35 + random("dr" + i));
          return <rect key={i} x={540 + Math.cos(a) * r} y={790 + Math.sin(a) * r + 400 * boom * boom} width={22 + 40 * random("dw" + i)} height={20} fill={i % 3 ? C.cream : C.orange} {...S} strokeWidth={5} transform={`rotate(${t * 300 + i * 40} ${540 + Math.cos(a) * r} ${790 + Math.sin(a) * r})`} />;
        })}
      </g>
    )}
    {lamp && <><Lamp x={220} y={1580} r={70} /><Label x={560} y={1605} text="REACTOR OFF" size={64} color={C.mint} /></>}
  </g>
);

export const Units: React.FC<{ on: number; t: number; tag?: boolean }> = ({ on, t, tag = true }) => (
  <g>
    <Bg />
    <rect x={-700} y={1420} width={2480} height={900} fill={C.ink} />
    {[5, 6].map((n, i) => (
      <g key={n} transform={`translate(${90 + i * 500} 0)`}>
        <rect x={0} y={900} width={400} height={520} fill={on > i * 0.4 ? C.cream : C.dark} {...S} />
        <path d="M110 1420 V1190 Q200 1100 290 1190 V1420 Z" fill={on > i * 0.4 ? C.amber : C.steel} {...S} />
        <Lamp x={200} y={990} r={44} on={on > i * 0.4} />
        {tag && <Label x={200} y={860} text={`UNIT ${n}`} size={70} />}
      </g>
    ))}
    <path d="M490 1360 H590" stroke={C.amber} strokeWidth={24} strokeDasharray="30 24" strokeDashoffset={-t * 200} />
  </g>
);

/** Passive cooling: tank up high, water falls to the core and circulates. */
export const Passive: React.FC<{ t: number; flow: number; pump?: number; dark?: boolean; chair?: boolean }> = ({ t, flow, pump = 0, dark, chair }) => (
  <g>
    <Bg />
    <rect x={-700} y={1560} width={2480} height={900} fill={C.ink} />
    <path d="M170 1560 V880 A370 340 0 0 1 910 880 V1560 Z" fill={C.dark} {...S} />
    <rect x={300} y={600} width={480} height={220} rx={40} fill={C.water} {...S} />
    <path d="M330 660 q60 -18 120 0 t120 0 t120 0 t90 0" fill="none" stroke={C.foam} strokeWidth={10} />
    <g fill="none">
      <path d="M430 820 V1180 H540 V1400 H760 V1000 H640 V1180 H540" stroke={C.steel} strokeWidth={60} />
      <path d="M430 820 V1180 H540 V1400 H760 V1000 H640 V1180 H540" stroke={flow > 0 ? C.water : C.dark} strokeWidth={36} />
      {flow > 0 && <path d="M430 820 V1180 H540 V1400 H760 V1000 H640 V1180 H540" stroke={C.foam} strokeWidth={14} strokeDasharray="38 66" strokeDashoffset={-t * 240} />}
    </g>
    <rect x={480} y={1290} width={120} height={220} rx={30} fill={C.orange} {...S} />
    <circle cx={540} cy={1400} r={190} fill="url(#glow)" opacity={0.6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${240 + i * 28} ${900 + ((t * 220 + i * 90) % 260)} l18 34 l18 -34`} fill="none" stroke={C.cream} strokeWidth={14} />)}
    {pump > 0 && (
      <g opacity={pump} transform="translate(860 1300)">
        <circle r={120} fill={C.green} {...S} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-14} y={-96} width={28} height={96} rx={12} fill={C.cream} {...S} transform={`rotate(${i * 90 + 20})`} />)}
      </g>
    )}
    {dark && <Pylon x={990} y={1560} s={1} lean={-20} />}
    {chair && (
      <g fill="none" stroke={C.cream} strokeWidth={22} strokeLinecap="round" transform="translate(250 1420) scale(1.3)">
        <path d="M0 -120 V0 H110 M110 0 V120 M0 0 V120 M0 -120 H10" />
      </g>
    )}
  </g>
);

export const Clock: React.FC<{ hours: number }> = ({ hours }) => (
  <g>
    <Bg />
    <circle cx={540} cy={1040} r={420} fill={C.green} {...S} />
    {Array.from({ length: 24 }, (_, i) => <line key={i} x1={540} y1={660} x2={540} y2={700} stroke={C.cream} strokeWidth={10} transform={`rotate(${i * 15} 540 1040)`} />)}
    <path d="M540 1040 L540 730" stroke={C.orange} strokeWidth={26} strokeLinecap="round" transform={`rotate(${hours * 30} 540 1040)`} />
    <circle cx={540} cy={1040} r={30} fill={C.cream} />
    <Label x={540} y={1210} text={`${Math.round(hours)} h`} size={170} color={C.orange} />
  </g>
);
