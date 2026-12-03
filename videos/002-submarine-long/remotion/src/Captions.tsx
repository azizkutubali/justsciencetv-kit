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
    const stop = /[.?!]$/.test(w.word) || cur.length >= 9 || chars > 48;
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
        // 16:9 long-form: captions in the lower part, above YouTube's progress bar.
        left: 200,
        right: 200,
        bottom: 110,
        height: 200,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 64,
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
                color: w.bold ? "#ffb020" : "#ffffff",
                fontWeight: w.bold ? 900 : 600,
                textShadow:
                  "0 0 8px rgba(2,8,20,0.95), 0 0 18px rgba(2,8,20,0.9), 0 3px 0 #020814",
                marginRight: 16,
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
