// Chapters 4 to 6 (beats 36 to 62).
import React from "react";
import * as A from "./art";
import { Arrow, B, Burst, C, Cross, Label, Person, Pipe, Pop, S, W, lin, pop, ramp, rand } from "./kit";
import { CX, Scene, Wear } from "./scenes1";

const Grind: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={600} y={620} width={1320} height={460} fill={C.grey} {...S} />
    <Pipe x={CX} y0={-20} y1={380} w={90} />
    <Wear x={CX} y={510} r={130} k={ramp(t, W(36, "sooner"), W(36, "gone"))} t={t} />
    {Array.from({ length: 14 }, (_, i) => {
      const k = (t * 1.8 + i / 14) % 1;
      const a = -Math.PI * (0.1 + 0.8 * rand(i));
      return <circle key={i} cx={CX + Math.cos(a) * (90 + k * 300)} cy={630 + Math.sin(a) * (k * 260) + k * k * 160} r={12 * (1 - k) + 3} fill={C.mustard} />;
    })}
    <Pop t={t} at={W(36, "gone")} x={CX + 400} y={260}><Label x={0} y={0} text="teeth gone" size={70} color={C.mustard} /></Pop>
  </g>
);

const Bench: React.FC<{ t: number }> = ({ t }) => {
  const far = pop(t, W(37, "here"));
  return (
    <g>
      <rect x={640} y={520} width={520} height={50} fill="#a9713c" {...S} />
      <path d="M680 570 V860 M1120 570 V860" stroke="#a9713c" strokeWidth={44} />
      <g transform={`translate(890 ${380 + Math.abs(Math.sin(t * 7)) * (far ? 0 : 30)})`}>
        <path d="M-150 -60 H70 q50 0 50 55 q0 55 -50 55 H-60 L-80 140 H-140 L-120 50 H-150 Z" fill="#c9641f" {...S} />
        <rect x={120} y={-22} width={80} height={44} fill={C.steel} {...S} />
      </g>
      <Label x={900} y={160} text="on a bench: seconds" size={56} color={C.mustard} />
      <g opacity={far ? 1 : 0}>
        <rect x={1420} y={60} width={140} height={840} fill={C.ink} />
        <Pipe x={1490} y0={60} y1={790} w={44} />
        <Wear x={1490} y={830} r={46} k={1} t={0} />
        <Arrow x1={1640} y1={90} x2={1640} y2={830} color={C.mustard} />
        <Label x={1660} y={480} text="km" size={90} anchor="start" />
      </g>
    </g>
  );
};

// Pull the string out section by section, change the bit, put it all back.
const Crane: React.FC<{ t: number }> = ({ t }) => {
  const outEnd = W(40, "new") - 0.2;
  const backStart = B(41);
  const total = 7;
  const pulled = t < backStart ? Math.min(total, lin(t, B(38) + 2.5, outEnd) * total) : total * (1 - lin(t, backStart, B(42)));
  const whole = Math.floor(pulled);
  const part = pulled - whole;
  const hole = 1020;
  const top = 700 - part * 540;
  return (
    <g>
      <rect x={600} y={700} width={1320} height={380} fill={C.clay} {...S} />
      <rect x={hole - 55} y={700} width={110} height={380} fill={C.ink} />
      <path d={`M${hole - 190} 700 L${hole - 60} 80 H${hole + 60} L${hole + 190} 700 M${hole - 150} 520 H${hole + 150} M${hole - 105} 300 H${hole + 105}`} fill="none" stroke={C.mustard} strokeWidth={14} />
      {t > B(38) && <Pipe x={hole} y0={700} y1={1080} w={44} />}
      {part > 0.02 && pulled < total && (
        <g>
          <path d={`M${hole} 80 V${top}`} stroke={C.cream} strokeWidth={8} />
          <Pipe x={hole} y0={top} y1={top + 300} w={52} />
          <path d={`M${hole - 34} ${top} q34 -50 68 0`} fill="none" stroke={C.ink} strokeWidth={16} />
        </g>
      )}
      {Array.from({ length: whole }, (_, i) => <g key={i} transform={`translate(1380 ${660 - i * 62})`}><rect x={0} y={-26} width={420} height={52} rx={12} fill={C.steel} {...S} /><circle cx={420} cy={0} r={22} fill={C.ink} /></g>)}
      <Person x={hole - 230} y={700} shirt="#a4472f" hat />
      <Person x={hole + 230} y={700 - (t > W(39, "unscrew") && t < B(40) ? Math.abs(Math.sin(t * 8)) * 14 : 0)} shirt="#2f5d8a" hat />
      {t > outEnd && t < backStart && (
        <g>
          <Wear x={700} y={300} r={90} k={1} t={0} /><Cross x={700} y={300} r={70} />
          <g transform={`translate(0 ${(1 - ramp(t, W(40, "new"), W(40, "new") + 0.8)) * -300})`}><Wear x={1300} y={300} r={90} k={0} t={t * 0.3} /><Label x={1300} y={470} text="new bit" size={56} color={C.mustard} /></g>
        </g>
      )}
      <Label x={1620} y={140} text={t < backStart ? "pipe coming out" : "pipe going back"} size={56} color={C.mustard} o={t > W(39, "crane") ? 1 : 0} />
    </g>
  );
};

const Bars: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, B(42), B(42) + 4);
  const bar = (x: number, h: number, fill: string, name: string) => (
    <g>
      <rect x={x - 130} y={800 - h} width={260} height={h} rx={18} fill={fill} {...S} />
      <Label x={x} y={880} text={name} size={56} />
    </g>
  );
  return (
    <g>
      <path d="M680 800 H1820" stroke={C.cream} strokeWidth={10} />
      {bar(960, 220 + k * 420, C.mustard, "moving pipe")}
      {bar(1510, 520 - k * 400, C.steel, "drilling rock")}
      <Label x={CX} y={110} text="share of the time" size={60} />
    </g>
  );
};

const Core: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, B(43), B(43) + 1.6);
  return (
    <g>
      <g transform={`translate(${CX} ${1150 - k * 640}) rotate(${Math.sin(t) * 3})`}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-130} y={-320 + i * 128} width={260} height={128} fill={[C.grey, "#8b7a70", "#c77f6b", C.brown, "#6f6a66"][i]} {...S} />)}
        <ellipse cx={0} cy={-320} rx={130} ry={40} fill="#a09a96" {...S} />
      </g>
      <Pop t={t} at={W(43, "surprising")} x={CX + 340} y={330}><Label x={0} y={0} text="?!" size={240} color={C.mustard} /></Pop>
    </g>
  );
};

const Speckle: React.FC<{ x: number; y: number; w: number; h: number; base: string; n?: number }> = ({ x, y, w, h, base, n = 40 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={base} {...S} />
    {Array.from({ length: n }, (_, i) => <circle key={i} cx={x + 20 + rand(i) * (w - 40)} cy={y + 20 + rand(i + 77) * (h - 40)} r={6 + rand(i + 5) * 10} fill={["#8b4a44", "#f2d9d0", "#4a3a3a"][i % 3]} />)}
  </g>
);

const Seismic: React.FC<{ t: number }> = ({ t }) => {
  const k = ((t - B(44)) * 0.42) % 1;
  const y = k < 0.5 ? 60 + k * 2 * 420 : 480 + (k - 0.5) * 2 * 620;
  return (
    <g>
      <rect x={640} y={60} width={1240} height={420} fill="#c77f6b" {...S} />
      <rect x={640} y={480} width={1240} height={560} fill="#4a4550" {...S} />
      <path d="M640 480 H1880" stroke={C.mustard} strokeWidth={12} strokeDasharray="30 22" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${900 - i * 8} ${y - i * 40} q60 40 120 0 t120 0 t120 0`} fill="none" stroke={C.cream} strokeWidth={12 - i * 3} opacity={1 - i * 0.3} />)}
      <Pop t={t} at={W(44, "speed")} x={1610} y={450}><Label x={0} y={0} text="speed changes here" size={50} color={C.mustard} /></Pop>
      <Pop t={t} at={W(45, "granite")} x={1550} y={260}><Label x={0} y={0} text="GRANITE?" size={90} /></Pop>
      <Pop t={t} at={W(45, "basalt")} x={1550} y={760}><Label x={0} y={0} text="BASALT?" size={90} /></Pop>
    </g>
  );
};

const NoBasalt: React.FC<{ t: number }> = ({ t }) => {
  const y = 160 + ramp(t, B(46), W(46, "basalt")) * 600;
  const squeeze = ramp(t, B(47) + 1.4, B(47) + 2.2);
  return (
    <g>
      <Speckle x={640} y={40} w={1240} h={1040} base="#c77f6b" n={110} />
      <path d="M640 480 H1880" stroke={C.mustard} strokeWidth={12} strokeDasharray="30 22" />
      <rect x={915} y={40} width={90} height={y} fill={C.ink} />
      <Pipe x={960} y0={40} y1={y} w={34} />
      <A.Bit x={960} y={y + 20} s={0.6} t={t} />
      <Pop t={t} at={W(46, "basalt")} x={1520} y={720}><Label x={0} y={0} text="BASALT" size={90} /><Cross x={0} y={-30} r={90} /></Pop>
      <Pop t={t} at={W(47, "granite")} x={1500} y={250}><Label x={0} y={0} text="still granite" size={80} color={C.mustard} /></Pop>
      {squeeze > 0 && (
        <g opacity={squeeze} transform="translate(1500 720)">
          <rect x={-330} y={-190} width={660} height={360} rx={30} fill={C.plum} {...S} />
          <circle r={110 - 25 * Math.abs(Math.sin(t * 3))} cy={30} fill="#f2d9d0" {...S} />
          <Arrow x1={-290} y1={30} x2={-140} y2={30} color={C.orange} w={28} />
          <Arrow x1={290} y1={30} x2={140} y2={30} color={C.orange} w={28} />
          <Label x={0} y={-125} text="heat + pressure" size={52} />
        </g>
      )}
    </g>
  );
};

const Stranger: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Pop t={t} at={W(48, "real")} x={CX - 280} y={300}><Label x={0} y={0} text="signal: real" size={70} /></Pop>
    <Pop t={t} at={W(48, "guess")} x={CX + 220} y={470}><Label x={0} y={0} text="guess: wrong" size={90} color={C.red} /></Pop>
    <Pop t={t} at={W(48, "stranger")} x={CX} y={760}><Label x={0} y={0} text="then, something stranger" size={70} color={C.mustard} /></Pop>
  </g>
);

const Water: React.FC<{ t: number }> = ({ t }) => {
  const fill = ramp(t, B(49), B(49) + 3);
  const cap = ramp(t, B(50), B(50) + 0.8);
  const cracks = "M700 640 L900 700 L1000 600 L1180 720 L1330 640 L1500 760 L1700 660 L1840 730 M900 700 L860 860 M1180 720 L1220 900 M1500 760 L1460 920 M1000 600 L1040 460";
  return (
    <g>
      <rect x={640} y={380} width={1240} height={700} fill="#8a6a55" {...S} />
      <path d={cracks} fill="none" stroke={C.ink} strokeWidth={46} strokeLinejoin="round" />
      <clipPath id="wfill"><rect x={640} y={980 - fill * 560} width={1240} height={700} /></clipPath>
      <path d={cracks} fill="none" stroke="#3fa9e0" strokeWidth={28} strokeLinejoin="round" clipPath="url(#wfill)" />
      <Pop t={t} at={W(49, "water")} x={CX} y={200}><Label x={0} y={0} text="WATER, km down" size={90} color="#8fd0f0" /></Pop>
      {cap > 0 && (
        <g opacity={cap} transform={`translate(0 ${(1 - cap) * -200})`}>
          <rect x={640} y={300} width={1240} height={110} fill="#4a4550" {...S} />
          <Label x={1600} y={378} text="tight rock above" size={50} />
          {[800, 1150].map((x) => <Arrow key={x} x1={x} y1={520} x2={x} y2={435} color="#8fd0f0" w={18} />)}
        </g>
      )}
    </g>
  );
};

const Fossils: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={640} y={220} width={520} height={660} rx={60} fill="#8b7a70" {...S} />
    <path d="M645 330 q260 -50 510 10 M645 690 q250 60 510 -10 M645 790 q260 30 510 0" fill="none" stroke="#6f6a66" strokeWidth={26} />
    <g transform={`translate(1470 500) scale(${pop(t, W(50, "tiny"))})`}>
      <path d="M210 210 L360 360" stroke={C.mustard} strokeWidth={60} strokeLinecap="round" />
      <circle r={290} fill="#5f5a5e" stroke={C.mustard} strokeWidth={30} />
      {Array.from({ length: 34 }, (_, i) => { const a = rand(i) * Math.PI * 2, q = Math.sqrt(rand(i + 3)) * 240; return <circle key={i} cx={Math.cos(a) * q + Math.sin(t + i) * 7} cy={Math.sin(a) * q + Math.cos(t + i) * 7} r={10 + rand(i + 9) * 22} fill={["#c9dc8a", "#e8d36a", "#f2f0d0"][i % 3]} stroke={C.ink} strokeWidth={5} />; })}
    </g>
    <Pop t={t} at={W(50, "fossils")} x={900} y={150}><Label x={0} y={0} text="tiny fossils" size={70} color={C.mustard} /></Pop>
    <Pop t={t} at={W(51, "billion")} x={900} y={520}><Label x={0} y={0} text="about 2 billion" size={60} /><Label x={0} y={80} text="years old" size={60} /></Pop>
    <Pop t={t} at={W(51, "success")} x={900} y={820}><Label x={0} y={0} text="a huge success" size={56} color={C.mustard} /></Pop>
  </g>
);

const Passed: React.FC<{ t: number }> = ({ t }) => {
  const slam = W(53, "september");
  return (
    <g>
      <g opacity={t < slam ? 1 : 0}>
        <path d="M640 560 H1880" stroke={C.cream} strokeWidth={10} strokeDasharray="30 22" />
        <Pop t={t} at={W(52, "twelve")} x={CX} y={510}><Label x={0} y={0} text="12 km: passed" size={100} color={C.mustard} /></Pop>
        <path d="M640 800 H1880" stroke={C.orange} strokeWidth={10} strokeDasharray="30 22" />
        <Pop t={t} at={W(53, "fifteen")} x={CX} y={750}><Label x={0} y={0} text="15 km: looked possible" size={74} /></Pop>
      </g>
      {t > slam && (
        <g transform={`translate(${CX} 440) scale(${1.8 - 0.8 * ramp(t, slam, slam + 0.3)}) rotate(-5)`}>
          <rect x={-300} y={-210} width={600} height={420} rx={36} fill={C.cream} {...S} />
          <rect x={-300} y={-210} width={600} height={120} fill={C.red} {...S} />
          <Label x={0} y={-125} text="SEPTEMBER" size={74} />
          <Label x={0} y={130} text="1984" size={200} color={C.red} />
        </g>
      )}
    </g>
  );
};

const Wander: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, B(54) + 0.6, B(55) + 4);
  const path = `M${CX} 40 C${CX - 20} 220 ${CX + 90} 300 ${CX + 40} 430 S${CX - 200} 600 ${CX - 90} 720 S${CX + 140} 860 ${CX + 100} 940`;
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M600 ${40 + i * 180} L1920 ${-80 + i * 180} V${100 + i * 180} L600 ${220 + i * 180} Z`} fill={[C.clay, "#c9a36a", C.brown, C.grey, "#c9a36a", "#453036"][i]} {...S} />)}
      <path d={path} fill="none" stroke={C.ink} strokeWidth={96} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      <path d={path} fill="none" stroke={C.steel} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      {t > W(55, "softer") && [260, 700].map((y) => <Arrow key={y} x1={CX - 420 + Math.sin(t * 6) * 20} y1={y} x2={CX - 220 + Math.sin(t * 6) * 20} y2={y} color={C.mustard} w={24} />)}
      <Pop t={t} at={W(54, "straight")} x={CX + 430} y={200}><Label x={0} y={0} text="not straight" size={66} color={C.mustard} /></Pop>
    </g>
  );
};

const Friction: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, B(56), B(56) + 4);
  return (
    <g>
      <path d="M900 -20 C900 300 1300 380 1300 560 S960 820 960 1100" fill="none" stroke={C.ink} strokeWidth={170} />
      <path d="M940 -20 C940 300 1300 380 1300 560 S1000 820 1000 1100" fill="none" stroke={C.steel} strokeWidth={60} strokeDasharray="90 14" strokeDashoffset={-t * 90} />
      {[[985, 210], [1318, 560], [1000, 900]].map(([x, y], i) => <Burst key={i} x={x} y={y} r={30 + k * 40 + 8 * Math.sin(t * 25 + i)} t={t * 2} color={i === 1 ? C.orange : C.mustard} />)}
      <rect x={1620} y={160} width={90} height={640} rx={45} fill={C.ink} />
      <rect x={1632} y={788 - k * 616} width={66} height={k * 616} rx={30} fill={k > 0.7 ? C.red : C.mustard} />
      <Label x={1665} y={120} text="force to pull" size={52} />
    </g>
  );
};

const Broke: React.FC<{ t: number }> = ({ t }) => {
  const at = W(57, "broke");
  const k = ramp(t, at, at + 0.7);
  const dark = ramp(t, W(58, "cannot") - 0.1, W(58, "cannot") + 0.6);
  return (
    <g>
      <rect x={600} y={0} width={1320} height={1080} fill="#453036" />
      <rect x={CX - 110} y={0} width={220} height={1080} fill={C.ink} />
      <Pipe x={CX} y0={-20} y1={330} w={90} />
      <g transform={`translate(${k * 40} ${k * 250}) rotate(${k * 9} ${CX} 600)`}>
        <Pipe x={CX} y0={340} y1={650} w={90} />
        <rect x={CX - 80} y={650} width={160} height={110} rx={16} fill={C.red} {...S} />
        <A.Bit x={CX} y={830} s={0.9} />
      </g>
      {t > at && <Burst x={CX} y={335} r={170 * pop(t, at)} t={t} />}
      <Pop t={t} at={W(57, "five")} x={1650} y={680}><Label x={0} y={0} text="about 5 km" size={70} color={C.mustard} /><Label x={0} y={80} text="left down there" size={52} /></Pop>
      {t > W(58, "person") - 0.2 && dark < 1 && <g><Person x={CX - 330} y={620} s={1.6} shirt="#a4472f" hat /><Cross x={CX - 330} y={480} r={120} /></g>}
      {dark > 0 && <g><rect x={600} y={0} width={1320} height={1080} fill="#000" opacity={0.88 * dark} /><Label x={CX} y={480} text="cannot even see it" size={76} o={dark} /></g>}
    </g>
  );
};

const GiveUp: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Pop t={t} at={B(59) + 0.6} x={CX} y={300}><Label x={0} y={0} text="sounds impossible" size={64} /></Pop>
    <Pop t={t} at={W(59, "gave")} x={CX} y={560}><Label x={0} y={0} text="GIVE UP THAT PART" size={104} color={C.mustard} /></Pop>
    {t > W(59, "gave") + 0.4 && <path d={`M${CX - 420} 610 H${CX - 420 + 840 * ramp(t, W(59, "gave") + 0.4, W(59, "gave") + 1.2)}`} stroke={C.red} strokeWidth={16} />}
  </g>
);

const Record: React.FC<{ t: number }> = ({ t }) => {
  const at = W(62, "metres");
  const m = Math.round(7000 + 5262 * ramp(t, B(62), at));
  return (
    <g>
      {t < at && Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${640 + rand(i) * 1240} ${1100 - ((t * (900 + rand(i + 2) * 900) + i * 137) % 1200)} v${60 + rand(i + 4) * 120}`} stroke={C.cream} strokeWidth={6} opacity={0.45} strokeLinecap="round" />)}
      <Label x={CX} y={300} text="1990" size={90} />
      <Label x={CX} y={540} text={`${m.toLocaleString("en-US")} m`} size={220} color={C.mustard} />
      <Pop t={t} at={W(62, "deepest")} x={CX} y={730}><Label x={0} y={0} text="the deepest it would ever go" size={66} /></Pop>
      {t > at && <><Burst x={CX - 560} y={330} r={60} t={t} /><Burst x={CX + 560} y={330} r={60} t={-t} /></>}
    </g>
  );
};

export const SCENES2: Scene[] = [
  { from: 36, draw: (t) => <Grind t={t} /> },
  { from: 37, draw: (t) => <Bench t={t} /> },
  { from: 38, draw: (t) => <Crane t={t} /> },
  { from: 42, draw: (t) => <Bars t={t} /> },
  { from: 43, draw: (t) => <Core t={t} /> },
  { from: 44, draw: (t) => <Seismic t={t} /> },
  { from: 46, draw: (t) => <NoBasalt t={t} /> },
  { from: 48, draw: (t) => <Stranger t={t} /> },
  { from: 49, draw: (t) => <Water t={t} /> },
  { from: 50, draw: (t) => (t < W(50, "also") - 0.1 ? <Water t={t} /> : <Fossils t={t} />) },
  { from: 52, draw: (t) => <Passed t={t} /> },
  { from: 54, draw: (t) => <Wander t={t} /> },
  { from: 56, draw: (t) => <Friction t={t} /> },
  { from: 57, draw: (t) => <Broke t={t} /> },
  { from: 59, draw: (t) => <GiveUp t={t} /> },
  { from: 60, full: true, draw: (t) => <A.Branch t={t} k={ramp(t, W(60, "started") - 0.3, B(61)) * 0.45 + ramp(t, B(61), B(62)) * 0.55} label /> },
  { from: 62, draw: (t) => <Record t={t} /> },
];
