// The eight thrills: the code behind every new direction. One feeling = one word, one shape, one set of colours, one pattern.
// They name what a ride does to you, not a ride, so nothing here promises a 2027 ride list. A tent, a stage, a bar or a ride takes one of them.
export const INK = '#07060d', CREAM = '#fff4e2';
export const THRILLS = [
  { id: 'drop',   word: 'Drop',   say: 'Let go',      shape: 'Falling stripes', c: ['#ff3426', '#ff8a1f', '#ffd9a8', '#5a0c12'] },
  { id: 'loop',   word: 'Loop',   say: 'Go again',    shape: 'Rings',           c: ['#17e08a', '#2fd6e6', '#eafff2', '#063a3c'] },
  { id: 'spin',   word: 'Spin',   say: 'Spin out',    shape: 'Pinwheel',        c: ['#ff3f92', '#ffd21f', '#fff4e2', '#5b0b3c'] },
  { id: 'climb',  word: 'Climb',  say: 'Hold tight',  shape: 'Steps',           c: ['#8a4dff', '#c8ff2e', '#e9dcff', '#24104f'] },
  { id: 'float',  word: 'Float',  say: 'Feet off',    shape: 'Discs',           c: ['#b9a2ff', '#35d9d0', '#ff8f7a', '#1d1747'] },
  { id: 'crash',  word: 'Crash',  say: 'No brakes',   shape: 'Diamonds',        c: ['#2f3dff', '#ff6a1f', '#ffd21f', '#0c0f4a'] },
  { id: 'scream', word: 'Scream', say: 'Scream',      shape: 'Arches',          c: ['#ff2f7d', '#d8263c', '#fff4e2', '#4a0620'] },
  { id: 'loud',   word: 'Loud',   say: 'Turn it up',  shape: 'Speakers',        c: ['#ffb24a', '#e93fb0', '#8a4dff', '#3b0f3f'] },
];
export const BY = Object.fromEntries(THRILLS.map((t) => [t.id, t]));
export const rng = (s) => { let a = (typeof s === 'string' ? [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : s) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round((v + (B[i] - v) * k) * 255).toString(16).padStart(2, '0')).join(''); };
