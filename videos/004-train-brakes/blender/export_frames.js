// Exports the per-frame timeline from the compiled state.ts so Blender can draw the same video.
const path = require("path");
const S = require("./tmp/state.js");
const [, , startS, durS, outFile] = process.argv;
const f0 = Math.round(parseFloat(startS) * S.FPS), n = Math.round(parseFloat(durS) * S.FPS);
const KS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const frames = [];
for (let i = 0; i < n; i++) {
  const t = (f0 + i) / S.FPS;
  const cam = S.camAt(t);
  frames.push({
    f: i, t, cam: { pos: cam.pos, look: cam.look, fov: cam.fov },
    s: S.distAt(t), gap: S.splitGap(t), tb: S.hoseBreak(t), focus: S.focusAt(t),
    cars: KS.map((k) => S.carState(k, t)), loco: S.carState(0, t).A,
  });
}
require("fs").writeFileSync(outFile, JSON.stringify({ start: f0, frames }));
console.log("frames", frames.length, "from", f0);
