// NEW drawings for video 003 (time mirror). House look: flat cartoon shapes, ink outlines, real camera moves.
import React from "react";
import { C, FONT, SW } from "./theme";

// ---------- Camera: world point (x, y) at screen centre, zoom z
export const Cam: React.FC<{ x?: number; y?: number; z?: number; rot?: number; children: React.ReactNode }> = ({
  x = 960, y = 540, z = 1, rot = 0, children,
}) => <g transform={`translate(960 540) rotate(${rot}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;

export const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="7" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <radialGradient id="flash">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.4" stopColor="#fff" stopOpacity="0.7" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.bg2} />
        <stop offset="1" stopColor={C.bg} />
      </linearGradient>
    </defs>
    {children}
  </svg>
);

// ---------- Background: charcoal with faint drifting dots
export const Bg: React.FC<{ f: number; tint?: string }> = ({ f, tint }) => (
  <>
    <rect x={-2000} y={-2000} width={6000} height={5000} fill="url(#bgg)" />
    {tint && <rect x={-2000} y={-2000} width={6000} height={5000} fill={tint} opacity={0.12} />}
    {Array.from({ length: 50 }).map((_, i) => {
      const x = ((i * 397 + f * (0.3 + (i % 3) * 0.15)) % 2400) - 240;
      const y = (i * 173) % 1100;
      return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill={C.violetSoft} opacity={0.08 + (i % 4) * 0.03} />;
    })}
  </>
);

// ---------- A light wave: sine line from x0 to x1. Optional packet envelope centred at cx with half-width w.
export const Wave: React.FC<{
  x0: number; x1: number; y: number; amp?: number; len?: number; phase?: number; color?: string;
  cx?: number; w?: number; width?: number; flip?: boolean; alpha?: number;
}> = ({ x0, x1, y, amp = 50, len = 120, phase = 0, color = C.violet, cx, w, width = 9, flip = false, alpha = 1 }) => {
  if (x1 <= x0) return null;
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 4) {
    let env = 1;
    if (cx !== undefined && w !== undefined) env = Math.exp(-Math.pow((x - cx) / w, 2));
    const v = Math.sin(((x - x0) / len) * Math.PI * 2 - phase) * amp * env * (flip ? -1 : 1);
    pts.push(`${x.toFixed(1)},${(y + v).toFixed(1)}`);
  }
  return (
    <g opacity={alpha}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width * 2.2} strokeLinecap="round" strokeLinejoin="round" opacity={0.25} filter="url(#glow)" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// Packet travelling: centre cx, width w (visible part cx-2.2w..cx+2.2w)
export const Packet: React.FC<{ cx: number; y: number; w?: number; amp?: number; len?: number; phase?: number; color?: string; flip?: boolean; alpha?: number; width?: number }> = ({
  cx, y, w = 170, amp = 55, len = 110, phase = 0, color = C.violet, flip, alpha = 1, width,
}) => <Wave x0={cx - w * 2.2} x1={cx + w * 2.2} y={y} amp={amp} len={len} phase={phase} color={color} cx={cx} w={w} flip={flip} alpha={alpha} width={width} />;

// Direction arrow head
export const Arrow: React.FC<{ x: number; y: number; dir: 1 | -1; color?: string; s?: number; alpha?: number }> = ({ x, y, dir, color = C.white, s = 1, alpha = 1 }) => (
  <path d={`M ${x} ${y} l ${-dir * 34 * s} ${-22 * s} l 0 ${44 * s} z`} fill={color} opacity={alpha} />
);

// ---------- The film: glassy slab (seen from the side as a wide pane)
export const Film: React.FC<{ x: number; y: number; w: number; h: number; on?: number; dots?: number; f?: number }> = ({ x, y, w, h, on = 0, dots = 0, f = 0 }) => {
  const fill = on > 0.5 ? C.lime : C.glass;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={C.glass} opacity={0.18} stroke={C.glass} strokeWidth={4} />
      <rect x={x} y={y} width={w} height={h} rx={14} fill={C.lime} opacity={0.28 * on} />
      <rect x={x + 10} y={y + 10} width={w * 0.06} height={h - 20} rx={6} fill="#fff" opacity={0.25} />
      {dots > 0 && Array.from({ length: 40 }).map((_, i) => {
        const px = x + 20 + ((i * 97) % (w - 40));
        const py = y + 20 + ((i * 61) % (h - 40));
        const j = dots * 10;
        return <circle key={i} cx={px + Math.sin(f * 0.9 + i) * j} cy={py + Math.cos(f * 0.8 + i * 2) * j} r={5} fill={fill} opacity={0.5 + 0.5 * dots} />;
      })}
    </g>
  );
};

export const Flash: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) =>
  a <= 0 ? null : <circle cx={x} cy={y} r={r} fill="url(#flash)" opacity={a} />;

// ---------- Text
export const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; alpha?: number }> = ({
  x, y, text, size = 48, color = C.white, anchor = "middle", alpha = 1,
}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}
    stroke={C.ink} strokeWidth={size / 5} paintOrder="stroke" strokeLinejoin="round" opacity={alpha}>{text}</text>
);

export const Tag: React.FC<{ x: number; y: number; text: string; alpha?: number; bg?: string; fg?: string; size?: number }> = ({
  x, y, text, alpha = 1, bg = C.lime, fg = C.ink, size = 40,
}) => {
  if (alpha <= 0) return null;
  const w = text.length * size * 0.7 + size * 1.3;
  const h = size * 1.6;
  return (
    <g opacity={alpha} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * alpha})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={C.ink} strokeWidth={SW} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={fg}>{text}</text>
    </g>
  );
};

// ---------- Clock icon (hand angle in degrees)
export const Clock: React.FC<{ x: number; y: number; r?: number; a: number; alpha?: number }> = ({ x, y, r = 60, a, alpha = 1 }) => (
  <g opacity={alpha} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r * 0.8} x2={0} y2={-r * 0.68} stroke={C.ink} strokeWidth={4} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={C.violet} strokeWidth={7} strokeLinecap="round" transform={`rotate(${a})`} />
    <circle r={7} fill={C.ink} />
  </g>
);

// ---------- Door (num 1..3); open 0..1; mark: "", "x", "half", "tick"
export const Door: React.FC<{ x: number; y: number; num: number; open?: number; mark?: string; glow?: number }> = ({ x, y, num, open = 0, mark = "", glow = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {glow > 0 && <rect x={-150} y={-260} width={300} height={500} rx={30} fill={C.lime} opacity={0.25 * glow} filter="url(#glow)" />}
    <rect x={-120} y={-230} width={240} height={440} rx={16} fill="#000" stroke={C.ink} strokeWidth={SW} />
    <rect x={-110} y={-220} width={220} height={420} fill={C.violet} opacity={0.35 * open} />
    <g transform={`translate(-120 0) scale(${1 - 0.85 * open} 1) translate(120 0)`}>
      <rect x={-120} y={-230} width={240} height={440} rx={16} fill="#6b5fa8" stroke={C.ink} strokeWidth={SW} />
      <circle cx={80} cy={0} r={14} fill={C.lime} stroke={C.ink} strokeWidth={4} />
      <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.paper} stroke={C.ink} strokeWidth={8} paintOrder="stroke">{num}</text>
    </g>
    {mark === "x" && <g stroke={C.red} strokeWidth={26} strokeLinecap="round"><line x1={-90} y1={-90} x2={90} y2={90} /><line x1={90} y1={-90} x2={-90} y2={90} /></g>}
    {mark === "half" && <g strokeWidth={22} strokeLinecap="round" fill="none"><path d="M -90 0 L -40 50 L 20 -40" stroke={C.lime} /><line x1={30} y1={-60} x2={100} y2={50} stroke={C.red} /></g>}
    {mark === "tick" && <path d="M -90 0 L -30 70 L 100 -100" stroke={C.lime} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
  </g>
);

// ---------- Lab boxes
export const Box: React.FC<{ x: number; y: number; w?: number; h?: number; label: string; light?: number; color?: string }> = ({ x, y, w = 220, h = 140, label, light = 0, color = C.violet }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#3a3d4d" stroke={C.ink} strokeWidth={SW} />
    <circle cx={w / 2 - 30} cy={-h / 2 + 30} r={14} fill={light > 0 ? color : "#555"} opacity={0.4 + 0.6 * light} filter={light > 0 ? "url(#glow)" : undefined} />
    <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={C.paper}>{label}</text>
  </g>
);

// ---------- Car (side view), facing right; driving backwards = moving left
export const Car: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -170 0 L -170 -60 L -90 -70 L -50 -125 L 70 -125 L 120 -70 L 170 -60 L 170 0 Z" fill={C.violet} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -40 -112 L 60 -112 L 95 -72 L -70 -72 Z" fill={C.glass} stroke={C.ink} strokeWidth={4} />
    {[-100, 100].map((wx) => (<g key={wx}><circle cx={wx} cy={0} r={40} fill={C.ink} /><circle cx={wx} cy={0} r={16} fill={C.grey} /></g>))}
  </g>
);

// ---------- Bathroom mirror
export const Mirror: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 420 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-40} y={-h / 2} width={80} height={h} rx={30} fill={C.wood} stroke={C.ink} strokeWidth={SW} />
    <rect x={-24} y={-h / 2 + 18} width={48} height={h - 36} rx={18} fill="#cfe9f5" />
    <line x1={-10} y1={-h / 2 + 50} x2={-10} y2={-h / 2 + 140} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
  </g>
);

// ---------- Simple fan in the stands; up 0..1
export const Fan: React.FC<{ x: number; y: number; up: number; color: string }> = ({ x, y, up, color }) => (
  <g transform={`translate(${x} ${y - up * 60})`}>
    <rect x={-26} y={-10} width={52} height={70} rx={20} fill={color} stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-34} r={24} fill={C.paper} stroke={C.ink} strokeWidth={4} />
    {up > 0.3 && <g stroke={C.ink} strokeWidth={8} strokeLinecap="round"><line x1={-22} y1={0} x2={-40} y2={-60 * up} /><line x1={22} y1={0} x2={40} y2={-60 * up} /></g>}
  </g>
);

// ---------- Newspaper
export const Paper: React.FC<{ x: number; y: number; head: string; rot?: number; s?: number; stamp?: string; stampA?: number }> = ({ x, y, head, rot = 0, s = 1, stamp, stampA = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-420} y={-280} width={840} height={560} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
    <text x={0} y={-215} textAnchor="middle" fontFamily="DejaVu Serif, serif" fontWeight={900} fontSize={44} fill={C.ink}>THE DAILY WAVE</text>
    <line x1={-390} y1={-190} x2={390} y2={-190} stroke={C.ink} strokeWidth={4} />
    <text x={0} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.ink}>{head}</text>
    {Array.from({ length: 6 }).map((_, i) => (<rect key={i} x={-390 + (i % 2) * 400} y={-40 + Math.floor(i / 2) * 90} width={370} height={22} fill={C.grey} opacity={0.5} />))}
    {stamp && stampA > 0 && (
      <g opacity={stampA} transform={`rotate(-8) scale(${1.4 - 0.4 * stampA})`}>
        <rect x={-380} y={-70} width={760} height={140} rx={12} fill={C.lime} stroke={C.ink} strokeWidth={8} />
        <text x={0} y={25} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.ink}>{stamp}</text>
      </g>
    )}
  </g>
);

// ---------- Magnifying glass
export const Magnifier: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1={60} y1={60} x2={150} y2={150} stroke={C.wood} strokeWidth={30} strokeLinecap="round" />
    <circle r={90} fill={C.glass} opacity={0.25} stroke={C.paper} strokeWidth={18} />
  </g>
);

// ---------- Lock box ("CLUE")
export const ClueBox: React.FC<{ x: number; y: number; open: number }> = ({ x, y, open }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M -40 -60 L -40 -100 A 40 40 0 0 1 40 -100 L 40 ${-60 - 40 * open}`} fill="none" stroke={C.grey} strokeWidth={16} />
    <rect x={-110} y={-60} width={220} height={150} rx={16} fill={open > 0.5 ? C.lime : C.violet} stroke={C.ink} strokeWidth={SW} />
    <text x={0} y={35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.ink}>CLUE</text>
  </g>
);
