// CHAPTER 4 (C04): The warning nobody acted on. 206.533 - 300.067 s (frames 6196-9001).
// Facts used (script fact table): stall warning first at 02:10:51; 54 s continuous, ending as the captain came in (02:11:42-45);
// the warning depends on the angle reading, which is treated as invalid below 60 kt measured speed; nose down -> valid -> alarm back.
import * as E from '../core/engine.js';
import { drawCockpit, drawStick, drawHand } from '../sets/cockpit2d.js';
import { drawWing } from '../sets/wing2d.js';
import { warnBars, heartTrace, tunnel, alarmClock, bubble, speedDial, planeIcon, arrow } from '../sets/explain2d.js';
const { THREE, fr, lerp, seg, ss, eio, eo, clamp, TAU, COL, X, W, H, FONT_MONO, FONT_THIN } = E;

export const CH = { id: 'c04', f0: 6196, f1: 9002 };
const C = { F1: fr(6196), F2: fr(6678), F3: fr(7014), F4: fr(7737), F5: fr(7851), F6: fr(8275), F7: fr(8454), F8: fr(8860), END: fr(9002) };
// 206.533 222.600 233.800 257.900 261.700 275.833 281.800 295.333 300.067

// alarm state over time (drives the lamps, the speaker waves and the alarm sound)
const ALARM = [[211.70, 226.45], [234.0, 244.56], [249.0, 252.56], [254.3, 255.3], [258.0, 259.5], [261.8, 267.2], [283.6, 285.1]];
const alarmOn = t => ALARM.some(([a, b]) => t >= a && t < b);
const flash = t => alarmOn(t) ? (Math.sin(t * 14) > -0.2 ? 1 : .35) : 0;

// the mechanism picture: the nose seen from the side with its angle vane, a speed tape with the 60 kt line, the alarm lamp
function mechanism(t, st) {
  const { pitch, speed, valid, alarm } = st;
  X.save();
  // airflow arrows from the left (the air the vane meets)
  for (let k = 0; k < 5; k++) { const y = 300 + k * 110, x0 = 20 + ((t * 220 + k * 70) % 100); X.globalAlpha = .7; arrow(x0, y, x0 + 140, y, 'rgba(179,219,255,1)', 6, 22); }
  X.globalAlpha = 1;
  // the nose, rotated by pitch about a point behind it
  const cx = 600, cy = 560; X.translate(cx, cy); X.scale(-1, 1); X.rotate(-pitch * Math.PI / 180);
  X.fillStyle = '#1b2a3c'; X.strokeStyle = '#e8f2ff'; X.lineWidth = 6; X.shadowColor = COL.echo; X.shadowBlur = 12;
  X.beginPath(); X.moveTo(-440, -95); X.lineTo(80, -95); X.quadraticCurveTo(300, -95, 330, 0); X.quadraticCurveTo(300, 70, 80, 85); X.lineTo(-440, 85); X.closePath(); X.fill(); X.stroke(); X.shadowBlur = 0;
  X.fillStyle = '#4a5866'; X.beginPath(); X.moveTo(140, -90); X.lineTo(250, -60); X.lineTo(200, -40); X.lineTo(110, -50); X.closePath(); X.fill();   // windscreen
  // body axis (dashed) through the nose
  X.strokeStyle = 'rgba(232,242,255,.5)'; X.lineWidth = 3; X.setLineDash([16, 12]); X.beginPath(); X.moveTo(-470, 0); X.lineTo(420, 0); X.stroke(); X.setLineDash([]);
  // the vane on the side of the nose: it lines up with the air (horizontal on screen), so it turns against the body by the pitch
  X.save(); X.translate(60, 30); X.rotate(pitch * Math.PI / 180); X.fillStyle = '#e8f2ff'; X.beginPath(); X.moveTo(0, -6); X.lineTo(-90, -14); X.lineTo(-90, 14); X.lineTo(0, 6); X.fill();
  X.beginPath(); X.arc(0, 0, 12, 0, TAU); X.fill(); X.restore();
  X.restore();
  // the angle between the air and the body: a warm arc when the reading is valid, grey dashes when invalid
  const th = pitch * Math.PI / 180; X.save(); X.translate(cx - (60 * Math.cos(th) + 30 * Math.sin(th)), cy + (-60 * Math.sin(th) + 30 * Math.cos(th)));
  const a0 = 0, a1 = th;   // between the air leaving backwards (horizontal, to the right) and the body axis (backwards, tilted down by the pitch)
  if (valid > .5) { X.fillStyle = 'rgba(242,196,141,.30)'; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, 260, a0, a1); X.closePath(); X.fill(); }
  X.lineWidth = 14; X.strokeStyle = valid > .5 ? COL.warm : 'rgba(150,162,176,.9)'; X.setLineDash(valid > .5 ? [] : [14, 12]);
  X.beginPath(); X.arc(0, 0, 260, Math.min(a0, a1), Math.max(a0, Math.max(a1, 0.12))); X.stroke(); X.setLineDash([]);
  X.strokeStyle = 'rgba(179,219,255,.8)'; X.lineWidth = 4; X.beginPath(); X.moveTo(0, 0); X.lineTo(300, 0); X.stroke(); X.restore();
  // speed tape with the 60 kt line
  const sx = 1240, sy = 230, sw = 190, sh = 560, cyy = sy + sh / 2, kpp = 4.4;
  X.save(); X.fillStyle = '#0b1118'; X.strokeStyle = '#4a5a6e'; X.lineWidth = 3; X.beginPath(); X.roundRect(sx - 10, sy - 10, sw + 20, sh + 20, 14); X.fill(); X.stroke();
  X.beginPath(); X.rect(sx, sy, sw, sh); X.clip();
  for (let k = 0; k <= 160; k += 10) { const y = cyy - (k - speed) * kpp; X.strokeStyle = '#e8eef4'; X.lineWidth = 3; X.beginPath(); X.moveTo(sx + sw - 30, y); X.lineTo(sx + sw, y); X.stroke();
    if (k % 20 === 0) { X.fillStyle = k === 60 ? COL.red : '#e8eef4'; X.font = `700 ${k === 60 ? 40 : 30}px ${FONT_MONO}`; X.textAlign = 'right'; X.textBaseline = 'middle'; X.fillText(String(k), sx + sw - 40, y); } }
  const y60 = cyy - (60 - speed) * kpp; X.strokeStyle = COL.red; X.lineWidth = 6; X.beginPath(); X.moveTo(sx, y60); X.lineTo(sx + sw, y60); X.stroke();
  X.restore(); X.strokeStyle = '#ffd24a'; X.lineWidth = 6; X.beginPath(); X.moveTo(sx - 20, cyy); X.lineTo(sx + sw + 20, cyy); X.stroke();
  // the alarm lamp and its speaker
  const lx = 1680, ly = 420; X.save(); X.beginPath(); X.roundRect(lx - 110, ly - 70, 220, 140, 18); X.fillStyle = alarm > 0 ? `rgba(255,70,60,${.45 + .55 * alarm})` : '#1a2129'; X.fill(); X.strokeStyle = '#56687c'; X.lineWidth = 3; X.stroke();
  if (alarm > 0) { const g = X.createRadialGradient(lx, ly, 0, lx, ly, 260); g.addColorStop(0, `rgba(255,70,60,${.45 * alarm})`); g.addColorStop(1, 'rgba(255,70,60,0)'); X.fillStyle = g; X.fillRect(lx - 260, ly - 260, 520, 520); }
  X.fillStyle = '#cfd8e2'; X.beginPath(); X.moveTo(lx - 40, ly + 140); X.lineTo(lx - 10, ly + 140); X.lineTo(lx + 25, ly + 110); X.lineTo(lx + 25, ly + 230); X.lineTo(lx - 10, ly + 200); X.lineTo(lx - 40, ly + 200); X.closePath(); X.fill();
  if (alarm > 0) { X.strokeStyle = `rgba(255,120,100,${alarm})`; X.lineWidth = 6; for (let k = 1; k <= 3; k++) { const ph = (t * 2.5 + k / 3) % 1; X.globalAlpha = 1 - ph; X.beginPath(); X.arc(lx + 25, ly + 170, 30 + ph * 90, -0.8, 0.8); X.stroke(); } }
  X.restore();
}
// nose/speed/valid/alarm over time in the mechanism shot (nose up = speed under 60 = invalid = silent; nose down = the reverse)
function mechState(t) {
  let pitch = 15, speed = lerp(110, 40, ss(seg(t, 238.2, 239.9)));
  const down1 = ss(seg(t, 246.0, 246.9)) * (1 - ss(seg(t, 250.3, 251.0))), down2 = ss(seg(t, 253.9, 254.3)) * (1 - ss(seg(t, 255.0, 255.5)));
  const down = Math.max(down1, down2); pitch = lerp(15, 5, down); if (t > 246) speed = lerp(40, 85, down);
  const valid = t < 241.6 ? 1 : (speed >= 60 ? 1 : 0);
  return { pitch, speed, valid, alarm: flash(t) };
}

E.SHOTS.push(
  { id: 'c04-F1 the warning at 02:10:51; a push nose-down would have helped; nothing changed', t0: C.F1, kind: '2d',
    draw2d(t) {
      const fl = flash(t), climbing = t > 213.9 && t < 216.5 ? .7 : .4, ghost = ss(seg(t, 220.6, 221.2)) * (1 - ss(seg(t, 222.6, 223.3)));
      drawCockpit(t, { L: { pitch: 12, roll: 1, speed: 180, alt: 36500 + (t - 206) * 60, vs: climbing }, R: { pitch: 12, roll: 1, speed: 180, alt: 36500 + (t - 206) * 60, vs: climbing },
        warn: fl, sound: fl, sticks: { R: { x: 0, y: .9 } }, hands: { R: [1, 1] }, stickGlow: { R: .6 } }, { s: 1.04, x: 0, y: -10 });
      E.writeText('02:10:51', 960, 110, t, 208.78, { size: 84, align: 'center', alpha: 1 - ss(seg(t, 215.6, 216.2)) });
      const ins = ss(seg(t, 215.9, 216.5)); if (ins > 0) { X.save(); X.globalAlpha = ins; X.fillStyle = 'rgba(3,8,14,.9)'; X.beginPath(); X.roundRect(1380, 230, 500, 680, 30); X.fill(); X.strokeStyle = 'rgba(179,219,255,.5)'; X.lineWidth = 3; X.stroke();
        const [hx, hy] = drawStick(1630, 780, 140, { x: 0, y: .9 }, { active: true, glow: .4 }); drawHand(hx + 12, hy + 95, 100, 1, -1, 1); X.restore();
        if (ghost > 0) { X.save(); X.globalAlpha = .6 * ghost * ins; drawStick(1630, 780, 140, { x: 0, y: -.9 }, { active: true }); X.globalAlpha = ghost * ins; arrow(1830, 640, 1830, 420, '#7ee07e', 12, 36); X.restore(); } } } },
  { id: 'c04-F2 again and again; one stretch of 54 seconds', t0: C.F2, kind: '2d',
    draw2d(t) {
      const fl = flash(t), lampA = 1 - ss(seg(t, 226.3, 226.8));
      if (lampA > 0) { X.save(); X.globalAlpha = lampA; const g = X.createRadialGradient(960, 420, 0, 960, 420, 360); g.addColorStop(0, `rgba(255,70,60,${.55 * fl})`); g.addColorStop(1, 'rgba(255,70,60,0)'); X.fillStyle = g; X.fillRect(560, 60, 800, 720);
        X.beginPath(); X.roundRect(800, 330, 320, 180, 22); X.fillStyle = fl ? `rgba(255,70,60,${.4 + .6 * fl})` : '#1a2129'; X.fill(); X.strokeStyle = '#56687c'; X.lineWidth = 4; X.stroke(); X.restore(); }
      // the 54 s stretch on a minute axis: 02:10:51 to 02:11:45
      const b = ss(seg(t, 226.4, 226.9)); if (b > 0) { const x0 = 200, x1 = 1720, s2x = s => lerp(x0, x1, (s - 600) / 300);
        X.save(); X.globalAlpha = b; X.strokeStyle = 'rgba(179,219,255,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(x0, 640); X.lineTo(x1, 640); X.stroke();
        X.fillStyle = COL.t1; X.font = `300 52px ${FONT_THIN}`; X.textAlign = 'center'; for (let m = 10; m <= 15; m++) { X.fillText(`02:${m}`, s2x(m * 60), 720); X.beginPath(); X.moveTo(s2x(m * 60), 640); X.lineTo(s2x(m * 60), 656); X.stroke(); }
        const g = ss(seg(t, 226.9, 229.0)), a = s2x(651), e = s2x(lerp(651, 705, g)); X.fillStyle = `rgba(255,80,60,${.75 + .25 * Math.sin(t * 8) * (t > 229.9 && t < 231.8 ? 1 : 0)})`; X.fillRect(a, 510, e - a, 120); X.restore();
        E.writeText(String(Math.round(54 * g)), (a + s2x(705)) / 2, 470, t, 227.0, { size: 160, align: 'center', dur: .15, alpha: b * (1 - ss(seg(t, 232.6, 233.3))) }); } } },
  { id: 'c04-F3 the angle reading, 60 knots, invalid, the alarm stops and returns', t0: C.F3, kind: '2d',
    draw2d(t) { const st = mechState(t); X.save(); X.translate(0, 10); mechanism(t, st); X.restore();
      // "on at least two such occasions": two marks
      for (let i = 0; i < 2; i++) { const a = ss(seg(t, 256.3 + i * .35, 256.6 + i * .35)); if (a > 0) { X.save(); X.globalAlpha = a; planeIcon(820 + i * 200, 920 - 30, 1.4, 1, COL.warm, 15); X.restore(); } } } },
  { id: 'c04-F4 the right move met with noise, the wrong move with silence', t0: C.F4, kind: '2d',
    draw2d(t) {
      const L = ss(seg(t, 258.0, 258.4)), R = ss(seg(t, 260.1, 260.5));
      X.save(); X.fillStyle = 'rgba(179,219,255,.25)'; X.fillRect(958, 120, 4, 760); X.restore();
      planeIcon(480, 520, 4.2, .4 + .6 * L, '#e8f2ff', -6); X.save(); X.globalAlpha = L; arrow(480, 300, 480, 380, '#7ee07e', 14, 40); X.restore();
      if (L > 0 && t < 259.6) { X.save(); X.strokeStyle = 'rgba(255,120,100,1)'; X.lineWidth = 8; for (let k = 1; k <= 4; k++) { const ph = (t * 2.5 + k / 4) % 1; X.globalAlpha = L * (1 - ph); X.beginPath(); X.arc(480, 520, 260 + ph * 140, -0.6, 0.6); X.stroke(); X.beginPath(); X.arc(480, 520, 260 + ph * 140, Math.PI - .6, Math.PI + .6); X.stroke(); } X.restore(); }
      planeIcon(1440, 520, 4.2, .4 + .6 * R, '#e8f2ff', 16); X.save(); X.globalAlpha = R; arrow(1440, 380, 1440, 300, COL.red, 14, 40); X.restore(); } },
  { id: 'c04-F5 the crew never put the picture together (thought bubbles over the seats)', t0: C.F5, kind: '2d',
    draw2d(t) {
      const fl = flash(t), k = ss(seg(t, 268.2, 268.8)), k2 = ss(seg(t, 269.4, 270.0)), fade = 1 - ss(seg(t, 274.0, 275.0));
      drawCockpit(t, { L: { pitch: 15, roll: 3, speed: null, alt: 35000 }, R: { pitch: 15, roll: 3, speed: null, alt: 35000 }, warn: fl, sound: fl, seats: 1 },
        { s: lerp(1, .86, ss(seg(t, 267.5, 268.6))), x: 0, y: lerp(0, 150, ss(seg(t, 267.5, 268.6))) });
      X.save(); X.globalAlpha = fade;
      bubble(560, 330, 170, k, (x, y, r) => speedDial(x, y + 20, r * .72, .85 + .03 * Math.sin(t * 5)), [560, 840]);
      bubble(1360, 330, 170, k2, (x, y, r) => drawWing(t, { alpha: 18, sep: 1, lift: 0, wind: .6, cx: x + 10, cy: y + 30, s: 52 }), [1360, 840]);
      // the two pictures do not connect
      const c = ss(seg(t, 270.2, 270.9)); if (c > 0) { X.strokeStyle = COL.warm; X.lineWidth = 6; X.setLineDash([16, 14]); X.beginPath(); X.moveTo(780, 330); X.lineTo(lerp(780, 950, c), 330); X.moveTo(1140, 330); X.lineTo(lerp(1140, 980, c), 330); X.stroke(); X.setLineDash([]); }
      X.restore(); } },
  { id: 'c04-F6 an alarm in the middle of the night: the heart races, thinking narrows', t0: C.F6, kind: '2d',
    draw2d(t) {
      X.save(); X.fillStyle = '#05080e'; X.fillRect(0, 0, W, H); X.fillStyle = 'rgba(40,60,90,.35)'; X.fillRect(0, 760, W, 320); X.restore();
      const ring = t > 277.24 && t < 279.6 ? 1 : 0, hb = ss(seg(t, 279.3, 279.7));
      alarmClock(960, 420 - 120 * hb, t, ring);
      if (hb > 0) heartTrace(t, lerp(1.1, 2.8, ss(seg(t, 279.4, 281.2))), hb, 780);
      tunnel(.85 * ss(seg(t, 280.3, 281.6))); } },
  { id: 'c04-F7 dark sky, storm, several alarms; the startle; never trained; speeds disagreed', t0: C.F7, kind: '2d',
    draw2d(t) {
      const fl = flash(t), many = t > 283.5 && t < 285.2, lt = E.pulse(t, 282.9, 1) + E.pulse(t, 284.1, .7);
      const grip = t >= 286.45 ? 1 : 0, handA = 1, handX = grip ? 0 : 0;
      const zoomOut = ss(seg(t, 291.6, 292.4));
      drawCockpit(t, { L: { pitch: 15, roll: 4 * Math.sin(t * 2), speed: null, alt: 35000 }, R: { pitch: 15, roll: 4 * Math.sin(t * 2), speed: null, alt: 35000 },
        warn: fl, sound: fl, apOff: many ? (Math.sin(t * 9) > 0 ? 1 : 0) : 0, prio: many ? { L: Math.sin(t * 7) > .3 ? 1 : 0 } : {}, flash: lt, storm: ss(seg(t, 283.0, 283.5)) * (1 - ss(seg(t, 291.4, 292.0))),
        sticks: { R: { x: 0, y: grip ? .5 : 0 } }, hands: { R: [handA, grip] }, stickGlow: { R: grip } },
        { s: 1.02, x: 0, y: 0 });
      const ins = ss(seg(t, 285.2, 285.7)) * (1 - ss(seg(t, 291.3, 291.7))); if (ins > 0) { X.save(); X.globalAlpha = ins; X.fillStyle = 'rgba(3,8,14,.92)'; X.beginPath(); X.roundRect(1300, 200, 580, 720, 30); X.fill(); X.strokeStyle = 'rgba(179,219,255,.5)'; X.lineWidth = 3; X.stroke();
        const [hx, hy] = drawStick(1590, 800, 150, { x: 0, y: grip ? .5 : 0 }, { active: grip > 0, glow: grip ? .6 : 0 });
        const rest = 1 - ss(seg(t, 286.3, 286.5)); drawHand(lerp(hx + 12, 1420, rest), lerp(hy + 100, 860, rest), 105, 1, -1, grip); X.restore(); }
      // startle: a jolt of light when the hand grabs the stick
      const j = E.pulse(t, 286.45, 1); if (j > 0) { X.save(); X.fillStyle = `rgba(255,240,220,${.35 * j})`; X.fillRect(0, 0, W, H); X.restore(); }
      // never trained for flying by hand at that height: the cruise altitude beside the hand
      const al = ss(seg(t, 288.4, 288.9)) * (1 - ss(seg(t, 291.3, 291.7))); if (al > 0) { X.save(); X.globalAlpha = al * .85; X.fillStyle = '#03060b'; X.fillRect(120, 20, 760, 120); X.restore(); E.writeText('35,000', 150, 118, t, 288.4, { size: 110, alpha: al }); E.writeText('ft', 510, 118, t, 288.6, { size: 56, alpha: al * .8 }); }
      // the three speed readings disagree, and no lamp says so
      if (zoomOut > 0) { X.save(); X.globalAlpha = zoomOut; X.fillStyle = 'rgba(3,6,10,.86)'; X.fillRect(380, 170, 1160, 720);
        const offs = [0, 120, -80]; for (let i = 0; i < 3; i++) { const x = 560 + i * 400, y = 230; X.fillStyle = '#0b1118'; X.strokeStyle = '#6a7c90'; X.lineWidth = 4; X.beginPath(); X.roundRect(x - 90, y, 180, 520, 10); X.fill(); X.stroke();
          X.save(); X.beginPath(); X.rect(x - 90, y, 180, 520); X.clip(); for (let k = -8; k <= 8; k++) { const yy = y + 260 + k * 60 + offs[i] + Math.sin(t * (2 + i)) * 20; X.strokeStyle = '#e8eef4'; X.lineWidth = 4; X.beginPath(); X.moveTo(x + 30, yy); X.lineTo(x + 90, yy); X.stroke(); } X.restore();
          X.strokeStyle = '#ffd24a'; X.lineWidth = 6; X.beginPath(); X.moveTo(x - 100, y + 260); X.lineTo(x + 100, y + 260); X.stroke(); }
        for (let i = 0; i < 2; i++) { X.strokeStyle = COL.warm; X.lineWidth = 5; X.setLineDash([12, 12]); X.beginPath(); X.moveTo(660 + i * 400, 490 + (i ? -20 : 60)); X.lineTo(860 + i * 400, 490 + (i ? -100 : 120)); X.stroke(); X.setLineDash([]); }
        X.beginPath(); X.roundRect(860, 800, 200, 70, 12); X.fillStyle = '#1a2129'; X.fill(); X.strokeStyle = '#56687c'; X.lineWidth = 3; X.stroke(); X.restore(); } } },
  { id: 'c04-F8 when a plane is stalled, the nose must go down', t0: C.F8, kind: '2d',
    draw2d(t) { const d = ss(seg(t, 298.7, 299.8)); drawWing(t, { alpha: lerp(18, 6, d), sep: 1 - ss(seg(t, 299.0, 300.0)), lift: 1, nose: t > 298.5 ? -1 : 0, noseA: ss(seg(t, 298.5, 298.8)), s: 175, cy: 500 }); } },
);

const alarmBeds = ALARM.map(([a, b]) => ({ type: 'bed', id: 'alarm_stall', t: a, t1: b, db: -13, fin: .02, fout: .06 }));
export const CUES = [
  { type: 'bed', id: 'cabin', t: C.F1, t1: C.F3, db: -10 },
  ...alarmBeds,
  { type: 'sfx', id: 'servo', t: 220.8, db: -16 },
  { type: 'bed', id: 'wind', t: C.F3, t1: C.F5, db: -16 },
  { type: 'bed', id: 'cabin', t: C.F5, t1: C.F6, db: -10 },
  ...[0, 1, 2, 3, 4].map(i => ({ type: 'sfx', id: 'buzzer', t: 277.3 + i * .45, db: -12 })),
  { type: 'sfx', id: 'heartbeat', t: 279.35, db: -10 }, { type: 'sfx', id: 'heartbeat', t: 280.55, db: -9 },
  { type: 'bed', id: 'cabin', t: C.F7, t1: C.F8, db: -10 }, { type: 'bed', id: 'rain', t: 283.0, t1: 291.6, db: -14, fin: .4, fout: .4 },
  { type: 'sfx', id: 'thunder_crack', t: 283.05, db: -12, peak_s: 0.47, cut: 1.4 },
  { type: 'sfx', id: 'alarm_ap_off', t: 283.7, db: -15 },
  { type: 'sfx', id: 'switch', t: 286.45, db: -9, align: 'peak' },
  { type: 'bed', id: 'wind', t: C.F8, t1: C.END, db: -14 },
  { type: 'whoosh', t: C.F3 }, { type: 'whoosh', t: C.F6 },
];
