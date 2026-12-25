// Light: the feeling of each thrill as pure colour. One shader, eight movements. light(canvas, { id, seed, t, size }) draws one frame; t moves it.
import { BY, hex } from './codes.js';
const VS = 'attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }';
const FS = `precision highp float; varying vec2 v; uniform vec2 R; uniform float T, S, Z, G; uniform int M; uniform vec3 A, B, C, D;
const vec3 K = vec3(.027, .024, .051); const float P = 3.14159265;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return n(p) * .55 + n(p * 2.1 + 7.) * .28 + n(p * 4.3 + 3.) * .17; }
// hot colour ramp: ink, deep, first, second, near white
vec3 ramp(float x){ x = clamp(x, 0., 1.); vec3 c = mix(K, D, smoothstep(0., .22, x)); c = mix(c, A, smoothstep(.16, .5, x)); c = mix(c, B, smoothstep(.46, .78, x)); return mix(c, C, smoothstep(.8, 1., x)); }
void main(){
  vec2 u = v; u.x *= R.x / R.y; u /= Z; float r = length(u), a = atan(u.y, u.x); vec3 c = K; float x;
  if (M == 0) {                      // drop: columns of light falling, each at its own speed
    float w = 13., i = floor(u.x * w), f = fract(u.x * w), k = h(vec2(i, S)), sp = .5 + k * 1.3; float y = u.y + T * sp * 2. + k * 9.;
    float s = fract(y * (.32 + .2 * k)); x = pow(1. - s, 1.6 + k * 2.) * smoothstep(0., .015, s); x *= .5 + .75 * smoothstep(.9, -.9, u.y + sin(u.x * 2.3 + S) * .3);
    c = ramp(x * (.72 + .5 * k)); c *= mix(.62, 1.12, f); c *= 1. - .5 * smoothstep(.94, 1., f);
  } else if (M == 1) {               // loop: trains of light going round
    c = K + D * .5 * exp(-abs(r - .56) * 3.4); for (int i = 0; i < 12; i++) { float k = float(i), q = h(vec2(k, S)); float R0 = .33 + k * .043 + .02 * (q - .5); float th = .008 + .022 * q; float d = abs(r - R0 - .01 * sin(a * 2. + k + S)), an = fract((a / (2. * P)) * 1. + T * (floor(1. + q * 2.)) + q * 3.7);
      float tail = pow(an, .9 + q * 1.6), l = max(0., 1. - d / th); vec3 q3 = mix(A, B, fract(k * .37 + q)); c += q3 * tail * (pow(l, .6) * .95 + exp(-d * 17.) * .3); c += C * pow(tail, 3.) * smoothstep(th * .4, 0., d) * .9; }
  } else if (M == 2) {               // spin: folded blades, twisted by the speed
    float N = 9., tw = a + T * 2. * P / N * 2. + r * (1.15 + .3 * sin(S)), s = fract(tw * N / (2. * P)); x = pow(s, 1.25); c = mix(mix(K, D, .8), A, smoothstep(0., .62, x)); c = mix(c, B, smoothstep(.6, .97, x)); c = mix(c, C, smoothstep(.95, 1., x) * .7);
    c *= 1. - .82 * smoothstep(.03, 0., s); c *= smoothstep(-.12, .34, r) ; c += B * exp(-r * 9.) * 1.1; c *= 1.12 - .32 * r;
  } else if (M == 3) {               // climb: the same edge, again and again, higher each time
    c = K; for (int i = 0; i < 17; i++) { float k = float(i); vec2 q = u - vec2(-1.16 + k * .135 + T * .135, -1.28 + pow(k, 1.22) * .075); float e = q.x * 1.0 + q.y * .34; float in1 = smoothstep(-.004, .004, e) * step(q.x, .62); float y = q.y * .62 - .05 + .1 * sin(S);
      vec3 q3 = ramp(clamp(1.02 - abs(y - .28) * 1.35, 0., 1.)); q3 *= smoothstep(1.5, .1, y) * smoothstep(-.55, .12, y); q3 *= 1. - .72 * smoothstep(0., .34, e); c = mix(c, q3, in1 * step(0., q.x + .4)); }
  } else if (M == 4) {               // float: discs hanging in the dark, each with a lit edge
    c = mix(K, D, .45 + .4 * u.y); for (int i = 0; i < 7; i++) { float k = float(i); vec2 o = vec2(h(vec2(k, S)) - .5, h(vec2(S, k + 3.)) - .5) * vec2(1.7, 2.1); o.y += .05 * sin(T * 6.283 + k * 2.); float R0 = .2 + .36 * h(vec2(k + 5., S)); vec2 q = u - o; float d = length(q);
      float g = clamp(.5 + dot(q, normalize(vec2(.7, -.8))) / (2. * R0), 0., 1.); vec3 f = mix(mix(D * .6, A, smoothstep(.05, .5, g)), mod(k, 2.) < 1. ? B : C, smoothstep(.45, 1., g)); float in1 = smoothstep(.004, -.004, d - R0);
      c = mix(c, f, in1); c += (mod(k, 2.) < 1. ? C : B) * smoothstep(.012, .0, abs(d - R0)) * smoothstep(-.2, 1., dot(normalize(q), normalize(vec2(-.6, .8)))) * .9; c += A * exp(-max(d - R0, 0.) * 9.) * .1 * (1. - in1); }
  } else if (M == 5) {               // crash: two fronts meet and tear
    float j = 0.; float y = u.y * 1.15; for (int i = 1; i < 5; i++) { float k = float(i); j += abs(fract(y * k * 1.35 + S * k + T) - .5) / k; } float e = u.x + (j - .52) * .95; float side = step(0., e); float d = abs(e);
    float band = exp(-d * 2.1), w = .5 + .5 * sin(d * 13. - T * 12.566); vec3 q3 = side > .5 ? A : B; c = mix(K, q3, band * (.62 + .38 * w)); c = mix(c, side > .5 ? mix(A, vec3(.3, .85, 1.), .6) : C, smoothstep(.32, 0., d) * .85); c += vec3(1.) * smoothstep(.022, 0., d) * .9; c = mix(c, D, smoothstep(.55, 1.4, d) * .5);
  } else if (M == 6) {               // scream: a mouth of light, opening
    float wob = .1 * sin(a * 3. + S) + .055 * sin(a * 5. - S * 2. + T * 6.283) + .035 * sin(a * 8. + S * 3.); float m = length(u * vec2(1.12, .76)) * (1. + wob * smoothstep(.1, .6, r)); float z = m * 5.6 - T * 2.; float s = fract(z), k = mod(floor(z), 2.), px = 5.6 * 2.2 / R.y;
    vec3 e = k < 1. ? A : B; c = mix(e, D * .35, pow(s, .8)); c = mix(c, C, smoothstep(.09, 0., s) * .75); c = mix(c, (k < 1. ? B : A) * .0 + D * .35, smoothstep(px, 0., s) * .5); c = mix(K, c, smoothstep(.1, .26, m)); c *= 1.2 - .3 * m;
  } else {                           // loud: the beat as rings of light
    float z = r * 9. - T * 4., s = fract(z), k = floor(z); x = .5 + .5 * cos(s * 2. * P); vec3 e = mix(A, B, smoothstep(.1, .75, r)); e = mix(e, C, smoothstep(.65, 1.2, r)); c = mix(K, e, pow(x, 1.7) * (1.1 - .3 * r)); c += A * exp(-r * 7.) * .8; float sec = .74 + .26 * cos(a * 2. + k * 1.57 + S); c *= sec; c = mix(c, vec3(1., .95, .86), pow(x, 16.) * .28);
  }
  c *= 1. - .34 * smoothstep(.75, 1.7, length(v)); c += (h(v * 813.7 + fract(T * 7.) + S) - .5) * G * (.35 + .65 * dot(c, vec3(.33)));
  gl_FragColor = vec4(c, 1.);
}`;
const MODE = ['drop', 'loop', 'spin', 'climb', 'float', 'crash', 'scream', 'loud'], ctx = new WeakMap();
export function program(gl, fs) { const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return p; }
export function light(cv, { id = 'drop', seed = 1, t = 0, zoom = 1, grain = .16, c } = {}) {
  let o = ctx.get(cv); if (!o) { const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); o = { gl, p: program(gl, FS) }; ctx.set(cv, o); }
  const { gl, p } = o, U = (n) => gl.getUniformLocation(p, n), col = c || BY[id].c; gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(U('R'), cv.width, cv.height); gl.uniform1f(U('T'), t); gl.uniform1f(U('S'), seed); gl.uniform1f(U('Z'), zoom); gl.uniform1f(U('G'), grain); gl.uniform1i(U('M'), MODE.indexOf(id));
  ['A', 'B', 'C', 'D'].forEach((k, i) => gl.uniform3f(U(k), ...hex(col[i]))); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
