// The front page, drawn from items.js: the path of a ticket, the eight sections, what is still needed, and the list of links to copy.
import { GROUPS, PATH, NEEDS, LIVE } from './items.js?r=40';
import { play, BASE } from '../colour/engine.js?r=10';
import '../colour/ads.js?r=10';
import { WAYS } from '../colour/routes.js?r=14';
import '../brand/fit.js?r=1';
const $ = (id) => document.getElementById(id);
// the cover: the selected route, live, with its thirteen identities as moving thumbnails, and the maker
const draw = (host, S) => { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); host.append(c); return play(c, S); };
draw($('cover'), { comp: 'cover', words: ['Colour', 'Thrill'], seed: 3, follow: 1, size: 'screen', loop: 4, logo: 0 });
$('ways').innerHTML = WAYS.map((w) => `<a href="colour/${w.id}/"><span></span><b>${w.name}</b></a>`).join('') + '<a href="colour/studio.html"><span></span><b>The maker</b></a>';
new IntersectionObserver(([e]) => $('top').classList.toggle('away', !e.isIntersecting)).observe($('top'));
document.querySelectorAll('#ways span').forEach((e, i) => { const o = WAYS[i]?.open || { comp: 'quilt', words: [], seed: 31, dens: .35 }; draw(e, { ...o, words: o.words || [], names: (o.names || BASE.names).slice(0, 4), size: 'post', logo: 0, info: 0, t0: i * .7 }); });
$('steps').innerHTML = PATH.map(([t, l, h, n, p], i) => `<li><a href="${h}"><span class="f-ph"><img src="${p}" alt="" loading="lazy"></span><h3 class="t-poster"><i>${i + 1}</i>${t}</h3><p>${l}</p><b>${n}</b></a></li>`).join('');
$('doors').innerHTML = GROUPS.filter((g) => g.id !== 'colour').map((g) => `<a class="f-door" id="${g.id}" href="${g.h}"><span class="f-pics n${g.pics.length}">${g.pics.map((p) => `<img src="${p}" alt="" loading="lazy">`).join('')}</span><span class="f-txt"><h3 class="t-poster">${g.name}</h3><p>${g.line}</p><p class="f-job">${g.job}</p></span></a>`).join('');
$('list').innerHTML = NEEDS.map(([t, l], i) => `<li><b class="t-poster">${i + 1}</b><div><h3>${t}</h3><p>${l}</p></div></li>`).join('');
const text = ['THRILL CITY 2027 (internal preview, not published)', LIVE, '', ...GROUPS.flatMap((g) => [`${g.name}: ${LIVE}${g.h}`, ...g.items.filter((i) => i.h !== g.h).map((i) => `  ${i.name}: ${LIVE}${i.h}`), ''])].join('\n').trim();
$('copy').addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { prompt('Copy the links', text); } setTimeout(() => (b.textContent = 'Copy all links'), 2200); });
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
document.fonts.ready.then(() => document.documentElement.classList.add('ready'));
