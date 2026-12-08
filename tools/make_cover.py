#!/usr/bin/env python3
"""Make a 1080x1920 cover from a caption-free frame, with a title of 3 WORDS MAX in the top part.

Usage:
  python tools/make_cover.py frame.png "ELEVATOR CABLE SNAPS?" cover.png [--font /path/to/Bold.ttf]
  Long-form thumbnail look: --stack --font C:/Windows/Fonts/arialbd.ttf --colors "#ffffff,#ffb000" --stroke black --stroke-width 14
Tips: render the frame WITHOUT captions; keep the subject below y=520; use two lines (first word, then the rest).
"""
import argparse, sys
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("frame"); ap.add_argument("title"); ap.add_argument("out")
ap.add_argument("--font", default=None)
ap.add_argument("--top", type=int, default=70)
ap.add_argument("--max-width", type=int, default=980, help="widest a title line may be; lower = smaller text")
ap.add_argument("--colors", default="#12263a,#d62828")
ap.add_argument("--stack", action="store_true", help="one word per line, all the same size (long-form thumbnail look)")
ap.add_argument("--stroke", default="white", help="outline colour, e.g. black")
ap.add_argument("--stroke-width", type=int, default=12)
a = ap.parse_args()

words = a.title.split()
if len(words) > 3:
    sys.exit(f"Cover title has {len(words)} words. Rule: 3 words maximum.")
font = a.font
if not font:
    import subprocess
    font = subprocess.run(["fc-match", "-f", "%{file}", "sans:weight=900"], capture_output=True, text=True).stdout
im = Image.open(a.frame).convert("RGB").resize((1080, 1920))
d = ImageDraw.Draw(im)
lines = words if a.stack else ([words[0], " ".join(words[1:])] if len(words) > 1 else words)
cols = a.colors.split(",")
y = a.top
def fit(t, start=230 if not a.stack else 300):
    size = start
    while size > 40 and d.textlength(t, font=ImageFont.truetype(font, size)) > a.max_width:
        size -= 4
    return size
same = min(fit(t) for t in lines) if a.stack else None
for i, t in enumerate(lines):
    size = same or fit(t)
    f = ImageFont.truetype(font, size); w = d.textlength(t, font=f); b = d.textbbox((0, 0), t, font=f)
    d.text(((1080 - w) / 2, y - b[1]), t, font=f, fill=cols[min(i, len(cols) - 1)], stroke_width=a.stroke_width, stroke_fill=a.stroke)
    y += (b[3] - b[1]) + (20 if a.stack else 50)
im.save(a.out)
print("Cover saved:", a.out, "(text ends at y =", y, ")")
