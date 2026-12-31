"""The people in front of the stage, cut out of our own picture by how dark they are. crowd.py out.png width"""
import sys, cv2, numpy as np
I = cv2.imread('/Users/mymac/Developer/RASA/projects/thrill-city/pictures/all/tnt-stage-blue.jpg').astype(np.float32)/255
Y = 905; c = I[Y:]; h, w = c.shape[:2]; l = c.max(2); l = cv2.GaussianBlur(l, (0,0), .8)
top = np.interp(np.arange(h), [0, 60, 150, 260, 380, h], [.13, .17, .2, .26, .5, .9])[:, None]                       # the haze gets darker towards the ground, the people do not
a = 1 - np.clip((l - top*.62)/(top*.5), 0, 1); a[:40] *= np.linspace(0, 1, 40)[:, None]
b = (a > .5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(b, 8); keep = np.zeros_like(b)
for i in range(1, n):
    if st[i, 4] > 260: keep[lab == i] = 1
inv = 1 - keep; n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 8)                                              # small bright holes inside a head belong to the head
for i in range(1, n):
    if st[i, 4] < 900: keep[lab == i] = 1
a = np.maximum(a*cv2.dilate(keep, np.ones((3,3))), cv2.erode(keep, np.ones((3,3)))*1.0); a = cv2.GaussianBlur(a, (0,0), .7)
rim = np.clip(l*1.25, 0, 1)*a; out = np.zeros((h, w, 4), np.uint8); out[..., :3] = (np.clip(rim, 0, 1)*255)[..., None]; out[..., 3] = a*255
cv2.imwrite(sys.argv[1], cv2.resize(out, (int(sys.argv[2]), round(h*int(sys.argv[2])/w)), interpolation=cv2.INTER_CUBIC)); print(h, w)
