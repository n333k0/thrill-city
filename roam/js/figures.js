// Real people. Two bodies at three levels of detail, and every clip (idle, walk, jog, sprint, dance and its crowd variations) baked into one table of bone
// matrices that the vertex shader reads, so a whole crowd is posed on the graphics card and drawn in a handful of calls. Clothes are painted in the shader
// from two rest-pose coordinates: aG.x runs along the arm (0 shoulder, 1 wrist), aG.y up the body (0.1 ankle, 0.3 knee, 0.5 hip, 0.8 neck, 1 crown).
// people.bin is built by tools outside the site from Quaternius' Universal Base Characters and Universal Animation Library (free for commercial use).
import { THREE, U, NIGHT_GLSL } from './core.js?r=2';

let cache;
export function loadPeople() { return cache || (cache = fetch(new URL('../people.bin?r=1', import.meta.url)).then((r) => { if (!r.ok) throw new Error('people ' + r.status); return r.arrayBuffer(); }).then(parse)); }

function parse(buf) {
  const dv = new DataView(buf), n = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), base = 8 + n;
  const tex = new THREE.DataTexture(new Uint16Array(buf, base + head.tex.off, head.tex.w * head.tex.h * 4), head.tex.w, head.tex.h, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  const clip = {}; for (const c of head.clips) clip[c.name] = c;
  const bodies = head.bodies.map((b) => ({ row0: b.row0, height: b.height, stripe: 0.5 + 0.3 * (b.landmarks.yArm + 0.05 - b.landmarks.yH) / (b.landmarks.yN - b.landmarks.yH), lods: b.lods.map((l) => {
    const nv = l.nv, o = base + l.v, pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), jt = new Uint8Array(nv * 4), wt = new Uint8Array(nv * 4), g = new Uint16Array(nv * 2), k = new Uint8Array(nv);
    for (let i = 0; i < nv; i++) { const p = o + i * 32;
      for (let a = 0; a < 3; a++) { pos[i * 3 + a] = dv.getFloat32(p + a * 4, true); nor[i * 3 + a] = dv.getInt8(p + 12 + a); }
      for (let a = 0; a < 4; a++) { jt[i * 4 + a] = dv.getUint8(p + 16 + a); wt[i * 4 + a] = dv.getUint8(p + 20 + a); }
      g[i * 2] = dv.getUint16(p + 24, true); g[i * 2 + 1] = dv.getUint16(p + 26, true); k[i] = dv.getUint8(p + 28); }
    const geo = new THREE.BufferGeometry(); geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(base + l.i, base + l.i + l.ni * 2)), 1));
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
    geo.setAttribute('aJ', new THREE.BufferAttribute(jt, 4)); geo.setAttribute('aW', new THREE.BufferAttribute(wt, 4, true)); geo.setAttribute('aG', new THREE.BufferAttribute(g, 2, true)); geo.setAttribute('aK', new THREE.BufferAttribute(k, 1));
    return geo; }) }));
  return { tex, clip, bodies, bones: head.bones };
}

const VERT = /* glsl */`
attribute vec4 aJ; attribute vec4 aW; attribute vec2 aG; attribute float aK; attribute vec4 iP; attribute vec4 iS; attribute vec4 iT;
uniform sampler2D uAnim; uniform float uRow0; uniform float uTime; uniform vec2 uClip[3]; uniform float uFr[3]; uniform float uWt[3];
varying vec3 vWP; varying vec3 vWN; varying vec2 vG; varying float vK; varying vec3 vL; varying float vX;
void bone(float row, float j, float w, inout vec4 a, inout vec4 b, inout vec4 c) {
  ivec2 q = ivec2(int(j + 0.5) * 3, int(row + 0.5)); a += texelFetch(uAnim, q, 0) * w; b += texelFetch(uAnim, q + ivec2(1, 0), 0) * w; c += texelFetch(uAnim, q + ivec2(2, 0), 0) * w;
}
void pose(vec2 cl, float f, float wt, inout vec4 a, inout vec4 b, inout vec4 c) {
  float f0 = floor(f), k = f - f0, r0 = uRow0 + cl.x + mod(f0, cl.y);
  #if SMOOTH == 1
    float r1 = uRow0 + cl.x + mod(f0 + 1.0, cl.y);
    for (int i = 0; i < INFL; i++) { bone(r0, aJ[i], aW[i] * (1.0 - k) * wt, a, b, c); bone(r1, aJ[i], aW[i] * k * wt, a, b, c); }
  #else
    for (int i = 0; i < INFL; i++) bone(r0, aJ[i], aW[i] * wt, a, b, c);
  #endif
}
void main() {
  vec4 a = vec4(0.0), b = vec4(0.0), c = vec4(0.0);
  #ifdef MANUAL
    for (int i = 0; i < 3; i++) if (uWt[i] > 0.002) pose(uClip[i], uFr[i], uWt[i], a, b, c);
  #else
    pose(iS.zw, mod(uTime * iT.x + iT.y, iS.w), 1.0, a, b, c);
  #endif
  vec4 p4 = vec4(position, 1.0); vec3 p = vec3(dot(a, p4), dot(b, p4), dot(c, p4)) * iS.x; vec3 n = vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal));
  float cy = cos(iP.w), sy = sin(iP.w); vec3 wp = iP.xyz + vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  vWP = wp; vWN = vec3(n.x * cy + n.z * sy, n.y, -n.x * sy + n.z * cy); vG = aG; vK = aK; vX = position.x; vL = vec3(iS.y, iT.z, p.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`;
const FRAG = /* glsl */`${NIGHT_GLSL}
varying vec2 vG; varying float vK; varying vec3 vL; varying float vX;
uniform float uStripe;
float h1(float n) { return fract(sin(n * 91.345 + 0.137) * 47453.5453); }
vec3 neon(float r) { return r < 0.34 ? vec3(1.0, 0.25, 0.57) : r < 0.64 ? vec3(0.18, 0.84, 0.90) : r < 0.80 ? vec3(0.71, 0.42, 1.0) : r < 0.92 ? vec3(0.62, 1.0, 0.35) : vec3(1.0, 0.70, 0.29); }
void main() {
  float sd = vL.x, mode = vL.y, u = vG.x, v = vG.y; bool me = mode > 1.5;
  float r1 = h1(sd), r2 = h1(sd + 1.7), r3 = h1(sd + 3.1), r4 = h1(sd + 5.3), r5 = h1(sd + 7.9), r6 = h1(sd + 11.3), r7 = h1(sd + 13.1);
  vec3 skin = mix(vec3(0.46, 0.29, 0.21), vec3(0.15, 0.085, 0.06), r1 * r1), glowC = neon(r6), col = skin, em = vec3(0.0); float rim = 0.30, sss = 1.0;
  // what they are wearing
  vec3 top = r2 < 0.50 ? mix(vec3(0.028, 0.028, 0.04), vec3(0.05, 0.045, 0.085), r3) : r2 < 0.74 ? neon(r3) * 0.34 : r2 < 0.88 ? vec3(0.42, 0.41, 0.44) : mix(vec3(0.20, 0.05, 0.10), vec3(0.04, 0.11, 0.19), r3);
  vec3 legs = r4 < 0.55 ? vec3(0.022, 0.022, 0.03) : r4 < 0.82 ? vec3(0.045, 0.06, 0.10) : vec3(0.10, 0.09, 0.085);
  float sleeve = r5 < 0.52 ? 0.27 : r5 < 0.70 ? 0.06 : 0.955, hem = h1(sd + 17.0) < 0.32 ? 0.37 : 0.118, waist = 0.4694, collar = 0.790;
  bool soles = r7 < 0.38, band = h1(sd + 19.0) < 0.42, trim = h1(sd + 23.0) < 0.12, chain = h1(sd + 29.0) < 0.14;
  if (me) { top = vec3(0.035, 0.035, 0.052); legs = vec3(0.028, 0.028, 0.038); sleeve = 0.955; hem = 0.118; soles = true; band = true; trim = true; chain = false; glowC = vec3(0.18, 0.84, 0.90); skin = vec3(0.40, 0.25, 0.18); col = skin; }
  if (vK < 0.5) {
    // a round neck: the cloth climbs over the shoulders either side of the neck
    if (v > waist && v < collar - 0.012 + 0.06 * smoothstep(0.04, 0.085, abs(vX)) && u < sleeve) { col = top; sss = 0.0; rim = 0.42;
      if (trim && (v < waist + 0.006 || (u > sleeve - 0.018 && sleeve > 0.1))) em = (me ? vec3(1.0, 0.25, 0.57) : glowC) * 1.05;
      if (me && u > 0.04 && u < 0.90 && v > uStripe) em = vec3(1.0, 0.25, 0.57) * 1.15; }
    else if (v <= waist && v > hem) { col = legs; sss = 0.0; rim = 0.36; }
    if (band && vX > 0.0 && u > 0.905 && u < 0.955) { col = glowC; em = glowC * 2.0; sss = 0.0; }
    if (chain && v > collar - 0.014 && v < collar + 0.004 && u < 0.02) { em = neon(r3) * 1.7; sss = 0.0; }
  } else if (vK < 1.5) { sss = 0.0;
    vec3 shoe = h1(sd + 31.0) < 0.45 ? vec3(0.50, 0.50, 0.53) : h1(sd + 31.0) < 0.8 ? vec3(0.03, 0.03, 0.04) : neon(r3) * 0.4; col = shoe; rim = 0.5;
    if (v < 0.265) { col = vec3(0.35); if (soles && v > 0.05) em = glowC * 2.2; }
  } else if (vK < 2.5) { sss = 0.0; float hr = h1(sd + 37.0);
    col = hr < 0.46 ? vec3(0.018, 0.015, 0.014) : hr < 0.74 ? vec3(0.085, 0.045, 0.025) : hr < 0.86 ? vec3(0.34, 0.24, 0.12) : neon(h1(sd + 41.0)) * 0.5; rim = 0.75; if (me) col = vec3(0.02, 0.017, 0.016);
  } else { sss = 0.0; col = u > 0.5 ? vec3(0.02, 0.012, 0.008) : vec3(0.42, 0.42, 0.44); rim = 0.1; }
  vec3 n = normalize(vWN); vec3 l = nightLight(vWP, n); vec3 vd = normalize(cameraPosition - vWP); float fr = pow(1.0 - max(dot(n, vd), 0.0), 2.4);
  // packed in a crowd, the light does not reach the legs; skin lets a little light through at the edges
  float gap = mode > 0.5 && mode < 1.5 ? mix(0.42, 1.0, smoothstep(0.1, 1.45, vL.z)) : 1.0;
  vec3 c = col * l * 0.80 * gap + l * fr * rim * gap + col * vec3(1.0, 0.42, 0.30) * l * fr * 0.9 * sss + em;
  gl_FragColor = vec4(nightFog(c, vWP), 1.0);
}`;
const SHADOW_V = /* glsl */`attribute vec4 iP; attribute vec4 iS; varying vec2 vQ; void main() { vQ = position.xy; vec3 wp = iP.xyz + vec3(position.x * 0.52 * iS.x, 0.045, position.y * 0.52 * iS.x); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`;
const SHADOW_F = /* glsl */`varying vec2 vQ; void main() { float d = dot(vQ, vQ); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.7 * smoothstep(1.0, 0.15, d)); }`;

function material(P, body, lod, manual) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uAnim: { value: P.tex }, uRow0: { value: body.row0 }, uStripe: { value: body.stripe }, uClip: { value: [new THREE.Vector2(0, 1), new THREE.Vector2(0, 1), new THREE.Vector2(0, 1)] }, uFr: { value: [0, 0, 0] }, uWt: { value: [1, 0, 0] } },
    defines: { INFL: lod === 0 ? 4 : 2, SMOOTH: lod === 2 ? 0 : 1, ...(manual ? { MANUAL: 1 } : {}) }, vertexShader: VERT, fragmentShader: FRAG });
  return m;
}
function instanced(geo, cap) {
  const ig = new THREE.InstancedBufferGeometry(); ig.index = geo.index; for (const k in geo.attributes) ig.setAttribute(k, geo.attributes[k]);
  const arr = new Float32Array(cap * 12), ib = new THREE.InstancedInterleavedBuffer(arr, 12); ib.setUsage(THREE.DynamicDrawUsage);
  ig.setAttribute('iP', new THREE.InterleavedBufferAttribute(ib, 4, 0)); ig.setAttribute('iS', new THREE.InterleavedBufferAttribute(ib, 4, 4)); ig.setAttribute('iT', new THREE.InterleavedBufferAttribute(ib, 4, 8)); ig.instanceCount = 0;
  return { ig, arr, ib };
}
const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); return g; };
const shadowMat = () => new THREE.ShaderMaterial({ vertexShader: SHADOW_V, fragmentShader: SHADOW_F, transparent: true, depthWrite: false, side: THREE.DoubleSide });

// Many people. add() them once, move them with set(), and call sync(camera) to sort everyone into near, mid and far.
// A person is 12 numbers: x y z yaw | scale look clipStart clipCount | framesPerSecond phase mode -
export class Crowd {
  constructor(W, P, cap, o = {}) {
    this.W = W; this.P = P; this.cap = cap; this.n = 0; this.src = new Float32Array(cap * 12); this.body = new Uint8Array(cap); this.tick = 0; this.frac = 1;
    this.hiMax = o.hi ?? (W.q.mobile ? 14 : 44); this.rHi = o.rHi ?? (W.q.mobile ? 9 : 15); this.rLo = o.rLo ?? (W.q.mobile ? 26 : 40); this.every = o.every ?? 6; this.mode = o.mode ?? 0;
    this.lod = P.bodies.map((b) => b.lods.map((geo, l) => { const x = instanced(geo, l === 0 ? this.hiMax : cap), mesh = new THREE.Mesh(x.ig, material(P, b, l, false)); mesh.frustumCulled = false; W.scene.add(mesh);
      let sh = null; if (l < 2) { const sg = new THREE.InstancedBufferGeometry(), q = quad(); sg.index = q.index; sg.setAttribute('position', q.attributes.position); sg.setAttribute('iP', x.ig.attributes.iP); sg.setAttribute('iS', x.ig.attributes.iS); sg.instanceCount = 0; sh = new THREE.Mesh(sg, shadowMat()); sh.frustumCulled = false; sh.renderOrder = 1; W.scene.add(sh); }
      return { ...x, mesh, sh, count: 0 }; }));
    this.near = [];
  }
  add(x, y, z, yaw, scale, look, clip, fps, phase, body) {
    const i = this.n++, s = this.src, o = i * 12, c = this.P.clip[clip] || this.P.clip.idle;
    s[o] = x; s[o + 1] = y; s[o + 2] = z; s[o + 3] = yaw; s[o + 4] = scale; s[o + 5] = look; s[o + 6] = c.start; s[o + 7] = c.count; s[o + 8] = fps ?? c.fps; s[o + 9] = phase || 0; s[o + 10] = this.mode; this.body[i] = body ?? (look * 977 % 2 < 1 ? 0 : 1);
    return i;
  }
  set(i, x, y, z, yaw) { const s = this.src, o = i * 12; s[o] = x; s[o + 1] = y; s[o + 2] = z; s[o + 3] = yaw; }
  thin(f) { this.frac = f; this.tick = 0; }
  sync(cam, force) {
    if (!force && this.tick++ % this.every) return; const s = this.src, n = Math.floor(this.n * this.frac), cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, rH = this.rHi * this.rHi, rL = this.rLo * this.rLo, near = this.near; near.length = 0;
    for (const b of this.lod) for (const l of b) l.count = 0;
    for (let i = 0; i < n; i++) { const o = i * 12, dx = s[o] - cx, dy = s[o + 1] - cy, dz = s[o + 2] - cz, d = dx * dx + dy * dy + dz * dz;
      if (d < rH) { near.push(d, i); continue; }
      const l = this.lod[this.body[i]][d < rL ? 1 : 2], a = l.arr, q = l.count++ * 12; for (let k = 0; k < 12; k++) a[q + k] = s[o + k]; }
    // the closest few get the detailed body; if there are more in range than we can afford, the rest stay mid
    let keep = near.length / 2; if (keep > this.hiMax) { const idx = []; for (let k = 0; k < near.length; k += 2) idx.push(k); idx.sort((p, q) => near[p] - near[q]); const srt = []; for (const k of idx) srt.push(near[k], near[k + 1]); near.length = 0; near.push(...srt); keep = this.hiMax; }
    for (let k = 0; k < near.length / 2; k++) { const i = near[k * 2 + 1], o = i * 12, hi = this.lod[this.body[i]][0], l = k < keep && hi.count < this.hiMax ? hi : this.lod[this.body[i]][1], a = l.arr, q = l.count++ * 12; for (let j = 0; j < 12; j++) a[q + j] = s[o + j]; }
    for (const b of this.lod) for (const l of b) { l.ig.instanceCount = l.count; l.mesh.visible = l.count > 0; if (l.sh) { l.sh.geometry.instanceCount = l.count; l.sh.visible = l.count > 0; } if (l.count) { l.ib.clearUpdateRanges(); l.ib.addUpdateRange(0, l.count * 12); l.ib.needsUpdate = true; } }
  }
}

// One person driven by hand: up to three clips mixed by weight (idle, a dance, and the walk-to-sprint range).
export class Figure {
  constructor(W, P, body = 0, look = 0.5, mode = 2) {
    this.P = P; const b = P.bodies[body], x = instanced(b.lods[0], 1); this.x = x; x.ig.instanceCount = 1; this.mat = material(P, b, 0, true); this.mesh = new THREE.Mesh(x.ig, this.mat); this.mesh.frustumCulled = false;
    x.arr.set([0, 0, 0, 0, 1, look, 0, 1, 0, 0, mode, 0]); this.group = new THREE.Group(); this.group.add(this.mesh);
    const sg = new THREE.InstancedBufferGeometry(), q = quad(); sg.index = q.index; sg.setAttribute('position', q.attributes.position); sg.setAttribute('iP', x.ig.attributes.iP); sg.setAttribute('iS', x.ig.attributes.iS); sg.instanceCount = 1; const sh = new THREE.Mesh(sg, shadowMat()); sh.frustumCulled = false; sh.renderOrder = 1; this.group.add(sh);
    W.scene.add(this.group); this.ph = [0, 0, 0];
  }
  place(x, y, z, yaw, scale = 1) { const a = this.x.arr; a[0] = x; a[1] = y; a[2] = z; a[3] = yaw; a[4] = scale; this.x.ib.needsUpdate = true; }
  // slot 0..2: clip name, position in the clip 0..1, weight
  clip(i, name, u, w) { const c = this.P.clip[name], un = this.mat.uniforms; un.uClip.value[i].set(c.start, c.count); un.uFr.value[i] = ((u % 1) + 1) % 1 * c.count; un.uWt.value[i] = w; }
}
