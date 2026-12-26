"""Vertical films cut from the 2025 footage and the campaign pictures. Everything is timed in beats (124 a minute).
   python3 motion/cut/cut.py <film> [story|feed] [--still 0,3,8 out.jpg]        run from the repository
Films live in films.py. The footage is read from motion/cut/src (see README.md)."""
import sys, os, subprocess, math, wave, tempfile
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE); os.chdir(ROOT); cv2.setNumThreads(2)
B = 60 / 124; FPS = 30; W = 1080
CREAM, INK = (255, 244, 226), (7, 6, 13); PINK, AMBER, TEAL, VIOLET, LIME, RED = (255, 61, 143), (255, 176, 58), (47, 213, 232), (176, 107, 255), (194, 255, 46), (255, 74, 46)
SRC = {'a': ('brand/video/reel-2025.mp4', 720, 1280, 25, ''), 'b': ('motion/first/night.mp4', 1120, 630, 30, ''), 'c': ('motion/cut/src/showcase.mp4', 788, 540, 24, '')}
_v, _p = {}, {}
def clip(k):
    if k not in _v:
        f, w, h, r, _ = SRC[k]; raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-vf', f'fps={r}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        _v[k] = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    return _v[k]
def picture(n):
    if n not in _p: _p[n] = np.asarray(Image.open(n if '/' in n else f'pictures/all/{n}.jpg').convert('RGB'))
    return _p[n]
ease = lambda x: 1 - (1 - min(1, max(0, x))) ** 4
def frame(shot, lt, w, h, punch=0.0):
    """One shot, cropped to fill w x h. shot: dict src, t (second it starts), v (speed), cx, cy (0..1), z (zoom), dz (zoom added per second), rot."""
    s = shot['src']
    if s in SRC:
        V = clip(s); x = (shot['t'] + lt * shot.get('v', 1)) * SRC[s][3]; i = int(x); q = x - i; im = V[min(len(V) - 1, i)]
        if shot.get('v', 1) < .75: im = cv2.addWeighted(im, 1 - q, V[min(len(V) - 1, i + 1)], q, 0)   # slowed down: blend the two nearest frames
    else: im = picture(s)
    H0, W0 = im.shape[:2]; z = max(w / W0, h / H0) * (shot.get('z', 1) + shot.get('dz', .03) * lt + punch); a = math.radians(shot.get('rot', 0))
    cw, ch = w / z, h / z; cx = cw / 2 + (W0 - cw) * (shot.get('cx', .5) + shot.get('px', 0) * lt); cy = ch / 2 + (H0 - ch) * (shot.get('cy', .5) + shot.get('py', 0) * lt)
    c, d = z * math.cos(a), z * math.sin(a); M = np.float32([[c, -d, w / 2 - c * cx + d * cy], [d, c, h / 2 - d * cx - c * cy]])
    o = cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if z > 1.25: o = cv2.addWeighted(o, 1.45, cv2.GaussianBlur(o, (0, 0), 1.6 * min(2, z / 1.5)), -.45, 0)
    g = shot.get('gain', 1.0)
    return o if g == 1 else cv2.convertScaleAbs(o, alpha=g)
FONT = {'anton': os.path.join(HERE, 'src/anton.ttf'), 'wide': os.path.join(HERE, 'src/archivo.ttf')}
_t = {}
def word(txt, size, font='anton', track=0):
    """A word as an alpha mask, cropped to its ink. Capitals only, so every line has the same height."""
    k = (txt, round(size), font, track)
    if k not in _t:
        f = ImageFont.truetype(FONT[font], round(size)); w = int(sum(f.getlength(c) + track for c in txt) + size); im = Image.new('L', (w, int(size * 1.7))); d = ImageDraw.Draw(im)
        if track:
            x = size * .3
            for c in txt: d.text((x, size * .2), c, font=f, fill=255); x += f.getlength(c) + track
        else: d.text((size * .3, size * .2), txt, font=f, fill=255)
        bb = im.getbbox(); capb = f.getbbox('H'); top, bot = int(size * .2 + capb[1]), int(size * .2 + capb[3]); a = np.asarray(im.crop((bb[0], 0, bb[2], im.height))); pad = int(size * .06); _t[k] = (a[max(0, top - pad):bot + int(size * .16)], pad, bot - top)
    return _t[k]
def paste(img, mask, x, y, col, sx=1.0, sy=1.0, clipy=None, alpha=1.0):
    """Draw a mask with sub-pixel position and scale; x, y is its top left after scaling."""
    h, w = mask.shape; x0, y0 = int(math.floor(x)) - 1, int(math.floor(y)) - 1; ww, hh = int(w * sx) + 4, int(h * sy) + 4
    M = np.float32([[sx, 0, x - x0], [0, sy, y - y0]]); m = cv2.warpAffine(mask, M, (ww, hh), flags=cv2.INTER_AREA if sx < .8 else cv2.INTER_LINEAR)
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(img.shape[1], x0 + ww), min(img.shape[0], y0 + hh)
    if clipy: Y0, Y1 = max(Y0, int(clipy[0])), min(Y1, int(clipy[1]))
    if X1 <= X0 or Y1 <= Y0: return
    a = m[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0].astype(np.float32)[..., None] * (alpha / 255); r = img[Y0:Y1, X0:X1].astype(np.float32); img[Y0:Y1, X0:X1] = (r + (np.float32(col) - r) * a).astype(np.uint8)
def block(lines, width, maxh, gap=.10, cap=None):
    """Lines set in the condensed face, each as wide as the block (or as tall as cap allows). Returns placed words: (line, word, x, y, size)."""
    out, sizes = [], []
    for ln in lines:
        ws = ln.split(' '); s = 400.0; tot = sum(word(w, s)[0].shape[1] for w in ws) + s * .20 * (len(ws) - 1); s = s * width / tot
        if cap: s = min(s, cap)
        sizes.append(s)
    hs = lambda k: sum(word(l.split(' ')[0], s * k)[2] for l, s in zip(lines, sizes)) + gap * sum(s * k for s in sizes[1:])
    k = 1.0
    while hs(k) > maxh: k *= .97
    y = 0
    for n, (ln, s) in enumerate(zip(lines, sizes)):
        s *= k; ws = ln.split(' '); wd = [word(w, s) for w in ws]; tot = sum(m[0].shape[1] for m in wd) + s * .20 * (len(ws) - 1); x = -tot / 2
        if n: y += gap * s
        for w, m in zip(ws, wd): out.append((n, w, x, y, s)); x += m[0].shape[1] + s * .20
        y += wd[0][2]
    return out, y
LOGO = Image.open('brand/logo/thrill-city-900.png').convert('RGBA')
def logo(img, w, cx, cy, k=1.0, a=1.0):
    L = np.asarray(LOGO.resize((round(w * k), round(w * k * LOGO.height / LOGO.width)), Image.LANCZOS)).astype(np.float32); h, ww = L.shape[:2]; x, y = round(cx - ww / 2), round(cy - h / 2); r = img[y:y + h, x:x + ww].astype(np.float32); al = L[..., 3:] / 255 * a; img[y:y + h, x:x + ww] = (r * (1 - al) + L[..., :3] * al).astype(np.uint8)
def pill(img, txt, cy, k=1.0, size=40):
    m, pad, ch = word(txt, size, 'wide', 1.2); w, h = int((m.shape[1] + 104) * k), int(112 * k); S = 4; p = Image.new('L', (w * S, h * S)); ImageDraw.Draw(p).rounded_rectangle((0, 0, w * S - 1, h * S - 1), h * S / 2, fill=255); p = np.asarray(p.resize((w, h), Image.LANCZOS)); paste(img, p, W / 2 - w / 2, cy - h / 2, CREAM)
    paste(img, m, W / 2 - m.shape[1] * k / 2, cy - (pad + ch / 2) * k, INK, k, k)
class Film:
    def __init__(s, spec, fmt): s.p = spec; s.H = 1920 if fmt == 'story' else 1350; s.top, s.bot = (290, 1920 - 380) if fmt == 'story' else (80, 1350 - 80); s.fmt = fmt; s.beats = spec['beats']; s.N = round(s.beats * B * FPS)
    def shot(s, b, lst):
        r = None
        for x in lst:
            if x[0] <= b + 1e-6: r = x
        return r
    def render(s, f):
        b = f / FPS / B; H = s.H; p = s.p; k = math.exp(-((b % 1) * B) * 11) * .022 if any(a <= b < z for a, z in p['sound'].get('kick', [])) else 0
        sc = s.shot(b, p['shots']); lt = (b - sc[0]) * B; v = sc[1]; kind = v.get('lay', 'full'); hit = math.exp(-lt * 13) * v.get('hit', .07)
        if kind == 'full': img = frame(v, lt, W, H, k + hit)
        elif kind == 'stack':      # two or three clips on top of each other, each with its own cuts
            n = len(v['rows']); img = np.empty((H, W, 3), np.uint8); y = 0
            for i, row in enumerate(v['rows']):
                h = (H * (i + 1)) // n - y; r = s.shot(b, row); l = (b - r[0]) * B; q = frame(r[1], l, W, h, k + math.exp(-l * 13) * .07); d = r[1].get('dim', 1); img[y:y + h] = q if d == 1 else (q * d).astype(np.uint8)
                if r[1].get('off'): img[y:y + h] = INK
                y += h
        elif kind == 'card':       # a flat colour with the clip in a window across the full width
            img = np.empty((H, W, 3), np.uint8); img[:] = v['col']; h = round(W / v.get('ratio', 1.4)); y = round((s.top + s.bot) / 2 + v.get('dy', 0) - h / 2) if 'at' not in v else round(v['at'] * H); e = ease(lt / .28); hh = max(2, round(h * e)); y += (h - hh) // 2; img[y:y + hh] = frame(v, lt, W, h, k)[(h - hh) // 2:(h - hh) // 2 + hh]
        elif kind == 'letters':    # the clip seen through the letters
            img = np.empty((H, W, 3), np.uint8); img[:] = v.get('col', INK); m = np.zeros((H, W, 3), np.uint8); ws, h = block(v['lines'], W * .93, (s.bot - s.top) * .96, .07); z = 1 + .05 * math.exp(-lt * 9) + .012 * lt; y0 = (s.top + s.bot) / 2 - h / 2
            for _, w, x, y, sz in ws: a, pad, _c = word(w, sz); paste(m, a, W / 2 + x * z, (s.top + s.bot) / 2 + (y - h / 2 - pad) * z, (255, 255, 255), z, z)
            q = frame(v, lt, W, H, k + hit); a = m[..., :1].astype(np.float32) / 255; img = (img * (1 - a) + q * a).astype(np.uint8)
        dim = v.get('dim', 1.0)
        if dim < 1 and kind != 'card': img = (img * dim).astype(np.uint8)
        img = np.ascontiguousarray(img)
        for t in p.get('text', []):
            if not t['b'][0] <= b < t['b'][1]: continue
            ws, h = block(t['lines'], W * t.get('w', .88), t.get('maxh', s.bot - s.top), t.get('gap', .10), t.get('cap')); at = t.get('at', 'c'); mid = (s.top + s.bot) / 2; hw = W / t.get('ratio', 1.4) / 2
            y0 = {'c': mid - h / 2, 't': s.top, 'b': s.bot - h, 'above': (s.top + mid - hw - 30) / 2 - h / 2, 'below': (s.bot + mid + hw + 30) / 2 - h / 2}.get(at) if isinstance(at, str) else min(s.bot - h, max(s.top, H * at - h / 2))
            when = t.get('when'); how = t.get('how', 'grow'); lt0 = (b - t['b'][0]) * B; z = 1 + .010 * lt0
            for i, (n, w, x, y, sz) in enumerate(ws):
                wb = when[min(i, len(when) - 1)] if when else t['b'][0] + n * t.get('step', 0)
                if b < wb - 1e-6: continue
                e = ease((b - wb) * B / .22); col = t['cols'][n] if 'cols' in t else t.get('col', CREAM); a, pad, ch = word(w, sz); X, Y = W / 2 + x * z, y0 + h / 2 + (y - h / 2) * z
                if how == 'grow': sy = .15 + .85 * e; paste(img, a, X, Y - pad * z + ch * z * (1 - sy), col, z, z * sy)          # each word stands up from its baseline
                elif how == 'rise': paste(img, a, X, Y - pad * z + ch * 1.15 * (1 - e), col, z, z, (Y - pad, Y + ch * z + sz * .12))  # slides up from behind the line below
                elif how == 'slam': q = z * (1 + .55 * (1 - e)); paste(img, a, X - a.shape[1] * (q - z) / 2, Y - pad * z - ch * (q - z) / 2, col, q, q)
        if 'end' in p and b >= p['end']['b']: s.endcard(img, (b - p['end']['b']) * B)
        for fl in p.get('flash', []):
            if 0 <= (b - fl) * B * FPS < 1 - 1e-6: img[:] = CREAM
        g = GRAIN[f % len(GRAIN)][:H]; return cv2.add(cv2.subtract(img, cv2.max(-g, 0).astype(np.uint8)), cv2.max(g, 0).astype(np.uint8))
    def endcard(s, img, t):
        e = s.p['end']; H = s.H; y = {'story': (690, 1085, 1300), 'feed': (430, 830, 1040)}[s.fmt]
        if t >= 0: logo(img, 700 if s.fmt == 'story' else 620, W / 2, y[0], 1 + .10 * (1 - ease(t / .3)), min(1, .4 + t / .10))
        if t > .5 * B * 1: ws, h = block(e.get('lines', ['LOS ANGELES 2027']), W * .74, 200, cap=190); q = ease((t - .5 * B) / .25); [paste(img, word(w, sz)[0], W / 2 + x, y[1] - h / 2 + yy - word(w, sz)[1] + h * 1.2 * (1 - q), CREAM, 1, 1, (y[1] - h / 2 - 12, y[1] + h / 2 + 30)) for _, w, x, yy, sz in ws]
        if t > 1.0 * B: q = ease((t - B) / .25); beat = math.exp(-((t / B) % 1) * B * 9) * .02; pill(img, e.get('cta', 'SIGN UP FOR PRESALE'), y[2], (.8 + .2 * q) * (1 + beat))
rg = np.random.default_rng(3); GRAIN = [np.repeat((cv2.resize(rg.normal(0, 3.0, (1400, 800)).astype(np.float32), (W, 1920)))[..., None], 3, 2).astype(np.int16) for _ in range(5)]
def main():
    from films import FILMS
    name = sys.argv[1]; fmt = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else 'story'; F = Film(FILMS[name], fmt)
    if '--still' in sys.argv:
        i = sys.argv.index('--still'); bs = [float(x) for x in sys.argv[i + 1].split(',')] if sys.argv[i + 1] != 'all' else list(np.linspace(.6, F.beats - .1, 16)); w = 270; h = round(w * F.H / W); cols = 8; sh = Image.new('RGB', (cols * (w + 6), math.ceil(len(bs) / cols) * (h + 18))); d = ImageDraw.Draw(sh)
        for n, b in enumerate(bs): sh.paste(Image.fromarray(F.render(round(b * B * FPS))).resize((w, h), Image.LANCZOS), ((n % cols) * (w + 6), n // cols * (h + 18))); d.text(((n % cols) * (w + 6) + 3, n // cols * (h + 18) + h + 2), f'{name} {b:.2f}', fill='white')
        sh.save(sys.argv[i + 2], quality=88); return
    from sound import score, SR
    out = f'motion/out/{name}-{fmt}.mp4'; wav = tempfile.mktemp('.wav'); x = score(F.beats, F.p['sound'])[:, :int(F.N / FPS * SR)]
    with wave.open(wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32000).astype('<i2').tobytes())
    m = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float([l for l in m.split('\n') if l.strip().startswith('I:')][-1].split()[1])
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{F.H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-maxrate', '3400k', '-bufsize', '7M', '-pix_fmt', 'yuv420p', '-threads', '4', '-af', f'volume={-14 - I:.2f}dB,alimiter=limit=0.84:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for f in range(F.N): p.stdin.write(F.render(f).tobytes())
    p.stdin.close(); p.wait(); os.remove(wav); pb = F.p.get('poster', 1.6); Image.fromarray(F.render(round(pb * B * FPS))).save(out.replace('.mp4', '.jpg'), quality=86); print(out, round(os.path.getsize(out) / 1e6, 1), 'MB', round(F.N / FPS, 2), 's')
if __name__ == '__main__': main()
