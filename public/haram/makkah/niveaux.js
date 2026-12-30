// La Mecque : mataf et sous-sol, rez-de-chaussée, premier étage, mezzanine, terrasse. Relie les niveaux entre eux.
import * as G from './geo.js';
import { Z, ZS, Z1, Z2, ZT, MURS, DOORS, BAIES, inside, distPoly } from './plan.js';
import { Passages } from '../passages.js';
export { Z, ZS, Z1, Z2, ZT };
export const NIVEAUX = [{ id: -1, c: 'M', k: 'nMataf' }, { id: 0, c: '0', k: 'nRdc' }, { id: 1, c: '1', k: 'n1' }, { id: 2, c: '2', k: 'nMezz' }, { id: 3, c: 'T', k: 'nToit' }];

// repère d'un escalier : s dans le sens de la première volée, u à sa gauche
const cadre = (x, y, dx, dy) => (s, u) => [x + dx * s - dy * u, y + dy * s + dx * u];
export const quad = (P, s0, u0, s1, u1) => [P(s0, u0), P(s1, u0), P(s1, u1), P(s0, u1)];
const L = [];
// tours d'escaliers mécaniques : deux volées et un palier
export const CAGES = G.CAGES.map(([id, n, x, y, dx, dy, a, b, r]) => ({ id, n, x, y, dx, dy, a, b, r, P: cadre(x, y, dx, dy) }));
for (const c of CAGES) { const { P, r, a, b } = c, m = (Z[a] + Z[b]) / 2; c.zm = m; c.p = quad(P, 0, -4.1, r + 2.5, 4.1); L.push({ id: 'esc-' + c.id, n: c.n, t: 'e', a, b, cage: c, ea: 1.8, eb: 1.8, vol: [{ a: P(0, -2.05), b: P(r, -2.05), z0: Z[a], z1: m, w: 3.3, wl: 2 }, { a: P(r + 1.2, -3.6), b: P(r + 1.2, 3.6), z0: m, z1: m, w: 2.4, wl: 2.1 }, { a: P(r, 2.05), b: P(0, 2.05), z0: m, z1: Z[b], w: 3.3, wl: 2 }] }); }
// du mataf au rez-de-chaussée : deux escaliers mécaniques de part et d'autre de marches de pierre
export const PUITS = G.PUITS.map(([id, n, x, y, dx, dy]) => ({ id, n, x, y, dx, dy, P: cadre(x, y, dx, dy) })), LP = 8.66;
for (const c of PUITS) { c.p = quad(c.P, -.2, -5.5, LP, 5.5); c.r = quad(c.P, -.4, -5.7, LP + .1, 5.7); [-3.65, 0, 3.65].forEach((u, i) => L.push({ id: c.id + 'abc'[i], n: c.n, t: i === 1 ? 'm' : 'e', a: -1, b: 0, puits: c, ea: 1.8, eb: 1.8, vol: [{ a: c.P(0, u), b: c.P(LP, u), z0: ZS, z1: 0, w: 3.3, wl: i === 1 ? 2.8 : 2 }] })); }
// ascenseurs : une cabine, plusieurs arrêts
export const ASC = G.ASC.map(a => ({ ...a, p: a.p })); for (const o of ASC) for (let i = 0; i < o.l.length; i++) for (let j = i + 1; j < o.l.length; j++) L.push({ id: `${o.id}-${o.l[i]}${o.l[j]}`, n: o.n, t: 'a', a: o.l[i], b: o.l[j], r: o.r, p: o.p, q: o.p, asc: o });
// Bab as-Salâm et Bab 'Alî : large escalier de la cour est vers le niveau du mataf
const SN = [.995, .0995], SB = [142.1, 55.8]; export const SALAM = { P: (s, u) => [SB[0] + SN[0] * s - SN[1] * u, SB[1] + SN[1] * s + SN[0] * u], l: 7.6, s0: 4.6, s1: 13.26 };
L.push({ id: 'salam', n: 19, t: 'm', a: -1, b: 0, salam: 1, ea: 2, eb: 2, vol: [{ a: SALAM.P(SALAM.s0, 0), b: SALAM.P(SALAM.s1, 0), z0: ZS, z1: 0, w: 14.4 }] }); SALAM.trou = quad(SALAM.P, .2, -7.4, SALAM.s1, 7.4);
// ponts et rampes vers le premier étage
export const PONTS = [
  { id: 'ajyad', n: 3, w: 7, pts: [[48, -232, 0], [24.5, -168, Z1], [21, -155.6, Z1]] },
  { id: 'shubayka', n: 64, w: 7, pts: [[-295, -16, 0], [-268, -15, 2.41], [-201, 28, Z1], [-179.8, 1.8, Z1]] },
  { id: 'marwa', n: 25, w: 6, pts: [[200, 302, 0], [133, 312, Z1], [122.8, 313.4, Z1]] }];
for (const p of PONTS) L.push({ id: 'pont-' + p.id, n: p.n, t: 'r', a: 0, b: 1, pont: p, long: 1, ea: 2.4, eb: 1.4, vol: p.pts.slice(1).map((q, i) => ({ a: p.pts[i].slice(0, 2), b: q.slice(0, 2), z0: p.pts[i][2], z1: q[2], w: p.w })), pal: p.pts.slice(1, -1).map(([x, y, z]) => [x - 2.2, y - 2.2, x + 2.2, y + 2.2, z]) });
export const PASSAGES = L, PASS = new Passages(L);

// ——— Portique ottoman : six côtés, 50 travées sur trois rangs de coupoles ———
export const COTES = [[0, 1, 0, 1], [1, 2, 1, 2], [2, 3, 2, 3], [3, 4, 3, 4], [4, 5, 4, 5], [5, 6, 5, 6]].map(([i, j]) => { const a = G.MATAF[i], b = G.MATAF[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L; let nx = dy, ny = -dx; if (nx * a[0] + ny * a[1] < 0) { nx = -nx; ny = -ny; } const n = Math.round(L / 6.65); return { a, b, L, dx, dy, nx, ny, n, pas: L / n, P: (s, w) => [a[0] + dx * s + nx * w, a[1] + dy * s + ny * w] }; });
export const PROF = 19.9, PR = PROF / 3, COLP = []; for (const c of COTES) for (let i = 0; i <= c.n; i++) for (let j = 0; j <= 3; j++) { const q = c.P(i * c.pas, .5 + j * (PROF - 1) / 3); if (!COLP.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 2.6)) COLP.push(q); }

// ——— Roches de Safâ et de Marwa, repères de tawaf ———
export const SAFA = [134.6, -72.2], MARWA = [90.2, 305.6], RS = [127.4, -78.4, 7.2], RM = [95, 309.4, 6.6];
export const HIJR = [-5.7, 8.25]; // milieu du côté du Hijr
const cercle = (x, y, r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * 6.2832 / n) * r, y + Math.sin(i * 6.2832 / n) * r]);
// quatre coins : Pierre noire, irakien (nord), shâmî (ouest), yéménite (sud)
export const COINS = { noire: [5, 1.3], irak: [-1.4, 11], sham: [-10, 5.5], yemen: [-3.4, -4.5] };

// ——— Grilles de marche ———
const COL = (o, l, r, ok) => { const { b, W, X0, Y0 } = o; for (const [x, y] of l) { if (ok && !ok(x, y)) continue; const cx = Math.floor(x - X0), cy = Math.floor(y - Y0); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.hypot(cx + i + X0 + .5 - x, cy + j + Y0 + .5 - y) < r) b[(cy + j) * W + cx + i] = 1; } };
export const HAUTS = [...G.DOMES3.map(d => [d[0], d[1], d[2] + 1]), [SAFA[0], SAFA[1], 15.4], [MARWA[0], MARWA[1], 19]];
export function grille(o, n) {
  const { rect, poly, bande, b, porte } = o, boucle = (p, w, v = 1) => p.forEach((a, i) => bande(a, p[(i + 1) % p.length], w, v)), murs = w => { for (const e of MURS) bande(e.a, e.b, w, 1); };
  if (n === -1) {
    poly(G.SOUS, 0); boucle(G.SOUS, .9); poly(quad(SALAM.P, -1.4, -7, SALAM.s0 + .4, 7), 0); boucle(quad(SALAM.P, .1, -7.4, SALAM.s0 + .4, 7.4).slice(0, 2), .5); bande(SALAM.P(.3, -7.6), SALAM.P(SALAM.s1, -7.6), .6, 1); bande(SALAM.P(.3, 7.6), SALAM.P(SALAM.s1, 7.6), .6, 1);
    bande(SALAM.P(0, -7), SALAM.P(0, 7), .8, 1); for (const d of DOORS) if ([17, 19].includes(d.n)) { bande([d.x + d.nx * 2, d.y + d.ny * 2], [d.x - d.nx * 2, d.y - d.ny * 2], d.W * .34, 0); bande([d.x + d.nx, d.y + d.ny], [d.x - d.nx, d.y - d.ny], d.W * .34, d.n, porte); }
  } else if (n === 0) { murs(.95); poly(G.VIDE, 1); boucle(G.VIDE, 1.1); poly(quad(SALAM.P, .2, -8, SALAM.s1 + .4, 8), 1); for (const p of G.LIENS) void p; }
  else if (n === 1) { for (const p of [G.GRAND, G.ABD, ...G.LIENS, ...G.TOURS, ...G.PASSE]) poly(p, 0); murs(.95); poly(G.VIDE, 1); boucle(G.VIDE, 1.1); const bord = (p, i, j) => bande(p[i], p[j], .7, 1); for (const p of G.LIENS) { bord(p, 1, 2); bord(p, 3, 0); } for (const p of G.PASSE) { bord(p, 1, 2); bord(p, 3, 0); } }
  else if (n === 2) { poly(G.N2, 0); boucle(G.N2, 1); murs(.95); poly(G.VIDE, 1); boucle(G.VIDE, 1.1); }
  else { poly(G.GRAND, 0); for (const e of MURS) if ('HM'.includes(e.k)) bande(e.a, e.b, 1.6, 1); poly(G.VIDE, 1); boucle(G.VIDE, 1.2); for (const [x, y, r] of HAUTS) poly(cercle(x, y, r), 1); }
  if (n === 0) for (const d of DOORS) { if (d.z0 || d.g.niv < 0) continue; const w = d.W * .34; bande([d.x + d.nx * 2.4, d.y + d.ny * 2.4], [d.x - d.nx * 2.4, d.y - d.ny * 2.4], w, 0); bande([d.x + d.nx, d.y + d.ny], [d.x - d.nx, d.y - d.ny], d.W / 2 - .1, d.n, porte); }
  if (n === 1) for (const d of [...DOORS.filter(d => d.z0 > 0), ...BAIES]) bande([d.x + d.nx * 2.2, d.y + d.ny * 2.2], [d.x - d.nx * 2.2, d.y - d.ny * 2.2], d.W / 2 - .7, 0);
  const mur = n === 3 ? (o.murs(), null) : o.murs(), G2 = mur ? [b, mur] : [b];
  if (n === -1) { const k = G.KAABA, kc = G.KC; for (const g of G2) { const t = f => k.map(q => [kc[0] + (q[0] - kc[0]) * f, kc[1] + (q[1] - kc[1]) * f]); void g; poly(t(1.09), 1); } if (mur) for (let i = 0; i < b.length; i++) if (b[i]) mur[i] = 1; for (const [a, c] of HIJRMUR) bande(a, c, .62, 1); rect(9.2, 9.1, 11.4, 11.3, 1); COL(o, COLP, .62); COL(o, G.C_R, .78, (x, y) => inside(G.SOUS, x, y)); COL(o, G.C_C, .8); for (const c of [SAFA, MARWA]) poly(cercle(...c, c === SAFA ? 15 : 17), 1); }
  if (n >= 0 && n < 3) { COL(o, G.C_R, .78, n === 2 ? (x, y) => inside(G.N2, x, y) : undefined); COL(o, G.C_C, .8); if (n < 2) { COL(o, G.C_K, .78); COL(o, G.C_B, n ? .8 : .85); } if (n === 0) { poly(cercle(...RS, 18), 1); poly(cercle(...RM, 18), 1); } else { poly(cercle(...SAFA, 11), 1); poly(cercle(...MARWA, 9), 1); } }
  for (const [x, y, , t] of G.MINARETS) { const r = t === 'n' ? 7.8 : 4.4; rect(x - r, y - r, x + r, y + r, 1); }
  for (const c of CAGES) if (c.a === n || c.b === n || (n > c.a && n < c.b)) for (const g of G2) c.p.forEach((q, i) => bande(q, c.p[(i + 1) % 4], .5, 1, g)); for (const c of CAGES) if (c.a === n || c.b === n || (n > c.a && n < c.b)) for (let s = .5; s < c.r + 2.4; s += .9) for (const g of G2) bande(c.P(s, -3.8), c.P(s, 3.8), .5, 1, g);
  if (n <= 0) for (const c of PUITS) for (let s = -.2; s < LP; s += .9) for (const g of n ? [b] : G2) bande(c.P(s, -5.4), c.P(s, 5.4), .5, 1, g);
  PASS.ouvre(o, n, G2);
}
// mur bas du Hijr, relevé : milieu de l'épaisseur, de l'est à l'ouest
const HP = [[-2.75, 13.55], [-3.6, 15.15], [-5, 16.4], [-6.75, 17.1], [-8.7, 17.15], [-10.45, 16.5], [-11.9, 15.2], [-12.8, 13.5], [-13.05, 11.55], [-12.5, 9.65], [-11.4, 8.15]];
export const HIJRMUR = HP.slice(1).map((q, i) => [HP[i], q]);
// hauteur du sol, niveau par niveau
export const solN = (x, y, n) => PASS.z(x, y, n) ?? (n ? Z[n] : inside(G.VIDE, x, y) ? ZS : 0);
export const dehors1 = (x, y) => distPoly(G.GRAND, x, y);

// tapis posés, par niveau : remplis à la construction, lus par le guidage
export const TAPIS = { 0: [], 1: [], 2: [] };
