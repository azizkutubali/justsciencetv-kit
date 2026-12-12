#!/usr/bin/env python3
"""
Generate the voiceover for a scenes.json with Kokoro (voice am_liam) and re-time the scenes.

Usage:
  python tools/voice_gen.py videos/002-name/scenes.json --out videos/002-name/audio

Outputs (in --out):
  voiceover.mp3              loudness-normalised (-16 LUFS) full voiceover
  scenes_timed.json          scenes.json with exact scene start/end and word-by-word caption timings
  pronunciation_report.json  sentences sorted by how well an offline recogniser heard them (weak check)

Needs: pip install kokoro-onnx soundfile numpy pocketsphinx ; ffmpeg on PATH
Model files (put next to this script or pass --model-dir):
  kokoro.onnx  = kokoro-v1.0.int8.onnx
  voices.bin   = voices-v1.0.bin
  from https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Notes:
- Pronunciation fixes come from tools/pronunciation.json (spoken replacements and phoneme replacements).
- Very short sentences (3 words or fewer) are synthesised together with the next sentence and split at the
  quietest point, because stand-alone short sentences come out unclear with this voice.
- Optional lively delivery: scenes.json may hold "delivery": {sentence: {"say", "speed", "pause"}} (what
  the voice reads, how fast, silence after it). Captions keep the narration wording. "voice": {"polish": true}
  adds a little presence (EQ). Without these keys nothing changes.
- The offline recogniser is a WEAK check. A human must listen to the final voiceover.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

SR = 24000
LEAD, TAIL, PAUSE = 0.20, 0.30, 0.20


def load_pron(path):
    if os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    return {"spoken": {}, "phoneme": {}}


def trim(x, thr=0.01, keep=int(0.03 * SR)):
    i = np.where(np.abs(x) > thr)[0]
    return x[max(0, i[0] - keep):min(len(x), i[-1] + keep)] if len(i) else x


def words(s):
    return re.findall(r"[a-z']+", s.lower().replace("-", " "))


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("scenes")
    ap.add_argument("--out", required=True)
    ap.add_argument("--model-dir", default=here)
    ap.add_argument("--voice", default=None)
    args = ap.parse_args()

    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(args.model_dir, "kokoro.onnx"), os.path.join(args.model_dir, "voices.bin"))
    try:
        from pocketsphinx import Decoder
    except Exception:
        Decoder = None

    spec = json.load(open(args.scenes, encoding="utf-8"))
    voice = args.voice or spec.get("voice", {}).get("voice", "am_liam")
    speed = spec.get("voice", {}).get("speed", 1.0)
    pron = load_pron(os.path.join(here, "pronunciation.json"))
    os.makedirs(args.out, exist_ok=True)

    def spoken(t):
        for a, b in pron.get("spoken", {}).items():
            t = re.sub(r"\b" + re.escape(a) + r"\b", b, t)
        return t

    def phon(t):
        p = k.tokenizer.phonemize(spoken(t), "en-us")
        for a, b in pron.get("phoneme", {}).items():
            p = p.replace(a, b)
        return p

    delivery = spec.get("delivery", {})

    def synth(t):
        d = delivery.get(t, {})
        a, _ = k.create(phon(d.get("say", t)), voice=voice, speed=d.get("speed", speed), lang="en-us",
                        is_phonemes=True)
        return a.astype(np.float32)

    def asr(x):
        if Decoder is None:
            return ""
        sf.write(os.path.join(args.out, "_t.wav"), x, SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(args.out, "_t.wav"),
                        "-ar", "16000", "-ac", "1", "-f", "s16le", os.path.join(args.out, "_t.raw")], check=True)
        d = Decoder(loglevel="FATAL"); d.start_utt()
        d.process_raw(open(os.path.join(args.out, "_t.raw"), "rb").read(), False, True); d.end_utt()
        return d.hyp().hypstr if d.hyp() else ""

    t = LEAD
    parts = [np.zeros(int(LEAD * SR), dtype=np.float32)]
    report = []
    for s in spec["scenes"]:
        sents = re.split(r"(?<=[.?!])\s+", s["narration"].strip())
        chunks, info, i = [], [], 0
        while i < len(sents):
            sen = sents[i]
            if len(sen.split()) <= 3 and i + 1 < len(sents):
                # merge with the next sentence, then split at the quietest point near the first sentence's end
                a = synth(sen + " " + sents[i + 1])
                fr = int(0.02 * SR); n = len(a) // fr
                rms = np.array([np.sqrt(np.mean(a[j * fr:(j + 1) * fr] ** 2)) for j in range(n)])
                est = len(sen.split()) * 0.38
                lo, hi = int(max(0.3, est - 0.6) / 0.02), int(min(n * 0.02 - 0.5, est + 0.9) / 0.02)
                cut = lo + int(np.argmin(rms[lo:hi])); cs = cut * fr
                a1, a2 = trim(a[:cs]), trim(a[cs:])
                info += [(sen, len(a1) / SR), (sents[i + 1], len(a2) / SR)]
                chunks += [a1, np.zeros(int(PAUSE * SR), dtype=np.float32), a2]
                report.append({"scene": s["id"], "sentence": sen + " " + sents[i + 1], "heard": [asr(a1), asr(a2)]})
                i += 2
            else:
                a = trim(synth(sen))
                info.append((sen, len(a) / SR)); chunks.append(a)
                exp = [w for w in words(spoken(sen)) if len(w) > 3]
                got = set(words(asr(a)))
                miss = [w for w in exp if w not in got]
                report.append({"scene": s["id"], "sentence": sen, "score": round(1 - len(miss) / max(1, len(exp)), 2), "unheard": miss})
                if i + 1 < len(sents):
                    gap = delivery.get(sen, {}).get("pause", PAUSE)
                    chunks.append(np.zeros(int(gap * SR), dtype=np.float32))
                i += 1
        audio = np.concatenate(chunks)
        tail = max(TAIL, delivery.get(sents[-1], {}).get("pause", 0))
        dur = len(audio) / SR + tail
        parts += [audio, np.zeros(int(tail * SR), dtype=np.float32)]

        bold = {re.sub(r"[^\w']", "", w).lower() for w in s.get("emphasis", [])}
        caps, cur = [], t
        for si, (sen, sd) in enumerate(info):
            ws = sen.split()
            sp_words = [spoken(w) for w in ws]
            wt = [len(re.sub(r"\W", "", x)) + 2 + (4 if w.endswith(",") else 0) for x, w in zip(sp_words, ws)]
            tot = sum(wt); c = cur
            for w, wgt in zip(ws, wt):
                d = sd * wgt / tot
                caps.append({"word": w, "start": round(c, 3), "end": round(c + d, 3),
                             "bold": re.sub(r"[^\w']", "", w).lower() in bold})
                c += d
            cur += sd + (delivery.get(sen, {}).get("pause", PAUSE) if si < len(info) - 1 else 0)
        s.update(start=round(t, 3), duration=round(dur, 3), end=round(t + dur, 3),
                 word_count=len(caps), captions=caps)
        t += dur
        print(s["id"], round(dur, 2), flush=True)

    spec.setdefault("format", {})["target_length_sec"] = round(t, 1)
    spec["sync_note"] = "Timings come from the generated voiceover. Sentence timings exact; word times estimated by word length."
    json.dump(spec, open(os.path.join(args.out, "scenes_timed.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    raw = os.path.join(args.out, "voiceover_raw.wav")
    sf.write(raw, np.concatenate(parts), SR)
    chain = "loudnorm=I=-16:TP=-1.5:LRA=7"
    if spec.get("voice", {}).get("polish"):
        chain = "equalizer=f=3500:t=q:w=1:g=3," + chain
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", chain,
                    "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "160k",
                    os.path.join(args.out, "voiceover.mp3")], check=True)
    for f in ("_t.wav", "_t.raw", "voiceover_raw.wav"):
        p = os.path.join(args.out, f)
        if os.path.exists(p):
            os.remove(p)
    report.sort(key=lambda r: r.get("score", 0))
    json.dump(report, open(os.path.join(args.out, "pronunciation_report.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("Total", round(t, 1), "s. Listen to voiceover.mp3 and note any unclear word in tools/pronunciation.json.")


if __name__ == "__main__":
    sys.exit(main())
