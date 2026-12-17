// COLD OPEN (C00): 0 - 27.800 s (frames 0-833). Word times: data/words.json (Whisper on the real voice).
import * as E from '../core/engine.js';
import { speedTape } from '../sets/instruments.js';
const { THREE, fr, P, PV, ALT, DEG, pose, poseMatrix, LOC, onPlane, lerp, seg, ss, eio, eo, clamp, TAU, COL, X } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const CH = { id: 'c00', f0: 0, f1: 834 };
const CUT = { A2: fr(142), A3: fr(196), A4: fr(293), A5: fr(431), A6: fr(499), A7: fr(591) };   // 4.733 6.533 9.767 14.367 16.633 19.700

// ---- scans (dim: true = dims with "were gone")
E.addPing(0.20, P(0.20), 40, .72, { dim: true });
{ const d = V(-0.35, 0, -1).normalize(), c = P(2.75).add(V(8, 0, 14)); E.addPlaneScan(2.75, d, 95, c.dot(d), .72, { dim: true }); }
E.addPing(CUT.A2, onPlane(LOC.pitot, CUT.A2), 1.2, .75, { dim: true });
{ const d = V(0, 0, -1), c = P(6.4).add(V(0, 0, 60)); E.addPlaneScan(6.40, d, 150, c.dot(d), .72, { dim: true }); }
E.addPlaneScan(CUT.A4, V(1, 0, 0), 12, P(CUT.A4).x - 3.6, .78);              // a scan re-draws the plane, tail to nose
E.addPing(12.06, onPlane(LOC.engine, 12.06), 12, .8);                         // "engine"
E.addPlaneScan(13.32, V(0, 0, 1), 3.4, 0.3, .8);                              // "wing": light runs root to tip
E.addPing(16.40, P(16.40), 90, .75);                                          // the descent's ocean

// ---- plane: turbulence in the storm, then nose-up and sinking (no impact is ever shown)
E.addPoseMod(14.1, 16.7, (t, p) => { const sb = ss(seg(t, 14.1, 14.37)) * (1 - ss(seg(t, 16.5, 16.7)));
  p.y += sb * (0.07 * Math.sin(t * 5.1) + 0.04 * Math.sin(t * 8.3)); p.pitch += sb * 1.2 * DEG * Math.sin(t * 3.7); p.roll += sb * 2.0 * DEG * Math.sin(t * 2.9 + 1); });
E.addPoseMod(CUT.A6, CUT.A7, (t, p) => {
  p.x -= 0.45 * Math.max(0, t - 16.9) ** 2;
  p.pitch += 15 * DEG * ss(seg(t, 16.75, 18.1));
  p.y -= 3.2 * Math.max(0, t - 16.85) ** 1.7;
  p.roll += 3 * DEG * Math.sin(TAU * (t - 16.8) / 2.2) * ss(seg(t, 16.9, 17.7));
});

// ---- the storm around the aircraft
const storm0 = E.cloudGroup([[84, 28, -16, 6], [95, 33, -22, 9], [106, 26, -15, 6], [116, 31, -19, 8], [90, 18, -7, 4.5], [102, 17.5, -5, 4.2], [112, 18.5, -8, 4.8],
  [88, 42, -10, 6], [99, 43.5, -8, 6.5], [110, 41.5, -11, 6], [122, 28, -12, 6], [78, 34, -12, 5]], { seed: 2009 });
E.registerVis('storm0', storm0);
const bolt0 = (() => { const rnd = E.mulberry(31), pts = []; let p = V(94, 40, -21); const main = [p.clone()];
  for (let i = 0; i < 14; i++) { p = p.clone().add(V((rnd() - .45) * 1.6, -1.25, (rnd() - .5) * 0.6)); main.push(p); }
  for (let i = 0; i < main.length - 1; i++) pts.push(main[i], main[i + 1]);
  for (const bi of [4, 8]) { let q = main[bi].clone(); for (let j = 0; j < 5; j++) { const n = q.clone().add(V(1.0 + rnd() * .6, -0.9, 0)); pts.push(q, n); q = n; } }
  return E.boltLine(pts); })();
E.registerVis('bolt0', bolt0);
const FLASH = [[14.75, 1.0, V(94, 33, -18)], [15.55, 0.65, V(110, 36, -10)], [16.12, 0.45, V(86, 26, -10)]];

E.HOOKS.push((t, shot) => {
  for (const m of E.engineGlowMats) m.uniforms.uGlow.value = .45;
  if (t < CH.f1 / E.FPS) {
    E.U.dim.value = lerp(1, 0.22, ss(seg(t, 8.92, 9.6)));
    E.stars.material.uniforms.uA.value = ss(seg(t, 0.35, 1.8)) * lerp(1, .3, seg(t, 8.92, 9.6)) * (t >= CUT.A7 ? 0 : 1) + (t >= CUT.A7 ? 1.2 : 0);
  } else E.U.dim.value = 0.22;
  if (t >= 13.25 && t < 14.4) E.U.flex.value = .6 + .18 * Math.sin(t * 4.3) * ss(seg(t, 13.25, 13.55));
  if (t >= 14.3 && t < 16.7) E.U.flex.value = .6 + .22 * Math.sin(t * 5.7);
  if (t >= 14.3 && t < 16.7) { let fa = 0, fp = FLASH[0][2]; for (const [t0, k, pos] of FLASH) { const v = E.pulse(t, t0, k); if (v > fa) { fa = v; fp = pos; } }
    E.U.flashAmt.value = fa; E.U.flashPos.value.copy(fp); bolt0.userData.uA.value = 0.9 * E.pulse(t, FLASH[0][0]); E.rainU.a.value = 1; }
});

// ---- shots
const tape = { t0: CUT.A2, tDrop: 5.44, tBlank: 5.68 };
E.SHOTS.push(
  { id: 'c00-A1 plane and clock', t0: 0, kind: '3d', near: 4,
    cam(t) { const pA = V(5.6, 0.75, 8.1).lerp(V(5.0, 0.62, 7.1), ss(seg(t, 0, 2.62))), tA = V(-1.0, 0.05, 0), u = eio(seg(t, 2.62, 4.6));
      return { pos: pA.lerp(V(13, 7.5, 17), u), tgt: tA.lerp(V(0.5, -3.2, -1.5), u), fov: 35 }; },
    over(t) { const a = 1 - ss(seg(t, 2.7, 3.15)); if (a <= 0) return;
      X.save(); X.globalAlpha = a; E.plate(60, 160, 900, 380, .35); X.restore();
      E.clock(270, 350, 140, t, 0.28, 10, a); E.writeText('02:10', 450, 410, t, 0.72, { size: 150, alpha: a }); } },
  { id: 'c00-A2 tube ices, tape drops', t0: CUT.A2, kind: '3d', near: 0.25, vis: ['ice'],
    cam(t) { const u = ss(seg(t, CUT.A2, CUT.A3)); return { pos: V(3.02, -0.17, 0.78).lerp(V(2.94, -0.165, 0.71), u), tgt: V(2.60, -0.12, 0.27), fov: 32 }; },
    before(t) { E.U.ice.value = ss(seg(t, 4.85, 5.45)); E.iceCap.visible = true; const g = 0.15 + 0.85 * eo(seg(t, 4.85, 5.55)); E.iceCap.scale.set(g, g, g); },
    over(t) { speedTape(t, tape); } },
  { id: 'c00-A3 four minutes, 228', t0: CUT.A3, kind: '3d', near: 5,
    cam(t) { const u = ss(seg(t, CUT.A3, CUT.A4)); return { pos: V(-7, 8.5, 15.5).lerp(V(-5.5, 7.6, 13.6), u), tgt: V(-4.6, -1.2, 0), fov: 35 }; },
    over(t) { E.plate(60, 150, 760, 700, .45);
      const m = lerp(10, 14, eio(seg(t, 6.70, 7.35))), dimC = lerp(1, .75, ss(seg(t, 8.92, 9.5)));
      E.clock(330, 380, 175, t, CUT.A3, m, dimC);
      E.writeText('02:' + String(Math.min(14, Math.floor(m + 1e-6))).padStart(2, '0'), 196, 650, t, CUT.A3, { size: 64, dur: .25, alpha: dimC });
      E.writeText('228', 120, 860, t, 7.50, { size: 190, dur: .4 }); } },
  { id: 'c00-A4 whole plane, engine, wing', t0: CUT.A4, kind: '3d', near: 2,
    cam(t) { const p1 = V(-0.3, -0.55, 8.2).lerp(V(-0.2, -0.5, 7.4), ss(seg(t, CUT.A4, 11.5))), t1 = V(-0.1, 0.1, 0);
      const p2 = V(3.3, -0.85, 3.2), t2 = V(0.35, -0.42, 1.0), p3 = V(1.3, 1.75, 5.4), t3 = V(-0.9, -0.1, 1.45);
      const u2 = eio(seg(t, 11.45, 12.0)), u3 = eio(seg(t, 12.75, 13.3));
      return { pos: p1.lerp(p2, u2).lerp(p3, u3), tgt: t1.lerp(t2, u2).lerp(t3, u3), fov: 35 }; } },
  { id: 'c00-A5 storm', t0: CUT.A5, kind: '3d', near: 3, vis: ['storm0', 'rain', 'bolt0'],
    before() { E.stars.visible = false; },
    cam(t) { const u = ss(seg(t, CUT.A5, CUT.A6)); return { pos: V(5.2, 0.85, 7.0).lerp(V(4.1, 0.65, 7.5), u), tgt: V(-0.6, 0.15, 0), fov: 38 }; } },
  { id: 'c00-A6 nose up, sinking', t0: CUT.A6, kind: '3d', near: 4,
    cam(t) { const p = pose(t), sink = ALT - p.y; return { abs: true, pos: V(p.x + 0.8, 31.2 - 0.62 * sink, 12.0), tgt: V(p.x - 0.2, ALT - 0.9 * sink - 0.9, 0), fov: 35 }; },
    over(t) { const a = ss(seg(t, 17.0, 17.5)); if (a <= 0) return;      // the path it has flown, a fading dotted trace
      X.save(); X.fillStyle = COL.echo;
      for (let tau = 0.04; tau < 2.8; tau += 0.05) { const tt = t - tau; if (tt < CUT.A6 - 0.6) break;
        const [x, y, z] = E.proj(V(-2.6, 0.1, 0).applyMatrix4(poseMatrix(tt))); if (z > 1) continue;
        X.globalAlpha = a * 0.85 * (1 - tau / 2.8); X.beginPath(); X.arc(x, y, 3, 0, TAU); X.fill(); }
      X.restore(); } },
  { id: 'c00-A7 four minutes 23 seconds, back to the night', t0: CUT.A7, kind: '3d', near: 4,
    before() { E.plane.visible = false; },
    cam(t) { const x = PV * CUT.A7, u = ss(seg(t, CUT.A7, 27.8)); return { abs: true, pos: V(x, 60, 0), tgt: V(x + 100, lerp(95, 52, u), lerp(-6, 0, u)), fov: 40 }; },
    over(t) {
      const m0 = 10 + 5 / 60, m1 = 14 + 28 / 60;
      const grow = eio(seg(t, 20.84, 21.95)), rew = eio(seg(t, 24.88, 26.6));
      let m = lerp(m0, m1, grow); if (t >= 24.88) m = lerp(m1, m1 - 180, rew);
      const fadeMarks = 1 - ss(seg(t, 24.9, 25.4)), a = 1 - ss(seg(t, 26.0, 26.9));
      E.clock(960, 430, 290 * (1 + 0.06 * ss(seg(t, CUT.A7, 24.9))), t, CUT.A7, m, a, { sector: fadeMarks > 0 && grow > 0 ? [m0, lerp(m0, m1, grow)] : null,
        ticks: t >= 22.96 && fadeMarks > 0 ? [m0, m1, ss(seg(t, 22.96, 24.42))] : null });
      if (a > 0 && t < 24.9) { const sa = t * TAU * 0.5 - Math.PI / 2, R = 290 * (1 + 0.06 * ss(seg(t, CUT.A7, 24.9))); X.save(); X.globalAlpha = a * .9; X.strokeStyle = COL.warm; X.lineWidth = 3;
        X.beginPath(); X.moveTo(960, 430); X.lineTo(960 + Math.cos(sa) * R * .9, 430 + Math.sin(sa) * R * .9); X.stroke(); X.restore(); }
      E.writeText('4:23', 960, 850, t, 21.66, { size: 92, align: 'center', alpha: 1 - ss(seg(t, 24.9, 25.3)) }); } },
);

// ---- sound (gains in dB on files levelled to -20 dBFS RMS by the mixer; 'peak' = the file's loudest point lands on t)
export const CUES = [
  { type: 'bed', id: 'engine', t: 0.15, t1: CUT.A2, db: -9, fin: 1.2 },
  { type: 'bed', id: 'engine_near', t: CUT.A2, t1: CUT.A3, db: -8 },
  { type: 'bed', id: 'engine', t: CUT.A3, t1: CUT.A4, db: -12 },
  { type: 'bed', id: 'engine', t: CUT.A4, t1: CUT.A5, db: -9 },
  { type: 'bed', id: 'engine', t: CUT.A5, t1: CUT.A6, db: -12 },
  { type: 'bed', id: 'rain', t: CUT.A5, t1: CUT.A6, db: -13 },
  { type: 'bed', id: 'engine', t: CUT.A6, t1: CUT.A7, db: -9 },
  { type: 'bed', id: 'wind', t: CUT.A6, t1: CUT.A7, db: -14, swell: 6 },
  { type: 'sfx', id: 'ice_crack', t: 4.95, db: -10 }, { type: 'sfx', id: 'ice_crackle_2', t: 5.18, db: -12 }, { type: 'sfx', id: 'ice_crackle_3', t: 5.40, db: -12 },
  { type: 'sfx', id: 'switch', t: 5.70, db: -8, align: 'peak' },
  { type: 'sfx', id: 'thunder_crack', t: 14.92, db: -8, peak_s: 0.47, cut: 1.6 },   // the first crack, 0.17 s after the flash
  { type: 'sfx', id: 'thunder_roll', t: 16.40, db: -15, align: 'peak' },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ type: 'sfx', id: 'tick', t: 23.0 + i * 0.18, db: -16 })),
  { type: 'whoosh', t: CUT.A2 }, { type: 'whoosh', t: CUT.A5 }, { type: 'whoosh', t: CUT.A6 },
];
