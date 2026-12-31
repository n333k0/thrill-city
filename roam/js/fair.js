// The funfair: a big wheel in neon, a ring of striped tents under strings of bulbs, and arches of light over the paths.
// Drawn for this concept: none of it stood in the 2025 park. It registers itself as a landmark so the map can pin it.
import { THREE, H, U, lit, emit, rng, inPark, boxAt, tint, merge, beam, clamp, lerp } from './core.js?r=2';
import { NAV } from './nav.js?r=2';
import { ART, FOOD, ESS } from './data.js?r=2';
import { toW } from './units.js?r=2';

export function build(W) {
  const mob = W.q.mobile, R = rng(77), C = (h) => new THREE.Color(h), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const PINK = C('#ff3f92'), TEAL = C('#2fd6e6'), AMBER = C('#ffb24a'), VIO = C('#8a5cff'), CREAM = C('#fff0d8');
  const rides = W.mods.rides?.list || [], stages = W.mods.stages?.list || [], marks = W.mods.landmarks?.list || [];
  // every stretch of track, so nothing is built through a coaster
  const track = []; for (const r of rides) for (let d = 0; d < r.len; d += 6) { const f = r.F(d / r.len); track.push([f.P.x, f.P.z, f.P.y - H(f.P.x, f.P.z)]); }
  const clear = (x, z, rad, maxH = 80) => { for (const t of track) if (t[2] < maxH && Math.hypot(t[0] - x, t[1] - z) < rad) return false; return true; };
  const solid = [], cloth = [], bulbs = [], ticks = [], pmats = [];
  const neonMat = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uBeat: U.uBeat },
    vertexShader: 'attribute vec3 color; attribute vec2 aN; varying vec3 vC; varying vec2 vN; void main() { vC = color; vN = aN; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // aN.x: how far along the tube (0 to 1), aN.y: which tube. Light runs along it in waves, and the whole thing swells on the kick
    fragmentShader: 'uniform float uTime; uniform float uBeat; varying vec3 vC; varying vec2 vN; void main() { float w = 0.5 + 0.5 * sin(vN.x * 6.283 * 2.0 - uTime * 2.4 + vN.y * 1.7); float k = 1.0 - uBeat; gl_FragColor = vec4(vC * (1.15 + 1.5 * w * w + 0.5 * k * k), 1.0); }' });
  const neon = []; // geometry with colour and aN
  const tube = (a, b, t, col, id) => { const g = beam(a, b, t); tint(g, col); const n = g.attributes.position.count, an = new Float32Array(n * 2), A = a.isVector3 ? a : V(...a), B = b.isVector3 ? b : V(...b), d = B.clone().sub(A), L2 = d.lengthSq(); for (let i = 0; i < n; i++) { const p = V(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)).sub(A); an[i * 2] = clamp(p.dot(d) / L2); an[i * 2 + 1] = id; } g.setAttribute('aN', new THREE.BufferAttribute(an, 2)); return g; };
  const strip = (g) => { g.deleteAttribute('normal'); g.deleteAttribute('uv'); return g; };

  // ----- where the wheel can stand: open ground, near a path, away from every coaster and stage -----
  const named = [...ART, ...FOOD, ...ESS].map((p) => toW(p.g[0], p.g[1]));
  let best = null;
  for (let x = -560; x <= 560; x += 14) for (let z = -640; z <= 520; z += 14) {
    if (!inPark(x, z, -50) || !clear(x, z, 52)) continue; if (stages.some((s) => Math.hypot(s.pos.x - x, s.pos.z - z) < 130) || marks.some((l) => Math.hypot(l.pos.x - x, l.pos.z - z) < 80)) continue;
    if (named.some((p) => Math.hypot(p[0] - x, p[1] - z) < 62)) continue;
    const h0 = H(x, z); let slope = 0; for (let a = 0; a < 6.28; a += 0.8) slope = Math.max(slope, Math.abs(H(x + Math.cos(a) * 34, z + Math.sin(a) * 34) - h0)); if (slope > 5) continue;
    const n = NAV.nearest(x, z), np = NAV.pts[n], dn = Math.hypot(np[0] - x, np[1] - z); if (dn > 95 || dn < 30) continue;
    const score = dn * 0.6 + Math.hypot(x + 40, z + 70) * 0.22 + slope * 6; if (!best || score < best.score) best = { x, z, score, n, np };
  }
  const list = W.mods.landmarks?.list; W.keepOut = W.keepOut || [];
  if (best) {
    const { x, z, np } = best, y = H(x, z), Rw = mob ? 27 : 30, hub = Rw + 7, yaw = Math.atan2(np[0] - x, np[1] - z);
    W.surf.plaza(x, z, 38, 'pavers'); W.surf.path([[x, z], np], 9); W.keepOut.push({ x, z, r: 48 });
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = yaw + Math.PI / 2; W.scene.add(grp);   // the axle points at the path, so you meet the wheel face on
    // the frame it hangs from
    const legs = []; for (const s of [-1, 1]) for (const f of [-1, 1]) legs.push(tint(beam([s * 2.4, hub, 0], [s * 5.5, 0, f * 13], 0.9), C('#2a2740'))); legs.push(tint(beam([-2.8, hub, 0], [2.8, hub, 0], 1.3), C('#3a3654')));
    for (const s of [-1, 1]) for (const f of [-1, 1]) legs.push(tint(boxAt(2.6, 0.8, 2.6, s * 5.5, 0.4, f * 13), C('#1c1a28')));
    grp.add(new THREE.Mesh(merge(legs), lit({ vertexColors: true, rim: 0.5 })));
    const legNeon = []; let id = 0; for (const s of [-1, 1]) for (const f of [-1, 1]) legNeon.push(strip(tube([s * 2.75, hub, 0.5 * f], [s * 6.0, 0.6, f * 13.4], 0.16, f > 0 ? PINK : TEAL, id++)));
    // the wheel itself turns as one piece
    const wheel = new THREE.Group(); wheel.position.set(0, hub, 0); grp.add(wheel);
    const steel = [], wn = [], N = 24;
    for (const s of [-1, 1]) {
      const zx = s * 1.9;
      for (let i = 0; i < N; i++) { const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, p0 = V(zx, Math.sin(a0) * Rw, Math.cos(a0) * Rw), p1 = V(zx, Math.sin(a1) * Rw, Math.cos(a1) * Rw);
        steel.push(tint(beam(p0, p1, 0.28), C('#3a3654')));
        wn.push(strip(tube(p0.clone().multiplyScalar(1.012), p1.clone().multiplyScalar(1.012), 0.2, i % 2 ? PINK : CREAM, 40 + i * 0.26)));
        const q0 = p0.clone().multiplyScalar(0.62), q1 = p1.clone().multiplyScalar(0.62); q0.x = q1.x = zx; wn.push(strip(tube(q0, q1, 0.14, TEAL, 60 + i * 0.26)));
        wn.push(strip(tube(V(zx, 0, 0), p0, 0.12, [PINK, AMBER, TEAL, VIO][i % 4], i * 0.52)));
        if (s > 0) steel.push(tint(beam(V(-1.9, p0.y, p0.z), V(1.9, p0.y, p0.z), 0.2), C('#3a3654')));
      }
    }
    { const hubg = new THREE.CylinderGeometry(2.2, 2.2, 5, 20); hubg.rotateZ(Math.PI / 2); steel.push(tint(hubg, C('#4a4668'))); }
    wheel.add(new THREE.Mesh(merge(steel), lit({ vertexColors: true, rim: 0.6 })));
    wheel.add(emit(new THREE.Mesh(merge(wn), neonMat))); grp.add(emit(new THREE.Mesh(merge(legNeon), neonMat)));
    // the cars stay level while the wheel turns
    const carG = (() => { const b = new THREE.CylinderGeometry(1.25, 1.0, 1.5, 8); b.translate(0, -2.6, 0); const top = new THREE.ConeGeometry(1.45, 0.7, 8); top.translate(0, -0.9, 0); const arm = boxAt(0.1, 1.0, 0.1, 0, -0.45, 0); return merge([tint(b, C('#ffffff')), tint(top, C('#ffffff')), tint(arm, C('#55506e'))].map((g) => { g.deleteAttribute('uv'); return g.toNonIndexed(); })); })();
    const cars = new THREE.InstancedMesh(carG, lit({ vertexColors: true, rim: 0.7, frag: 'outgoingLight += diffuseColor.rgb * 0.55;' }), N); const cm = new THREE.Matrix4(), cc = new THREE.Color();
    for (let i = 0; i < N; i++) cars.setColorAt(i, cc.copy([PINK, TEAL, AMBER, VIO][i % 4]).multiplyScalar(1.1)); cars.frustumCulled = false; grp.add(emit(cars));
    // bulbs round the rim
    const nb = mob ? 72 : 144, bp = new Float32Array(nb * 3), bph = new Float32Array(nb); for (let i = 0; i < nb; i++) { const a = (i / nb) * Math.PI * 2; bp.set([(i % 2 ? 1 : -1) * 2.15, Math.sin(a) * (Rw + 0.5), Math.cos(a) * (Rw + 0.5)], i * 3); bph[i] = i / nb; }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('aP', new THREE.BufferAttribute(bph, 1));
    const bmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
      vertexShader: 'attribute float aP; uniform float uTime; uniform float uPx; varying float vK; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vK = 0.45 + 0.55 * step(0.5, fract(aP * 12.0 - uTime * 0.6)); gl_PointSize = clamp(uPx * 150.0 / -mv.z, 1.5, 22.0); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vK; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * vK * smoothstep(0.5, 0.08, d) * 1.6, 1.0); }' });
    pmats.push(bmat); const rimBulbs = new THREE.Points(bg, bmat); rimBulbs.frustumCulled = false; wheel.add(emit(rimBulbs));
    ticks.push((dt, t) => { const a = t * 0.085; wheel.rotation.x = a; for (let i = 0; i < N; i++) { const b = (i / N) * Math.PI * 2 - a; cm.makeTranslation(0, hub + Math.sin(b) * Rw, Math.cos(b) * Rw); cars.setMatrixAt(i, cm); } cars.instanceMatrix.needsUpdate = true; });
    for (const [c, k, r] of [[PINK, 1.15, 58], [TEAL, 0.8, 42], [AMBER, 0.7, 26]]) W.lm.light(x, z, r, c, k);
    // a ring of striped tents round the wheel, each under its own hoop of bulbs
    const nt = mob ? 6 : 8, tentCols = [[PINK, CREAM], [TEAL, CREAM], [AMBER, C('#d8263c')], [VIO, CREAM]];
    for (let i = 0; i < nt; i++) {
      const a = yaw + Math.PI + (i - (nt - 1) / 2) * (4.6 / nt), tx = x + Math.sin(a) * 41, tz = z + Math.cos(a) * 41, ty = H(tx, tz); if (!clear(tx, tz, 9, 14)) continue;
      const [c1, c2] = tentCols[i % 4], seg = 12, rad = 4.6, wall = 2.7, top = 6.4, pos = [], col = [];
      for (let k = 0; k < seg; k++) { const a0 = (k / seg) * 6.2832, a1 = ((k + 1) / seg) * 6.2832, c = k % 2 ? c1 : c2, x0 = Math.cos(a0) * rad, z0 = Math.sin(a0) * rad, x1 = Math.cos(a1) * rad, z1 = Math.sin(a1) * rad;
        pos.push(x0, wall, z0, x1, wall, z1, 0, top, 0); for (let n = 0; n < 3; n++) col.push(c.r, c.g, c.b);
        if (!(k >= 2 && k <= 3)) { pos.push(x0, 0, z0, x1, 0, z1, x1, wall, z1, x0, 0, z0, x1, wall, z1, x0, wall, z0); const w = k % 2 ? c2 : c1; for (let n = 0; n < 6; n++) col.push(w.r * 0.8, w.g * 0.8, w.b * 0.8); }
        bulbs.push(tx + x0 * 1.02, ty + wall + 0.05, tz + z0 * 1.02, 1, 0.82, 0.55, R()); bulbs.push(tx + (x0 + x1) * 0.51, ty + wall + 0.05, tz + (z0 + z1) * 0.51, 1, 0.82, 0.55, R()); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.rotateY(a + Math.PI / 2); g.translate(tx, ty, tz); cloth.push(g);
      const fin = new THREE.SphereGeometry(0.32, 8, 6); fin.translate(tx, ty + top + 0.3, tz); solid.push(tint(fin.toNonIndexed(), c1).deleteAttribute('uv')); bulbs.push(tx, ty + top + 0.75, tz, c1.r * 1.4, c1.g * 1.4, c1.b * 1.4, 5);
      W.lm.light(tx, tz, 13, c1, 1.5); W.lm.light(tx, tz, 7, CREAM, 0.9); W.surf.block(tx, tz, 7.5, 7.5, a);
    }
    list?.push({ id: 'wheel', name: 'The wheel', kind: 'wheel', pos: V(x + Math.sin(yaw) * 20, H(x + Math.sin(yaw) * 20, z + Math.cos(yaw) * 20), z + Math.cos(yaw) * 20), top: V(x, y + hub + Rw, z) });
    W.surf.block(x, z, 14, 30, yaw + Math.PI / 2);
  }

  // ----- arches of light over the paths -----
  const arches = [], an = [];
  { const edges = NAV.edges.map(([a, b]) => { const A = NAV.pts[a], B = NAV.pts[b]; return { A, B, L: Math.hypot(B[0] - A[0], B[1] - A[1]) }; }).filter((e) => e.L > 34).sort((p, q) => q.L - p.L), want = mob ? 9 : 16; let id = 100;
    for (const e of edges) { if (arches.length >= want) break; const mx = (e.A[0] + e.B[0]) / 2, mz = (e.A[1] + e.B[1]) / 2; if (!inPark(mx, mz, -20) || !clear(mx, mz, 13, 13) || arches.some((p) => Math.hypot(p[0] - mx, p[1] - mz) < 115) || (best && Math.hypot(best.x - mx, best.z - mz) < 60)) continue;
      const dx = (e.B[0] - e.A[0]) / e.L, dz = (e.B[1] - e.A[1]) / e.L, px = -dz, pz = dx, y = H(mx, mz), r = 5.6, col = [PINK, TEAL, VIO, AMBER][arches.length % 4], col2 = [TEAL, PINK, AMBER, VIO][arches.length % 4]; arches.push([mx, mz]);
      const pt = (u, rr, off) => V(mx + px * Math.cos(u) * rr + dx * off, y + 2.4 + Math.sin(u) * rr, mz + pz * Math.cos(u) * rr + dz * off), n = 18;
      for (let i = 0; i < n; i++) { const u0 = (i / n) * Math.PI, u1 = ((i + 1) / n) * Math.PI; an.push(strip(tube(pt(u0, r, 0), pt(u1, r, 0), 0.2, col, id))); an.push(strip(tube(pt(u0, r - 0.55, 0), pt(u1, r - 0.55, 0), 0.11, col2, id + 0.5)));
        const b = pt((i + 0.5) / n * Math.PI, r + 0.42, 0); bulbs.push(b.x, b.y, b.z, 1, 0.84, 0.56, R()); }
      for (const s of [-1, 1]) { const bx = mx + px * s * r, bz = mz + pz * s * r, by = H(bx, bz); solid.push(tint(boxAt(0.5, 2.5 + (y - by), 0.5, bx, by + (2.5 + y - by) / 2, bz, Math.atan2(dx, dz)), C('#24223a'))); an.push(strip(tube(V(bx, by + 0.2, bz), V(bx, y + 2.4, bz), 0.2, col, id))); W.lm.light(bx, bz, 9, col, 1.6); W.surf.block(bx, bz, 1, 1, 0); }
      W.lm.light(mx, mz, 12, col2, 0.9); id += 3; }
  }
  if (an.length) { const m = new THREE.Mesh(merge(an), neonMat); m.frustumCulled = false; W.scene.add(emit(m)); }
  if (solid.length) { const m = new THREE.Mesh(merge(solid.map((g) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; })), lit({ vertexColors: true, rim: 0.5, side: THREE.DoubleSide, frag: 'outgoingLight += diffuseColor.rgb * 0.10;' })); m.frustumCulled = false; W.scene.add(m); }
  // canvas: lit from inside, so the stripes glow warm near the ground and the folds of the cloth show
  if (cloth.length) { const m = new THREE.Mesh(merge(cloth), lit({ vertexColors: true, rim: 0.5, grain: 0.1, sss: 0.9, ao: 0.5, side: THREE.DoubleSide, key: 'cloth',
    frag: 'float fold = 0.80 + 0.30 * vnoise3(vec3(vWP.x * 2.6, vWP.y * 0.22, vWP.z * 2.6)); outgoingLight = outgoingLight * fold + diffuseColor.rgb * vec3(1.0, 0.86, 0.66) * (0.08 + 0.30 * exp(-nlH * 0.30)) * fold;' })); m.frustumCulled = false; W.scene.add(m); }
  let pm = null;
  if (bulbs.length) { const n = bulbs.length / 7, p = new Float32Array(n * 3), c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { p.set(bulbs.slice(i * 7, i * 7 + 3), i * 3); c.set(bulbs.slice(i * 7 + 3, i * 7 + 7), i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4));
    pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
      vertexShader: 'attribute vec4 aC; uniform float uTime; uniform float uPx; varying vec3 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float tw = aC.a > 1.5 ? 1.0 : 0.6 + 0.4 * step(0.5, fract(aC.a * 7.0 + uTime * 0.9)); vC = aC.rgb * tw; gl_PointSize = clamp(uPx * (aC.a > 1.5 ? 420.0 : 170.0) / -mv.z, 1.5, 26.0); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.06, d) * 1.5, 1.0); }' });
    const pts = new THREE.Points(g, pm); pts.frustumCulled = false; W.scene.add(emit(pts)); }
  return { wheel: best, arches, update(dt, t) { for (const f of ticks) f(dt, t); }, resize(w, h, dpr) { const v = h * dpr / 900; if (pm) pm.uniforms.uPx.value = v; for (const m of pmats) m.uniforms.uPx.value = v; } };
}
