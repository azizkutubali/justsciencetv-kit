// NEW drawings for video 002 long-form (cartoon cutaway house look: ink outlines, flat colours).
import React from "react";
import { C, FONT, SW } from "./theme";

// ---------- Camera: show world point (x, y) at screen centre with zoom z (world = 1920x1080 units)
export const Cam: React.FC<{ x: number; y: number; z: number; rot?: number; children: React.ReactNode }> = ({
  x, y, z, rot = 0, children,
}) => (
  <g transform={`translate(960 540) rotate(${rot}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
);

export const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

// ---------- Water background, darker with depth (0 = surface, 1 = very deep)
export const Water: React.FC<{ depth: number; f: number }> = ({ depth, f }) => {
  const mix = (a: string, b: string, t: number) => {
    const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
  };
  const d = Math.max(0, Math.min(1, depth));
  const top = mix(C.waterTop, C.waterDeep, d * 0.85);
  const bot = mix(C.waterTop, C.waterDeep, Math.min(1, d * 0.85 + 0.35));
  return (
    <>
      <defs>
        <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#wg)" />
      {/* drifting specks (marine snow) */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = (i * 263 + f * (0.6 + (i % 3) * 0.2)) % 1960 - 20;
        const y = (i * 151 - f * (0.8 + (i % 4) * 0.3) + 4000) % 1100;
        return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#ffffff" opacity={0.12 + (i % 4) * 0.04} />;
      })}
    </>
  );
};

// ---------- Text label with white outline
export const Label: React.FC<{
  x: number; y: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end";
  alpha?: number; stroke?: string;
}> = ({ x, y, text, size = 44, color = C.ink, anchor = "middle", alpha = 1, stroke = C.white }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}
    stroke={stroke} strokeWidth={size / 5} paintOrder="stroke" strokeLinejoin="round" opacity={alpha}>
    {text}
  </text>
);

// Rounded tag (badge)
export const Tag: React.FC<{ x: number; y: number; text: string; alpha?: number; bg?: string; fg?: string; size?: number }> = ({
  x, y, text, alpha = 1, bg = C.amber, fg = C.ink, size = 40,
}) => {
  const w = text.length * size * 0.7 + 50;
  return (
    <g opacity={alpha} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * alpha})`}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.5} rx={size * 0.4} fill={bg} stroke={C.ink} strokeWidth={SW} />
      <text x={0} y={size * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={fg}>{text}</text>
    </g>
  );
};

export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; alpha?: number }> = ({
  x1, y1, x2, y2, color = C.amber, w = 14, alpha = 1,
}) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = w * 2.4;
  const bx = x2 - Math.cos(a) * h, by = y2 - Math.sin(a) * h;
  const px = Math.cos(a + Math.PI / 2) * h * 0.6, py = Math.sin(a + Math.PI / 2) * h * 0.6;
  return (
    <g opacity={alpha}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={C.ink} strokeWidth={w + 8} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={color} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

// ---------- The submarine (side cutaway). Centre at (0,0); about 1100 long, 200 tall.
export type SubProps = {
  tank?: number;      // 0 = tanks full of air, 1 = full of water
  air?: number;       // 0..1 air flow strength in pipes
  t?: number;         // frame, for animation
  flask?: number;     // 0..1 glow on air flasks
  prop?: number;      // propeller speed (0 = stopped)
  rings?: number;     // 0..1 show ring frames
  leak?: number;      // 0..1 leak spray
  vents?: number;     // 0..1 vent puffs
  dots?: number;      // 0..1 crew dots
  silhouette?: boolean;
  tankGlow?: number;  // highlight tanks
  ice?: number;       // 0..1 frost on strainer marker
};

const HULL = "M -540 0 C -540 -70 -470 -100 -380 -100 L 380 -100 C 470 -100 560 -40 580 0 C 560 40 470 100 380 100 L -380 100 C -470 100 -540 70 -540 0 Z";

export const Sub: React.FC<SubProps> = ({
  tank = 0, air = 0, t = 0, flask = 0, prop = 1, rings = 0, leak = 0, vents = 0, dots = 0, silhouette = false, tankGlow = 0, ice = 0,
}) => {
  if (silhouette) {
    return (
      <g>
        <path d={HULL} fill="#0c1a2e" />
        <path d="M -170 -100 L -150 -185 L -30 -185 L -10 -100 Z" fill="#0c1a2e" />
        <path d="M 580 0 L 640 -45 L 640 45 Z" fill="#0c1a2e" />
      </g>
    );
  }
  const lvl = Math.max(0, Math.min(1, tank));
  const tankTop = 92 - 180 * lvl;
  return (
    <g>
      <defs>
        <clipPath id="tankB"><path d="M -540 0 C -540 -70 -470 -100 -380 -100 L -330 -100 L -330 100 L -380 100 C -470 100 -540 70 -540 0 Z" /></clipPath>
        <clipPath id="tankS"><path d="M 330 -100 L 380 -100 C 470 -100 560 -40 580 0 C 560 40 470 100 380 100 L 330 100 Z" /></clipPath>
      </defs>
      {/* sail */}
      <path d="M -170 -100 L -150 -185 L -30 -185 L -10 -100 Z" fill={C.hull} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      <line x1={-120} y1={-185} x2={-120} y2={-225} stroke={C.ink} strokeWidth={6} />
      {/* rudder + propeller */}
      <path d="M 560 -10 L 610 -80 L 640 -80 L 620 -10 Z" fill={C.hullDark} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      <g transform={`translate(600 0) scale(1 ${Math.cos((t * prop * 0.5) % (Math.PI * 2))})`}>
        <ellipse cx={30} cy={-40} rx={14} ry={40} fill={C.amberDark} stroke={C.ink} strokeWidth={4} />
        <ellipse cx={30} cy={40} rx={14} ry={40} fill={C.amberDark} stroke={C.ink} strokeWidth={4} />
      </g>
      <circle cx={630} cy={0} r={14} fill={C.hullDark} stroke={C.ink} strokeWidth={4} />
      {/* outer hull */}
      <path d={HULL} fill={C.hull} stroke={C.ink} strokeWidth={SW} />
      {/* ballast tanks (bow and stern), with water level */}
      {[["tankB", -540, -330], ["tankS", 330, 580]].map(([id, x0, x1]) => (
        <g key={id as string} clipPath={`url(#${id})`}>
          <rect x={x0 as number} y={-100} width={(x1 as number) - (x0 as number)} height={200} fill={C.air} />
          <rect x={x0 as number} y={tankTop} width={(x1 as number) - (x0 as number)} height={200} fill={C.sea} />
          <path d={`M ${x0} ${tankTop} q 20 ${-8 + 4 * Math.sin(t / 5)} 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`} stroke={C.white} strokeWidth={4} fill="none" opacity={lvl > 0.02 && lvl < 0.98 ? 0.8 : 0} />
          <rect x={x0 as number} y={-100} width={(x1 as number) - (x0 as number)} height={200} fill={C.amber} opacity={tankGlow * 0.35} />
        </g>
      ))}
      <line x1={-330} y1={-100} x2={-330} y2={100} stroke={C.ink} strokeWidth={SW} />
      <line x1={330} y1={-100} x2={330} y2={100} stroke={C.ink} strokeWidth={SW} />
      {/* flood openings at the bottom of the tanks */}
      {[-470, -400, 400, 470].map((x) => <rect key={x} x={x - 14} y={92} width={28} height={10} fill={C.ink} />)}
      {/* vents on top */}
      {[-430, 430].map((x) => (
        <g key={x}>
          <rect x={x - 12} y={-110} width={24} height={12} fill={C.ink} />
          {vents > 0 && [0, 1, 2].map((k) => {
            const p = ((t / 20 + k / 3) % 1);
            return <circle key={k} cx={x + Math.sin(p * 6 + k) * 10} cy={-120 - p * 90} r={8 + p * 14} fill={C.air} stroke={C.ink} strokeWidth={3} opacity={vents * (1 - p)} />;
          })}
        </g>
      ))}
      {/* pressure hull interior */}
      <rect x={-330} y={-82} width={660} height={164} rx={20} fill={C.inside} stroke={C.ink} strokeWidth={4} />
      {/* ring frames */}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={i} x1={-300 + i * 60} y1={-82} x2={-300 + i * 60} y2={82} stroke={C.hullDark} strokeWidth={8} opacity={rings} />
      ))}
      {/* compartments */}
      <line x1={-110} y1={-82} x2={-110} y2={82} stroke={C.ink} strokeWidth={4} />
      <line x1={160} y1={-82} x2={160} y2={82} stroke={C.ink} strokeWidth={4} />
      <line x1={-330} y1={0} x2={330} y2={0} stroke={C.ink} strokeWidth={3} opacity={0.5} />
      {/* crew dots */}
      {dots > 0 && Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={-300 + (i % 12) * 52} cy={i < 12 ? -40 : 40} r={9} fill={C.ink} opacity={dots * 0.7} />
      ))}
      {/* air flasks */}
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x={-80 + k * 75} y={18} width={60} height={56} rx={22} fill={C.white} stroke={C.ink} strokeWidth={4} />
          <rect x={-80 + k * 75} y={18} width={60} height={56} rx={22} fill={C.amber} opacity={flask * 0.8} />
        </g>
      ))}
      {/* air pipes to both tanks */}
      <path d="M -50 74 L -50 88 L -360 88 L -360 60" stroke={C.ink} strokeWidth={14} fill="none" strokeLinejoin="round" />
      <path d="M -50 74 L -50 88 L -360 88 L -360 60" stroke={C.white} strokeWidth={7} fill="none" strokeLinejoin="round" />
      <path d="M 100 74 L 100 88 L 360 88 L 360 60" stroke={C.ink} strokeWidth={14} fill="none" strokeLinejoin="round" />
      <path d="M 100 74 L 100 88 L 360 88 L 360 60" stroke={C.white} strokeWidth={7} fill="none" strokeLinejoin="round" />
      {air > 0 && (
        <>
          <path d="M -50 74 L -50 88 L -360 88 L -360 60" stroke={C.amber} strokeWidth={7} fill="none" strokeDasharray="18 22" strokeDashoffset={-t * 6} opacity={air} />
          <path d="M 100 74 L 100 88 L 360 88 L 360 60" stroke={C.amber} strokeWidth={7} fill="none" strokeDasharray="18 22" strokeDashoffset={-t * 6} opacity={air} />
        </>
      )}
      {/* strainer marker on the pipe */}
      <rect x={-232} y={78} width={20} height={20} fill={ice > 0 ? C.frost : C.hullDark} stroke={C.ink} strokeWidth={3} />
      {/* leak */}
      {leak > 0 && (
        <g>
          <circle cx={250} cy={-40} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
          {Array.from({ length: 9 }).map((_, i) => {
            const p = ((t / 10 + i / 9) % 1);
            return <circle key={i} cx={250 - p * 120 + Math.sin(i) * 10} cy={-40 + p * 90 + Math.cos(i * 3) * 18 * p} r={6 + p * 6} fill={C.sea} opacity={leak * (1 - p * 0.6)} />;
          })}
        </g>
      )}
      {/* outline on top */}
      <path d={HULL} fill="none" stroke={C.ink} strokeWidth={SW} />
    </g>
  );
};

// ---------- Depth gauge (dial). v = 0..1 needle
export const Gauge: React.FC<{ x: number; y: number; v: number; r?: number; mark?: number }> = ({ x, y, v, r = 110, mark = 0.7 }) => {
  const ang = (q: number) => -220 + 260 * q;
  const pt = (q: number, rr: number) => {
    const a = (ang(q) * Math.PI) / 180;
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
  };
  const [nx, ny] = pt(v, r * 0.78);
  const [m1x, m1y] = pt(mark, r * 0.95);
  const [m2x, m2y] = pt(mark, r * 0.6);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.paper} stroke={C.ink} strokeWidth={SW + 1} />
      {Array.from({ length: 11 }).map((_, i) => {
        const [ax, ay] = pt(i / 10, r * 0.92);
        const [bx, by] = pt(i / 10, r * 0.8);
        return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={C.ink} strokeWidth={4} />;
      })}
      <line x1={m1x} y1={m1y} x2={m2x} y2={m2y} stroke={C.red} strokeWidth={8} strokeDasharray="6 5" />
      <line x1={x} y1={y} x2={nx} y2={ny} stroke={C.amberDark} strokeWidth={10} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14} fill={C.ink} />
      <Label x={x} y={y + r * 0.55} text="DEPTH" size={26} />
    </g>
  );
};

// ---------- Depth scale (ruler with lines). y0..y1 screen span
export const DepthScale: React.FC<{
  x: number; y0: number; y1: number; test?: number; margin?: number; collapse?: number; testY?: number; collapseY?: number; ticks?: number; classified?: number;
}> = ({ x, y0, y1, test = 0, margin = 0, collapse = 0, testY = 0.45, collapseY = 0.75, ticks = 10, classified = 0 }) => {
  const Y = (q: number) => y0 + (y1 - y0) * q;
  return (
    <g>
      <rect x={x - 30} y={y0} width={60} height={y1 - y0} rx={12} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
      {Array.from({ length: ticks + 1 }).map((_, i) => (
        <line key={i} x1={x - 30} y1={Y(i / ticks)} x2={x + (i % 2 ? 0 : 12)} y2={Y(i / ticks)} stroke={C.ink} strokeWidth={4} />
      ))}
      <g opacity={margin}>
        <defs>
          <pattern id="hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="22" height="22" fill={C.amber} opacity={0.18} />
            <line x1="0" y1="0" x2="0" y2="22" stroke={C.amber} strokeWidth="8" opacity={0.6} />
          </pattern>
        </defs>
        <rect x={x + 40} y={Y(testY)} width={760} height={Y(collapseY) - Y(testY)} fill="url(#hatch)" />
        <Label x={x + 420} y={(Y(testY) + Y(collapseY)) / 2 + 16} text="SAFETY MARGIN" size={44} color={C.amber} stroke={C.ink} />
      </g>
      <g opacity={test}>
        <line x1={x + 30} y1={Y(testY)} x2={x + 800} y2={Y(testY)} stroke={C.amber} strokeWidth={10} />
        <Label x={x + 800} y={Y(testY) - 18} text="TEST DEPTH" anchor="end" size={44} color={C.amber} stroke={C.ink} />
      </g>
      <g opacity={collapse}>
        <line x1={x + 30} y1={Y(collapseY)} x2={x + 800} y2={Y(collapseY)} stroke={C.red} strokeWidth={10} strokeDasharray="30 14" />
        <Label x={x + 800} y={Y(collapseY) + 56} text="COLLAPSE DEPTH" anchor="end" size={44} color={C.red} stroke={C.ink} />
      </g>
      {classified > 0 && (
        <g opacity={classified} transform={`translate(${x} ${(y0 + y1) / 2}) rotate(-14) scale(${1.4 - 0.4 * classified})`}>
          <rect x={-230} y={-60} width={460} height={110} rx={10} fill="none" stroke={C.red} strokeWidth={10} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.red}>CLASSIFIED</text>
        </g>
      )}
    </g>
  );
};

// Small sub icon (for scales/maps)
export const SubIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.hull }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 0 C -60 -14 -48 -18 -36 -18 L 40 -18 C 52 -18 66 -6 68 0 C 66 6 52 18 40 18 L -36 18 C -48 18 -60 14 -60 0 Z" fill={color} stroke={C.ink} strokeWidth={4} />
    <path d="M -20 -18 L -16 -34 L 2 -34 L 6 -18 Z" fill={color} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

// ---------- Ring cross-section. buckle 0..1, flat 0..1 (one side flattened), press 0..1 arrows
export const Ring: React.FC<{ x: number; y: number; r?: number; buckle?: number; flat?: number; press?: number; t?: number }> = ({
  x, y, r = 220, buckle = 0, flat = 0, press = 0, t = 0,
}) => {
  const N = 72;
  const pts: string[] = [];
  const rad = (a: number) => {
    // flatten near angle 0 (right side), buckle = lobes
    const flatK = flat * 0.12 * Math.max(0, Math.cos(a)) ** 6;
    const lobes = buckle * (0.28 * Math.cos(2 * a) + 0.08 * Math.cos(3 * a + 0.5));
    return r * (1 - flatK - Math.max(0, lobes) * 1.2 + Math.min(0, lobes) * 0.4);
  };
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = rad(a);
    pts.push(`${i ? "L" : "M"} ${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`);
  }
  const shell = pts.join(" ") + " Z";
  return (
    <g>
      <path d={shell} fill={C.inside} stroke={C.hullDark} strokeWidth={38} strokeLinejoin="round" />
      <path d={shell} fill="none" stroke={C.ink} strokeWidth={SW} />
      {press > 0 && Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const rr = rad(a);
        const extra = 1 + flat * 0.7 * Math.max(0, Math.cos(a)) ** 6;
        const L = (60 + 20 * Math.sin(t / 6 + i)) * press * extra;
        const col = extra > 1.2 ? C.red : C.amber;
        return (
          <Arrow key={i} x1={x + Math.cos(a) * (rr + 40 + L)} y1={y + Math.sin(a) * (rr + 40 + L)}
            x2={x + Math.cos(a) * (rr + 28)} y2={y + Math.sin(a) * (rr + 28)} color={col} w={10} alpha={press} />
        );
      })}
    </g>
  );
};

// ---------- Strainer close-up inside a pipe (horizontal pipe across the screen)
export const PipeMacro: React.FC<{ t: number; flow: number; ice: number; cold: number; dryer?: number }> = ({ t, flow, ice, cold, dryer = 0 }) => {
  const y = 430;
  const col = (k: number) => {
    const a = [217, 243, 255], b = [120, 200, 255];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
  };
  return (
    <g>
      <rect x={-40} y={y - 160} width={2000} height={320} fill={C.hullDark} stroke={C.ink} strokeWidth={SW} />
      <rect x={-40} y={y - 120} width={2000} height={240} fill="#18304d" />
      {/* air particles */}
      {Array.from({ length: 60 }).map((_, i) => {
        const sp = 4 + (i % 5);
        const before = (i * 97 + t * sp * flow * 3) % 1000;
        const after = (i * 131 + t * sp * flow * 3 * Math.max(0.05, 1 - ice)) % 960;
        const pyy = y - 100 + ((i * 37) % 200);
        return (
          <g key={i}>
            <circle cx={before - 20} cy={pyy} r={6} fill={col(cold)} opacity={flow > 0 ? 0.9 : 0} />
            {i % (ice > 0.8 ? 6 : 1) === 0 && <circle cx={1000 + after} cy={pyy} r={6} fill={col(cold)} opacity={flow > 0 ? 0.9 : 0} />}
          </g>
        );
      })}
      {/* strainer mesh */}
      <g>
        <rect x={960} y={y - 130} width={40} height={260} fill="none" stroke={C.ink} strokeWidth={6} />
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={i} x1={960} y1={y - 120 + i * 20} x2={1000} y2={y - 120 + i * 20} stroke={C.hull} strokeWidth={4} />
        ))}
        <line x1={980} y1={y - 130} x2={980} y2={y + 130} stroke={C.hull} strokeWidth={4} />
        {/* frost crystals */}
        {Array.from({ length: 26 }).map((_, i) => {
          const show = ice * 26 > i ? 1 : 0;
          const cy = y - 120 + ((i * 53) % 240);
          const cx = 950 + ((i * 29) % 60);
          return (
            <g key={i} opacity={show} transform={`translate(${cx} ${cy}) rotate(${i * 37})`}>
              {[0, 60, 120].map((a) => (
                <line key={a} x1={-14} y1={0} x2={14} y2={0} stroke={C.frost} strokeWidth={5} transform={`rotate(${a})`} strokeLinecap="round" />
              ))}
            </g>
          );
        })}
        <rect x={955} y={y - 130} width={50} height={260} fill={C.frost} opacity={Math.max(0, ice - 0.6) * 2} />
      </g>
      {dryer > 0 && (
        <g opacity={dryer}>
          <rect x={300} y={y - 260} width={260} height={110} rx={16} fill={C.amber} stroke={C.ink} strokeWidth={SW} />
          <text x={430} y={y - 192} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.ink}>AIR DRYER</text>
        </g>
      )}
    </g>
  );
};

// ---------- Cartoon car (side view), w ~ 220
export const Car: React.FC<{ x: number; y: number; color: string; s?: number }> = ({ x, y, color, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -110 0 L -110 -40 L -60 -44 L -30 -80 L 50 -80 L 80 -44 L 110 -40 L 110 0 Z" fill={color} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -22 -72 L 0 -72 L 0 -46 L -48 -46 Z M 12 -72 L 44 -72 L 66 -46 L 12 -46 Z" fill={C.air} stroke={C.ink} strokeWidth={3} />
    <circle cx={-60} cy={0} r={22} fill={C.ink} />
    <circle cx={60} cy={0} r={22} fill={C.ink} />
    <circle cx={-60} cy={0} r={8} fill={C.paper} />
    <circle cx={60} cy={0} r={8} fill={C.paper} />
  </g>
);

// ---------- Paper card (title / checklist)
export const Card: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; alpha?: number; rot?: number; fill?: string }> = ({
  x, y, w, h, children, alpha = 1, rot = 0, fill = C.paper,
}) => (
  <g opacity={alpha} transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} rx={24} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill={fill} stroke={C.ink} strokeWidth={SW} />
    {children}
  </g>
);

export const Tick: React.FC<{ x: number; y: number; on: number; text: string; size?: number }> = ({ x, y, on, text, size = 50 }) => (
  <g>
    <rect x={x} y={y - size * 0.8} width={size} height={size} rx={8} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <path d={`M ${x + 10} ${y - size * 0.35} L ${x + size * 0.42} ${y} L ${x + size + 14} ${y - size * 1.05}`} stroke={C.amberDark} strokeWidth={10} fill="none"
      strokeLinecap="round" strokeLinejoin="round" strokeDasharray={200} strokeDashoffset={200 * (1 - on)} />
    <text x={x + size + 30} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={C.ink} opacity={0.35 + 0.65 * on}>{text}</text>
  </g>
);

export const Stamp: React.FC<{ x: number; y: number; text: string; on: number; color?: string; size?: number }> = ({ x, y, text, on, color = C.red, size = 64 }) => {
  const w = text.length * size * 0.62 + 60;
  return (
    <g opacity={on} transform={`translate(${x} ${y}) rotate(-10) scale(${2 - on})`}>
      <rect x={-w / 2} y={-size} width={w} height={size * 1.5} rx={12} fill="none" stroke={color} strokeWidth={10} />
      <text x={0} y={size * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};
