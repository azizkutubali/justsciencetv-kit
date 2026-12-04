// Cover art for the 002 Short: one big subject (the sub sinking past the test-depth line, frost on its air bottles).
// Text is added afterwards by tools/make_cover.py, so keep the top ~45% free.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Sub } from "./Cutaway";

export const CoverArt: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #0c2340 0%, #040b1a 100%)" }}>
    <svg width={1080} height={1920}>
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={600 + ((i * 97) % 300)} cy={860 + ((i * 61) % 180)} r={10 + (i % 4) * 7} fill="#8fd8f0" opacity={0.5} />
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <rect key={"d" + i} x={i * 64} y={1250} width={40} height={12} fill="#ff4d4d" />
      ))}
      <Sub x={560} y={1170} s={1.5} tilt={14} air />
      {/* frost on the air bottles */}
      <g transform="translate(560,1170) rotate(14) scale(1.5) translate(-300,-80)">
        {Array.from({ length: 9 }, (_, i) => {
          const x = 225 + (i % 5) * 38, y = 78 + Math.floor(i / 5) * 34, r = 13;
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              {[0, 60, 120].map((a) => <line key={a} x1={-r} y1={0} x2={r} y2={0} stroke="#ffffff" strokeWidth={4} transform={`rotate(${a})`} />)}
            </g>
          );
        })}
      </g>
    </svg>
  </AbsoluteFill>
);
