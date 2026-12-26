// node posters/export.mjs [id ...] > jobs.json && node tools/batch.mjs jobs.json   (from thrill-city/, server: python3 -m http.server 8766 in the folder above)
// Condensed: post and Story. The other two faces: post only.
import { ALL, HAND } from './posters.js';
const only = process.argv.slice(2).filter((x) => !x.startsWith('--')), quick = process.argv.includes('--quick');
const jobs = ALL.filter((p) => !only.length || only.includes(p.id) || only.includes(p.set)).flatMap((p) => (quick ? [['anton', 'feed']] : [['anton', 'feed'], ['anton', 'story'], ['wide', 'feed'], ['serif', 'feed']])
  .map(([t, f]) => ({ url: `http://localhost:8766/thrill-city/posters/poster.html?i=${p.id}&f=${f}&t=${t}`, w: 1080, h: f === 'feed' ? 1350 : 1920, out: `posters/out/${p.id}-${t}-${f}.jpg`, wait: 60, q: 84 })));
const hand = HAND.map((p) => ({ url: `http://localhost:8766/thrill-city/posters/poster.html?i=${p.id}&f=feed`, w: 1080, h: 1350, out: `hand/feed/${p.id}.jpg`, wait: 60, q: 86 }));
console.log(JSON.stringify(process.argv.includes('--hand') ? hand : jobs));   // --hand: the Take my hand posts
