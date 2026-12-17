// "Not Broken" v2 - 20.3 s test, Radar Sweep Documentary style (Lemo-Opuscar library).
// v2: pictures instead of labels, hard cuts on exact frames, whooshes only on 3 big cuts.
// render(t) depends on t only.
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eio, eo, mulberry, TAU } from '/core/lib.js';

const W = 1920, H = 1080, DUR = 20.304, FPS = 30;
const PV = 6, ALT = 30, DEG = Math.PI / 180;
const COL = { echo: '#B3DBFF', warm: '#F2C48D', red: '#FF8C78', t1: '#EEF2F6', t2: '#C4CED8', t3: '#96A2B0' };

// ---------------------------------------------------------------- cuts (exact frames) and which get a whoosh
const CUT = { B: 156 / FPS, C: 200 / FPS, D: 298 / FPS, E: 441 / FPS, F: 514 / FPS };   // 5.200, 6.667, 9.933, 14.700, 17.133
const WHOOSH_AT = [CUT.B, CUT.E, CUT.F];

// ---------------------------------------------------------------- plane pose: cruise, storm bob, then nose-up and sinking
function pose(t) {
  let x = PV * t - 0.45 * Math.max(0, t - 17.4) ** 2, y = ALT, pitch = 0, roll = 0;
  const sb = ss(seg(t, 14.4, 14.7)) * (1 - ss(seg(t, 17.0, 17.4)));            // turbulence in the storm (object motion, not camera)
  y += sb * (0.07 * Math.sin(t * 5.1) + 0.04 * Math.sin(t * 8.3));
  pitch += sb * 1.2 * DEG * Math.sin(t * 3.7); roll += sb * 2.0 * DEG * Math.sin(t * 2.9 + 1);
  if (t > 17.2) {
    pitch += 15 * DEG * ss(seg(t, 17.25, 18.6));
    y -= 3.2 * Math.max(0, t - 17.35) ** 1.7;
    roll += 3 * DEG * Math.sin(TAU * (t - 17.3) / 2.2) * ss(seg(t, 17.4, 18.2));
  }
  return { x, y, pitch, roll };
}
const _o = new THREE.Object3D();
function poseMatrix(t) { const p = pose(t); _o.position.set(p.x, p.y, 0); _o.rotation.set(p.roll, 0, p.pitch); _o.updateMatrix(); return _o.matrix.clone(); }
const P = t => { const p = pose(t); return new THREE.Vector3(p.x, p.y, 0); };
const onPlane = (loc, t) => loc.clone().applyMatrix4(poseMatrix(t));
const LOC = { pitot: new THREE.Vector3(2.62, -0.12, 0.30), engine: new THREE.Vector3(0.45, -0.42, 1.05), wingroot: new THREE.Vector3(-0.2, -0.16, 0.3) };

// ---------------------------------------------------------------- renderer
const glc = document.getElementById('gl');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.setClearColor(0x000000, 1);
const out = document.getElementById('out'), X = out.getContext('2d');
const glow = document.createElement('canvas'); glow.width = W / 4; glow.height = H / 4; const G = glow.getContext('2d');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, W / H, 0.02, 4000);

// ---------------------------------------------------------------- scans
const NS = 9, DIMCUT = 9.9;
const scans = [];
function addPlaneScan(t0, dir, speed, S0, floor) { dir = dir.clone().normalize(); scans.push({ a: new THREE.Vector4(0, t0, speed, S0), b: new THREE.Vector4(dir.x, dir.y, dir.z, floor) }); }
function addPing(t0, src, speed, floor) { scans.push({ a: new THREE.Vector4(1, t0, speed, 0), b: new THREE.Vector4(src.x, src.y, src.z, floor) }); }
addPing(0.20, P(0.20), 40, .72);                                                                   // 0 first light: a ping from the plane
{ const d = new THREE.Vector3(-0.35, 0, -1).normalize(), c = P(3.3).add(new THREE.Vector3(8, 0, 14)); addPlaneScan(3.30, d, 95, c.dot(d), .72); } // 1 ocean, "over the Atlantic"
addPing(CUT.B, onPlane(LOC.pitot, CUT.B), 1.2, .75);                                               // 2 the air-speed tube
{ const d = new THREE.Vector3(0, 0, -1), c = P(6.5).add(new THREE.Vector3(0, 0, 60)); addPlaneScan(6.50, d, 150, c.dot(d), .72); } // 3 the wide
{ const d = new THREE.Vector3(1, 0, 0); addPlaneScan(CUT.D, d, 12, P(CUT.D).x - 3.6, .78); }        // 4 scan re-draws the plane, tail to nose
addPing(12.37, onPlane(LOC.engine, 12.37), 12, .8);                                                // 5 "engine"
addPlaneScan(13.78, new THREE.Vector3(0, 0, 1), 3.4, 0.3, .8);                                     // 6 "wing": light runs root to tip
addPing(14.45, P(14.45), 220, .8);                                                                 // 7 storm (lands before the cut)
addPing(16.90, P(16.90), 90, .75);                                                                 // 8 the last shot's ocean
const uScanA = { value: scans.map(s => s.a) }, uScanB = { value: scans.map(s => s.b) };
const uT = { value: 0 }, uDimOld = { value: 1 }, uNear = { value: 4 }, uFlex = { value: .6 };
const uFlashAmt = { value: 0 }, uFlashPos = { value: new THREE.Vector3() };

const SCAN_GLSL = `
uniform float uT, uDimOld, uFade, uNear, uMinScan, uBaseLit;
uniform vec4 uScanA[${NS}]; uniform vec4 uScanB[${NS}];
vec2 scanAt(vec3 p){
  float lit = 0., fr = 0.;
  for (int i = 0; i < ${NS}; i++) {
    if (float(i) < uMinScan) continue;
    vec4 a = uScanA[i]; vec4 b = uScanB[i];
    if (uT < a.y) continue;
    float run = (uT - a.y) * a.z;
    float d = a.x < .5 ? run - (dot(p, b.xyz) - a.w) : run - length(p - b.xyz);
    float dt = d / a.z, wS = 0.18 + 0.010 * a.z;
    float f = exp(-pow(d / wS, 2.));
    float l = dt > 0. ? b.w + (1. - b.w) * (0.55*exp(-dt/0.35) + 0.45*exp(-dt/2.6)) : 0.;
    float m = a.y < ${DIMCUT.toFixed(2)} ? uDimOld : 1.;
    lit = max(lit, l * m); fr = max(fr, f * m);
  }
  lit = max(lit, uBaseLit);
  fr *= smoothstep(uNear*0.25, uNear, distance(p, cameraPosition));
  return vec2(lit, fr) * uFade;
}`;
const common = () => ({ uT, uDimOld, uFade: { value: 1 }, uNear, uScanA, uScanB, uMinScan: { value: 0 }, uBaseLit: { value: 0 } });
// wing flex (plane-local, before the model matrix): only the wings outboard of the fuselage
const FLEX_GLSL = `uniform float uFlex, uIsPlane;
vec3 flexed(vec3 p){ if (uIsPlane < .5) return p; float w = smoothstep(0.3, 0.6, abs(p.z)) * step(-1.9, p.x); p.y += uFlex * w * pow(max(abs(p.z) - 0.3, 0.) / 2.7, 2.) * 0.35; return p; }`;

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
    float fade = exp(-distance(vW, cameraPosition)/600.);
    vec2 s = scanAt(vW);
    vec3 echo = vec3(.70,.86,1.);
    vec3 base = vec3(.010,.022,.045) * (.4 + s.x);
    vec3 c = base + echo * (cont*.30 + grid*.12 + rings*.40) * s.x * fade + vec3(1.) * s.y * (.18 + cont*.6 + grid*.4) * fade;
    gl_FragColor = vec4(c, 1.);
  }`,
  extensions: { derivatives: true }
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1), oceanMat);
ocean.rotation.x = -Math.PI / 2; ocean.position.set(60, 0, 0); scene.add(ocean);

// ---------------------------------------------------------------- stars (at infinity: ride with the camera)
const stars = (() => {
  const rnd = mulberry(447), n = 1400, pos = new Float32Array(n * 3), br = new Float32Array(n);
  for (let i = 0; i < n; i++) { const th = rnd() * TAU, y = rnd() * 0.92 + 0.04, rr = Math.sqrt(1 - y * y); pos.set([Math.cos(th) * rr * 1800, y * 1800, Math.sin(th) * rr * 1800], i * 3); br[i] = 0.25 + 0.75 * Math.pow(rnd(), 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('br', new THREE.BufferAttribute(br, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float br; varying float vB; void main(){ vB = br; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = 2.2; }`,
    fragmentShader: `uniform float uA; varying float vB; void main(){ float a = smoothstep(.5,.2,length(gl_PointCoord-.5)); gl_FragColor = vec4(vec3(.78,.86,1.)*vB*uA*a*.6, 1.); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return p;
})();

// ---------------------------------------------------------------- materials
function solidMat(rim = 1, lift = .2, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...common(), uRim: { value: rim }, uLift: { value: lift }, uContour: { value: o.contour || 0 }, uFrontGain: { value: o.front ?? .32 },
      uFlex, uIsPlane: { value: o.plane ? 1 : 0 }, uFlashAmt, uFlashPos, uFlashK: { value: o.flashK ?? 0 } },
    side: THREE.DoubleSide,
    vertexShader: `${FLEX_GLSL} varying vec3 vW, vN; void main(){ vec4 w = modelMatrix*vec4(flexed(position),1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${SCAN_GLSL}
    uniform float uRim, uLift, uContour, uFrontGain, uFlashAmt, uFlashK; uniform vec3 uFlashPos; varying vec3 vW, vN;
    void main(){
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
      if (dot(n, v) < 0.) n = -n;
      vec2 s = scanAt(vW);
      float rim = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
      float top = .5 + .5*n.y;
      vec3 c = vec3(.016,.022,.032);
      c += vec3(.82,.86,.90) * uLift * s.x * (.35 + .65*top);
      c += vec3(.50,.72,1.) * rim * uRim * min(1., s.x*1.6);
      if (uContour > 0.) { float cc = vW.y/1.4; float w = fwidth(cc); float f = abs(fract(cc-.5)-.5); float l = (1.-smoothstep(0., w*1.2, f))*(1.-smoothstep(.2,.5,w)); c += vec3(.70,.86,1.) * l * .34 * uContour * s.x; }
      float fl = uFlashAmt * uFlashK * exp(-distance(vW, uFlashPos)/16.);
      c += vec3(.78,.86,1.) * fl * (.35 + .65*top + rim);
      c += vec3(1.) * s.y * uFrontGain;
      gl_FragColor = vec4(c, 1.);
    }`,
    extensions: { derivatives: true }
  });
}
function lineMat(gain = .95, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...common(), uGain: { value: gain }, uCol: { value: o.color || new THREE.Color(.72, .88, 1.) }, uFlex, uIsPlane: { value: o.plane ? 1 : 0 }, uFlashAmt },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${FLEX_GLSL} varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(flexed(position),1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${SCAN_GLSL}
    uniform float uGain, uFlashAmt; uniform vec3 uCol; varying vec3 vW;
    void main(){ vec2 s = scanAt(vW); gl_FragColor = vec4(uCol*uGain*(s.x + .25*uFlashAmt) + vec3(1.)*s.y*1.2, 1.); }`
  });
}

// ---------------------------------------------------------------- the airliner (generic twin-engine wide-body, no livery)
const plane = new THREE.Group(); scene.add(plane);
const pSolid = solidMat(1.2, .22, { plane: true, flashK: .6 }), pLine = lineMat(1.0, { plane: true });
const RAD = 0.30;
const fr = x => {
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
plane.add(new THREE.Mesh(tube(stationsF, fr), pSolid));
const L = [];
const ring = (x, k = 1.012, n = 48) => { const [r, cy] = fr(x); for (let j = 0; j < n; j++) { const a0 = j / n * TAU, a1 = (j + 1) / n * TAU; L.push(x, cy + r * k * Math.cos(a0), r * k * Math.sin(a0), x, cy + r * k * Math.cos(a1), r * k * Math.sin(a1)); } };
[2.18, 1.1, -0.05, -1.4, -2.25].forEach(x => ring(x));
for (const side of [1, -1]) {
  for (let x = 1.95; x > -1.75; x -= 0.085) { const [r, cy] = fr(x), a = 1.42; L.push(x, cy + r * 1.012 * Math.cos(a), side * r * 1.012 * Math.sin(a), x - 0.035, cy + r * 1.012 * Math.cos(a), side * r * 1.012 * Math.sin(a)); }
  const q = (x, a) => { const [r, cy] = fr(x); return [x, cy + r * 1.02 * Math.cos(a), side * r * 1.02 * Math.sin(a)]; };
  for (const [xa, xb, a0, a1] of [[2.80, 2.71, .30, .62], [2.70, 2.60, .62, .92], [2.59, 2.50, .78, 1.02]]) { const cw = [[xa, a0], [xb, a0 + .05], [xb, a1], [xa, a1 - .04], [xa, a0]]; for (let i = 0; i < 4; i++) L.push(...q(cw[i][0], cw[i][1]), ...q(cw[i + 1][0], cw[i + 1][1])); }
  for (let x = 2.3; x > -2.6; x -= 0.1) { const a = 2.05; const p0 = fr(x), p1 = fr(x - 0.1); L.push(x, p0[1] + p0[0] * 1.01 * Math.cos(a), side * p0[0] * 1.01 * Math.sin(a), x - .1, p1[1] + p1[0] * 1.01 * Math.cos(a), side * p1[0] * 1.01 * Math.sin(a)); }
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
const lineGeoms = [];   // reused by the motion echoes in the last shot
const addPart = (g, edges = true) => { plane.add(new THREE.Mesh(g, pSolid)); if (edges) { const e = new THREE.EdgesGeometry(g, 25); lineGeoms.push(e); plane.add(new THREE.LineSegments(e, pLine)); } };
const fans = [];
for (const s of [1, -1]) {
  const span = 2.95, dy = span * Math.tan(5.5 * DEG);
  addPart(slab([[0.78, s * 0.22], [-0.85, s * 0.22], [-1.28, s * span], [-0.86, s * span]], [-0.16, -0.16, -0.16 + dy, -0.16 + dy], [0.055, 0.045, 0.012, 0.014]));
  addPart(fin([[-0.86, -0.16 + dy], [-1.28, -0.16 + dy], [-1.42, -0.16 + dy + 0.42], [-1.24, -0.16 + dy + 0.42]], [0.01, 0.01, 0.006, 0.006]).translate(0, 0, s * span));
  addPart(slab([[-2.20, s * 0.12], [-2.85, s * 0.12], [-3.12, s * 1.18], [-2.88, s * 1.18]], [0.13, 0.13, 0.22, 0.22], [0.03, 0.025, 0.008, 0.008]));
  const ez = s * 1.05, ey = -0.42, ex = 0.05;
  const nac = tube([0.42, 0.40, 0.30, 0.0, -0.30, -0.42], x => [x > 0.38 ? 0.15 : x > 0.25 ? 0.175 : x > -0.25 ? 0.172 : 0.13, 0], 40);
  nac.translate(ex, ey, ez); plane.add(new THREE.Mesh(nac, pSolid));
  for (const [x, r] of [[0.41, 0.152], [0.30, 0.18], [-0.40, 0.135]]) for (let j = 0; j < 36; j++) { const a0 = j / 36 * TAU, a1 = (j + 1) / 36 * TAU; L.push(ex + x, ey + r * Math.cos(a0), ez + r * Math.sin(a0), ex + x, ey + r * Math.cos(a1), ez + r * Math.sin(a1)); }
  addPart(fin([[0.25, ey + 0.16], [-0.35, ey + 0.13], [-0.45, -0.17], [0.05, -0.17]], [0.02, 0.02, 0.02, 0.02]).translate(0, 0, ez), false);
  // the fan: a dark disc, a spinner and twisted blades that turn
  const fan = new THREE.Group(); fan.position.set(ex + 0.385, ey, ez); plane.add(fan); fans.push(fan);
  const disc = new THREE.CircleGeometry(0.15, 40); disc.rotateY(Math.PI / 2); disc.translate(-0.02, 0, 0);
  fan.add(new THREE.Mesh(disc, solidMat(0, .05)));
  const sp = new THREE.ConeGeometry(0.038, 0.07, 20); sp.rotateZ(-Math.PI / 2); sp.translate(0.02, 0, 0); fan.add(new THREE.Mesh(sp, pSolid));
  const B = [];
  for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; for (let j = 0; j < 4; j++) { const r0 = 0.04 + j * 0.027, r1 = r0 + 0.027, a0 = a + j * 0.07, a1 = a + (j + 1) * 0.07; B.push(0, r0 * Math.cos(a0), r0 * Math.sin(a0), 0, r1 * Math.cos(a1), r1 * Math.sin(a1)); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(B, 3));
  fan.add(new THREE.LineSegments(bg, lineMat(1.1)));
  // air-speed (pitot) tube
  const pz = s * LOC.pitot.z;
  const mast = new THREE.CylinderGeometry(0.008, 0.012, 0.07, 10); mast.rotateX(s * 0.95); mast.translate(LOC.pitot.x - 0.03, LOC.pitot.y + 0.02, pz - s * 0.025);
  const pt = new THREE.CylinderGeometry(0.007, 0.009, 0.13, 16); pt.rotateZ(Math.PI / 2); pt.translate(LOC.pitot.x + 0.02, LOC.pitot.y, pz);
  plane.add(new THREE.Mesh(mast, pSolid), new THREE.Mesh(pt, pSolid));
  L.push(LOC.pitot.x - 0.045, LOC.pitot.y, pz, LOC.pitot.x + 0.085, LOC.pitot.y, pz);
}
addPart(fin([[-1.95, 0.24], [-2.98, 0.22], [-3.18, 1.42], [-2.80, 1.42]], [0.045, 0.03, 0.012, 0.012]));
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); lineGeoms.push(g); plane.add(new THREE.LineSegments(g, pLine)); }

// ---------------------------------------------------------------- ice: crystals streaming past the nose, ice growing on the tube
const iceGroup = new THREE.Group(); plane.add(iceGroup);
const uIce = { value: 0 };
const crystals = (() => {
  const rnd = mulberry(77), n = 700, pos = [], seed = [], end = [];
  for (let i = 0; i < n; i++) { const s = [rnd(), rnd(), rnd()]; for (const e of [0, 1]) { pos.push(0, 0, 0); seed.push(...s); end.push(e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 3)); g.setAttribute('endp', new THREE.Float32BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uT, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 seed; attribute float endp; uniform float uT; varying float vA;
      void main(){
        float k = fract(seed.x + uT * (0.55 + 0.5*seed.y));
        vec3 p = vec3(3.35 - k * 1.25, -0.30 + seed.y * 0.42, 0.24 + seed.z * 0.40);
        p.x += endp * (0.018 + 0.02*seed.z);
        vA = sin(k * 3.14159) * (0.4 + 0.6*seed.z) * (1. - endp*.7);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `uniform float uA; varying float vA; void main(){ gl_FragColor = vec4(vec3(.86,.94,1.) * vA * uA, 1.); }` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; iceGroup.add(l); return l;
})();
const iceMat = new THREE.ShaderMaterial({ uniforms: { uIce }, transparent: true, depthWrite: false,
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uIce; varying vec3 vN, vV; void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 1.5); gl_FragColor = vec4(vec3(.86,.94,1.) * (.55 + .7*f), (.55 + .45*f) * uIce); }` });
const iceCap = new THREE.Group(); iceCap.position.set(LOC.pitot.x + 0.085, LOC.pitot.y, LOC.pitot.z); iceGroup.add(iceCap);
{ const c = new THREE.CylinderGeometry(0.014, 0.018, 0.09, 18); c.rotateZ(Math.PI / 2); c.translate(-0.03, 0, 0); iceCap.add(new THREE.Mesh(c, iceMat));
  const b = new THREE.SphereGeometry(0.02, 20, 14); b.scale(0.9, 1, 1); iceCap.add(new THREE.Mesh(b, iceMat));
  const rnd = mulberry(9); for (let i = 0; i < 9; i++) { const g = new THREE.OctahedronGeometry(0.006 + 0.005 * rnd()); g.translate(-0.07 * rnd(), (rnd() - .5) * 0.04, (rnd() - .5) * 0.04); iceCap.add(new THREE.Mesh(g, iceMat)); } }

// ---------------------------------------------------------------- motion echoes for the last shot
const ghosts = [0.3, 0.6, 0.9, 1.2].map((lag, i) => {
  const grp = new THREE.Group(), m = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float uA; void main(){ gl_FragColor = vec4(vec3(.72,.88,1.)*uA, 1.); }` });
  for (const g of lineGeoms) grp.add(new THREE.LineSegments(g, m));
  grp.userData = { lag, m, k: [0.42, 0.28, 0.18, 0.10][i] }; scene.add(grp); return grp;
});

// ---------------------------------------------------------------- the storm: cloud masses around the aircraft, rain, soft lightning
const storm = new THREE.Group(); scene.add(storm);
const sMat = solidMat(0.42, .035, { contour: 1, front: .06, flashK: 1.0 }); sMat.uniforms.uMinScan.value = 7; sMat.uniforms.uBaseLit.value = .40;
{
  const rnd = mulberry(2009);
  const lump = (cx, cy, cz, sx, sy, sz, ph) => {
    const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + .08 * Math.sin(x * 4.1 + ph) * Math.sin(z * 3.7 + y * 2.3) + .05 * Math.sin(y * 6.3 + x * 2.9 + ph * 2);
      p.setXYZ(i, cx + x * sx * k, cy + y * sy * k, cz + z * sz * k); }
    g.computeVertexNormals(); storm.add(new THREE.Mesh(g, sMat));
  };
  const cells = [[86, 28, -16, 6], [97, 33, -22, 9], [108, 26, -15, 6], [118, 31, -19, 8], [92, 18, -7, 4.5], [104, 17.5, -5, 4.2], [114, 18.5, -8, 4.8],
                 [90, 42, -10, 6], [101, 43.5, -8, 6.5], [112, 41.5, -11, 6], [124, 28, -12, 6], [80, 34, -12, 5]];
  for (const [cx, cy, cz, r] of cells) for (let k = 0; k < 5; k++) { const rr = r * (0.55 + 0.35 * rnd());
    lump(cx + (rnd() - .5) * r * 1.4, cy + (rnd() - .5) * r * 0.6, cz + (rnd() - .5) * r * 0.9, rr * 1.25, rr * 0.85, rr, rnd() * 10); }
}
const uRain = { value: new THREE.Vector3() };
const rain = (() => {
  const rnd = mulberry(5), n = 1200, pos = [], seed = [], end = [];
  for (let i = 0; i < n; i++) { const s = [rnd(), rnd(), rnd()]; for (const e of [0, 1]) { pos.push(0, 0, 0); seed.push(...s); end.push(e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 3)); g.setAttribute('endp', new THREE.Float32BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uT, uC: uRain, uFlashAmt }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 seed; attribute float endp; uniform float uT; uniform vec3 uC; varying float vA;
      void main(){
        float fy = fract(seed.y - uT * (1.1 + .4*seed.x));
        vec3 p = uC + vec3((fract(seed.x + uT*0.9) - .5) * 36., (fy - .5) * 22., (seed.z - .5) * 26. + 2.);
        p += endp * vec3(0.55, 0.9, 0.);
        vA = sin(fy * 3.14159) * (1. - endp * .8);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `uniform float uFlashAmt; varying float vA; void main(){ gl_FragColor = vec4(vec3(.70,.82,.95) * vA * (.22 + .5*uFlashAmt), 1.); }` });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; storm.add(l); return l;
})();
const uBolt = { value: 0 };
{
  const rnd = mulberry(31), pts = []; let p = new THREE.Vector3(96, 40, -21);
  const main = [p.clone()]; for (let i = 0; i < 14; i++) { p = p.clone().add(new THREE.Vector3((rnd() - .45) * 1.6, -1.25, (rnd() - .5) * 0.6)); main.push(p); }
  for (let i = 0; i < main.length - 1; i++) pts.push(main[i], main[i + 1]);
  for (const bi of [4, 8]) { let q = main[bi].clone(); for (let j = 0; j < 5; j++) { const n = q.clone().add(new THREE.Vector3(1.0 + rnd() * .6, -0.9, 0)); pts.push(q, n); q = n; } }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  storm.add(new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { uBolt }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float uBolt; void main(){ gl_FragColor = vec4(vec3(.85,.92,1.)*uBolt, 1.); }` })));
}
const FLASHES = [[15.30, 1.0, new THREE.Vector3(96, 33, -18)], [16.15, 0.65, new THREE.Vector3(112, 36, -10)], [16.72, 0.45, new THREE.Vector3(88, 26, -10)]];
const pulse = (t, t0) => t < t0 ? 0 : (1 - Math.exp(-(t - t0) / 0.035)) * Math.exp(-(t - t0) / 0.38);

// ---------------------------------------------------------------- shots (hard cuts on exact frames)
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [
  { id: 'A', t0: 0, near: 4, cam(t) {          // slow dolly, then a short crane up over the ocean
      const pA = V(5.6, 0.75, 8.1).lerp(V(5.0, 0.62, 7.1), ss(seg(t, 0, 3.27))), tA = V(-1.0, 0.05, 0);
      const u = eio(seg(t, 3.27, 5.15));
      return { pos: pA.lerp(V(13, 7.5, 17), u), tgt: tA.lerp(V(0.5, -3.2, -1.5), u), fov: 35 };
    } },
  { id: 'B', t0: CUT.B, near: 0.25, cam(t) {   // extreme close-up: the air-speed tube icing over
      const u = ss(seg(t, CUT.B, CUT.C));
      return { pos: V(3.02, -0.17, 0.78).lerp(V(2.94, -0.165, 0.71), u), tgt: V(2.60, -0.12, 0.27), fov: 32 };
    } },
  { id: 'C', t0: CUT.C, near: 5, cam(t) {      // the clock and the toll: plane in the right half, slow drift
      const u = ss(seg(t, CUT.C, CUT.D));
      return { pos: V(-7, 8.5, 15.5).lerp(V(-5.5, 7.6, 13.6), u), tgt: V(-4.6, -1.2, 0), fov: 35 };
    } },
  { id: 'D', t0: CUT.D, near: 2, cam(t) {      // whole plane redrawn, then the engine, then the wing (one continuous move)
      const p1 = V(-0.3, -0.55, 8.2).lerp(V(-0.2, -0.5, 7.4), ss(seg(t, CUT.D, 11.9))), t1 = V(-0.1, 0.1, 0);
      const p2 = V(3.3, -0.85, 3.2), t2 = V(0.35, -0.42, 1.0);
      const p3 = V(1.3, 1.75, 5.4), t3 = V(-0.9, -0.1, 1.45);
      const u2 = eio(seg(t, 11.85, 12.45)), u3 = eio(seg(t, 13.35, 14.0));
      return { pos: p1.lerp(p2, u2).lerp(p3, u3), tgt: t1.lerp(t2, u2).lerp(t3, u3), fov: 35 };
    } },
  { id: 'E', t0: CUT.E, near: 3, cam(t) {      // in the storm: front 3/4, close
      const u = ss(seg(t, CUT.E, CUT.F));
      return { pos: V(5.2, 0.85, 7.0).lerp(V(4.1, 0.65, 7.5), u), tgt: V(-0.6, 0.15, 0), fov: 38, follow: 'level' };
    } },
  { id: 'F', t0: CUT.F, near: 4, cam(t) {      // side view: nose up, sinking toward the sea; the camera tilts to follow
      const p = pose(t), sink = ALT - p.y;
      return { abs: true, pos: V(p.x + 0.8, 31.2 - 0.62 * sink, 12.0), tgt: V(p.x - 0.2, ALT - 0.9 * sink - 0.9, 0), fov: 35 };
    } },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0 - 1e-6) s = x; return s; };
function setCam(shot, t) {
  const c = shot.cam(t), p = P(t);
  if (c.abs) { cam.position.copy(c.pos); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(c.tgt); }
  else {
    // the camera follows the plane's path, not its bob: use the smooth cruise position (no camera shake)
    const base = new THREE.Vector3(PV * t, ALT, 0);
    cam.position.copy(c.pos).add(base); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(c.tgt.clone().add(base));
  }
  cam.updateMatrixWorld(); uNear.value = shot.near;
}

// ---------------------------------------------------------------- 2D overlay
const proj = v => { const q = v.clone().project(cam); return [(q.x * .5 + .5) * W, (-q.y * .5 + .5) * H, q.z]; };
const FONT_THIN = "'Segoe UI Light','Segoe UI'", FONT_MONO = "Consolas, 'Courier New', monospace";
let TX = [];
function writeText(str, x, y, t, t0, o = {}) {
  if (t < t0) return;
  const size = o.size || 40, dur = o.dur || 0.4;
  X.save(); X.font = `${o.weight || 300} ${size}px ${o.mono ? FONT_MONO : FONT_THIN}`; X.letterSpacing = o.track || '0px';
  const w = X.measureText(str).width, u = eo(seg(t, t0, t0 + dur));
  X.globalAlpha = o.alpha ?? 1; X.beginPath(); X.rect(x - 2, y - size * 1.05, (w + 6) * u, size * 1.4); X.clip();
  X.fillStyle = o.color || COL.t1; X.textAlign = 'left'; X.fillText(str, x, y); X.restore();
  if (u < 1) { X.save(); X.fillStyle = '#fff'; X.fillRect(x + w * u, y - size * 0.95, 1.5, size * 1.15); X.restore(); }
  TX.push({ id: o.id || str, text: str, x0: x, y0: y - size, x1: x + w, y1: y + size * .25 });
}
function plate(x, y, w, h, a = .5) { X.save(); const g = X.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.75, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x, y, w, h); X.restore(); }

// a round clock face; minutes past two can be fractional
function clock(cx, cy, r, t, t0, minutes, alpha = 1) {
  if (t < t0) return;
  const u = eo(seg(t, t0, t0 + 0.55));
  X.save(); X.globalAlpha = alpha;
  X.fillStyle = 'rgba(3,8,14,.75)'; X.beginPath(); X.arc(cx, cy, r + 6, 0, TAU); X.fill();
  X.strokeStyle = COL.echo; X.lineWidth = 2; X.shadowColor = COL.echo; X.shadowBlur = 10;
  X.beginPath(); X.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * u); X.stroke(); X.shadowBlur = 0;
  for (let i = 0; i < 60; i++) { if (i / 60 > u) break; const a = i / 60 * TAU - Math.PI / 2, k = i % 15 === 0 ? r * .16 : i % 5 === 0 ? r * .10 : r * .04;
    X.lineWidth = i % 5 === 0 ? 2 : 1; X.globalAlpha = alpha * (i % 5 === 0 ? .95 : .55);
    X.beginPath(); X.moveTo(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k)); X.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); X.stroke(); }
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
// cockpit-style airspeed tape: scrolls, drops, then goes blank
function speedTape(t) {
  const x = 150, y = 230, w = 210, h = 620, cy = y + h / 2, ppk = 4.2;
  const tDrop = 5.64, tBlank = 5.93;
  const v = t < tDrop ? 275 + 0.6 * Math.sin(t * 7) : lerp(275, 60, eio(seg(t, tDrop, tBlank)));
  const blank = ss(seg(t, tBlank, tBlank + 0.12));
  const intro = eo(seg(t, CUT.B, CUT.B + 0.25));
  X.save(); X.globalAlpha = intro;
  X.fillStyle = 'rgba(4,8,14,.88)'; X.strokeStyle = '#3c4a5c'; X.lineWidth = 2;
  X.beginPath(); X.roundRect(x, y, w, h, 10); X.fill(); X.stroke();
  X.beginPath(); X.rect(x + 2, y + 2, w - 4, h - 4); X.clip();
  X.globalAlpha = intro * (1 - blank);
  for (let k = Math.floor((v - 80) / 10) * 10; k <= v + 80; k += 10) {
    const yy = cy - (k - v) * ppk; if (k < 0) continue;
    X.strokeStyle = COL.t2; X.lineWidth = 2; X.beginPath(); X.moveTo(x + w - 46, yy); X.lineTo(x + w - (k % 20 === 0 ? 4 : 22), yy); X.stroke();
    if (k % 20 === 0) { X.fillStyle = COL.t2; X.font = `400 30px ${FONT_MONO}`; X.textAlign = 'right'; X.textBaseline = 'middle'; X.fillText(String(k), x + w - 56, yy); }
  }
  // fast-falling trend arrow
  const tr = seg(t, tDrop, tDrop + .08) * (1 - blank);
  if (tr > 0) { X.globalAlpha = tr; X.strokeStyle = COL.warm; X.lineWidth = 4; X.beginPath(); X.moveTo(x + w - 28, cy); X.lineTo(x + w - 28, cy + 210); X.stroke();
    X.beginPath(); X.moveTo(x + w - 40, cy + 192); X.lineTo(x + w - 28, cy + 214); X.lineTo(x + w - 16, cy + 192); X.stroke(); }
  X.restore();
  // index: warm line and pointer; dashes when blank
  X.save(); X.globalAlpha = intro;
  X.strokeStyle = COL.warm; X.lineWidth = 3; X.beginPath(); X.moveTo(x - 14, cy); X.lineTo(x + w + 14, cy); X.stroke();
  X.fillStyle = COL.warm; X.beginPath(); X.moveTo(x + w + 14, cy); X.lineTo(x + w + 34, cy - 12); X.lineTo(x + w + 34, cy + 12); X.fill();
  if (blank > 0) { X.globalAlpha = blank; X.strokeStyle = COL.red; X.lineWidth = 3; X.setLineDash([16, 12]);
    X.beginPath(); X.moveTo(x + 24, cy - 90); X.lineTo(x + w - 24, cy - 90); X.moveTo(x + 24, cy + 90); X.lineTo(x + w - 24, cy + 90); X.stroke(); X.setLineDash([]);
    X.beginPath(); X.roundRect(x + 4, y + 4, w - 8, h - 8, 8); X.stroke(); }
  X.restore();
}
const OVER = {
  A(t) {
    const a = 1 - ss(seg(t, 3.30, 3.75)); if (a <= 0) return;
    X.save(); X.globalAlpha = a; plate(60, 160, 900, 380, .35); X.restore();
    clock(270, 350, 140, t, 0.36, 10, a);
    writeText('02:10', 450, 410, t, 0.81, { size: 150, id: 'clock', alpha: a });
  },
  B(t) { speedTape(t); },
  C(t) {
    plate(60, 150, 760, 700, .45);
    const m = lerp(10, 14, eio(seg(t, 6.87, 7.63)));
    const dimC = lerp(1, .75, ss(seg(t, 9.2, 9.8)));
    clock(330, 380, 175, t, CUT.C, m, dimC);
    const mm = Math.min(14, Math.floor(m + 1e-6));
    writeText('02:' + String(mm).padStart(2, '0'), 196, 650, t, CUT.C, { size: 64, id: 'clockC', dur: .25, alpha: dimC });
    writeText('228', 120, 860, t, 8.36, { size: 190, id: 'n228', dur: .4 });
  },
  D() {}, E() {},
  F(t) {   // the path it has flown: a fading dotted trace from the tail back
    const a = ss(seg(t, 17.5, 18.0)); if (a <= 0) return;
    X.save(); X.fillStyle = COL.echo;
    for (let tau = 0.04; tau < 2.8; tau += 0.05) { const tt = t - tau; if (tt < CUT.F - 0.6) break;
      const [x, y, z] = proj(new THREE.Vector3(-2.6, 0.1, 0).applyMatrix4(poseMatrix(tt))); if (z > 1) continue;
      X.globalAlpha = a * 0.85 * (1 - tau / 2.8); X.beginPath(); X.arc(x, y, 3, 0, TAU); X.fill(); }
    X.restore();
  },
};

// ---------------------------------------------------------------- spoken-word captions (unchanged from v1)
const CUES = [
  [0.20, 3.27, 'At ten past two in the morning, by the plane’s own clock,'],
  [3.27, 6.64, 'over the Atlantic, a working airliner lost its speed readings.'],
  [6.64, 9.92, 'Four minutes later, 228 people were gone.'],
  [9.92, 12.18, 'Here is what makes it hard to believe.'],
  [12.18, 14.71, 'No engine failed, and no wing broke.'],
  [14.71, 17.12, 'The storm did not tear the plane apart.'],
  [17.12, DUR, 'So how does a plane that is not broken fall out of the sky?'],
];
function subtitles(t) {
  const c = CUES.find(c => t >= c[0] && t < c[1]); if (!c) return;
  X.save(); X.font = `350 34px ${FONT_THIN}`; const w = X.measureText(c[2]).width; X.restore();
  plate(70, 948, w + 220, 82, .6);
  X.save(); X.fillStyle = COL.echo; X.globalAlpha = .9; X.fillRect(104, 962, 1, 52); X.restore();
  X.save(); X.font = `350 34px ${FONT_THIN}`; const u = eo(seg(t, c[0], c[0] + .3));
  X.beginPath(); X.rect(118, 940, (w + 6) * u, 90); X.clip(); X.fillStyle = COL.t1; X.fillText(c[2], 122, 1000); X.restore();
}

// ---------------------------------------------------------------- frame
function setWorld(t) {
  uT.value = t;
  uDimOld.value = lerp(1, 0.22, ss(seg(t, 9.16, 9.85)));
  const p = pose(t);
  plane.position.set(p.x, p.y, 0); plane.rotation.set(p.roll, 0, p.pitch);
  oceanMat.uniforms.uPlane.value.set(p.x, 0);
  for (const f of fans) f.rotation.x = -t * TAU * 0.9;
  // wing: natural upward flex in flight, a little more movement in the storm and on "wing"
  uFlex.value = .6 + .18 * Math.sin(t * 4.3) * ss(seg(t, 13.7, 14.0)) * (1 - ss(seg(t, 14.6, 14.7))) + .22 * Math.sin(t * 5.7) * ss(seg(t, 14.6, 14.75)) * (1 - ss(seg(t, 17.0, 17.2)));
  // ice
  uIce.value = ss(seg(t, 5.35, 5.95));
  const g = 0.15 + 0.85 * eo(seg(t, 5.35, 6.05)); iceCap.scale.set(g, g, g);
  // lightning
  let fa = 0, fp = FLASHES[0][2]; for (const [t0, k, pos] of FLASHES) { const v = k * pulse(t, t0); if (v > fa) { fa = v; fp = pos; } }
  uFlashAmt.value = fa; uFlashPos.value.copy(fp); uBolt.value = 0.9 * pulse(t, FLASHES[0][0]);
  uRain.value.set(PV * t, ALT, 0);
  stars.material.uniforms.uA.value = ss(seg(t, 0.35, 1.8)) * lerp(1, .3, seg(t, 9.16, 9.85));
  // motion echoes in the last shot
  // the end: ocean echoes fade a little, the plane stays visible
  const fe = ss(seg(t, 19.7, 20.3));
  oceanMat.uniforms.uFade.value = 1 - 0.55 * fe;
}
function drawView(shot, t) {
  setCam(shot, t); stars.position.copy(cam.position);
  storm.visible = shot.id === 'E'; iceGroup.visible = shot.id === 'B';
  for (const gh of ghosts) gh.visible = false;
  stars.visible = shot.id !== 'E';
  R.render(scene, cam);
}
window.DUR = DUR;
window.CUT = CUT;
window.render = t => {
  TX = [];
  setWorld(t);
  const shot = shotAt(t);
  drawView(shot, t);
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  X.drawImage(glc, 0, 0);
  G.clearRect(0, 0, glow.width, glow.height); G.filter = 'blur(3px)'; G.drawImage(glc, 0, 0, glow.width, glow.height); G.filter = 'none';
  X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .6; X.drawImage(glow, 0, 0, W, H); X.restore();
  const vg = X.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, H * 1.1); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
  X.fillStyle = vg; X.fillRect(0, 0, W, H);
  OVER[shot.id](t);
  subtitles(t);
};
window.TEXTS = t => { window.render(t); return TX; };
window.EV = WHOOSH_AT.map(t => ({ t, type: 'whoosh' }));
await document.fonts.ready;
window.READY = true;
