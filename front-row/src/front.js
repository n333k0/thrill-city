// Front row: you are in the first car and the scroll drives it. Five stops, then an invitation for two. The bar on top changes with the ticket phase.
// Nothing is sent or saved here.
import { smooth } from '../../in-the-loop/src/ride.js';
import { soundtrack } from '../../in-the-loop/src/audio.js';
import { $, all, body, clamp, phone, q, reduce, ride, start } from './kit.js';
export function front() {
  const camera = ride(0, { fx: '#ff2f6d', rim: '#ff9ac4', haze: '#4a1d52', sun: '#ffe0ee' }), sound = soundtrack($('#snd'));
  const stops = all('.stop'), AT = [0, .29, .55, .78, 1], RIDE = [.1, .3265, .5265, .6965, .94]; let pos = 0, span = 1;
  const size = () => { span = body.offsetHeight - innerHeight; }; size(); addEventListener('resize', size); addEventListener('load', size);
  const along = (p) => { for (let i = 1; i < AT.length; i++) if (p <= AT[i]) { const k = (p - AT[i - 1]) / (AT[i] - AT[i - 1]); return RIDE[i - 1] + (RIDE[i] - RIDE[i - 1]) * (k * .35 + smooth(0, 1, k) * .65); } return RIDE.at(-1); };
  const near = (p) => AT.reduce((b, a, i) => (Math.abs(a - p) < Math.abs(AT[b] - p) ? i : b), 0);
  all('[data-next]').forEach((b, i) => { b.onclick = () => scrollTo({ top: AT[i + 1] * span, behavior: reduce ? 'auto' : 'smooth' }); });
  const fixed = q.has('t') ? +q.get('t') : null;
  if (!fixed) pos = clamp(scrollY / span);

  // ---------- the bar on top and its forms ----------
  const states = [['Los Angeles · Presale list', 'Sign up for presale'], ['Presale opens · Date & time TBD (PT)', 'Get a reminder'], ['General sale · Preview', 'View tickets'], ['Sold out · Preview', 'Join waitlist']];
  const sel = $('#phase'), box = $('#content'), dlg = $('dialog');
  sel.onchange = () => { const a = states[sel.selectedIndex]; $('#status').textContent = a[0]; all('.act').forEach((b) => { b.textContent = a[1]; }); }; sel.onchange();
  const open = () => { const i = sel.selectedIndex;
    box.innerHTML = i === 2 ? '<h2>Ticket options</h2><p>General admission · Price pending</p><p>Only verified inventory and all-in prices will appear here. Checkout is disabled in review.</p>'
      : `<h2>${states[i][1]}</h2><form><label>Email address<input type="email" required placeholder="you@example.com" autocomplete="off"></label><label class="ok"><input type="checkbox" required><span>Email me about Thrill City tickets.</span></label><button class="btn">Preview confirmation</button></form>`;
    if (i !== 2) $('form', box).onsubmit = (e) => { e.preventDefault(); box.innerHTML = `<h2>${['You’re in the loop.', 'Reminder set.', '', 'You’re on the waitlist.'][i]}</h2><p>Simulation only. Nothing was sent or saved. This does not reserve a ticket.</p>`; };
    dlg.showModal(); };
  all('.act').forEach((b) => { b.onclick = open; }); $('#shut').onclick = () => dlg.close(); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };

  start((dt) => {
    const goal = clamp(scrollY / span); pos = reduce ? AT[near(goal)] : pos + (goal - pos) * (1 - Math.exp(-dt * 9));   // motion off: one still per stop, no travel in between
    sound(camera(fixed ?? along(pos), dt));
    stops.forEach((n, i) => { const d = (pos - AT[i]) / .1, o = (i ? smooth(-1, -.5, d) : 1) * (i === 4 ? 1 : 1 - smooth(.45, .95, d)); n.style.opacity = o; n.style.visibility = o < .01 ? 'hidden' : 'visible'; n.inert = o < .5; n.style.transform = `translateY(calc(-50% + ${reduce ? 0 : -clamp(d, i ? -1 : 0, i === 4 ? 0 : 1) * 13}vh))`; });
    $('.dim').style.opacity = Math.max(...stops.map((n) => +n.style.opacity)) * .3; $('.prog i').style.transform = `scaleX(${pos})`;
  });
  window.__ride = { get pos() { return pos; }, phone };
}
