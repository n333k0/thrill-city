// Headline fit (owner, 2026-12-25): a centred headline fills the width it is given. It is measured and set, never left at a guessed size.
// brand/nav.js loads this on every page. It reaches every centred h1.t-poster, the 3D lab titles, and anything marked data-fit.
//   data-fit="92,60"  share of the window's width the longest line takes: phones, desktop
//   data-fit-h="22,30" the tallest the letters may be (font size as a share of the window's height): phones, desktop
//   data-fit="off"    leave this one alone
// On a page with a line of copy under the title, the title is never narrower than that copy.
const RULES = [['.cap h1', [90, 62], [20, 26]], ['h1.t-poster', [90, 80], [24, 30]], ['[data-fit]', [90, 80], [24, 30]]];
const pair = (s, d) => s ? s.split(',').map(Number) : d;
export function fit() {
  const phone = innerWidth <= 760, k = phone ? 0 : 1, done = new Set();
  for (const [sel, w, h] of RULES) document.querySelectorAll(sel).forEach((el) => {
    if (done.has(el) || el.dataset.fit === 'off' || !el.offsetWidth) return; done.add(el);
    if (getComputedStyle(el).textAlign !== 'center') { el.style.removeProperty('font-size'); return; }
    const W = pair(el.dataset.fit, w)[k] / 100 * innerWidth, H = pair(el.dataset.fitH, h)[k] / 100 * innerHeight;
    // lines as written: a <br> is a line, and so is a title the phone breaks in two when one line would come out small
    const cs = getComputedStyle(el), cv = fit.cv ||= document.createElement('canvas').getContext('2d'); cv.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
    const txt = (s) => cs.textTransform === 'uppercase' ? s.toUpperCase() : s, wide = (l) => cv.measureText(txt(l)).width / 100;
    const lines = el.innerText.split('\n').map((s) => s.trim()).filter(Boolean); if (!lines.length) return;
    let ls = lines; const words = lines.length === 1 ? lines[0].split(/\s+/) : [];
    const one = Math.min(W / Math.max(...lines.map(wide)), H);
    if (words.length > 1 && cs.whiteSpace !== 'nowrap') {                                      // the best break in two, if it makes the title clearly bigger
      const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]).sort((a, b) => Math.max(...a.map(wide)) - Math.max(...b.map(wide)));
      const two = Math.min(W / Math.max(...cuts[0].map(wide)), H * .72); if (two > one * 1.5) ls = cuts[0];
    }
    const fs = Math.min(W / Math.max(...ls.map(wide)), ls.length > 1 ? Math.max(H * .72, one) : H);
    el.style.fontSize = fs.toFixed(1) + 'px';
  });
}
let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 80); });
document.fonts.load('400 40px Anton').then(fit); document.fonts.ready.then(fit);
