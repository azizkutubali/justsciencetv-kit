// CHAPTER 2 (C02): The tube the size of a thumb. 72.333 - 133.433 s (frames 2170-4002). Word times: data/words.json.
import * as E from '../core/engine.js';
import { speedTape } from '../sets/instruments.js';
import { drawCar, thermometer, planeIcon, tubeIcon, speedDial, arrow } from '../sets/explain2d.js';
import { drawCockpit } from '../sets/cockpit2d.js';
import { makeView, drawPlan } from '../sets/plan2d.js';
const { THREE, fr, P, PV, ALT, LOC, onPlane, lerp, seg, ss, eio, eo, clamp, TAU, COL, X, W, H } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const CH = { id: 'c02', f0: 2170, f1: 4003 };
const C = { D1: fr(2170), D2: fr(2493), D3: fr(2659), D4: fr(2908), D5: fr(3363), D6: fr(3615), D7: fr(3676), END: fr(4003) };
// 72.333 83.100 88.633 96.933 112.100 120.500 122.533 133.433

E.addPing(74.60, onPlane(LOC.pitot, 74.60), 1.0, .8);                       // "measures speed with small tubes"
E.addPing(129.14, onPlane(LOC.engine, 129.14), 10, .82);                    // "the engines were fine"
E.addPlaneScan(130.50, V(0, 0, 1), 3.4, 0.3, .82);                          // "and the wings were fine"

const tubeTip = t => onPlane(V(LOC.pitot.x + 0.085, LOC.pitot.y, LOC.pitot.z), t);
const stars2 = (() => { const r = E.mulberry(5), a = []; for (let i = 0; i < 200; i++) a.push([r() * W, r() * 600, r()]); return a; })();
function sky(t) { X.save(); for (const [x0, y, b] of stars2) { X.fillStyle = `rgba(200,220,255,${.4 * b})`; X.fillRect(((x0 - t * 10) % W + W) % W, y, 2, 2); } X.restore(); }

E.SHOTS.push(
  { id: 'c02-D1 the nose and its tube; air rushes in', t0: C.D1, kind: '3d', near: 0.3,
    cam(t) { const u = eio(seg(t, 72.4, 75.2)), v = ss(seg(t, 75.2, C.D2));
      return { pos: V(3.02, -0.17, 0.78).lerp(V(3.55, -0.08, 1.45), u).lerp(V(3.35, -0.10, 1.2), v), tgt: V(2.60, -0.12, 0.27).lerp(V(2.35, -0.06, 0.2), u), fov: lerp(32, 36, u) }; },
    over(t) {
      // air rushing into the tube: dashes converging on the tube's open end
      const [tx, ty, tz] = E.proj(tubeTip(t)); if (tz > 1) return;
      const a = ss(seg(t, 78.5, 79.1)), sp = 1 + 1.6 * ss(seg(t, 80.4, 82.4));
      if (a > 0) { X.save(); X.globalAlpha = a; X.strokeStyle = 'rgba(225,242,255,1)'; X.lineWidth = 7; X.lineCap = 'round'; X.shadowColor = '#b3dbff'; X.shadowBlur = 10;
        for (let k = 0; k < 9; k++) { const dy = (k - 4) * 26, off = ((t * 1.6 * sp + k * .37) % 1);
          for (let j = 0; j < 3; j++) { const u = (off + j / 3) % 1, x = tx + 700 - u * 690, y = ty + dy * (1 - u * .92); X.beginPath(); X.moveTo(x, y); X.lineTo(x + 70 * sp, y + dy * .03); X.stroke(); } }
        X.restore(); }
      // a pressure dial: the harder the air pushes, the higher the needle
      const d = ss(seg(t, 80.2, 80.6)); if (d > 0) { X.save(); X.fillStyle = 'rgba(3,8,14,.8)'; X.beginPath(); X.arc(300, 400, 190, 0, TAU); X.fill(); X.restore();
        speedDial(300, 400, 160, lerp(.15, .85, ss(seg(t, 80.5, 82.6))), d); arrow(520, 400, 470, 400, COL.warm, 10 * d, 28); } } },
  { id: 'c02-D2 a hand out of a car window', t0: C.D2, kind: '2d',
    draw2d(t) { sky(t); const fast = ss(seg(t, 85.62, 87.6)); drawCar(t, { speed: lerp(.35, 1.1, fast), push: ss(seg(t, 84.0, 84.8)) * lerp(.35, 1, fast) }); } },
  { id: 'c02-D3 ice crystals block the tube; the speed drops', t0: C.D3, kind: '3d', near: 0.25, vis: ['ice'],
    cam(t) { const u = ss(seg(t, C.D3, C.D4)); return { pos: V(3.02, -0.17, 0.78).lerp(V(2.92, -0.16, 0.69), u), tgt: V(2.60, -0.12, 0.27), fov: 32 }; },
    before(t) { E.U.ice.value = ss(seg(t, 88.8, 89.6)) * (1 - 0) ; E.iceCap.visible = true; const g = 0.12 + 0.88 * eo(seg(t, 93.6, 95.6)); E.iceCap.scale.set(g, g, g); },
    over(t) { const th = ss(seg(t, 90.9, 91.3)) * (1 - ss(seg(t, 93.6, 93.9)));
      if (th > 0) { X.save(); X.fillStyle = `rgba(3,8,14,${.75 * th})`; X.fillRect(150, 150, 260, 640); X.restore(); thermometer(280, 560, lerp(.9, .08, ss(seg(t, 91.6, 92.9))), th); }
      if (t >= 93.7) speedTape(t, { t0: 93.7, tDrop: 95.0, tBlank: 95.6 }); } },
  { id: 'c02-D4 it had happened before; new tubes six days earlier', t0: C.D4, kind: '2d',
    draw2d(t) {
      const sh = ss(seg(t, 103.6, 104.3));                          // the fleet row slides up and fades as the tubes come in
      for (let i = 0; i < 5; i++) { const a = ss(seg(t, 97.0 + i * .18, 97.4 + i * .18)) * (1 - sh), x = 240 + i * 360, y = lerp(600, 230, sh);
        planeIcon(x, y, 2.8, a); const blink = t > 100.3 + i * .6 && t < 100.75 + i * .6;
        if (a > 0) { X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(4,8,14,.9)'; X.strokeStyle = '#4a5a6e'; X.lineWidth = 3; X.beginPath(); X.roundRect(x - 60, y - 280, 120, 170, 10); X.fill(); X.stroke();
          if (blink) { X.strokeStyle = COL.red; X.lineWidth = 5; X.setLineDash([10, 8]); X.beginPath(); X.moveTo(x - 44, y - 225); X.lineTo(x + 44, y - 225); X.moveTo(x - 44, y - 165); X.lineTo(x + 44, y - 165); X.stroke(); X.setLineDash([]); }
          else { X.strokeStyle = '#e8eef4'; X.lineWidth = 3; for (let k = 0; k < 6; k++) { const yy = y - 272 + ((k * 28 + t * 40) % 165); X.beginPath(); X.moveTo(x + 14, yy); X.lineTo(x + 52, yy); X.stroke(); } }
          X.restore(); } }
      // old tube -> new tube
      const sw = ss(seg(t, 103.9, 104.6)) * (1 - ss(seg(t, 109.9, 110.3)));
      if (sw > 0) { tubeIcon(470, 520, 4.6, '#9aa6b4', sw, .6); X.save(); X.globalAlpha = sw * ss(seg(t, 104.6, 105.3)); arrow(930, 520, 1130, 520, COL.t1, 12, 40); X.restore();
        tubeIcon(1290, 520, 4.6, '#5fcf8a', sw * ss(seg(t, 105.0, 105.7))); }
      // six days: a row of days, the new tubes arrive on the first, the flight is on the seventh
      const cal = ss(seg(t, 106.6, 107.1)) * (1 - ss(seg(t, 109.9, 110.3)));
      if (cal > 0) { X.save(); X.globalAlpha = cal; const n = Math.min(6, Math.floor(seg(t, 107.4, 109.0) * 6.999));
        for (let d = 0; d < 7; d++) { const x = 360 + d * 180, y = 800; X.strokeStyle = d === 6 ? COL.warm : '#cfe0f0'; X.lineWidth = 5; X.fillStyle = d <= n ? 'rgba(179,219,255,.22)' : 'rgba(10,18,28,.9)';
          X.beginPath(); X.roundRect(x - 70, y - 70, 140, 130, 12); X.fill(); X.stroke(); }
        tubeIcon(360, 790, 1.1, '#5fcf8a', 1); planeIcon(360 + 6 * 180, 790, 1.1, 1, COL.warm);
        X.strokeStyle = COL.warm; X.lineWidth = 6; X.beginPath(); X.moveTo(360, 690); X.lineTo(lerp(360, 1440, seg(t, 107.4, 109.0)), 690); X.stroke(); X.restore();
        E.writeText('6', 900, 640, t, 108.72, { size: 150, align: 'center', alpha: cal }); }
      // this plane still had the old ones
      const own = ss(seg(t, 110.06, 110.6));
      if (own > 0) { planeIcon(900, 600, 7, own); X.save(); X.globalAlpha = own; X.strokeStyle = COL.warm; X.lineWidth = 6; X.beginPath(); X.arc(900 + 7 * 52, 600 - 7 * 2, 70 + 10 * Math.sin(t * 6), 0, TAU); X.stroke(); X.restore();
        tubeIcon(900 + 7 * 52 - 50, 600 + 60, 1.3, '#9aa6b4', own, .6); } } },
  { id: 'c02-D5 the computer hands control back', t0: C.D5, kind: '2d',
    draw2d(t) { const bad = ss(seg(t, 112.6, 113.3)), off = t >= 118.3, fl = off ? (Math.sin((t - 118.3) * 18) > 0 ? 1 : .3) * (1 - ss(seg(t, 119.8, 120.4))) : 0;
      const reach = ss(seg(t, 118.6, 119.5)), grip = ss(seg(t, 119.4, 119.7));
      drawCockpit(t, { L: { pitch: 2, roll: 0, speed: 275, spdBlank: bad, alt: 35000 + Math.sin(t) * 20 }, R: { pitch: 2, roll: 0, speed: 275, spdBlank: bad, alt: 35000 + Math.sin(t) * 20 },
        ap: off ? 0 : 1, apOff: fl, warn: fl * .7, sound: fl, hands: { L: [reach, grip], R: [reach, grip] }, sticks: { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } } },
        { s: lerp(1, 1.06, seg(t, C.D5, C.D6)), x: 0, y: lerp(0, -20, seg(t, C.D5, C.D6)) });
      // the computer's doubt: its three speed inputs disagree (small marks over the centre screens)
      if (t > 113.9 && t < 118.2) { const a = ss(seg(t, 113.9, 114.3)) * (1 - ss(seg(t, 117.6, 118.2))); X.save(); X.globalAlpha = a;
        for (let i = 0; i < 3; i++) { const x = 880 + i * 80, y = 460 + Math.sin(t * (5 + i * 2) + i) * 60; X.fillStyle = COL.red; X.beginPath(); X.arc(x, y, 14, 0, TAU); X.fill(); } X.restore(); } } },
  { id: 'c02-D6 the captain is still resting', t0: C.D6, kind: '2d',
    draw2d(t) { const Vp = makeView(lerp(3.6, 4.4, seg(t, C.D6, C.D7)), 0, lerp(135, 150, seg(t, C.D6, C.D7)));
      drawPlan(Vp, t, { pilots: { L: 1, R: 1, J: 0 }, captain: { u: 6.6, v: 0.6, a: .45 + .15 * Math.sin(t * 2) } }); } },
  { id: 'c02-D7 not yet a disaster: engines fine, wings fine', t0: C.D7, kind: '3d', near: 2,
    cam(t) { const p1 = V(-1.0, -0.5, 8.8).lerp(V(-0.7, -0.45, 8.0), ss(seg(t, C.D7, 128.6))), t1 = V(-1.9, 0.1, 0);
      const p2 = V(3.3, -0.85, 3.2), t2 = V(0.35, -0.42, 1.0), p3 = V(1.3, 1.75, 5.4), t3 = V(-0.9, -0.1, 1.45), p4 = V(-6, 2.5, 12), t4 = V(0, 0, 0);
      const u2 = eio(seg(t, 128.7, 129.3)), u3 = eio(seg(t, 129.9, 130.5)), u4 = eio(seg(t, 131.6, 133.3));
      return { pos: p1.lerp(p2, u2).lerp(p3, u3).lerp(p4, u4), tgt: t1.lerp(t2, u2).lerp(t3, u3).lerp(t4, u4), fov: 35 }; },
    over(t) {   // the false readings lasted about half a minute: the speed tape comes back while a half-circle fills
      const a = ss(seg(t, 122.7, 123.2)) * (1 - ss(seg(t, 128.6, 129.0))); if (a <= 0) return;
      X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(3,8,14,.75)'; X.fillRect(110, 170, 600, 700); X.restore();
      X.save(); X.globalAlpha = a; speedTape(t, { x: 150, y: 210, w: 200, h: 620, t0: 122.7, tDrop: 1e9, tBlank: 1e9 }); X.restore();
      const back = ss(seg(t, 127.4, 128.0)); if (back < 1) { X.save(); X.globalAlpha = a * (1 - back); X.fillStyle = 'rgba(4,8,14,1)'; X.fillRect(154, 214, 192, 612); X.strokeStyle = COL.red; X.lineWidth = 4; X.setLineDash([14, 10]);
        X.beginPath(); X.moveTo(170, 460); X.lineTo(330, 460); X.moveTo(170, 580); X.lineTo(330, 580); X.stroke(); X.restore(); }
      const k = ss(seg(t, 126.5, 128.4)); X.save(); X.globalAlpha = a; X.strokeStyle = 'rgba(179,219,255,.6)'; X.lineWidth = 5; X.beginPath(); X.arc(530, 520, 120, 0, TAU); X.stroke();
      X.fillStyle = 'rgba(242,196,141,.35)'; X.beginPath(); X.moveTo(530, 520); X.arc(530, 520, 116, -Math.PI / 2, -Math.PI / 2 + Math.PI * k); X.closePath(); X.fill();
      X.strokeStyle = COL.warm; X.lineWidth = 6; X.beginPath(); X.arc(530, 520, 116, -Math.PI / 2, -Math.PI / 2 + Math.PI * k); X.stroke(); X.restore(); } },
);

export const CUES = [
  { type: 'bed', id: 'engine_near', t: C.D1, t1: C.D2, db: -9 },
  { type: 'bed', id: 'wind_window', t: 78.4, t1: C.D2, db: -12, fin: .5, swell: 5 },
  { type: 'bed', id: 'wind_window', t: C.D2, t1: C.D3, db: -10, swell: 6 },
  { type: 'sfx', id: 'car_pass', t: 86.2, db: -14, align: 'peak' },
  { type: 'bed', id: 'engine_near', t: C.D3, t1: C.D4, db: -9 },
  { type: 'sfx', id: 'ice_crack', t: 93.95, db: -11 }, { type: 'sfx', id: 'ice_crackle_2', t: 94.45, db: -12 }, { type: 'sfx', id: 'ice_crackle_3', t: 95.0, db: -12 },
  { type: 'sfx', id: 'switch', t: 95.62, db: -9, align: 'peak' },
  ...[0, 1, 2, 3, 4].map(i => ({ type: 'sfx', id: 'key_click', t: 100.3 + i * .6, db: -16 })),
  ...[0, 1, 2, 3, 4, 5].map(i => ({ type: 'sfx', id: 'tick', t: 107.4 + (i + 1) * (1.6 / 6), db: -18 })),
  { type: 'bed', id: 'cabin', t: C.D5, t1: C.D7, db: -9 },
  { type: 'sfx', id: 'switch', t: 113.0, db: -10, align: 'peak' },
  { type: 'sfx', id: 'alarm_ap_off', t: 118.3, db: -11 }, { type: 'sfx', id: 'alarm_ap_off', t: 119.3, db: -14 },
  { type: 'bed', id: 'engine', t: C.D7, t1: C.END, db: -9 },
  { type: 'sfx', id: 'switch', t: 127.6, db: -12, align: 'peak' },
  { type: 'whoosh', t: C.D2 }, { type: 'whoosh', t: C.D7 },
];
