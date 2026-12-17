# Generic cockpit warning sounds, synthesized here (no recording, no voice, not copies of real aircraft sounds).
import numpy as np, soundfile as sf, os
SR = 48000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sfx', 'raw')
t_ = lambda d: np.arange(int(d * SR)) / SR
def tone(f0, f1, d, harm=(1, .35, .15)):
    t = t_(d); f = np.linspace(f0, f1, len(t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(ph * (k + 1)) for k, a in enumerate(harm)); a = np.minimum(1, np.minimum(t / .008, (d - t) / .02)); return x * a
def cat(*xs): return np.concatenate(xs)
sil = lambda d: np.zeros(int(d * SR))
norm = lambda x, p=.7: x / np.abs(x).max() * p
# autopilot off: three short falling chirps, twice
ap = cat(*[cat(tone(f, f * .82, .11), sil(.05)) for f in (1900, 1650, 1400)] * 2); sf.write(os.path.join(OUT, 'alarm_ap_off.wav'), norm(ap), SR)
# stall / master warning: alternating two-tone pulses, 5 a second, a 2 s seamless loop
st = cat(*[cat(tone(620 if i % 2 == 0 else 860, 620 if i % 2 == 0 else 860, .14), sil(.06)) for i in range(10)]); sf.write(os.path.join(OUT, 'alarm_stall_loop.wav'), norm(st), SR)
# ground warning: a rising whoop, twice
gw = cat(tone(350, 900, .45), sil(.12), tone(350, 900, .45), sil(.12)); sf.write(os.path.join(OUT, 'alarm_ground.wav'), norm(gw), SR)
print('ok', len(ap) / SR, len(st) / SR, len(gw) / SR)
