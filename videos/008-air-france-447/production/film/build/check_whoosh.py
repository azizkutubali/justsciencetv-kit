# Whoosh timing on the FINAL mp4: (1) where the whoosh stem peaks (10 ms RMS); (2) where that same whoosh sits inside the
# decoded final audio (matched filter, +-30 ms search); (3) whether the picture changes on the cut frame (frame difference).
import json, subprocess, sys, numpy as np, soundfile as sf
SR = 48000; mp4 = sys.argv[1]
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vn', '-ac', '1', '-ar', str(SR), 'out/final_audio.wav'], check=True)
a, _ = sf.read('out/final_audio.wav'); wst, _ = sf.read('out/stem_whoosh.wav'); n = min(len(a), len(wst)); a, wst = a[:n], wst[:n]
env = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same'))
ew = env(wst); cuts = [r['cut'] for r in json.load(open('out/whoosh_rows.json'))]
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp4, '-vf', 'scale=192:108', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, 108, 192).astype(np.float32); d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2)); med = float(np.median(d))
print(f'| cut frame | cut time (s) | whoosh peak in final (s) | difference (ms) | difference (frames) | picture change on cut frame (median {med:.1f}) |')
print('|---|---|---|---|---|---|')
for c in cuts:
    lo, hi = int((c - .45) * SR), int((c + .45) * SR); pk = lo + int(ew[lo:hi].argmax())
    tmpl = wst[lo:hi]; best = max(range(-1440, 1441, 4), key=lambda L: np.dot(a[lo + L:hi + L], tmpl))
    tf = (pk + best) / SR; fr_ = round(c * 30)
    print(f'| {fr_} | {c:.3f} | {tf:.3f} | {(tf - c) * 1000:+.1f} | {(tf - c) * 30:+.2f} | {d[fr_ - 1]:.1f} (before {d[fr_ - 2]:.1f}, after {d[fr_]:.1f}) |')
