// The run-through: the campaign in seventeen screens, for presenting. It is a way through pieces that live in the sections, never a place for new ones.
// Wide screens: one screen at a time (arrows, space, a clicker, a click on the background). Phones: the same screens, one under the other.
// Change the story here: SLIDES is the order, the words and the pieces.
import { LONG, PROMOS, NIGHT, tile } from '../home/films.js?r=4';
import { NEEDS } from '../home/items.js?r=24';
import { LOOKS } from '../campaign/looks/looks.js?r=4';
import { PIECES } from '../campaign/looks/pieces.js?r=7';
import { THRILLS, BY } from '../campaign/looks/codes.js?r=1';
import { pattern } from '../campaign/looks/shape.js?r=1';
import { ACCOUNTS } from '../social/feed/accounts.js?r=3';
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
const FEED = ACCOUNTS[0], S9 = (p) => '../social/' + p;
const profile = `<div class="ph"><div class="ph-in"><div class="pf-t"><span>thrillcity</span></div><div class="pf-h"><i class="av"></i><dl><div><dt>${FEED.posts.length}</dt><dd>posts</dd></div><div><dt>–</dt><dd>followers</dd></div><div><dt>–</dt><dd>following</dd></div></dl></div><div class="pf-b"><b>Thrill City</b>${FEED.bio}<br>Los Angeles, 21 and over</div><div class="pf-g">${FEED.posts.slice(-15, -3).map((p) => im(S9(p[2][1]), p[1])).join('')}</div></div></div>`;
const film = (id, name, src = `../motion/out/${id}.mp4`, poster = `../motion/out/${id}.jpg`) => `<button class="vd" type="button" aria-label="${name}: sound on or off"><video muted loop playsinline preload="none" data-src="${src}" data-poster="${poster}" width="1080" height="1920"></video><span>Play with sound</span></button>`;
const cap = (t, l, c) => `<p class="cp"><b${c ? ` style="color:${c}"` : ''}>${t}</b>${l || ''}</p>`;
const go = (...b) => `<div class="p-row rs">${b.map(([t, h]) => `<a class="p-btn" href="${h}">${t}</a>`).join('')}</div>`;
const LK = [['pat', 'pat-lit-drop'], ['beam', 'beam-open'], ['toy', 'toy-bears'], ['gat', 'gat-moon'], ['light', 'light-spin'], ['gls', 'gls-star']];
const PH = [['They tap', 'Every post opens a page made for that day.', 'page', 'launch/?p=presale'], ['They sign up', 'One email and one name.', 'signup', 'presale/'], ['They come back', 'An email on the day presale opens.', 'email', 'email/'], ['They bring someone', 'An invitation with a friend’s name on it.', 'invite', 'invite/']];

// id (the link to this screen), h headline, l the line under it, b the pieces, a buttons, H tallest headline (share of the height), c extra class, bg full picture
const SLIDES = [
  { id: 'start', c: 'scene', bg: 'cp-voltage', H: 24, h: 'Pick your thrill', l: 'The 2027 launch campaign, from the idea to the ticket.' },
  { id: 'awake', H: 17, h: 'When the world sleeps, the park awakens', l: 'Wide Awake, the first of the long films. All of Los Angeles is asleep. The beds are not.', b: `<div class="aw rs">${film('awake', 'Wide Awake', '../../thrill-city-films/awake4-h.mp4', '../motion/cover/awake4-h.jpg')}</div>` },
  { id: 'long', h: 'Three more ways in', l: 'More long films. Each one also has a short cut and a vertical one. Tap one to watch it with sound.', b: `<div class="row lg">${LONG.slice(1).map((f) => `<div class="rs">${tile(f, '../')}</div>`).join('')}</div>`, a: [['Open the films', '../motion/']] },
  { id: 'films', h: 'Films that stop the scroll', l: 'The party promos, and the 2025 film. Tap one to watch it with sound.', b: `<div class="row fi">${[...PROMOS.slice(0, 5), NIGHT].map((f) => `<div class="rs">${tile(f, '../')}</div>`).join('')}</div>`, a: [['Open the films', '../motion/#party']] },
  { id: 'feed', H: 14, h: 'Every post has a job', l: 'Dates, early bird, artists, films and questions, in the order they go out. <br>May 1 is a placeholder.', b: `<div class="row fe"><div class="rs">${profile}</div>${['save', 'early', 'how'].map((i) => `<a class="rs pc" href="../social/feed/out/${i}-night.jpg" data-view="../social/feed/out/${i}-night.jpg" data-w="Post" data-t="${{ save: 'Save the date', early: 'Early bird', how: 'How presale works' }[i]}">${im(`../social/feed/out/${i}-night.jpg`, i)}</a>`).join('')}</div>`, a: [['Open the feeds', '../social/feeds.html']] },
  { id: 'artists', H: 18, h: 'A flyer for every artist', l: 'One layout, so a new name is ready in minutes. <br>The names and faces here are placeholders.', b: `<div class="row ar">${['act-sola-top', 'act-mira-top', 'act-circuit-top', 'act-fever-top'].map((i) => { const f = `../posters/out/${i}-anton-feed.jpg`; return `<a class="rs pc" href="${f}" data-view="${f}" data-w="Artist flyer" data-t="Artist flyer">${im(f, 'Artist flyer')}</a>`; }).join('')}</div>`, a: [['Make one', '../posters/studio.html']] },
  { id: 'countdown', h: 'Seven days to presale', H: 22, l: 'One picture and one number a day, then the link.', b: `<div class="cd">${['01-7days', '02-6days', '03-5days', '04-4days', '05-3days', '06-2days', '07-1day', '08-open'].map((n, i) => { const f = `../social/out/s1-count-${n}.jpg`, t = i < 7 ? `${7 - i} to go` : 'It is open'; return `<a class="rs" href="${f}" data-view="${f}" data-w="Countdown Story" data-t="${t}">${im(f, t, 9, 16)}</a>`; }).join('')}</div>` },
  { id: 'ads', h: 'Every place an ad can run', l: 'Billboard, bus shelter, link ad and web banners, each drawn at its own size.', b: `<div class="ad-g"><a class="rs a1" ${zoom('mon-size-shelter', 'Bus shelter')}>${im(O + 'mon-size-shelter.jpg', 'Bus shelter', 2, 3)}</a><div class="a2"><a class="rs" ${zoom('mon-size-board', 'Billboard')}>${im(O + 'mon-size-board.jpg', 'Billboard', 24, 7)}</a><div><a class="rs a3" ${zoom('pat-size-land', 'Link ad')}>${im(O + 'pat-size-land.jpg', 'Link ad', 12, 6.28)}</a><a class="rs a4" ${zoom('mon-size-mpu', 'Web banner')}>${im(O + 'mon-size-mpu.jpg', 'Web banner', 6, 5)}</a></div></div><a class="rs a5" ${zoom('mon-size-sky', 'Web banner')}>${im(O + 'mon-size-sky.jpg', 'Tall web banner', 4, 15)}</a></div>` },
  { id: 'ticket', H: 17, h: 'From a tap to a ticket', l: 'What one person does, in four steps.', b: `<div class="row ti">${PH.map(([t, l, f, h], i) => `<a class="rs" href="../${h}"><span class="ph"><span class="ph-in">${im(`img/${f}.jpg`, t, 390, 844)}</span></span>${cap(`${i + 1}. ${t}`, l)}</a>`).join('')}</div>`, a: [['Open the whole sale', '../launch/all.html']] },
  { id: 'site', H: 17, h: 'The home of the night', l: 'You take the front seat, ride through four places, then see the 2025 film.', b: `<div class="si"><a class="rs dk" href="../in-the-loop/">${im('img/site.jpg', 'The event site on a laptop', 16, 10)}</a><a class="rs mb" href="../in-the-loop/"><span class="ph"><span class="ph-in">${im('img/site-phone.jpg', 'The event site on a phone', 390, 844)}</span></span></a></div>`, a: [['Open the site', '../in-the-loop/']] },
  { id: 'art', H: 17, h: 'Who lights the night', l: 'Four of the six artists we would talk to first. <br>The pictures are our sketches. Nobody is booked.', b: `<div class="row ar">${[['volume', 'Squidsoup'], ['arches', 'Liquid PXL'], ['poppy', 'FoldHaus'], ['neon', 'Olivia Steele']].map(([p, n]) => `<div class="rs"><a class="pc" href="${ALL}am-${p}.jpg" data-view="${ALL}am-${p}.jpg" data-w="Our sketch" data-t="${n}">${im(`${ALL}am-${p}.jpg`, `Our sketch for ${n}`)}</a>${cap(n)}</div>`).join('')}</div>`, a: [['See the art program', '../art/']] },
  { id: 'giants', h: 'Eight painted giants', H: 18, l: 'They say theme park, festival and night in one picture. Each one can be built as a stage or a photo spot.', b: `<div class="gi">${[['climb', 'loop', 'crash'], ['drop', 'loud', 'float', 'scream', 'spin']].map((r) => `<div>${r.map((t) => `<span class="rs">${im(`img/g-${t}.webp`, `The ${BY[t].word} giant`)}</span>`).join('')}</div>`).join('')}</div>` },
  { id: 'patterns', h: 'Every thrill has a pattern', l: 'One pattern, one icon and one set of colours each. A ride, a tent, a stage or a bar takes one of the eight.', b: `<div class="pt">${THRILLS.map((t) => `<figure class="rs"><div>${pattern(t.id, 4, 5, 3)}</div>${im(`${ALL}ico-${t.id}-cut.webp`, `The ${t.word} icon`)}<figcaption class="t-poster">${t.word}</figcaption></figure>`).join('')}</div>` },
  { id: 'park', c: 'scene', bg: 'tnt-tents', H: 20, h: 'Then it fills the park', l: 'The same eight patterns can mark the tents, the wristbands, the map and the street posters.' },
  { id: 'stages', h: 'One giant for every stage', l: 'Ready for lineup day. The names are placeholders until RASA confirms them.', b: `<div class="row">${[1, 2, 3].map((n) => `<div class="rs">${post(`mon-stage-${n}`, 'Lineup post')}</div>`).join('')}</div>` },
  { id: 'looks', h: 'Six looks for the other jobs', l: 'The painted giants lead. <br>These six keep the same type and logo.', b: `<div class="lo">${LK.map(([l, id]) => { const k = LOOKS.find((x) => x.id === l); return `<div class="rs">${post(id, k.name)}${cap(k.role, k.name)}</div>`; }).join('')}</div>`, a: [['Open the flyers', '../posters/?look=mon']] },
  { id: 'answers', H: 21, h: 'Six answers to go live', l: 'The campaign is built. These six come from RASA.', b: `<ol class="f-needs nd">${NEEDS.map(([t, l], i) => `<li class="rs"><b class="t-poster">${i + 1}</b><div><h3>${t}</h3><p>${l}</p></div></li>`).join('')}</ol>`, a: [['See everything', '../']] },
];
const deck = $('deck');
deck.innerHTML = SLIDES.map((s, i) => `<section class="sl ${s.c || ''}" id="${s.id}" aria-label="${i + 1} of ${SLIDES.length}">${s.bg ? `<img class="bg" data-src="${ALL}${s.bg}.jpg" alt="">` : ''}<div class="hd"><div class="mk"><h1 class="t-poster" data-fit="89,90" data-fit-h="20,${s.H || 16}">${s.h}</h1></div><p class="ln">${s.l}</p></div>${s.b || ''}${s.a ? go(...s.a) : ''}</section>`).join('');
const S = [...deck.children], wide = matchMedia('(min-width: 900px) and (min-height: 560px)');
S.forEach((s) => s.querySelectorAll('.rs').forEach((e, i) => e.style.setProperty('--i', i)));
const load = (s) => s && s.querySelectorAll('[data-src]').forEach((e) => { if (e.dataset.poster) { e.poster = e.dataset.poster; e.preload = 'auto'; } e.src = e.dataset.src; e.removeAttribute('data-src'); });
const run = (s, on) => { s.classList.toggle('on', on); s.querySelectorAll('video').forEach((v) => { if (on) v.play().catch(() => {}); else { v.pause(); v.muted = true; } }); if (!on) s.querySelectorAll('.vd span').forEach((x) => (x.textContent = 'Play with sound')); };
// a low window: the pieces get smaller until the title clears the logo and the last line clears the controls
function room() {
  fit(); const s = S[at]; if (!wide.matches || s.classList.contains('scene')) return; let k = 1; s.style.setProperty('--sq', 1);
  const cs = getComputedStyle(s), free = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), used = () => [...s.children].reduce((t, e) => t + e.offsetHeight, 0) + parseFloat(cs.rowGap) * (s.children.length - 1);
  while (used() > free && k > .5) s.style.setProperty('--sq', k = +(k - .03).toFixed(2));
}
addEventListener('resize', () => setTimeout(room, 120));
let at = Math.max(0, S.findIndex((s) => '#' + s.id === location.hash));
function show(i, keep) {
  at = Math.max(0, Math.min(S.length - 1, i)); load(S[at]); S.forEach((s, k) => { if ((k === at) !== s.classList.contains('on')) run(s, k === at); }); room();   // a screen can only be measured once it is on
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
  if (v) { const m = v.querySelector('video'), on = m.muted; deck.querySelectorAll('.vd').forEach((o) => { o.querySelector('video').muted = true; o.querySelector('span').textContent = 'Play with sound'; }); if (on) { m.muted = false; m.currentTime = 0; m.play().catch(() => {}); v.querySelector('span').textContent = 'Mute'; } return; }
  if (wide.matches && !e.target.closest('a, button')) show(at + 1);
});
addEventListener('hashchange', () => { const i = S.findIndex((s) => '#' + s.id === location.hash); if (i >= 0 && wide.matches) show(i, true); });
document.fonts.ready.then(() => { room(); document.documentElement.classList.add('ready'); });
