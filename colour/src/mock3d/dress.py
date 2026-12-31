"""Puts an identity's print and lights on the turning shirt or cap.
dress.py turndir shirt|cap sheet.mp4|png ground.mp4|png out.mp4|jpg  A B cloth trim [frame] [foil]    A, B = the side lights' colours"""
import sys, cv2, numpy as np, subprocess, os, glob
T, KIND, SH, GR, OUT, A, B, CL, TR = sys.argv[1:10]; ONE = int(sys.argv[10]) if len(sys.argv) > 10 and sys.argv[10] != '-' else None; FOIL = 'foil' in sys.argv[10:]
lin = lambda h: np.array([(int(h[i:i+2], 16)/255)**2.2 for i in (5, 3, 1)], np.float32); a, b, cl, tr = map(lin, (A, B, CL, TR)); LUT = ((np.arange(256)/255)**2.2).astype(np.float32); OUTL = (np.clip(np.arange(4097)/4096, 0, 1)**(1/2.2)*255+.5).astype(np.uint8)
n = len(glob.glob(T+'/N*.png'))
class Src:
    def __init__(s, f): s.v = f.endswith('.mp4'); s.c = cv2.VideoCapture(f) if s.v else None; s.i = None if s.v else cv2.imread(f)
    def next(s):
        if not s.v: return s.i
        ok, x = s.c.read()
        if ok: s.i = x
        return s.i
def enc(x): return OUTL[(np.clip(x, 0, 1)*4096).astype(np.uint16)]
sh, gr = Src(SH), Src(GR); W, H = 1080, 1350; P = None
if OUT.endswith('.mp4'): P = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
def hue(h):
    """the colours of the film, round and round"""
    K = np.array([[255, 217, 0], [255, 61, 123], [174, 47, 255], [31, 138, 255], [74, 240, 255], [158, 255, 53], [255, 140, 42]], np.float32)/255; K = K**2.2; q = np.mod(h, 1)*7; i = q.astype(np.int32); f = (q-i)[..., None]; f = f*f*(3-2*f); return K[i % 7]*(1-f)+K[(i+1) % 7]*f
for i in ([ONE] if ONE is not None else range(n)):
    s, g = sh.next(), gr.next(); L = cv2.imread(f'{T}/L{i:04d}.png', -1).astype(np.float32)/65535; M = cv2.imread(f'{T}/M{i:04d}.png', -1).astype(np.float32)/65535; al = L[..., 3]; ys, xs = np.where(al > 0); y0, y1, x0, x1 = ys.min(), ys.max()+1, xs.min(), xs.max()+1
    k = M.shape[0]/H; Y0, Y1, X0, X1 = [int(v*k) for v in (y0, y1, x0, x1)]; m = M[Y0:Y1, X0:X1]; idv, v, u = m[..., 0], m[..., 1], m[..., 2]; hh, ww = s.shape[:2]
    c = LUT[cv2.remap(s, u*ww-.5, (1-v)*hh-.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)]; pr = (idv > .8)[..., None]; tm = ((idv < .4) & (idv > .1))[..., None]; c = np.where(pr, c, np.where(tm, tr, cl))
    sz = (x1-x0, y1-y0)
    if FOIL: f = np.where(pr[..., 0] & (u > (.5 if KIND != 'cap' else .745)), np.clip((c.max(-1)-.06)*9, 0, 1), 0).astype(np.float32); f = cv2.resize(f, sz, interpolation=cv2.INTER_AREA)[..., None]
    c = cv2.resize(c, sz, interpolation=cv2.INTER_AREA); l = L[y0:y1, x0:x1]; r, gg, bb = l[..., 2:3], l[..., 1:2], l[..., 0:1]      # red the key, green the left, blue the right
    key = r*1.55; o = c*(key+gg*a*2.1+bb*b*2.1)+(gg*a+bb*b)*.05
    if FOIL:
        N = cv2.imread(f'{T}/N{i:04d}.png', -1)[y0:y1, x0:x1].astype(np.float32)/65535*2-1; nx, ny = N[..., 2], N[..., 1]; w = hue(nx*1.35+ny*1.1+.12*np.sin(i/n*2*np.pi)+.25); spec = np.clip(1-np.abs(np.mod(nx*1.9-ny*1.3+.35, 1)-.5)*5.5, 0, 1)[..., None]**2; ff = (w*(.55+.9*r)+c*.35)*(.45+r*1.1)+spec*.85*r; o = o*(1-f)+ff*f
    mx = o.max(-1, keepdims=True); o = np.where(mx > 1, o/np.maximum(mx, 1e-6)*(1-.35*np.clip(mx-1, 0, 1))+.35*np.clip(mx-1, 0, 1), o); q = al[y0:y1, x0:x1, None]; R = cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA) if g.shape[:2] != (H, W) else g.copy(); bgp = LUT[R[y0:y1, x0:x1]]; R[y0:y1, x0:x1] = enc(o*q/np.maximum(q, 1e-4)*q+bgp*(1-q)) 
    if P: P.stdin.write(R.tobytes())
    else: cv2.imwrite(OUT, R, [cv2.IMWRITE_JPEG_QUALITY, 92])
if P: P.stdin.close(); P.wait()
print('OK', OUT)
