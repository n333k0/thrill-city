# Floating camera line. python3 cut.py NAME  ->  out/NAME.mp4 (720x1280, 24 fps) and out/NAME.jpg (one frame per shot)
# Shots land on the beat of one real track, every shot gets the same black, middle, colour weight and grain,
# the place is heard before the track opens, and the logo comes on like neon over a picture that keeps moving.
import numpy as np, cv2, subprocess, sys, os, runpy, wave, re
from scipy.signal import butter, sosfilt
W, H, F, SR = 720, 1280, 24, 48000
D = os.path.dirname(os.path.abspath(__file__))
NAME = sys.argv[1]
C = runpy.run_path(f'{D}/cuts.py')['films'][NAME]
BT = 60 / C['bpm']
LOGO = '/home/user/thrill-city/brand/logo/thrill-city.png'
ROW = f'{D}/../v3/l3/row_v.png'
os.makedirs(f'{D}/out', exist_ok=True)

def load(clip):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f'{D}/m/{clip}.mp4', '-vf', f'scale={W}:{H}',
                          '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

def take(A, tin, n, sp=1.0):   # one frame at a time, so a film never sits in memory
    for k in range(n):
        x = tin * F + k * sp; i = int(np.floor(x)); a = x - i
        i0 = min(max(i, 0), len(A) - 1); i1 = min(i0 + 1, len(A) - 1)
        if a < .04 or i0 == i1: yield A[i0].astype(np.float32)
        else: yield A[i0].astype(np.float32) * (1 - a) + A[i1].astype(np.float32) * a
def sample(A, tin, n, sp=1.0):
    return [A[min(len(A) - 1, int(tin * F + k * sp))].astype(np.float32) for k in range(0, n, max(1, n // 5))]

def move(fr, k, n, o):
    z0, z1 = o.get('z', (1.12, 1.12)) if isinstance(o.get('z', 0), tuple) else (o.get('z', 1.12),) * 2
    u = k / max(1, n - 1); z = z0 + (z1 - z0) * u
    M = cv2.getRotationMatrix2D((W / 2 + o.get('ox', 0) * W, H / 2 + o.get('oy', 0) * H), o.get('rot', 0) * (k / F - n / F / 2), z)
    M[0, 2] -= o.get('ox', 0) * W; M[1, 2] -= o.get('oy', 0) * H
    return cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

LUM = np.float32([.114, .587, .299])
def stats(frs):
    x = np.concatenate([f[::4, ::4].reshape(-1, 3) for f in frs]) / 255; y = x @ LUM
    return np.percentile(y, 2), np.percentile(y, 50), np.percentile(y, 98), float(np.abs(x - y[:, None]).mean())

def grade(fr, st, o):
    p2, p50, p98, sat = st
    x = fr / 255; b = p2 - .045
    x = np.clip(x - b, 0, None); g = np.clip(.86 / max(p98 - b, .2), .88, 1.12) * o.get('gain', 1.); x = x * g
    m = max((p50 - b) * g, .02); gam = np.clip(np.log(C.get('mid', .215)) / np.log(m), .86, 1.16); x = np.power(np.clip(x, 0, 1.2), gam)
    # neon magenta and purple go to a dusty rose, hard cyan to a duller teal (the roll never saw neon)
    B_, G_, R_ = x[..., 0], x[..., 1], x[..., 2]
    mg = np.clip(np.minimum(R_, B_) - G_, 0, 1) * o.get('mg', 1.); cy = np.clip(np.minimum(G_, B_) - R_, 0, 1) * o.get('cy', 1.)
    x = np.stack([B_ - .55 * mg - .36 * cy, G_ + .25 * mg - .26 * cy, R_ - .05 * mg + .30 * cy], -1)
    if o.get('bl'):                                             # a navy sky goes back to the warm black of the other shots
        bl = np.clip(x[..., 0] - np.maximum(x[..., 1], x[..., 2]), 0, 1)[..., None] * o['bl']; x = x - bl * np.float32([.62, -.10, -.22])
    y = (x @ LUM)[..., None]; s = np.clip((C.get('sat', .078) / max(sat, .02)) ** .8, .62, 1.08) * o.get('sat', 1.)
    x = y + (x - y) * s
    x = x * .965 + .018                       # soft print: blacks a little lifted, top a little down
    return x

rng = np.random.default_rng(7)
PL = []
for i in range(12):
    g = rng.normal(0, 1, (H, W)).astype(np.float32); g = cv2.GaussianBlur(g, (0, 0), .75) * 1.9
    c = cv2.resize(rng.normal(0, 1, (H // 3, W // 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * .5
    PL.append((g + c)[..., None])
def grain(x, q):
    y = (x @ LUM)[..., None]
    return x + PL[int(rng.integers(0, 12))] * C.get('grain', .040) * (1.1 - .8 * np.clip(y, 0, 1))

# ---- the list of shots, with the cut frames taken from the beat grid
pre = C.get('pre', []); shots = C['shots']; card = C['card']
T0 = round(sum(s[2] for s in pre) * F) / F
segs = []; t = 0
for s in pre:
    a = round(t * F); t += s[2]; segs.append((s[0], s[1], round(t * F) - a, s[3] if len(s) > 3 else {}))
nb = 0
for s in shots:
    a = round((T0 + nb * BT) * F); nb += s[2]; segs.append((s[0], s[1], round((T0 + nb * BT) * F) - a, s[3] if len(s) > 3 else {}))
NC = round((T0 + (nb + card['beats']) * BT) * F) - round((T0 + nb * BT) * F)
NT = sum(s[2] for s in segs) + NC; E = NT / F

# ---- the logo, lit part by part
L = cv2.imread(LOGO, -1).astype(np.float32) / 255
def place(lw, cx, cy):
    s = lw / L.shape[1]; l = cv2.resize(L, (int(lw), int(L.shape[0] * s)), interpolation=cv2.INTER_AREA)
    P = np.zeros((H, W, 4), np.float32); x0 = int(cx - l.shape[1] / 2); y0 = int(cy - l.shape[0] / 2)
    xa, ya = max(0, x0), max(0, y0); xb, yb = min(W, x0 + l.shape[1]), min(H, y0 + l.shape[0])
    P[ya:yb, xa:xb] = l[ya - y0:yb - y0, xa - x0:xb - x0]; return P
def parts(P):
    c = P[..., :3]; a = P[..., 3]; mx = c.max(2); mn = c.min(2); s = (mx - mn) / np.maximum(mx, 1e-3)
    b, g, r = c[..., 0], c[..., 1], c[..., 2]
    rose = ((r > g * 1.25) & (b > g * 1.02) & (s > .25)).astype(np.float32)
    cream = ((s < .25) & (mx > .55)).astype(np.float32) * (1 - rose)
    gold = np.clip(1 - rose - cream, 0, 1)
    return [cv2.GaussianBlur(m, (0, 0), 1.2) * a for m in (gold, rose, cream)]
def flick(t, t0, pat):
    if t < t0: return 0.
    u = t - t0; on = True; acc = 0; v = .0
    for d in pat:
        if u < acc + d: return (1. if on else .10)
        acc += d; on = not on
    return 1. + .035 * np.sin(u * 41) * np.sin(u * 7.3)
PATS = [(.05, .07, .04, .11, .09, .05), (.04, .05, .06, .04, .12, .06, .03, .05), (.06, .08, .05, .04)]
T_ON = (.30, .62, .95)
ROWI = cv2.imread(ROW, -1).astype(np.float32) / 255; ROWI = cv2.resize(ROWI, (W, int(ROWI.shape[0] * W / ROWI.shape[1])), interpolation=cv2.INTER_AREA)

def card_frames(bg, geo):
    lw, cx, cy, rowy = geo; P = place(lw, cx, cy); M = parts(P); col = P[..., :3]
    for k, fr in enumerate(bg):
        t = k / F; u = np.clip(t / .9, 0, 1); u = u * u * (3 - 2 * u)
        x = fr
        if u > 0:
            sg = .5 + 15 * u; x = cv2.GaussianBlur(x, (0, 0), sg)
        x = x * (1 - .50 * u)
        A = sum(M[i] * min(flick(t, T_ON[i], PATS[i]), 1.06) for i in range(3))[..., None]
        sh = cv2.GaussianBlur(A[..., 0], (0, 0), 16)[..., None]; x = x * (1 - .35 * np.clip(sh, 0, 1))
        glow = cv2.GaussianBlur(col * A, (0, 0), 14) * .55 + cv2.GaussianBlur(col * A, (0, 0), 44) * .45
        x = x * (1 - np.clip(A, 0, 1)) + col * A + glow
        e = np.clip((t - 1.55) / .7, 0, 1); e = e * e * (3 - 2 * e)
        if e > 0:
            y0 = int(rowy - ROWI.shape[0] / 2); x[y0:y0 + ROWI.shape[0]] = x[y0:y0 + ROWI.shape[0]] * (1 - ROWI[..., 3:] * e) + ROWI[..., :3] * ROWI[..., 3:] * e * .93
        yield x

# ---- picture
enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(F), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', f'{D}/out/{NAME}.v.mp4'], stdin=subprocess.PIPE)
thumbs = []; q = 0
def put(x, q):
    enc.stdin.write(np.clip(grain(x, q) * 255, 0, 255).astype(np.uint8).tobytes())
last = None
for clip, tin, n, o in segs:
    A = load(clip); st = stats(sample(A, tin, n, o.get('sp', 1.)))
    for k, f in enumerate(take(A, tin, n, o.get('sp', 1.))):
        x = grade(move(f, k, n, o), st, o); put(x, q); q += 1
        if k == n // 2: thumbs.append(np.clip(x * 255, 0, 255).astype(np.uint8))
    last = (clip, tin, n, o, st); del A
# the ending: the same take goes on, slower, under the logo
cl = card.get('clip', last[0]); A = load(cl); o = dict(card.get('o', last[3] if cl == last[0] else {})); tin = card.get('t', last[1] + last[2] * last[3].get('sp', 1.) / F)
left = len(A) / F - tin; sp = min(1., max(.12, (left - .05) / (NC / F)))
st = last[4] if cl == last[0] else stats(sample(A, tin, NC, sp))
zz = o.get('z', 1.12); zz = zz[1] if isinstance(zz, tuple) else zz; oc = dict(o, z=(zz, zz * 1.05))
bgf = lambda k: grade(move(A[min(len(A) - 1, int(tin * F + k * sp))].astype(np.float32), k, NC, oc), st, o)
bg = (grade(move(f, k, NC, oc), st, o) for k, f in enumerate(take(A, tin, NC, sp)))
if card.get('kind') == 'park':   # the real mark sits where the lights of the park drew it
    f0 = bgf(int(.5 * F)); mx = f0.max(2); mn = f0.min(2); m = ((mx > .42) & ((mx - mn) / np.maximum(mx, 1e-3) > .22)).astype(np.uint8)
    m = cv2.dilate(m, np.ones((25, 25), np.uint8)); n_, lab, stt, _ = cv2.connectedComponentsWithStats(m); j = 1 + int(np.argmax(stt[1:, cv2.CC_STAT_AREA]))
    x_, y_, w_, h_ = stt[j, :4]; x_ += 12; y_ += 12; w_ -= 24; h_ -= 24
    lw = min(w_ * card.get('fit', 1.0), W * .9); geo = (lw, x_ + w_ / 2 + card.get('dx', 0), y_ + h_ / 2 + card.get('dy', 0), min(H * .86, y_ + h_ + H * .085)); print('park logo box', x_, y_, w_, h_)
else:
    geo = (W * card.get('lw', .70), W / 2, H * card.get('y', .43), H * card.get('row', .665))
for k, x in enumerate(card_frames(bg, geo)):
    put(x, q); q += 1
    if k in (int(.75 * F), NC - 4): thumbs.append(np.clip(x * 255, 0, 255).astype(np.uint8))
enc.stdin.close(); enc.wait()

# ---- sound: the place first, the same track far away, then the whole band until the end
def dec(p):
    x = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(x, np.float32).reshape(-1, 2).copy()
fl = lambda x, b, k, n=2: sosfilt(butter(n, b, k, fs=SR, output='sos'), x, axis=0).astype(np.float32)
N = int(E * SR); Msrc = dec(f"{D}/{C['song']}"); Msrc = Msrc / np.percentile(np.abs(Msrc), 99.5) * .62
b0, b1 = C['body']; src = lambda b: int((C['phase'] + b * BT) * SR); X = int(.012 * SR)
loop = Msrc[src(b0):src(b1)].copy(); w = np.linspace(0, 1, X)[:, None].astype(np.float32)
loop[-X:] = loop[-X:] * (1 - w) + Msrc[src(b0) - X:src(b0)] * w
LL = len(loop); off = int(round((C.get('start', b0) - b0) * BT * SR)); idx = (np.arange(N) - int(T0 * SR) + off) % LL
mus = loop[idx]
k = np.clip((np.arange(N) / SR - (T0 - .06)) / .10, 0, 1)[:, None].astype(np.float32) if T0 > 0 else np.ones((N, 1), np.float32)
out = mus * k
if T0 > 0:
    far = fl(mus, 190, 'low', 4) * .85; rise = np.clip(np.arange(N) / SR / max(T0, .1), 0, 1)[:, None].astype(np.float32)
    out += far * (1 - k) * (.35 + .65 * rise)
    def amb(n, lo, hi, g):
        x = dec(f'{D}/../v2/sfx/{n}.mp3'); x = x[int(1.2 * SR):]; y = x
        while len(y) < int((T0 + 1) * SR): y = np.concatenate([y, x])
        y = fl(fl(y[:int((T0 + .6) * SR)], lo, 'high'), hi, 'low'); y = y / max(np.percentile(np.abs(y), 99.7), .01) * g
        n_ = len(y); e = np.ones(n_, np.float32); a = int(.35 * SR); e[:a] = np.linspace(0, 1, a); z = int(.7 * SR); e[-z:] = np.linspace(1, 0, z)
        return y * e[:, None]
    for n_, lo, hi, g in (('crowd', 90, 2600, .34), ('night', 120, 5000, .16)):
        a = amb(n_, lo, hi, g); out[:len(a)] += a[:N]
out = np.tanh(out * 1.12); out *= .80 / np.abs(out).max(); z = int(C.get('end', 1.5) * SR); out[-z:] *= (np.linspace(1, 0, z)[:, None] ** 1.3)
wv = wave.open(f'{D}/out/{NAME}.wav', 'wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((out * 32767).astype(np.int16).tobytes()); wv.close()
r = subprocess.run(['ffmpeg', '-nostdin', '-i', f'{D}/out/{NAME}.wav', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
g = -13 - float(re.search(r'"input_i" : "([^"]+)', r)[1])
subprocess.run(f"ffmpeg -nostdin -v error -y -i {D}/out/{NAME}.v.mp4 -i {D}/out/{NAME}.wav -af volume={g:.2f}dB,aresample=192000,alimiter=limit=.78:attack=3:release=80:level=0,aresample=48000 "
               f"-c:v libx264 -preset medium -crf {C.get('crf', 19)} -pix_fmt yuv420p -c:a aac -b:a 224k -movflags +faststart -shortest {D}/out/{NAME}.mp4", shell=True, check=True)
os.remove(f'{D}/out/{NAME}.v.mp4')
n = len(thumbs); sh = np.concatenate([cv2.resize(t_, (270, 480)) for t_ in thumbs], 1); cv2.imwrite(f'{D}/out/{NAME}.jpg', sh, [cv2.IMWRITE_JPEG_QUALITY, 85])
print(NAME, 'dur %.2f' % E, 'T0 %.2f' % T0, 'shots', len(segs), 'card frames', NC, 'gain %.1f' % g)
