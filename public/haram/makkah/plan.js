// Plan calculé de La Mecque : murs, portes, passages. Partagé par la 3D et par le guidage.
import { HARAM, MASA, ABD, TOURS, GRAND, C_R, C_C, C_K, C_B, A_R, A_C, A_K, A_B, CAGES } from './geo.js';
import { GATES } from './portes.js';
import { inside, distPoly, ccw } from '../outils.js';
export { inside, distPoly, ccw };

export const Z = { '-1': -5, 0: 0, 1: 9.5, 2: 15.2, 3: 21 }, ZS = -5, Z1 = 9.5, Z2 = 15.2, ZT = 21, HA = 35.5; // sols des niveaux, toit de la 3e extension
const mit = [[98, -74], [110, -50], [87, 154], [113, -96.5]], commun = p => mit.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < .3);
const edges = (poly, k, H) => { const p = ccw(poly); return p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; return { a, b, L, dx, dy, nx: dy, ny: -dx, k, H, open: [], mit: 'HM'.includes(k) && commun(a) && commun(b) }; }); };
export const EDGES = [...edges(HARAM, 'H', ZT), ...edges(MASA, 'M', 24.4), ...edges(ABD, 'A', HA), ...edges(TOURS[0], 'S', 25), ...edges(TOURS[1], 'J', 25)], MURS = EDGES.filter(e => !e.mit);
// mur le plus proche d'un point, dans un bâtiment donné
const mur = (x, y, k, w = 0) => { let best = null, bd = 1e9; for (const e of MURS) { if (e.k !== k || e.L < w + .3) continue; const t = Math.max(w / 2 + .15, Math.min(e.L - w / 2 - .15, (x - e.a[0]) * e.dx + (y - e.a[1]) * e.dy)), d = Math.hypot(e.a[0] + e.dx * t - x, e.a[1] + e.dy * t - y); if (d < bd) { bd = d; best = { e, t, d }; } } return best; };
// portes : largeur, hauteur, nombre de baies
const DIM = { P: [6.4, 9.4, 3], M: [5.2, 8.8, 2], S: [5.2, 8.8, 1] }, DA = { P: [9.6, 14.2, 3], M: [6, 9.4, 2], S: [5.8, 9.4, 1] };
export const DOORS = [];
for (const g of GATES) {
  const [w0, h0, n] = (g.bat === 'A' ? DA : DIM)[g.t], b = mur(g.x, g.y, g.bat, 2.4 * n), m = GATES.reduce((s, q) => q === g || q.bat !== g.bat || (q.niv === 1) !== (g.niv === 1) ? s : Math.min(s, Math.hypot(q.x - g.x, q.y - g.y)), 99), W = Math.min(w0, (b.e.L - .4) / n, (m - .5) / (n > 1 ? n : 1)), z = g.niv === 1 ? Z1 : [17, 19].includes(g.n) ? ZS : 0; // les portes 17 et 19 donnent au niveau du mataf
  const t0 = Math.max(n * W / 2 + .15, Math.min(b.e.L - n * W / 2 - .15, b.t)); g.edge = b.e; g.nx = b.e.nx; g.ny = b.e.ny; g.H = Math.min(z > 0 ? 5 : h0, W * 1.6 + (z > 0 ? 0 : .6));
  for (let i = 0; i < n; i++) { const t = t0 + (i - (n - 1) / 2) * W, d = { g, n: g.n, id: 'p' + g.n, i, t, W, H: g.H, z0: z, x: b.e.a[0] + b.e.dx * t, y: b.e.a[1] + b.e.dy * t, nx: b.e.nx, ny: b.e.ny, l: '' }; DOORS.push(d); b.e.open.push(d); }
  g.x = b.e.a[0] + b.e.dx * t0; g.y = b.e.a[1] + b.e.dy * t0;
}
// ouvertures du premier étage : passages entre bâtiments et arrivées des ponts [bâtiment, x, y, largeur]
export const BAIES = [['H', -58, 169.7, 13.5], ['A', -64, 188, 13.5], ['H', -134.6, 119.5, 13], ['A', -149.4, 134.3, 13], ['H', -166, 67.5, 12], ['A', -184.6, 74, 12], ['H', 2.8, 177.3, 11.5], ['A', 3, 197.5, 11.5], ['H', -190.6, -2.9, 7.5], ['S', -196, -.7, 7], ['H', -72.6, -156.6, 7.5], ['J', -80, -172.8, 6], ['H', -181, 3.6, 5], ['M', 124.6, 313.2, 6]].map(([k, x, y, w]) => { const b = mur(x, y, k, Math.min(w, 2)); const W = Math.min(w, b.e.L - .4), t = Math.max(W / 2 + .1, Math.min(b.e.L - W / 2 - .1, b.t)), o = { t, W, H: 5.2, z0: Z1, baie: 1, k, nx: b.e.nx, ny: b.e.ny, x: b.e.a[0] + b.e.dx * t, y: b.e.a[1] + b.e.dy * t }; b.e.open.push(o); return o; });
export const PORTES0 = DOORS.filter(d => !d.z0), dansGrand = (x, y) => inside(GRAND, x, y), dansAbd = (x, y) => inside(ABD, x, y);
// aucune colonne dans l'axe d'une porte, ni sous un escalier déplacé
{ const gene = ([x, y]) => DOORS.some(d => { const u = x - d.x, v = y - d.y, dep = -(u * d.nx + v * d.ny); return dep > -1.5 && dep < 3.6 && Math.abs(-u * d.ny + v * d.nx) < 1.45; }) || CAGES.some(([, , cx, cy, dx, dy, , , r]) => { const u = x - cx, v = y - cy, s = u * dx + v * dy, t = -u * dy + v * dx; return s > -2.4 && s < r + 3.4 && Math.abs(t) < 4.6; }); for (const [L, A] of [[C_R, A_R], [C_C, A_C], [C_K, A_K], [C_B, A_B]]) { const n = new Map(), g = L.filter((q, i) => !gene(q) && n.set(i, n.size)), a = A.filter(([i, j]) => n.has(i) && n.has(j)).map(([i, j]) => [n.get(i), n.get(j)]); L.length = A.length = 0; L.push(...g); A.push(...a); } }
