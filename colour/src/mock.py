#!/usr/bin/env python3
"""Prepares the photographs of colour/mock.js: the street without colour in its posters, the light and creases of the paper, and the walker cut out."""
import os, numpy as np, cv2
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = D + '/../pictures/all/'; O = D + '/img/mock/'
Q = [[(83,308),(311,319),(308,668),(78,672)],[(316,321),(553,331),(553,664),(313,666)],[(557,333),(770,341),(771,664),(556,666)],[(773,343),(969,349),(970,662),(774,664)],[(973,350),(1159,357),(1158,660),(976,662)],[(1161,357),(1328,364),(1332,657),(1163,660)],[(1332,365),(1497,372),(1500,657),(1336,658)],[(1499,375),(1665,379),(1664,654),(1503,656)]]
I = cv2.imread(P + 'tnt-street.jpg'); h, w = I.shape[:2]; F = I.astype(np.float32)
# the walker
m = np.full((h, w), cv2.GC_BGD, np.uint8); cv2.rectangle(m, (292, 515), (474, 800), cv2.GC_PR_BGD, -1)
for a, b, r in [((402, 545), (402, 545), 20), ((395, 590), (385, 665), 26), ((365, 620), (358, 650), 16), ((375, 700), (325, 750), 14), ((410, 700), (430, 770), 15), ((313, 775), (322, 790), 7), ((432, 786), (462, 780), 6)]: cv2.line(m, a, b, cv2.GC_FGD, r)
bg, fg = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(I, m, None, bg, fg, 7, cv2.GC_INIT_WITH_MASK); a = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(a); a = np.where(lab == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8); a = cv2.GaussianBlur(a, (0, 0), 2.2)
a[676:] = 0; x0, y0, x1, y1 = 285, 505, 485, 805; cv2.imwrite(O + 'walker.webp', np.dstack([I, a])[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 86])
# the paper: how much lighter or darker than its own flat ink
S = np.full((h, w), 128, np.float32)
for q in Q:
    M = np.zeros((h, w), np.uint8); cv2.fillPoly(M, [np.array(q, np.int32)], 1); M2 = M.astype(bool) & (a < 20); px = F[M2]; hsv = cv2.cvtColor(I, cv2.COLOR_BGR2LAB).astype(np.float32)[M2][:, 1:]
    _, L, C = cv2.kmeans(hsv, 2, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS); full = np.zeros((h, w), np.int8) - 1; full[M2] = L[:, 0]; lum = F.max(2); R = np.ones((h, w), np.float32); ok = np.zeros((h, w), np.uint8)
    for k in (0, 1):
        z = (full == k).astype(np.uint8); z = cv2.erode(z, np.ones((7, 7), np.uint8)); s = z > 0
        if s.sum() < 50: continue
        R[s] = lum[s] / np.median(lum[s]); ok[s] = 1
    miss = ((M > 0) & (ok == 0)).astype(np.uint8); g = np.clip(R * 110, 0, 255).astype(np.uint8); ys, xs = np.where(M); a0, b0, a1, b1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    g[b0:b1, a0:a1] = cv2.inpaint(g[b0:b1, a0:a1], miss[b0:b1, a0:a1], 5, cv2.INPAINT_TELEA); gf = g.astype(np.float32); hp = gf - cv2.GaussianBlur(gf, (0, 0), 7); S[M > 0] = np.clip(128 + hp[M > 0] * 2.6, 62, 194)
# two sheets came out clean: the others borrow their creases
for i, (j, flip) in {0: (2, 1), 4: (3, 0), 5: (2, 1), 6: (3, 1), 7: (2, 0)}.items():
    a4, b4 = np.float32(Q[j]), np.float32(Q[i]); a4 = a4[[1, 0, 3, 2]] if flip else a4; W4 = cv2.warpPerspective(S, cv2.getPerspectiveTransform(a4, b4), (w, h), flags=cv2.INTER_LINEAR); M = np.zeros((h, w), np.uint8); cv2.fillPoly(M, [np.array(Q[i], np.int32)], 1); S[M > 0] = W4[M > 0]
cv2.imwrite(O + 'paper.webp', S.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
# the wet ground keeps its light and loses the old colours
g = cv2.cvtColor(I, cv2.COLOR_BGR2GRAY).astype(np.float32); k = np.clip((np.arange(h) - 690) / 60, 0, 1)[:, None, None] * .92; k = np.repeat(k, w, 1); k[a > 90] = 0; B = F * (1 - k) + (g[..., None] * np.array([1.06, 1, .96])) * k * .8
cv2.imwrite(O + 'street.webp', np.clip(B, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])
# the stage in the loop, in black and white: each identity lights it
L = cv2.imread(P + 'loop-stage.jpg'); g = L.astype(np.float32).max(2); g = np.clip((g - 14) * 1.08, 0, 255).astype(np.uint8); cv2.imwrite(O + 'stage.webp', g, [cv2.IMWRITE_WEBP_QUALITY, 80])
print({f: os.path.getsize(O + f) // 1024 for f in os.listdir(O)})
