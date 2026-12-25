// A small 2D stage for films drawn on one canvas (Eight giants, One line). Same contract as the other films: ?fmt=story|feed, ?t=, seek(t) is pure.
import { q, SHOOT, FPS } from '../eclipse/kit.js';
export const FMT = {
  story: { w: 1080, h: 1920, u: 10.8, logo: .62, logoY: .4, place: .69, cta: .775, top: .165, wordH: .17, floor: .8 },
  feed: { w: 1080, h: 1350, u: 10.8, logo: .56, logoY: .37, place: .76, cta: .875, top: .055, wordH: .26, floor: .9 },
};
export function stage(duration) {
  const fmt = FMT[q.get('fmt')] ? q.get('fmt') : 'story', F = FMT[fmt], W = F.w, H = F.h, st = document.getElementById('stage'), cv = document.getElementById('c');
  st.style.width = W + 'px'; st.style.height = H + 'px'; st.style.setProperty('--u', F.u + 'px'); if (SHOOT) document.body.classList.add('shoot');
  const fit = () => { if (SHOOT) return; const k = Math.min(innerWidth / W, innerHeight / H); st.style.transform = `translate(${(innerWidth - W * k) / 2}px, ${(innerHeight - H * k) / 2}px) scale(${k})`; }; addEventListener('resize', fit); fit();
  cv.width = W; cv.height = H; return { F, W, H, x: cv.getContext('2d'), cv, S: { width: W, height: H, fps: FPS, duration } };
}
export async function anton() { await document.fonts.load('400 200px Anton'); }
const M = document.createElement('canvas').getContext('2d');
/** One or more lines of Anton, each as wide as it may be. k: 0..1 how far the words have landed. al: top, mid, bottom of the box */
export function say(x, lines, [bx, by, bw, bh], { c = '#fff4e2', k = 1, al = 'top', each = false, gap = 11 } = {}) {
  M.font = '400 100px Anton'; const m = lines.map((t) => { const g = M.measureText(t.toUpperCase()); return { t: t.toUpperCase(), l: g.actualBoundingBoxLeft, w: g.actualBoundingBoxLeft + g.actualBoundingBoxRight, a: g.actualBoundingBoxAscent, h: g.actualBoundingBoxAscent + g.actualBoundingBoxDescent }; });
  let f = m.map((g) => bw / (each ? g.w : Math.max(...m.map((q2) => q2.w)))); const tot = () => f.reduce((s, v, i) => s + m[i].h * v + (i ? gap * Math.min(v, f[i - 1]) : 0), 0), r = Math.min(1, bh / tot()); f = f.map((v) => v * r);
  let y = by + (al === 'bottom' ? bh - tot() : al === 'mid' ? (bh - tot()) / 2 : 0); const cx = bx + bw / 2;
  m.forEach((g, i) => { if (i) y += gap * Math.min(f[i], f[i - 1]); const h = g.h * f[i], s = 1 + .5 * Math.pow(1 - k, 2), cy = y + h / 2; x.save(); x.translate(cx, cy); x.scale(s, s); x.font = `400 ${f[i] * 100}px Anton`; x.fillStyle = c; x.fillText(g.t, -g.w * f[i] / 2 + g.l * f[i], -h / 2 + g.a * f[i]); x.restore(); y += h; });
}
