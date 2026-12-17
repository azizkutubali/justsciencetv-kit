// "Not Broken" - 20.3 s test in the Radar Sweep Documentary style (Lemo-Opuscar library).
// render(t) depends on t only. World: an airliner flying +x at PV units/s, ALT above a night ocean; scans are analytic.
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from '/core/lib.js';

const W = 1920, H = 1080, DUR = 20.304;
const PV = 6, ALT = 30;
const P = t => new THREE.Vector3(PV * t, ALT, 0);
const COL = { echo: '#B3DBFF', warm: '#F2C48D', t1: '#EEF2F6', t2: '#C4CED8', t3: '#96A2B0' };

// ---------------------------------------------------------------- renderer
const glc = document.getElementById('gl');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.setClearColor(0x000000, 1);
const out = document.getElementById('out'), X = out.getContext('2d');
const glow = document.createElement('canvas'); glow.width = W / 4; glow.height = H / 4; const G = glow.getContext('2d');

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, W / H, 0.05, 4000);

// ---------------------------------------------------------------- scans
// a = (type 0 plane / 1 ping, t0, speed, S0) ; b = (dir or src xyz, floor)
const NS = 8, CUT = 9.9;
const scans = [];
function addPlaneScan(t0, dir, speed, S0, floor = .55) { dir = dir.clone().normalize(); scans.push({ a: new THREE.Vector4(0, t0, speed, S0), b: new THREE.Vector4(dir.x, dir.y, dir.z, floor) }); }
function addPing(t0, src, speed, floor = .55) { scans.push({ a: new THREE.Vector4(1, t0, speed, 0), b: new THREE.Vector4(src.x, src.y, src.z, floor) }); }
// local points on the plane (nose +x, up +y, right wing +z)
const LOC = { pitot: new THREE.Vector3(2.62, -0.12, 0.30), engine: new THREE.Vector3(0.05, -0.42, 1.05), wingtip: new THREE.Vector3(-1.0, 0.12, 2.95), nose: new THREE.Vector3(3, 0, 0) };
const onPlane = (loc, t) => P(t).add(loc);

addPing(0.20, P(0.20), 40, .55);                                                      // 0 first light: a ping from the plane
{ const d = new THREE.Vector3(-0.35, 0, -1).normalize(), c = P(3.3).add(new THREE.Vector3(8, 0, 14)); addPlaneScan(3.30, d, 95, c.dot(d), .55); } // 1 ocean sweep in the crane
addPing(5.22, onPlane(LOC.pitot, 5.22), 2.2, .6);                                     // 2 the air-speed tube
{ const d = new THREE.Vector3(0, 0, -1), c = P(6.6).add(new THREE.Vector3(0, 0, 70)); addPlaneScan(6.60, d, 120, c.dot(d), .55); } // 3 overhead sweep
{ const d = new THREE.Vector3(1, 0, 0); addPlaneScan(10.32, d, 11, P(10.32).x - 4.0, .62); }        // 4 scan rewrites the plane (tail to nose)
addPing(12.37, onPlane(LOC.engine, 12.37), 22, .62);                                  // 5 engine
addPing(13.78, onPlane(LOC.wingtip, 13.78), 22, .62);                                 // 6 wing
{ const d = new THREE.Vector3(0, 0, -1); addPlaneScan(15.0, d, 260, 90, .6); }      // 7 storm sweep
const uScanA = { value: scans.map(s => s.a) }, uScanB = { value: scans.map(s => s.b) };
const uT = { value: 0 }, uDimOld = { value: 1 }, uFade = { value: 1 }, uNear = { value: 4 };

const SCAN_GLSL = `
uniform float uT, uDimOld, uFade, uNear, uMinScan;
uniform vec4 uScanA[${NS}]; uniform vec4 uScanB[${NS}];
// x: revealed level (floor + glow + trail), y: scan front
vec2 scanAt(vec3 p){
  float lit = 0., fr = 0.;
  for (int i = 0; i < ${NS}; i++) {
    if (float(i) < uMinScan) continue;
    vec4 a = uScanA[i]; vec4 b = uScanB[i];
    if (uT < a.y) continue;
    float run = (uT - a.y) * a.z;
    float d = a.x < .5 ? run - (dot(p, b.xyz) - a.w) : run - length(p - b.xyz);
    float dt = d / a.z;                               // seconds since the front passed this point
    float wS = 0.22 + 0.011 * a.z;
    float f = exp(-pow(d / wS, 2.));
    float l = dt > 0. ? b.w + (1. - b.w) * (0.55*exp(-dt/0.35) + 0.45*exp(-dt/2.6)) : 0.;
    float m = a.y < ${CUT.toFixed(2)} ? uDimOld : 1.;
    lit = max(lit, l * m); fr = max(fr, f * m);
  }
  fr *= smoothstep(uNear*0.25, uNear, distance(p, cameraPosition));
  return vec2(lit, fr) * uFade;
}`;
const common = () => ({ uT, uDimOld, uFade: { value: 1 }, uNear, uScanA, uScanB, uMinScan: { value: 0 } });

// ---------------------------------------------------------------- ocean
const oceanMat = new THREE.ShaderMaterial({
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
    float dist = distance(vW, cameraPosition);
    float fade = exp(-dist/520.);
    vec2 s = scanAt(vW);
    vec3 echo = vec3(.70,.86,1.);
    vec3 base = vec3(.006,.013,.026) * (.35 + s.x);
    vec3 c = base + echo * (cont*.22 + grid*.10 + rings*.34) * s.x * fade + vec3(1.) * s.y * (.18 + cont*.6 + grid*.4) * fade;
    gl_FragColor = vec4(c, 1.);
  }`,
  extensions: { derivatives: true }
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1), oceanMat);
ocean.rotation.x = -Math.PI / 2; ocean.position.set(60, 0, 0); scene.add(ocean);

// ---------------------------------------------------------------- stars (ride with the camera: at infinity)
const stars = (() => {
  const rnd = mulberry(447), n = 1400, pos = new Float32Array(n * 3), br = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = rnd(), v = rnd() * 0.92 + 0.04, th = u * TAU, y = v, rr = Math.sqrt(1 - y * y);
    pos.set([Math.cos(th) * rr * 1800, y * 1800, Math.sin(th) * rr * 1800], i * 3); br[i] = 0.25 + 0.75 * Math.pow(rnd(), 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('br', new THREE.BufferAttribute(br, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float br; varying float vB; void main(){ vB = br; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = 2.2; }`,
    fragmentShader: `uniform float uA; varying float vB; void main(){ vec2 c = gl_PointCoord-.5; float a = smoothstep(.5,.2,length(c)); gl_FragColor = vec4(vec3(.78,.86,1.)*vB*uA*a*.55, 1.); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return p;
})();

// ---------------------------------------------------------------- materials for solids and lines
function solidMat(rim = 1, lift = .10, minScan = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { ...common(), uRim: { value: rim }, uLift: { value: lift }, uMinScan: { value: minScan }, uContour: { value: 0 }, uFrontGain: { value: .32 } },
    side: THREE.DoubleSide,
    vertexShader: `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${SCAN_GLSL}
    uniform float uRim, uLift, uContour, uFrontGain; varying vec3 vW, vN;
    void main(){
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
      if (dot(n, v) < 0.) n = -n;
      vec2 s = scanAt(vW);
      float rim = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
      float top = .5 + .5*n.y;
      vec3 c = vec3(.012,.016,.022);
      c += vec3(.80,.84,.88) * uLift * s.x * (.35 + .65*top);
      c += vec3(.48,.70,1.) * rim * uRim * min(1., s.x*1.6);
      if (uContour > 0.) { float cc = vW.y/2.2; float w = fwidth(cc); float f = abs(fract(cc-.5)-.5); float l = (1.-smoothstep(0., w*1.2, f))*(1.-smoothstep(.2,.5,w)); c += vec3(.70,.86,1.) * l * .30 * s.x; }
      c += vec3(1.) * s.y * uFrontGain;
      gl_FragColor = vec4(c, 1.);
    }`,
    extensions: { derivatives: true }
  });
}
function lineMat(gain = .9, color = new THREE.Color(.70, .86, 1.), minScan = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { ...common(), uGain: { value: gain }, uCol: { value: color }, uMinScan: { value: minScan } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${SCAN_GLSL}
    uniform float uGain; uniform vec3 uCol; varying vec3 vW;
    void main(){ vec2 s = scanAt(vW); gl_FragColor = vec4(uCol*uGain*s.x + vec3(1.)*s.y*1.2, 1.); }`
  });
}

// ---------------------------------------------------------------- the airliner (generic twin-engine wide-body, no livery)
const plane = new THREE.Group(); scene.add(plane);
const pSolid = solidMat(1.0, .13), pLine = lineMat(.85);
const RAD = 0.30;
const fr = x => { // fuselage radius and centre-height at station x
  if (x > 2.2) { const u = (x - 2.2) / 0.8; return [RAD * Math.sqrt(Math.max(0, 1 - u * u)) , -0.03 * u]; }
  if (x < -1.4) { const u = (-1.4 - x) / 1.6; return [RAD * (1 - 0.80 * Math.pow(u, 1.15)), RAD * 0.55 * Math.pow(u, 1.5)]; }
  return [RAD, 0];
};
function tube(stations, rf, segs = 72) { // stations: x values; rf(x) -> [r, cy]
  const pos = [], idx = [];
  stations.forEach(x => { const [r, cy] = rf(x); for (let j = 0; j <= segs; j++) { const a = j / segs * TAU; pos.push(x, cy + r * Math.cos(a), r * Math.sin(a)); } });
  for (let i = 0; i < stations.length - 1; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const stationsF = []; for (let i = 0; i <= 40; i++) { const u = i / 40; stationsF.push(3 - 0.8 * (1 - Math.pow(1 - u, 2.2)) - 0.0001); } for (let i = 1; i <= 90; i++) stationsF.push(2.2 - 5.2 * i / 90); stationsF[0] = 3;
plane.add(new THREE.Mesh(tube(stationsF, fr), pSolid));
// feature lines
const L = [];
const ring = (x, k = 1.012, n = 48) => { const [r, cy] = fr(x); for (let j = 0; j < n; j++) { const a0 = j / n * TAU, a1 = (j + 1) / n * TAU; L.push(x, cy + r * k * Math.cos(a0), r * k * Math.sin(a0), x, cy + r * k * Math.cos(a1), r * k * Math.sin(a1)); } };
[2.18, 1.1, -0.05, -1.4, -2.25].forEach(x => ring(x));
for (const side of [1, -1]) {   // window row, cockpit windows, cheat line
  for (let x = 1.95; x > -1.75; x -= 0.085) { const [r, cy] = fr(x), a = 1.42; L.push(x, cy + r * 1.012 * Math.cos(a), side * r * 1.012 * Math.sin(a), x - 0.035, cy + r * 1.012 * Math.cos(a), side * r * 1.012 * Math.sin(a)); }
  const q = (x, a) => { const [r, cy] = fr(x); return [x, cy + r * 1.02 * Math.cos(a), side * r * 1.02 * Math.sin(a)]; };
  for (const [xa, xb, a0, a1] of [[2.80, 2.71, .30, .62], [2.70, 2.60, .62, .92], [2.59, 2.50, .78, 1.02]]) { const cw = [[xa, a0], [xb, a0 + .05], [xb, a1], [xa, a1 - .04], [xa, a0]]; for (let i = 0; i < 4; i++) L.push(...q(cw[i][0], cw[i][1]), ...q(cw[i + 1][0], cw[i + 1][1])); }
  for (let x = 2.3; x > -2.6; x -= 0.1) { const a = 2.05; const p0 = fr(x), p1 = fr(x - 0.1); L.push(x, p0[1] + p0[0] * 1.01 * Math.cos(a), side * p0[0] * 1.01 * Math.sin(a), x - .1, p1[1] + p1[0] * 1.01 * Math.cos(a), side * p1[0] * 1.01 * Math.sin(a)); }
}
// slab: planform corners [[x,z],...] at heights y[], half thickness th[]
function slab(c, y, th) {
  const T = c.map((p, i) => [p[0], y[i] + th[i], p[1]]), B = c.map((p, i) => [p[0], y[i] - th[i], p[1]]);
  const tri = [], quad = (a, b, cc, d) => tri.push(...a, ...b, ...cc, ...a, ...cc, ...d);
  quad(T[0], T[1], T[2], T[3]); quad(B[3], B[2], B[1], B[0]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(B[i], B[j], T[j], T[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); return g;
}
function fin(c, zt) { // vertical surface: corners [[x,y]], half thickness per corner
  const T = c.map((p, i) => [p[0], p[1], zt[i]]), B = c.map((p, i) => [p[0], p[1], -zt[i]]);
  const tri = [], quad = (a, b, cc, d) => tri.push(...a, ...b, ...cc, ...a, ...cc, ...d);
  quad(T[0], T[1], T[2], T[3]); quad(B[3], B[2], B[1], B[0]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(B[i], B[j], T[j], T[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); return g;
}
const addPart = (g, edges = true) => { plane.add(new THREE.Mesh(g, pSolid)); if (edges) plane.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), pLine)); };
for (const s of [1, -1]) {
  // wing: root LE, root TE, tip TE, tip LE ; low wing with dihedral
  const span = 2.95, dy = span * Math.tan(5.5 * Math.PI / 180);
  addPart(slab([[0.78, s * 0.22], [-0.85, s * 0.22], [-1.28, s * span], [-0.86, s * span]], [-0.16, -0.16, -0.16 + dy, -0.16 + dy], [0.055, 0.045, 0.012, 0.014]));
  // winglet
  addPart(fin([[-0.86, -0.16 + dy], [-1.28, -0.16 + dy], [-1.42, -0.16 + dy + 0.42], [-1.24, -0.16 + dy + 0.42]], [0.01, 0.01, 0.006, 0.006]).translate(0, 0, s * span));
  // horizontal stabiliser
  addPart(slab([[-2.20, s * 0.12], [-2.85, s * 0.12], [-3.12, s * 1.18], [-2.88, s * 1.18]], [0.13, 0.13, 0.22, 0.22], [0.03, 0.025, 0.008, 0.008]));
  // engine nacelle + pylon
  const ez = s * 1.05, ey = -0.42, ex = 0.05;
  const nac = tube([0.42, 0.40, 0.30, 0.0, -0.30, -0.42], x => [x > 0.38 ? 0.15 : x > 0.25 ? 0.175 : x > -0.25 ? 0.172 : 0.13, 0], 28);
  nac.translate(ex, ey, ez); plane.add(new THREE.Mesh(nac, pSolid));
  for (const [x, r] of [[0.41, 0.152], [0.30, 0.18], [-0.40, 0.135]]) for (let j = 0; j < 36; j++) { const a0 = j / 36 * TAU, a1 = (j + 1) / 36 * TAU; L.push(ex + x, ey + r * Math.cos(a0), ez + r * Math.sin(a0), ex + x, ey + r * Math.cos(a1), ez + r * Math.sin(a1)); }
  addPart(fin([[0.25, ey + 0.16], [-0.35, ey + 0.13], [-0.45, -0.17], [0.05, -0.17]], [0.02, 0.02, 0.02, 0.02]).translate(0, 0, ez), false);
  // air-speed (pitot) tube: mast from the skin, tube pointing forward
  const pz = s * LOC.pitot.z;
  const mast = new THREE.CylinderGeometry(0.008, 0.012, 0.07, 10); mast.rotateX(s * 0.95); mast.translate(LOC.pitot.x - 0.03, LOC.pitot.y + 0.02, pz - s * 0.025);
  const pt = new THREE.CylinderGeometry(0.007, 0.009, 0.13, 12); pt.rotateZ(Math.PI / 2); pt.translate(LOC.pitot.x + 0.02, LOC.pitot.y, pz);
  plane.add(new THREE.Mesh(mast, pSolid), new THREE.Mesh(pt, pSolid));
  L.push(LOC.pitot.x - 0.045, LOC.pitot.y, pz, LOC.pitot.x + 0.085, LOC.pitot.y, pz);
}
addPart(fin([[-1.95, 0.24], [-2.98, 0.22], [-3.18, 1.42], [-2.80, 1.42]], [0.045, 0.03, 0.012, 0.012]));
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); plane.add(new THREE.LineSegments(g, pLine)); }

// ---------------------------------------------------------------- storm cells (contour domes), only for the storm scan
const storm = new THREE.Group(); scene.add(storm);
const sMat = solidMat(0.42, .035, 7); sMat.uniforms.uContour.value = 1; sMat.uniforms.uFrontGain.value = .10;
{
  const rnd = mulberry(2009);
  const cells = [[64, -120, 13, 50], [98, -150, 17, 60], [130, -118, 12, 46], [160, -160, 15, 56], [40, -170, 14, 48], [116, -195, 18, 62]];
  const lump = (cx, cy, cz, sx, sy, sz, ph) => {
    const g = new THREE.SphereGeometry(1, 48, 28), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + .07 * Math.sin(x * 4.1 + ph) * Math.sin(z * 3.7 + y * 2.3) + .05 * Math.sin(y * 6.3 + x * 2.9 + ph * 2);
      p.setXYZ(i, cx + x * sx * k, cy + Math.max(y, -0.35) * sy * k, cz + z * sz * k);
    }
    g.computeVertexNormals(); storm.add(new THREE.Mesh(g, sMat));
  };
  for (const [cx, cz, r, top] of cells) {
    const n = 9;
    for (let k = 0; k < n; k++) { const u = k / (n - 1), rr = r * (1.0 - 0.30 * u) * (0.85 + 0.3 * rnd());
      lump(cx + (rnd() - .5) * r * .9, top * 0.10 + u * top * 0.66, cz + (rnd() - .5) * r * .9, rr, rr * 1.1, rr, rnd() * 10); }
    for (let k = 0; k < 3; k++) lump(cx + r * (0.3 + 0.5 * k), top * (0.84 + 0.03 * k), cz + (rnd() - .5) * r, r * (1.5 - 0.25 * k), r * 0.30, r * 1.3, rnd() * 10);     // anvil, spreading downwind
  }
}

// every material shares the same uniform objects for time and scans
const allMats = [oceanMat, pSolid, pLine, sMat];

// ---------------------------------------------------------------- shots
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const kf = (t, a, b, k0, k1, e = eio) => k0.clone().lerp(k1, e(seg(t, a, b)));
const SHOTS = [
  { id: 'A', t0: 0, t1: 5.19, near: 4, cam(t) {
      // A: slow dolly (fixed orientation) 0-3.27, then B: pull back and up 3.27-5.0
      const pA = kf(t, 0, 3.27, V(7.2, 0.9, 10.5), V(6.3, 0.75, 9.0), ss), tA = V(-1.6, 0.1, 0);
      const pB = V(20, 15, 30), tB = V(1, -6.5, -3);
      const u = eio(seg(t, 3.27, 4.95));
      return { pos: pA.lerp(pB, u), tgt: tA.lerp(tB, u), fov: 35 };
    } },
  { id: 'B2', t0: 5.19, t1: 6.72, near: 0.6, cam(t) {
      const u = ss(seg(t, 5.1, 6.9));
      return { pos: V(4.25, -0.30, 1.95).lerp(V(3.95, -0.28, 1.65), u), tgt: V(2.15, -0.02, 0.05), fov: 30 };
    } },
  { id: 'C', t0: 6.72, t1: 10.30, near: 6, cam(t) {
      const u = ss(seg(t, 6.6, 10.3));
      return { pos: V(-34, 74, 58).lerp(V(-28, 70, 52), u), tgt: V(-4, -26, -2), fov: 35 };
    } },
  { id: 'D', t0: 10.30, t1: 12.18, near: 4, cam(t) {
      const u = ss(seg(t, 10.3, 12.3));
      return { pos: V(-0.6, -0.9, 10.6).lerp(V(-0.3, -0.75, 8.6), u), tgt: V(-0.1, 0.15, 0), fov: 35 };
    } },
  { id: 'E', t0: 12.18, t1: 15.0, near: 4, cam(t) {
      const th = lerp(0.30, 0.64, ss(seg(t, 12.0, 15.2))), r = 8.6;
      return { pos: V(r * Math.sin(th), -0.45, r * Math.cos(th)), tgt: V(-0.5, -0.1, 0.5), fov: 35 };
    } },
  { id: 'F', t0: 15.0, t1: 17.30, near: 6, cam(t) {
      const u = ss(seg(t, 14.9, 17.5));
      return { pos: V(-6, 2.2, 15.5).lerp(V(-1.5, 2.0, 15.5), u), tgt: V(-1, 2.6, -30), fov: 38 };
    } },
  { id: 'G', t0: 17.30, t1: DUR + 1, near: 4, cam(t) {
      const u = ss(seg(t, 17.0, 20.4));
      return { pos: V(-16, 1.1, 6.2).lerp(V(-12, 0.95, 4.6), u), tgt: V(2, 0.15, -0.6), fov: 35 };
    } },
];
const WIPES = [5.19, 6.72, 12.18, 15.0, 17.30];           // scan wipe at these cuts; 10.30 is a hard cut + scan rewrite
const WIPE_A = 0.12, WIPE_B = 0.40;                      // the edge crosses the frame over [tc - A, tc + B]
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };
function setCam(shot, t) {
  const c = shot.cam(t), p = P(t);
  cam.position.copy(c.pos).add(p); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(c.tgt.clone().add(p)); cam.updateMatrixWorld();
  uNear.value = shot.near;
}

// ---------------------------------------------------------------- 2D overlay helpers
let TX = [];
const proj = v => { const q = v.clone().project(cam); return [(q.x * .5 + .5) * W, (-q.y * .5 + .5) * H, q.z]; };
const FONT_THIN = "'Segoe UI Light','Segoe UI'", FONT_MONO = "Consolas, 'Courier New', monospace";
// text written by a scan bar: clip grows left to right with a 1 px bright edge
function writeText(str, x, y, t, t0, o = {}) {
  const size = o.size || 17, mono = o.mono !== false && !o.thin, dur = o.dur || Math.min(0.55, 0.12 + str.length * 0.018);
  if (t < t0) return;
  X.save();
  X.font = mono ? `400 ${size}px ${FONT_MONO}` : `${o.weight || 300} ${size}px ${FONT_THIN}`;
  X.letterSpacing = mono ? (o.track || '2px') : (o.track || '0px');
  const w = X.measureText(str).width, u = eo(seg(t, t0, t0 + dur)), h = size * 1.25;
  X.globalAlpha = o.alpha ?? 1;
  X.beginPath(); X.rect(x - 2, y - size * 1.0, (w + 4) * u, h + 4); X.clip();
  X.fillStyle = o.color || COL.t2; X.textBaseline = 'alphabetic'; X.fillText(str, x, y);
  X.restore();
  if (u < 1) { X.save(); X.globalAlpha = (o.alpha ?? 1) * (1 - u * 0.4); X.fillStyle = '#ffffff'; X.fillRect(x + w * u, y - size * 0.95, 1.5, size * 1.15); X.restore(); }
  TX.push({ id: o.id || str, text: str, x0: x, y0: y - size, x1: x + w, y1: y + size * 0.25 });
  return w;
}
function leader(ax, ay, bx, by, t, t0, color = COL.t3) {
  if (t < t0) return;
  const u = eo(seg(t, t0, t0 + 0.25));
  X.save(); X.strokeStyle = color; X.lineWidth = 1; X.globalAlpha = .9;
  X.beginPath(); X.arc(ax, ay, 3, 0, TAU); X.fillStyle = COL.t1; X.fill();
  X.beginPath(); X.moveTo(ax, ay); X.lineTo(lerp(ax, bx, u), lerp(ay, by, u)); X.stroke(); X.restore();
}
// a label hanging from a world point: dot, leader to (dx,dy), name and one spec line
function label(world, dx, dy, name, spec, t, t0, t0spec) {
  const [ax, ay, z] = proj(world); if (z > 1) return;
  const bx = ax + dx, by = ay + dy;
  leader(ax, ay, bx, by, t, t0);
  const left = dx < 0, tx = bx + (left ? -8 : 8);
  X.save(); X.font = `400 17px ${FONT_MONO}`; X.letterSpacing = '2px'; const w1 = X.measureText(name).width, w2 = spec ? X.measureText(spec).width : 0; X.restore();
  const ww = Math.max(w1, w2);
  if (t >= t0 + .18) { X.save(); X.fillStyle = 'rgba(0,0,0,.5)'; X.beginPath(); X.roundRect(left ? bx - ww - 18 : bx + 2, by - 34, ww + 18, spec ? 72 : 42, 4); X.fill(); X.restore(); }
  if (t >= t0 + .18) { X.save(); X.strokeStyle = COL.t3; X.globalAlpha = .9; X.beginPath(); X.moveTo(bx, by); X.lineTo(left ? bx - ww - 16 : bx + ww + 16, by); X.stroke(); X.restore(); }
  writeText(name, left ? bx - ww - 8 : tx, by - 9, t, t0 + .18, { color: COL.t1 });
  if (spec) writeText(spec, left ? bx - ww - 8 : tx, by + 24, t, t0spec ?? t0 + .38, { color: COL.t2 });
}
function plate(x, y, w, h, a = .5) { X.save(); const g = X.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.75, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x, y, w, h); X.restore(); }

// ---------------------------------------------------------------- per-shot overlays
function clockDial(cx, cy, r, t, t0) {
  if (t < t0) return;
  const u = eo(seg(t, t0, t0 + 0.6));
  X.save(); X.strokeStyle = COL.echo; X.lineWidth = 1.2; X.globalAlpha = .85;
  X.beginPath(); X.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * u); X.stroke();
  for (let i = 0; i < 12; i++) { if (i / 12 > u) break; const a = i / 12 * TAU - Math.PI / 2, k = i % 3 === 0 ? 14 : 7; X.beginPath(); X.moveTo(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k)); X.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); X.stroke(); }
  const hv = eo(seg(t, t0 + 0.35, t0 + 0.8));
  if (hv > 0) {
    const ah = (2 + 10 / 60) / 12 * TAU - Math.PI / 2, am = 10 / 60 * TAU - Math.PI / 2;
    X.strokeStyle = COL.t1; X.globalAlpha = hv; X.lineWidth = 2.4; X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + Math.cos(ah) * r * .5, cy + Math.sin(ah) * r * .5); X.stroke();
    X.lineWidth = 1.4; X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + Math.cos(am) * r * .8, cy + Math.sin(am) * r * .8); X.stroke();
    X.fillStyle = COL.t1; X.beginPath(); X.arc(cx, cy, 2.5, 0, TAU); X.fill();
  }
  X.restore();
}
const OVER = {
  A(t) {
    const k = 1 - seg(t, 4.6, 4.95) * 0;               // stays until the wipe
    plate(90, 250, 720, 300, .35);
    clockDial(210, 380, 84, t, 0.36);
    writeText('02:10', 330, 430, t, 0.81, { thin: true, size: 132, color: COL.t1, dur: .4, id: 'clock' });
    writeText('AIRCRAFT CLOCK · UTC', 336, 478, t, 2.29, { color: COL.t2 });
    if (t >= 3.6) label(V(30, 0, -22), 60, 70, 'ATLANTIC OCEAN', 'NIGHT', t, 3.72);
    if (t >= 4.3) label(P(t).add(V(-0.6, 0.35, 0)), 110, -60, 'AIRLINER', 'IN CRUISE', t, 4.42);
  },
  B2(t) {
    label(onPlane(LOC.pitot, t).add(V(0.08, 0, 0)), 120, 150, 'AIR-SPEED TUBE', 'PITOT', t, 5.22);
    // the airspeed trace: an unscaled instrument; warm = the signal
    const x0 = 140, x1 = 760, yb = 700, yl = 590, tS = 5.22, tE = 6.80, tDrop = 5.66;
    if (t < tS) return;
    plate(100, 500, 760, 300, .55);
    writeText('INDICATED AIRSPEED', x0, 552, t, tS, { color: COL.t2 });
    X.save(); X.strokeStyle = COL.t3; X.globalAlpha = .7; X.lineWidth = 1; X.beginPath(); X.moveTo(x0, yb); X.lineTo(lerp(x0, x1, eo(seg(t, tS, tS + .3))), yb); X.stroke(); X.restore();
    const head = Math.min(t, tE), xs = tt => lerp(x0, x1, (tt - tS) / (tE - tS));
    const ys = tt => { if (tt < tDrop) return yl + 2 * Math.sin(tt * 37) + 1.5 * Math.sin(tt * 91);
      const u = seg(tt, tDrop, tDrop + .26); const st = u < .45 ? eo(u / .45) * .55 : .55 + .45 * eo((u - .45) / .55); return lerp(yl, yb - 14, st) + (u >= 1 ? 1.5 * Math.sin(tt * 47) : 0); };
    X.save(); X.strokeStyle = COL.warm; X.lineWidth = 2; X.shadowColor = COL.warm; X.shadowBlur = 8; X.beginPath();
    for (let tt = tS; tt <= head; tt += 1 / 120) { const x = xs(tt), y = ys(tt); tt === tS ? X.moveTo(x, y) : X.lineTo(x, y); }
    X.stroke(); X.restore();
    if (head > tS) { X.save(); X.fillStyle = '#fff'; X.beginPath(); X.arc(xs(head), ys(head), 3, 0, TAU); X.fill(); X.restore(); }
    writeText('SPEED READINGS LOST', x0, 760, t, 5.93, { color: COL.t1, id: 'lost' });
  },
  C(t) {
    const x0 = 150, x1 = 760, y = 330;
    plate(100, 220, 860, 520, .45);
    // time track 02:10 -> 02:14
    const u = eo(seg(t, 6.72, 7.05));
    X.save(); X.strokeStyle = COL.t3; X.lineWidth = 1; X.beginPath(); X.moveTo(x0, y); X.lineTo(lerp(x0, x1, u), y); X.stroke();
    for (let i = 0; i <= 4; i++) { const x = lerp(x0, x1, i / 4); if (x > lerp(x0, x1, u)) break; X.beginPath(); X.moveTo(x, y - (i % 4 === 0 ? 12 : 6)); X.lineTo(x, y + (i % 4 === 0 ? 12 : 6)); X.stroke(); }
    X.restore();
    writeText('02:10', x0 - 4, y - 26, t, 6.72, { thin: true, size: 40, color: COL.t1, id: 'tA' });
    writeText('02:14', x1 - 50, y - 26, t, 6.9, { thin: true, size: 40, color: COL.t1, id: 'tB' });
    const m = eio(seg(t, 6.87, 7.62)), mx = lerp(x0, x1, m);
    if (t >= 6.87) { X.save(); X.fillStyle = '#fff'; X.shadowColor = COL.echo; X.shadowBlur = 10; X.fillRect(mx - 1, y - 18, 2, 36); X.restore();
      X.save(); X.strokeStyle = COL.echo; X.globalAlpha = .8; X.lineWidth = 2; X.beginPath(); X.moveTo(x0, y); X.lineTo(mx, y); X.stroke(); X.restore(); }
    writeText('4 MIN', lerp(x0, x1, .5) - 24, y + 42, t, 7.21, { color: COL.t2, id: 'min' });
    writeText('228', x0 - 8, 590, t, 8.36, { thin: true, size: 150, color: COL.t1, dur: .4, id: 'n228' });
    writeText('PEOPLE ON BOARD', x0, 640, t, 8.86, { color: COL.t2, id: 'pob' });
  },
  D(t) {},
  E(t) {
    label(onPlane(LOC.engine, t).add(V(0.35, -0.05, 0.12)), 140, 130, 'ENGINES', 'NO FAILURE', t, 12.37);
    label(onPlane(LOC.wingtip, t), 110, -120, 'WINGS', 'INTACT', t, 13.78);
  },
  F(t) {
    label(V(98, 58, -150), 40, -50, 'THUNDERSTORM CELLS', null, t, 15.02);
    label(P(t).add(V(-0.4, 0.32, 0)), -110, -95, 'AIRFRAME', 'WHOLE', t, 16.10, 16.51);
  },
  G(t) {
    writeText('Nothing was broken', 140, 470, t, 18.11, { thin: true, size: 66, color: COL.t1, dur: .55, id: 'title' });
  },
};

// ---------------------------------------------------------------- subtitles (English only, bottom left)
const CUES = [
  [0.20, 3.27, 'At ten past two in the morning, by the plane’s own clock,'],
  [3.27, 6.64, 'over the Atlantic, a working airliner lost its speed readings.'],
  [6.64, 9.92, 'Four minutes later, 228 people were gone.'],
  [9.92, 12.18, 'Here is what makes it hard to believe.'],
  [12.18, 14.71, 'No engine failed, and no wing broke.'],
  [14.71, 17.12, 'The storm did not tear the plane apart.'],
  [17.12, DUR, 'So how does a plane that is not broken fall out of the sky?'],
];
window.CUES = CUES;
function subtitles(t) {
  const c = CUES.find(c => t >= c[0] && t < c[1]); if (!c) return;
  X.save(); X.font = `350 34px ${FONT_THIN}`; const w = X.measureText(c[2]).width; X.restore();
  plate(70, 948, w + 220, 82, .55);
  X.save(); X.fillStyle = COL.echo; X.globalAlpha = .9; X.fillRect(104, 962, 1, 52); X.restore();
  X.save(); X.font = `350 34px ${FONT_THIN}`; const u = eo(seg(t, c[0], c[0] + .3));
  X.beginPath(); X.rect(118, 940, (w + 6) * u, 90); X.clip(); X.fillStyle = COL.t1; X.fillText(c[2], 122, 1000); X.restore();
  if (u < 1) { X.save(); X.fillStyle = '#fff'; X.fillRect(120 + w * u, 968, 1.5, 40); X.restore(); }
}

// ---------------------------------------------------------------- frame
function setUniforms(t) {
  uT.value = t;
  uDimOld.value = lerp(1, 0.16, ss(seg(t, 9.16, 9.85)));
  oceanMat.uniforms.uPlane.value.set(P(t).x, 0);
  plane.position.copy(P(t));
  stars.material.uniforms.uA.value = ss(seg(t, 0.35, 1.8)) * lerp(1, .3, seg(t, 9.16, 9.85)) * (t > 9.9 ? 1 : 1);
}
function drawView(shot, t) {
  setCam(shot, t); stars.position.copy(cam.position); storm.visible = shot.id === 'F';
  // ending: the ocean's echoes fade first, the plane last
  const fe = ss(seg(t, 19.75, 20.30));
  oceanMat.uniforms.uFade.value = 1 - 0.75 * fe; sMat.uniforms.uFade.value = 1 - 0.75 * fe;
  pSolid.uniforms.uFade.value = 1 - 0.35 * fe; pLine.uniforms.uFade.value = 1 - 0.35 * fe;
  R.render(scene, cam);
}

function overlayFor(shot, t) { const f = OVER[shot.id]; if (f) f(t); }
window.DUR = DUR;
window.render = t => {
  TX = [];
  setUniforms(t);
  const tc = WIPES.find(c => t >= c - WIPE_A && t < c + WIPE_B);
  let edge = null, sNew = null, sOld = null;
  R.setScissorTest(false);
  if (tc !== undefined) {
    sNew = SHOTS.find(s => Math.abs(s.t0 - tc) < 1e-6); sOld = shotAt(tc - 1e-3);
    edge = Math.round(W * eio(seg(t, tc - WIPE_A, tc + WIPE_B)));
    drawView(sOld, t);
    R.setScissorTest(true); R.setScissor(0, 0, edge, H); drawView(sNew, t); R.setScissorTest(false);
  } else drawView(shotAt(t), t);
  // composite: picture, soft glow, vignette
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.filter = 'none';
  X.drawImage(glc, 0, 0);
  G.clearRect(0, 0, glow.width, glow.height); G.filter = 'blur(3px)'; G.drawImage(glc, 0, 0, glow.width, glow.height); G.filter = 'none';
  X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .55; X.drawImage(glow, 0, 0, W, H); X.restore();
  const vg = X.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  X.fillStyle = vg; X.fillRect(0, 0, W, H);
  // overlays (clipped to their side of a wipe; the camera must be the shot's own for projections)
  if (tc !== undefined) {
    X.save(); X.beginPath(); X.rect(edge, 0, W - edge, H); X.clip(); setCam(sOld, t); overlayFor(sOld, t); X.restore();
    X.save(); X.beginPath(); X.rect(0, 0, edge, H); X.clip(); setCam(sNew, t); overlayFor(sNew, t); X.restore();
    if (edge > 0 && edge < W) { X.save(); const g = X.createLinearGradient(edge - 40, 0, edge + 2, 0); g.addColorStop(0, 'rgba(179,219,255,0)'); g.addColorStop(1, 'rgba(179,219,255,.35)'); X.fillStyle = g; X.fillRect(edge - 40, 0, 42, H); X.fillStyle = '#fff'; X.fillRect(edge - 1, 0, 1.5, H); X.restore(); }
  } else { const s = shotAt(t); setCam(s, t); overlayFor(s, t); }
  subtitles(t);
};
window.TEXTS = t => { window.render(t); return TX; };
window.EV = [3.27, ...WIPES, 10.30].sort((a, b) => a - b).map(t => ({ t, type: 'whoosh' }));
await document.fonts.ready;
window.READY = true;
