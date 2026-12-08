"""Build the SFX track for video 003 (all sounds synthesised here: original, no licence needed).
Times follow audio/scenes_timed.json and the animation logic in remotion/src/Scenes.tsx.
Output: audio/sfx.wav (same timeline as voiceover.mp3, i.e. WITHOUT the 0.5 s cover card).
"""
import json, re
import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
rng = np.random.default_rng(3)
d = json.load(open("audio/scenes_timed.json", encoding="utf-8"))
S = {s["id"]: s for s in d["scenes"]}
total = d["scenes"][-1]["end"] + 2
out = np.zeros(int(total * SR))


def t_(n):
    return np.arange(int(n * SR)) / SR


def env(n, a=0.005, r=None):
    x = t_(n); e = np.minimum(1, x / a)
    return e * np.exp(-x / (r or n / 4))


def lp(x, k):  # simple one-pole low-pass, k in (0,1]: smaller = darker
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc); y[i] = acc
    return y


def whoosh():
    n = 0.45; x = t_(n); noise = rng.standard_normal(len(x))
    # sweep: blend from dark to bright noise
    dark, bright = lp(noise, 0.05), lp(noise, 0.35)
    m = x / n
    shape = np.sin(np.pi * m) ** 2
    return (dark * (1 - m) + bright * m) * shape * 0.9


def pop():
    n = 0.09; x = t_(n); f = 900 * np.exp(-x * 25) + 400
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.02) * 0.7


def thud(f0=70, n=0.5, g=1.0):
    x = t_(n); f = f0 * (1 + 1.5 * np.exp(-x * 30))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, n / 5)
    click = lp(rng.standard_normal(len(x)), 0.4) * env(n, 0.001, 0.01)
    return (body + 0.5 * click) * g


def boom():
    n = 1.4; x = t_(n)
    rumble = lp(rng.standard_normal(len(x)), 0.02) * env(n, 0.003, 0.35) * 6
    return thud(50, n, 1.2) + rumble


def clank():
    n = 0.35; x = t_(n)
    s = sum(np.sin(2 * np.pi * f * x) * a for f, a in [(820, 1), (1370, 0.6), (2210, 0.4)])
    return s * env(n, 0.001, 0.06) * 0.45


def crack():
    n = 0.5; x = t_(n)
    return lp(rng.standard_normal(len(x)), 0.6) * env(n, 0.001, 0.05) * 1.1 + thud(90, 0.3, 0.6)[: len(x)] if False else \
        lp(rng.standard_normal(len(x)), 0.6) * env(n, 0.001, 0.05) * 1.1


def creak(n=1.0):
    x = t_(n); f = 140 + 40 * np.sin(2 * np.pi * 3 * x)
    saw = (np.cumsum(f) / SR) % 1 * 2 - 1
    return lp(saw, 0.08) * np.sin(np.pi * x / n) * 0.6


def crackle(n):
    x = np.zeros(int(n * SR))
    for _ in range(int(n * 25)):
        i = rng.integers(0, len(x) - 400); a = rng.uniform(0.1, 0.5)
        x[i:i + 400] += rng.standard_normal(400) * np.exp(-np.arange(400) / 60) * a
    roar = lp(rng.standard_normal(len(x)), 0.03) * 1.5
    fade = np.minimum(1, np.minimum(np.arange(len(x)), len(x) - np.arange(len(x))) / (0.4 * SR))
    return (x + roar) * fade * 0.6


def tick():
    n = 0.03; x = t_(n)
    return np.sin(2 * np.pi * 3000 * x) * env(n, 0.0005, 0.005) * 0.35


def ping():
    n = 0.9; x = t_(n)
    return np.sin(2 * np.pi * 1250 * x) * env(n, 0.003, 0.18) * 0.35


def beep():
    n = 0.12; x = t_(n)
    return np.sin(2 * np.pi * 660 * x) * env(n, 0.005, 0.05) * 0.18


def bubbles(n):
    x = np.zeros(int(n * SR))
    for _ in range(int(n * 6)):
        i = rng.integers(0, len(x) - 4000); f0 = rng.uniform(300, 700); m = np.arange(3000) / SR
        x[i:i + 3000] += np.sin(2 * np.pi * (f0 + 1500 * m) * m) * np.exp(-m * 40) * 0.25
    return x + lp(rng.standard_normal(len(x)), 0.01) * 1.2


def rise(n):
    x = t_(n); f = 200 + 300 * (x / n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / n) ** 2 * 0.12


def add(sec, clip, gain=1.0):
    i = int(max(0, sec) * SR)
    j = min(len(out), i + len(clip))
    out[i:j] += clip[: j - i] * gain


def word(sid, w):
    s = S[sid]
    for c in s["captions"]:
        if re.sub(r"[^a-z0-9']", "", c["word"].lower()).startswith(w.lower()):
            return c["start"]
    return None


def dur(sid):
    return S[sid]["end"] - S[sid]["start"]


st = lambda sid: S[sid]["start"]

# whoosh on every scene change
for s in d["scenes"][1:]:
    add(s["start"] - 0.22, whoosh(), 0.55)

# S01: box drops in, flip on "black"
add(st("S01_hook") + 0.15, thud(60, 0.6), 0.9)
add(word("S01_hook", "black"), pop(), 1.0)
add(word("S01_hook", "black"), whoosh()[: int(0.25 * SR)], 0.5)
# S02: hammer clanks every 40 frames at 40% of the cycle; pop when crossed out
t = st("S02_myth") + 16 / FPS
while t < S["S02_myth"]["end"]:
    add(t, clank(), 0.8); t += 40 / FPS
add(word("S02_myth", "real"), thud(110, 0.25), 0.7)
# S03
add(word("S03_what", "voices"), pop()); add(word("S03_what", "measurements"), pop())
# S04: lid off, then crack
add(st("S04_break") + 8 / FPS, pop(), 0.7)
add(word("S04_break", "allowed"), crack(), 1.0)
add(word("S04_break", "allowed"), thud(80, 0.4), 0.8)
# S05/S06/S07 reveals
add(word("S05_module", "cylinder"), pop()); add(word("S05_module", "cylinder"), rise(1.2), 1.0)
for w in ["shell", "insulation", "memory"]:
    add(word("S06_layers", w), pop())
add(word("S07_chips", "today's") - 10 / FPS, pop())
# S08 alarm beeps
t = st("S08_test_intro")
while t < S["S08_test_intro"]["end"]:
    add(t, beep()); t += 20 / FPS
# S09 impact boom
add(word("S09_impact", "shock"), boom(), 1.0)
add(word("S09_impact", "ten"), pop())
# S10 pin thud, then crush creak
add(st("S10_crush") + max(15, round(dur("S10_crush") * FPS * 0.3)) / FPS, thud(65, 0.6), 1.0)
add(word("S10_crush", "squeezed"), creak(1.1), 1.0)
# S11 fire, S12 smoulder + clock ticks
add(st("S11_fire"), crackle(dur("S11_fire")), 0.9)
add(st("S12_slowburn"), crackle(dur("S12_slowburn")), 0.35)
t = st("S12_slowburn")
while t < S["S12_slowburn"]["end"]:
    add(t, tick()); t += 0.5
# S13 underwater
add(st("S13_water"), bubbles(dur("S13_water")), 0.7)
# S14 / S16 / S17 pops
add(word("S14_tail", "tail"), pop())
add(st("S16_orange") + dur("S16_orange") * 0.6 * 35 / 47, pop())
add(word("S17_lab", "connect"), pop())
# S15 sonar: one ping per second, like the script says
t = st("S15_beacon") + 0.1
while t < S["S15_beacon"]["end"]:
    add(t, ping()); t += 1.0
# S18 gentle rise into the ending
add(st("S18_ending"), rise(dur("S18_ending")), 1.2)

out /= max(1e-9, np.abs(out).max()) / 0.9
sf.write("audio/sfx.wav", out.astype(np.float32), SR)
print("sfx.wav", round(len(out) / SR, 1), "s")
