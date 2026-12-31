// The sale as a path: every moment, its live page in two frames, and the pieces that go out with it.
// Names and accents come from moments.js. Thumbnails (thumbs/) are small copies of the real files each card opens.
(() => {
  const { ORDER, M } = window.TC_SALE;
  const C = '../campaign/out/', F = '../../thrill-city-site-films/motion/out/', S = '../social/out/';
  const fe = (n) => [`${C}${n}-feed.jpg`, `${n}-feed`], st = (n) => [`${C}${n}-story.jpg`, `${n}-story`];
  // piece: [kind, name, link, thumbnail, note]
  const T = {
    lineup: { when: 'Weeks before tickets, while the names are still a secret.', job: 'Turns "who is playing?" into an email address.', set: [
      ['Post', 'Lineup drops soon', S + 'c4-stages-01.jpg', 'c4-stages-01'], ['Film', 'After dark', F + 'after-dark-story.mp4', 'after-dark-story'],
      ['Flyer', 'The lineup, on the day it drops', C + 'l-stg-feed-1day.jpg', 'l-stg-feed-1day'], ['Email', 'The lineup is here', '../email/03-lineup.html', 'lineup']] },
    presale: { when: 'From the first post until presale opens.', job: 'Builds the list that buys on day one.', set: [
      ['Flyer', 'Loop, no date', C + 'p-loop-feed-nodate.jpg', 'p-loop-feed-nodate'], ['Film', 'How to get in first', F + 'get-in-first-story.mp4', 'get-in-first-story'],
      ['Story', 'Countdown, seven days', S + 's1-count-01-7days.jpg', 's1-count-01-7days'], ['Email', 'You are on the list', '../email/01-on-the-list.html', 'hero-list']] },
    live: { when: 'The minute presale opens.', job: 'Sends the list to its tickets.', set: [
      ['Flyer', 'Presale is live', ...fe('x-live')], ['Film', 'Live now', F + 'm-live-story.mp4', 'm-live-story'],
      ['Story', 'Presale is open', S + 's1-count-08-open.jpg', 's1-count-08-open'], ['Email', 'Presale is open', '../email/02-presale-open.html', 'hero-open']] },
    '24h': { when: 'The last full day of presale.', job: 'Gives everyone who waited a reason to stop.', gap: 'No last-day email yet.', set: [
      ['Flyer', '24 hours left', ...fe('x-24')], ['Film', '24 hours left, Story size', F + 'm-24h-story.mp4', 'm-24h-story'], ['Story', '24 hours left', ...st('x-24')], ['Film', '24 hours left, feed size', F + 'm-24h-feed.mp4', 'm-24h-feed']] },
    tier: { when: 'The day tier 1 sells out, in presale or after it.', job: 'Shows the price moving, so the next tier sells itself.', gap: 'No tier email yet.', set: [
      ['Flyer', 'Tier 1 is gone', ...fe('o-tier')], ['Film', 'Tier 2 is open, Story size', F + 'm-tier-story.mp4', 'm-tier-story'], ['Story', 'Tier 1 is gone', ...st('o-tier')], ['Film', 'Tier 2 is open, feed size', F + 'm-tier-feed.mp4', 'm-tier-feed']] },
    sale: { when: 'General sale, for as long as it runs.', job: 'The page every post and ad points to from here on.', gap: 'No general sale email yet.', set: [
      ['Flyer', 'On sale now', ...fe('x-sale')], ['Film', 'On sale now, Story size', F + 'm-sale-story.mp4', 'm-sale-story'], ['Story', 'On sale now', ...st('x-sale')], ['Film', 'On sale now, feed size', F + 'm-sale-feed.mp4', 'm-sale-feed']] },
    last: { when: 'When the final release goes out.', job: 'Tells the maybes that this is it.', gap: 'No last tickets email yet.', set: [
      ['Flyer', 'Last tickets', ...fe('o-low')], ['Film', 'Last tickets, Story size', F + 'm-last-story.mp4', 'm-last-story'], ['Story', 'Last tickets', ...st('o-low')], ['Film', 'Last tickets, feed size', F + 'm-last-feed.mp4', 'm-last-feed']] },
    out: { when: 'From the last ticket sold until show night.', job: 'Keeps the demand: returned tickets find a buyer here.', gap: 'No waitlist email yet.', set: [
      ['Flyer', 'Sold out', ...fe('x-out')], ['Film', 'Sold out, Story size', F + 'm-out-story.mp4', 'm-out-story'], ['Story', 'Sold out', ...st('x-out')], ['Film', 'Sold out, feed size', F + 'm-out-feed.mp4', 'm-out-feed']] },
  };
  const $ = (id) => document.getElementById(id);
  $('jump').innerHTML = ORDER.map((k, i) => `<li style="--acc:var(${M[k].acc})"><a href="#${'m-' + k}"><b>${i + 1}</b>${M[k].name}</a></li>`).join('');
  $('line').innerHTML = ORDER.map((k, i) => {
    const m = M[k], t = T[k], url = `index.html?p=${k}`;
    const note = [t.gap || ''].filter(Boolean).join(' ');
    return `<section class="mo" id="m-${k}" style="--acc:var(${m.acc})" aria-labelledby="h-${k}">
      <div class="node" aria-hidden="true">${i + 1}</div>
      <div class="say">
        <h2 class="t-poster" id="h-${k}">${m.name.replace(' open', '')}</h2>
        <dl><dt>When we use it</dt><dd>${t.when}</dd><dt>What it does</dt><dd>${t.job}</dd></dl>
        <a class="open" href="${url}">Open the page</a>
      </div>
      <div class="frames">
        ${[[1440, 900, 'desktop'], [390, 844, 'phone']].map(([w, h, n]) => `<a class="fr" href="${url}" style="--w:${w};--h:${h}" aria-label="Open ${m.name}"><iframe data-src="${url}" title="${m.name}, ${n}" loading="lazy" tabindex="-1"></iframe></a>`).join('')}
      </div>
      <div class="set">
        <h3 class="t-wide">Goes out with it</h3>
        <ul>${t.set.map(([kind, name, href, th]) => `<li><a href="${href}"><span class="th"><span class="pic${kind === 'Film' ? ' film' : ''}"><img src="thumbs/${th}.jpg?r=4" alt="" loading="lazy" decoding="async"></span></span><b>${kind}</b><span class="nm">${name}</span></a></li>`).join('')}</ul>
        ${note ? `<p class="gap">${note}</p>` : ''}
      </div>
    </section>`; }).join('');

  const frames = [...document.querySelectorAll('.fr')];
  const size = () => frames.forEach((f) => f.style.setProperty('--s', (f.clientWidth / parseFloat(f.style.getPropertyValue('--w'))).toFixed(5)));
  size(); new ResizeObserver(size).observe($('line'));
  // each frame loads its page the first time it comes near the screen
  const load = (f) => { const i = f.querySelector('iframe'); if (!i.src) i.src = i.dataset.src; };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }), { rootMargin: '300px 0px' });
  frames.forEach((f) => io.observe(f));
  if (location.hash.length > 1) { const el = $(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  document.documentElement.classList.add('ready');
})();
