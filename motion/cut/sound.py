"""House track for the cuts, made from scratch (no samples, free to use). 124 beats a minute.
score(beats, plan) -> stereo float array at 48 kHz.   plan: kick/tops/bass/stab ranges in beats, plus hits."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; B = 60 / 124
rng = np.random.default_rng(7)
def env(n, a, d, p=1.0):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-5)) * np.exp(-np.maximum(0, t - a) / d) ** p
def filt(x, f, kind, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def sweep(x, f0, f1, kind='lowpass', k=24):
    out = np.zeros_like(x); n = len(x); step = n // k + 1; w = np.hanning(2 * step)
    for i in range(-1, k + 1):
        a = i * step; q = np.clip((i + 1) / k, 0, 1); f = f0 * (f1 / f0) ** q; lo, hi = max(a, 0), min(a + 2 * step, n)
        if hi <= lo: continue
        s = max(0, lo - 2000); out[lo:hi] += filt(x[s:hi], f, kind)[lo - s:] * w[lo - a:hi - a]
    return out
def mk_kick():
    n = int(.42 * SR); t = np.arange(n) / SR; f = 46 + 150 * np.exp(-t / .022) + 40 * np.exp(-t / .09)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .0008, .16); x += .25 * filt(rng.standard_normal(n), 3000, 'highpass') * env(n, .0003, .004); return np.tanh(x * 1.7) * .9
def mk_clap():
    n = int(.34 * SR); x = np.zeros(n); no = filt(rng.standard_normal(n), [900, 5200], 'bandpass')
    for d in (0, .010, .021): i = int(d * SR); x[i:] += no[:n - i] * env(n - i, .0005, .008)
    i = int(.030 * SR); x[i:] += no[:n - i] * env(n - i, .001, .085) * .8; return x * .75
def mk_hat(d): n = int(max(.05, d * 5) * SR); return filt(rng.standard_normal(n), 7500, 'highpass', 4) * env(n, .0005, d)
def saw(f, n, det=(0, .06, -.06)): t = np.arange(n) / SR; return sum(2 * ((f * 2 ** (d / 12) * t + rng.random()) % 1) - 1 for d in det) / len(det)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def bass(m, n): t = np.arange(n) / SR; f = hz(m); x = np.sin(2 * np.pi * f * t) + .42 * filt(saw(f, n), 420, 'lowpass'); return np.tanh(x * 1.4) * env(n, .004, .2) * np.minimum(1, (n - np.arange(n)) / 600)
def stab(ch, n): x = sum(saw(hz(m), n) for m in ch) / len(ch); x = sweep(x, 3400, 500, k=10); return x * env(n, .003, .13)
KICK, CLAP, HC, HO = mk_kick(), mk_clap(), mk_hat(.018), mk_hat(.075)
# chords per bar and bass roots, minor and warm; key moves every film a little
CH = [[57, 60, 64, 67], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 66]]; RT = [33, 33, 29, 31]
def score(beats, p):
    N = int((beats * B + .6) * SR); key = p.get('key', 0); dry = np.zeros((2, N)); wet = np.zeros((2, N)); duck = np.ones(N)
    def add(x, b, g=1, pan=0, w=0, bus=None):
        i = int(round(b * B * SR))
        if i < 0: x = x[-i:]; i = 0
        m = min(len(x), N - i)
        if m <= 0: return
        L, R = g * min(1, 1 - pan), g * min(1, 1 + pan); tgt = dry if bus is None else bus
        tgt[0, i:i + m] += x[:m] * L; tgt[1, i:i + m] += x[:m] * R
        if w: wet[0, i:i + m] += x[:m] * L * w; wet[1, i:i + m] += x[:m] * R * w
    ins = lambda k, b: any(a <= b + 1e-6 < z for a, z in p.get(k, []))
    mus = np.zeros((2, N))
    for q in range(int(beats * 4)):
        b = q / 4; bar = int(b // 4) % 4
        if q % 4 == 0 and ins('kick', b):
            add(KICK, b, .95); i = int(b * B * SR); m = min(int(.30 * SR), N - i); duck[i:i + m] = np.minimum(duck[i:i + m], .18 + .82 * (np.arange(m) / (.30 * SR)) ** .8)
        if q % 8 == 4 and ins('kick', b): add(CLAP, b, .5, 0, .35)
        if ins('tops', b):
            if q % 4 == 2: add(HO, b, .30, .12, .08)
            add(HC, b, [.12, .10, .16, .13][q % 4] * (1 + .15 * rng.random()), -.2 + .1 * (q % 4))
        if ins('bass', b) and q % 4 in (2, 3): add(bass(RT[bar] + key + (12 if q % 16 == 11 else 0), int(B * (.42 if q % 4 == 2 else .22) * SR)), b, .5 if q % 4 == 2 else .32, bus=mus)
        if ins('stab', b) and q % 16 in (3, 6, 10): add(stab([m + key for m in CH[bar]], int(.42 * SR)), b, .42, .08 if q % 16 == 6 else -.08, .55, bus=mus)
        if ins('pad', b) and q % 16 == 0:
            n = int(4.2 * B * SR); x = sum(saw(hz(m + key - 12), n, (0, .09, -.09)) for m in CH[bar]) / 4; x = filt(x, 900, 'lowpass') * np.minimum(1, np.arange(n) / 9000) * np.minimum(1, (n - np.arange(n)) / 9000); add(x, b, .26, 0, .6, bus=mus)
    dry += mus * duck
    for a, z in p.get('rise', []):
        n = int((z - a) * B * SR); q = np.linspace(0, 1, n); x = sweep(rng.standard_normal(n), 400, 9000, 'bandpass' if 0 else 'lowpass'); x = filt(x, 300, 'highpass') * q ** 2.2
        t = np.arange(n) / SR; f = 110 * 2 ** (2.2 * q); x = x * .38 + .16 * q ** 1.5 * np.sin(2 * np.pi * np.cumsum(f) / SR); add(x, a, .8, 0, .25)
        b = a + (z - a) / 2
        while b < z - .02: r = (b - a) / (z - a); add(CLAP, b, .14 + .3 * (r - .5) * 2, 0, .2); b += .5 if r < .75 else .25
    for h in p.get('hit', []):
        n = int(1.5 * SR); t = np.arange(n) / SR; f = 38 + 70 * np.exp(-t / .07); add(np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(n, .002, .42), h, .75); add(sweep(rng.standard_normal(n), 11000, 500) * env(n, .001, .38), h, .22, 0, .5)
    for h in p.get('tick', []): add(filt(rng.standard_normal(2400), [1800, 4200], 'bandpass') * env(2400, .0003, .006), h, .8, 0, .3)
    for h in p.get('whoosh', []):
        n = int(.5 * SR); q = np.linspace(-1, 1, n); x = filt(rng.standard_normal(n), [500, 3800], 'bandpass') * np.exp(-(q * 2.4) ** 2); add(x, h - .5, .30, 0, .3)
    n = int(1.3 * SR); ir = np.stack([filt(rng.standard_normal(n), [250, 6500], 'bandpass') * np.exp(-np.arange(n) / SR / .30) for _ in (0, 1)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
    out = dry + .55 * np.stack([fftconvolve(wet[c], ir[c])[:N] for c in (0, 1)])
    out = np.tanh(out * 1.05); tail = int(.55 * SR); out[:, -tail:] *= np.linspace(1, 0, tail) ** 1.5; return out / np.abs(out).max() * .9
