// Two rides share this page script: the neon one (../in-the-loop/, body data-ride="glow") and the painted steel one (../loop-steel/).
import { clamp, smooth, stageOf as steelStage, course as steel } from './ride.js';
import { stageOf as glowStage, course as glow } from './glow.js';
import { soundtrack } from './audio.js';
const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], body = document.body;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 900px)').matches;
const top = $('#top'), win = $('.win'), sky = $('#sky'), skies = all('#sky img'), front = $('#front'), open = $('#open'), sign = $('#sign'), track = $('#track'), stops = all('#stops > div'), night = $('#night'), prog = $('.prog i'), play = $('#play'), bar = $('#bar');
const NAMES = ['Start', 'After hours', 'On the decks', 'Hands up', 'In the glow', 'Last ride'], GLOW = body.dataset.ride === 'glow', MARKS = GLOW ? [0, .168, .362, .56, .77, .955] : [0, .145, .335, .525, .715, .925], stageOf = GLOW ? glowStage : steelStage, course = GLOW ? glow : steel, PLAY = GLOW ? 50 : 48;
let span = 1, pos = 0, ride = null, playing = false, auto = 0, nav = null, at = -1, dirty = true, mx = 0, my = 0; const ptr = { x: 0, y: 0 };
const sound = soundtrack($('#snd'));
const size = () => { span = top.offsetHeight - win.clientHeight; spark.width = win.clientWidth; spark.height = win.clientHeight; dirty = true; };
// ---------- controls ----------
const words = play.querySelector('span') || play, label = (t) => { if (words.textContent !== t) words.textContent = t; };
const setPlay = (on) => { playing = on; auto = scrollY; label(on ? 'Pause ride' : scrollY > span * .985 ? 'Ride again' : 'Play ride'); play.setAttribute('aria-pressed', on); }, stop = () => { if (playing) setPlay(false); nav = null; };
const jump = (y) => { stop(); if (reduce) { scrollTo(0, y); return; } nav = { a: scrollY, b: y, t: 0, len: clamp(Math.abs(scrollY - y) / span * 1.6, .5, 1.5) }; };
play.onclick = () => { if (playing) return stop(); nav = null; if (scrollY > span * .985) { scrollTo(0, 0); pos = 0; } setPlay(true); };
$('#go').onclick = () => jump(MARKS[1] * span);
MARKS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.title = NAMES[i]; b.setAttribute('aria-label', NAMES[i]); b.onclick = () => jump(m * span); $('#ticks').append(b); }); const ticks = all('#ticks button');
const menu = (on) => { bar.classList.toggle('open', on); $('#burger').setAttribute('aria-expanded', on); }; $('#burger').onclick = () => menu(!bar.classList.contains('open'));
all('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); stop(); menu(false); scrollTo(0, a.hash === '#top' ? 0 : $(a.hash).offsetTop); history.replaceState(history.state, '', a.hash === '#top' ? location.pathname : a.hash); }));
addEventListener('wheel', stop, { passive: true }); addEventListener('touchstart', (e) => { if (!e.target.closest('a,button')) stop(); }, { passive: true }); addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', ' ', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) && !e.target.closest('input,button')) stop(); if (e.key === 'Escape') { stop(); menu(false); } });
if (!phone && !reduce) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
// the neon ride has the controls of a cockpit: hide them, go to the next scene, get off
const clean = (on) => body.classList.toggle('clean', on), next = $('#next');
if (next) { next.onclick = () => { const m = MARKS.find((q) => q > scrollY / span + .026); m ? jump(m * span) : go('#film'); }; $('#hide').onclick = () => { clean(true); $('#show').focus({ preventScroll: true }); }; $('#show').onclick = () => clean(false); $('#exit').onclick = () => go('#film');
  addEventListener('keydown', (e) => { if (e.target.closest('input')) return; if (e.key === 'Escape') clean(false); if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey && body.classList.contains('riding')) clean(!body.classList.contains('clean')); }); }
const go = (id) => { stop(); clean(false); scrollTo(0, $(id).offsetTop); };
// the opening can start in any of the places; the ride always goes through all of them
const PLACES = [['Over the clouds', 'saturn'], ['Neon jungle', 'jungle'], ['Under the sea', 'ocean'], ...(GLOW ? [['In your eye', 'eye']] : [['Red valley', 'red-valley'], ['Lilac sky', 'lilac']])]; let place = 0; if (window.TC_LOOK) PLACES.forEach((q, i) => Object.assign(q, TC_LOOK[i].place));
const src = (f) => /\//.test(f) ? f : `../pictures/all/${f}.jpg`;
$('#world').onclick = () => { place = (place + 1) % PLACES.length; const [n, f] = PLACES[place], i = new Image(); i.onload = () => { front.style.backgroundImage = `url(${src(f)})`; $('#wn').textContent = n; }; i.src = src(f); };
// ---------- stars ----------
const spark = $('#spark'), st = spark.getContext('2d'), stars = Array.from({ length: phone ? 80 : 170 }, () => [Math.random(), Math.random() * .85, Math.random() + .25, Math.random() * 6]);
const twinkle = (t) => { st.clearRect(0, 0, spark.width, spark.height); st.fillStyle = '#fff4e2'; for (const [x, y, r, d] of stars) { st.globalAlpha = (Math.sin(d + t * .001 * r) * .5 + .5) * .75; st.beginPath(); st.arc(x * spark.width - ptr.x * 8 * r, y * spark.height - ptr.y * 6 * r, r * .85, 0, 7); st.fill(); } };
function paint(p, v) {
  const into = smooth(.012, .085, p), s = GLOW ? clamp((p - .026) / .974) : clamp((p - .02) / .98);
  front.style.opacity = 1 - into; front.style.transform = `scale(${1 + into * .4})`; front.style.visibility = into >= .995 ? 'hidden' : 'visible';
  const out = smooth(.008, .07, p); open.style.opacity = 1 - out; open.style.visibility = out >= .99 ? 'hidden' : 'visible'; sign.style.transform = reduce ? 'none' : `perspective(1400px) rotateY(${ptr.x * 7}deg) rotateX(${-ptr.y * 5}deg) scale(${1 + out * .7})`;
  sky.style.opacity = into; night.style.opacity = into; track.style.opacity = smooth(.03, .1, p); spark.style.opacity = 1 - out * .6;
  if (p > .018) { ride ||= course(track, { reduce, worlds: skies, phone }); const [roll, x, y] = ride(s, ptr, v); sky.style.transform = reduce ? 'none' : `translate(${-x * 5 - ptr.x * .9}%, ${y * 7 - ptr.y * .7}%) rotate(${-roll * 10}deg) scale(${1 + s * .06})`; const g = stageOf(s); for (let i = 1; i < skies.length; i++) skies[i].style.opacity = clamp(g - i + 1); }
  let now = 0; for (let i = 1; i < MARKS.length; i++) { if (p > (MARKS[i] + MARKS[i - 1]) / 2) now = i; const d = (p - MARKS[i]) / (GLOW && i > 1 ? .099 : .078), n = stops[i - 1], o = smooth(-1, -.62, d) * (i === 5 ? 1 : 1 - smooth(.55, 1, d)); n.style.opacity = o; n.style.visibility = o < .01 ? 'hidden' : 'visible'; n.style.transform = `translateY(-50%) scale(${reduce ? 1 : 1 + clamp(d, -1, i === 5 ? .2 : 1) * .12})`; }
  if (now !== at) { at = now; body.dataset.at = now; if (next) { $('#scene').textContent = NAMES[now]; next.textContent = now === 5 ? 'See the film' : 'Next scene'; } ticks.forEach((b, i) => { b.classList.toggle('on', i === now); b.setAttribute('aria-pressed', i === now); }); }
  prog.style.transform = `scaleX(${p})`;
}
body.dataset.at = 0;
let last = performance.now(), lastStar = 0, lastY = -1;
function tick(t) {
  requestAnimationFrame(tick); const dt = Math.min(.08, (t - last) / 1000); last = t; if (document.hidden) return;
  if (playing) { auto += dt * span / PLAY; scrollTo(0, Math.min(span, auto)); if (auto >= span) setPlay(false); } else if (nav) { nav.t += dt; scrollTo(0, nav.a + (nav.b - nav.a) * smooth(0, nav.len, nav.t)); if (nav.t >= nav.len) nav = null; }
  const moved = Math.abs(ptr.x - mx) + Math.abs(ptr.y - my) > .004; ptr.x += (mx - ptr.x) * Math.min(.9, dt * 5); ptr.y += (my - ptr.y) * Math.min(.9, dt * 5);
  const goal = clamp(scrollY / span), was = pos; pos += (goal - pos) * (reduce || playing || nav ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(goal - pos) < 6e-5) pos = goal; const v = Math.abs(pos - was) / Math.max(dt, .005);
  if (scrollY !== lastY) { lastY = scrollY; if (!playing) { const w = scrollY > span * .985 ? 'Ride again' : 'Play ride'; label(w); } body.classList.toggle('start', scrollY < span * .03); const r = scrollY > span * .085 && scrollY < span + innerHeight * .45; body.classList.toggle('riding', r); if (!r) clean(false); body.classList.toggle('below', scrollY > span + 40); const s = all('.sec').findLast((n) => n.offsetTop < scrollY + innerHeight * .4); all('#links a').forEach((a) => a.classList.toggle('on', a.hash === '#' + s?.id)); }
  if (scrollY < span + innerHeight) { if (dirty || moved || pos !== was || v > 0 || pos > .018) paint(pos, v); if (t - lastStar > 45 && (!reduce || dirty)) { twinkle(t); lastStar = t; } } sound(v); dirty = false;
}
size(); addEventListener('resize', size); addEventListener('load', size); if (location.hash.length > 1 && $(location.hash)) addEventListener('load', () => scrollTo(0, $(location.hash).offsetTop)); requestAnimationFrame(tick);
// ---------- the film: plays without sound while it is on screen, a tap brings the sound ----------
const reel = $('#reel'), vd = $('.vd'), say = () => (vd.querySelector('span').textContent = reel.muted ? 'Play with sound' : 'Sound off'); new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!reel.src) reel.src = reel.dataset.src; if (!reduce) reel.play().catch(() => {}); } else { reel.pause(); reel.muted = true; say(); } }, { threshold: .3 }).observe(vd);
vd.onclick = () => { if (!reel.src) reel.src = reel.dataset.src; if (reel.muted) { reel.muted = false; reel.currentTime = 0; } else reel.muted = true; reel.play(); say(); };
// ---------- lineup ----------
const ACTS = [['night', 'Night Service', 'House', '#c8ff2e'], ['sola', 'Sola Raye', 'Live vocals', '#ffd21f'], ['luna', 'Luna Vista', 'Techno', '#ff7a7a'], ['circuit', 'Open Circuit', 'All night', '#6ff0a0'], ['mira', 'Mira Motion', 'Disco', '#6ff0e6'], ['fever', 'High Fever', 'Closing set', '#ff9ad2']];
$('#acts').innerHTML = ACTS.map(([id, n, k, c]) => `<li><button type="button" data-a="${id}" style="--k:${c}">${n}<small>${k}</small></button></li>`).join(''); const bill = $('#bill img'), pick = (b) => { all('#acts button').forEach((x) => x.classList.toggle('on', x === b)); bill.src = `../posters/t/act-${b.dataset.a}-top-anton-feed.webp`; bill.alt = `${b.firstChild.textContent}, artist flyer`; };
all('#acts button').forEach((b) => ['pointerenter', 'focus', 'click'].forEach((e) => b.addEventListener(e, () => pick(b)))); pick($('#acts button'));
// ---------- flyers ----------
$('#strip').innerHTML = ['round-again', 'la-thrill', 'in-orbit', 'stub-early', 'after-hours', 'la-youme', 'all-ears', 'stub-save', 'one-more-track', 'la-hold', 'feet-first', 'superbloom'].map((i) => `<a href="../posters/#${i}"><img loading="lazy" src="../posters/t/${i}-anton-feed.webp" width="540" height="675" alt="Flyer"></a>`).join('');
// ---------- the form is a preview ----------
$('#form').onsubmit = (e) => { e.preventDefault(); const f = e.target, bad = [f.name, f.email].find((i) => !i.checkValidity()); if (bad) { bad.focus(); $('#msg').textContent = bad.name === 'email' ? 'Check the email, it looks incomplete.' : 'Add your first name.'; return; } $('#msg').textContent = `You’re on the list, ${f.elements.name.value.trim()}. This is a preview, so nothing was sent.`; f.reset(); };
document.fonts.ready.then(() => document.documentElement.classList.add('ready'));
window.__loop = { go: (p) => { scrollTo(0, p * span); pos = p; dirty = true; }, get span() { return span; } };
