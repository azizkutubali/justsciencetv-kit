// Stickers, number pills, PSI gauge, flash, no-entry cross and the phone call-to-action.
import React from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { ANCHOR, SC, T, W as WORDT, camAt, carState, clamp01, clean, sceneOf, sm } from "./state";
import { C } from "./Train3D";
import { DiagramCard } from "./Diagram";

const FONT = "Fira Sans, DejaVu Sans, sans-serif";
const VW = 1080, VH = 1920;

type Ov = { on: string; kind: string; text: string; anchor?: string; color?: string; si: number; t0: number; t1: number };
const OVS: Ov[] = SC.flatMap((s, si) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (s.overlays as any[]).map((o) => {
    const t0 = WORDT(si, o.on);
    const sceneEnd = si + 1 < SC.length ? SC[si + 1].captions[0].start : 1e9;
    const dur = o.kind === "arrow" ? 2.6 : o.kind === "flash" ? 0.35 : o.kind === "x" ? 1.6 : o.kind === "gauge" ? 6 : o.kind === "phone" ? 99 : 3.2;
    return { ...o, si, t0, t1: Math.min(t0 + dur, sceneEnd - 0.1) } as Ov;
  }),
);

// stickers must not sit under the phone call-to-action
OVS.forEach((o) => { if (o.kind === "sticker" || o.kind === "pill") { const ph = OVS.find((q) => q.si === o.si && q.kind === "phone"); if (ph) o.t1 = Math.min(o.t1, ph.t0 - 0.15); } });

const project = (p: [number, number, number], t: number) => {
  const c = camAt(t);
  const cam = new THREE.PerspectiveCamera(c.fov, VW / VH, 0.05, 700);
  cam.up.set(0, c.top ? 0 : 1, c.top ? 1 : 0);
  cam.position.set(...c.pos);
  cam.lookAt(new THREE.Vector3(...c.look));
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * VW, y: (-v.y * 0.5 + 0.5) * VH, behind: v.z > 1 };
};

const Pill: React.FC<{ o: Ov; t: number }> = ({ o, t }) => {
  const k = clamp01((t - o.t0) / 0.18);
  const out = clamp01((o.t1 - t) / 0.2);
  const pop = 0.7 + 0.3 * sm(k) + 0.08 * Math.sin(k * Math.PI);
  const num = o.kind === "pill";
  const fs = num ? 74 : 56;
  const w = Math.min(820, o.text.length * fs * 0.62 + 90); // estimated width, so the label never leaves the frame
  const p = o.anchor ? project(ANCHOR[o.anchor], t) : { x: VW / 2, y: 1000, behind: false };
  const x = Math.min(VW - 160 - w / 2, Math.max(60 + w / 2, p.x));
  const y = Math.min(VH * 0.7, Math.max(VH * 0.5, p.y - 150));
  const ax = p.x, ay = p.y;
  const onScreen = o.anchor && o.anchor !== "train" && !p.behind && ax > 40 && ax < VW - 120 && ay > 420 && ay < VH * 0.74;
  const dx = ax - x, dy = ay - (y + 40);
  const len = Math.hypot(dx, dy) || 1;
  const ex = ax - (dx / len) * 46, ey = ay - (dy / len) * 46;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const ring = 1 + 0.15 * Math.sin(t * 9);
  return (
    <>
      {onScreen && !num && (
        <svg style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, opacity: k * out }} viewBox={`0 0 ${VW} ${VH}`}>
          <circle cx={ax} cy={ay} r={44 * ring} fill="none" stroke={C.yellow} strokeWidth={9} />
          <circle cx={ax} cy={ay} r={44 * ring} fill="none" stroke={C.ink} strokeWidth={3} />
          <line x1={x} y1={y + 40} x2={ex} y2={ey} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <line x1={x} y1={y + 40} x2={ex} y2={ey} stroke={C.yellow} strokeWidth={7} strokeLinecap="round" />
          <polygon points="0,-20 40,0 0,20" fill={C.yellow} stroke={C.ink} strokeWidth={5} transform={`translate(${ex},${ey}) rotate(${ang})`} />
        </svg>
      )}
      <div style={{
        position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) scale(${pop})`, opacity: k * out, textAlign: "center",
        background: C.yellow, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.05,
        padding: "12px 0", borderRadius: 18, border: `6px solid ${C.ink}`, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap",
      }}>{o.text}</div>
    </>
  );
};

// Pointer label for a spot in the scene (the hose, etc.): yellow tag + arrow to the real part.
const Pointer: React.FC<{ o: Ov; t: number }> = ({ o, t }) => {
  const k = clamp01((t - o.t0) / 0.18), out = clamp01((o.t1 - t) / 0.2);
  const p = project(ANCHOR[o.anchor ?? "hose"], t);
  const w = Math.min(820, o.text.length * 56 * 0.62 + 90);
  const ok = !p.behind && p.x > 40 && p.x < VW - 120 && p.y > 420 && p.y < VH * 0.74;
  if (!ok) return null;
  const x = Math.min(VW - 160 - w / 2, Math.max(60 + w / 2, p.x)), y = Math.max(VH * 0.52, p.y - 190);
  const ang = (Math.atan2(p.y - (y + 40), p.x - x) * 180) / Math.PI, len = Math.hypot(p.x - x, p.y - (y + 40)) || 1;
  const ex = p.x - ((p.x - x) / len) * 46, ey = p.y - ((p.y - (y + 40)) / len) * 46;
  const ring = 1 + 0.15 * Math.sin(t * 9);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, opacity: k * out }} viewBox={`0 0 ${VW} ${VH}`}>
        <circle cx={p.x} cy={p.y} r={44 * ring} fill="none" stroke={C.yellow} strokeWidth={9} /><circle cx={p.x} cy={p.y} r={44 * ring} fill="none" stroke={C.ink} strokeWidth={3} />
        <line x1={x} y1={y + 40} x2={ex} y2={ey} stroke={C.ink} strokeWidth={14} strokeLinecap="round" /><line x1={x} y1={y + 40} x2={ex} y2={ey} stroke={C.yellow} strokeWidth={7} strokeLinecap="round" />
        <polygon points="0,-20 40,0 0,20" fill={C.yellow} stroke={C.ink} strokeWidth={5} transform={`translate(${ex},${ey}) rotate(${ang})`} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * sm(k)})`, opacity: k * out, textAlign: "center", background: C.yellow, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 56, padding: "12px 0", borderRadius: 18, border: `6px solid ${C.ink}`, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>{o.text}</div>
    </>
  );
};

const Gauge: React.FC<{ o: Ov; t: number }> = ({ o, t }) => {
  const k = clamp01((t - o.t0) / 0.2) * clamp01((o.t1 - t) / 0.2);
  const psi = o.si === 4 ? 90 * carState(0, t).P : 90 - 55 * sm((t - T.s9drain) / 3);
  const ang = -130 + (psi / 100) * 260;
  const cx = 800, cy = 1180, r = 125;
  return (
    <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>
      <svg width={r * 2} height={r * 2} viewBox="-130 -130 260 260">
        <circle r="124" fill={C.cream} stroke={C.ink} strokeWidth="8" />
        <path d="M -78 78 A 110 110 0 1 1 78 78" fill="none" stroke={C.steel} strokeWidth="10" strokeLinecap="round" />
        <path d="M 62 -90 A 110 110 0 0 1 78 78" fill="none" stroke={C.red} strokeWidth="12" strokeLinecap="round" />
        <g transform={`rotate(${ang})`}><rect x="-5" y="-92" width="10" height="92" rx="5" fill={C.ink} /></g>
        <circle r="12" fill={C.ink} />
        <text y="70" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="34" fill={C.ink}>{Math.round(psi)} PSI</text>
      </svg>
    </div>
  );
};

const Flash: React.FC<{ o: Ov; t: number }> = ({ o, t }) => {
  const a = clamp01(1 - (t - o.t0) / 0.35);
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, rgba(255,255,255,${0.7 * a}) 0%, rgba(216,57,43,${0.45 * a}) 100%)` }} />;
};

const Cross: React.FC<{ o: Ov; t: number }> = ({ o, t }) => {
  const k = clamp01((t - o.t0) / 0.15) * clamp01((o.t1 - t) / 0.2);
  return (
    <div style={{ position: "absolute", left: 540, top: 880, width: 300, height: 300, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * k})`, opacity: k }}>
      <svg viewBox="-100 -100 200 200" width="300" height="300">
        <circle r="84" fill="rgba(255,255,255,0.15)" stroke={C.red} strokeWidth="18" />
        <path d="M -60 -60 L 60 60" stroke={C.red} strokeWidth="18" strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Phone: React.FC<{ o: Ov; t: number }> = ({ o, t }) => {
  const r = t - o.t0;
  const k = sm(r / 0.4);
  const tap = clamp01((r - 1.0) / 0.3);
  const sent = r > 1.5;
  const fx = interpolate(r, [0.2, 1.0], [180, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 540, top: 1000 + (1 - k) * 300, width: 340, height: 620, transform: "translate(-50%,-50%)", opacity: k, borderRadius: 44, background: C.ink, border: "8px solid #101316", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", inset: 14, borderRadius: 32, background: C.cream, fontFamily: FONT }}>
        <div style={{ margin: "26px 20px 0", fontWeight: 900, fontSize: 28, color: C.ink, textAlign: "center" }}>Send to</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", marginTop: 26 }}>
          {[C.red, C.yellow, C.green, C.orange, C.cream, C.steel].map((c, i) => (
            <div key={i} style={{ width: 70, height: 70, borderRadius: 35, background: c, border: sent && i === 1 ? "6px solid #1FA655" : "4px solid #fff" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 36, height: 74, borderRadius: 18, background: C.yellow, color: C.ink, border: `5px solid ${C.ink}`, fontWeight: 900, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.06 * Math.sin(tap * Math.PI)})` }}>{sent ? "SENT" : "SEND"}</div>
      </div>
      <div style={{ position: "absolute", left: 200 + fx, bottom: -120 + fx * 0.3, width: 60, height: 190, borderRadius: 30, background: "#E8B88A", border: "4px solid #B98B62", transform: "rotate(-18deg)", opacity: clamp01(r / 0.4) }} />
    </div>
  );
};

export const Overlays: React.FC<{ t: number }> = ({ t }) => (
  <>
    <DiagramCard t={t} />
    {OVS.filter((o) => t >= o.t0 && t < o.t1 && sceneOf(t) === o.si).map((o, i) => {
      if (o.kind === "sticker" || o.kind === "pill") return <Pill key={i} o={o} t={t} />;
      if (o.kind === "arrow") return <Pointer key={i} o={o} t={t} />;
      if (o.kind === "gauge") return <Gauge key={i} o={o} t={t} />;
      if (o.kind === "flash") return <Flash key={i} o={o} t={t} />;
      if (o.kind === "x") return <Cross key={i} o={o} t={t} />;
      if (o.kind === "phone") return <Phone key={i} o={o} t={t} />;
      return null;
    })}
  </>
);
export { clean };
