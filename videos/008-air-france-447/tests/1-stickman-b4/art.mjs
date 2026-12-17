// Test 1 art: story-specific scenes for the AF447 comparison, drawn in code in the B4 drawing grammar
// (white round head, minimal black face, black stick body, white gloves, black contours, painted colour fields, cel shadows).
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const require = createRequire('C:/Users/azizk/.claude/skills/directing-stickman-videos/package.json');
const {createCanvas} = require('@napi-rs/canvas');
const OUT = fileURLToPath(new URL('./project/art/', import.meta.url));
const W = 1280, H = 720, INK = '#14110f';
const mk = () => { const c = createCanvas(W, H); return [c, c.getContext('2d')]; };
const save = (c, n) => fs.writeFileSync(OUT + n + '.png', c.toBuffer('image/png'));
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
const stroke = (g, w = 6) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function nightSky(g, y1 = 480) {
  g.fillStyle = lin(g, 0, 0, 0, y1, [[0, '#0b1230'], [0.6, '#1a2a5c'], [1, '#34508f']]); g.fillRect(0, 0, W, y1);
  seed = 11; for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,248,220,${0.25 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * W, rnd() * y1 * 0.8, 0.8 + rnd() * 1.8, 0, 7); g.fill(); }
}
function ocean(g, y0 = 480) {
  g.fillStyle = lin(g, 0, y0, 0, H, [[0, '#15325e'], [1, '#07142c']]); g.fillRect(0, y0, W, H - y0);
  g.strokeStyle = 'rgba(160,200,255,0.25)'; g.lineWidth = 3; seed = 5;
  for (let i = 0; i < 30; i++) { const x = rnd() * W, y = y0 + 12 + rnd() * (H - y0 - 30), l = 40 + rnd() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
  g.fillStyle = lin(g, 0, y0 - 2, 0, y0 + 12, [[0, 'rgba(120,170,255,0.5)'], [1, 'rgba(120,170,255,0)']]); g.fillRect(0, y0 - 2, W, 14);
}
// airliner, side view; (x,y) = fuselage centre, s = scale, rot in radians
function plane(g, x, y, s = 1, rot = 0, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const fus = () => { g.beginPath(); g.moveTo(-250, -10); g.bezierCurveTo(-250, -50, -200, -62, -140, -62); g.lineTo(150, -62); g.bezierCurveTo(250, -60, 300, -20, 306, 6); g.bezierCurveTo(290, 38, 230, 52, 150, 54); g.lineTo(-150, 54); g.bezierCurveTo(-215, 54, -250, 30, -250, -10); g.closePath(); };
  // far wing + tail fin behind
  g.beginPath(); g.moveTo(10, -40); g.lineTo(120, -125); g.lineTo(165, -125); g.lineTo(100, -40); g.closePath(); g.fillStyle = '#9aa4b5'; g.fill(); stroke(g, 6);
  g.beginPath(); g.moveTo(-215, -50); g.lineTo(-262, -168); g.lineTo(-198, -168); g.lineTo(-110, -62); g.closePath(); g.fillStyle = o.fin || '#2a4f9a'; g.fill(); stroke(g, 6);
  fus(); g.fillStyle = lin(g, 0, -62, 0, 54, [[0, '#ffffff'], [0.6, '#e6ebf2'], [1, '#aeb9ca']]); g.fill(); stroke(g, 7);
  g.save(); fus(); g.clip(); g.fillStyle = 'rgba(40,60,110,0.28)'; g.fillRect(-260, 22, 580, 40); g.restore();
  g.fillStyle = '#243a6b'; g.beginPath(); g.moveTo(232, -42); g.quadraticCurveTo(282, -38, 296, -8); g.lineTo(240, -12); g.closePath(); g.fill(); stroke(g, 4);
  for (let i = 0; i < 14; i++) { g.fillStyle = o.lit === false ? '#3a4658' : '#ffe9a8'; g.beginPath(); g.ellipse(-190 + i * 28, -22, 7, 9, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); }
  // near wing + engine
  g.beginPath(); g.moveTo(-30, 30); g.lineTo(-170, 150); g.lineTo(-110, 150); g.lineTo(90, 30); g.closePath(); g.fillStyle = '#c9d2e0'; g.fill(); stroke(g, 7);
  g.beginPath(); g.ellipse(-35, 100, 62, 30, 0.35, 0, 7); g.fillStyle = o.engine || '#8e9aaf'; g.fill(); stroke(g, 6);
  g.beginPath(); g.ellipse(-8, 112, 16, 22, 0.35, 0, 7); g.fillStyle = '#2b3446'; g.fill();
  g.restore();
}
function glove(g, x, y, r = 13) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); stroke(g, 4); }
// B4 character grammar: white round head, minimal black face, black stick body, white rounded gloves
function stick(g, x, y, s = 1, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 44); g.lineTo(0, 150); g.stroke();
  const ar = o.arms || [[-62, 110], [62, 110]]; ar.forEach(([ax, ay]) => { g.beginPath(); g.moveTo(0, 62); g.lineTo(ax, ay); g.stroke(); });
  g.beginPath(); g.moveTo(0, 150); g.lineTo(-34, 230); g.moveTo(0, 150); g.lineTo(34, 230); g.stroke();
  ar.forEach(([ax, ay]) => glove(g, ax, ay));
  g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fillStyle = lin(g, -40, -40, 40, 40, [[0, '#fff'], [1, '#dfe3ea']]); g.fill(); stroke(g, 6);
  g.fillStyle = INK;
  const t = o.tilt || 0; g.rotate(t);
  g.beginPath(); g.arc(-16, -6, 5, 0, 7); g.arc(16, -6, 5, 0, 7); g.fill();
  g.lineWidth = 5; g.beginPath();
  if (o.mood === 'worry') { g.moveTo(-14, 22); g.quadraticCurveTo(0, 10, 14, 22); } else { g.moveTo(-12, 18); g.lineTo(12, 18); }
  g.stroke();
  if (o.mood === 'worry') { g.beginPath(); g.moveTo(-26, -22); g.lineTo(-8, -16); g.moveTo(26, -22); g.lineTo(8, -16); g.stroke(); }
  g.restore();
}
function gauge(g, cx, cy, r, v, bad) {
  g.beginPath(); g.arc(cx, cy, r + 14, 0, 7); g.fillStyle = '#2b2f3a'; g.fill(); stroke(g, 6);
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = bad ? '#3a0f12' : '#0f2a22'; g.fill(); stroke(g, 5);
  g.strokeStyle = bad ? '#ff5a4d' : '#6fe0a8'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r - 14, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * Math.max(v, 0.02))); g.stroke();
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + 1.4 * i / 8); g.beginPath(); g.moveTo(cx + (r - 30) * Math.cos(a), cy + (r - 30) * Math.sin(a)); g.lineTo(cx + (r - 20) * Math.cos(a), cy + (r - 20) * Math.sin(a)); g.stroke(); }
  const a = Math.PI * (0.8 + 1.4 * v); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (r - 26) * Math.cos(a), cy + (r - 26) * Math.sin(a)); g.stroke();
  g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fillStyle = '#fff'; g.fill(); stroke(g, 3);
}

// ---- S1 opening: cockpit panel, gauge falls to zero
function cockpit(g, bad) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#0d0f1a'], [1, '#1b1630']]); g.fillRect(0, 0, W, H);
  g.beginPath(); g.moveTo(60, 40); g.lineTo(1220, 40); g.lineTo(1160, 330); g.lineTo(120, 330); g.closePath(); g.fillStyle = lin(g, 0, 40, 0, 330, [[0, '#0a1230'], [1, '#2a4378']]); g.fill(); stroke(g, 8);
  seed = 3; for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,248,220,0.7)'; g.beginPath(); g.arc(160 + rnd() * 960, 60 + rnd() * 240, 1 + rnd() * 1.6, 0, 7); g.fill(); }
  g.fillStyle = lin(g, 0, 330, 0, H, [[0, '#2a2f44'], [1, '#14172a']]); g.fillRect(0, 330, W, 390); g.beginPath(); g.moveTo(0, 330); g.lineTo(W, 330); stroke(g, 8);
  rr(g, 560, 380, 660, 250, 24); g.fillStyle = '#1b1f2e'; g.fill(); stroke(g, 7);
  gauge(g, 900, 505, 92, bad ? 0 : 0.72, bad);
  gauge(g, 680, 520, 52, 0.55, false); gauge(g, 1120, 520, 52, 0.5, false);
  if (bad) { rr(g, 800, 372, 200, 46, 10); g.fillStyle = '#d6322a'; g.fill(); stroke(g, 5); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('SPD', 900, 406); }
  stick(g, 380, 330, 1.15, {mood: bad ? 'worry' : 'calm', arms: [[-60, 150], [120, 175]]});
}
// ---- S3 pitot tube close-up
function pitot(g, ice) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#101a38'], [1, '#2b4577']]); g.fillRect(0, 0, W, H);
  g.beginPath(); g.moveTo(-10, 150); g.lineTo(520, 150); g.bezierCurveTo(720, 150, 880, 280, 960, 420); g.lineTo(-10, 560); g.closePath(); g.fillStyle = lin(g, 0, 150, 0, 560, [[0, '#f2f5fa'], [1, '#b3bdce']]); g.fill(); stroke(g, 8);
  g.beginPath(); g.moveTo(760, 330); g.lineTo(1100, 318); g.quadraticCurveTo(1135, 322, 1135, 345); g.quadraticCurveTo(1135, 368, 1100, 372); g.lineTo(760, 372); g.closePath(); g.fillStyle = lin(g, 0, 318, 0, 372, [[0, '#d7dde8'], [1, '#808ba0']]); g.fill(); stroke(g, 7);
  g.beginPath(); g.ellipse(1120, 345, 13, 22, 0, 0, 7); g.fillStyle = ice ? '#dff4ff' : '#10131c'; g.fill(); stroke(g, 5);
  if (ice) { seed = 21; for (let i = 0; i < 26; i++) { const x = 1085 + rnd() * 120, y = 300 + rnd() * 95, r = 6 + rnd() * 14; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + rnd(); g.moveTo(x, y); g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.strokeStyle = '#eaf8ff'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fillStyle = '#fff'; g.fill(); } }
  else { g.strokeStyle = 'rgba(190,225,255,0.55)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(1180 + i * 20, 290 + i * 22); g.lineTo(1250 + i * 8, 290 + i * 22); g.stroke(); } }
}
// ---- S4 clock and cabin lights
function clock(g, late) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#0b0d1b'], [1, '#1a1730']]); g.fillRect(0, 0, W, H);
  rr(g, 300, 80, 680, 250, 30); g.fillStyle = '#10131f'; g.fill(); stroke(g, 8);
  g.font = 'bold 190px Arial'; g.textAlign = 'center'; g.fillStyle = late ? '#ff7a4d' : '#ffd36a'; g.fillText(late ? '02:14' : '02:10', 640, 265);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = 190 + i * 82, y = 395 + r * 66; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fillStyle = '#ffe9b8'; g.fill(); stroke(g, 4); rr(g, x - 26, y + 24, 52, 24, 8); g.fillStyle = '#e8a35a'; g.fill(); stroke(g, 4); }
}
// ---- S5 puzzled pilot
function puzzled(g, q) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#121634'], [1, '#2a2650']]); g.fillRect(0, 0, W, H);
  g.fillStyle = '#1d2140'; g.fillRect(0, 560, W, 160); g.beginPath(); g.moveTo(0, 560); g.lineTo(W, 560); stroke(g, 7);
  stick(g, 640, 190, 1.45, {mood: q ? 'worry' : 'calm', tilt: q ? 0.18 : 0, arms: q ? [[-90, 70], [90, 40]] : [[-70, 130], [70, 130]]});
  if (q) { g.font = 'bold 150px Arial'; g.textAlign = 'center'; [[470, 170, -0.2], [820, 130, 0.18], [980, 260, 0.3]].forEach(([x, y, a], i) => { g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 10; g.strokeStyle = INK; g.strokeText('?', 0, 0); g.fillStyle = i == 1 ? '#ffd36a' : '#fff'; g.fillText('?', 0, 0); g.restore(); }); }
}
// ---- S6 engine + wing checks
function checks(g, on) {
  nightSky(g, 470); ocean(g, 470);
  plane(g, 600, 300, 1.25, 0, {engine: on ? '#5fd39a' : '#8e9aaf'});
  if (on) { const chk = (x, y) => { g.beginPath(); g.arc(x, y, 46, 0, 7); g.fillStyle = '#3ecf8e'; g.fill(); stroke(g, 7); g.beginPath(); g.moveTo(x - 20, y + 2); g.lineTo(x - 5, y + 18); g.lineTo(x + 24, y - 16); g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'round'; g.stroke(); }; chk(470, 520); chk(300, 520); }
}
// ---- S7 storm
function storm(g, bolt) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, bolt ? '#2a2f66' : '#10142e'], [1, '#27386a']]); g.fillRect(0, 0, W, H);
  const cl = (x, y, s, col) => { g.fillStyle = col; g.beginPath(); [[0, 0, 90], [80, -40, 100], [180, -10, 110], [270, 10, 90], [150, 50, 120]].forEach(([dx, dy, r]) => g.arc(x + dx * s, y + dy * s, r * s, 0, 7)); g.fill(); };
  cl(180, 160, 1.5, '#3a4170'); cl(700, 120, 1.6, '#2e3560'); cl(300, 210, 1.7, '#454d85'); cl(820, 200, 1.4, '#3b4377');
  if (bolt) { g.beginPath(); g.moveTo(1010, 110); g.lineTo(940, 300); g.lineTo(1005, 300); g.lineTo(920, 500); g.lineTo(1080, 270); g.lineTo(1015, 270); g.lineTo(1090, 110); g.closePath(); g.fillStyle = '#fff3a8'; g.fill(); stroke(g, 6); }
  ocean(g, 560);
  plane(g, 400, 420, 0.8, -0.04, {});
}
// ---- S8 falling plane / big question
function sky2(g) { nightSky(g, 520); ocean(g, 520); }
function ask(g, on) { sky2(g); plane(g, 360, 440, 0.7, 0.34, {}); if (on) { g.font = 'bold 380px Arial'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText('?', 900, 480); g.fillStyle = '#ff7a4d'; g.fillText('?', 900, 480); } }

const S = [
  ['s1_before', (g) => cockpit(g, false)], ['s1_after', (g) => cockpit(g, true)],
  ['s2_bg', (g) => { nightSky(g, 470); ocean(g, 470); }],
  ['s3_before', (g) => pitot(g, false)], ['s3_after', (g) => pitot(g, true)],
  ['s4_before', (g) => clock(g, false)], ['s4_after', (g) => clock(g, true)],
  ['s5_before', (g) => puzzled(g, false)], ['s5_after', (g) => puzzled(g, true)],
  ['s6_before', (g) => checks(g, false)], ['s6_after', (g) => checks(g, true)],
  ['s7_before', (g) => storm(g, false)], ['s7_after', (g) => storm(g, true)],
  ['s8_before', (g) => { sky2(g); plane(g, 420, 250, 0.9, 0, {}); }], ['s8_after', (g) => { sky2(g); plane(g, 520, 400, 0.9, 0.42, {}); }],
  ['s9_before', (g) => ask(g, false)], ['s9_after', (g) => ask(g, true)],
];
for (const [n, f] of S) { const [c, g] = mk(); f(g); save(c, n); }
// transparent plane sprites for layer motion
{ const c = createCanvas(760, 380), g = c.getContext('2d'); plane(g, 380, 190, 1, 0, {}); fs.writeFileSync(OUT + 'plane_sprite.png', c.toBuffer('image/png')); }
console.log('art written', S.length + 1);
