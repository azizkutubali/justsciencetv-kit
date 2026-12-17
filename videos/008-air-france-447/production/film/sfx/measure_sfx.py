# Objective measurements of each sound (earshot's listening models are not installed): length, peak time, loudness-ish RMS,
# spectral centroid, share of energy per band, level steadiness (std of 0.5 s RMS in dB), strongest tonal peaks.
import sys, glob, numpy as np, soundfile as sf
bands = [(20, 80), (80, 250), (250, 1000), (1000, 4000), (4000, 16000)]
for f in sorted(sys.argv[1:]):
    x, sr = sf.read(f, always_2d=True); x = x.mean(1)
    n = len(x); win = int(0.01 * sr); env = np.sqrt(np.convolve(x**2, np.ones(win)/win, 'same'))
    X = np.abs(np.fft.rfft(x * np.hanning(n)))**2; fr = np.fft.rfftfreq(n, 1/sr)
    cen = (fr * X).sum() / X.sum()
    share = [X[(fr >= a) & (fr < b)].sum() / X.sum() for a, b in bands]
    hop = int(0.5 * sr); seg = [20*np.log10(np.sqrt((x[i:i+hop]**2).mean())+1e-9) for i in range(0, n - hop, hop)]
    sm = np.convolve(X, np.ones(200)/200, 'same'); ratio = X / (sm + 1e-20); ratio[fr < 40] = 0
    tones = fr[np.argsort(ratio)[::-1][:3]]
    print(f"{f.split('/')[-1]:24s} {n/sr:6.2f}s peak@{env.argmax()/sr:5.2f}s rms {20*np.log10(np.sqrt((x**2).mean())):6.1f}dBFS centroid {cen:6.0f}Hz bands(20-80/80-250/250-1k/1-4k/4-16k) "
          + "/".join(f"{s*100:4.1f}" for s in share) + f"%  level std {np.std(seg):4.1f}dB  tonal {', '.join(f'{t:.0f}' for t in tones)}Hz")
