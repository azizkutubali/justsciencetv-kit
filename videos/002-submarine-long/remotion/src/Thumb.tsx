// Thumbnail background (caption-free): sub on the right half sinking past the collapse line, frost on the air line.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C } from "./theme";
import { Cam, Frame, Sub, Water } from "./Parts";

export const Thumb: React.FC = () => (
  <AbsoluteFill>
    <Frame>
      <Water depth={0.8} f={0} />
      <line x1={0} y1={760} x2={1920} y2={760} stroke={C.red} strokeWidth={14} strokeDasharray="44 20" />
      <Cam x={-560} y={-60} z={0.78} rot={0}>
        <g transform="rotate(12)">
          <Sub t={4} tank={0.9} air={0.15} ice={1} prop={0} />
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={i} transform={`translate(${-262 + (i % 5) * 26} ${74 + Math.floor(i / 5) * 30}) rotate(${i * 30}) scale(2.2)`}>
              {[0, 60, 120].map((a) => <line key={a} x1={-12} y1={0} x2={12} y2={0} stroke={C.frost} strokeWidth={5} transform={`rotate(${a})`} />)}
            </g>
          ))}
        </g>
      </Cam>
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={1380 + (i * 53) % 400} cy={60 + (i * 97) % 200} r={8 + (i % 4) * 5} fill={C.air} stroke={C.ink} strokeWidth={3} opacity={0.7} />
      ))}
    </Frame>
  </AbsoluteFill>
);
