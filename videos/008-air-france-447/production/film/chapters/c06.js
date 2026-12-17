// CHAPTER 6 (C06): The plane's last messages. 396.4 - 437.067 s (frames 11892-13112).
// Facts: 24 automatic maintenance messages between 02:10 and 02:14 (5 failure reports, 19 warnings); no distress message;
// debris found from June 2009 (shown only as small pale pieces on calm water); recorders missing until 2011.
import * as E from '../core/engine.js';
import * as K from '../sets/end2d.js';
import { planeIcon } from '../sets/explain2d.js';
const { THREE, fr, PV, COL, X, W, H, lerp, seg, ss, clamp, TAU } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const CH = { id: 'c06', f0: 11892, f1: 13112 };
const C = { G1: fr(11892), G2: fr(12200), G3: fr(12476), G4: fr(12573), G5: fr(12786), G6: fr(13047), END: fr(13112) };
// 396.400 406.667 415.867 419.100 426.200 434.900 437.067
const qa = (t, a, b) => ss(seg(t, a, a + .4)) * (b ? 1 - ss(seg(t, b - .4, b)) : 1);

E.SHOTS.push(
  { id: 'c06-G1 twenty-four automatic messages leave the plane', t0: C.G1, kind: '2d',
    draw2d(t) {
      K.nightGrad(); planeIcon(430, 290, 4.6, 1, '#dbeaff', 8); K.dish(1500, 760, 1.6);
      const n = Math.floor(clamp(seg(t, 398.3, 405.6)) * 24);
      for (let i = 0; i < 24; i++) { const born = 398.3 + i * (7.3 / 24); const u = seg(t, born, born + 1.5); if (t < born || u >= 1) continue;
        const x = lerp(620, 1450, u), y = lerp(300, 600, u) - 170 * Math.sin(u * Math.PI);
        K.box(x - 34, y - 14, 68, 28, { r: 5, fill: i < 5 ? '#ff8c78' : '#f2c48d', col: '#fff', w: 2 }); }
      for (let i = 0; i < n; i++) K.box(140 + (i % 12) * 74, 640 + Math.floor(i / 12) * 80, 60, 52, { r: 8, fill: i < 5 ? 'rgba(255,140,120,.85)' : 'rgba(242,196,141,.75)', col: '#fff', w: 2 });
      E.writeText('24', 1100, 240, t, 400.0, { size: 170, align: 'center' });
      K.glow(1500, 640, 220, '255,200,140', .25 * (Math.sin(t * 9) > 0 ? 1 : .2) * qa(t, 399.8)); } },
  { id: 'c06-G2 something was wrong; the cockpit stayed unheard; no distress call', t0: C.G2, kind: '2d',
    draw2d(t) {
      K.nightGrad();
      const a = qa(t, C.G2, 411.4); if (a > 0) { K.box(560, 190, 800, 520, { a, fill: '#0c1a2c' }); for (let i = 0; i < 6; i++) K.box(610, 240 + i * 74, 700, 46, { a, r: 8, w: 2, fill: i % 2 ? 'rgba(242,196,141,.55)' : 'rgba(255,140,120,.55)' }); K.glow(960, 450, 560, '255,120,90', .16 * a); K.line([[880, 710], [840, 800], [1080, 800], [1040, 710]], COL.echo, 5, a); }
      const b = qa(t, 411.3, 414.2); if (b > 0) { X.save(); X.globalAlpha = b; X.beginPath(); X.moveTo(500, 720); X.quadraticCurveTo(560, 240, 960, 220); X.quadraticCurveTo(1360, 240, 1420, 720); X.closePath(); X.fillStyle = '#050b14'; X.fill(); X.strokeStyle = COL.echo; X.lineWidth = 4; X.stroke(); X.restore(); K.line([[700, 260], [760, 480], [1160, 480], [1220, 260]], COL.echo, 3, .5 * b); E.writeText('?', 960, 660, t, 411.5, { size: 200, align: 'center', alpha: b }); }
      const c = qa(t, 414.1); if (c > 0) { K.box(880, 250, 160, 300, { a: c, r: 80, fill: '#12243a', w: 6 }); K.line([[820, 440], [820, 500], [890, 600], [1030, 600], [1100, 500], [1100, 440]], COL.echo, 8, c); K.line([[960, 600], [960, 720]], COL.echo, 8, c); K.line([[860, 720], [1060, 720]], COL.echo, 8, c);
        for (let i = 1; i <= 3; i++) { K.line([[1090 + i * 80, 300 - i * 14], [1120 + i * 80, 390], [1090 + i * 80, 480 + i * 14]], COL.t3, 6, c * .5, [10, 18]); K.line([[830 - i * 80, 300 - i * 14], [800 - i * 80, 390], [830 - i * 80, 480 + i * 14]], COL.t3, 6, c * .5, [10, 18]); }
        K.line([[760, 230], [1160, 760]], COL.red, 18, c * ss(seg(t, 414.8, 415.2))); } } },
  { id: 'c06-G3 hours later the flight did not arrive', t0: C.G3, kind: '2d',
    draw2d(t) {
      K.nightGrad('#030a14', '#0b1420'); K.box(360, 130, 1200, 700, { fill: '#0a1422' });
      for (let i = 0; i < 7; i++) { const y = 180 + i * 90, miss = i === 3, f = miss ? (Math.sin(t * 7) > 0 ? 1 : .35) : 1;
        K.box(400, y, 130, 56, { r: 8, w: 2, fill: miss ? `rgba(255,170,90,${.7 * f})` : 'rgba(179,219,255,.45)' });
        K.box(570, y, 560, 56, { r: 8, w: 2, fill: miss ? `rgba(255,170,90,${.35 * f})` : 'rgba(179,219,255,.28)' });
        K.box(1170, y, 340, 56, { r: 8, w: 2, fill: miss ? 'rgba(0,0,0,0)' : 'rgba(126,224,126,.5)' }); }
      E.writeText('?', 1340, 485, t, 417.6, { size: 80, align: 'center', color: COL.warm }); } },
  { id: 'c06-G4 pieces on calm water; the recorders missing', t0: C.G4, kind: '3d', near: 4,
    before() { E.plane.visible = false; },
    cam(t) { const x = PV * C.G4 + (t - C.G4) * 1.2; return { abs: true, pos: V(x - 14, 26, 14), tgt: V(x + 8, 0, -2), fov: 42 }; },
    over(t) {
      const a = qa(t, 419.3, 424.2);
      if (a > 0) for (let i = 0; i < 16; i++) { const x = 380 + (i * 397) % 1180, y = 260 + (i * 211) % 520 + 6 * Math.sin(t * 1.6 + i), s = 14 + (i % 5) * 8;
        const g = a * ss(seg(t, 419.4 + i * .1, 419.9 + i * .1)); K.glow(x, y, s * 4, '220,240,255', .22 * g); X.save(); X.translate(x, y); X.rotate(i + .08 * Math.sin(t + i)); X.globalAlpha = g; X.fillStyle = '#e6eefc'; X.fillRect(-s, -s * .35, s * 2, s * .7); X.restore(); }
      const b = qa(t, 424.0); if (b > 0) { X.save(); X.globalAlpha = .75 * b; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.restore(); K.recorder(740, 560, 1.8, .7 * b); K.recorder(1240, 560, 1.8, .7 * b); E.writeText('?', 990, 360, t, 424.3, { size: 200, align: 'center', alpha: b }); } } },
  { id: 'c06-G5 the guesses; the recorders the only witness', t0: C.G5, kind: '2d',
    draw2d(t) {
      K.nightGrad();
      const g = qa(t, C.G5, 433.3);
      if (g > 0) {
        const c1 = (.15 + .85 * qa(t, 428.7)) * g, c2 = qa(t, 430.9) * g, c3 = qa(t, 431.7) * g;
        K.box(170, 260, 440, 420, { a: c1, fill: '#0c1a2c' }); K.box(740, 260, 440, 420, { a: c2, fill: '#0c1a2c' }); K.box(1310, 260, 440, 420, { a: c3, fill: '#0c1a2c' });
        X.save(); X.globalAlpha = c1; X.fillStyle = '#6d7fa6'; for (const [x, y, r] of [[320, 400, 70], [400, 370, 90], [470, 420, 66], [390, 430, 80]]) { X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); } X.fillStyle = '#fff3a8'; X.beginPath(); X.moveTo(400, 450); X.lineTo(350, 560); X.lineTo(395, 560); X.lineTo(360, 650); X.lineTo(470, 520); X.lineTo(420, 520); X.lineTo(460, 450); X.closePath(); X.fill(); X.restore();
        X.save(); X.globalAlpha = c2; X.fillStyle = '#f2c48d'; X.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, r = i % 2 ? 60 : 150; const x = 960 + Math.cos(an) * r, y = 470 + Math.sin(an) * r; i ? X.lineTo(x, y) : X.moveTo(x, y); } X.closePath(); X.fill(); X.restore();
        planeIcon(1480, 460, 2.1, c3); K.line([[1560, 390], [1535, 450], [1580, 490], [1550, 560]], COL.red, 10, c3);
        const xa = ss(seg(t, 432.6, 433.0)) * g; for (const cx of [390, 960, 1530]) { K.line([[cx - 110, 360], [cx + 110, 580]], '#9aa7b8', 16, xa); K.line([[cx + 110, 360], [cx - 110, 580]], '#9aa7b8', 16, xa); } }
      const w = qa(t, 433.1); if (w > 0) { K.glow(960, 480, 520, '255,170,90', .3 * w); K.recorder(960, 480, 3.0 + .15 * seg(t, 433.1, 434.9), w); } } },
  { id: 'c06-G6 the ocean there was very deep', t0: C.G6, kind: '2d', reveal: false,
    draw2d(t) { const u = seg(t, C.G6, C.END); K.nightGrad('#0a2a4a', '#000306'); X.save(); X.globalAlpha = u * .85; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.restore();
      K.bubbles(t, 960, 900, 40, 500); K.line([[1500, 100], [1500, lerp(150, 850, u)]], COL.echo, 5); for (let y = 100; y <= lerp(150, 850, u); y += 90) K.line([[1470, y], [1500, y]], COL.echo, 4); K.recorder(960, lerp(250, 900, u), 1.1, 1 - u); } },
);

export const CUES = [
  { type: 'bed', id: 'cabin', t: C.G1, t1: C.G3, db: -12 },
  ...[398.3, 399.2, 400.1, 401.0, 401.9, 402.8, 403.7, 404.6, 405.5].map(t => ({ type: 'sfx', id: 'key_click', t, db: -15 })),
  { type: 'sfx', id: 'switch', t: 415.0, db: -11, align: 'peak' },
  { type: 'bed', id: 'cabin', t: C.G3, t1: C.G4, db: -14 },
  { type: 'sfx', id: 'tick', t: 416.2, db: -14 }, { type: 'sfx', id: 'tick', t: 417.0, db: -14 }, { type: 'sfx', id: 'tick', t: 417.8, db: -14 },
  { type: 'bed', id: 'waves', t: C.G4, t1: C.G5, db: -10 },
  { type: 'bed', id: 'wind', t: C.G5, t1: C.G6, db: -15 }, { type: 'sfx', id: 'thunder_distant', t: 429.0, db: -13 },
  { type: 'bed', id: 'underwater', t: C.G6, t1: C.END, db: -10 },
  { type: 'whoosh', t: C.G1 }, { type: 'whoosh', t: C.G4 }, { type: 'whoosh', t: C.G5 },
];
