// Thrill City, "Eight giants": the eight painted structures rise out of the floor, one every beat and a half, each with its word
// standing behind it. The cuts are walls of the next thrill's own pattern. It ends on the whole row, the logo and the button.
import { score } from '../shared/sound.js'; import { B, beat, groove, roll, drop } from '../shared/house.js';
import { FPS, clamp, lerp, smooth, out3, out4, loadImg, makeEnd, run } from '../eclipse/kit.js'; import { stage, anton, say } from '../shared/flat.js';
import { THRILLS, BY, INK, CREAM } from '../../campaign/looks/codes.js'; import { pattern } from '../../campaign/looks/shape.js';
const { F, W, H, x, S } = stage(10.64), story = H > 1500; await anton();
const E = { first: 2, each: 1.5, row: 14, logo: 17, place: 18, cta: 18.5, total: 22 }, IDS = ['drop', 'loop', 'spin', 'climb', 'float', 'crash', 'scream', 'loud'], fr = (b) => Math.round(beat(b) * FPS) / FPS;
const PIC = new URL('../../pictures/all/', import.meta.url).href, cut = {}, wall = {};
const svgImg = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
await Promise.all(IDS.map(async (id) => { cut[id] = await loadImg(PIC + `mon-${id}-cut.webp`); await cut[id].decode?.(); const rows = story ? 7 : 5; wall[id] = await svgImg(pattern(id, 4, rows, 3).replace('<svg ', `<svg width="1080" height="${rows * 270}" `)); }));
// where each giant stands: share of its height, and how wide it is drawn
const FLOOR = { drop: .832, loop: .795, spin: .822, climb: .742, float: .858, crash: .795, scream: .8, loud: .82 }, WIDE = { drop: 1.06, loop: 1.06, spin: 1.06, climb: 1.16, float: 1.02, crash: 1.12, scream: 1.12, loud: 1.02 };
const tone = (t) => t.id === 'climb' ? t.c[1] : t.c[2], end = await makeEnd(F, W, H);
// the painted blades of the pinwheel really turn: a round piece of the picture, spun about its hub
const HUB = [.4970, .3307, .325], blades = await loadImg(PIC + 'mon-spin-blades.webp'), base = await loadImg(PIC + 'mon-spin-base.webp');
function giant(id, cx, floor, w, spin = null) { const im = id === 'spin' && spin !== null ? base : cut[id], h = w * im.naturalHeight / im.naturalWidth, X = cx - w / 2, Y = floor - FLOOR[id] * h; x.drawImage(im, X, Y, w, h); if (im === base) { const r = HUB[2] * w; x.save(); x.translate(X + HUB[0] * w, Y + HUB[1] * h); x.rotate(spin); x.drawImage(blades, -r, -r, r * 2, r * 2); x.restore(); } }
function night(c, floor, t, k = 1) {   // the air behind: two floodlights crossing and a glow where the giant stands
  x.fillStyle = INK; x.fillRect(0, 0, W, H); x.save(); x.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const a = s * (.36 + .1 * Math.sin(t * 1.7 + s)), ox = W / 2 + s * W * .62, L = H * .95; x.save(); x.translate(ox, floor); x.rotate(-a); const g = x.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, c[s > 0 ? 1 : 0] + '99'); g.addColorStop(1, c[0] + '00'); x.fillStyle = g; x.globalAlpha = .5 * k; x.filter = 'blur(26px)'; x.beginPath(); x.moveTo(-12, 0); x.lineTo(-W * .17, -L); x.lineTo(W * .17, -L); x.lineTo(12, 0); x.fill(); x.restore(); }
  const g = x.createRadialGradient(W / 2, floor, 0, W / 2, floor, W * .75); g.addColorStop(0, c[0] + 'aa'); g.addColorStop(1, c[0] + '00'); x.globalAlpha = .7 * k; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
}
function floorShade(floor) { const g = x.createLinearGradient(0, floor - 6, 0, H); g.addColorStop(0, 'rgba(7,6,13,.45)'); g.addColorStop(.5, 'rgba(7,6,13,.9)'); g.addColorStop(1, INK); x.fillStyle = g; x.fillRect(0, floor, W, H - floor); }
/** the wall: columns of the pattern drop in one after another, then drop out. k 0..1 closed, 1..2 open again */
function curtain(id, k) { const n = 4, w = W / n, im = wall[id]; for (let i = 0; i < n; i++) { const d = [0, .22, .08, .3][i], a = clamp((k - d) / .7), b = clamp((k - 1 - d) / .7), y = -H * (1 - out3(a)) + H * b * b; if (a <= 0 || b >= 1) continue; x.drawImage(im, i * w, 0, w, im.height, Math.floor(i * w), y, Math.ceil(w) + 1, H); } }
function one(i, t) {
  const id = IDS[i], T = BY[id], t0 = beat(E.first + i * E.each), d = t - t0, up = out4(d / .3), over = d < .3 ? 0 : .022 * Math.exp(-(d - .3) * 9) * Math.sin((d - .3) * 34), floor = F.floor * H, p = Math.exp(-((t % B)) * 8);
  night(T.c, floor, t); const z = 1 + .05 * d;
  say(x, [T.say], [W * .05, F.top * H, W * .9, F.wordH * H], { c: tone(T), k: clamp(d / .13) });
  x.save(); x.beginPath(); x.rect(0, 0, W, floor + 4); x.clip(); x.translate(W / 2, floor); x.scale(z * (1 - .5 * over), z * (1 + over + .008 * p)); x.translate(-W / 2, -floor); giant(id, W / 2, floor + (1 - up) * H * .62, W * WIDE[id] * (story ? 1.06 : .84), id === 'spin' ? d * 5 : null); x.restore();
  x.save(); x.translate(0, floor * 2); x.scale(1, -1); x.globalAlpha = .34; x.filter = 'blur(5px)'; giant(id, W / 2, floor - (1 - up) * H * .62, W * WIDE[id] * (story ? 1.06 : .84) * z, id === 'spin' ? d * 5 : null); x.restore(); floorShade(floor);
}
function row(t) { const d = t - beat(E.row), L = beat(E.logo - E.row), k = clamp(d / L), floor = F.floor * H, w = W * (story ? .62 : .5), gap = w * .62, all = [...IDS, ...IDS], X = W * .5 - smooth(k * .5 + .5) * gap * 9 + gap * 3.4;
  night(BY.loud.c, floor, t, .8); say(x, ['Eight thrills', 'one night'], [W * .05, F.top * H, W * .9, F.wordH * (story ? 1.7 : 1.35) * H], { k: clamp(d / .13), each: true });
  for (const back of [1, 0]) all.forEach((id, i) => { if (i % 2 !== back) return; const cx = X + i * gap; if (cx < -w || cx > W + w) return; const rise = out4((d - (i % 5) * .04) / .3), s = back ? .86 : 1.06; giant(id, cx, floor + (1 - rise) * H * .5, w * s * 1.15, id === 'spin' ? t * 5 : null); }); floorShade(floor); }
function open(t) { const n = Math.floor(t / (B / 2)), g = 2, rows = story ? 4 : 3, w = W / g, h = H / rows; x.fillStyle = INK; x.fillRect(0, 0, W, H); for (let r = 0; r < rows; r++) for (let c = 0; c < g; c++) { const i = r * g + c, id = IDS[(i + n * 3) % 8], im = wall[id], s = 540, y = (r % 2 ? -1 : 1) * ((t * 260) % 270); x.save(); x.beginPath(); x.rect(c * w, r * h, w + 1, h + 1); x.clip(); for (let q = -1; q < 4; q++) x.drawImage(im, 0, 0, s, s, c * w, r * h + y + (q - 1) * w, w, w); x.restore(); }
  x.fillStyle = 'rgba(7,6,13,.5)'; x.fillRect(0, 0, W, H); const L = ['Pick', 'your', 'thrill'].slice(0, 1 + Math.floor(t / (B / 2) + 1e-4)), bh = H * (story ? .5 : .72), by = story ? H * .22 : H * .14; const hs = [.3, .3, .3]; L.forEach((w2, i) => say(x, [w2], [W * .06, by + i * bh / 3, W * .88, bh / 3 - 14], { k: clamp((t - i * B / 2) / .12 + (i ? 0 : 1)), al: 'mid' })); }
function seek(t) {
  t = clamp(t, 0, S.duration); const b = t / B + 1e-4;
  if (b < E.first) open(t); else if (b < E.row) one(Math.min(7, Math.floor((b - E.first) / E.each)), t); else if (b < E.logo) row(t);
  else { const d = t - beat(E.logo); night(BY.loud.c, H * .9, t, .75); x.fillStyle = 'rgba(7,6,13,.35)'; x.fillRect(0, 0, W, H); }
  // the walls between scenes: closed exactly on the cut
  const cuts = [...IDS.map((id, i) => [E.first + i * E.each, id]), [E.row, 'crash'], [E.logo, 'loud']]; for (const [c, id] of cuts) { const k = 1 + (t - beat(c)) / .2; if (k > 0 && k < 2.3) curtain(id, k < 1 ? k : k); }
  end.seek(t, { logo: fr(E.logo) + 5 / FPS, place: fr(E.place), cta: fr(E.cta) }, 'strike'); const f = t - fr(E.logo) - 5 / FPS; end.flash(f >= 0 ? .45 * Math.exp(-f * 16) : 0, '#ffe6cc');
}
const hits = [0, .5, 1, ...IDS.map((_, i) => E.first + i * E.each), E.row, E.logo, E.place, E.cta].map(beat);
window.studio = { ...S, ready: Promise.resolve(), seek, hits, drops: [beat(E.first), beat(E.logo)], probe: () => ({}),
  wav: () => score(S.duration, (k) => {
    [0, .5, 1].forEach((b, i) => { k.boom(beat(b), .55 + .15 * i); k.tap(beat(b), .6); }); k.riser(beat(.5), beat(E.first), .7); roll(k, beat(1), beat(E.first), .6); drop(k, beat(E.first), .95);
    groove(k, { from: beat(E.first), to: beat(E.total - .5), breaks: [[beat(E.logo - 1), beat(E.logo)]] });
    IDS.forEach((_, i) => { const t = beat(E.first + i * E.each); k.thunk(t, .55); k.whoosh(Math.max(0, t - .2), .4, .4, 1, i % 2 ? .4 : -.4); });
    k.riser(beat(E.row), beat(E.logo), .9); roll(k, beat(E.logo - 1), beat(E.logo), .8); drop(k, beat(E.logo), .9); k.spark(fr(E.logo) + .2, .6, .3); ['C5', 'E5', 'G5', 'B5'].forEach((n, i) => k.ping(fr(E.logo) + .5 + i * .075, n, .3, -.3 + i * .2)); k.tap(fr(E.place), .5); k.tap(fr(E.cta), .6);
  }, { seed: 88, wet: .18 }) };
run(S, seek); document.documentElement.classList.add('ready');
