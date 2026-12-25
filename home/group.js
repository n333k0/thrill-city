// Draws the Websites and Selling tickets pages from items.js: <main id="g" data-g="sites">. Every card says what the piece is and what it does.
import { GROUPS } from './items.js?r=12';
const m = document.getElementById('g'), g = GROUPS.find((x) => x.id === m.dataset.g), up = (h) => '../' + h;
const card = (i, big) => `<article class="gc${big ? ' big' : ''}"><a class="gp" href="${up(i.h)}" tabindex="-1" aria-hidden="true"><img loading="${big ? 'eager' : 'lazy'}" src="${up(i.t || `home/shots/${i.id}.jpg`)}" width="960" height="600" alt=""></a>
  <div class="gt">${i.tag ? `<span class="gtag">${i.tag}</span>` : ''}<h3 class="t-poster"><a href="${up(i.h)}">${i.name}</a></h3><p>${i.line}</p><p class="gj"><b>What it does</b>${i.job}</p>
  <div class="gb"><a class="p-btn${big ? ' solid' : ''}" href="${up(i.h)}">Open</a>${(i.sub || []).map(([n, h]) => `<a class="p-btn" href="${up(h)}">${n}</a>`).join('')}</div></div></article>`;
m.innerHTML = g.secs.map(([id, name, line], k) => { const l = g.items.filter((i) => i.sec === id), big = l.length === 1;
  return `<section class="p-sec" id="${id}"><header class="p-h"><span class="p-n" aria-hidden="true">${k + 1}</span><div><h2 class="t-wide">${name}</h2><p>${line}</p></div></header><div class="gg n${Math.min(l.length, 3)}${l.length % 3 === 1 && l.length > 1 ? ' four' : ''}">${l.map((i) => card(i, big)).join('')}</div></section>`; }).join('');
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
