"""Copy the sentence timing of a reference reading onto am_liam. Writes pacing.json.
Run: py -3.12 match_pacing.py <reference.wav>"""
import json, os, re, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder

here = os.path.dirname(os.path.abspath(__file__))
tools = os.path.join(here, "..", "..", "tools")
sys.path.insert(0, tools)
from voice_gen import SR, load_pron, trim  # noqa: E402

spec = json.load(open(os.path.join(here, "scenes.json"), encoding="utf-8"))
sents = [s for sc in spec["scenes"] for s in re.split(r"(?<=[.?!])\s+", sc["narration"].strip())]
# The reference reads the earlier wording of the first three lines.
old = {0: "A nuclear plant just lost all outside power.", 1: "Its off switch still works perfectly.",
       2: "Control rods stop the reaction in seconds."}

def toks(s):
    return re.findall(r"[a-z']+", s.lower().replace("2011", "two thousand eleven").replace("-", " "))

ref_words = [toks(old.get(i, s)) for i, s in enumerate(sents)]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", "16000", "-ac", "1", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
d = Decoder(loglevel="FATAL")
for w, ph in {"fukushima": "F UW K UW SH IY M AH", "megawatts": "M EH G AH W AA T S",
              "switchboards": "S W IH CH B AO R D Z", "japan's": "JH AH P AE N Z"}.items():
    if d.lookup_word(w) is None:
        d.add_word(w, ph, True)
flat = [w for s in ref_words for w in s]
d.set_align_text(" ".join(flat))
d.start_utt(); d.process_raw(raw, False, True); d.end_utt()
segs = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg()
        if not s.word.startswith(("<", "[", "+"))]
assert len(segs) == len(flat), (len(segs), len(flat))

spans, i = [], 0
for s in ref_words:
    spans.append((segs[i][0], segs[i + len(s) - 1][1])); i += len(s)

k = Kokoro(os.path.join(tools, "kokoro.onnx"), os.path.join(tools, "voices.bin"))
pron = load_pron(os.path.join(tools, "pronunciation.json"))
out = {}
for n, s in enumerate(sents):
    said = s
    for a, b in pron["spoken"].items():
        said = re.sub(r"\b" + re.escape(a) + r"\b", b, said)
    audio, _ = k.create(k.tokenizer.phonemize(said, "en-us"), voice="am_liam", speed=1.0, lang="en-us", is_phonemes=True)
    ours = len(trim(audio.astype(np.float32))) / SR
    ref = (spans[n][1] - spans[n][0]) * len(toks(s)) / len(ref_words[n])
    speed = round(float(np.clip(ours / ref, 0.98, 1.22)), 2)
    pause = spans[n + 1][0] - spans[n][1] if n + 1 < len(sents) else 0.3
    pause = round(float(np.clip(pause, 0.10, 0.70)), 2)
    if n < 4:
        pause = min(pause, 0.30)  # the question must land by 9 s (rule I1)
    out[s] = {"speed": speed, "pause": pause}
json.dump(out, open(os.path.join(here, "pacing.json"), "w", encoding="utf-8"), indent=1)
v = list(out.values())
print(len(v), "lines; speed", min(x["speed"] for x in v), "-", max(x["speed"] for x in v),
      "mean", round(sum(x["speed"] for x in v) / len(v), 2), "; pause mean", round(sum(x["pause"] for x in v) / len(v), 2))
