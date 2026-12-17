# Thumbnail for AF447: a clean (caption-free) storm frame from the film, brightened, with a 3-word headline (D5, J4).
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
H = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(H, 'stills', 'th_15.8.jpg')).convert('RGB').crop((300, 140, 1800, 984)).resize((1280, 720), Image.LANCZOS)
im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.35)).enhance(1.18)
shade = Image.new('L', (1280, 720), 0); d = ImageDraw.Draw(shade)
for y in range(330): d.line([(0, y), (1280, y)], fill=int(215 * (1 - y / 330)))
im.paste(Image.new('RGB', (1280, 720), (0, 4, 12)), (0, 0), shade)
f = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 128)
def text(xy, s, col):
    glow = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); ImageDraw.Draw(glow).text(xy, s, font=f, fill=(0, 0, 0, 255), stroke_width=10, stroke_fill=(0, 0, 0, 255))
    im.paste(glow.filter(ImageFilter.GaussianBlur(9)), (0, 0), glow.filter(ImageFilter.GaussianBlur(9)))
    ImageDraw.Draw(im).text(xy, s, font=f, fill=col, stroke_width=3, stroke_fill=(0, 6, 16))
text((48, 6), 'NOTHING WAS', (255, 255, 255))
text((48, 140), 'BROKEN', (255, 176, 74))
im.save(os.path.join(H, 'thumbnail_1280x720.png'))
im.resize((320, 180), Image.LANCZOS).save(os.path.join(H, 'stills', 'mobile_check.png'))
print('ok')
