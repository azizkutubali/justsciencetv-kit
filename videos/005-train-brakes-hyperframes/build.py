"""Generator for the HyperFrames train-brakes Short (005).
Reads 004's timing data (read-only), writes train-brakes-short/{index.html, compositions/*, assets/*}.
Run: python build.py
"""
import json, re, random, shutil, html
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
SRC = ROOT / "videos" / "004-train-brakes" / "audio"
OUT = HERE / "train-brakes-short"
D = json.loads((SRC / "scenes_timed.json").read_text(encoding="utf-8"))
SC = D["scenes"]
TOTAL = 138.7
W, H = 1080, 1920

# ---- palette (plum night sky, cyan air, coral brakes, lime go) ----
AIR, DIM, CORAL, LIME, AMBER = "#3be8ff", "#3b4766", "#ff4d5e", "#b8ff3a", "#ffb02e"
BODY = ["#4b3fb8", "#a33a7a", "#1f7c8a", "#b0642c", "#6a45c9"]
INK = "#140b2e"


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def L(si, word, nth=1, off=0.0):
    """local time (s from scene slot start) of the nth spoken `word` in scene si"""
    n = 0
    for c in SC[si]["captions"]:
        if norm(c["word"]) == norm(word):
            n += 1
            if n == nth:
                return round(c["start"] - slot_start(si) + off, 3)
    raise KeyError((si, word, nth))


def slot_start(si):
    return 0.0 if si == 0 else SC[si]["start"]


def slot_end(si):
    return TOTAL if si == len(SC) - 1 else SC[si + 1]["start"]


# ------------------------------------------------------------------ world SVG
def car(k):
    x0 = 200 + 2400 * k
    col = BODY[(k + 2) % 5]
    s = [f'<g id="§car{k}">']
    s.append(f'<rect x="{x0}" y="480" width="2000" height="360" rx="22" fill="{col}"/>')
    for i in range(1, 8):
        s.append(f'<rect x="{x0+i*250-3}" y="500" width="6" height="320" fill="#00000030"/>')
    s.append(f'<rect x="{x0}" y="690" width="2000" height="28" fill="#ffffff26"/>')
    s.append(f'<rect x="{x0-10}" y="466" width="2020" height="26" rx="10" fill="#00000050"/>')
    s.append(f'<rect x="{x0+880}" y="530" width="240" height="300" rx="10" fill="#00000030"/>')
    s.append(f'<rect x="{x0+40}" y="840" width="1920" height="44" fill="#1d1530"/>')
    s.append(f'<circle id="§lamp{k}" cx="{x0+1000}" cy="415" r="30" fill="{LIME}" stroke="#fff" stroke-width="6"/>')
    for cx in (240, 440, 1700, 1900):
        s.append(f'<circle cx="{x0+cx}" cy="960" r="90" fill="#2a2540" stroke="#cfc9e6" stroke-width="8"/>'
                 f'<circle cx="{x0+cx}" cy="960" r="26" fill="#cfc9e6"/>'
                 f'<rect x="{x0+cx-4}" y="880" width="8" height="160" fill="#cfc9e6" opacity=".5"/>')
    s.append(f'<circle id="§glow{k}" cx="{x0+440}" cy="960" r="98" fill="none" stroke="{CORAL}" stroke-width="12" opacity="0"/>')
    # air line
    s.append(f'<line class="§air" x1="{x0}" y1="905" x2="{x0+2000}" y2="905" stroke="{AIR}" stroke-width="22" stroke-linecap="round"/>')
    s.append(f'<line class="§air" x1="{x0+950}" y1="905" x2="{x0+950}" y2="945" stroke="{AIR}" stroke-width="16"/>')
    s.append(f'<path id="§sl{k}" class="§air" d="M{x0+720} 905 V950" stroke="{AIR}" stroke-width="16" fill="none" opacity="0"/>')
    # valve
    s.append('<g class="§auto">')
    s.append(f'<rect x="{x0+880}" y="945" width="140" height="92" rx="12" fill="#2a2150" stroke="{LIME}" stroke-width="6" id="§vb{k}"/>')
    s.append(f'<rect x="{x0+890}" y="955" width="54" height="72" fill="{AIR}" opacity=".55"/>')
    s.append(f'<rect x="{x0+956}" y="955" width="54" height="72" fill="{AMBER}" opacity=".7"/>')
    s.append(f'<rect id="§dia{k}" x="{x0+946}" y="950" width="8" height="82" rx="3" fill="#fff"/>')
    # tank lines + tank
    s.append(f'<path d="M{x0+1020} 985 H{x0+1120}" stroke="{AMBER}" stroke-width="14" fill="none"/>')
    s.append(f'<path d="M{x0+880} 985 H{x0+800}" stroke="{AMBER}" stroke-width="14" fill="none"/>')
    s.append(f'<clipPath id="§tc{k}"><rect x="{x0+1120}" y="945" width="440" height="95" rx="46"/></clipPath>')
    s.append(f'<rect x="{x0+1120}" y="945" width="440" height="95" rx="46" fill="#1a1430"/>')
    s.append(f'<rect id="§tf{k}" x="{x0+1120}" y="945" width="440" height="95" fill="{AMBER}" clip-path="url(#§tc{k})"/>')
    s.append(f'<rect x="{x0+1120}" y="945" width="440" height="95" rx="46" fill="none" stroke="#cfc9e6" stroke-width="6"/>')
    s.append('</g>')
    # flow dashes tank->cylinder
    s.append(f'<path id="§fl{k}" d="M{x0+1120} 985 H{x0+800}" stroke="#fff" stroke-width="8" stroke-dasharray="16 14" fill="none" opacity="0"/>')
    # cylinder + brake rod/shoe
    s.append(f'<g id="§brk{k}"><rect x="{x0+545}" y="978" width="150" height="14" fill="#cfc9e6"/>'
             f'<rect x="{x0+532}" y="945" width="22" height="80" rx="6" fill="#e0a15a"/></g>')
    s.append(f'<rect x="{x0+640}" y="950" width="160" height="70" rx="8" fill="#2a2150" stroke="#cfc9e6" stroke-width="6"/>')
    s.append(f'<rect x="{x0+700}" y="962" width="14" height="46" fill="#cfc9e6"/>')
    s.append('</g>')
    return "\n".join(s), x0


def hose(j):
    x1 = 2200 + 2400 * j
    left = (f'<g id="§hl{j}"><path class="§air" d="M0 0 Q100 110 200 95" stroke="{AIR}" stroke-width="22" '
            f'fill="none" stroke-linecap="round"/></g>')
    right = (f'<g id="§hr{j}"><path class="§air" d="M0 0 Q-100 110 -200 95" stroke="{AIR}" stroke-width="22" '
             f'fill="none" stroke-linecap="round"/></g>')
    link = f'<rect x="{x1-6}" y="845" width="412" height="16" fill="#8f86b5"/>'
    return (link, f'<g transform="translate({x1} 905)">{left}</g>', f'<g transform="translate({x1+400} 905)">{right}</g>')


def loco():
    s = ['<g id="§loco">']
    s.append(f'<polygon points="-9000,880 -8800,420 -5000,380 -5000,880" fill="#d0452f"/>')
    s.append(f'<rect x="-8800" y="300" width="1200" height="150" rx="20" fill="#8c2a1d"/>')
    s.append(f'<rect x="-8700" y="330" width="260" height="90" rx="10" fill="#ffe9a8"/>')
    s.append(f'<rect x="-8300" y="330" width="260" height="90" rx="10" fill="#ffe9a8"/>')
    s.append(f'<rect x="-9000" y="700" width="4000" height="30" fill="{AMBER}"/>')
    s.append(f'<circle cx="-8960" cy="640" r="60" fill="#fff6c8"/><circle cx="-8960" cy="640" r="30" fill="#fff"/>')
    s.append(f'<circle id="§lampL" cx="-7000" cy="260" r="30" fill="{LIME}" stroke="#fff" stroke-width="6"/>')
    s.append(f'<rect x="-8960" y="840" width="3920" height="44" fill="#1d1530"/>')
    for cx in (-8600, -8400, -8200, -5700, -5500, -5300):
        s.append(f'<circle cx="{cx}" cy="960" r="90" fill="#2a2540" stroke="#cfc9e6" stroke-width="8"/><circle cx="{cx}" cy="960" r="26" fill="#cfc9e6"/>')
    s.append('</g>')
    return "\n".join(s)


def world():
    rnd = random.Random(7)
    s = ['<g id="§cam">']
    s.append('<rect x="-14000" y="-7000" width="28000" height="8100" fill="url(#§sky)"/>')
    for _ in range(26):
        cx, cy, rw = rnd.randint(-12000, 12000), rnd.randint(-2600, 300), rnd.choice([260, 340, 420])
        s.append(f'<g opacity=".92"><ellipse cx="{cx}" cy="{cy}" rx="{rw}" ry="{rw//4}" fill="#fff"/><ellipse cx="{cx+rw//3}" cy="{cy-rw//6}" rx="{rw//2}" ry="{rw//4}" fill="#fff"/></g>')
    s.append('<circle cx="-1400" cy="-500" r="420" fill="#fff6b0" opacity=".35"/><circle cx="-1400" cy="-500" r="250" fill="#fff3a0"/>')
    pts = ["-14000,1060"]
    x = -14000
    while x < 14000:
        pts.append(f"{x},{rnd.randint(700,930)}")
        x += rnd.randint(500, 1100)
    pts.append("14000,1060")
    s.append(f'<polygon points="{" ".join(pts)}" fill="#4f9a6a"/>')
    s.append('<rect x="-14000" y="1050" width="28000" height="6000" fill="url(#§gr)"/>')
    for yy in (1180, 1330, 1520, 1760, 2050):
        s.append(f'<rect x="-14000" y="{yy}" width="28000" height="8" fill="#000000" opacity=".08"/>')
    s.append('<rect x="-14000" y="1050" width="28000" height="22" fill="#8f86b5"/>')
    s.append('<rect x="-14000" y="1074" width="28000" height="60" fill="url(#§sl)"/>')
    s.append(loco())
    # junction -3 hose (loco to car -2)
    cars = {}
    for k in range(-2, 3):
        cars[k] = car(k)[0]
    hoses = {j: hose(j) for j in range(-3, 2)}
    for k in (-2, -1, 0):
        s.append(cars[k])
    for j in (-3, -2, -1):
        s.append(hoses[j][0] + hoses[j][1] + hoses[j][2])
    s.append(hoses[0][0] + hoses[0][1])
    # rear group (can move away in the 'split' scene)
    s.append('<g id="§rear">')
    s.append(hoses[0][2])
    s.append(cars[1])
    s.append(hoses[1][0] + hoses[1][1] + hoses[1][2])
    s.append(cars[2])
    s.append('</g>')
    # air puffs + sparks
    for i in range(4):
        s.append(f'<circle id="§puff{i}" cx="2400" cy="1000" r="30" fill="#e9fbff" opacity="0"/>')
    for i in range(7):
        s.append(f'<circle id="§sp{i}" cx="732" cy="1000" r="7" fill="{AMBER}" opacity="0"/>')
    # brakeman + handwheel (history scene) -- drawn for all, hidden by default
    s.append('<g id="§man" opacity="0"><g transform="translate(0 0)">'
             '<circle cx="0" cy="-150" r="26" fill="#ffd9b0"/><rect x="-22" y="-124" width="44" height="80" rx="14" fill="#2b6fd6"/>'
             '<line id="§armL" x1="-18" y1="-110" x2="-60" y2="-60" stroke="#ffd9b0" stroke-width="14" stroke-linecap="round"/>'
             '<line x1="-12" y1="-46" x2="-38" y2="0" stroke="#1d1530" stroke-width="16" stroke-linecap="round"/>'
             '<line x1="12" y1="-46" x2="38" y2="0" stroke="#1d1530" stroke-width="16" stroke-linecap="round"/>'
             '<rect x="-34" y="-190" width="68" height="16" rx="6" fill="#f2c230"/></g></g>')
    s.append('<g id="§hw" transform="translate(2150 395)"><g id="§hwi"><circle r="52" fill="none" stroke="#e0a15a" stroke-width="12"/>'
             '<line x1="-52" y1="0" x2="52" y2="0" stroke="#e0a15a" stroke-width="10"/><line x1="0" y1="-52" x2="0" y2="52" stroke="#e0a15a" stroke-width="10"/></g>'
             '<rect x="-8" y="30" width="16" height="70" fill="#8f86b5"/></g>')
    s.append('</g>')
    return "\n".join(s)


DEFS = f'''<defs>
<linearGradient id="§sky" gradientUnits="userSpaceOnUse" x1="0" y1="-3000" x2="0" y2="1050">
<stop offset="0" stop-color="#2f8fe8"/><stop offset=".6" stop-color="#78c4f5"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient>
<linearGradient id="§gr" gradientUnits="userSpaceOnUse" x1="0" y1="1050" x2="0" y2="2600"><stop offset="0" stop-color="#a39a8c"/><stop offset=".35" stop-color="#948b7c"/><stop offset="1" stop-color="#6b6256"/></linearGradient>
<pattern id="§sl" width="160" height="60" patternUnits="userSpaceOnUse"><rect x="60" y="0" width="44" height="46" fill="#5a4636"/></pattern>
</defs>'''

GAUGE = f'''<svg viewBox="0 0 300 300" width="300" height="300"><circle cx="150" cy="150" r="140" fill="#140b2e" stroke="#cfc9e6" stroke-width="8"/>
<path d="M{150+110*__import__('math').cos(__import__('math').radians(150)):.1f} {150+110*__import__('math').sin(__import__('math').radians(150)):.1f} A110 110 0 1 1 {150+110*__import__('math').cos(__import__('math').radians(30)):.1f} {150+110*__import__('math').sin(__import__('math').radians(30)):.1f}" stroke="#3b4766" stroke-width="14" fill="none"/>
<path d="M{150+110*__import__('math').cos(__import__('math').radians(150)):.1f} {150+110*__import__('math').sin(__import__('math').radians(150)):.1f} A110 110 0 0 1 {150+110*__import__('math').cos(__import__('math').radians(-60)):.1f} {150+110*__import__('math').sin(__import__('math').radians(-60)):.1f}" stroke="{AIR}" stroke-width="14" fill="none"/>
<g transform="translate(150 150)"><g id="§needle"><polygon points="-7,0 7,0 0,-104" fill="{CORAL}"/></g></g><circle cx="150" cy="150" r="14" fill="#fff"/>
</svg>'''


# ------------------------------------------------------------------ common JS
COMMON = r"""
const P="§"; const q=id=>"#"+P+id; const AIR="."+P+"air";
const tl=gsap.timeline({paused:true});
const CAM=q("cam"), WORLD=q("world");
gsap.set(CAM,{svgOrigin:"0 0"});
const V={wide:[-100,700,0.27],trainfront:[-8300,640,0.34],top:[300,520,0.27],hose:[2400,930,0.85],
under:[1250,930,0.55],pipe:[1100,905,0.8],cyl:[1000,960,1.45],shoe:[760,980,1.9],wheel:[660,990,1.35],
valve:[1250,985,1.55],tank:[1700,990,1.2],split:[2400,760,0.42],roof:[1300,470,0.62],gaugeview:[1250,930,0.55],
portrait:[1250,930,0.55],phone:[1250,930,0.55]};
let _first=true;
function shot(ts,te,name,whip){
  const ir=_first; _first=false;
  const v=V[name]||V.under, s=v[2], x=540-v[0]*s, y=1120-v[1]*s, s2=s*1.07, x2=540-v[0]*s2, y2=1120-v[1]*s2;
  if(whip){
    tl.fromTo(CAM,{x:x+1100,y:y,scale:s},{x:x,y:y,scale:s,duration:0.2,ease:"power3.out",immediateRender:ir},ts);
    tl.fromTo(WORLD,{filter:"blur(16px)"},{filter:"blur(0px)",duration:0.2,ease:"power2.out",immediateRender:false},ts);
    tl.fromTo(CAM,{x:x,y:y,scale:s},{x:x2,y:y2,scale:s2,duration:Math.max(0.05,te-ts-0.2),ease:"none",immediateRender:false},ts+0.2);
  } else {
    tl.fromTo(CAM,{x:x,y:y,scale:s},{x:x2,y:y2,scale:s2,duration:te-ts,ease:"none",immediateRender:ir},ts);
  }
}
function show(sel,ts,te){
  tl.fromTo(sel,{opacity:0,scale:0.85,y:24},{opacity:1,scale:1,y:0,duration:0.22,ease:"back.out(1.7)"},ts);
  tl.to(sel,{opacity:0,duration:0.15},te-0.15);
}
function card(sel,ts,te){
  tl.fromTo(sel,{opacity:0,y:60},{opacity:1,y:0,duration:0.25,ease:"power3.out"},ts);
  tl.to(sel,{opacity:0,duration:0.12},te-0.12);
}
function apply(k,ts,x,dur){tl.to(q("brk"+k),{x:x,duration:dur||0.35,ease:x<20?"power3.in":"power2.out"},ts);}
function lamp(k,ts,c){tl.to(q(k==="L"?"lampL":"lamp"+k),{attr:{fill:c},duration:0.12},ts);}
function glow(k,ts,on){tl.to(q("glow"+k),{opacity:on?1:0,duration:0.2},ts);}
function pipe(ts,c,dur){tl.to(AIR,{stroke:c,duration:dur||0.4},ts);}
function dia(k,ts,x){tl.to(q("dia"+k),{x:x,duration:0.25,ease:"back.out(2)"},ts);}
function tank(k,ts,lvl,dur){tl.to(q("tf"+k),{attr:{y:945+95*(1-lvl),height:95*lvl+1},duration:dur,ease:"none"},ts);}
function needle(ts,psi,dur){tl.to(q("needle"),{rotation:-120+psi/110*240,duration:dur,ease:"power2.out"},ts);}
function flow(k,ts,dur){
  tl.fromTo(q("fl"+k),{opacity:0,attr:{"stroke-dashoffset":0}},{opacity:1,attr:{"stroke-dashoffset":-90},duration:0.4,ease:"none"},ts);
  tl.to(q("fl"+k),{attr:{"stroke-dashoffset":-90-dur*120},duration:dur,ease:"none"},ts+0.4);
  tl.to(q("fl"+k),{opacity:0,duration:0.2},ts+dur+0.3);
}
function snap(j,ts){
  tl.to(q("hl"+j),{rotation:38,svgOrigin:"0 0",duration:0.5,ease:"bounce.out"},ts);
  tl.to(q("hr"+j),{rotation:-38,svgOrigin:"0 0",duration:0.5,ease:"bounce.out"},ts);
  if(j===0){for(let i=0;i<4;i++){
    tl.fromTo(q("puff"+i),{opacity:0.9,scale:0.4,x:0,y:0,svgOrigin:"2400 1000"},{opacity:0,scale:2.4+i*0.5,x:(i-1.5)*60,y:60+i*20,duration:0.9,ease:"power2.out"},ts+i*0.12);}}
}
function sparks(ts){
  for(let i=0;i<7;i++){
    tl.fromTo(q("sp"+i),{opacity:1,x:0,y:0},{opacity:0,x:-40-i*14,y:(i%2?1:-1)*(30+i*10),duration:0.5,ease:"power2.out"},ts+i*0.04);}
}
function gaugeShow(ts,te){show("#"+P+"gauge",ts,te);}
"""


# ------------------------------------------------------------------ cards & tags
def person_card():
    return ('<div class="cardbox"><svg viewBox="0 0 400 420" width="560" height="590">'
            '<rect x="20" y="20" width="360" height="380" rx="26" fill="#2a2150" stroke="#b8ff3a" stroke-width="8"/>'
            '<path d="M70 400 Q70 300 200 290 Q330 300 330 400Z" fill="#1d1530"/><path d="M170 290 L200 340 L230 290Z" fill="#fff"/>'
            '<circle cx="200" cy="190" r="86" fill="#ffd9b0"/><path d="M112 175 Q120 90 200 92 Q285 92 288 175 Q250 120 200 125 Q150 120 112 175Z" fill="#cfc9e6"/>'
            '<path d="M150 232 Q200 214 250 232 Q230 262 200 246 Q170 262 150 232Z" fill="#cfc9e6"/>'
            '<circle cx="168" cy="188" r="9" fill="#140b2e"/><circle cx="232" cy="188" r="9" fill="#140b2e"/></svg>'
            '<div class="cardtitle">GEORGE WESTINGHOUSE</div><div class="cardsub">THE AUTOMATIC BRAKE</div></div>')


def text_card(a, b, c="#b8ff3a"):
    return f'<div class="cardbox"><div class="bigtxt" style="color:{c}">{a}</div><div class="cardsub">{b}</div></div>'


def phone_card():
    return ('<div class="cardbox"><svg viewBox="0 0 300 520" width="420" height="730"><rect x="10" y="10" width="280" height="500" rx="40" fill="#140b2e" stroke="#cfc9e6" stroke-width="10"/>'
            '<circle cx="150" cy="170" r="70" fill="#4b3fb8"/><path d="M122 140 L122 200 L182 170Z" fill="#fff"/>'
            '<rect x="50" y="300" width="200" height="64" rx="32" fill="#ff4d5e"/><text x="150" y="344" text-anchor="middle" font-family="Archivo Black" font-size="34" fill="#fff">FOLLOW</text></svg>'
            '<div class="cardtitle">JUST SCIENCE TV</div></div>')


CSS = f"""
#root{{position:absolute;inset:0;overflow:hidden;font-family:'Archivo Black','Montserrat',sans-serif;background:{INK}}}
#root svg.world{{position:absolute;left:0;top:0;width:{W}px;height:{H}px}}
.tag{{position:absolute;left:50%;top:560px;margin-left:-400px;width:800px;text-align:center;font-size:62px;line-height:1.05;
 padding:18px 24px;border-radius:22px;background:{LIME};color:{INK};opacity:0;letter-spacing:.5px}}
.tag.low{{top:720px}} .tag.warn{{background:{CORAL};color:#fff}} .tag.cool{{background:{AIR};color:{INK}}} .tag.big{{font-size:120px;top:600px}}
.gauge{{position:absolute;left:600px;top:800px;width:240px;height:240px;opacity:0}} .gauge svg{{width:240px;height:240px}}
.card{{position:absolute;inset:0;opacity:0;background:rgba(24,60,120,.8);display:flex;align-items:center;justify-content:center}}
.cardbox{{display:flex;flex-direction:column;align-items:center;gap:10px;width:700px;text-align:center}}
.cardtitle{{font-size:56px;color:#fff;line-height:1.05}} .cardsub{{font-size:40px;color:{AMBER};line-height:1.1}}
.bigtxt{{font-size:76px;line-height:1;color:{LIME}}}
.pumpbox{{position:absolute;left:50%;top:640px;margin-left:-170px;width:340px;opacity:0}}
"""

SHELL = """<template>
<style>{css}</style>
<div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">
<svg id="§world" class="world" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">{defs}{world}</svg>
{hud}
</div>
<script>
{common}
{body}
window.__timelines["{cid}"]=tl;
</script>
</template>
"""


def build_scene(si, spec):
    cid = f"sc{si+1:02d}"
    p = f"s{si+1:02d}-"
    s0, s1 = slot_start(si), slot_end(si)
    dur = round(s1 - s0, 3)
    js = []
    hud = []
    # initial state
    init = spec.get("init", "")
    js.append("for(let k=-2;k<=2;k++){gsap.set(q('brk'+k),{x:35});}")
    js.append("gsap.set(q('needle'),{rotation:" + str(-120 + spec.get("psi0", 90) / 110 * 240) + ",svgOrigin:'0 0'});")
    js.append(init)
    # shots
    views = [sh for sh in SC[si]["shots"] if sh.get("view")]
    cards = spec.get("cards", [])
    ci = 0
    for n, sh in enumerate(views):
        ts = max(0.0, round(sh["t"] - s0, 3)) if not (si == 0 and n == 0) else 0.0
        te = round(views[n + 1]["t"] - s0, 3) if n + 1 < len(views) else dur
        if n == 0:
            ts = 0.0
        js.append(f"shot({ts},{te},'{sh['view']}',{'true' if sh.get('join')=='whip' and n>0 or (sh.get('join')=='whip' and n==0 and si>0) else 'false'});")
        if sh["view"] in ("portrait", "phone"):
            html_c = cards[ci] if ci < len(cards) else text_card("?", "")
            ci += 1
            hud.append(f'<div class="card" id="§card{n}">{html_c}</div>')
            js.append(f"card(q('card{n}'),{ts},{te});")
    # events: (time, js) and tags
    for ev in spec.get("events", []):
        js.append(ev)
    for i, (text, cls, ts, te) in enumerate(spec.get("tags", [])):
        hud.append(f'<div class="tag {cls}" id="§tag{i}">{text}</div>')
        te = min(max(te, ts + 1.8), dur - 0.05); ts = min(ts, te - 1.8)
        js.append(f"show(q('tag{i}'),{round(ts,3)},{round(te,3)});")
    hud.append(f'<div class="gauge" id="§gauge">{GAUGE}</div>')
    if spec.get("gauge"):
        a, b = spec["gauge"]
        js.append(f"gaugeShow({a},{b});")
    if spec.get("extra_html"):
        hud.append(spec["extra_html"])
    body = "\n".join(js)
    out = SHELL.format(css=CSS, cid=cid, defs=DEFS, world=world(), hud="\n".join(hud), common=COMMON, body=body)
    out = out.replace("§", p)
    (OUT / "compositions").mkdir(parents=True, exist_ok=True)
    (OUT / "compositions" / f"{cid}.html").write_text(out, encoding="utf-8")
    return cid, s0, dur


# ------------------------------------------------------------------ per-scene specs
def T(si, word, nth=1, off=0.0):
    return L(si, word, nth, off)


def specs():
    S = []
    # S01 hook
    a = T(0, "snaps")
    S.append(dict(
        tags=[("1 MILE OF TRAIN", "", T(0, "milelong"), T(0, "milelong") + 1.3),
              ("HOSE SNAPS!", "warn low", a + 0.1, a + 1.5),
              ("BRAKES FAIL?", "warn", T(0, "fail") - 0.1, T(0, "fail") + 1.2),
              ("THEY SLAM ON!", "", T(0, "slam") - 0.1, T(0, "slam") + 1.6)],
        events=[f"snap(0,{a});", f"pipe({a+0.2},'{DIM}',0.8);"] +
               [f"lamp({k},{T(0,'slam')+0.3+i*0.12},'{CORAL}');" + (f"apply({k},{T(0,'slam')+0.3+i*0.12},0,0.3);" if k!="'L'" else "") for i, k in enumerate(["'L'", -2, -1, 0, 1, 2])] +
               [f"glow(0,{T(0,'slam')+0.5},true);"],
    ))
    # S02 myth
    pump = ('<div class="pumpbox" id="§pump"><svg viewBox="0 0 340 360" width="340" height="360"><rect x="110" y="140" width="120" height="190" rx="14" fill="#2a2150" stroke="#cfc9e6" stroke-width="8"/>'
            '<g id="§plunger"><rect x="162" y="20" width="16" height="140" fill="#cfc9e6"/><rect x="100" y="8" width="140" height="20" rx="8" fill="#ff9a3d"/><rect x="120" y="150" width="100" height="14" fill="#cfc9e6"/></g>'
            f'<path d="M170 330 V350" stroke="{AIR}" stroke-width="14"/></svg></div>')
    t1, t2, t3 = T(1, "pump"), T(1, "pushes"), T(1, "shoves")
    S.append(dict(
        init=f"gsap.set(AIR,{{stroke:'{DIM}'}});gsap.set('.§auto',{{opacity:0}});for(let k=-2;k<=2;k++){{gsap.set(q('sl'+k),{{opacity:1}});}}",
        extra_html=pump,
        tags=[("STRAIGHT AIR BRAKE", "cool", T(1, "straight"), T(1, "straight") + 2.0),
              ("HOSE SNAPS = BRAKES LET GO", "warn", T(1, "snaps"), T(1, "snaps") + 2.6)],
        events=[f"tl.fromTo(q('pump'),{{opacity:0,y:30}},{{opacity:1,y:0,duration:0.3}},{t1-0.1});tl.to(q('pump'),{{opacity:0,duration:0.2}},{t1+2.2});"
                f"tl.fromTo(q('plunger'),{{y:0}},{{y:60,duration:0.45,repeat:3,yoyo:true,ease:'power1.inOut'}},{t1});",
                f"pipe({t2},'{AIR}',0.8);", f"apply(0,{t3},0,0.4);glow(0,{t3+0.3},true);",
                f"snap(0,{T(1,'snaps')});pipe({T(1,'snaps')+0.1},'{DIM}',0.6);apply(0,{T(1,'let')},35,0.6);glow(0,{T(1,'let')},false);"],
    ))
    # S03 flip
    S.append(dict(
        init="gsap.set(q('brk0'),{x:35});",
        cards=[person_card(), text_card("90 PSI", "THE BRAKE PIPE", AIR)],
        tags=[("PIPE FULL = BRAKES OFF", "cool", T(2, "means") - 0.2, T(2, "means") + 2.0),
              ("AIR HOLDS BRAKES OFF", "", T(2, "holds") - 0.1, T(2, "holds") + 1.8),
              ("THE BRAKE PIPE", "cool", T(2, "called"), T(2, "called") + 1.8)],
        gauge=(T(2, "ninety") - 0.3, slot_end(2) - slot_start(2)),
        events=[f"for(let i=0;i<4;i++){{tl.to(AIR,{{stroke:'#e9fbff',duration:0.15}},{T(2,'full')}+i*0.7);tl.to(AIR,{{stroke:'{AIR}',duration:0.4}},{T(2,'full')}+i*0.7+0.15);}}"],
    ))
    # S04 parts
    S.append(dict(
        init="for(let k=-2;k<=2;k++){gsap.set(q('tf'+k),{attr:{y:945+95*0.35,height:95*0.65+1}});gsap.set(q('dia'+k),{x:10});}",
        tags=[("RESERVOIR (TANK)", "", T(3, "tank") , T(3, "tank") + 2.0),
              ("CONTROL VALVE", "cool", T(3, "valve", 1) - 0.1, T(3, "valve", 1) + 2.0),
              ("SEALS + TOPS UP", "", T(3, "seals") - 0.1, T(3, "seals") + 2.2),
              ("VALVE = REFEREE", "warn", T(3, "referee") - 0.3, T(3, "referee") + 2.6)],
        events=[f"tank(0,{T(3,'tops')-0.3},1,2.4);", f"dia(0,{T(3,'referee')},-10);dia(0,{T(3,'referee')+0.9},10);dia(0,{T(3,'referee')+1.5},-10);dia(0,{T(3,'referee')+2.1},10);"],
    ))
    # S05 snap
    sn = T(4, "snaps")
    S.append(dict(
        init="gsap.set(q('dia0'),{x:10});",
        gauge=(sn - 0.2, T(4, "wheels") if False else 9.5),
        tags=[("PIPE PRESSURE FALLS", "warn", T(4, "falls") - 0.2, T(4, "falls") + 1.8),
              ("TANK > PIPE: VALVE FLIPS", "", T(4, "referee") - 0.2, T(4, "referee") + 2.0),
              ("NO POWER. NO SIGNAL.", "cool", T(4, "power") - 0.1, T(4, "power") + 2.3),
              ("LOSING AIR = THE SIGNAL", "warn", T(4, "losing") - 0.1, T(4, "losing") + 3.2)],
        events=[f"snap(0,{sn});pipe({sn+0.2},'{DIM}',1.2);needle({sn+0.2},12,1.6);",
                f"dia(0,{T(4,'flips')},-10);",
                f"flow(0,{T(4,'rushes')},1.6);tank(0,{T(4,'rushes')},0.45,1.6);",
                f"apply(0,{T(4,'shoves')},0,0.45);", f"glow(0,{T(4,'clamp')},true);sparks({T(4,'clamp')});lamp(0,{T(4,'clamp')},'{CORAL}');",
                f"for(let i=0;i<5;i++){{lamp(i-2,{T(4,'losing')+0.2}+i*0.15,'{CORAL}');}}lamp('L',{T(4,'losing')},'{CORAL}');"],
    ))
    # S06 wave
    d = T(5, "drops")
    S.append(dict(
        init="gsap.set(q('dia0'),{x:10});",
        gauge=(T(5, "slowly") - 0.4, slot_end(5) - slot_start(5)),
        tags=[("EVERY CAR AT ONCE", "", T(5, "every") if False else T(5, "once") - 0.8, T(5, "once") + 1.2),
              ("PRESSURE DROPS FRONT TO BACK", "cool", d - 0.1, d + 2.4),
              ("SLOW DROP = GENTLE STOP", "", T(5, "slowly") - 0.1, T(5, "slowly") + 2.0),
              ("FAST DROP = EMERGENCY", "warn", T(5, "fast") - 0.1, T(5, "fast") + 2.4)],
        events=[f"lamp('L',{d},'{CORAL}');"] +
               [f"lamp({k},{d+0.25+i*0.28},'{CORAL}');apply({k},{d+0.25+i*0.28},0,0.3);glow({k},{d+0.45+i*0.28},true);" for i, k in enumerate([-2, -1, 0, 1, 2])] +
               [f"for(let k=-2;k<=2;k++){{apply(k,{T(5,'slowly')-0.3},35,0.3);glow(k,{T(5,'slowly')-0.3},false);lamp(k,{T(5,'slowly')-0.3},'{LIME}');}}lamp('L',{T(5,'slowly')-0.3},'{LIME}');",
                f"needle({T(5,'slowly')},70,1.2);for(let k=-2;k<=2;k++){{apply(k,{T(5,'slowly')+0.2},22,1.6);lamp(k,{T(5,'slowly')+0.4},'{AMBER}');}}",
                f"needle({T(5,'fast')},4,0.5);for(let k=-2;k<=2;k++){{apply(k,{T(5,'fast')},0,0.25);lamp(k,{T(5,'fast')},'{CORAL}');glow(k,{T(5,'fast')+0.2},true);tank(k,{T(5,'dumping')},0.05,0.9);}}",
                f"sparks({T(5,'dumping')+0.2});"],
    ))
    # S06 -> cards none. S07 rules
    sp = T(6, "pulls")
    S.append(dict(
        init="gsap.set(q('dia0'),{x:10});",
        cards=[text_card("EMERGENCY = IRREVERSIBLE", "FEDERAL RULE", CORAL), text_card("PULL APART = BRAKES", "NO RUNAWAY CARS", LIME)],
        tags=[("IRRETRIEVABLE", "warn", T(6, "irretrievable") - 0.2 if False else T(6, "irretrievable"), T(6, "irretrievable") + 1.8),
              ("CAN'T BE UNDONE", "", T(6, "cannot"), T(6, "cannot") + 2.0),
              ("TRAIN BREAKS IN TWO", "warn", T(6, "breaks") - 0.1, T(6, "breaks") + 2.2),
              ("BOTH HALVES CLAMP DOWN", "cool", T(6, "clamp") - 0.2, T(6, "clamp") + 2.2)],
        events=[f"tl.to(q('rear'),{{x:900,duration:2.4,ease:'power2.out'}},{sp});snap(0,{sp});pipe({sp+0.1},'{DIM}',0.8);",
                f"snap(-1,{T(6,'hoses')+0.2 if False else sp});",
                f"for(let k=-2;k<=2;k++){{apply(k,{T(6,'clamp')},0,0.35);lamp(k,{T(6,'clamp')},'{CORAL}');glow(k,{T(6,'clamp')+0.2},true);}}lamp('L',{T(6,'clamp')},'{CORAL}');sparks({T(6,'clamp')+0.2});"],
    ))
    # S08 history
    man_t = T(7, "ran")
    S.append(dict(
        init="gsap.set(q('man'),{opacity:1,x:300,y:470});",
        tags=[("BEFORE: HAND WHEELS", "", T(7, "before") , T(7, "before") + 2.4),
              ("ONE CAR AT A TIME", "warn", T(7, "one") - 0.1, T(7, "one") + 2.0),
              ("1869", "cool big", T(7, "patented"), T(7, "patented") + 2.4),
              ("1893", "big", T(7, "congress") - 0.1, T(7, "congress") + 2.6)],
        events=[f"tl.fromTo(q('man'),{{x:250}},{{x:2050,duration:4.4,ease:'none'}},{man_t-0.2});"
                f"tl.fromTo(q('man'),{{y:470}},{{y:455,duration:0.22,repeat:19,yoyo:true,ease:'sine.inOut'}},{man_t-0.2});"
                f"tl.fromTo(q('hwi'),{{rotation:0,svgOrigin:'0 0'}},{{rotation:720,svgOrigin:'0 0',duration:4,ease:'none'}},{man_t+2.0});"
                f"tl.to(q('man'),{{opacity:0,duration:0.2}},{man_t+4.3});",
                f"tl.to(AIR,{{stroke:'{AIR}'}},0);"],
    ))
    # S09 catch
    rel = T(8, "releasing")
    S.append(dict(
        init=f"for(let k=-2;k<=2;k++){{gsap.set(q('tf'+k),{{attr:{{y:945+95*0.1,height:95*0.9+1}}}});gsap.set(q('brk'+k),{{x:0}});}}gsap.set(q('dia0'),{{x:-10}});",
        gauge=(0.0, slot_end(8) - slot_start(8)),
        psi0=40,
        tags=[("RELEASE = REFILL EVERY TANK", "cool", rel, rel + 2.4),
              ("THAT TAKES TIME", "", T(8, "time") - 0.2, T(8, "time") + 1.8),
              ("BRAKES FADE", "warn", T(8, "fade") - 0.1, T(8, "fade") + 2.0),
              ("PLAN STOPS EARLY", "", T(8, "plan") - 0.1, T(8, "plan") + 2.4)],
        events=[f"tank(0,{rel},0.9,3.2);needle({rel},82,3.2);apply(0,{rel+0.2},35,0.6);dia(0,{rel+0.3},10);pipe({rel},'{AIR}',0.6);",
                f"tank(0,{T(8,'again')},0.2,1.0);needle({T(8,'again')},30,1.0);apply(0,{T(8,'again')+1.0},0,0.3);tank(0,{T(8,'again')+1.4},0.45,0.8);",
                f"apply(0,{T(8,'fade')-0.2},28,1.2);lamp(0,{T(8,'fade')},'{AMBER}');glow(0,{T(8,'fade')},false);"],
    ))
    # S10 payoff
    stp = T(9, "stop")
    S.append(dict(
        init="gsap.set(q('dia0'),{x:10});",
        cards=[text_card("FLIP THE QUESTION", "NOT STRONGER BRAKES", LIME), phone_card(), text_card("AIR LETS THE TRAIN GO", "NO AIR = NO PERMISSION", AIR)],
        tags=[("ASK AIR TO STOP?", "warn", stp - 0.3, stp + 1.4),
              ("ASK AIR TO LET GO", "", T(9, "let") - 0.1, T(9, "let") + 2.0),
              ("LOSE AIR, LOSE PERMISSION", "warn", T(9, "permission") - 0.7, T(9, "permission") + 1.8)],
        events=[f"pipe({T(9,'lose')},'{DIM}',0.5);apply(0,{T(9,'lose')},0,0.4);glow(0,{T(9,'lose')+0.2},true);lamp(0,{T(9,'lose')},'{CORAL}');"],
    ))
    return S


# ------------------------------------------------------------------ captions + index
def captions():
    items = []
    for si, sc in enumerate(SC):
        words = sc["captions"]
        groups, cur = [], []
        for w in words:
            cur.append(w)
            end = re.search(r"[.?!,]$", w["word"])
            if len(cur) >= 3 or (end and len(cur) >= 2):
                groups.append(cur); cur = []
        if cur:
            if len(cur) == 1 and groups:
                groups[-1] += cur
            else:
                groups.append(cur)
        items += groups
    clips = []
    for i, g in enumerate(items):
        st = 0.0 if i == 0 else g[0]["start"]
        if i + 1 < len(items):
            en = max(items[i + 1][0]["start"], g[-1]["end"] if g[-1]["end"] < items[i + 1][0]["start"] else items[i + 1][0]["start"])
            en = items[i + 1][0]["start"]
        else:
            en = TOTAL
        en = min(en, g[-1]["end"] + 0.5)
        txt = " ".join(f'<span class="b">{html.escape(w["word"])}</span>' if w.get("bold") else html.escape(w["word"]) for w in g)
        clips.append((i, round(st, 3), round(max(0.2, en - st), 3), txt))
    divs = "\n".join(f'<div id="cap{i}" class="clip cap" data-start="{st}" data-duration="{du}" data-track-index="0"><div class="ci" id="capi{i}">{t}</div></div>' for i, st, du, t in clips)
    tw = "\n".join(f"tl.fromTo('#capi{i}',{{opacity:0,scale:0.86}},{{opacity:1,scale:1,duration:0.12,ease:'back.out(2)'}},{st});" for i, st, du, t in clips)
    page = f"""<template>
<style>
#root{{position:absolute;inset:0;font-family:'Archivo Black','Montserrat',sans-serif}}
.cap{{position:absolute;left:140px;top:300px;width:740px;height:230px;display:flex;align-items:center;justify-content:center;text-align:center}}
.ci{{font-size:84px;line-height:1.05;color:#fff;text-transform:uppercase;-webkit-text-stroke:10px #140b2e;paint-order:stroke fill;text-shadow:0 8px 0 #140b2e}}
.ci .b{{color:{LIME}}}
</style>
<div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{divs}
</div>
<script>
const tl=gsap.timeline({{paused:true}});
{tw}
window.__timelines["captions"]=tl;
</script>
</template>
"""
    (OUT / "compositions" / "captions.html").write_text(page, encoding="utf-8")


def index(scene_meta):
    hosts = "\n".join(
        f'<div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{s0}" data-duration="{du}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>'
        for cid, s0, du in scene_meta)
    sfx = []
    for i, c in enumerate(D["sfx_cues"]):
        vol = 0.95 if c["sound"] == "ding" else 0.5
        sfx.append(f'<audio id="sfx{i}" class="clip" src="assets/sfx/{c["sound"]}.mp3" data-start="{c["at"]}" data-duration="{c["duration"]}" data-track-index="{5 if c["sound"]=="ding" else 4}" data-volume="{vol}"></audio>')
    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=1080, height=1920"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{margin:0;width:1080px;height:1920px;overflow:hidden;background:{INK}}}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{hosts}
<div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920"></div>
<audio id="voice" class="clip" src="assets/voiceover.mp3" data-start="0" data-duration="{TOTAL}" data-track-index="3" data-volume="1"></audio>
{chr(10).join(sfx)}
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
window.__timelines["main"] = tl;
</script>
</body>
</html>
"""
    (OUT / "index.html").write_text(page, encoding="utf-8")


def main():
    (OUT / "assets" / "sfx").mkdir(parents=True, exist_ok=True)
    shutil.copy(SRC / "voiceover.mp3", OUT / "assets" / "voiceover.mp3")
    for n in ("ding", "whoosh", "whoosh-simple"):
        shutil.copy(ROOT / "remotion-starter" / "public" / "sfx" / f"{n}.mp3", OUT / "assets" / "sfx" / f"{n}.mp3")
    meta = []
    for si, sp in enumerate(specs()):
        meta.append(build_scene(si, sp))
    captions()
    index(meta)
    print("built", len(meta), "scenes")


main()
