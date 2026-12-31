// The camera: the map from above (drag, zoom to the pointer, turn), the walk behind your character, and the seat on a ride. Every change of view is one long eased move.
// API: W.cam = { mode, focus(x, z, dist), dropIn(x, z), toMap(), ride(id), offRide(), screen(v3, out), pick(clientX, clientY), on(fn) }
import { THREE, H, clamp, lerp, sstep } from './core.js?r=2';

export function build(W) {
  const { camera, renderer } = W, el = renderer.domElement, Q = W.Q;
  const cur = { tx: -72, tz: -78, dist: 2300, yaw: 0.35 }, goal = { tx: -72, tz: -78, dist: W.q.mobile ? 1500 : 1180, yaw: 0.62 };
  const S = { mode: 'map', wy: 0.6, wp: 0.24, wd: 7.5, ride: null, ry: 0, rp: 0, auto: true, t0: 0, dur: 0, k: 1, intro: 4.5 };
  const from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 40 }, pose = { p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 40 };
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), listeners = [], vel = { x: 0, z: 0 };
  W.keys = new Set(); W.joy = { x: 0, y: 0 };
  const pitchOf = (d) => lerp(0.36, 1.12, Math.pow(clamp(Math.log(d / 50) / Math.log(1800 / 50)), 0.85));
  const emitMode = () => listeners.forEach((f) => f(S.mode));
  const start = (dur) => { from.p.copy(camera.position); from.q.copy(camera.quaternion); from.fov = camera.fov; S.k = 0; S.dur = dur; };

  function mapPose(o) { const p = pitchOf(cur.dist), ty = H(cur.tx, cur.tz); o.p.set(cur.tx + Math.sin(cur.yaw) * Math.cos(p) * cur.dist, ty + Math.sin(p) * cur.dist, cur.tz + Math.cos(cur.yaw) * Math.cos(p) * cur.dist); const g = H(o.p.x, o.p.z) + 4; if (o.p.y < g) o.p.y = g; m4.lookAt(o.p, v.set(cur.tx, ty, cur.tz), UP); o.q.setFromRotationMatrix(m4); o.fov = lerp(46, 38, sstep(100, 900, cur.dist)); }
  function walkPose(o) { const pl = W.mods.player; const t = v2.copy(pl.pos); t.y += 1.5; const sx = Math.sin(S.wy) * Math.cos(S.wp), sy = Math.sin(S.wp), sz = Math.cos(S.wy) * Math.cos(S.wp);
    // the boom shortens when a wall comes between you and the lens
    let want = S.wd; for (let d = 1; d <= S.wd; d += 0.5) { if (t.y + sy * d < H(t.x + sx * d, t.z + sz * d) + 7 && W.surf.solid(t.x + sx * d, t.z + sz * d)) { want = Math.max(3.2, d - 0.9); break; } }
    S.wdNow = S.wdNow === undefined ? want : want < S.wdNow ? want : S.wdNow + (want - S.wdNow) * 0.06; const wd = S.wdNow;
    o.p.set(t.x + sx * wd, t.y + sy * wd, t.z + sz * wd); const g = H(o.p.x, o.p.z) + 0.5; if (o.p.y < g) o.p.y = g; t.y += 0.35; m4.lookAt(o.p, t, UP); o.q.setFromRotationMatrix(m4); o.fov = 56; }
  const rq = new THREE.Quaternion(), re = new THREE.Euler();
  function ridePose(o) { const f = W.mods.rides.seat(S.ride, W.t); o.p.copy(f.P).addScaledVector(f.N, 1.6).addScaledVector(f.T, 0.85); m4.makeBasis(f.B, f.N, v.copy(f.T).negate()); o.q.setFromRotationMatrix(m4); o.q.multiply(rq.setFromEuler(re.set(S.rp, S.ry, 0, 'YXZ'))); o.fov = 72; }

  // ----- input -----
  const ptr = new Map(); let down = null, pinch = null;
  const touch = (e) => { if (S.auto) { S.auto = false; } S.intro = 0; };
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); touch(); vel.x = vel.z = 0;
    if (ptr.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, turn: e.button === 2 || e.shiftKey || e.ctrlKey };
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; if (down) down.moved = 99; } });
  el.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 2 && pinch) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (S.mode === 'map') { zoomAt(pinch.d / Math.max(20, d), mx, my); let da = ang - pinch.a; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; goal.yaw -= da; cur.yaw -= da; pan(mx - pinch.mx, my - pinch.my); } else if (S.mode === 'walk') S.wd = clamp(S.wd * pinch.d / Math.max(20, d), 3, 22);
      pinch.d = d; pinch.a = ang; pinch.mx = mx; pinch.my = my; return; }
    if (!down || ptr.size !== 1) return; down.moved += Math.abs(dx) + Math.abs(dy);
    if (S.mode === 'map') { if (down.turn) { goal.yaw -= dx * 0.006; cur.yaw = goal.yaw; } else pan(dx, dy, true); }
    else if (S.mode === 'walk') { S.wy -= dx * 0.0052; S.wp = clamp(S.wp + dy * 0.004, -0.12, 1.2); }
    else if (S.mode === 'ride') { S.ry = clamp(S.ry - dx * 0.004, -1.9, 1.9); S.rp = clamp(S.rp - dy * 0.004, -0.8, 0.8); } });
  const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = null; if (down && ptr.size === 0) { if (down.moved < 9 && performance.now() - down.t < 420) W.mods.hud?.tap?.(e.clientX, e.clientY); down = null; } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => { e.preventDefault(); touch(); const k = Math.exp(clamp(e.deltaY, -160, 160) * (e.ctrlKey ? 0.01 : 0.0016)); if (S.mode === 'map') zoomAt(k, e.clientX, e.clientY); else if (S.mode === 'walk') S.wd = clamp(S.wd * k, 3, 22); }, { passive: false });
  addEventListener('keydown', (e) => { if (e.target.closest?.('input, textarea')) return; W.keys.add(e.code); if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); touch(); W.mods.hud?.key?.(e.code); });
  addEventListener('keyup', (e) => W.keys.delete(e.code)); addEventListener('blur', () => W.keys.clear());
  const scale = () => (2 * cur.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / innerHeight;
  function pan(dx, dy, track) { const s = scale(), p = pitchOf(cur.dist), rx = Math.cos(cur.yaw), rz = -Math.sin(cur.yaw), fx = -Math.sin(cur.yaw), fz = -Math.cos(cur.yaw), k = s / Math.max(0.35, Math.sin(p));
    const mx = -rx * dx * s + fx * dy * k, mz = -rz * dx * s + fz * dy * k; goal.tx += mx; goal.tz += mz; cur.tx = goal.tx; cur.tz = goal.tz; if (track) { vel.x = lerp(vel.x, mx * 60, 0.5); vel.z = lerp(vel.z, mz * 60, 0.5); } bound(); }
  function zoomAt(k, cx, cy) { const d0 = goal.dist, d1 = clamp(d0 * k, 55, 1700), r = d1 / d0; if (r === 1) return; const s = (2 * d0 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / innerHeight, p = pitchOf(d0), ox = cx - innerWidth / 2, oy = cy - innerHeight / 2;
    const rx = Math.cos(cur.yaw), rz = -Math.sin(cur.yaw), fx = -Math.sin(cur.yaw), fz = -Math.cos(cur.yaw), kk = s / Math.max(0.35, Math.sin(p)), wx = rx * ox * s - fx * oy * kk, wz = rz * ox * s - fz * oy * kk;
    goal.dist = d1; goal.tx += wx * (1 - r); goal.tz += wz * (1 - r); bound(); }
  function bound() { const r = Math.hypot(goal.tx + 20, goal.tz + 40), m = 760; if (r > m) { goal.tx = -20 + (goal.tx + 20) * m / r; goal.tz = -40 + (goal.tz + 40) * m / r; } }

  // where a point on the screen meets the ground
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(cx, cy) { ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) return null; let t = 0, step = Math.max(2, (o.y - 0) / -d.y / 90);
    for (let i = 0; i < 260; i++) { t += step; const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < H(x, z)) { let a = t - step, b = t; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (o.y + d.y * m < H(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } return new THREE.Vector3(o.x + d.x * b, 0, o.z + d.z * b).setY(H(o.x + d.x * b, o.z + d.z * b)); } }
    return null; }

  const api = {
    get mode() { return S.mode; }, cur, goal, S, pick, on(f) { listeners.push(f); },
    focus(x, z, dist) { S.auto = false; S.intro = 0; goal.tx = x; goal.tz = z; if (dist) goal.dist = dist; bound(); },
    turn(a) { S.auto = false; goal.yaw += a; },
    zoom(k) { S.auto = false; zoomAt(k, innerWidth / 2, innerHeight / 2); },
    dropIn(x, z, face) { const pl = W.mods.player; if (!pl) return; pl.teleport(x, z); pl.show(true); W.dropped = true; S.wy = face ? Math.atan2(pl.pos.x - face.x, pl.pos.z - face.z) : cur.yaw; pl.yaw = S.wy + Math.PI; S.wp = 0.16; S.wd = 7.5; S.wdNow = undefined; S.mode = 'walk'; S.auto = false; start(3.4); emitMode(); },
    toMap() { const pl = W.mods.player; if (S.mode === 'ride') pl?.show(true); cur.tx = goal.tx = pl ? pl.pos.x : cur.tx; cur.tz = goal.tz = pl ? pl.pos.z : cur.tz; cur.dist = goal.dist = 430; cur.yaw = goal.yaw = S.wy; S.mode = 'map'; S.ride = null; start(2.6); emitMode(); },
    ride(id) { S.ride = id; S.ry = S.rp = 0; S.mode = 'ride'; W.mods.player?.show(false); start(2.8); emitMode(); },
    offRide() { const r = W.mods.rides.byId[S.ride] || W.mods.rides.byId[S.ride + '-0'], pl = W.mods.player; if (r && pl) { const g = r.gate || r.station; pl.teleport(g.x, g.z); } pl?.show(true); S.mode = 'walk'; S.ride = null; start(2.4); emitMode(); },
    screen(p, o) { v.copy(p).project(camera); o.x = (v.x * 0.5 + 0.5) * innerWidth; o.y = (-v.y * 0.5 + 0.5) * innerHeight; o.vis = v.z < 1 && v.z > -1; return o; },
    update(dt, t) {
      if (S.mode === 'map') {
        const k = W.keys, sp = cur.dist * 0.9 * dt, f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0), r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
        if (f || r) { goal.tx += (-Math.sin(cur.yaw) * f + Math.cos(cur.yaw) * r) * sp; goal.tz += (-Math.cos(cur.yaw) * f - Math.sin(cur.yaw) * r) * sp; bound(); }
        if (k.has('KeyQ')) goal.yaw += dt * 0.9; if (k.has('KeyE')) goal.yaw -= dt * 0.9;
        if (!down && (Math.abs(vel.x) + Math.abs(vel.z) > 0.5)) { goal.tx += vel.x * dt; goal.tz += vel.z * dt; cur.tx = goal.tx; cur.tz = goal.tz; const d = Math.exp(-dt * 3.2); vel.x *= d; vel.z *= d; bound(); }
        if (S.auto) goal.yaw += dt * 0.022;
        const a = 1 - Math.exp(-dt * (S.intro > 0 ? 1.15 : 7)); S.intro = Math.max(0, S.intro - dt);
        cur.tx += (goal.tx - cur.tx) * a; cur.tz += (goal.tz - cur.tz) * a; cur.dist *= Math.pow(goal.dist / cur.dist, a); cur.yaw += (goal.yaw - cur.yaw) * a; mapPose(pose);
      } else if (S.mode === 'walk') walkPose(pose); else ridePose(pose);
      if (S.k < 1) { S.k = Math.min(1, S.k + dt / S.dur); const e = S.k < 0.5 ? 16 * Math.pow(S.k, 5) : 1 - Math.pow(-2 * S.k + 2, 5) / 2; camera.position.lerpVectors(from.p, pose.p, e); camera.quaternion.slerpQuaternions(from.q, pose.q, e); camera.fov = lerp(from.fov, pose.fov, e); const g = H(camera.position.x, camera.position.z) + 1.2; if (camera.position.y < g) camera.position.y = g; }
      else { camera.position.copy(pose.p); camera.quaternion.copy(pose.q); camera.fov = pose.fov; }
      const alt = camera.position.y - H(camera.position.x, camera.position.z); camera.near = clamp(alt * 0.03, 0.25, 6); camera.updateProjectionMatrix();
    },
  };
  if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); api.update = () => { camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); }; }
  if (Q.get('view')) { const c = Q.get('view').split(',').map(Number); cur.tx = goal.tx = c[0]; cur.tz = goal.tz = c[1]; cur.dist = goal.dist = c[2]; cur.yaw = goal.yaw = c[3] ?? 0.6; S.auto = false; S.intro = 0; }
  W.cam = api; mapPose(pose); camera.position.copy(pose.p); camera.quaternion.copy(pose.q); return api;
}
