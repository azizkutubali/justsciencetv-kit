// Drawing helpers for chapters 6-8 (messages, search, chain of causes, gauge). No words except digits.
import * as E from '../core/engine.js';
const { X, W, H, COL, clamp, TAU } = E;
export const line = (pts, col, w = 3, a = 1, dash = null) => { X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'round'; X.lineJoin = 'round'; if (dash) X.setLineDash(dash); X.beginPath(); pts.forEach(([x, y], i) => i ? X.lineTo(x, y) : X.moveTo(x, y)); X.stroke(); X.restore(); };
export const box = (x, y, w, h, o = {}) => { X.save(); X.globalAlpha = o.a ?? 1; X.beginPath(); X.roundRect(x, y, w, h, o.r ?? 18); if (o.fill) { X.fillStyle = o.fill; X.fill(); } X.strokeStyle = o.col || COL.echo; X.lineWidth = o.w ?? 3; if (o.glow) { X.shadowColor = o.col || COL.echo; X.shadowBlur = o.glow; } X.stroke(); X.restore(); };
export const glow = (x, y, r, rgb, a) => { if (a <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); };
export function nightGrad(top = '#02060c', bot = '#0a1a30') { const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); X.fillStyle = g; X.fillRect(0, 0, W, H); }
export function dish(x, y, s, a = 1) { X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s); X.strokeStyle = COL.echo; X.lineWidth = 4; X.fillStyle = '#14283e';
  X.beginPath(); X.ellipse(0, -60, 80, 50, -0.6, 0, TAU); X.fill(); X.stroke(); X.beginPath(); X.moveTo(0, -55); X.lineTo(-48, -118); X.stroke();
  X.beginPath(); X.moveTo(8, -20); X.lineTo(30, 70); X.moveTo(8, -20); X.lineTo(-24, 70); X.moveTo(-60, 70); X.lineTo(66, 70); X.stroke(); X.restore(); }
export function recorder(x, y, s, a = 1) { X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s);
  X.fillStyle = '#ff8a2a'; X.strokeStyle = '#ffe2c4'; X.lineWidth = 3; X.beginPath(); X.roundRect(-110, -45, 150, 90, 14); X.fill(); X.stroke();
  X.beginPath(); X.ellipse(60, 0, 46, 46, 0, 0, TAU); X.fill(); X.stroke(); X.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) X.fillRect(-92 + i * 40, -45, 18, 90);
  X.restore(); }
export function bubbles(t, x, y, n, spread, a = 1) { X.save(); X.strokeStyle = 'rgba(190,230,255,.7)'; X.lineWidth = 2;
  for (let i = 0; i < n; i++) { const u = (t * (.18 + (i % 5) * .03) + i * .137) % 1; X.globalAlpha = a * (1 - u) * .8; X.beginPath(); X.arc(x + Math.sin(i * 7.3 + t) * spread * (.3 + u * .5), y - u * 520, 4 + (i % 4) * 3, 0, TAU); X.stroke(); } X.restore(); }
export function seabed(t, k = 1) {   // mountain range on the sea floor
  nightGrad('#031426', '#000408');
  const ridge = (base, amp, col, ph) => { X.beginPath(); X.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) X.lineTo(x, base - amp * Math.abs(Math.sin(x * .0042 + ph)) - amp * .35 * Math.abs(Math.sin(x * .013 + ph * 2))); X.lineTo(W, H); X.closePath(); X.fillStyle = col; X.fill(); X.strokeStyle = 'rgba(179,219,255,.45)'; X.lineWidth = 2; X.stroke(); };
  ridge(760, 260 * k, '#0b1c30', .4); ridge(880, 170 * k, '#102840', 1.9);
  for (let i = 0; i < 60; i++) { const u = (i * .618 + t * .012) % 1; X.fillStyle = 'rgba(200,230,255,.35)'; X.fillRect((i * 331) % W, u * H, 3, 3); } }
export function sub(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s);
  const g = X.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(255,240,190,.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(20, 30); X.lineTo(-180, 430); X.lineTo(240, 430); X.closePath(); X.fill();
  X.fillStyle = '#e8b93a'; X.strokeStyle = '#fff1cc'; X.lineWidth = 3; X.beginPath(); X.roundRect(-150, -36, 300, 72, 36); X.fill(); X.stroke();
  X.beginPath(); X.moveTo(-150, 0); X.lineTo(-196, -40); X.lineTo(-196, 40); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#fff6c8'; X.beginPath(); X.arc(110, 10, 16, 0, TAU); X.fill(); X.restore(); }
export function wreckShape(x, y, s, a) { X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s); X.strokeStyle = '#cfe4ff'; X.lineWidth = 3; X.fillStyle = 'rgba(179,219,255,.14)';
  const piece = pts => { X.beginPath(); pts.forEach(([px, py], i) => i ? X.lineTo(px, py) : X.moveTo(px, py)); X.closePath(); X.fill(); X.stroke(); };
  piece([[-220, 10], [-90, -14], [-70, 22], [-200, 40]]); piece([[-30, 4], [110, -6], [96, 34], [-24, 30]]); piece([[140, 30], [190, -60], [214, 28]]); piece([[-120, 56], [-40, 46], [-60, 70]]); X.restore(); }
export function chainBoxes(lit, drop = 0) {   // five causes as linked boxes; lit[i] in 0..1; drop: the middle one falls away
  const bw = 290, gap = 70, x0 = (W - (5 * bw + 4 * gap)) / 2, y = 330;
  for (let i = 0; i < 4; i++) { const broken = drop > 0 && (i === 1 || i === 2); const a = Math.min(lit[i], lit[i + 1]); line([[x0 + i * (bw + gap) + bw, y + 150], [x0 + (i + 1) * (bw + gap), y + 150]], broken ? COL.red : COL.warm, 10, broken ? a * (1 - drop) : a); }
  for (let i = 0; i < 5; i++) { const x = x0 + i * (bw + gap), dy = i === 2 ? drop * 260 : 0, a = .18 + .82 * lit[i] - (i === 2 ? .55 * drop : 0);
    box(x, y + dy, bw, 300, { col: lit[i] > .5 ? COL.warm : COL.echo, a: Math.max(.1, a), fill: 'rgba(14,30,48,.9)', glow: lit[i] > .5 ? 22 : 0, w: 4 }); }
  return { x: i => x0 + i * (bw + gap) + bw / 2, y: i => y + 150 + (i === 2 ? drop * 260 : 0) };
}
export function aoaGauge(cx, cy, r, deg, a = 1) {   // angle of the wing against the air: green low, red high
  X.save(); X.globalAlpha = a; const A = d => Math.PI - (d + 5) / 30 * Math.PI;
  const arc = (d0, d1, col) => { X.strokeStyle = col; X.lineWidth = r * .14; X.beginPath(); X.arc(cx, cy, r, -A(d0), -A(d1)); X.stroke(); };
  arc(-5, 10, '#6fe09a'); arc(10, 15, COL.warm); arc(15, 25, COL.red);
  const th = -A(clamp(deg, -5, 25)); line([[cx, cy], [cx + Math.cos(th) * r * .86, cy + Math.sin(th) * r * .86]], '#ffffff', 14, a);
  X.fillStyle = '#fff'; X.beginPath(); X.arc(cx, cy, 20, 0, TAU); X.fill(); X.restore(); }
