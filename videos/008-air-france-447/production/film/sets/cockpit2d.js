// Set B: a generic airliner cockpit seen from behind the two seats (no people). Drawn big for phone screens.
// Two flight displays (speed tape left, attitude ball centre, altitude tape right), warning lights on the glareshield,
// autopilot lamp, priority lamps, two side sticks at the outer consoles, two seat backs in the foreground.
// Generic: not a copy of a real panel. Colours natural: sky blue / ground brown on the attitude balls.
import { X, W, H, COL, TAU, FONT_MONO, FONT_UI, clamp, lerp, seg, ss, eio, eo } from '../core/engine.js';

const PFD = { L: { x: 230, y: 330, w: 560, h: 430 }, R: { x: 1130, y: 330, w: 560, h: 430 } };
export { PFD };

function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
// one flight display. st: {pitch (deg, + nose up), roll (deg, + right wing down), speed (kt) | null (invalid), spdBlank 0-1, alt (ft), altSpin (ft/s for the tape blur), vs (-1..1)}
export function drawPFD(p, st, t) {
  const { x, y, w, h } = p; X.save();
  rr(x - 10, y - 10, w + 20, h + 20, 16); X.fillStyle = '#0b1118'; X.fill(); X.strokeStyle = '#4a5a6e'; X.lineWidth = 3; X.stroke();
  rr(x, y, w, h, 8); X.fillStyle = '#04070b'; X.fill(); X.save(); X.clip();
  // attitude ball
  const cx = x + w * 0.5, cy = y + h * 0.5, R = h * 0.40;
  X.save(); X.beginPath(); X.rect(cx - R, cy - R, 2 * R, 2 * R); X.clip();
  X.translate(cx, cy); X.rotate(-(st.roll || 0) * Math.PI / 180); const ppd = R / 25, off = (st.pitch || 0) * ppd;
  X.fillStyle = '#2f7fd0'; X.fillRect(-3 * R, -3 * R + off, 6 * R, 3 * R); X.fillStyle = '#8a5a2b'; X.fillRect(-3 * R, off, 6 * R, 3 * R);
  X.strokeStyle = '#fff'; X.lineWidth = 3; X.beginPath(); X.moveTo(-3 * R, off); X.lineTo(3 * R, off); X.stroke();
  X.lineWidth = 2; for (let d = -30; d <= 30; d += 10) { if (!d) continue; const yy = off - d * ppd, hw = R * (d % 20 ? .18 : .32); X.beginPath(); X.moveTo(-hw, yy); X.lineTo(hw, yy); X.stroke(); }
  X.restore();
  // aircraft symbol
  X.strokeStyle = '#ffd24a'; X.lineWidth = 7; X.lineCap = 'round';
  X.beginPath(); X.moveTo(cx - R * .62, cy); X.lineTo(cx - R * .22, cy); X.lineTo(cx - R * .22, cy + R * .1); X.moveTo(cx + R * .62, cy); X.lineTo(cx + R * .22, cy); X.lineTo(cx + R * .22, cy + R * .1); X.stroke();
  X.fillStyle = '#ffd24a'; X.fillRect(cx - 6, cy - 6, 12, 12);
  // speed tape (left)
  const sx = x + 14, sw = w * 0.17, kpp = 3.2;
  X.fillStyle = 'rgba(40,48,58,.95)'; X.fillRect(sx, y + 14, sw, h - 28);
  X.save(); X.beginPath(); X.rect(sx, y + 14, sw, h - 28); X.clip();
  const blank = st.speed == null ? 1 : (st.spdBlank || 0);
  if (blank < 1) { X.globalAlpha = 1 - blank; const v = st.speed ?? 0;
    for (let k = Math.floor((v - 70) / 10) * 10; k <= v + 70; k += 10) { if (k < 0) continue; const yy = cy - (k - v) * kpp;
      X.strokeStyle = '#e8eef4'; X.lineWidth = 3; X.beginPath(); X.moveTo(sx + sw - 20, yy); X.lineTo(sx + sw, yy); X.stroke();
      if (k % 20 === 0 && st.numerals) { X.fillStyle = '#e8eef4'; X.font = `700 26px ${FONT_MONO}`; X.textAlign = 'right'; X.textBaseline = 'middle'; X.fillText(String(k), sx + sw - 26, yy); } } }
  X.globalAlpha = 1; X.restore();
  if (blank > 0) { X.save(); X.globalAlpha = blank; X.strokeStyle = COL.red; X.lineWidth = 4; X.setLineDash([14, 10]);
    X.beginPath(); X.moveTo(sx + 8, cy - 60); X.lineTo(sx + sw - 8, cy - 60); X.moveTo(sx + 8, cy + 60); X.lineTo(sx + sw - 8, cy + 60); X.stroke(); X.setLineDash([]);
    rr(sx + 4, y + 18, sw - 8, h - 36, 6); X.stroke(); X.restore(); }
  X.strokeStyle = '#ffd24a'; X.lineWidth = 4; X.beginPath(); X.moveTo(sx, cy); X.lineTo(sx + sw + 10, cy); X.stroke();
  // altitude tape (right): ticks only, scrolling; the number is drawn by the caller when it is needed
  const ax = x + w - 14 - sw;
  X.fillStyle = 'rgba(40,48,58,.95)'; X.fillRect(ax, y + 14, sw, h - 28);
  X.save(); X.beginPath(); X.rect(ax, y + 14, sw, h - 28); X.clip();
  const a = (st.alt || 0) / 100;
  for (let k = Math.floor(a) - 8; k <= Math.floor(a) + 8; k++) { const yy = cy - (k - a) * 26; X.strokeStyle = '#e8eef4'; X.lineWidth = k % 5 ? 2 : 4; X.beginPath(); X.moveTo(ax, yy); X.lineTo(ax + (k % 5 ? 14 : 28), yy); X.stroke(); }
  X.restore(); X.strokeStyle = '#ffd24a'; X.lineWidth = 4; X.beginPath(); X.moveTo(ax - 10, cy); X.lineTo(ax + sw, cy); X.stroke();
  // vertical speed bar at the far right edge
  if (st.vs) { const vx = x + w - 8, len = clamp(st.vs, -1, 1) * h * .4; X.strokeStyle = st.vs < -.6 ? COL.red : '#7ee07e'; X.lineWidth = 8; X.beginPath(); X.moveTo(vx, cy); X.lineTo(vx, cy - len); X.stroke(); }
  X.restore(); X.restore();
}
// a side stick seen from above-behind: a base and a grip that tilts. tilt: {x: -1..1 (left/right), y: -1..1 (back = +1)}
export function drawStick(cx, cy, s, tilt = { x: 0, y: 0 }, o = {}) {
  X.save();
  rr(cx - s * .9, cy - s * .5, s * 1.8, s * 1.2, s * .2); X.fillStyle = '#121a24'; X.fill(); X.strokeStyle = '#56687c'; X.lineWidth = 3; X.stroke();
  X.beginPath(); X.ellipse(cx, cy, s * .45, s * .3, 0, 0, TAU); X.fillStyle = '#05080c'; X.fill(); X.strokeStyle = '#3a4a5c'; X.stroke();
  const tx = cx + tilt.x * s * .55, ty = cy - s * 1.35 + tilt.y * s * .75;
  X.strokeStyle = o.active ? COL.warm : '#9fb3c8'; X.lineWidth = s * .2; X.lineCap = 'round'; X.beginPath(); X.moveTo(cx, cy); X.lineTo(tx, ty); X.stroke();
  rr(tx - s * .22, ty - s * .45, s * .44, s * .62, s * .2); X.fillStyle = o.active ? '#3a2c1c' : '#1c2733'; X.fill(); X.lineWidth = 4; X.strokeStyle = o.active ? COL.warm : '#b9c8d8'; X.stroke();
  if (o.glow) { const g = X.createRadialGradient(tx, ty, 0, tx, ty, s * 1.3); g.addColorStop(0, `rgba(242,196,141,${.5 * o.glow})`); g.addColorStop(1, 'rgba(242,196,141,0)'); X.fillStyle = g; X.fillRect(tx - s * 1.3, ty - s * 1.3, s * 2.6, s * 2.6); }
  X.restore();
  return [tx, ty];
}
// a simple hand outline (back of the hand from above), opening fingers toward +x when side = 1
export function drawHand(x, y, s, a = 1, side = 1, grip = 0) {
  if (a <= 0) return; X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(side, 1);
  X.fillStyle = 'rgba(200,170,140,.95)'; X.strokeStyle = 'rgba(90,60,40,.9)'; X.lineWidth = 3;
  X.beginPath(); X.ellipse(0, 0, s * .55, s * .42, 0, 0, TAU); X.fill(); X.stroke();                       // palm
  for (let k = 0; k < 4; k++) { const fy = -s * .3 + k * s * .2, len = s * (grip ? .35 : .6) * (k === 0 || k === 3 ? .85 : 1);
    X.beginPath(); X.roundRect(s * .35, fy - s * .08, len, s * .16, s * .08); X.fill(); X.stroke(); }
  X.beginPath(); X.roundRect(-s * .1, -s * .55, s * .5, s * .16, s * .08); X.fill(); X.stroke();          // thumb
  X.beginPath(); X.roundRect(-s * 1.3, -s * .3, s * .9, s * .6, s * .2); X.fill(); X.stroke();              // wrist
  X.restore();
}
function lamp(x, y, r, color, on, label) {
  X.save(); X.beginPath(); X.roundRect(x - r, y - r * .7, 2 * r, 1.4 * r, 6); X.fillStyle = on > 0 ? color : '#1a2129'; X.globalAlpha = .25 + .75 * on; X.fill();
  X.globalAlpha = 1; X.strokeStyle = '#56687c'; X.lineWidth = 2; X.stroke();
  if (on > 0) { const g = X.createRadialGradient(x, y, 0, x, y, r * 3.2); g.addColorStop(0, color.replace(')', `,${.45 * on})`).replace('rgb', 'rgba')); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4); }
  X.restore();
}
// whole cockpit. st: {L: pfd state, R: pfd state, warn 0-1 (red master warning lamps), ap 0-1 (green), apOff 0-1 (red AP-off lamp),
//   prio: {L, R} 0-1, sticks: {L: tilt, R: tilt}, stickGlow: {L, R}, hands: {L: [a, grip], R: [a, grip]}, flash 0-1 (lightning outside), tint (red/amber wash 0-1),
//   storm 0-1, seats 0-1, panelK (1 = normal)}
export function drawCockpit(t, st = {}, cam = { s: 1, x: 0, y: 0 }) {
  X.save(); X.translate(W / 2 + cam.x, H / 2 + cam.y); X.scale(cam.s, cam.s); X.translate(-W / 2, -H / 2);
  // windscreen: night outside, faint stars, lightning
  X.fillStyle = '#03060b'; X.fillRect(-200, -200, W + 400, 330);
  const fl = st.flash || 0; if (fl > 0) { const g = X.createRadialGradient(W * .3, 40, 0, W * .3, 40, 900); g.addColorStop(0, `rgba(190,210,255,${.55 * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(-200, -200, W + 400, 330); }
  X.fillStyle = 'rgba(200,220,255,.5)'; for (let i = 0; i < 70; i++) { const sx = (i * 397.3 + t * 6) % (W + 200) - 100, sy = (i * 61.7) % 110 + 10; X.fillRect(sx, sy, 2, 2); }
  if (st.storm) { X.strokeStyle = `rgba(150,180,220,${.35 * st.storm})`; X.lineWidth = 2; for (let i = 0; i < 60; i++) { const rx = ((i * 131 + t * 520) % (W + 200)) - 100, ry = (i * 37 + t * 900) % 130; X.beginPath(); X.moveTo(rx, ry); X.lineTo(rx - 14, ry + 26); X.stroke(); } }
  // window frames
  X.strokeStyle = '#2d3a48'; X.lineWidth = 26; X.beginPath(); X.moveTo(-200, 130); X.lineTo(W + 200, 130); X.stroke();
  X.lineWidth = 18; for (const fx of [520, 960, 1400]) { X.beginPath(); X.moveTo(fx, -200); X.lineTo(fx + (fx - 960) * .1, 130); X.stroke(); }
  // glareshield with lamps
  rr(80, 150, W - 160, 120, 20); X.fillStyle = '#161d26'; X.fill(); X.strokeStyle = '#3a4858'; X.lineWidth = 3; X.stroke();
  const wv = st.warn || 0;
  lamp(250, 210, 46, 'rgb(255,70,60)', wv); lamp(W - 250, 210, 46, 'rgb(255,70,60)', wv);
  lamp(400, 210, 30, 'rgb(90,220,120)', st.prio?.L || 0); lamp(W - 400, 210, 30, 'rgb(90,220,120)', st.prio?.R || 0);
  lamp(W / 2 - 70, 210, 34, 'rgb(90,220,120)', st.ap || 0); lamp(W / 2 + 70, 210, 34, 'rgb(255,70,60)', st.apOff || 0);
  // speaker waves when an alarm sounds
  if ((st.sound || 0) > 0) { X.save(); X.strokeStyle = `rgba(255,120,100,${.9 * st.sound})`; X.lineWidth = 5;
    for (const sx of [250, W - 250]) for (let k = 1; k <= 3; k++) { const ph = (t * 3 + k / 3) % 1; X.globalAlpha = st.sound * (1 - ph); X.beginPath(); X.arc(sx, 210, 50 + ph * 90, -0.7, 0.7); X.stroke(); X.beginPath(); X.arc(sx, 210, 50 + ph * 90, Math.PI - 0.7, Math.PI + 0.7); X.stroke(); } X.restore(); }
  // panel
  rr(60, 290, W - 120, 520, 24); X.fillStyle = '#0d141c'; X.fill(); X.strokeStyle = '#2f3c4a'; X.lineWidth = 3; X.stroke();
  drawPFD(PFD.L, st.L || {}, t); drawPFD(PFD.R, st.R || {}, t);
  // centre screens (engine / system displays, dim and generic)
  rr(850, 340, 220, 180, 8); X.fillStyle = '#06101a'; X.fill(); X.strokeStyle = '#3a4a5c'; X.stroke();
  for (const ex of [910, 1010]) { X.strokeStyle = '#6fe08a'; X.lineWidth = 6; X.beginPath(); X.arc(ex, 430, 38, Math.PI * .8, Math.PI * .8 + Math.PI * 1.2 * (.85 + .02 * Math.sin(t * 2 + ex))); X.stroke(); }
  rr(850, 540, 220, 180, 8); X.fillStyle = '#06101a'; X.fill(); X.strokeStyle = '#3a4a5c'; X.stroke();
  // side sticks at the outer consoles
  const sL = drawStick(120, 800, 62, st.sticks?.L, { active: (st.stickGlow?.L || 0) > .5, glow: st.stickGlow?.L || 0 });
  const sR = drawStick(W - 120, 800, 62, st.sticks?.R, { active: (st.stickGlow?.R || 0) > .5, glow: st.stickGlow?.R || 0 });
  // seat backs (empty outlines; no people)
  if ((st.seats ?? 1) > 0) { X.save(); X.globalAlpha = st.seats ?? 1;
    for (const bx of [520, W - 520]) { rr(bx - 200, 900, 400, 420, 60); X.fillStyle = '#0a0f15'; X.fill(); X.strokeStyle = '#3d4d60'; X.lineWidth = 4; X.stroke();
      rr(bx - 100, 832, 200, 100, 40); X.fill(); X.stroke(); } X.restore(); }
  if (st.hands) { const [aL, gL] = st.hands.L || [0, 0], [aR, gR] = st.hands.R || [0, 0];
    drawHand(sL[0] + 10, sL[1] + 50, 60, aL, 1, gL); drawHand(sR[0] - 10, sR[1] + 50, 60, aR, -1, gR); }
  if (st.tint) { X.fillStyle = `rgba(255,${120 + 40 * Math.sin(t * 6)},60,${.16 * st.tint})`; X.fillRect(-200, -200, W + 400, H + 400); }
  X.restore();
}
