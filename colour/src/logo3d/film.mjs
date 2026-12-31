// Step 4 of the medal: every frame drawn over its route and joined into a film.  node film.mjs <look> <folder url> <out prefix> [frames] [post,story]
// Writes <out>-post.mp4 (1080 x 1350) and <out>-story.mp4 (1080 x 1920), 24 pictures a second, a perfect loop.
import { spawn, execFileSync } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [d, f, out, n = 96, sizes = 'post,story'] = process.argv.slice(2), PORT = 9950 + Math.floor(Math.random() * 40), sleep = (t) => new Promise((r) => setTimeout(r, t));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'md-'))}`], { stdio: 'ignore' });
let t; for (let i = 0; i < 100; i++) { try { t = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (t.length) break; } catch {} await sleep(150); }
const ws = new WebSocket(t.find((x) => x.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); wait.delete(m.id); };
const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), ev = async (x) => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
for (const s of sizes.split(',')) { const dir = mkdtempSync(join(tmpdir(), 'fr-')); await send('Page.navigate', { url: `http://localhost:8766/thrill-city/colour/src/medal.html?d=${d}&f=${f}&n=${n}&s=${s}` }); for (let i = 0; i < 100; i++) { await sleep(150); if (await ev("document.documentElement.classList.contains('ready')")) break; }
  for (let i = 0; i < n; i++) writeFileSync(join(dir, String(i).padStart(3, '0') + '.jpg'), Buffer.from(await ev(`frame(${i})`), 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '24', '-i', join(dir, '%03d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', `${out}-${s}.mp4`]); console.log(`${out}-${s}.mp4`); }
chrome.kill(); process.exit(0);
