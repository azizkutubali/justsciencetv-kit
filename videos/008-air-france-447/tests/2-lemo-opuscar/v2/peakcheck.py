# Verifies whoosh timing in the FINAL mp4: decode its audio, check alignment with the voice, remove the voice, find each whoosh's loudest point.
import subprocess, sys, numpy as np, soundfile as sf
SR = 48000; mp4, voice_wav, cuts = sys.argv[1], sys.argv[2], [float(c) for c in sys.argv[3:]]
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vn', '-ac', '1', '-ar', str(SR), 'out/final_audio.wav'], check=True)
a, _ = sf.read('out/final_audio.wav'); v, _ = sf.read(voice_wav, always_2d=True); v = v[:, 0]
n = min(len(a), len(v)); a, v = a[:n], v[:n]
# alignment: lag of the best match between final audio and voice (search +-50 ms)
seg_ = slice(int(1.0 * SR), int(4.0 * SR)); lags = range(-2400, 2401, 4)
cc = [np.dot(a[seg_], np.roll(v, L)[seg_]) for L in lags]; lag = list(lags)[int(np.argmax(cc))]
print(f'audio/voice alignment offset in final mp4: {lag / SR * 1000:.2f} ms')
res = a - np.roll(v, lag)
win = int(0.010 * SR); env = np.sqrt(np.convolve(res ** 2, np.ones(win) / win, 'same'))
print('| cut frame | cut time (s) | whoosh peak (s) | difference (ms) | difference (frames) |')
print('|---|---|---|---|---|')
for c in cuts:
    lo, hi = int((c - 0.45) * SR), int((c + 0.45) * SR); pk = (lo + int(env[lo:hi].argmax())) / SR
    print(f'| {round(c * 30)} | {c:.3f} | {pk:.3f} | {(pk - c) * 1000:+.1f} | {(pk - c) * 30:+.2f} |')
# also: is anything else whoosh-like in the residual? list residual peaks above -40 dBFS outside the cut windows
far = np.ones(n, bool)
for c in cuts: far[int((c - .6) * SR):int((c + .6) * SR)] = False
print(f'largest residual level away from the cuts: {20*np.log10(env[far].max()+1e-12):.1f} dBFS (AAC coding noise); at the whoosh peaks: ' +
      ', '.join(f'{20*np.log10(env[int((c-.45)*SR):int((c+.45)*SR)].max()):.1f}' for c in cuts) + ' dBFS')
