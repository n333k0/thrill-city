// The footpath network of the park, in metres. Same method as map/map.js (which works in grid units): OpenStreetMap ways joined into one network.
import { PATHS } from '../../v2/js/parkmap.js';
import { MX, MZ, toW } from './units.js?r=2';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// ---------- the footpath network (for walking order and the route demo) ----------
const G = (() => {
  const nodes = [], adj = [], idx = new Map();
  const m = (a, b) => Math.hypot((a[0] - b[0]) * MX, (a[1] - b[1]) * MZ);
  const id = (p) => { const key = p[0].toFixed(1) + ',' + p[1].toFixed(1); let i = idx.get(key); if (i === undefined) { i = nodes.length; idx.set(key, i); nodes.push(p); adj.push([]); } return i; };
  const link = (a, b) => { if (a === b || adj[a].some((e) => e[0] === b)) return; const w = m(nodes[a], nodes[b]); adj[a].push([b, w]); adj[b].push([a, w]); };
  const segs = [], ends = [];
  PATHS.forEach((path, pi) => {
    for (let i = 0; i < path.length - 1; i++) { const a = id(path[i]), b = id(path[i + 1]); link(a, b); segs.push([a, b, pi]); }
    if (path.length > 1) ends.push([id(path[0]), pi], [id(path[path.length - 1]), pi]);
  });
  // OSM ways do not always share a node where they meet. 1: ways that cross get a node at the crossing
  const nSegs = segs.length;
  for (let i = 0; i < nSegs; i++) for (let j = i + 1; j < nSegs; j++) {
    const [a, b, pa] = segs[i], [c, d, pb] = segs[j]; if (pa === pb || a === c || a === d || b === c || b === d) continue;
    const A = nodes[a], Bn = nodes[b], C = nodes[c], D = nodes[d];
    const rx = Bn[0] - A[0], ry = Bn[1] - A[1], sx = D[0] - C[0], sy = D[1] - C[1], den = rx * sy - ry * sx; if (Math.abs(den) < 1e-9) continue;
    const t = ((C[0] - A[0]) * sy - (C[1] - A[1]) * sx) / den, u = ((C[0] - A[0]) * ry - (C[1] - A[1]) * rx) / den;
    if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
    const n = id([+(A[0] + rx * t).toFixed(1), +(A[1] + ry * t).toFixed(1)]); for (const e of [a, b, c, d]) link(n, e);
  }
  // 2: a way that stops just short of another way joins it at the closest point
  for (const [e, pe] of ends) {
    const E = nodes[e]; let best = null, bd = 1.6;
    for (let i = 0; i < nSegs; i++) {
      const [a, b, pa] = segs[i]; if (pa === pe || a === e || b === e) continue;
      const A = nodes[a], Bn = nodes[b], dx = Bn[0] - A[0], dy = Bn[1] - A[1];
      const t = clamp(((E[0] - A[0]) * dx + (E[1] - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), px = A[0] + dx * t, py = A[1] + dy * t, d = Math.hypot(E[0] - px, E[1] - py);
      if (d < bd) { bd = d; best = [a, b, px, py]; }
    }
    if (best) { const n = id([+best[2].toFixed(1), +best[3].toFixed(1)]); link(e, n); link(n, best[0]); link(n, best[1]); }
  }
  // 3: join near-duplicates, then bridge the closest gaps until it is one network
  const uf = nodes.map((_, i) => i); const find = (i) => { while (uf[i] !== i) i = uf[i] = uf[uf[i]]; return i; };
  adj.forEach((es, x) => es.forEach(([y]) => { uf[find(x)] = find(y); }));
  const pairs = [];
  for (let x = 0; x < nodes.length; x++) for (let y = x + 1; y < nodes.length; y++) { const d = Math.hypot(nodes[x][0] - nodes[y][0], nodes[x][1] - nodes[y][1]); if (d < 9) pairs.push([d, x, y]); }
  pairs.sort((p, q) => p[0] - q[0]);
  for (const [d, x, y] of pairs) { if (d < 0.7 || find(x) !== find(y)) { link(x, y); uf[find(x)] = find(y); } }
  const nearest = (gx, gz) => { let best = 0, bd = Infinity; for (let i = 0; i < nodes.length; i++) { const d = Math.hypot(nodes[i][0] - gx, nodes[i][1] - gz); if (d < bd) { bd = d; best = i; } } return [best, bd]; };
  const dijkstra = (src) => {
    const n = nodes.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false); dist[src] = 0;
    for (let k = 0; k < n; k++) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0 || dist[u] === Infinity) break; done[u] = true; for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }
    return { dist, prev };
  };
  // 4: plazas are not mapped as ways, so a dead end that sits a few steps from the rest of the network, but a long walk around, crosses the gap
  for (let e = 0; e < nodes.length; e++) {
    if (adj[e].length !== 1) continue;
    const { dist } = dijkstra(e); let best = -1, bd = 8;
    for (let y = 0; y < nodes.length; y++) { if (y === e) continue; const d = Math.hypot(nodes[e][0] - nodes[y][0], nodes[e][1] - nodes[y][1]); if (d < bd && dist[y] > 5 * m(nodes[e], nodes[y])) { bd = d; best = y; } }
    if (best >= 0) link(e, best);
  }
  const cache = new Map();
  const from = (src) => { if (!cache.has(src)) cache.set(src, dijkstra(src)); return cache.get(src); };
  const path = (a, b) => { const { prev } = from(a); const out = [b]; let c = b; while (c !== a && prev[c] >= 0) { c = prev[c]; out.push(c); } return out.reverse(); };
  return { nodes, adj, nearest, from, path, m };
})();


// ---------- in metres ----------
const P = G.nodes.map(([gx, gz]) => toW(gx, gz));
export const NAV = {
  pts: P,                                   // [[x, z], ...] every node, metres
  adj: G.adj,                               // adj[i] = [[j, metres], ...]
  edges: (() => { const e = []; G.adj.forEach((es, a) => es.forEach(([b]) => { if (a < b) e.push([a, b]); })); return e; })(),
  nearest(x, z) { let best = 0, bd = Infinity; for (let i = 0; i < P.length; i++) { const d = Math.hypot(P[i][0] - x, P[i][1] - z); if (d < bd) { bd = d; best = i; } } return best; },
  // the walk from one spot to another along the paths: { pts: [[x, z], ...], metres }
  route(ax, az, bx, bz) {
    const a = this.nearest(ax, az), b = this.nearest(bx, bz); const ids = G.path(a, b);
    const pts = [[ax, az], ...ids.map((i) => P[i]), [bx, bz]]; let m = 0; for (let i = 1; i < pts.length; i++) m += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return { pts, metres: m };
  },
};
