// Draws the Websites and Selling tickets pages from items.js: <main id="g" data-g="sites">. Every card says what the piece is and what it does.
// Selling tickets has its own covers (sale, below): campaign pictures with the real page on a phone. Phone shots live in ../tickets/m/, 390 by 844.
import { GROUPS } from './items.js?r=40';
const m = document.getElementById('g'), g = GROUPS.find((x) => x.id === m.dataset.g), up = (h) => '../' + h;
const card = (i, big) => `<article class="gc${big ? ' big' : ''}"><a class="gp" href="${up(i.h)}" tabindex="-1" aria-hidden="true"><img loading="${big ? 'eager' : 'lazy'}" src="${up(i.t || `home/shots/${i.id}.jpg`)}" width="960" height="600" alt=""></a>
  <div class="gt">${i.tag ? `<span class="gtag">${i.tag}</span>` : ''}<h3 class="t-poster"><a href="${up(i.h)}">${i.name}</a></h3><p>${i.line}</p><p class="gj"><b>What it does</b>${i.job}</p>
  <div class="gb"><a class="p-btn${big ? ' solid' : ''}" href="${up(i.h)}">Open</a>${(i.sub || []).map(([n, h]) => `<a class="p-btn" href="${up(h)}">${n}</a>`).join('')}</div></div></article>`;
const head = ([, name, line], k) => `<header class="p-h"><span class="p-n" aria-hidden="true">${k + 1}</span><div><h2 class="t-wide">${name}</h2><p>${line}</p></div></header>`;
const plain = (sec, k) => { const l = g.items.filter((i) => i.sec === sec[0]), big = l.length === 1;
  return `<section class="p-sec" id="${sec[0]}">${head(sec, k)}<div class="gg n${Math.min(l.length, 3)}${l.length % 3 === 1 && l.length > 1 ? ' four' : ''}">${l.map((i) => card(i, big)).join('')}</div></section>`; };

// ---------- Selling tickets ----------
const pic = (n, big) => up(`pictures/all/${big ? `${n}.jpg` : `t/${n}.webp`}`);
const phone = (n, h, name) => `<a class="ph" href="${up(h)}"${name ? ` aria-label="${name}"` : ' tabindex="-1" aria-hidden="true"'}><img loading="lazy" src="${up(`tickets/m/${n}.webp`)}" width="468" height="1013" alt=""></a>`;
// the picture behind each phone, where to crop it, and the side the phone stands on
const COVER = { presale: ['run', '60% 40%', 'l'], enter: ['horse', '50% 22%', 'r'], midway: ['half-ticket', '0% 45%', 'r'], 'front-row': ['r1-friends', '0% 60%', 'r'], v8: ['stamp', '35% 40%', 'r'], invite: ['moth', '50% 40%'], map: ['r1-aerial', '50% 60%'], emails: ['headphones', '50% 40%'], bio: ['red-boots', '50% 50%'] };
const words = (i) => `${i.tag ? `<span class="gtag">${i.tag}</span>` : ''}<h3 class="t-poster"><a href="${up(i.h)}">${i.name.replace(/\S+-\S+/, '<span class="nb">$&</span>')}</a></h3><p>${i.line}</p><p class="gj"><b>What it does</b>${i.job}</p>`;
const btns = (i, solid) => `<div class="gb"><a class="p-btn${solid ? ' solid' : ''}" href="${up(i.h)}">Open</a>${(i.sub || []).map(([n, h]) => `<a class="p-btn" href="${up(h)}">${n}</a>`).join('')}</div>`;
const cover = (i) => { const [p, at, side = 'c'] = COVER[i.id]; return `<article class="gc pc ${side}"><div class="pp"><img class="bg" loading="lazy" src="${pic(p)}" alt="" style="object-position:${at}">${phone(i.id, i.h)}</div><div class="gt">${words(i)}${btns(i)}</div></article>`; };
// the eight moments, each with the picture its own page opens with
const DAY = { presale: 'gate', lineup: 'dk-loop', live: 'sky', '24h': 'p-lights', tier: 'hero', sale: 'wisteria', last: 'p-red', out: 'lilac' };
const SHOW = { 'signup/?v=collage': 'su-collage', 'signup/?v=bloom': 'su-bloom', 'signup/?v=line': 'su-line', 'signup/?v=booth': 'su-booth' };
const draw = {
  'l-all': (i) => `<article class="sf"><img class="bg" src="${pic('big-aerial', 1)}" alt=""><div class="sw">${words(i)}${btns(i, 1)}</div></article>`,
  'l-presale': (i) => { const d = [i.sub[0], ['Presale sign-up', i.h], ...i.sub.slice(1)];
    return `<article class="sd"><div class="sw">${words(i)}</div><div class="days">${d.map(([n, h]) => `<a href="${up(h)}"><img loading="lazy" src="${pic(DAY[h.split('p=')[1]])}" alt=""><span class="t-poster">${n}</span></a>`).join('')}</div></article>`; },
  signups: (i) => `<article class="sf two"><img class="bg" loading="lazy" src="${pic('tnt-tents', 1)}" alt=""><div class="sw">${words(i)}${btns(i, 1)}</div><div class="phs">${i.sub.filter(([, h]) => SHOW[h]).map(([n, h]) => phone(SHOW[h], h, n)).join('')}</div></article>`,
};
const sale = (sec, k) => { const l = g.items.filter((i) => i.sec === sec[0]), wide = l.filter((i) => draw[i.id]), rest = l.filter((i) => !draw[i.id]);
  return `<section class="p-sec" id="${sec[0]}">${head(sec, k)}${wide.map((i) => draw[i.id](i)).join('')}${rest.length ? `<div class="gp${rest.length}">${rest.map(cover).join('')}</div>` : ''}</section>`; };
m.innerHTML = g.secs.map(g.id === 'sale' ? sale : plain).join('');
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
