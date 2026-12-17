// Motion text that follows the narration, with an arrow and ring pointing at the real part in the shot.
// (The cutaway panels were removed: they blocked the picture.)
import React from "react";
import * as THREE from "three";
import { ANCHOR, camAt, clamp01, diagAt, sm } from "./state";

const FONT = "Fira Sans, DejaVu Sans, sans-serif";
const VW = 1080, VH = 1920;
const Y = "#FFD84A", INK = "#111418";

// Motion text only (no cutaway panel): a yellow strip under the captions that changes with the narration,
// plus an arrow and pulsing ring pointing at the real part in the shot.
const STRIP_Y = 430, STRIP_H = 96;
export const DiagramCard: React.FC<{ t: number }> = ({ t }) => {
  const d = diagAt(t);
  if (!d) return null;
  const k = sm((t - d.t0) / 0.3), out = clamp01((d.t1 - t) / 0.25);
  const cue = [...d.cues].reverse().find((c) => t >= c.t - 0.05);
  if (!cue) return null;
  const age = clamp01((t - cue.t) / 0.22);
  const fs = Math.min(56, 780 / (cue.text.length * 0.78));
  const c = camAt(t);
  const cam = new THREE.PerspectiveCamera(c.fov, VW / VH, 0.05, 700);
  cam.up.set(0, c.top ? 0 : 1, c.top ? 1 : 0); cam.position.set(...c.pos); cam.lookAt(new THREE.Vector3(...c.look)); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...ANCHOR[d.part]).project(cam);
  const ax = (v.x * 0.5 + 0.5) * VW, ay = (-v.y * 0.5 + 0.5) * VH;
  const show = v.z < 1 && ax > 60 && ax < VW - 160 && ay > STRIP_Y + STRIP_H + 60 && ay < VH * 0.74;
  const pulse = 1 + 0.15 * Math.sin(t * 9);
  const sy = STRIP_Y + STRIP_H;
  const ang = (Math.atan2(ay - 80 - sy, ax - 540) * 180) / Math.PI;
  return (
    <>
      <div style={{
        position: "absolute", left: 60, right: 150, top: STRIP_Y, height: STRIP_H, display: "flex", alignItems: "center", justifyContent: "center",
        background: Y, border: `6px solid ${INK}`, borderRadius: 20, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", fontFamily: FONT, fontWeight: 900, fontSize: fs, color: INK, whiteSpace: "nowrap",
        opacity: k * out * age, transform: `translateY(${(1 - age) * 26}px) scale(${0.94 + 0.06 * age})`,
      }}>{cue.text}</div>
      {show && k > 0.5 && (
        <svg style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, opacity: out * age }} viewBox={`0 0 ${VW} ${VH}`}>
          <circle cx={ax} cy={ay} r={64 * pulse} fill="none" stroke={Y} strokeWidth={10} />
          <circle cx={ax} cy={ay} r={64 * pulse} fill="none" stroke={INK} strokeWidth={3} />
          <line x1={465} y1={sy + 8} x2={ax} y2={ay - 80} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <line x1={465} y1={sy + 8} x2={ax} y2={ay - 80} stroke={Y} strokeWidth={7} strokeLinecap="round" strokeDasharray="16 12" strokeDashoffset={-(t * 80) % 28} />
          <polygon points="0,-22 44,0 0,22" fill={Y} stroke={INK} strokeWidth={5} transform={`translate(${ax},${ay - 76}) rotate(${ang})`} />
        </svg>
      )}
    </>
  );
};
