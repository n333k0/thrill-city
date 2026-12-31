// The landmarks you steer by: the main gate with the logo, the drop tower, the Sky Tower on the hill, the carousel, and the searchlights over the gate.
// API: W.mods.landmarks.list -> [{ id, name, kind, pos, top }]
import { THREE, toW, H, U, NIGHT_GLSL, lit, emit, boxAt, tint, merge, beam, tex } from './core.js?r=2';
import { TOWERS } from '../../v2/js/parkmap.js';
import { GATE } from './data.js?r=2';

export function build(W) {
  const solid = [], shine = [], list = [], spin = [], ticks = [];
  const C = (h) => new THREE.Color(h), dark = C('#101016'), steel = C('#3b3b46'), warm = C('#ffd9a8');
  const at = (kind) => { const t = TOWERS.find((k) => k.kind === kind), [x, z] = kind === 'gate' ? toW(...GATE.g) : toW(t.x, t.z); return { t, x, z, y: H(x, z) }; };
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });

  // ----- main gate -----
  {
    const { x, z, y } = at('gate'), pink = C('#ff3f92'), teal = C('#2fd6e6');
    for (const s of [-1, 1]) {
      solid.push(tint(boxAt(4.2, 17, 4.2, x + s * 17, y + 8.5, z), dark), tint(boxAt(5.4, 1, 5.4, x + s * 17, y + 17.5, z), steel), tint(boxAt(6.5, 3.4, 5, x + s * 27, y + 1.7, z), C('#1c1c25')), tint(boxAt(7.5, 0.4, 6.4, x + s * 27, y + 3.7, z), dark));
      for (const e of [-1, 1]) for (const f of [-1, 1]) shine.push(tint(boxAt(0.16, 17, 0.16, x + s * 17 + e * 2.15, y + 8.5, z + f * 2.15), (e * s > 0 ? pink : teal).clone().multiplyScalar(2.6)));
      shine.push(tint(boxAt(5.2, 1.3, 0.1, x + s * 27, y + 2.1, z - 2.52), warm.clone().multiplyScalar(1.5)), tint(boxAt(7.6, 0.12, 0.12, x + s * 27, y + 3.95, z - 3.2), pink.clone().multiplyScalar(2.4)));
    }
    solid.push(tint(boxAt(38, 1.6, 2.2, x, y + 17.2, z), dark)); for (let k = -4; k <= 4; k++) solid.push(tint(boxAt(0.3, 3.2, 0.3, x + k * 3.6, y + 1.6, z), steel));
    shine.push(tint(boxAt(34, 0.14, 0.14, x, y + 16.3, z - 1.15), pink.clone().multiplyScalar(2.6)), tint(boxAt(34, 0.14, 0.14, x, y + 16.3, z + 1.15), teal.clone().multiplyScalar(2.6)), tint(boxAt(30, 0.1, 1.6, x, y + 3.25, z), warm.clone().multiplyScalar(1.3)));
    solid.push(tint(boxAt(31, 0.3, 2.2, x, y + 3.45, z), dark));
    // the logo, the real one, either side
    const map = tex('../brand/logo/thrill-city-900.webp'), lw = 17, lh = lw / 1.2286;
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: C('#ffffff').multiplyScalar(1.12) })); m.position.set(x, y + 17.6 + lh / 2 + 1.2, z + s * 0.4); m.rotation.y = s > 0 ? 0 : Math.PI; m.renderOrder = 3; W.scene.add(emit(m)); }
    for (const s of [-1, 1]) solid.push(tint(boxAt(0.35, 3, 0.35, x + s * 5, y + 19, z), steel));
    W.lm.light(x, z, 46, '#ffd0a0', 1.0); W.lm.light(x - 17, z, 26, pink, 0.7); W.lm.light(x + 17, z, 26, teal, 0.7); W.surf.plaza(x, z, 34); W.surf.plaza(x, z + 34, 26); for (const s of [-1, 1]) { W.surf.block(x + s * 17, z, 5, 5); W.surf.block(x + s * 27, z, 7, 6); }
    list.push({ id: 'gate', name: 'Main gate', kind: 'gate', pos: new THREE.Vector3(x, y, z + 14), top: new THREE.Vector3(x, y + 34, z) });
    // searchlights sweeping the sky
    const cg = new THREE.CylinderGeometry(7, 0.5, 620, 16, 1, true); cg.translate(0, 310, 0);
    const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vL; varying vec3 vN; varying vec3 vV; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vL = position.y / 620.0; vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: 'varying float vL; varying vec3 vN; varying vec3 vV; void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(vec3(0.75, 0.82, 1.0) * e * pow(1.0 - vL, 1.6) * 0.075, 1.0); }' });
    [[-40, -18, 0], [-32, -22, 1.7], [32, -22, 3.1], [40, -18, 4.4]].forEach(([dx, dz, ph]) => { const m = new THREE.Mesh(cg, bm); m.position.set(x + dx, y + 1, z + dz); m.frustumCulled = false; m.renderOrder = 4; W.scene.add(m); ticks.push((t) => { m.rotation.set(0.45 + 0.28 * Math.sin(t * 0.23 + ph), 0, 0.5 * Math.sin(t * 0.31 + ph * 2), 'YXZ'); m.rotation.y = ph + t * 0.05; }); solid.push(tint(boxAt(1.6, 1.8, 1.6, x + dx, y + 0.9, z + dz), dark)); });
  }

  // ----- drop tower: a lattice 126 m up, two cars that climb and fall -----
  {
    const { t, x, z, y } = at('drop'), hT = t.h * 3, red = C(t.neon), leg = (k, yy) => { const a = k * Math.PI / 2 + Math.PI / 4, r = 9.5 - 5 * (yy / hT); return new THREE.Vector3(x + Math.cos(a) * r, y + yy, z + Math.sin(a) * r); };
    const parts = [];
    for (let k = 0; k < 4; k++) { parts.push(tint(beam(leg(k, 0), leg(k, hT), 0.9), steel)); shine.push(tint(beam(leg(k, 2).add(new THREE.Vector3(0, 0, 0)), leg(k, hT), 0.18), red.clone().multiplyScalar(2.6))); }
    for (let yy = 9; yy <= hT; yy += 9) for (let k = 0; k < 4; k++) { parts.push(tint(beam(leg(k, yy), leg((k + 1) % 4, yy), 0.32), steel)); parts.push(tint(beam(leg(k, yy - 9), leg((k + 1) % 4, yy), 0.24), steel)); }
    parts.push(tint(boxAt(7, 4, 7, x, y + hT + 2, z), dark)); solid.push(...parts);
    shine.push(tint(boxAt(7.3, 0.4, 7.3, x, y + hT + 4.2, z), red.clone().multiplyScalar(3)));
    const car = new THREE.Group(); for (const s of [-1, 1]) { const c = new THREE.Mesh(boxAt(9, 2.2, 2, 0, 0, s * 8.2), lit({ color: 0xd8d8e0, rim: 0.6, frag: 'outgoingLight += diffuseColor.rgb * 0.3;' })); const g = new THREE.Mesh(boxAt(9.2, 0.18, 2.2, 0, -1.2, s * 8.2), new THREE.MeshBasicMaterial({ color: red.clone().multiplyScalar(3) })); car.add(c, emit(g)); }
    car.position.set(x, y, z); W.scene.add(car);
    ticks.push((time) => { const c = (time % 26) / 26; const u = c < 0.62 ? c / 0.62 : c < 0.72 ? 1 : Math.max(0, 1 - Math.pow((c - 0.72) / 0.1, 2)); car.position.y = y + 6 + (hT - 16) * (u * u * (3 - 2 * u)); });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2030 })); beacon.position.set(x, y + hT + 6.5, z); W.scene.add(emit(beacon)); ticks.push((time) => beacon.material.color.setRGB(1, 0.1, 0.15).multiplyScalar(time % 1.6 < 0.5 ? 8 : 0.4));
    W.lm.light(x, z, 44, red, 1.0); W.lm.shade(x, z, 9, 0.4); W.surf.plaza(x, z, 20); W.surf.block(x, z, 15, 15);
    list.push({ id: 'drop', name: 'Drop tower', kind: 'ride', pos: new THREE.Vector3(x + 14, y, z + 14), top: new THREE.Vector3(x, y + hT, z) });
  }

  // ----- Sky Tower, washed in colour from below -----
  {
    const { t, x, z, y } = at('sky'), hT = t.h * 3;
    const shaft = new THREE.CylinderGeometry(2.6, 4.2, hT, 8, 12, true); shaft.translate(x, y + hT / 2, z);
    const pod = new THREE.CylinderGeometry(10.5, 7.5, 3.4, 20, 1, false); pod.translate(x, y + hT * 0.84, z); const pod2 = new THREE.CylinderGeometry(7.5, 10.5, 3.2, 20, 1, false); pod2.translate(x, y + hT * 0.84 + 7.8, z); const cap = new THREE.CylinderGeometry(0.4, 5, 7, 12); cap.translate(x, y + hT + 3.5, z);
    const ant = new THREE.CylinderGeometry(0.2, 0.3, 16, 5); ant.translate(x, y + hT + 15, z);
    const tm = new THREE.Mesh(merge([shaft, pod, pod2, cap, ant]), lit({ color: 0xbfc3d2, rim: 0.5, uniforms: { uBase: { value: y }, uTop: { value: hT } }, pars: 'uniform float uBase; uniform float uTop;',
      frag: 'float hh = clamp((vWP.y - uBase) / uTop, 0.0, 1.0); vec3 wash = mix(vec3(1.0, 0.18, 0.5), vec3(0.35, 0.3, 1.0), smoothstep(0.0, 0.8, hh + 0.12 * sin(uTime * 0.4))); outgoingLight += diffuseColor.rgb * wash * (0.55 * exp(-hh * 2.2) + 0.10);', key: 'skytower' }));
    tm.frustumCulled = false; W.scene.add(tm);
    const band = new THREE.CylinderGeometry(10.3, 10.3, 4.4, 40, 1, true); band.translate(x, y + hT * 0.84 + 3.9, z);
    const bm = new THREE.Mesh(band, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'varying vec2 vUv; varying vec3 vWP; varying vec3 vWN; void main() { vUv = uv; vWP = position; vWN = vec3(0.0, 1.0, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `${NIGHT_GLSL} varying vec2 vUv; void main() { float m = step(0.08, fract(vUv.x * 40.0)) * step(0.12, vUv.y) * step(vUv.y, 0.9); vec3 c = vec3(1.0, 0.78, 0.5) * (0.9 + 0.5 * sin(floor(vUv.x * 40.0) * 12.9)) * m * 1.7 + vec3(0.02); gl_FragColor = vec4(nightFog(c, vWP), 1.0); }` }));
    W.scene.add(emit(bm));
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2030 })); beacon.position.set(x, y + hT + 23.5, z); W.scene.add(emit(beacon)); ticks.push((time) => beacon.material.color.setRGB(1, 0.1, 0.15).multiplyScalar((time + 0.8) % 2.2 < 0.6 ? 8 : 0.4));
    W.lm.light(x, z, 60, '#ff3f92', 1.1); W.lm.light(x, z, 28, '#b56bff', 0.8); W.surf.plaza(x, z, 16); W.surf.block(x, z, 9, 9);
    list.push({ id: 'skytower', name: 'Sky Tower', kind: 'landmark', pos: new THREE.Vector3(x + 9, y, z + 9), top: new THREE.Vector3(x, y + hT, z) });
  }

  // ----- carousel -----
  {
    const { x, z, y } = at('carousel'), g = new THREE.Group(); g.position.set(x, y, z);
    const roof = new THREE.ConeGeometry(11.5, 4.2, 20, 1, true); roof.translate(0, 8.3, 0); const col = roof.attributes.position.count, ca = new Float32Array(col * 3); for (let i = 0; i < col; i++) { const a = Math.atan2(roof.attributes.position.getZ(i), roof.attributes.position.getX(i)); const s = Math.floor(((a / (Math.PI * 2)) + 1) * 10) % 2; ca.set(s ? [0.75, 0.16, 0.24] : [0.86, 0.80, 0.68], i * 3); } roof.setAttribute('color', new THREE.BufferAttribute(ca, 3));
    const still = [roof, tint(new THREE.CylinderGeometry(11.6, 11.6, 0.7, 28, 1, true).translate(0, 6.2, 0), C('#c9a14a')), tint(new THREE.CylinderGeometry(10.6, 10.8, 0.5, 28).translate(0, 0.25, 0), C('#3a2f2a')), tint(new THREE.CylinderGeometry(0.35, 0.35, 3, 6).translate(0, 11.5, 0), C('#c9a14a'))];
    const sm = new THREE.Mesh(merge(still.map((q) => q.index ? q.toNonIndexed() : q)), lit({ vertexColors: true, rim: 0.4, side: THREE.DoubleSide, frag: 'outgoingLight += diffuseColor.rgb * 0.22;', key: 'carousel' })); g.add(sm);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 6, 12, 1, true).translate(0, 3.2, 0), new THREE.MeshBasicMaterial({ color: C('#ffcf8a').multiplyScalar(1.5) })); g.add(emit(core));
    const turn = new THREE.Group(); g.add(turn); const hg = merge([boxAt(0.5, 0.9, 1.7, 0, 1.6, 0), boxAt(0.36, 0.8, 0.5, 0, 2.2, 0.75), boxAt(0.1, 5.4, 0.1, 0, 3.2, 0)]);
    const horses = new THREE.InstancedMesh(hg, lit({ rim: 0.6, frag: 'outgoingLight += diffuseColor.rgb * 0.35;', key: 'horse' }), 24); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), hc = ['#f2ead8', '#d8263c', '#2fd6e6', '#ffb24a'];
    for (let i = 0; i < 24; i++) { const a = (i / 12) * Math.PI * 2, r = i < 12 ? 8.6 : 6; m.compose(new THREE.Vector3(Math.cos(a) * r, (i % 2) * 0.5, Math.sin(a) * r), q.setFromEuler(e.set(0, -a, 0)), new THREE.Vector3(1, 1, 1)); horses.setMatrixAt(i, m); horses.setColorAt(i, C(hc[i % 4])); } turn.add(horses);
    const bp = []; for (let i = 0; i < 56; i++) { const a = (i / 56) * Math.PI * 2; bp.push(Math.cos(a) * 11.7, 5.8, Math.sin(a) * 11.7); } for (let k = 0; k < 10; k++) for (let j = 1; j < 6; j++) { const a = (k / 10) * Math.PI * 2, r = 11.5 * (1 - j / 6.4); bp.push(Math.cos(a) * r, 6.4 + j * 0.66, Math.sin(a) * r); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
    const bmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: { value: 1 } },
      vertexShader: 'uniform float uTime; uniform float uPx; varying float vK; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vK = 0.5 + 0.5 * step(0.5, fract(position.x * 3.7 + position.z * 1.3 + uTime * 1.2)); gl_PointSize = clamp(520.0 / -mv.z, 1.6, 14.0) * uPx; }',
      fragmentShader: 'varying float vK; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.8, 0.5) * pow(max(1.0 - d, 0.0), 2.0) * 2.6 * vK, 1.0); }' });
    const bulbs = new THREE.Points(bg, bmat); g.add(emit(bulbs)); W.scene.add(g); spin.push(turn); W._carBulbs = bmat;
    W.lm.light(x, z, 34, '#ffc98a', 1.5); W.lm.shade(x, z, 11, 0.45); W.surf.plaza(x, z, 20); W.surf.block(x, z, 20, 20);
    list.push({ id: 'carousel', name: 'Grand Carousel', kind: 'ride', pos: new THREE.Vector3(x + 15, y, z), top: new THREE.Vector3(x, y + 13, z) });
  }

  const sm = new THREE.Mesh(merge(solid), lit({ vertexColors: true, rim: 0.5, frag: 'outgoingLight += diffuseColor.rgb * 0.03;' })); sm.frustumCulled = false; W.scene.add(sm);
  const em = new THREE.Mesh(merge(shine), glowMat); em.frustumCulled = false; W.scene.add(emit(em));
  return { list, update(dt, t) { for (const s of spin) s.rotation.y = t * 0.35; for (const f of ticks) f(t); }, resize(w, h, dpr) { W._carBulbs.uniforms.uPx.value = dpr; } };
}
