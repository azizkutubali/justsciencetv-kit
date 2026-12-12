// Chapters 1 to 3 (beats 7 to 35). Full-screen scenes use 1920x1080; the others sit right of the shaft (centre x = 1240).
import React from "react";
import * as A from "./art";
import { Arrow, B, Burst, C, Cross, Label, Person, Pipe, Pop, S, Spin, Tick, W, lin, pop, ramp, rand } from "./kit";

export type Scene = { from: number; full?: boolean; draw: (t: number) => React.ReactNode };
export const CX = 1240;

const Stars = () => <g>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rand(i) * 1920} cy={rand(i + 50) * 1000} r={2 + rand(i + 7) * 4} fill={C.mustard} opacity={0.6} />)}</g>;
export const Earth: React.FC<{ x: number; y: number; r: number; cut?: number }> = ({ x, y, r, cut = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#2f86c9" {...S} />
    <path d={`M${-r * 0.7} ${-r * 0.3} q${r * 0.3} ${-r * 0.45} ${r * 0.6} ${-r * 0.3} q${r * 0.1} ${r * 0.3} ${-r * 0.2} ${r * 0.4} q${-r * 0.1} ${r * 0.3} ${-r * 0.3} ${r * 0.1} Z M${r * 0.15} ${r * 0.1} q${r * 0.4} ${-r * 0.2} ${r * 0.55} ${r * 0.15} q${-r * 0.2} ${r * 0.5} ${-r * 0.4} ${r * 0.3} Z`} fill="#5c9e4a" {...S} />
    {cut > 0 && (
      <g opacity={cut}>
        <circle r={r * 0.97} fill="#a5542c" {...S} />
        <circle r={r * 0.9} fill="#6b7442" {...S} />
        <circle r={r * 0.55} fill={C.orange} {...S} />
        <circle r={r * 0.28} fill={C.mustard} {...S} />
      </g>
    )}
  </g>
);

const Cutaway: React.FC<{ t: number }> = ({ t }) => {
  const x = ramp(t, B(9), B(9) + 1);
  const cx = 760;
  return (
    <g>
      <Stars />
      <Earth x={cx} y={520} r={380} cut={ramp(t, W(7, "cut") - 0.2, W(7, "cut") + 0.5)} />
      {([["CRUST", "crust", 7, -360], ["MANTLE", "mantle", 8, -130], ["CORE", "core", 8, 70]] as const).map(([name, word, beat, dy]) => (
        <g key={name} opacity={pop(t, W(beat, word)) > 0 ? 1 - x : 0}>
          <path d={`M${cx + 40} ${520 + (name === "CRUST" ? -368 : name === "MANTLE" ? -260 : 0)} L1350 ${520 + dy}`} stroke={C.cream} strokeWidth={8} opacity={lin(t, W(beat, word), W(beat, word) + 0.1)} />
          <Pop t={t} at={W(beat, word)} x={1500} y={540 + dy}><Label x={0} y={0} text={name} size={84} /></Pop>
        </g>
      ))}
      {t > B(9) && (
        <g>
          <g transform={`translate(${cx - 270} ${250})`}><Burst x={0} y={0} r={55} t={t} color={C.orange} /></g>
          <clipPath id="ec"><circle cx={cx} cy={520} r={372} /></clipPath>
          <g clipPath="url(#ec)">{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={cx - 270} cy={250} r={(((t - B(9)) * 0.45 + i / 5) % 1) * 760} fill="none" stroke={C.cream} strokeWidth={9} opacity={0.85} />)}</g>
          {[[cx + 330, 330], [cx + 250, 790], [cx - 320, 760]].map(([px, py], i) => <Pop key={i} t={t} at={B(9) + 0.8 + i * 0.5} x={px} y={py}><circle r={30} fill={C.mustard} {...S} /><path d="M-60 -50 q30 -30 60 -30 m-60 55 q50 -55 100 -55" stroke={C.mustard} strokeWidth={8} fill="none" /></Pop>)}
          <Pop t={t} at={W(9, "time")} x={1480} y={480}>
            <circle r={150} fill={C.cream} {...S} />
            <path d={`M0 0 L${Math.sin((t - B(9)) * 3) * 115} ${-Math.cos((t - B(9)) * 3) * 115}`} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
            <circle r={16} fill={C.ink} />
          </Pop>
        </g>
      )}
    </g>
  );
};

const Knock: React.FC<{ t: number }> = ({ t }) => {
  const hit = Math.abs(Math.sin((t - B(10)) * 4.5));
  const stop = ramp(t, B(11), B(11) + 0.4);
  return (
    <g>
      <Stars />
      {Array.from({ length: 9 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={r + "-" + c} x={900 + c * 190 - (r % 2) * 95} y={80 + r * 100} width={190} height={100} fill={["#a8492c", "#b5522f", "#96412a"][(r + c) % 3]} {...S} />))}
      <g transform={`translate(${250 + hit * 380 - stop * 250} 500)`}>
        <rect x={-250} y={-50} width={330} height={110} fill="#2f5d8a" {...S} />
        <path d="M60 -80 q120 -20 150 40 q30 90 -40 120 q-90 30 -120 -30 Z" fill="#e8b58c" {...S} />
      </g>
      {hit > 0.8 && stop < 0.1 && [60, 120, 190].map((r) => <path key={r} d={`M${870 - r * 0.6} ${500 - r} q${-r * 0.7} ${r} 0 ${r * 2}`} fill="none" stroke={C.mustard} strokeWidth={14} strokeLinecap="round" />)}
      {stop > 0 && <g opacity={stop}><rect width={1920} height={1080} fill={C.ink} opacity={0.45} /><Label x={960} y={560} text="?" size={460} color={C.mustard} /></g>}
    </g>
  );
};

const Arctic: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill="#241a3d" />
    <Stars />
    {[0, 1, 2].map((i) => <path key={i} d={`M-100 ${190 + i * 70} q500 ${-130 + Math.sin(t * 1.3 + i) * 90} 1000 0 t1100 ${Math.sin(t + i * 2) * 60}`} fill="none" stroke={["#4fbf8b", "#8fd66a", C.mustard][i]} strokeWidth={34} opacity={0.55} strokeLinecap="round" />)}
    <path d="M0 640 L260 500 L520 640 L840 470 L1200 640 L1560 520 L1920 650 V1080 H0 Z" fill="#c9d6ea" {...S} />
    <rect y={700} width={1920} height={380} fill="#eef2fb" {...S} />
    {t > B(13) && [0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${800 + i * 75} q480 -30 960 0 t960 0 V1080 H0 Z`} fill={[C.brown, "#5c3a33", C.grey, "#453036"][i]} opacity={ramp(t, W(13, "rock") - 0.3 + i * 0.15, W(13, "rock") + 0.2 + i * 0.15)} {...S} />)}
    <g transform={`translate(960 ${700 + (1 - ramp(t, B(12) + 0.6, B(12) + 2.6)) * 500})`}>
      <path d="M-120 0 L-40 -420 H40 L120 0 M-100 -110 H100 M-78 -220 H78 M-60 -320 H60 M-100 -110 L78 -220 L-60 -320" fill="none" stroke={C.mustard} strokeWidth={16} strokeLinejoin="round" />
    </g>
    <Pop t={t} at={W(12, "1970")} x={360} y={330}><rect x={-170} y={-110} width={340} height={200} rx={24} fill={C.cream} {...S} /><rect x={-170} y={-110} width={340} height={56} fill={C.red} {...S} /><Label x={0} y={55} text="1970" size={100} color={C.red} /></Pop>
    <Pop t={t} at={W(13, "kola")} x={1460} y={460}><Label x={0} y={0} text="Kola Peninsula" size={70} color={C.mustard} /><Label x={0} y={74} text="above the Arctic Circle" size={46} /></Pop>
    <Pop t={t} at={W(13, "extremely")} x={960} y={862}><Label x={0} y={0} text="very old rock" size={60} /></Pop>
  </g>
);

const Scratch: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, B(15), B(15) + 1.6);
  const build = W(15, "still") - 0.1;
  if (t < build) {
    return (
      <g>
        <rect width={1920} height={1080} fill={C.plum} />
        <Stars />
        <Earth x={960} y={2600 - k * 1350} r={1700 - k * 900} cut={1} />
        <path d={`M960 ${2600 - k * 1350 - (1700 - k * 900)} v${34 - k * 14}`} stroke={C.cream} strokeWidth={9} />
        <Pop t={t} at={W(15, "scratch")} x={960} y={200}><Label x={0} y={0} text="only a scratch" size={100} color={C.mustard} /></Pop>
      </g>
    );
  }
  const fit = ramp(t, W(15, "build") - 0.2, W(15, "build") + 0.6);
  return (
    <g>
      <rect width={1920} height={1080} fill="#27406b" />
      {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${i * 100} 0 V1080 M0 ${i * 100} H1920`} stroke="#3c5a8f" strokeWidth={3} />)}
      {[[760, 430, 190, 1], [1080, 520, 140, -1.4], [920, 700, 100, 2]].map(([x, y, r, v], i) => (
        <g key={i} transform={`translate(${x + (1 - fit) * (i - 1) * 420} ${y}) rotate(${(t - build) * 40 * v})`}>
          <path d={Array.from({ length: 24 }, (_, j) => { const a = (j * Math.PI) / 12, q = j % 4 < 2 ? r : r * 0.8; return `${j ? "L" : "M"}${Math.cos(a) * q} ${Math.sin(a) * q}`; }).join(" ") + "Z"} fill="none" stroke={C.cream} strokeWidth={12} />
          <circle r={r * 0.25} fill="none" stroke={C.cream} strokeWidth={12} />
        </g>
      ))}
      <Label x={960} y={180} text={t < W(15, "so") ? "no machine could do it" : "so they built one"} size={90} color={C.mustard} />
    </g>
  );
};

const HandDrill: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={CX - 420} y={760} width={840} height={130} fill="#a9713c" {...S} />
    <g transform={`translate(${CX} 250)`}>
      <path d="M-220 -90 H130 q70 0 70 80 q0 80 -70 80 H-60 L-90 230 H-190 L-160 70 H-220 Z" fill="#c9641f" {...S} />
      <rect x={-60} y={70} width={120} height={90} fill={C.steelD} {...S} />
    </g>
    <Pipe x={CX} y0={410} y1={760 + 40} w={70} phase={t * 500} />
    <Spin x={CX + 230} y={250} r={90} angle={t * 420} />
    <Spin x={CX + 140} y={640} r={70} angle={t * 420} />
    <Pop t={t} at={W(16, "top")} x={CX - 340} y={200}><Label x={0} y={0} text="top spins" size={58} /></Pop>
    <Pop t={t} at={W(16, "bottom")} x={CX - 300} y={660}><Label x={0} y={0} text="bottom spins" size={58} color={C.mustard} /></Pop>
  </g>
);

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const motor = pop(t, W(17, "motor"));
  return (
    <g>
      <rect x={600} y={620} width={1320} height={460} fill={C.clay} {...S} />
      <rect x={CX - 70} y={620} width={140} height={300} fill={C.ink} />
      <path d={`M${CX - 220} 620 L${CX - 70} 120 H${CX + 70} L${CX + 220} 620 M${CX - 170} 450 H${CX + 170} M${CX - 120} 290 H${CX + 120}`} fill="none" stroke={C.mustard} strokeWidth={16} strokeLinejoin="round" />
      <Pipe x={CX} y0={190} y1={830} w={56} phase={t > W(17, "turned") ? t * 340 : 0} />
      <A.Bit x={CX} y={850} s={0.7} t={t > W(17, "turned") ? t : 0} />
      <g transform={`translate(${CX} 170) scale(${motor})`}><rect x={-90} y={-60} width={180} height={110} rx={18} fill={C.red} {...S} /><Spin x={0} y={-5} r={130} angle={t * 360} /></g>
      <Pop t={t} at={W(17, "motor")} x={CX + 400} y={180}><Label x={0} y={0} text="motor on top" size={58} color={C.mustard} /></Pop>
      <Pop t={t} at={W(17, "bit")} x={CX + 330} y={860}><Label x={0} y={0} text="bit below" size={58} /></Pop>
    </g>
  );
};

const Twist: React.FC<{ t: number }> = ({ t }) => {
  const stretch = ramp(t, B(18), B(18) + 2.2);
  const towel = ramp(t, B(19), B(19) + 0.6);
  const rub = t > W(18, "rubs") && t < B(19);
  const top = (t - B(19)) * 400, bottom = (t - B(19)) * 45;
  return (
    <g>
      {towel < 1 && (
        <g opacity={1 - towel}>
          <rect x={CX - 130} y={60} width={260} height={1000} fill={C.ink} />
          <path d={`M${CX} 80 C${CX + 90} 250 ${CX - 90} 400 ${CX} 540 S${CX + 90} 800 ${CX} ${200 + stretch * 800}`} fill="none" stroke={C.steel} strokeWidth={44} strokeLinecap="round" />
          {rub && [[CX + 96, 260], [CX - 96, 450], [CX + 96, 760]].map(([x, y], i) => <Burst key={i} x={x} y={y} r={40 + 12 * Math.sin(t * 20 + i)} t={t} />)}
          <Pop t={t} at={W(18, "twelve")} x={CX + 370} y={400}><Label x={0} y={0} text="12 km of pipe" size={66} color={C.mustard} /></Pop>
        </g>
      )}
      {towel > 0 && (
        <g opacity={towel}>
          <path d={Array.from({ length: 13 }, (_, i) => `M${CX - 55} ${150 + i * 55} q55 ${60 - i * 3} 110 ${(12 - i) * 5}`).join(" ")} stroke={C.ink} strokeWidth={50} fill="none" />
          <path d={Array.from({ length: 13 }, (_, i) => `M${CX - 55} ${150 + i * 55} q55 ${60 - i * 3} 110 ${(12 - i) * 5}`).join(" ")} stroke={C.steel} strokeWidth={34} fill="none" />
          <Spin x={CX - 270} y={220} r={100} angle={top} />
          <Spin x={CX - 270} y={800} r={100} angle={bottom} color={C.cream} />
          <Label x={CX + 260} y={240} text="top: turns" size={62} color={C.mustard} />
          <Label x={CX + 300} y={820} text="bottom: barely" size={62} />
        </g>
      )}
    </g>
  );
};

const Snap: React.FC<{ t: number }> = ({ t }) => {
  const at = W(20, "snap");
  const k = ramp(t, at, at + 0.35);
  return (
    <g>
      <g transform={`rotate(${-k * 14} ${CX} 120)`}><Pipe x={CX} y0={120} y1={480} w={90} phase={t < at ? t * 600 : 0} /></g>
      <g transform={`translate(${k * 60} ${k * 90}) rotate(${k * 18} ${CX} 540)`}><Pipe x={CX} y0={490} y1={880} w={90} /></g>
      {t > at && <Burst x={CX} y={485} r={190 * pop(t, at)} t={t} />}
      {t < at && <Spin x={CX} y={120} r={150} angle={t * 700} />}
      <Pop t={t} at={W(20, "so")} x={CX + 370} y={460}><Cross x={0} y={0} r={90} /><Label x={0} y={180} text="stop spinning it" size={52} /></Pop>
    </g>
  );
};

const MoveMotor: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, W(21, "moved"), W(21, "moved") + 1.6);
  return (
    <g>
      <Pipe x={CX} y0={100} y1={850} w={70} />
      <A.Bit x={CX} y={880} s={0.9} t={t > W(21, "bottom") + 0.4 ? t : 0} />
      <g transform={`translate(${CX} ${150 + k * 600})`}><rect x={-100} y={-70} width={200} height={130} rx={20} fill={C.red} {...S} /><Label x={0} y={20} text="MOTOR" size={50} /></g>
      {t > W(21, "mud") && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={CX} cy={120 + (((t * 420 + i * 115) % 620))} r={24} fill={C.mud} {...S} />)}
      <Pop t={t} at={W(21, "mud")} x={CX + 330} y={360}><Label x={0} y={0} text="mud does the work" size={52} color={C.mustard} /></Pop>
    </g>
  );
};

const Wheel: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={230} fill={C.plum2} stroke={C.mustard} strokeWidth={12} />
    <g transform={`rotate(${t * 110})`}>
      <circle r={140} fill="none" stroke="#a9713c" strokeWidth={26} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 0 V-175 m-30 0 h60" stroke="#a9713c" strokeWidth={22} strokeLinecap="round" fill="none" transform={`rotate(${i * 45})`} />)}
    </g>
    <path d={`M-225 -60 q90 20 100 110 q20 90 110 110 t200 -20`} stroke="#4fb3e8" strokeWidth={40} fill="none" strokeDasharray="50 26" strokeDashoffset={-t * 260} strokeLinecap="round" />
  </g>
);

const Turbine: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <A.Turbodrill t={t} labels={t < W(23, "turbine", ) ? "mud" : "parts"} />
    <Pop t={t} at={W(23, "water")} x={1610} y={300}>{t < W(23, "turbine") && <Wheel t={t} x={0} y={0} />}</Pop>
    <Pop t={t} at={W(24, "turbodrill")} x={430} y={760}><Label x={0} y={0} text="TURBODRILL" size={90} color={C.mustard} /></Pop>
  </g>
);

const MudUp: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={CX - 190} y={-20} width={380} height={900} fill={C.ink} />
    <rect x={CX - 185} y={0} width={370} height={870} fill={C.mud} opacity={0.75} />
    <Pipe x={CX} y0={-20} y1={760} w={110} />
    <A.Bit x={CX} y={780} s={1.1} t={t} />
    {Array.from({ length: 16 }, (_, i) => {
      const k = ((t * 0.33 + i / 16) % 1);
      const side = i % 2 ? 1 : -1;
      return <path key={i} d="M-24 6 L-4 -22 L26 -4 L10 22 Z" transform={`translate(${CX + side * (120 + rand(i) * 40)} ${820 - k * 820}) rotate(${t * 90 + i * 40})`} fill="#8b7a70" {...S} />;
    })}
    <Arrow x1={CX - 260} y1={700} x2={CX - 260} y2={200} color={C.mustard} w={22} />
    <Arrow x1={CX + 260} y1={700} x2={CX + 260} y2={200} color={C.mustard} w={22} />
    <Pop t={t} at={W(25, "broken")} x={CX + 440} y={300}><Label x={0} y={0} text="rock goes up" size={48} /></Pop>
    <Pop t={t} at={W(25, "cools")} x={CX + 420} y={760}><Label x={0} y={0} text="bit stays cool" size={48} color="#8fd0f0" /></Pop>
  </g>
);

const Solved: React.FC<{ t: number }> = ({ t }) => {
  const at = W(26, "bigger");
  return (
    <g>
      <Pop t={t} at={B(26)} x={CX - 260} y={480}><Tick x={0} y={0} r={150} /><Label x={0} y={230} text="solved" size={64} /></Pop>
      <Pop t={t} at={at} x={CX + 260} y={480}><path d="M0 -250 L250 190 H-250 Z" fill={C.mustard} {...S} /><Label x={0} y={130} text="!" size={260} color={C.ink} /></Pop>
    </g>
  );
};

const Weight: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.min(6, Math.max(0, Math.floor((t - W(27, "every")) * 2.4) + 1));
  const sag = n * 14;
  return (
    <g>
      <rect x={CX - 260} y={70} width={520} height={60} fill={C.steelD} {...S} />
      <Pipe x={CX} y0={130} y1={660 + sag} w={56} />
      <A.Bit x={CX} y={690 + sag} s={0.8} />
      {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${CX} ${600 - i * 75 + sag})`}><rect x={-120} y={-28} width={240} height={56} rx={12} fill={C.grey} {...S} /><Label x={0} y={16} text="kg" size={40} /></g>)}
      {t > W(27, "weight") && <Burst x={CX} y={140} r={60 + 14 * Math.sin(t * 14)} t={t} color={C.red} />}
      <Pop t={t} at={W(28, "top")} x={CX + 440} y={170}><Label x={0} y={0} text="the top holds it all" size={54} color={C.mustard} /></Pop>
    </g>
  );
};

const Chain: React.FC<{ t: number }> = ({ t }) => {
  const n = 1 + [B(28) + 1.8, W(28, "hanging"), B(29) + 0.9, W(29, "add"), W(29, "people") + 0.5].filter((x) => t > x).length;
  const fail = ramp(t, W(29, "fails"), W(29, "fails") + 0.9);
  return (
    <g>
      <path d="M600 0 H900 V250 L1010 270 L980 330 L860 340 L900 1080 H600 Z" fill={C.brown} {...S} />
      {Array.from({ length: n }, (_, i) => {
        const x = 1080 + i * 95 + Math.sin(t * 2 + i) * 8 + fail * i * 14;
        const y = 330 + i * 125 + (i > 0 ? fail * 380 : 0);
        return (
          <g key={i} transform={`rotate(${Math.sin(t * 2.4 + i) * 4} ${x} ${y - 150})`}>
            <Person x={x} y={y} s={1.1} shirt={["#2f8a5a", "#2f5d8a", "#a4472f", "#7a4fa3", "#c98a1a", "#2f8a8a"][i % 6]} />
            {i > 0 && !(fail > 0.1 && i === 1) && <path d={`M${x - 95} ${y - 150} L${x - 8} ${y - 148}`} stroke="#e8b58c" strokeWidth={18} strokeLinecap="round" />}
          </g>
        );
      })}
      <path d="M985 265 L1075 185" stroke="#e8b58c" strokeWidth={20} strokeLinecap="round" />
      <Pop t={t} at={W(29, "top") - 0.2} x={1500} y={170}><Label x={0} y={0} text="one holds everyone" size={54} color={C.mustard} /></Pop>
    </g>
  );
};

const Steel: React.FC<{ t: number }> = ({ t }) => {
  const long = ramp(t, B(30), B(30) + 2);
  const tear = ramp(t, W(31, "tear"), W(31, "tear") + 0.7);
  const thick = ramp(t, W(31, "thicker"), W(31, "thicker") + 0.6) + 0.5 * ramp(t, B(32), B(32) + 0.6);
  const w = 60 + thick * 110;
  const needle = Math.min(1, 0.35 * long + 0.2 * tear + thick * 0.45);
  return (
    <g>
      <rect x={CX - 420} y={50} width={520} height={60} fill={C.steelD} {...S} />
      <Pipe x={CX - 160} y0={110} y1={500 + long * 420} w={w} color="#8e989f" />
      {tear > 0 && <path d={`M${CX - 160 - w / 2 - 6} 190 l${w * 0.3} ${22 * tear} l${w * 0.25} ${-28 * tear} l${w * 0.3} ${24 * tear} l${w * 0.25} ${-18 * tear}`} stroke={C.red} strokeWidth={6 + 16 * tear} fill="none" />}
      <g transform={`translate(${CX + 330} 560)`}>
        <path d="M-260 0 A260 260 0 0 1 260 0 Z" fill={C.cream} {...S} />
        <path d="M180 -188 A260 260 0 0 1 260 0 H190 A190 190 0 0 0 131 -137 Z" fill={C.red} {...S} />
        <path d={`M0 0 L${-Math.cos(needle * Math.PI) * 215} ${-Math.sin(needle * Math.PI) * 215}`} stroke={C.ink} strokeWidth={20} strokeLinecap="round" />
        <circle r={28} fill={C.ink} />
        <Label x={0} y={90} text="load at the top" size={50} />
      </g>
      <Pop t={t} at={W(30, "heavy")} x={CX + 330} y={190}><Label x={0} y={0} text="strong, but heavy" size={58} color={C.mustard} /></Pop>
      <Pop t={t} at={W(32, "metal")} x={CX + 330} y={740}><Label x={0} y={0} text="change the metal" size={60} color={C.mustard} /></Pop>
    </g>
  );
};

const Balance: React.FC<{ t: number }> = ({ t }) => {
  const tilt = 16 * ramp(t, W(33, "one"), W(33, "one") + 0.8);
  const block = (side: number, fill: string, name: string) => {
    const a = (tilt * Math.PI) / 180;
    const x = CX + side * 380 * Math.cos(a), y = 500 - side * 380 * Math.sin(a) * (side > 0 ? 1 : 1) * 1;
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-150} y={-12} width={300} height={24} fill={C.cream} {...S} />
        <rect x={-95} y={-200} width={190} height={188} rx={14} fill={fill} {...S} />
        <Label x={0} y={-230} text={name} size={58} />
      </g>
    );
  };
  return (
    <g>
      <path d={`M${CX - 130} 860 L${CX} 500 L${CX + 130} 860 Z`} fill={C.steelD} {...S} />
      <path d={`M${CX - 380} ${500 + Math.sin((tilt * Math.PI) / 180) * 380} L${CX + 380} ${500 - Math.sin((tilt * Math.PI) / 180) * 380}`} stroke={C.mustard} strokeWidth={30} strokeLinecap="round" />
      {block(-1, "#7b858c", "STEEL")}
      {block(1, "#dfe6ea", "ALUMINIUM")}
      <Pop t={t} at={W(33, "third")} x={CX + 340} y={660}><Label x={0} y={0} text="about 1/3 the weight" size={50} color={C.mustard} /></Pop>
    </g>
  );
};

const Plane: React.FC<{ t: number }> = ({ t }) => {
  const x = 820 + lin(t, B(34), B(34) + 5) * 640;
  const load = 1 - 0.6 * ramp(t, W(34, "lighter"), W(34, "lighter") + 1);
  return (
    <g>
      <g transform={`translate(${x} ${230 + Math.sin(t * 2) * 16})`}>
        <path d="M-260 0 q20 -50 90 -50 H190 q90 10 110 50 q-20 40 -110 50 H-170 q-70 0 -90 -50 Z M-40 -40 L-150 -190 H-60 L90 -40 Z M-40 40 L-150 190 H-60 L90 40 Z M-220 -40 L-280 -140 H-220 L-150 -40 Z" fill="#dfe6ea" {...S} />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-20 + i * 55} cy={0} r={14} fill="#2f86c9" {...S} />)}
      </g>
      <Pipe x={CX} y0={470} y1={900} w={80} color="#dfe6ea" />
      <Arrow x1={CX + 180} y1={500} x2={CX + 180} y2={500 + 340 * load} color={C.red} w={30 * load + 8} />
      <Pop t={t} at={W(34, "lighter")} x={CX + 400} y={640}><Label x={0} y={0} text="less pull at the top" size={48} color={C.mustard} /></Pop>
    </g>
  );
};

export const Wear: React.FC<{ k: number; t: number; x: number; y: number; r: number }> = ({ k, t, x, y, r }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 120})`}>
    <path d="M-85 -130 H85 L125 -20 H-125 Z" fill={C.steelD} {...S} />
    {([[-72, 20, 58], [72, 20, 58], [0, 55, 66]] as const).map(([cx, cy, cr], c) => (
      <g key={c} transform={`translate(${cx} ${cy}) rotate(${t * 220 + c * 25})`}>
        <path d={Array.from({ length: 20 }, (_, j) => { const an = (j * Math.PI) / 10, q = j % 2 ? cr : cr + 30 * (1 - k); return `${j ? "L" : "M"}${Math.cos(an) * q} ${Math.sin(an) * q}`; }).join(" ") + "Z"} fill={C.steel} {...S} />
        <circle r={cr * 0.35} fill={C.steelD} {...S} />
      </g>
    ))}
  </g>
);

const Down: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, W(35, "bit"), W(35, "out") + 0.5);
  const y = 260 + ramp(t, B(35), W(35, "bit")) * 340;
  return (
    <g>
      <rect x={600} y={760} width={1320} height={320} fill={C.grey} {...S} />
      <Pipe x={CX} y0={-20} y1={y - 90} w={80} color="#dfe6ea" />
      <Wear x={CX} y={y} r={120} k={k} t={t * (1 - k * 0.7)} />
      <Pop t={t} at={W(35, "out")} x={CX + 390} y={500}><Label x={0} y={0} text="worn out" size={80} color={C.mustard} /></Pop>
    </g>
  );
};

export const SCENES1: Scene[] = [
  { from: 7, full: true, draw: (t) => <Cutaway t={t} /> },
  { from: 10, full: true, draw: (t) => <Knock t={t} /> },
  { from: 12, full: true, draw: (t) => <Arctic t={t} /> },
  { from: 14, full: true, draw: (t) => <A.Mantle t={t} k={ramp(t, B(14), B(14) + 2.4)} /> },
  { from: 15, full: true, draw: (t) => <Scratch t={t} /> },
  { from: 16, draw: (t) => <HandDrill t={t} /> },
  { from: 17, draw: (t) => <Rig t={t} /> },
  { from: 18, draw: (t) => <Twist t={t} /> },
  { from: 20, draw: (t) => <Snap t={t} /> },
  { from: 21, draw: (t) => <MoveMotor t={t} /> },
  { from: 22, full: true, draw: (t) => <Turbine t={t} /> },
  { from: 25, draw: (t) => <MudUp t={t} /> },
  { from: 26, draw: (t) => <Solved t={t} /> },
  { from: 27, draw: (t) => <Weight t={t} /> },
  { from: 28, draw: (t) => <Chain t={t} /> },
  { from: 30, draw: (t) => <Steel t={t} /> },
  { from: 33, draw: (t) => <Balance t={t} /> },
  { from: 34, draw: (t) => <Plane t={t} /> },
  { from: 35, draw: (t) => <Down t={t} /> },
];
