// The picture: bloom on everything that shines, then one pass for the lens (slight bend, colour fringe), film curve, grade, vignette and grain.
import { THREE } from './core.js?r=2';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function buildPost(W) {
  const { renderer, scene, camera, q } = W;
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.msaa });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.62, 0.72, 0.92); composer.addPass(bloom);
  const film = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uBend: { value: 0.085 }, uCA: { value: 0.0028 }, uGrain: { value: 0.035 }, uVig: { value: 0.42 }, uExp: { value: 1.25 }, uFade: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float uTime, uBend, uCA, uGrain, uVig, uExp, uFade; varying vec2 vUv;
      vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() {
        vec2 c = vUv - 0.5; float r2 = dot(c, c);
        vec2 uv = 0.5 + c * (1.0 + uBend * r2) / (1.0 + uBend * 0.5); vec2 fr = c * uCA * r2 * 4.0;
        vec3 col = vec3(texture2D(tDiffuse, uv + fr).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - fr).b) * uExp;
        col = aces(col);
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(l), col, 1.14);
        col += vec3(0.012, 0.004, 0.030) * (1.0 - l) * (1.0 - l);
        col *= 1.0 - uVig * smoothstep(0.18, 0.85, r2 * 1.9);
        col = pow(max(col, 0.0), vec3(1.0 / 2.2));
        col += (h21(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * uGrain;
        gl_FragColor = vec4(mix(col, vec3(0.027, 0.024, 0.051), uFade), 1.0);
      }`,
  }); composer.addPass(film);
  return { composer, bloom, film, size(w, h, dpr) { composer.setPixelRatio(dpr); composer.setSize(w, h); }, render(t) { film.uniforms.uTime.value = t; composer.render(); } };
}
