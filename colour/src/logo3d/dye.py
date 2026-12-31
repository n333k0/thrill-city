"""Adds up the four parts of a "groups" render (medal.py) in the colours of one route.
python3 dye.py partsdir outdir '#l1,#l2,#l3' [frames, e.g. 1-95]   -> outdir/001.png ... with a clear background"""
import os, sys; os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
D, O, COL = sys.argv[1:4]; a, b = map(int, (sys.argv[4] if len(sys.argv) > 4 else '1-95').split('-')); os.makedirs(O, exist_ok=True)
lin = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 3294.6 for i in (5, 3, 1)], np.float32)
C = [lin(x) for x in COL.split(',')]; rd = lambda g, i: cv2.imread(f'{D}/{g}{i:04d}.exr', cv2.IMREAD_UNCHANGED)
def one(i):
    p = rd('N', i)[..., :3].copy()
    for g, c in zip('ABC', C): p += rd(g, i)[..., :3] * c
    m = rd('M', i); m = m if m.ndim == 2 else m[..., 0]; m = np.clip(m, 0, 1); p = np.clip(p / np.maximum(m, 1e-4)[..., None], 0, 1)
    s = np.where(p <= .0031308, p * 12.92, 1.055 * p ** (1 / 2.4) - .055); cv2.imwrite(f'{O}/{i:03d}.png', (np.dstack([s, m]) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 4])
with ThreadPoolExecutor(4) as x: list(x.map(one, range(a, b + 1)))
