// Draws one piece of the new directions. piece.html?id=<id>  (list in pieces.js). export.mjs turns every one into a JPG in out/.
import { BY, THRILLS, INK, CREAM, mix } from './codes.js';
import { light } from './light.js'; import { line } from './line.js'; import { beam } from './beam.js'; import { pattern, TILE } from './shape.js';
import { PIECES, SIZE } from './pieces.js?r=7';
const IMG = (n) => `../../pictures/all/${n}`, el = (t, c = '', h = '') => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('missing ' + src)); i.src = src; });
const box = (e, x, y, w, h) => { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); return e; };

// ---------- the art ----------
export async function art(a, W, H) {
  const g = el('div', 'art'); box(g, 0, 0, W, H); const [x, y, w, h] = a.at || [0, 0, W, H];
  if (a.img) { const i = await load(IMG(a.img)); const r = i.naturalWidth / i.naturalHeight, k = a.zoom || 1, cw = (w / h > r ? w : h * r) * k, ch = cw / r; const px = a.px ?? .5, py = a.py ?? .5; box(i, x + (w - cw) * px, y + (h - ch) * py, cw, ch); if (a.fit === 'w') { const ww = w * k, hh = ww / r; box(i, x + (w - ww) / 2, y + (a.dy || 0), ww, hh); } if (a.mask) { i.style.webkitMaskImage = i.style.maskImage = a.mask; if (a.mask.includes('),')) { i.style.webkitMaskComposite = 'source-in'; i.style.maskComposite = 'intersect'; } } if (a.css) i.style.cssText += a.css; g.append(i); }
  const cv = () => { const c = el('canvas'); c.width = Math.round(w); c.height = Math.round(h); box(c, x, y, w, h); g.append(c); return c; };
  if (a.light) light(cv(), { id: a.light, seed: a.seed || 1, t: a.t || 0, zoom: a.zoom || 1, c: a.c, grain: a.grain });
  if (a.line !== undefined) line(cv(), { path: a.line, c: a.c || BY[a.th].c, ...(a.o || {}) });
  if (a.beam) { await document.fonts.load('400 100px Anton'); beam(cv(), { lines: a.beam, c: a.c || BY[a.th].c, ...(a.o || {}) }); }
  if (a.pattern) { g.insertAdjacentHTML('beforeend', pattern(a.pattern, a.cols || 4, a.rows || Math.ceil((a.cols || 4) * h / w), a.seed || 1, a.o)); box(g.lastElementChild, x, y, w, h); if (a.css) g.lastElementChild.style.cssText += a.css; }
  if (a.html) { g.insertAdjacentHTML('beforeend', a.html); }
  if (a.clip) g.style.clipPath = a.clip; if (a.radius) for (const c of g.children) c.style.borderRadius = a.radius;
  if (a.op) g.style.opacity = a.op; if (a.blend) g.style.mixBlendMode = a.blend; if (a.z) g.style.zIndex = a.z; return g;
}

// ---------- headlines: measured, then set to fill the width they are given ----------
const M = document.createElement('canvas').getContext('2d');
export function measure(t, fs = 100) { M.font = `400 ${fs}px Anton`; const q = M.measureText(t.toUpperCase()); return { l: q.actualBoundingBoxLeft, w: q.actualBoundingBoxLeft + q.actualBoundingBoxRight, a: q.actualBoundingBoxAscent, h: q.actualBoundingBoxAscent + q.actualBoundingBoxDescent }; }
/** words: lines. at: [x, y, w, h] the space it may fill. each: every line fills the width on its own. al: top, mid or bottom. */
export function head(words, [x, y, w, h], { each = false, al = 'mid', gap = .13, c = CREAM, css = '', cols } = {}) {
  const e = el('h1', 'hd'), ms = words.map((t) => measure(t)); let fs = words.map((_, i) => w / (each ? ms[i].w : Math.max(...ms.map((m) => m.w))));
  const tot = () => fs.reduce((s, f, i) => s + ms[i].h * f + (i ? gap * 73 * Math.min(f, fs[i - 1]) : 0), 0); const t0 = tot(); if (t0 > h) fs = fs.map((f) => f * h / t0);
  let Y = y + (al === 'top' ? 0 : al === 'bottom' ? h - tot() : (h - tot()) / 2); const top = Y; e.style.color = c;
  words.forEach((t, i) => { if (i) Y += gap * 73 * Math.min(fs[i], fs[i - 1]); const s = el('span'); s.textContent = t; const f = fs[i] * 100, m = ms[i]; s.style.fontSize = f + 'px'; s.style.left = x + (w - m.w * fs[i]) / 2 + m.l * fs[i] + 'px'; s.dataset.a = m.a * fs[i]; s.dataset.y = Y; s.style.top = Y + 'px'; if (cols) s.style.color = cols[i % cols.length]; e.append(s); Y += m.h * fs[i]; });
  e._fix = () => e.querySelectorAll('span').forEach((s) => { // the line box puts the baseline somewhere of its own: move the ink to where it was meant to be
    const p = el('i'); p.style.cssText = 'display:inline-block;width:0;height:0'; s.append(p); const b = p.getBoundingClientRect().bottom - s.getBoundingClientRect().top; p.remove(); s.style.top = +s.dataset.y + +s.dataset.a - b + 'px'; });
  e.style.cssText += css; e._box = [x, top, w, Y - top]; return e;
}
const F = { date: 'May 1, 2027', city: 'Los Angeles', venue: 'Venue TBA', cta: 'Sign up for presale' };
const BILL = [['Headliner One', 'Headliner Two', 'Headliner Three'], ['Artist Name', 'Artist Name', 'Special Guest', 'Artist Name'], ['Artist Name', 'Artist Name', 'Artist Name', 'Artist Name', 'Artist Name'], ['Local Hero', 'Artist Name', 'Artist Name', 'Opening Set', 'Artist Name', 'Artist Name']];

export async function piece(p) {
  if (p.set === 'ad' && p.fmt === 'story' && p.foot === undefined) p = { ...p, foot: 'plain' }; // Instagram puts its own button on a Story ad
  const [W, H] = SIZE[p.fmt || 'post'], st = p.fmt === 'story', q = el('div', 'pc'); q.style.setProperty('--W', W + 'px'); q.style.setProperty('--H', H + 'px'); if (p.bg) q.style.setProperty('--bg', p.bg);
  const k = p.k || (p.th ? BY[p.th].c[1] : CREAM); q.style.setProperty('--k', k); if (k === '#d8263c') q.style.setProperty('--ki', CREAM); // the red is the one colour dark words get lost on
  // Stories: Instagram covers the first 250 px and the last 340 px. Nothing you have to read goes there.
  const T = st ? 270 : 60, B = st ? H - 350 : H - 60, out = []; document.body.replaceChildren(q);
  for (const a of [].concat(p.art || [])) { const e = await art(a, W, H); q.append(e); }
  if (p.sh) { const s = el('div', 'sh'); s.style.background = p.sh; q.append(s); }
  if (p.behind) { const h = head(p.behind.w, p.behind.at, p.behind); h.style.zIndex = 1; q.append(h); out.push(h); }
  for (const a of [].concat(p.front || [])) { const e = await art(a, W, H); e.style.zIndex = 2; q.append(e); }
  if (p.head) { const h = head(p.head.w, p.head.at, p.head); h.style.zIndex = p.head.z ?? 3; q.append(h); out.push(h); }
  if (p.logo !== 0) { const l = p.logo || {}, i = await load('../../brand/logo/thrill-city.png'); i.className = 'logo'; i.style.cssText = `width:${l.w || (st ? 210 : 172)}px;left:${l.x ?? W / 2}px;top:${l.y ?? T + 62}px;z-index:4`; q.append(i); }
  if (p.tx) for (const t of [].concat(p.tx)) { const e = el('div', 'tx', t.t); e.style.cssText = `top:${t.y}px;width:${t.w || W * .8}px;font:${t.f || "700 30px/1.25 'Archivo'"},sans-serif;color:${t.c || CREAM};z-index:4;${t.css || ''}`; q.append(e); }
  if (p.foot !== 0) { const f = el('div', 'ft', p.foot === 'cta' ? `<span></span><span class="cta">${p.cta || F.cta}</span><span></span>` : p.foot === 'plain' ? `<span>${F.date}</span><span></span><span>${F.city}</span>` : `<span>${F.date}</span><span class="cta">${p.cta || F.cta}</span><span>${F.city}</span>`); f.style.cssText = `left:60px;right:60px;top:${(p.fy ?? B - 72)}px;height:72px;z-index:4;color:${p.fc || CREAM}`; q.append(f); }
  if (p.bill) { const [x, y, w, h] = p.bill.at, b = el('div', 'bill'), cs = p.bill.cols || [CREAM, k, CREAM, CREAM]; const L = p.bill.rows || [...(p.bill.stack ? BILL[0].map((n) => [n]) : [BILL[0]]), ...BILL.slice(1).flatMap((r) => p.bill.two ? [r.slice(0, Math.ceil(r.length / 2)), r.slice(Math.ceil(r.length / 2))] : [r])];
    box(b, x, y, w, h); b.style.zIndex = 4; b.style.justifyContent = 'space-between'; b.style.height = 'auto'; b.style.gap = (p.bill.gap ?? 16) + 'px'; const HL = p.bill.rows ? 1 : p.bill.stack ? 3 : 1;
    L.forEach((r, i) => { const e = el('p', '', r.join('<i>/</i>')); e.style.color = i < HL ? cs[0] : cs[1 + (i - HL) % (cs.length - 1)]; b.append(e); }); q.append(b);
    const ps = [...b.children]; ps.forEach((e, i) => { e.style.fontSize = '50px'; const r = document.createRange(); r.selectNodeContents(e); const ww = r.getBoundingClientRect().width; const lim = i < HL ? (p.bill.max || 190) : (p.bill.max2 || 74); e.style.fontSize = Math.min(lim, 50 * w / ww) + 'px'; e.style.lineHeight = '1.06'; });
    const t = b.getBoundingClientRect().height; if (t > h) { const s = h / t; ps.forEach((e) => e.style.fontSize = parseFloat(e.style.fontSize) * s + 'px'); b.style.gap = (p.bill.gap ?? 16) * s + 'px'; } const t2 = b.getBoundingClientRect().height; b.style.top = y + (h - t2) / 2 + 'px'; }
  if (p.html) { const d = el('div', '', p.html); d.style.cssText = 'position:absolute;inset:0;z-index:4'; q.append(d); }
  await document.fonts.ready; out.forEach((h) => h._fix()); return q;
}
const id = new URLSearchParams(location.search).get('id');
if (id && location.pathname.endsWith('piece.html')) (async () => { try { await Promise.all(["400 100px Anton", "600 26px Archivo", "700 26px Archivo", "800 26px Archivo"].map((f) => document.fonts.load(f))); await piece(PIECES.find((x) => x.id === id)); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } catch (e) { console.error(e.stack || e.message); } document.documentElement.classList.add('ready'); })();
