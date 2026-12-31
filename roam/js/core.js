// Thrill City, free roam. The shared ground rules of the world: units, terrain, the baked light of the park and the materials that read it.
//
// UNITS     metres. +x east, +z south (the entrance is in the north, at -z), +y up. toW(gridX, gridZ) turns the map grid of v2/js/parkmap.js into metres.
// TERRAIN   H(x, z) is the ground height. Put everything on it.
// LIGHT     Nothing uses three.js lights. Every lamp, sign or ride calls W.lm.light(x, z, radius, colour, strength) while it is built; after all
//           modules are built the light map is baked once and every lit material reads it (light pools on the ground, on walls, on people).
//           W.lm.shade(x, z, radius, amount) darkens the ground under something (contact shadow).
// MATERIALS lit({ color, ... })  a surface lit by the light map, the three stages and the sky, with fog. Works with InstancedMesh, vertex colours, maps.
//           glow(colour, k)      a light source: flat colour times k (k > 1 blooms). Call emit(mesh) so wet ground mirrors it.
// TIME      U.uTime (seconds) and U.uBeat (0..1 saw on every beat at 124 bpm) are shared uniforms for custom shaders.
import * as THREE from 'three';
import { PARK, EDGE } from '../../v2/js/parkmap.js';
export { THREE };

export const MX = 9.7, MZ = 10.9;          // metres per grid unit (from the OpenStreetMap conversion)
export const VY = 3;                        // metres per height unit of parkmap.js (Goliath: 24 -> 72 m)
export const toW = (gx, gz) => [(gx - PARK.center[0]) * MX, (gz - PARK.center[1]) * MZ];
export const DOM = { x0: -700, z0: -800, size: 1400 };   // the square of world the light map and the surface map cover
export const BPM = 124;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); }
export function fbm(x, y, o = 4) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; }

// ---------- terrain ----------
const HILLS = PARK.hills.map(([gx, gz, r, h]) => { const [x, z] = toW(gx, gz); return [x, z, r * MX, r * MZ, h * VY]; });
export function Hs(x, z) { let h = 0; for (const k of HILLS) { const dx = (x - k[0]) / k[2], dz = (z - k[1]) / k[3]; h += k[4] * Math.exp(-(dx * dx + dz * dz)); } return h; }
export function H(x, z) {
  let h = Hs(x, z) + (fbm(x * 0.004 + 5, z * 0.004 + 2) - 0.5) * 3;
  const r = Math.hypot(x, z + 60);
  if (r > 820) { const k = sstep(820, 3200, r); const west = 0.55 + 0.45 * sstep(900, -900, x) + 0.3 * sstep(-200, 900, z); h += k * (fbm(x * 0.0011 + 1, z * 0.0011 + 4, 5) * 520 + 30) * west; }
  return h;
}
// the park outline: EDGE is the radius every 2 degrees round the centre, in grid units
export const OUTLINE = EDGE.map((r, i) => { const a = (i / EDGE.length) * Math.PI * 2; return [Math.cos(a) * r * MX, Math.sin(a) * r * MZ]; });
export function inPark(x, z, pad = 0) {
  const a = Math.atan2(z / MZ, x / MX), k = (((a / (Math.PI * 2)) % 1 + 1) % 1) * EDGE.length, i = Math.floor(k), f = k - i;
  const e = lerp(EDGE[i % EDGE.length], EDGE[(i + 1) % EDGE.length], f);
  return Math.hypot(x / MX, z / MZ) < e + pad / 10;
}

// ---------- the baked light of the park ----------
const LMAX = 4;
export class LightMap {
  constructor(n) { this.n = n; this.r = new Float32Array(n * n); this.g = new Float32Array(n * n); this.b = new Float32Array(n * n); this.o = new Float32Array(n * n).fill(1); this.k = n / DOM.size; }
  // a pool of light on the ground: full strength in the middle, soft to nothing at `rad` metres
  light(x, z, rad, col, i = 1) {
    const c = col.isColor ? col : new THREE.Color(col); const n = this.n, k = this.k;
    const cx = (x - DOM.x0) * k, cz = (z - DOM.z0) * k, pr = rad * k; const x0 = Math.max(0, Math.floor(cx - pr)), x1 = Math.min(n - 1, Math.ceil(cx + pr)), z0 = Math.max(0, Math.floor(cz - pr)), z1 = Math.min(n - 1, Math.ceil(cz + pr));
    const ir = 1 / (pr * pr);
    for (let pz = z0; pz <= z1; pz++) for (let px = x0; px <= x1; px++) {
      const d = ((px - cx) * (px - cx) + (pz - cz) * (pz - cz)) * ir; if (d >= 1) continue; const f = (1 - d) * (1 - d) * i; const q = pz * n + px;
      this.r[q] += c.r * f; this.g[q] += c.g * f; this.b[q] += c.b * f;
    }
  }
  // a line of light (a track, a string of bulbs): pools every `step` metres
  line(pts, rad, col, i = 1, step = rad * 0.6) { for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / step)); for (let s = 0; s < m; s++) this.light(lerp(a[0], b[0], s / m), lerp(a[1], b[1], s / m), rad, col, i); } }
  // darker ground under something (0..1)
  shade(x, z, rad, amt = 0.6) {
    const n = this.n, k = this.k, cx = (x - DOM.x0) * k, cz = (z - DOM.z0) * k, pr = Math.max(1.2, rad * k); const x0 = Math.max(0, Math.floor(cx - pr)), x1 = Math.min(n - 1, Math.ceil(cx + pr)), z0 = Math.max(0, Math.floor(cz - pr)), z1 = Math.min(n - 1, Math.ceil(cz + pr)); const ir = 1 / (pr * pr);
    for (let pz = z0; pz <= z1; pz++) for (let px = x0; px <= x1; px++) { const d = ((px - cx) * (px - cx) + (pz - cz) * (pz - cz)) * ir; if (d >= 1) continue; const q = pz * n + px; this.o[q] *= 1 - amt * (1 - d) * (1 - d); }
  }
  // the light at one spot, for anything that wants to tint itself on the CPU
  at(x, z, out = new THREE.Color()) { const px = clamp(Math.round((x - DOM.x0) * this.k), 0, this.n - 1), pz = clamp(Math.round((z - DOM.z0) * this.k), 0, this.n - 1), q = pz * this.n + px; return out.setRGB(this.r[q] * this.o[q], this.g[q] * this.o[q], this.b[q] * this.o[q]); }
  bake() {
    const n = this.n, d = new Uint8Array(n * n * 4);
    for (let pz = 0, q = 0; pz < n; pz++) for (let px = 0; px < n; px++, q++) {
      const o = this.o[q], e = (px < 2 || pz < 2 || px > n - 3 || pz > n - 3) ? 0 : 1;
      d[q * 4] = Math.sqrt(Math.min(1, this.r[q] * o / LMAX)) * 255 * e; d[q * 4 + 1] = Math.sqrt(Math.min(1, this.g[q] * o / LMAX)) * 255 * e; d[q * 4 + 2] = Math.sqrt(Math.min(1, this.b[q] * o / LMAX)) * 255 * e;
      d[q * 4 + 3] = clamp(H(DOM.x0 + (px + 0.5) / this.k, DOM.z0 + (pz + 0.5) / this.k) / 64) * 255;
    }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t;
  }
  // which way the light comes from at every spot: brightness, blurred, then its slope. rg = the direction towards the light, longer where the light is more one-sided
  bakeDir() {
    const n = this.n, m = n >> 1, L = new Float32Array(m * m), T = new Float32Array(m * m);
    for (let z = 0; z < m; z++) for (let x = 0; x < m; x++) { let a = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const q = (z * 2 + j) * n + x * 2 + i; a += (this.r[q] + this.g[q] + this.b[q]) * this.o[q]; } L[z * m + x] = Math.sqrt(a / 12); }
    const blur = (A, B, dx, dz) => { for (let z = 0; z < m; z++) for (let x = 0; x < m; x++) { let a = 0, c = 0; for (let k = -3; k <= 3; k++) { const X = x + k * dx, Z = z + k * dz; if (X < 0 || Z < 0 || X >= m || Z >= m) continue; a += A[Z * m + X]; c++; } B[z * m + x] = a / c; } };
    blur(L, T, 1, 0); blur(T, L, 0, 1); blur(L, T, 1, 0); blur(T, L, 0, 1);
    const d = new Uint8Array(m * m * 4);
    for (let z = 0; z < m; z++) for (let x = 0; x < m; x++) { const q = z * m + x, x0 = Math.max(0, x - 2), x1 = Math.min(m - 1, x + 2), z0 = Math.max(0, z - 2), z1 = Math.min(m - 1, z + 2);
      let gx = L[z * m + x1] - L[z * m + x0], gz = L[z1 * m + x] - L[z0 * m + x]; const g = Math.hypot(gx, gz), s = Math.min(1, g * 9 / (L[q] + 0.06)) / (g || 1); gx *= s; gz *= s;
      d[q * 4] = 127.5 + 127.5 * gx; d[q * 4 + 1] = 127.5 + 127.5 * gz; d[q * 4 + 2] = Math.min(255, L[q] * 255); d[q * 4 + 3] = 255; }
    const t = new THREE.DataTexture(d, m, m, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t;
  }
}

// ---------- shared uniforms ----------
export const U = {
  uLM: { value: null }, uLD: { value: null }, uDom: { value: new THREE.Vector4(DOM.x0, DOM.z0, 1 / DOM.size, 64) },
  uAmbUp: { value: new THREE.Color(0.030, 0.040, 0.105) }, uAmbDn: { value: new THREE.Color(0.016, 0.012, 0.030) }, uLMGain: { value: 1 }, uMoon: { value: new THREE.Color(0.030, 0.042, 0.085) },
  uTime: { value: 0 }, uBeat: { value: 0 }, uMist: { value: 1 },
  uStP: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uStC: { value: [new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0)] },
  uFogDen: { value: 0.0016 }, uFogH: { value: 0.012 }, uGlow: { value: new THREE.Vector2(-0.94, 0.34) }, uCity: { value: new THREE.Vector2(0.75, -0.66) },
};

// GLSL every lit surface and the sky share, so haze, sky and ground always agree
export const SKY_GLSL = /* glsl */`
uniform vec2 uGlow; uniform vec2 uCity;
vec3 skyHaze(vec3 d) {
  vec2 h = normalize(d.xz + vec2(1e-5));
  float az = max(dot(h, uGlow), 0.0), ct = max(dot(h, uCity), 0.0);
  vec3 c = vec3(0.021, 0.025, 0.070);
  c += vec3(0.62, 0.13, 0.30) * pow(az, 2.6) * 0.20;
  c += vec3(0.42, 0.20, 0.07) * pow(ct, 3.0) * 0.16;
  return c;
}`;
const LITE = typeof matchMedia !== 'undefined' && (matchMedia('(pointer: coarse)').matches || innerWidth < 760);
export const NIGHT_GLSL = /* glsl */`
#define MIST ${LITE ? 1 : 2}
uniform sampler2D uLM; uniform sampler2D uLD; uniform float uMist; uniform vec4 uDom; uniform vec3 uAmbUp; uniform vec3 uAmbDn; uniform float uLMGain; uniform float uTime; uniform float uBeat;
uniform vec3 uStP[3]; uniform vec3 uStC[3]; uniform vec3 uMoon; uniform float uFogDen; uniform float uFogH;
varying vec3 vWP; varying vec3 vWN;
${SKY_GLSL}
float nlH; vec3 nlDir; vec3 nlCol; float nlSide;
float hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vnoise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec3 nightLight(vec3 wp, vec3 n) {
  vec2 uv = (wp.xz - uDom.xy) * uDom.z; vec4 t = texture2D(uLM, uv); vec2 g = texture2D(uLD, uv).rg * 2.0 - 1.0;
  float h = max(wp.y - t.a * uDom.w, 0.0); nlH = h;
  // the light has a direction: towards the brightest ground nearby. Faces turned to it catch it, faces turned away fall into shade
  float s = min(length(g) * 1.25, 1.0); vec3 L = normalize(vec3(g.x, 0.62, g.y)); nlDir = L; nlSide = s;
  float form = mix(0.60 + 0.40 * n.y, min((0.24 + max(dot(n, L), 0.0)) / (0.24 + L.y), 1.75), s);
  nlCol = t.rgb * t.rgb * 4.0 * exp(-h * 0.10) * uLMGain; vec3 l = nlCol * form;
  for (int i = 0; i < 3; i++) { vec3 d = wp - uStP[i]; float dd = dot(d.xz, d.xz); l += uStC[i] * exp(-dd * 0.0007) * (0.55 + 0.45 * max(dot(n, normalize(vec3(-d.x, 9.0, -d.z))), 0.0)) * exp(-max(d.y - 16.0, 0.0) * 0.07); }
  l *= 1.0 / (1.0 + 0.30 * max(l.r, max(l.g, l.b)));   // a soft knee, so stacked pools of light keep their colour
  return l + mix(uAmbDn, uAmbUp, n.y * 0.5 + 0.5) + uMoon * (0.25 + 0.75 * max(dot(n, normalize(vec3(0.55, 0.62, -0.56))), 0.0));
}
// haze: distance fades to the sky, and near the ground the mist glows with whatever light it drifts through
vec3 nightFog(vec3 col, vec3 wp) {
  vec3 v = wp - cameraPosition; float d = length(v);
  float f = 1.0 - exp(-d * uFogDen * mix(0.35, 1.0, exp(-max(wp.y, 0.0) * uFogH)));
  vec3 mist = vec3(0.0);
  for (int i = 0; i < MIST; i++) { vec3 q = cameraPosition + v * (MIST == 1 ? 0.6 : 0.36 + 0.42 * float(i)); vec4 t = texture2D(uLM, (q.xz - uDom.xy) * uDom.z); mist += t.rgb * t.rgb * exp(-max(q.y - t.a * uDom.w, 0.0) * 0.16); }
  col += mist * (4.0 / float(MIST)) * (1.0 - exp(-min(d, 420.0) * 0.0042)) * 0.115 * uMist;
  return mix(col, skyHaze(v / d), clamp(f, 0.0, 1.0));
}`;
const VERT_PARS = 'varying vec3 vWP; varying vec3 vWN; uniform float uTime;';
const VERT_MAIN = /* glsl */`
  vec4 nwp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    nwp = instanceMatrix * nwp;
  #endif
  nwp = modelMatrix * nwp; vWP = nwp.xyz;`;
const VERT_NORMAL = /* glsl */`
  vec3 nwn = objectNormal;
  #ifdef USE_INSTANCING
    nwn = mat3(instanceMatrix) * nwn;
  #endif
  vWN = normalize(mat3(modelMatrix) * nwn);`;

// Turn a three.js material into one that reads the park's light. o.rim: how much the edges catch the light (0..1). o.vert / o.frag: extra GLSL (vertex: after `transformed`
// is set; fragment: before the fog, with `outgoingLight`, `nN`, `nV`, `nL` in scope). o.pars: extra declarations for both shaders. o.uniforms: extra uniforms.
export function nightify(mat, o = {}) {
  const basic = mat.isMeshBasicMaterial; const rim = (o.rim ?? 0.35).toFixed(3); const grain = (o.grain ?? 0.16).toFixed(3), ao = (o.ao ?? 1).toFixed(3), sss = (o.sss ?? 0).toFixed(3);
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT_PARS}\n${o.pars || ''}\n${o.vpars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${VERT_MAIN}\n${basic ? 'vWN = vec3(0.0, 1.0, 0.0);' : VERT_NORMAL}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${NIGHT_GLSL}\n${o.pars || ''}`)
      .replace('#include <opaque_fragment>', basic ? `${o.frag || ''}\n outgoingLight = nightFog(outgoingLight, vWP);\n#include <opaque_fragment>` : /* glsl */`
        vec3 nN = normalize(vWN);
        #ifdef DOUBLE_SIDED
          nN *= gl_FrontFacing ? 1.0 : -1.0;
        #endif
        vec3 nV = normalize(cameraPosition - vWP);
        // grain: two sizes of noise roughen the colour and tip the surface a little, fading out with distance
        float nGr = 1.0 - smoothstep(30.0, 150.0, distance(cameraPosition, vWP)), nA = 0.5, nB = 0.5;
        // only worked out near the camera: from far away none of it shows
        if (nGr > 0.0) {
          nB = vnoise3(vWP * 11.0 + 7.3);
          #if MIST != 1
            nA = vnoise3(vWP * 1.9);
            nN = normalize(nN + (vec3(nB, vnoise3(vWP * 11.0 + 19.1), vnoise3(vWP * 11.0 + 41.7)) - 0.5) * ${grain} * nGr);
          #endif
        }
        vec3 nAlb = diffuseColor.rgb * mix(1.0, 0.80 + 0.26 * nA + 0.16 * nB, ${grain} * 4.0 * nGr);
        vec3 nL = nightLight(vWP, nN);
        // where a wall meets the ground the light does not get in
        nL *= mix(1.0, 0.48 + 0.52 * smoothstep(0.0, 1.5, nlH), (1.0 - abs(nN.y)) * ${ao});
        outgoingLight += nAlb * nL;
        outgoingLight += nL * pow(1.0 - max(dot(nN, nV), 0.0), 3.0) * ${rim};
        outgoingLight += nAlb * nlCol * max(dot(-nN, nlDir), 0.0) * nlSide * ${sss};
        ${o.frag || ''}
        outgoingLight = nightFog(outgoingLight, vWP);
        #include <opaque_fragment>`);
  };
  const key = `night|${rim}|${grain}|${ao}|${sss}|${o.key || ''}|${o.vert || ''}|${o.frag || ''}|${o.vpars || ''}`;
  mat.customProgramCacheKey = () => key;
  return mat;
}
// a surface lit by the park. Any MeshLambertMaterial option works (color, map, vertexColors, side, transparent ...), plus rim / vert / frag / pars / uniforms / key
export function lit(o = {}) { const { rim, grain, ao, sss, vert, frag, pars, vpars, uniforms, key, ...rest } = o; return nightify(new THREE.MeshLambertMaterial(rest), { rim, grain, ao, sss, vert, frag, pars, vpars, uniforms, key }); }
// a light source. k above 1 blooms. o.fog: true lets distance haze it
export function glow(col, k = 2.4, o = {}) { const { fog, ...rest } = o; const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), ...rest }); return fog ? nightify(m) : m; }
// anything that shines: also drawn in the mirror pass, so wet ground reflects it
export const EMIT_LAYER = 1;
export function emit(obj) { obj.traverse((c) => c.layers.enable(EMIT_LAYER)); return obj; }

// ---------- small helpers ----------
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const merge = (list) => { const g = mergeGeometries(list.filter(Boolean), false); list.forEach((x) => x && x.dispose()); return g; };
// a box from (x0, y0, z0) with size (w, h, d), turned by yaw round y, as geometry ready to merge
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export function boxAt(w, h, d, x, y, z, yaw = 0, pitch = 0, roll = 0) { const g = new THREE.BoxGeometry(w, h, d); g.applyMatrix4(_m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), new THREE.Vector3(1, 1, 1))); return g; }
// paint every vertex of a geometry one colour (for merged meshes that use vertexColors)
export function tint(g, col) { const c = col.isColor ? col : new THREE.Color(col); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
// one person, built with the arms up. aPart marks the limbs so a shader can move them: 1 left arm, 2 right arm, 3 left leg, 4 right leg, 5 head
export function person() {
  const part = (g, k) => { g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; };
  const torso = new THREE.CapsuleGeometry(0.19, 0.30, 1, 6); torso.scale(1.08, 1, 0.66); torso.translate(0, 1.1, 0);
  const head = new THREE.SphereGeometry(0.122, 6, 4); head.translate(0, 1.6, 0);
  const leg = (x) => { const g = new THREE.CylinderGeometry(0.095, 0.062, 0.88, 5, 1, true); g.translate(x, 0.44, 0); return g; };
  const arm = (sx) => { const g = new THREE.CylinderGeometry(0.042, 0.05, 0.58, 5, 1, true); g.translate(0, 0.29, 0); g.rotateZ(-sx * 0.32); g.translate(sx * 0.235, 1.34, 0.02); return g; };
  return merge([part(torso, 0), part(head, 5), part(leg(0.1), 3), part(leg(-0.1), 4), part(arm(1), 1), part(arm(-1), 2)]);
}
// a member between two points (a beam, a pole, a brace), square section `t` wide
export function beam(a, b, t = 0.2, t2 = t) {
  const A = a.isVector3 ? a : new THREE.Vector3(...a), B = b.isVector3 ? b : new THREE.Vector3(...b); const L = A.distanceTo(B); const g = new THREE.BoxGeometry(t, L, t2);
  g.applyMatrix4(_m.compose(A.clone().add(B).multiplyScalar(0.5), _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new THREE.Vector3(1, 1, 1))); return g;
}

// a picture as a texture
const _tl = new THREE.TextureLoader();
export function tex(url, srgb = true) { const t = _tl.load(url); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// words as a texture, in the site's headline face (Anton). Returns { map, aspect }
export function words(text, o = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), px = o.px || 96, font = `${px}px ${o.font || 'Anton'}, Impact, sans-serif`; x.font = font;
  const w = Math.ceil(x.measureText(text).width + px * 0.5); c.width = w; c.height = Math.ceil(px * 1.35); x.font = font; x.textBaseline = 'middle'; x.textAlign = 'center';
  if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, c.width, c.height); } x.fillStyle = o.color || '#fff4e2'; x.fillText(text, c.width / 2, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { map: t, aspect: c.width / c.height };
}
