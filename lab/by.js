// Film endings: "by RASA" with Six Flags under the button, one line, one off-white. Also hands that off-white to the city and the button.
//   const BY = await signature('#f6dfd2');   BY(t, start, x, y)   x, y: its centre in pixels of the film's frame
const PIC = { r: '../brand/logo/rasa-logo.svg', s: '../brand/logo/six-flags.webp' }, url = (p) => new URL(p, import.meta.url).href;
export async function signature(off) {
  document.documentElement.style.setProperty('--off', off);
  const mask = (k, w, h, m = '') => `<i style="display:block;width:calc(var(--u)*${w});height:calc(var(--u)*${h});background:currentColor;-webkit-mask:url(${url(PIC[k])}) center/contain no-repeat;mask:url(${url(PIC[k])}) center/contain no-repeat;${m}"></i>`;
  const n = document.createElement('div'); n.id = 'w-by'; n.style.cssText = `position:absolute;left:0;top:0;display:flex;align-items:center;gap:calc(var(--u)*1.5);color:${off};font:600 calc(var(--u)*2.5)/1 var(--text);visibility:hidden;`;
  n.innerHTML = `<span>by</span>${mask('r', 7.4, 4.4)}${mask('s', 12.6, 6, 'margin-left:calc(var(--u)*1.2)')}`; document.getElementById('words').append(n);
  await Promise.all(Object.values(PIC).map((p) => { const i = new Image(); i.src = url(p); return i.decode().catch(() => {}); }));
  return (t, at, x, y) => { const k = 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - at) / .6)), 4); n.style.visibility = t >= at ? 'visible' : 'hidden'; n.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`; n.style.clipPath = `inset(0 0 ${(1 - k) * 100}% 0)`; };
}
