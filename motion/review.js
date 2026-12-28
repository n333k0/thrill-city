// Approve, reject or comment on a film, on the card. Answers stay in this browser (localStorage) and leave it as text: "Copy my answers".
// review(card, film) wires one card; tools() wires the bar with the filter and the copy button.
const KEY = 'tc-films-review'; let mem = {};
try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} count(); };
const $ = (id) => document.getElementById(id), films = new Map(), get = (id) => mem[id] || {};
const set = (id, v) => { mem[id] = { ...get(id), ...v }; if (!mem[id].state && !mem[id].note) delete mem[id]; save(); };
export const controls = (f) => `<div class="f-say" role="group" aria-label="Your answer"><button class="p-btn" type="button" data-say="yes" aria-pressed="false">Approve</button><button class="p-btn" type="button" data-say="no" aria-pressed="false">Reject</button><button class="p-btn" type="button" data-say="note" aria-expanded="false">Comment</button></div>
  <div class="f-note" hidden><label for="n-${f.id}">Your comment</label><textarea id="n-${f.id}" rows="3" placeholder="What to keep, what to change"></textarea><button class="p-btn" type="button" data-say="time">Add this second</button></div>`;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function paint(card, id) {
  const { state, note } = get(id), b = (k) => card.querySelector(`[data-say=${k}]`);
  b('yes').setAttribute('aria-pressed', state === 'yes'); b('yes').textContent = state === 'yes' ? 'Approved' : 'Approve';
  b('no').setAttribute('aria-pressed', state === 'no'); b('no').textContent = state === 'no' ? 'Rejected' : 'Reject';
  b('note').classList.toggle('has', !!note); card.dataset.state = state || ''; card.dataset.note = note ? 1 : '';
}
export function review(card, f) {
  films.set(f.id, f); const box = card.querySelector('.f-note'), t = box.querySelector('textarea'), v = card.querySelector('video'); t.value = get(f.id).note || ''; paint(card, f.id);
  if (t.value) { box.hidden = false; card.querySelector('[data-say=note]').setAttribute('aria-expanded', true); }
  card.addEventListener('click', (e) => {
    const k = e.target.closest('[data-say]')?.dataset.say; if (!k) return;
    if (k === 'note') { box.hidden = !box.hidden; e.target.setAttribute('aria-expanded', !box.hidden); if (!box.hidden) t.focus(); return; }
    if (k === 'time') { if (v) v.pause(); t.value = `${t.value}${t.value && !/\s$/.test(t.value) ? '\n' : ''}${clock(v?.currentTime || 0)} `; set(f.id, { note: t.value.trim() }); t.focus(); }
    else set(f.id, { state: get(f.id).state === k ? '' : k });
    paint(card, f.id);
  });
  t.addEventListener('input', () => { set(f.id, { note: t.value.trim() }); paint(card, f.id); });
}
const T = { all: () => true, open: (c) => !c.dataset.state, yes: (c) => c.dataset.state === 'yes', no: (c) => c.dataset.state === 'no', note: (c) => c.dataset.note };
function count() {
  const l = [...films.keys()].map(get), n = { all: films.size, open: l.filter((x) => !x.state).length, yes: l.filter((x) => x.state === 'yes').length, no: l.filter((x) => x.state === 'no').length, note: l.filter((x) => x.note).length };
  document.querySelectorAll('[data-show] i').forEach((i) => (i.textContent = n[i.parentNode.dataset.show]));
}
export function tools() {
  count();
  document.querySelectorAll('[data-show]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-show]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); const k = b.dataset.show; let any = 0;
    document.querySelectorAll('#grid .p-sec').forEach((s) => { const c = [...s.querySelectorAll('.f-card')]; let on = 0; c.forEach((x) => { const y = !!T[k](x); x.hidden = !y; on += y; }); s.hidden = k !== 'all' && !on; any += on; });
    $('none').hidden = !!any;
  }));
  $('copy').addEventListener('click', async (e) => {
    const b = e.currentTarget, L = (s) => [...films.values()].filter((f) => get(f.id).state === s).map((f) => f.name), notes = [...films.values()].filter((f) => get(f.id).note);
    const say = (t) => { b.textContent = t; setTimeout(() => (b.textContent = 'Copy my answers'), 2400); };
    if (!L('yes').length && !L('no').length && !notes.length) return say('No answers yet');
    const text = ['THRILL CITY FILMS, MY ANSWERS', '', L('yes').length && `Approved: ${L('yes').join(', ')}`, L('no').length && `Rejected: ${L('no').join(', ')}`, notes.length && `\nComments\n${notes.map((f) => `${f.name}: ${get(f.id).note.replace(/\n+/g, ' / ')}`).join('\n')}`].filter((x) => x === '' || x).join('\n');
    try { await navigator.clipboard.writeText(text); say('Copied'); } catch { prompt('Copy your answers', text); }
  });
}
