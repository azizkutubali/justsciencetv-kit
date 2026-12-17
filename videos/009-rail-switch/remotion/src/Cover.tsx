// Cover card (D5 two-band, D6 0.5 s): the glowing switch points, problem label on top, answer lower down.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import * as A from "./art";

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("cover.png")} style={{ width: 1080, height: 1920 }} />
  </AbsoluteFill>
);

// Caption-free picture for tools/make_cover.py (Gate 6).
export const CoverArt: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(540 960) scale(1.45) translate(-540 -1000)">
        <A.TopFork t={0.2} s={1} hl="blades" machine />
      </g>
    </svg>
  </AbsoluteFill>
);
