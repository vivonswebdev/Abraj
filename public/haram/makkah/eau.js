// La Mecque : bidons de Zamzam le long des murs, à chaque niveau, et autour du portique du mataf.
import * as G from './geo.js';
import { DOORS, BAIES, MURS, Z, ZS, ZT, inside, distPoly, ccw } from './plan.js';
import { CAGES, PUITS, ASC, COLP, SAFA, MARWA, SALAM } from './niveaux.js';
import { rangee, emprise } from '../zamzam.js';

export const GROUPES = []; const NB = 6, sol = { '-1': ZS + .1, 0: .1, 1: Z[1] + .1, 2: Z[2] + .1, 3: ZT + .05 }, touche = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
const COL = { '-1': [...COLP, ...G.C_R, ...G.C_C], 0: [...G.C_R, ...G.C_C, ...G.C_K, ...G.C_B], 1: [...G.C_R, ...G.C_C, ...G.C_K, ...G.C_B], 2: [...G.C_R, ...G.C_C], 3: [] };
const libre = (x, y, r, n) => !COL[n].some(([a, b]) => touche(r, [a - .85, b - .85, a + .85, b + .85])) && !DOORS.some(d => (d.z0 > 0 ? 1 : d.z0 < 0 ? -1 : 0) === n && Math.hypot(d.x - x, d.y - y) < d.W / 2 + 5.4) && !(n === 1 && BAIES.some(d => Math.hypot(d.x - x, d.y - y) < d.W / 2 + 5)) && !CAGES.some(c => c.a <= n && c.b >= n && (inside(c.p, x, y) || distPoly(c.p, x, y) < 4.4)) && !(n <= 0 && PUITS.some(c => inside(c.p, x, y) || distPoly(c.p, x, y) < 5)) && !ASC.some(o => touche(r, o.r, 3)) && !G.MINARETS.some(m => Math.hypot(m[0] - x, m[1] - y) < (m[3] === 'n' ? 12.5 : 8)) && Math.hypot(SAFA[0] - x, SAFA[1] - y) > 24 && Math.hypot(MARWA[0] - x, MARWA[1] - y) > 24 && Math.hypot(x - SALAM.P(6, 0)[0], y - SALAM.P(6, 0)[1]) > 15 && !(inside(G.VIDE, x, y) && n >= 0) && !GROUPES.some(g => g.n === n && touche(r, g.r, 9));
// points nommés dans la liste des lieux
for (const [x, y, n, a] of [[64, 6, -1, 1.68], [-28, -112, 0, -.21], [97.4, 70, 0, 1.68], [60, -78, 1, .58], [97, 40, 3, 1.68]]) GROUPES.push({ x, y, a, nb: 8, f: 1, n, z: sol[n], r: emprise(x, y, a, 8, .1) });
let k = 0; const longer = (edges, n, pas, ret, ok = () => true) => { for (const e of edges) for (let t = 8; t < e.L - 7; t += pas) for (const d of [0, 3, -3, 6, -6]) { const q = t + d, x = e.a[0] + e.dx * q - e.nx * ret, y = e.a[1] + e.dy * q - e.ny * ret, a = Math.atan2(-e.nx, e.ny), r = emprise(x, y, a, NB, .1); if (q < 5 || q > e.L - 5 || !ok(x, y) || !libre(x, y, r, n)) continue; GROUPES.push({ x, y, a, nb: NB, f: k++ % 3 ? 1 : 0, n, z: sol[n], r }); break; } };
const cotes = p => { const c = ccw(p); return c.map((a, i) => { const b = c[(i + 1) % c.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; return { a, b, L, dx, dy, nx: dy, ny: -dx }; }); };
longer(cotes(G.SOUS), -1, 24, 1.5); for (const n of [0, 1]) longer(MURS.filter(e => 'HMA'.includes(e.k)), n, n ? 34 : 26, 1.45); longer(cotes(G.N2), 2, 36, 1.6, (x, y) => inside(G.GRAND, x, y)); longer(MURS.filter(e => 'HM'.includes(e.k)), 3, 44, 2.1);
export const EAU = GROUPES.flatMap(g => rangee(g.x, g.y, g.a, g.nb, { f: g.f, n: g.n, z: g.z }));
