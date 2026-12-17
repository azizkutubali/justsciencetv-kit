# Headlines over the Blender renders (3 words each, none repeating "Why a Working Plane Fell").
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); W, HT = 1280, 720
F = lambda s: ImageFont.truetype('C:/Windows/Fonts/impact.ttf', s)
def base(name):
    im = Image.open(os.path.join(H, 'stills', name)).convert('RGB').resize((W, HT), Image.LANCZOS)
    return ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.15)).enhance(1.18)
def shade(im, y0, strength=200):
    m = Image.new('L', (W, HT), 0); d = ImageDraw.Draw(m)
    for y in range(y0, HT): d.line([(0, y), (W, y)], fill=int(strength * (y - y0) / (HT - y0)))
    im.paste((0, 2, 8), (0, 0), m)
def text(im, xy, s, size, col):
    g = Image.new('RGBA', (W, HT), (0, 0, 0, 0)); ImageDraw.Draw(g).text((xy[0] + 6, xy[1] + 8), s, font=F(size), fill=(0, 0, 0, 255), stroke_width=12, stroke_fill=(0, 0, 0, 255))
    g = g.filter(ImageFilter.GaussianBlur(7)); im.paste(g, (0, 0), g)
    ImageDraw.Draw(im).text(xy, s, font=F(size), fill=col, stroke_width=7, stroke_fill=(8, 6, 14))

e = base('r_dusk.png'); shade(e, 390)
text(e, (40, 388), 'NOTHING WAS', 130, (255, 255, 255)); text(e, (40, 532), 'BROKEN', 170, (255, 214, 30))
e.save(os.path.join(H, 'thumbnail_E_dusk.png'))

f = base('r_night.png'); shade(f, 380)
d = ImageDraw.Draw(f)
pts = [(1040, 350), (1140, 350), (1140, 540), (1200, 540), (1090, 690), (980, 540), (1040, 540)]
d.polygon(pts, fill=(255, 48, 40)); d.line(pts + [pts[0]], fill=(255, 255, 255), width=8, joint='curve')
text(f, (40, 388), 'NOSE UP,', 140, (255, 255, 255)); text(f, (40, 535), 'FALLING', 170, (255, 58, 48))
f.save(os.path.join(H, 'thumbnail_F_night.png'))
m = Image.new('RGB', (660, 190), (32, 32, 32))
for i, im in enumerate((e, f)): m.paste(im.resize((320, 180), Image.LANCZOS), (5 + i * 330, 5))
m.save(os.path.join(H, 'stills', 'mobile_ef.png'))
print('ok')
