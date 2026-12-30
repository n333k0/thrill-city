"""Step 2: smooth outlines of the logo's own shapes (letters, track), and its picture with the colour pushed past the edges.
python3 outline.py logo.npz outdir"""
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
z = np.load(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True); m, C = z['m'], z['C']; H, W = m.shape
r, g, b = [C[..., i].astype(np.float32) / 255 for i in range(3)]; yy, xx = np.mgrid[:H, :W]
# letters: every pixel of the logo goes to whichever is nearest, the pink and white strokes or the gold track
ball = lambda k: np.hypot(*np.mgrid[-k:k + 1, -k:k + 1]) <= k
pink = m & (((r - g) > .3) & (b > g * .8) & (b > .16) | (np.minimum(np.minimum(r, g), b) > .72)) & (yy > 470) & ~((xx < 150) & (yy > 560)) & ~((xx > 1195) & (yy < 780))
pink = nd.binary_opening(pink, iterations=2); gold = m & ((r - b) > .16) & (g > b * 1.25) & (g > .16) & ~nd.binary_dilation(pink, iterations=3); gold = nd.binary_opening(gold, iterations=2)
lab, n = nd.label(gold); s = nd.sum(gold, lab, range(1, n + 1)); gold = np.isin(lab, [i + 1 for i, v in enumerate(s) if v > 700])
box = (yy > 575) & (xx > 330) & (xx < 1150) & ~((xx > 1100) & (yy < 800) & (xx > 1185)); under = (yy > 760) & (xx > 140) & (xx < 400); gold &= ~(box | under) | ((xx > 1140) & (yy < 790))
L = m & (nd.distance_transform_edt(~pink) < nd.distance_transform_edt(~gold)); L &= nd.distance_transform_edt(~pink) < 34
L = nd.binary_opening(nd.binary_closing(np.pad(L, 30), ball(6)), ball(13))[30:-30, 30:-30] & m
lab, n = nd.label(L); s = nd.sum(L, lab, range(1, n + 1)); L = np.isin(lab, [i + 1 for i, v in enumerate(s) if v > 900])
city = L & (yy > 945) & (xx > 440); city = nd.binary_closing(m & (yy > 945) & (xx > 440) & (xx < 840), iterations=1); L = L & ~city
T = m & ~nd.binary_erosion(L, ball(9)) & ~city; lab, n = nd.label(T); s = nd.sum(T, lab, range(1, n + 1)); T = np.isin(lab, [i + 1 for i, v in enumerate(s) if v > 5000])
def rings(M, sig):
    f = nd.gaussian_filter(np.pad(M, 8).astype(np.float32), sig); o = []
    for c in measure.find_contours(f, .5):
        a = .5 * np.sum(c[:-1, 0] * c[1:, 1] - c[1:, 0] * c[:-1, 1])
        if abs(a) < 110: continue
        c = measure.approximate_polygon(c, .22) - 8; o.append([[float(x), float(y)] for y, x in c[:-1]])
    return o
json.dump(dict(w=W, h=H, letters=rings(L, 1.5), city=rings(city, .9), track=rings(T, 1.5)), open(out + '/shapes.json', 'w'))
Image.fromarray(C).save(out + '/face.png')
v = np.zeros((H, W, 3), np.uint8); v[T] = (200, 140, 40); v[L] = (255, 60, 140); v[city] = 255; Image.fromarray(v).resize((W // 2, H // 2)).save(out + '/parts.png'); print({k: len(x) for k, x in json.load(open(out + '/shapes.json')).items() if isinstance(x, list)})
