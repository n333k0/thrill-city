"""Step 2b, for the medal: the steps the metal is cut in. The logo stands on a plate that follows its own outline.
python3 layers.py dir_from_outline"""
import sys, json, numpy as np, cv2
D = sys.argv[1]; J = json.load(open(D + '/shapes.json')); P = 90; k = 2; W, H = J['w'], J['h']
def mask(keys):
    m = np.zeros(((H + P * 2) * k, (W + P * 2) * k), np.uint8); cv2.fillPoly(m, [np.int32((np.array(r) + P) * k) for q in keys for r in J[q]], 255); return m   # one call per set: rings inside rings stay holes
def rings(m, s):
    m = cv2.GaussianBlur(m, (0, 0), s * k); m = np.uint8(m > 127) * 255; o = []
    for c in cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(c) < 1500 * k * k: continue
        c = c[:, 0].astype(np.float32); n = len(c); q = 9; c = sum(np.roll(c, i, 0) for i in range(-q, q + 1)) / (2 * q + 1); o.append((cv2.approxPolyDP(c[:, None], .3, True)[:, 0] / k - P).round(2).tolist())
    return o
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r * k + 1,) * 2)
al = cv2.bitwise_or(cv2.bitwise_or(mask(['letters']), mask(['track'])), mask(['city']))
base = cv2.morphologyEx(cv2.dilate(al, el(26)), cv2.MORPH_CLOSE, el(16)); mid = cv2.dilate(al, el(12))
J['track2'] = rings(cv2.dilate(mask(['track']), el(4)), 1.2)
J['base'], J['mid'] = rings(base, 3), rings(mid, 2); ys, xs = np.nonzero(base); J['mass'] = [float(xs.mean() / k - P), float(ys.mean() / k - P)]
top = {x: int(np.nonzero(base[:, (x + P) * k])[0][0] / k - P) for x in range(480, 860, 20)}; J['top'] = top
json.dump(J, open(D + '/medal.json', 'w')); v = np.dstack([al, mid // 2 + al // 2, base // 3 + mid // 3 + al // 3]); cv2.imwrite(D + '/layers.png', cv2.resize(v, None, fx=.35, fy=.35)); print(J['mass'], top, len(J['base']), len(J['mid']))
