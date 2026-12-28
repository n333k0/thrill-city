# The blue hour films, second look: clean like the reference (almost no grain), one blue that turns cyan in the lights.
# python3 film2.py FILM [s] [v] [cap] [ends=lp,start,none,full]   -> out2/FILM[-s][-v][-cap][-END].mp4  (lp has no suffix)
import sys, subprocess, numpy as np, cv2, scipy.io.wavfile as wav, scipy.signal as sg, os, json, runpy
S = '/tmp/claude-0/s/474483037526/scratchpad'; D = S + '/v4/q'
A_ = sys.argv[1:]; FILM = A_[0]; vert = 'v' in A_; short = 's' in A_; cap = 'cap' in A_
ENDS = next((a[5:].split(',') for a in A_ if a.startswith('ends=')), ['lp'])
NAME = FILM + ('-s' if short else '') + ('-v' if vert else '') + ('-cap' if cap else '')
F_ = runpy.run_path(D + '/defs.py')['FILMS'][FILM]; C = F_['short' if short else 'long']
W, H = (720, 1280) if vert else (960, 720); F = 24; BT = 60 / 123.94
LOGO = '/home/user/thrill-city/brand/logo/thrill-city.png'; ROW = S + '/v3/l3/row_v.png'
X, INP, LINES, TEXT = F_['X'], F_['INP'], F_['lines'], F_['text']; SH, CUT, VO, CB = C['SH'], C['CUT'], C['VO'], C['CB']
TOPEN = CUT[-1]; TCARD = TOPEN + 4 * BT; E = TCARD + CB * BT; NT = round(E * F)
GRAIN = float(os.environ.get('GRAIN', .0075)); VIGN = .05
LUM = np.float32([.114, .587, .299])
def norm(t): t = np.float32(t); return t / float(t @ LUM)
T_LO, T_HI = norm([2.30, 1.00, .40]), norm([1.62, 1.34, .44])       # shadows a deep blue, the lights go cyan
def load(c):
    p = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f'{D}/m/{c}.mp4', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return np.frombuffer(p, np.uint8).reshape(-1, 834, 1112, 3)
def fit(fr, c, u):
    h, w = fr.shape[:2]; z = 1.03 + .03 * u
    if vert: cw = h * 9 / 16 / z; ch = h / z; cx = np.clip(X.get(c, .5) * w, cw / 2, w - cw / 2); cy = h / 2
    else: cw = w / z; ch = h / z; cx = w / 2; cy = h / 2
    M = np.float32([[W / cw, 0, -(cx - cw / 2) * W / cw], [0, H / ch, -(cy - ch / 2) * H / ch]])
    return cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def stats(A):
    x = np.concatenate([f[::4, ::4].reshape(-1, 3) for f in A[:16:4]]).astype(np.float32) / 255; y = x @ LUM
    return np.percentile(y, 2), np.percentile(y, 50)
def grade(x, st):
    p2, p50 = st; x = np.clip(x / 255 - (p2 - .03), 0, None)
    m = max(p50 - (p2 - .03), .03); gam = np.clip(np.log(.20) / np.log(m), .8, 1.25); x = np.power(np.clip(x, 0, 1.3), gam)
    y = (x @ LUM)[..., None]; B_, G_, R_ = x[..., 0], x[..., 1], x[..., 2]
    warm = np.clip((R_ - B_ + .02) * 5, 0, 1)[..., None]                 # the bulbs keep their own colour
    t = np.clip(y / .55, 0, 1); duo = y * (T_LO * (1 - t) + T_HI * t) * .96 + .010
    x = (x * .30 + duo * .70) * (1 - warm) + (x * np.float32([.82, .98, 1.08])) * warm
    hal = cv2.GaussianBlur((warm * y)[..., 0], (0, 0), 7)[..., None] * np.float32([.10, .32, .75])
    return x * .98 + .010 + hal * .55
rng = np.random.default_rng(11); PL = []
for i in range(12):
    g = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .8) * 2.0
    c = cv2.resize(rng.normal(0, 1, (H // 3, W // 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * .55
    PL.append((g + c)[..., None])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); VIG = (1 - VIGN * (((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2))[..., None]
def finish(x, k):
    wv = (np.sin(k * .37) * .35 + np.sin(k * .11 + 1) * .3, np.sin(k * .29 + 2) * .3)
    x = cv2.warpAffine(x, np.float32([[1, 0, wv[0]], [0, 1, wv[1]]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * VIG
    y = (x @ LUM)[..., None]
    return x + PL[int(rng.integers(0, 12))] * GRAIN * (1.1 - .8 * np.clip(y, 0, 1))
def caps():
    out = {}
    if not cap: return out
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(D + '/Archivo.ttf', int(H * (.0165 if vert else .0235))); f.set_variation_by_axes([600, 100])
    for i, t0 in VO:
        t = TEXT[i].upper(); sp = f.size * .16; ws = [f.getlength(ch) for ch in t]; tw = sum(ws) + sp * (len(t) - 1)
        im = Image.new('L', (W, int(f.size * 2)), 0); d = ImageDraw.Draw(im); x = (W - tw) / 2
        for ch, w_ in zip(t, ws): d.text((x, f.size * .3), ch, font=f, fill=255); x += w_ + sp
        out[i] = (np.asarray(im, np.float32) / 255, t0 - .05, t0 + LINES[i][1] - LINES[i][0] + .3)
    return out
CAPS = caps(); CAPCOL = np.float32([.44, .76, .99])
def captions(x, t):
    for i, (im, a, b) in CAPS.items():
        if a <= t < b:
            al = min(1, (t - a) / .18, (b - t) / .25); y0 = int(H * (.80 if vert else .87)); A = (im * al)[..., None]; sh = cv2.GaussianBlur(im, (0, 0), 5)[..., None] * al * .55
            x[y0:y0 + im.shape[0]] = x[y0:y0 + im.shape[0]] * (1 - np.clip(sh, 0, 1)) * (1 - A) + CAPCOL * A
    return x
L = cv2.imread(LOGO, -1).astype(np.float32) / 255
def place(lw, cx, cy):
    s = lw / L.shape[1]; l = cv2.resize(L, (int(lw), int(L.shape[0] * s)), interpolation=cv2.INTER_AREA)
    Pm = np.zeros((H, W, 4), np.float32); x0 = int(cx - l.shape[1] / 2); y0 = int(cy - l.shape[0] / 2)
    Pm[y0:y0 + l.shape[0], x0:x0 + l.shape[1]] = l; return Pm
def parts(Pm):
    c = Pm[..., :3]; a = Pm[..., 3]; mx = c.max(2); mn = c.min(2); s = (mx - mn) / np.maximum(mx, 1e-3); b, g, r = c[..., 0], c[..., 1], c[..., 2]
    rose = ((r > g * 1.25) & (b > g * 1.02) & (s > .25)).astype(np.float32); cream = ((s < .25) & (mx > .55)).astype(np.float32) * (1 - rose); gold = np.clip(1 - rose - cream, 0, 1)
    return [cv2.GaussianBlur(m, (0, 0), 1.2) * a for m in (gold, rose, cream)]
def flick(t, t0, pat):
    if t < t0: return 0.
    u = t - t0; on = True; acc = 0
    for d in pat:
        if u < acc + d: return (1. if on else .10)
        acc += d; on = not on
    return 1. + .035 * np.sin(u * 41) * np.sin(u * 7.3)
PATS = [(.05, .07, .04, .11, .09, .05), (.04, .05, .06, .04, .12, .06, .03, .05), (.06, .08, .05, .04)]; T_ON = (.30, .62, .95)
rw = W if vert else int(W * .62); ROWI = cv2.imread(ROW, -1).astype(np.float32) / 255; ROWI = cv2.resize(ROWI, (rw, int(ROWI.shape[0] * rw / ROWI.shape[1])), interpolation=cv2.INTER_AREA)
PM = place(W * (.70 if vert else .36), W / 2, H * (.43 if vert else .44)); MK = parts(PM); COL = PM[..., :3]; ROWY = H * (.665 if vert else .755)
def card(x, t):
    u = np.clip(t / .9, 0, 1); u = u * u * (3 - 2 * u)
    if u > 0: x = cv2.GaussianBlur(x, (0, 0), .5 + (15 if vert else 11) * u)
    x = x * (1 - .50 * u)
    A = sum(MK[i] * min(flick(t, T_ON[i], PATS[i]), 1.06) for i in range(3))[..., None]
    sh = cv2.GaussianBlur(A[..., 0], (0, 0), 16)[..., None]; x = x * (1 - .35 * np.clip(sh, 0, 1))
    glow = cv2.GaussianBlur(COL * A, (0, 0), 14) * .55 + cv2.GaussianBlur(COL * A, (0, 0), 44) * .45
    x = x * (1 - np.clip(A, 0, 1)) + COL * A + glow
    e = np.clip((t - 1.55) / .7, 0, 1); e = e * e * (3 - 2 * e)
    if e > 0:
        y0 = int(ROWY - ROWI.shape[0] / 2); x0 = (W - rw) // 2
        x[y0:y0 + ROWI.shape[0], x0:x0 + rw] = x[y0:y0 + ROWI.shape[0], x0:x0 + rw] * (1 - ROWI[..., 3:] * e) + ROWI[..., :3] * ROWI[..., 3:] * e * .93
    return x
O = D + '/out2'; os.makedirs(O, exist_ok=True); PIC = f'{O}/{NAME}.pic.mp4'
def picture():
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(F), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', PIC + '.tmp.mp4'], stdin=subprocess.PIPE)
    thumbs = []; k = 0; LAST = SH[-1]
    for c, a, b in zip(SH, CUT, CUT[1:] + [E]):
        A = load(c); st = stats(A); n0 = round(a * F); n = round(b * F) - n0; last = len(A) - 1; i_ = INP.get(c, .3) * F
        if c == LAST and b == E: nb = round(TCARD * F) - n0; sp2 = max(.15, (last - i_ - nb) / max(1, n - nb))       # under the logo the same take goes on, slower
        else: nb = n; sp = min(1., (last - i_) / max(1, n))
        for j in range(n):
            pos = i_ + (j if j < nb else nb + (j - nb) * sp2) if nb < n else i_ + j * sp
            i0 = int(min(pos, last)); fr = A[i0].astype(np.float32); i1 = min(i0 + 1, last); fa = pos - i0
            if fa > .04 and i1 != i0: fr = fr * (1 - fa) + A[i1].astype(np.float32) * fa
            x = grade(fit(fr, c, j / max(1, n - 1)), st); t = k / F
            x = card(x, t - TCARD) if t >= TCARD else captions(x, t)
            x = finish(x, k); enc.stdin.write(np.clip(x * 255, 0, 255).astype(np.uint8).tobytes())
            if j == n // 2 or (nb < n and j in (nb // 2, n - 4)): thumbs.append(np.clip(x * 255, 0, 255).astype(np.uint8))
            k += 1
        del A
    enc.stdin.close(); enc.wait(); os.replace(PIC + '.tmp.mp4', PIC)
    th = [cv2.resize(t, (int(W * 300 / H), 300)) for t in thumbs]; cv2.imwrite(f'{O}/{NAME}.jpg', np.hstack(th), [cv2.IMWRITE_JPEG_QUALITY, 82])
# ---- sound ------------------------------------------------------------------------------------
SR = 48000; N = int(E * SR); tt = np.arange(N) / SR
def rd(p, t0=0, dur=None):
    a = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(t0)] + (['-t', str(dur)] if dur else []) + ['-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).reshape(-1, 2).copy()
def rms(x): return float(np.sqrt((x ** 2).mean()) + 1e-9)
def lp(x, hz, o=3): return sg.lfilter(*sg.butter(o, hz / (SR / 2)), x, axis=0).astype(np.float32)
def base():
    bed = rd(D + '/bed_dr5.wav'); bed = np.tile(bed, (3, 1))[:N]; bed = bed / rms(bed) * .068
    night = rd(S + '/v2/sfx/night.mp3'); night = np.tile(night, (int(N / len(night)) + 2, 1))[:N]; night = night / rms(night) * .010
    duck = np.ones(N, np.float32); vo = rd(D + '/' + F_['vo']); b1, a1 = sg.butter(2, 105 / (SR / 2), 'high'); vo = sg.lfilter(b1, a1, vo, axis=0).astype(np.float32)
    vmix = np.zeros((N, 2), np.float32); nl = len(LINES)
    for i, t0 in VO:
        a, b = LINES[i]; pa = max(a - .07, (LINES[i - 1][1] + a) / 2 if i else 0); pb = min(b + .30, (b + LINES[i + 1][0]) / 2 if i < nl - 1 else b + .4)
        seg = vo[int(pa * SR):int(pb * SR)].copy(); f = int(.02 * SR); seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
        s0 = int((t0 - (a - pa)) * SR); seg = seg[:N - s0]; vmix[s0:s0 + len(seg)] += seg; d0 = max(0, s0 - int(.2 * SR)); duck[d0:s0 + len(seg) + int(.3 * SR)] = .62
    vmix = vmix / rms(vmix[np.abs(vmix).max(1) > .01]) * .085
    ir = (np.random.default_rng(5).normal(0, 1, (int(.9 * SR), 2)) * np.exp(-np.arange(int(.9 * SR)) / (.22 * SR))[:, None]).astype(np.float32)
    wet = np.stack([sg.fftconvolve(vmix[:, c], ir[:, c])[:N] for c in (0, 1)], 1); vmix = vmix + wet / rms(wet) * rms(vmix) * .16
    duck = sg.lfilter(*sg.butter(1, 4 / (SR / 2)), duck); return bed, night, duck, vmix
PH = 7.188; TF = CUT[-2]
def sound(end, bed, night, duck, vmix):
    tr = rd(S + '/tc/DR5-48.wav'); g = rms(tr[int(PH * SR):int((PH + 8) * SR)]); in_f = np.clip(tt / 1.2, 0, 1) ** .7; mix = vmix.copy()
    nf = np.clip(tt / 1.0, 0, 1)
    if end == 'full':        # far while the lights come on, then the whole band with the carousel
        mix += bed * (in_f * np.clip((TOPEN + .25 - tt) / 1.2, 0, 1) * duck)[:, None] + night * (nf * np.clip((TOPEN - tt) / 1.5, 0, 1))[:, None]
        far0 = PH + 16 * BT - (TOPEN - TF); far = lp(tr[int(far0 * SR):int((far0 + TOPEN - TF) * SR)], 210)
        s0 = int(TF * SR); up = np.linspace(0, 1, len(far)) ** 1.6; mix[s0:s0 + len(far)] += far / g * .068 * up[:, None]
        s1 = int(TOPEN * SR); full = tr[int(PH * SR):int((PH + E - TOPEN + .1) * SR)][:N - s1] / g * .086; f = int(.012 * SR); full[:f] *= np.linspace(0, 1, f)[:, None]; mix[s1:s1 + len(full)] += full
        fade = 1.6
    elif end == 'lp':        # the party is heard through the walls and never opens: a door that stays almost shut
        mix += bed * (in_f * (1 - .45 * np.clip((tt - TOPEN) / 3, 0, 1)) * duck)[:, None] + night * nf[:, None]
        t0 = PH + 16 * BT - (TOPEN - TF); seg = tr[int(t0 * SR):int((t0 + E - TF) * SR)] / g; a = lp(seg, 170); b = lp(seg, 620, 2)
        ts = np.arange(len(seg)) / SR + TF; w = np.clip((ts - TOPEN) / (E - TOPEN), 0, 1) ** 1.3 * .75
        lev = np.where(ts < TOPEN, .060 * ((ts - TF) / (TOPEN - TF)) ** 1.5, .060 + .050 * np.clip((ts - TOPEN) / 2.5, 0, 1))
        s0 = int(TF * SR); seg = (a * (1 - w)[:, None] + b * w[:, None]) * lev[:, None]; seg = seg[:N - s0]; mix[s0:s0 + len(seg)] += seg; fade = 2.2
    elif end == 'start':     # no music until the sign lights up: then the track only starts, and the film is over
        mix += bed * (in_f * np.clip((TCARD + .3 - tt) / .9, 0, 1) * duck)[:, None] + night * (nf * np.clip((TCARD + .2 - tt) / .8, 0, 1))[:, None]
        s1 = int(TCARD * SR); full = tr[int(PH * SR):int((PH + E - TCARD + .1) * SR)][:N - s1] / g * .092; f = int(.008 * SR); full[:f] *= np.linspace(0, 1, f)[:, None]; mix[s1:s1 + len(full)] += full
        fade = .22
    else:                    # none: only the place and the bed
        mix += bed * (in_f * duck * (1 + .35 * np.clip((tt - TF) / 4, 0, 1)))[:, None] + night * nf[:, None]; fade = 2.6
    mix *= np.clip((E - tt) / fade, 0, 1)[:, None]; return np.tanh(mix * 1.6) / 1.6
def mux(end, mix):
    out = f'{O}/{NAME}{"" if end == "lp" else "-" + end}'
    wav.write(out + '.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    r = subprocess.run(['ffmpeg', '-nostdin', '-i', out + '.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(json.loads(r[r.rindex('{'):])['input_i']); gdb = min(-14 - I, 9.5)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', PIC, '-i', out + '.wav', '-af', f'volume={gdb}dB,alimiter=limit=0.84:level=disabled', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-movflags', '+faststart', out + '.mp4'], check=True)
    os.remove(out + '.wav'); print(os.path.basename(out), 'dur %.2f' % E, 'open %.2f' % TOPEN, 'card %.2f' % TCARD, 'gain %.1f' % gdb, flush=True)
if 'pic' in A_ or not os.path.exists(PIC): picture()
if 'nosound' not in A_:
    B = base()
    for e in ENDS: mux(e, sound(e, *B))
