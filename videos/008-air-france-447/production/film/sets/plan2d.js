// Set: the airliner seen from above, cut open (cabin seat map and cockpit). Generic wide-body twin, proportions of an
// A330-200 (length 58.8 m, width 5.64 m, span 60.3 m); drawn in the echo-line style. Units are metres:
// u = distance aft of the nose, v = across (negative = left side). Nose points right on screen.
import { X, W, H, COL, TAU, clamp, lerp, seg, ss, eio, eo } from '../core/engine.js';

export const LEN = 58.8, HALF = 2.82;
const halfW = u => u < 6 ? HALF * Math.sqrt(Math.max(0, 1 - ((6 - u) / 6) ** 2)) : u < 44 ? HALF : HALF - (u - 44) / 14.8 * 2.2;
// 27 rows of 2-4-2 = 216 passenger seats
export const SEATS = []; { const vs = [-2.12, -1.62, -0.78, -0.27, 0.27, 0.78, 1.62, 2.12]; for (let r = 0; r < 27; r++) for (const v of vs) SEATS.push({ u: 9.0 + r * 1.35, v, row: r }); }
// 9 cabin crew seats by the doors, 3 in the cockpit (2 pilots + 1 behind)
export const CREW = [[5.6, -2.2], [5.6, 2.2], [16.9, -2.2], [16.9, 2.2], [34.4, -2.2], [34.4, 2.2], [47.9, -2.2], [47.9, 2.2], [49.6, 0]].map(([u, v]) => ({ u, v }));
export const PILOT = { L: { u: 2.75, v: -0.62 }, R: { u: 2.75, v: 0.62 }, J: { u: 3.95, v: -0.25 } };
const DOORS = [5.2, 16.5, 34.0, 47.5], DOOR_U = 4.85;

export function makeView(cu, cv, s) { return { cu, cv, s, x: u => W / 2 - (u - cu) * s, y: v => H * 0.46 + (v - cv) * s }; }
const line = (V, pts, close = false) => { X.beginPath(); pts.forEach(([u, v], i) => i ? X.lineTo(V.x(u), V.y(v)) : X.moveTo(V.x(u), V.y(v))); if (close) X.closePath(); };

function glowDot(x, y, r, color, a) { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color.replace('A', a)); g.addColorStop(1, color.replace('A', 0)); X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); }

// state: {seatLit 0-1 (all seats warm), paxHi 0-1, crewHi 0-1, pilots {L,R,J} glow 0-1 each, captain: {u,v,a} a moving light, door 0-1 (open), screens t}
export function drawPlan(V, t, st = {}) {
  X.save();
  // wings, tailplane and engines (outline only, behind the fuselage)
  X.strokeStyle = COL.echo; X.globalAlpha = .55; X.lineWidth = 1.4;
  for (const sgn of [-1, 1]) {
    line(V, [[22, sgn * HALF], [37.8, sgn * 30.2], [40.3, sgn * 30.2], [33.2, sgn * HALF]]); X.fillStyle = 'rgba(8,16,28,.9)'; X.fill(); X.stroke();
    line(V, [[50.5, sgn * 1.6], [56.2, sgn * 9.7], [57.6, sgn * 9.7], [55.6, sgn * 1.4]]); X.fill(); X.stroke();
    // engine nacelle
    const eu0 = 19.2, eu1 = 25.8, ev = sgn * 9.4, er = 1.45;
    X.beginPath(); X.roundRect(Math.min(V.x(eu0), V.x(eu1)), V.y(ev - er), Math.abs(V.x(eu1) - V.x(eu0)), 2 * er * V.s, er * V.s * .6); X.fill(); X.stroke();
  }
  // fuselage
  X.globalAlpha = 1; X.lineWidth = 2; X.strokeStyle = COL.echo; X.shadowColor = COL.echo; X.shadowBlur = 8;
  const top = [], bot = []; for (let u = 0; u <= LEN; u += 0.25) { top.push([u, -halfW(u)]); bot.push([u, halfW(u)]); }
  line(V, [...top, ...bot.reverse()], true); X.fillStyle = 'rgba(6,12,22,.96)'; X.fill(); X.stroke(); X.shadowBlur = 0;
  // doors (gaps marked by short ticks) and windows (small lit marks, warm and dim)
  X.lineWidth = 2; X.strokeStyle = COL.t2;
  for (const du of DOORS) for (const sgn of [-1, 1]) { X.beginPath(); X.moveTo(V.x(du - .5), V.y(sgn * (HALF + .12))); X.lineTo(V.x(du + .5), V.y(sgn * (HALF + .12))); X.stroke(); }
  if (V.s < 60) for (let u = 6.3; u < 49.5; u += 0.53) { if (DOORS.some(d => Math.abs(d - u) < 0.8)) continue;
    for (const sgn of [-1, 1]) { X.fillStyle = `rgba(242,196,141,${.25 + .35 * (st.windows ?? 0)})`; X.fillRect(V.x(u) - 2, V.y(sgn * (HALF - .08)) - 1.5, 4, 3); } }
  // cabin floor details: galleys and toilets as boxes, aisles as faint lines
  X.strokeStyle = COL.t3; X.lineWidth = 1; X.globalAlpha = .6;
  for (const [u0, u1, v0, v1] of [[5.9, 7.9, -1.1, 1.1], [45.6, 47.0, -1.2, 1.2], [49.0, 51.5, -1.6, -0.4], [49.0, 51.5, 0.4, 1.6], [16.0, 17.2, -0.6, 0.6], [33.6, 34.8, -0.6, 0.6]]) {
    X.strokeRect(Math.min(V.x(u0), V.x(u1)), V.y(v0), Math.abs(V.x(u1) - V.x(u0)), (v1 - v0) * V.s); }
  X.globalAlpha = 1;
  // seats
  const sw = 0.46 * V.s, sd = 0.48 * V.s;
  for (const s of SEATS) {
    const x = V.x(s.u), y = V.y(s.v), lit = clamp((st.seatLit ?? 0) * 1.4 - (1 - (s.u - 9) / 36) * 0.4 * (st.seatSweep ?? 0));
    X.fillStyle = `rgba(20,32,48,.9)`; X.strokeStyle = 'rgba(179,219,255,.55)'; X.lineWidth = 1;
    X.beginPath(); X.roundRect(x - sd / 2, y - sw / 2, sd, sw, Math.max(1, sw * .2)); X.fill(); X.stroke();
    if (lit > 0) { X.fillStyle = `rgba(242,196,141,${.55 * lit * (1 - .7 * (st.crewHi ?? 0))})`; X.fill(); }
    if ((st.paxHi ?? 0) > 0) { X.fillStyle = `rgba(230,240,255,${.6 * st.paxHi})`; X.fill(); }
  }
  for (const c of CREW) {
    const x = V.x(c.u), y = V.y(c.v); X.strokeStyle = 'rgba(179,219,255,.7)'; X.fillStyle = 'rgba(20,32,48,.9)';
    X.beginPath(); X.roundRect(x - sd * .4, y - sw * .45, sd * .8, sw * .9, 2); X.fill(); X.stroke();
    const a = Math.max((st.seatLit ?? 0) * .55 * (1 - .8 * (st.paxHi ?? 0)), (st.crewHi ?? 0)); if (a > 0) { X.fillStyle = `rgba(242,196,141,${a})`; X.fill(); if ((st.crewHi ?? 0) > 0) glowDot(x, y, 14 * (V.s / 30), 'rgba(242,196,141,A)', .5 * st.crewHi); }
  }
  // cockpit: instrument panel, screens, side sticks, pedestal, seats, rear wall and door
  X.strokeStyle = COL.echo; X.lineWidth = 1.5;
  line(V, [[1.15, -1.45], [0.95, -0.7], [0.9, 0], [0.95, 0.7], [1.15, 1.45]]); X.stroke();
  for (let k = 0; k < 6; k++) { const v0 = -1.32 + k * 0.45, x = V.x(1.08 + Math.abs(v0 + 0.2) * 0.12), y = V.y(v0);
    const fl = 0.55 + 0.25 * Math.sin((st.screens ?? t) * (1.3 + k * .37) + k);
    X.fillStyle = `rgba(110,170,230,${fl})`; X.fillRect(x - 0.09 * V.s, y + 0.03 * V.s, 0.12 * V.s, 0.36 * V.s); }
  X.strokeStyle = COL.t2; X.lineWidth = 1.2;
  X.strokeRect(Math.min(V.x(2.0), V.x(3.15)), V.y(-0.22), Math.abs(V.x(3.15) - V.x(2.0)), 0.44 * V.s);
  for (const sgn of [-1, 1]) { X.beginPath(); X.arc(V.x(2.3), V.y(sgn * 1.28), 0.07 * V.s, 0, TAU); X.stroke(); }
  const seatBox = (p, k = 1) => { const x = V.x(p.u), y = V.y(p.v); X.beginPath(); X.roundRect(x - .32 * V.s * k, y - .28 * V.s * k, .64 * V.s * k, .56 * V.s * k, .1 * V.s); X.fillStyle = 'rgba(20,32,48,.95)'; X.fill(); X.strokeStyle = 'rgba(179,219,255,.8)'; X.stroke(); return [x, y]; };
  for (const k of ['L', 'R', 'J']) { const [x, y] = seatBox(PILOT[k], k === 'J' ? .8 : 1); const a = st.pilots?.[k] ?? 0;
    if (a > 0) { glowDot(x, y, .75 * V.s, 'rgba(242,196,141,A)', .75 * a); } }
  if (st.pulse) { for (const k of st.pulse.keys) { const p = PILOT[k], ring = st.pulse.u; if (ring > 0 && ring < 1) { X.strokeStyle = `rgba(179,219,255,${1 - ring})`; X.lineWidth = 2; X.beginPath(); X.arc(V.x(p.u), V.y(p.v), (.38 + .3 * ring) * V.s, 0, TAU); X.stroke(); } } }
  // rear wall of the cockpit with its door (hinged at the left, swings aft)
  X.strokeStyle = COL.echo; X.lineWidth = 2;
  line(V, [[DOOR_U, -halfW(DOOR_U)], [DOOR_U, -0.45]]); X.stroke(); line(V, [[DOOR_U, 0.45], [DOOR_U, halfW(DOOR_U)]]); X.stroke();
  const ang = (st.door ?? 0) * 1.35, hu = DOOR_U, hv = -0.45;
  X.lineWidth = 3; X.strokeStyle = COL.t1; X.beginPath(); X.moveTo(V.x(hu), V.y(hv)); X.lineTo(V.x(hu + Math.sin(ang) * 0.9), V.y(hv + Math.cos(ang) * 0.9)); X.stroke();
  if (st.captain && st.captain.a > 0) { const c = st.captain; glowDot(V.x(c.u), V.y(c.v), .75 * V.s, 'rgba(242,196,141,A)', .75 * c.a); }
  X.restore();
}
