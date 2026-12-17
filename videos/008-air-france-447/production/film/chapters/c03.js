// CHAPTER 3 (C03): One pull on the stick. 133.433 - 206.533 s (frames 4003-6195).
import * as E from '../core/engine.js';
import { drawCockpit, drawStick, drawHand } from '../sets/cockpit2d.js';
import { drawFBW, drawCar, arrow } from '../sets/explain2d.js';
import { drawWing } from '../sets/wing2d.js';
const { THREE, fr, P, PV, ALT, DEG, pose, lerp, seg, ss, eio, eo, clamp, TAU, COL, X, W, H } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const CH = { id: 'c03', f0: 4003, f1: 6196 };
const C = { E1: fr(4003), E2: fr(4393), E3: fr(4636), E4: fr(5477), E5: fr(5906), E6: fr(6142), END: fr(6196) };
// 133.433 146.433 154.533 182.567 196.867 204.733 206.533

// the climb: nose up, the plane rises and levels off under the ceiling it cannot pass
const climbY = t => 6.0 * ss(seg(t, 146.6, 153.4));
E.addPoseMod(C.E2, C.E3, (t, p) => { p.y += climbY(t); p.pitch += lerp(9, 13, ss(seg(t, C.E2, 150))) * DEG; p.roll += 1.5 * DEG * Math.sin(t * 1.3); });
E.addPing(146.5, P(146.5), 60, .8);

// the pilot flying's inputs (right seat): roll wobble from the autopilot drop, side-to-side stick, then back
const rollAt = t => 7 * ss(seg(t, 136.4, 137.8)) + 9 * Math.sin((t - 138.8) * 4.2) * ss(seg(t, 138.8, 140.2)) * (1 - ss(seg(t, 144.4, 145.6)));
const stickAt = t => ({ x: 0.75 * Math.sin((t - 142.4) * 9) * ss(seg(t, 142.4, 142.7)) * (1 - ss(seg(t, 143.6, 144.0))), y: 0.9 * ss(seg(t, 143.95, 144.5)) });
const pitchAt = t => 2 + 10 * ss(seg(t, 145.0, 146.4));

E.SHOTS.push(
  { id: 'c03-E1 the right seat: roll, stick sideways, pulled back, nose up', t0: C.E1, kind: '2d',
    draw2d(t) {
      const roll = rollAt(t), st = stickAt(t), pitch = pitchAt(t), fo = ss(seg(t, 133.5, 134.4));
      drawCockpit(t, { L: { pitch, roll, speed: null, alt: 35000 }, R: { pitch, roll, speed: null, alt: 35000 + pitch * 30 },
        sticks: { L: { x: 0, y: 0 }, R: st }, stickGlow: { R: fo }, hands: { R: [1, 1] }, seats: 1 },
        { s: lerp(1, 1.35, ss(seg(t, 133.5, 136.5))), x: lerp(0, -560, ss(seg(t, 133.5, 136.5))), y: lerp(0, -60, ss(seg(t, 133.5, 136.5))) });
      const big = ss(seg(t, 135.0, 135.6)); if (big > 0) { X.save(); X.globalAlpha = big; X.fillStyle = 'rgba(3,8,14,.88)'; X.beginPath(); X.roundRect(1430, 250, 450, 660, 30); X.fill();
        X.strokeStyle = 'rgba(179,219,255,.5)'; X.lineWidth = 3; X.stroke(); const [hx, hy] = drawStick(1655, 760, 130, st, { active: true, glow: .5 }); drawHand(hx + 12, hy + 90, 95, 1, -1, 1);
        if (st.y > .2) arrow(1820, 380, 1820, 380 + 180 * st.y, COL.warm, 10, 32); if (Math.abs(st.x) > .1) arrow(1655, 300, 1655 + 120 * st.x, 300, COL.warm, 8, 26); X.restore(); }
      // the right seat glows: the pilot flying's seat (no person drawn)
      if (fo > 0) { X.save(); X.globalAlpha = fo * (.55 + .15 * Math.sin(t * 3)); const g = X.createRadialGradient(1100, 1000, 0, 1100, 1000, 300); g.addColorStop(0, 'rgba(242,196,141,.5)'); g.addColorStop(1, 'rgba(242,196,141,0)'); X.fillStyle = g; X.fillRect(800, 700, 600, 380); X.restore(); } } },
  { id: 'c03-E2 the climb to about 38,000 ft and the ceiling', t0: C.E2, kind: '3d', near: 4,
    cam(t) { const p = pose(t); return { abs: true, pos: V(p.x + 2.0, p.y + 2.5 - climbY(t) * .2, 13.5), tgt: V(p.x - 0.3, p.y + .6, 0), fov: 36 }; },
    over(t) {
      const n = Math.round(lerp(35000, 38000, ss(seg(t, 147.2, 149.7))) / 100) * 100;
      E.writeText(n.toLocaleString('en-US'), 120, 230, t, 147.2, { size: 120, dur: .3 });
      E.writeText('ft', 640, 230, t, 147.6, { size: 60, alpha: .8 });
      // the ceiling: the thin air above which the engines cannot keep the plane climbing (a dashed line it levels off under)
      const c = ss(seg(t, 150.6, 151.3)); if (c > 0) { const y = E.proj(new THREE.Vector3(P(t).x, ALT + 7.4, 0))[1];
        X.save(); X.globalAlpha = c; X.strokeStyle = COL.warm; X.lineWidth = 5; X.setLineDash([24, 18]); X.lineDashOffset = -t * 60; X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); X.setLineDash([]); X.restore(); }
      // the air thins: fewer and fainter air marks the higher it goes
      const k = 1 - .75 * ss(seg(t, 150.6, 153.0)); X.save(); for (let i = 0; i < 160; i++) { if (i / 160 > k) break; const x = ((i * 337.7 - t * 260) % W + W) % W, y = (i * 53.3) % 820 + 40;
        X.fillStyle = 'rgba(200,225,255,.55)'; X.fillRect(x, y, 26, 2.5); } X.restore(); } },
  { id: 'c03-E3 stick -> computer -> wings; the guardian; alternate law; the shield breaks', t0: C.E3, kind: '2d',
    draw2d(t) {
      const pull = t < 160.3 ? 0 : t < 167.2 ? .35 + .1 * Math.sin(t * 2) : t < 180.8 ? 1 : 1;
      const lim = 15, ang = t < 167.2 ? 4 + 3 * pull : t < 180.8 ? lerp(7, lim, ss(seg(t, 167.3, 168.4))) : lerp(lim, 24, ss(seg(t, 180.9, 182.3)));
      drawFBW(t, { link: ss(seg(t, 154.7, 156.2)), signal: ss(seg(t, 161.8, 162.3)), pull, surf: t > 161.8 ? -14 * pull : 0,
        direct: ss(seg(t, 157.9, 158.4)) * (1 - ss(seg(t, 159.6, 160.2))), shield: ss(seg(t, 164.3, 165.2)) * (1 - ss(seg(t, 179.2, 180.3))) * (t > 169.2 && t < 171.6 ? .75 + .25 * Math.sin(t * 9) : 1),
        crack: ss(seg(t, 178.1, 178.8)), speedBad: ss(seg(t, 172.3, 172.9)), mode: ss(seg(t, 173.7, 174.4)), angle: t > 167.1 ? ang : undefined, limit: lim });
      // "alternate law": the box pulses amber
      if (t > 175.4 && t < 177.4) { X.save(); X.globalAlpha = .5 * Math.sin((t - 175.4) * Math.PI / 2 * 2) ** 2; X.strokeStyle = COL.warm; X.lineWidth = 12; X.beginPath(); X.roundRect(660, 350, 320, 240, 28); X.stroke(); X.restore(); } } },
  { id: 'c03-E4 the wing: smooth air, too steep, the air breaks away: a stall', t0: C.E4, kind: '2d', reveal: true,
    draw2d(t) {
      const alpha = lerp(4, 18, ss(seg(t, 187.4, 188.6))), sep = ss(seg(t, 188.7, 189.7));
      drawWing(t, { alpha, sep, lift: ss(seg(t, 184.5, 185.2)), eddyK: 1 + .4 * ss(seg(t, 194.4, 195.4)), s: 175, cy: 500 });
      // it is not the engine stopping: a small engine, still turning, top right
      const e = ss(seg(t, 192.5, 193.0)) * (1 - ss(seg(t, 194.3, 194.7))); if (e > 0) { X.save(); X.globalAlpha = e; X.translate(1640, 230);
        X.fillStyle = '#1b2a3c'; X.strokeStyle = '#e8f2ff'; X.lineWidth = 5; X.beginPath(); X.roundRect(-150, -70, 300, 140, 60); X.fill(); X.stroke();
        X.beginPath(); X.arc(-150, 0, 68, 0, TAU); X.fill(); X.stroke(); X.strokeStyle = '#7ee07e'; X.lineWidth = 6;
        for (let k = 0; k < 8; k++) { const a = t * 9 + k * TAU / 8; X.beginPath(); X.moveTo(-150, 0); X.lineTo(-150 + Math.cos(a) * 58, Math.sin(a) * 58); X.stroke(); }
        const g = X.createRadialGradient(170, 0, 0, 170, 0, 90); g.addColorStop(0, 'rgba(255,170,90,.8)'); g.addColorStop(1, 'rgba(255,170,90,0)'); X.fillStyle = g; X.fillRect(80, -90, 180, 180); X.restore(); } } },
  { id: 'c03-E5 the hand again: a little tilt rises, too much tumbles and drops', t0: C.E5, kind: '2d',
    draw2d(t) { const tilt = lerp(0, 8, ss(seg(t, 199.2, 199.8))) + lerp(0, 30, ss(seg(t, 201.2, 201.8)));
      drawCar(t, { speed: .9, tilt, lift: 40 * ss(seg(t, 200.0, 200.7)) * (1 - ss(seg(t, 203.4, 204.0))), drop: 70 * ss(seg(t, 203.5, 204.2)),
        tumble: ss(seg(t, 202.0, 202.6)), liftArrow: ss(seg(t, 200.0, 200.4)) * (1 - ss(seg(t, 201.2, 201.6))), dropArrow: ss(seg(t, 203.5, 203.9)) }); } },
  { id: 'c03-E6 that is what the wings were doing', t0: C.E6, kind: '2d', reveal: false,
    draw2d(t) { drawWing(t, { alpha: 18, sep: 1, lift: 1, eddyK: 1.3, s: 175, cy: 500 }); } },
);

export const CUES = [
  { type: 'bed', id: 'cabin', t: C.E1, t1: C.E2, db: -9 },
  { type: 'sfx', id: 'servo', t: 142.5, db: -20 }, { type: 'sfx', id: 'servo', t: 144.0, db: -19 },
  { type: 'bed', id: 'engine', t: C.E2, t1: C.E3, db: -9 }, { type: 'bed', id: 'wind', t: C.E2, t1: C.E3, db: -15 },
  { type: 'sfx', id: 'servo', t: 161.9, db: -14 }, { type: 'sfx', id: 'servo', t: 167.4, db: -14 }, { type: 'sfx', id: 'servo', t: 180.9, db: -13 },
  { type: 'sfx', id: 'switch', t: 172.4, db: -12, align: 'peak' }, { type: 'sfx', id: 'switch', t: 173.8, db: -12, align: 'peak' },
  { type: 'sfx', id: 'low_tone', t: 178.2, db: -10 },
  { type: 'bed', id: 'wind', t: C.E4, t1: C.E5, db: -13, swell: 4 },
  { type: 'bed', id: 'wind_window', t: C.E5, t1: C.E6, db: -11 },
  { type: 'bed', id: 'wind', t: C.E6, t1: C.END, db: -13 },
  { type: 'whoosh', t: C.E2 }, { type: 'whoosh', t: C.E4 },
];
