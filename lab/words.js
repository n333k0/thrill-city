// Words that stand inside a scene: Anton capitals, flat and in one colour (a side wall reads as a drop shadow), so the ride passes in front of them, the water shows them and the
// haze reaches them. They always face the lens and fill the width they are given, whatever the camera does.
//   const W = await words(scene, [['ONLY', 'TONIGHT'], ...], { color })
//   W.show(i, camera, { dist, y, fill, rise, gap })   i: which block (-1 hides all) · dist: metres from the lens · y: centre, 0..1 from the top
//                                                     top, max: instead of y, where the block starts and how tall it may get (0..1 of the frame)
//                                                     at: [{ dist, y, fill }] puts each line on its own · fill: share of the frame's width · rise: 0..1, the lines come up from under their own edge
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';

const F = await new FontLoader().loadAsync(new URL('./anton.json', import.meta.url).href), CAP = F.data.cap / 1000, KERN = F.data.kern;

// one line, one em tall, its ink starting at x = 0 and standing on y = 0
function line(text) {
  const shapes = []; let x = 0;
  [...text].forEach((c, i) => { for (const s of F.generateShapes(c, 1)) { const move = (p) => p.getPoints(10).map((v) => new THREE.Vector2(v.x + x, v.y)); const n = new THREE.Shape(move(s)); n.holes = s.holes.map((h) => new THREE.Path(move(h))); shapes.push(n); }
    x += (F.data.glyphs[c].ha + (KERN[c + text[i + 1]] ?? 0)) / 1000; });
  const g = new THREE.ShapeGeometry(shapes, 1); g.computeBoundingBox(); const b = g.boundingBox;
  g.translate(-b.min.x, 0, 0); return { g, w: b.max.x - b.min.x };
}

export async function words(scene, blocks, { color = [1.2, 1.15, 1.06], layer = 0 } = {}) {
  const clip = [new THREE.Plane(), new THREE.Plane()], root = new THREE.Group(); root.matrixAutoUpdate = true; scene.add(root);
  const face = new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), fog: false });
  const sets = blocks.map((lines) => { const g = new THREE.Group(); g.visible = false; root.add(g);
    g.userData.lines = lines.map((t) => { const l = line(t), m = new THREE.Mesh(l.g, face.clone()); m.userData.w = l.w; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.layers.set(layer); g.add(m); return m; }); return g; });
  // one line: its top edge at `top` (metres over the middle of the frame), coming up from behind its own baseline, where it is cut
  function put(m, j, s, top, dist, n, rise, bright, cam) {
    const c = s * CAP, k = Math.min(1, Math.max(0, rise * (1 + 0.25 * (n - 1)) - 0.25 * j)), e = 1 - Math.pow(1 - k, 4);
    m.scale.setScalar(s); m.position.set(-m.userData.w * s / 2, top - c - (1 - e) * c * 1.02, -dist); m.visible = e > 0.001;
    const base = clip[j] ?? (clip[j] = new THREE.Plane()); N.set(0, 1, 0).applyQuaternion(cam.quaternion); P.set(0, top - c * 1.004, -dist).applyQuaternion(cam.quaternion).add(cam.position); base.setFromNormalAndCoplanarPoint(N, P);
    m.material.clippingPlanes = e < 0.999 ? [base] : [];
    m.material.color.copy(face.color).multiplyScalar(bright);
  }
  const N = new THREE.Vector3(), P = new THREE.Vector3();
  return { root, sets, face,
    show(i, cam, { dist = 10, y = 0.3, fill = 0.88, rise = 1, gap = 0.07, bright = 1, scale = 1, at = null, top: edge = null, max = 1 } = {}) {
      sets.forEach((s, j) => { s.visible = j === i; }); if (i < 0) return null;
      cam.updateMatrixWorld(); root.position.copy(cam.position); root.quaternion.copy(cam.quaternion);
      const L = sets[i].userData.lines, tan = 2 * Math.tan(cam.fov * Math.PI / 360);
      if (at) { L.forEach((m, j) => { const o = at[j], h = tan * o.dist, s = h * cam.aspect * (o.fill ?? fill) * scale / m.userData.w, c = s * CAP; put(m, j, s, (0.5 - o.y) * h + c / 2, o.dist, L.length, rise, bright, cam); }); return null; }
      const h = tan * dist, w = h * cam.aspect;
      let size = L.map((m) => w * fill * scale / m.userData.w), air = gap * w * 0.5, tall = size.reduce((a, s) => a + s * CAP, 0) + air * (L.length - 1);
      const k = Math.min(1, max * h * scale / tall); size = size.map((s) => s * k); air *= k; tall *= k;
      let top = edge != null ? (0.5 - edge) * h : (0.5 - y) * h + tall / 2;
      L.forEach((m, j) => { put(m, j, size[j], top, dist, L.length, rise, bright, cam); top -= size[j] * CAP + air; });
      return { tall: tall / h };
    } };
}
