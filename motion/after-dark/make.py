# After dark: the 2025 reel recut on the Rush groove (124 bpm, written in code), with the words set in the condensed face.
#   python3 motion/after-dark/make.py story|feed <folder with the word PNGs>   (from thrill-city/)
import sys, subprocess, math, os
import numpy as np
from PIL import Image, ImageEnhance
fmt, W0 = sys.argv[1], sys.argv[2]; W, H = 1080, (1920 if fmt == 'story' else 1350); B = 60 / 124; FPS = 30; N = round(15.5 * FPS)
# start beat, end beat, second in the reel, speed, horizontal and vertical centre of the crop
SHOTS = [(0, 2, 2.35, 1, .5), (2, 4, 6.78, .5, .5), (4, 6, 23.42, .5, .5), (6, 8, 17.6, 1, .55), (8, 10, 7.32, .9, .42), (10, 12, 22.98, .42, .5),
         (12, 16, 3.4, .27, .4), (16, 18, 13.2, 1, .5), (18, 20, 11.0, .8, .5), (20, 21, 9.3, 1, .5), (21, 22, 23.95, 1, .5), (22, 24, 21.95, .9, .5), (24, 26, 18.0, 1, .55), (26, 32, None, 1, .5)]
WORDS = [(0, 2, 'w0'), (2, 4, 'w1'), (4, 6, 'w2'), (6, 8, 'w3'), (8, 10, 'w4'), (10, 12, 'w5'), (12, 13, 'w6'), (13, 14, 'w7'), (14, 16, 'w8'), (16, 20, 'w9'), (20, 26, 'w10'), (26, 32, 'end')]
vw, vh = 720, 1280
raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', 'brand/video/reel-2025.mp4', '-vf', f'fps=25,scale={vw}:{vh}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
V = np.frombuffer(raw, np.uint8).reshape(-1, vh, vw, 3); end = Image.open('pictures/all/eclipse.jpg').convert('RGB')
T = {n: Image.open(f'{W0}/{n}.png').convert('RGBA') for _, _, n in WORDS}
out = f'motion/out/after-dark-{fmt}.mp4'
p = subprocess.Popen(['ffmpeg', '-nostdin' if False else '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', 'motion/out/rush-story.mp4', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-maxrate', '4200k', '-bufsize', '8M', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-t', '15.5', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
for f in range(N):
    t = f / FPS; b = t / B; s = next((x for x in SHOTS if x[0] <= b < x[1]), SHOTS[-1]); lt = t - s[0] * B; punch = 1 + .06 * math.exp(-lt * 9)
    if s[2] is None:
        z = 1.06 + .05 * lt / 3; ew, eh = end.size; k = max(W / ew, H / eh) * z; im = end.resize((round(ew * k), round(eh * k)), Image.BILINEAR); x = (im.width - W) * 6 // 10; y = (im.height - H) // 2; im = im.crop((x, y, x + W, y + H)); im = ImageEnhance.Brightness(im).enhance(.62)
    else:
        fr = V[min(len(V) - 1, int((s[2] + lt * s[3]) * 25))]; im = Image.fromarray(fr); z = max(W / vw, H / vh) * (1 + .03 * lt) * punch; cw, ch = W / z, H / z; x = (vw - cw) * s[4]; y = (vh - ch) * .5
        im = im.resize((W, H), Image.BILINEAR, box=(x, y, x + cw, y + ch)); im = ImageEnhance.Brightness(im).enhance(1.12)
    if lt < 1 / FPS and s[0] in (16, 26): im = Image.new('RGB', (W, H), (255, 244, 226))      # one white frame on each drop
    w = next((x for x in WORDS if x[0] <= b < x[1]), None)
    if w:
        wt = t - w[0] * B; o = T[w[2]]; k = 1 + .22 * math.exp(-wt * 16) if w[2] != 'end' else 1 + .05 * math.exp(-wt * 9); k *= 1 + .012 * wt
        o = o.resize((round(o.width * k), round(o.height * k)), Image.BILINEAR); im.paste(o, ((W - o.width) // 2, (H - o.height) // 2), o)
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); print(out, os.path.getsize(out) / 1e6)
