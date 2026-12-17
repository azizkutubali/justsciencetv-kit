// Set: a schematic map of the South and North Atlantic. Coastlines are HAND-DRAWN APPROXIMATIONS (from memory, a few dozen
// points each), not map data; no borders, no names. To be replaced by Natural Earth coastlines (public domain) if approved.
// Equirectangular, longitude squeezed by cos(15 deg). The route is an approximation of the planned track.
import { X, W, H, COL, TAU, clamp, lerp, seg, ss, eio, eo } from '../core/engine.js';

const C = [
  // South America, north-east coast, closed through land off-frame
  [[-62, 10.6], [-61, 10.1], [-60, 8.5], [-58.5, 7], [-57, 6], [-55, 5.9], [-53.5, 5.6], [-52, 4.8], [-51.2, 4.2], [-50.5, 2], [-50, 1], [-48.5, -0.8], [-47, -0.7], [-45, -1.4],
   [-44, -2.4], [-42, -2.8], [-40, -2.9], [-38.5, -3.7], [-37.2, -4.8], [-35.8, -5.1], [-35.2, -5.8], [-34.9, -7], [-34.9, -8.1], [-35.3, -9.2], [-36.4, -10.5], [-37.2, -11.6],
   [-38.3, -12.9], [-38.9, -13.9], [-39, -15], [-38.9, -16.4], [-39.2, -17.7], [-39.7, -19.4], [-40.2, -20.4], [-41, -21.6], [-41.9, -22.9], [-43.2, -23], [-44.6, -23.3],
   [-45.5, -23.8], [-46.6, -24.1], [-48.1, -25.5], [-48.6, -26.5], [-48.6, -28], [-49.7, -29.3], [-50.4, -30.5], [-51.5, -31.9], [-53, -34], [-58, -38], [-150, -60], [-150, 9], [-80, 9], [-77, 8.5], [-75, 10.8], [-72, 11.8], [-70, 11.5], [-67, 10.6], [-64, 10.3], [-62, 10.6]],
  // Africa, north-west and west coast
  [[11, 37], [10, 37.2], [8, 36.9], [3, 36.8], [0, 35.9], [-2, 35.1], [-5.9, 35.8], [-6.8, 34], [-8.5, 33.2], [-9.8, 31.4], [-9.6, 30.2], [-11, 28.8], [-12.9, 27.9], [-14.5, 26.1],
   [-16, 24], [-16.9, 21.9], [-17.1, 20.9], [-16.2, 19.3], [-16.5, 16.5], [-17.1, 14.8], [-17.5, 14.7], [-16.8, 13.5], [-16.7, 12.3], [-15.5, 11.3], [-14.7, 10.6], [-13.3, 9.4],
   [-12.5, 7.6], [-11.3, 6.8], [-9.5, 5.3], [-7.6, 4.4], [-5.5, 5.1], [-3, 5.1], [-1, 5.2], [1.2, 6.1], [2.7, 6.3], [4.5, 6.2], [5.6, 4.6], [6.8, 4.4], [8.5, 4.5], [9.5, 3.8],
   [9.8, 2.5], [9.4, 0.8], [9.2, -0.5], [10.2, -2.3], [11.8, -4], [12.3, -5.5], [13.2, -8.5], [13.4, -11], [13.7, -12.5], [12.5, -14.5], [11.8, -17], [12.5, -19], [13.4, -21],
   [14.4, -22.6], [14.6, -25], [15.2, -27], [16.4, -28.6], [17.5, -31], [80, -40], [80, 31], [32.3, 31.3], [29, 30.9], [25, 31.8], [22.2, 32.9], [20, 32.4], [20, 31.0], [18.5, 30.4], [15, 32.4], [11.3, 33.1], [10.2, 34.2], [11, 35.6], [10.3, 36.7], [11, 37]],
  // Europe: Iberia, France, the North Sea coast, back along the Mediterranean with Italy
  [[-5.6, 36.0], [-6.4, 36.8], [-7.4, 37.2], [-8.9, 37.0], [-8.8, 38.7], [-9.5, 38.8], [-8.9, 40.2], [-8.8, 42.2], [-9.3, 43.0], [-8.0, 43.7], [-5.8, 43.6], [-3.8, 43.4],
   [-1.8, 43.4], [-1.3, 44.5], [-1.2, 46.0], [-2.2, 47.1], [-4.4, 47.8], [-4.6, 48.4], [-3.2, 48.8], [-1.6, 48.7], [-1.3, 49.6], [0.2, 49.5], [1.0, 49.9], [1.6, 50.4],
   [1.6, 50.9], [2.5, 51.1], [3.6, 51.4], [4.5, 52], [5, 53.3], [7, 53.6], [8.5, 53.8], [9, 54.5], [10, 56], [10.5, 57.6], [12, 56.2], [12.6, 55.6], [14, 54.2], [20, 54.5], [80, 60],
   [80, 41], [28.9, 41.2], [26, 40.8], [24.4, 40.9], [22.9, 40.5], [24, 38.2], [23.2, 37.9], [22.4, 36.5], [21, 38.3], [20.2, 39.5], [19.4, 40.4], [19.4, 41.8], [17.5, 43], [15.5, 44], [14.5, 45.3], [13.7, 45.6], [12.3, 44.4], [14, 42.6], [16.9, 41.2], [18.5, 40.1], [17.1, 39.4], [16.6, 38.4], [15.7, 38], [16.2, 38.9], [15.6, 40.1], [14, 40.8], [12.5, 41.4], [11, 42.4], [10.2, 43.9], [8.8, 44.4], [7.5, 43.8],
   [6.2, 43.1], [4.6, 43.4], [3.1, 43.1], [3.2, 41.9], [0.9, 40.8], [-0.3, 39.5], [0.2, 38.8], [-0.8, 37.6], [-2.1, 36.7], [-4.4, 36.7], [-5.6, 36.0]],
  // Great Britain and Ireland
  [[-5.7, 50.1], [-4.2, 50.4], [-3, 50.7], [-1, 50.8], [1.4, 51.3], [1.7, 52.6], [0.3, 53.3], [-0.3, 54.5], [-1.5, 55.5], [-2.0, 56.4], [-1.8, 57.6], [-3.3, 58.6], [-5.0, 58.6],
   [-5.8, 57.5], [-5.6, 56.3], [-4.9, 55.2], [-3.2, 54.9], [-3.4, 54.2], [-3.0, 53.3], [-4.6, 52.8], [-4.2, 52.2], [-5.2, 51.7], [-4.0, 51.6], [-3.1, 51.4], [-4.5, 51.0], [-5.7, 50.1]],
  [[-6.0, 52.1], [-6.2, 53.3], [-6.0, 54.3], [-7.2, 55.3], [-8.3, 55.2], [-8.6, 54.3], [-10.0, 54.2], [-9.9, 53.4], [-9.4, 52.6], [-10.4, 52.1], [-9.8, 51.6], [-8.3, 51.8], [-6.4, 52.2], [-6.0, 52.1]],
];
const CARIB = [[[-74.4, 18.4], [-72.8, 19.9], [-70, 19.8], [-68.4, 18.6], [-70, 18.2], [-71.4, 17.6], [-74.4, 18.4]], [[-67.2, 18.5], [-65.6, 18.4], [-65.6, 18.0], [-67.2, 18.0]],
  [[-84, 22], [-80, 23.2], [-77, 22], [-74.2, 20.2], [-77.7, 19.9], [-80, 21.8], [-84, 22]], [[26.2, 40.2], [26.5, 38.5], [27.3, 37], [28.3, 36.7], [30.5, 36.3], [32.5, 36.1], [34.6, 36.8], [36, 36], [45, 37], [45, 41.3], [41.5, 41.6], [37, 41.1], [35, 42], [33.3, 42], [31.3, 41.2], [29.2, 41.2], [28, 40.4], [26.2, 40.2]]];
const ISLANDS = [[-61.5, 16.2], [-61, 14.6], [-61, 13.2], [-61.7, 12.1], [-59.6, 13.1], [-15.5, 28], [-16.5, 28.3], [-13.7, 28.8], [-14.0, 28.4], [-23.5, 15.0], [-22.9, 16.7], [-24.3, 16.6], [-25.1, 17.0], [-32.4, -3.85], [-16.9, 32.7], [-25.6, 37.8], [-28.0, 38.6]];
export const RIO = [-43.2, -22.9], PARIS = [2.35, 48.86];
export const ROUTE = [RIO, [-40.5, -17], [-37.5, -11.5], [-35.4, -6.6], [-32.8, -1.4], [-30.6, 3.0], [-26, 9.5], [-21, 15.6], [-17, 22], [-14.5, 28], [-11, 34], [-8.5, 39], [-5, 43.5], [-1.5, 46.5], PARIS];
export const AIRPORTS = [[-35.2, -5.9], [-32.4, -3.85], [-34.9, -8.1], [-22.9, 16.7], [-23.5, 14.9], [-17.4, 14.7]];   // Natal, Fernando de Noronha, Recife, Sal, Praia, Dakar

const K = Math.cos(15 * Math.PI / 180);
export function makeMapView(lon, lat, s) { return { lon, lat, s, x: l => W / 2 + (l - lon) * s * K, y: b => H * 0.45 - (b - lat) * s }; }
// a point a fraction f along the route (by length)
const segLen = ROUTE.slice(1).map((p, i) => Math.hypot((p[0] - ROUTE[i][0]) * K, p[1] - ROUTE[i][1])), TOTAL = segLen.reduce((a, b) => a + b, 0);
export function routeAt(f) { let d = clamp(f) * TOTAL; for (let i = 0; i < segLen.length; i++) { if (d <= segLen[i]) { const u = d / segLen[i]; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], u), lerp(ROUTE[i][1], ROUTE[i + 1][1], u)]; } d -= segLen[i]; } return PARIS; }
export function fractionOf(lonlat) { let best = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const p = routeAt(k / 400), d = Math.hypot(p[0] - lonlat[0], p[1] - lonlat[1]); if (d < bd) { bd = d; best = k / 400; } } return best; }

// st: {route 0-1 drawn, dot 0-1 (position along route), dotA, rio 0-1, paris 0-1, rings 0-1, grid}
export function drawMap(V, t, st = {}) {
  X.save();
  // ocean graticule every 10 degrees, faint
  X.strokeStyle = 'rgba(179,219,255,.10)'; X.lineWidth = 1;
  for (let l = -80; l <= 40; l += 10) { X.beginPath(); X.moveTo(V.x(l), 0); X.lineTo(V.x(l), H); X.stroke(); }
  for (let b = -40; b <= 70; b += 10) { X.beginPath(); X.moveTo(0, V.y(b)); X.lineTo(W, V.y(b)); X.stroke(); }
  X.strokeStyle = 'rgba(179,219,255,.22)'; X.setLineDash([6, 8]); X.beginPath(); X.moveTo(0, V.y(0)); X.lineTo(W, V.y(0)); X.stroke(); X.setLineDash([]);   // the equator
  // land: very dark fill, echo coastline
  for (const poly of [...C, ...CARIB]) {
    X.beginPath(); poly.forEach(([l, b], i) => i ? X.lineTo(V.x(l), V.y(b)) : X.moveTo(V.x(l), V.y(b))); X.closePath();
    X.fillStyle = 'rgba(18,30,44,.95)'; X.fill(); X.strokeStyle = COL.echo; X.lineWidth = 1.6; X.shadowColor = COL.echo; X.shadowBlur = 6; X.stroke(); X.shadowBlur = 0;
  }
  X.fillStyle = 'rgba(179,219,255,.8)'; for (const [l, b] of ISLANDS) { X.beginPath(); X.arc(V.x(l), V.y(b), Math.max(1.5, V.s * .12), 0, TAU); X.fill(); }
  // airports as small squares; their reach as rings
  if ((st.rings ?? 0) > 0) for (let i = 0; i < AIRPORTS.length; i++) { const [l, b] = AIRPORTS[i], u = eo(seg(st.rings, i * .06, .6 + i * .06));
    if (u <= 0) continue; const r = 3.2 * V.s * u;
    X.strokeStyle = `rgba(179,219,255,${.75 * u})`; X.lineWidth = 1.5; X.setLineDash([5, 6]); X.beginPath(); X.ellipse(V.x(l), V.y(b), r * K, r, 0, 0, TAU); X.stroke(); X.setLineDash([]);
    X.fillStyle = `rgba(179,219,255,${.06 * u})`; X.fill();
    X.fillStyle = COL.t1; X.fillRect(V.x(l) - 4, V.y(b) - 4, 8, 8); }
  // route
  if ((st.route ?? 0) > 0) {
    X.strokeStyle = COL.warm; X.lineWidth = 2.5; X.setLineDash([10, 9]); X.lineDashOffset = -t * 45; X.beginPath();
    const n = 300; for (let k = 0; k <= n * st.route; k++) { const [l, b] = routeAt(k / n); k ? X.lineTo(V.x(l), V.y(b)) : X.moveTo(V.x(l), V.y(b)); } X.stroke(); X.setLineDash([]);
  }
  const city = (p, a) => { if (a <= 0) return; const x = V.x(p[0]), y = V.y(p[1]);
    X.fillStyle = COL.t1; X.beginPath(); X.arc(x, y, 6, 0, TAU); X.fill();
    if (a < 1) { X.strokeStyle = `rgba(238,242,246,${1 - a})`; X.lineWidth = 2; X.beginPath(); X.arc(x, y, 6 + 30 * a, 0, TAU); X.stroke(); } };   // a: seconds since the pulse / 0.8
  city(RIO, st.rio ?? 0); city(PARIS, st.paris ?? 0);
  // the flight: a warm dot with a soft halo and a short heading tick
  if ((st.dotA ?? 0) > 0) { const f = st.dot ?? 0, [l, b] = routeAt(f), [l2, b2] = routeAt(f + 0.01), x = V.x(l), y = V.y(b), a = Math.atan2(V.y(b2) - y, V.x(l2) - x);
    const g = X.createRadialGradient(x, y, 0, x, y, 34); g.addColorStop(0, `rgba(242,196,141,${.55 * st.dotA})`); g.addColorStop(1, 'rgba(242,196,141,0)'); X.fillStyle = g; X.fillRect(x - 34, y - 34, 68, 68);
    X.save(); X.translate(x, y); X.rotate(a); X.globalAlpha = st.dotA; X.fillStyle = COL.warm;
    X.beginPath(); X.moveTo(12, 0); X.lineTo(-8, -7); X.lineTo(-4, 0); X.lineTo(-8, 7); X.closePath(); X.fill(); X.restore(); }
  X.restore();
}
