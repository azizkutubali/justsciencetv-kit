# Two colourful cartoon thumbnails for AF447 (owner request 2026-12-16): C cockpit alarms, D black box on the seabed.
# Drawn in code with skia: bold outlines, cel shading, natural object colours. Run with: py -3.12 make_cartoon_thumbs.py
import math, os, random
import skia

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1280, 720
INK = (18, 14, 24)
FONT = skia.Typeface.MakeFromFile('C:/Windows/Fonts/ariblk.ttf')

def C(rgb, a=255): return skia.Color(rgb[0], rgb[1], rgb[2], a)
def fill(c, path, rgb, a=255, blur=0):
    p = skia.Paint(Color=C(rgb, a), AntiAlias=True)
    if blur: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    c.drawPath(path, p)
def line(c, path, width, rgb=INK, a=255):
    c.drawPath(path, skia.Paint(Color=C(rgb, a), AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=width, StrokeJoin=skia.Paint.kRound_Join, StrokeCap=skia.Paint.kRound_Cap))
def shape(c, path, rgb, width=9): fill(c, path, rgb); line(c, path, width)
def poly(pts, close=True):
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    if close: p.close()
    return p
def rrect(x, y, w, h, r): p = skia.Path(); p.addRoundRect(skia.Rect.MakeXYWH(x, y, w, h), r, r); return p
def circle(x, y, r): p = skia.Path(); p.addCircle(x, y, r); return p
def oval(x, y, rx, ry): p = skia.Path(); p.addOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry)); return p
def grad(c, y0, y1, cols, rect=(0, 0, W, H)):
    c.drawRect(skia.Rect.MakeXYWH(*rect), skia.Paint(Shader=skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [C(k) for k in cols])))
def glow(c, x, y, r, rgb, a=200):
    c.drawRect(skia.Rect.MakeXYWH(x - r, y - r, 2 * r, 2 * r), skia.Paint(Shader=skia.GradientShader.MakeRadial((x, y), r, [C(rgb, a), C(rgb, 0)])))
def text(c, s, x, y, size, rgb, outline=22, tilt=0.0):
    f = skia.Font(FONT, size); f.setEdging(skia.Font.Edging.kAntiAlias)
    c.save(); c.translate(x, y); c.rotate(tilt)
    c.drawString(s, 8, 10, f, skia.Paint(Color=C((0, 0, 0), 150), AntiAlias=True, Style=skia.Paint.kStrokeAndFill_Style, StrokeWidth=outline, StrokeJoin=skia.Paint.kRound_Join))
    c.drawString(s, 0, 0, f, skia.Paint(Color=C(INK), AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=outline, StrokeJoin=skia.Paint.kRound_Join))
    c.drawString(s, 0, 0, f, skia.Paint(Color=C(rgb), AntiAlias=True))
    c.restore()
def save(surface, name):
    surface.makeImageSnapshot().save(os.path.join(HERE, name), skia.kPNG)

# ---------------------------------------------------------------- C: cockpit, red alarms
def cockpit():
    s = skia.Surface(W, H); c = s.getCanvas(); random.seed(4)
    grad(c, 0, H, [(90, 16, 28), (40, 8, 24)])
    window = poly([(60, -20), (1220, -20), (1130, 360), (150, 360)])
    c.save(); c.clipPath(window, doAntiAlias=True)
    grad(c, 0, 360, [(22, 30, 90), (60, 96, 190)])
    for cx, cy, sc in [(220, 260, 1.2), (1040, 230, 1.4), (640, 330, .9)]:
        for dx, dy, r in [(0, 0, 80), (90, -35, 95), (190, 0, 75), (-85, 20, 60)]:
            fill(c, circle(cx + dx * sc - 60, cy + dy * sc, r * sc), (58, 62, 122))
    bolt = poly([(1010, 20), (940, 170), (1000, 170), (920, 330), (1090, 130), (1030, 130), (1100, 20)])
    shape(c, bolt, (255, 232, 90), 8)
    c.restore(); line(c, window, 18); line(c, poly([(640, -20), (640, 360)], False), 26)
    panel = poly([(-20, 330), (1300, 330), (1300, 740), (-20, 740)])
    shape(c, panel, (70, 78, 104), 12)
    fill(c, poly([(-20, 330), (1300, 330), (1300, 372), (-20, 372)]), (112, 122, 156))
    for x, roll in [(110, -24), (810, 19)]:   # two attitude screens
        screen = rrect(x, 410, 360, 250, 26)
        shape(c, screen, (20, 22, 34), 12)
        c.save(); c.clipPath(rrect(x + 16, 426, 328, 218, 14), doAntiAlias=True)
        c.translate(x + 180, 535); c.rotate(roll)
        fill(c, poly([(-300, -300), (300, -300), (300, 40), (-300, 40)]), (64, 164, 246))
        fill(c, poly([(-300, 40), (300, 40), (300, 300), (-300, 300)]), (176, 106, 48))
        line(c, poly([(-300, 40), (300, 40)], False), 8, (255, 255, 255))
        c.restore()
        line(c, poly([(x + 80, 535), (x + 140, 535), (x + 180, 565), (x + 220, 535), (x + 280, 535)], False), 14, (255, 220, 40))
    for x in (545, 650, 755):   # alarm lamps
        glow(c, x - 0, 440, 130, (255, 60, 40), 210)
        shape(c, circle(x, 440, 42), (255, 66, 48), 10)
        fill(c, oval(x - 13, 425, 15, 10), (255, 208, 196))
    for i in range(5):
        for j in range(3):
            shape(c, rrect(520 + i * 50, 525 + j * 46, 36, 30, 7), [(236, 240, 250), (90, 214, 150), (255, 190, 60)][(i + j) % 3], 6)
    for x, d in [(330, -1), (950, 1)]:   # two cartoon pilots seen from behind, hands up to their sticks
        seat = rrect(x - 120, 610, 240, 160, 50); shape(c, seat, (38, 44, 66), 11)
        shape(c, circle(x, 590, 74), (240, 190, 150), 11)
        fill(c, poly([(x - 72, 572), (x - 40, 520), (x + 30, 514), (x + 72, 560), (x + 40, 552), (x - 20, 548)]), (60, 38, 30))
        band = skia.Path(); band.addArc(skia.Rect.MakeXYWH(x - 82, 500, 164, 170), 190, 160); line(c, band, 20)
        shape(c, rrect(x - 98, 560, 36, 66, 16), (60, 66, 84), 9); shape(c, rrect(x + 62, 560, 36, 66, 16), (60, 66, 84), 9)
    for x in (250, 1030): glow(c, x, 80, 320, (255, 40, 30), 90)
    text(c, '54-SECOND', 38, 132, 128, (255, 255, 255), tilt=-2)
    text(c, 'ALARM', 38, 272, 146, (255, 214, 46), tilt=-2)
    save(s, 'thumbnail_C_cockpit_alarm.png')

# ---------------------------------------------------------------- D: the black box on the seabed
def blackbox():
    s = skia.Surface(W, H); c = s.getCanvas(); random.seed(9)
    grad(c, 0, H, [(20, 156, 196), (8, 62, 128), (6, 20, 62)])
    for x, w in [(150, 90), (420, 150), (960, 120)]:   # light from above
        fill(c, poly([(x, -20), (x + w, -20), (x + w + 190, 620), (x - 80, 620)]), (170, 240, 255), 30, 18)
    for base, col, amp, ph in [(500, (16, 66, 118), 150, .5), (590, (12, 44, 92), 100, 2.2)]:   # sea-floor ridges
        p = skia.Path(); p.moveTo(-20, H + 20)
        for x in range(-20, W + 60, 40): p.lineTo(x, base - amp * abs(math.sin(x * .0058 + ph)))
        p.lineTo(W + 20, H + 20); p.close(); shape(c, p, col, 7)
    floor = skia.Path(); floor.moveTo(-20, 620); floor.cubicTo(300, 560, 560, 680, 860, 620); floor.cubicTo(1060, 580, 1180, 630, 1300, 610); floor.lineTo(1300, 740); floor.lineTo(-20, 740); floor.close()
    shape(c, floor, (206, 164, 104), 10)
    for x, y, r in [(90, 660, 46), (1180, 668, 60), (1090, 694, 30), (200, 698, 26), (520, 700, 18)]:
        shape(c, oval(x, y, r, r * .66), (104, 96, 110), 8); fill(c, oval(x - r * .25, y - r * .24, r * .4, r * .2), (150, 140, 152))
    glow(c, 790, 470, 420, (255, 244, 170), 150)
    c.save(); c.translate(790, 480); c.rotate(-9)
    shape(c, rrect(-270, 62, 500, 70, 20), (232, 96, 20), 12)                 # base plate
    body = rrect(-250, -74, 330, 150, 26); shape(c, body, (255, 128, 24), 13)
    cyl = oval(130, -8, 126, 132); shape(c, cyl, (255, 128, 24), 13)
    fill(c, oval(130, -48, 92, 54), (255, 168, 70)); line(c, oval(130, -8, 70, 74), 10, (190, 74, 12))
    for x in (-205, -105, -5):
        shape(c, poly([(x, -74), (x + 52, -74), (x + 22, 76), (x - 30, 76)]), (246, 248, 252), 8)
    fill(c, rrect(-232, -62, 290, 22, 11), (255, 196, 120), 190)
    for x in (-236, 180): shape(c, circle(x, 98, 15), (78, 60, 56), 6)
    c.restore()
    fill(c, oval(760, 636, 300, 26), (90, 62, 46), 110, 8)
    for x, y, r in [(520, 380, 22), (485, 320, 13), (545, 270, 17), (1090, 330, 20), (1130, 270, 11), (1070, 215, 15), (1205, 410, 9)]:
        c.drawCircle(x, y, r, skia.Paint(Color=C((214, 248, 255)), AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=5))
        fill(c, circle(x - r * .3, y - r * .3, r * .2), (255, 255, 255))
    text(c, 'TWO YEARS', 40, 140, 136, (255, 255, 255), tilt=-2)
    text(c, 'LOST', 40, 296, 162, (255, 214, 46), tilt=-2)
    save(s, 'thumbnail_D_black_box.png')

cockpit(); blackbox()
from PIL import Image
m = Image.new('RGB', (660, 190), (32, 32, 32))
for i, n in enumerate(['thumbnail_C_cockpit_alarm.png', 'thumbnail_D_black_box.png']):
    m.paste(Image.open(os.path.join(HERE, n)).convert('RGB').resize((320, 180), Image.LANCZOS), (5 + i * 330, 5))
m.save(os.path.join(HERE, 'stills', 'mobile_cd.png'))
print('ok')
