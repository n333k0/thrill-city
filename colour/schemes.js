// Colour schemes for the whole route. now.P is the scheme someone picked (null: every identity in its own colours); engine.js asks paletteFor() on every frame, so a change is seen at once.
// adapt(): puts five free colours in the places each identity needs (light one first in Acid, one hot colour in Dizzy...), so any scheme reads in any identity.
const KEY = 'tc-scheme', { min, max, round } = Math;
export const now = { P: null, id: '' };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => '#' + a.map((v) => round(min(255, max(0, v))).toString(16).padStart(2, '0')).join('');
export const lum = (h) => { const [r, g, b] = rgb(h).map((v) => v / 255).map((v) => v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (max(x, y) + .05) / (min(x, y) + .05); };
export const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * k)); };
export const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const a = s * min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * max(-1, min(k - 3, 9 - k, 1))); }; return hex([f(0), f(8), f(4)]); };
const sat = (h) => { const a = rgb(h); return (max(...a) - min(...a)) / 255; };
const s = (id, name, c, ink = '#07060d', paper = '#fff7e9') => ({ id, name, c, ink, paper });
export const SCHEMES = [
  s('city', 'City', ['#ff1090', '#055eff', '#ffd52f', '#8cff10', '#ff8336']),
  s('fair', 'Fairground', ['#ff2a1f', '#1a35ff', '#ffcf12', '#00a862', '#ff7ab8'], '#07060d', '#fff4e2'),
  s('jungle', 'Neon jungle', ['#b4ff1e', '#00b36b', '#17e0ff', '#5a2bff', '#ff4fa0'], '#04110d', '#f1ffe6'),
  s('gold', 'Gold rush', ['#ff3b1f', '#ff8a00', '#ffc800', '#ff5c9e', '#8b1dff'], '#120506', '#fff1d8'),
  s('ultra', 'Ultraviolet', ['#7a2cff', '#ff2fb3', '#2f5bff', '#c0a8ff', '#19e6d2'], '#0a0520', '#f6f0ff'),
  s('candy', 'Candy', ['#ff74b8', '#69ccff', '#ffe15a', '#b79bff', '#ff8f66'], '#1b0b24', '#fff7f0'),
  s('acid', 'Acid', ['#dcff1c', '#5a3dff', '#ff62b4', '#19d3c5', '#ff7a1a'], '#0b0a10', '#e8e8e2'),
  s('sun', 'Late sun', ['#ff4a1c', '#ffb000', '#ff8fb1', '#7a1fa2', '#ffe08a'], '#1a0610', '#fff0dc'),
  s('pool', 'Night pool', ['#00d5ff', '#0038ff', '#b8fff0', '#ff5470', '#7dffb0'], '#020c22', '#effdff'),
  s('cherry', 'Cherry', ['#e6002e', '#ff9ec4', '#ffde59', '#5b0f8b', '#ff5a36'], '#16020a', '#fff1ee'),
  s('mint', 'Mint and red', ['#ff3022', '#9dffd0', '#0f6b4f', '#ffd9e8', '#ffb31a'], '#06130f', '#f4fff9'),
  s('steel', 'Steel', ['#b9ff1c', '#bcc3ca', '#ff3b24', '#2b3cff', '#7e8791'], '#0a0b0d', '#eceff1'),
];
/** the colours of a scheme in the order an identity uses them */
const done = new WeakMap();
export function adapt(P, k) { let m = done.get(P); if (!m) done.set(P, m = {}); if (m[k]) return m[k]; const by = [...P.c].sort((a, b) => lum(b) - lum(a)), o = { ...P, own: 0 }, vivid = [...P.c].sort((a, b) => sat(b) - sat(a));
  if (k === 'acid') { const Y = by[0], V = by.slice(1).sort((a, b) => ratio(b, Y) - ratio(a, Y))[0], R = vivid.find((q) => q !== Y && q !== V) || by[2]; o.c = [Y, V, P.ink, R, P.paper]; o.hot = by.find((q) => ![Y, V, R].includes(q)) || R; }
  if (k === 'op') { const h = vivid.find((q) => ratio(q, P.ink) > 4 && ratio(q, P.paper) > 1.7) || vivid[0]; o.c = [h, P.paper, P.ink, P.paper, P.ink]; }
  if (k === 'slide' || k === 'spectrum') { const lift = (q) => { let v = q, n = 0; while (ratio(v, P.ink) < 4.6 && n++ < 12) v = mix(v, '#ffffff', .12); return v; }; o.c = P.c.map(lift); }
  if (k === 'duo' || k === 'chrome') { const all = [...new Set([...P.c, P.ink, P.paper])], L = []; all.forEach((a) => all.forEach((b) => { if (a !== b) L.push([a, b, ratio(a, b) + (sat(a) + sat(b)) * 2.2]); })); L.sort((x, y) => y[2] - x[2]); const out = []; for (const [a, b] of L) if (ratio(a, b) > 2.6 && !out.some((q) => q[0] === a || (q[0] === b && q[1] === a))) out.push([a, b]); while (out.length < 6) out.push(out[out.length % max(1, out.length)] || [P.c[0], P.ink]); o.pairs = out.slice(0, 6); o.plates = o.pairs.map(([a, b]) => [a, b, b === P.ink ? P.ink : ratio(a, b) > 4 ? a : lum(b) > .36 ? P.ink : P.paper]); }
  if (k === 'foil') { const q = P.c.map((x) => mix(x, '#ffffff', .12)); o.fo = [q[0], q[1], mix(q[2], '#ffffff', .3), q[2], q[3], q[4], mix(q[0], '#ffffff', .45)]; o.neon = [0, 1, 2, 3].map((i) => [P.c[i], ratio(P.c[(i + 2) % 5], P.c[i]) > 1.3 ? P.c[(i + 2) % 5] : P.c[(i + 3) % 5]]); }
  return m[k] = o; }
const subs = new Set(); export const onScheme = (f) => { subs.add(f); return () => subs.delete(f); };
const code = (P) => [...P.c, P.ink, P.paper].map((q) => q.slice(1)).join('-');
export const decode = (t) => { const known = SCHEMES.find((q) => q.id === t); if (known) return known; const v = String(t || '').split('-'); return v.length === 7 && v.every((q) => /^[0-9a-f]{6}$/i.test(q)) ? { id: 'own', name: 'Yours', c: v.slice(0, 5).map((q) => '#' + q.toLowerCase()), ink: '#' + v[5].toLowerCase(), paper: '#' + v[6].toLowerCase() } : null; };
/** wear a scheme on this page and the next ones. null goes back to each identity's own colours */
export function wear(P, keep = 1) { now.P = P || null; now.id = P?.id || ''; if (keep) try { P ? localStorage.setItem(KEY, P.id === 'own' ? code(P) : P.id) : localStorage.removeItem(KEY); } catch {} subs.forEach((f) => f(now.P)); }
export const link = () => now.P ? (now.id === 'own' ? code(now.P) : now.id) : '';
/** five colours that go together, from one hue. how: near, far, three, four, any */
export function invent(how = 'any', h = Math.random() * 360, lock = []) { const r = (a, b) => a + Math.random() * (b - a), k = how === 'any' ? ['near', 'far', 'three', 'four'][Math.floor(Math.random() * 4)] : how, at = { near: [0, 28, 55, -30, 85], far: [0, 180, 30, 205, -28], three: [0, 120, 240, 40, 160], four: [0, 90, 180, 270, 45] }[k], tone = [[.58, .5], [.5, .38], [.6, .68], [.55, .56], [.6, .62]]; let c = at.map((d, i) => { const q = h + d + r(-8, 8), l = tone[i][1] + r(-.05, .05), yellow = Math.abs(((q % 360) + 360) % 360 - 62) < 34; return hsl(q, r(.86, 1), yellow ? max(l, .52) : min(l, .66)); }); if (Math.max(...c.map(lum)) < .45) c[2] = hsl(h + at[2], 1, .72); if (Math.min(...c.map(lum)) > .16) c[1] = hsl(h + at[1], .95, .3); c = c.map((q, i) => lock[i] || q); return { id: 'own', name: 'Yours', c, ink: lock[5] || hsl(h, .45, .05), paper: lock[6] || hsl(h + at[2], .8, .965) }; }
/** five colours taken from a picture */
export function fromPicture(I) { const n = 60, a = document.createElement('canvas'); a.width = a.height = n; const x = a.getContext('2d', { willReadFrequently: true }); x.drawImage(I, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data, B = {}; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const q = [d[i], d[i + 1], d[i + 2]], k = q.map((v) => v >> 5).join(), b = B[k] ||= { n: 0, t: [0, 0, 0] }; b.n++; q.forEach((v, j) => b.t[j] += v); } const L = Object.values(B).map((b) => { const h = hex(b.t.map((v) => v / b.n)); return { h, w: Math.sqrt(b.n) * (.15 + sat(h)) }; }).sort((p, q) => q.w - p.w), far = (p, q) => Math.hypot(...rgb(p).map((v, i) => v - rgb(q)[i])), c = []; for (const gap of [110, 70, 40, 12]) for (const { h } of L) if (c.length < 5 && c.every((q) => far(q, h) > gap)) c.push(h); while (c.length < 5) c.push(mix(c[0] || '#ff1090', '#ffffff', .2 * c.length)); const all = L.map((q) => q.h).sort((p, q) => lum(p) - lum(q)); return { id: 'own', name: 'From your picture', c, ink: mix(all[0] || '#07060d', '#050408', .7), paper: mix(all.at(-1) || '#fff7e9', '#ffffff', .75) }; }
if (typeof location !== 'undefined') { let t = new URLSearchParams(location.search).get('scheme'); try { t ??= localStorage.getItem(KEY); } catch {} now.P = decode(t); now.id = now.P?.id || ''; }
