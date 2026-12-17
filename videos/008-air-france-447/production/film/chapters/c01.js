// CHAPTER 1 (C01): A normal night, a long way from land. 27.800 - 72.333 s (frames 834-2169).
import * as E from '../core/engine.js';
import { makeView, drawPlan, PILOT } from '../sets/plan2d.js';
import { makeMapView, drawMap, fractionOf } from '../sets/map2d.js';
const { THREE, fr, P, PV, ALT, LOC, onPlane, lerp, seg, ss, eio, eo, clamp, TAU, COL, X, W, H } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const CH = { id: 'c01', f0: 834, f1: 2170 };
const C = { B1: fr(834), B2: fr(934), B3: fr(1058), B4: fr(1141), B5: fr(1450), B6: fr(1551), B7: fr(1648), B8: fr(1895), B9: fr(2065), END: fr(2170) };
// 27.800 31.133 35.267 38.033 48.333 51.700 54.933 63.167 68.833 72.333

// ---- scans
E.addPing(27.85, P(27.85), 45, .78);                                    // first light of the chapter, from the plane
E.addPlaneScan(C.B3, V(1, 0, 0), 14, P(C.B3).x - 3.6, .8);              // "a modern jet": a sweep along the plane
E.addPing(51.75, P(51.75), 40, .78);
E.addPing(63.0, P(63.0), 160, .7);                                      // reaches the storm towers ahead
E.addPing(70.60, onPlane(LOC.pitot, 70.60), 0.9, .8);                   // "thumb": a small ring of light at the tube

// ---- the line of storms ahead: giant towers, the plane tiny beside them
const towers = E.cloudGroup([[600, 0, -60, 24, 9, 150], [650, 0, 20, 30, 9, 175], [700, 0, -120, 26, 9, 140], [760, 0, 75, 32, 9, 185], [810, 0, -30, 28, 9, 160],
  [580, 0, 95, 20, 8, 120], [880, 0, 30, 32, 9, 170]], { seed: 4747, contour: 6, baseLit: .30, flashR: 90, flashK: 1.3, rim: .5, lift: .03 });
E.registerVis('towers', towers);
const FLASH = [[64.58, 1.0, V(655, 95, 20)], [66.0, 0.5, V(760, 110, 70)], [67.3, 0.7, V(700, 80, -115)]];

// stars drifting behind the 2D plan (the aircraft is moving)
const STAR2D = (() => { const r = E.mulberry(12), a = []; for (let i = 0; i < 260; i++) a.push([r() * W, r() * H, .2 + .8 * r() ** 2]); return a; })();
function stars2d(t, k = 1) { X.save(); for (const [x0, y, b] of STAR2D) { const x = ((x0 - t * 18 * (0.5 + b)) % W + W) % W; X.fillStyle = `rgba(200,220,255,${.5 * b * k})`; X.fillRect(x, y, 2, 2); } X.restore(); }

E.HOOKS.push((t) => {
  if (t < C.B1) return;
  if (t >= 63.0 && t < C.B9) { let fa = 0, fp = FLASH[0][2]; for (const [t0, k, pos] of FLASH) { const v = E.pulse(t, t0, k); if (v > fa) { fa = v; fp = pos; } }
    E.U.flashAmt.value = fa; E.U.flashPos.value.copy(fp); }
  if (t >= 66.8) { E.oceanMat.uniforms.uFade.value = lerp(1, 0.08, ss(seg(t, 66.8, 67.8))); E.stars.material.uniforms.uA.value = lerp(1, .35, ss(seg(t, 66.8, 67.8))); }
});

// plan view helpers: a light that walks along a polyline
const walk = (pts, u) => { const n = pts.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; return { u: lerp(pts[k][0], pts[k + 1][0], f), v: lerp(pts[k][1], pts[k + 1][1], f) }; };
const pulseKeys = (t, t0, keys) => ({ keys, u: seg(t, t0, t0 + 0.7) * (t >= t0 ? 1 : 0) });

E.SHOTS.push(
  { id: 'c01-B1 evening, the plane', t0: C.B1, kind: '3d', near: 4,
    cam(t) { const u = ss(seg(t, C.B1, C.B2)); return { pos: V(-5, 0.9, 11).lerp(V(-2.5, 0.8, 10), u), tgt: V(1.5, 0.6, 0), fov: 35 }; },
    over(t) { // the last light of the evening along the horizon (warm, faint)
      const d = new THREE.Vector3(); E.cam.getWorldDirection(d); d.y = 0; d.normalize();
      const [, hy] = E.proj(E.cam.position.clone().add(d.multiplyScalar(3000)).setY(0));
      X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createLinearGradient(0, hy - 140, 0, hy + 20);
      g.addColorStop(0, 'rgba(242,170,110,0)'); g.addColorStop(.85, 'rgba(242,170,110,.12)'); g.addColorStop(1, 'rgba(242,170,110,0)'); X.fillStyle = g; X.fillRect(0, hy - 140, W, 160); X.restore(); } },
  { id: 'c01-B2 map: Rio to Paris', t0: C.B2, kind: '2d',
    draw2d(t) { const u = eio(seg(t, 33.4, 35.1)); const Vm = makeMapView(lerp(-30, -14, u), lerp(-8, 33, u), 26 - 1.5 * seg(t, C.B2, C.B3));
      drawMap(Vm, t, { route: eio(seg(t, 33.6, 34.85)), rio: t >= 33.32 ? (t - 33.32) / 0.8 : (t > C.B2 + .4 ? 1.01 : 0), paris: t >= 34.5 ? (t - 34.5) / 0.8 : 0,
        dotA: ss(seg(t, C.B2 + .3, C.B2 + .7)), dot: 0.015 * ss(seg(t, 34.0, 35.3)) }); } },
  { id: 'c01-B3 a modern jet', t0: C.B3, kind: '3d', near: 3,
    cam(t) { const u = ss(seg(t, C.B3, C.B4)); return { pos: V(-0.4, -0.45, 7.8).lerp(V(0.7, -0.3, 6.8), u), tgt: V(-0.1, 0.1, 0), fov: 35 }; } },
  { id: 'c01-B4 cabin seats, then the cockpit', t0: C.B4, kind: '2d',
    draw2d(t) {
      const z = eio(seg(t, 44.22, 45.4)), d = seg(t, 38.0, 44.2), Vp = makeView(lerp(lerp(30.6, 28.2, d), 2.9, z), lerp(0.4, -0.3, d) * (1 - z), lerp(lerp(30, 31.5, d), 150, z) * (1 + 0.16 * ss(seg(t, 45.4, 48.4))));
      stars2d(t);
      const crewHi = ss(seg(t, 43.06, 43.5)) * (1 - ss(seg(t, 44.3, 44.8))), pilotsBase = ss(seg(t, 43.06, 43.5)) * (1 - ss(seg(t, 44.6, 45.0)));
      drawPlan(Vp, t, { seatLit: ss(seg(t, 38.1, 39.6)), seatSweep: 1 - ss(seg(t, 38.1, 39.6)), windows: ss(seg(t, 38.1, 39.0)),
        paxHi: ss(seg(t, 40.72, 41.2)) * (1 - ss(seg(t, 42.8, 43.1))), crewHi,
        pilots: { L: Math.max(pilotsBase, ss(seg(t, 46.10, 46.4))) * (.8 + .2 * Math.sin(t * 4)), R: Math.max(pilotsBase, ss(seg(t, 46.66, 47.0))) * (.8 + .2 * Math.sin(t * 4 + 1)), J: Math.max(pilotsBase, ss(seg(t, 46.66, 47.0))) * (.8 + .2 * Math.sin(t * 4 + 2)) },
        pulse: pulseKeys(t, 45.02, ['L', 'R', 'J']) });
      const na = 1 - ss(seg(t, 44.2, 44.5));
      if (na > 0) { const n = t < 40.72 ? '228' : t < 43.06 ? '216' : '12', t0 = t < 40.72 ? 38.04 : t < 43.06 ? 40.72 : 43.06;
        X.save(); X.fillStyle = 'rgba(0,0,0,.55)'; X.fillRect(250, 95, 330, 180); X.restore();
        E.writeText(n, 280, 245, t, t0, { size: 150, alpha: na }); } } },
  { id: 'c01-B5 map: far from any airport', t0: C.B5, kind: '2d',
    draw2d(t) { const k = seg(t, C.B5, C.B6), Vm = makeMapView(lerp(-31, -28, k), lerp(0.5, 3, k), lerp(31, 42, k)); const f0 = fractionOf([-31.6, 1.2]), f1 = fractionOf([-30.6, 3.0]);
      drawMap(Vm, t, { route: 1, dotA: 1, dot: lerp(f0, f1, seg(t, C.B5, C.B6)), rings: seg(t, 50.36, 51.4) }); } },
  { id: 'c01-B6 the plane flies itself', t0: C.B6, kind: '3d', near: 4,
    cam(t) { const a = lerp(-0.95, -0.7, ss(seg(t, C.B6, C.B7))), r = 11; return { pos: V(r * Math.sin(a), 2.4, r * Math.cos(a)), tgt: V(0, 0, 0), fov: 35 }; } },
  { id: 'c01-B7 the captain leaves; two co-pilots', t0: C.B7, kind: '2d',
    draw2d(t) {
      // hold on the cockpit; on "normal on a long night flight" pull back over the dim, sleeping cabin; push in again for the two co-pilots
      const back = eio(seg(t, 58.15, 60.3)) * (1 - eio(seg(t, 60.95, 61.6)));
      const Vp = makeView(lerp(2.9, 15.5, back), 0, lerp(150 * (1 + 0.05 * seg(t, C.B7, 58.15)), 52, back));
      stars2d(t);
      const capU = seg(t, 56.9, 58.1), jU = seg(t, 61.2, 62.0);
      const captain = t >= 56.9 ? { ...walk([[PILOT.L.u, PILOT.L.v], [3.7, -0.6], [4.85, 0], [6.4, 0.3]], capU), a: 1 - ss(seg(t, 57.9, 58.4)) } : null;
      const relief = t >= 61.2 ? { ...walk([[PILOT.J.u, PILOT.J.v], [3.4, -0.62], [PILOT.L.u, PILOT.L.v]], jU), a: 1 } : null;
      drawPlan(Vp, t, { seatLit: .32 * back, windows: .25 * back, pilots: { L: t < 56.9 ? 1 : jU >= 1 ? 1 : 0, R: 1, J: t < 61.2 ? 1 : 0 },
        captain: captain && captain.a > 0 ? captain : (relief && jU < 1 ? relief : null), door: eo(seg(t, 56.95, 57.3)) * (1 - eo(seg(t, 57.75, 58.05))),
        pulse: pulseKeys(t, 62.14, ['L', 'R']) }); } },
  { id: 'c01-B8 the line of storms', t0: C.B8, kind: '3d', near: 6, vis: ['towers'],
    cam(t) { const u = ss(seg(t, C.B8, C.B9)); return { pos: V(-24, 6, 15).lerp(V(-20, 5.2, 13), u), tgt: V(20, 3.5, -6).lerp(V(20, 2.5, -5), u), fov: 42 }; } },
  { id: 'c01-B9 toward the tube', t0: C.B9, kind: '3d', near: 0.3,
    cam(t) { const u = eio(seg(t, 68.95, 72.1)); return { pos: V(5.5, 0.3, 4.5).lerp(V(3.02, -0.17, 0.78), u), tgt: V(1.5, -0.1, 0.2).lerp(V(2.60, -0.12, 0.27), u), fov: lerp(35, 32, u) }; } },
);

export const CUES = [
  { type: 'bed', id: 'engine', t: C.B1, t1: C.B2, db: -10, fin: .5 },
  { type: 'bed', id: 'engine', t: C.B3, t1: C.B4, db: -9 },
  { type: 'bed', id: 'cabin', t: C.B4, t1: C.B5, db: -8 },
  { type: 'bed', id: 'engine', t: C.B6, t1: C.B7, db: -10 },
  { type: 'bed', id: 'cabin', t: C.B7, t1: C.B8, db: -8 },
  { type: 'bed', id: 'engine', t: C.B8, t1: C.B9, db: -11 },
  { type: 'bed', id: 'engine_near', t: C.B9, t1: C.END, db: -9, fout: .4 },
  { type: 'sfx', id: 'door_open', t: 56.95, db: -8, cut: 0.75 },
  { type: 'sfx', id: 'door_close', t: 57.95, db: -22, align: 'peak' },
  { type: 'sfx', id: 'thunder_roll', t: 66.08, db: -13, align: 'peak' },
  { type: 'sfx', id: 'thunder_distant', t: 68.25, db: -18, align: 'peak' },
  { type: 'whoosh', t: C.B2 }, { type: 'whoosh', t: C.B4 },
];
