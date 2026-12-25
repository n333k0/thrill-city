// One line: a coaster track drawn as a ribbon of light. One path, many strands, real over and under.
// line(canvas, { path, c, n, w, box })  path: a name from PATHS, or a list of [x, y, z, twist] control points in 0..1 (z in front when higher).
import { mix, INK, CREAM } from './codes.js';
const ring = (cx, cy, r, a0, a1, z0, z1, n = 14, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = (a0 + (a1 - a0) * k) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry, z0 + (z1 - z0) * k]; });
// y runs down, as on a page. A ring from 90 to -270 is one full loop entered from the left at the bottom.
export const PATHS = {
  loop: [[-.3, .82, 0], [0, .8, 0], [.25, .8, 0], ...ring(.5, .46, .32, 90, -270, 0, 1, 20), [.75, .8, 1], [1, .8, 1], [1.3, .82, 1]],
  double: [[-.3, .9, 0], [.05, .87, 0], ...ring(.36, .56, .25, 80, -250, 0, .5, 16), [.55, .78, .5], ...ring(.68, .34, .2, 110, -260, .5, 1, 16), [.95, .56, 1], [1.3, .6, 1]],
  drop: [[-.25, .5, 0], [.02, .3, 0], [.16, .13, 0], [.3, .1, 0], [.42, .22, 0], [.47, .5, 0], [.52, .78, .2], [.64, .9, .4], [.77, .82, .6], [.86, .6, .8], [1, .45, 1], [1.3, .36, 1]],
  knot: [[.33, 1.8, 0], [.33, 1.3, 0], [.33, 1, 0], [.35, .86, 0], [.6, .68, .1], [.8, .5, .3], [.78, .26, .6], [.62, .12, .8], [.42, .12, 1], [.24, .24, .9], [.2, .48, .6], [.4, .68, .9], [.65, .86, 1], [.67, 1, 1], [.67, 1.3, 1], [.67, 1.8, 1]],
  screw: [[-.3, .3, 0], ...[0, 1, 2, 3].flatMap((k) => ring(.14 + k * .24, .32 + k * .12, .15, 150, -210, k, k + .9, 12, .2)), [1.1, .86, 4], [1.35, .9, 4]],
  heart: [[.98, 1.8, 0], [.8, 1.3, 0], [.68, 1.02, 0], [.5, .84, 0], [.24, .6, .1], [.13, .36, .2], [.22, .15, .3], [.38, .14, .4], [.5, .34, .5], [.62, .14, .6], [.78, .15, .7], [.87, .36, .8], [.76, .6, .9], [.5, .84, 1], [.32, 1.02, 1], [.2, 1.3, 1], [.02, 1.8, 1]],
  hill: [[-.3, .95, 0], [0, .84, 0], [.2, .4, 0], [.33, .16, 0], [.46, .3, 0], [.56, .66, 0], [.68, .78, .1], [.8, .6, .2], [.92, .42, .3], [1.05, .5, .4], [1.3, .8, .4]],
  1: [[-.3, .42, 0], [.05, .42, 0], [.3, .34, 0], [.48, .12, 0], [.55, .1, 0], [.56, .3, 0], [.56, .6, 0], [.56, .95, 0], [.56, 1.3, 0], [.56, 1.8, 0]],
  2: [[-.35, .3, 0], [0, .33, 0], [.2, .33, 0], ...ring(.5, .33, .28, 180, 385, .1, .4, 12, .24), [.55, .66, .5], [.24, .88, .6], [.5, .9, .7], [.8, .9, .8], [1.3, .9, .8]],
  3: [[-.4, .12, 0], [0, .12, 0], [.36, .12, 0], [.66, .14, 0], [.77, .28, .1], [.66, .43, .2], [.44, .47, .3], [.42, .5, .35], [.62, .53, .4], [.8, .68, .5], [.68, .87, .6], [.4, .9, .7], [0, .9, .8], [-.4, .9, .9]],
  4: [[.66, 1.8, 1], [.66, 1.35, 1], [.66, 1, 1], [.66, .6, 1], [.66, .2, 1], [.6, .08, .8], [.5, .14, .7], [.34, .42, .5], [.16, .66, .3], [.3, .72, .1], [.6, .72, 0], [.9, .72, 0], [1.35, .72, 0]],
  5: [[1.35, .12, 0], [1, .12, 0], [.7, .12, 0], [.52, .12, 0], [.4, .135, .1], [.32, .19, .1], [.29, .28, .15], [.29, .42, .2], [.42, .42, .3], ...ring(.48, .66, .27, 285, 500, .4, .8, 11, .24), [0, .84, .9], [-.35, .84, .9]],
  6: [[1.5, .06, 1], [1.15, .05, 1], [.86, .08, 1], [.6, .19, 1], [.38, .38, 1], [.25, .6, 1], ...ring(.5, .69, .255, 172, -150, .9, 0, 18, .22)],
  7: [[-.35, .12, 0], [0, .12, 0], [.3, .12, 0], [.62, .12, 0], [.76, .16, 0], [.72, .32, 0], [.56, .6, 0], [.44, .9, 0], [.36, 1.1, 0], [.28, 1.35, 0], [.16, 1.8, 0]],
  tiles: [[-.12, .3, 0], [.04, .25, 0], [.14, .13, 0], [.24, .1, 0], [.33, .2, 0], [.4, .33, 0], ...ring(.53, .23, .13, 100, -260, .1, .5, 14, .15), [.68, .37, .5], [.82, .36, .5], [.94, .4, .5], [.96, .52, .5], [.84, .58, .5], [.66, .52, .6], [.48, .47, .6], [.3, .5, .6], [.13, .5, .6], [.07, .6, .6], [.12, .73, .6], ...ring(.27, .7, .12, 80, -260, .7, 1.1, 14, .13), [.42, .84, 1.1], [.53, .7, 1.1], [.62, .66, 1.1], [.7, .78, 1.1], [.8, .92, 1.1], [.93, .88, 1.1], [1.12, .74, 1.1]],
};
const CR = (p0, p1, p2, p3, t) => { const a = t * t, b = a * t; return p1.map((v, k) => .5 * (2 * v + ((p2[k] ?? 0) - (p0[k] ?? 0)) * t + (2 * (p0[k] ?? 0) - 5 * v + 4 * (p2[k] ?? 0) - (p3[k] ?? 0)) * a + (3 * v - (p0[k] ?? 0) - 3 * (p2[k] ?? 0) + (p3[k] ?? 0)) * b)); };
export function route(path, W, H, box = [0, 0, 1, 1], step = 5) {
  const P = (Array.isArray(path) ? path : PATHS[path]).map(([x, y, z = 0]) => [(box[0] + x * (box[2] - box[0])) * W, (box[1] + y * (box[3] - box[1])) * H, z]), o = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < n; j++) o.push(CR(a, b, c, d, j / n)); }
  let L = 0; o.forEach((p, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; p.nx = -(b[1] - a[1]) / l; p.ny = (b[0] - a[0]) / l; if (i) L += Math.hypot(p[0] - a[0], p[1] - a[1]); p.s = L; });
  // no kinks: normals are smoothed along the way
  for (let k = 0; k < 4; k++) { const N = o.map((p) => [p.nx, p.ny]); o.forEach((p, i) => { let x = 0, y = 0; for (let j = -3; j <= 3; j++) { const q = N[Math.max(0, Math.min(N.length - 1, i + j))]; x += q[0]; y += q[1]; } const l = Math.hypot(x, y) || 1; p.nx = x / l; p.ny = y / l; }); }
  o.L = L; return o;
}
export function line(cv, { path = 'loop', c = ['#17e08a', '#2fd6e6', CREAM, '#063a3c'], n = 13, w = .2, box = [0, 0, 1, 1], gap = .34, t = 0, turns = 1.2, bg = INK, glow = .5, train = -1, flow = .5, clear = true, upto = 1 } = {}) {
  const W = cv.width, H = cv.height, x = cv.getContext('2d'); if (clear) { x.fillStyle = bg; x.fillRect(0, 0, W, H); }
  const R = route(path, W, H, box, Math.max(4, W / 260)), M = R.length, wd = w * Math.min(W, H * .8), pitch = wd / n, sw = pitch * (1 - gap), cols = [c[0], c[1], c[2], c[1]];
  const col = (k) => { k = ((k % 1) + 1) % 1 * 4; const i = Math.floor(k), f = k - i; return mix(cols[i], cols[(i + 1) % 4], f * f * (3 - 2 * f)); };
  const pal = Array.from({ length: 128 }, (_, i) => col(i / 128)); const RUN = 5, runs = [], END = upto >= 1 ? M : Math.max(2, R.findIndex((q) => q.s > upto * R.L)); for (let i = 0; i < END - 1; i += RUN) runs.push([i, Math.min(END - 1, i + RUN)]); runs.sort((a, b) => (R[a[0]][2] - R[b[0]][2]) || a[0] - b[0]);
  x.lineCap = 'butt'; x.lineJoin = 'round';
  const off = (p, d) => [p[0] + p.nx * d, p[1] + p.ny * d];
  const band = (i, e, d0, d1) => { x.beginPath(); x.moveTo(...off(R[i], d0)); for (let j = i + 1; j <= e; j++) x.lineTo(...off(R[j], d0)); for (let j = e; j >= i; j--) x.lineTo(...off(R[j], d1)); x.closePath(); x.fill(); };
  // the glow: every stroke on one spare canvas, blurred once in one go (blurring stroke by stroke left visible steps in the dark)
  if (glow) { const g = line.g ||= document.createElement('canvas'), k = .25; g.width = Math.ceil(cv.width * k); g.height = Math.ceil(cv.height * k); const y = g.getContext('2d'); y.setTransform(k, 0, 0, k, 0, 0); y.lineWidth = wd * 1.05; y.lineCap = 'round';
    for (let i = 0; i < END - 1; i += 6) { y.strokeStyle = pal[Math.floor((((R[i].s / R.L * turns * .6 + t * flow) % 1) + 1) % 1 * 127)]; y.beginPath(); y.moveTo(R[i][0], R[i][1]); const q = R[Math.min(END - 1, i + 7)]; y.lineTo(q[0], q[1]); y.stroke(); }
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; const a = Math.min(1, glow * 2); for (const [b, o] of [[.62, .55], [.3, .6]]) { x.filter = `blur(${wd * b}px)`; x.globalAlpha = a * o; x.drawImage(g, 0, 0, cv.width, cv.height); } x.restore(); }
  // drawn in short runs, back to front. Strands reach further than their dark bed, so neighbours join without a seam
  for (const [i, e] of runs) {
    x.fillStyle = bg; band(Math.max(0, i - 1), Math.min(END - 1, e + 1), -wd / 2 - pitch * .75, wd / 2 + pitch * .75);
    for (let k = 0; k < n; k++) { const d = -wd / 2 + pitch * (k + .5), f = k / (n - 1), p = R[i].s / R.L * turns + f * .34 + t * flow; x.fillStyle = pal[Math.floor(((p % 1) + 1) % 1 * 127)]; band(Math.max(0, i - 3), Math.min(END - 1, e + 3), d - sw / 2, d + sw / 2); }
  }
  if (train >= 0) { const s = train * R.L, len = wd * 1.5; x.save(); x.lineCap = 'round'; for (const q of [[1, CREAM, .55, .25], [.3, '#ffffff', .85, .09]]) { x.globalAlpha = q[2]; x.strokeStyle = q[1]; x.lineWidth = wd * q[0]; x.filter = `blur(${wd * q[3]}px)`; x.beginPath(); let on = 0; for (const p of R) if (p.s > s - len && p.s < s) { on ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); on = 1; } x.stroke(); } x.restore(); }
  return R;
}
