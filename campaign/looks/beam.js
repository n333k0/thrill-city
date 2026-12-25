// Floodlight: any word or number cut out of light, with its rays. beam(canvas, { lines, c, from:[x,y], ... })  x,y 0..1 from the top left
import { hex, INK } from './codes.js'; import { program } from './light.js';
const FS = `precision highp float; varying vec2 v; uniform sampler2D X; uniform vec2 L, R; uniform vec3 A, B, C, D; uniform float N, F, T;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ vec2 u = v * .5 + .5; vec2 d = (L - u); float j = h(gl_FragCoord.xy * .017 + T); float s = 0., w = 1., a = 0.; const int K = 150;
  for (int i = 0; i < K; i++) { float k = (float(i) + j) / float(K); vec2 q = u + d * k * N; s += texture2D(X, q).r * w; a += w; w *= F; }
  s /= a; vec4 t = texture2D(X, u); float e = t.r; float r = distance(u * vec2(R.x / R.y, 1.), L * vec2(R.x / R.y, 1.));
  vec3 ray = mix(mix(B, A, smoothstep(.0, .55, r)), D * 1.8, smoothstep(.45, 1.15, r)); vec3 c = vec3(.027, .024, .051) + D * .3 * exp(-r * 2.2);
  c += ray * pow(s, .82) * 1.9; vec3 face = mix(mix(C, vec3(1., .97, .9), .55), mix(B, C, .25), smoothstep(.15, .75, r)); c = mix(c, face, e); c = mix(c, vec3(1., .98, .92), t.g * (1. - .3 * r)); c += B * exp(-r * 8.) * .55 * (1. - e);
  c += (h(v * 713.1 + 3.) - .5) * .13 * (.3 + dot(c, vec3(.3))); gl_FragColor = vec4(c, 1.); }`;
export function beam(cv, { lines = ['7'], c, from = [.5, .3], reach = .8, fall = .985, box = [.08, .16, .92, .8], font = '400 100px Anton', gap = .9, seed = 1, star = 0 } = {}) {
  const w = cv.width, h = cv.height, m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  x.font = font; const W = (box[2] - box[0]) * w, H = (box[3] - box[1]) * h; const cap = .73, ls = lines.map((t) => { const q = x.measureText(t); return { t, w: (q.actualBoundingBoxLeft + q.actualBoundingBoxRight) / 100, l: q.actualBoundingBoxLeft / 100, h: (q.actualBoundingBoxAscent + q.actualBoundingBoxDescent) / 100, a: q.actualBoundingBoxAscent / 100 }; });
  let fs = Math.min(W / Math.max(...ls.map((l) => l.w)), H / (ls.reduce((s, l) => s + l.h, 0) + (ls.length - 1) * (1 - gap))); let y = box[1] * h + (H - fs * (ls.reduce((s, l) => s + l.h, 0) + (ls.length - 1) * (1 - gap))) / 2;
  const cx = (box[0] + box[2]) / 2 * w; for (const l of ls) { x.font = font.replace('100px', fs + 'px'); const X = cx - l.w * fs / 2 + l.l * fs, Y = y + l.a * fs; x.fillStyle = '#f00'; x.fillText(l.t, X, Y); x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#0f0'; x.lineWidth = Math.max(2, w * .0026); x.strokeText(l.t, X, Y); x.globalCompositeOperation = 'source-over'; y += fs * (l.h + 1 - gap); }
  if (star) burst(x, from[0] * w, from[1] * h, star * w, seed);
  const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }), p = cv._p ||= program(gl, FS), U = (n) => gl.getUniformLocation(p, n); gl.viewport(0, 0, w, h); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.bindTexture(gl.TEXTURE_2D, cv._t ||= gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.uniform2f(U('L'), from[0], 1 - from[1]); gl.uniform2f(U('R'), w, h); gl.uniform1f(U('N'), reach); gl.uniform1f(U('F'), fall); gl.uniform1f(U('T'), seed); ['A', 'B', 'C', 'D'].forEach((k, i) => gl.uniform3f(U(k), ...hex(c[i]))); gl.drawArrays(gl.TRIANGLES, 0, 3); return { fs, INK };
}
function burst(x, cx, cy, r, seed) { x.beginPath(); const n = 12; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + .2 * seed, q = i % 2 ? r * .3 : r * (.72 + .28 * Math.abs(Math.sin(i * 2.7 + seed))); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fillStyle = '#ff0'; x.fill(); }
