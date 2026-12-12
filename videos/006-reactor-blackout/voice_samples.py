"""Short A/B/C voice samples for 006 (hook + head fake). Run with: py -3.12 voice_samples.py"""
import os, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

here = os.path.dirname(os.path.abspath(__file__))
tools = os.path.join(here, "..", "..", "tools")
sys.path.insert(0, tools)
from voice_gen import SR, load_pron, trim  # noqa: E402

k = Kokoro(os.path.join(tools, "kokoro.onnx"), os.path.join(tools, "voices.bin"))
pron = load_pron(os.path.join(tools, "pronunciation.json"))

# (spoken text, speed, pause after in seconds). Punctuation steers the intonation.
LINES = [
    ("A nuclear plant just lost outside power!", 1.12, 0.10),
    ("Its off switch still works.", 1.05, 0.08),
    ("Control rods stop it in seconds.", 1.10, 0.35),
    ("So why... can the fuel still melt?", 0.98, 0.55),
    ("So... is the problem finally solved?", 0.95, 0.40),
    ("In twenty eleven, Japan's Fukushima plant faced this test.", 1.10, 0.10),
    ("Its diesels started, exactly as designed.", 1.12, 0.45),
    ("Then, within an hour... the sea arrived.", 0.94, 0.30),
    ("The wave stood about fifteen meters high!", 1.02, 0.10),
    ("It poured straight over the sea wall!", 1.15, 0.20),
]
FLAT = [(t.replace("...", "").replace("!", ".").replace("started,", "started"), 1.0, 0.20) for t, _, _ in LINES]


def synth(text, voice, speed):
    p = k.tokenizer.phonemize(text, "en-us")
    for a, b in pron.get("phoneme", {}).items():
        p = p.replace(a, b)
    audio, _ = k.create(p, voice=voice, speed=speed, lang="en-us", is_phonemes=True)
    return trim(audio.astype(np.float32))


def render(name, lines, voice, polish):
    parts = []
    for text, speed, pause in lines:
        parts += [synth(text, voice, speed), np.zeros(int(pause * SR), dtype=np.float32)]
    out = os.path.join(here, "audio", "samples")
    os.makedirs(out, exist_ok=True)
    raw = os.path.join(out, "_raw.wav")
    sf.write(raw, np.concatenate(parts), SR)
    chain = "loudnorm=I=-16:TP=-1.5:LRA=7"
    if polish:
        chain = ("acompressor=threshold=-18dB:ratio=3:attack=5:release=80,"
                 "equalizer=f=3500:t=q:w=1:g=3," + chain)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", chain, "-ar", "44100", "-ac", "1",
                    "-b:a", "160k", os.path.join(out, name + ".mp3")], check=True)
    os.remove(raw)
    print(name, round(sum(len(p) for p in parts) / SR, 1), "s")


liam = k.get_voice_style("am_liam")
blend = liam * 0.6 + k.get_voice_style("am_puck") * 0.4
render("A_current", FLAT, "am_liam", False)
render("B_liam_lively", LINES, "am_liam", True)
render("C_liam_puck_blend", LINES, blend, True)
