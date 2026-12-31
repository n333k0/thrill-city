// Sound, off until you ask for it. Each stage plays its own groove at 124 BPM, in time with its lights; you hear whichever is closest, muffled by distance.
// Everything is made here with oscillators and noise: no files to load.
import { BPM } from './core.js?r=2';

export function build(W) {
  let ctx = null, on = false, master, buses = [], noise, wind, murmur, nextStep = 0, t0 = 0;
  const stages = W.mods.stages?.list || [], spb = 60 / BPM, s16 = spb / 4;
  // one bar of sixteen steps for each stage: bass notes (semitones above the root) and stab hits
  const SONGS = [
    { root: 55.0, bass: [0, null, 0, null, null, 0, null, 3, 0, null, 0, null, null, 7, null, 5], stab: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0], chord: [0, 3, 7, 10] },
    { root: 43.65, bass: [0, null, null, 0, null, null, 0, null, 0, null, null, 0, null, 5, 7, null], stab: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], chord: [0, 4, 7, 11] },
    { root: 36.71, bass: [0, 0, null, 0, null, 0, 0, null, 0, 0, null, 0, null, 0, 3, null], stab: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0], chord: [0, 3, 7, 14] },
  ];
  function start() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp);
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = w; } noise = buf;
    const brown = ctx.createBuffer(1, len, ctx.sampleRate), bd = brown.getChannelData(0); b = 0; for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = b * 3.5; }
    stages.forEach(() => { const g = ctx.createGain(); g.gain.value = 0; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; g.connect(f); f.connect(master); buses.push({ g, f, level: 0 }); });
    const loop = (bufr, type, freq, q) => { const s = ctx.createBufferSource(); s.buffer = bufr; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); return { g, f }; };
    murmur = loop(brown, 'bandpass', 520, 0.6); wind = loop(noise, 'bandpass', 700, 0.8);
    t0 = ctx.currentTime - W.t; nextStep = Math.ceil(W.t / s16);
  }
  const env = (g, t, peak, a, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
  function kick(out, t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); env(g, t, 1.0, 0.004, 0.24); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3); }
  function hat(out, t, open) { const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7500; const g = ctx.createGain(); env(g, t, open ? 0.16 : 0.1, 0.002, open ? 0.14 : 0.035); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + 0.2); }
  function clap(out, t) { const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.2; const g = ctx.createGain(); env(g, t, 0.34, 0.003, 0.13); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + 0.2); }
  function bass(out, t, hz) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(140, t + 0.16); const g = ctx.createGain(); env(g, t, 0.42, 0.006, 0.17); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.22); }
  function stab(out, t, song, bar) { const g = ctx.createGain(); env(g, t, 0.11, 0.008, 0.26); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(700 + (bar % 8) * 260, t); f.Q.value = 3; f.connect(g); g.connect(out);
    for (const st of song.chord) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = song.root * 4 * Math.pow(2, st / 12); o.detune.value = (Math.random() - 0.5) * 14; o.connect(f); o.start(t); o.stop(t + 0.32); } }
  function schedule() {
    const now = ctx.currentTime;
    while (t0 + nextStep * s16 < now + 0.14) { const t = Math.max(now + 0.005, t0 + nextStep * s16), step = nextStep % 16, bar = Math.floor(nextStep / 16);
      buses.forEach((b, i) => { if (b.level < 0.012) return; const song = SONGS[i % 3], out = b.g, brk = bar % 8 === 7;   // every eighth bar the kick drops out
        if (step % 4 === 0 && !brk) kick(out, t); if (step % 4 === 2) hat(out, t, true); else if (step % 2 === 1 && i !== 1) hat(out, t, false); if (step % 8 === 4) clap(out, t);
        const n = song.bass[step]; if (n !== null && !(brk && step < 8)) bass(out, t, song.root * Math.pow(2, n / 12)); if (song.stab[step] && bar % 4 !== 0) stab(out, t, song, bar); });
      nextStep++; }
  }
  let lx = 0, ly = 0, lz = 0, speed = 0;
  function update(dt) {
    if (!on || !ctx) return; const cam = W.cam, c = W.camera.position, mode = cam?.mode || 'map', pl = W.mods.player;
    const ex = mode === 'walk' && pl ? pl.pos.x : mode === 'map' && cam ? cam.cur.tx : c.x, ez = mode === 'walk' && pl ? pl.pos.z : mode === 'map' && cam ? cam.cur.tz : c.z, far = mode === 'map' && cam ? Math.min(1, 260 / cam.cur.dist) : 1;
    let near = 0;
    buses.forEach((b, i) => { const s = stages[i], d = Math.hypot(s.pos.x - ex, s.pos.z - ez), lv = far / (1 + Math.pow(d / 70, 2)); b.level = lv; near = Math.max(near, lv); b.g.gain.setTargetAtTime(lv * 0.9, ctx.currentTime, 0.12); b.f.frequency.setTargetAtTime(170 + 15000 * Math.exp(-d / 85) * far, ctx.currentTime, 0.12); });
    murmur.g.gain.setTargetAtTime(0.05 + near * 0.22, ctx.currentTime, 0.3);
    const v = Math.hypot(c.x - lx, c.y - ly, c.z - lz) / Math.max(dt, 0.001); lx = c.x; ly = c.y; lz = c.z; speed += (Math.min(v, 45) - speed) * 0.1;
    const wv = mode === 'ride' ? speed / 34 : 0; wind.g.gain.setTargetAtTime(Math.min(0.5, wv * wv * 0.5), ctx.currentTime, 0.15); wind.f.frequency.setTargetAtTime(350 + wv * 1500, ctx.currentTime, 0.15);
    schedule();
  }
  document.addEventListener('visibilitychange', () => { if (ctx && on) (document.hidden ? ctx.suspend() : ctx.resume()); });
  return { update, get on() { return on; },
    toggle() { if (!ctx) start(); on = !on; if (on) { ctx.resume(); t0 = ctx.currentTime - W.t; nextStep = Math.ceil(W.t / s16); master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.4); } else master.gain.setTargetAtTime(0, ctx.currentTime, 0.15); return on; } };
}
