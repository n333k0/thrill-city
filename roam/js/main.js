// Thrill City, free roam: boot, the frame loop and quality. Each part of the world is a module with build(W).
import { THREE, U, LightMap, H, BPM, lerp, sstep } from './core.js?r=2';
import { Surface, paintPark, buildGround, Mirror, GROUND_U } from './ground.js?r=2';
import { buildPost } from './post.js?r=2';
import { loadPeople } from './figures.js?r=1';

const Q = new URLSearchParams(location.search);
const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
const q = { mobile, msaa: mobile ? 0 : 4, dprMax: mobile ? 1.5 : 1.75, low: Q.get('q') === 'low', crowd: mobile ? 0.36 : 0.8, touch: matchMedia('(pointer: coarse)').matches || mobile };
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.setClearColor(0x05040c, 1); renderer.info.autoReset = false;
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(48, 1, 1, 17000);
const W = { THREE, scene, camera, renderer, q, Q, H, U, lm: new LightMap(mobile ? 1024 : 1536), surf: new Surface(2048), mods: {}, ticks: [], t: 0, beat: 0, bar: 0 };
window.W = W;

const say = (s) => { const e = document.getElementById('load-say'); if (e) e.textContent = s; };
const only = Q.get('only') ? Q.get('only').split(',') : null;
const MODS = ['sky', 'rides', 'landmarks', 'stages', 'fair', 'props', 'glow', 'people', 'player', 'cam', 'hud', 'audio'];
const WORDS = { sky: 'Lighting the sky', fair: 'Turning the wheel', glow: 'Waking the plants', props: 'Switching the lamps on', rides: 'Raising the coasters', landmarks: 'Lighting the towers', stages: 'Building the stages', people: 'Letting the crowd in', player: 'Finding you', cam: 'Framing the park', hud: 'Drawing the map', audio: 'Sound check' };

async function boot() {
  try { await Promise.race([document.fonts.load('86px Anton'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* the fallback face is fine */ }
  paintPark(W.surf);
  say('Waking the crowd'); try { W.people = await loadPeople(); } catch (e) { console.warn('people', e); }
  for (const name of MODS) {
    if (only && !only.includes(name)) continue;
    say(WORDS[name] || name); await new Promise((r) => setTimeout(r, 0));
    let m; try { m = await import(`./${name}.js?r=2`); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404|error loading/i.test(String(e))) console.error(name, e); continue; }
    try { W.mods[name] = (await m.build(W)) || {}; } catch (e) { console.error('build ' + name, e); }
  }
  say('Baking the light');
  U.uLM.value = W.lm.bake(); U.uLD.value = W.lm.bakeDir(); GROUND_U.uSurf.value = W.surf.commit();
  W.ground = buildGround(W); W.mirror = new Mirror(W); W.post = buildPost(W);
  for (const k in W.mods) W.mods[k].ready?.(W);
  resize(); addEventListener('resize', resize);
  if (!W.mods.cam) { const c = (Q.get('cam') || '-420,330,-760,-120,0,-120').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); }
  renderer.setAnimationLoop(frame);
}
let dpr = 1;
function resize() {
  const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, q.dprMax) * (W.scale || 1);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  W.post.size(w, h, dpr); W.mirror.size(w * dpr, h * dpr); for (const k in W.mods) W.mods[k].resize?.(w, h, dpr);
}
// keep it smooth: if frames run slow, draw a little smaller; if there is room, draw sharper
let acc = 0, cnt = 0, frames = 0, last = performance.now();
function pace(dt) {
  acc += dt; cnt++; if (acc < 1.2) return; const fps = cnt / acc; acc = 0; cnt = 0; W.fps = fps; const s = W.scale || 1;
  if (fps < 33 && s <= 0.6) { if (!q.low) q.low = true; else if (!W.thinned) { W.thinned = true; for (const f of W.thin || []) f(0.5); } }   // still slow at the smallest size: first the mirror pass goes, then half the crowd   // still slow at the smallest size: drop the mirror pass and the extra samples
  if (fps < 40 && s > 0.6) { W.scale = Math.max(0.6, s - 0.1); resize(); } else if (fps > 57 && s < 1) { W.scale = Math.min(1, s + 0.05); resize(); }
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; W.t += dt; W.dt = dt;
  const beats = W.t * BPM / 60; W.beat = beats % 1; W.bar = Math.floor(beats / 4); W.beats = beats;
  U.uTime.value = W.t; U.uBeat.value = W.beat;
  for (const k in W.mods) W.mods[k].update?.(dt, W.t);
  camera.updateMatrixWorld();
  const cy = camera.position.y - H(camera.position.x, camera.position.z);
  const hi = sstep(15, 320, cy); U.uFogDen.value = lerp(0.0011, 0.00036, hi); U.uLMGain.value = lerp(1, 1.9, hi); U.uMoon.value.setRGB(0.030, 0.042, 0.085).multiplyScalar(lerp(1, 2.2, hi));
  W.mirror.on = cy < 420 && !q.low; GROUND_U.uReflGain.value = W.mirror.on ? 1 : 0;
  if (W.mirror.on) W.mirror.render(camera, W.mirrorY ?? H(camera.position.x, camera.position.z));
  renderer.info.reset(); W.post.render(W.t);
  if (++frames === 4) { document.documentElement.classList.add('ready'); document.getElementById('load')?.classList.add('gone'); }
  if (frames > 30 && !Q.get('shot')) pace(dt);
}
boot().catch((e) => { console.error(e); say('Something went wrong. Reload to try again.'); });
