// The ride: one painted steel coaster that runs through the five worlds. Transparent canvas, the picture is behind it.
// What makes it look built: a tri-tube track with real struts and bolted flanges, clear-coated paint with noise-made roughness and normal maps,
// reflections taken from the picture of the world you are in, a shadow-casting light that travels with you, and small bulbs that chase along the rails.
import * as THREE from 'three';
const V = THREE.Vector3, up = new V(0, 1, 0);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
// one paint, one light and one haze per world
export const LOOK = [
  { paint: '#c4162f', bulb: '#ffd9a0', sun: '#ffc9a8', haze: '#4a2a63', amb: '#9a8cff' },   // over the clouds
  { paint: '#0f8f63', bulb: '#ffb56b', sun: '#b8ffd8', haze: '#0d2f2c', amb: '#4fd2a0' },   // neon jungle
  { paint: '#0d6fb8', bulb: '#ffc27a', sun: '#ffd2a0', haze: '#0c2a44', amb: '#5fb8ff' },   // under the sea
  { paint: '#e07a18', bulb: '#ffe0b0', sun: '#ffb27a', haze: '#5c1f10', amb: '#ff8a5c' },   // red valley
  { paint: '#8a4fe0', bulb: '#ffd0f0', sun: '#ffd6ff', haze: '#3a2350', amb: '#c9a0ff' },   // last ride
];
const N = LOOK.length;
export const stageOf = (s) => { let v = 0; for (let i = 1; i < N; i++) v += smooth(i / N - .022, i / N + .05, s); return v; };

// ---------- procedural surface: fractal noise to height, height to normal, wear to roughness ----------
export function surface(size = 512) {
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const grid = (n) => Float32Array.from({ length: n * n }, rnd), layers = [8, 16, 32, 64, 128, 256].map((n) => [n, grid(n)]);
  const at = ([n, g], u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, e = a * a * (3 - 2 * a), f = b * b * (3 - 2 * b), q = (p, r) => g[((r % n) + n) % n * n + ((p % n) + n) % n]; return mix(mix(q(i, j), q(i + 1, j), e), mix(q(i, j + 1), q(i + 1, j + 1), e), f); };
  const H = new Float32Array(size * size), R = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x / size, v = y / size; let big = 0, fine = 0;
    big = at(layers[0], u, v) * .5 + at(layers[1], u, v) * .3 + at(layers[2], u, v) * .2; fine = at(layers[4], u, v) * .6 + at(layers[5], u, v) * .4;
    H[y * size + x] = fine * .7 + big * .6; R[y * size + x] = clamp(.42 + (big - .5) * 1.5 + (fine - .5) * .35); }
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = size; return c; }, n = cv(), r = cv(), ni = n.getContext('2d').createImageData(size, size), ri = r.getContext('2d').createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const k = (y * size + x) * 4, h = (a, b) => H[((b + size) % size) * size + ((a + size) % size)], dx = (h(x - 1, y) - h(x + 1, y)) * 2.2, dy = (h(x, y - 1) - h(x, y + 1)) * 2.2, l = Math.hypot(dx, dy, 1);
    ni.data.set([(dx / l * .5 + .5) * 255, (dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], k); const g = R[y * size + x] * 255; ri.data.set([g, g, g, 255], k); }
  n.getContext('2d').putImageData(ni, 0, 0); r.getContext('2d').putImageData(ri, 0, 0);
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  return { normal: tex(n), rough: tex(r) };
}

export function course(canvas, { reduce, worlds, phone, film = null }) {   // film: () => ms, when a film page keeps the time
  const curve = new THREE.CatmullRomCurve3([[0, 28, 6], [0, 28, -24], [2, 37, -52], [14, 48, -74], [37, 45, -85], [57, 17, -117], [54, 8, -148], [26, 16, -177], [-5, 32, -193], [-22, 31, -218], [-33, 9, -238], [-64, 4, -271], [-74, 23, -295], [-67, 44, -316], [-42, 46, -331], [-26, 21, -361], [-39, 14, -387], [-49, 25, -412], [-31, 34, -438], [11, 23, -456], [44, 9, -480], [53, 18, -506], [40, 39, -524], [11, 41, -554], [-4, 18, -580], [-5, 10, -623], [-5, 8, -678]].map((a) => new V(...a)));
  curve.arcLengthDivisions = 2600; curve.updateArcLengths();
  const n = Math.floor(curve.getLength() / .77), total = n - 84, frames = [];
  for (let j = 0; j <= n; j++) { const t = j / n, fwd = curve.getTangentAt(t), p = curve.getPointAt(t), side = fwd.clone().cross(up).normalize();
    const turn = curve.getTangentAt(clamp(t + .015)).sub(curve.getTangentAt(clamp(t - .015))).dot(side), roll = clamp(turn * 1.12, -.82, .82); side.applyAxisAngle(fwd, roll);
    const top = side.clone().cross(fwd).normalize(), at = (x, y, z = 0) => p.clone().addScaledVector(side, x).addScaledVector(top, y).addScaledVector(fwd, z);
    const ring = (j > 94 && j < 150 || j > 377 && j < 424 || j > 623 && j < 694 || j > total - 78 && j < total - 14) && j % 8 === 0;
    frames.push({ p, side, top, fwd, at, ring, roll }); }
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!film, powerPreference: 'high-performance' });
  if (!gl) { canvas.dataset.mode = 'none'; return (t) => { const f = frames[Math.floor(clamp(t) * (total - 1))]; return [f.roll, f.fwd.x, f.fwd.y]; }; }   // no WebGL: the pictures still travel
  const R = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true }); R.setClearColor(0, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const shadows = !phone; R.shadowMap.enabled = shadows; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .12, 170); scene.fog = new THREE.FogExp2(0x4a2a63, .0118);
  const hemi = new THREE.HemisphereLight(0x9a8cff, 0x0a0610, .55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc9a8, 3.4); scene.add(sun, sun.target);
  if (shadows) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; }
  const rim = new THREE.PointLight(0xffffff, 26, 26, 1.6); scene.add(rim);

  // reflections: each world lights the steel with its own picture
  const pm = new THREE.PMREMGenerator(R), env = []; let shown = -1;
  worlds.forEach((img, i) => { const make = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.drawImage(img, 0, 60, 1024, 340); const g = x.createLinearGradient(0, 380, 0, 512); g.addColorStop(0, 'transparent'); g.addColorStop(.4, '#07060d'); x.fillStyle = g; x.fillRect(0, 380, 1024, 132); x.drawImage(img, 0, 0, img.naturalWidth, 4, 0, 0, 1024, 62);
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; env[i] = pm.fromEquirectangular(t).texture; t.dispose(); shown = -1; }; img.complete && img.naturalWidth ? make() : img.addEventListener('load', make, { once: true }); });

  const S = surface(phone ? 256 : 512), rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
  const paintMat = (x, y, o = {}) => new THREE.MeshPhysicalMaterial({ color: LOOK[0].paint, metalness: .12, roughness: .5, roughnessMap: rep(S.rough, x, y), normalMap: rep(S.normal, x, y), normalScale: new THREE.Vector2(.32, .32), clearcoat: 1, clearcoatRoughness: .16, envMapIntensity: 1.9, ...o });
  const paint = paintMat(n / 5, 1), paintB = paintMat(1, 1), steel = new THREE.MeshStandardMaterial({ color: 0xd9dbe4, metalness: 1, roughness: .34, roughnessMap: rep(S.rough, n / 3, 1), envMapIntensity: 1.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1a24, metalness: .75, roughness: .5, roughnessMap: rep(S.rough, 2, 6), normalMap: rep(S.normal, 2, 6), normalScale: new THREE.Vector2(.5, .5), envMapIntensity: 1.1 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x9b9ba8, metalness: 1, roughness: .3, envMapIntensity: 1.4 });
  const tubes = [], tube = (pts, r, mat, rad) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length - 1, r, rad, false), o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = shadows; o.frustumCulled = false; scene.add(o); tubes.push([g, rad * 6]); };
  const Q = phone ? 8 : 14;
  for (const d of [-1, 1]) { tube(frames.map((f) => f.at(d * 1.12, 0)), .13, paint, Q); tube(frames.map((f) => f.at(d * 1.12, .122)), .034, steel, 6); }   // the rail and the bright strip the wheels polish
  tube(frames.map((f) => f.at(0, -1.02)), .33, paint, Q + 4);                                                                                                   // the spine
  tube(frames.map((f) => f.at(.36, -.78)), .035, dark, 5);                                                                                                       // cable run
  const X = new V(), tmp = new THREE.Object3D(), basis = (f) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.side, f.top, f.fwd.clone().negate()));
  const set = (geom, mat, build, cast = true) => { const L = []; frames.forEach((f, j) => build(f, j, (pos, quat, a = 1, b = 1, c = 1) => L.push([pos, quat, a, b, c]))); const o = new THREE.InstancedMesh(geom, mat, L.length);
    L.forEach(([p, q, a, b, c], i) => { tmp.position.copy(p); tmp.quaternion.copy(q); tmp.scale.set(a, b, c); tmp.updateMatrix(); o.setMatrixAt(i, tmp.matrix); }); o.frustumCulled = false; o.castShadow = o.receiveShadow = shadows && cast; scene.add(o); return o; };
  const between = (a, b) => [a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, X.copy(b).sub(a).normalize()), a.distanceTo(b)];
  // struts from the spine up to each rail, a cross bar, and a gusset plate where they meet
  set(new THREE.CylinderGeometry(.062, .085, 1, phone ? 6 : 10), paintB, (f, j, put) => { if (j % 2) return; for (const d of [-1, 1]) { const [p, q, l] = between(f.at(d * .2, -.84), f.at(d * 1.07, -.08)); put(p, q, 1, l, 1); } });
  set(new THREE.CylinderGeometry(.05, .05, 1.96, 8), paintB, (f, j, put) => { if (j % 2) return; put(f.at(0, -.13), basis(f).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), Math.PI / 2))); });
  set(new THREE.BoxGeometry(.05, .26, .34), dark, (f, j, put) => { if (j % 2) return; for (const d of [-1, 1]) put(f.at(d * .99, -.12), basis(f)); });
  // every twelfth frame two lengths of track meet: flanges with six bolts
  const flange = new THREE.CylinderGeometry(1, 1, .09, phone ? 14 : 24), turnX = new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), Math.PI / 2);
  set(flange, dark, (f, j, put) => { if (j % 12) return; put(f.at(0, -1.02), basis(f).multiply(turnX), .47, 1.5, .47); for (const d of [-1, 1]) put(f.at(d * 1.12, 0), basis(f).multiply(turnX), .19, 1.2, .19); });
  if (!phone) set(new THREE.CylinderGeometry(.035, .035, .2, 6), bolt, (f, j, put) => { if (j % 12) return; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; put(f.at(Math.cos(a) * .4, -1.02 + Math.sin(a) * .4), basis(f).multiply(turnX)); } }, false);
  // columns to the ground, with a collar
  const down = new THREE.Quaternion();
  set(new THREE.CylinderGeometry(.24, .34, 1, phone ? 10 : 20), paintB, (f, j, put) => { if (j % 18 !== 6) return; const a = f.at(0, -1.3), b = a.clone().add(new V(f.side.x * 3.4 * Math.sign(f.roll || 1) * Math.min(1, Math.abs(f.roll) * 2), -(f.p.y + 34), f.side.z * 3.4 * Math.sign(f.roll || 1) * Math.min(1, Math.abs(f.roll) * 2))), [p, q, l] = between(b, a); put(p, q, 1, l, 1); });
  set(new THREE.CylinderGeometry(.5, .42, .5, phone ? 10 : 20), dark, (f, j, put) => { if (j % 18 === 6) put(f.at(0, -1.42), down); });
  // hoops: a painted steel ring with a second, thinner ring and struts, dressed in bulbs
  const HR = 5.1, hoop = (r, s) => new THREE.TorusGeometry(r, s, phone ? 8 : 14, phone ? 48 : 96), C = (f, a, r = HR, z = 0) => f.at(Math.cos(a) * r, 1.05 + Math.sin(a) * r, z);
  set(hoop(HR, .17), paintB, (f, j, put) => { if (f.ring) put(f.at(0, 1.05), basis(f)); });
  set(hoop(HR + .62, .07), paintB, (f, j, put) => { if (f.ring) put(f.at(0, 1.05), basis(f)); });
  set(new THREE.CylinderGeometry(.045, .045, 1, 6), paintB, (f, j, put) => { if (!f.ring) return; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, b = (k + .5) / 24 * Math.PI * 2; let r = between(C(f, a), C(f, b, HR + .62)); put(r[0], r[1], 1, r[2], 1); r = between(C(f, b, HR + .62), C(f, a + Math.PI / 12)); put(r[0], r[1], 1, r[2], 1); } });
  // bulbs: small, warm, and they chase. aP is each bulb's place in the run
  const uT = { value: 0 }, bulbs = (geom, build) => { const P = [], m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), o = set(geom, m, (f, j, put) => build(f, j, (p, ph) => { P.push(ph); put(p, down); }), false); geom.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(P), 1));
    m.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = 'attribute float aP;uniform float uT;varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', 'float c=fract(aP-uT);vL=.34+.95*smoothstep(.62,1.,c);vec3 transformed=position*(.86+.3*smoothstep(.7,1.,c));'); s.fragmentShader = 'varying float vL;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=vL;\n#include <opaque_fragment>'); }; return m; };
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.16, '#ffffffb0'); g.addColorStop(.42, '#ffffff2e'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const pos = [], ph = [], bulbRail = (f, j, put) => { if (j % 2) return; for (const d of [-1, 1]) { const p = f.at(d * 1.33, -.1); put(p, j * .021); pos.push(...p.toArray()); ph.push(j * .021); } }, bulbRing = (f, j, put) => { if (!f.ring) return; for (let k = 0; k < 40; k++) { const p = C(f, k / 40 * Math.PI * 2, HR - .2, .06); put(p, k / 10 + j * .04); pos.push(...p.toArray()); ph.push(k / 10 + j * .04); } };
  const mb = [bulbs(new THREE.SphereGeometry(.05, 8, 6), bulbRail), bulbs(new THREE.SphereGeometry(.085, 10, 8), bulbRing)];
  // the halo round each bulb is a sprite, so nothing needs a bloom pass over the picture
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('aP', new THREE.Float32BufferAttribute(ph, 1));
  const halo = new THREE.PointsMaterial({ map: glowTex, size: .95, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55, toneMapped: false }); halo.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = 'attribute float aP;uniform float uT;varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=.2+.9*smoothstep(.62,1.,fract(aP-uT));'); s.fragmentShader = 'varying float vL;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a*=vL;\n#include <opaque_fragment>'); };
  const hp = new THREE.Points(hg, halo); hp.frustumCulled = false; scene.add(hp);
  // dust in the lights
  const dust = [], rnd = (() => { let s = 43; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); frames.forEach((f) => { for (let k = 0; k < 4; k++) dust.push(...f.at((rnd() > .5 ? 1 : -1) * (1.8 + rnd() * 22), rnd() * 24 - 9).toArray()); });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dust, 3)); scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ map: glowTex, size: .22, opacity: .6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

  let w = 0, h = 0, ratio = film ? 1 : Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.75), slow = 0;
  const size = () => { const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H || (W === w && H === h)) return; w = W; h = H; cam.aspect = w / h; R.setPixelRatio(ratio); R.setSize(w, h, false); };
  const col = {}, A = new THREE.Color(), B = new THREE.Color(), M = new THREE.Color(), MID = ['#c98a1a', '#0c8f9a', '#b03a9a', '#e0507a', '#8a4fe0'], tone = (k, v) => { const i = Math.min(N - 1, Math.floor(v)), j = Math.min(N - 1, i + 1); A.set(LOOK[i][k]); B.set(LOOK[j][k]); const q = v - i; if (k !== 'paint') return A.lerp(B, q); return q < .5 ? A.lerp(M.set(MID[i]), q * 2) : A.copy(M.set(MID[i])).lerp(B, q * 2 - 1); };
  const lerp = (a, b, k) => a.clone().lerp(b, k); const ms = film || (() => performance.now()); let clock = ms(), run = 0;
  return function draw(t, pointer, speed) {
    size(); const now = ms(), dt = Math.min(.1, (now - clock) / 1000); clock = now;
    // a slow machine gets fewer pixels, never fewer frames
    if (dt > .034 && !reduce && !film) { if (++slow > 40 && ratio > .9) { ratio = Math.max(.9, ratio - .25); slow = 0; w = 0; size(); } } else slow = Math.max(0, slow - 1);
    run += dt * .55 + Math.min(.06, speed * 2.4); uT.value = film ? now * .00085 : reduce ? .3 : run;
    const k = clamp(t) * (total - 1) + 1, b = Math.floor(k), a = k - b, f = frames[b], s = frames[b + 1], top = lerp(f.top, s.top, a).normalize(), fwd = lerp(f.fwd, s.fwd, a).normalize(), side = lerp(f.side, s.side, a).normalize(), base = lerp(f.p, s.p, a);
    const eye = base.clone().addScaledVector(top, 1.62), look = curve.getPointAt((k + 7) / n).addScaledVector(top, 1.16);
    cam.up.copy(up).lerp(top, reduce ? .05 : .88).normalize(); if (!reduce) look.addScaledVector(side, pointer.x * .47).addScaledVector(top, -pointer.y * .27);
    const shake = reduce ? 0 : clamp(speed * 26) * .012; eye.addScaledVector(side, Math.sin(now * .061) * shake).addScaledVector(top, Math.sin(now * .083) * shake);
    cam.position.copy(eye); cam.lookAt(look); cam.fov = (w < h ? 80 : 68) + clamp(speed * 32) * 6; cam.updateProjectionMatrix();
    const v = stageOf(t), near = Math.round(v); if (near !== shown && env[near]) { scene.environment = env[near]; shown = near; } scene.environmentIntensity = 1 - .55 * Math.sin(Math.PI * (v % 1));
    paint.color.copy(tone('paint', v)); paintB.color.copy(paint.color); mb.forEach((m) => m.color.copy(tone('bulb', v))); halo.color.copy(tone('bulb', v)); sun.color.copy(tone('sun', v)); hemi.color.copy(tone('amb', v)); scene.fog.color.copy(tone('haze', v)); rim.color.copy(tone('bulb', v));
    sun.target.position.copy(base).addScaledVector(fwd, 14); sun.position.copy(sun.target.position).add(X.set(-16, 34, 14)); rim.position.copy(eye).addScaledVector(fwd, 5).addScaledVector(top, 2.2);
    for (const [g, d] of tubes) g.setDrawRange(Math.max(0, b - 8) * d, Math.min(n - Math.max(0, b - 8), 215) * d);
    R.render(scene, cam); return [f.roll, fwd.x, fwd.y];
  };
}
