# the calm bed: the real event track stretched 9 times (no generated music), so the song is already there before it starts
import numpy as np, scipy.io.wavfile as w, scipy.signal as sg, sys
src, t0, dur, stretch, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
sr, a = w.read(src); a = a.astype(np.float32) / 32768
if a.ndim == 1: a = np.stack([a, a], 1)
a = a[int(t0 * sr):int((t0 + dur) * sr)]
rng = np.random.default_rng(3)
def ps(x, win_s=.28):
    win = int(win_s * sr) // 2 * 2; half = win // 2
    wd = (1 - np.linspace(-1, 1, win) ** 2) ** 1.25
    n = int(len(x) * stretch) + win; o = np.zeros(n, np.float32); pos = 0.; i = 0
    while pos < len(x) - win and i * half + win < n:
        b = x[int(pos):int(pos) + win] * wd
        S = np.abs(np.fft.rfft(b)); ph = rng.uniform(0, 2 * np.pi, len(S))
        o[i * half:i * half + win] += (np.fft.irfft(S * np.exp(1j * ph)) * wd).astype(np.float32)
        pos += half / stretch; i += 1
    return o[:i * half]
y = np.stack([ps(a[:, 0]), ps(a[:, 1])], 1)
b1, a1 = sg.butter(2, 110 / (sr / 2), 'high'); b2, a2 = sg.butter(3, 2600 / (sr / 2), 'low')
y = sg.lfilter(b2, a2, sg.lfilter(b1, a1, y, axis=0), axis=0)
y = y / (np.abs(y).max() + 1e-6) * .7
w.write(out, sr, (y * 32767).astype(np.int16)); print(out, len(y) / sr)
