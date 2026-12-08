import { sealVisualTrack } from "@hypit/composition";
import type { VisualElement } from "@hypit/composition";
import { htmlVisual } from "@hypit/html-program";
import type { FontStackRef } from "@hypit/media";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import { assertTemporalWindowFor } from "@hypit/temporal";
import type { TemporalInstant, TemporalWindow } from "@hypit/temporal";

/** Every element the Reel accepts, with the attributes that make one reel differ from the next. */
export const itemFields = {
  Shot: { summary: "One picture. Lasts until the next Shot. look = statement | diagram | split | host.",
    required: ["look"], optional: ["tone", "heading", "sub", "left", "right", "slot"] },
  Caption: { summary: "One spoken phrase (2-4 words). Lasts until the next Caption; no text clears.", required: [], optional: ["text"] },
  Tag: { summary: "Top-left place/date tag with an optional badge. Lasts until the next Tag; no text clears.", required: [], optional: ["text", "badge"] },
  Count: { summary: "Top counter: value of total icons filled. Each Count updates it.", required: ["value", "of"], optional: ["label"] },
  Measure: { summary: "Dashed measurement line drawn on the current Shot. x, from, to in % of the canvas.", required: ["label"], optional: ["x", "from", "to"] },
  Mark: { summary: "Highlight ring on the current Shot (style=focus) or a warning cross (style=danger). x, y in %; size in px.", required: [], optional: ["x", "y", "size", "label", "style"] },
  Title: { summary: "Yellow payoff title at the top. Lasts until the next Title or the End.", required: ["text"], optional: [] },
  End: { summary: "End card with a ring wipe. Lasts to the end of the reel.", required: ["text"], optional: ["handle"] },
} as const satisfies Record<string, { summary: string; required: readonly string[]; optional: readonly string[] }>;
export type ItemKind = keyof typeof itemFields;
export type ReelItem = { id: string; kind: ItemKind; data: Record<string, string>; at: TemporalInstant };
export type ReelOptions = { id: string };

const tones: Record<string, { bg: string; fg: string; line: string }> = {
  paper: { bg: "#F3F1EA", fg: "#161616", line: "rgba(22,22,22,.07)" },
  ink: { bg: "#161616", fg: "#F3F1EA", line: "rgba(243,241,234,.07)" },
  blue: { bg: "#0078BF", fg: "#F3F1EA", line: "rgba(243,241,234,.10)" },
  mint: { bg: "#00A98F", fg: "#161616", line: "rgba(22,22,22,.08)" },
  yellow: { bg: "#FFE14D", fg: "#161616", line: "rgba(22,22,22,.08)" },
};

export function renderReel(timeline: Timeline, within: SpatialFrame, window: TemporalWindow,
  font: FontStackRef, input: readonly ReelItem[], options: ReelOptions) {
  assertTemporalWindowFor(window, { subjectId: options.id, timeline });
  const start = window.span.startFrame, total = window.span.endFrameExclusive - start;
  const items = input.map((item, index) => ({ ...item, index, frame: item.at.frame - start }));
  for (const item of items) if (item.frame < 0 || item.frame >= total) throw new Error(`Reel item ${item.id} is outside the reel's window.`);
  items.sort((a, b) => a.frame - b.frame || a.index - b.index);
  const nextOf = (from: number, kinds: ItemKind[]) => items.find(other => other.frame > from && kinds.includes(other.kind))?.frame ?? total;
  const endOf = (item: (typeof items)[number]) => {
    switch (item.kind) {
      case "Shot": return nextOf(item.frame, ["Shot", "End"]);
      case "Measure": case "Mark": return nextOf(item.frame, ["Shot", "End"]);
      case "Caption": return nextOf(item.frame, ["Caption", "End"]);
      case "Tag": return nextOf(item.frame, ["Tag", "End"]);
      case "Count": return nextOf(item.frame, ["Count", "End"]);
      case "Title": return nextOf(item.frame, ["Title", "End"]);
      case "End": return total;
    }
  };
  let order = 0;
  const children: VisualElement[] = [];
  const slot = (item: (typeof items)[number], field: string, size: number, color: string) => {
    const content = item.data[field];
    if (!content) return "";
    const id = `t${item.index}-${field}`;
    children.push({ id, kind: "text", parent: "reel", order: ++order, text: content, fonts: font.faces,
      style: [{ name: "font-size", value: `${size}px` }, { name: "line-height", value: 1.08 }, { name: "color", value: color }] });
    return `{{${id}}}`;
  };
  const num = (item: (typeof items)[number], field: string, fallback: number) => {
    const raw = item.data[field]; if (raw === undefined) return fallback;
    const n = Number(raw); if (!Number.isFinite(n)) throw new Error(`${item.kind} ${item.id}: ${field} must be a number.`); return n;
  };
  const html: string[] = [];
  for (const item of items) {
    const d = item.data, attr = `data-i="${item.index}" class="item ${item.kind.toLowerCase()}`;
    if (item.kind === "Shot") {
      const tone = tones[d.tone ?? "paper"]; if (!tone) throw new Error(`Shot ${item.id}: tone must be ${Object.keys(tones).join(", ")}.`);
      const look = d.look;
      const body = look === "statement" ? `<div class="big">${slot(item, "heading", 200, tone.fg)}</div><div class="sub">${slot(item, "sub", 54, tone.fg)}</div>`
        : look === "diagram" ? `<div class="subject" style="border-color:${tone.fg}">${slot(item, "heading", 76, tone.fg)}</div><div class="caption-under">${slot(item, "sub", 44, tone.fg)}</div>`
        : look === "split" ? `<div class="head">${slot(item, "heading", 64, tone.fg)}</div><div class="cols"><div class="col a">${slot(item, "left", 84, "#161616")}</div><div class="vs"></div><div class="col b">${slot(item, "right", 84, "#F3F1EA")}</div></div><div class="sub">${slot(item, "sub", 44, tone.fg)}</div>`
        : look === "host" ? `<div class="hostslot"><div class="hosttag">${slot({ ...item, data: { ...item.data, hosttag: "HOST SLOT" } }, "hosttag", 40, "#161616")}</div><div class="hostnote">${slot(item, "slot", 34, "#161616") || ""}</div></div><div class="lower">${slot(item, "heading", 58, "#161616")}</div>`
        : (() => { throw new Error(`Shot ${item.id}: look must be statement, diagram, split or host.`); })();
      html.push(`<section ${attr} look-${look}" style="--bg:${tone.bg};--fg:${tone.fg};--line:${tone.line}"><div class="move">${body}</div></section>`);
    } else if (item.kind === "Caption") {
      const t = slot(item, "text", 76, "#161616");
      html.push(`<div ${attr}">${t ? `<span>${t}</span>` : ""}</div>`);
    } else if (item.kind === "Tag") {
      const t = slot(item, "text", 30, "#F3F1EA"), b = slot(item, "badge", 26, "#161616");
      html.push(`<div ${attr}">${b ? `<span class="badge">${b}</span>` : ""}${t ? `<span class="where"><i></i>${t}</span>` : ""}</div>`);
    } else if (item.kind === "Count") {
      const value = num(item, "value", 0), of = num(item, "of", 10);
      if (!Number.isInteger(of) || of < 1 || of > 20 || value < 0 || value > of) throw new Error(`Count ${item.id}: needs 0 <= value <= of <= 20.`);
      html.push(`<div ${attr}" data-value="${value}"><div class="people">${Array.from({ length: of }, (_, i) => `<b class="${i < value ? "on" : ""}"><u></u></b>`).join("")}</div><div class="clabel">${slot(item, "label", 28, "#F3F1EA")}</div></div>`);
    } else if (item.kind === "Measure") {
      const x = num(item, "x", 70), from = num(item, "from", 30), to = num(item, "to", 55);
      html.push(`<div ${attr}${x > 60 ? " flip" : ""}" style="left:${x}%;top:${Math.min(from, to)}%;height:${Math.abs(to - from)}%"><div class="dash"></div><div class="mlabel">${slot(item, "label", 48, "#161616")}</div></div>`);
    } else if (item.kind === "Mark") {
      const x = num(item, "x", 50), y = num(item, "y", 45), size = num(item, "size", 300), style = d.style ?? "focus";
      if (style !== "focus" && style !== "danger") throw new Error(`Mark ${item.id}: style must be focus or danger.`);
      html.push(`<div ${attr} ${style}" style="left:${x}%;top:${y}%;width:${size}px;height:${size}px"><div class="ring"></div><div class="klabel">${slot(item, "label", 36, "#F3F1EA")}</div></div>`);
    } else if (item.kind === "Title") {
      html.push(`<div ${attr}"><span>${slot(item, "text", 64, "#FFE14D")}</span></div>`);
    } else {
      html.push(`<div ${attr}"><div class="disc"></div><div class="endtext">${slot(item, "text", 92, "#F3F1EA")}</div><div class="handle">${slot(item, "handle", 38, "#FFE14D")}</div></div>`);
    }
  }
  const program = htmlVisual({
    html: html.join(""),
    css: `:scope{background:transparent;overflow:hidden;font-weight:800;letter-spacing:-.01em}
      .item{position:absolute;display:none}
      .shot{inset:0;background:var(--bg);background-image:linear-gradient(var(--line) 2px,transparent 2px),linear-gradient(90deg,var(--line) 2px,transparent 2px);background-size:90px 90px;overflow:hidden}
      .move{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px;transform-origin:50% 45%}
      .look-statement .big{text-transform:uppercase;letter-spacing:-.04em}.look-statement .sub{margin-top:30px;max-width:860px;opacity:.85}
      .subject{border:8px solid;border-radius:36px;padding:60px 70px;background:rgba(255,255,255,.35);box-shadow:16px 16px 0 #161616;margin-top:-120px}
      .caption-under{margin-top:48px;opacity:.75;max-width:800px}
      .look-split .head{margin-top:-260px;margin-bottom:60px;text-transform:uppercase}
      .cols{display:flex;align-items:center;gap:30px}.col{padding:40px 34px;border-radius:30px;max-width:420px;border:6px solid #161616}
      .col.a{background:#FFE14D}.col.b{background:#0078BF}.vs{width:40px;height:8px;background:var(--fg);border-radius:4px}.look-split .sub{margin-top:50px}
      .look-host{background:transparent!important}
      .look-host .move{justify-content:flex-start}
      .hostslot{position:absolute;left:50px;right:50px;top:330px;height:1040px;border:8px dashed #FFE14D;border-radius:40px;box-shadow:0 0 0 2000px var(--bg)}
      .hosttag{position:absolute;left:30px;top:30px;background:#FFE14D;color:#161616;font-size:40px;padding:10px 22px;border-radius:14px}
      .hostnote{position:absolute;left:30px;right:30px;bottom:30px;text-align:left;background:rgba(243,241,234,.9);padding:16px 20px;border-radius:14px}
      .hostnote:empty{display:none}
      .lower{position:absolute;left:50px;top:1400px;background:#FFE14D;padding:18px 30px;border-radius:16px;box-shadow:10px 10px 0 #161616}
      .caption{left:60px;right:60px;top:1150px;text-align:center}
      .caption span{display:inline-block;background:#FFE14D;padding:14px 30px 18px;border-radius:18px;box-shadow:10px 10px 0 #161616;border:5px solid #161616;transform-origin:50% 60%}
      .tag{left:50px;top:120px;display:flex;gap:16px;align-items:center}
      .badge{background:#00A98F;padding:8px 18px;border-radius:40px;border:4px solid #161616}
      .where{background:#161616;padding:10px 22px;border-radius:40px;display:flex;align-items:center;gap:14px}
      .where i{width:16px;height:16px;border-radius:50%;background:#0078BF;box-shadow:0 0 0 4px rgba(0,120,191,.35)}
      .count{right:50px;top:200px;display:flex;flex-direction:column;align-items:flex-end;gap:10px}
      .people{display:flex;gap:8px;background:#161616;padding:14px 18px;border-radius:24px}
      .people b{width:30px;height:58px;position:relative;display:block}
      .people b::before{content:"";position:absolute;left:7px;top:0;width:16px;height:16px;border-radius:50%;background:#F3F1EA}
      .people b u{position:absolute;left:2px;top:20px;width:26px;height:36px;border-radius:13px 13px 6px 6px;background:#F3F1EA}
      .people b.on::before,.people b.on u{background:#00A98F}
      .clabel{background:#161616;padding:6px 16px;border-radius:12px}.clabel:empty{display:none}
      .measure{width:0}
      .dash{position:absolute;left:-4px;top:0;width:8px;height:100%;background:repeating-linear-gradient(#161616 0 26px,transparent 26px 44px);transform-origin:50% 0}
      .measure::before,.measure::after{content:"";position:absolute;left:-26px;width:52px;height:8px;background:#161616}
      .measure::before{top:-4px}.measure::after{bottom:-4px}
      .mlabel{position:absolute;left:34px;top:50%;transform:translateY(-50%);white-space:nowrap;background:#F3F1EA;border:5px solid #161616;padding:8px 18px;border-radius:14px}
      .measure.flip .mlabel{left:auto;right:34px}
      .mark{transform:translate(-50%,-50%)}
      .ring{position:absolute;inset:0;border-radius:50%;border:14px solid #00A98F;box-shadow:0 0 0 10px rgba(0,169,143,.25),inset 0 0 0 10px rgba(0,169,143,.25)}
      .mark.danger .ring{border-radius:0;border:none;box-shadow:none;background:linear-gradient(45deg,transparent 44%,#FFE14D 44%,#FFE14D 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#FFE14D 44%,#FFE14D 56%,transparent 56%);filter:drop-shadow(6px 6px 0 #161616)}
      .klabel{position:absolute;top:100%;left:50%;transform:translate(-50%,18px);white-space:nowrap;background:#161616;padding:8px 18px;border-radius:12px}.klabel:empty{display:none}
      .title{left:0;right:0;top:330px;text-align:center}
      .title span{display:inline-block;background:#161616;padding:16px 36px;border-radius:18px;text-transform:uppercase;border-bottom:10px solid #FFE14D}
      .end{inset:0;background:#161616;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px}
      .disc{width:300px;height:300px;border-radius:50%;border:16px solid #FFE14D;box-shadow:0 0 0 22px #0078BF,0 0 0 44px #00A98F}
      .endtext{text-transform:uppercase;text-align:center;padding:0 60px}`,
    data: { total, items: items.map(item => ({ i: item.index, kind: item.kind, start: item.frame, end: endOf(item) })) },
    setup: `const els=new Map([...root.querySelectorAll('[data-i]')].map(e=>[Number(e.dataset.i),e]));
      const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
      return frame=>{
        for(const it of data.items){
          const el=els.get(it.i), on=frame>=it.start&&frame<it.end, age=frame-it.start;
          el.style.display=on?(it.kind==='Tag'||it.kind==='Count'||it.kind==='End'?'flex':'block'):'none';
          if(!on) continue;
          const p=ease(age/6);
          if(it.kind==='Shot'){
            const smear=1-ease(age/5), life=(frame-it.start)/Math.max(1,it.end-it.start);
            el.style.transform='translateY('+(-140*smear)+'px)';el.style.filter=smear>0.02?'blur('+(22*smear)+'px)':'none';
            if(!el.classList.contains("look-host")) el.firstElementChild.style.transform='scale('+(1+0.06*life)+')';
          } else if(it.kind==='Caption'){
            const s=el.querySelector('span'); if(s) s.style.transform='scale('+(1.18-0.18*ease(age/4))+')';
          } else if(it.kind==='Measure'){
            el.querySelector('.dash').style.transform='scaleY('+ease(age/10)+')';
            el.querySelector('.mlabel').style.opacity=String(ease((age-6)/5));
          } else if(it.kind==='Mark'){
            const r=el.querySelector('.ring'); r.style.transform='scale('+(1.6-0.6*p)+')';r.style.opacity=String(p);
            el.querySelector('.klabel').style.opacity=String(ease((age-4)/5));
          } else if(it.kind==='Count'){
            const pop=1+0.5*(1-ease(age/8)), on=el.querySelectorAll('b.on'), last=on[on.length-1];
            if(last) last.style.transform='scale('+pop+')';
          } else if(it.kind==='End'){
            const r=ease(age/12)*150; el.style.clipPath='circle('+r+'% at 50% 50%)';
          } else { el.style.opacity=String(p);el.style.transform='translateY('+(-20*(1-p))+'px)'; }
        }
      };`,
  });
  return sealVisualTrack({ id: options.id, timelineId: timeline.id, visualIr: "hypit.visual-ir@1",
    presents: [{ id: options.id, order: 0, z: 0, span: window.span,
      elements: [{ id: "reel", kind: "program", order: 0, program,
        style: [{ name: "position", value: "absolute" }, { name: "left", value: `${within.xPx}px` },
          { name: "top", value: `${within.yPx}px` },
          { name: "width", value: `${within.widthPx}px` }, { name: "height", value: `${within.heightPx}px` }] }, ...children] }] });
}

