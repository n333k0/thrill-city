# how much grain a film has: fine noise in the flat parts of the picture, in 8-bit levels
import sys, subprocess, numpy as np, cv2, json
def frames(p, n=14):
    pr = json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height:format=duration','-of','json',p],capture_output=True,text=True).stdout)
    w, h, d = pr['streams'][0]['width'], pr['streams'][0]['height'], float(pr['format']['duration'])
    out = []
    for t in np.linspace(.8, d * .78, n):
        raw = subprocess.run(['ffmpeg','-nostdin','-v','error','-ss',f'{t:.2f}','-i',p,'-frames:v','2','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
        a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
        if len(a) == 2: out.append(a)
    return out
def measure(p):
    sp, tm, mid, lo, hi = [], [], [], [], []
    for a in frames(p):
        y = a[0]; b = cv2.GaussianBlur(y, (0, 0), 2.2); hp = y - b
        gx = cv2.Sobel(cv2.GaussianBlur(y, (0, 0), 5), cv2.CV_32F, 1, 0); gy = cv2.Sobel(cv2.GaussianBlur(y, (0, 0), 5), cv2.CV_32F, 0, 1)
        flat = (np.hypot(gx, gy) < 1.2) & (b > 25) & (b < 200)
        if flat.mean() < .05: continue
        sp.append(1.4826 * np.median(np.abs(hp[flat] - np.median(hp[flat])))); d = (a[1] - a[0])[flat]; tm.append(1.4826 * np.median(np.abs(d - np.median(d))) / 1.414)
        mid.append(np.median(y)); lo.append(np.percentile(y, 2)); hi.append(np.percentile(y, 99))
    return np.median(sp), np.median(tm), np.median(mid), np.median(lo), np.median(hi)
for p in sys.argv[1:]:
    s, t, m, l, h = measure(p); print('%-44s grain spatial %.2f  temporal %.2f   black %.0f  middle %.0f  white %.0f' % (p.split('/')[-1], s, t, l, m, h))
