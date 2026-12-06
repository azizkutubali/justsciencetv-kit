"""Synthesised sound effects for 003 (made in code, no third-party samples, no licence needed).
Each effect is placed at the spoken word its animation is tied to (same rule as wordF in Remotion).
Output: audio/sfx.wav (48 kHz mono). Then mix with audio/final_mix.mp3 (see bottom of file)."""
import json, os, re
import numpy as np
import soundfile as sf

here = os.path.dirname(os.path.abspath(__file__))
SR = 48000
spec = json.load(open(os.path.join(here, "audio/scenes_timed.json")))
S = {s["id"]: s for s in spec["scenes"]}
rng = np.random.default_rng(3)


def word_t(sid, word, n=0):
    caps = S[sid]["captions"]
    hits = [c for c in caps if re.sub(r"[^a-z0-9']", "", c["word"].lower()).startswith(word)]
    return hits[min(n, len(hits) - 1)]["start"] if hits else S[sid]["start"]


def at(sid, off):  # seconds after the scene starts
    return S[sid]["start"] + off


def env(n, a=0.005, r=None):
    e = np.ones(n)
    k = max(1, int(a * SR)); e[:k] = np.linspace(0, 1, k)
    if r: e *= np.exp(-np.arange(n) / (r * SR))
    return e


def lowpass(x, alpha):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc); y[i] = acc
    return y


def whoosh(d=0.6):
    n = int(d * SR); t = np.linspace(0, 1, n)
    x = lowpass(rng.standard_normal(n), 0.08)
    return x * np.sin(np.pi * t) ** 2 * 2.2


def pop(f0=900):
    n = int(0.09 * SR); t = np.arange(n) / SR
    f = f0 * np.exp(-t * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.03)


def zap():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 3000 * np.exp(-t * 9) + 200
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + rng.standard_normal(n) * 0.35 * np.exp(-t * 20)
    return s * env(n, 0.002, 0.12)


def buzzer():
    n = int(0.45 * SR); t = np.arange(n) / SR
    return np.sign(np.sin(2 * np.pi * 140 * t)) * 0.35 * env(n, 0.01) * (t < 0.42)


def ding(f0=1320):
    n = int(1.0 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) + 0.4 * np.sin(2 * np.pi * f0 * 2.76 * t)) * env(n, 0.002, 0.3) * 0.6


def tick():
    n = int(0.03 * SR)
    return rng.standard_normal(n) * env(n, 0.001, 0.004) * 0.8


def ticks(k=4, gap=0.5):
    out = np.zeros(int((k * gap + 0.1) * SR))
    for i in range(k):
        s = int(i * gap * SR); out[s:s + int(0.03 * SR)] += tick()
    return out


def whistle():
    n = int(0.7 * SR); t = np.arange(n) / SR
    f = 2600 + 120 * np.sin(2 * np.pi * 28 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.02) * np.minimum(1, (0.7 - t) * 10) * 0.45


def thump():
    n = int(0.3 * SR); t = np.arange(n) / SR
    f = 120 * np.exp(-t * 6) + 40
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.08) * 1.2


def splash():
    n = int(0.8 * SR); t = np.arange(n) / SR
    x = lowpass(rng.standard_normal(n), 0.35) * np.exp(-t * 6)
    return x * 0.9 + thump()[: n] if n <= len(thump()) else x * 0.9


def swirl():
    n = int(1.2 * SR); t = np.arange(n) / SR
    f = 300 + 500 * t
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 1.2) * 0.35 + whoosh(1.2) * 0.5


EVENTS = [
    # Hook
    (at("S01_beam", 0.2), whoosh(0.8), 0.6),
    *[(word_t("S01_beam", w), pop(700 + i * 150), 0.5) for i, w in enumerate(["wall", "glass", "mirror"])],
    (word_t("S01_beam", "yet"), zap(), 0.7),
    (at("S02_question", 0.0), whoosh(0.5), 0.5),
    (word_t("S02_question", "moment"), ticks(3, 0.35), 0.5),
    (word_t("S02_question", "what"), pop(), 0.6),
    *[(at("S03_three", 0.3 + i * 0.3), pop(600 + i * 200), 0.45) for i in range(3)],
    (word_t("S03_three", "clue"), ding(), 0.35),
    # Answer one
    (at("S04_timetravel", 0.15), whoosh(0.7), 0.6),
    (at("S04_timetravel", 0.8), swirl(), 0.6),
    (word_t("S05_before", "detector"), pop(1200), 0.5),
    (word_t("S05_before", "laser"), zap(), 0.5),
    (word_t("S05_before", "nothing"), buzzer(), 0.45),
    (word_t("S06_clock", "clock"), ticks(6, 0.5), 0.45),
    (word_t("S06_clock", "car"), whoosh(0.9), 0.5),
    (at("S07_out", 0.2), thump(), 0.6),
    # Answer two
    (at("S08_fastmirror", 0.15), whoosh(0.7), 0.5),
    (word_t("S08_fastmirror", "flash"), zap(), 0.6),
    (word_t("S10_space_mirror", "count"), pop(), 0.4),
    (word_t("S10_space_mirror", "bounces"), pop(500), 0.5),
    (word_t("S10_space_mirror", "red", 1), ding(1046), 0.3),
    (word_t("S11_instant", "whole"), zap(), 0.6),
    (word_t("S12_freeze", "freeze"), thump(), 0.7),
    (word_t("S12_freeze", "change"), whoosh(0.6), 0.5),
    (word_t("S13_swap", "swapped"), whoosh(0.8), 0.6),
    (at("S14_half", 0.3), pop(), 0.5),
    # Answer three
    (at("S15_split", 0.15), whoosh(0.8), 0.6),
    (word_t("S15_split", "splits"), zap(), 0.6),
    (word_t("S16_two_waves", "forward"), whoosh(0.5), 0.45),
    (word_t("S16_two_waves", "backward"), whoosh(0.5), 0.45),
    (word_t("S17_stadium", "whistle"), whistle(), 0.5),
    (word_t("S18_water", "ripples"), splash(), 0.5),
    (word_t("S18_water", "jolt"), thump(), 0.8),
    (word_t("S19_1958", "seventy"), pop(), 0.5),
    # Why light is hard
    (word_t("S20_speed", "single"), tick(), 0.8),
    (word_t("S21_ladder", "microwaves"), pop(), 0.45),
    (word_t("S21_ladder", "twenty"), pop(1100), 0.45),
    (word_t("S22_light", "trillions"), whoosh(0.6), 0.5),
    # How they did it
    *[(at("S24_team", 0.2 + i * 0.66), pop(800 + i * 150), 0.4) for i in range(3)],
    (word_t("S24_team", "film"), whoosh(0.6), 0.5),
    (word_t("S25_setup", "test"), pop(), 0.45),
    (word_t("S25_setup", "flash"), pop(1200), 0.45),
    (word_t("S26_femto", "second"), ticks(2, 0.5), 0.5),
    (word_t("S26_femto", "thirty"), whoosh(1.0), 0.5),
    (at("S27_switch", 0.5), zap(), 0.8),
    (word_t("S28_result", "flash"), zap(), 0.6),
    # The clue
    (word_t("S29_sceptic", "surface"), whoosh(0.6), 0.45),
    (word_t("S30_fingerprint", "fake"), ding(), 0.45),
    (word_t("S31_headline", "change"), thump(), 0.9),
    # Why it matters
    (word_t("S32_party", "first"), pop(), 0.5),
    (word_t("S32_party", "crystal"), ding(1568), 0.3),
    *[(at("S33_repeat", k * 1.0), zap(), 0.18) for k in range(1, int(S["S33_repeat"]["duration"]))],
    (word_t("S34_future", "future"), pop(), 0.45),
    # Ending
    (at("S35_answer", 1.0), ding(), 0.4),
    (word_t("S35_answer", "changes"), zap(), 0.5),
    (word_t("S36_comments", "comments"), pop(), 0.5),
]

total = spec["scenes"][-1]["end"] + 2
out = np.zeros(int(total * SR))
for t, snd, g in EVENTS:
    s = int(t * SR)
    e = min(len(out), s + len(snd))
    out[s:e] += snd[: e - s] * g
out *= 0.5 / max(1e-9, np.abs(out).max())  # peak -6 dBFS before mixing
sf.write(os.path.join(here, "audio/sfx.wav"), out.astype(np.float32), SR)
print(len(EVENTS), "effects written to audio/sfx.wav")
