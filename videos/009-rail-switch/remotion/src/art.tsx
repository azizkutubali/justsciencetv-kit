// New drawings for 009 (rail switch). Palette: rail-yard green + signal red on warm grey ballast.
// Objects in natural colours (steel rails, wooden ties, rust hoppers). All SVG, 1080x1920. No camera shake.
import React from "react";
import { random } from "remotion";

export const C = {
  ink: "#1a1f1c", sky: "#e4ecd9", skyLow: "#b9cfa8", hill: "#6f9a6a", hillFar: "#9dbb8f", grass: "#4f7a4c",
  ballast: "#a39a8e", ballastDark: "#857c71", stone: "#c2bab0", tie: "#6b4a32", tieDark: "#4f3524",
  steel: "#8d959b", steelLight: "#dfe4e7", steelDark: "#5b6369",
  loco: "#2e6b47", locoDark: "#1f4d33", stripe: "#f2c230", hopper: "#8a4b2a", hopperDark: "#6a3720", coal: "#2b2b2b",
  red: "#d7263d", redGlow: "#ff5a6a", green: "#2fbf71", amber: "#f2a23a", cream: "#f6f1e6", chalk: "#f4f1e8",
  skin: "#e0ac82", skinDark: "#b9825a", glove: "#c79a5b", desk: "#3a4a42", deskDark: "#27332d",
  xbg: "#0d2238", xline: "#7fd6ff",
};
const S = { stroke: C.ink, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number }> = ({ x, y, text, size = 90, color = C.cream, o = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Fira Sans, sans-serif" fontWeight={900} fontSize={size} fill={color} stroke={C.ink} strokeWidth={size / 7} paintOrder="stroke" opacity={o}>
    {text}
  </text>
);

// ---------- shared pieces ----------
const Ballast: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <>
    <rect x={-1200} y={-1500} width={3480} height={4920} fill={dark ? C.ballastDark : C.ballast} />
    {Array.from({ length: 260 }, (_, i) => (
      <circle key={i} cx={-300 + random("bx" + i) * 1680} cy={-500 + random("by" + i) * 2900} r={5 + random("br" + i) * 9} fill={i % 3 ? C.stone : C.ballastDark} opacity={0.7} />
    ))}
  </>
);

// One rail seen from above: ink edge, steel body, bright running surface.
const Rail: React.FC<{ d: string; w?: number; color?: string; glow?: number }> = ({ d, w = 18, color = C.steel, glow = 0 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {glow > 0 && <path d={d} stroke={C.redGlow} strokeWidth={w + 40} opacity={0.45 * glow} />}
    <path d={d} stroke={C.ink} strokeWidth={w + 10} />
    <path d={d} stroke={color} strokeWidth={w} />
    <path d={d} stroke={C.steelLight} strokeWidth={w * 0.3} opacity={0.9} />
  </g>
);

export const Chalk: React.FC<{ x: number; y: number; n: string; k: number; size?: number; rot?: number }> = ({ x, y, n, k, size = 260, rot = -6 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <defs>
      <clipPath id={"ch" + n}>
        <rect x={-size} y={-size} width={2 * size * clamp(k)} height={2 * size} />
      </clipPath>
    </defs>
    <text clipPath={`url(#ch${n})`} x={0} y={size * 0.35} textAnchor="middle" fontFamily="Comic Sans MS, Fira Sans, sans-serif" fontWeight={700} fontSize={size} fill={C.chalk} stroke={C.ink} strokeWidth={6} paintOrder="stroke" opacity={0.95}>
      {n}
    </text>
  </g>
);

export const Hand: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = C.skin }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={color} {...S} strokeWidth={6}>
    {[-66, -22, 22, 66].map((fx, i) => (
      <rect key={i} x={fx - 19} y={-200 + (i === 0 || i === 3 ? 30 : 0)} width={38} height={150} rx={19} />
    ))}
    <rect x={-92} y={-90} width={184} height={170} rx={48} />
    <rect x={70} y={-40} width={36} height={120} rx={18} transform="rotate(-38 88 20)" />
    <path d="M-60 -60 L-60 -20 M0 -60 L0 -20 M60 -60 L60 -20" stroke={C.skinDark} strokeWidth={4} fill="none" opacity={0.5} />
  </g>
);

// ---------- 1. side view of the freight train ----------
const SpokeWheel: React.FC<{ x: number; y: number; r: number; a: number; fill?: string }> = ({ x, y, r, a, fill = C.steelDark }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={fill} {...S} strokeWidth={6} />
    <circle r={r * 0.3} fill={C.steel} stroke={C.ink} strokeWidth={4} />
    {[0, 1, 2].map((i) => {
      const t = a + (i * Math.PI) / 3;
      return <line key={i} x1={Math.cos(t) * r * 0.85} y1={Math.sin(t) * r * 0.85} x2={-Math.cos(t) * r * 0.85} y2={-Math.sin(t) * r * 0.85} stroke={C.ink} strokeWidth={5} />;
    })}
  </g>
);

export const SideTrain: React.FC<{ t: number }> = ({ t }) => {
  const GY = 1330; // rail top
  const run = t * 900;
  const a = -t * 12;
  const bob = (i: number) => Math.sin(t * 9 + i) * 3;
  return (
    <g>
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sky} />
          <stop offset="1" stopColor={C.skyLow} />
        </linearGradient>
      </defs>
      <rect x={-800} y={-800} width={2680} height={3520} fill="url(#skyG)" />
      {[0, 1].map((k) => (
        <path key={k} transform={`translate(${((run * (k ? 0.08 : 0.18)) % 1400) - 200 + k * 300} 0)`} d={`M-1600 ${1150 - k * 60} Q-1200 ${930 - k * 80} -800 ${1150 - k * 60} T0 ${1150 - k * 60} T800 ${1150 - k * 60} T1600 ${1150 - k * 60} L1600 1500 L-1600 1500 Z`} fill={k ? C.hillFar : C.hill} opacity={k ? 0.8 : 1} />
      ))}
      <rect x={-800} y={GY + 20} width={2680} height={900} fill={C.grass} />
      <rect x={-800} y={GY + 14} width={2680} height={90} fill={C.ballast} />
      {Array.from({ length: 30 }, (_, i) => {
        const x = ((i * 120 + run) % 3600) - 1200;
        return <rect key={i} x={x} y={GY + 16} width={70} height={30} fill={C.tie} stroke={C.ink} strokeWidth={4} />;
      })}
      <rect x={-800} y={GY} width={2680} height={18} fill={C.steel} stroke={C.ink} strokeWidth={5} />
      {/* dust behind the wheels */}
      {Array.from({ length: 10 }, (_, i) => {
        const k = (t * 1.3 + i / 10) % 1;
        return <circle key={i} cx={560 + k * 700 + i * 40} cy={GY - 20 - k * 120} r={30 + k * 70} fill={C.stone} opacity={0.35 * (1 - k)} />;
      })}
      {/* hoppers */}
      {[0, 1, 2].map((i) => {
        const x0 = 560 + i * 440;
        return (
          <g key={i} transform={`translate(0 ${bob(i + 1)})`}>
            <path d={`M${x0} ${GY - 330} L${x0 + 420} ${GY - 330} L${x0 + 380} ${GY - 110} L${x0 + 40} ${GY - 110} Z`} fill={C.hopper} {...S} />
            <path d={`M${x0 + 12} ${GY - 330} Q${x0 + 210} ${GY - 400} ${x0 + 408} ${GY - 330} Z`} fill={C.coal} {...S} strokeWidth={6} />
            {[0, 1, 2, 3].map((j) => <line key={j} x1={x0 + 80 + j * 90} y1={GY - 320} x2={x0 + 80 + j * 90} y2={GY - 120} stroke={C.hopperDark} strokeWidth={8} />)}
            <SpokeWheel x={x0 + 80} y={GY - 50} r={48} a={a} />
            <SpokeWheel x={x0 + 340} y={GY - 50} r={48} a={a} />
          </g>
        );
      })}
      {/* locomotive, nose to the left */}
      <g transform={`translate(0 ${bob(0)})`}>
        <path d={`M80 ${GY - 110} L80 ${GY - 330} Q90 ${GY - 400} 170 ${GY - 410} L300 ${GY - 410} L300 ${GY - 480} L540 ${GY - 480} L540 ${GY - 110} Z`} fill={C.loco} {...S} />
        <rect x={80} y={GY - 210} width={460} height={34} fill={C.stripe} stroke={C.ink} strokeWidth={5} />
        <rect x={320} y={GY - 455} width={90} height={70} rx={8} fill="#bfe3ef" stroke={C.ink} strokeWidth={5} />
        <rect x={430} y={GY - 455} width={90} height={70} rx={8} fill="#bfe3ef" stroke={C.ink} strokeWidth={5} />
        <circle cx={98} cy={GY - 300} r={20} fill="#fff6c2" stroke={C.ink} strokeWidth={5} />
        <circle cx={98} cy={GY - 300} r={60} fill="#fff6c2" opacity={0.35 + 0.1 * Math.sin(t * 8)} />
        {[140, 260, 380, 500].map((x) => <SpokeWheel key={x} x={x} y={GY - 50} r={52} a={a} />)}
      </g>
    </g>
  );
};

// ---------- 2. top-down turnout (the main diagram) ----------
export const TOE = 1150; // switch toe (tips of the points)
const R = 1400; // curve radius in px
const L = 420; // length of the points (toe to heel)
const GAP = 64; // drawn opening of an open point (bigger than life)
const RL = 410, RR = 670; // straight-route rails
export const dxf = (y: number) => (y >= TOE ? 0 : -((TOE - y) ** 2) / (2 * R));
const slope = (y: number) => (y >= TOE ? 0 : (TOE - y) / R);
const pathOf = (f: (y: number) => number, y0: number, y1: number, step = 10) => {
  const pts: string[] = [];
  const n = Math.max(1, Math.ceil(Math.abs(y1 - y0) / step));
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    pts.push(`${i ? "L" : "M"}${f(y).toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};
const HEEL = TOE - L;
const u = (y: number) => clamp((TOE - y) / L);
// s: 0 = set for straight, 1 = set for the curve. Each point pivots at its heel.
const leftPoint = (s: number) => (y: number) => RL + GAP * s * (1 - u(y));
const rightPoint = (s: number) => (y: number) => RR + dxf(y) - GAP * (1 - s) * (1 - u(y));
export const routeX = (route: "s" | "d", y: number) => (route === "s" ? 540 : 540 + dxf(y));

type Car = { y: number; route: "s" | "d"; kind?: "loco" | "hopper" };
type Wheelset = { y: number; route: "s" | "d"; trail?: number };

const WheelTop: React.FC<{ x: number; y: number; side: "l" | "r"; flangeHi?: boolean; xr?: boolean }> = ({ x, y, side, flangeHi, xr }) => {
  const inner = side === "l" ? 1 : -1;
  const tx = side === "l" ? x - 34 : x - 12;
  const fx = side === "l" ? x + 10 : x - 24;
  return (
    <g>
      <rect x={tx} y={y - 75} width={46} height={150} rx={10} fill={xr ? "none" : C.steelDark} stroke={xr ? C.xline : C.ink} strokeWidth={5} />
      <rect x={fx} y={y - 62} width={14} height={124} rx={6} fill={flangeHi ? C.amber : xr ? C.xline : C.ink} stroke={C.ink} strokeWidth={flangeHi ? 3 : 0} />
      {flangeHi && <rect x={fx - 10} y={y - 72} width={34} height={144} rx={12} fill={C.amber} opacity={0.35} />}
      <line x1={x + inner * 24} y1={y} x2={x + inner * 60} y2={y} stroke={xr ? C.xline : C.ink} strokeWidth={10} />
    </g>
  );
};

export const TopFork: React.FC<{
  t: number; s: number; hl?: "blades" | "none"; machine?: boolean; arrows?: number; cars?: Car[]; wheels?: Wheelset[];
  gapGlow?: "l" | "r"; flash?: number; flange?: "l" | "r"; xray?: boolean; bladeGlow?: number; split?: { front: number; rear: number }; chalk?: { n: string; k: number };
}> = ({ t, s, hl = "none", machine, arrows = 0, cars = [], wheels = [], gapGlow, flash = 0, flange, xray, bladeGlow = 0, split, chalk }) => {
  const lp = leftPoint(s), rp = rightPoint(s);
  const railC = xray ? C.xline : C.steel;
  const ties: React.ReactNode[] = [];
  for (let y = -520; y < 2500; y += 64) {
    const left = Math.min(RL, RL + dxf(y)) - 120;
    ties.push(<rect key={y} x={left} y={y - 17} width={RR + 120 - left} height={34} fill={xray ? "none" : C.tie} stroke={xray ? "#2d5a7a" : C.tieDark} strokeWidth={5} />);
  }
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);
  const dim = hl === "blades";
  const blades = (
    <>
      <Rail d={pathOf(lp, TOE, HEEL)} color={dim ? C.red : railC} glow={(dim ? pulse : 0) + bladeGlow} />
      <Rail d={pathOf(rp, TOE, HEEL)} color={dim ? C.red : railC} glow={(dim ? pulse : 0) + bladeGlow} />
    </>
  );
  // gap polygon between an open point and its stock rail
  const gapPoly = (side: "l" | "r") => {
    const pts: string[] = [];
    for (let y = TOE; y >= HEEL + 120; y -= 20) pts.push(side === "l" ? `${RL + dxf(y) + 10},${y}` : `${RR - 10},${y}`);
    for (let y = HEEL + 120; y <= TOE; y += 20) pts.push(side === "l" ? `${lp(y) - 10},${y}` : `${rp(y) + 10},${y}`);
    return pts.join(" ");
  };
  return (
    <g>
      {xray ? <rect x={-1200} y={-1500} width={3480} height={4920} fill={C.xbg} /> : <Ballast />}
      {ties}
      {/* frog where the two inner rails cross */}
      {!xray && <path d="M470 330 L540 230 L610 330 L540 380 Z" fill={C.steelDark} stroke={C.ink} strokeWidth={6} />}
      {/* stock rails */}
      <Rail d={pathOf((y) => RL + dxf(y), 2500, -520)} color={railC} />
      <Rail d={pathOf(() => RR, 2500, -520)} color={railC} />
      {/* closure rails beyond the heel */}
      <Rail d={pathOf(() => RL, HEEL, -520)} color={railC} />
      <Rail d={pathOf((y) => RR + dxf(y), HEEL, -520)} color={railC} />
      {gapGlow && <polygon points={gapPoly(gapGlow)} fill="#fff3a8" opacity={0.35 + 0.45 * pulse} />}
      {dim && <rect x={-1200} y={-1500} width={3480} height={4920} fill="#ece8df" opacity={0.55} />}
      {blades}
      {/* stretcher bar and point machine */}
      {machine && (
        <g>
          <line x1={lp(TOE - 40) - 10} y1={TOE - 40} x2={850} y2={TOE - 40} stroke={C.ink} strokeWidth={22} />
          <line x1={lp(TOE - 40) - 10} y1={TOE - 40} x2={850} y2={TOE - 40} stroke={C.amber} strokeWidth={12} />
          <rect x={840} y={TOE - 120} width={190} height={150} rx={14} fill="#5e7a6a" {...S} />
          <rect x={870} y={TOE - 95} width={130} height={40} rx={8} fill={C.loco} stroke={C.ink} strokeWidth={5} />
          <circle cx={935} cy={TOE - 10} r={18} fill={s > 0.02 && s < 0.98 ? C.amber : C.steelDark} stroke={C.ink} strokeWidth={4} />
        </g>
      )}
      {flash > 0 && <circle cx={s > 0.5 ? RR - 8 : RL + 8} cy={TOE - 20} r={40 + 120 * flash} fill="#fffbe0" opacity={0.9 * (1 - flash)} />}
      {chalk && <Chalk x={540} y={TOE + 230} n={chalk.n} k={chalk.k} size={200} rot={-4} />}
      {/* route arrows */}
      {arrows > 0 && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {(["s", "d"] as const).map((r, i) => {
            const on = (Math.floor(t * 3) + i) % 2 === 0;
            return (
              <g key={r} opacity={arrows * (on ? 1 : 0.25)}>
                <path d={pathOf((y) => routeX(r, y), 1000, 380)} stroke={C.ink} strokeWidth={34} />
                <path d={pathOf((y) => routeX(r, y), 1000, 380)} stroke={C.red} strokeWidth={20} />
                <circle cx={routeX(r, 360)} cy={360} r={34} fill={C.red} stroke={C.ink} strokeWidth={7} />
              </g>
            );
          })}
        </g>
      )}
      {wheels.map((w, i) => {
        const cx = routeX(w.route, w.y);
        return (
          <g key={i}>
            {w.trail && (
              <path d={pathOf((y) => routeX(w.route, y) + 130 - 4, Math.min(2400, w.y + w.trail), w.y)} stroke="#fff3a8" strokeWidth={22} fill="none" opacity={0.7} strokeLinecap="round" />
            )}
            <WheelTop x={cx - 130} y={w.y} side="l" flangeHi={flange === "l"} xr={xray} />
            <WheelTop x={cx + 130} y={w.y} side="r" flangeHi={flange === "r"} xr={xray} />
            <line x1={cx - 106} y1={w.y} x2={cx + 106} y2={w.y} stroke={xray ? C.xline : C.ink} strokeWidth={14} />
          </g>
        );
      })}
      {cars.map((c, i) => {
        const cx = routeX(c.route, c.y);
        const ang = c.route === "d" ? (-Math.atan(slope(c.y)) * 180) / Math.PI : 0;
        const loco = c.kind === "loco";
        return (
          <g key={i} transform={`translate(${cx} ${c.y}) rotate(${ang})`}>
            <rect x={-150} y={-250} width={300} height={500} rx={loco ? 60 : 14} fill={loco ? C.loco : C.hopper} {...S} />
            {loco ? (
              <>
                <rect x={-150} y={-250} width={300} height={40} rx={20} fill={C.stripe} stroke={C.ink} strokeWidth={5} />
                <rect x={-100} y={-170} width={200} height={110} rx={12} fill={C.locoDark} stroke={C.ink} strokeWidth={5} />
              </>
            ) : (
              <rect x={-118} y={-215} width={236} height={430} rx={10} fill={C.coal} stroke={C.ink} strokeWidth={5} />
            )}
          </g>
        );
      })}
      {split && (() => {
        const fx = routeX("d", split.front), rx = routeX("s", split.rear);
        return (
          <g>
            <line x1={fx} y1={split.front} x2={rx} y2={split.rear} stroke={C.ink} strokeWidth={180} strokeLinecap="round" />
            <line x1={fx} y1={split.front} x2={rx} y2={split.rear} stroke={C.hopper} strokeWidth={164} strokeLinecap="round" opacity={0.92} />
            {[{ x: fx, y: split.front }, { x: rx, y: split.rear }].map((w, i) => (
              <g key={i}>
                <WheelTop x={w.x - 130} y={w.y} side="l" />
                <WheelTop x={w.x + 130} y={w.y} side="r" />
                <line x1={w.x - 106} y1={w.y} x2={w.x + 106} y2={w.y} stroke={C.ink} strokeWidth={14} />
              </g>
            ))}
          </g>
        );
      })()}
    </g>
  );
};

// ---------- 3. rail-level view of the fork ahead ----------
export const RailFork: React.FC<{ t: number; q?: number; light?: number }> = ({ t, q = 0, light = 0 }) => {
  const VX = 540, VY = 720;
  const shake = (i: number) => Math.sin(t * 40 + i) * 1.5 * light; // the rails hum, the camera does not move
  const rail = (x0: number, curve: number) => `M${x0} 1950 Q${VX + (x0 - VX) * 0.25 + curve} ${VY + 160} ${VX + curve * 1.6} ${VY}`;
  return (
    <g>
      <defs>
        <linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sky} />
          <stop offset="1" stopColor={C.skyLow} />
        </linearGradient>
        <radialGradient id="beam" cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor="#fff6c2" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff6c2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-800} y={-800} width={2680} height={3520} fill="url(#skyF)" />
      <path d={`M-800 ${VY} Q0 ${VY - 120} 540 ${VY} T1880 ${VY} L1880 2700 L-800 2700 Z`} fill={C.hill} />
      <path d={`M-200 1950 L${VX - 40} ${VY} L${VX + 40} ${VY} L1280 1950 Z`} fill={C.ballast} />
      <path d={`M-260 1950 Q300 1100 ${VX - 260} ${VY + 10} L${VX - 200} ${VY + 10} Q420 1150 200 1950 Z`} fill={C.ballast} opacity={0.9} />
      {Array.from({ length: 14 }, (_, i) => {
        const k = (i / 14) ** 1.8;
        const y = VY + 30 + k * 1250;
        const w = 60 + k * 900;
        return <rect key={i} x={VX - w / 2} y={y} width={w} height={8 + k * 40} fill={C.tie} stroke={C.ink} strokeWidth={3} />;
      })}
      <g fill="none" stroke={C.steel} strokeWidth={14} strokeLinecap="round">
        {[
          rail(170, 0), rail(910, 0), rail(170, -230), rail(910, -230),
        ].map((d, i) => (
          <g key={i} transform={`translate(${shake(i)} 0)`}>
            <path d={d} stroke={C.ink} strokeWidth={24} />
            <path d={d} />
          </g>
        ))}
      </g>
      <rect x={-800} y={-800} width={2680} height={3520} fill="url(#beam)" opacity={light} />
      {q > 0 && <Label x={540 + Math.sin(t * 4) * 8} y={1000 + Math.sin(t * 3) * 12} text="?" size={300} color={C.red} o={q} />}
    </g>
  );
};

// ---------- 4. inside the cab ----------
export const Cab: React.FC<{ t: number; ghost?: number; pat?: boolean; x?: number }> = ({ t, ghost = 0, pat, x = 0 }) => {
  const pop = clamp((ghost - 1) / 0.25);
  const g = Math.min(1, ghost) * (1 - pop);
  const hy = pat ? 1180 - Math.abs(Math.sin(t * 5)) * 120 : 1360;
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={C.deskDark} />
      <rect x={80} y={420} width={920} height={600} rx={40} fill={C.sky} {...S} />
      <path d={`M80 900 Q540 760 1000 900 L1000 1020 L80 1020 Z`} fill={C.hill} />
      <path d="M380 1020 L530 790 L550 790 L700 1020 Z" fill={C.ballast} />
      <path d="M430 1020 L537 790 M650 1020 L545 790 M545 850 Q500 820 470 800" stroke={C.steel} strokeWidth={7} fill="none" />
      <rect x={-800} y={1040} width={2680} height={1200} fill={C.desk} stroke={C.ink} strokeWidth={8} />
      {[260, 820].map((gx, i) => (
        <g key={gx}>
          <circle cx={gx} cy={1170} r={70} fill={C.cream} {...S} strokeWidth={6} />
          <line x1={gx} y1={1170} x2={gx + Math.cos(-2.4 + Math.sin(t * 2 + i) * 0.6) * 55} y2={1170 + Math.sin(-2.4 + Math.sin(t * 2 + i) * 0.6) * 55} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      {/* throttle and brake */}
      <rect x={700} y={1320} width={60} height={200} rx={20} fill={C.deskDark} stroke={C.ink} strokeWidth={6} />
      <g transform={`rotate(${-20 + Math.sin(t * 1.5) * 6} 730 1500)`}>
        <rect x={718} y={1300} width={24} height={210} fill={C.steel} stroke={C.ink} strokeWidth={5} />
        <circle cx={730} cy={1300} r={34} fill={C.ink} />
      </g>
      <g transform="rotate(25 330 1500)">
        <rect x={318} y={1310} width={24} height={200} fill={C.steel} stroke={C.ink} strokeWidth={5} />
        <rect x={290} y={1290} width={80} height={40} rx={14} fill={C.red} stroke={C.ink} strokeWidth={5} />
      </g>
      {/* the steering wheel that is not there */}
      {(g > 0 || pop > 0) && (
        <g transform={`translate(540 1300) scale(${1 + pop * 0.6})`} opacity={pop > 0 ? 1 - pop : g} fill="none" stroke={C.cream} strokeWidth={14} strokeDasharray="30 22">
          <circle r={200} />
          <circle r={40} />
          <path d="M-40 0 L-200 0 M40 0 L200 0 M0 40 L0 200" />
        </g>
      )}
      {pat && <Hand x={540} y={hy} s={1.1} rot={0} color={C.glove} />}
      {!pat && <Hand x={730} y={1250} s={0.75} rot={-10} color={C.glove} />}
      {x > 0 && (
        <g transform={`translate(540 1300) scale(${2.2 - 1.2 * x}) rotate(-8)`} opacity={clamp(x * 3)}>
          <path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke={C.ink} strokeWidth={70} strokeLinecap="round" />
          <path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke={C.red} strokeWidth={48} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

// ---------- 5. wheelset front view, and car vs train ----------
export const Wheelset: React.FC<{ t: number }> = ({ t }) => {
  const a = t * 5;
  const W: React.FC<{ x: number; inner: number }> = ({ x, inner }) => (
    <g>
      <ellipse cx={x + inner * 26} cy={1000} rx={92} ry={300} fill={C.steelDark} {...S} />
      <ellipse cx={x} cy={1000} rx={80} ry={262} fill={C.steel} {...S} />
      {[0, 1, 2, 3, 4].map((i) => {
        const th = a + (i * 2 * Math.PI) / 5;
        const c = Math.cos(th);
        return <line key={i} x1={x} y1={1000} x2={x + Math.sin(th) * 70} y2={1000 + c * 230} stroke={C.ink} strokeWidth={8} opacity={0.5 + 0.5 * Math.abs(Math.sin(th))} />;
      })}
      <ellipse cx={x} cy={1000} rx={22} ry={70} fill={C.steelDark} stroke={C.ink} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={C.skyLow} />
      <rect x={-800} y={1260} width={2680} height={1200} fill={C.ballast} />
      <rect x={-800} y={1300} width={2680} height={70} fill={C.tie} stroke={C.ink} strokeWidth={6} />
      {[250, 830].map((x) => (
        <path key={x} d={`M${x - 45} 1262 L${x + 45} 1262 L${x + 45} 1290 L${x + 15} 1300 L${x + 15} 1330 L${x + 70} 1350 L${x - 70} 1350 L${x - 15} 1330 L${x - 15} 1300 L${x - 45} 1290 Z`} fill={C.steel} stroke={C.ink} strokeWidth={6} />
      ))}
      <rect x={250} y={985} width={580} height={30} fill={C.steelDark} stroke={C.ink} strokeWidth={6} />
      <rect x={250} y={995} width={580} height={6} fill={C.steelLight} opacity={0.4 + 0.4 * Math.sin(a * 2)} />
      <W x={250} inner={1} />
      <W x={830} inner={-1} />
    </g>
  );
};

export const CarVsTrain: React.FC<{ t: number }> = ({ t }) => {
  const steer = Math.sin(t * 3) * 28;
  const tw = (x: number, y: number, a: number) => (
    <rect x={-28} y={-60} width={56} height={120} rx={14} fill={C.ink} transform={`translate(${x} ${y}) rotate(${a})`} />
  );
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={C.sky} />
      <rect x={-800} y={430} width={2680} height={520} fill="#7d7f80" />
      <path d="M-800 690 L1880 690" stroke={C.cream} strokeWidth={10} strokeDasharray="60 50" />
      {/* car, top-down, nose up */}
      {tw(400, 560, steer)}
      {tw(680, 560, steer)}
      {tw(400, 820, 0)}
      {tw(680, 820, 0)}
      <rect x={395} y={470} width={290} height={440} rx={80} fill="#3c6fb0" {...S} />
      <rect x={430} y={600} width={220} height={150} rx={30} fill="#bfe3ef" stroke={C.ink} strokeWidth={6} />
      <line x1={-800} y1={960} x2={1880} y2={960} stroke={C.ink} strokeWidth={10} />
      {/* train wheelset, top-down */}
      <rect x={-800} y={960} width={2680} height={1600} fill={C.ballast} />
      {[1010, 1110, 1210, 1310, 1410, 1510, 1610, 1710, 1810].map((y) => <rect key={y} x={250} y={y} width={580} height={40} fill={C.tie} stroke={C.ink} strokeWidth={5} />)}
      <Rail d="M410 960 L410 2000" />
      <Rail d="M670 960 L670 2000" />
      <WheelTop x={410} y={1230 + Math.sin(t * 6) * 3} side="l" />
      <WheelTop x={670} y={1230 + Math.sin(t * 6) * 3} side="r" />
      <line x1={434} y1={1230} x2={646} y2={1230} stroke={C.ink} strokeWidth={16} />
      {/* padlock on the axle */}
      <g transform="translate(540 1230)">
        <path d="M-30 -20 L-30 -50 Q0 -85 30 -50 L30 -20" fill="none" stroke={C.ink} strokeWidth={12} />
        <rect x={-44} y={-24} width={88} height={70} rx={12} fill={C.amber} stroke={C.ink} strokeWidth={6} />
      </g>
    </g>
  );
};

// ---------- 6. answer two: the whole track as a gate ----------
export const TrackPanel: React.FC<{ t: number; k: number; dim?: number; chalk?: { n: string; k: number } }> = ({ t, k, dim = 0, chalk }) => {
  const ang = k * 14;
  return (
    <g>
      <Ballast />
      <g transform={`rotate(${ang} 300 1500)`}>
        <rect x={250} y={300} width={580} height={1220} fill={C.ballastDark} opacity={0.6} />
        {Array.from({ length: 18 }, (_, i) => <rect key={i} x={250} y={320 + i * 68} width={580} height={36} fill={C.tie} stroke={C.tieDark} strokeWidth={5} />)}
        <Rail d="M410 280 L410 1540" />
        <Rail d="M670 280 L670 1540" />
        {chalk && <Chalk x={540} y={930} n={chalk.n} k={chalk.k} />}
      </g>
      {/* gravel spilling from the moving edge */}
      {k > 0.05 && Array.from({ length: 16 }, (_, i) => {
        const f = (t * 1.2 + i / 16) % 1;
        return <circle key={i} cx={850 + Math.sin(i) * 40 + f * 60} cy={500 + i * 60 + f * 90} r={10 + (i % 3) * 4} fill={C.stone} stroke={C.ink} strokeWidth={3} opacity={k * (1 - f)} />;
      })}
      {dim > 0 && <rect x={-1200} y={-1500} width={3480} height={4920} fill="#ece8df" opacity={0.55 * dim} />}
    </g>
  );
};

export const AlmostTick: React.FC<{ t: number }> = ({ t }) => {
  const draw = clamp(t / 0.7) * 0.72;
  const fade = clamp((t - 0.8) / 0.5);
  const len = 1100;
  return (
    <g transform={`translate(540 1000) scale(${1 - 0.35 * ease(fade)}) rotate(${-10 * fade})`}>
      <path d="M-260 0 L-80 200 L300 -260" fill="none" stroke={C.ink} strokeWidth={110} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * draw} ${len}`} />
      <path d="M-260 0 L-80 200 L300 -260" fill="none" stroke={fade > 0.3 ? C.amber : C.green} strokeWidth={80} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * draw} ${len}`} />
    </g>
  );
};

// ---------- 7. too heavy to shove ----------
const Stick: React.FC<{ x: number; y: number; lean: number; t: number }> = ({ x, y, lean, t }) => {
  const st = Math.sin(t * 6 + x) * 8;
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round">
      <circle cx={lean * 0.9} cy={-210} r={30} fill={C.cream} />
      <path d={`M${lean * 0.7} -180 L0 -80 M0 -80 L${-30 + st} 0 M0 -80 L${30 - st} 0 M${lean * 0.55} -150 L${lean + 40} -130`} />
      <rect x={lean * 0.9 - 32} y={-250} width={64} height={18} rx={8} fill={C.amber} stroke={C.ink} strokeWidth={5} />
    </g>
  );
};
export const Shove: React.FC<{ t: number; p: number }> = ({ t, p }) => {
  const GY = 1400;
  const creep = p * 12;
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={C.sky} />
      <rect x={-800} y={GY} width={2680} height={1200} fill={C.grass} />
      {/* crane */}
      <path d="M940 1400 L940 520 L380 560 L940 600" fill="none" stroke={C.amber} strokeWidth={22} strokeLinejoin="round" />
      <path d="M940 1400 L940 520 L380 560" fill="none" stroke={C.ink} strokeWidth={6} />
      <line x1={460} y1={560} x2={460} y2={1250} stroke={C.ink} strokeWidth={5} />
      {/* the track panel, side view */}
      <g transform={`translate(${creep} 0)`}>
        <rect x={180} y={1250} width={860} height={70} fill={C.steel} stroke={C.ink} strokeWidth={6} />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={200 + i * 105} y={1320} width={70} height={60} fill={C.tie} stroke={C.ink} strokeWidth={5} />)}
        <rect x={160} y={1380} width={900} height={30} fill={C.ballast} stroke={C.ink} strokeWidth={5} />
      </g>
      {[40, 110, 175].map((x, i) => <Stick key={x} x={x - 20} y={GY} lean={60} t={t + i} />)}
      {/* clock running fast */}
      <g transform="translate(540 820)">
        <circle r={150} fill={C.cream} {...S} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={Math.cos((i * Math.PI) / 6) * 120} y1={Math.sin((i * Math.PI) / 6) * 120} x2={Math.cos((i * Math.PI) / 6) * 138} y2={Math.sin((i * Math.PI) / 6) * 138} stroke={C.ink} strokeWidth={6} />)}
        <line x1={0} y1={0} x2={Math.sin(t * 12) * 115} y2={-Math.cos(t * 12) * 115} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.sin(t * 1.5) * 75} y2={-Math.cos(t * 1.5) * 75} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- 8. macro of the gap: hand, pencil ----------
// 30 px per cm at hand scale; 60 px per cm for the pencil shot.
export const GapMacro: React.FC<{ t: number; mode: "hand" | "crack"; r?: number; k?: number }> = ({ t, mode, r = 0, k = 1 }) => {
  const hand = mode === "hand";
  const stockR = hand ? 330 : 330; // right edge of stock rail head
  const gap = hand ? 360 * k : 36; // 12 cm, or 6 mm
  const bx = stockR + gap;
  return (
    <g>
      <Ballast />
      {/* ties */}
      {[300, 700, 1100, 1500].map((y) => <rect key={y} x={-400} y={y} width={1900} height={190} fill={C.tie} stroke={C.tieDark} strokeWidth={8} />)}
      {/* stock rail head */}
      <rect x={stockR - 220} y={-400} width={220} height={2800} fill={C.steel} stroke={C.ink} strokeWidth={10} />
      <rect x={stockR - 140} y={-400} width={70} height={2800} fill={C.steelLight} opacity={0.8} />
      {/* the point, tapered to a tip near the bottom */}
      <path d={`M${bx} 1500 L${bx + 40} 300 L${bx + 260} -400 L${bx + 520} -400 L${bx + 520} 2400 L${bx + 60} 2400 Z`} fill={C.steel} stroke={C.ink} strokeWidth={10} transform={hand ? "" : "translate(0 0)"} />
      {!hand && (
        <>
          <rect x={stockR + 2} y={-400} width={gap - 4} height={2800} fill="#fff6c2" opacity={0.5 + 0.4 * Math.sin(t * 9)} />
          <rect x={stockR - 10} y={-400} width={gap + 20} height={2800} fill="#fff6c2" opacity={0.18} />
          {/* pencil slides into the crack */}
          <g transform={`translate(${stockR} ${-1100 + 1500 * ease(r)})`}>
            <rect x={0} y={0} width={gap} height={760} fill="#f2c230" stroke={C.ink} strokeWidth={5} />
            <rect x={0} y={-90} width={gap} height={90} fill="#e88a9a" stroke={C.ink} strokeWidth={5} />
            <path d={`M0 760 L${gap / 2} 900 L${gap} 760 Z`} fill="#e7c9a1" stroke={C.ink} strokeWidth={5} />
          </g>
        </>
      )}
      {hand && (
        <>
          <Hand x={stockR + gap / 2} y={1260} s={1.75 * k + 0.2} rot={0} />
          <g opacity={clamp(t * 2)}>
            <line x1={stockR} y1={800} x2={stockR + gap} y2={800} stroke={C.ink} strokeWidth={18} />
            <line x1={stockR} y1={800} x2={stockR + gap} y2={800} stroke={C.red} strokeWidth={10} />
            <path d={`M${stockR} 760 L${stockR} 840 M${stockR + gap} 760 L${stockR + gap} 840`} stroke={C.red} strokeWidth={12} />
            <Label x={stockR + gap / 2} y={735} text="12 CM" size={96} />
          </g>
        </>
      )}
    </g>
  );
};

// ---------- 9. the wheel and its flange, side view ----------
export const WheelSide: React.FC<{ t: number; hi?: number; bar?: number }> = ({ t, hi = 0, bar = 0 }) => {
  const RW = 340, FL = 100; // flange drawn ~3 cm at about 33 px/cm
  const cx = 540, top = 1300; // rail top
  const cy = top - RW;
  const a = -t * 1.6;
  const run = (t * 260) % 340;
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={C.skyLow} />
      <rect x={-800} y={top + 150} width={2680} height={1200} fill={C.ballast} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-600 + i * 340 - run} y={top + 150} width={200} height={60} fill={C.tie} stroke={C.ink} strokeWidth={5} />)}
      {/* flange: a bigger disc on the inside face, it dips below the rail top */}
      <circle cx={cx} cy={cy} r={RW + FL} fill={hi > 0 ? C.amber : C.steelDark} {...S} />
      {hi > 0 && <circle cx={cx} cy={cy} r={RW + FL + 30} fill="none" stroke={C.amber} strokeWidth={30} opacity={0.4 * hi + 0.2 * Math.sin(t * 8)} />}
      {/* rail in front of the flange */}
      <rect x={-800} y={top} width={2680} height={70} fill={C.steel} stroke={C.ink} strokeWidth={8} />
      <rect x={-800} y={top + 70} width={2680} height={40} fill={C.steelDark} stroke={C.ink} strokeWidth={6} />
      <rect x={-800} y={top + 8} width={2680} height={14} fill={C.steelLight} opacity={0.8} />
      {/* tread disc */}
      <circle cx={cx} cy={cy} r={RW} fill={C.steel} {...S} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const th = a + (i * Math.PI) / 3;
        return <circle key={i} cx={cx + Math.cos(th) * 210} cy={cy + Math.sin(th) * 210} r={46} fill={C.steelDark} stroke={C.ink} strokeWidth={6} />;
      })}
      <circle cx={cx} cy={cy} r={90} fill={C.steelDark} stroke={C.ink} strokeWidth={8} />
      {bar > 0 && (
        <g>
          <line x1={cx + 200} y1={top} x2={cx + 200} y2={top + FL * bar} stroke={C.ink} strokeWidth={20} />
          <line x1={cx + 200} y1={top} x2={cx + 200} y2={top + FL * bar} stroke={C.red} strokeWidth={10} />
          <line x1={cx + 150} y1={top} x2={cx + 250} y2={top} stroke={C.red} strokeWidth={10} />
          <line x1={cx + 150} y1={top + FL * bar} x2={cx + 250} y2={top + FL * bar} stroke={C.red} strokeWidth={10} />
          <Label x={cx + 330} y={top - 60} text="3 CM" size={92} o={bar} />
        </g>
      )}
    </g>
  );
};

// ---------- 10. lock and signal ----------
export const Lock: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const seat = ease(k);
  const flash = clamp((k - 0.9) / 0.1) * (1 - clamp((t - 1.3) / 0.6));
  return (
    <g>
      <Ballast dark />
      <rect x={-800} y={700} width={2680} height={600} fill={C.tie} stroke={C.tieDark} strokeWidth={8} />
      {/* lock stretcher plate with a slot */}
      <rect x={560} y={560} width={150} height={900} rx={14} fill={C.steel} {...S} />
      <rect x={598} y={940} width={74} height={120} rx={8} fill={C.ink} />
      {/* lock housing and plunger */}
      <rect x={-200} y={880} width={420} height={240} rx={24} fill="#5e7a6a" {...S} />
      <rect x={200 + seat * 220} y={960} width={260} height={80} rx={10} fill={C.amber} stroke={C.ink} strokeWidth={7} transform={`translate(${-60} 0)`} />
      <circle cx={80} cy={950} r={26} fill={seat > 0.95 ? C.green : C.steelDark} stroke={C.ink} strokeWidth={6} />
      {flash > 0 && <circle cx={640} cy={1000} r={90 + 160 * (1 - flash)} fill="#fffbe0" opacity={flash * 0.8} />}
    </g>
  );
};

export const Signal: React.FC<{ t: number; g: number }> = ({ t, g }) => {
  const head = clamp(t / 2.5);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={C.sky} />
      <path d="M-800 1000 Q300 900 1880 1000 L1880 2700 L-800 2700 Z" fill={C.hill} />
      <path d="M200 1950 L520 1000 L560 1000 L880 1950 Z" fill={C.ballast} />
      <path d="M300 1950 L528 1000 M780 1950 L552 1000" stroke={C.steel} strokeWidth={12} fill="none" />
      {/* distant headlight */}
      <circle cx={540} cy={1000} r={10 + 40 * head} fill="#fff6c2" opacity={0.6 * head} />
      <circle cx={540} cy={1000} r={6 + 10 * head} fill="#fffbe0" />
      {/* signal mast */}
      <rect x={830} y={560} width={34} height={1200} fill={C.steelDark} stroke={C.ink} strokeWidth={6} />
      <rect x={730} y={560} width={230} height={420} rx={40} fill={C.ink} />
      <circle cx={845} cy={670} r={70} fill={g < 0.5 ? C.red : "#3a2226"} stroke="#000" strokeWidth={6} />
      <circle cx={845} cy={870} r={70} fill={g >= 0.5 ? C.green : "#1d3326"} stroke="#000" strokeWidth={6} />
      <circle cx={845} cy={670} r={150} fill={C.red} opacity={0.35 * clamp(1 - g * 2)} />
      <circle cx={845} cy={870} r={150} fill={C.green} opacity={0.35 * clamp(g * 2 - 1) + 0.05 * Math.sin(t * 6)} />
    </g>
  );
};

// ---------- 11. passenger view ----------
export const Passenger: React.FC<{ t: number }> = ({ t }) => {
  const J = 0.9; // the jolt
  const dt = Math.max(0, t - J);
  const sway = t < J ? 0 : Math.sin(dt * 9) * Math.exp(-dt * 2.2) * 10;
  const slide = t * 700;
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill="#d9d2c4" />
      <g>
        <clipPath id="win"><rect x={130} y={430} width={820} height={640} rx={70} /></clipPath>
        <g clipPath="url(#win)">
          <rect x={0} y={400} width={1080} height={700} fill={C.sky} />
          {[0, 1].map((k) => (
            <path key={k} transform={`translate(${-((slide * (k ? 0.3 : 0.6)) % 1200)} ${sway * 0.6})`} d={`M0 ${900 - k * 80} Q300 ${760 - k * 100} 600 ${900 - k * 80} T1200 ${900 - k * 80} T1800 ${900 - k * 80} T2400 ${900 - k * 80} L2400 1100 L0 1100 Z`} fill={k ? C.hillFar : C.hill} />
          ))}
          {[0, 1, 2].map((i) => {
            const x = 1200 - ((slide * 1.6 + i * 520) % 1560);
            return <rect key={i} x={x} y={560 + sway * 0.6} width={22} height={520} fill={C.tieDark} />;
          })}
          <path d={`M0 ${700 + sway * 0.6} L1080 ${690 + sway * 0.6}`} stroke={C.ink} strokeWidth={4} />
        </g>
        <rect x={130} y={430} width={820} height={640} rx={70} fill="none" stroke={C.ink} strokeWidth={22} />
        <rect x={130} y={430} width={820} height={640} rx={70} fill="none" stroke="#b9b1a2" strokeWidth={12} />
      </g>
      {/* tray table and coffee cup */}
      <rect x={60} y={1350} width={960} height={60} rx={16} fill="#6b5a48" stroke={C.ink} strokeWidth={8} />
      <g transform={`translate(${540 + sway * 2} 1350) rotate(${sway * 0.9})`}>
        <path d="M-110 -260 L110 -260 L90 0 L-90 0 Z" fill={C.cream} {...S} />
        <path d="M110 -200 Q190 -190 180 -120 Q170 -60 100 -70" fill="none" stroke={C.ink} strokeWidth={14} />
        <ellipse cx={0} cy={-255} rx={104} ry={20} fill="#6b3f22" stroke={C.ink} strokeWidth={5} transform={`rotate(${-sway * 1.6})`} />
      </g>
    </g>
  );
};
