# v2 mix: the shared channel voice, untouched, plus 3 whooshes, one per big hard cut.
# Each whoosh is placed so that its measured loudest point (10 ms RMS envelope peak) lands on the cut frame's time.
# Run with the library's venv python:  "$LIB/.venv/Scripts/python.exe" mix.py
import json, os, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx  # noqa: E402  procedural, no downloads
SR = sfx.SR

def envelope(x, win_s=0.010):
    win = int(win_s * SR); return np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same'))

def make_whoosh(d=0.55, peak_at=0.40, seed=0):
    """Swept band-passed noise that builds up to one clear peak, then falls away quickly."""
    sfx._rng = np.random.default_rng(seed)
    n = sfx.noise(d); tt = sfx.t_(d); out = np.zeros_like(n)
    for i in range(0, len(n), 480):
        hi = min(len(n), i + 480); u = i / len(n)
        f = 500 + 2400 * np.exp(-((u * d - peak_at) / 0.16) ** 2)
        out[i:hi] = sfx.bp(n[max(0, i - 2000):hi], f * .7, f * 1.3)[-(hi - i):]
    env = np.where(tt < peak_at, (tt / peak_at) ** 2.2, np.exp(-(tt - peak_at) / 0.05))
    return sfx.norm(sfx.lp(out * env, 4000))

VOICE = os.path.join(HERE, '..', '..', 'shared', 'audio', 'voiceover.mp3')
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
vw = os.path.join(HERE, 'out', 'voice48k.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', VOICE, '-ar', str(SR), '-ac', '2', vw], check=True)
voice, sr = sf.read(vw, always_2d=True); assert sr == SR

ev = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
n = int(round(ev['dur'] * SR))
fx = np.zeros((n, 2)); rows = []
for i, e in enumerate(x for x in ev['ev'] if x['type'] == 'whoosh'):
    w = make_whoosh(seed=i) * 0.14
    pk = int(envelope(w).argmax())                    # offset of the loudest point inside the sound
    start = int(round(e['t'] * SR)) - pk              # sample-exact: peak sample = cut time
    fx[start:start + len(w), 0] += w; fx[start:start + len(w), 1] += w
    rows.append((e['t'], pk / SR, start / SR))
buf = fx.copy(); buf[:min(n, len(voice))] += voice[:n]
print('whoosh peak offsets inside the files and start times:')
for c, pk, st in rows: print(f'  cut {c:.4f}s  peak offset {pk:.4f}s  start {st:.4f}s')
print(f'voice peak {20*np.log10(np.abs(voice).max()):.1f} dBFS, fx peak {20*np.log10(np.abs(fx).max()):.1f} dBFS')
peak = np.abs(buf).max()
if peak > 0.95: buf *= 0.95 / peak
sf.write(os.path.join(HERE, 'out', 'mix.wav'), buf.astype(np.float32), SR, subtype='FLOAT')
sf.write(os.path.join(HERE, 'out', 'fx_only.wav'), fx.astype(np.float32), SR, subtype='FLOAT')
print('wrote out/mix.wav and out/fx_only.wav')
