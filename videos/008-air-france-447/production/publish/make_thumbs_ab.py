# Two thumbnail options for AF447, from caption-free film frames. 3 words each (D5); none repeats the recommended title.
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); W, HT = 1280, 720
F = lambda s: ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', s)
def base(name, box, bright, contrast):
    im = Image.open(os.path.join(H, 'stills', name)).convert('RGB').crop(box).resize((W, HT), Image.LANCZOS)
    return ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(bright)).enhance(contrast)
def text(im, xy, s, size, col):
    g = Image.new('RGBA', (W, HT), (0, 0, 0, 0)); ImageDraw.Draw(g).text(xy, s, font=F(size), fill=(0, 0, 0, 255), stroke_width=14, stroke_fill=(0, 0, 0, 255))
    g = g.filter(ImageFilter.GaussianBlur(10)); im.paste(g, (0, 0), g)
    ImageDraw.Draw(im).text(xy, s, font=F(size), fill=col, stroke_width=4, stroke_fill=(0, 6, 16))
def arrow(im, a, b, col, w, head):
    d = ImageDraw.Draw(im); ang = math.atan2(b[1] - a[1], b[0] - a[0])
    tip = lambda r, off: (b[0] - r * math.cos(ang + off), b[1] - r * math.sin(ang + off))
    for c, grow in (((0, 6, 16), 12), (col, 0)):
        d.line([a, tip(head * .7, 0)], fill=c, width=w + grow)
        d.polygon([(b[0] + grow * math.cos(ang), b[1] + grow * math.sin(ang)), tip(head + grow, .55), tip(head + grow, -.55)], fill=c)

# A: the iced speed tube
box = (520, 225, 1560, 810)
a = base('th2_6.2.jpg', box, 1.12, 1.25)
k = W / (box[2] - box[0]); cx, cy = int((1070 - box[0]) * k), int((515 - box[1]) * k)
ring = Image.new('RGBA', (W, HT), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse([cx - 265, cy - 165, cx + 265, cy + 165], outline=(255, 72, 56, 255), width=16); a.paste(ring, (0, 0), ring)
text(a, (52, 10), 'ONE FROZEN', 132, (255, 255, 255)); text(a, (52, 540), 'TUBE', 150, (255, 176, 74))
a.save(os.path.join(H, 'thumbnail_A_frozen_tube.png'))

# B: nose pointed up while the plane drops
box = (500, 265, 1480, 816)
b = base('th2_341.4.jpg', box, 1.6, 1.2)
arrow(b, (1075, 300), (1075, 690), (255, 72, 56), 56, 130)
text(b, (48, 385), 'NOSE UP,', 138, (255, 255, 255)); text(b, (48, 535), 'FALLING', 150, (255, 90, 70))
b.save(os.path.join(H, 'thumbnail_B_nose_up.png'))
m = Image.new('RGB', (660, 190), (32, 32, 32))
for i, im in enumerate((a, b)): m.paste(im.resize((320, 180), Image.LANCZOS), (5 + i * 330, 5))
m.save(os.path.join(H, 'stills', 'mobile_ab.png'))
print('ok')
