// The three stages: deck, roof, LED wall, side screens with the logo, speakers, moving beams, lasers, strobes, and a crowd that moves on the beat.
// API: W.mods.stages.list -> [{ id, name, color, pos (centre of the crowd), front (stage front), yaw, r (crowd radius) }]
import { THREE, toW, H, U, NIGHT_GLSL, lit, emit, boxAt, tint, merge, beam, rng, clamp, tex, person } from './core.js?r=2';
import { STAGE_SPOTS } from '../../v2/js/parkmap.js';
import { STAGE_AT } from './data.js?r=2';
import { Crowd } from './figures.js?r=1';

const DEF = [
  { id: 's1', name: 'Stage 01', color: '#2fd6e6', w: 50, h: 24, face: [1, 0.12], crowd: 2600, depth: 78 },
  { id: 's2', name: 'Stage 02', color: '#ffb24a', w: 38, h: 19, face: [0.2, -1], crowd: 1700, depth: 60 },
  { id: 's3', name: 'Stage 03', color: '#b56bff', w: 30, h: 16, face: [1, 0.35], crowd: 1200, depth: 50 },
];

export function build(W) {
  const mob = W.q.mobile, R = rng(31), solid = [], shine = [], list = [];
  const beamsA = [], laserA = [], strobeA = [], crowdA = [], bandA = [], walls = [];
  const dark = new THREE.Color('#0d0d12'), truss = new THREE.Color('#2a2a33'), deckC = new THREE.Color('#15151b');
  const logo = tex('../brand/logo/thrill-city-900.webp');

  DEF.forEach((d, si) => {
    const sp = STAGE_SPOTS[si], [sx, sz] = STAGE_AT[si] ? toW(...STAGE_AT[si]) : toW(sp.x, sp.z), fl = Math.hypot(d.face[0], d.face[1]), fx = d.face[0] / fl, fz = d.face[1] / fl, yaw = Math.atan2(fx, fz);
    const gy = H(sx, sz), col = new THREE.Color(d.color), w = d.w, h = d.h;
    // local (x across, z towards the crowd) to world
    const L = (x, z) => [sx + x * Math.cos(yaw) + z * Math.sin(yaw), sz - x * Math.sin(yaw) + z * Math.cos(yaw)];
    const P = (x, y, z) => { const [a, b] = L(x, z); return new THREE.Vector3(a, gy + y, b); };
    const B = (bw, bh, bd, x, y, z, c, ry = 0) => { const [a, b] = L(x, z); return tint(boxAt(bw, bh, bd, a, gy + y, b, yaw + ry), c); };
    // deck, wings, roof and its four towers
    solid.push(B(w + 6, 2.2, 16, 0, 1.1, -8, deckC), B(w + 10, 1.4, 17, 0, h + 0.7, -8, dark), B(w - 2, h * 0.9, 0.6, 0, 2.2 + h * 0.45, -15.6, dark));
    for (const s of [-1, 1]) for (const z of [-1.2, -14.8]) { solid.push(B(1.5, h, 1.5, s * (w / 2 + 2), h / 2, z, truss)); for (let y = 2; y < h; y += 3) solid.push(B(1.9, 0.16, 1.9, s * (w / 2 + 2), y, z, new THREE.Color('#4a4a55'))); }
    // roof truss lines, front and back, and the speaker stacks hung either side
    for (const z of [-0.6, -8, -15.4]) solid.push(B(w + 8, 0.5, 0.5, 0, h - 0.6, z, truss));
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) solid.push(B(2.2, 0.72, 1.5 + k * 0.05, s * (w / 2 - 2.5), h - 2.2 - k * 0.78, 0.4 + k * k * 0.035, new THREE.Color('#08080b')));
    // subs along the front, the barrier, the mixing tower in the crowd
    for (let x = -w / 2 + 2; x <= w / 2 - 2; x += 2.6) solid.push(B(2.3, 1.2, 1.4, x, 0.6, 1.2, new THREE.Color('#0a0a0e')));
    solid.push(B(w + 14, 1.15, 0.25, 0, 0.6, 5.2, new THREE.Color('#2b2b33')));
    const fz0 = d.depth * 0.52; solid.push(B(7, 0.4, 6, 0, 3.2, fz0, dark), B(7.4, 0.4, 6.4, 0, 6.4, fz0, dark)); for (const s of [-1, 1]) for (const t of [-1, 1]) solid.push(B(0.3, 6.4, 0.3, s * 3.4, 3.2, fz0 + t * 2.9, truss));
    shine.push(B(6.4, 0.5, 0.1, 0, 4.2, fz0 - 2.95, new THREE.Color('#ffd9a8').multiplyScalar(1.6)));
    // the big screen and the two side screens
    const [wx, wz] = L(0, -15.2); walls.push({ kind: 0, w: w * 0.72, h: h * 0.74, pos: new THREE.Vector3(wx, gy + 2.2 + h * 0.43, wz), yaw, col, seed: si });
    for (const s of [-1, 1]) { const [ax, az] = L(s * (w / 2 + 9.5), -3); walls.push({ kind: 1, w: 10.5, h: 14, pos: new THREE.Vector3(ax, gy + h * 0.5 + 1, az), yaw: yaw - s * 0.3, col, seed: si + s * 0.3 }); const [bx, bz] = L(s * (w / 2 + 9.5), -3.4); solid.push(tint(boxAt(11.3, 14.8, 0.5, bx, gy + h * 0.5 + 1, bz, yaw - s * 0.3), dark), tint(boxAt(0.6, h * 0.5, 0.6, bx, gy + h * 0.25 - 3, bz, yaw), truss)); }
    // edge of the roof and the deck in the stage's colour
    shine.push(B(w + 10.2, 0.22, 0.22, 0, h + 0.05, 0.55, col.clone().multiplyScalar(3)), B(w + 6.2, 0.18, 0.18, 0, 2.25, 0.05, col.clone().multiplyScalar(2.2)));
    for (const s of [-1, 1]) shine.push(B(0.2, h, 0.2, s * (w / 2 + 2.85), h / 2, -0.4, col.clone().multiplyScalar(2.4)));
    // moving beams along the roof (front and back rows) and a row on the deck
    const nb = mob ? 8 : 14;
    for (let i = 0; i < nb; i++) { const t = (i + 0.5) / nb - 0.5; beamsA.push({ p: P(t * (w + 4), h - 0.9, 0.2), yaw, col, seed: si * 7 + i, row: 0, t }); if (i % 2 === 0) beamsA.push({ p: P(t * (w - 6), 2.6, -9), yaw, col, seed: si * 7 + i + 50, row: 1, t }); }
    // lasers from the middle of the roof, strobes across the top of the screen
    const nl = mob ? 6 : 10; for (let i = 0; i < nl; i++) laserA.push({ p: P(0, h - 2.2, -1), yaw, seed: si * 3 + i, t: (i + 0.5) / nl - 0.5, col });
    for (let i = 0; i < 12; i++) strobeA.push({ p: P(((i + 0.5) / 12 - 0.5) * (w - 4), h - 1.6, 0.3), seed: si + i * 0.13 });
    // the crowd: packed at the barrier, thinning to the back
    const cz = d.depth * 0.46, [px, pz] = L(0, cz), n = Math.round(d.crowd * W.q.crowd);
    for (let i = 0; i < n; i++) {
      const r = Math.pow(R(), 0.72), z = 6.4 + r * d.depth, half = (w / 2 + 6) + z * 0.42, x = (R() * 2 - 1) * half * (0.55 + 0.45 * R()); if (Math.abs(x) < 4.4 && Math.abs(z - fz0) < 4) continue;
      const [a, b] = L(x, z); crowdA.push(a, H(a, b), b, yaw + Math.PI + (R() - 0.5) * 0.5, 0.86 + R() * 0.3, R(), si, 1 - r * 0.75);
      if (R() < 0.3) bandA.push(a, H(a, b) + 1.9 + R() * 0.5, b, R(), si);
    }
    W.surf.plaza(px, pz, d.depth * 0.62); W.surf.plaza(...L(0, 10), w * 0.62); { const [bx, bz] = L(0, -8); W.surf.block(bx, bz, w + 8, 18, yaw); }
    W.lm.light(px, pz, d.depth * 0.9, col, 0.5); W.lm.light(...L(0, 4), w * 0.7, '#ffffff', 0.35); W.lm.shade(...L(0, -8), w * 0.5, 0.5);
    const [bx, bz] = L(0, d.depth * 1.03); list.push({ id: d.id, name: d.name, label: sp.label, color: col, hex: d.color, back: new THREE.Vector3(bx, H(bx, bz), bz), pos: new THREE.Vector3(px, H(px, pz), pz), front: P(0, 0, 0), top: P(0, h + 4, -6), yaw, r: d.depth * 0.55, dir: new THREE.Vector3(fx, 0, fz), h });
  });

  const sm = new THREE.Mesh(merge(solid), lit({ vertexColors: true, rim: 0.45 })); sm.frustumCulled = false; W.scene.add(sm);
  const em = new THREE.Mesh(merge(shine), new THREE.MeshBasicMaterial({ vertexColors: true })); em.frustumCulled = false; W.scene.add(emit(em));

  // ----- screens: one shader, pictures made of light -----
  const wallMat = (wl) => new THREE.ShaderMaterial({ uniforms: { ...U, uCol: { value: wl.col }, uSeed: { value: wl.seed }, uKind: { value: wl.kind }, uLogo: { value: logo }, uAsp: { value: wl.w / wl.h } },
    vertexShader: 'varying vec2 vUv; varying vec3 vWP; varying vec3 vWN; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vWN = vec3(0.0, 1.0, 0.0); gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: /* glsl */`${NIGHT_GLSL} uniform vec3 uCol; uniform float uSeed, uKind, uAsp; uniform sampler2D uLogo; varying vec2 vUv;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() {
        vec2 p = (vUv - 0.5) * vec2(uAsp, 1.0); float t = uTime * 0.5 + uSeed * 9.0; float bar = floor(uTime * ${(124 / 240).toFixed(4)} / 4.0 + uSeed * 3.0); float mode = mod(bar, 4.0);
        vec3 pink = vec3(1.0, 0.25, 0.57), c = vec3(0.0); float kick = pow(1.0 - uBeat, 3.0);
        if (uKind > 0.5) {
          vec2 q = vUv; float g = 0.5 + 0.5 * sin(q.y * 9.0 - t * 2.0 + sin(q.x * 5.0 + t)); c = mix(uCol, pink, g) * 0.10 * (0.6 + kick);
          vec2 lu = (vUv - 0.5) * vec2(uAsp * 1.229, 1.0) * 1.5 + 0.5; if (lu.x > 0.0 && lu.x < 1.0 && lu.y > 0.0 && lu.y < 1.0) { vec4 l = texture2D(uLogo, lu); c = mix(c, l.rgb * 1.25, l.a); }
        } else if (mode < 1.0) { float r = length(p), a = atan(p.y, p.x); float rings = smoothstep(0.75, 1.0, sin(18.0 * r - t * 7.0)); float rays = smoothstep(0.55, 1.0, sin(a * 9.0 + t * 1.5)); c = uCol * rings * 1.5 + pink * rays * (1.0 - r) * 0.9; c += vec3(1.0) * smoothstep(0.16 + 0.1 * kick, 0.0, r) * 1.4; }
        else if (mode < 2.0) { float x = floor((vUv.x) * 26.0), hgt = 0.18 + 0.75 * abs(sin(x * 0.7 + t * 3.0)) * (0.55 + 0.45 * h21(vec2(x, floor(uTime * 4.13)))); float on = step(vUv.y, hgt) * step(0.12, fract(vUv.x * 26.0)); c = mix(uCol, pink, vUv.y / max(hgt, 0.01)) * on * 1.5; }
        else if (mode < 3.0) { vec2 g = p * 3.2; g.y += t * 1.4; float d = abs(fract(g.x + sin(g.y * 1.3) * 0.4) - 0.5); float l = smoothstep(0.09, 0.0, d); c = mix(pink, uCol, 0.5 + 0.5 * sin(g.y * 2.0)) * l * 1.6 + uCol * 0.06; }
        else { float z = 1.0 / (abs(p.y) + 0.08); vec2 g = vec2(p.x * z, z + t * 4.0); float l = smoothstep(0.90, 1.0, max(cos(g.x * 5.0), cos(g.y * 2.4))); c = mix(uCol, pink, step(0.0, p.y)) * l * clamp(abs(p.y) * 3.0, 0.0, 1.0) * 1.7; c += pink * smoothstep(0.03, 0.0, abs(p.y)) * 2.0; }
        c *= 0.75 + 0.5 * kick;
        // the dots of the screen, when you are near
        float near = 1.0 - smoothstep(30.0, 120.0, distance(cameraPosition, vWP)); vec2 cell = fract(vUv * vec2(uAsp, 1.0) * 150.0) - 0.5; c *= mix(1.0, smoothstep(0.5, 0.2, length(cell)) * 1.35, near * (1.0 - uKind * 0.5));
        gl_FragColor = vec4(nightFog(c, vWP), 1.0);
      }` });
  for (const wl of walls) { const m = new THREE.Mesh(new THREE.PlaneGeometry(wl.w, wl.h), wallMat(wl)); m.position.copy(wl.pos); m.rotation.y = wl.yaw; W.scene.add(emit(m)); }

  // ----- beams: cones of light that sweep, seen through haze -----
  {
    const g = new THREE.CylinderGeometry(1, 0.035, 1, 14, 1, true); g.translate(0, -0.5, 0); g.rotateX(-Math.PI / 2); // apex at the origin, opening along +z
    const n = beamsA.length, ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.setAttribute('position', g.attributes.position); ig.setAttribute('normal', g.attributes.normal); ig.instanceCount = n;
    const a = new Float32Array(n * 4), b = new Float32Array(n * 4), c = new Float32Array(n * 3);
    beamsA.forEach((o, i) => { a.set([o.p.x, o.p.y, o.p.z, o.yaw], i * 4); b.set([o.seed, o.row, o.t, 0], i * 4); c.set([o.col.r, o.col.g, o.col.b], i * 3); });
    ig.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); ig.setAttribute('aS', new THREE.InstancedBufferAttribute(b, 4)); ig.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3));
    const m = new THREE.Mesh(ig, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uBeat: U.uBeat },
      vertexShader: /* glsl */`attribute vec4 aP; attribute vec4 aS; attribute vec3 aC; uniform float uTime, uBeat; varying vec3 vC; varying float vL; varying vec3 vN; varying vec3 vV;
        mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
        mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
        void main() {
          float bar = floor(uTime * ${(124 / 240).toFixed(4)} + aS.y * 0.5), mode = mod(bar + floor(aS.x / 7.0), 3.0), t = uTime;
          float pan, tilt;
          if (mode < 1.0) { pan = aS.z * 1.5 + sin(t * 0.7 + aS.z * 6.0) * 0.5; tilt = -0.55 - 0.35 * sin(t * 0.9 + aS.x); }
          else if (mode < 2.0) { pan = sin(t * 1.3) * 0.9 * sign(aS.z + 0.001) + aS.z; tilt = -0.25 - 0.5 * abs(sin(t * 0.65 + aS.z * 3.0)); }
          else { pan = aS.z * 2.4; tilt = -0.9 + 0.75 * sin(t * 1.1 + abs(aS.z) * 5.0); }
          if (aS.y > 0.5) tilt = -1.15 + 0.3 * sin(t * 0.8 + aS.x);
          float len = mix(120.0, 70.0, aS.y), wid = len * 0.045;
          mat3 r = rotY(aP.w) * rotY(pan) * rotX(tilt);
          vec3 lp = position * vec3(wid, wid, len); vec3 wp = aP.xyz + r * lp; vL = position.z; vN = r * normalize(normal * vec3(1.0, 1.0, 0.05)); vV = normalize(cameraPosition - wp);
          float on = 0.55 + 0.45 * step(0.5, fract(aS.x * 0.37 + bar * 0.5)); vC = mix(aC, vec3(1.0, 0.25, 0.57), step(1.5, mod(bar + aS.x, 3.0)) * 0.8) * on * (0.7 + 0.5 * pow(1.0 - uBeat, 2.0));
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
      fragmentShader: 'varying vec3 vC; varying float vL; varying vec3 vN; varying vec3 vV; void main() { float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); float a = edge * pow(1.0 - vL, 1.6) * 0.34; gl_FragColor = vec4(vC * a, 1.0); }' }));
    m.frustumCulled = false; m.renderOrder = 5; W.scene.add(m);
  }
  // ----- lasers: thin fans over the crowd -----
  {
    const n = laserA.length, g = new THREE.PlaneGeometry(1, 1), ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.setAttribute('position', g.attributes.position); ig.instanceCount = n;
    const a = new Float32Array(n * 4), b = new Float32Array(n * 3), c = new Float32Array(n * 3);
    laserA.forEach((o, i) => { a.set([o.p.x, o.p.y, o.p.z, o.yaw], i * 4); b.set([o.seed, o.t, 0], i * 3); c.set([o.col.r, o.col.g, o.col.b], i * 3); });
    ig.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); ig.setAttribute('aS', new THREE.InstancedBufferAttribute(b, 3)); ig.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3));
    const m = new THREE.Mesh(ig, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uBeat: U.uBeat },
      vertexShader: /* glsl */`attribute vec4 aP; attribute vec3 aS; attribute vec3 aC; uniform float uTime, uBeat; varying vec3 vC; varying float vL; varying float vE;
        void main() { float bar = floor(uTime * ${(124 / 240).toFixed(4)} / 2.0), on = step(0.5, fract(bar * 0.5 + floor(aS.x / 3.0) * 0.25));
          float pan = aP.w + aS.y * (1.1 + 0.5 * sin(uTime * 0.6)) + sin(uTime * 0.9 + aS.x) * 0.12, tilt = -0.16 - 0.10 * sin(uTime * 1.7 + aS.y * 9.0);
          vec3 d = vec3(sin(pan) * cos(tilt), sin(tilt), cos(pan) * cos(tilt)); vec3 p0 = aP.xyz + d * (position.x + 0.5) * 150.0; vec3 side = normalize(cross(d, cameraPosition - p0));
          float wd = 0.10 + distance(cameraPosition, p0) * 0.0011; vec3 wp = p0 + side * position.y * wd; vL = position.x + 0.5; vE = position.y * 2.0; vC = mix(vec3(0.3, 1.0, 0.5), aC, 0.35) * on * 2.2; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
      fragmentShader: 'varying vec3 vC; varying float vL; varying float vE; void main() { float a = (1.0 - abs(vE)) * (1.0 - vL * 0.75); gl_FragColor = vec4(vC * a, 1.0); }' }));
    m.frustumCulled = false; m.renderOrder = 6; W.scene.add(m);
  }
  // ----- strobes -----
  const strobe = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.5, 0.3), new THREE.MeshBasicMaterial({ color: 0xffffff }), strobeA.length); const sm4 = new THREE.Matrix4();
  strobeA.forEach((o, i) => { sm4.makeTranslation(o.p.x, o.p.y, o.p.z); strobe.setMatrixAt(i, sm4); }); strobe.frustumCulled = false; W.scene.add(emit(strobe));

  // ----- the crowd: one mesh, thousands of people, moving on the beat -----
  let crowd = null;
  if (W.people) {
    // real bodies: everyone on a dance clip locked to the beat, livelier at the barrier, a few filming or just standing at the back
    const n = crowdA.length / 8, Rc = rng(77), beat = 30 / (2 * 60 / 124); crowd = new Crowd(W, W.people, n, { mode: 1 });
    for (let i = 0; i < n; i++) { const o = i * 8, e = crowdA[o + 7], r = Rc(); let clip = 'dance', fps = beat, ph = 0;
      if (r < 0.26) clip = 'dance'; else if (r < 0.40) clip = 'fist'; else if (r < 0.50) clip = 'fist2'; else if (r < 0.61) clip = 'sway'; else if (r < 0.61 + 0.17 * e) clip = 'jump'; else if (r < 0.84) clip = 'clap'; else if (r < 0.89) clip = 'film'; else if (r < 0.93) clip = 'film2'; else clip = e < 0.6 ? (Rc() < 0.5 ? 'idle' : 'talk') : 'sway';
      const c = W.people.clip[clip];
      if (clip === 'film' || clip === 'film2' || clip === 'idle' || clip === 'talk') { fps = c.fps * (0.85 + Rc() * 0.3); ph = Rc() * c.count; }
      else { if (Rc() < 0.12 && clip === 'dance') fps *= 0.5; ph = Math.floor(Rc() * 4) * 15 + (Rc() - 0.5) * 3 + c.count; }
      crowd.add(crowdA[o], crowdA[o + 1], crowdA[o + 2], crowdA[o + 3], crowdA[o + 4] * 0.98, crowdA[o + 5] * 97, clip, fps, ph); }
    W.thin = W.thin || []; W.thin.push((f) => crowd.thin(f));
  } else {
    const body = person();
    const n = crowdA.length / 8, ig = new THREE.InstancedBufferGeometry(); ig.index = body.index; ig.setAttribute('position', body.attributes.position); ig.setAttribute('normal', body.attributes.normal); ig.setAttribute('aPart', body.attributes.aPart); ig.instanceCount = n;
    const a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { a.set(crowdA.slice(i * 8, i * 8 + 4), i * 4); b.set(crowdA.slice(i * 8 + 4, i * 8 + 8), i * 4); }
    ig.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); ig.setAttribute('aS', new THREE.InstancedBufferAttribute(b, 4));
    const m = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: { ...U },
      vertexShader: /* glsl */`attribute vec4 aP; attribute vec4 aS; attribute float aPart; uniform float uTime, uBeat; varying vec3 vWP; varying vec3 vWN; varying vec3 vC; varying float vE;
        void main() { float c = cos(aP.w), s = sin(aP.w); vec3 p = position; vec3 nn = normal; float arm = step(0.5, aPart) * step(aPart, 2.5), side = aPart < 1.5 ? 1.0 : -1.0;
          // some hands are in the air and pump on the beat, the rest hang at the sides; they swap every few bars
          float up = step(0.55, fract(aS.y * 7.0 + floor(uTime * 0.26 + aS.y * 3.0) * 0.37)); float bt = pow(abs(sin((uTime * ${(124 / 60).toFixed(4)} + aS.y * 0.35) * 3.14159)), 1.6);
          float ang = arm * side * ((1.0 - up) * 2.55 - up * bt * 0.28); vec2 pv = vec2(side * 0.235, 1.34); float ca = cos(ang), sa = sin(ang);
          vec2 q = p.xy - pv; p.xy = mix(p.xy, pv + vec2(q.x * ca + q.y * sa, -q.x * sa + q.y * ca), arm); vec2 nq = nn.xy; nn.xy = mix(nn.xy, vec2(nq.x * ca + nq.y * sa, -nq.x * sa + nq.y * ca), arm);
          float jump = bt * 0.17 * aS.w * (0.5 + aS.y); p.y += jump * step(0.3, p.y); p.x += sin(uTime * 2.1 + aS.y * 40.0) * 0.04 * p.y;
          p *= aS.x; vec3 wp = aP.xyz + vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); vWP = wp; vWN = vec3(nn.x * c + nn.z * s, nn.y, -nn.x * s + nn.z * c);
          float h = fract(aS.y * 91.7), skin = step(4.5, aPart) + arm * step(0.5, fract(h * 13.0)), legs = step(2.5, aPart) * step(aPart, 4.5);
          vec3 top = mix(vec3(0.030, 0.030, 0.045), mix(vec3(0.20, 0.05, 0.11), vec3(0.05, 0.12, 0.20), fract(h * 7.0)), step(0.6, h)); vE = step(0.93, h) * (1.0 - skin) * (1.0 - legs);
          top = mix(top, mix(vec3(1.0, 0.25, 0.57), vec3(0.18, 0.84, 0.90), step(0.5, fract(h * 29.0))), vE);
          vC = mix(mix(top, vec3(0.025, 0.025, 0.035), legs), mix(vec3(0.30, 0.20, 0.15), vec3(0.15, 0.09, 0.07), fract(h * 3.0)), skin);
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
      // dark figures against the light: the stage draws their edges, a few wear something that glows
      fragmentShader: /* glsl */`${NIGHT_GLSL} varying vec3 vC; varying float vE;
        void main() { vec3 n = normalize(vWN); vec3 l = nightLight(vWP, n); vec3 v = normalize(cameraPosition - vWP); float fr = pow(1.0 - max(dot(n, v), 0.0), 2.4);
          vec3 c = vC * l * 0.62 + l * fr * 0.30 + vC * vE * 0.32; gl_FragColor = vec4(nightFog(c, vWP), 1.0); }` }));
    m.frustumCulled = false; W.scene.add(m); W.thin = W.thin || []; W.thin.push((f) => { ig.instanceCount = Math.floor(n * f); });
  }
  {
    const pg = new THREE.BufferGeometry(), pn = bandA.length / 5, pp = new Float32Array(pn * 3), ps = new Float32Array(pn * 2); for (let i = 0; i < pn; i++) { pp.set(bandA.slice(i * 5, i * 5 + 3), i * 3); ps.set(bandA.slice(i * 5 + 3, i * 5 + 5), i * 2); }
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(ps, 2));
    const cols = DEF.map((d) => new THREE.Color(d.color));
    const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uBeat: U.uBeat, uPx: { value: 1 }, uCols: { value: cols } },
      vertexShader: /* glsl */`attribute vec2 aS; uniform float uTime, uBeat, uPx; uniform vec3 uCols[3]; varying vec3 vC;
        void main() { vec3 p = position; p.y += pow(abs(sin((uTime * ${(124 / 60).toFixed(4)} + aS.x * 0.35) * 3.14159)), 1.6) * 0.2; vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          float bar = floor(uTime * ${(124 / 240).toFixed(4)}); float wave = step(0.5, fract(aS.x * 3.0 + bar * 0.5 + uTime * 0.1)); int i = int(aS.y + 0.5); vec3 c = i == 0 ? uCols[0] : (i == 1 ? uCols[1] : uCols[2]);
          vC = mix(c, vec3(1.0, 0.25, 0.57), step(0.5, fract(aS.x * 11.0 + bar * 0.25))) * (0.35 + 1.6 * wave * (0.6 + 0.4 * pow(1.0 - uBeat, 2.0))); gl_PointSize = clamp(260.0 / -mv.z, 1.4, 9.0) * uPx; }`,
      fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * pow(max(1.0 - d, 0.0), 1.5) * 2.0, 1.0); }' });
    const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; W.scene.add(emit(pts)); W._bandMat = pm;
  }

  const tmp = new THREE.Color(), pink = new THREE.Color('#ff3f92'), white = new THREE.Color(1, 1, 1);
  function update(dt, t) {
    crowd?.sync(W.camera);
    const kick = Math.pow(1 - W.beat, 2.2), bar = W.bar;
    list.forEach((s, i) => {
      U.uStP.value[i].set(s.front.x + s.dir.x * s.r * 0.55, s.front.y, s.front.z + s.dir.z * s.r * 0.55);
      tmp.copy(s.color).lerp(pink, ((bar + i) % 4 === 3 ? 0.75 : (bar + i) % 2 ? 0.3 : 0)); U.uStC.value[i].copy(tmp).multiplyScalar(0.34 + 0.5 * kick);
    });
    const flash = (bar % 8 === 7 && (W.beats * 4) % 1 < 0.5) || (bar % 4 === 3 && W.beat < 0.12); strobe.material.color.setScalar(flash ? 9 : 0.05);
  }
  return { list, update, resize(w, h, dpr) { W._bandMat.uniforms.uPx.value = dpr; } };
}
