// Thrill City logo for the 3D sites (v1, v2, v3). There is one logo and it is an image: it is never rebuilt in 3D.
import * as THREE from 'three';

// The one Thrill City logo (brand/logo/thrill-city.png, owner's rule 2026-12-24): the real image on a plane, never
// redrawn or recoloured. `root` goes in its own scene, drawn after the post chain so bloom and tone mapping cannot
// change its colours; `glow` is the logo's own light, blurred (made from the file), and goes in the main scene behind it.
export async function buildLogoImage(base, o = {}) {
  const L = new THREE.TextureLoader();
  const [map, glowMap] = await Promise.all([L.loadAsync(base + 'brand/logo/thrill-city.webp'), L.loadAsync(base + 'brand/logo/thrill-city-glow.jpg')]);
  map.colorSpace = glowMap.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const W = 7.6, H = W * 1076 / 1322;
  const root = new THREE.Group();
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
  mark.renderOrder = 2; root.add(mark);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, opacity: 0.55, side: THREE.DoubleSide }));
  glow.renderOrder = 998;
  root.userData = {
    size: new THREE.Vector3(W, H, 0), glow, glowBase: 0.5, uniforms: { uGlow: { value: 0.5 } }, materials: {},
    update(t) { glow.material.opacity = 0.5 + Math.sin(t * 2.1) * 0.05; },
    /** copy the logo's place onto the glow (call after positioning the logo) */
    sync() { glow.position.copy(root.position); glow.quaternion.copy(root.quaternion); glow.scale.copy(root.scale); glow.visible = root.visible; },
  };
  return root;
}
