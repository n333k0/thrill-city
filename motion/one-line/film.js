// Thrill City, "One line": one ribbon of light draws the countdown, a number on every beat, then lets go down the hill and lands on the logo.
import { score } from '../shared/sound.js'; import { B, beat, groove, roll, drop } from '../shared/house.js';
import { FPS, clamp, lerp, smooth, out3, makeEnd, run } from '../eclipse/kit.js'; import { stage, anton, say } from '../shared/flat.js';
import { BY, INK } from '../../campaign/looks/codes.js'; import { line } from '../../campaign/looks/line.js';
const { F, W, H, x, cv, S } = stage(10.64), story = H > 1500; await anton(); if (!story) Object.assign(F, { logoY: .34, place: .69, cta: .795 }); const end = await makeEnd(F, W, H), fr = (b) => Math.round(beat(b) * FPS) / FPS;
const E = { nums: 0, open: 10, loop: 13, logo: 17, place: 18, cta: 18.5, total: 22 }, COL = ['drop', 'loop', 'spin', 'climb', 'float', 'crash', 'scream'], LEN = [1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1], START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
const cols = (id) => id === 'climb' ? [BY[id].c[1], BY[id].c[0], BY[id].c[2], BY[id].c[3]] : BY[id].c;
const LONG = [[-.3, .3, 0], [0, .3, 0], [.12, .24, 0], [.2, .1, 0], [.27, .1, 0], [.33, .35, 0], [.38, .72, 0], [.44, .86, 0], [.5, .7, 0], [.535, .4, .2], [.575, .2, .4], [.62, .4, .6], [.6, .7, .8], [.56, .74, 1], [.6, .84, 1], [.68, .84, 1], [.75, .6, 1], [.81, .3, 1], [.88, .24, 1], [.94, .5, 1], [1, .6, 1], [1.3, .62, 1]];
function shade() { const g = x.createLinearGradient(0, 0, 0, H * .42); g.addColorStop(0, 'rgba(7,6,13,.92)'); g.addColorStop(.62, 'rgba(7,6,13,.6)'); g.addColorStop(1, 'rgba(7,6,13,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H * .42); }
function number(i, t) { const n = 7 - i, d = t - beat(START[i]), L = beat(LEN[i]), k = clamp(d / (B * .62)), id = COL[i], p = Math.exp(-(t % B) * 8), top = F.top + F.wordH * .62;
  x.save(); const z = 1 + .05 * d / L + .012 * p; line(cv, { path: n, c: cols(id), n: 13, w: story ? .24 : .27, box: [.05 - .02 * z, top, .95 + .02 * z, story ? .8 : .95], t: t * .9, upto: k < 1 ? Math.max(.06, .1 + .9 * smooth(k)) : 1, train: k < 1 ? .1 + .9 * smooth(k) : -1, glow: .45 + .3 * p }); x.restore();
  shade(); say(x, [n === 1 ? 'Day to presale' : 'Days to presale'], [W * .06, F.top * H, W * .88, F.wordH * .55 * H], { k: i ? 1 : clamp(d / .13 + .4) }); }
function ride(t) { const d = t - beat(E.open), L = beat(E.logo - E.open), k = clamp(d / L), e = k * k * (1.7 - .7 * k), id = k < .43 ? 'spin' : 'scream', wide = 5.2, sx = -e * (wide - 1);
  line(cv, { path: LONG, c: cols('spin'), n: 13, w: story ? .22 : .25, box: [sx, story ? .55 : .59, sx + wide, story ? .86 : 1.03], t: t * 1.2, train: clamp(.1 + e * .92), glow: .55 }); shade();
  const w2 = t >= beat(E.loop); say(x, w2 ? ['Let go'] : ['Presale', 'is open'], [W * .05, F.top * H, W * .9, (story ? .35 : .43) * H], { k: clamp((t - beat(w2 ? E.loop : E.open)) / .13), each: true }); }
function seek(t) { t = clamp(t, 0, S.duration); const b = t / B + 1e-4;
  if (b < E.open) { let i = 6; while (i && b < START[i]) i--; number(i, t); } else if (b < E.logo) ride(t);
  else { const d = t - beat(E.logo); line(cv, { path: [[-.3, .5, 0], [0, .5, 0], [.3, .47, 0], [.7, .53, 0], [1, .5, 0], [1.3, .5, 0]], c: cols('spin'), n: 13, w: story ? .2 : .22, box: [0, story ? .74 : .83, 1, story ? 1.06 : 1.17], t: t * 1.1, train: clamp(d / 1.1) < 1 ? d / 1.1 : -1, glow: .5 }); }
  end.seek(t, { logo: fr(E.logo) + 1 / FPS, place: fr(E.place), cta: fr(E.cta) }, 'strike'); const f = t - fr(E.logo); end.flash(f >= 0 ? .5 * Math.exp(-f * 16) : 0, '#ffe6cc'); }
window.studio = { ...S, ready: Promise.resolve(), seek, hits: [...START, E.open, E.loop, E.logo, E.place, E.cta].map(beat), drops: [beat(E.open), beat(E.logo)], probe: () => ({}),
  wav: () => score(S.duration, (k) => { k.air(0, S.duration, .4);
    START.forEach((b, i) => { const t = beat(b); k.boom(t, .55 + .06 * i); k.thunk(t, .4); k.whoosh(t, B * .6, .35 + .05 * i, 1, i % 2 ? .4 : -.4); k.ping(t + B * .62, ['C4', 'D4', 'E4', 'G4', 'A4', 'B4', 'C5'][i], .4, 0); for (let q = .25; q < LEN[i]; q += .25) k.clack(t + beat(q), .16 + .03 * i, -.3 + q * .4); });
    for (let b = 3; b < E.open; b += .5) k.hat(beat(b) + B / 4, .25 + .04 * b, b % 1 ? -.3 : .3);
    k.riser(beat(7), beat(E.open), .9); roll(k, beat(8.5), beat(E.open), .8); drop(k, beat(E.open), .95); groove(k, { from: beat(E.open), to: beat(E.total - .5), breaks: [[beat(E.logo - 1), beat(E.logo)]] });
    k.whoosh(beat(E.loop), beat(1.5), .8, 1); k.riser(beat(E.logo - 2), beat(E.logo), .9); roll(k, beat(E.logo - 1), beat(E.logo), .8); drop(k, beat(E.logo), .9); k.spark(fr(E.logo) + .1, .6, .3); ['C5', 'E5', 'G5', 'B5'].forEach((n, i) => k.ping(fr(E.logo) + .5 + i * .075, n, .3, -.3 + i * .2)); k.tap(fr(E.place), .5); k.tap(fr(E.cta), .6);
  }, { seed: 77, wet: .2 }) };
run(S, seek); document.documentElement.classList.add('ready');
