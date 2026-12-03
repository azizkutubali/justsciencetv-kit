#!/usr/bin/env python3
"""Make a 1080x1920 cover from a caption-free frame, with a title of 3 WORDS MAX in the top part.

Usage:
  python tools/make_cover.py frame.png "ELEVATOR CABLE SNAPS?" cover.png [--font /path/to/Bold.ttf]
Tips: render the frame WITHOUT captions; keep the subject below y=520; use two lines (first word, then the rest).
"""
import argparse, sys
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("frame"); ap.add_argument("title"); ap.add_argument("out")
ap.add_argument("--font", default=None)
ap.add_argument("--top", type=int, default=70)
ap.add_argument("--colors", default="#12263a,#d62828")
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
lines = [words[0], " ".join(words[1:])] if len(words) > 1 else words
cols = a.colors.split(",")
y = a.top
for i, t in enumerate(lines):
    size = 230
    while size > 40 and d.textlength(t, font=ImageFont.truetype(font, size)) > 980:
        size -= 4
    f = ImageFont.truetype(font, size); w = d.textlength(t, font=f); b = d.textbbox((0, 0), t, font=f)
    d.text(((1080 - w) / 2, y - b[1]), t, font=f, fill=cols[min(i, len(cols) - 1)], stroke_width=12, stroke_fill="white")
    y += (b[3] - b[1]) + 50
im.save(a.out)
print("Cover saved:", a.out, "(text ends at y =", y, ")")
