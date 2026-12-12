// Thumbnail / cover card (D5, D6): things people recognise at a glance, in natural colours.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Label } from "./art";

const INK = "#0c1116";
const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const };

const Tower: React.FC<{ x: number; y: number; s: number; h?: number }> = ({ x, y, s, h = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * h})`}>
    {[[0, -650, 110], [70, -760, 140], [20, -900, 165], [120, -1010, 150], [-50, -790, 100]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#dfe4e8" : "#f4f6f7"} />
    ))}
    <path d="M-220 0 C-130 -230 -105 -420 -145 -610 L145 -610 C105 -420 130 -230 220 0 Z" fill="url(#concrete)" {...S} />
    <ellipse cx={0} cy={-610} rx={145} ry={28} fill="#5d646b" {...S} />
  </g>
);

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#071a24" />
          <stop offset="0.62" stopColor="#1d4a5c" />
          <stop offset="0.78" stopColor="#d9743a" />
        </linearGradient>
        <linearGradient id="concrete" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d3d6d6" />
          <stop offset="0.55" stopColor="#a9adaf" />
          <stop offset="1" stopColor="#6f757a" />
        </linearGradient>
        <radialGradient id="hot">
          <stop offset="0" stopColor="#fff2b8" />
          <stop offset="0.35" stopColor="#ff8a1e" />
          <stop offset="0.7" stopColor="#e8281c" stopOpacity="0.8" />
          <stop offset="1" stopColor="#e8281c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sky)" />
      <Tower x={205} y={1930} s={0.98} h={1.45} />
      <Tower x={890} y={1930} s={0.9} h={1.45} />
      {/* reactor dome, cut open to show the glowing core */}
      <path d="M330 1940 V1330 A215 250 0 0 1 760 1330 V1940 Z" fill="url(#concrete)" {...S} />
      <path d="M390 1940 V1370 A155 180 0 0 1 700 1370 V1940 Z" fill="#20262c" {...S} />
      <circle cx={545} cy={1550} r={260} fill="url(#hot)" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={433 + i * 49} y={1420} width={28} height={300} rx={13} fill="#ffd27a" {...S} strokeWidth={6} />)}
      {/* radiation sign */}
      <g transform="translate(545 1100)">
        <circle r={105} fill="#ffd400" {...S} />
        {[0, 120, 240].map((a) => <path key={a} d="M-22 -36 L-44 -76 A88 88 0 0 1 44 -76 L22 -36 A42 42 0 0 0 -22 -36 Z" fill={INK} transform={`rotate(${a})`} />)}
        <circle r={24} fill={INK} />
      </g>
      <Label x={540} y={505} text="STILL TOO" size={150} color="#ffffff" />
      <Label x={540} y={780} text="HOT" size={300} color="#ff8a1e" />
    </svg>
  </AbsoluteFill>
);
