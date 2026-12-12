// Three thumbnail designs in the video's drawn look. Drawn at 1920x1080, exported at 1280x720.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, Bit } from "./art";

const S = { stroke: C.ink, strokeWidth: 14, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const Big: React.FC<{ x: number; y: number; text: string; size: number; color?: string; anchor?: "start" | "middle" }> = ({ x, y, text, size, color = "#ffffff", anchor = "start" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="'Arial Black', sans-serif" fontWeight={900} fontSize={size} letterSpacing={-size * 0.02} fill={color} stroke={C.ink} strokeWidth={size * 0.17} strokeLinejoin="round" paintOrder="stroke">{text}</text>
);
const Layers: React.FC<{ top: number }> = ({ top }) => (
  <g>
    {["#b9672c", "#93502a", "#73402c", "#564049", "#3f2b3a"].map((c, i) => {
      const y = top + i * ((1080 - top) / 5);
      return <path key={i} d={`M-20 ${y} Q480 ${y - 26} 960 ${y + 8} T1940 ${y - 6} V1100 H-20 Z`} fill={c} {...S} />;
    })}
  </g>
);
const Burst: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <path transform={`translate(${x} ${y})`} d={Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, q = i % 2 ? r * 0.55 : r * (i % 4 ? 0.85 : 1); return `${i ? "L" : "M"}${Math.cos(a) * q} ${Math.sin(a) * q}`; }).join(" ") + "Z"} fill={color} {...S} />
);

// 1. Scale shock: Everest to scale inside the depth of the hole.
const Everest: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#63294f" />
    <Layers top={170} />
    <rect y={150} width={1920} height={30} fill="#eef2fb" {...S} />
    <path d="M1560 170 L1650 40 H1740 L1830 170 M1605 105 H1785" fill="none" stroke={C.mustard} strokeWidth={30} strokeLinejoin="round" />
    <rect x={1640} y={170} width={110} height={780} fill={C.ink} />
    <rect x={1675} y={170} width={40} height={700} fill="#dfe6ea" />
    <circle cx={1695} cy={895} r={150} fill={C.mustard} opacity={0.4} />
    <Bit x={1695} y={870} s={1.15} />
    <path d="M1062 950 L1186 560 L1236 630 L1292 340 L1354 590 L1391 535 L1478 950 Z" fill="#8d93a8" {...S} />
    <path d="M1292 340 L1326 478 L1298 448 L1276 500 L1258 455 L1243 590 L1236 630 Z" fill="#ffffff" {...S} />
    <path d="M980 950 H1820" stroke={C.cream} strokeWidth={12} strokeDasharray="34 24" />
    <Big x={70} y={430} text="DEEPER" size={205} />
    <Big x={70} y={640} text="THAN" size={205} />
    <Big x={70} y={880} text="EVEREST" size={188} color={C.mustard} />
  </g>
);

// 2. Mystery: the cap swung open over a shaft with heat rising.
const Lid: React.FC = () => (
  <g>
    <ellipse cx={0} cy={38} rx={300} ry={150} fill="#6b2f12" {...S} />
    <ellipse cx={0} cy={0} rx={300} ry={150} fill="#c4662a" {...S} />
    <ellipse cx={0} cy={0} rx={190} ry={92} fill="#a8521f" {...S} />
    {Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 4; return <ellipse key={k} cx={Math.cos(a) * 245} cy={Math.sin(a) * 120} rx={30} ry={20} fill="#7c3a1a" {...S} />; })}
  </g>
);
const Open: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#d9a24a" />
    <rect y={0} width={1920} height={560} fill="#63294f" />
    <path d="M0 560 L1920 560 V1100 H0 Z" fill="#dfe6f2" {...S} />
    <ellipse cx={800} cy={830} rx={590} ry={245} fill="#9a979a" {...S} />
    {["#b9672c", "#93502a", "#6b3b2b", "#48303a", "#2c1d2c", "#150f18", "#050406"].map((c, k) => (
      <ellipse key={c} cx={800} cy={830 + k * 20} rx={470 - k * 62} ry={185 - k * 23} fill={c} {...S} />
    ))}
    <g transform="translate(1520 700) rotate(24)"><Lid /></g>
    <Big x={960} y={250} text="WHAT'S DOWN" size={200} anchor="middle" />
    <Big x={960} y={480} text="THERE?" size={240} color={C.mustard} anchor="middle" />
  </g>
);

// 3. The first thumbnail's layout, drawn: rig, hole and glowing bit, with the depth as the headline.
const Depth: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#63294f" />
    <Layers top={190} />
    <rect y={170} width={1920} height={30} fill="#eef2fb" {...S} />
    <path d="M1215 190 L1320 26 H1420 L1525 190 M1255 120 H1485 M1290 68 H1450" fill="none" stroke={C.mustard} strokeWidth={26} strokeLinejoin="round" />
    <rect x={1285} y={190} width={170} height={700} fill={C.ink} />
    <rect x={1340} y={190} width={60} height={560} fill="#dfe6ea" {...S} />
    {[290, 410, 530, 650].map((y) => <rect key={y} x={1325} y={y} width={90} height={28} rx={8} fill="#66747c" {...S} />)}
    <Burst x={1370} y={850} r={330} color={C.mustard} />
    <Bit x={1370} y={820} s={1.75} />
    <Big x={60} y={500} text="12 KM" size={300} />
    <Big x={60} y={830} text="DOWN" size={290} color={C.mustard} />
  </g>
);

const V = { a: Depth, b: Open, c: Everest };
export const Thumb: React.FC<{ v: keyof typeof V }> = ({ v }) => {
  const Design = V[v];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080}><Design /></svg>
    </AbsoluteFill>
  );
};
