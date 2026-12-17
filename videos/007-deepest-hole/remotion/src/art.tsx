// Code-drawn shots for 007 where the mechanism has to be right. 1920x1080, same plum and mustard look as the Flow pictures.
import React from "react";

export const C = { ink: "#111014", plum: "#3d1f3e", plum2: "#63294f", mustard: "#f2bd17", cream: "#f7efdc", steel: "#aab4ba", steelD: "#66747c",
  mud: "#9a6431", mudL: "#c4894a", brown: "#6e4428", clay: "#94582f", grey: "#565055", orange: "#e8741e", red: "#c73b2b" };
const S = { stroke: C.ink, strokeWidth: 10, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, size = 54, color = C.cream, o = 1, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Fira Sans, sans-serif" fontWeight={900} fontSize={size} fill={color} stroke={C.ink} strokeWidth={size / 6} paintOrder="stroke" opacity={o}>{text}</text>
);

const Sky = () => <rect width={1920} height={1080} fill={C.plum2} />;
const Strata: React.FC<{ top?: number; hot?: number }> = ({ top = 0, hot = 0 }) => {
  const cols = [C.clay, C.brown, "#7d4a2c", C.grey, "#5c3a33", "#453036"];
  return (
    <g>
      {cols.map((c, i) => {
        const y = top + i * ((1080 - top) / cols.length);
        return <path key={i} d={`M0 ${y} Q480 ${y - 34} 960 ${y + 6} T1920 ${y - 8} V1080 H0 Z`} fill={c} {...S} />;
      })}
      {hot > 0 && <rect x={0} y={top + (1080 - top) * 0.45} width={1920} height={1080} fill={C.orange} opacity={0.45 * hot} />}
    </g>
  );
};

/** Three-cone drill bit, spinning cones when spin > 0. */
export const Bit: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70 -90 H70 L95 0 H-95 Z" fill={C.steelD} {...S} />
    {[-62, 0, 62].map((cx, i) => (
      <g key={i} transform={`translate(${cx} ${i === 1 ? 38 : 20}) rotate(${t * 520 + i * 40})`}>
        <circle r={46} fill={C.steel} {...S} />
        {Array.from({ length: 8 }, (_, k) => <circle key={k} cx={Math.cos((k * Math.PI) / 4) * 46} cy={Math.sin((k * Math.PI) / 4) * 46} r={9} fill={C.steelD} stroke={C.ink} strokeWidth={5} />)}
      </g>
    ))}
  </g>
);

const MudArrows: React.FC<{ x: number; y0: number; y1: number; t: number; up?: boolean }> = ({ x, y0, y1, t, up }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const k = (t * 0.55 + i / 4) % 1;
      const y = up ? y1 - k * (y1 - y0) : y0 + k * (y1 - y0);
      return <path key={i} d={up ? `M${x - 24} ${y + 24} L${x} ${y - 10} L${x + 24} ${y + 24}` : `M${x - 24} ${y - 24} L${x} ${y + 10} L${x + 24} ${y - 24}`} fill="none" stroke={C.cream} strokeWidth={14} strokeLinecap="round" />;
    })}
  </g>
);

/** Turbodrill cutaway: the outer pipe is still, mud turns the blades, only shaft and bit spin. */
export const Turbodrill: React.FC<{ t: number; labels: "mud" | "parts" }> = ({ t, labels }) => (
  <g>
    <Sky />
    <rect x={0} y={0} width={1920} height={1080} fill={C.brown} />
    <rect x={650} y={0} width={620} height={1080} fill={C.plum} {...S} />
    <rect x={730} y={-20} width={460} height={740} fill={C.steelD} {...S} />
    <rect x={790} y={-20} width={340} height={720} fill={C.mud} {...S} />
    <rect x={925} y={-20} width={70} height={800} fill={C.steel} {...S} />
    {Array.from({ length: 7 }, (_, i) => {
      const y = 215 + i * 70;
      const phase = (t * 3 + i * 0.3) % 1;
      return (
        <g key={i}>
          {[-1, 1].map((side) => [0, 1].map((j) => (
            <path key={side + "-" + j} d={`M${960 + side * 40} ${y + j * 30} l${side * (60 + 70 * Math.abs(Math.cos((phase + j / 2) * Math.PI)))} ${-26}`} stroke={C.cream} strokeWidth={20} strokeLinecap="round" />
          )))}
          <path d={`M796 ${y + 40} l90 24 M1124 ${y + 40} l-90 24`} stroke={C.steel} strokeWidth={18} />
        </g>
      );
    })}
    <MudArrows x={850} y0={30} y1={720} t={t} />
    <MudArrows x={1070} y0={30} y1={720} t={t + 0.12} />
    <Bit x={960} y={840} s={1.2} t={t} />
    <MudArrows x={690} y0={80} y1={900} t={t} up />
    <MudArrows x={1230} y0={80} y1={900} t={t + 0.2} up />
    <path d="M1070 870 q90 -10 90 -70 m-90 70 l22 -26 m-22 26 l30 12" fill="none" stroke={C.mustard} strokeWidth={14} strokeLinecap="round" />
    {labels === "mud" ? (
      <>
        <Label x={400} y={240} text="MUD PUMPED DOWN" color={C.mustard} />
        <path d="M530 260 L830 330" stroke={C.cream} strokeWidth={8} />
        <Label x={1600} y={520} text="TURBINE BLADES" />
        <path d="M1400 505 L1100 470" stroke={C.cream} strokeWidth={8} />
      </>
    ) : (
      <>
        <Label x={340} y={360} text="PIPE: STAYS STILL" />
        <path d="M580 345 L735 330" stroke={C.cream} strokeWidth={8} />
        <Label x={1590} y={840} text="BIT: SPINS" color={C.mustard} />
        <path d="M1430 825 L1120 840" stroke={C.cream} strokeWidth={8} />
      </>
    )}
  </g>
);

const Surface = () => (
  <g>
    <rect width={1920} height={200} fill={C.plum2} />
    <path d="M880 190 L925 30 H995 L1040 190 M895 140 H1025 M910 90 H1010" fill="none" {...S} stroke={C.mustard} />
  </g>
);

/** The side branch. k = how far the new hole has been drilled (0..1). */
export const Branch: React.FC<{ k: number; t: number; label?: boolean }> = ({ k, t, label }) => {
  const x = 960 + 300 * k;
  const y = 500 + 330 * k;
  return (
    <g>
      <Strata top={190} />
      <Surface />
      <path d="M960 190 V860" stroke={C.ink} strokeWidth={70} fill="none" />
      <path d="M960 190 V500" stroke={C.steel} strokeWidth={24} />
      <path d="M960 660 V760 M960 790 V850" stroke={C.steelD} strokeWidth={24} />
      <path d="M925 640 L995 700 M995 640 L925 700" stroke={C.red} strokeWidth={18} />
      {k > 0 && <path d={`M960 500 Q1000 600 ${x} ${y}`} stroke={C.ink} strokeWidth={70} fill="none" strokeLinecap="round" />}
      {k > 0 && <path d={`M960 500 Q1000 600 ${x} ${y}`} stroke={C.steel} strokeWidth={24} fill="none" />}
      {k > 0 && <Bit x={x} y={y} s={0.55} t={t} />}
      <circle cx={960} cy={500} r={26} fill={C.mustard} {...S} />
      {label && <><Label x={560} y={515} text="about 7 km" color={C.mustard} /><path d="M745 500 H920" stroke={C.cream} strokeWidth={8} /></>}
      <Label x={640} y={790} text="lost section" size={46} />
      <Label x={1500} y={640} text="new branch" size={46} color={C.mustard} o={k > 0.2 ? 1 : 0} />
    </g>
  );
};

/** What 15 km would have meant: hotter rock, drawn glowing, not molten. */
export const Deeper: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g>
    <Strata top={160} hot={0.3 + 0.7 * k} />
    <rect width={1920} height={170} fill={C.plum2} />
    <path d="M880 160 L925 20 H995 L1040 160" fill="none" {...S} stroke={C.mustard} />
    <path d="M960 160 V560" stroke={C.ink} strokeWidth={64} />
    <path d="M960 160 V540" stroke={C.steel} strokeWidth={22} />
    <Bit x={960} y={570} s={0.55} t={t} />
    <path d="M960 620 V790" stroke={C.cream} strokeWidth={16} strokeDasharray="34 30" strokeDashoffset={-t * 60} />
    <path d="M300 570 H1620 M300 790 H1620" stroke={C.cream} strokeWidth={6} strokeDasharray="22 22" />
    <Label x={1040} y={545} size={46} text="12 km: about 180 °C" anchor="start" color={C.mustard} />
    <Label x={1040} y={765} size={46} text="15 km: about 300 °C" anchor="start" color={C.cream} o={k} />
  </g>
);

const Panel: React.FC<{ x: number; w: number; title: string; o: number; children: React.ReactNode }> = ({ x, w, title, o, children }) => (
  <g opacity={o} transform={`translate(${x} 0)`}>
    <rect x={0} y={150} width={w} height={640} rx={36} fill={C.plum2} {...S} />
    {children}
    <Label x={w / 2} y={752} text={title} size={w > 500 ? 33 : 29} />
  </g>
);
const appear = (t: number, at: number) => Math.max(0, Math.min(1, (t - at) * 4));

export const RecapOne: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill={C.plum} />
    <Panel x={80} w={400} title="SPIN IT: IT SNAPS" o={appear(t, 0)}>
      <path d="M200 210 V420 L170 450 M230 480 L200 510 V680" stroke={C.steel} strokeWidth={60} fill="none" />
      <path d="M120 430 L280 500" stroke={C.mustard} strokeWidth={14} />
    </Panel>
    <Panel x={530} w={400} title="MOTOR AT THE BOTTOM" o={appear(t, 1.4)}>
      <path d="M200 200 V380" stroke={C.steel} strokeWidth={50} />
      <rect x={135} y={380} width={130} height={170} rx={20} fill={C.mud} {...S} />
      <Bit x={200} y={620} s={0.75} t={t} />
    </Panel>
    <Panel x={980} w={400} title="STEEL: TOO HEAVY" o={appear(t, 3)}>
      <path d="M200 200 V660" stroke={C.steelD} strokeWidth={130} />
      <path d="M200 260 V600 M160 550 L200 600 L240 550" stroke={C.red} strokeWidth={22} fill="none" />
    </Panel>
    <Panel x={1430} w={400} title="ALUMINIUM: LIGHTER" o={appear(t, 4.4)}>
      <path d="M200 200 V660" stroke={C.cream} strokeWidth={90} />
      <path d="M200 260 V600" stroke={C.steel} strokeWidth={30} />
    </Panel>
  </g>
);

export const RecapTwo: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill={C.plum} />
    <Panel x={90} w={540} title="WORN BIT: PULL IT ALL UP" o={appear(t, 0)}>
      <Bit x={270} y={460} s={1.3} />
      <path d="M430 620 V260 M390 310 L430 260 L470 310" stroke={C.mustard} strokeWidth={24} fill="none" />
    </Panel>
    <Panel x={690} w={540} title="THE HOLE WANDERED" o={appear(t, 1.6)}>
      <path d="M270 190 C200 300 360 400 260 500 S300 640 300 690" stroke={C.ink} strokeWidth={90} fill="none" />
      <path d="M270 190 C200 300 360 400 260 500 S300 640 300 690" stroke={C.steel} strokeWidth={30} fill="none" />
    </Panel>
    <Panel x={1290} w={540} title="THE PIPE BROKE" o={appear(t, 3.2)}>
      <path d="M270 190 V390 M270 500 V690" stroke={C.steel} strokeWidth={60} />
      <path d="M180 430 L360 470 M200 490 L340 400" stroke={C.mustard} strokeWidth={16} />
    </Panel>
  </g>
);

export const Heat: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g>
    <Strata top={160} hot={k} />
    <rect width={1920} height={170} fill={C.plum2} />
    <path d="M660 160 L705 20 H775 L820 160" fill="none" {...S} stroke={C.mustard} />
    <path d="M740 160 V880" stroke={C.ink} strokeWidth={80} />
    <path d="M740 160 V840" stroke={C.steel} strokeWidth={26} />
    <Bit x={740} y={850} s={0.65} t={t} />
    <ellipse cx={740} cy={860} rx={180 + 130 * k} ry={90 + 50 * k} fill={C.orange} opacity={0.35 * k} />
    <rect x={1180} y={240} width={110} height={520} rx={55} fill={C.cream} {...S} />
    <circle cx={1235} cy={800} r={90} fill={C.red} {...S} />
    <rect x={1208} y={740 - 420 * k} width={54} height={60 + 420 * k} fill={C.red} />
    <Label x={1235} y={180} text="HEAT" color={C.mustard} size={70} />
  </g>
);

/** Shot 14, to scale (about 15.7 px per km): the 15 km target against a mantle of solid rock about 35 km down. */
export const Mantle: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const km = (d: number) => 170 + d * 15.7;
  return (
    <g>
      <Sky />
      <rect x={0} y={km(0)} width={1920} height={1080} fill={C.clay} {...S} />
      <rect x={0} y={km(12)} width={1920} height={1080} fill={C.brown} />
      <rect x={0} y={km(23)} width={1920} height={1080} fill="#5c3a33" />
      {/* mantle: interlocking solid blocks, no liquid */}
      {Array.from({ length: 33 }, (_, i) => {
        const col = i % 11, row = Math.floor(i / 11);
        const x = col * 196 - (row % 2) * 98, y = km(35) + row * 128;
        return <path key={i} d={`M${x} ${y + 14} L${x + 120} ${y} L${x + 196} ${y + 22} L${x + 184} ${y + 126} L${x + 60} ${y + 140} L${x - 4} ${y + 112} Z`} fill={["#5e6b3a", "#4f5c33", "#6b7442"][(col + row) % 3]} {...S} />;
      })}
      <path d={`M880 160 L925 20 H995 L1040 160`} fill="none" {...S} stroke={C.mustard} />
      <path d={`M960 ${km(0)} V${km(15 * k)}`} stroke={C.ink} strokeWidth={46} />
      <path d={`M960 ${km(0)} V${km(15 * k)}`} stroke={C.steel} strokeWidth={16} />
      <Bit x={960} y={km(15 * k)} s={0.35} t={t} />
      <path d={`M620 ${km(15)} H1300`} stroke={C.cream} strokeWidth={6} strokeDasharray="22 22" />
      <Label x={1340} y={km(15) + 18} text="target: 15 km" anchor="start" color={C.mustard} />
      <Label x={380} y={km(8)} text="CRUST" size={70} />
      <Label x={960} y={km(35) + 110} text="MANTLE: solid rock, about 35 km down" size={58} />
    </g>
  );
};
