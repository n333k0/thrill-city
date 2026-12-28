# The shorts made from the owner's ten pictures, and the handheld essay: one look per film, a quiet start with a voice,
# then the track opens with a fast run of images (one picture on every eighth note), then the film lands.
# python3 kv.py FILM [w] [cap] [pic] [nosound]   -> out/FILM[-w][-cap].mp4   (9:16 unless w, which is 4:3)
import sys, subprocess, numpy as np, cv2, scipy.io.wavfile as wav, scipy.signal as sg, os, json, runpy
S = '/tmp/claude-0/s/474483037526/scratchpad'; D = S + '/v5'
A_ = sys.argv[1:]; FILM = A_[0]; wide = 'w' in A_; cap = 'cap' in A_
NAME = FILM + ('-w' if wide else '') + ('-cap' if cap else '')
DEF = runpy.run_path(D + '/kvdefs.py'); F_ = DEF['FILMS'][FILM]; CL = DEF['CLIPS']
W, H = (960, 720) if wide else (720, 1280); F = 24; TR = F_['track']; BT = 60 / TR['bpm']; MODE = F_['grade']
LOGO = '/home/user/thrill-city/brand/logo/thrill-city.png'; ROW = S + '/v3/l3/row_v.png'
GRAIN = float(os.environ.get('GRAIN', .0075)); VIGN = .05; LUM = np.float32([.114, .587, .299])
def norm(t): t = np.float32(t); return t / float(t @ LUM)
TON = dict(blue=(norm([2.20, 1.00, .46]), norm([1.36, 1.12, .76]), .66), warm=(norm([.40, .62, 2.00]), norm([.52, 1.02, 1.52]), .50))      # blue: deep in the shadows, pale ice in the lights (never neon)
MID = dict(bw=.19, blue=.20, warm=.20, real=.22)[MODE]; MIDS = dict(print=.30)
# ---- the timeline: quiet shots in seconds, the run in eighth notes, the landing in beats ----------------
SEG = []; t = 0.
for c, i, n, *o in F_['pre']: SEG.append(dict(c=c, i=i, a=t, b=t + n, o=(o[0] if o else {}), k='pre')); t += n
TB = t                                                      # the track opens here
for j, (c, i, *o) in enumerate(F_['burst']): SEG.append(dict(c=c, i=i, a=TB + j * BT / 2, b=TB + (j + 1) * BT / 2, o=dict(dict(keep=.25), **(o[0] if o else {}), z=0), k='run'))
t = TB + len(F_['burst']) * BT / 2
for c, i, n, *o in F_['post']: SEG.append(dict(c=c, i=i, a=t, b=t + n * BT, o=(o[0] if o else {}), k='post')); t += n * BT
END = F_['end']; TCARD = t; E = t + END['beats'] * BT; NT = round(E * F)
if END['kind'] == 'card': SEG[-1]['b'] = E; SEG[-1]['card'] = TCARD        # under the logo the same take goes on
elif wide: W_ = END['wide']; SEG.append(dict(c=W_['clip'], i=W_.get('i', 0), a=t, b=E, o=dict(W_.get('o', {})), k='post', card=t))   # the sign does not fit 4:3: the logo comes over another take, never over the sign (one logo only)
else: SEG.append(dict(c=END['clip'], i=END.get('i', 0), a=t, b=E, o=dict(END.get('o', {})), k='sign'))
for s_ in SEG: s_['o'] = dict(F_.get('tone', {}).get(s_['c'], {}), **s_['o'])      # what a take needs to sit in this film's one colour
def when(x): return x if not isinstance(x, str) else TB + float(x[1:]) * BT      # 'b4' = four beats after the track opens
VO = [(i, when(x)) for i, x in F_.get('VO', [])]; LINES = F_.get('lines', []); TEXT = F_.get('text', [])
# ---- picture ---------------------------------------------------------------------------------------
LEN = {}
def cliplen(c):
    if c not in LEN:
        p = S + '/' + CL[c]['f']
        LEN[c] = 1e9 if p.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) else float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
    return LEN[c]
def frames(c, t_in, pos):
    """the frames of a take at the positions pos (in frames after t_in); a still gives the same picture every time"""
    info = CL[c]; p = S + '/' + info['f']; n = len(pos)
    if p.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): im = cv2.imread(p); return [im] * n, True
    dur = max(pos) / F + .25
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip().split(',')
    w, h = int(r[0]), int(r[1]); sc = min(1., 1280 / max(w, h)); w2, h2 = int(w * sc) // 2 * 2, int(h * sc) // 2 * 2
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-ss', str(t_in), '-t', str(dur), '-vf', f'fps={F},scale={w2}:{h2}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    A = np.frombuffer(raw, np.uint8).reshape(-1, h2, w2, 3); out = []
    for q in pos:
        q = min(q, len(A) - 1); i0 = int(q); i1 = min(i0 + 1, len(A) - 1); fa = q - i0
        out.append(A[i0] if fa < .04 or i1 == i0 else (A[i0].astype(np.float32) * (1 - fa) + A[i1].astype(np.float32) * fa))
    return out, False
def fit(fr, c, u, o, still):
    h, w = fr.shape[:2]; fx, fy = o.get('f' + ('w' if wide else 'v'), CL[c].get('w' if wide else 'v', (.5, .5)))
    z0 = o.get('z', .03); z = 1.0 + o.get('zb', 0) + (.02 + z0 * u if z0 else 0) + (o.get('push', 0) * u)
    if still: z = 1.0 + o.get('z0', .04) + o.get('push', .05) * u
    s = max(W / w, H / h) * z; cw, ch = W / s, H / s
    dx, dy = o.get('pan', (0, 0)); cx = np.clip((fx + dx * (u - .5)) * w, cw / 2, w - cw / 2); cy = np.clip((fy + dy * (u - .5)) * h, ch / 2, h - ch / 2)
    if 'path' in o and not wide:                            # vertical: the framing follows the subject, eased between (part of the shot, focus) points
        P = o['path']; k = max(0, min(len(P) - 2, sum(u >= q[0] for q in P) - 1)); v = np.clip((u - P[k][0]) / (P[k + 1][0] - P[k][0]), 0, 1); v = v * v * (3 - 2 * v)
        cx = np.clip((P[k][1] + (P[k + 1][1] - P[k][1]) * v) * w, cw / 2, w - cw / 2)
    M = np.float32([[s, 0, -(cx - cw / 2) * s], [0, s, -(cy - ch / 2) * s]])
    if o.get('tilt') or o.get('rot'): M = (cv2.getRotationMatrix2D((W / 2, H / 2), o.get('rot', 0) + o.get('tilt', 0) * (u - .5), 1.0) @ np.vstack([M, [0, 0, 1]])).astype(np.float32)
    return cv2.warpAffine(np.asarray(fr, np.float32), M, (W, H), flags=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
def stats(fr):
    x = np.concatenate([np.asarray(f)[::6, ::6].reshape(-1, 3) for f in fr[::max(1, len(fr) // 5)]]).astype(np.float32) / 255; y = x @ LUM
    return np.percentile(y, 2), np.percentile(y, 50)
def grade(x, st, o):
    p2, p50 = st; mode = o.get('grade', MODE); x = np.clip(x / 255 - (p2 - .03), 0, None)
    m = max(p50 - (p2 - .03), .03); gam = o.get('gam') or np.clip(np.log(o.get('mid', MIDS.get(mode, MID))) / np.log(m), .8, 1.25); x = np.power(np.clip(x, 0, 1.3), gam)
    y = (x @ LUM)[..., None]
    if mode == 'bw':                                        # silver: soft shoulder, a glow around the lights
        y2 = y * 1.22 / (1 + .22 * y); hal = cv2.GaussianBlur(np.clip(y[..., 0] - .55, 0, 1), (0, 0), 9)[..., None] * .30
        return (y2 + hal) * np.float32([1.012, 1.0, .988]) * .97 + .014
    if mode == 'print':                                     # an old print filmed in low light: paper never goes white
        x = (x * .78 + y * .22) * np.float32([.92, .98, 1.0]); return x * o.get('gain', .80) * .97 + .016
    if mode == 'real':                                      # phone footage: its own colour, a little softer and flatter
        x = x * .86 + y * .14; x = x * 1.10 / (1 + .10 * x); return x * .97 + .014
    lo, hi, mix = TON[mode]; mix = o.get('mix', mix); B_, R_ = x[..., 0], x[..., 2]
    keep = (np.clip((R_ - B_ - .16) * 5, 0, 1) * np.clip((y[..., 0] - .30) * 4, 0, 1))[..., None] * o.get('keep', .5) if mode == 'blue' else 0.   # the bulbs keep some of their own colour
    tt_ = np.clip(y / .55, 0, 1); duo = y * (lo * (1 - tt_) + hi * tt_) * .96 + .010
    x = (x * (1 - mix) + duo * mix) * (1 - keep) + (x * np.float32([.82, .98, 1.08])) * keep
    hal = cv2.GaussianBlur(np.clip(y[..., 0] - .6, 0, 1), (0, 0), 8)[..., None] * (hi * .22)
    return x * .98 + .010 + hal
rng = np.random.default_rng(11); PL = []
for i in range(12):
    g = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .8) * 2.0
    c = cv2.resize(rng.normal(0, 1, (H // 3, W // 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * .55
    PL.append((g + c)[..., None])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); VIG = (1 - VIGN * (((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2))[..., None]
def finish(x, k, shake=0.):
    wv = (np.sin(k * .37) * .35 + np.sin(k * .11 + 1) * .3, np.sin(k * .29 + 2) * .3)
    if shake: wv = (wv[0] + shake * (np.sin(k * .83) * 2.2 + np.sin(k * .31 + 2) * 3.0), wv[1] + shake * (np.sin(k * .71 + 1) * 2.6 + np.sin(k * .23) * 3.4))
    x = cv2.warpAffine(x, np.float32([[1, 0, wv[0]], [0, 1, wv[1]]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * VIG
    y = (x @ LUM)[..., None]
    return x + PL[int(rng.integers(0, 12))] * GRAIN * (1.1 - .8 * np.clip(y, 0, 1))
# captions (only in the cap version): small white sentence case, a few words at a time, like the reference
def autocaps():
    out = []
    for i, t0 in VO:
        a, b = LINES[i]; ch = []; cur = []
        for w_ in TEXT[i].split():
            if cur and len(' '.join(cur + [w_])) > 25: ch.append(' '.join(cur)); cur = [w_]
            else: cur.append(w_)
        ch.append(' '.join(cur)); tot = sum(len(c) for c in ch); t = t0
        for j, c in enumerate(ch): d = (b - a) * len(c) / tot; out.append((t, t + d + (.25 if j == len(ch) - 1 else 0), c)); t += d
    return out
def caps():
    out = []
    if not cap: return out
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(S + '/v4/q/Archivo.ttf', int(H * (.0215 if not wide else .034))); f.set_variation_by_axes([560, 100])
    for a, b, txt in F_.get('caps') or autocaps():
        tw = f.getlength(txt); im = Image.new('L', (W, int(f.size * 1.9)), 0); ImageDraw.Draw(im).text(((W - tw) / 2, f.size * .3), txt, font=f, fill=255)
        out.append((np.asarray(im, np.float32) / 255, when(a), when(b)))
    return out
CAPS = caps()
def captions(x, t):
    for im, a, b in CAPS:
        if a <= t < b:
            y0 = int(H * (.765 if not wide else .84)); A = im[..., None]; sh = np.clip(cv2.GaussianBlur(im, (0, 0), 2.5) * 1.5 + cv2.GaussianBlur(im, (0, 0), 9) * 1.3, 0, .82)[..., None]      # a soft dark halo, so the words read on the pale prints too
            x[y0:y0 + im.shape[0]] = x[y0:y0 + im.shape[0]] * (1 - np.clip(sh, 0, 1)) * (1 - A) + A * .96
    return x
# the end card (one logo, the partners below in white)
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
vert = not wide; rw = W if vert else int(W * .62); ROWI = cv2.imread(ROW, -1).astype(np.float32) / 255; ROWI = cv2.resize(ROWI, (rw, int(ROWI.shape[0] * rw / ROWI.shape[1])), interpolation=cv2.INTER_AREA)
PM = place(W * (.70 if vert else .36), W / 2, H * (.43 if vert else .44)); MK = parts(PM); COL = PM[..., :3]; ROWY = H * (.665 if vert else .755)
def row(x, e, cy, dark=0.):
    y0 = int(cy - ROWI.shape[0] / 2); x0 = (W - rw) // 2; a = ROWI[..., 3:]
    if dark:
        band = np.exp(-((yy[:, :1] - cy) / (ROWI.shape[0] * .9)) ** 2)[..., None]; x = x * (1 - dark * e * band)
    x[y0:y0 + ROWI.shape[0], x0:x0 + rw] = x[y0:y0 + ROWI.shape[0], x0:x0 + rw] * (1 - a * e) + ROWI[..., :3] * a * e * .93
    return x
def card(x, t):
    u = np.clip(t / .9, 0, 1); u = u * u * (3 - 2 * u)
    if u > 0: x = cv2.GaussianBlur(x, (0, 0), .5 + (15 if vert else 11) * u)
    x = x * (1 - .50 * u)
    A = sum(MK[i] * min(flick(t, T_ON[i], PATS[i]), 1.06) for i in range(3))[..., None]
    sh = cv2.GaussianBlur(A[..., 0], (0, 0), 16)[..., None]; x = x * (1 - .35 * np.clip(sh, 0, 1))
    glow = cv2.GaussianBlur(COL * A, (0, 0), 14) * .55 + cv2.GaussianBlur(COL * A, (0, 0), 44) * .45
    x = x * (1 - np.clip(A, 0, 1)) + COL * A + glow
    e = np.clip((t - 1.55) / .7, 0, 1); e = e * e * (3 - 2 * e)
    return row(x, e, ROWY) if e > 0 else x
def sign(x, t):                                            # the sign in the picture is the logo: only the partners come in below it
    e = np.clip((t - END.get('row_at', 1.6)) / .8, 0, 1); e = e * e * (3 - 2 * e)
    return row(x, e, H * END['rowy' + ('w' if wide else 'v')], dark=END.get('dark', .45)) if e > 0 else x
O = D + '/out'; os.makedirs(O, exist_ok=True); PIC = f'{O}/{NAME}.pic.mp4'
def picture():
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(F), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', PIC + '.tmp.mp4'], stdin=subprocess.PIPE)
    thumbs = []; k = 0; STC = {}
    for s in SEG:
        n0 = round(s['a'] * F); n = round(s['b'] * F) - n0; o = s['o']; sp = o.get('sp', 1.)
        if n <= 0: continue
        nb = round(s['card'] * F) - n0 if 'card' in s else n
        if 'card' in s:                                    # under the logo the take slows down so it never runs out and never freezes
            sp2 = float(np.clip(((cliplen(s['c']) - s['i']) * F - 2 - nb * sp) / max(1, n - nb), .15, sp)); pos = [j * sp if j < nb else nb * sp + (j - nb) * sp2 for j in range(n)]
        else: pos = [j * sp for j in range(n)]
        fr, still = frames(s['c'], s['i'], pos)
        key = (s['c'], s['k'] == 'run'); st = STC.get(key) if o.get('same', True) and key in STC else stats(fr); STC[key] = st
        for j in range(n):
            x = grade(fit(fr[j], s['c'], j / max(1, n - 1), o, still), st, o); t = k / F
            if 'card' in s and j >= nb: x = card(x, t - s['card'])
            elif s['k'] == 'sign': x = sign(x, t - s['a'])
            else: x = captions(x, t)
            x = finish(x, k, o.get('shake', 0.)); enc.stdin.write(np.clip(x * 255, 0, 255).astype(np.uint8).tobytes())
            if (s['k'] != 'run' and j == n // 2) or (s['k'] == 'run' and j == 2) or ('card' in s and j == n - 4) or (s['k'] == 'sign' and j == n - 4): thumbs.append(np.clip(x * 255, 0, 255).astype(np.uint8))
            k += 1
        del fr
    enc.stdin.close(); enc.wait(); os.replace(PIC + '.tmp.mp4', PIC)
    th = [cv2.resize(t, (int(W * 260 / H), 260)) for t in thumbs]; rows = [np.hstack(th[i:i + 14]) for i in range(0, len(th), 14)]
    wmax = max(r.shape[1] for r in rows); rows = [np.pad(r, ((0, 0), (0, wmax - r.shape[1]), (0, 0))) for r in rows]
    cv2.imwrite(f'{O}/{NAME}.jpg', np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 82])
# ---- sound: the place, the voice, the party far away, then the whole band until the end ---------------
SR = 48000; N = int(E * SR); tt = np.arange(N) / SR
def rd(p, t0=0, dur=None):
    a = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(t0)] + (['-t', str(dur)] if dur else []) + ['-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).reshape(-1, 2).copy()
def rms(x): return float(np.sqrt((x ** 2).mean()) + 1e-9)
def lp(x, hz, o=3): return sg.lfilter(*sg.butter(o, hz / (SR / 2)), x, axis=0).astype(np.float32)
def sound():
    mix = np.zeros((N, 2), np.float32); duck = np.ones(N, np.float32)
    # the voice
    if VO:
        vo = rd(D + '/' + F_['vo']); vo = sg.lfilter(*sg.butter(2, 105 / (SR / 2), 'high'), vo, axis=0).astype(np.float32); vmix = np.zeros((N, 2), np.float32); nl = len(LINES)
        ref = rms(vo[np.abs(vo).max(1) > .01])
        for i, t0 in VO:
            a, b = LINES[i]; pa = max(a - .07, (LINES[i - 1][1] + a) / 2 if i else 0); pb = min(b + .30, (b + LINES[i + 1][0]) / 2 if i < nl - 1 else b + .4)
            seg = vo[int(pa * SR):int(pb * SR)].copy(); f = int(.02 * SR); seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
            loud = t0 >= TB - .2; seg = seg / ref * (F_.get('vo_over', .135) if loud else F_.get('vo_lvl', .085))     # over the band the voice comes forward
            s0 = int((t0 - (a - pa)) * SR); seg = seg[:N - s0]; vmix[s0:s0 + len(seg)] += seg; d0 = max(0, s0 - int(.2 * SR)); duck[d0:s0 + len(seg) + int(.3 * SR)] = F_.get('duck', .50)
        ir = (np.random.default_rng(5).normal(0, 1, (int(.9 * SR), 2)) * np.exp(-np.arange(int(.9 * SR)) / (.22 * SR))[:, None]).astype(np.float32)
        wet = np.stack([sg.fftconvolve(vmix[:, c], ir[:, c])[:N] for c in (0, 1)], 1); mix += vmix + wet / rms(wet) * rms(vmix) * F_.get('room', .16)
    duck = sg.lfilter(*sg.butter(1, 4 / (SR / 2)), duck).astype(np.float32)
    # the place
    for name, a, dur, lvl, *o in F_.get('amb', []):
        a = when(a); o = o[0] if o else {}; p = name if '/' in name else 'v2/sfx/' + name + '.mp3'; x = rd(S + '/' + p, o.get('ss', 0)); x = x / rms(x)
        n = int(min(dur, E - a) * SR); x = np.tile(x, (n // len(x) + 1, 1))[:n] if o.get('loop', True) else np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]
        fi = int(o.get('fi', .6) * SR); fo = int(o.get('fo', .8) * SR); x[:fi] *= np.linspace(0, 1, fi)[:, None] ** 1.5; x[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
        if o.get('lp'): x = lp(x, o['lp'], 2)
        s0 = int(a * SR); mix[s0:s0 + n] += x * lvl * (duck[s0:s0 + n, None] ** .5)
    # the track: far behind the hills first, the whole band from TB, never stopping
    tr = rd(S + '/' + TR['song']); t0 = TR['t0']; g = rms(tr[int(t0 * SR):int((t0 + 8) * SR)]); TF = F_.get('far', 1.0); fl = F_.get('far_lvl', .060)
    if TF is not None and TF < TB:
        src0 = t0 + 16 * BT - (TB - TF)
        while src0 < 0: src0 += 4 * BT
        far = lp(tr[int(src0 * SR):int(src0 * SR) + int((TB - TF) * SR)], F_.get('far_hz', 210)); up = np.linspace(0, 1, len(far)) ** 1.6; s0 = int(TF * SR); mix[s0:s0 + len(far)] += far / g * fl * up[:, None]
    s1 = int(TB * SR); full = tr[int(t0 * SR):int(t0 * SR) + N - s1] / g * F_.get('band', .086); f = int(.010 * SR); full[:f] *= np.linspace(0, 1, f)[:, None]
    dk = duck[s1:s1 + len(full)]; mix[s1:s1 + len(full)] += full * (.25 + .75 * dk)[:, None] if F_.get('duck_band', True) else full
    assert len(full) >= N - s1 - 10, 'the track is too short for this film'
    mix *= np.clip((E - tt) / F_.get('fade', 1.6), 0, 1)[:, None]; mix *= np.clip(tt / .25, 0, 1)[:, None]; return np.tanh(mix * 1.6) / 1.6
def mux(mix):
    out = f'{O}/{NAME}'
    wav.write(out + '.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    r = subprocess.run(['ffmpeg', '-nostdin', '-i', out + '.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(json.loads(r[r.rindex('{'):])['input_i']); gdb = min(-14 - I, 9.5)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', PIC, '-i', out + '.wav', '-af', f'volume={gdb}dB,alimiter=limit=0.84:level=disabled', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-movflags', '+faststart', out + '.mp4'], check=True)
    os.remove(out + '.wav'); print(NAME, 'dur %.2f' % E, 'track opens %.2f' % TB, 'card %.2f' % TCARD, 'gain %.1f' % gdb, flush=True)
if 'pic' in A_ or not os.path.exists(PIC): picture()
if 'nosound' not in A_: mux(sound())
