# Finds the frames where the picture changes most (mean absolute difference to the previous frame).
import subprocess, sys, numpy as np
src = sys.argv[1]; w, h = 192, 108
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))          # d[i] = change from frame i to frame i+1
print('frames', len(f), 'median change', round(float(np.median(d)), 2))
for i in np.argsort(d)[::-1][:8]: print(f'change into frame {i+1:4d} (t={(i+1)/30:.3f}s): {d[i]:.1f}')
for c in [156, 200, 298, 441, 514]: print(f'cut frame {c}: change {d[c-1]:.1f}, neighbours {d[c-2]:.1f} / {d[c]:.1f}')
