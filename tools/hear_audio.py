#!/usr/bin/env python3
"""
Hear audio the only way Claude can: by measuring it. Run with the Python that has faster-whisper:
  py -3.12 tools/hear_audio.py transcribe FILE [--model base.en] [--words] [--prompt "Kola, turbodrill"]
  py -3.12 tools/hear_audio.py levels FILE
  py -3.12 tools/hear_audio.py profile FILE          (sound effects: first audible moment, loudest moment, length)
  py -3.12 tools/hear_audio.py master VIDEO.mp4        (final mix to -16 LUFS, true peak under -1 dBFS; writes VIDEO_master.mp4)
  py -3.12 tools/hear_audio.py check-sfx CUES.json    (compare place_sfx.py's SOUNDS table with the real files)

transcribe  speech to text with times, so a recording can be compared with its script, a bad join found,
            or a pronunciation problem spotted (what was heard is what the text shows).
levels      integrated loudness (LUFS), loudness range, true peak and clipping, from ffmpeg.
profile     where a sound effect actually starts and peaks. A sound placed by its file start instead of
            its peak lands late: this is how to catch that.
First use of `transcribe` downloads the model once (base.en is about 140 MB) from Hugging Face.
"""
import argparse, os, re, subprocess, sys

import numpy as np

SFX_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "remotion-starter", "public", "sfx")


def decode(path, rate=16000):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], capture_output=True)
    if out.returncode:
        sys.exit(out.stderr.decode(errors="replace"))
    return np.frombuffer(out.stdout, dtype=np.float32), rate


def transcribe(a):
    from faster_whisper import WhisperModel
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    audio, _ = decode(a.file, 16000)  # decoded by ffmpeg, so the PyAV decoder is not needed
    segs, info = model.transcribe(audio, language=a.language, word_timestamps=True, beam_size=5,
                                  initial_prompt=a.prompt or None)
    print(f"language {info.language}, length {info.duration:.1f} s")
    text = []
    for s in segs:
        print(f"[{s.start:7.2f} -> {s.end:7.2f}] {s.text.strip()}")
        text.append(s.text.strip())
        if a.words:
            print("   " + " ".join(f"{w.word.strip()}@{w.start:.2f}" for w in s.words))
    if a.script:
        norm = lambda t: re.findall(r"[a-z0-9']+", t.lower())
        heard, want = norm(" ".join(text)), norm(open(a.script, encoding="utf-8").read())
        import difflib
        sm = difflib.SequenceMatcher(None, want, heard, autojunk=False)
        print(f"\nagreement with {os.path.basename(a.script)}: {sm.ratio() * 100:.1f}%")
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != "equal":
                print(f"  {tag}: script '{' '.join(want[i1:i2])}'  heard '{' '.join(heard[j1:j2])}'")


def levels(a):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.file, "-vn", "-af", "ebur128=peak=true,astats=metadata=0:reset=0", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    last = r[r.rfind("Summary:"):] if "Summary:" in r else r
    pick = lambda pat: (re.search(pat, last) or [None, "?"])[1]
    print(f"integrated loudness {pick(r'I:\s+(-?[\d.]+) LUFS')} LUFS (target -16)")
    print(f"loudness range      {pick(r'LRA:\s+([\d.]+) LU')} LU")
    print(f"true peak           {pick(r'Peak:\s+(-?[\d.]+) dBFS')} dBFS (keep under -1)")
    # keep the file's own channels: a mono mixdown of stereo adds gain and reports clipping that is not in the file
    ch = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of", "csv=p=0", a.file],
                            capture_output=True, text=True).stdout.strip() or 1)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.file, "-vn", "-ar", "44100", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    clipped = int((np.abs(x) >= 0.999).sum())
    print(f"clipped samples     {clipped}" + ("  <- clipping" if clipped else ""))


def master(a):
    """Two-pass loudnorm on the finished video (rule C3): -16 LUFS, true peak -1.5 dBTP, video copied untouched."""
    import json
    target = "I=-16:TP=-1.5:LRA=11"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.file, "-vn", "-af", f"loudnorm={target}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    m = json.loads(r[r.rfind("{"): r.rfind("}") + 1])
    out = a.out or os.path.splitext(a.file)[0] + "_master.mp4"
    chain = (f"loudnorm={target}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
             f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    done = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.file, "-c:v", "copy", "-af", chain, "-ar", "48000",
                           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    if done.returncode:
        sys.exit("ffmpeg failed")
    print(f"before: {m['input_i']} LUFS, true peak {m['input_tp']} dBTP")
    print(f"saved {out}; after:")
    a.file = out
    levels(a)


def window_db(x, rate, ms=10):
    n = int(rate * ms / 1000)
    m = len(x) // n
    rms = np.sqrt((x[: m * n].reshape(m, n) ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(rms), ms / 1000


def profile_file(path):
    x, rate = decode(path, 44100)
    db, step = window_db(x, rate)
    loud = np.where(db > -40)[0]
    if not len(loud):
        return None
    return {"onset": loud[0] * step, "peak": int(np.argmax(db)) * step, "end": loud[-1] * step + step, "length": len(x) / rate}


def profile(a):
    p = profile_file(a.file)
    if p is None:
        sys.exit("no audible sound found (everything below -40 dBFS)")
    print(f"first audible {p['onset']:.2f} s | loudest {p['peak']:.2f} s | audible until {p['end']:.2f} s | file length {p['length']:.2f} s")


def check_sfx(a):
    import importlib.util
    spec = importlib.util.spec_from_file_location("place_sfx", os.path.join(os.path.dirname(os.path.abspath(__file__)), "place_sfx.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    for name, info in m.SOUNDS.items():
        f = os.path.join(SFX_DIR, name + ".mp3")
        p = profile_file(f) if os.path.exists(f) else None
        if p is None:
            print(f"{name}: file not found or silent")
            continue
        off = p["peak"] - info["peak"]
        flag = "ok" if abs(off) <= 0.05 else f"PEAK IS {off:+.2f} s OFF: sound lands {'late' if off > 0 else 'early'} by that much"
        print(f"{name:<14} table peak {info['peak']:.2f} s | measured peak {p['peak']:.2f} s | first audible {p['onset']:.2f} s | {flag}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("transcribe"); t.add_argument("file"); t.add_argument("--model", default="base.en")
    t.add_argument("--language", default="en"); t.add_argument("--words", action="store_true")
    t.add_argument("--prompt", default=""); t.add_argument("--script", default="", help="text file to compare the transcript with")
    t.set_defaults(fn=transcribe)
    l = sub.add_parser("levels"); l.add_argument("file"); l.set_defaults(fn=levels)
    mm = sub.add_parser("master"); mm.add_argument("file"); mm.add_argument("--out", default=""); mm.set_defaults(fn=master)
    p = sub.add_parser("profile"); p.add_argument("file"); p.set_defaults(fn=profile)
    c = sub.add_parser("check-sfx"); c.add_argument("cues", nargs="?"); c.set_defaults(fn=check_sfx)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
