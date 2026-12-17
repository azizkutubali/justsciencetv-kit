// CHAPTER 5 (C05): The captain comes back. 300.067 - 396.400 s (frames 9002-11891).
// Facts used: second co-pilot takes over at 02:11:37, the pilot flying takes priority back at once; captain back at 02:11:42
// (1 min 37 s after the autopilot cut out); falling at almost 11,000 ft/min, nose up; "sink rate", "pull up" from 02:14:17; recorders stop 02:14:28.
import * as E from '../core/engine.js';
import { drawCockpit, drawStick, drawPFD } from '../sets/cockpit2d.js';
import { drawWing } from '../sets/wing2d.js';
import { drawTimeline, arrow } from '../sets/explain2d.js';
import { makeView, drawPlan, PILOT } from '../sets/plan2d.js';
const { THREE, fr, P, PV, ALT, DEG, LOC, pose, onPlane, lerp, seg, ss, eio, eo, clamp, TAU, COL, X, W, H, FONT_THIN } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const CH = { id: 'c05', f0: 9002, f1: 11892 };
const C = { G1: fr(9002), G2: fr(9450), G3: fr(9795), G4: fr(9920), G4b: fr(10058), G5: fr(10148), G6: fr(10576), G7: fr(10728), G8: fr(10942), G9: fr(11147), END: fr(11892) };
// 300.067 315.000 326.500 330.667 335.267 338.267 352.533 357.600 364.733 371.567 396.400

// the deep stall: nose about 16 degrees up, wings nearly level, the plane sinking fast (shown high above the sea; no impact)
const T0 = C.G4;
E.addPoseMod(C.G4, C.G7, (t, p) => { const u = t - T0; p.x = PV * T0 + 1.6 * u; p.y = ALT - 0.55 * u; p.pitch = 16 * DEG + 1.2 * DEG * Math.sin(t * .9); p.roll = 3 * DEG * Math.sin(t * .7); });
E.addPing(C.G4 - 0.2, P(C.G4 - 0.2), 70, .8);
const ALARM = [[321.8, 329.5]];
const alarmOn = t => ALARM.some(([a, b]) => t >= a && t < b);
const flash = t => alarmOn(t) ? (Math.sin(t * 14) > -0.2 ? 1 : .35) : 0;

E.SHOTS.push(
  { id: 'c05-G1 two sticks that do not move together; the takeover and the take-back', t0: C.G1, kind: '2d',
    draw2d(t) {
      const pullR = Math.max(ss(seg(t, 302.6, 303.3)) * (1 - ss(seg(t, 303.7, 304.0))), ss(seg(t, 304.4, 304.9)));
      const prioL = ss(seg(t, 309.9, 310.3)) * (1 - ss(seg(t, 312.2, 312.5))), prioR = 1 - prioL;
      const sz = lerp(150, 135, seg(t, C.G1, C.G2));
      X.save(); for (const [x, k] of [[620, 'L'], [1300, 'R']]) { X.strokeStyle = 'rgba(179,219,255,.35)'; X.lineWidth = 4; X.beginPath(); X.roundRect(x - 260, 640, 520, 300, 40); X.stroke(); } X.restore();
      drawStick(620, 800, sz, { x: 0, y: 0 }, { active: prioL > .5, glow: prioL });
      drawStick(1300, 800, sz, { x: 0, y: .9 * pullR }, { active: prioR > .5 && t > 309, glow: t > 309 ? prioR : .25 });
      // no link between them: a dotted line with a gap
      const nl = ss(seg(t, 305.5, 306.0)) * (1 - ss(seg(t, 307.0, 307.4))); if (nl > 0) { X.save(); X.globalAlpha = nl; X.strokeStyle = COL.warm; X.lineWidth = 6; X.setLineDash([14, 14]);
        X.beginPath(); X.moveTo(720, 560); X.lineTo(900, 560); X.moveTo(1020, 560); X.lineTo(1200, 560); X.stroke(); X.setLineDash([]); X.lineWidth = 10; X.beginPath(); X.moveTo(930, 530); X.lineTo(990, 590); X.moveTo(990, 530); X.lineTo(930, 590); X.stroke(); X.restore(); }
      // priority lamps above each stick
      for (const [x, v] of [[620, t > 309 ? prioL : 0], [1300, t > 309 ? prioR : 0]]) { X.save(); X.beginPath(); X.roundRect(x - 60, 230, 120, 70, 12); X.fillStyle = v > .5 ? 'rgb(90,220,120)' : '#1a2129'; X.globalAlpha = .4 + .6 * v; X.fill(); X.globalAlpha = 1; X.strokeStyle = '#56687c'; X.lineWidth = 3; X.stroke();
        if (v > .5) { const g = X.createRadialGradient(x, 265, 0, x, 265, 180); g.addColorStop(0, 'rgba(90,220,120,.35)'); g.addColorStop(1, 'rgba(90,220,120,0)'); X.fillStyle = g; X.fillRect(x - 180, 85, 360, 360); } X.restore(); }
      E.writeText('02:11:37', 960, 150, t, 307.4, { size: 80, align: 'center' }); } },
  { id: 'c05-G2 the captain comes back at 02:11:42 into a cockpit full of alarms', t0: C.G2, kind: '2d',
    draw2d(t) {
      const Vp = makeView(lerp(3.6, 3.2, seg(t, C.G2, C.G3)), 0, lerp(140, 158, seg(t, C.G2, C.G3)));
      const door = eo(seg(t, 315.2, 315.7)), cu = seg(t, 315.5, 317.0);
      drawPlan(Vp, t, { pilots: { L: 1, R: 1, J: 0 }, door, captain: t > 315.4 ? { u: lerp(6.6, 3.9, eio(cu)), v: lerp(0.4, -0.05, eio(cu)), a: 1 } : { u: 6.6, v: 0.4, a: .35 } });
      const fl = flash(t), tint = lerp(.35, 1, fl * ss(seg(t, 321.8, 322.2)));
      X.save(); X.fillStyle = `rgba(255,${130 + 50 * Math.sin(t * 5)},60,${.10 + .14 * tint})`; X.fillRect(0, 0, W, H); X.restore();
      E.writeText('02:11:42', 960, 120, t, 316.5, { size: 80, align: 'center' });
      const ca = ss(seg(t, 318.9, 319.4)) * (1 - ss(seg(t, 321.5, 322.0)));
      if (ca > 0) E.clock(1650, 300, 150, t, 318.9, lerp(10 + 5 / 60, 11 + 42 / 60, ss(seg(t, 319.2, 320.4))), ca, { sector: [10 + 5 / 60, lerp(10 + 5 / 60, 11 + 42 / 60, ss(seg(t, 319.2, 320.4)))] });
      if (fl > 0) { X.save(); for (const [x, y] of [[300, 250], [W - 300, 250], [300, 800], [W - 300, 800]]) { const g = X.createRadialGradient(x, y, 0, x, y, 220); g.addColorStop(0, `rgba(255,70,60,${.4 * fl})`); g.addColorStop(1, 'rgba(255,70,60,0)'); X.fillStyle = g; X.fillRect(x - 220, y - 220, 440, 440); } X.restore(); } } },
  { id: 'c05-G3 all speed readings fail again; the alarm falls silent', t0: C.G3, kind: '2d',
    draw2d(t) { const fl = flash(t), bad = ss(seg(t, 327.6, 328.2));
      drawCockpit(t, { L: { pitch: 15, roll: 3, speed: 90, spdBlank: bad, alt: 33000 - (t - 326) * 180, vs: -.9 }, R: { pitch: 15, roll: 3, speed: 90, spdBlank: bad, alt: 33000 - (t - 326) * 180, vs: -.9 },
        warn: fl, sound: fl, tint: .5 * (1 - ss(seg(t, 329.5, 330.3))), sticks: { R: { x: 0, y: .8 } } }, { s: lerp(1.05, 1.12, seg(t, C.G3, C.G4)), x: 0, y: -20 }); } },
  { id: 'c05-G4 doubtless already too late: the plane in a deep stall', t0: C.G4, kind: '3d', near: 4,
    cam(t) { const p = pose(t); return { abs: true, pos: V(p.x + 9, p.y + 3.0, 13), tgt: V(p.x, p.y - 1.6, 0), fov: 38 }; } },
  { id: 'c05-G4b teamwork broke down', t0: C.G4b, kind: '2d',
    draw2d(t) { const Vp = makeView(3.3, 0, lerp(150, 165, seg(t, C.G4b, C.G5)));
      drawPlan(Vp, t, { pilots: { L: .8 + .2 * Math.sin(t * 5), R: .8 + .2 * Math.sin(t * 6.3 + 1), J: 0 }, captain: { u: 3.9, v: -0.05, a: .9 } });
      // lines between the three lights that break apart
      const br = ss(seg(t, 337.0, 337.6)), pts = [[Vp.x(PILOT.L.u), Vp.y(PILOT.L.v)], [Vp.x(PILOT.R.u), Vp.y(PILOT.R.v)], [Vp.x(3.9), Vp.y(-0.05)]];
      X.save(); X.strokeStyle = COL.warm; X.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = pts[i], b = pts[(i + 1) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = 1 - .4 * br;
        X.globalAlpha = .9 * ss(seg(t, 335.4, 335.9)); X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(lerp(a[0], m[0], g), lerp(a[1], m[1], g)); X.moveTo(b[0], b[1]); X.lineTo(lerp(b[0], m[0], g), lerp(b[1], m[1], g)); X.stroke(); } X.restore(); } },
  { id: 'c05-G5 almost 11,000 ft a minute, nose up, dropping like an elevator', t0: C.G5, kind: '3d', near: 4,
    cam(t) { const p = pose(t); const u = ss(seg(t, C.G5, C.G6)); return { abs: true, pos: V(p.x + 1.0, p.y + lerp(3.2, 2.2, u), 15), tgt: V(p.x - 0.5, p.y - 1.6, 0), fov: 40 }; },
    over(t) {
      const p = pose(t), c = E.proj(V(p.x, p.y, 0));
      // the vertical speed: a long bar down, and the number
      const vs = ss(seg(t, 339.4, 340.2)); if (vs > 0) { X.save(); X.globalAlpha = vs; X.fillStyle = 'rgba(3,8,14,.7)'; X.fillRect(1560, 150, 260, 700); X.strokeStyle = 'rgba(179,219,255,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(1690, 180); X.lineTo(1690, 820); X.stroke();
        X.fillStyle = COL.red; X.fillRect(1660, 500, 60, 300 * vs); X.restore(); E.writeText('11,000', 1020, 190, t, 339.86, { size: 110, alpha: 1 - ss(seg(t, 346.8, 347.4)) }); E.writeText('ft/min', 1360, 190, t, 340.3, { size: 50, alpha: .8 * (1 - ss(seg(t, 346.8, 347.4))) }); }
      // nose up (along the body) versus where it is actually going (straight down)
      const n = ss(seg(t, 342.0, 342.5)), d = ss(seg(t, 343.4, 343.9)), fade = 1 - ss(seg(t, 347.4, 347.9));
      if (n > 0 && c[2] < 1) { X.save(); X.globalAlpha = n * fade; const a = -16 * DEG; arrow(c[0], c[1], c[0] + Math.cos(a) * 330, c[1] + Math.sin(a) * 330, COL.warm, 10, 34); X.restore(); }
      if (d > 0 && c[2] < 1) { X.save(); X.globalAlpha = d * fade; arrow(c[0], c[1] + 60, c[0] + 40, c[1] + 60 + 300, COL.red, 14, 44); X.restore(); }
      // the instruments look like a climb; the wings are not flying at all
      const ia = ss(seg(t, 347.7, 348.2)) * (1 - ss(seg(t, 350.3, 350.7))); if (ia > 0) { X.save(); X.globalAlpha = ia; drawPFD({ x: 120, y: 200, w: 560, h: 430 }, { pitch: 15, roll: 2, speed: null, alt: 20000 + (t % 10) * 400, vs: -.95 }, t); X.restore(); }
      const wa = ss(seg(t, 350.5, 350.9)); if (wa > 0) { X.save(); X.globalAlpha = wa; X.fillStyle = 'rgba(3,8,14,.85)'; X.fillRect(80, 160, 760, 560); X.restore(); X.save(); X.globalAlpha = wa; drawWing(t, { alpha: 18, sep: 1, lift: 1, wind: 1, cx: 470, cy: 450, s: 80 }); X.restore(); } } },
  { id: 'c05-G6 the engines worked normally until the end', t0: C.G6, kind: '3d', near: 1.5,
    before() { for (const m of E.engineGlowMats) m.uniforms.uGlow.value = .9; },
    cam(t) { const p = pose(t); const u = eio(seg(t, 355.8, 357.5)); const near = V(p.x + 3.0, p.y - 1.1, 3.4), far = V(p.x - 5, p.y + 1.5, 12);
      return { abs: true, pos: near.lerp(far, u), tgt: V(p.x + .4, p.y - .45, 1.0).lerp(V(p.x, p.y, 0), u), fov: 36 }; } },
  { id: 'c05-G7 the opposite of instinct: pull back versus push', t0: C.G7, kind: '2d',
    draw2d(t) { const fwd = ss(seg(t, 359.4, 359.9)) * (1 - ss(seg(t, 361.4, 362.2)));
      drawStick(960, 760, 190, { x: 0, y: .9 }, { active: true, glow: .5 });
      const inst = ss(seg(t, 358.3, 358.8)); X.save(); X.globalAlpha = inst; arrow(1180, 380, 1180, 640, COL.red, 16, 46); X.restore();
      if (fwd > 0) { X.save(); X.globalAlpha = .5 * fwd; drawStick(960, 760, 190, { x: 0, y: -.9 }, { active: true }); X.globalAlpha = fwd; arrow(740, 640, 740, 380, '#7ee07e', 16, 46); X.restore(); } } },
  { id: 'c05-G8 nose down, and let the air find the wings again', t0: C.G8, kind: '2d',
    draw2d(t) { const d = ss(seg(t, 364.8, 366.4)); drawWing(t, { alpha: lerp(18, 5, d), sep: 1 - ss(seg(t, 365.8, 367.0)), lift: 1, nose: -1, noseA: ss(seg(t, 364.8, 365.1)) * (1 - ss(seg(t, 367.3, 367.9))), s: 175, cy: 500 });
      // the moment that mattered came early: a brief pulse of the warning colour at the edges
      const m = E.pulse(t, 368.4, .8); if (m > 0) { X.save(); X.strokeStyle = `rgba(255,90,70,${m})`; X.lineWidth = 30; X.strokeRect(15, 15, W - 30, H - 30); X.restore(); } } },
  { id: 'c05-G9 on a clock: 02:10 to 02:14:28', t0: C.G9, kind: '2d',
    draw2d(t) {
      const grow = t < 373.3 ? 0 : t < 377.1 ? .02 * seg(t, 373.3, 377.1) : t < 380.2 ? lerp(.02, (665 - 605) / 263, ss(seg(t, 377.3, 379.3))) : t < 383.3 ? lerp((665 - 605) / 263, (702 - 605) / 263, ss(seg(t, 380.3, 381.2))) :
        t < 387.3 ? lerp((702 - 605) / 263, (857 - 605) / 263, ss(seg(t, 383.4, 386.9))) : lerp((857 - 605) / 263, 1, ss(seg(t, 389.0, 393.45)));
      const end = 1 - ss(seg(t, 395.5, 396.35));
      X.save(); X.globalAlpha = end * ss(seg(t, C.G9, C.G9 + .5));
      drawTimeline(t, { grow, planeA: t > 373.3 && grow < .995 ? 1 : 0, marks: [
        { s: 605, a: ss(seg(t, 373.4, 373.9)), col: COL.red, icon: 'ap' }, { s: 651, a: ss(seg(t, 378.4, 378.9)) * .8, col: COL.red },
        { s: 702, a: ss(seg(t, 380.5, 381.0)), col: COL.warm, icon: 'door' }, { s: 857, a: ss(seg(t, 387.6, 388.1)), col: COL.red, icon: 'warn' }] });
      const gw = (t > 389.9 && t < 390.9) || (t > 391.2 && t < 392.2); if (gw) { const g = X.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(1, `rgba(255,60,40,${.25 * (Math.sin(t * 10) > 0 ? 1 : .4)})`); X.fillStyle = g; X.fillRect(0, 0, W, H); }
      X.restore();
      const sec = Math.min(28, Math.floor(lerp(17, 28, seg(t, 388.0, 393.4))));
      if (t > 387.6) E.writeText(`02:14:${String(t < 393.46 ? Math.max(17, sec) : 28).padStart(2, '0')}`, 960, 160, t, 387.6, { size: 96, align: 'center', alpha: end }); } },
);

const alarmBeds = ALARM.map(([a, b]) => ({ type: 'bed', id: 'alarm_stall', t: a, t1: b, db: -14, fin: .02, fout: .05 }));
export const CUES = [
  { type: 'bed', id: 'cabin', t: C.G1, t1: C.G4, db: -10 },
  { type: 'sfx', id: 'servo', t: 302.6, db: -13 }, { type: 'sfx', id: 'servo', t: 304.4, db: -13 },
  { type: 'sfx', id: 'switch', t: 310.0, db: -9, align: 'peak' }, { type: 'sfx', id: 'switch', t: 312.3, db: -9, align: 'peak' },
  { type: 'sfx', id: 'door_open', t: 315.2, db: -9, cut: .75 },
  ...alarmBeds, { type: 'sfx', id: 'alarm_ap_off', t: 322.0, db: -16 },
  { type: 'bed', id: 'engine', t: C.G4, t1: C.G4b, db: -9 }, { type: 'bed', id: 'wind', t: C.G4, t1: C.G4b, db: -12 },
  { type: 'bed', id: 'cabin', t: C.G4b, t1: C.G5, db: -10 },
  { type: 'bed', id: 'engine', t: C.G5, t1: C.G6, db: -9 }, { type: 'bed', id: 'wind', t: C.G5, t1: C.G6, db: -11 },
  { type: 'bed', id: 'engine_near', t: C.G6, t1: C.G7, db: -7 },
  { type: 'bed', id: 'cabin', t: C.G7, t1: C.G8, db: -11 }, { type: 'sfx', id: 'servo', t: 359.4, db: -15 },
  { type: 'bed', id: 'wind', t: C.G8, t1: C.G9, db: -13 },
  { type: 'sfx', id: 'key_click', t: 373.4, db: -12 }, { type: 'sfx', id: 'key_click', t: 380.5, db: -12 }, { type: 'sfx', id: 'key_click', t: 387.6, db: -12 },
  { type: 'sfx', id: 'alarm_ground', t: 389.95, db: -14 }, { type: 'sfx', id: 'alarm_ground', t: 391.25, db: -15 },
  { type: 'whoosh', t: C.G1 }, { type: 'whoosh', t: C.G4 }, { type: 'whoosh', t: C.G9 },
];
