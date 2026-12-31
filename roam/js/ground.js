// The ground of the park: where it is paved, where you can walk, and the wet surface that mirrors the lights.
//
// SURFACE  W.surf.path(pts, width)        paved path along [[x, z], ...]
//          W.surf.plaza(x, z, r)           paved round square (pavers)
//          W.surf.rect(x, z, w, d, yaw, kind)  kind: 'asphalt' | 'pavers' | 'paint'
//          W.surf.block(x, z, w, d, yaw)   nobody walks here (a building, a stage deck)
//          W.surf.walk(x, z)               true where the visitor can stand (after commit)
// All of it has to be called while modules are built; main.js commits once.
import { THREE, DOM, H, U, NIGHT_GLSL, OUTLINE, inPark, clamp } from './core.js?r=2';
import { NAV } from './nav.js?r=2';

export class Surface {
  constructor(n = 2048) {
    this.n = n; this.k = n / DOM.size;
    const mk = (s) => { const c = document.createElement('canvas'); c.width = c.height = s; return c; };
    this.c = mk(n); this.x = this.c.getContext('2d', { willReadFrequently: true }); this.x.fillStyle = '#000'; this.x.fillRect(0, 0, n, n); this.x.globalCompositeOperation = 'lighter';
    this.bn = 1024; this.bc = mk(this.bn); this.bx = this.bc.getContext('2d', { willReadFrequently: true }); this.bx.fillStyle = '#000'; this.bx.fillRect(0, 0, this.bn, this.bn);
  }
  px(x) { return (x - DOM.x0) * this.k; } pz(z) { return (z - DOM.z0) * this.k; }
  path(pts, w = 8, col = '#ff0000') { const x = this.x; x.strokeStyle = col; x.lineWidth = w * this.k; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(this.px(p[0]), this.pz(p[1])) : x.moveTo(this.px(p[0]), this.pz(p[1])))); x.stroke(); }
  plaza(X, Z, r, kind = 'pavers') { const x = this.x; x.fillStyle = kind === 'pavers' ? '#ffff00' : '#ff0000'; x.beginPath(); x.arc(this.px(X), this.pz(Z), r * this.k, 0, 7); x.fill(); }
  rect(X, Z, w, d, yaw = 0, kind = 'asphalt') { const x = this.x; x.save(); x.translate(this.px(X), this.pz(Z)); x.rotate(-yaw); x.fillStyle = kind === 'pavers' ? '#ffff00' : kind === 'paint' ? '#0000ff' : '#ff0000'; x.fillRect(-w * this.k / 2, -d * this.k / 2, w * this.k, d * this.k); x.restore(); }
  block(X, Z, w, d, yaw = 0) { const x = this.bx, k = this.bn / DOM.size; x.save(); x.translate((X - DOM.x0) * k, (Z - DOM.z0) * k); x.rotate(-yaw); x.fillStyle = '#fff'; x.fillRect(-w * k / 2, -d * k / 2, w * k, d * k); x.restore(); }
  snap() { const d = this.x.getImageData(0, 0, this.n, this.n).data; this.paved = new Uint8Array(this.n * this.n); for (let i = 0; i < this.paved.length; i++) this.paved[i] = d[i * 4]; }
  commit() {
    const d = this.x.getImageData(0, 0, this.n, this.n).data; this.paved = new Uint8Array(this.n * this.n); for (let i = 0; i < this.paved.length; i++) this.paved[i] = d[i * 4];
    const b = this.bx.getImageData(0, 0, this.bn, this.bn).data; this.blocked = new Uint8Array(this.bn * this.bn); for (let i = 0; i < this.blocked.length; i++) this.blocked[i] = b[i * 4];
    { // how far inside a path each spot is, smoothed: the ground shader draws a thin neon line where it crosses one half
      const n = 1024, f = new Float32Array(n * n), g = new Float32Array(n * n), P = this.paved, N = this.n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * 2) * N + x * 2; f[y * n + x] = (P[i] + P[i + 1] + P[i + N] + P[i + N + 1]) / 1020; }
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0; for (let k = -2; k <= 2; k++) a += f[y * n + Math.min(n - 1, Math.max(0, x + k))]; g[y * n + x] = a / 5; }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0; for (let k = -2; k <= 2; k++) a += g[Math.min(n - 1, Math.max(0, y + k)) * n + x]; f[y * n + x] = a / 5; }
      }
      const u8 = new Uint8Array(n * n); for (let i = 0; i < u8.length; i++) u8[i] = Math.round(Math.min(1, f[i]) * 255);
      const e = new THREE.DataTexture(u8, n, n, THREE.RedFormat, THREE.UnsignedByteType); e.minFilter = e.magFilter = THREE.LinearFilter; e.wrapS = e.wrapT = THREE.ClampToEdgeWrapping; e.needsUpdate = true; GROUND_U.uEdge.value = e;
    }
    const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; this.tex = t; return t;
  }
  hard(x, z) { const px = Math.round(this.px(x)), pz = Math.round(this.pz(z)); return px >= 0 && pz >= 0 && px < this.n && pz < this.n && this.paved[pz * this.n + px] > 110; }
  // true where something solid stands (a shop, a stage deck)
  solid(x, z) { if (!this.blocked) { const b = this.bx.getImageData(0, 0, this.bn, this.bn).data; this.blocked = new Uint8Array(this.bn * this.bn); for (let i = 0; i < this.blocked.length; i++) this.blocked[i] = b[i * 4]; } const k = this.bn / DOM.size, px = Math.round((x - DOM.x0) * k), pz = Math.round((z - DOM.z0) * k); return px < 0 || pz < 0 || px >= this.bn || pz >= this.bn || !!this.blocked[pz * this.bn + px]; }
  walk(x, z) { if (!this.hard(x, z)) return false; const k = this.bn / DOM.size, px = Math.round((x - DOM.x0) * k), pz = Math.round((z - DOM.z0) * k); return !this.blocked[pz * this.bn + px]; }
}

// the paths of the park, from the footpath network
export function paintPark(surf) {
  for (const [a, b] of NAV.edges) surf.path([NAV.pts[a], NAV.pts[b]], 8.5);
  NAV.adj.forEach((es, i) => { if (es.length >= 3) surf.plaza(NAV.pts[i][0], NAV.pts[i][1], 6.5, 'asphalt'); });
}

export const GROUND_U = { uSurf: { value: null }, uRefl: { value: null }, uReflVP: { value: new THREE.Matrix4() }, uReflGain: { value: 1 }, uWet: { value: 1 }, uEdge: { value: null }, uKerb: { value: 1 } };

export function buildGround(W) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, ...GROUND_U },
    vertexShader: /* glsl */`varying vec3 vWP; varying vec3 vWN; varying float vIn; attribute float inside;
      void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vWN = normalize(normal); vIn = inside; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */`${NIGHT_GLSL}
      uniform sampler2D uSurf; uniform sampler2D uRefl; uniform mat4 uReflVP; uniform float uReflGain; uniform float uWet; uniform sampler2D uEdge; uniform float uKerb; varying float vIn;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 uv = (vWP.xz - uDom.xy) * uDom.z; vec4 s = texture2D(uSurf, uv);
        float dom = step(0.002, uv.x) * step(uv.x, 0.998) * step(0.002, uv.y) * step(uv.y, 0.998); s *= dom;
        float dist = distance(cameraPosition, vWP); float det = 1.0 - smoothstep(25.0, 160.0, dist), mid = 1.0 - smoothstep(200.0, 900.0, dist);
        float n1 = vn(vWP.xz * 0.045), n2 = vn(vWP.xz * 0.8), n3 = vn(vWP.xz * 9.0), n4 = vn(vWP.xz * 31.0);
        float paved = smoothstep(0.38, 0.62, s.r);
        vec3 asphalt = vec3(0.082, 0.084, 0.096) * (0.78 + 0.30 * mix(0.5, n2, mid) + 0.36 * mix(0.5, n3 * 0.6 + n4 * 0.4, det));
        vec2 b = vWP.xz / vec2(0.84, 0.42); b.x += 0.5 * floor(b.y); vec2 f = fract(b);
        float grout = smoothstep(0.0, 0.07, f.x) * smoothstep(1.0, 0.93, f.x) * smoothstep(0.0, 0.13, f.y) * smoothstep(1.0, 0.87, f.y);
        vec3 paver = vec3(0.170, 0.140, 0.132) * (0.72 + 0.5 * mix(0.5, h21(floor(b)), det)) * mix(1.0, 0.5 + 0.5 * grout, det) * (0.85 + 0.3 * mix(0.5, n2, mid));
        vec3 hard = mix(asphalt, paver, s.g);
        vec3 lawn = mix(vec3(0.008, 0.022, 0.012), vec3(0.030, 0.046, 0.016), n1) * (0.65 + 0.7 * mix(0.5, n2, mid)) * (0.8 + 0.4 * mix(0.5, n4, det));
        vec3 scrub = mix(vec3(0.030, 0.026, 0.020), vec3(0.016, 0.020, 0.014), vn(vWP.xz * 0.012)) * (0.7 + 0.6 * mix(0.5, n2, mid));
        vec3 alb = mix(mix(scrub, lawn, vIn), hard, paved);
        alb = mix(alb, vec3(0.50, 0.50, 0.46), s.b * 0.8 * paved);
        float pud = smoothstep(0.50, 0.66, vn(vWP.xz * 0.13 + 3.1) * 0.72 + n2 * 0.28);
        float wet = paved * mix(0.42, 1.0, pud) * uWet;
        vec3 nV = normalize(cameraPosition - vWP);
        // relief: bricks stand proud of their joints and asphalt is gritty, so the light rakes across them. Worked out from the slope of a height on screen
        float hgt = mix(n3 * 0.45 + n4 * 0.55, grout + 0.22 * h21(floor(b)), s.g) * paved * (1.0 - 0.7 * pud);
        vec3 gN = normalize(vWN), dpx = dFdx(vWP), dpy = dFdy(vWP), r1 = cross(dpy, gN), r2 = cross(gN, dpx); float dt = dot(dpx, r1);
        vec3 nb = normalize(abs(dt) * gN - 0.020 * det * sign(dt) * (dFdx(hgt) * r1 + dFdy(hgt) * r2));
        vec3 col = alb * nightLight(vWP, nb) * mix(1.0, 0.5, wet);
        // a hard glint off the wet, towards wherever the light is
        col += nlCol * pow(max(dot(nb, normalize(nlDir + nV)), 0.0), mix(22.0, 80.0, pud)) * (0.10 + 0.55 * wet) * nlSide * det;
        // the mirror: sharp in puddles, smeared towards the viewer on damp ground
        vec4 rc = uReflVP * vec4(vWP, 1.0); vec2 ruv = rc.xy / rc.w * 0.5 + 0.5;
        float rough = mix(1.0, 0.18, pud);
        vec2 jit = (vec2(n3, vn(vWP.xz * 9.0 + 17.3)) - 0.5) * 0.030 * rough + (vec2(n4, vn(vWP.xz * 31.0 + 5.1)) - 0.5) * 0.012 * rough * det;
        vec3 rf = texture2D(uRefl, ruv + jit).rgb * 0.4 + texture2D(uRefl, ruv + jit + vec2(0.0, 0.012 * rough)).rgb * 0.25 + texture2D(uRefl, ruv + jit + vec2(0.0, 0.03 * rough)).rgb * 0.2 + texture2D(uRefl, ruv + jit * 1.7 + vec2(0.0, 0.06 * rough)).rgb * 0.15;
        float fres = 0.05 + 0.95 * pow(1.0 - clamp(nV.y, 0.0, 1.0), 3.6);
        col += rf * fres * wet * uReflGain * step(0.0, rc.w);
        // neon kerbs: a thin line of light along the edge of every path, its colour drifting across the park
        float ev = texture2D(uEdge, uv).r * dom; float ew = max(0.045, fwidth(ev) * 1.1);
        float kerb = 1.0 - smoothstep(ew * 0.35, ew, abs(ev - 0.5));
        float kh = sin(vWP.x * 0.0061 + 1.3) + sin(vWP.z * 0.0053 - 0.7) + sin((vWP.x + vWP.z) * 0.0037);
        vec3 kc = mix(mix(vec3(0.16, 0.86, 0.95), vec3(1.0, 0.22, 0.58), smoothstep(-0.6, 0.6, kh)), vec3(0.56, 0.34, 1.0), smoothstep(0.9, 2.0, abs(kh)));
        float run = 0.72 + 0.28 * sin(dot(vWP.xz, vec2(0.33, 0.27)) - uTime * 1.7);
        col += kc * kerb * run * uKerb * mix(1.5, 0.9, smoothstep(150.0, 900.0, dist));
        col += kc * smoothstep(0.5, 0.2, ev) * smoothstep(0.02, 0.2, ev) * 0.05 * uKerb;
        gl_FragColor = vec4(nightFog(col, vWP), 1.0);
      }`,
  });
  const mk = (size, seg, cx, cz, drop) => {
    const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz); const p = g.attributes.position, ins = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const inD = x > DOM.x0 + 4 && x < DOM.x0 + DOM.size - 4 && z > DOM.z0 + 4 && z < DOM.z0 + DOM.size - 4; p.setY(i, H(x, z) - (drop && inD ? 1.2 : 0)); ins[i] = inPark(x, z, 30) ? 1 : 0; }
    g.setAttribute('inside', new THREE.BufferAttribute(ins, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
  };
  const inner = mk(DOM.size, W.q.mobile ? 128 : 176, DOM.x0 + DOM.size / 2, DOM.z0 + DOM.size / 2, false);
  const outer = mk(15000, 140, 0, -100, true);
  W.scene.add(inner, outer);
  return { mat, inner, outer };
}

// The mirror pass: everything that shines (layer 1), drawn from under the ground, for the wet surfaces.
export class Mirror {
  constructor(W) { this.W = W; this.cam = new THREE.PerspectiveCamera(); this.cam.layers.set(1); this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true }); this.y = 0; GROUND_U.uRefl.value = this.rt.texture; this.on = true; }
  size(w, h) { const s = this.W.q.mobile ? 0.34 : 0.5; this.rt.setSize(Math.max(4, Math.round(w * s)), Math.max(4, Math.round(h * s))); }
  render(camera, planeY) {
    const { renderer, scene } = this.W; if (!this.on) return;
    const c = this.cam, p = camera.getWorldPosition(new THREE.Vector3()), d = camera.getWorldDirection(new THREE.Vector3()), up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const t = p.clone().add(d); p.y = 2 * planeY - p.y; t.y = 2 * planeY - t.y; up.y = -up.y;
    c.fov = camera.fov; c.aspect = camera.aspect; c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix();
    c.position.copy(p); c.up.copy(up); c.lookAt(t); c.updateMatrixWorld();
    GROUND_U.uReflVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const prev = renderer.getRenderTarget(); renderer.setRenderTarget(this.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(prev);
  }
}
