// Render one still per scene (at 70% of each scene). Usage: node stills.mjs [fraction]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const frac = parseFloat(process.argv[2] || "0.7");
const spec = JSON.parse(fs.readFileSync("src/scenes.json", "utf8"));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER || undefined;
const composition = await selectComposition({ serveUrl, id: "Video", browserExecutable });
fs.mkdirSync("out/stills", { recursive: true });
for (const s of spec.scenes) {
  const frame = Math.round((s.start + s.duration * frac) * 30);
  const output = `out/stills/${s.id}_${Math.round(frac * 100)}.png`;
  await renderStill({ serveUrl, composition, frame, output, scale: 0.5, browserExecutable });
  console.log(output);
}
