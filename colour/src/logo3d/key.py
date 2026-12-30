"""Step 4: takes the logo off the green. The turn was filmed by Higgsfield (Seedance) from two renders of the solid logo, front view first and last.
python3 key.py dir_with_frames   ->  ../../img/ch-sign.webp (48 frames, 8 per row) and ../../img/turn/00.webp ... 47.webp (large)"""
import sys, os, glob, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../img'); F = sorted(glob.glob(sys.argv[1] + '/f[0-9]*.png'))
def wide(f):
    I = np.asarray(Image.open(f).convert('RGB').resize((556, 417))).astype(int); m = (I[..., 1] - np.maximum(I[..., 0], I[..., 2])) < 60; x = np.where(m.sum(0) > 1)[0]; return x.max() - x.min()
# the angle of every frame, from how wide the logo looks: front, edge, back, edge, front
with ThreadPoolExecutor(4) as ex: w = np.array(list(ex.map(wide, F)), float)
n = len(w); e1 = int(np.argmin(w[:n // 2])); e2 = n // 2 + int(np.argmin(w[n // 2:])); back = e1 + int(np.argmax(w[e1:e2])); c = np.degrees(np.arccos(np.clip(w / w.max(), 0, 1)))
A = np.where(np.arange(n) <= e1, c, np.where(np.arange(n) <= back, 180 - c, np.where(np.arange(n) <= e2, 180 + c, 360 - c))); A[0] = 0; A[-1] = 360; A = np.maximum.accumulate(A)
# near the front and the back the width hardly changes, so those angles are read as an even turn between the two sure ones
sure = [i for i in range(n) if i in (0, n - 1) or min(abs(A[i] - q) for q in (0, 180, 360)) > 22]; A = np.interp(range(n), sure, A[sure]); print('edges', e1, back, e2)
want = [i * 3 for i in range(10)] + [27 + (i + 1) * 306 / 30 for i in range(29)] + [333 + i * 3 for i in range(9)]
P = []
for q in want:
    i = int(np.argmin(np.abs(A - q)))
    if i not in P: P.append(i)
for i in np.argsort([-min(abs(i - p) for p in P) for i in range(n - 1)]):   # fill up to 48 with the frames farthest from the chosen ones
    if len(P) >= 48: break
    if int(i) not in P: P.append(int(i))
P = sorted(P)[:48]
def cut(i):
    I = np.asarray(Image.open(F[i]).convert('RGB')).astype(np.float32); h, w, _ = I.shape
    bg = np.median(np.concatenate([I[:40, :200].reshape(-1, 3), I[:40, -200:].reshape(-1, 3), I[-30:].reshape(-1, 3)]), axis=0); full = bg[1] - max(bg[0], bg[2])
    k = (I[..., 1] - np.maximum(I[..., 0], I[..., 2])) / full; a = 1 - np.clip((k - .06) / .74, 0, 1); a = np.where(a < .05, 0, a)
    C = (I - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .06); C[..., 1] = np.minimum(C[..., 1], np.maximum(C[..., 0], C[..., 2] * .96)); return np.dstack([np.clip(C, 0, 255), a * 255]).astype(np.uint8)
with ThreadPoolExecutor(4) as ex: L = list(ex.map(cut, P))
m = np.max([x[..., 3] for x in L], axis=0) > 60; ys, xs = np.where(m); cx = L[0].shape[1] / 2; hw = max(cx - xs.min(), xs.max() - cx) + 8; y0, y1 = ys.min() - 8, ys.max() + 8; x0, x1 = int(cx - hw), int(cx + hw); print('crop', x0, y0, x1, y1, 'ratio', (y1 - y0) / (x1 - x0))
big = [Image.fromarray(x).crop((x0, y0, x1, y1)) for x in L]; W, H = big[0].size; os.makedirs(D + '/turn', exist_ok=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda q: q[1].save(f'{D}/turn/{q[0]:02d}.webp', quality=84, method=4), enumerate(big)))
w = 440; h = round(w * H / W); s = Image.new('RGBA', (w * 8, h * 6)); [s.paste(b.resize((w, h), Image.LANCZOS), (i % 8 * w, i // 8 * h)) for i, b in enumerate(big)]; s.save(D + '/ch-sign.webp', quality=82, method=4); print(W, H, 'sheet', s.size, 'aspect', h / w); print('ANGLES', [round(float(A[i])) for i in P])
