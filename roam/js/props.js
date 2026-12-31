// Everything that stands in the park between the rides: lamps, strings of bulbs, shops with lit windows, trees lit from below, bars, food trucks,
// services, the art pieces and the car park. Positions of shops and trees are made up (they follow the real paths); see data.js for the named places.
// API: W.mods.props.spots -> { id: Vector3 } where each named place stands.
import { THREE, H, lit, emit, rng, U, NIGHT_GLSL, inPark, boxAt, tint, merge, beam, clamp, lerp, fbm, toW } from './core.js?r=2';
import { NAV } from './nav.js?r=2';
import { ART, FOOD, ESS, GATE } from './data.js?r=2';

const SIGNS = ['MERCH', 'SNACKS', 'DRINKS', 'GAMES', 'PHOTO', 'ARCADE', 'TREATS', 'GIFTS', 'COFFEE', 'PIZZA', 'TACOS', 'BURGERS', 'ICE CREAM', 'LEMONADE', 'BAR', 'FIRST AID', 'LOCKERS', 'RESTROOMS', 'WATER', 'INFO'];

export function build(W) {
  const mob = W.q.mobile, R = rng(5), C = (h) => new THREE.Color(h); W.surf.snap();
  const solid = [], shine = [], glass = [], signs = [], bulbs = [], spots = {};
  const NEON = ['#ff3f92', '#2fd6e6', '#ffb24a', '#b56bff', '#d8263c', '#7dff9a'].map(C);

  // ----- what is already taken: low track, stages, anything built here -----
  const occ = new Set(), ck = (x, z) => (Math.floor(x / 6) + 400) * 1000 + Math.floor(z / 6) + 400;
  const mark = (x, z, r = 0) => { for (let a = -r; a <= r; a += 6) for (let b = -r; b <= r; b += 6) occ.add(ck(x + a, z + b)); };
  const taken = (x, z) => occ.has(ck(x, z));
  for (const r of W.mods.rides?.list || []) for (let d = 0; d < r.len; d += 5) { const f = r.F(d / r.len); if (f.P.y - H(f.P.x, f.P.z) < 16) mark(f.P.x, f.P.z, 6); }
  for (const s of W.mods.stages?.list || []) mark(s.front.x - s.dir.x * 8, s.front.z - s.dir.z * 8, 30);
  for (const l of W.mods.landmarks?.list || []) mark(l.top.x, l.top.z, 12);
  for (const k of W.keepOut || []) mark(k.x, k.z, k.r);
  const free = (x, z, w, d, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) { const px = x + a * w * c + b * d * s, pz = z - a * w * s + b * d * c; if (!inPark(px, pz, -12) || W.surf.hard(px, pz) || taken(px, pz)) return false; } return true; };

  // ----- words for the signs, drawn once in the headline face -----
  const atlas = document.createElement('canvas'); atlas.width = 1024; atlas.height = 2048; const ax = atlas.getContext('2d'); ax.font = '86px Anton, Impact, sans-serif'; ax.textBaseline = 'middle'; ax.fillStyle = '#fff';
  const rect = {}; SIGNS.forEach((wd, i) => { const y = i * 100 + 50, w = ax.measureText(wd).width; ax.fillText(wd, 8, y + 4); rect[wd] = [0, (y - 46) / 2048, (w + 16) / 1024, (y + 46) / 2048, (w + 16) / 92]; });
  const atex = new THREE.CanvasTexture(atlas); atex.anisotropy = 4;
  function sign(word, x, y, z, yaw, hgt, col) { const r = rect[word]; if (!r) return; const w = hgt * r[4], g = new THREE.PlaneGeometry(w, hgt); const uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, lerp(r[0], r[2], uv.getX(i)), 1 - lerp(r[1], r[3], 1 - uv.getY(i))); g.rotateY(yaw); g.translate(x, y, z); signs.push(tint(g, col)); return w; }
  // a lit shopfront: a pane of glass with a room behind it
  function pane(w, h, x, y, z, yaw, col, seed) { const g = new THREE.PlaneGeometry(w, h); g.rotateY(yaw); g.translate(x, y, z); const n = 4; g.setAttribute('aS', new THREE.Float32BufferAttribute(new Array(n).fill(0).flatMap(() => [w, h, seed]), 3)); glass.push(tint(g, col)); }
  function gable(w, d, h, x, y, z, yaw, col) {
    const A = [-w / 2, 0, d / 2], B = [w / 2, 0, d / 2], Cc = [w / 2, 0, -d / 2], D = [-w / 2, 0, -d / 2], E = [-w / 2, h, 0], F = [w / 2, h, 0];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, F, A, F, E, Cc, D, E, Cc, E, F, D, A, E, B, Cc, F].flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(36).fill(0), 2)); g.setIndex([...Array(18).keys()]); g.computeVertexNormals(); g.rotateY(yaw); g.translate(x, y, z); return tint(g, col);
  }
  const frame = (x, z, yaw) => (lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];

  // ----- lamps along every path -----
  const lamps = [];
  for (const [a, b] of NAV.edges) {
    const A = NAV.pts[a], B = NAV.pts[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 9) continue; const n = Math.max(1, Math.round(L / 24)), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, side = (lamps.length % 2 ? 1 : -1) * 5.6, x = A[0] + (B[0] - A[0]) * t - dz * side, z = A[1] + (B[1] - A[1]) * t + dx * side; if (!lamps.some((l) => Math.hypot(l[0] - x, l[1] - z) < 13)) lamps.push([x, z]); }
  }
  {
    const pole = new THREE.CylinderGeometry(0.07, 0.11, 5.2, 6); pole.translate(0, 2.6, 0); const poles = new THREE.InstancedMesh(pole, lit({ color: 0x15151c, rim: 0.6 }), lamps.length);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshBasicMaterial({ color: C('#ffc890').multiplyScalar(5) }), lamps.length); const m = new THREE.Matrix4();
    lamps.forEach(([x, z], i) => { const y = H(x, z); m.makeTranslation(x, y, z); poles.setMatrixAt(i, m); m.makeTranslation(x, y + 5.35, z); heads.setMatrixAt(i, m); bulbs.push(x, y + 5.35, z, 1, 0.66, 0.36, 9 + R()); W.lm.light(x, z, 19, '#ffb46e', 0.8); W.lm.light(x, z, 6, '#ffd2a0', 0.6); });
    poles.frustumCulled = heads.frustumCulled = false; W.scene.add(poles, emit(heads));
  }

  // ----- shops along the paths -----
  const WALL = ['#6a4a40', '#46566a', '#6a6048', '#52446a', '#44605a', '#70583e', '#5a5a64'].map(C), ROOF = ['#2a2024', '#1d2630', '#30241c', '#221d2c'].map(C);
  function shop(x, z, yaw, w, d, h, word) {
    const L = frame(x, z, yaw), gy = Math.min(H(x, z), H(...L(0, d / 2)), H(...L(0, -d / 2))) - 0.2, wall = WALL[Math.floor(R() * WALL.length)], neon = NEON[Math.floor(R() * NEON.length)], roof = ROOF[Math.floor(R() * ROOF.length)];
    solid.push(tint(boxAt(w, h + 0.2, d, x, gy + h / 2 + 0.1, z, yaw), wall));
    if (R() < 0.55) solid.push(gable(w + 1, d + 1.2, 2.2 + R() * 1.4, x, gy + h + 0.2, z, yaw, roof)); else { solid.push(tint(boxAt(w + 0.6, 0.7, d + 0.6, x, gy + h + 0.55, z, yaw), roof)); const [ux, uz] = L((R() - 0.5) * w * 0.5, 0); solid.push(tint(boxAt(2.2, 1.1, 1.8, ux, gy + h + 1.4, uz, yaw), C('#3a3a42'))); }
    const [fx, fz] = L(0, d / 2 + 0.03); pane(w - 1.6, 2.7, fx, gy + 1.75, fz, yaw, C(R() < 0.75 ? '#ffd6a0' : '#ffe9d2'), R() * 50);
    const [ax, az] = L(0, d / 2 + 1.1); solid.push(tint(boxAt(w - 0.6, 0.12, 2.3, ax, gy + 3.45, az, yaw, 0.16), neon.clone().multiplyScalar(0.5)));
    const [nx, nz] = L(0, d / 2 + 0.12); shine.push(tint(boxAt(w - 0.4, 0.1, 0.1, nx, gy + h - 0.15, nz, yaw), neon.clone().multiplyScalar(2.6)));
    if (word && h > 4.2) { const [sx, sz] = L(0, d / 2 + 0.2); sign(word, sx, gy + h - 0.95, sz, yaw, Math.min(1.25, (w - 2) / (rect[word][4] || 4)), neon.clone().lerp(C('#ffffff'), 0.5).multiplyScalar(2.2)); }
    for (const s of [-1, 1]) if (R() < 0.6) { const [px, pz] = L(s * (w / 2 + 0.03), 0); pane(d * 0.5, 1.3, px, gy + 2.3, pz, yaw + s * Math.PI / 2, C('#ffd6a0'), R() * 50); }
    const [lx, lz] = L(0, d / 2 + 4); W.lm.light(lx, lz, 13, '#ffcf9a', 1.0); W.lm.light(lx, lz, 18, neon, 0.35); W.lm.shade(x, z, Math.max(w, d) * 0.62, 0.55); W.surf.block(x, z, w, d, yaw); mark(x, z, Math.max(w, d) * 0.5);
  }
  let shops = 0;
  for (const [a, b] of NAV.edges) {
    const A = NAV.pts[a], B = NAV.pts[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 22) continue; const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, n = Math.floor(L / 26);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      if (R() < 0.42) continue; const w = 11 + R() * 9, d = 8 + R() * 4, h = 4 + R() * 3.4, off = 4.25 + 2.2 + d / 2, t = (i + 0.5) / n;
      const x = A[0] + (B[0] - A[0]) * t - dz * s * off, z = A[1] + (B[1] - A[1]) * t + dx * s * off, yaw = Math.atan2(dz * s, -dx * s);
      if (!free(x, z, w + 3, d + 2, yaw)) continue; shop(x, z, yaw, w, d, h, SIGNS[Math.floor(R() * 14)]); shops++;
    }
  }

  // ----- named places: bars, food trucks, services -----
  function beside(p, w, d) { // a free spot next to the path nearest to p, and the direction that faces the path
    const i = NAV.nearest(p.x, p.z), q = NAV.pts[i], nb = NAV.adj[i][0], o = NAV.pts[nb ? nb[0] : i], L = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1, dx = (o[0] - q[0]) / L, dz = (o[1] - q[1]) / L;
    for (const off of [8 + d / 2, 12 + d / 2, 17 + d / 2]) for (const s of [1, -1]) for (const sl of [0, 9, -9, 18, -18]) { const x = q[0] + dx * sl - dz * s * off, z = q[1] + dz * sl + dx * s * off, yaw = Math.atan2(dz * s, -dx * s); if (free(x, z, w, d, yaw)) return { x, z, yaw }; }
    return { x: q[0] - dz * 12, z: q[1] + dx * 12, yaw: Math.atan2(dz, -dx) };
  }
  function bar(x, z, yaw, col) {
    const L = frame(x, z, yaw), gy = H(x, z), dk = C('#17171d');
    for (const [lx, lz, w, d] of [[0, 3.4, 12, 0.7], [0, -3.4, 12, 0.7], [5.65, 0, 0.7, 7.5], [-5.65, 0, 0.7, 7.5]]) { const [a, b] = L(lx, lz); solid.push(tint(boxAt(w, 1.15, d, a, gy + 0.58, b, yaw), dk)); shine.push(tint(boxAt(w, 0.07, d + 0.05, a, gy + 0.28, b, yaw), col.clone().multiplyScalar(2.2))); }
    solid.push(tint(boxAt(13.6, 0.35, 9, x, gy + 3.9, z, yaw), dk), tint(boxAt(3.4, 2.7, 1.8, x, gy + 1.35, z, yaw), C('#22222b')));
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const [a, b] = L(s * 6.3, t * 4); solid.push(tint(boxAt(0.22, 3.9, 0.22, a, gy + 1.95, b, yaw), dk)); }
    for (const t of [-1, 1]) { const [a, b] = L(0, t * 0.93); pane(3.2, 1.9, a, gy + 1.7, b, yaw + (t < 0 ? Math.PI : 0), col.clone().lerp(C('#ffffff'), 0.35), R() * 50); const [c, e] = L(0, t * 4.55); shine.push(tint(boxAt(13.7, 0.12, 0.12, c, gy + 3.72, e, yaw), col.clone().multiplyScalar(2.8))); sign('BAR', c, gy + 4.75, e + 0, yaw + (t < 0 ? Math.PI : 0), 1.3, col.clone().lerp(C('#ffffff'), 0.4).multiplyScalar(2.4)); }
    W.lm.light(x, z, 20, col, 1.2); W.lm.light(x, z, 12, '#ffd9a8', 0.8); W.surf.plaza(x, z, 11, 'pavers'); W.surf.block(x, z, 12, 7.5, yaw); mark(x, z, 8);
  }
  function truck(x, z, yaw, col, word) {
    const L = frame(x, z, yaw), gy = H(x, z);
    solid.push(tint(boxAt(6.2, 2.5, 2.5, x, gy + 1.95, z, yaw), col.clone().multiplyScalar(0.55)), tint(boxAt(1.9, 1.9, 2.4, ...((p) => [p[0], gy + 1.55, p[1]])(L(4, 0)), yaw), col.clone().multiplyScalar(0.42)));
    for (const s of [-2.2, 2.4, 4.3]) for (const t of [-1, 1]) { const [a, b] = L(s, t * 1.15); solid.push(tint(boxAt(0.8, 0.8, 0.3, a, gy + 0.4, b, yaw), C('#08080a'))); }
    const [px, pz] = L(-0.4, 1.27); pane(3.8, 1.15, px, gy + 2.25, pz, yaw, C('#ffe2b8'), R() * 50); const [ax, az] = L(-0.4, 2.0); solid.push(tint(boxAt(4.2, 0.08, 1.5, ax, gy + 3.05, az, yaw, 0.2), col.clone().multiplyScalar(0.8)));
    const [sx, sz] = L(0, 1.3); shine.push(tint(boxAt(6.2, 0.08, 0.08, sx, gy + 3.22, sz, yaw), col.clone().multiplyScalar(2.6))); sign(word, sx, gy + 3.85, sz - 0, yaw, 0.95, col.clone().lerp(C('#ffffff'), 0.5).multiplyScalar(2.3));
    const [lx, lz] = L(0, 4); W.lm.light(lx, lz, 11, '#ffd0a0', 1.1); W.lm.light(lx, lz, 14, col, 0.5); W.lm.shade(x, z, 4, 0.5); W.surf.block(x, z, 8.4, 2.6, yaw);
  }
  function kiosk(x, z, yaw, kind) {
    const L = frame(x, z, yaw), gy = H(x, z), col = kind === 'aid' ? C('#ff4a4a') : kind === 'water' ? C('#2fd6e6') : kind === 'lock' ? C('#ffb24a') : C('#8fb4ff'), word = { aid: 'FIRST AID', water: 'WATER', lock: 'LOCKERS', wc: 'RESTROOMS' }[kind], w = kind === 'wc' ? 13 : 7, d = kind === 'wc' ? 7 : 4.5;
    solid.push(tint(boxAt(w, 3.3, d, x, gy + 1.65, z, yaw), kind === 'aid' ? C('#c8c8c8') : C('#39404c')), tint(boxAt(w + 0.8, 0.3, d + 1.6, x, gy + 3.45, z, yaw), C('#15151b')));
    const [fx, fz] = L(0, d / 2 + 0.03); pane(w - 1.5, 1.6, fx, gy + 1.6, fz, yaw, col.clone().lerp(C('#ffffff'), 0.55), R() * 50); const [sx, sz] = L(0, d / 2 + 0.85); sign(word, sx, gy + 4.25, sz, yaw, 0.9, col.clone().lerp(C('#ffffff'), 0.35).multiplyScalar(2.5)); shine.push(tint(boxAt(w + 0.8, 0.1, 0.1, sx, gy + 3.32, sz, yaw), col.clone().multiplyScalar(2.6)));
    if (kind === 'aid') { const [cx, cz] = L(w / 2 - 1.2, d / 2 + 0.06); shine.push(tint(boxAt(1.2, 0.36, 0.05, cx, gy + 2.6, cz, yaw), C('#ff2a2a').multiplyScalar(2.5)), tint(boxAt(0.36, 1.2, 0.05, cx, gy + 2.6, cz, yaw), C('#ff2a2a').multiplyScalar(2.5))); }
    const [lx, lz] = L(0, d / 2 + 3); W.lm.light(lx, lz, 12, col, 0.9); W.lm.light(lx, lz, 8, '#ffffff', 0.4); W.lm.shade(x, z, w * 0.6, 0.5); W.surf.block(x, z, w, d, yaw); mark(x, z, w * 0.5);
  }
  FOOD.forEach((f, fi) => {
    if (f.kind === 'bar') { const s = beside(f, 15, 10); bar(s.x, s.z, s.yaw, NEON[fi % NEON.length]); spots[f.id] = new THREE.Vector3(s.x + Math.sin(s.yaw) * 7, H(s.x, s.z), s.z + Math.cos(s.yaw) * 7); }
    else { const s = beside(f, 30, 6), L = frame(s.x, s.z, s.yaw); ['TACOS', 'PIZZA', 'BURGERS'].forEach((wd, k) => { const [x, z] = L((k - 1) * 10.5, 0); truck(x, z, s.yaw, NEON[(fi + k * 2) % NEON.length], wd); }); W.surf.plaza(...L(0, 7), 17, 'pavers'); mark(s.x, s.z, 16); spots[f.id] = new THREE.Vector3(...L(0, 6)).setY(0); spots[f.id].set(spots[f.id].x, H(spots[f.id].x, spots[f.id].y), spots[f.id].y); }
  });
  ESS.forEach((e) => { const w = e.kind === 'wc' ? 13 : 7, s = beside(e, w + 2, 7); kiosk(s.x, s.z, s.yaw, e.kind); spots[e.id] = new THREE.Vector3(s.x + Math.sin(s.yaw) * 5.5, H(s.x, s.z), s.z + Math.cos(s.yaw) * 5.5); });

  // ----- the art (illustrative: light pieces that stand where the 2025 installations are listed) -----
  const extra = [];
  ART.forEach((a, ai) => {
    const s = beside(a, 16, 12), L = frame(s.x, s.z, s.yaw), gy = H(s.x, s.z), col = NEON[ai % NEON.length]; spots[a.id] = new THREE.Vector3(s.x + Math.sin(s.yaw) * 9, gy, s.z + Math.cos(s.yaw) * 9); mark(s.x, s.z, 10); W.surf.plaza(s.x, s.z, 12, 'pavers');
    if (a.look === 'neon') { solid.push(tint(boxAt(14, 5.6, 0.5, s.x, gy + 3.1, s.z, s.yaw), C('#101014'))); for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, [x, z] = L((t - 0.5) * 12, 0.34); pts.push(new THREE.Vector3(x, gy + 1.4 + k * 0.85 + Math.sin(t * (5 + k * 2.3) + k) * 0.28, z)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 5); shine.push(tint(g, (k % 2 ? C('#ff3f92') : C('#fff4e2')).multiplyScalar(k % 2 ? 3 : 2))); } W.lm.light(...L(0, 5), 16, '#ff3f92', 1.4); }
    if (a.look === 'forest') { for (let i = 0; i < 46; i++) { const [x, z] = L((R() - 0.5) * 20, (R() - 0.5) * 14), h = 2.6 + R() * 5; shine.push(tint(boxAt(0.14, h, 0.14, x, H(x, z) + h / 2, z, R() * 3), (R() < 0.5 ? C('#2fd6e6') : C('#b56bff')).multiplyScalar(1.6 + R() * 1.6))); } W.lm.light(s.x, s.z, 22, '#2fd6e6', 1.2); W.lm.light(s.x, s.z, 14, '#b56bff', 1.0); }
    if (a.look === 'dome') { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(7.5, 1), new THREE.MeshBasicMaterial({ color: C('#ffb060').multiplyScalar(0.75) })); d.position.set(s.x, gy - 1.2, s.z); extra.push(emit(d)); const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(7.56, 1)), new THREE.LineBasicMaterial({ color: 0x1a0f08 })); e.position.copy(d.position); extra.push(e); W.lm.light(s.x, s.z, 24, '#ffb060', 1.4); }
    if (a.look === 'wall') { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 420; const x = cv.getContext('2d'); x.fillStyle = '#14121c'; x.fillRect(0, 0, 1024, 420); const wing = (cx, s2, c1, c2) => { for (const [sx, sy, r] of [[150, -70, 150], [120, 80, 105]]) { const g = x.createRadialGradient(cx + s2 * sx * 0.5, 210 + sy, 6, cx + s2 * sx * 0.5, 210 + sy, r); g.addColorStop(0, c1); g.addColorStop(0.7, c2); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx + s2 * sx * 0.62, 210 + sy, r * 0.95, r * 0.62, s2 * (sy < 0 ? -0.5 : 0.5), 0, 7); x.fill(); } };
      [[250, '#ff3f92', '#b56bff'], [512, '#ffb24a', '#ff3f92'], [774, '#2fd6e6', '#b56bff']].forEach(([cx, c1, c2]) => { wing(cx, 1, c1, c2); wing(cx, -1, c1, c2); x.fillStyle = '#0b0a10'; x.fillRect(cx - 5, 110, 10, 200); });
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 6.15), new THREE.MeshBasicMaterial({ map: t, color: C('#ffffff').multiplyScalar(1.15) })); const [x1, z1] = L(0, 0.3); m.position.set(x1, gy + 3.4, z1); m.rotation.y = s.yaw; extra.push(emit(m)); solid.push(tint(boxAt(15.6, 6.8, 0.5, s.x, gy + 3.4, s.z, s.yaw), C('#1a1820'))); W.lm.light(...L(0, 6), 16, '#ffd9c0', 1.3); }
    if (a.look === 'led') { const m = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 6), new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'varying vec2 vUv; varying vec3 vWP; varying vec3 vWN; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vWN = vec3(0.0, 1.0, 0.0); gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: `${NIGHT_GLSL} varying vec2 vUv; void main() { vec2 c = floor(vUv * 14.0); float w = sin(c.x * 0.7 + uTime * 1.3) + sin(c.y * 0.9 - uTime * 0.9) + sin((c.x + c.y) * 0.5 + uTime * 0.6); vec3 col = mix(vec3(0.18, 0.84, 0.9), vec3(1.0, 0.25, 0.57), 0.5 + 0.5 * sin(w * 1.6)); col = mix(col, vec3(1.0, 0.7, 0.29), smoothstep(1.6, 2.6, w)); vec2 f = fract(vUv * 14.0) - 0.5; gl_FragColor = vec4(nightFog(col * 1.6 * smoothstep(0.48, 0.3, max(abs(f.x), abs(f.y))), vWP), 1.0); }` })); m.position.set(s.x, gy + 4.2, s.z); m.rotation.set(0.6, s.yaw + 0.7, 0.5); extra.push(emit(m)); solid.push(tint(boxAt(1, 2, 1, s.x, gy + 0.6, s.z, s.yaw), C('#101014'))); W.lm.light(s.x, s.z, 22, '#2fd6e6', 1.0); W.lm.light(s.x, s.z, 16, '#ff3f92', 0.9); }
  });
  extra.forEach((m) => W.scene.add(m));

  // ----- strings of bulbs over the busiest paths -----
  const hot = [...(W.mods.stages?.list || []).map((s) => s.pos), ...(W.mods.landmarks?.list || []).map((l) => l.pos)];
  for (const [a, b] of NAV.edges) {
    const A = NAV.pts[a], B = NAV.pts[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 12) continue; const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; const near = hot.some((p) => Math.hypot(p.x - mx, p.z - mz) < 170);
    if (!near && R() < 0.72) continue; const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, n = Math.floor(L / (mob ? 14 : 9));
    for (let i = 0; i < n; i++) { const t0 = (i + 0.1) / n, t1 = (i + 0.9) / n, s = i % 2 ? 1 : -1, x0 = A[0] + (B[0] - A[0]) * t0 - dz * s * 5.2, z0 = A[1] + (B[1] - A[1]) * t0 + dx * s * 5.2, x1 = A[0] + (B[0] - A[0]) * t1 + dz * s * 5.2, z1 = A[1] + (B[1] - A[1]) * t1 - dx * s * 5.2;
      const c = R() < 0.7 ? [1, 0.74, 0.42] : NEON[Math.floor(R() * 4)].toArray(); for (let k = 0; k <= 8; k++) { const u = k / 8, x = lerp(x0, x1, u), z = lerp(z0, z1, u); bulbs.push(x, H(x, z) + 5.3 - Math.sin(u * Math.PI) * 0.9, z, c[0], c[1], c[2], R()); } W.lm.light((x0 + x1) / 2, (z0 + z1) / 2, 9, new THREE.Color(...c), 0.3); }
  }

  // ----- trees, lit from below -----
  {
    const palm = (() => { const tr = new THREE.CylinderGeometry(0.13, 0.25, 8.5, 6, 6); tr.translate(0, 4.25, 0); const p = tr.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.pow(p.getY(i) / 8.5, 2) * 0.9); const parts = [tint(tr, C('#5a4a40'))];
      for (let k = 0; k < 11; k++) { const g = new THREE.PlaneGeometry(0.95, 4.4, 1, 5); g.rotateX(-Math.PI / 2); g.translate(0, 0, 2.2); const q = g.attributes.position, up = k % 3 === 0 ? 0.9 : 0.35; for (let i = 0; i < q.count; i++) { const t = q.getZ(i) / 4.4; q.setY(i, t * 4.4 * up * 0.5 - t * t * 2.6 * (1.3 - up)); q.setX(i, q.getX(i) * (1 - t * 0.85)); } g.rotateY((k / 11) * Math.PI * 2 + (k % 2) * 0.2); g.translate(0.9, 8.5, 0); g.computeVertexNormals(); parts.push(tint(g, C(k % 2 ? '#2f7a44' : '#3d8a4c'))); }
      return merge(parts); })();
    const leaf = (() => { const tr = new THREE.CylinderGeometry(0.2, 0.32, 3.6, 6); tr.translate(0, 1.8, 0); const parts = [tint(tr, C('#4a3a30'))]; const rr = rng(9);
      for (const [x, y, z, r] of [[0, 5.2, 0, 2.9], [1.5, 4.4, 0.6, 2.1], [-1.3, 4.6, -0.8, 2.2], [0.2, 6.6, -0.4, 1.9]]) { const g = new THREE.IcosahedronGeometry(r, mob ? 0 : 1); const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.36 * Math.abs(Math.sin(p.getX(i) * 3.1 + p.getY(i) * 2.3 + p.getZ(i) * 4.7)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); { const nx = p.getX(i), ny = p.getY(i) / 0.64, nz = p.getZ(i), nl = Math.hypot(nx, ny, nz) || 1; g.attributes.normal.setXYZ(i, nx / nl, ny / nl, nz / nl); } const sh = 0.5 + 0.5 * (p.getY(i) / r * 0.5 + 0.5); c.set([0.16 * sh, 0.42 * sh, 0.2 * sh], i * 3); } g.translate(x, y, z); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (!g.index) g.setIndex([...Array(p.count).keys()]); parts.push(g); }
      return merge(parts.map((g) => (g.index ? g : (g.setIndex([...Array(g.attributes.position.count).keys()]), g)))); })();
    const BIO = ['#19e6d2', '#ff3f92', '#8a5cff', '#2f9bff', '#9dff5a', '#ff7a3d'].map(C), bio = (x, z) => { const k = fbm(x * 0.004 + 9, z * 0.004 + 2) * 9 + R() * 1.6; return BIO[Math.floor(k) % (R() < 0.12 ? 6 : 4)]; };
    const P = [], Lf = [], put = (x, z, kind, s) => { const c = bio(x, z); (kind ? P : Lf).push([x, z, s, R() * 6.28, c]); W.lm.light(x, z, 7 + s * 3, c, R() < 0.4 ? 0.9 : 0.38); };
    const okTree = (x, z) => inPark(x, z, -6) && !W.surf.hard(x, z) && !taken(x, z) && x > -690 && x < 690 && z > -790 && z < 590;
    for (const [a, b] of NAV.edges) { const A = NAV.pts[a], B = NAV.pts[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 10) continue; const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, n = Math.floor(L / (mob ? 22 : 13));
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) { if (R() < 0.35) continue; const t = (i + R()) / n, off = 6.6 + R() * 5, x = A[0] + (B[0] - A[0]) * t - dz * s * off, z = A[1] + (B[1] - A[1]) * t + dx * s * off; if (okTree(x, z)) put(x, z, R() < 0.45, 0.8 + R() * 0.5); } }
    const fill = mob ? 500 : 1300; for (let i = 0, k = 0; i < fill && k < fill * 12; k++) { const x = (R() * 2 - 1) * 640, z = (R() * 2 - 1) * 640 - 40; if (fbm(x * 0.006 + 3, z * 0.006 + 8) < 0.47 || !okTree(x, z)) continue; put(x, z, R() < 0.18, 0.8 + R() * 0.7); i++; }
    const sway = 'transformed.x += sin(uTime * 0.9 + instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07) * 0.012 * transformed.y * transformed.y * 0.12; transformed.z += cos(uTime * 0.7 + instanceMatrix[3].x * 0.09) * 0.008 * transformed.y * transformed.y * 0.12;';
    // leaves that give off their own light. Round trees get a ragged, leafy outline (noise eats the edge and opens gaps), clumps that shade each other, and light coming through from behind
    const treeMat = (round) => lit({ vertexColors: true, side: THREE.DoubleSide, rim: 0.25, grain: 0.3, sss: 0.9, ao: 0.4, key: 'tree' + round,
      vpars: 'attribute vec3 aGlow;', pars: 'varying vec3 vGlow; varying vec3 vL;', vert: sway + ' vGlow = aGlow; vL = position;',
      frag: `{ vec3 vv = normalize(cameraPosition - vWP); float ndv = abs(dot(normalize(vWN), vv)); float fr = pow(1.0 - ndv, 2.2); float up = smoothstep(2.6, 7.5, vL.y);
        float br = 0.75 + 0.25 * sin(uTime * 0.8 + vWP.x * 0.05 + vWP.z * 0.04);
        float cd = distance(cameraPosition, vWP); float far = mix(1.0, 0.5, smoothstep(350.0, 1200.0, cd));
        // a canopy right in front of the lens thins out, so it never fills the picture
        if (cd < 4.5) { float th = (cd - 1.2) / 3.3; if (fract(dot(gl_FragCoord.xy, vec2(0.7548777, 0.5698403))) > th) discard; }
        vec3 lp = vL + vGlow * 23.0; float big = 0.5, c2 = 0.5, c3 = 0.5; if (cd < 200.0) { big = vnoise3(lp * 1.3); c2 = vnoise3(lp * 5.5 + 3.1); c3 = vnoise3(lp * 13.0 + 9.0); } float tex = c2 * 0.58 + c3 * 0.42;
        float leafy = ${round ? 'max(step(3.0, vL.y), step(0.5, length(vL.xz)))' : 'step(0.34, length(vL.xz - vec2(pow(clamp(vL.y / 8.5, 0.0, 1.0), 2.0) * 0.9, 0.0)))'};
        float nearT = 1.0 - smoothstep(60.0, 200.0, cd);
        // holes between the leaves, many more of them towards the outline, so the round shape breaks up into foliage
        ${round ? 'if (leafy > 0.5 && tex < (0.33 + 0.42 * pow(1.0 - ndv, 1.6)) * nearT) discard;' : ''}
        float leaf = smoothstep(0.40, 0.56, tex);
        float lit = mix(1.0, mix(${round ? '0.40' : '0.74'}, ${round ? '1.25' : '1.12'}, mix(0.6, leaf, nearT)) * (0.72 + 0.5 * big), leafy);
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) lit *= ${round ? '0.34' : '0.8'};
        #endif
        outgoingLight = outgoingLight * 0.8 * lit + vGlow * up * br * far * lit * (0.07 + 0.70 * fr + 0.42 * leaf * c3 * c3) + diffuseColor.rgb * 0.03; }` });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cc = new THREE.Color();
    for (const [geo, arr, round] of [[palm, P, 0], [leaf, Lf, 1]]) { const im = new THREE.InstancedMesh(geo, treeMat(round), arr.length); arr.forEach(([x, z, s, r], i) => { m.compose(new THREE.Vector3(x, H(x, z) - 0.15, z), q.setFromEuler(e.set(0, r, 0)), new THREE.Vector3(s, s * (0.9 + (r % 1) * 0.25), s)); im.setMatrixAt(i, m); im.setColorAt(i, cc.setRGB(0.8 + (r % 0.4), 0.85 + ((r * 3) % 0.3), 0.8 + ((r * 7) % 0.3))); }); const ga = new Float32Array(arr.length * 3); arr.forEach((t, i) => ga.set(t[4].toArray(), i * 3)); geo.setAttribute('aGlow', new THREE.InstancedBufferAttribute(ga, 3)); im.frustumCulled = false; W.scene.add(im); }
    W.trees = [...P, ...Lf];
    W.treeCount = P.length + Lf.length;
  }

  // ----- car park and the way in -----
  {
    const [gx, gz] = toW(...GATE.g), cx = gx - 165, cz = gz - 165, pw = 300, pd = 170; W.surf.rect(cx, cz, pw, pd, 0, 'asphalt'); W.surf.path([[cx + 60, cz + 70], [gx, gz - 62], [gx, gz - 10]], 16);
    const body = merge([boxAt(1.85, 0.72, 4.4, 0, 0.62, 0), boxAt(1.65, 0.6, 2.3, 0, 1.25, -0.2)]), cars = [], pal = ['#b8bcc4', '#1a1b20', '#6a6e78', '#e8e8ea', '#7a1620', '#1c2c4a', '#3a3d44', '#c9c2b0'];
    for (let row = 0; row < 9; row++) for (let i = 0; i < 100; i++) { if (R() < (mob ? 0.6 : 0.24)) continue; const x = cx - pw / 2 + 5 + i * 2.9, z = cz - pd / 2 + 8 + row * 18 + (row % 2 ? 0 : 5.4); if (Math.abs(x - cx) > pw / 2 - 4 || Math.abs(z - cz) > pd / 2 - 4) continue; cars.push([x, z, row % 2 ? 0 : Math.PI, pal[Math.floor(R() * pal.length)]]); }
    const im = new THREE.InstancedMesh(body, lit({ rim: 0.7, key: 'cars' }), cars.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); cars.forEach(([x, z, r, c], i) => { m.compose(new THREE.Vector3(x, H(x, z), z), q.setFromEuler(e.set(0, r, 0)), new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m); im.setColorAt(i, C(c)); }); im.frustumCulled = false; W.scene.add(im);
    for (let a = -1; a <= 1; a++) for (let b = -2; b <= 2; b++) { const x = cx + b * 62, z = cz + a * 54; solid.push(tint(boxAt(0.3, 12, 0.3, x, H(x, z) + 6, z), C('#22222a'))); shine.push(tint(boxAt(2.4, 0.2, 0.7, x, H(x, z) + 12, z), C('#cfe0ff').multiplyScalar(3.5))); bulbs.push(x, H(x, z) + 12, z, 0.75, 0.84, 1, 9.5); W.lm.light(x, z, 42, '#b9c8ff', 0.75); }
  }

  // ----- hand everything to the graphics card in a few pieces -----
  const sm = new THREE.Mesh(merge(solid), lit({ vertexColors: true, rim: 0.35 })); sm.frustumCulled = false; W.scene.add(sm);
  const em = new THREE.Mesh(merge(shine), new THREE.MeshBasicMaterial({ vertexColors: true })); em.frustumCulled = false; W.scene.add(emit(em));
  const gm = new THREE.Mesh(merge(glass), new THREE.ShaderMaterial({ uniforms: { ...U },
    vertexShader: 'attribute vec3 aS; attribute vec3 color; varying vec2 vUv; varying vec3 vS; varying vec3 vC; varying vec3 vWP; varying vec3 vWN; void main() { vUv = uv; vS = aS; vC = color; vWP = position; vWN = vec3(0.0, 1.0, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`${NIGHT_GLSL} varying vec2 vUv; varying vec3 vS; varying vec3 vC;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() { vec2 p = vUv * vS.xy; float n = max(1.0, floor(vS.x / 1.7)), pw = vS.x / n, id = floor(p.x / pw), f = fract(p.x / pw); float mull = step(0.035, f) * step(f, 0.965) * step(0.03, vUv.y) * step(vUv.y, 0.965);
        float h = h21(vec2(id, vS.z)); vec3 warm = vC * mix(0.75, 1.15, h); warm = mix(warm, vec3(1.0, 0.3, 0.6), step(0.86, h) * 0.6); warm = mix(warm, vec3(0.3, 0.9, 1.0), step(0.93, h) * 0.5);
        float inner = 0.5 + 0.75 * vUv.y; float shelf = step(0.45, h21(vec2(floor(p.x / 0.55), floor(p.y / 0.62)) + vS.z)) * step(vUv.y, 0.6); float lamp = smoothstep(0.35, 0.0, length(vec2(f - 0.5, (vUv.y - 0.86) * 1.6)));
        vec3 c = warm * inner * (1.0 - 0.55 * shelf) * mull * 1.25 + warm * lamp * 1.6 * mull + vec3(0.012); gl_FragColor = vec4(nightFog(c, vWP), 1.0); }` }));
  gm.frustumCulled = false; W.scene.add(emit(gm));
  if (signs.length) { const s = new THREE.Mesh(merge(signs), new THREE.MeshBasicMaterial({ map: atex, vertexColors: true, alphaTest: 0.45, transparent: false })); s.frustumCulled = false; W.scene.add(emit(s)); }
  const bn = bulbs.length / 7, bp = new Float32Array(bn * 3), bc = new Float32Array(bn * 4); for (let i = 0; i < bn; i++) { bp.set(bulbs.slice(i * 7, i * 7 + 3), i * 3); bc.set(bulbs.slice(i * 7 + 3, i * 7 + 7), i * 4); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('aC', new THREE.BufferAttribute(bc, 4));
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
    vertexShader: 'attribute vec4 aC; uniform float uTime; uniform float uPx; varying vec3 vC; varying float vBig; void main() { vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vBig = step(8.5, aC.w); float tw = 0.85 + 0.15 * sin(uTime * 3.0 + aC.w * 40.0); vC = aC.rgb * tw * mix(1.5, 0.55, vBig) * mix(1.0, 0.3, (1.0 - vBig) * smoothstep(260.0, 900.0, -mv.z)); gl_PointSize = clamp(mix(330.0, 1500.0, vBig) / -mv.z, mix(1.5, 3.0, vBig), mix(11.0, 90.0, vBig)) * uPx; }',
    fragmentShader: 'varying vec3 vC; varying float vBig; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * pow(max(1.0 - d, 0.0), mix(1.6, 2.6, vBig)), 1.0); }' });
  const bpts = new THREE.Points(bg, bm); bpts.frustumCulled = false; W.scene.add(emit(bpts));
  W.shopCount = shops;
  return { lamps, spots, resize(w, h, dpr) { bm.uniforms.uPx.value = dpr; } };
}
