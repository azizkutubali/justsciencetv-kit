"""One still per picture moment (at 65% through), tiled into out/preview_N.jpg."""
import json, os, subprocess
here = os.path.dirname(os.path.abspath(__file__)); rem = os.path.join(here, "remotion")
beats = json.load(open(os.path.join(here, "timing.json"), encoding="utf-8"))["beats"]
starts = [0] + [b["start"] - 0.12 for b in beats[1:]]
ends = starts[1:] + [beats[-1]["end"] + 1.2]
frames = [int((a + (b - a) * 0.65) * 30) for a, b in zip(starts, ends)]
open(os.path.join(rem, "stills.mjs"), "w").write("""import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=%s;
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Video',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) await renderStill({serveUrl,composition,frame:frames[i],output:`out/stills/s${String(i).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.25,puppeteerInstance:browser});
await browser.close({silent:false});
""" % json.dumps(frames))
subprocess.run(["node", "stills.mjs"], cwd=rem, check=True)
from PIL import Image, ImageDraw
d = os.path.join(rem, "out", "stills"); files = sorted(os.listdir(d))
for page in range(0, len(files), 20):
    s = Image.new("RGB", (4 * 484, 5 * 294), "white"); g = ImageDraw.Draw(s)
    for k, f in enumerate(files[page:page + 20]):
        x, y = (k % 4) * 484, (k // 4) * 294
        s.paste(Image.open(os.path.join(d, f)), (x + 2, y + 22)); g.text((x + 6, y + 6), f"shot {page + k}", fill="black")
    s.save(os.path.join(here, "out", f"preview_{page // 20 + 1}.jpg"), quality=85)
print("stills", len(files))
