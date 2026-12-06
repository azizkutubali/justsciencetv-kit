#!/usr/bin/env python3
"""Make a 1280x720 long-form thumbnail (rule H3): 3 WORDS MAX, big text on the left, subject on the right.

Usage:
  python tools/make_thumbnail.py frame.png "TOO DEEP?" thumbnail.png [--font C:/Windows/Fonts/arialbd.ttf]
Tips: render a caption-free 1920x1080 frame with the subject on the right half. Keep the bottom-right corner
clear (YouTube puts the video length there).
"""
import argparse, os, sys
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("frame"); ap.add_argument("title"); ap.add_argument("out")
ap.add_argument("--font", default=None)
ap.add_argument("--colors", default="#ffffff,#ffb000")
ap.add_argument("--maxw", type=float, default=0.55, help="max text width as a fraction of 1280 (lower = smaller text)")
a = ap.parse_args()

words = a.title.split()
if len(words) > 3:
    sys.exit(f"Thumbnail title has {len(words)} words. Rule: 3 words maximum.")
font = a.font
if not font:
    for c in ["C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/impact.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(c):
            font = c; break
if not font:
    sys.exit("No bold font found; pass --font.")
W, H = 1280, 720
im = Image.open(a.frame).convert("RGB").resize((W, H))
d = ImageDraw.Draw(im)
cols = a.colors.split(",")
maxw = int(W * a.maxw)
sizes = []
for t in words:
    size = 200
    while size > 40 and d.textlength(t, font=ImageFont.truetype(font, size)) > maxw:
        size -= 4
    sizes.append(size)
size = min(sizes)
f = ImageFont.truetype(font, size)
boxes = [d.textbbox((0, 0), t, font=f) for t in words]
total = sum(b[3] - b[1] for b in boxes) + 20 * (len(words) - 1)
y = (H - total) / 2
for i, (t, b) in enumerate(zip(words, boxes)):
    d.text((60, y - b[1]), t, font=f, fill=cols[min(i, len(cols) - 1)], stroke_width=10, stroke_fill="black")
    y += (b[3] - b[1]) + 20
im.save(a.out)
print("Thumbnail saved:", a.out)
