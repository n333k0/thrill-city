// You, in the park: a figure with a walk and a run, neon soles and a wristband, who dances a little when a stage is close.
// API: W.mods.player = { pos, yaw, speed, teleport(x, z), show(bool), near }
import { THREE, H, lit, emit, clamp, lerp, inPark } from './core.js?r=2';
import { Figure } from './figures.js?r=1';

export function build(W) {
  const C = (h) => new THREE.Color(h), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const cloth = (h, k = 0.12) => lit({ color: C(h), rim: 0.7, frag: `outgoingLight += diffuseColor.rgb * ${k.toFixed(2)};`, key: 'pl' + k }), neon = (h, k = 3) => new THREE.MeshBasicMaterial({ color: C(h).multiplyScalar(k) });
  const cap = (r, l, mat) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), mat);
  const jacket = cloth('#1b1b26'), pants = cloth('#23232e'), skin = cloth('#c78e6c', 0.2), pink = neon('#ff3f92'), teal = neon('#2fd6e6', 2.6);
  const torso = cap(0.185, 0.36, jacket); torso.position.y = 1.27; torso.scale.set(1.08, 1, 0.78); body.add(torso);
  const hips = cap(0.165, 0.1, pants); hips.position.y = 0.98; hips.scale.set(1.05, 1, 0.8); body.add(hips);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 12), skin); head.position.y = 1.685; body.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.124, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), cloth('#ff3f92', 0.5)); hat.position.y = 1.705; body.add(hat);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.14), cloth('#ff3f92', 0.5)); brim.position.set(0, 1.715, 0.15); body.add(brim);
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.022), pink); st.position.set(s * 0.2, 1.27, 0.02); body.add(emit(st)); }
  const limb = (x, y, r, l, mat) => { const g = new THREE.Group(); g.position.set(x, y, 0); const m = cap(r, l, mat); m.position.y = -(l / 2 + r * 0.6); g.add(m); body.add(g); return g; };
  const armL = limb(0.255, 1.49, 0.052, 0.5, jacket), armR = limb(-0.255, 1.49, 0.052, 0.5, jacket);
  for (const a of [armL, armR]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), skin); h.position.y = -0.6; a.add(h); }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 10), teal); band.position.y = -0.52; armL.add(emit(band));
  const leg = (x) => { const g = limb(x, 0.95, 0.078, 0.33, pants), k = new THREE.Group(); k.position.y = -0.45; g.add(k); const s = cap(0.062, 0.33, pants); s.position.y = -0.22; k.add(s); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.26), cloth('#ececf2', 0.3)); sh.position.set(0, -0.44, 0.05); k.add(sh); const so = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.022, 0.265), teal); so.position.set(0, -0.485, 0.05); k.add(emit(so)); g.knee = k; return g; };
  const legL = leg(0.1), legR = leg(-0.1);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.06; shadow.renderOrder = 1; root.add(shadow);
  root.visible = false; W.scene.add(root);
  // the real body, when it has loaded: the hand-built figure above stays as the fallback
  const fig = W.people ? new Figure(W, W.people, 0, 0.5) : null; if (fig) { body.visible = false; shadow.visible = false; fig.group.visible = false; }
  const DANCES = ['dance', 'fist', 'sway', 'clap', 'jump', 'fist2']; let stride = 0, grooving = 0;

  const pos = new THREE.Vector3(), P = { pos, yaw: 0, speed: 0, near: null, phase: 0, auto: null };
  const can = (x, z) => inPark(x, z, -3) && !W.surf.solid(x, z);
  P.teleport = (x, z) => { if (!can(x, z)) for (let r = 3; r < 60 && !can(x, z); r += 3) for (let a = 0; a < 6.28; a += 0.5) { const nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (can(nx, nz)) { x = nx; z = nz; break; } } pos.set(x, H(x, z), z); P.speed = 0; P.auto = null; };
  P.show = (b) => { root.visible = b; if (fig) fig.group.visible = b; };
  P.walkTo = (x, z) => { P.auto = { x, z }; };
  { const g = W.mods.landmarks?.list.find((l) => l.id === 'gate'); if (g) pos.set(g.pos.x, H(g.pos.x, g.pos.z), g.pos.z); }

  P.update = (dt, t) => {
    const cam = W.cam, walking = cam?.mode === 'walk';
    let fx = 0, fz = 0, run = false;
    if (walking) {
      const k = W.keys, f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + W.joy.y, r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + W.joy.x;
      const wy = cam.S.wy, dx = -Math.sin(wy), dz = -Math.cos(wy); fx = dx * f + -dz * r; fz = dz * f + dx * r; run = k.has('ShiftLeft') || k.has('ShiftRight') || Math.hypot(W.joy.x, W.joy.y) > 0.93;
      if (f || r) P.auto = null; else if (P.auto) { const ax = P.auto.x - pos.x, az = P.auto.z - pos.z, d = Math.hypot(ax, az); if (d < 1.2) P.auto = null; else { fx = ax / d; fz = az / d; run = d > 40; } }
    }
    const mag = Math.min(1, Math.hypot(fx, fz)), want = mag * (run ? 7.2 : 2.9); P.speed += (want - P.speed) * (1 - Math.exp(-dt * 7));
    if (mag > 0.05) { const nx = fx / Math.hypot(fx, fz), nz = fz / Math.hypot(fx, fz), sx = pos.x + nx * P.speed * dt, sz = pos.z + nz * P.speed * dt;
      if (can(sx, sz)) { pos.x = sx; pos.z = sz; } else if (can(sx, pos.z)) pos.x = sx; else if (can(pos.x, sz)) pos.z = sz; else { P.speed *= 0.5; P.auto = null; }
      let d = Math.atan2(nx, nz) - P.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; P.yaw += d * (1 - Math.exp(-dt * 10)); }
    pos.y = H(pos.x, pos.z); root.position.copy(pos); root.rotation.y = P.yaw;
    // the body: a stride that grows with speed, and a dance when the music is close
    const s = clamp(P.speed / 7.2), w = clamp(P.speed / 2.9); P.phase += dt * (3.2 + P.speed * 1.55) * (P.speed > 0.15 ? 1 : 0); const ph = P.phase, A = lerp(0.5, 0.95, s) * w;
    let dance = 0; const st = W.mods.stages?.list; if (st && P.speed < 0.3) for (const g of st) { const d = Math.hypot(g.pos.x - pos.x, g.pos.z - pos.z); if (d < g.r + 25) dance = Math.max(dance, 1 - d / (g.r + 25) * 0.5); }
    if (fig) {
      const C = W.people.clip, v = P.speed; let a = 'walk', b = 'jog', k = clamp((v - C.walk.speed) / (C.jog.speed - C.walk.speed));
      if (v > C.jog.speed) { a = 'jog'; b = 'sprint'; k = clamp((v - C.jog.speed) / (C.sprint.speed - C.jog.speed)); }
      // the stride: as long as the two clips say at this speed, played faster or slower so the feet do not slide
      const nat = lerp(C[a].speed, C[b].speed, k), cyc = lerp(C[a].count / C[a].fps, C[b].count / C[b].fps, k), move = clamp(v / 0.9);
      if (v > 0.05) stride = (stride + dt * clamp(v / nat, 0.6, 1.5) / cyc) % 1;
      grooving += ((dance > 0.05 ? 1 : 0) - grooving) * (1 - Math.exp(-dt * 2.5));
      if (move < 0.02) {
        // standing: idle, or the dance of this phrase, changing every sixteen beats with a beat of crossfade
        const ph = W.beats / 16, i = Math.floor(ph), x = clamp((ph - i) * 16), d0 = DANCES[(i + DANCES.length - 1) % DANCES.length], d1 = DANCES[i % DANCES.length], u = (n) => (C[n].count > 30 ? W.beats / 4 : W.beats / 2);
        fig.clip(0, 'idle', t / (C.idle.count / C.idle.fps), 1 - grooving); fig.clip(1, d0, u(d0), grooving * (1 - x)); fig.clip(2, d1, u(d1), grooving * x);
      } else { const st = grooving > 0.5 ? 'dance' : 'idle'; fig.clip(0, st, st === 'idle' ? t / (C.idle.count / C.idle.fps) : W.beats / 2, 1 - move); fig.clip(1, a, stride, move * (1 - k)); fig.clip(2, b, stride, move * k); }
      fig.place(pos.x, pos.y, pos.z, P.yaw); return;
    }
    const beat = Math.pow(Math.abs(Math.sin(W.beats * Math.PI)), 1.5) * dance;
    legL.rotation.x = Math.sin(ph) * A; legR.rotation.x = -Math.sin(ph) * A; legL.knee.rotation.x = Math.max(0, -Math.cos(ph)) * A * 1.5 + beat * 0.35; legR.knee.rotation.x = Math.max(0, Math.cos(ph)) * A * 1.5 + beat * 0.35;
    armL.rotation.x = -Math.sin(ph) * A * 0.85 - dance * (2.4 + 0.4 * Math.sin(W.beats * Math.PI)); armR.rotation.x = Math.sin(ph) * A * 0.85 - dance * 0.5 * beat; armL.rotation.z = 0.08 + s * 0.1 + dance * 0.25; armR.rotation.z = -0.08 - s * 0.1;
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * w - beat * 0.09 + Math.sin(t * 1.6) * 0.004; body.rotation.x = s * 0.2; body.rotation.y = Math.sin(ph) * 0.08 * w + Math.sin(W.beats * Math.PI * 0.5) * 0.25 * dance;
  };
  return P;
}
