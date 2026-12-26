// Thrill City, "The ride": the front seat, five places, one word each, cut on the beat of the house kit (124 bpm).
// The coaster is the one from the In the loop site (in-the-loop/src/ride.js). Everything here is a pure function of t.
import { clamp, course } from '../../../in-the-loop/src/ride.js';
import { score } from '../../shared/sound.js';
import { beat, groove, roll, drop } from '../../shared/house.js';
const q = new URLSearchParams(location.search), $ = (i) => document.getElementById(i), FPS = 30, SHOOT = q.has('shoot'), DUR = 14.5;
const F = { story: { w: 1080, h: 1920, word: .84, y: .17, logo: .8, ly: .39, py: .645, cy: .725 }, feed: { w: 1080, h: 1350, word: .7, y: .06, logo: .72, ly: .36, py: .69, cy: .81 }, wide: { w: 1920, h: 1080, word: .5, y: .08, logo: .36, ly: .37, py: .73, cy: .86 } }[q.get('fmt') || 'story'], { w: W, h: H } = F;
const stage = $('stage'); Object.assign(stage.style, { width: W + 'px', height: H + 'px' }); const K = SHOOT ? 1 : Math.min(innerWidth / W, innerHeight / H); if (!SHOOT) stage.style.transform = `translate(${(innerWidth - W * K) / 2}px, ${(innerHeight - H * K) / 2}px) scale(${K})`;
const out4 = (x) => 1 - Math.pow(1 - clamp(x), 4), at = (b) => Math.round(beat(b) * FPS) / FPS;
// b: first beat; s: where the train is on the course; v: how far it goes a second; p: which part of the picture is in the frame
const SHOTS = [{ b: 0, s: .075, v: .03, words: ['Hold', 'tight'], c: '#fff4e2' }, { b: 5, s: .268, v: .034, words: ['Hands', 'up'], c: '#c8ff2e' }, { b: 9, s: .455, v: .036, words: ['Eyes', 'open'], c: '#ffd21f' }, { b: 13, s: .645, v: .038, words: ['Turn', 'it up'], c: '#fff4e2' }, { b: 17, s: .842, v: .04, words: ['One', 'more'], c: '#ff9ad2' }], END = 23, imgs = [...document.querySelectorAll('#sky img')], POS = ['70%', '8%', '92%', '66%', '60%'];
if (W < H) imgs.forEach((i, k) => (i.style.objectPosition = POS[k] + ' 50%'));
let now = 0, ride = null; const words = [];
const ready = (async () => {
  await Promise.all([document.fonts.load('400 100px Anton'), document.fonts.load('700 34px Archivo'), ...imgs.map((i) => i.decode()), $('logo').decode()]);
  const m = document.createElement('canvas').getContext('2d'); m.font = '400 100px Anton';
  SHOTS.forEach((s) => { const L = s.words.map((l, i) => { const d = document.createElement('div'); d.className = 'w'; const fs = Math.min(F.word * W / (m.measureText(l.toUpperCase()).width / 100), H * (W > H ? .3 : .25)); d.style.fontSize = fs + 'px'; d.style.color = i ? s.c : '#fff4e2'; d.innerHTML = `<span>${l}</span>`; $('words').append(d); return [d, fs]; }); words.push(L); });
  ride = course($('track'), { reduce: false, worlds: imgs, phone: false, film: () => now * 1000 }); seek(0); await new Promise((r) => setTimeout(r, 400)); seek(0);
})();
function seek(t) {
  t = clamp(t, 0, DUR); now = t; let i = 0; SHOTS.forEach((s, k) => { if (t >= at(s.b) - 1e-6) i = k; }); const s = SHOTS[i], lt = t - at(s.b), len = at(SHOTS[i + 1]?.b ?? END) - at(s.b), end = t >= at(END) - 1e-6;
  const push = lt + Math.max(0, lt - len * .5) ** 2 * .5, [roll, x, y] = ride(clamp(s.s + s.v * push, 0, .998), { x: 0, y: 0 }, .02);
  imgs.forEach((im, k) => (im.style.opacity = k === i ? 1 : 0)); const hit = Math.exp(-lt * 9); $('sky').style.transform = `translate(${-x * 5}%, ${y * 7}%) rotate(${-roll * 10}deg) scale(${1.02 + push * .035 + hit * .12})`; $('track').style.transform = `scale(${1 + hit * .1})`;
  // the word: first line comes from the left, second from the right, both leave upwards just before the cut
  words.forEach((L, k) => { let yy = F.y * H; L.forEach(([d, fs], n) => { const on = k === i && !end && lt >= n * .12 + .06; d.style.visibility = on ? 'visible' : 'hidden'; d.style.top = yy - fs * .12 + 'px'; yy += fs * .9; if (!on) return; const a = out4((lt - n * .12 - .06) / .34), o = clamp((lt - len * .56 - n * .04) / .22) ** 3; d.style.transform = `translate(${((n ? 1 : -1) * (1 - a) * W * 1.1).toFixed(1)}px, ${(-o * H).toFixed(1)}px) skewX(${((n ? -1 : 1) * (1 - a) * 22).toFixed(2)}deg)`; }); });
  const e = t - at(END); $('dark').style.opacity = end ? .62 : 0; $('flash').style.opacity = i ? .5 * Math.exp(-lt * 16) : 0; if (end) $('flash').style.opacity = .7 * Math.exp(-e * 14);
  const lw = F.logo * W, lg = $('logo'); lg.style.visibility = end ? 'visible' : 'hidden'; lg.style.width = lw + 'px'; lg.style.top = F.ly * H + 'px'; lg.style.transform = `translate(-50%, -50%) scale(${(1 + 1.2 * (1 - clamp(e / .2)) ** 3 + Math.max(0, e) * .008).toFixed(4)})`;
  for (const [id, y0, b] of [['place', F.py, .75], ['cta', F.cy, 1.25]]) { const d = e - beat(b), el = $(id), k = out4(d / .42); el.style.visibility = end && d >= 0 ? 'visible' : 'hidden'; el.style.top = y0 * H + 'px'; el.style.transform = `translate(-50%, -50%) translateY(${((1 - k) * (1.1 - y0) * H).toFixed(1)}px)`; }
}
window.studio = { width: W, height: H, fps: FPS, duration: DUR, ready, seek, hits: [...SHOTS.slice(1).map((s) => at(s.b)), at(END)], cuts: SHOTS.map((s) => at(s.b)),
  wav: () => score(DUR, (k) => { k.air(0, DUR, .45); groove(k, { from: 0, to: beat(30), breaks: [[beat(20), beat(END)]] }); SHOTS.forEach((s, i) => { if (i) { k.whoosh(at(s.b) - .2, .36, .45, i % 2 ? -1 : 1, .4); drop(k, at(s.b), .45); } }); k.riser(beat(19), beat(END), .9); roll(k, beat(21), beat(END), .8); drop(k, beat(END), .9); k.thunk(beat(END), .7); k.tap(beat(END + .75), .5); k.tap(beat(END + 1.25), .6); }, { seed: 27, wet: .16 }) };
ready.then(() => { if (q.has('t')) seek(+q.get('t')); else if (!SHOOT) { const t0 = performance.now(), loop = (n) => { seek(((n - t0) / 1000) % (DUR + 1)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); } document.documentElement.classList.add('ready'); });
