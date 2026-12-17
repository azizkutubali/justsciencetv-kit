"""Force-align the owner's recording to voiceover_script.txt and group it into picture beats (timing.json)."""
import json, os, re, subprocess
from pocketsphinx import Decoder
here = os.path.dirname(os.path.abspath(__file__))
paras = [p.strip() for p in open(os.path.join(here, "voiceover_script.txt"), encoding="utf-8").read().split("\n\n") if p.strip()]
NUMS = {"1970": "nineteen seventy", "1984": "nineteen eighty four", "1990": "nineteen ninety", "1980s": "nineteen eighties", "1990s": "nineteen nineties"}
def toks(w):
    w = w.lower().strip(".,?!\"")
    return re.findall(r"[a-z']+", NUMS.get(w, w).replace("-", " "))
words = [(pi, w, toks(w)) for pi, p in enumerate(paras) for w in p.split()]
flat = [t for _, _, ts in words for t in ts]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(here, "audio", "voice_owner.wav"), "-ar", "16000", "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
d = Decoder(loglevel="FATAL")
for w, ph in {"turbodrill": "T ER B OW D R IH L", "kola": "K OW L AH", "aluminium": "AE L AH M IH N IY AH M", "metres": "M IY T ER Z", "kilometres": "K IH L AA M AH T ER Z", "centimetres": "S EH N T AH M IY T ER Z", "unscrew": "AH N S K R UW"}.items():
    if d.lookup_word(w) is None: d.add_word(w, ph, True)
d.set_align_text(" ".join(flat)); d.start_utt(); d.process_raw(raw, False, True); d.end_utt()
seg = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if not s.word.startswith(("<", "[", "+"))]
assert len(seg) == len(flat)
out, i = [], 0
for pi, w, ts in words:
    out.append({"word": w, "para": pi, "start": seg[i][0], "end": seg[i + len(ts) - 1][1]}); i += len(ts)
sents, cur = [], []
for w in out:
    cur.append(w)
    if re.search(r"[.?!]$", w["word"]): sents.append(cur); cur = []
beats = []
for s in sents:
    a, b, p = s[0]["start"], s[-1]["end"], s[0]["para"]
    last = beats[-1] if beats else None
    if last and last["para"] == p and (last["end"] - last["start"] < 3.2 or b - a < 2.0) and b - last["start"] <= 6.8:
        last["end"] = b; last["text"] += " " + " ".join(x["word"] for x in s)
    else:
        beats.append({"para": p, "start": a, "end": b, "text": " ".join(x["word"] for x in s)})
json.dump({"words": out, "beats": beats}, open(os.path.join(here, "timing.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for n, x in enumerate(beats):
    print(n, x["para"], round(x["start"]), x["text"])
