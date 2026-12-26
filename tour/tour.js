// The run-through: the campaign in thirteen screens, for presenting. It is a way through pieces that live in the sections, never a place for new ones.
// Wide screens: one screen at a time (arrows, space, a clicker, a click on the background). Phones: the same screens, one under the other.
// Change the story here: SLIDES is the order, the words and the pieces.
import { NEEDS } from '../home/items.js?r=12';
import { LOOKS } from '../campaign/looks/looks.js?r=3';
import { PIECES } from '../campaign/looks/pieces.js?r=5';
import { THRILLS, BY } from '../campaign/looks/codes.js?r=1';
import { pattern } from '../campaign/looks/shape.js?r=1';
import { fit } from '../brand/fit.js?r=1';
const O = '../campaign/looks/out/', ALL = '../pictures/all/', $ = (i) => document.getElementById(i), P = (id) => PIECES.find((p) => p.id === id);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const im = (src, alt = '', w = 4, h = 5) => `<img data-src="${src}" alt="${esc(alt)}" width="${w * 100}" height="${h * 100}">`;
const key = (p) => p.k || (p.th ? BY[p.th].c[1] : '#ff3f92');
const zoom = (id, l) => `href="${O + id}.jpg" data-view="${O + id}.jpg" data-w="${esc(l)}" data-t="${esc(P(id).name)}"`;
const post = (id, l) => `<a class="pc" ${zoom(id, l)}>${im(O + id + '.jpg', P(id).name)}</a>`;
// a Story with Instagram's own buttons and its sticker drawn over it, as in social/feeds.html
const I = { link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg>', heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>', send: '<svg viewBox="0 0 24 24"><path d="M21 4 10.5 13.5M21 4l-6.5 17-4-7.5L3 9.5z"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>' };
const stick = (p) => { const [k, t, y] = p.sticker, st = `style="top:${y / 19.2}%"`; return { Link: `<span class="stk link" ${st}>${I.link}${t}</span>`, Slider: `<span class="stk slide" ${st}>${t}<b></b></span>`, Question: `<span class="stk q" ${st}>${t}<b>Type something</b></span>`, Countdown: `<span class="stk count" ${st}>${t}<b>00:00:00</b></span>` }[k] || ''; };
const story = (id, i, n) => { const p = P(id); return `<a class="sty" ${zoom(id, 'Story')} style="--k:${key(p)}">${im(O + id + '.jpg', p.name, 9, 16)}${stick(p)}<span class="ui"><span class="bars">${Array.from({ length: n }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span><span class="who"><i class="av"></i>thrillcity <span>2h</span>${I.x}</span><span class="msg"><em>Send message</em>${I.heart}${I.send}</span></span></a>`; };
const grid = PIECES.filter((p) => p.look === 'mon' && p.set === 'feed').slice(0, 9);
const profile = `<div class="ph"><div class="ph-in"><div class="pf-t"><span>thrillcity</span></div><div class="pf-h"><i class="av"></i><dl><div><dt>9</dt><dd>posts</dd></div><div><dt>–</dt><dd>followers</dd></div><div><dt>–</dt><dd>following</dd></div></dl></div><div class="pf-b"><b>Thrill City</b>${LOOKS[0].cap}</div><div class="pf-g">${grid.map((p) => im(`../campaign/looks/t/${p.id}.webp`, p.name)).join('')}</div></div></div>`;
const film = (id, name) => `<button class="vd" type="button" aria-label="${name}: sound on or off"><video muted loop playsinline preload="none" data-src="../motion/out/${id}.mp4" data-poster="../motion/out/${id}.jpg" width="1080" height="1920"></video><span>Play with sound</span></button>`;
const cap = (t, l, c) => `<p class="cp"><b${c ? ` style="color:${c}"` : ''}>${t}</b>${l || ''}</p>`;
const go = (...b) => `<div class="p-row rs">${b.map(([t, h]) => `<a class="p-btn" href="${h}">${t}</a>`).join('')}</div>`;
const LK = [['line', 'line-knot'], ['pat', 'pat-lit-drop'], ['beam', 'beam-open'], ['toy', 'toy-bears'], ['gat', 'gat-moon'], ['light', 'light-spin'], ['gls', 'gls-star']];
const PH = [['They tap', 'Every post opens a page made for that day.', 'page', 'launch/?p=presale'], ['They sign up', 'One email and one name.', 'signup', 'presale/'], ['They come back', 'An email on the day presale opens.', 'email', 'email/'], ['They bring someone', 'An invitation with a friend’s name on it.', 'invite', 'invite/']];

// id (the link to this screen), h headline, l the line under it, b the pieces, a buttons, H tallest headline (share of the height), c extra class, bg full picture
const SLIDES = [
  { id: 'start', c: 'scene', bg: 'mon-city', H: 24, h: 'Pick your thrill', l: 'The 2027 launch campaign, from the idea to the ticket.' },
  { id: 'giants', h: 'Eight painted giants', H: 18, l: 'They say theme park, festival and night in one picture. Each one can be built as a stage or a photo spot.', b: `<div class="gi">${[['climb', 'loop', 'crash'], ['drop', 'loud', 'float', 'scream', 'spin']].map((r) => `<div>${r.map((t) => `<span class="rs">${im(`img/g-${t}.webp`, `The ${BY[t].word} giant`)}</span>`).join('')}</div>`).join('')}</div>` },
  { id: 'patterns', h: 'Every thrill has a pattern', l: 'One pattern, one icon and one set of colours each. A ride, a tent, a stage or a bar takes one of the eight.', b: `<div class="pt">${THRILLS.map((t) => `<figure class="rs"><div>${pattern(t.id, 4, 5, 3)}</div>${im(`${ALL}ico-${t.id}-cut.webp`, `The ${t.word} icon`)}<figcaption class="t-poster">${t.word}</figcaption></figure>`).join('')}</div>` },
  { id: 'park', c: 'scene', bg: 'tnt-tents', H: 20, h: 'Then it fills the park', l: 'The same eight patterns can mark the tents, the wristbands, the map and the street posters.' },
  { id: 'stages', h: 'One giant for every stage', l: 'Ready for lineup day. The names are placeholders until RASA confirms them.', b: `<div class="row">${[1, 2, 3].map((n) => `<div class="rs">${post(`mon-stage-${n}`, 'Lineup post')}</div>`).join('')}</div>` },
  { id: 'feed', h: 'The feed and the Stories', l: 'Shown with Instagram’s own buttons, so every word stays readable.', b: `<div class="row fe"><div class="rs">${profile}</div>${['mon-look-up', 'mon-st-loop', 'mon-st-scream'].map((s, i) => `<div class="rs">${story(s, i, 3)}</div>`).join('')}</div>`, a: [['Open the feeds', '../social/feeds.html']] },
  { id: 'countdown', h: 'Seven days to presale', H: 22, l: 'One track of light, one number a day, then the link.', b: `<div class="cd">${[7, 6, 5, 4, 3, 2, 1, 0].map((n) => `<a class="rs" ${zoom(`line-day-${n}`, 'Countdown Story')}>${im(`${O}line-day-${n}.jpg`, n ? `${n} to go` : 'It’s open', 9, 16)}</a>`).join('')}</div>` },
  { id: 'films', h: 'Films that stop the scroll', l: 'About ten seconds each, for Reels, Stories and paid ads. Tap one to hear it.', b: `<div class="row fi">${[['giants-story', 'Eight giants'], ['one-line-story', 'One line'], ['wheel-story', 'Record wheel'], ['bubble-story', 'Bubble']].map(([f, n]) => `<div class="rs">${film(f, n)}</div>`).join('')}</div>`, a: [['Open the films', '../motion/']] },
  { id: 'ads', h: 'Every place an ad can run', l: 'Billboard, bus shelter, link ad and web banners, each drawn at its own size.', b: `<div class="ad-g"><a class="rs a1" ${zoom('line-size-shelter', 'Bus shelter')}>${im(O + 'line-size-shelter.jpg', 'Bus shelter', 2, 3)}</a><div class="a2"><a class="rs" ${zoom('mon-size-board', 'Billboard')}>${im(O + 'mon-size-board.jpg', 'Billboard', 24, 7)}</a><div><a class="rs a3" ${zoom('pat-size-land', 'Link ad')}>${im(O + 'pat-size-land.jpg', 'Link ad', 12, 6.28)}</a><a class="rs a4" ${zoom('line-size-mpu', 'Web banner')}>${im(O + 'line-size-mpu.jpg', 'Web banner', 6, 5)}</a></div></div><a class="rs a5" ${zoom('mon-size-sky', 'Web banner')}>${im(O + 'mon-size-sky.jpg', 'Tall web banner', 4, 15)}</a></div>` },
  { id: 'looks', h: 'Seven looks for the other jobs', l: 'Monuments leads. These seven share its thrills, its type and its logo.', b: `<div class="lo">${LK.map(([l, id]) => { const k = LOOKS.find((x) => x.id === l); return `<div class="rs">${post(id, k.name)}${cap(k.role, k.name)}</div>`; }).join('')}</div>`, a: [['Open the flyers', '../posters/?look=mon']] },
  { id: 'ticket', H: 17, h: 'From a tap to a ticket', l: 'Eight moments of the sale, each with its own page, post and film.', b: `<div class="row ti">${PH.map(([t, l, f, h], i) => `<a class="rs" href="../${h}"><span class="ph"><span class="ph-in">${im(`img/${f}.jpg`, t, 390, 844)}</span></span>${cap(`${i + 1}. ${t}`, l)}</a>`).join('')}</div>`, a: [['Open the whole sale', '../launch/all.html']] },
  { id: 'site', H: 17, h: 'The home of the night', l: 'One page for the night, the tickets and the questions.', b: `<div class="si"><a class="rs dk" href="../v7/">${im('img/site.jpg', 'The event site on a laptop', 16, 10)}</a><a class="rs mb" href="../v7/"><span class="ph"><span class="ph-in">${im('img/site-phone.jpg', 'The event site on a phone', 390, 844)}</span></span></a></div>`, a: [['Open the site', '../v7/']] },
  { id: 'answers', H: 21, h: 'Six answers to go live', l: 'The work is ready for these from RASA.', b: `<ol class="f-needs nd">${NEEDS.map(([t, l], i) => `<li class="rs"><b class="t-poster">${i + 1}</b><div><h3>${t}</h3><p>${l}</p></div></li>`).join('')}</ol>`, a: [['See everything', '../']] },
];
const deck = $('deck');
deck.innerHTML = SLIDES.map((s, i) => `<section class="sl ${s.c || ''}" id="${s.id}" aria-label="${i + 1} of ${SLIDES.length}">${s.bg ? `<img class="bg" data-src="${ALL}${s.bg}.jpg" alt="">` : ''}<div class="hd"><div class="mk"><h1 class="t-poster" data-fit="89,90" data-fit-h="20,${s.H || 16}">${s.h}</h1></div><p class="ln">${s.l}</p></div>${s.b || ''}${s.a ? go(...s.a) : ''}</section>`).join('');
const S = [...deck.children], wide = matchMedia('(min-width: 900px) and (min-height: 560px)');
S.forEach((s) => s.querySelectorAll('.rs').forEach((e, i) => e.style.setProperty('--i', i)));
const load = (s) => s && s.querySelectorAll('[data-src]').forEach((e) => { if (e.dataset.poster) { e.poster = e.dataset.poster; e.preload = 'auto'; } e.src = e.dataset.src; e.removeAttribute('data-src'); });
const run = (s, on) => { s.classList.toggle('on', on); s.querySelectorAll('video').forEach((v) => { if (on) v.play().catch(() => {}); else { v.pause(); v.muted = true; } }); if (!on) s.querySelectorAll('.vd span').forEach((x) => (x.textContent = 'Play with sound')); };
let at = Math.max(0, S.findIndex((s) => '#' + s.id === location.hash));
function show(i, keep) {
  at = Math.max(0, Math.min(S.length - 1, i)); load(S[at]); S.forEach((s, k) => { if ((k === at) !== s.classList.contains('on')) run(s, k === at); });
  load(S[at + 1]); $('n').textContent = `${at + 1} / ${S.length}`; $('line').style.transform = `scaleX(${(at + 1) / S.length})`; $('prev').disabled = !at; $('next').disabled = at === S.length - 1;
  if (!keep) history.replaceState(history.state, '', '#' + S[at].id);
}
// phones: every screen arrives as you reach it
let eye;
function mode() {
  document.body.classList.toggle('deck', wide.matches); eye?.disconnect();
  if (wide.matches) { scrollTo(0, 0); show(at, true); }
  else { S.forEach((s) => run(s, false)); eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target); load(S[S.indexOf(e.target) + 1]); } if (e.isIntersecting !== e.target.classList.contains('on')) run(e.target, e.isIntersecting); }), { threshold: .04 }); S.forEach((s) => eye.observe(s)); if (at) S[at].scrollIntoView(); }
  fit();
}
wide.addEventListener('change', mode); mode();
addEventListener('load', () => setTimeout(() => wide.matches && S.forEach(load), 1200));   // the rest arrives while you talk
const open = () => document.querySelector('dialog[open]');
$('next').onclick = () => show(at + 1); $('prev').onclick = () => show(at - 1);
$('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
if (!document.documentElement.requestFullscreen) $('full').hidden = true;
addEventListener('keydown', (e) => {
  if (!wide.matches || open() || e.metaKey || e.ctrlKey || e.altKey) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('a, button')) return;
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, Enter: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Home: -99, End: 99 }[e.key];
  if (d) { e.preventDefault(); show(at + d); } else if (e.key === 'f') $('full').click();
});
let last = 0;
addEventListener('wheel', (e) => { if (!wide.matches || open() || e.ctrlKey) return; const n = Date.now(), quiet = n - last > 260; last = n; if (quiet && Math.abs(e.deltaY) > 6) show(at + Math.sign(e.deltaY)); }, { passive: true });
deck.addEventListener('click', (e) => {
  const v = e.target.closest('.vd');
  if (v) { const m = v.querySelector('video'), on = m.muted; deck.querySelectorAll('.vd').forEach((o) => { o.querySelector('video').muted = true; o.querySelector('span').textContent = 'Play with sound'; }); if (on) { m.muted = false; m.currentTime = 0; m.play(); v.querySelector('span').textContent = 'Mute'; } return; }
  if (wide.matches && !e.target.closest('a, button')) show(at + 1);
});
addEventListener('hashchange', () => { const i = S.findIndex((s) => '#' + s.id === location.hash); if (i >= 0 && wide.matches) show(i, true); });
document.fonts.ready.then(() => { fit(); document.documentElement.classList.add('ready'); });
