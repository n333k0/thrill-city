// A ticket you can hold: a thick die-cut card with live drawings on both faces, foil stars that only show when the light crosses them,
// and a printed envelope it comes out of. Plain WebGL2, no library. Used by invite/.
const TAU = Math.PI * 2, PI = Math.PI, { sin, cos, min, max, abs, hypot, exp } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (x) => { x = 1 - Math.pow(1 - clamp(x), 1.25); return x * x * x * (x * (6 * x - 15) + 10); }, part = (t, a, d) => ease((t - a) / d);
export const W = 1, H = 1.4, NOTCH = [-.308, .04], TH = .03, ENV = [1.13, 1.52];
export const OPENING = 4.2;   // seconds from sealed to the ticket in your hand

const VS = `#version 300 es
in vec3 p; in vec2 q; in vec3 n; uniform mat4 M, V; out vec2 u; out vec3 N, X, L; void main(){ vec4 w = M * vec4(p, 1.); X = w.xyz; N = mat3(M) * n; u = q; L = p; gl_Position = V * w; }`;
const FS = `#version 300 es
precision highp float; in vec2 u; in vec3 N, X, L; out vec4 o; uniform sampler2D T; uniform vec3 eye, tint; uniform vec2 lamp; uniform int kind; uniform float foil, dark, rear;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec3 spectrum(float h){ return .5 + .5 * cos(6.2832 * (h + vec3(0., .33, .67))); }
float star(vec2 p, float r){ float a = atan(p.x, p.y), k = 3.14159 / 5.; a = mod(a, 2. * k) - k; p = length(p) * vec2(cos(a), abs(sin(a))); vec2 n = normalize(vec2(.62, .78)); return dot(p, n) - r; }
void main(){ vec3 n = normalize(N), v = normalize(eye - X); if (dot(n, v) < 0. && kind != 0) n = -n; float a = 1.; vec4 t = kind == 2 ? vec4(tint, 1.) : texture(T, u); vec3 col = t.rgb;
  if (kind == 0) { vec2 p = L.xy; float d = box(p, vec2(.5, .7), .035); d = max(d, .04 - length(p - vec2(.5, -.308))); d = max(d, .04 - length(p + vec2(.5, .308))); float w = max(fwidth(d), 1e-5); a = clamp(.5 - d / w, 0., 1.); }
  if (kind == 1 || kind == 3) { a = t.a; col /= max(t.a, .001); }
  vec3 l = normalize(vec3(lamp * 1.6 + vec2(-.5, .9), 1.7) - X * .3), h = normalize(l + v); float df = max(dot(n, l), 0.), sp = pow(max(dot(n, h), 0.), 60.), rim = pow(1. - max(dot(n, v), 0.), 3.);
  col *= .70 + .36 * df;
  if (kind == 0) { float sweep = n.x * 2.3 + n.y * 1.5 + (u.x - .5) * .9 + (u.y - .5) * .7 + lamp.x * .25, b = exp(-pow(sweep * 2.6, 2.)) + .55 * exp(-pow((abs(sweep) - 1.05) * 3.4, 2.)); vec3 ir = spectrum(sweep * 1.1 + u.y * .35 + .1);
    vec2 g = u * vec2(9., 12.6); g.x += step(1., mod(g.y, 2.)) * .5; float s = star(fract(g) - .5, .17), st = clamp(.5 - s / max(fwidth(s), 1e-5), 0., 1.); float clean = rear > .5 ? step(.12, u.x) * step(u.x, .88) * step(.12, u.y) * step(u.y, .6) : 0., f = foil * (1. - clean) * smoothstep(.02, .3, dot(col, vec3(.3, .59, .11)));
    col = mix(col, col * .55 + ir * .75, clamp(b * (.16 + .5 * st) * f, 0., .85)); col += ir * rim * .35 * f + vec3(1.) * (sp * .35 + b * .05) * (1. - clean); }
  else col += vec3(1.) * sp * (kind == 2 ? .5 : .10);
  col *= 1. - dark; o = vec4(col * a, a); if (a < .004) discard; }`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]), size = (s) => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
const rx = (a) => { const c = cos(a), s = sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }, ry = (a) => { const c = cos(a), s = sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, rz = (a) => { const c = cos(a), s = sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const lens = (f, asp, n, r) => { const k = 1 / Math.tan(f / 2); return new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };

/** the outline of the card, for its edge */
function outline() { const P = [], r = .035, [ny, nr] = NOTCH, arc = (x, y, R, a, b, n) => { for (let i = 0; i <= n; i++) { const q = lerp(a, b, i / n); P.push([x + cos(q) * R, y + sin(q) * R]); } };
  arc(.5 - r, .7 - r, r, PI / 2, 0, 8); arc(.5, ny, nr, PI / 2, PI * 1.5, 18); arc(.5 - r, -.7 + r, r, 0, -PI / 2, 8); arc(-.5 + r, -.7 + r, r, -PI / 2, -PI, 8); arc(-.5, ny, nr, -PI / 2, PI / 2, 18); arc(-.5 + r, .7 - r, r, PI, PI / 2, 8); return P; }
const quad = (w, h, z, n = 1, y = 0) => { const x = w / 2, k = h / 2, s = n; return [[-x, y - k, z, s > 0 ? 0 : 1, 1], [x, y - k, z, s > 0 ? 1 : 0, 1], [x, y + k, z, s > 0 ? 1 : 0, 0], [-x, y - k, z, s > 0 ? 0 : 1, 1], [x, y + k, z, s > 0 ? 1 : 0, 0], [-x, y + k, z, s > 0 ? 0 : 1, 0]].flatMap(([a, b, c, d, e]) => [a, b, c, d, e, 0, 0, s]); };
function edge() { const P = outline(), o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], z = TH / 2, V = (p, s) => [p[0], p[1], s, 0, 0, n[0], n[1], 0]; o.push(...V(a, z), ...V(b, z), ...V(b, -z), ...V(a, z), ...V(b, -z), ...V(a, -z)); }); return o; }

/** faces: { front, back, panel, flap, lining } canvases, redrawn by the caller. opts: edge and foil per identity. */
export function card(cv, F, opts = {}) {
  const g = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!g) return null;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }, pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(pr, 0, 'p'); g.bindAttribLocation(pr, 1, 'q'); g.bindAttribLocation(pr, 2, 'n'); g.linkProgram(pr); g.useProgram(pr);
  const U = Object.fromEntries(['M', 'V', 'eye', 'tint', 'lamp', 'kind', 'foil', 'dark', 'rear', 'T'].map((k) => [k, g.getUniformLocation(pr, k)]));
  const mesh = (a) => { const v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(a), g.STATIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 3, 20]].forEach(([i, n, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 32, o); }); return [v, a.length / 8]; };
  const [ew, eh] = ENV, G = { front: mesh(quad(W, H, TH / 2)), back: mesh(quad(W, H, -TH / 2, -1)), edge: mesh(edge()), panel: mesh(quad(ew, eh, 0)), rear: mesh(quad(ew, eh, 0)), flap: mesh(quad(ew, eh * .56, 0, 1, -eh * .28)) };
  const TX = {}, aniso = g.getExtension('EXT_texture_filter_anisotropic'), fresh = {}; const tex = (k) => { const src = F[k]; TX[k] ||= g.createTexture(); g.bindTexture(g.TEXTURE_2D, TX[k]); if (!fresh[k]) { fresh[k] = 1; g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); } };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const put = (m, M, kind, t, o = {}) => { g.uniformMatrix4fv(U.M, false, M); g.uniform1i(U.kind, kind); g.uniform1f(U.dark, o.dark || 0); g.uniform1f(U.rear, t === 'back' ? 1 : 0); if (t) tex(t); else g.uniform3fv(U.tint, rgb(o.tint)); g.bindVertexArray(m[0]); g.drawArrays(g.TRIANGLES, 0, m[1]); };
  const st = { yaw: 0, pitch: 0, x: 0, y: 0, open: 0, opts: { edge: '#ff1090', foil: .8, ...opts } };
  /** t: seconds into the opening (0 sealed, OPENING done). yaw and pitch turn the ticket on top of that. */
  function draw(t, clock = 0) { const w = cv.width, h = cv.height; g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
    const fl = part(t, .1, 1.1), up = part(t, .85, 1.5), fall = part(t, 1.45, 1.5), home = part(t, 1.9, 2.0), spin = part(t, 1.7, 2.4), out = part(t, .1, 1.3) * (1 - part(t, 2.0, 1.9)), low = -.34 * out, fov = .5, room = lerp(1.78, 1.6, home) * (1 + out * .42), asp = w / h, D = max(room, lerp(1.32, 1.24, home) * (1 + out * .3) / asp) / 2 / Math.tan(fov / 2); const eye = [0, 0, D], V = mul(lens(fov, asp, .1, 30), move(0, 0, -D)); g.uniformMatrix4fv(U.V, false, V); g.uniform3fv(U.eye, eye); g.uniform2f(U.lamp, st.x, st.y); g.uniform1f(U.foil, st.opts.foil); g.uniform1i(U.T, 0);
    const sway = 1 - fl, E = mul(move(0, low - fall * 3.6 + .012 * sin(clock * 1.1) * sway, 0), mul(rz(-fall * .22), mul(ry(st.x * .28 * sway + .07 * sin(clock * .8) * sway), rx(-st.y * .2 * sway + .05 * sin(clock * .63) * sway)))), theta = fl * PI, hinge = mul(E, mul(move(0, eh / 2, .032 * (1 - fl) - .034 * fl), rx(-theta)));
    const T = mul(move(0, low + lerp(up * .8, 0, home) + .012 * sin(clock * 1.05) * home, home * .1), mul(ry((st.yaw + (1 - spin) * -TAU) * (up > 0 ? 1 : 0) * 1), mul(rx(st.pitch), size(lerp(.97, 1, home))))), Tk = up < .02 ? mul(E, size(.97)) : mul(move(0, 0, 0), T);
    if (fall < 1) { put(G.rear, mul(E, move(0, 0, -.03)), 1, 'lining', { dark: .18 }); if (theta > PI / 2) put(G.flap, hinge, 1, 'inside', { dark: .02 }); }
    if (t > .2) { const c = cos((st.yaw + (1 - spin) * -TAU)) * cos(st.pitch) > 0; put(G.edge, Tk, 2, null, { tint: st.opts.edge }); if (c || up < .02) put(G.front, Tk, 0, 'front'); else put(G.back, Tk, 0, 'back'); }
    if (fall < 1) { g.disable(g.DEPTH_TEST); put(G.panel, mul(E, move(0, 0, .03)), 1, 'panel'); g.enable(g.DEPTH_TEST); if (theta <= PI / 2) { g.depthFunc(g.ALWAYS); put(G.flap, hinge, 3, 'flap'); } } }
  return { st, draw, touch: (...k) => k.forEach((q) => { fresh[q] = 0; }), gl: g };
}
/** which way up the ticket shows at this turn: 1 front, -1 back */
export const facing = (yaw) => (cos(yaw) >= 0 ? 1 : -1);
export { ease, part, exp };
