"""One still per narration beat of the rebuilt video (at 75% through), tiled into out/full_N.jpg."""
import json, os, subprocess
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__)); rem = os.path.join(here, "remotion")
beats = json.load(open(os.path.join(here, "timing.json"), encoding="utf-8"))["beats"]
shift = 39.75 - json.load(open(os.path.join(rem, "src", "opening.json")))["duration"]
frames = [int((b["start"] + ((beats[i + 1]["start"] if i + 1 < len(beats) else b["end"] + 6) - b["start"]) * 0.75 - shift) * 30) for i, b in enumerate(beats) if i >= 7]
open(os.path.join(rem, "stills_full.mjs"), "w").write("""import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=%s;
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Full',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) { try { await renderStill({serveUrl,composition,frame:frames[i],output:`out/full/s${String(i+7).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.25,puppeteerInstance:browser}); } catch (e) { console.log('BEAT', i+7, e.message.slice(0,200)); } }
await browser.close({silent:false});
""" % json.dumps(frames))
subprocess.run(["node", "stills_full.mjs"], cwd=rem, check=True)
d = os.path.join(rem, "out", "full"); files = sorted(os.listdir(d))
for page in range(0, len(files), 20):
    s = Image.new("RGB", (4 * 484, 5 * 294), "white"); g = ImageDraw.Draw(s)
    for k, f in enumerate(files[page:page + 20]):
        x, y = (k % 4) * 484, (k // 4) * 294
        s.paste(Image.open(os.path.join(d, f)), (x + 2, y + 22)); g.text((x + 6, y + 6), "beat " + f[1:-4], fill="black")
    s.save(os.path.join(here, "out", f"full_{page // 20 + 1}.jpg"), quality=85)
print("stills", len(files))
