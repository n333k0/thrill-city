"""One frame of the turntable as two small pictures a page can dress live (../../place.js, kind 2).
live.py turndir frame out x0 y0 x1 y1    crop in 0..1 of the frame. Writes out.webp (light, mask, normals) and out-map.webp (where each point of the print falls)"""
import sys, os, cv2, numpy as np
from PIL import Image
T, F, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; x0, y0, x1, y1 = map(float, sys.argv[4:8])
rd = lambda k: cv2.imread(f'{T}/{k}{F:04d}.png', -1).astype(np.float32)/65535
def cut(m): h, w = m.shape[:2]; return m[int(y0*h):int(y1*h), int(x0*w):int(x1*w)]
L, M, N = cut(rd('L')), cut(rd('M')), cut(rd('N')); h, w = L.shape[:2]; al = L[..., 3]
un = np.where(al[..., None] > 1e-3, L[..., :3]/np.maximum(al[..., None], 1e-3), 0); g = lambda m: np.clip(m, 0, 1)**(1/2.2)
fill = lambda m, ok: np.where(ok, m, cv2.dilate(np.where(ok, m, 0), np.ones((7, 7))))
ok = al > .5; tiles = [g(fill(un[..., i], ok)) for i in (2, 1, 0)]+[al, N[..., 2], N[..., 1]]; idm = cv2.resize(M[..., 0], (w, h), interpolation=cv2.INTER_AREA); tiles.append(idm); tiles.append(np.zeros_like(al))
o = np.zeros((h*2, w*4), np.uint8)
for i, t in enumerate(tiles): o[i//4*h:(i//4+1)*h, i%4*w:(i%4+1)*w] = np.clip(t*255+.5, 0, 255)
Image.fromarray(o).save(OUT+'.webp', quality=86, method=6)
mh, mw = M.shape[:2]; k = 3; m = M[k//2::k, k//2::k]; pr = m[..., 0] > .8; u, v = m[..., 2], 1-m[..., 1]
for _ in range(3):                                                                                       # grow the map a little past its edge, so the border samples have a neighbour
    q = pr.astype(np.float32); ker = np.ones((3, 3), np.float32); s = cv2.filter2D(q, -1, ker); nu, nv = cv2.filter2D(u*q, -1, ker)/np.maximum(s, 1e-6), cv2.filter2D(v*q, -1, ker)/np.maximum(s, 1e-6); add = (~pr) & (s > 0); u = np.where(add, nu, u); v = np.where(add, nv, v); pr = pr | add
a = np.where(pr, np.clip(u*4095+.5, 1, 4095), 0).astype(np.uint16); b = np.where(pr, np.clip(v*4095+.5, 1, 4095), 0).astype(np.uint16)
Image.fromarray(np.dstack([a >> 4, ((a & 15) << 4) | (b >> 8), b & 255]).astype(np.uint8)).save(OUT+'-map.webp', lossless=True, quality=100, method=6)
print(OUT, (w, h), os.path.getsize(OUT+'.webp')//1024, os.path.getsize(OUT+'-map.webp')//1024, 'KB')
