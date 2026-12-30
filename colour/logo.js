// The logo in 3D (logo/index.html): one big stage, twelve grounds under it, and three ways to save what is on it.
import { play, poke, ready, draw } from './engine.js?r=3';
import { sign, grab, sharpen, SKIES } from './sign.js?r=1';
import { WAYS } from './routes.js?r=4';
const $ = (s) => document.querySelector(s), say = (t) => ($('#say').textContent = t), OUT = { post: [1080, 1350], story: [1080, 1920], screen: [1920, 1080] };
const L = [...WAYS.slice(0, 3).map((w) => [w.id, w.name]), ...Object.entries(SKIES), ...WAYS.slice(3).map((w) => [w.id, w.name])], small = innerWidth <= 720;
let look = L.some(([l]) => l === location.hash.slice(1)) ? location.hash.slice(1) : 'dusk', size = 'post';
const c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The Thrill City logo in 3D. Drag it to turn it'); $('.open').append(c);
const o = play(c, { ...sign(look), size: 'screen', follow: 1 }), kick = grab(c, o); if (!small) sharpen(o); new ResizeObserver(poke).observe(c);
$('.looks').innerHTML = L.map(([l, n]) => `<button type="button" data-l="${l}" aria-pressed="${l === look}"><canvas aria-hidden="true"></canvas><b>${n}</b></button>`).join('');
const B = [...document.querySelectorAll('.looks button')];
B.forEach((b, i) => play(b.firstChild, { ...sign(b.dataset.l), size: 'post', t0: i * .4 }));
async function set(l, turn = 1) { look = l; const S = { ...o.S, ...sign(l), size: 'screen', at: o.S.at }; await ready(S); Object.assign(o.S, S); B.forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === l)); $('#nm').textContent = L.find((x) => x[0] === l)[1]; history.replaceState(null, '', '#' + l); poke(); if (turn) kick(); }
B.forEach((b) => (b.onclick = () => { set(b.dataset.l); scrollTo({ top: 0, behavior: 'smooth' }); })); set(look, 0);
addEventListener('hashchange', () => { const l = location.hash.slice(1); if (l !== look && L.some((x) => x[0] === l)) set(l); });
$('#size').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; size = b.dataset.s; [...$('#size').children].forEach((x) => x.setAttribute('aria-pressed', x === b)); };
const get = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `thrill-city-logo-${ext[1] || look}.${ext[0]}`; a.click(); };
const full = async (x = {}) => { const S = { ...sign(look), size, big: 1, at: o.S.at ?? null, ...x }; await ready(S); return S; }, sheet = () => Object.assign(document.createElement('canvas'), { width: OUT[size][0], height: OUT[size][1] });
$('#png').onclick = async () => { const k = sheet(); draw(k.getContext('2d'), k.width, k.height, .2, await full()); k.toBlob((b) => { get(b, ['png']); say(`Saved, ${k.width} × ${k.height}.`); }); };
$('#cut').onclick = async () => { const k = sheet(); draw(k.getContext('2d'), k.width, k.height, .2, await full({ bare: 1 })); k.toBlob((b) => { get(b, ['png', 'cutout']); say(`Saved with no background, ${k.width} × ${k.height}.`); }); };
$('#mov').onclick = async () => { const k = sheet(), g = k.getContext('2d'), type = ['video/mp4;codecs=avc1.640033', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => window.MediaRecorder?.isTypeSupported(t)); if (!type || !k.captureStream) return say('This browser cannot record. Try Chrome or Safari.');
  const b = $('#mov'), S = await full({ at: null }), rec = new MediaRecorder(k.captureStream(30), { mimeType: type, videoBitsPerSecond: 14e6 }), bits = []; b.disabled = true; rec.ondataavailable = (e) => e.data.size && bits.push(e.data); draw(g, k.width, k.height, 0, S); const t0 = performance.now(); rec.start();
  await new Promise((ok) => { const f = () => { const t = (performance.now() - t0) / 1000; if (t >= S.loop) return ok(); draw(g, k.width, k.height, t, S); b.textContent = `Saving ${Math.round(t / S.loop * 100)}%`; requestAnimationFrame(f); }; f(); });
  await new Promise((ok) => { rec.onstop = ok; rec.stop(); }); get(new Blob(bits, { type }), [type.includes('mp4') ? 'mp4' : 'webm']); b.disabled = false; b.textContent = 'Save loop'; say(`One full loop, ${k.width} × ${k.height}.`); };
document.documentElement.classList.add('ready');
