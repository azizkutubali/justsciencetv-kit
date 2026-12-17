// AF447 film engine (Radar Sweep Documentary look, from test 2 v2).
// Shared by every chapter: renderer, set A (night ocean, airliner, ice, storms), scans, plane pose, camera, 2D helpers.
// Chapters register shots, scans, pose changes and sound cues; nothing here knows the story.
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from '/core/lib.js';
export { THREE, clamp, lerp, seg, ss, eio, eo, mulberry, TAU };

export const W = 1920, H = 1080, FPS = 30, PV = 6, ALT = 30, DEG = Math.PI / 180;
export const COL = { echo: '#B3DBFF', warm: '#F2C48D', red: '#FF8C78', t1: '#EEF2F6', t2: '#C4CED8', t3: '#96A2B0', cap: '#F7FAFC' };
export const fr = f => f / FPS;                         // frame -> seconds (cuts are always on exact frames)
export const FONT_THIN = "'Segoe UI Light','Segoe UI'", FONT_UI = "'Segoe UI'", FONT_MONO = "Consolas, 'Courier New', monospace";

// ---------------------------------------------------------------- plane pose: cruise + chapter modifiers
const poseMods = [];                                     // {t0, t1, fn(t, p)} registered by chapters
export const addPoseMod = (t0, t1, fn) => poseMods.push({ t0, t1, fn });
export function pose(t) {
  const p = { x: PV * t, y: ALT, pitch: 0, roll: 0 };
  for (const m of poseMods) if (t >= m.t0 && t < m.t1) m.fn(t, p);
  return p;
}
const _o = new THREE.Object3D();
export function poseMatrix(t) { const p = pose(t); _o.position.set(p.x, p.y, 0); _o.rotation.set(p.roll, 0, p.pitch); _o.updateMatrix(); return _o.matrix.clone(); }
export const P = t => { const p = pose(t); return new THREE.Vector3(p.x, p.y, 0); };
export const onPlane = (loc, t) => loc.clone().applyMatrix4(poseMatrix(t));
export const LOC = { pitot: new THREE.Vector3(2.62, -0.12, 0.30), engine: new THREE.Vector3(0.45, -0.42, 1.05), nose: new THREE.Vector3(3, 0, 0) };

// ---------------------------------------------------------------- renderer
const glc = document.getElementById('gl');
export const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.setClearColor(0x000000, 1);
const outc = document.getElementById('out');
export const X = outc.getContext('2d');
const glow = document.createElement('canvas'); glow.width = W / 4; glow.height = H / 4; const G = glow.getContext('2d');
export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(35, W / H, 0.02, 5000);

// ---------------------------------------------------------------- scans (fixed-size table: chapters fill it, the rest never fire)
const NS = 32, scans = [];
export function addPlaneScan(t0, dir, speed, S0, floor, opt = {}) { dir = dir.clone().normalize(); scans.push({ a: new THREE.Vector4(0, t0, speed, S0), b: new THREE.Vector4(dir.x, dir.y, dir.z, floor), dim: !!opt.dim }); return scans.length - 1; }
export function addPing(t0, src, speed, floor, opt = {}) { scans.push({ a: new THREE.Vector4(1, t0, speed, 0), b: new THREE.Vector4(src.x, src.y, src.z, floor), dim: !!opt.dim }); return scans.length - 1; }
const uScanA = { value: [] }, uScanB = { value: [] }, uScanDim = { value: [] };
export const U = { t: { value: 0 }, dim: { value: 1 }, near: { value: 4 }, flex: { value: .6 }, flashAmt: { value: 0 }, flashPos: { value: new THREE.Vector3() }, ice: { value: 0 } };
function finalizeScans() {
  if (scans.length > NS) throw new Error('too many scans: ' + scans.length);
  while (scans.length < NS) scans.push({ a: new THREE.Vector4(0, 1e9, 1, 0), b: new THREE.Vector4(1, 0, 0, 0), dim: false });
  uScanA.value = scans.map(s => s.a); uScanB.value = scans.map(s => s.b); uScanDim.value = scans.map(s => s.dim ? 1 : 0);
}
const SCAN_GLSL = `
uniform float uT, uDim, uFade, uNear, uMinScan, uMaxScan, uBaseLit;
uniform vec4 uScanA[${NS}]; uniform vec4 uScanB[${NS}]; uniform float uScanDim[${NS}];
vec2 scanAt(vec3 p){
  float lit = 0., fr = 0.;
  for (int i = 0; i < ${NS}; i++) {
    if (float(i) < uMinScan || float(i) > uMaxScan) continue;
    vec4 a = uScanA[i]; vec4 b = uScanB[i];
    if (uT < a.y) continue;
    float run = (uT - a.y) * a.z;
    float d = a.x < .5 ? run - (dot(p, b.xyz) - a.w) : run - length(p - b.xyz);
    float dt = d / a.z, wS = 0.18 + 0.010 * a.z;
    float f = exp(-pow(d / wS, 2.));
    float l = dt > 0. ? b.w + (1. - b.w) * (0.55*exp(-dt/0.35) + 0.45*exp(-dt/2.6)) : 0.;
    float m = uScanDim[i] > .5 ? uDim : 1.;
    lit = max(lit, l * m); fr = max(fr, f * m);
  }
  lit = max(lit, uBaseLit);
  fr *= smoothstep(uNear*0.25, uNear, distance(p, cameraPosition));
  return vec2(lit, fr) * uFade;
}`;
const common = () => ({ uT: U.t, uDim: U.dim, uFade: { value: 1 }, uNear: U.near, uScanA, uScanB, uScanDim, uMinScan: { value: 0 }, uMaxScan: { value: 99 }, uBaseLit: { value: 0 } });
const FLEX_GLSL = `uniform float uFlex, uIsPlane;
vec3 flexed(vec3 p){ if (uIsPlane < .5) return p; float w = smoothstep(0.3, 0.6, abs(p.z)) * step(-1.9, p.x); p.y += uFlex * w * pow(max(abs(p.z) - 0.3, 0.) / 2.7, 2.) * 0.35; return p; }`;

// ---------------------------------------------------------------- ocean
export const oceanMat = new THREE.ShaderMaterial({
  uniforms: { ...common(), uPlane: { value: new THREE.Vector2() } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${SCAN_GLSL}
  uniform vec2 uPlane; varying vec3 vW;
  float aaLine(float c, float k){ float w = fwidth(c); float f = abs(fract(c - .5) - .5); return (1. - smoothstep(0., w*k, f)) * (1. - smoothstep(.12, .45, w)); }
  void main(){
    vec2 q = vW.xz;
    float h = .55*sin(q.x*.045 + uT*.25) + .42*sin(q.y*.063 - uT*.18 + q.x*.021) + .25*sin((q.x+q.y)*.11 + 1.3) + .15*sin(q.x*.17 - q.y*.09 + uT*.4);
    float cont = aaLine(h*2.4, 1.3);
    float grid = max(aaLine(q.x/20., 1.), aaLine(q.y/20., 1.));
    float r = length(q - uPlane);
    float rings = aaLine(r/12., 1.4) * (1. - smoothstep(30., 84., r)) * step(6., r);
    float fade = exp(-distance(vW, cameraPosition)/600.);
    vec2 s = scanAt(vW);
    vec3 base = vec3(.010,.022,.045) * (.4 + s.x);
    vec3 c = base + vec3(.70,.86,1.) * (cont*.30 + grid*.12 + rings*.40) * s.x * fade + vec3(1.) * s.y * (.18 + cont*.6 + grid*.4) * fade;
    gl_FragColor = vec4(c, 1.);
  }`,
  extensions: { derivatives: true }
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000, 1, 1), oceanMat);
ocean.rotation.x = -Math.PI / 2; ocean.position.set(250, 0, 0); scene.add(ocean);

// ---------------------------------------------------------------- stars (at infinity: ride with the camera)
export const stars = (() => {
  const rnd = mulberry(447), n = 1600, pos = new Float32Array(n * 3), br = new Float32Array(n);
  for (let i = 0; i < n; i++) { const th = rnd() * TAU, y = rnd() * 0.92 + 0.04, rr = Math.sqrt(1 - y * y); pos.set([Math.cos(th) * rr * 2400, y * 2400, Math.sin(th) * rr * 2400], i * 3); br[i] = 0.25 + 0.75 * Math.pow(rnd(), 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('br', new THREE.BufferAttribute(br, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float br; varying float vB; void main(){ vB = br; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = 2.2; }`,
    fragmentShader: `uniform float uA; varying float vB; void main(){ float a = smoothstep(.5,.2,length(gl_PointCoord-.5)); gl_FragColor = vec4(vec3(.78,.86,1.)*vB*uA*a*.6, 1.); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return p;
})();

// ---------------------------------------------------------------- materials
export function solidMat(rim = 1, lift = .2, o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...common(), uRim: { value: rim }, uLift: { value: lift }, uContour: { value: o.contour || 0 }, uFrontGain: { value: o.front ?? .32 },
      uFlex: U.flex, uIsPlane: { value: o.plane ? 1 : 0 }, uFlashAmt: U.flashAmt, uFlashPos: U.flashPos, uFlashK: { value: o.flashK ?? 0 }, uFlashR: { value: o.flashR ?? 16 }, uGlow: { value: 0 } },
    side: THREE.DoubleSide,
    vertexShader: `${FLEX_GLSL} varying vec3 vW, vN; void main(){ vec4 w = modelMatrix*vec4(flexed(position),1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${SCAN_GLSL}
    uniform float uRim, uLift, uContour, uFrontGain, uFlashAmt, uFlashK, uFlashR, uGlow; uniform vec3 uFlashPos; varying vec3 vW, vN;
    void main(){
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
      if (dot(n, v) < 0.) n = -n;
      vec2 s = scanAt(vW);
      float rim = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
      float top = .5 + .5*n.y;
      vec3 c = vec3(.016,.022,.032);
      c += vec3(.82,.86,.90) * uLift * s.x * (.35 + .65*top);
      c += vec3(.50,.72,1.) * rim * uRim * min(1., s.x*1.6);
      if (uContour > 0.) { float cc = vW.y/uContour; float w = fwidth(cc); float f = abs(fract(cc-.5)-.5); float l = (1.-smoothstep(0., w*1.2, f))*(1.-smoothstep(.2,.5,w)); c += vec3(.70,.86,1.) * l * .34 * s.x; }
      float fl = uFlashAmt * uFlashK * exp(-distance(vW, uFlashPos)/uFlashR);
      c += vec3(.78,.86,1.) * fl * (.35 + .65*top + rim);
      c += vec3(1.,.72,.42) * uGlow;
      c += vec3(1.) * s.y * uFrontGain;
      gl_FragColor = vec4(c, 1.);
    }`,
    extensions: { derivatives: true }
  });
  return m;
}
export function lineMat(gain = .95, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...common(), uGain: { value: gain }, uCol: { value: o.color || new THREE.Color(.72, .88, 1.) }, uFlex: U.flex, uIsPlane: { value: o.plane ? 1 : 0 }, uFlashAmt: U.flashAmt },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${FLEX_GLSL} varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(flexed(position),1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${SCAN_GLSL}
    uniform float uGain, uFlashAmt; uniform vec3 uCol; varying vec3 vW;
    void main(){ vec2 s = scanAt(vW); gl_FragColor = vec4(uCol*uGain*(s.x + .25*uFlashAmt) + vec3(1.)*s.y*1.2, 1.); }`
  });
}

// ---------------------------------------------------------------- the airliner (generic twin-engine wide-body, no livery)
export const plane = new THREE.Group(); scene.add(plane);
const pSolid = solidMat(1.2, .22, { plane: true, flashK: .6 }), pLine = lineMat(1.0, { plane: true });
const RAD = 0.30;
const frad = x => {
  if (x > 2.2) { const u = (x - 2.2) / 0.8; return [RAD * Math.sqrt(Math.max(0, 1 - u * u)), -0.03 * u]; }
  if (x < -1.4) { const u = (-1.4 - x) / 1.6; return [RAD * (1 - 0.80 * Math.pow(u, 1.15)), RAD * 0.55 * Math.pow(u, 1.5)]; }
  return [RAD, 0];
};
function tube(stations, rf, segs = 72) {
  const pos = [], idx = [];
  stations.forEach(x => { const [r, cy] = rf(x); for (let j = 0; j <= segs; j++) { const a = j / segs * TAU; pos.push(x, cy + r * Math.cos(a), r * Math.sin(a)); } });
  for (let i = 0; i < stations.length - 1; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const stationsF = []; for (let i = 0; i <= 40; i++) { const u = i / 40; stationsF.push(3 - 0.8 * (1 - Math.pow(1 - u, 2.2)) - 0.0001); } for (let i = 1; i <= 90; i++) stationsF.push(2.2 - 5.2 * i / 90); stationsF[0] = 3;
plane.add(new THREE.Mesh(tube(stationsF, frad), pSolid));
const L = [];
const ring = (x, k = 1.012, n = 48) => { const [r, cy] = frad(x); for (let j = 0; j < n; j++) { const a0 = j / n * TAU, a1 = (j + 1) / n * TAU; L.push(x, cy + r * k * Math.cos(a0), r * k * Math.sin(a0), x, cy + r * k * Math.cos(a1), r * k * Math.sin(a1)); } };
[2.18, 1.1, -0.05, -1.4, -2.25].forEach(x => ring(x));
for (const side of [1, -1]) {
  for (let x = 1.95; x > -1.75; x -= 0.085) { const [r, cy] = frad(x), a = 1.42; L.push(x, cy + r * 1.012 * Math.cos(a), side * r * 1.012 * Math.sin(a), x - 0.035, cy + r * 1.012 * Math.cos(a), side * r * 1.012 * Math.sin(a)); }
  const q = (x, a) => { const [r, cy] = frad(x); return [x, cy + r * 1.02 * Math.cos(a), side * r * 1.02 * Math.sin(a)]; };
  for (const [xa, xb, a0, a1] of [[2.80, 2.71, .30, .62], [2.70, 2.60, .62, .92], [2.59, 2.50, .78, 1.02]]) { const cw = [[xa, a0], [xb, a0 + .05], [xb, a1], [xa, a1 - .04], [xa, a0]]; for (let i = 0; i < 4; i++) L.push(...q(cw[i][0], cw[i][1]), ...q(cw[i + 1][0], cw[i + 1][1])); }
  for (let x = 2.3; x > -2.6; x -= 0.1) { const a = 2.05; const p0 = frad(x), p1 = frad(x - 0.1); L.push(x, p0[1] + p0[0] * 1.01 * Math.cos(a), side * p0[0] * 1.01 * Math.sin(a), x - .1, p1[1] + p1[0] * 1.01 * Math.cos(a), side * p1[0] * 1.01 * Math.sin(a)); }
}
function slab(c, y, th) {
  const T = c.map((p, i) => [p[0], y[i] + th[i], p[1]]), B = c.map((p, i) => [p[0], y[i] - th[i], p[1]]);
  const tri = [], quad = (a, b, cc, d) => tri.push(...a, ...b, ...cc, ...a, ...cc, ...d);
  quad(T[0], T[1], T[2], T[3]); quad(B[3], B[2], B[1], B[0]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(B[i], B[j], T[j], T[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); return g;
}
function fin(c, zt) {
  const T = c.map((p, i) => [p[0], p[1], zt[i]]), B = c.map((p, i) => [p[0], p[1], -zt[i]]);
  const tri = [], quad = (a, b, cc, d) => tri.push(...a, ...b, ...cc, ...a, ...cc, ...d);
  quad(T[0], T[1], T[2], T[3]); quad(B[3], B[2], B[1], B[0]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(B[i], B[j], T[j], T[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); return g;
}
const addPart = (g, edges = true) => { plane.add(new THREE.Mesh(g, pSolid)); if (edges) plane.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), pLine)); };
export const fans = []; const nacMat = solidMat(1.2, .22, { plane: true, flashK: .6 }); export const engineGlowMats = [nacMat];
for (const s of [1, -1]) {
  const span = 2.95, dy = span * Math.tan(5.5 * DEG);
  addPart(slab([[0.78, s * 0.22], [-0.85, s * 0.22], [-1.28, s * span], [-0.86, s * span]], [-0.16, -0.16, -0.16 + dy, -0.16 + dy], [0.055, 0.045, 0.012, 0.014]));
  addPart(fin([[-0.86, -0.16 + dy], [-1.28, -0.16 + dy], [-1.42, -0.16 + dy + 0.42], [-1.24, -0.16 + dy + 0.42]], [0.01, 0.01, 0.006, 0.006]).translate(0, 0, s * span));
  addPart(slab([[-2.20, s * 0.12], [-2.85, s * 0.12], [-3.12, s * 1.18], [-2.88, s * 1.18]], [0.13, 0.13, 0.22, 0.22], [0.03, 0.025, 0.008, 0.008]));
  const ez = s * 1.05, ey = -0.42, ex = 0.05;
  const nac = tube([0.42, 0.40, 0.30, 0.0, -0.30, -0.42], x => [x > 0.38 ? 0.15 : x > 0.25 ? 0.175 : x > -0.25 ? 0.172 : 0.13, 0], 40);
  nac.translate(ex, ey, ez); plane.add(new THREE.Mesh(nac, pSolid));
  for (const [x, r] of [[0.41, 0.152], [0.30, 0.18], [-0.40, 0.135]]) for (let j = 0; j < 36; j++) { const a0 = j / 36 * TAU, a1 = (j + 1) / 36 * TAU; L.push(ex + x, ey + r * Math.cos(a0), ez + r * Math.sin(a0), ex + x, ey + r * Math.cos(a1), ez + r * Math.sin(a1)); }
  // exhaust: a warm glowing disc at the back of each engine ("engines glowing")
  const ex2 = new THREE.CircleGeometry(0.12, 32); ex2.rotateY(-Math.PI / 2); ex2.translate(ex - 0.425, ey, ez); plane.add(new THREE.Mesh(ex2, nacMat));
  addPart(fin([[0.25, ey + 0.16], [-0.35, ey + 0.13], [-0.45, -0.17], [0.05, -0.17]], [0.02, 0.02, 0.02, 0.02]).translate(0, 0, ez), false);
  const fan = new THREE.Group(); fan.position.set(ex + 0.385, ey, ez); plane.add(fan); fans.push(fan);
  const disc = new THREE.CircleGeometry(0.15, 40); disc.rotateY(Math.PI / 2); disc.translate(-0.02, 0, 0);
  fan.add(new THREE.Mesh(disc, solidMat(0, .05)));
  const sp = new THREE.ConeGeometry(0.038, 0.07, 20); sp.rotateZ(-Math.PI / 2); sp.translate(0.02, 0, 0); fan.add(new THREE.Mesh(sp, pSolid));
  const B = [];
  for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; for (let j = 0; j < 4; j++) { const r0 = 0.04 + j * 0.027, r1 = r0 + 0.027, a0 = a + j * 0.07, a1 = a + (j + 1) * 0.07; B.push(0, r0 * Math.cos(a0), r0 * Math.sin(a0), 0, r1 * Math.cos(a1), r1 * Math.sin(a1)); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(B, 3));
  fan.add(new THREE.LineSegments(bg, lineMat(1.1)));
  const pz = s * LOC.pitot.z;
  const mast = new THREE.CylinderGeometry(0.008, 0.012, 0.07, 10); mast.rotateX(s * 0.95); mast.translate(LOC.pitot.x - 0.03, LOC.pitot.y + 0.02, pz - s * 0.025);
  const pt = new THREE.CylinderGeometry(0.007, 0.009, 0.13, 16); pt.rotateZ(Math.PI / 2); pt.translate(LOC.pitot.x + 0.02, LOC.pitot.y, pz);
  plane.add(new THREE.Mesh(mast, pSolid), new THREE.Mesh(pt, pSolid));
  L.push(LOC.pitot.x - 0.045, LOC.pitot.y, pz, LOC.pitot.x + 0.085, LOC.pitot.y, pz);
}
addPart(fin([[-1.95, 0.24], [-2.98, 0.22], [-3.18, 1.42], [-2.80, 1.42]], [0.045, 0.03, 0.012, 0.012]));
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); plane.add(new THREE.LineSegments(g, pLine)); }

// ---------------------------------------------------------------- ice on the air-speed tube
export const iceGroup = new THREE.Group(); plane.add(iceGroup);
{
  const rnd = mulberry(77), n = 700, pos = [], seed = [], end = [];
  for (let i = 0; i < n; i++) { const s = [rnd(), rnd(), rnd()]; for (const e of [0, 1]) { pos.push(0, 0, 0); seed.push(...s); end.push(e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 3)); g.setAttribute('endp', new THREE.Float32BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uT: U.t, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 seed; attribute float endp; uniform float uT; varying float vA;
      void main(){
        float k = fract(seed.x + uT * (0.55 + 0.5*seed.y));
        vec3 p = vec3(3.35 - k * 1.25, -0.30 + seed.y * 0.42, 0.24 + seed.z * 0.40);
        p.x += endp * (0.018 + 0.02*seed.z);
        vA = sin(k * 3.14159) * (0.4 + 0.6*seed.z) * (1. - endp*.7);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `uniform float uA; varying float vA; void main(){ gl_FragColor = vec4(vec3(.86,.94,1.) * vA * uA, 1.); }` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; iceGroup.add(l);
}
const iceMat = new THREE.ShaderMaterial({ uniforms: { uIce: U.ice }, transparent: true, depthWrite: false,
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uIce; varying vec3 vN, vV; void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 1.5); gl_FragColor = vec4(vec3(.86,.94,1.) * (.55 + .7*f), (.55 + .45*f) * uIce); }` });
export const iceCap = new THREE.Group(); iceCap.position.set(LOC.pitot.x + 0.085, LOC.pitot.y, LOC.pitot.z); plane.add(iceCap);
{ const c = new THREE.CylinderGeometry(0.014, 0.018, 0.09, 18); c.rotateZ(Math.PI / 2); c.translate(-0.03, 0, 0); iceCap.add(new THREE.Mesh(c, iceMat));
  const b = new THREE.SphereGeometry(0.02, 20, 14); b.scale(0.9, 1, 1); iceCap.add(new THREE.Mesh(b, iceMat));
  const rnd = mulberry(9); for (let i = 0; i < 9; i++) { const g = new THREE.OctahedronGeometry(0.006 + 0.005 * rnd()); g.translate(-0.07 * rnd(), (rnd() - .5) * 0.04, (rnd() - .5) * 0.04); iceCap.add(new THREE.Mesh(g, iceMat)); } }

// ---------------------------------------------------------------- storms: contoured cloud masses (one group per use)
export function cloudGroup(cells, o = {}) {
  const grp = new THREE.Group(); scene.add(grp); grp.visible = false;
  const m = solidMat(o.rim ?? 0.42, o.lift ?? .035, { contour: o.contour ?? 1.4, front: .06, flashK: o.flashK ?? 1.0, flashR: o.flashR ?? 16 });
  m.uniforms.uMinScan.value = o.minScan ?? 99; m.uniforms.uBaseLit.value = o.baseLit ?? .40;
  const rnd = mulberry(o.seed ?? 2009);
  const lump = (cx, cy, cz, sx, sy, sz, ph) => {
    const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + .08 * Math.sin(x * 4.1 + ph) * Math.sin(z * 3.7 + y * 2.3) + .05 * Math.sin(y * 6.3 + x * 2.9 + ph * 2);
      p.setXYZ(i, cx + x * sx * k, cy + y * sy * k, cz + z * sz * k); }
    g.computeVertexNormals(); grp.add(new THREE.Mesh(g, m));
  };
  for (const [cx, cy, cz, r, n = 5, tall = 0] of cells) {
    if (!tall) { for (let k = 0; k < n; k++) { const rr = r * (0.55 + 0.35 * rnd()); lump(cx + (rnd() - .5) * r * 1.4, cy + (rnd() - .5) * r * 0.6, cz + (rnd() - .5) * r * 0.9, rr * 1.25, rr * 0.85, rr, rnd() * 10); } }
    else { // a towering storm cell: a stack of lumps narrowing upward, then a wide anvil
      for (let k = 0; k < n; k++) { const u = k / (n - 1), rr = r * (1.0 - 0.32 * u) * (0.85 + 0.3 * rnd());
        lump(cx + (rnd() - .5) * r * .8, cy + u * tall * 0.78, cz + (rnd() - .5) * r * .8, rr, rr * 1.1, rr, rnd() * 10); }
      for (let k = 0; k < 3; k++) lump(cx + r * (0.3 + 0.6 * k), cy + tall * (0.86 + 0.03 * k), cz + (rnd() - .5) * r, r * (1.7 - 0.3 * k), r * 0.28, r * 1.4, rnd() * 10);
    }
  }
  grp.userData.mat = m; return grp;
}
export const rainU = { c: { value: new THREE.Vector3() }, a: { value: 0 } };
export const rain = (() => {
  const rnd = mulberry(5), n = 1200, pos = [], seed = [], end = [];
  for (let i = 0; i < n; i++) { const s = [rnd(), rnd(), rnd()]; for (const e of [0, 1]) { pos.push(0, 0, 0); seed.push(...s); end.push(e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 3)); g.setAttribute('endp', new THREE.Float32BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uT: U.t, uC: rainU.c, uA: rainU.a, uFlashAmt: U.flashAmt }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 seed; attribute float endp; uniform float uT; uniform vec3 uC; varying float vA;
      void main(){
        float fy = fract(seed.y - uT * (1.1 + .4*seed.x));
        vec3 p = uC + vec3((fract(seed.x + uT*0.9) - .5) * 36., (fy - .5) * 22., (seed.z - .5) * 26. + 2.);
        p += endp * vec3(0.55, 0.9, 0.);
        vA = sin(fy * 3.14159) * (1. - endp * .8);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `uniform float uFlashAmt, uA; varying float vA; void main(){ gl_FragColor = vec4(vec3(.70,.82,.95) * vA * uA * (.22 + .5*uFlashAmt), 1.); }` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; scene.add(l); l.visible = false; return l;
})();
export function boltLine(points) {
  const uA = { value: 0 }, g = new THREE.BufferGeometry().setFromPoints(points);
  const l = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { uA }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float uA; void main(){ gl_FragColor = vec4(vec3(.85,.92,1.)*uA, 1.); }` }));
  scene.add(l); l.visible = false; l.userData.uA = uA; return l;
}
export const pulse = (t, t0, k = 1) => t < t0 ? 0 : k * (1 - Math.exp(-(t - t0) / 0.035)) * Math.exp(-(t - t0) / 0.38);

// ---------------------------------------------------------------- 2D helpers
export const proj = v => { const q = v.clone().project(cam); return [(q.x * .5 + .5) * W, (-q.y * .5 + .5) * H, q.z]; };
export function writeText(str, x, y, t, t0, o = {}) {
  if (t < t0) return;
  const size = o.size || 40, dur = o.dur || 0.4;
  X.save(); X.font = `${o.weight || 300} ${size}px ${o.mono ? FONT_MONO : FONT_THIN}`; X.letterSpacing = o.track || '0px';
  const w = X.measureText(str).width, u = eo(seg(t, t0, t0 + dur)), ax = o.align === 'center' ? x - w / 2 : x;
  X.globalAlpha = o.alpha ?? 1; X.beginPath(); X.rect(ax - 2, y - size * 1.05, (w + 6) * u, size * 1.4); X.clip();
  X.fillStyle = o.color || COL.t1; X.textAlign = 'left'; X.fillText(str, ax, y); X.restore();
  if (u < 1) { X.save(); X.globalAlpha = o.alpha ?? 1; X.fillStyle = '#fff'; X.fillRect(ax + w * u, y - size * 0.95, 1.5, size * 1.15); X.restore(); }
  return w;
}
export function plate(x, y, w, h, a = .5) { X.save(); const g = X.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.75, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x, y, w, h); X.restore(); }
// a round clock face; minutes past two can be fractional; o.sector = [m0, m1] paints a warm sector between two minute marks
export function clock(cx, cy, r, t, t0, minutes, alpha = 1, o = {}) {
  if (t < t0 || alpha <= 0) return;
  const u = eo(seg(t, t0, t0 + 0.55));
  X.save(); X.globalAlpha = alpha;
  X.fillStyle = 'rgba(3,8,14,.75)'; X.beginPath(); X.arc(cx, cy, r + 6, 0, TAU); X.fill();
  if (o.sector) { const [m0, m1] = o.sector, a0 = m0 / 60 * TAU - Math.PI / 2, a1 = m1 / 60 * TAU - Math.PI / 2;
    X.fillStyle = 'rgba(242,196,141,.22)'; X.beginPath(); X.moveTo(cx, cy); X.arc(cx, cy, r - 4, a0, a1); X.closePath(); X.fill();
    X.strokeStyle = COL.warm; X.lineWidth = 3; X.beginPath(); X.arc(cx, cy, r - 4, a0, a1); X.stroke(); }
  X.strokeStyle = COL.echo; X.lineWidth = 2; X.shadowColor = COL.echo; X.shadowBlur = 10;
  X.beginPath(); X.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * u); X.stroke(); X.shadowBlur = 0;
  for (let i = 0; i < 60; i++) { if (i / 60 > u) break; const a = i / 60 * TAU - Math.PI / 2, k = i % 15 === 0 ? r * .16 : i % 5 === 0 ? r * .10 : r * .04;
    X.lineWidth = i % 5 === 0 ? 2 : 1; X.globalAlpha = alpha * (i % 5 === 0 ? .95 : .55); X.strokeStyle = COL.echo;
    X.beginPath(); X.moveTo(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k)); X.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); X.stroke(); }
  if (o.ticks) { const [m0, m1, k] = o.ticks; const n = Math.round((m1 - m0) * 60); // second ticks lighting up inside the sector
    X.strokeStyle = COL.warm; X.lineWidth = 1.5;
    for (let i = 0; i < n * k; i++) { const a = (m0 + i / 60) / 60 * TAU - Math.PI / 2; X.globalAlpha = alpha * .9;
      X.beginPath(); X.moveTo(cx + Math.cos(a) * (r * .80), cy + Math.sin(a) * (r * .80)); X.lineTo(cx + Math.cos(a) * (r * .90), cy + Math.sin(a) * (r * .90)); X.stroke(); } }
  const hv = eo(seg(t, t0 + .3, t0 + .75));
  if (hv > 0) {
    const ah = (2 + minutes / 60) / 12 * TAU - Math.PI / 2, am = minutes / 60 * TAU - Math.PI / 2;
    X.globalAlpha = alpha * hv; X.strokeStyle = COL.t1; X.lineCap = 'round';
    X.lineWidth = r * .045; X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + Math.cos(ah) * r * .52, cy + Math.sin(ah) * r * .52); X.stroke();
    X.lineWidth = r * .025; X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + Math.cos(am) * r * .82, cy + Math.sin(am) * r * .82); X.stroke();
    X.fillStyle = COL.warm; X.beginPath(); X.arc(cx, cy, r * .035, 0, TAU); X.fill();
  }
  X.restore();
}
// a scan bar that reveals a 2D set left to right (the set is drawn first, then masked)
export function scanReveal(t, t0, dur = 0.45) {
  const u = eio(seg(t, t0, t0 + dur)); if (u >= 1) return;
  const x = u * W;
  X.save(); X.fillStyle = '#000'; X.fillRect(x, 0, W - x, H);
  const g = X.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, 'rgba(179,219,255,0)'); g.addColorStop(1, 'rgba(179,219,255,.35)');
  X.fillStyle = g; X.fillRect(x - 60, 0, 60, H); X.fillStyle = '#fff'; X.fillRect(x - 1, 0, 1.5, H); X.restore();
}

// ---------------------------------------------------------------- captions (38 px, brighter and a little heavier than test 2)
let CAPS = [];
export async function loadCaptions(url) { CAPS = await (await fetch(url)).json(); }
export function captions(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  X.save(); X.font = `400 38px ${FONT_UI}`; const w = X.measureText(c.text).width; X.restore();
  plate(70, 940, w + 240, 92, .66);
  X.save(); X.fillStyle = COL.echo; X.globalAlpha = .95; X.fillRect(104, 956, 1.5, 58); X.restore();
  X.save(); X.font = `400 38px ${FONT_UI}`; const u = eo(seg(t, c.t0, c.t0 + .2));
  X.beginPath(); X.rect(118, 935, (w + 8) * u, 100); X.clip(); X.fillStyle = COL.cap; X.shadowColor = 'rgba(0,0,0,.8)'; X.shadowBlur = 6; X.fillText(c.text, 122, 998); X.restore();
}
export const CAPTION_TOP = 935;                          // nothing important is drawn below this line

// ---------------------------------------------------------------- shots, frame
export const SHOTS = [];                                 // {id, t0, kind: '3d'|'2d', cam(t)?, draw2d(t)?, over(t)?, before(t)?, vis: {...}}
export const HOOKS = [];                                 // per-frame world hooks: fn(t)
const VIS = {};                                          // named objects a shot can show: registered by chapters
export const registerVis = (name, obj) => { VIS[name] = obj; };
registerVis('ice', iceGroup); registerVis('rain', rain);
export const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0 - 1e-6) s = x; return s; };
function setCam(shot, t) {
  const c = shot.cam(t);
  if (c.abs) { cam.position.copy(c.pos); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(c.tgt); }
  else { const base = new THREE.Vector3(PV * t, ALT, 0); cam.position.copy(c.pos).add(base); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(c.tgt.clone().add(base)); }
  cam.updateMatrixWorld(); U.near.value = shot.near ?? 4;
}
export const setCamFor = setCam;
let ready = false;
export function finalize() { finalizeScans(); SHOTS.sort((a, b) => a.t0 - b.t0); ready = true; }
export function renderGlobal(t) {
  const shot = shotAt(t);
  U.t.value = t; U.dim.value = 1; U.flashAmt.value = 0; U.ice.value = 0; U.flex.value = .6;
  oceanMat.uniforms.uFade.value = 1; stars.material.uniforms.uA.value = 1; rainU.a.value = 0;
  for (const m of engineGlowMats) m.uniforms.uGlow.value = 0;
  const p = pose(t); plane.position.set(p.x, p.y, 0); plane.rotation.set(p.roll, 0, p.pitch);
  oceanMat.uniforms.uPlane.value.set(p.x, 0); rainU.c.value.set(PV * t, ALT, 0);
  for (const f of fans) f.rotation.x = -t * TAU * 0.9;
  for (const k in VIS) VIS[k].visible = false;
  plane.visible = true; iceCap.visible = false; stars.visible = true;
  for (const h of HOOKS) h(t, shot);
  if (shot.before) shot.before(t);
  for (const k of (shot.vis || [])) if (VIS[k]) VIS[k].visible = true;
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.filter = 'none';
  if (shot.kind === '3d') {
    setCam(shot, t); stars.position.copy(cam.position);
    R.render(scene, cam);
    X.drawImage(glc, 0, 0);
    G.clearRect(0, 0, glow.width, glow.height); G.filter = 'blur(3px)'; G.drawImage(glc, 0, 0, glow.width, glow.height); G.filter = 'none';
    X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .6; X.drawImage(glow, 0, 0, W, H); X.restore();
  } else {
    X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
    shot.draw2d(t);
  }
  const vg = X.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, H * 1.1); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
  X.fillStyle = vg; X.fillRect(0, 0, W, H);
  if (shot.over) shot.over(t);
  if (shot.reveal !== false && shot.kind === '2d') scanReveal(t, shot.t0, 0.45);
  captions(t);
}
