// Shirts and caps. Each identity draws one flat sheet per piece (the cloth as it is cut, front and back); src/mock3d/turn.py says where every point of the sheet falls on the real thing.
// 'tee' = front on the left half, back on the right half, 106 cm each way. 'cap' = the crown unrolled, then the peak, 96 x 24 cm.
import { COMPS, draw, paletteFor, mod, on } from './engine.js?r=6';
import { box, clip, foil, METAL, ARTISTS } from './ids.js?r=5';
import { WAYS } from './routes.js?r=8';
import { groundsOf } from './grounds.js?r=3';
import { moment } from './ads.js?r=1';
const way = (id) => WAYS.find((w) => w.id === id) || WAYS[0], { min } = Math, INK = '#15151b';
/** cloth colour, the back, the front ('logo' = the official logo on dark cloth), what covers the sleeves, and the cap: [crown, front, peak ground] */
export const KIT = {
  acid: { cloth: INK, back: { L: ['Stay', 'up'], act: 'open', k: 0 }, front: 'logo', cap: [INK, 'logo', 0] },
  chrome: { cloth: '#b9c0cc', back: { L: ['Press', 'start'], act: 'open', k: 0 }, front: { L: ['Scream'], act: 'open', k: 6, shift: 3 }, cap: [INK, 'logo', 1] },
  headliners: { cloth: '#2846ff', back: { L: ['Sing', 'it back'], act: 'open', k: 2 }, front: { L: ['Louder'], act: 'open', k: 3 }, cap: [INK, 'logo', 2] },
  blocks: { cloth: INK, back: { L: ['Let', 'it', 'go'], act: 'open', k: 1 }, front: 'logo', cap: [INK, 'logo', 0] },
  spectrum: { cloth: INK, back: { L: ['After', 'dark'], act: 'open', k: 0 }, front: 'logo', cap: [INK, 'logo', 0] },
  'two-ink': { cloth: '#dcff2a', back: { L: ['Night', 'out'], act: 'open', k: 1, shift: 0 }, front: { L: ['One', 'big'], act: 'open', k: 1 }, cap: [INK, 'logo', 0] },
  slide: { cloth: '#f4f1ea', back: { L: ['Up', 'down'], act: 'open', k: 1 }, front: { L: ['Again'], act: 'open', k: 1 }, cap: [INK, 'logo', 0] },
  foil: { cloth: INK, back: { L: ['Catch', 'light'], act: 'open', k: 1 }, front: 'logo', cap: [INK, 'logo', 0] },
  dizzy: { cloth: '#f4f1ea', back: { L: ['Hold', 'on'], act: 'open', k: 0 }, front: { L: ['Look', 'down'], act: 'open', k: 1 }, cap: [INK, 'logo', 0], all: 0 },
  giants: { cloth: '#ff1493', back: { L: ['Scream'], act: 'scream', pic: 'scream', k: 0 }, front: { L: ['Drop'], act: 'scream', pic: 'drop', k: 0 }, cap: [INK, 'logo', 0] },
  mosaic: { cloth: INK, back: { L: ['Get', 'lost'], act: 'open', k: 0 }, front: 'logo', cap: [INK, 'logo', 0], all: 1 } };
const need = (S) => { const id = S.of || 'acid', k = KIT[id], G = groundsOf(id); return [...({ chrome: METAL, headliners: ARTISTS, mosaic: ARTISTS, foil: ['gls-star-cut.webp'], giants: ['ico-scream-cut.webp', 'ico-drop-cut.webp'] }[id] || []), ...G.flatMap(([, g]) => [g.pic, ...(COMPS[g.comp]?.need?.({ words: [], ...g }) || [])])].filter(Boolean); };
const ground = (c, x, y, w, h, id, i, K, S, o = {}) => { const G = groundsOf(id); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h, K.t, { ...G[i % G.length][1], words: [], info: 0, logo: 0, img: S.img, loop: 6, seed: 2, dens: .4, push: .7, ...o }); c.restore(); };
const logo = (c, I, x, y, w) => { if (I) c.drawImage(I, x - w / 2, y - w / 2 * I.height / I.width, w, w * I.height / I.width); };
/** the lines of thread at the hem, the cuffs and the shoulders */
const seams = (c, X, Y, m, dark) => { c.strokeStyle = dark ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.2)'; c.lineWidth = m * .0016; const L = (p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.stroke(); }; for (const d of [.021, .026]) { L([[-.3, d], [.3, d]]); for (const s of [-1, 1]) { const a = Math.atan2(.160, .126), nx = -Math.sin(a) * d, ny = Math.cos(a) * d; L([[s * (.392 + nx - .02), .353 + ny - .025], [s * (.518 + nx + .02), .513 + ny + .025]]); } } c.lineWidth = m * .003; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * .272), Y(.49)); c.quadraticCurveTo(X(s * .245), Y(.6), X(s * .272), Y(.735)); c.stroke(); } };
COMPS.tee = { name: 'Shirt sheet', hide: 1, words: 'many', need, fn: (c, W, H, K, S) => { const id = S.of || 'acid', k = KIT[id], I = S.img || {}, m = H / 1.06, own = S.words?.filter(Boolean); [k.front, k.back].forEach((d, i) => { const cx = W * (i ? .75 : .25), X = (x) => cx + x * m, Y = (y) => H / 2 - (y - .3875) * m; clip(c, i * W / 2, 0, W / 2, H, () => { box(c, i * W / 2, 0, W / 2, H, k.cloth); if (k.all !== undefined) ground(c, i * W / 2, 0, W / 2, H, id, k.all, K, S);
  if (d === 'logo') { if (k.all !== undefined) box(c, X(-.19), Y(.61), m * .38, m * .29, INK); logo(c, I.logo, X(0), Y(.465), m * .32); } else { const w = m * .41, h = m * .525; c.save(); c.translate(X(-.205), Y(.655)); moment(c, w, h, id, K.t, own?.length && i ? { ...d, L: own } : d, I, { pad: w * .05 }); c.restore(); } seams(c, X, Y, m, on(k.cloth, { ink: '#000000', paper: '#ffffff' }) === '#ffffff'); }); }); } };
COMPS.cap = { name: 'Cap sheet', hide: 1, words: 'many', need, fn: (c, W, H, K, S) => { const id = S.of || 'acid', [cr, d, g] = KIT[id].cap, I = S.img || {}, m = H / .24; box(c, 0, 0, W * .745, H, cr); logo(c, I.logo, W * .365, H * .5 - m * .004, m * .118); ground(c, W * .745, 0, W * .255, H, id, g, K, S, { dens: .3 }); } };
/** what stands behind the shirt or the cap: the identity's own pattern, large and slow */
export const BG = { acid: [0, 0], chrome: [0, 1], headliners: [0, 1], blocks: [5, 1], spectrum: [1, 1], 'two-ink': [0, 2], slide: [0, 1], foil: [0, 1], dizzy: [2, 1], giants: [0, 3], mosaic: [2, 1] };
COMPS.wearbg = { name: 'Behind the clothes', hide: 1, need: (S) => { const g = groundsOf(S.of || 'acid')[BG[S.of || 'acid'][0]][1]; return [g.pic, ...(COMPS[g.comp]?.need?.({ words: [], ...g }) || [])].filter(Boolean); }, fn: (c, W, H, K, S) => { const [i, seed] = BG[S.of || 'acid'], G = groundsOf(S.of || 'acid'); draw(c, W, H, K.t, { ...G[i][1], words: [], info: 0, logo: 0, img: S.img, loop: 6, seed, dens: .12, push: .6 }); } };
