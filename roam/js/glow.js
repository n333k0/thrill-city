// The park's own light: plants along every path that glow and brighten as you walk past, and slow drifting spores above them.
import { THREE, H, U, rng, inPark, emit, fbm } from './core.js?r=2';
import { NAV } from './nav.js?r=2';

export function build(W) {
  const mob = W.q.mobile, R = rng(31), BIO = ['#19e6d2', '#ff3f92', '#8a5cff', '#2f9bff', '#9dff5a', '#ffb24a'].map((h) => new THREE.Color(h));
  const hue = (x, z) => BIO[Math.floor(fbm(x * 0.004 + 9, z * 0.004 + 2) * 9 + R() * 1.8) % (R() < 0.15 ? 6 : 4)];
  const ok = (x, z) => inPark(x, z, -4) && !W.surf.hard(x, z) && !W.surf.solid(x, z);
  const plants = [], spots = [];
  const clump = (x, z, n, s) => { const c = hue(x, z); let any = false; for (let i = 0; i < n; i++) { const px = x + (R() - 0.5) * 1.8, pz = z + (R() - 0.5) * 1.8; if (!ok(px, pz)) continue; plants.push([px, pz, s * (0.6 + R() * 0.9), c, R()]); any = true; } if (any) { spots.push([x, z, c]); if (R() < 0.5) W.lm.light(x, z, 3.2, c, 0.5); } };
  const step = mob ? 15 : 6.5;
  for (const [a, b] of NAV.edges) { const A = NAV.pts[a], B = NAV.pts[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) continue; const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, n = Math.max(1, Math.floor(L / step));
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { if (R() < 0.3) continue; const t = (i + R()) / n, off = 5.1 + R() * 2.6; clump(A[0] + (B[0] - A[0]) * t - dz * s * off, A[1] + (B[1] - A[1]) * t + dx * s * off, mob ? 2 : 3, 1); } }
  for (const t of W.trees || []) if (R() < (mob ? 0.25 : 0.55)) { const a = R() * 6.28, d = 1.2 + R() * 2.2; clump(t[0] + Math.cos(a) * d, t[1] + Math.sin(a) * d, 2, 1.25); }

  // one plant: a tuft of thin leaves that bend outwards
  const pos = [], aT = [], idx = [], NB = mob ? 4 : 6;
  for (let b = 0; b < NB; b++) { const a = (b / NB) * 6.2832 + (b % 2) * 0.4, lean = 0.35 + (b % 3) * 0.22, hgt = 1 - (b % 3) * 0.18, dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, base = pos.length / 3;
    for (let r = 0; r <= 3; r++) { const t = r / 3, w = 0.085 * (1 - t * 0.92), cx = dx * lean * t * t, cy = hgt * t, cz = dz * lean * t * t; pos.push(cx - px * w, cy, cz - pz * w, cx + px * w, cy, cz + pz * w); aT.push(t, t); if (r) { const k = base + r * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1)); g.setIndex(idx);
  const n = plants.length, gl = new Float32Array(n * 3), ph = new Float32Array(n); plants.forEach((p, i) => { gl.set(p[3].toArray(), i * 3); ph[i] = p[4]; });
  g.setAttribute('aGlow', new THREE.InstancedBufferAttribute(gl, 3)); g.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1));
  const uYou = { value: new THREE.Vector3(1e6, 0, 1e6) };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uYou },
    vertexShader: `attribute float aT; attribute vec3 aGlow; attribute float aPh; uniform float uTime; uniform vec3 uYou; varying vec3 vC; varying float vT; varying float vD;
      void main() { vec3 p = position; vec4 o = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float sw = sin(uTime * 1.3 + aPh * 6.28 + o.x * 0.2) * 0.13 * aT * aT; p.x += sw; p.z += sw * 0.6;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0); float near = 1.0 - smoothstep(2.0, 12.0, distance(o.xz, uYou.xz)); float br = 0.5 + 0.5 * sin(uTime * 0.9 + aPh * 40.0);
        vC = aGlow * (0.40 + 0.5 * br + near * 2.4); vT = aT; vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying vec3 vC; varying float vT; varying float vD; void main() { gl_FragColor = vec4(vC * (0.06 + 1.25 * pow(vT, 1.5)) * exp(-vD * 0.0015), 1.0); }' });
  const im = new THREE.InstancedMesh(g, mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  plants.forEach(([x, z, s, c, r], i) => { m.compose(new THREE.Vector3(x, H(x, z) - 0.02, z), q.setFromEuler(e.set(0, r * 6.28, 0)), new THREE.Vector3(s, s * (0.8 + r * 0.9), s)); im.setMatrixAt(i, m); });
  im.frustumCulled = false; im.renderOrder = 3; W.scene.add(im);

  // spores: small lights that rise from the plants and fade
  const ns = Math.min(spots.length * 2, mob ? 1400 : 5200), sp = new Float32Array(ns * 3), sc = new Float32Array(ns * 3), sa = new Float32Array(ns * 2);
  for (let i = 0; i < ns; i++) { const s = spots[Math.floor(R() * spots.length)], x = s[0] + (R() - 0.5) * 5, z = s[1] + (R() - 0.5) * 5; sp.set([x, H(x, z) + 0.3, z], i * 3); sc.set(s[2].toArray(), i * 3); sa.set([R(), 0.03 + R() * 0.05], i * 2); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aC', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(sa, 2));
  const smat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
    vertexShader: `attribute vec3 aC; attribute vec2 aS; uniform float uTime; uniform float uPx; varying vec3 vC;
      void main() { float k = fract(aS.x + uTime * aS.y); vec3 p = position + vec3(sin(uTime * 0.7 + aS.x * 50.0) * 1.4 * k, k * 7.5, cos(uTime * 0.6 + aS.x * 31.0) * 1.4 * k);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vC = aC * sin(k * 3.1416) * exp(mv.z * 0.004); gl_PointSize = clamp(uPx * 46.0 / -mv.z, 1.0, 7.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.0, d) * 1.6, 1.0); }' });
  const pts = new THREE.Points(sg, smat); pts.frustumCulled = false; pts.renderOrder = 3; W.scene.add(pts);
  W.plantCount = n;
  return { update() { const pl = W.mods.player; if (pl && W.cam?.mode === 'walk') uYou.value.copy(pl.pos); else uYou.value.set(1e6, 0, 1e6); }, resize(w, h, dpr) { smat.uniforms.uPx.value = h * dpr / 900; } };
}
