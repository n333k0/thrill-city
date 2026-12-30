// The ticket: a yellow stub next to the ride. The wheel is the throttle: spin it and the train moves. Sign up and the stub tears off,
// the ride takes the whole screen, and you get a souvenir printed with your own frame of the ride. Nothing is sent or saved.
import { soundtrack } from '../../in-the-loop/src/audio.js';
import { $, all, body, clamp, fitAll, phone, q, reduce, ride, start } from './kit.js';
export function ticket() {
  const camera = ride(3, { fx: '#ffd21f', rim: '#8fa8ff', haze: '#16245e', sun: '#fff2cf' }), sound = soundtrack($('#snd'));
  const A = .1, B = .93, TURN = .06, DROPS = [.3265, .5265, .6965, .93], wheel = $('#wheel'), dim = $('.dim'), fixed = q.has('t') ? +q.get('t') : null;
  let pos = A, vel = 0, hold = null, go = null, stop = reduce, snap = false, cut = 0; const PI2 = Math.PI * 2;

  // ---------- the wheel ----------
  const angle = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  wheel.onpointerdown = (e) => { wheel.setPointerCapture(e.pointerId); hold = angle(e); go = null; vel = 0; wheel.classList.add('on'); };
  wheel.onpointermove = (e) => { if (hold == null) return; const a = angle(e); let d = a - hold; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; hold = a; const m = d / PI2 * TURN; pos = clamp(pos + m, A, B); vel = vel * .6 + m * 60 * .4; };
  wheel.onlostpointercapture = () => { hold = null; wheel.classList.remove('on'); vel = clamp(vel, -.12, .16); };
  wheel.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); if (reduce) pos = clamp(pos + d * .02, A, B); else vel = clamp(vel + d * .05, -.12, .16); };
  const drop = () => { const to = DROPS.find((d) => d > pos + .04); if (!to) { back(); return; } if (reduce) { pos = to; return; } go = { a: pos, b: to, t: 0, len: 1.4 + (to - pos) * 7 }; vel = 0; };
  const back = () => { cut = reduce ? 0 : 1; go = null; vel = 0; if (reduce) pos = A; };      // the end of the track: lights down, first car again
  $('#start').onclick = drop;
  const pause = $('#pause'), say = () => { pause.textContent = stop ? 'Play motion' : 'Pause motion'; }; pause.onclick = () => { stop = !stop; go = null; vel = 0; say(); }; say();

  // ---------- the stub tears off ----------
  const cv = $('#stub'), g = cv.getContext('2d'), shot = document.createElement('canvas'), seat = $('#seat'), guest = $('#guest'); shot.width = 1080; shot.height = 810;
  for (let z = 1; z <= 22; z++) seat.add(new Option(String(z).padStart(2, '0')));
  const cover = (x, im, w, h, W, H) => { const s = Math.max(W / w, H / h); x.drawImage(im, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s); };
  function take() { const x = shot.getContext('2d'), im = body.classList.contains('flat') ? $('.still') : $('#sky img'), t = $('#track'); x.fillStyle = '#07060d'; x.fillRect(0, 0, 1080, 810); x.filter = 'brightness(.8)'; cover(x, im, im.naturalWidth || 16, im.naturalHeight || 9, 1080, 810); x.filter = 'none'; if (!body.classList.contains('flat')) cover(x, t, t.width, t.height, 1080, 810); print(); }
  function print() {
    const ink = '#07060d', sun = '#ffe335', L = $('#logo');
    g.fillStyle = ink; g.fillRect(0, 0, 1080, 1350); g.drawImage(shot, 0, 0); g.fillStyle = sun; g.fillRect(0, 810, 1080, 540);
    if (L.complete) g.drawImage(L, 395, 44, 290, 290 * 391 / 480);
    const line = (s, x, y, max, big, col, face = 'Anton', w = 400) => { let z = big; g.textAlign = 'center'; g.fillStyle = col; do { g.font = `${w} ${z}px ${face}`; z -= 2; } while (g.measureText(s).width > max && z > 12); g.fillText(s, x, y); };
    line('LOS ANGELES', 540, 772, 960, 250, '#fff4e2');
    g.fillStyle = ink; for (let x = 54; x < 1060; x += 36) { g.beginPath(); g.arc(x, 810, 7, 0, 7); g.fill(); } for (const x of [0, 1080]) { g.beginPath(); g.arc(x, 810, 40, 0, 7); g.fill(); }
    line('Passenger', 400, 904, 600, 30, ink, 'Archivo', 700); line('Seat', 895, 904, 200, 30, ink, 'Archivo', 700);
    line((guest.value.trim() || 'Thrill seeker').toUpperCase(), 400, 1106, 690, 190, ink); line(seat.value, 895, 1106, 220, 190, ink);
    let k = 7; for (let x = 54; x < 1026;) { k = (k * 73 + 31) % 97; const w = 3 + k % 4 * 4; g.fillRect(x, 1158, Math.min(w, 1026 - x), 92); x += w + 4 + k % 3 * 4; }
    line('Private proof · Souvenir only · No admission', 540, 1304, 960, 28, ink, 'Archivo', 600);
  }
  const status = $('#formstatus');
  const tear = () => { body.classList.add('torn'); $('.stub').inert = true; $('.gift').inert = false; scrollTo({ top: 0, behavior: 'auto' }); fitAll(); if (!reduce && !stop) drop(); snap = true; setTimeout(() => { snap = true; if (!phone) guest.focus({ preventScroll: true }); }, reduce ? 0 : 2600); };
  $('.gift').inert = true;
  $('#presale').onsubmit = (e) => { e.preventDefault(); $('#email').value = ''; status.textContent = 'Preview complete. No email sent. Presale is not live.'; $('#kicker').textContent = 'Preview complete. No email was sent.'; tear(); };
  $('#personalize').onclick = () => { $('#kicker').textContent = 'A souvenir with your own frame of the ride.'; tear(); };
  $('#back').onclick = () => { body.classList.remove('torn'); $('.stub').inert = false; $('.gift').inert = true; fitAll(); };
  $('#retake').onclick = () => { if (reduce) drop(); snap = true; if (!reduce) { drop(); setTimeout(() => { snap = true; }, 900); } };
  guest.oninput = print; seat.onchange = print;
  $('#download').onclick = () => { const a = document.createElement('a'); a.href = cv.toDataURL(); a.download = `Thrill-City-Souvenir-${seat.value}.png`; a.click(); };

  // ---------- the film ----------
  const film = $('#trailer'), video = $('#video'); $('#watch').onclick = () => { film.showModal(); video.play().catch(() => {}); }; film.onclose = () => video.pause(); $('#shut').onclick = () => film.close();

  start((dt) => {
    if (cut) { cut = cut > 0 ? cut + dt * 3 : cut; if (cut >= 2) { pos = A; cut = -1; } if (cut < 0) { cut += dt * 2; if (cut >= 0) cut = 0; } }
    if (go) { go.t += dt; const k = clamp(go.t / go.len), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; pos = go.a + (go.b - go.a) * e; if (k >= 1) go = null; }
    else if (hold == null && !stop) { vel += ((reduce ? 0 : .0045) - vel) * (1 - Math.exp(-dt * .9)); pos += vel * dt; if (pos < A) { pos = A; vel = 0; } if (pos >= B && !cut) back(); pos = Math.min(pos, B); }
    if (!film.open) sound(camera(fixed ?? pos, dt));
    if (snap && ($('#sky img').complete)) { snap = false; take(); }
    wheel.style.transform = `rotate(${((pos - A) / TURN * 360).toFixed(2)}deg)`; wheel.setAttribute('aria-valuenow', Math.round((pos - A) / (B - A) * 100));
    dim.style.opacity = cut > 0 ? Math.min(1, cut - 1 + .3) : cut < 0 ? Math.max(.3, -cut) : go ? 0 : .3;
  });
  window.__ride = { get pos() { return pos; }, set pos(v) { pos = v; }, tear };
}
