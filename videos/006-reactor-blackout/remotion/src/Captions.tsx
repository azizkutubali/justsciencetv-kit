import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import spec from "./scenes.json";

type W = { word: string; start: number; end: number; bold: boolean };
type Page = { start: number; end: number; words: W[] };

const FONT = "Fira Sans, DejaVu Sans, sans-serif";

const buildPages = (): Page[] => {
  const all: W[] = spec.scenes.flatMap((s) => s.captions as W[]);
  const pages: Page[] = [];
  let cur: W[] = [];
  let chars = 0;
  const flush = () => {
    if (cur.length) {
      pages.push({ start: cur[0].start, end: cur[cur.length - 1].end, words: cur });
      cur = [];
      chars = 0;
    }
  };
  for (const w of all) {
    cur.push(w);
    chars += w.word.length + 1;
    const stop = /[.?!]$/.test(w.word) || cur.length >= 4 || chars > 22;
    if (stop) flush();
  }
  flush();
  return pages.map((p, i) => ({
    ...p,
    end: i + 1 < pages.length ? pages[i + 1].start : p.end + 0.4,
  }));
};

const PAGES = buildPages();

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const page = PAGES.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 150,
        height: 430,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 92,
        lineHeight: 1.12,
      }}
    >
      <div>
        {page.words.map((w, i) => {
          const o = interpolate(t, [w.start, w.start + 0.1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <span
              key={i}
              style={{
                opacity: o,
                color: w.bold ? "#ff9e2c" : "#fff7e6",
                fontWeight: 900,
                textShadow:
                  "0 5px 0 #04110f, 0 0 16px rgba(4,17,15,0.95), 0 0 34px rgba(4,17,15,0.9)",
                marginRight: 22,
                display: "inline-block",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
