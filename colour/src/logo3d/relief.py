"""Step 2c, for the medal: the logo's neon tubes and its track as rounded metal, read from the logo's own picture.
python3 relief.py logo.npz dir_from_outline   writes tube.npz: heights (0-1) at two points per pixel, below 0 outside"""
import sys, json, numpy as np, cv2
from scipy import ndimage as nd
z = np.load(sys.argv[1]); D = sys.argv[2]; C = z['C'].astype(np.float32) / 255; J = json.load(open(D + '/shapes.json')); H, W = z['m'].shape; k = 2; P = 12
def mask(keys):
    m = np.zeros(((H + P * 2) * k, (W + P * 2) * k), np.uint8); cv2.fillPoly(m, [np.int32((np.array(r) + P) * k) for q in keys for r in J[q]], 255); return m > 0
up = lambda a: cv2.resize(np.pad(a, P), None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
white = up(np.minimum(np.minimum(C[..., 0], C[..., 1]), C[..., 2])); core = (cv2.GaussianBlur(white, (0, 0), 1.6) > .62) & mask(['letters'])
lab, n = nd.label(core); s = nd.sum(core, lab, range(1, n + 1)); core = np.isin(lab, [i + 1 for i, v in enumerate(s) if v > 1500]); core = nd.binary_fill_holes(core) & ~nd.binary_opening(nd.binary_fill_holes(core) & ~core, iterations=3)
core = cv2.GaussianBlur(cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 4.5) > .5
def dome(m, R, grow):
    d = (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) / k + grow; d = cv2.GaussianBlur(d.astype(np.float32), (0, 0), 3.4); t = np.clip(d / R, 0, 1); h = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)); h = cv2.GaussianBlur(h, (0, 0), 2.2); return np.where(d > 0, h, np.maximum(d / R, -1)).astype(np.float32)
tube = dome(core, 17, 7); track = dome(mask(['track']) & ~nd.binary_dilation(mask(['letters']), iterations=4), 15, 3)
np.savez_compressed(D + '/tube.npz', tube=tube, track=track, k=k, P=P); v = np.dstack([np.clip(tube, 0, 1), np.clip(track, 0, 1), core.astype(np.float32)]); cv2.imwrite(D + '/tube.png', cv2.resize(v * 255, None, fx=.35, fy=.35)); print(tube.shape, core.mean(), (tube > 0).sum(), (track > 0).sum())
