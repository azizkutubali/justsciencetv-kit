// CHAPTER 8 (C08): What changed. 496.633 - 531.7 s (frames 14899-15951).
// Facts: old pitot probes replaced on all long-haul Airbus by 11 June 2009; a further change of probe type ordered in August 2009;
// recommendations on training for surprise and teamwork; regulators asked to consider an angle-of-attack display.
import * as E from '../core/engine.js';
import * as K from '../sets/end2d.js';
import { drawCockpit } from '../sets/cockpit2d.js';
import { drawWing } from '../sets/wing2d.js';
import { tubeIcon } from '../sets/explain2d.js';
const { fr, COL, X, W, H, lerp, seg, ss, eio, clamp, TAU } = E;
export const CH = { id: 'c08', f0: 14899, f1: 15951 };
const C = { G1: fr(14899), G2: fr(15197), G3: fr(15469), G4: fr(15846), END: fr(15951) };
// 496.633 506.567 515.633 528.200 531.700
const qa = (t, a, b) => ss(seg(t, a, a + .4)) * (b ? 1 - ss(seg(t, b - .4, b)) : 1);
const calendar = (x, y, day, month, a, t) => { if (a <= 0) return; K.box(x - 140, y - 140, 280, 280, { a, fill: '#eef2fa', col: '#ffffff' }); K.box(x - 140, y - 140, 280, 76, { a, fill: '#d8564a', col: '#d8564a' }); E.writeText(day, x, y + 90, t, 0, { size: day.length > 2 ? 100 : 140, align: 'center', color: '#14283e', alpha: a, weight: 400 }); E.writeText(month, x, y - 84, t, 0, { size: 56, align: 'center', color: '#ffffff', alpha: a }); };

E.SHOTS.push(
  { id: 'c08-G1 the speed tubes are replaced, then replaced again', t0: C.G1, kind: '2d',
    draw2d(t) { K.nightGrad();
      K.box(120, 560, 1100, 60, { fill: '#b9c6da', col: '#e8f2ff', r: 10 });
      const out1 = eio(seg(t, 498.0, 499.4)), in2 = eio(seg(t, 498.5, 499.9)), out2 = eio(seg(t, 503.0, 504.2)), in3 = eio(seg(t, 503.4, 504.8));
      if (out1 < 1) tubeIcon(600 - 500 * out1, 500 - 260 * out1, 3.4, '#8b93a6', 1 - out1, 0);
      if (in2 > 0 && out2 < 1) tubeIcon(1100 - 500 * in2 - 500 * out2, 240 + 260 * in2 - 260 * out2, 3.4, '#6fd39a', in2 * (1 - out2), 0);
      if (in3 > 0) { tubeIcon(1100 - 500 * in3, 240 + 260 * in3, 3.4, '#7fc4ff', in3, 0); K.glow(680, 500, 300, '127,196,255', .3 * qa(t, 505.6)); }
      calendar(1560, 360, '11', 'JUN', qa(t, 497.8, 502.7), t); calendar(1560, 360, '2009', 'AUG', qa(t, 502.7), t); } },
  { id: 'c08-G2 new training: surprise in the simulator', t0: C.G2, kind: '2d',
    draw2d(t) { K.nightGrad('#040a14', '#101a2c');
      const tilt = 6 * Math.sin((t - C.G2) * 1.3) * Math.PI / 180;
      for (const [x0, x1] of [[700, 560], [960, 960], [1220, 1360]]) { K.line([[x0, 620 + (x0 - 960) * Math.sin(tilt)], [x1, 900]], '#9aa9c0', 26); K.line([[x1 - 40, 900], [x1 + 40, 900]], COL.echo, 12); }
      X.save(); X.translate(960, 420); X.rotate(tilt); X.translate(-960, -420);
      K.box(500, 150, 920, 500, { r: 90, fill: '#1b2a44', w: 6 }); X.save(); X.beginPath(); X.roundRect(560, 200, 800, 390, 40); X.clip(); X.translate(960, 395); X.scale(.46, .46); X.translate(-960, -540);
      const fl = t > 510.4 && t < 514.8 ? (Math.sin(t * 12) > 0 ? 1 : .35) : 0, p = { pitch: 8 + 6 * Math.sin(t * 1.3), roll: 9 * Math.sin(t), speed: 240, alt: 35000 };
      drawCockpit(t, { L: p, R: p, warn: fl, sound: fl }, { s: 1, x: 0, y: 0 });
      X.restore(); X.restore();
      const two = qa(t, 512.9); if (two > 0) { for (const s of [-1, 1]) { K.glow(960 + s * 130, 830, 90, '255,225,170', .6 * two); X.save(); X.globalAlpha = two; X.fillStyle = '#ffe2b0'; X.beginPath(); X.arc(960 + s * 130, 830, 26, 0, TAU); X.fill(); X.restore(); } K.line([[860, 830], [1060, 830]], '#7ee07e', 10, two * ss(seg(t, 513.6, 514.2))); } } },
  { id: 'c08-G3 show the angle of the wing against the air', t0: C.G3, kind: '2d',
    draw2d(t) { K.nightGrad();
      const deg = t < 521.9 ? 4 + 3 * Math.sin(t * 1.2) : t < 524.8 ? lerp(4, 19, eio(seg(t, 522.2, 524.2))) : lerp(19, 6, eio(seg(t, 525.0, 527.4)));
      K.aoaGauge(560, 640, 390, deg, ss(seg(t, C.G3, C.G3 + .5)));
      X.save(); X.beginPath(); X.rect(1100, 190, 740, 560); X.clip(); drawWing(t, { alpha: deg, sep: clamp((deg - 12) / 6), lift: 1, wind: 1, cx: 1470, cy: 470, s: 78 }); X.restore(); K.box(1100, 190, 740, 560, { col: deg > 15 ? COL.red : COL.echo, w: 4 });
      const sp = qa(t, 524.9); if (sp > 0) { K.box(90, 100, 150, 250, { a: sp, r: 10, fill: '#3a0d16', col: COL.red }); K.line([[115, 130], [215, 320]], COL.red, 14, sp); K.line([[215, 130], [115, 320]], COL.red, 14, sp); } } },
  { id: 'c08-G4 check what the wings are doing', t0: C.G4, kind: '2d', reveal: false,
    draw2d(t) { drawWing(t, { alpha: 5, sep: 0, lift: 1, wind: 1, s: 175, cy: 500 }); K.glow(960, 500, 600, '126,224,126', .12 * qa(t, 530.0)); } },
);

export const CUES = [
  { type: 'bed', id: 'cabin', t: C.G1, t1: C.G2, db: -14 },
  ...[498.0, 500.7, 503.0, 505.5].map(t => ({ type: 'sfx', id: 'switch', t, db: -11, align: 'peak' })), { type: 'sfx', id: 'servo', t: 499.4, db: -18 },
  { type: 'bed', id: 'motor_hum', t: C.G2, t1: C.G3, db: -18 }, { type: 'sfx', id: 'alarm_stall', t: 510.6, db: -18, cut: 1.2 },
  { type: 'bed', id: 'cabin', t: C.G3, t1: C.G4, db: -14 },
  { type: 'bed', id: 'wind', t: C.G4, t1: C.END, db: -13 },
  { type: 'whoosh', t: C.G1 }, { type: 'whoosh', t: C.G2 }, { type: 'whoosh', t: C.G3 },
];
