// What the two pages share: the ride in one colour, the picture behind it, type that fills its box, and the still for phones without WebGL.
import { course, LOOK } from '../../in-the-loop/src/glow.js';
import { clamp } from '../../in-the-loop/src/ride.js';
export { clamp };
export const $ = (s, n = document) => n.querySelector(s), all = (s, n = document) => [...n.querySelectorAll(s)], body = document.body, q = new URLSearchParams(location.search);
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('calm'), phone = matchMedia('(max-width: 900px)').matches;

// colours: { fx: the light in the rails, rim: the sky on the edges, haze: the fog, sun: the light from above }
export function ride(world, colours) {
  Object.assign(LOOK[world], colours);
  const canvas = $('#track'), sky = $('#sky'); let draw;
  try { if (q.has('flat')) throw 0; draw = course(canvas, { reduce, phone, worlds: all('img', sky), only: world }); } catch { canvas.dataset.mode = 'none'; }
  if (canvas.dataset.mode === 'none') { body.classList.add('flat'); draw = () => [0, 0, 0]; }   // no WebGL: the page shows still.webp, the same frame already drawn
  const ptr = { x: 0, y: 0 }; let mx = 0, my = 0, was = null;
  if (!phone && !reduce) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
  return (p, dt) => { ptr.x += (mx - ptr.x) * Math.min(.9, dt * 5); ptr.y += (my - ptr.y) * Math.min(.9, dt * 5);
    const v = was == null ? 0 : Math.abs(p - was) / Math.max(dt, .005); was = p; const [roll, x, y] = draw(p, ptr, Math.min(v, .4));
    sky.style.transform = reduce ? 'none' : `translate(${-x * 5 - ptr.x * .9}%, ${y * 9 - ptr.y * .7}%) rotate(${-roll * 10}deg) scale(${1.02 + p * .08})`; return v; };
}

// each .fit line gets the size that makes it as wide as its share of the box (data-w: desktop, phone, in percent) and never taller than data-h (percent of the screen)
const fit = (n) => { if (!n.offsetWidth) return; const [d, p] = (n.dataset.w || '88,90').split(',').map(Number), [hd, hp] = (n.dataset.h || '40,26').split(',').map(Number), box = n.dataset.in ? n.closest(n.dataset.in).clientWidth : document.documentElement.clientWidth;
  n.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(n); const w = r.getBoundingClientRect().width / (n.getBoundingClientRect().width / n.offsetWidth || 1); n.style.fontSize = `${Math.min(box * (phone ? p : d) / w, innerHeight * (phone ? hp : hd) / 100)}px`; };
export const fitAll = () => all('.fit').forEach(fit);
export function start(paint) {
  document.fonts.ready.then(() => { fitAll(); document.documentElement.classList.add('ready'); }); let wide = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== wide || !phone) { wide = innerWidth; fitAll(); } });
  if (q.has('clean')) body.classList.add('clean');      // only the ride, for the stills
  let last = performance.now(); requestAnimationFrame(function tick(t) { requestAnimationFrame(tick); const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t; if (!document.hidden) paint(dt); });
}
