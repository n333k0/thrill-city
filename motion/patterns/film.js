// Thrill City, "Find your pattern": each thrill's pattern fills the screen, then breaks up cell by cell and stays on the crowd, as if a
// projector had found them. One every beat and a half, then the whole crowd as a patchwork, the logo and the button.
import { score } from '../shared/sound.js'; import { B, beat, groove, roll, drop } from '../shared/house.js';
import { FPS, clamp, lerp, out3, loadImg, makeEnd, run } from '../eclipse/kit.js'; import { stage, anton, say } from '../shared/flat.js';
import { BY, INK, CREAM, rng } from '../../campaign/looks/codes.js'; import { pattern } from '../../campaign/looks/shape.js';
const { F, W, H, x, S } = stage(10.64), story = H > 1500; await anton();
const E = { first: 2, each: 1.5, row: 14, logo: 17, place: 18, cta: 18.5, total: 22 }, IDS = ['spin', 'loop', 'drop', 'climb', 'crash', 'float', 'scream', 'loud'], fr = (b) => Math.round(beat(b) * FPS) / FPS;
// the same words as the posts. dy: how far the picture moves up in the 4:5 cut, so hands and heads stay in view
const SAY = { drop: ['Lose it'], loop: ['One more time'], spin: ['Don’t stop'], climb: ['Higher'], float: ['Weightless'], crash: ['Full speed'], scream: ['Out loud'], loud: ['Feel it'] }, UP = { drop: .02, loop: .05, spin: .06, climb: -.05, float: .05, crash: .07, scream: .07, loud: .01 };
const PIC = new URL('../../pictures/all/', import.meta.url).href, pic = {}, wall = {}, ROWS = story ? 7 : 5, C = W / 4;
const svgImg = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
const flat = async (im) => { const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; c.getContext('2d').drawImage(im, 0, 0); return c; };
await Promise.all([...IDS, 'crowd'].map(async (id) => { const im = await loadImg(PIC + `lit-${id}.jpg`); await im.decode?.(); pic[id] = await flat(im); if (BY[id]) wall[id] = await flat(await svgImg(pattern(id, 4, ROWS, 3).replace('<svg ', `<svg width="1080" height="${ROWS * 270}" `))); }));
const tone = (id) => id === 'climb' ? BY[id].c[1] : id === 'loud' ? BY[id].c[0] : id === 'crash' ? CREAM : BY[id].c[2], end = await makeEnd(F, W, H);
/** the pattern as a wall of cells. k 0: every cell shut, 1: every cell full. Each one goes at its own moment */
function cells(id, k, seed) { const r = rng(seed), im = wall[id]; for (let j = 0; j < ROWS; j++) for (let i = 0; i < 4; i++) { const d = r() * .6, s = out3(clamp((k - d) / .4)); if (s <= 0) continue; const w = (C + 1) * s, X = i * C + (C - w) / 2, Y = j * C + (C - w) / 2; x.drawImage(im, i * C + (C - C * s) / 2, j * C + (C - C * s) / 2, C * s, C * s, X, Y, w, w); } }
function shot(id, d, t, o = {}) {   // the lit crowd: the lamp hits on every beat and falls away
  const im = pic[id], p = Math.exp(-(t % B) * 7), z = (o.z ?? 1.02 + .07 * d) + .018 * p, w = W * (story ? 1.3 : 1.05) * z, h = w * im.height / im.width, X = (W - w) / 2, Y = story ? H * (id === 'climb' ? 1.1 : .985) - h + (h - h / z) * .5 : -(UP[id] ?? 0) * H - (h - h / z) * .45;
  x.fillStyle = '#030206'; x.fillRect(0, 0, W, H); x.drawImage(im, X, Y, w, h);
  x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .38 * p; x.drawImage(im, X, Y, w, h); x.restore(); x.fillStyle = `rgba(3,2,6,${.2 * (1 - p)})`; x.fillRect(0, 0, W, H);
  if (story) { const g = x.createLinearGradient(0, Math.max(0, Y), 0, Math.max(0, Y) + H * .12); g.addColorStop(0, '#030206'); g.addColorStop(1, 'rgba(3,2,6,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Math.max(0, Y) + H * .12); }
  const g = x.createLinearGradient(0, H * (story ? .72 : .56), 0, H); g.addColorStop(0, 'rgba(3,2,6,0)'); g.addColorStop(1, `rgba(3,2,6,${story ? .85 : .92})`); x.fillStyle = g; x.fillRect(0, H * .5, W, H * .5);
}
const BOX = story ? [W * .05, F.top * H, W * .9, H * .17] : [W * .05, H * .66, W * .9, H * .285];
function one(i, t) { const id = IDS[i], d = t - beat(E.first + i * E.each), L = beat(E.each); shot(id, d, t); cells(id, 1 - clamp((d - .1) / .26), 40 + i);
  if (d > .17) say(x, SAY[id], BOX, { c: tone(id), k: clamp((d - .17) / .12), al: story ? 'top' : 'bottom', each: true }); if (d > L - .13) cells(IDS[i + 1] || 'crash', clamp((d - L + .13) / .13), 80 + i); }
function open(t) { const i = Math.min(3, Math.floor(t / (B / 2) + 1e-4)), id = ['loud', 'climb', 'drop', 'drop'][i], d = t - i * B / 2, z = 1.12 - .1 * out3(d / .25), im = wall[id]; x.save(); x.translate(W / 2, H / 2); x.scale(z, z); x.drawImage(im, 0, 0, W, H, -W / 2, -H / 2, W, H); x.restore(); x.fillStyle = 'rgba(7,6,13,.46)'; x.fillRect(0, 0, W, H);
  say(x, [['Find'], ['your'], ['pattern'], ['pattern']][i], [W * .06, H * .28, W * .88, H * .4], { al: 'mid', k: i === 3 ? 1 : clamp(d / .1 + (i ? 0 : 1)) }); if (t > beat(E.first) - .13) cells(IDS[0], clamp((t - beat(E.first) + .13) / .13), 79); }
function row(t) { const d = t - beat(E.row), L = beat(E.logo - E.row); shot('crowd', d, t, { z: lerp(story ? 1.75 : 1.8, 1.02, out3(d / L)) }); cells('crash', 1 - clamp((d - .04) / .3), 91);
  if (d > .15) say(x, ['Find your', 'people'], story ? [W * .05, F.top * H, W * .9, H * .27] : [W * .05, H * .06, W * .9, H * .36], { k: clamp((d - .15) / .12), each: true }); if (d > L - .13) cells('loud', clamp((d - L + .13) / .13), 97); }
function seek(t) {
  t = clamp(t, 0, S.duration); const b = t / B + 1e-4;
  if (b < E.first) open(t); else if (b < E.row) one(Math.min(7, Math.floor((b - E.first) / E.each)), t); else if (b < E.logo) row(t);
  else { const d = t - beat(E.logo); shot('crowd', d, t, { z: 1.02 + d * .01 }); x.fillStyle = 'rgba(5,4,10,.8)'; x.fillRect(0, 0, W, H); cells('loud', 1 - clamp((d - .02) / .22), 98); }
  end.seek(t, { logo: fr(E.logo) + 7 / FPS, place: fr(E.place), cta: fr(E.cta) }, 'strike'); const f = t - fr(E.logo) - 7 / FPS; end.flash(f >= 0 ? .35 * Math.exp(-f * 16) : 0, '#ffe6cc');
}
const hits = [0, .5, 1, ...IDS.map((_, i) => E.first + i * E.each), E.row, E.logo, E.place, E.cta].map(beat);
window.studio = { ...S, ready: Promise.resolve(), seek, hits, drops: [beat(E.first), beat(E.logo)], probe: () => ({}),
  wav: () => score(S.duration, (k) => {
    [0, .5, 1].forEach((b, i) => { k.boom(beat(b), .6 + .12 * i); k.tap(beat(b), .7); }); k.riser(beat(.5), beat(E.first), .7); roll(k, beat(1), beat(E.first), .6); drop(k, beat(E.first), .95);
    groove(k, { from: beat(E.first), to: beat(E.total - .5), breaks: [[beat(E.row - .5), beat(E.row)], [beat(E.logo - 1), beat(E.logo)]] });
    IDS.forEach((_, i) => { const t = beat(E.first + i * E.each); [0, .05, .1, .16].forEach((d, n) => k.tap(t + .1 + d, .5 - n * .08)); k.whoosh(Math.max(0, t - .13), .22, .35, 1, i % 2 ? .4 : -.4); });
    k.riser(beat(E.row), beat(E.logo), .9); roll(k, beat(E.logo - 1), beat(E.logo), .8); drop(k, beat(E.logo), .9); k.spark(fr(E.logo) + .25, .6, .3); ['A4', 'C5', 'E5', 'G5'].forEach((n, i) => k.ping(fr(E.logo) + .5 + i * .075, n, .3, -.3 + i * .2)); k.tap(fr(E.place), .5); k.tap(fr(E.cta), .6);
  }, { seed: 41, wet: .18 }) };
run(S, seek); document.documentElement.classList.add('ready');
