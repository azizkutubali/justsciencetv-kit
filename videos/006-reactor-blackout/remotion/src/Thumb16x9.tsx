// 16:9 stickman thumbnail: the switch is OFF, the core is still glowing. Drawn at 1920x1080.
import React from "react";
import { AbsoluteFill } from "remotion";

const INK = "#06100e", CREAM = "#f3ead2", ORANGE = "#ff9d2e", GREEN = "#6fd6a3", RED = "#ff4d3d";
const S = { stroke: INK, strokeWidth: 12, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
// stick limb: thick ink line with a white core, so it reads on the dark wall
const Limb: React.FC<{ d: string }> = ({ d }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={52} />
    <path d={d} stroke="#ffffff" strokeWidth={26} />
  </g>
);
const Text: React.FC<{ x: number; y: number; size: number; color: string; children: string }> = ({ x, y, size, color, children }) => (
  <text x={x} y={y} fontFamily="'Arial Black', sans-serif" fontWeight={900} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">{children}</text>
);

// shared by both shapes, drawn in the 16:9 coordinates
const Vessel: React.FC = () => (
  <g>
      {/* reactor vessel cut open: water low, rods exposed and hot */}
      <path d="M760 390 Q1000 230 1240 390 V860 Q1000 1010 760 860 Z" fill="#2c4440" {...S} />
      <path d="M785 700 Q900 672 1000 700 T1215 700 V845 Q1000 975 785 845 Z" fill="#2f9fae" />
      <ellipse cx={1000} cy={640} rx={270} ry={300} fill="url(#glow)" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={838 + i * 58} y={450} width={36} height={400} rx={17} fill={i % 2 ? "#ffc552" : ORANGE} {...S} strokeWidth={9} />)}
      {[880, 1000, 1120].map((x) => <path key={x} d={`M${x} 345 q-34 -42 0 -84 t0 -84`} fill="none" stroke={ORANGE} strokeWidth={20} strokeLinecap="round" />)}
  </g>
);
const Worker: React.FC = () => (
  <g>
      {/* switch panel, thrown to OFF */}
      <rect x={1640} y={380} width={240} height={430} rx={28} fill="#1f5a49" {...S} />
      <circle cx={1760} cy={460} r={92} fill={GREEN} opacity={0.28} />
      <circle cx={1760} cy={460} r={46} fill={GREEN} {...S} />
      <Text x={1672} y={600} size={88} color={GREEN}>OFF</Text>
      <rect x={1734} y={630} width={52} height={150} rx={26} fill={INK} />
      {/* stickman: hand still on the lever, staring back at the core */}
      <Limb d="M1490 800 L1455 940 M1490 800 L1560 940" />
      <Limb d="M1490 800 L1480 620" />
      <Limb d="M1485 660 L1620 700 L1752 745" />
      <Limb d="M1485 660 L1395 720 L1360 620" />
      <path d="M1760 745 L1700 690" stroke="#8ea8a0" strokeWidth={36} strokeLinecap="round" />
      <circle cx={1695} cy={682} r={46} fill={RED} {...S} />
      <circle cx={1752} cy={745} r={28} fill="#ffffff" {...S} />
      <circle cx={1360} cy={605} r={28} fill="#ffffff" {...S} />
      <circle cx={1470} cy={520} r={112} fill="#ffffff" {...S} />
      <circle cx={1425} cy={505} r={27} fill="#ffffff" stroke={INK} strokeWidth={9} />
      <circle cx={1497} cy={505} r={27} fill="#ffffff" stroke={INK} strokeWidth={9} />
      <circle cx={1415} cy={508} r={11} fill={INK} />
      <circle cx={1487} cy={508} r={11} fill={INK} />
      <path d="M1397 462 L1445 450 M1477 450 L1525 462" stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <ellipse cx={1450} cy={575} rx={24} ry={32} fill={INK} />
      {[[1590, 440], [1605, 525]].map(([x, y]) => <path key={y} d={`M${x} ${y - 30} q26 38 0 52 q-26 -14 0 -52 Z`} fill="#8fd8f0" {...S} strokeWidth={8} />)}
  </g>
);

export const Thumb16x9: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080}>
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="1" />
          <stop offset="0.45" stopColor="#ff7a1a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#e8281c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="#0b2420" />
      <rect y={930} width={1920} height={150} fill="#061512" />
      <circle cx={1000} cy={620} r={560} fill="url(#glow)" />
      <Vessel />
      <Worker />
      <Text x={55} y={330} size={150} color={CREAM}>STILL</Text>
      <Text x={55} y={505} size={150} color={CREAM}>TOO</Text>
      <Text x={45} y={830} size={285} color={ORANGE}>HOT</Text>
    </svg>
  </AbsoluteFill>
);

// 9:16 for the Short: headline on top, subject below (rule D5), nothing important in the bottom 15%.
export const Thumb9x16: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="1" />
          <stop offset="0.45" stopColor="#ff7a1a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#e8281c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0b2420" />
      <rect y={1630} width={1080} height={290} fill="#061512" />
      <circle cx={400} cy={1220} r={620} fill="url(#glow)" />
      <g transform="translate(-600 500)"><Vessel /></g>
      <g transform="translate(540 1640) scale(0.95) translate(-1340 -940)"><Worker /></g>
      <g textAnchor="middle">
        <Text x={540} y={300} size={168} color={CREAM}>STILL TOO</Text>
        <Text x={540} y={650} size={360} color={ORANGE}>HOT</Text>
      </g>
    </svg>
  </AbsoluteFill>
);
