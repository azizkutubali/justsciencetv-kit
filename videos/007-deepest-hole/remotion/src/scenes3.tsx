// Chapters 7 to the end (beats 63 to 86).
import React from "react";
import * as A from "./art";
import { Arrow, B, C, Cross, Label, Person, Pipe, Pop, S, Thermo, W, lin, ramp, rand } from "./kit";
import { CX, Earth, Scene } from "./scenes1";

const Hotter: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, B(63), B(63) + 3.6);
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M600 ${150 + i * 150} q330 -40 660 0 t660 0 V1080 H600 Z`} fill={["#8a5a3a", "#9a5530", "#b35a26", "#cc621f", "#e8741e", "#f08a2a"][i]} opacity={0.4 + 0.6 * ramp(k, i / 7, (i + 2) / 7)} {...S} />)}
      <Thermo x={CX} y={160} h={560} k={k} label="hotter" />
      <Pop t={t} at={W(63, "everyone")} x={CX + 370} y={420}><Label x={0} y={0} text="expected" size={76} /></Pop>
    </g>
  );
};

const Compare: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Thermo x={960} y={220} h={520} k={0.4 * ramp(t, W(64, "hundred") - 0.3, W(64, "hundred") + 0.5)} />
    <Label x={960} y={130} text="expected: 100 °C" size={62} />
    <Pop t={t} at={W(64, "boiling")} x={760} y={600}>
      <path d="M-90 100 Q-100 -40 0 -50 Q100 -40 90 100 Z M80 20 L150 -40 M-50 -55 q50 -60 100 0" fill="#8fa3b3" {...S} />
    </Pop>
    {t > W(64, "boiling") && [0, 1, 2].map((i) => <circle key={i} cx={910 + i * 10} cy={560 - ((t * 120 + i * 60) % 180)} r={20 + i * 6} fill={C.cream} opacity={0.6} />)}
    {t > B(65) && (
      <g>
        <Thermo x={1600} y={220} h={520} k={0.74 * ramp(t, W(65, "eighty") - 0.5, W(65, "eighty") + 0.4)} />
        <Label x={1580} y={130} text="found: 180 °C" size={70} color={C.mustard} />
        <Pop t={t} at={W(65, "oven")} x={1310} y={600}>
          <rect x={-120} y={-110} width={240} height={220} rx={16} fill={C.steel} {...S} />
          <rect x={-90} y={-50} width={180} height={130} fill={C.orange} {...S} />
          <path d="M-70 40 q20 -30 40 0 t40 0 t40 0" fill="none" stroke={C.mustard} strokeWidth={10} />
        </Pop>
      </g>
    )}
  </g>
);

const Attacks: React.FC<{ t: number }> = ({ t }) => {
  const items: [string, number, React.ReactNode][] = [
    ["motor", W(67, "motor"), <rect key="m" x={-90} y={-70} width={180} height={140} rx={24} fill={C.steelD} {...S} />],
    ["seals", W(67, "seals"), <g key="s"><circle r={90} fill={C.ink} {...S} /><circle r={45} fill={C.plum} {...S} /></g>],
    ["mud", W(67, "mud"), <path key="d" d="M0 -95 C60 -20 85 20 75 55 C55 110 -55 110 -75 55 C-85 20 -60 -20 0 -95 Z" fill={C.mud} {...S} />],
    ["light-metal pipe", W(67, "metal"), <rect key="p" x={-35} y={-110} width={70} height={220} fill="#dfe6ea" {...S} />],
  ];
  return (
    <g>
      {items.map(([name, at, icon], i) => {
        const x = 920 + (i % 2) * 640, y = 250 + Math.floor(i / 2) * 420;
        const hot = ramp(t, at, at + 0.4);
        return (
          <g key={name} transform={`translate(${x} ${y})`}>
            <circle r={150} fill={C.orange} opacity={hot * (0.45 + 0.2 * Math.sin(t * 8 + i))} />
            {icon}
            <Label x={0} y={185} text={name} size={56} color={hot > 0.5 ? C.mustard : C.cream} />
          </g>
        );
      })}
    </g>
  );
};

const Putty: React.FC<{ t: number }> = ({ t }) => {
  const toPutty = ramp(t, B(69) + 0.8, W(69, "putty") + 0.3);
  const close = ramp(t, W(70, "close") - 1.4, W(70, "close") + 0.8);
  const drill = t > B(70) && t < W(70, "pull") + 0.3;
  const toolY = t < W(70, "pull") ? 120 + ramp(t, B(70), W(70, "pull") - 0.2) * 520 : 640 - ramp(t, W(70, "pull"), W(70, "pull") + 1) * 900;
  const gap = 100 - 80 * close;
  return (
    <g>
      {t < B(70) && (
        <g>
          <g opacity={1 - toPutty}>{Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={r + "-" + c} x={760 + c * 200 - (r % 2) * 100} y={230 + r * 90} width={200} height={90} fill="#a8492c" {...S} />))}</g>
          <g opacity={toPutty}><path d={`M740 780 q40 ${-430 - Math.sin(t * 3) * 30} 300 -450 q260 ${-90 + Math.sin(t * 2) * 30} 430 90 q260 60 250 360 Z`} fill="#c98a6a" {...S} /></g>
          <Label x={CX} y={160} text={toPutty < 0.5 ? "a brick wall?" : "very stiff putty"} size={80} color={C.mustard} />
        </g>
      )}
      {t >= B(70) && (
        <g>
          <path d={`M660 280 H${CX - gap} C${CX - gap * (1 - close)} 500 ${CX - gap * (1 - close * 0.9)} 700 ${CX - gap} 900 H660 Z`} fill="#c98a6a" {...S} />
          <path d={`M1820 280 H${CX + gap} C${CX + gap * (1 - close)} 500 ${CX + gap * (1 - close * 0.9)} 700 ${CX + gap} 900 H1820 Z`} fill="#c98a6a" {...S} />
          {(drill || t < W(70, "pull") + 1) && <g><Pipe x={CX} y0={-20} y1={toolY} w={70} /><A.Bit x={CX} y={toolY + 40} s={0.75} t={t} /></g>}
          <Pop t={t} at={W(70, "starts")} x={1600} y={180}><Label x={0} y={0} text="the hole closes" size={66} color={C.mustard} /></Pop>
        </g>
      )}
    </g>
  );
};

const Shift: React.FC<{ t: number }> = ({ t }) => {
  const s = Math.sin((t - B(71)) * 2.4) * 70;
  return (
    <g>
      <path d={`M660 150 H${CX - 90} C${CX - 90 + s} 450 ${CX - 90 - s} 650 ${CX - 90 + s} 900 H660 Z`} fill="#8a5a3a" {...S} />
      <path d={`M1820 150 H${CX + 90} C${CX + 90 + s * 0.3} 450 ${CX + 90 - s * 1.4} 650 ${CX + 90 + s * 0.2} 900 H1820 Z`} fill="#8a5a3a" {...S} />
      <Pipe x={CX} y0={-20} y1={300 - ramp(t, B(71), B(71) + 1.6) * 260} w={70} />
      <Label x={CX} y={960 - 90} text="the bottom shifts" size={62} color={C.mustard} />
      <Pop t={t} at={W(71, "chain")} x={CX} y={120}><Label x={0} y={0} text="the whole chain:" size={70} /></Pop>
    </g>
  );
};

const Recap: React.FC<{ t: number }> = ({ t }) => {
  const rows: [string, string, number][] = [
    ["spinning pipe snaps", "motor moved down", W(72, "spinning")],
    ["steel too heavy", "aluminium", W(72, "steel")],
    ["worn bits", "pull up everything", W(73, "worn")],
    ["wandering hole", "broken pipe", W(73, "wandering")],
    ["heat", "rising every metre", W(74, "heat")],
  ];
  return (
    <g>
      {rows.map(([a, b, at], i) => (
        <g key={a} opacity={ramp(t, at, at + 0.3)} transform={`translate(${(1 - ramp(t, at, at + 0.4)) * 200} ${110 + i * 165})`}>
          <rect x={640} y={-62} width={1240} height={124} rx={62} fill={C.ink} opacity={0.85} stroke={i === 4 ? C.orange : C.mustard} strokeWidth={10} />
          <Label x={910} y={18} text={a} size={44} />
          <Arrow x1={1180} y1={0} x2={1300} y2={0} color={C.mustard} />
          <Label x={1600} y={18} text={b} size={44} color={C.mustard} />
          {i < 4 && <path d="M720 62 v42" stroke={C.mustard} strokeWidth={14} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  );
};

const Above: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Thermo x={CX - 330} y={260} h={420} k={0.85} />
    <Pop t={t} at={W(75, "so")} x={CX + 90} y={420}><Label x={0} y={0} text="the heat?" size={96} /></Pop>
    <Pop t={t} at={W(75, "hopeless")} x={CX + 90} y={560}><Label x={0} y={0} text="nearly hopeless" size={70} color={C.orange} /></Pop>
    <Pop t={t} at={W(75, "more")} x={CX + 90} y={180}><Arrow x1={0} y1={90} x2={0} y2={-100} color={C.mustard} w={34} /><Label x={300} y={20} text="one more" size={66} color={C.mustard} /></Pop>
  </g>
);

const Money: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <ellipse cx={CX} cy={760} rx={330} ry={90} fill={C.ink} />
    {t > W(76, "cost") - 0.3 && Array.from({ length: 16 }, (_, i) => {
      const k = (t * 0.6 + i / 16) % 1;
      const x = CX - 260 + rand(i) * 520;
      return <g key={i} transform={`translate(${x + (CX - x) * k} ${k * k * 760}) rotate(${t * 140 + i * 50}) scale(${1 - 0.5 * k * k})`}>{i % 3 ? <g><circle r={34} fill={C.mustard} {...S} /><circle r={16} fill="none" stroke={C.ink} strokeWidth={5} /></g> : <rect x={-70} y={-35} width={140} height={70} rx={8} fill="#6fae72" {...S} />}</g>;
    })}
    <Pop t={t} at={W(76, "oil")} x={CX - 430} y={330}><path d="M0 -90 C55 -20 80 20 70 50 C50 105 -50 105 -70 50 C-80 20 -55 -20 0 -90 Z" fill={C.ink} stroke={C.cream} strokeWidth={8} /><Cross x={0} y={10} r={90} /><Label x={0} y={190} text="no oil" size={60} /></Pop>
    <Pop t={t} at={W(76, "gas")} x={CX + 430} y={330}><path d="M0 -100 C70 -30 50 10 40 -10 C90 40 60 100 0 100 C-60 100 -90 40 -40 -30 C-30 10 -10 0 0 -100 Z" fill="#8fd0f0" {...S} /><Cross x={0} y={10} r={90} /><Label x={0} y={190} text="no gas" size={60} /></Pop>
  </g>
);

const Samples: React.FC<{ t: number }> = ({ t }) => {
  const split = ramp(t, W(77, "apart") - 0.8, W(77, "apart") + 0.4);
  if (t < W(77, "then") - 0.1) {
    return (
      <g>
        <rect x={680} y={640} width={1120} height={60} fill="#a9713c" {...S} />
        {[0, 1, 2, 3].map((i) => <Pop key={i} t={t} at={W(77, "rock") + i * 0.2} x={800 + i * 180} y={640}><rect x={-60} y={-260} width={120} height={260} rx={30} fill={["#8b7a70", "#c77f6b", "#6f6a66", C.brown][i]} {...S} /><path d="M-60 -170 H60 M-60 -90 H60" stroke={C.ink} strokeWidth={7} /></Pop>)}
        <Pop t={t} at={W(77, "measurements")} x={1630} y={430}><rect x={-140} y={-150} width={280} height={300} rx={18} fill={C.cream} {...S} /><path d="M-100 80 L-50 10 L0 40 L50 -60 L100 -90" fill="none" stroke={C.red} strokeWidth={14} /></Pop>
        <Label x={CX} y={160} text="samples and measurements" size={66} color={C.mustard} />
      </g>
    );
  }
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const x = 860 + (i % 4) * 200, y = 330 + Math.floor(i / 4) * 170;
        return <rect key={i} x={x + (rand(i) - 0.5) * 380 * split} y={y + rand(i + 4) * 260 * split} width={200} height={170} fill={C.red} transform={`rotate(${(rand(i + 2) - 0.5) * 60 * split} ${x + 100} ${y + 85})`} {...S} />;
      })}
      <Label x={CX} y={170} text="the Soviet Union falls apart" size={72} color={C.mustard} />
    </g>
  );
};

const Abandon: React.FC<{ t: number }> = ({ t }) => {
  const rig = ramp(t, W(78, "rig"), W(78, "gone") + 0.6);
  const ruin = ramp(t, B(79), B(79) + 1.6);
  const cap = ramp(t, W(79, "cap") - 0.4, W(79, "cap") + 0.3);
  return (
    <g>
      <rect width={1920} height={1080} fill={C.plum2} />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(rand(i) * 2000 + Math.sin(t + i) * 30) % 1920} cy={(rand(i + 3) * 1080 + t * 60) % 1080} r={4 + rand(i + 5) * 5} fill="#eef2fb" opacity={0.7} />)}
      <rect y={720} width={1920} height={360} fill="#eef2fb" {...S} />
      {[220, 1480].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 720 V${420 + ruin * 90} h${60} v${ruin * 90} h${70} v${-ruin * 120} h${90} V720 Z`} fill="#6c6470" {...S} />
          {[0, 1, 2].map((r) => <rect key={r} x={x + 40} y={560 + r * 50} width={50} height={26} fill={ruin > 0.5 ? C.ink : C.mustard} {...S} />)}
        </g>
      ))}
      <g opacity={1 - rig} transform={`translate(0 ${rig * 260}) rotate(${rig * 16} 960 720)`}>
        <path d="M800 720 L910 180 H1010 L1120 720 M830 560 H1090 M865 390 H1055" fill="none" stroke={C.mustard} strokeWidth={20} />
      </g>
      <Pop t={t} at={W(78, "early")} x={960} y={140}><Label x={0} y={0} text="early 1990s: drilling stops" size={72} color={C.mustard} /></Pop>
      {cap > 0 && (
        <g transform={`translate(960 ${724 - (1 - cap) * 420})`}>
          <rect x={-190} y={-20} width={380} height={40} rx={10} fill="#7c3a1a" {...S} />
          <rect x={-150} y={-90} width={300} height={74} rx={14} fill="#9a4a20" {...S} />
          {[-110, -40, 40, 110].map((x, i) => <rect key={x} x={x - 17} y={-112 - (1 - ramp(t, W(79, "fixed") + i * 0.2, W(79, "fixed") + i * 0.2 + 0.3)) * 120} width={34} height={28} rx={6} fill="#6b2f12" {...S} />)}
        </g>
      )}
    </g>
  );
};

const Hoax: React.FC<{ t: number }> = ({ t }) => {
  const y = 120 + ramp(t, B(80), W(80, "microphones") + 0.6) * 520;
  const stamp = W(81, "hoax");
  return (
    <g>
      <rect width={1920} height={1080} fill="#2a1a20" />
      <rect x={760} y={0} width={400} height={1080} fill={C.ink} />
      <path d={`M960 0 V${y}`} stroke={C.cream} strokeWidth={10} />
      <g transform={`translate(960 ${y + 70})`}><rect x={-55} y={-70} width={110} height={130} rx={55} fill={C.steel} {...S} /><path d="M-55 -20 H55 M-55 20 H55" stroke={C.ink} strokeWidth={8} /><rect x={-30} y={60} width={60} height={60} fill={C.steelD} {...S} /></g>
      {t > W(80, "screams") - 0.2 && t < stamp && [0, 1, 2, 3].map((i) => <path key={i} d={`M${790} ${990 - i * 80} q42 ${-30 - 40 * Math.abs(Math.sin(t * 9 + i))} 85 0 t85 0 t85 0 t85 0`} fill="none" stroke={C.red} strokeWidth={14} opacity={1 - i * 0.2} />)}
      <Label x={380} y={300} text="the story:" size={64} o={t < stamp ? 1 : 0.3} />
      <Pop t={t} at={W(80, "screams")} x={380} y={420}><Label x={0} y={0} text="screams from hell" size={66} color={C.red} /></Pop>
      {t > stamp && (
        <g transform={`translate(960 500) rotate(-12) scale(${2 - ramp(t, stamp, stamp + 0.25)})`}>
          <rect x={-380} y={-150} width={760} height={300} rx={30} fill={C.cream} stroke={C.red} strokeWidth={26} />
          <Label x={0} y={70} text="HOAX" size={210} color={C.red} />
        </g>
      )}
    </g>
  );
};

const Drive: React.FC<{ t: number }> = ({ t }) => {
  const k = lin(t, B(82), B(83));
  return (
    <g>
      <rect width={1920} height={1080} fill={C.plum2} />
      <circle cx={1500} cy={220} r={110} fill={C.mustard} {...S} />
      <path d="M0 640 q320 -200 640 -20 t640 -40 t640 40 V1080 H0 Z" fill={C.plum} {...S} />
      <rect y={700} width={1920} height={130} fill="#4a4550" {...S} />
      <path d="M0 765 H1920" stroke={C.cream} strokeWidth={12} strokeDasharray="70 60" strokeDashoffset={t * 700} />
      <g transform={`translate(${250 + k * 1300} 700)`}>
        <path d="M-160 0 V-70 h60 l40 -70 h130 l60 70 h50 V0 Z" fill="#b83a2c" {...S} />
        <path d="M-50 -80 l22 -42 h40 v42 Z M32 -122 h35 l35 42 h-70 Z" fill="#bfe3f5" {...S} />
        {[-90, 100].map((x) => <g key={x} transform={`translate(${x} 0) rotate(${t * 700})`}><circle r={44} fill={C.ink} /><path d="M-30 0 H30 M0 -30 V30" stroke={C.steel} strokeWidth={10} /></g>)}
      </g>
      <Label x={960} y={240} text={`${(12 * k).toFixed(0)} km`} size={200} color={C.mustard} />
      <Pop t={t} at={W(82, "minutes")} x={960} y={360}><Label x={0} y={0} text="a few minutes by car" size={60} /></Pop>
    </g>
  );
};

const Centre: React.FC<{ t: number }> = ({ t }) => {
  const arrow = ramp(t, B(83) + 0.3, W(83, "kilometres") + 0.4);
  return (
    <g>
      <rect width={1920} height={1080} fill={C.plum} />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rand(i) * 1920} cy={rand(i + 50) * 1000} r={2 + rand(i + 7) * 4} fill={C.mustard} opacity={0.6} />)}
      <Earth x={700} y={540} r={440} cut={1} />
      <Arrow x1={700} y1={104} x2={700} y2={104 + 420 * arrow} color={C.cream} w={18} />
      <path d="M700 100 v4" stroke={C.red} strokeWidth={16} />
      <Label x={1480} y={420} text="over 6,000 km" size={100} color={C.mustard} o={arrow} />
      <Label x={1480} y={520} text="to the centre" size={60} o={arrow} />
      <Pop t={t} at={W(84, "fifth")} x={1480} y={760}><Label x={0} y={0} text="we reached less than" size={54} /><Label x={0} y={110} text="0.2%" size={130} color={C.mustard} /></Pop>
    </g>
  );
};

const Apple: React.FC<{ t: number }> = ({ t }) => {
  const space = ramp(t, W(85, "sent") - 0.5, W(85, "sent") + 0.3);
  return (
    <g>
      <rect width={1920} height={1080} fill={C.plum} />
      {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={((rand(i) * 1920 - t * 40 * space * (1 + rand(i + 1))) % 1920 + 1920) % 1920} cy={rand(i + 50) * 1000} r={2 + rand(i + 7) * 4} fill={C.cream} opacity={0.7} />)}
      <g transform={`translate(${960 - space * 480} 540) scale(${1 - space * 0.25})`}>
        <path d="M0 -230 C120 -330 380 -250 340 40 C310 280 140 380 0 300 C-140 380 -310 280 -340 40 C-380 -250 -120 -330 0 -230 Z" fill="#c73b2b" {...S} />
        <path d="M0 -230 q-10 -90 40 -130" stroke="#6e4428" strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d="M20 -300 q120 -90 190 -10 q-100 80 -190 10 Z" fill="#5c9e4a" {...S} />
        <Pop t={t} at={W(85, "skin")} x={0} y={440}><Label x={0} y={0} text="the skin is unbroken" size={70} color={C.mustard} /></Pop>
      </g>
      {space > 0 && (
        <g>
          <circle cx={1650} cy={300} r={110} fill="#e8a14a" {...S} />
          <ellipse cx={1650} cy={300} rx={210} ry={50} fill="none" stroke={C.cream} strokeWidth={16} transform="rotate(-18 1650 300)" />
          <g transform={`translate(${900 + ramp(t, W(85, "sent"), B(86)) * 850} ${700 - ramp(t, W(85, "sent"), B(86)) * 250})`}>
            <rect x={-60} y={-40} width={120} height={80} fill={C.steel} {...S} />
            {[-190, 80].map((x) => <rect key={x} x={x} y={-26} width={110} height={52} fill="#2f86c9" {...S} />)}
            <circle cy={-78} r={38} fill={C.cream} {...S} />
          </g>
        </g>
      )}
    </g>
  );
};

const Last: React.FC<{ t: number }> = ({ t }) => {
  const step = lin(t, W(86, "cap") - 0.8, W(86, "over") + 1.6);
  const pull = ramp(t, B(86) + 5.5, B(86) + 17);
  return (
    <g>
      <rect width={1920} height={1080} fill={C.plum2} />
      <g transform={`translate(960 ${760 - pull * 520}) scale(${1 - pull * 0.55})`}>
        <circle cx={520} cy={-430} r={90} fill={C.mustard} {...S} />
        <rect x={-2000} y={0} width={4000} height={16} fill="#eef2fb" {...S} />
        <rect x={-2000} y={16} width={4000} height={2400} fill={C.clay} {...S} />
        {[1, 2, 3, 4, 5].map((i) => <rect key={i} x={-2000} y={16 + i * 260} width={4000} height={2000} fill={[C.brown, "#7d4a2c", C.grey, "#5c3a33", "#453036"][i - 1]} />)}
        <rect x={-26} y={16} width={52} height={1500} fill={C.ink} />
        <path d="M-260 -10 H-40 V18 H-270 Z M40 -10 H250 L262 18 H40 Z" fill="#9a979a" {...S} />
        <rect x={-110} y={-32} width={220} height={24} rx={6} fill="#7c3a1a" {...S} />
        <rect x={-80} y={-76} width={160} height={46} rx={10} fill="#9a4a20" {...S} />
        {[-58, -20, 20, 58].map((x) => <rect key={x} x={x - 10} y={-92} width={20} height={17} rx={4} fill="#6b2f12" {...S} />)}
        {step > 0 && step < 1 && <g transform={`translate(${-430 + step * 860} ${-Math.sin(step * Math.PI) * 50})`}><Person x={0} y={0} s={1.7} shirt="#2f6b4a" /></g>}
      </g>
      <Label x={960} y={180} text="the deepest we have drilled straight down" size={58} o={ramp(t, W(86, "deepest"), W(86, "deepest") + 0.4) * (1 - pull)} />
      <Label x={960} y={340} text="12,262 m" size={130} color={C.mustard} o={ramp(t, W(86, "drilled"), W(86, "drilled") + 0.4) * (1 - pull)} />
    </g>
  );
};

export const SCENES3: Scene[] = [
  { from: 63, draw: (t) => <Hotter t={t} /> },
  { from: 64, draw: (t) => <Compare t={t} /> },
  { from: 66, full: true, draw: (t) => <A.Deeper t={t} k={ramp(t, W(66, "three") - 1.5, W(66, "three") + 0.3)} /> },
  { from: 67, draw: (t) => <Attacks t={t} /> },
  { from: 68, draw: (t) => <Putty t={t} /> },
  { from: 71, draw: (t) => <Shift t={t} /> },
  { from: 72, draw: (t) => <Recap t={t} /> },
  { from: 75, draw: (t) => <Above t={t} /> },
  { from: 76, draw: (t) => <Money t={t} /> },
  { from: 77, draw: (t) => <Samples t={t} /> },
  { from: 78, full: true, draw: (t) => <Abandon t={t} /> },
  { from: 80, full: true, draw: (t) => <Hoax t={t} /> },
  { from: 82, full: true, draw: (t) => <Drive t={t} /> },
  { from: 83, full: true, draw: (t) => <Centre t={t} /> },
  { from: 85, full: true, draw: (t) => <Apple t={t} /> },
  { from: 86, full: true, draw: (t) => <Last t={t} /> },
];
