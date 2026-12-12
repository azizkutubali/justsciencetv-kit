// Clone-style captions: a short phrase at a time (up to 6 words) near the top, the spoken word boxed in blue.
import React from "react";
import { SC, Cap } from "./state";

const FONT = "Fira Sans, DejaVu Sans, sans-serif";
type Page = { start: number; end: number; words: Cap[] };

const buildPages = (): Page[] => {
  const all: Cap[] = SC.flatMap((s) => s.captions as Cap[]);
  const pages: Page[] = [];
  let cur: Cap[] = [], chars = 0;
  const flush = () => { if (cur.length) { pages.push({ start: cur[0].start, end: cur[cur.length - 1].end, words: cur }); cur = []; chars = 0; } };
  for (const w of all) {
    cur.push(w); chars += w.word.length + 1;
    if (/[.?!,]$/.test(w.word) || cur.length >= 5 || chars > 24) flush();
  }
  flush();
  return pages.map((p, i) => ({ ...p, end: i + 1 < pages.length ? pages[i + 1].start : p.end + 0.4 }));
};
const PAGES = buildPages();

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const page = PAGES.find((p) => t >= p.start - 0.04 && t < p.end);
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 150, height: 240, display: "flex", justifyContent: "center", alignItems: "flex-start", textAlign: "center", fontFamily: FONT, fontSize: 84, lineHeight: 1.2 }}>
      <div>
        {page.words.map((w, i) => {
          const nxt = page.words[i + 1]?.start ?? w.end + 0.2;
          const on = t >= w.start - 0.02 && t < nxt - 0.02;
          return (
            <span key={i} style={{
              display: "inline-block", margin: "0 6px", padding: "0 14px", borderRadius: 14, opacity: 1,
              color: "#111418", fontWeight: on || w.bold ? 900 : 700,
              background: on ? "#FFD84A" : "transparent", border: on ? "5px solid #111418" : "5px solid transparent",
              WebkitTextStroke: on ? "0px" : "9px #fff", paintOrder: "stroke fill",
            }}>{w.word}</span>
          );
        })}
      </div>
    </div>
  );
};
