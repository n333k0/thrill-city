// Shapes: the flat side of the system, as SVG. pattern(id, w, h, n) fills a sheet; tile(id) is one unit; tower(seed, o) stacks solids into a monument.
import { BY, THRILLS, rng, mix, INK, CREAM } from './codes.js';
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, G = (p, f) => `<polygon points="${p.map((q) => q.map((v) => +v.toFixed(2)).join(',')).join(' ')}" fill="${f}"/>`;
// one unit, 100 x 100. v picks a turn or a colour order so a sheet never looks like wallpaper
export const TILE = {
  // blocks that get longer as they fall, each column a little later than the one before
  drop: (c, v) => R(0, 0, 100, 100, c[3]) + [0, 1, 2, 3].map((i) => { const k = (i * 2 + v) % 4, y0 = [0, -34, -62, -84][k]; let y = y0, s = ''; for (let j = 0; j < 7; j++) { const h = 8 + j * 7; s += R(i * 25, y, 25, h, [c[0], INK, c[1], c[3], c[2], INK, c[0]][(j + i) % 7]); y += h; } return s; }).join(''),
  loop: (c, v) => R(0, 0, 100, 100, v % 2 ? c[3] : INK) + [50, 38, 26, 14].map((r, i) => C([0, 100, 100, 0][v % 4], [0, 0, 100, 100][v % 4], r * 2, [c[0], c[3], c[1], c[2]][i])).join(''),
  spin: (c, v) => R(0, 0, 100, 100, v % 2 ? c[3] : c[0]) + [0, 1, 2, 3].map((i) => `<g transform="rotate(${i * 90} 50 50)">${G([[50, 50], [50, 0], [100, 0]], v % 2 ? c[1] : c[2])}${G([[50, 50], [100, 0], [75, 25]], v % 2 ? mix(c[1], INK, .35) : mix(c[1], INK, .1))}</g>`).join(''),
  climb: (c, v) => R(0, 0, 100, 100, v % 2 ? c[3] : INK) + [0, 1, 2, 3].map((i) => G([[0, 60 + i * 26 - 26], [50, 10 + i * 26 - 26], [100, 60 + i * 26 - 26], [100, 73 + i * 26 - 26], [50, 23 + i * 26 - 26], [0, 73 + i * 26 - 26]], [c[1], c[0], c[2], c[0]][(i + v) % 4])).join(''),
  float: (c, v) => R(0, 0, 100, 100, v % 3 ? c[3] : INK) + C(50, 50, 46, [c[0], c[1], c[2]][v % 3]) + `<path d="M4 50a46 46 0 0 1 92 0z" transform="rotate(${(v % 4) * 90} 50 50)" fill="${[c[1], c[2], c[0]][v % 3]}"/>` + (v % 2 ? C(50, 50, 14, INK) : ''),
  crash: (c, v) => R(0, 0, 100, 100, v % 2 ? c[0] : c[3]) + G([[50, 0], [100, 50], [50, 100], [0, 50]], v % 2 ? c[1] : c[2]) + G([[50, 0], [100, 50], [50, 50]], v % 2 ? c[2] : c[1]) + G([[50, 100], [0, 50], [50, 50]], v % 2 ? c[3] : c[0]),
  scream: (c, v) => R(0, 0, 100, 100, v % 2 ? c[3] : INK) + [50, 39, 28, 17].map((r, i) => `<path d="M${50 - r} 100V${50}a${r} ${r} 0 0 1 ${2 * r} 0V100z" fill="${[c[0], c[2], c[1], INK][(i + (v % 2) * 0) % 4]}"/>`).join(''),
  loud: (c, v) => R(0, 0, 100, 100, [c[3], INK, c[2]][v % 3]) + [46, 36, 26, 15, 6].map((r, i) => C(50, 50, r, [c[0], c[3], c[1], INK, c[0]][(i + (v % 2 ? 2 : 0)) % 5])).join(''),
};
export const tile = (id, v = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${TILE[id](BY[id].c, v)}</svg>`;
export function pattern(id, cols, rows, seed = 1, o = {}) { const r = rng(id + seed), c = BY[id].c; let s = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const v = o.v ? o.v(x, y) : id === 'loop' ? [2, 3, 1, 0][(y % 2) * 2 + (x % 2)] : id === 'climb' || id === 'drop' ? (id === 'drop' ? y % 2 * 2 : 0) : Math.floor(r() * 12); s += `<svg x="${x * 100}" y="${y * 100}" width="100.4" height="100.4" viewBox="0 0 100 100" preserveAspectRatio="none">${TILE[id](c, v)}</svg>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * 100} ${rows * 100}" preserveAspectRatio="xMidYMid slice">${s}</svg>`; }
