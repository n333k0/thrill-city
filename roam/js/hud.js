// The interface over the park: pins for every place, the card for the one you picked, filters, the radar and the joystick when you walk, the route on the ground.
import { THREE, H, U, clamp, lerp, emit } from './core.js?r=2';
import { NAV } from './nav.js?r=2';
import { ART, FOOD, ESS, COPY, TBC, RAN_2025 } from './data.js?r=2';

const tidy = (s) => { s = s.replace(/\s*\(colou?rs? \?\)/g, '').trim(); return s.charAt(0).toUpperCase() + s.slice(1) + (/[.!?]$/.test(s) ? '' : '.'); };
const ICON = {
  rides: '<path d="M2 15c3-9 5-11 7-11s3 4 5 4 3-2 4-2M4 15V9m5 6V5m5 10V9"/>', stages: '<path d="M3 16h14M5 16V7l5-3 5 3v9M8 16v-4h4v4"/>', art: '<path d="M10 3l2 4.4 4.8.6-3.5 3.3.9 4.7L10 13.7 5.8 16l.9-4.7L3.2 8l4.8-.6z"/>',
  food: '<path d="M6 3v6m-2-6v4a2 2 0 0 0 4 0V3M6 9v8m7-14c-2 1-2 6 0 7v7"/>', ess: '<path d="M10 4v12M4 10h12"/>', sound: '<path d="M3 8v4h3l4 3V5L6 8zM13 7.5a3.5 3.5 0 0 1 0 5M15 5.5a6.5 6.5 0 0 1 0 9"/>', mute: '<path d="M3 8v4h3l4 3V5L6 8zM13.5 8l4 4m0-4l-4 4"/>',
  info: '<path d="M10 9v5M10 6v.2"/><circle cx="10" cy="10" r="7.2"/>', plus: '<path d="M10 4v12M4 10h12"/>', minus: '<path d="M4 10h12"/>', turn: '<path d="M15.5 10a5.5 5.5 0 1 1-1.8-4.1M14 2.6v3.6h-3.6"/>', close: '<path d="M5 5l10 10M15 5L5 15"/>',
};
const svg = (k) => `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

export function build(W) {
  const ui = document.getElementById('ui'), coarse = W.q.touch, cam = W.cam, pl = W.mods.player, rides = W.mods.rides, stages = W.mods.stages?.list || [], marks = W.mods.landmarks?.list || [], spots = W.mods.props?.spots || {};
  document.documentElement.classList.toggle('touch', coarse);
  if (W.Q.has('bare')) ui.style.display = 'none';   // clean pictures and recordings
  // ----- every place, with its words (the same wording as the flat park map) -----
  const places = [];
  const add = (p) => { p.anchor = p.anchor || p.pos.clone().setY(p.pos.y + 7); places.push(p); return p; };
  const seen = new Set();
  for (const r of rides?.list || []) { if (seen.has(r.base)) continue; seen.add(r.base); const ran = RAN_2025.includes(r.base), rev = r.base === 'revolution';
    add({ id: r.base, layer: 'rides', kind: 'ride', name: rev ? 'The New Revolution' : r.name, hex: '#' + r.color.getHexString(), pos: (r.gate || r.station).clone(), anchor: r.top.clone().setY(r.top.y + 5), ride: r.id, prio: ran ? 80 : 45,
      tag: ran ? 'Ride · Ran in 2025' : 'Ride · ' + TBC, lines: [tidy(r.def.note) + (r.base === 'viper' ? ' 188 ft, seven inversions.' : ''), ran ? 'It ran after dark at Thrill City 2025. ' + TBC + '.' : 'It did not run at Thrill City 2025.'] }); }
  for (const l of marks) {
    if (l.id === 'gate') add({ id: 'gate', layer: 'ess', kind: 'gate', name: 'Entrance', hex: '#fff4e2', pos: l.pos.clone(), anchor: l.top.clone(), prio: 90, tag: 'Essentials · Main gate', lines: ['The main gate, at the north end of the park.', 'The 2025 night ran from 8 PM to 3 AM.'] });
    if (l.id === 'drop') add({ id: 'drop', layer: 'rides', kind: 'tower', name: 'Drop of Doom', hex: '#ff3b4f', pos: l.pos.clone(), anchor: l.top.clone().setY(l.top.y + 8), prio: 40, tag: 'Ride · ' + TBC, lines: ['Drop tower on the side of the Superman tower.', 'It did not run at Thrill City 2025.'] });
    if (l.id === 'skytower') add({ id: 'sky', layer: 'rides', kind: 'tower', name: 'Sky Tower', hex: '#cdb7ff', pos: l.pos.clone(), anchor: l.top.clone().setY(l.top.y + 26), prio: 60, tag: 'Landmark', lines: ['Observation tower on the summit, above Tatsu and Ninja.', 'A meeting point you can spot from most of the park.'] });
    if (l.id === 'carousel') add({ id: 'carousel', layer: 'rides', kind: 'ride', name: 'The Grand Carousel', hex: '#fff4e2', pos: l.pos.clone(), anchor: l.top.clone().setY(l.top.y + 3), prio: 70, tag: 'Ride · Ran in 2025', lines: ['The one ride on this map with no drop.', 'It ran at Thrill City 2025. ' + TBC + '.'] });
    if (l.id === 'wheel') add({ id: 'wheel', layer: 'rides', kind: 'tower', name: 'The wheel', hex: '#ff3f92', pos: l.pos.clone(), anchor: l.top.clone().setY(l.top.y + 5), prio: 65, tag: 'Concept · not part of the 2025 park', lines: ['A funfair wheel in neon, drawn for this concept.', 'It did not stand at Thrill City 2025.'] });
  }
  const WORLD = ['Neon Jungle, the teal one.', 'Gold Rush, the amber one.', 'The violet one.'];
  stages.forEach((s, i) => { const spot = s.label.split(' · ')[1]; add({ id: s.id, layer: 'stages', kind: 'stage', num: '0' + (i + 1), name: s.name, hex: s.hex, pos: (s.back || s.pos).clone(), face: s.front, anchor: s.top.clone(), prio: 100, tag: 'Stage · Lineup drops soon', lines: [s.name + ', lineup drops soon.', WORLD[i] + ' Concept spot at ' + spot + '; 2027 stage positions are to be confirmed.'] }); });
  for (const a of ART) if (spots[a.id]) add({ id: a.id, layer: 'art', kind: 'poi', name: a.name, hex: '#ff3f92', pos: spots[a.id].clone(), prio: 30, tag: COPY.art, lines: [a.what], ill: COPY.artIll });
  for (const f of FOOD) if (spots[f.id]) add({ id: f.id, layer: 'food', kind: 'poi', name: f.name, hex: '#ffb24a', pos: spots[f.id].clone(), prio: 20, tag: 'Food and bars', lines: [f.what], ill: COPY.ill });
  for (const e of ESS) if (spots[e.id]) add({ id: e.id, layer: 'ess', kind: 'poi', name: e.name, hex: '#cfe0ff', pos: spots[e.id].clone(), prio: 10, tag: 'Essentials', lines: [COPY.ess], ill: COPY.ill });
  const byId = Object.fromEntries(places.map((p) => [p.id, p]));
  const arts = places.filter((p) => p.layer === 'art'), found = new Set(); try { for (const k of (localStorage.getItem('tc-roam-art') || '').split(',')) if (byId[k]) found.add(k); } catch (e) { /* private mode */ }

  // ----- the page -----
  const LAYERS = [['rides', 'Rides'], ['stages', 'Stages'], ['art', 'Art'], ['food', 'Food and bars'], ['ess', 'Essentials']];
  ui.innerHTML = `
  <header class="top"><a class="logo" href="../" aria-label="Thrill City, front page"><img src="../brand/logo/thrill-city-480.webp" width="480" height="391" alt="Thrill City"></a><span class="tag">Internal preview</span><i class="grow"></i>
    <button class="ic" id="b-info" aria-label="About this map" aria-expanded="false">${svg('info')}</button><button class="ic" id="b-snd" aria-label="Sound" aria-pressed="false">${svg('mute')}</button><a class="cta" href="../presale/">Sign up for presale</a></header>
  <nav class="chips" aria-label="Show on the map">${LAYERS.map(([k, n]) => `<button data-k="${k}" aria-pressed="true">${svg(k)}<span>${n}</span></button>`).join('')}</nav>
  <p class="note" id="note" hidden>${COPY.note} Shops, trees and services are drawn for the concept.</p>
  <div id="pins"></div>
  <div class="zoom" id="zoom"><button class="ic" id="z-in" aria-label="Zoom in">${svg('plus')}</button><button class="ic" id="z-out" aria-label="Zoom out">${svg('minus')}</button><button class="ic" id="z-turn" aria-label="Turn the map">${svg('turn')}</button></div>
  <canvas id="radar" width="264" height="264" aria-hidden="true"></canvas>
  <aside id="card" hidden aria-live="polite"><button class="ic x" id="c-x" aria-label="Close">${svg('close')}</button><p class="k" id="c-tag"></p><h2 id="c-name"></h2><div id="c-lines"></div><p class="way" id="c-way" hidden></p><div class="acts" id="c-acts"></div></aside>
  <div class="bar" id="bar"><p class="hint" id="hint"></p><div class="row" id="bar-row"></div></div>
  <div id="joy" aria-hidden="true"><i></i></div>
  <p class="toast" id="toast" hidden></p>`;
  const $ = (s) => ui.querySelector(s), pinsEl = $('#pins'), card = $('#card'), bar = $('#bar-row'), hint = $('#hint'), radar = $('#radar'), joy = $('#joy'), toastEl = $('#toast');
  const on = new Set(LAYERS.map((l) => l[0])); let sel = null, way = null, dropAt = null, near = null;

  // ----- pins -----
  for (const p of places) { const b = document.createElement('button'); b.className = 'pin k-' + p.kind; b.style.setProperty('--c', p.hex); b.innerHTML = p.kind === 'stage' ? `<i>${p.num}</i><b>${p.name}</b>` : `<i></i><b>${p.name}</b>`; b.setAttribute('aria-label', p.name); b.addEventListener('click', (e) => { e.stopPropagation(); select(p, true); }); pinsEl.appendChild(b); p.el = b; p.s = { x: 0, y: 0, vis: false }; }
  for (const p of arts) if (found.has(p.id)) p.el.classList.add('got');
  const you = document.createElement('div'); you.className = 'you'; you.innerHTML = '<i></i><b>You</b>'; pinsEl.appendChild(you);
  const dropPin = document.createElement('button'); dropPin.className = 'droppin'; dropPin.innerHTML = '<b>Drop in here</b>'; dropPin.hidden = true; pinsEl.appendChild(dropPin); dropPin.addEventListener('click', (e) => { e.stopPropagation(); if (dropAt) { cam.dropIn(dropAt.x, dropAt.z); dropAt = null; dropPin.hidden = true; } });
  ui.querySelectorAll('.chips button').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.k, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); v ? on.add(k) : on.delete(k); if (sel && !on.has(sel.layer)) select(null); }));

  // ----- the card -----
  const btn = (label, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.addEventListener('click', fn); return b; };
  function select(p, fly) {
    sel = p; places.forEach((q) => q.el.classList.toggle('on', q === p)); dropAt = null; dropPin.hidden = true;
    const navPill = document.getElementById('tc-nav'); if (navPill) navPill.style.display = p && innerWidth < 760 ? 'none' : '';
    ui.dataset.card = p ? '1' : '0';
    if (!p) { card.hidden = true; return; }
    $('#c-tag').textContent = p.tag; $('#c-name').textContent = p.name; $('#c-lines').innerHTML = p.lines.map((l) => `<p>${l}</p>`).join('') + (p.ill ? `<p class="ill">${p.ill}</p>` : '');
    const acts = $('#c-acts'); acts.textContent = '';
    if (p.ride) acts.appendChild(btn('Ride it', 'pri', () => { cam.ride(p.ride); select(null); }));
    acts.appendChild(btn(cam.mode === 'walk' ? 'Jump here' : 'Drop in here', p.ride ? '' : 'pri', () => { cam.dropIn(p.pos.x, p.pos.z, p.face); select(null); }));
    acts.appendChild(btn(way === p ? 'Clear route' : 'Show the way', '', () => { setWay(way === p ? null : p); select(innerWidth < 760 && way ? null : p); }));
    wayText(); card.hidden = false; if (fly && cam.mode === 'map') cam.focus(p.pos.x, p.pos.z, Math.min(cam.goal.dist, p.kind === 'stage' ? 300 : 240));
  }
  $('#c-x').addEventListener('click', () => select(null));
  function wayText() { const w = $('#c-way'); if (way && sel === way && way.m) { w.hidden = false; w.textContent = `${Math.round(way.m / 10) * 10} m, about ${Math.max(1, Math.round(way.m / 75))} min on foot from ${cam.mode === 'walk' ? 'where you stand' : 'the entrance'}`; } else w.hidden = true; }

  // ----- the route on the ground -----
  const routeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime },
    vertexShader: 'attribute vec2 aU; varying vec2 vU; void main() { vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uTime; varying vec2 vU; void main() { float e = 1.0 - abs(vU.x); float ch = fract(vU.y * 0.16 - uTime * 0.9 + abs(vU.x) * 0.35); float a = smoothstep(0.0, 0.25, e) * (0.35 + 0.65 * smoothstep(0.55, 0.0, ch)); gl_FragColor = vec4(mix(vec3(1.0, 0.25, 0.57), vec3(0.18, 0.84, 0.9), 0.5 + 0.5 * sin(vU.y * 0.02 - uTime * 0.5)) * a * 1.5, 1.0); }' });
  const route = new THREE.Mesh(new THREE.BufferGeometry(), routeMat); route.frustumCulled = false; route.visible = false; route.renderOrder = 2; W.scene.add(emit(route)); let routePts = null, routeT = 0;
  function drawRoute() {
    if (!way) { route.visible = false; routePts = null; return; } const from = cam.mode === 'walk' ? pl.pos : byId.gate?.pos || pl.pos, r = NAV.route(from.x, from.z, way.pos.x, way.pos.z); const raw = [[from.x, from.z], ...r.pts, [way.pos.x, way.pos.z]]; way.m = r.metres + Math.hypot(raw[1][0] - from.x, raw[1][1] - from.z);
    const pts = []; for (let i = 1; i < raw.length; i++) { const a = raw[i - 1], b = raw[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k < n; k++) pts.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } pts.push(raw.at(-1)); routePts = pts;
    const pos = [], uu = [], idx = []; let d = 0; const w = cam.mode === 'walk' ? 0.9 : 2.6;
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if (i) d += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); for (const s of [-1, 1]) { const x = p[0] + nx * s * w, z = p[1] + nz * s * w; pos.push(x, H(x, z) + 0.22, z); uu.push(s, d); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    route.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(uu, 2)); g.setIndex(idx); route.geometry = g; route.visible = true; wayText();
  }
  // a column of light over the place you are heading for, so you can find it from anywhere in the park
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 150, 20, 1, true).translate(0, 75, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main() { vY = position.y; vec4 wp = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uTime; varying float vY; varying vec3 vN; varying vec3 vV; void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.5); float up = fract(vY * 0.03 - uTime * 0.5); gl_FragColor = vec4(mix(vec3(1.0, 0.25, 0.57), vec3(0.18, 0.84, 0.9), vY / 150.0) * e * exp(-vY * 0.022) * (0.55 + 0.45 * smoothstep(0.6, 0.0, up)) * 0.9, 1.0); }' }));
  beacon.visible = false; beacon.frustumCulled = false; beacon.renderOrder = 4; W.scene.add(beacon);
  function setWay(p) { way = p; drawRoute(); beacon.visible = !!p; if (p) beacon.position.set(p.pos.x, H(p.pos.x, p.pos.z), p.pos.z); if (p) toast(`${p.name}: ${Math.round(p.m / 10) * 10} m, about ${Math.max(1, Math.round(p.m / 75))} min`); }

  // ----- the bar at the bottom: what you can do now -----
  let toastT = 0; function toast(s) { toastEl.textContent = s; toastEl.hidden = false; toastEl.classList.add('in'); toastT = 2.6; }
  function setBar() {
    bar.textContent = ''; const m = cam.mode; ui.dataset.mode = m; document.body.dataset.mode = m;
    if (m === 'map') { bar.appendChild(btn('Drop in', 'pri big', () => { const p = sel || byId.gate; cam.dropIn(p.pos.x, p.pos.z, p.face); select(null); })); hint.textContent = coarse ? 'Drag to move, pinch to zoom and turn. Tap a place or the ground.' : 'Drag to move. Scroll to zoom. Right drag to turn. Click a place, or the ground.'; }
    if (m === 'walk') { bar.appendChild(btn('Map', '', () => cam.toMap())); const act = btn('', 'pri', () => { if (near?.ride) cam.ride(near.ride); }); act.id = 'act'; act.hidden = true; bar.appendChild(act); hint.textContent = coarse ? 'Stick to walk, push it all the way to run. Drag to look around.' : 'W A S D to walk, Shift to run. Drag to look around.'; }
    if (m === 'ride') { bar.appendChild(btn('Get off', 'pri', () => cam.offRide())); hint.textContent = 'Drag to look around.'; }
    if (way) drawRoute(); if (sel) select(sel);
  }
  cam.on(setBar); setBar();
  $('#b-info').addEventListener('click', (e) => { const n = $('#note'); n.hidden = !n.hidden; e.currentTarget.setAttribute('aria-expanded', !n.hidden); });
  $('#b-snd').addEventListener('click', (e) => { const a = W.mods.audio; if (!a) return; const v = a.toggle(); e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.innerHTML = svg(v ? 'sound' : 'mute'); });
  $('#z-in').addEventListener('click', () => cam.zoom(0.62)); $('#z-out').addEventListener('click', () => cam.zoom(1.6)); $('#z-turn').addEventListener('click', () => cam.turn(Math.PI / 4));

  // ----- joystick (touch) -----
  { let id = null, cx = 0, cy = 0; const knob = joy.firstElementChild, R = 44;
    const set = (x, y) => { const d = Math.hypot(x, y), k = d > R ? R / d : 1; x *= k; y *= k; knob.style.transform = `translate(${x}px, ${y}px)`; W.joy.x = x / R; W.joy.y = -y / R; };
    joy.addEventListener('pointerdown', (e) => { id = e.pointerId; joy.setPointerCapture(id); const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX - cx, e.clientY - cy); e.preventDefault(); });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e.clientX - cx, e.clientY - cy); });
    const end = (e) => { if (e.pointerId === id) { id = null; set(0, 0); } }; joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end); }

  // ----- radar -----
  const rx = radar.getContext('2d');
  function drawRadar() {
    const S = 264, c = S / 2, range = 190, k = c / range, yaw = cam.S.wy, cs = Math.cos(yaw), sn = Math.sin(yaw), px = pl.pos.x, pz = pl.pos.z;
    const T = (x, z) => { const dx = x - px, dz = z - pz; return [c + (dx * cs - dz * sn) * k, c + (dx * sn + dz * cs) * k]; };
    rx.clearRect(0, 0, S, S); rx.save(); rx.beginPath(); rx.arc(c, c, c - 2, 0, 7); rx.clip(); rx.fillStyle = 'rgba(10, 8, 20, 0.82)'; rx.fillRect(0, 0, S, S);
    rx.lineCap = 'round'; rx.strokeStyle = 'rgba(205, 183, 255, 0.34)'; rx.lineWidth = 7; rx.beginPath(); for (const [a, b] of NAV.edges) { const A = NAV.pts[a], B = NAV.pts[b]; if (Math.abs(A[0] - px) > range * 1.3 || Math.abs(A[1] - pz) > range * 1.3) continue; const p = T(A[0], A[1]), q = T(B[0], B[1]); rx.moveTo(p[0], p[1]); rx.lineTo(q[0], q[1]); } rx.stroke();
    if (routePts) { rx.strokeStyle = '#ff3f92'; rx.lineWidth = 5; rx.beginPath(); routePts.forEach((p, i) => { const q = T(p[0], p[1]); i ? rx.lineTo(q[0], q[1]) : rx.moveTo(q[0], q[1]); }); rx.stroke(); }
    for (const p of places) { if (!on.has(p.layer)) continue; let [x, y] = T(p.pos.x, p.pos.z); const d = Math.hypot(x - c, y - c), far = d > c - 12; if (far) { if (p.kind !== 'stage' && p !== way) continue; x = c + (x - c) / d * (c - 12); y = c + (y - c) / d * (c - 12); } rx.fillStyle = p.hex; rx.beginPath(); rx.arc(x, y, p.kind === 'stage' ? 9 : p === way ? 8 : 5, 0, 7); rx.fill(); }
    const rel = pl.yaw - yaw; rx.translate(c, c); rx.rotate(Math.PI - rel); rx.fillStyle = '#fff4e2'; rx.beginPath(); rx.moveTo(0, -13); rx.lineTo(9, 10); rx.lineTo(0, 5); rx.lineTo(-9, 10); rx.closePath(); rx.fill(); rx.restore();
    const n = [c - Math.sin(yaw) * (c - 14) * -1, c - Math.cos(yaw) * (c - 14)]; rx.fillStyle = '#fff4e2'; rx.font = '600 20px Montserrat, sans-serif'; rx.textAlign = 'center'; rx.textBaseline = 'middle'; rx.fillText('N', c + Math.sin(-yaw) * (c - 16) * -1, c - Math.cos(yaw) * (c - 16));
  }

  // ----- every frame: put the pins where their places are -----
  let frame = 0; const tmp = new THREE.Vector3(), ys = { x: 0, y: 0, vis: false }, ds = { x: 0, y: 0, vis: false };
  function update(dt, t) {
    frame++; const m = cam.mode, walk = m === 'walk', w = innerWidth, h = innerHeight, show = [];
    for (const p of places) { const s = cam.screen(p.anchor, p.s); const d = W.camera.position.distanceTo(p.anchor); p.d = d; p.ok = on.has(p.layer) && m !== 'ride' && s.vis && s.x > -60 && s.x < w + 60 && s.y > (w < 760 ? 150 : 128) && s.y < h - (w < 760 ? 200 : 60) && (!walk || d < (p.kind === 'poi' ? 240 : 650)); if (p.ok) show.push(p); }
    if (frame % 4 === 1) { // which names fit without sitting on each other
      show.sort((a, b) => (b === sel) - (a === sel) || b.prio - a.prio); const kept = [];
      for (const p of show) { const far = !walk && cam.cur.dist > (p.kind === 'poi' ? 420 : p.prio < 50 ? 900 : 1e9); const bw = 30 + p.name.length * 7.2, r = [p.s.x - bw / 2, p.s.y - 40, p.s.x + bw / 2, p.s.y + 4]; const hit = kept.some((k) => r[0] < k[2] && r[2] > k[0] && r[1] < k[3] && r[3] > k[1]); p.lbl = p === sel || (!far && !hit); p.dot = p === sel || !(far && p.kind === 'poi'); if (p.lbl) kept.push(r); }
    }
    for (const p of places) { const e = p.el; if (p.ok && p.dot !== false) { e.style.transform = `translate3d(${p.s.x.toFixed(1)}px, ${p.s.y.toFixed(1)}px, 0)`; if (!p.shown) { e.classList.add('in'); p.shown = true; } e.classList.toggle('lbl', !!p.lbl); } else if (p.shown) { e.classList.remove('in'); p.shown = false; } }
    if (m === 'map' && pl.pos && W.mods.player) { tmp.copy(pl.pos).setY(pl.pos.y + 3); cam.screen(tmp, ys); you.style.transform = `translate3d(${ys.x.toFixed(1)}px, ${ys.y.toFixed(1)}px, 0)`; you.classList.toggle('in', !!(ys.vis && W.dropped)); } else you.classList.remove('in');
    if (dropAt) { cam.screen(dropAt, ds); dropPin.style.transform = `translate3d(${ds.x.toFixed(1)}px, ${ds.y.toFixed(1)}px, 0)`; }
    if (walk) {
      if (frame % 3 === 0) drawRadar();
      if (frame % 20 === 0) { let best = null, bd = 1e9; for (const p of places) { const d = Math.hypot(p.pos.x - pl.pos.x, p.pos.z - pl.pos.z); if (d < bd) { bd = d; best = p; } } near = bd < 26 ? best : null; const act = ui.querySelector('#act'); if (act) { act.hidden = !(near && near.ride); if (near?.ride) act.textContent = 'Ride ' + near.name; }
        for (const p of arts) if (!found.has(p.id) && Math.hypot(p.pos.x - pl.pos.x, p.pos.z - pl.pos.z) < 17) { found.add(p.id); try { localStorage.setItem('tc-roam-art', [...found].join(',')); } catch (e) { /* private mode */ } toast(found.size === arts.length ? `All ${arts.length} art pieces found` : `Art found, ${found.size} of ${arts.length}: ${p.name}`); p.el.classList.add('got'); }
        if (way) { const d = Math.hypot(way.pos.x - pl.pos.x, way.pos.z - pl.pos.z); if (d < 14) { toast('You are at ' + way.name); setWay(null); if (sel) select(sel); } else if (t - routeT > 2.5) { routeT = t; drawRoute(); } } }
    }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) { toastEl.classList.remove('in'); } }
  }
  return {
    places, byId, select, update, toast,
    tap(cx, cy) { if (cam.mode === 'map') { const g = cam.pick(cx, cy); select(null); if (g && Math.hypot(g.x, g.z) < 900) { dropAt = g; dropPin.hidden = false; } } else if (cam.mode === 'walk') { const g = cam.pick(cx, cy); if (g && g.distanceTo(pl.pos) < 160) pl.walkTo(g.x, g.z); } },
    key(code) { if (code === 'KeyM') cam.mode === 'map' ? (() => { const p = sel || byId.gate; cam.dropIn(p.pos.x, p.pos.z); select(null); })() : cam.mode === 'walk' ? cam.toMap() : cam.offRide(); if (code === 'Escape') { if (cam.mode === 'ride') cam.offRide(); else select(null); } if ((code === 'Enter' || code === 'KeyF') && cam.mode === 'walk' && near?.ride) cam.ride(near.ride); },
  };
}
