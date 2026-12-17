// CHAPTER 7 (C07): Two years in the dark. 437.067 - 496.633 s (frames 13112-14899).
// Facts: wreck at 3,900 m; underwater searches in 2009 and 2010 found nothing; found 2 April 2011; recorders raised 1 and 2 May 2011;
// 104 people brought up in the same campaign (shown only as quiet points of light); the report's chain of events and factors.
import * as E from '../core/engine.js';
import * as K from '../sets/end2d.js';
import { drawMap, makeMapView } from '../sets/map2d.js';
import { drawWing } from '../sets/wing2d.js';
import { drawStick } from '../sets/cockpit2d.js';
import { tubeIcon, heartTrace, planeIcon } from '../sets/explain2d.js';
const { fr, COL, X, W, H, lerp, seg, ss, eio, eo, clamp, TAU } = E;
export const CH = { id: 'c07', f0: 13112, f1: 14899 };
const C = { G1: fr(13112), G2: fr(13242), G3: fr(13488), G4: fr(13746), G5: fr(13920), G6: fr(14800), END: fr(14899) };
// 437.067 441.400 449.600 458.200 464.000 493.333 496.633
const qa = (t, a, b) => ss(seg(t, a, a + .4)) * (b ? 1 - ss(seg(t, b - .4, b)) : 1);
const lost = [-30.6, 3.0];
const speedBar = (x, y, k, a, col) => { K.box(x - 30, y - 150, 60, 300, { a, r: 8, fill: '#0c1a2c' }); K.line([[x - 30, y + 150 - 300 * k], [x + 30, y + 150 - 300 * k]], col, 10, a); };
const light = (x, y, r, a) => { K.glow(x, y, r * 4, '255,225,170', .5 * a); X.save(); X.globalAlpha = a; X.fillStyle = '#ffe2b0'; X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); X.restore(); };

E.SHOTS.push(
  { id: 'c07-G1 a mountain range on the sea floor, nearly four kilometres down', t0: C.G1, kind: '2d',
    draw2d(t) { K.seabed(t, lerp(.8, 1, seg(t, C.G1, C.G2))); K.wreckShape(1140, 770, .8, .25);
      const d = eo(seg(t, 439.4, 440.8)); K.line([[300, 80], [300, 80 + 660 * d]], COL.warm, 8); K.line([[260, 80], [340, 80]], COL.warm, 8); K.line([[260, 80 + 660 * d], [340, 80 + 660 * d]], COL.warm, 8);
      E.writeText('3,900 m', 380, 420, t, 439.9, { size: 110 }); K.line([[0, 80], [W, 80]], COL.echo, 4, .7); } },
  { id: 'c07-G2 searches in 2009 and 2010; found in April 2011', t0: C.G2, kind: '2d',
    draw2d(t) { const Vm = makeMapView(lost[0], lost[1], lerp(52, 66, seg(t, C.G2, C.G3))); K.nightGrad('#02060c', '#06101c'); drawMap(Vm, t, {});
      const cx = Vm.x(lost[0]), cy = Vm.y(lost[1]);
      const ring = (a0, r, col, fade) => { const u = eo(seg(t, a0, a0 + 1.8)); if (u <= 0) return; X.save(); X.globalAlpha = fade; X.strokeStyle = col; X.lineWidth = 5; X.setLineDash([14, 12]); X.beginPath(); X.arc(cx, cy, r * u, 0, TAU); X.stroke(); X.globalAlpha = fade * .10; X.fillStyle = col; X.fill(); X.restore(); };
      const grey = 1 - .65 * ss(seg(t, 445.0, 445.6));
      ring(441.6, 190, COL.echo, grey); ring(443.4, 320, COL.echo, grey);
      const found = ss(seg(t, 446.6, 447.0)); ring(445.9, 440, COL.warm, 1);
      K.glow(cx + 70, cy - 60, 90, '255,190,110', .9 * found * (.7 + .3 * Math.sin(t * 6))); if (found > 0) light(cx + 70, cy - 60, 14, found);
      E.writeText('2009', 180, 200, t, 442.6, { size: 90, alpha: grey }); E.writeText('2010', 180, 320, t, 444.9, { size: 90, alpha: grey }); E.writeText('2011', 180, 450, t, 448.4, { size: 120, color: COL.warm }); } },
  { id: 'c07-G3 the robot sub, then the recorders come up', t0: C.G3, kind: '2d',
    draw2d(t) { K.seabed(t, 1); K.wreckShape(1180, 790, 1.15, .35 + .55 * ss(seg(t, 449.9, 450.8)));
      const s = 1 - ss(seg(t, 452.8, 453.6)); if (s > 0) { X.save(); X.globalAlpha = s; K.sub(lerp(300, 1100, eio(seg(t, C.G3, 453.2))), 360, 1.25); X.restore(); }
      const up = eio(seg(t, 450.6, 455.4)), ry = lerp(800, 260, up); if (t > 450.4) { K.line([[760, 0], [760, ry - 70]], COL.t3, 4, .8); K.recorder(760, ry, 1.5, qa(t, 450.4, 456.2)); K.bubbles(t, 760, ry, 24, 90, qa(t, 450.6, 456.2)); }
      const b = qa(t, 455.8); if (b > 0) { X.save(); X.globalAlpha = .8 * b; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.restore(); K.recorder(960, 340, 2.2, b); K.box(520, 560, 880, 60, { a: b, r: 30 }); K.box(530, 570, Math.max(20, 860 * clamp(seg(t, 456.0, 458.0))), 40, { a: b, r: 20, fill: '#f2c48d', col: '#f2c48d' }); } } },
  { id: 'c07-G4 one hundred and four more were brought up', t0: C.G4, kind: '2d',
    draw2d(t) { K.nightGrad('#06162a', '#000408');
      for (let i = 0; i < 104; i++) { const col = i % 13, row = Math.floor(i / 13), x = 420 + col * 90, y = lerp(520, 340, eo(seg(t, 458.4 + row * .22, 461.6 + row * .22))) + row * 62;
        const a = ss(seg(t, 458.5 + i * .016, 459.3 + i * .016)); light(x, y, 8, a); }
      E.writeText('104', 960, 230, t, 458.9, { size: 150, align: 'center' }); } },
  { id: 'c07-G5 a chain of causes; behind it, training, display, startle, teamwork', t0: C.G5, kind: '2d',
    draw2d(t) {
      K.nightGrad();
      const behind = qa(t, 483.0);
      if (behind < .999) {
        const lit = [ss(seg(t, 467.2, 467.7)), ss(seg(t, 468.4, 468.9)), ss(seg(t, 472.0, 472.5)), ss(seg(t, 475.0, 475.5)), ss(seg(t, 478.3, 478.8))];
        const B = K.chainBoxes(lit, 0);
        tubeIcon(B.x(0) - 30, B.y(0), 1.5, '#9aa9c0', lit[0], 1);
        if (lit[1] > 0) { const sx = B.x(1), sy = B.y(1); X.save(); X.globalAlpha = lit[1]; X.beginPath(); X.moveTo(sx, sy - 80); X.lineTo(sx + 75, sy - 50); X.quadraticCurveTo(sx + 70, sy + 50, sx, sy + 90); X.quadraticCurveTo(sx - 70, sy + 50, sx - 75, sy - 50); X.closePath(); X.strokeStyle = '#cfe4ff'; X.lineWidth = 6; X.stroke(); X.restore(); K.line([[sx + 14, sy - 90], [sx - 14, sy - 20], [sx + 16, sy + 25], [sx - 6, sy + 95]], COL.red, 8, lit[1]); }
        if (lit[2] > 0) drawStick(B.x(2), B.y(2) + 80, 55, { x: .4 * Math.sin(t * 3), y: .8 * Math.sin(t * 4.3) }, { active: true, glow: .4 * lit[2] });
        if (lit[3] > 0) { const x = B.x(3), y = B.y(3), a = lit[3]; speedBar(x - 80, y, .15 + .05 * Math.sin(t * 9), a * .9, COL.red); K.box(x + 10, y - 100, 110, 200, { a, r: 10, fill: '#e8eefc' }); for (let k = 0; k < 4; k++) K.line([[x + 28, y - 65 + k * 42], [x + 102, y - 65 + k * 42]], '#41506a', 7, a); K.line([[x - 45, y], [x - 25, y]], COL.red, 7, a); K.line([[x - 12, y - 14], [x + 2, y + 14]], COL.red, 7, a); }
        if (lit[4] > 0) { X.save(); X.beginPath(); X.rect(B.x(4) - 135, B.y(4) - 140, 270, 280); X.clip(); X.globalAlpha = lit[4]; drawWing(t, { alpha: 18, sep: 1, lift: 0, wind: 1, cx: B.x(4), cy: B.y(4), s: 34 }); X.restore(); }
      }
      if (behind > 0) { X.save(); X.globalAlpha = .96 * behind; X.fillStyle = '#02060c'; X.fillRect(0, 0, W, H); X.restore();
        const a = qa(t, 483.0, 486.8); if (a > 0) { K.box(760, 250, 180, 330, { a, r: 40, fill: '#14283e' }); K.box(760, 560, 360, 90, { a, r: 30, fill: '#14283e' }); K.line([[940, 650], [940, 780]], COL.echo, 12, a); K.line([[1150, 300], [1350, 500]], COL.red, 18, a); K.line([[1350, 300], [1150, 500]], COL.red, 18, a); }
        const b = qa(t, 486.8, 490.4); if (b > 0) { speedBar(660, 450, .75 + .02 * Math.sin(t * 5), b, COL.warm); speedBar(960, 450, .2 + .1 * Math.sin(t * 8), b, COL.red); speedBar(1260, 450, .5 + .2 * Math.sin(t * 6.5), b, COL.warm); E.writeText('?', 960, 230, t, 488.6, { size: 130, align: 'center', alpha: b, color: COL.warm }); }
        const c = qa(t, 490.4, 491.7); if (c > 0) heartTrace(t, 2.4, c, 480);
        const d = qa(t, 491.5); if (d > 0) { const gap = lerp(70, 420, eo(seg(t, 491.7, 493.0))); light(960 - gap, 470, 52, d); light(960 + gap, 470, 52, d); K.line([[960 - gap + 70, 470], [960 + gap - 70, 470]], COL.red, 8, d * (1 - ss(seg(t, 492.2, 492.8))), [20, 20]); } } } },
  { id: 'c07-G6 remove one link and the story could have ended differently', t0: C.G6, kind: '2d',
    draw2d(t) { K.nightGrad(); const gap = ss(seg(t, 493.7, 494.7)); const B = K.chainBoxes([1, 1, 1, 1, 1], gap);
      tubeIcon(B.x(0) - 30, B.y(0), 1.5, '#9aa9c0', 1, 1);
      const u = eio(seg(t, 494.7, 496.6)); planeIcon(lerp(180, 1500, u), lerp(250, 170, u), 2.4, ss(seg(t, 494.7, 495.1)), '#dbeaff', 14); } },
);

export const CUES = [
  { type: 'bed', id: 'underwater', t: C.G1, t1: C.G2, db: -11 },
  { type: 'bed', id: 'wind', t: C.G2, t1: C.G3, db: -16 }, { type: 'sfx', id: 'key_click', t: 442.6, db: -13 }, { type: 'sfx', id: 'key_click', t: 444.9, db: -13 }, { type: 'sfx', id: 'switch', t: 446.7, db: -10, align: 'peak' },
  { type: 'bed', id: 'underwater', t: C.G3, t1: C.G4, db: -10 }, { type: 'bed', id: 'motor_hum', t: C.G3, t1: 453.4, db: -17, fout: .6 },
  { type: 'bed', id: 'underwater', t: C.G4, t1: C.G5, db: -14 },
  { type: 'bed', id: 'cabin', t: C.G5, t1: C.END, db: -16 },
  ...[467.45, 468.65, 472.25, 475.25, 478.55].map(t => ({ type: 'sfx', id: 'switch', t, db: -11, align: 'peak' })),
  { type: 'sfx', id: 'ice_crack', t: 467.3, db: -15 }, { type: 'sfx', id: 'heartbeat', t: 490.4, db: -12, cut: 1.3 },
  { type: 'whoosh', t: C.G1 }, { type: 'whoosh', t: C.G2 }, { type: 'whoosh', t: C.G3 }, { type: 'whoosh', t: C.G5 },
];
