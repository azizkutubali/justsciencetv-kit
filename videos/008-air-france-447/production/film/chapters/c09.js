// CLOSE (C09): 531.7 - 542.167 s (frames 15951-16265). The same aircraft, whole, engines glowing, clock 02:14; fade to black.
import * as E from '../core/engine.js';
const { THREE, fr, X, W, H, seg, ss, eio, lerp, pose } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const CH = { id: 'c09', f0: 15951, f1: 16265 };
const C = { G1: fr(15951), END: fr(16265) };
const fade = t => { const a = ss(seg(t, 540.6, 542.1)); if (a > 0) { X.save(); X.globalAlpha = a; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.restore(); } };

E.SHOTS.push(
  { id: 'c09-G1 the same plane, whole, engines glowing', t0: C.G1, kind: '3d', near: 4,
    before() { for (const m of E.engineGlowMats) m.uniforms.uGlow.value = .9; },
    cam(t) { const p = pose(t), u = eio(seg(t, C.G1, C.END)); return { abs: true, pos: V(p.x + lerp(9, 3.5, u), p.y + lerp(2.2, 3.6, u), lerp(8, 13, u)), tgt: V(p.x, p.y - .3, 0), fov: 36 }; },
    over(t) { const a = 1 - ss(seg(t, 535.0, 535.6)); if (a > 0) { E.clock(330, 270, 140, t, C.G1 + .2, 14, a); E.writeText('02:14', 330, 520, t, 532.2, { size: 72, align: 'center', alpha: a }); } fade(t); } },
);

export const CUES = [
  { type: 'bed', id: 'engine_near', t: C.G1, t1: C.END, db: -8, fout: 2.6 },
  { type: 'whoosh', t: C.G1 },
];
