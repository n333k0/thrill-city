// The sky over the park (deep blue, a magenta afterglow in the west, pink-lit clouds, stars) and everything far away: the valley's lights and the freeway.
import { THREE, U, SKY_GLSL, H, rng, emit } from './core.js?r=2';

export function build(W) {
  const R = rng(77);
  // ----- dome -----
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uGlow: U.uGlow, uCity: U.uCity, uTime: U.uTime },
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */`varying vec3 vD; uniform float uTime; ${SKY_GLSL}
      float h31(vec3 p) { p = fract(p * vec3(443.897, 441.423, 437.195)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
      void main() {
        vec3 d = normalize(vD); float e = d.y; vec3 hz = skyHaze(d);
        float az = max(dot(normalize(d.xz + vec2(1e-5)), uGlow), 0.0);
        vec3 col = mix(hz, vec3(0.020, 0.036, 0.135), smoothstep(0.0, 0.26, e));
        col = mix(col, vec3(0.006, 0.010, 0.046), smoothstep(0.22, 0.95, e));
        col += vec3(1.0, 0.34, 0.26) * pow(az, 6.0) * exp(-max(e, 0.0) * 10.0) * 0.55;
        vec2 p = d.xz / (max(e, 0.0) + 0.17) * 0.8 + vec2(uTime * 0.0035, 0.0);
        float c = smoothstep(0.50, 0.80, fbm(p * 1.25)) * smoothstep(0.015, 0.16, e) * (1.0 - smoothstep(0.5, 0.92, e));
        float under = fbm(p * 2.6 + 4.0);
        vec3 cl = mix(vec3(0.040, 0.052, 0.150), vec3(0.95, 0.30, 0.46), clamp(pow(az, 1.4) * 1.1 + 0.05, 0.0, 1.0)) * (0.35 + 0.9 * under);
        cl += vec3(0.30, 0.16, 0.08) * pow(max(dot(normalize(d.xz + vec2(1e-5)), uCity), 0.0), 2.0) * 0.5 * under;
        col = mix(col, cl, c * 0.82);
        vec3 sd = d * 190.0; float st = step(0.9972, h31(floor(sd))) * smoothstep(0.42, 0.0, length(fract(sd) - 0.5));
        col += vec3(0.9, 0.95, 1.0) * st * (1.0 - c) * smoothstep(0.06, 0.45, e) * (0.6 + 0.4 * sin(uTime * 2.0 + h31(floor(sd) + 3.0) * 40.0)) * 1.6;
        // a slow aurora, teal into magenta, high over the park
        float ab = fbm(vec2(d.x * 2.2 + uTime * 0.012, d.z * 2.2 - uTime * 0.008)); float ar = smoothstep(0.46, 0.74, ab) * smoothstep(0.10, 0.34, e) * (1.0 - smoothstep(0.62, 0.95, e));
        float rays = 0.55 + 0.45 * sin(d.x * 46.0 + d.z * 31.0 + ab * 9.0 + uTime * 0.25);
        col += mix(vec3(0.05, 0.60, 0.55), vec3(0.75, 0.16, 0.62), smoothstep(0.50, 0.72, fbm(d.xz * 1.4 + 7.0))) * ar * rays * 0.16 * (1.0 - c * 0.7);
        if (e < 0.0) col = hz * (1.0 + e * 2.0);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -10; W.scene.add(emit(dome));

  // ----- the valley: street lights in grids, north and east of the park -----
  const N = W.q.mobile ? 5000 : 11000; const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N);
  const hoods = []; for (let i = 0; i < 46; i++) { const a = -2.5 + R() * 3.4, d = 1300 + R() * R() * 6200; hoods.push([Math.cos(a) * d + 300, Math.sin(a) * d - 200, 250 + R() * 700, 260 + R() * 500, R() * 0.7, 60 + R() * 60]); }
  const tones = [[1.0, 0.60, 0.26], [1.0, 0.72, 0.42], [0.86, 0.93, 1.0], [1.0, 0.80, 0.55], [1.0, 0.25, 0.2], [0.4, 1.0, 0.7]];
  for (let i = 0; i < N; i++) {
    const h = hoods[Math.floor(R() * hoods.length)]; let u = (R() * 2 - 1) * h[2], v = (R() * 2 - 1) * h[3]; if (R() < 0.5) u = Math.round(u / h[5]) * h[5]; else v = Math.round(v / h[5]) * h[5];
    const cs = Math.cos(h[4]), sn = Math.sin(h[4]), x = h[0] + u * cs - v * sn, z = h[1] + u * sn + v * cs; const t = tones[R() < 0.06 ? 4 + Math.floor(R() * 2) : Math.floor(R() * 4)], k = 0.9 + R() * 2.2;
    pos[i * 3] = x; pos[i * 3 + 1] = H(x, z) + 7; pos[i * 3 + 2] = z; col[i * 3] = t[0] * k; col[i * 3 + 1] = t[1] * k; col[i * 3 + 2] = t[2] * k; sz[i] = 0.7 + R() * 1.1;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
    vertexShader: 'attribute float sz; attribute vec3 color; varying vec3 vC; uniform float uTime; uniform float uPx; void main() { vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float tw = 0.75 + 0.25 * sin(uTime * 1.7 + position.x * 0.37 + position.z * 0.11); vC = color * tw * clamp(900.0 / -mv.z, 0.25, 1.0); gl_PointSize = clamp(2600.0 / -mv.z, 1.6, 4.5) * sz * uPx; }',
    fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.1, d), 1.0); }' });
  const city = new THREE.Points(g, pm); city.frustumCulled = false; W.scene.add(city);

  // ----- the freeway east of the park: white lights coming, red lights going -----
  const way = []; for (let i = 0; i <= 15; i++) { const z = -4200 + i * 560; const x = 900 + Math.sin(i * 0.5) * 140 + i * 18; way.push(new THREE.Vector3(x, H(x, z) + 1.4, z)); }
  const M = W.q.mobile ? 260 : 520; const fa = new Float32Array(M * 3), fp = new Float32Array(M * 3);
  for (let i = 0; i < M; i++) { fa[i * 3] = R(); fa[i * 3 + 1] = i % 2; fa[i * 3 + 2] = 0.7 + R() * 0.6; }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('car', new THREE.BufferAttribute(fa, 3));
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uWay: { value: way }, uPx: pm.uniforms.uPx },
    vertexShader: /* glsl */`attribute vec3 car; uniform vec3 uWay[16]; uniform float uTime; uniform float uPx; varying vec3 vC;
      void main() { float dir = car.y * 2.0 - 1.0; float u = fract(car.x + uTime * 0.0042 * car.z * dir) * 15.0; int i = int(floor(u)); float f = fract(u);
        vec3 a = uWay[i], b = uWay[i + 1]; vec3 p = mix(a, b, f); vec3 t = normalize(b - a); p += vec3(t.z, 0.0, -t.x) * (8.0 * dir + (car.z - 1.0) * 6.0);
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vC = (car.y > 0.5 ? vec3(2.4, 2.3, 2.0) : vec3(2.6, 0.22, 0.12)) * clamp(1200.0 / -mv.z, 0.3, 1.0); gl_PointSize = clamp(3600.0 / -mv.z, 1.8, 6.0) * uPx; }`,
    fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.05, d), 1.0); }' });
  const cars = new THREE.Points(fg, fm); cars.frustumCulled = false; W.scene.add(cars);
  return { resize(w, h, dpr) { pm.uniforms.uPx.value = dpr; } };
}
