// The live part of a dressed ride: the frame that runs around the picture, the signs over the track, the moving patterns, and the sections under it. Which identity and which cut: look.js.
import { play, poke, ready, paletteFor, on, BASE } from '../colour/engine.js?r=10';
import { WAYS } from '../colour/routes.js?r=14';
import '../colour/ids.js?r=11'; import '../colour/mosaic.js?r=9'; import { groundsOf } from '../colour/grounds.js?r=9'; import '../colour/ads.js?r=10';
const { look, cut, all } = window.TC_RIDE, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], w = WAYS.find((x) => x.id === look), small = innerWidth < 760, P = paletteFor({ ...w.open });
const add = (host, S, cls = 'lv', first) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); first ? host.prepend(c) : host.append(c); return play(c, { ...BASE, words: [], info: 0, logo: 0, ...S }); };
const lum = (h) => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.slice(i, i + 2), 16) / 255 * [.3, .59, .11][k], 0), hot = P.c.find((c) => lum(c) > .36) || P.c[0], root = document.documentElement.style; root.setProperty('--hot', hot); root.setProperty('--on', on(hot, P));

// the frame: four bands of the identity's own tape
const S = (i) => ({ ...w.straps[i % w.straps.length], words: i % 2 ? ['Los Angeles', 'May 1, 2027'] : ['Thrill City', 'After dark'], loop: 14, seed: i + (w.straps[i % 2]?.seed || 0) });
if (cut === 'frame') { const f = document.createElement('div'); f.className = 'round'; f.setAttribute('aria-hidden', 'true'); $('.win').insertBefore(f, $('#open')); for (const [i, k] of ['t', 'b', 'l', 'r'].entries()) { const d = document.createElement('div'); d.className = k; f.append(d); add(d, i < 2 ? S(i) : { comp: 'side', in: { info: 0, ...S(i) }, dir: i === 2 ? 1 : -1, loop: 14 }); } }

// the patterns: one per place, instead of the photographs
if (cut === 'colour') { const G = groundsOf(look).map(([, s]) => ({ ...s, size: 'screen', loop: 7 })), at = (i) => G[i % G.length], sky = add($('#sky'), at(0)), front = add($('#front'), at(0)), imgs = $$('#sky img'); let now = 0, place = 0;
  const wear = async (o, i) => { const s = { ...BASE, words: [], ...at(i), img: o.S.img }; await ready(s); o.S = s; poke(); };
  setInterval(() => { let k = 0; imgs.forEach((e, i) => { if (i && +e.style.opacity > .5) k = i; }); if (k !== now) { now = k; wear(sky, k); } }, 80); $('#world').addEventListener('click', () => wear(front, ++place)); }

// the words over the track, each on a sign of the identity
const ACT = ['open', 'open', 'open', 'open', 'open'];
$$('#stops h2').forEach((h, i) => { const t = h.textContent, c = t.lastIndexOf(' '); h.setAttribute('aria-label', t); h.textContent = ''; add(h, { comp: 'plate', of: look, words: [t.slice(0, c), t.slice(c + 1)], act: ACT[i], k: i, size: small ? 'post' : 'screen' }); });

// under the ride: titles that stretch, tape between the parts, the lineup and the posters of this identity
$$('.sec > h2, .duo h2, .card h2').forEach((h, i) => { const t = h.textContent.replace(/\s+/g, ' ').trim(), c = t.lastIndexOf(' '), two = small || h.closest('.duo, .card'), m = two && c > 0 ? [t.slice(0, c), t.slice(c + 1)] : [t]; h.setAttribute('aria-label', t); h.removeAttribute('data-fit'); h.removeAttribute('data-fit-h'); h.removeAttribute('style'); h.className = 'big'; h.style.setProperty('--n', m.length); h.textContent = ''; add(h, { comp: 'title', words: m, loop: 4.5, push: .6, seed: i }); });
$$('.sec').forEach((s, i) => { if (!i) return; const d = document.createElement('div'); d.className = 'tape'; s.before(d); add(d, S(i)); });
const L = w.rows.flat().filter((x) => x.S), names = L.find((x) => (x.S.size || 'post') !== 'screen' && /lineup|set times/i.test((x.c || '') + (x.S.words || []).join(' '))) || L.find((x) => /lineup|set times/i.test(x.c || '')) || L[0], bill = $('#bill'); bill.textContent = ''; bill.href = `../colour/${look}/`; bill.setAttribute('aria-label', 'See this identity'); add(bill, { ...(look === 'giants' ? { comp: 'gi-names', pal: 'full', pic: 'ico-loud-cut.webp', shape: 'ring', seed: 2 } : names.S), size: 'post' });
$('#strip').innerHTML = ''; L.filter((x) => (x.S.size || 'post') === 'post').slice(0, 8).forEach((x) => { const a = document.createElement('a'); a.href = `../colour/${look}/`; a.setAttribute('aria-label', x.c || 'Poster'); $('#strip').append(a); add(a, { ...x.S, size: 'post' }); }); { const a = $('#flyers .btn'); if (a) { a.href = `../colour/${look}/`; a.textContent = `See all of ${w.name}`; } }
{ const G = groundsOf(look); add($('#presale'), { ...G[Math.min(1, G.length - 1)][1], size: 'screen', loop: 7 }, 'lv', 1); }

// change the look without leaving your place on the track
{ const go = (l, c) => { sessionStorage.setItem('tc-ride', scrollY); const u = new URL(location.href); u.searchParams.set('look', l); u.searchParams.set('cut', c); location.replace(u); }, y = sessionStorage.getItem('tc-ride'); if (y) { sessionStorage.removeItem('tc-ride'); addEventListener('load', () => scrollTo(0, +y)); requestAnimationFrame(() => scrollTo(0, +y)); }
  const d = document.createElement('div'); d.id = 'dress'; d.innerHTML = `<button class="pill" type="button" aria-label="Next identity. Now: ${w.name}"><b>${w.name}</b><em>Next look</em></button><button class="pill" type="button">${cut === 'frame' ? 'Full colour' : 'Photos in a frame'}</button>`; $('.win').append(d); const [a, b] = d.children; a.onclick = () => go(all[(all.indexOf(look) + 1) % all.length], cut); b.onclick = () => go(look, cut === 'frame' ? 'colour' : 'frame'); }
