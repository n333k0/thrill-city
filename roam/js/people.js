// People walking the paths: each follows the footpath network, picks a new way at every junction and keeps to one side.
import { THREE, H, U, NIGHT_GLSL, rng, person } from './core.js?r=2';
import { NAV } from './nav.js?r=2';
import { Crowd } from './figures.js?r=1';

export function build(W) {
  const R = rng(404), n = W.q.mobile ? 170 : 520, body = person();
  const ig = new THREE.InstancedBufferGeometry(); ig.index = body.index; for (const k of ['position', 'normal', 'aPart']) ig.setAttribute(k, body.attributes[k]); ig.instanceCount = n;
  const aP = new Float32Array(n * 4), aS = new Float32Array(n * 4), pa = new THREE.InstancedBufferAttribute(aP, 4); pa.setUsage(THREE.DynamicDrawUsage);
  ig.setAttribute('aP', pa); ig.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4));
  const who = [];
  for (let i = 0; i < n; i++) { let a = Math.floor(R() * NAV.pts.length); while (!NAV.adj[a].length) a = Math.floor(R() * NAV.pts.length); const [b, len] = NAV.adj[a][Math.floor(R() * NAV.adj[a].length)];
    const w = { a, b, len: Math.max(1, len), d: R() * len, lane: (R() < 0.5 ? -1 : 1) * (0.7 + R() * 2.6), v: 0.92 + R() * 0.56, x: 0, z: 0, yaw: 0, init: false }; who.push(w);
    aS.set([0.88 + R() * 0.26, R(), w.v, R()], i * 4); }
  const mat = new THREE.ShaderMaterial({ uniforms: { ...U },
    vertexShader: /* glsl */`attribute vec4 aP; attribute vec4 aS; attribute float aPart; uniform float uTime; varying vec3 vWP; varying vec3 vWN; varying vec3 vC; varying float vE;
      void main() { float c = cos(aP.w), s = sin(aP.w); vec3 p = position; vec3 nn = normal; float ph = uTime * aS.z * 4.6 + aS.y * 40.0;
        float arm = step(0.5, aPart) * step(aPart, 2.5), leg = step(2.5, aPart) * step(aPart, 4.5), side = (aPart < 1.5 || (aPart > 2.5 && aPart < 3.5)) ? 1.0 : -1.0;
        // arms come down from the raised pose and swing against the legs
        float az = arm * side * 2.85; vec2 pv = vec2(side * 0.235, 1.34); float ca = cos(az), sa = sin(az); vec2 q = p.xy - pv; p.xy = mix(p.xy, pv + vec2(q.x * ca + q.y * sa, -q.x * sa + q.y * ca), arm);
        float sw = sin(ph) * side * (leg * 0.55 - arm * 0.42); float py = mix(0.88, 1.34, arm); float cs = cos(sw), ss = sin(sw); vec2 r = p.yz - vec2(py, 0.0); p.yz = mix(p.yz, vec2(py, 0.0) + vec2(r.x * cs - r.y * ss, r.x * ss + r.y * cs), max(arm, leg));
        p.y += abs(sin(ph)) * 0.035; p *= aS.x; vec3 wp = aP.xyz + vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); vWP = wp; vWN = vec3(nn.x * c + nn.z * s, nn.y, -nn.x * s + nn.z * c);
        float h = fract(aS.w * 91.7), skin = step(4.5, aPart) + arm * step(0.5, fract(h * 13.0));
        vec3 top = mix(vec3(0.035, 0.035, 0.05), mix(vec3(0.22, 0.06, 0.12), vec3(0.05, 0.13, 0.22), fract(h * 7.0)), step(0.5, h)); vE = step(0.86, h) * (1.0 - skin) * (1.0 - leg);
        top = mix(top, mix(vec3(1.0, 0.25, 0.57), mix(vec3(0.18, 0.84, 0.90), vec3(0.62, 1.0, 0.35), step(0.66, fract(h * 53.0))), step(0.4, fract(h * 29.0))), vE);
        vC = mix(mix(top, vec3(0.03, 0.03, 0.04), leg), mix(vec3(0.30, 0.20, 0.15), vec3(0.15, 0.09, 0.07), fract(h * 3.0)), skin);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: /* glsl */`${NIGHT_GLSL} varying vec3 vC; varying float vE;
      void main() { vec3 n = normalize(vWN); vec3 l = nightLight(vWP, n); vec3 v = normalize(cameraPosition - vWP); float fr = pow(1.0 - max(dot(n, v), 0.0), 2.4);
        gl_FragColor = vec4(nightFog(vC * l * 0.75 + l * fr * 0.28 + vC * vE * 0.32, vWP), 1.0); }` });
  // with the real bodies loaded, the walkers are people on the walk clip, each at the pace their legs are moving
  let crowd = null;
  if (W.people) { crowd = new Crowd(W, W.people, n, { every: 1, hi: W.q.mobile ? 8 : 18 }); const wk = W.people.clip.walk;
    for (let i = 0; i < n; i++) { const sc = 0.92 + R() * 0.14; crowd.add(0, 0, 0, 0, sc, R() * 97, 'walk', wk.fps * who[i].v / wk.speed / sc, R() * wk.count); }
    W.thin = W.thin || []; W.thin.push((f) => crowd.thin(f)); }
  else { const mesh = new THREE.Mesh(ig, mat); mesh.frustumCulled = false; W.scene.add(mesh); }
  function update(dt) {
    const k = Math.min(1, dt * 5);
    for (let i = 0; i < n; i++) { const w = who[i]; w.d += w.v * dt;
      if (w.d >= w.len) { const opts = NAV.adj[w.b].filter(([j]) => j !== w.a), pick = opts.length ? opts[Math.floor(R() * opts.length)] : NAV.adj[w.b][0]; w.a = w.b; w.b = pick[0]; w.len = Math.max(1, pick[1]); w.d = 0; }
      const A = NAV.pts[w.a], B = NAV.pts[w.b], t = w.d / w.len, dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1, tx = A[0] + dx * t - (dz / L) * w.lane, tz = A[1] + dz * t + (dx / L) * w.lane, ty = Math.atan2(dx, dz);
      if (!w.init) { w.x = tx; w.z = tz; w.yaw = ty; w.init = true; }
      w.x += (tx - w.x) * k; w.z += (tz - w.z) * k; let d = ty - w.yaw; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; w.yaw += d * k;
      if (crowd) crowd.set(i, w.x, H(w.x, w.z), w.z, w.yaw); else { aP[i * 4] = w.x; aP[i * 4 + 1] = H(w.x, w.z); aP[i * 4 + 2] = w.z; aP[i * 4 + 3] = w.yaw; } }
    if (crowd) crowd.sync(W.camera); else pa.needsUpdate = true;
  }
  update(0.016);
  return { update, count: n };
}
