"""Use the owner's recording (audio/reference_voice.wav) as the voiceover and time the captions to it.
Run: py -3.12 use_reference_voice.py   (after build_scenes.py)"""
import json, os, re, subprocess
import numpy as np
import soundfile as sf
from pocketsphinx import Decoder

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, "audio", "reference_voice.wav")
spec = json.load(open(os.path.join(here, "scenes.json"), encoding="utf-8"))
HOOK_PAUSE, QUESTION_BY = 0.12, 8.9

def toks(w):
    return re.findall(r"[a-z']+", w.lower().replace("2011", "two thousand eleven").replace("-", " "))

# every displayed word, with the scene it belongs to and the tokens the voice actually says
words = [(si, w, toks(w)) for si, s in enumerate(spec["scenes"]) for w in s["narration"].split()]
flat = [t for _, _, ts in words for t in ts]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ar", "16000", "-ac", "1", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
d = Decoder(loglevel="FATAL")
for w, ph in {"fukushima": "F UW K UW SH IY M AH", "megawatts": "M EH G AH W AA T S",
              "switchboards": "S W IH CH B AO R D Z", "japan's": "JH AH P AE N Z"}.items():
    if d.lookup_word(w) is None:
        d.add_word(w, ph, True)
d.set_align_text(" ".join(flat))
d.start_utt(); d.process_raw(raw, False, True); d.end_utt()
segs = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if not s.word.startswith(("<", "[", "+"))]
assert len(segs) == len(flat), (len(segs), len(flat))
times, i = [], 0
for _, _, ts in words:
    times.append([segs[i][0], segs[i + len(ts) - 1][1]]); i += len(ts)

x, sr = sf.read(src, dtype="float32")
q = next(n for n, (_, w, _) in enumerate(words) if w.endswith("?"))

# Rule I1: tighten only the silences in the hook (and the lead-in) so the question lands in time.
cuts = []  # (start, end) seconds removed from the recording
if times[0][0] > 0.12:
    cuts.append((0.0, times[0][0] - 0.10))
for n in range(q):
    gap = times[n + 1][0] - times[n][1]
    if gap > HOOK_PAUSE:
        mid_keep = HOOK_PAUSE / 2
        cuts.append((times[n][1] + mid_keep, times[n + 1][0] - mid_keep))

def shift(t):
    return t - sum(max(0.0, min(t, b) - a) for a, b in cuts)

keep, last = [], 0
for a, b in cuts:
    keep.append(x[last:int(a * sr)]); last = int(b * sr)
keep.append(x[last:])
y = np.concatenate(keep)
times = [[shift(a), shift(b)] for a, b in times]

# If it is still late, speed up the hook only (tempo, not pitch), at most 12%.
end_q = times[q][1]
tempo = min(1.12, max(1.0, end_q / QUESTION_BY))
if tempo > 1.001:
    split = times[q][1] + 0.05
    head, tail = os.path.join(here, "audio", "_head.wav"), os.path.join(here, "audio", "_head_fast.wav")
    sf.write(head, y[:int(split * sr)], sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", head, "-af", f"atempo={tempo:.4f}", tail], check=True)
    fast, _ = sf.read(tail, dtype="float32")
    saved = split - len(fast) / sr
    y = np.concatenate([fast, y[int(split * sr):]])
    times = [[a / tempo, b / tempo] if a < split else [a - saved, b - saved] for a, b in times]
    os.remove(head); os.remove(tail)

tmp = os.path.join(here, "audio", "_full.wav")
sf.write(tmp, y, sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100",
                "-ac", "1", "-c:a", "libmp3lame", "-b:a", "160k", os.path.join(here, "audio", "voiceover.mp3")], check=True)
os.remove(tmp)

total = len(y) / sr
firsts = [next(n for n, w in enumerate(words) if w[0] == si) for si in range(len(spec["scenes"]))]
for si, s in enumerate(spec["scenes"]):
    idx = [n for n, w in enumerate(words) if w[0] == si]
    start = 0.0 if si == 0 else round(times[idx[0]][0] - 0.05, 3)
    end = round(times[firsts[si + 1]][0] - 0.05, 3) if si + 1 < len(firsts) else round(total, 3)
    caps = [{"word": words[n][1], "start": round(times[n][0], 3), "end": round(times[n][1], 3), "bold": False} for n in idx]
    s.update(start=start, duration=round(end - start, 3), end=end, word_count=len(caps), captions=caps)
spec.pop("delivery", None)
spec["voice"] = {"engine": "recorded", "voice": "owner reference recording",
                 "source": "audio/reference_voice.wav", "approved": "owner, 2026-12-12 (exception to rule C1)"}
spec["format"]["target_length_sec"] = round(total, 1)
spec["sync_note"] = "Word timings force-aligned to the owner's recording."
json.dump(spec, open(os.path.join(here, "audio", "scenes_timed.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print(f"total {total:.1f}s, hook question ends {times[q][1]:.2f}s, pauses trimmed {sum(b-a for a,b in cuts):.2f}s, hook tempo {tempo:.3f}")
