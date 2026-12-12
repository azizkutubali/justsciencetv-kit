"""Remove the corner mark: it is white blended at a fixed place, so solve pixel = a*255 + (1-a)*original for original."""
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter
X, Y, R = 1248, 640, 40
files = sorted(glob.glob("frames/flow/shot_*.png"))
crops = [np.asarray(Image.open(f).convert("RGB").crop((X - R, Y - R, X + R, Y + R)), np.float32) for f in files]
# learn the mark's opacity from pictures whose corner is one flat colour around it
yy, xx = np.mgrid[-R:R, -R:R]
ring = (np.abs(xx) + np.abs(yy) > 36)
alphas = []
for c in crops:
    if c[ring].std(axis=0).max() < 3:
        b = np.median(c[ring], axis=0)
        alphas.append(np.mean((c - b) / (255 - b), axis=2))
a = np.clip(np.median(np.stack(alphas), axis=0), 0, 0.9)
a[(a < 0.015) | ring] = 0
print("flat samples", len(alphas), "peak opacity", round(float(a.max()), 3), "pixels", int((a > 0).sum()))
# soft edge band of the mark, where rounding leaves a faint outline
m = Image.fromarray(((a > 0) * 255).astype(np.uint8))
edge = (np.asarray(m.filter(ImageFilter.MaxFilter(5))) > 0) & ~(np.asarray(m.filter(ImageFilter.MinFilter(5))) > 0)
os.makedirs("frames/clean", exist_ok=True)
for f, c in zip(files, crops):
    o = np.clip((c - a[..., None] * 255) / (1 - a[..., None]), 0, 255).astype(np.uint8)
    med = np.asarray(Image.fromarray(o).filter(ImageFilter.MedianFilter(3)))
    o[edge] = med[edge]
    im = Image.open(f).convert("RGB")
    im.paste(Image.fromarray(o), (X - R, Y - R))
    im.save("frames/clean/" + os.path.basename(f))
s = Image.new("RGB", (6 * 320, 3 * 320), "white")
for k, n in enumerate([1, 8, 14, 20, 45, 69, 0, 3, 23, 34, 50, 56, 66, 75, 79, 81, 85, 86]):
    s.paste(Image.open(f"frames/clean/shot_{n:02d}.png").crop((X - R, Y - R, X + R, Y + R)).resize((320, 320), Image.NEAREST), ((k % 6) * 320, (k // 6) * 320))
s.save("out/corner_clean.jpg", quality=92)
