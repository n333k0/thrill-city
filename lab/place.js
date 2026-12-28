// A real place behind a lab scene: one of the campaign's wide pictures, laid round the camera by the direction you look in, so it
// turns with you, shows in the water and in the chrome, and its lights are bright enough to glow. `lod` softens it like a lens would.
//   const PL = await place('w-jungle.jpg', { yaw, horizon, wide, gain });   PL.uniforms, PL.glsl (vec3 placeAt(vec3 dir, float lod)), PL.dome(k)
import * as THREE from 'three';

export async function place(file, { yaw = 0, horizon = 0.5, wide = 120, gain = 1, glow = 1.5 } = {}) {
  const tex = await new THREE.TextureLoader().loadAsync(new URL('../brand/img/' + file, import.meta.url).href).catch(() => null);
  if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.MirroredRepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; }
  const w = wide * Math.PI / 180, h = tex ? w * tex.image.height / tex.image.width : 1;
  const uniforms = { uPl: { value: tex }, uPlOn: { value: tex ? 1 : 0 }, uPlG: { value: gain }, uPlA: { value: new THREE.Vector4(yaw, horizon, 1 / w, 1 / h) }, uPlK: { value: glow } };
  const glsl = /* glsl */`
    uniform sampler2D uPl; uniform float uPlOn, uPlG, uPlK; uniform vec4 uPlA;
    vec3 placeAt(vec3 d, float lod) {
      d = normalize(d); vec2 u = vec2(.5 + (atan(d.x, -d.z) - uPlA.x) * uPlA.z, uPlA.y + asin(clamp(d.y, -1., 1.)) * uPlA.w);
      float over = max(max(u.y - .97, .03 - u.y), 0.);                       // past the picture's edge it melts into its own colour
      vec3 c = textureLod(uPl, vec2(u.x, clamp(u.y, .03, .97)), lod + min(over * 26., 6.)).rgb;
      return (c + c * c * uPlK) * uPlG; }\n`;
  // the same place for the reflections: a sphere to put in the environment scene
  const dome = (k = 1, lod = 3) => new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...uniforms, uK: { value: k } },
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: glsl + `uniform float uK; varying vec3 vP; void main() { gl_FragColor = vec4(placeAt(vP, ${lod.toFixed(1)}) * uK, 1.); }` }));
  return { tex, uniforms, glsl, dome, ok: !!tex };
}
