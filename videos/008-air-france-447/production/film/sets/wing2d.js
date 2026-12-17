// Set D: a wing cross-section with airflow. Attached flow is the exact potential flow around a Joukowski airfoil
// (cambered, Kutta condition at the trailing edge), traced as streamlines. The air always comes from the left, horizontally;
// the angle of attack tilts the wing nose-up. Stall (sep 0-1): on the upper surface the flow leaves the wing near the leading
// edge and goes on almost straight, leaving a region of tumbling eddies over the wing; the lift arrow shrinks.
// This is a teaching picture (real separation is more complex), but the directions are right: attached at low angle, separated at high angle.
import { X, W, H, COL, TAU, clamp, lerp, seg, ss, eio, eo } from '../core/engine.js';

const EPS = 0.10, DEL = 0.07;                                    // thickness and camber of the Joukowski airfoil
const MU = [-EPS, DEL], A = Math.hypot(1 + EPS, DEL), BETA = Math.asin(DEL / A);
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const csqrt = a => { const r = Math.hypot(a[0], a[1]), s = Math.sqrt((r + a[0]) / 2), q = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [s, a[1] < 0 ? -q : q]; };
function zeta(z) {                                               // inverse of z = zeta + 1/zeta, the branch outside the circle
  const r = csqrt([z[0] * z[0] - z[1] * z[1] - 4, 2 * z[0] * z[1]]);
  const z1 = [(z[0] + r[0]) / 2, (z[1] + r[1]) / 2], z2 = [(z[0] - r[0]) / 2, (z[1] - r[1]) / 2];
  return Math.hypot(z1[0] - MU[0], z1[1] - MU[1]) >= Math.hypot(z2[0] - MU[0], z2[1] - MU[1]) ? z1 : z2;
}
function vel(z, al) {                                            // (u, v) in the airfoil frame, freestream 1 at angle al
  const zt = zeta(z), d = [zt[0] - MU[0], zt[1] - MU[1]], G = 4 * Math.PI * A * Math.sin(al + BETA);
  const e1 = [Math.cos(al), -Math.sin(al)], e2 = [Math.cos(al), Math.sin(al)];
  const d2 = cmul(d, d), t1 = e1, t2 = cdiv([A * A * e2[0], A * A * e2[1]], d2), t3 = cdiv([0, G / (2 * Math.PI)], d);
  const dF = [t1[0] - t2[0] + t3[0], t1[1] - t2[1] + t3[1]], dz = [1 - cdiv([1, 0], cmul(zt, zt))[0], -cdiv([1, 0], cmul(zt, zt))[1]];
  const w = cdiv(dF, dz); return [w[0], -w[1]];
}
const OUTLINE = (() => { const pts = []; for (let k = 0; k <= 160; k++) { const th = k / 160 * TAU, zt = [MU[0] + A * Math.cos(th), MU[1] + A * Math.sin(th)], iz = cdiv([1, 0], zt); pts.push([zt[0] + iz[0], zt[1] + iz[1]]); } return pts; })();
const LE = OUTLINE.reduce((m, p) => p[0] < m[0] ? p : m, [9, 0]), TE = [2, 0];

// trace one streamline in the airfoil frame starting upstream at perpendicular offset y0 (in the wind frame)
function trace(al, y0) {
  const ca = Math.cos(al), sa = Math.sin(al); let p = [-7 * ca - y0 * sa, -7 * sa + y0 * ca]; const out = [p];
  for (let i = 0; i < 330; i++) {
    let v = vel(p, al); let m = Math.hypot(v[0], v[1]) || 1e-6;
    const step = 0.045 * clamp(m, 0.35, 1.6);
    const q = [p[0] + v[0] / m * step * .5, p[1] + v[1] / m * step * .5]; v = vel(q, al); m = Math.hypot(v[0], v[1]) || 1e-6;
    p = [p[0] + v[0] / m * step, p[1] + v[1] / m * step]; out.push(p);
    if (p[0] * ca + p[1] * sa > 7) break;
  }
  return out;
}
const cache = new Map();
function lines(alDeg) {
  const key = Math.round(alDeg * 4) / 4; if (cache.has(key)) return cache.get(key);
  const al = key * Math.PI / 180, ls = [];
  for (let k = -7; k <= 7; k++) ls.push({ y0: k * 0.34 + 0.06, pts: trace(al, k * 0.34 + 0.06) });
  cache.set(key, ls); return ls;
}
// st: {alpha deg, sep 0-1, lift 0-1 (show arrow), wind 0-1, cx, cy, s (px per unit), nose: 0|-1|1 (an arrow showing nose up/down), eddyK}
export function drawWing(t, st = {}) {
  const al = (st.alpha ?? 4) * Math.PI / 180, ca = Math.cos(al), sa = Math.sin(al), s = st.s ?? 190, cx = st.cx ?? 960, cy = st.cy ?? 470, sep = st.sep ?? 0;
  const toS = p => { const xr = p[0] * ca + p[1] * sa, yr = -p[0] * sa + p[1] * ca; return [cx + xr * s, cy - yr * s]; };   // wind frame -> screen
  const leS = toS(LE), xsep = leS[0] + 0.18 * 4 * s, teS = toS(TE);
  X.save();
  // streamlines: faint base line plus dashes moving with the air
  for (const L of lines(st.alpha ?? 4)) {
    let pts = L.pts.map(toS);
    const upper = L.y0 > -0.05 && L.y0 < 1.6;
    if (sep > 0 && upper) {                                       // separated: over the wing the line keeps its height after leaving the nose
      const i0 = pts.findIndex(p => p[0] > xsep); if (i0 > 0) { const ys = pts[i0][1]; pts = pts.map((p, i) => i < i0 ? p : [p[0], lerp(p[1], Math.min(p[1], ys + (p[1] - ys) * 0.12), sep * clamp(1.4 - L.y0 * 0.75, 0, 1))]); } }
    X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]));
    X.strokeStyle = 'rgba(179,219,255,.28)'; X.lineWidth = 2.5; X.setLineDash([]); X.stroke();
    X.strokeStyle = 'rgba(200,230,255,.95)'; X.lineWidth = 3.5; X.setLineDash([26, 34]); X.lineDashOffset = -t * 260 * (st.wind ?? 1); X.stroke();
  }
  X.setLineDash([]);
  // eddies over the wing when stalled
  if (sep > 0) for (let k = 0; k < 7; k++) {
    const u = ((t * 0.35 + k / 7) % 1), ex = lerp(xsep - 20, teS[0] + 160, u), surf = lerp(leS[1], teS[1], clamp((ex - leS[0]) / (teS[0] - leS[0]))), ey = surf - 46 - 40 * Math.sin(u * Math.PI) * (st.eddyK ?? 1);
    const r = 20 + 26 * Math.sin(u * Math.PI); X.save(); X.translate(ex, ey); X.rotate(-t * 7 - k); X.globalAlpha = sep * Math.sin(u * Math.PI) * .95;
    X.strokeStyle = '#ffd0a0'; X.lineWidth = 3.5; X.beginPath(); for (let a = 0; a < 4.6; a += .12) { const rr = r * (0.25 + a / 6); a ? X.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : X.moveTo(rr, 0); } X.stroke(); X.restore(); }
  // the wing
  X.beginPath(); OUTLINE.forEach((p, i) => { const q = toS(p); i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]); }); X.closePath();
  X.fillStyle = '#1b2a3c'; X.fill(); X.strokeStyle = '#e8f2ff'; X.lineWidth = 4; X.shadowColor = COL.echo; X.shadowBlur = 14; X.stroke(); X.shadowBlur = 0;
  // wind arrows on the left
  if ((st.wind ?? 1) > 0) { X.strokeStyle = 'rgba(179,219,255,.9)'; X.fillStyle = 'rgba(179,219,255,.9)'; X.lineWidth = 6;
    for (const dy of [-160, 0, 160]) { const x0 = 70 + ((t * 120) % 40), y = cy + dy; X.beginPath(); X.moveTo(x0, y); X.lineTo(x0 + 120, y); X.stroke(); X.beginPath(); X.moveTo(x0 + 140, y); X.lineTo(x0 + 112, y - 16); X.lineTo(x0 + 112, y + 16); X.fill(); } }
  // lift arrow (up, from a quarter of the chord), shorter when stalled
  if ((st.lift ?? 1) > 0) { const cl = Math.min(1.5, 2 * Math.PI * Math.sin(al + 0.07)) * lerp(1, .3, sep), len = 150 * cl / 1.2, p = toS([LE[0] + 1.0, 0.15]);
    X.globalAlpha = st.lift ?? 1; X.strokeStyle = '#7ee07e'; X.fillStyle = '#7ee07e'; X.lineWidth = 12; X.beginPath(); X.moveTo(p[0], p[1] - 30); X.lineTo(p[0], p[1] - 30 - len); X.stroke();
    X.beginPath(); X.moveTo(p[0], p[1] - 60 - len); X.lineTo(p[0] - 26, p[1] - 22 - len); X.lineTo(p[0] + 26, p[1] - 22 - len); X.fill(); X.globalAlpha = 1; }
  // nose arrow: what the pilot asks for
  if (st.nose) { const p = leS, d = -st.nose;   // nose: -1 = nose down (arrow points down), +1 = nose up X.strokeStyle = COL.warm; X.fillStyle = COL.warm; X.lineWidth = 9; X.globalAlpha = st.noseA ?? 1;
    X.beginPath(); X.moveTo(p[0] - 60, p[1] - d * 30); X.lineTo(p[0] - 60, p[1] + d * 110); X.stroke();
    X.beginPath(); X.moveTo(p[0] - 60, p[1] + d * 140); X.lineTo(p[0] - 84, p[1] + d * 100); X.lineTo(p[0] - 36, p[1] + d * 100); X.fill(); X.globalAlpha = 1; }
  X.restore();
  return { leS, teS, toS };
}
