"""Render one still per shot (at 65% through it) plus the cover, then tile them into out/contact_N.jpg."""
import json, os, re, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
rem = os.path.join(here, "remotion")
d = json.load(open(os.path.join(here, "audio", "scenes_timed.json"), encoding="utf-8"))
clean = lambda w: re.sub(r"[^\w']", "", w.lower())
starts = []
for s in d["scenes"]:
    i, caps = 0, s["captions"]
    for sh in s["shots"]:
        while clean(caps[i]["word"]) != clean(sh["on"]):
            i += 1
        if sh.get("cut", True):
            starts.append(caps[i]["start"])
starts[0] = 0.0
ends = starts[1:] + [d["scenes"][-1]["end"]]
frames = [5] + [15 + int((a + (b - a) * 0.72) * 30) for a, b in zip(starts, ends)]
js = os.path.join(rem, "stills.mjs")
open(js, "w").write("""import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=%s;
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Video',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) await renderStill({serveUrl,composition,frame:frames[i],output:`out/stills/s${String(i).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.3,puppeteerInstance:browser});
await browser.close({silent:false});
console.log('rendered',frames.length);
""" % json.dumps(frames))
subprocess.run(["node", "stills.mjs"], cwd=rem, check=True)
from PIL import Image, ImageDraw
files = sorted(os.listdir(os.path.join(rem, "out", "stills")))
os.makedirs(os.path.join(here, "out"), exist_ok=True)
for page in range(0, len(files), 16):
    sheet = Image.new("RGB", (8 * 328, 2 * 600), "white")
    for k, f in enumerate(files[page:page + 16]):
        x, y = (k % 8) * 328, (k // 8) * 600
        sheet.paste(Image.open(os.path.join(rem, "out", "stills", f)), (x + 2, y + 22))
        ImageDraw.Draw(sheet).text((x + 8, y + 6), "cover" if page + k == 0 else f"shot {page + k}", fill="black")
    sheet.save(os.path.join(here, "out", f"contact_{page // 16 + 1}.jpg"), quality=88)
print(sorted(os.listdir(os.path.join(here, "out"))))
