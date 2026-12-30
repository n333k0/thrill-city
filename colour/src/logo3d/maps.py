"""Step 1 of the 3D logo: reads brand/logo/thrill-city.png and works out how thick every pixel is. Colours are never changed.
python3 maps.py out.npz"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')
I = Image.open(R + '/brand/logo/thrill-city.png').convert('RGBA'); A = np.asarray(I).astype(np.float32) / 255
a = nd.gaussian_filter(A[..., 3], .8); m = a > .5; m = nd.binary_closing(m, iterations=6); m = nd.binary_fill_holes(m & True) & nd.binary_closing(A[..., 3] > .5, iterations=9)
lab, n = nd.label(m); sz = nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > 400])
d = nd.distance_transform_edt(m)
# round section: a tube as thick as it is wide, up to a limit
rad = nd.maximum_filter(d, size=61); rad = nd.gaussian_filter(np.where(m, rad, 0), 6) / np.maximum(nd.gaussian_filter(m.astype(np.float32), 6), .05); rad = np.clip(rad, 5, 34)
q = np.clip(d / rad, 0, 1); h = rad * np.sqrt(np.clip(1 - (1 - q) ** 2, 0, 1)); h = nd.gaussian_filter(h, 1.6) * m
# colour: push the solid pixels outward so edges never pick up the empty background
ok = A[..., 3] > .97; idx = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); C = A[..., :3][idx[0], idx[1]]
# letters are pink and white, the track is gold: where am I far from the letters?
r, g, b = A[..., 0], A[..., 1], A[..., 2]; H, W = m.shape; Yc = np.arange(H)[:, None]
pinkish = nd.binary_opening((A[..., 3] > .9) & (((r - g) > .32) & (b > g * .95) | (np.minimum(np.minimum(r, g), b) > .8)), iterations=3) & (Yc > 480)
lp, k = nd.label(nd.binary_closing(pinkish, iterations=8)); s2 = nd.sum(pinkish, lp, range(1, k + 1)); letters = np.isin(lp, [i + 1 for i, s in enumerate(s2) if s > 1500]); far = nd.distance_transform_edt(~letters)
np.savez_compressed(sys.argv[1], m=m, h=h.astype(np.float32), C=(C * 255).astype(np.uint8), far=far.astype(np.float32)); print(m.shape, m.sum(), h.max(), letters.sum())
v = np.zeros((H, W, 3), np.uint8); v[m] = (60, 60, 60); v[..., 0] = np.maximum(v[..., 0], (h / h.max() * 255).astype(np.uint8)); v[letters, 2] = 255; Image.fromarray(v).save(sys.argv[1] + '.png')
