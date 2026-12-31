// The coasters, on their real footprints (OpenStreetMap), with heights from each ride's facts. Lit track, supports, trains that run, and a seat on any of them.
// API: W.mods.rides.list -> [{ id, name, color, len, closed, F(u), uAt(t), station: Vector3, top: Vector3 }], .seat(id, t) -> { P, T, N, B } of the front car.
import { THREE, toW, H, VY, lit, emit, U, NIGHT_GLSL, rng, clamp, lerp, boxAt, tint, merge } from './core.js?r=2';
import { RIDES, RIDDEN, CHAINS } from '../../v2/js/parkmap.js';
import { Turtle, rmfFrames } from '../../v2/js/rides.js';

class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.o = []; this.u = []; this.i = []; this.v = 0; }
  // a tube along the frames F, offset sideways (ob) and up (on), radius r, k sides
  tube(F, count, closed, len, ob, on, r, k, col, seed = 0) {
    const base = this.v, rows = closed ? count : count + 1;
    for (let i = 0; i < rows; i++) {
      const f = F(i / count), cx = f.P.x + f.B.x * ob + f.N.x * on, cy = f.P.y + f.B.y * ob + f.N.y * on, cz = f.P.z + f.B.z * ob + f.N.z * on;
      for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), dx = f.N.x * c + f.B.x * s, dy = f.N.y * c + f.B.y * s, dz = f.N.z * c + f.B.z * s;
        this.p.push(cx + dx * r, cy + dy * r, cz + dz * r); this.n.push(dx, dy, dz); this.o.push(dx * r, dy * r, dz * r); this.c.push(col.r, col.g, col.b); this.u.push((i / count) * len, seed); }
    }
    for (let i = 0; i < count; i++) for (let j = 0; j < k; j++) { const a = base + i * k + j, b = base + i * k + (j + 1) % k, c = base + ((i + 1) % rows) * k + j, d = base + ((i + 1) % rows) * k + (j + 1) % k; this.i.push(a, b, c, b, d, c); }
    this.v += rows * k;
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aOff', new THREE.Float32BufferAttribute(this.o, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; }
}

export function build(W) {
  const mob = W.q.mobile; const steel = new Bag(), neon = new Bag(); const cyl = [], box = [], bulbs = [], solid = [], shine = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const stick = (a, b, r, col, own) => { v1.subVectors(b, a); const L = v1.length(); if (L < 0.2) return; q.setFromUnitVectors(UP, v1.normalize()); cyl.push([new THREE.Matrix4().compose(a, q, v2.set(r, L, r)), col, own]); };
  const brick = (pos, quat, sx, sy, sz, col, own) => box.push([new THREE.Matrix4().compose(pos, quat, v2.set(sx, sy, sz)), col, own]);
  const list = [];

  function addTrack(def, pts, closed, o = {}) {
    let est = 0; for (let i = 1; i < pts.length; i++) est += pts[i].distanceTo(pts[i - 1]);
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.5); curve.arcLengthDivisions = clamp(Math.round(est / 1.5), 300, 2400); curve.updateArcLengths();
    const len = curve.getLength(), F = rmfFrames(curve, clamp(Math.round(len / 1.4), 300, 2400));
    const col = new THREE.Color(o.track || def.track), sup = new THREE.Color(def.support || '#2a2a30'), n = Math.ceil(len / (mob ? 3.4 : 2.1)), seed = list.length * 0.37;
    const wood = !!def.wood, g = wood ? 0.72 : 0.62; if (wood) sup.multiplyScalar(0.4);   // painted timber reads far too bright under neon at full value
    // rails, the spine under them, and the light strip on each rail
    for (const s of [-1, 1]) { steel.tube(F, n, closed, len, s * g, 0, 0.13, mob ? 4 : 5, col); neon.tube(F, n, closed, len, s * (g + 0.17), -0.02, 0.07, 3, col, seed); }
    if (!wood) steel.tube(F, n, closed, len, 0, -0.62, 0.34, mob ? 4 : 6, col);
    // ties
    const tq = new THREE.Quaternion(), basis = new THREE.Matrix4(), tieN = Math.floor(len / (wood ? (mob ? 2.6 : 1.3) : (mob ? 3.6 : 1.8))), tieCol = wood ? new THREE.Color('#756e62') : col;
    for (let i = 0; i < tieN; i++) { const f = F((i + 0.5) / tieN); basis.makeBasis(f.B, f.N, f.T); tq.setFromRotationMatrix(basis); brick(f.P.clone().addScaledVector(f.N, wood ? -0.2 : -0.3), tq, wood ? 2.3 : 1.4, wood ? 0.16 : 0.34, wood ? 0.2 : 0.16, tieCol); }
    // what holds it up
    let top = null, minY = 1e9, maxY = -1e9;
    const step = wood ? (mob ? 9 : 5.2) : 15, flatQ = new THREE.Quaternion();
    for (let d = step * 0.5; d < len; d += step) {
      const f = F(d / len); if (f.P.y > maxY) { maxY = f.P.y; top = f.P.clone(); } minY = Math.min(minY, f.P.y);
      const h0 = f.P.y - H(f.P.x, f.P.z);
      W.lm.light(f.P.x, f.P.z, 10 + h0 * 0.3, col, 0.5 * Math.exp(-h0 * 0.03) * (step / 15));
      if (f.N.y < 0.5) continue; const t = f.P.clone().addScaledVector(f.N, wood ? -0.3 : -0.95); const gy = H(t.x, t.z) - 0.4, h = t.y - gy; if (h < 1.6) continue;
      const side = v1.copy(f.B).setY(0).normalize().clone();
      if (wood) {
        flatQ.setFromUnitVectors(new THREE.Vector3(1, 0, 0), side);
        for (const s of [-1, 1]) { const a = t.clone().addScaledVector(side, s * 1.35); brick(new THREE.Vector3(a.x, gy + h / 2, a.z), flatQ, 0.24, h, 0.24, sup, def.id); if (h > 9) { const b = t.clone().addScaledVector(side, s * (1.35 + h * 0.16)); b.y = gy; stick(b, a, 0.13, sup, def.id); } }
        for (let y = 3; y < h - 0.5; y += 4.6) brick(new THREE.Vector3(t.x, gy + y, t.z), flatQ, 2.9 + (h > 9 ? (h - y) * 0.32 : 0), 0.18, 0.18, sup, def.id);
        if (d % (step * 2) < step) for (const s of [-1, 1]) bulbs.push(f.P.x + side.x * s * 1.5, f.P.y + 0.9, f.P.z + side.z * s * 1.5, d / len + seed);
      } else {
        const r = 0.24 + h * 0.0052; stick(new THREE.Vector3(t.x, gy, t.z), t, r, sup); W.lm.shade(t.x, t.z, 2.2, 0.35);
        brick(new THREE.Vector3(t.x, gy + 0.7, t.z), flatQ.identity(), r * 5, 0.9, r * 5, new THREE.Color('#3a3a40'));
      }
    }
    // how fast a train goes round: slow on the lift, then what the height gives it
    const K = 360, tt = [0], yTop = maxY; let T = 0; const lift = o.lift;
    for (let i = 1; i <= K; i++) { const u = (i - 0.5) / K, y = F(u).P.y; const v = lift && u > lift[0] && u < lift[1] ? 5.2 : clamp(Math.sqrt(2 * 9.81 * Math.max(0, yTop - y)) * 0.72 + 7, 7, 31); T += (len / K) / v; tt.push(T); }
    const dwell = 7, cycle = closed ? T + dwell : (T + dwell) * 2;
    const uAt = (time) => { let t = ((time + seed * 53) % cycle + cycle) % cycle; if (!closed && t > T + dwell) t = cycle - t; t = Math.max(0, t - dwell); let a = 0, b = K; while (b - a > 1) { const m = (a + b) >> 1; if (tt[m] <= t) a = m; else b = m; } return (a + (t - tt[a]) / Math.max(1e-6, tt[b] - tt[a])) / K; };
    const f0 = F(0); const ride = { id: def.id + (o.n ? '-' + o.n : ''), base: def.id, name: def.name, def, color: col, len, closed, F, uAt, station: f0.P.clone(), top: top || f0.P.clone(), height: maxY - minY, cycle };
    list.push(ride); return ride;
  }

  // a station where each ride starts: platform, roof on posts, a strip of the ride's colour under the roof
  function station(r) {
    const f = r.F(0), yaw = Math.atan2(f.T.x, f.T.z), p = f.P, gy = H(p.x, p.z), py = p.y - 1.1, L = 30, Wd = 9;
    const dark = new THREE.Color('#1a1a22'), deck = new THREE.Color('#3a3a44');
    const R = (dx, dz) => [p.x + dx * Math.cos(yaw) + dz * Math.sin(yaw), p.z - dx * Math.sin(yaw) + dz * Math.cos(yaw)];
    for (const s of [-1, 1]) { const [x, z] = R(s * (Wd / 2 - 1.2), 0); solid.push(tint(boxAt(2.6, Math.max(0.6, py - gy + 0.6), L, x, (py + gy - 0.6) / 2 + 0.3, z, yaw), deck)); }
    const [rx, rz] = R(0, 0); solid.push(tint(boxAt(Wd + 3, 0.5, L + 4, rx, py + 5.4, rz, yaw), dark));
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const [x, z] = R(s * (Wd / 2 + 0.9), k * (L / 2 - 1)); solid.push(tint(boxAt(0.3, py + 5.4 - gy, 0.3, x, (py + 5.4 + gy) / 2, z, yaw), dark)); }
    for (const s of [-1, 1]) { const [x, z] = R(s * (Wd / 2 + 1.3), 0); shine.push(tint(boxAt(0.16, 0.16, L + 3.6, x, py + 5.1, z, yaw), r.color.clone().multiplyScalar(1.9))); }
    for (const dx of [-2.7, 2.7]) { const [lx, lz] = R(dx, 0); shine.push(tint(boxAt(0.3, 0.06, L - 3, lx, py + 5.1, lz, yaw), new THREE.Color('#ffd9a8').multiplyScalar(1.25))); }   // two light bars, not a glowing ceiling
    W.lm.light(p.x, p.z, 26, '#ffcf9a', 0.7); W.lm.light(p.x, p.z, 34, r.color, 0.5); W.lm.shade(p.x, p.z, 7, 0.3);
    r.gate = new THREE.Vector3(...R(Wd / 2 + 5, 0)).setY(0); r.gate.set(r.gate.x, H(r.gate.x, r.gate.y), r.gate.y);
  }

  // ----- the rides on their footprints -----
  // where every station will stand, so a neighbour's track climbs over it and never runs through the platform
  const STN = RIDES.map((def) => { const c = (CHAINS[def.chain] || [])[0]; return c ? { def, at: toW(c.pts[0][0], c.pts[0][1]) } : null; }).filter(Boolean);
  for (const def of RIDES) {
    (CHAINS[def.chain] || []).forEach((ch, ci) => {
      let flat = ch.pts.map(([gx, gz]) => toW(gx, gz)); if (ch.closed && Math.hypot(flat[0][0] - flat.at(-1)[0], flat[0][1] - flat.at(-1)[1]) < 6) flat = flat.slice(0, -1);
      const n = flat.length, acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(flat[i][0] - flat[i - 1][0], flat[i][1] - flat[i - 1][1])); const L = acc[n - 1] || 1;
      const M = def.max * VY * (ci > 0 && def.chain !== 'colossus' ? 0.7 : 1), low = 4.2;
      const prof = (u) => {
        if (!def.lift) return low + (M - low) * 0.25 * (1 - Math.cos(u * Math.PI * 4));
        const [a0, a1] = def.lift, a2 = a1 + 0.07;
        if (u < a0) return low; if (u < a1) return low + (M - low) * Math.pow((u - a0) / (a1 - a0), 0.9);
        if (u < a2) return low + (M - low) * (0.5 + 0.5 * Math.cos(Math.PI * (u - a1) / (a2 - a1)));
        const t = (u - a2) / (1 - a2); return low + M * 0.6 * Math.exp(-2.4 * t) * (0.5 - 0.5 * Math.cos(Math.PI * 7 * t));
      };
      let pts = flat.map((v, i) => { let y = prof(acc[i] / L); if (!ch.closed) y = low + (y - low) * Math.min(1, Math.min(acc[i], L - acc[i]) / 30); return new THREE.Vector3(v[0], H(v[0], v[1]) + y, v[1]); });
      for (const [fr, r0] of (def.loops || [])) {
        if (ci > 0) break; const r = r0 * 4.1, i = clamp(Math.round(fr * (pts.length - 1)), 2, pts.length - 3), p = pts[i].clone(); p.y = H(p.x, p.z) + low;
        const dir = pts[i + 1].clone().sub(pts[i - 1]).setY(0).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x), loop = [], m = 30, shift = Math.max(5, r * 0.3);
        for (let k = 0; k <= m; k++) { const t = (k / m) * Math.PI * 2, e = k / m; loop.push(p.clone().addScaledVector(dir, r * Math.sin(t) * 0.9).add(new THREE.Vector3(0, r * (1 - Math.cos(t)), 0)).addScaledVector(side, shift * (e * e * (3 - 2 * e)))); }
        for (let k = 1; k <= 6 && i + k < pts.length; k++) { pts[i + k].addScaledVector(side, shift * (1 - k / 6)); pts[i + k].y = lerp(H(pts[i + k].x, pts[i + k].z) + low, pts[i + k].y, k / 6); }
        for (let k = 1; k <= 3 && i - k >= 0; k++) pts[i - k].y = lerp(H(pts[i - k].x, pts[i - k].z) + low, pts[i - k].y, k / 3.5);
        pts = [...pts.slice(0, i), ...loop, ...pts.slice(i + 1)];
      }
      pts.forEach((p) => { let g = H(p.x, p.z) + 3.2; for (const st of STN) { if (st.def === def && ci === 0) continue; const d = Math.hypot(p.x - st.at[0], p.z - st.at[1]); if (d < 30) { const k = clamp((30 - d) / 15, 0, 1); g = Math.max(g, H(p.x, p.z) + 3.2 + 11.5 * k * k * (3 - 2 * k)); } } if (p.y < g) p.y = g; });
      const r = addTrack(def, pts, ch.closed, { track: ci > 0 && def.track2 ? def.track2 : def.track, lift: def.lift, n: ci }); if (ci === 0) station(r);
    });
  }
  // Viper, drawn piece by piece: lift, drop, three loops, the turnaround, two corkscrews
  {
    const def = RIDDEN, t = new Turtle(0, 3.5, 0, 0); t.startYaw = 0;
    t.run(36).lift(118, 54).run(6).drop(62, 51).run(16).loop(17, 1).run(13).loop(15, 1).run(13).loop(13.5, 1).turn(27, Math.PI, 9).run(14).corkscrew(34, 8, -1).run(12).corkscrew(34, 8, -1).turn(23, Math.PI * 0.9, -5).run(30, -4).home(30);
    const [cx, cz] = toW(def.x, def.z), base = H(cx, cz), cos = Math.cos(def.yaw), sin = Math.sin(def.yaw);
    const pts = t.pts.map((p) => new THREE.Vector3(cx + p.x * cos + p.z * sin, base + p.y, cz - p.x * sin + p.z * cos)); pts.forEach((p) => { const g = H(p.x, p.z) + 3.2; if (p.y < g) p.y = g; });
    station(addTrack(def, pts, true, { lift: [0.035, 0.155] }));
  }

  // ----- one mesh for all steel, one for all light strips, two instanced sets for everything that holds them up -----
  const inflate = 'transformed += aOff * (max(1.0, distance(cameraPosition, transformed) / 280.0) - 1.0);';
  const track = new THREE.Mesh(steel.geo(), lit({ vertexColors: true, rim: 0.5, vpars: 'attribute vec3 aOff;', vert: inflate, frag: 'outgoingLight += diffuseColor.rgb * (0.16 + 0.10 * nN.y);', key: 'track' })); track.frustumCulled = false; W.scene.add(track);
  const strips = new THREE.Mesh(neon.geo(), new THREE.ShaderMaterial({ uniforms: { ...U },
    vertexShader: /* glsl */`attribute vec3 aOff; attribute vec3 color; attribute vec2 aU; varying vec3 vWP; varying vec3 vWN; varying vec3 vC; varying vec2 vU;
      void main() { vec3 p = position + aOff * (max(1.0, distance(cameraPosition, position) / 150.0) - 1.0); vWP = p; vWN = vec3(0.0, 1.0, 0.0); vC = color; vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */`${NIGHT_GLSL} varying vec3 vC; varying vec2 vU;
      void main() { float w = fract(vU.x / 110.0 - uTime * 0.16 + vU.y); float pulse = smoothstep(0.0, 0.05, w) * smoothstep(0.42, 0.05, w);
        vec3 c = vC * (1.5 + 3.4 * pulse) + vec3(1.0) * (0.25 + 0.9 * pulse); gl_FragColor = vec4(nightFog(c, vWP), 1.0); }` }));
  strips.frustumCulled = false; W.scene.add(emit(strips));
  const inst = (geo, arr, mat) => { const im = new THREE.InstancedMesh(geo, mat, arr.length); arr.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; W.scene.add(im); return im; };
  const cg = new THREE.CylinderGeometry(1, 1, 1, mob ? 5 : 7, 1, true); cg.translate(0, 0.5, 0);
  // a timber lattice never stands inside another ride's station (the real ones are neighbours, not nested)
  for (const arr of [cyl, box]) { let w = 0; for (const e of arr) { const m = e[0].elements; if (e[2] && list.some((r) => r.base !== e[2] && Math.hypot(r.station.x - m[12], r.station.z - m[14]) < 18)) continue; arr[w++] = e; } arr.length = w; }
  inst(cg, cyl, lit({ rim: 0.55, frag: 'outgoingLight += diffuseColor.rgb * 0.05;', key: 'cyl' }));
  inst(new THREE.BoxGeometry(1, 1, 1), box, lit({ rim: 0.4, frag: 'outgoingLight += diffuseColor.rgb * 0.10;', key: 'box' }));
  // stations are big flat faces often seen edge-on, where rim light would turn them white: almost none
  if (solid.length) { const s = new THREE.Mesh(merge(solid), lit({ vertexColors: true, rim: 0.04 })); s.frustumCulled = false; W.scene.add(s); }
  if (shine.length) { const s = new THREE.Mesh(merge(shine), new THREE.MeshBasicMaterial({ vertexColors: true })); s.frustumCulled = false; W.scene.add(emit(s)); }
  // the bulbs along the wooden structures
  let bulbMat = null;
  if (bulbs.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bulbs.filter((_, i) => i % 4 < 3), 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(bulbs.filter((_, i) => i % 4 === 3), 1));
    bulbMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
      vertexShader: 'attribute float seed; uniform float uTime; uniform float uPx; varying float vK; void main() { vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vK = 0.55 + 0.45 * step(0.5, fract(seed * 40.0 - uTime * 0.8)); gl_PointSize = clamp(520.0 / -mv.z, 1.8, 16.0) * uPx; }',
      fragmentShader: 'varying float vK; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.78, 0.48) * pow(max(1.0 - d, 0.0), 2.0) * 2.4 * vK, 1.0); }' });
    const pts = new THREE.Points(g, bulbMat); pts.frustumCulled = false; W.scene.add(emit(pts));
  }

  // ----- trains -----
  const CARS = 6, GAP = 3.1, parts = [boxAt(1.7, 0.55, 2.7, 0, 0.42, 0), boxAt(1.5, 0.75, 0.2, 0, 1.0, -0.95), boxAt(1.5, 0.75, 0.2, 0, 1.0, 0.25), boxAt(1.9, 0.18, 2.9, 0, 0.16, 0)];
  const cars = new THREE.InstancedMesh(merge(parts), lit({ rim: 0.5, frag: 'outgoingLight += diffuseColor.rgb * 0.2;', key: 'car' }), list.length * CARS); cars.frustumCulled = false; cars.instanceMatrix.setUsage(THREE.DynamicDrawUsage); W.scene.add(cars);
  const lampG = new THREE.BufferGeometry(), lampP = new Float32Array(list.length * 3); lampG.setAttribute('position', new THREE.BufferAttribute(lampP, 3));
  const lampM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 1 } },
    vertexShader: 'uniform float uPx; void main() { vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(1400.0 / -mv.z, 3.0, 46.0) * uPx; }',
    fragmentShader: 'void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * pow(max(1.0 - d, 0.0), 3.0) * 3.0, 1.0); }' });
  const lamps = new THREE.Points(lampG, lampM); lamps.frustumCulled = false; W.scene.add(emit(lamps));
  list.forEach((r, i) => { const c = r.color.clone().lerp(new THREE.Color('#fff4e2'), 0.12).multiplyScalar(0.5); for (let k = 0; k < CARS; k++) cars.setColorAt(i * CARS + k, c); });
  const bm = new THREE.Matrix4(), bq = new THREE.Quaternion(), bp = new THREE.Vector3();
  function update(dt, t) {
    list.forEach((r, i) => {
      const u = r.uAt(t); r.u = u;
      for (let k = 0; k < CARS; k++) { let uu = u - (k * GAP) / r.len; if (!r.closed) uu = clamp(uu, 0, 1); const f = r.F(uu); bm.makeBasis(f.B, f.N, f.T); bq.setFromRotationMatrix(bm); bp.copy(f.P).addScaledVector(f.N, 0.12); m4.compose(bp, bq, one); cars.setMatrixAt(i * CARS + k, m4); if (!k) { lampP[i * 3] = f.P.x + f.T.x * 1.5; lampP[i * 3 + 1] = f.P.y + 0.8; lampP[i * 3 + 2] = f.P.z + f.T.z * 1.5; } }
    });
    cars.instanceMatrix.needsUpdate = true; lampG.attributes.position.needsUpdate = true;
  }
  update(0, 0);
  const byId = Object.fromEntries(list.map((r) => [r.id, r]));
  return { list, byId, update, seat(id, t) { const r = byId[id] || byId[id + '-0'] || byId.viper; return r.F(r.uAt(t)); }, resize(w, h, dpr) { if (bulbMat) bulbMat.uniforms.uPx.value = dpr; lampM.uniforms.uPx.value = dpr; } };
}
