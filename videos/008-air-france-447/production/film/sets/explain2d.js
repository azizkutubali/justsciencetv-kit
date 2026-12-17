// Explainer pictures for chapters 2-5, drawn in 2D, big and bright for phone screens. Generic drawings, no people (hands only).
import { X, W, H, COL, TAU, FONT_THIN, FONT_MONO, clamp, lerp, seg, ss, eio, eo, writeText } from '../core/engine.js';
import { drawStick, drawHand } from './cockpit2d.js';

const rr = (x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, r); };
const arrow = (x0, y0, x1, y1, col, wdt = 8, head = 26) => { const a = Math.atan2(y1 - y0, x1 - x0); X.strokeStyle = col; X.fillStyle = col; X.lineWidth = wdt; X.lineCap = 'round';
  X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1 - Math.cos(a) * head * .6, y1 - Math.sin(a) * head * .6); X.stroke();
  X.beginPath(); X.moveTo(x1, y1); X.lineTo(x1 - Math.cos(a - .45) * head, y1 - Math.sin(a - .45) * head); X.lineTo(x1 - Math.cos(a + .45) * head, y1 - Math.sin(a + .45) * head); X.fill(); };
export { arrow };

// ---------------------------------------------------------------- a car with a hand out of the window
// st: {speed 0-1 (wind arrows and road), tilt deg (+ = front edge up), lift px (hand up), drop px, tumble 0-1 (turbulent wind), push 0-1 (pressure arrow)}
export function drawCar(t, st = {}) {
  const sp = st.speed ?? .5, Z = st.zoom ?? 1.9;
  X.save(); X.translate(W / 2, H / 2 - 40); X.scale(Z, Z); X.translate(-(820 + 150 + 120), -(640 - 120));
  // night road, moving dashes
  X.fillStyle = '#0a1220'; X.fillRect(0, 700, W, 380);
  X.strokeStyle = 'rgba(230,236,244,.75)'; X.lineWidth = 8; X.setLineDash([90, 90]); X.lineDashOffset = t * 900 * (0.4 + sp); X.beginPath(); X.moveTo(0, 860); X.lineTo(W, 860); X.stroke(); X.setLineDash([]);
  for (let i = 0; i < 8; i++) { const x = W - ((i * 300 + t * 500 * (0.4 + sp)) % (W + 300)); X.fillStyle = 'rgba(120,150,190,.25)'; X.fillRect(x, 560 - (i % 3) * 40, 14, 140 + (i % 3) * 40); }   // posts going by
  // car body (side view, facing right), in natural colours: a dark red car, grey glass, black tyres
  const cx = 820, cy = 640;
  X.fillStyle = '#7a1f24'; X.strokeStyle = '#e6c9c9'; X.lineWidth = 3;
  X.beginPath(); X.moveTo(cx - 520, cy + 40); X.lineTo(cx - 500, cy - 40); X.lineTo(cx - 300, cy - 70); X.lineTo(cx - 170, cy - 200); X.lineTo(cx + 170, cy - 205); X.lineTo(cx + 300, cy - 75);
  X.lineTo(cx + 500, cy - 50); X.lineTo(cx + 530, cy + 40); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#4a5866'; X.beginPath(); X.moveTo(cx - 150, cy - 185); X.lineTo(cx + 10, cy - 188); X.lineTo(cx + 10, cy - 80); X.lineTo(cx - 270, cy - 78); X.closePath(); X.fill();
  X.beginPath(); X.moveTo(cx + 40, cy - 188); X.lineTo(cx + 160, cy - 190); X.lineTo(cx + 270, cy - 82); X.lineTo(cx + 40, cy - 80); X.closePath(); X.fill();
  for (const wx of [cx - 330, cx + 330]) { X.fillStyle = '#111'; X.beginPath(); X.arc(wx, cy + 50, 72, 0, TAU); X.fill(); X.fillStyle = '#8a96a4'; X.beginPath(); X.arc(wx, cy + 50, 30, 0, TAU); X.fill();
    X.strokeStyle = '#333'; X.lineWidth = 4; for (let k = 0; k < 5; k++) { const a = -t * 14 * (0.4 + sp) + k * TAU / 5; X.beginPath(); X.moveTo(wx, cy + 50); X.lineTo(wx + Math.cos(a) * 30, cy + 50 + Math.sin(a) * 30); X.stroke(); } }
  // the arm and hand out of the front window, palm flat, tilt about the wrist
  const hx = cx + 150, hy = cy - 120 - (st.lift || 0) + (st.drop || 0), tilt = (st.tilt || 0) * Math.PI / 180;
  X.fillStyle = 'rgba(200,170,140,1)'; X.strokeStyle = 'rgba(90,60,40,1)'; X.lineWidth = 3;
  X.beginPath(); X.moveTo(cx + 20, cy - 110); X.lineTo(hx - 40, hy - 16); X.lineTo(hx - 40, hy + 16); X.lineTo(cx + 20, cy - 80); X.closePath(); X.fill(); X.stroke();
  X.save(); X.translate(hx, hy); X.rotate(-tilt); rr(-45, -18, 150, 36, 18); X.fill(); X.stroke(); X.restore();   // the flat hand, seen edge-on
  // the wind: lines from ahead (the right) flowing past the hand; tumbling behind it when tilted too far
  const tum = st.tumble || 0;
  for (let k = -3; k <= 3; k++) {
    const y0 = hy + k * 34; X.beginPath();
    for (let x = hx + 620; x >= hx - 380; x -= 10) {
      let y = y0; const dx = x - hx;
      if (Math.abs(dx) < 140) y += -Math.sign(k + .01) * 18 * Math.cos(dx / 140 * Math.PI / 2) * (1 + Math.abs(st.tilt || 0) / 20) + (k <= 0 ? -1 : 1) * 0;
      if (dx < -60 && k <= 0) y += tum * Math.sin(x * .05 + t * 12 + k) * 26 * clamp(-dx / 200, 0, 1);
      x === hx + 620 ? X.moveTo(x, y) : X.lineTo(x, y);
    }
    X.strokeStyle = 'rgba(200,230,255,.85)'; X.lineWidth = 3; X.setLineDash([30, 26]); X.lineDashOffset = t * 420 * (0.4 + sp); X.stroke(); X.setLineDash([]);
  }
  // pressure arrow on the palm
  if ((st.push || 0) > 0) { const L = 60 + 150 * (st.push || 0); X.globalAlpha = clamp(st.push * 3); arrow(hx + 120 + L, hy, hx + 110, hy, COL.warm, 10 + 8 * st.push, 32); X.globalAlpha = 1; }
  if ((st.liftArrow || 0) > 0) { X.globalAlpha = st.liftArrow; arrow(hx + 30, hy - 30, hx + 30, hy - 30 - 120 * st.liftArrow, '#7ee07e', 12, 32); X.globalAlpha = 1; }
  if ((st.dropArrow || 0) > 0) { X.globalAlpha = st.dropArrow; arrow(hx + 30, hy + 30, hx + 30, hy + 30 + 120 * st.dropArrow, COL.red, 12, 32); X.globalAlpha = 1; }
  X.restore();
}

// ---------------------------------------------------------------- fly-by-wire: hand on stick -> computer -> wing surfaces; a shield
// st: {link 0-1 (lines drawn), signal 0-1 (pulses), pull (stick back 0-1), surf deg (control surface), shield 0-1, crack 0-1, speedBad 0-1, mode 0 green / 1 amber,
//      angle deg (wing angle gauge), limit deg, direct 0-1 (the crossed direct link)}
export function drawFBW(t, st = {}) {
  X.save(); X.translate(W / 2, H / 2); X.scale(1.1, 1.1); X.translate(-W / 2, -H / 2 - 20);
  // stick and hand (left)
  const [tx, ty] = drawStick(300, 640, 120, { x: 0, y: st.pull || 0 }, { active: true, glow: .4 });
  drawHand(tx + 20, ty + 120, 110, 1, 1, 1);
  // computer box (middle)
  const bx = 820, by = 470; rr(bx - 150, by - 110, 300, 220, 24); X.fillStyle = '#0e1a28'; X.fill(); X.strokeStyle = st.mode ? COL.warm : '#7ee07e'; X.lineWidth = 6; X.stroke();
  for (let i = 0; i < 6; i++) { X.strokeStyle = 'rgba(179,219,255,.6)'; X.lineWidth = 4; X.beginPath(); X.moveTo(bx - 150, by - 70 + i * 28); X.lineTo(bx - 180, by - 70 + i * 28); X.moveTo(bx + 150, by - 70 + i * 28); X.lineTo(bx + 180, by - 70 + i * 28); X.stroke(); }
  rr(bx - 90, by - 60, 180, 120, 12); X.fillStyle = st.mode ? 'rgba(242,196,141,.25)' : 'rgba(126,224,126,.18)'; X.fill();
  // speed inputs coming into the box from above (three sources); red and broken when bad
  for (let i = 0; i < 3; i++) { const x = bx - 60 + i * 60; X.strokeStyle = st.speedBad > 0 ? `rgba(255,140,120,${.4 + .6 * st.speedBad})` : 'rgba(179,219,255,.8)'; X.lineWidth = 6;
    X.setLineDash(st.speedBad > 0 ? [14, 14] : []); X.beginPath(); X.moveTo(x, by - 280); X.lineTo(x, by - 110); X.stroke(); X.setLineDash([]);
    X.fillStyle = X.strokeStyle; X.beginPath(); X.arc(x, by - 290, 14, 0, TAU); X.fill(); }
  // the wing, seen from behind-above with an aileron / elevator surface that moves
  const wx = 1480, wy = 520; X.fillStyle = '#1b2a3c'; X.strokeStyle = '#e8f2ff'; X.lineWidth = 5;
  X.beginPath(); X.moveTo(wx - 260, wy + 30); X.lineTo(wx + 300, wy - 70); X.lineTo(wx + 330, wy - 20); X.lineTo(wx - 240, wy + 90); X.closePath(); X.fill(); X.stroke();
  X.save(); X.translate(wx + 40, wy + 50); X.rotate((st.surf || 0) * Math.PI / 180); rr(-120, 0, 260, 30, 6); X.fillStyle = '#2c4460'; X.fill(); X.strokeStyle = COL.warm; X.stroke(); X.restore();
  // links with travelling pulses
  const link = st.link ?? 1, pulse = (x0, y0, x1, y1, k) => { X.strokeStyle = 'rgba(179,219,255,.85)'; X.lineWidth = 6; X.beginPath(); X.moveTo(x0, y0); X.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); X.stroke();
    if ((st.signal || 0) > 0 && k >= 1) for (let j = 0; j < 3; j++) { const u = (t * 1.1 + j / 3) % 1; X.fillStyle = `rgba(255,255,255,${st.signal})`; X.beginPath(); X.arc(lerp(x0, x1, u), lerp(y0, y1, u), 10, 0, TAU); X.fill(); } };
  pulse(380, 560, bx - 180, by, clamp(link * 2)); pulse(bx + 180, by, wx - 200, wy + 40, clamp(link * 2 - 1));
  if ((st.direct || 0) > 0) { X.globalAlpha = st.direct; X.strokeStyle = 'rgba(255,140,120,.9)'; X.lineWidth = 6; X.setLineDash([18, 16]); X.beginPath(); X.moveTo(380, 760); X.quadraticCurveTo(900, 960, wx - 100, wy + 120); X.stroke(); X.setLineDash([]);
    X.lineWidth = 12; X.beginPath(); X.moveTo(870, 830); X.lineTo(950, 910); X.moveTo(950, 830); X.lineTo(870, 910); X.stroke(); X.globalAlpha = 1; }
  // the shield over the wing (protection against the stall)
  const sh = st.shield || 0; if (sh > 0) { const sx = wx + 20, sy = wy - 210, cr = st.crack || 0; X.save(); X.globalAlpha = sh;
    X.beginPath(); X.moveTo(sx, sy - 120); X.quadraticCurveTo(sx + 120, sy - 100, sx + 110, sy - 10); X.quadraticCurveTo(sx + 90, sy + 90, sx, sy + 130); X.quadraticCurveTo(sx - 90, sy + 90, sx - 110, sy - 10); X.quadraticCurveTo(sx - 120, sy - 100, sx, sy - 120); X.closePath();
    X.fillStyle = 'rgba(126,224,126,.22)'; X.fill(); X.strokeStyle = '#7ee07e'; X.lineWidth = 7; X.shadowColor = '#7ee07e'; X.shadowBlur = 20; X.stroke(); X.shadowBlur = 0;
    if (cr > 0) { X.strokeStyle = `rgba(255,255,255,${cr})`; X.lineWidth = 5; X.beginPath(); X.moveTo(sx - 10, sy - 118); X.lineTo(sx + 15, sy - 50); X.lineTo(sx - 20, sy); X.lineTo(sx + 25, sy + 60); X.lineTo(sx, sy + 128); X.moveTo(sx + 15, sy - 50); X.lineTo(sx + 70, sy - 40); X.moveTo(sx - 20, sy); X.lineTo(sx - 80, sy + 20); X.stroke(); }
    X.restore(); }
  // wing angle gauge (bottom right): needle and a limit mark the protection holds it to
  if (st.angle !== undefined) { const gx = 1480, gy = 860, R = 130; X.strokeStyle = 'rgba(179,219,255,.8)'; X.lineWidth = 5; X.beginPath(); X.arc(gx, gy, R, Math.PI, Math.PI * 1.75); X.stroke();
    const lim = Math.PI + (st.limit ?? 15) / 30 * Math.PI * .75; X.strokeStyle = COL.red; X.lineWidth = 8; X.beginPath(); X.arc(gx, gy, R, lim, Math.PI * 1.75); X.stroke();
    const a = Math.PI + clamp(st.angle / 30, 0, 1.05) * Math.PI * .75; X.strokeStyle = '#fff'; X.lineWidth = 8; X.lineCap = 'round'; X.beginPath(); X.moveTo(gx, gy); X.lineTo(gx + Math.cos(a) * (R - 12), gy + Math.sin(a) * (R - 12)); X.stroke();
    X.fillStyle = '#fff'; X.beginPath(); X.arc(gx, gy, 10, 0, TAU); X.fill(); }
  X.restore();
}

// ---------------------------------------------------------------- the altitude timeline 02:10 -> 02:15
// The altitude curve is SCHEMATIC between sourced points: 35,000 ft at 02:10:05, about 38,000 ft near 02:11, sea level at 02:14:28.
export const TL = { x0: 230, x1: 1760, y0: 800, y1: 150, t0: 600, t1: 900 };   // seconds after 02:00 on x (02:10:00 .. 02:15:00)
const tx = s => lerp(TL.x0, TL.x1, (s - TL.t0) / (TL.t1 - TL.t0));
const ay = ft => lerp(TL.y0, TL.y1, ft / 40000);
export function altAt(s) {                                       // schematic altitude (ft) at s seconds after 02:00
  if (s <= 605) return 35000; if (s <= 660) return lerp(35000, 38000, ss((s - 605) / 55));
  if (s >= 868) return 0; const u = (s - 660) / (868 - 660); return 38000 * (1 - (0.35 * u + 0.65 * u * u));
}
// st: {grow 0-1 (curve drawn up to), marks: [{s, a, col}], stopAt (s) , planeA, clockA}
export function drawTimeline(t, st = {}) {
  X.save();
  X.strokeStyle = 'rgba(179,219,255,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(TL.x0, TL.y0); X.lineTo(TL.x1, TL.y0); X.stroke();
  for (let m = 10; m <= 15; m++) { const x = tx(m * 60); X.beginPath(); X.moveTo(x, TL.y0); X.lineTo(x, TL.y0 + 18); X.stroke();
    X.fillStyle = COL.t1; X.font = `300 46px ${FONT_THIN}`; X.textAlign = 'center'; X.fillText(`02:${m}`, x, TL.y0 + 70); }
  for (const ft of [35000, 38000]) { const y = ay(ft); X.strokeStyle = 'rgba(179,219,255,.22)'; X.setLineDash([8, 10]); X.beginPath(); X.moveTo(TL.x0, y); X.lineTo(TL.x1, y); X.stroke(); X.setLineDash([]);
    X.fillStyle = COL.t2; X.font = `300 38px ${FONT_THIN}`; X.textAlign = 'right'; X.fillText(ft.toLocaleString('en-US'), TL.x0 - 14, y + (ft === 38000 ? -8 : 34)); }
  X.fillStyle = COL.t2; X.textAlign = 'right'; X.fillText('0', TL.x0 - 14, TL.y0 + 12);
  const end = lerp(605, 868, clamp(st.grow ?? 0));
  X.strokeStyle = COL.warm; X.lineWidth = 7; X.shadowColor = COL.warm; X.shadowBlur = 12; X.beginPath();
  for (let s = 605; s <= end; s += 1) { const x = tx(s), y = ay(altAt(s)); s === 605 ? X.moveTo(x, y) : X.lineTo(x, y); } X.stroke(); X.shadowBlur = 0;
  for (const mk of st.marks || []) { if ((mk.a || 0) <= 0) continue; const x = tx(mk.s); X.globalAlpha = mk.a; X.strokeStyle = mk.col || COL.t1; X.lineWidth = 4; X.setLineDash([10, 8]);
    X.beginPath(); X.moveTo(x, TL.y1 - 40); X.lineTo(x, TL.y0); X.stroke(); X.setLineDash([]); X.fillStyle = mk.col || COL.t1; X.beginPath(); X.arc(x, ay(altAt(mk.s)), 13, 0, TAU); X.fill();
    if (mk.icon === 'door') { rr(x - 22, TL.y1 - 110, 44, 64, 4); X.strokeStyle = mk.col; X.lineWidth = 4; X.stroke(); X.beginPath(); X.arc(x + 10, TL.y1 - 76, 4, 0, TAU); X.fill(); }
    if (mk.icon === 'warn') { X.beginPath(); X.moveTo(x, TL.y1 - 116); X.lineTo(x + 34, TL.y1 - 56); X.lineTo(x - 34, TL.y1 - 56); X.closePath(); X.fill(); }
    if (mk.icon === 'ap') { rr(x - 30, TL.y1 - 100, 60, 44, 8); X.fill(); }
    X.globalAlpha = 1; }
  // the plane riding the curve, nose up after the climb
  if ((st.planeA || 0) > 0) { const s = end, x = tx(s), y = ay(altAt(s)), pitch = s > 615 ? 14 : 0; X.save(); X.globalAlpha = st.planeA; X.translate(x, y - 46); X.rotate(-pitch * Math.PI / 180); X.scale(1.9, 1.9);
    X.fillStyle = '#e8f2ff'; X.beginPath(); X.moveTo(40, 0); X.lineTo(-34, -7); X.lineTo(-40, -24); X.lineTo(-30, -6); X.lineTo(-34, 7); X.closePath(); X.fill(); X.fillRect(-8, -3, 22, 18); X.restore(); }
  X.restore();
  return { tx, ay };
}

// ---------------------------------------------------------------- small pictures
export function thermometer(x, y, k, a = 1) {                    // k: 1 warm .. 0 far below freezing
  X.save(); X.globalAlpha = a; rr(x - 26, y - 220, 52, 260, 26); X.fillStyle = '#0d1824'; X.fill(); X.strokeStyle = '#cfe0f0'; X.lineWidth = 5; X.stroke();
  X.beginPath(); X.arc(x, y + 60, 48, 0, TAU); X.fill(); X.stroke(); X.fillStyle = k > .5 ? '#e05a4a' : '#7cc4ff';
  X.beginPath(); X.arc(x, y + 60, 36, 0, TAU); X.fill(); const top = lerp(y + 20, y - 200, clamp(k)); X.fillRect(x - 14, top, 28, y + 40 - top);
  X.strokeStyle = '#cfe0f0'; X.lineWidth = 3; for (let i = 0; i < 9; i++) { const yy = y - 190 + i * 26; X.beginPath(); X.moveTo(x + 26, yy); X.lineTo(x + 46, yy); X.stroke(); }
  X.strokeStyle = '#ffffff'; X.lineWidth = 5; X.beginPath(); X.moveTo(x - 60, y - 60); X.lineTo(x - 26, y - 60); X.stroke();   // the freezing mark
  X.restore();
}
export function planeIcon(x, y, s, a = 1, col = '#e8f2ff', pitch = 0) {   // side view silhouette
  X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(-pitch * Math.PI / 180); X.scale(s, s); X.fillStyle = col;
  X.beginPath(); X.moveTo(60, 0); X.quadraticCurveTo(58, -8, 44, -9); X.lineTo(-48, -9); X.lineTo(-62, -34); X.lineTo(-52, -34); X.lineTo(-34, -9); X.lineTo(-40, 6); X.lineTo(44, 7); X.quadraticCurveTo(58, 6, 60, 0); X.fill();
  X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.moveTo(18, 2); X.lineTo(-14, 22); X.lineTo(-24, 22); X.lineTo(-4, 2); X.fill(); X.restore();
}
export function tubeIcon(x, y, s, col, a = 1, ice = 0) {          // a pitot tube in profile: mast and tube
  X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s); X.fillStyle = col; X.strokeStyle = '#e8f2ff'; X.lineWidth = 2 / s;
  X.beginPath(); X.moveTo(-40, 40); X.lineTo(-20, 40); X.lineTo(10, -2); X.lineTo(-6, -2); X.closePath(); X.fill(); X.stroke();
  X.beginPath(); X.roundRect(-20, -10, 110, 18, 9); X.fill(); X.stroke();
  if (ice > 0) { X.fillStyle = `rgba(220,240,255,${.9 * ice})`; X.beginPath(); X.ellipse(92, -1, 16 * ice + 4, 16 * ice + 2, 0, 0, TAU); X.fill(); }
  X.restore();
}
// a heartbeat trace; rate in beats per second; narrows: tunnel vignette 0-1
export function heartTrace(t, rate, a = 1, y = 520) {
  X.save(); X.globalAlpha = a; X.strokeStyle = '#ff7a6a'; X.lineWidth = 7; X.shadowColor = '#ff7a6a'; X.shadowBlur = 14; X.beginPath();
  for (let x = 0; x <= W; x += 6) { const ph = ((x / W) * 3.2 * rate - t * rate) % 1, p = ph < 0 ? ph + 1 : ph;
    const yy = y - (p > .30 && p < .34 ? 200 * Math.sin((p - .30) / .04 * Math.PI) : p > .34 && p < .37 ? -70 * Math.sin((p - .34) / .03 * Math.PI) : p > .5 && p < .6 ? 30 * Math.sin((p - .5) / .1 * Math.PI) : 0);
    x ? X.lineTo(x, yy) : X.moveTo(x, yy); } X.stroke(); X.restore();
}
export function tunnel(k) { if (k <= 0) return; const g = X.createRadialGradient(W / 2, H / 2, lerp(H, H * .18, k), W / 2, H / 2, lerp(H * 1.4, H * .55, k)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.96)'); X.fillStyle = g; X.fillRect(0, 0, W, H); }
export function alarmClock(x, y, t, ring) {                       // a bedside alarm clock, ringing (it shakes, waves come off it)
  const jig = ring ? Math.sin(t * 60) * 6 * ring : 0; X.save(); X.translate(x + jig, y);
  X.fillStyle = '#c8ccd2'; X.strokeStyle = '#ffffff'; X.lineWidth = 5; X.beginPath(); X.arc(0, 0, 150, 0, TAU); X.fill(); X.stroke();
  X.fillStyle = '#0c1218'; X.beginPath(); X.arc(0, 0, 124, 0, TAU); X.fill();
  for (const sx of [-1, 1]) { X.fillStyle = '#c8ccd2'; X.beginPath(); X.arc(sx * 110, -130, 50, Math.PI, 0); X.fill(); X.fillRect(sx * 70 - 10, 120, 20, 70); }
  X.strokeStyle = '#ffffff'; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, -80); X.moveTo(0, 0); X.lineTo(55, 30); X.stroke();
  if (ring) for (let k = 1; k <= 3; k++) { const ph = (t * 2.5 + k / 3) % 1; X.strokeStyle = `rgba(255,220,160,${ring * (1 - ph)})`; X.lineWidth = 6; X.beginPath(); X.arc(0, -40, 190 + ph * 120, -2.6, -0.5); X.stroke(); }
  X.restore();
}
export function bubble(x, y, r, a, drawInside, tail = [0, 0]) {    // a thought bubble with three small circles toward tail
  if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(14,26,40,.92)'; X.strokeStyle = '#e8f2ff'; X.lineWidth = 5;
  X.beginPath(); X.ellipse(x, y, r * 1.25, r, 0, 0, TAU); X.fill(); X.stroke();
  for (let k = 1; k <= 3; k++) { const u = k / 4; X.beginPath(); X.arc(lerp(x, tail[0], .55 + u * .45), lerp(y + r, tail[1], .55 + u * .45), 18 - k * 4, 0, TAU); X.fill(); X.stroke(); }
  X.save(); X.beginPath(); X.ellipse(x, y, r * 1.2, r * .95, 0, 0, TAU); X.clip(); drawInside(x, y, r); X.restore(); X.restore();
}
export function speedDial(x, y, r, v, a = 1) {                    // a round speedometer, needle at v (0-1)
  X.save(); X.globalAlpha = a; X.strokeStyle = '#e8f2ff'; X.lineWidth = 6; X.beginPath(); X.arc(x, y, r, Math.PI * .75, Math.PI * 2.25); X.stroke();
  for (let i = 0; i <= 8; i++) { const an = Math.PI * .75 + i / 8 * Math.PI * 1.5; X.beginPath(); X.moveTo(x + Math.cos(an) * r * .8, y + Math.sin(an) * r * .8); X.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); X.stroke(); }
  const an = Math.PI * .75 + clamp(v) * Math.PI * 1.5; X.strokeStyle = COL.warm; X.lineWidth = 8; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(an) * r * .85, y + Math.sin(an) * r * .85); X.stroke(); X.restore();
}
export function warnBars(x, y, w, h, t, st) {                    // a time strip of the alarm: on/off pattern, one long 54 s run
  X.save(); X.strokeStyle = 'rgba(179,219,255,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(x, y + h); X.lineTo(x + w, y + h); X.stroke();
  for (const [a, b] of st.runs) { const u = clamp((st.grow - a) / (b - a)); if (u <= 0) continue; X.fillStyle = b - a > .3 ? 'rgba(255,90,70,.95)' : 'rgba(255,120,100,.85)'; X.fillRect(x + a * w, y, (b - a) * w * u, h); }
  X.restore();
}
