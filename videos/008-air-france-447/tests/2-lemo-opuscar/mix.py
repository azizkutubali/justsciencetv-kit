# Mix for test2_lemo: the shared channel voice, untouched, plus a soft procedural whoosh before every shot change.
# No music (channel rule), no dings. Whoosh peaks about 19 dB under the voice's peak.
# Run with the library's venv python:  "$LIB/.venv/Scripts/python.exe" mix.py
import json, os, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx  # noqa: E402  (procedural foley from the library, no downloads)

VOICE = os.path.join(HERE, '..', 'shared', 'audio', 'voiceover.mp3')
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
vw = os.path.join(HERE, 'out', 'voice48k.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', VOICE, '-ar', str(sfx.SR), '-ac', '2', vw], check=True)
voice, sr = sf.read(vw, always_2d=True); assert sr == sfx.SR

ev = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
n = int(round(ev['dur'] * sfx.SR))
buf = np.zeros((n, 2))
buf[:min(n, len(voice))] += voice[:n]
fx = np.zeros((n, 2))
for i, e in enumerate(ev['ev']):
    if e['type'] != 'whoosh': continue
    w = sfx.lp(sfx.whoosh(0.5, 1.0), 3500)          # softer top end
    w = sfx.norm(w) * 0.10
    sfx.add(fx, w, e['t'] - 0.30, 1.0, pan=0.25 if i % 2 else -0.25)
buf += fx
peak = np.abs(buf).max()
print(f'voice peak {20*np.log10(np.abs(voice).max()):.1f} dBFS, fx peak {20*np.log10(np.abs(fx).max()+1e-9):.1f} dBFS, mix peak {20*np.log10(peak):.1f} dBFS')
if peak > 0.95: buf *= 0.95 / peak
sf.write(os.path.join(HERE, 'out', 'mix.wav'), buf.astype(np.float32), sfx.SR, subtype='FLOAT')
print('wrote out/mix.wav', len(buf) / sfx.SR, 's')
