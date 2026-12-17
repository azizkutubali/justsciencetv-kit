#!/usr/bin/env python3
"""Make a 1080x1920 cover from a caption-free frame, with a title of 3 WORDS MAX in the top part,
or (rule D5, 2026-12-17) a two-band hook cover: a problem label in a coloured box at the top
(3 words max) and the answer lower down (4 words max), words taken from the hook, not the title.

Usage:
  python tools/make_cover.py frame.png "ELEVATOR CABLE SNAPS?" cover.png [--font /path/to/Bold.ttf]
  Long-form thumbnail look: --stack --font C:/Windows/Fonts/arialbd.ttf --colors "#ffffff,#ffb000" --stroke black --stroke-width 14
  Two-band hook cover: python tools/make_cover.py frame.png "NO BRAKES?" cover.png --answer "THIS GRAVEL STOPS IT"
    (--answer-bottom sets where the answer ends; default 1440 keeps it out of the bottom 25%)
Tips: render the frame WITHOUT captions; keep the subject below y=520; use two lines (first word, then the rest).
"""
import argparse, sys
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("frame"); ap.add_argument("title"); ap.add_argument("out")
ap.add_argument("--font", default=None)
ap.add_argument("--top", type=int, default=70)
ap.add_argument("--colors", default="#12263a,#d62828")
ap.add_argument("--stack", action="store_true", help="one word per line, all the same size (long-form thumbnail look)")
ap.add_argument("--stroke", default="white", help="outline colour, e.g. black")
ap.add_argument("--stroke-width", type=int, default=12)
ap.add_argument("--answer", default=None, help="two-band cover: the answer, shown big and low (4 words max)")
ap.add_argument("--answer-bottom", type=int, default=1440)
ap.add_argument("--box", default="#ff6b1a", help="two-band cover: label box colour")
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

if a.answer:
    ans = a.answer.split()
    if len(ans) > 4:
        sys.exit(f"Answer has {len(ans)} words. Rule D5: 4 words maximum.")
    def size_for(t, start, width):
        size = start
        while size > 40 and d.textlength(t, font=ImageFont.truetype(font, size)) > width:
            size -= 4
        return size
    # top band: dark text on a rounded coloured box
    label = a.title.upper()
    f = ImageFont.truetype(font, size_for(label, 150, 820))
    b = d.textbbox((0, 0), label, font=f); w, h = b[2] - b[0], b[3] - b[1]
    x0, y0 = (1080 - w) / 2 - 40, a.top + 180
    d.rounded_rectangle((x0, y0, x0 + w + 80, y0 + h + 70), radius=28, fill=a.box)
    d.text((x0 + 40 - b[0], y0 + 35 - b[1]), label, font=f, fill="#140d05")
    # lower band: white then yellow, thick black outline, ending at --answer-bottom
    lines = [" ".join(ans[:2]), " ".join(ans[2:])] if len(ans) > 2 else [" ".join(ans)]
    sz = min(size_for(t, 200, 900) for t in lines)
    f = ImageFont.truetype(font, sz)
    boxes = [d.textbbox((0, 0), t, font=f) for t in lines]
    y = a.answer_bottom - sum(bb[3] - bb[1] for bb in boxes) - 20 * (len(lines) - 1)
    for i, (t, bb) in enumerate(zip(lines, boxes)):
        d.text(((1080 - d.textlength(t, font=f)) / 2, y - bb[1]), t, font=f,
               fill="#ffffff" if i == 0 and len(lines) > 1 else "#ffd23f", stroke_width=16, stroke_fill="black")
        y += (bb[3] - bb[1]) + 20
    im.save(a.out)
    print("Two-band cover saved:", a.out)
    sys.exit(0)
lines = words if a.stack else ([words[0], " ".join(words[1:])] if len(words) > 1 else words)
cols = a.colors.split(",")
y = a.top
def fit(t, start=230 if not a.stack else 300):
    size = start
    while size > 40 and d.textlength(t, font=ImageFont.truetype(font, size)) > 980:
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
