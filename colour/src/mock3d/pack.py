"""Turns the grey renders of a scene into one picture the page can read. pack.py scenedir out.webp w h cols layer1 layer2 … ; a layer may be name.png or name.png:a (its transparency)"""
import sys, cv2, numpy as np
from PIL import Image
d, out, w, h, cols = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); L = sys.argv[6:]; rows = -(-len(L)//cols); o = np.zeros((rows*h, cols*w), np.uint8)
for i, n in enumerate(L):
    f, _, al = n.partition(':'); m = cv2.imread(f if '/' in f else f'{d}/{f}', -1); m = m[..., 3] if al else (m if m.ndim == 2 else m[..., 0]); m = m.astype(np.float32)/(65535 if m.dtype == np.uint16 else 255); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA); o[i//cols*h:(i//cols+1)*h, i%cols*w:(i%cols+1)*w] = np.clip(m*255 + .5, 0, 255)
Image.fromarray(o).save(out, quality=84, method=6); import os; print(out, o.shape, os.path.getsize(out)//1024, 'KB')
