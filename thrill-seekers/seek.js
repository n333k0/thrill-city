// Two ways to sell a ticket on the neon jungle track. body data-mode:
//  click   (../thrill-seekers/) every answer of the order drops you down the next stretch of track
//  scroll  (../jungle-ride/)    you scroll the ride, and the ticket bar stays with you until the order
// Nothing is sold or sent here: names, perks and prices are to be confirmed.
import { course } from '../in-the-loop/src/glow.js';
import { clamp, smooth } from '../in-the-loop/src/ride.js';
import { soundtrack } from '../in-the-loop/src/audio.js';
const $ = (s, n = document) => n.querySelector(s), all = (s, n = document) => [...n.querySelectorAll(s)], body = document.body, CLICK = body.dataset.mode === 'click';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 900px)').matches;
const sky = $('#sky'), sound = soundtrack($('#snd')), order = { type: 'General', n: 2, name: '' }, MAX = 8;
const draw = course($('#track'), { reduce, phone, worlds: all('#sky img'), only: 1 });
let mx = 0, my = 0, pos = 0, was = 0; const ptr = { x: 0, y: 0 };
if (!phone && !reduce) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });

// ---------- type that fills the width: each line gets the size that makes it as wide as its share of the screen ----------
const fit = (n) => { if (!n.offsetWidth) return; const [d, p] = (n.dataset.w || '86,88').split(',').map(Number), [hd, hp] = (n.dataset.h || '40,26').split(',').map(Number), box = n.dataset.in ? n.parentElement.clientWidth : document.documentElement.clientWidth; n.style.fontSize = '100px'; const w = n.scrollWidth, r = document.createRange(); r.selectNodeContents(n); const real = r.getBoundingClientRect().width / (n.getBoundingClientRect().width / n.offsetWidth || 1) || w;
  n.style.fontSize = `${Math.min(box * (phone ? p : d) / real, innerHeight * (phone ? hp : hd) / 100)}px`; };
const fitAll = (root = document) => all('.fit', root).forEach(fit);

// ---------- the order ----------
const SEATS = ['', 'One seat, all yours.', 'You and your person.', 'Three. Somebody rides with a stranger.', 'Two rows of the train.', 'Five. One of you is driving.', 'Half the train is yours.', 'Seven. Find one more.', 'Eight, and the train is full.'];
const plural = () => `${order.n} ${order.type} ${order.n === 1 ? 'ticket' : 'tickets'}`;
function show() {
  all('[data-type]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.type === order.type)); all('.num').forEach((n) => { n.textContent = order.n; }); all('.sum').forEach((n) => { n.textContent = plural(); }); all('.say').forEach((n) => { n.textContent = SEATS[order.n]; });
  all('[data-add]').forEach((b) => { b.disabled = order.n + +b.dataset.add < 1 || order.n + +b.dataset.add > MAX; }); all('.train').forEach((t) => all('i', t).forEach((i, k) => i.classList.toggle('on', k < order.n)));
}
all('.train').forEach((t) => { t.innerHTML = '<i></i>'.repeat(MAX); });
all('[data-add]').forEach((b) => { b.onclick = () => { order.n = clamp(order.n + +b.dataset.add, 1, MAX); show(); }; });
const form = $('#form'), msg = $('#msg');
const check = () => { const [n, m, a] = [form.elements.who, form.elements.mail, form.elements.age], bad = !n.value.trim() ? [n, 'Add your first name.'] : !m.checkValidity() || !m.value ? [m, 'Check the email, it looks incomplete.'] : !a.checked ? [a, 'Thrill City is for people 21 and over. Tick the box to go on.'] : null;
  if (bad) { bad[0].focus(); msg.textContent = bad[1]; return false; } order.name = n.value.trim().split(/\s+/)[0].slice(0, 14); msg.textContent = 'This is a preview: nothing is sent and nothing is charged.'; $('#who').textContent = order.name; return true; };
$('#share').onclick = async (e) => { const url = location.origin + location.pathname, b = e.currentTarget; try { if (navigator.share && phone) await navigator.share({ title: 'Thrill City', text: 'I saved you a seat.', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Invite your crew'; }, 2200); } } catch { /* closed without sharing */ } };

function camera(p, dt) {
  ptr.x += (mx - ptr.x) * Math.min(.9, dt * 5); ptr.y += (my - ptr.y) * Math.min(.9, dt * 5);
  const v = Math.abs(p - was) / Math.max(dt, .005); was = p; const [roll, x, y] = draw(p, ptr, v);
  sky.style.transform = reduce ? 'none' : `translate(${-x * 5 - ptr.x * .9}%, ${y * 9 - ptr.y * .7}%) rotate(${-roll * 10}deg) scale(${1.02 + p * .08})`; sound(v);
}
let paint;

if (CLICK) {
  // five crests of the track, five steps of the order. The way from one to the next is always a drop
  const STOPS = [.1, .3265, .5265, .6965, .925], NAMES = ['Start', 'Tickets', 'How many', 'Your name', 'You are in'], steps = all('.step'); let step = 0, go = null, drift = 0;
  const ticks = $('#ticks'); STOPS.forEach((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', NAMES[i]); b.onclick = () => { if (i < step && step < 4) to(i); }; ticks.append(b); });
  const mark = () => { all('button', ticks).forEach((b, i) => { b.classList.toggle('on', i <= step); b.disabled = i >= step || step === 4; }); body.dataset.step = step; $('#back').hidden = step === 0 || step === 4; };
  const place = (i, how) => steps.forEach((s, k) => { s.className = 'step' + (k === i ? ' on' : ''); s.dataset.go = k === i ? '' : how; s.inert = k !== i; });
  function to(i) { if (go || i === step || i < 0 || i > 4) return; const down = i > step; place(-1, down ? 'up' : 'down'); go = { a: pos, b: STOPS[i], t: 0, len: reduce ? .01 : down ? 2.5 : 1.3, i }; step = i; mark(); body.classList.add('drop'); }
  const land = () => { place(go.i); go = null; body.classList.remove('drop'); drift = 0; fitAll(steps[step]); const f = step === 3 && !phone ? form.elements.who : null; f?.focus({ preventScroll: true }); };
  pos = STOPS[0]; was = pos; place(0); mark();
  all('[data-next]').forEach((b) => { b.onclick = () => to(step + 1); }); all('[data-type]').forEach((b) => { b.onclick = () => { order.type = b.dataset.type; show(); to(2); }; }); $('#back').onclick = () => to(step - 1);
  form.onsubmit = (e) => { e.preventDefault(); if (check()) to(4); };
  $('#again').onclick = () => { form.reset(); order.n = 2; order.type = 'General'; show(); go = { a: 0.02, b: STOPS[0], t: 0, len: reduce ? .01 : 2.2, i: 0 }; place(-1, 'up'); step = 0; pos = was = .02; mark(); };
  // a turn of the wheel or a swipe also drops you, when the step has nothing left to answer
  let touch = 0; const free = () => step === 0 || step === 2; addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) < 18) return; if (e.deltaY > 0 && free()) to(step + 1); else if (e.deltaY < 0 && step < 4 && scrollY < 2) to(step - 1); }, { passive: true });
  addEventListener('touchstart', (e) => { touch = e.touches[0].clientY; }, { passive: true }); addEventListener('touchend', (e) => { const d = touch - e.changedTouches[0].clientY; if (d > 60 && free()) to(step + 1); }, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && step < 4) to(step - 1); if (step === 2 && !go) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { order.n = Math.min(MAX, order.n + 1); show(); } if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { order.n = Math.max(1, order.n - 1); show(); } } });
  window.__jump = (i) => { step = i; pos = was = STOPS[i]; go = null; drift = 0; place(i); mark(); fitAll(steps[i]); };      // for checking one step at a time
  paint = (dt) => { if (go) { go.t += dt; const k = clamp(go.t / go.len), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; pos = go.a + (go.b - go.a) * e; if (k >= 1) land(); } else if (!reduce) { drift += dt; pos = STOPS[step] + (step === 4 ? .062 * (1 - Math.exp(-drift * .12)) : .009 * (1 - Math.exp(-drift * .16))); } camera(pos, dt); $('.prog i').style.transform = `scaleX(${step === 4 && !go ? 1 : (pos - STOPS[0]) / (STOPS[4] - STOPS[0])})`; };
} else {
  const top = $('#top'), win = $('.win'), words = all('#stops > div'), AT = [0, .27, .5, .73, .965], RIDE = [.1, .3265, .5265, .6965, .94]; let span = 1;
  const size = () => { span = top.offsetHeight - win.clientHeight; }; size(); addEventListener('resize', size); addEventListener('load', size);
  const along = (p) => { for (let i = 1; i < AT.length; i++) if (p <= AT[i]) { const k = (p - AT[i - 1]) / (AT[i] - AT[i - 1]), e = k * .35 + smooth(0, 1, k) * .65; return RIDE[i - 1] + (RIDE[i] - RIDE[i - 1]) * e; } return RIDE.at(-1); };
  const roll = (y) => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  all('[data-buy]').forEach((b) => { b.onclick = () => roll($('#tickets').offsetTop); });
  all('[data-type]').forEach((b) => { b.onclick = () => { order.type = b.dataset.type; show(); }; }); $('#swap').onclick = () => { order.type = order.type === 'General' ? 'VIP' : order.type === 'VIP' ? 'Table' : 'General'; show(); };
  form.onsubmit = (e) => { e.preventDefault(); if (!check()) return; $('#order').hidden = true; const d = $('#done'); d.hidden = false; fitAll(d); d.querySelector('h2').focus({ preventScroll: true }); roll($('#tickets').offsetTop); };
  $('#again').onclick = () => { form.reset(); $('#order').hidden = false; $('#done').hidden = true; roll(0); };
  pos = 0; was = RIDE[0];
  paint = (dt) => { const goal = clamp(scrollY / span); pos += (goal - pos) * (reduce ? 1 : 1 - Math.exp(-dt * 9)); if (scrollY < span + innerHeight) camera(along(pos), dt); else sound(0);
    words.forEach((n, i) => { const d = (pos - AT[i]) / .092, o = i === 0 ? 1 - smooth(.25, .85, d) : smooth(-1, -.5, d) * (i === 4 ? 1 : 1 - smooth(.5, 1, d)); n.style.opacity = o; n.style.visibility = o < .01 ? 'hidden' : 'visible'; n.inert = o < .5; n.style.transform = `translateY(calc(-50% + ${reduce ? 0 : -clamp(d, -1, i === 4 ? 0 : 1) * 13}vh))`; });
    $('.dim').style.opacity = Math.max(...words.map((n) => +n.style.opacity)) * .42; body.classList.toggle('sale', $('#tickets').offsetTop < scrollY + innerHeight * .55); $('.prog i').style.transform = `scaleX(${clamp(scrollY / span)})`; };
}
show(); document.fonts.ready.then(() => { fitAll(); document.documentElement.classList.add('ready'); }); let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide || !phone) { wide = innerWidth; fitAll(); } });
let last = performance.now(); requestAnimationFrame(function tick(t) { requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t; if (!document.hidden) paint(dt); });
window.__seek = { order, get pos() { return pos; } };
