// Ma vue : place de la fenêtre sur la tour, et ce que l'on voit d'elle. Calcul pur, sans 3D, à partir des volumes relevés.
// Repère : mètres, x vers l'est, y vers le nord, Kaaba à l'origine. L'esplanade est à la hauteur 0.
import { TOURS3D, VOISINS } from './releve.js';
import { TOURS, SOCLE, AILE_EST, AILE_OUEST, tour } from './donnees.js';

const pts = f => { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i] / 10, f[i + 1] / 10]); return p; }, aire = p => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2, ccw = p => aire(p) > 0 ? p : [...p].reverse();
export const CONTOURS = { horloge: [[-109, -506.8], [-29.2, -506.8], [-29.2, -459.1], [-109, -459.1]] }; ['safa', 'marwa', 'zamzam', 'hajar', 'maqam', 'qibla'].forEach((id, i) => { CONTOURS[id] = ccw(pts(TOURS3D[i][0])); });
export const KAABA = [[-10, 5.5], [-1.4, 11], [5, 1.3], [-3.4, -4.5]], KC = [-2.45, 3.32], K0 = -4.6, K1 = 8.5; // le mataf est cinq mètres sous l'esplanade
const TOIT = 21, HARAM = [[-166, 60], [-173, 9], [-232, -30], [-243, -81], [-229, -103], [-233.5, -122], [-212, -155], [-193, -158], [-178, -181], [-127, -192], [-64, -151], [-56.5, -155.8], [-17.7, -163.8], [-13, -158.5], [0, -161], [38, -154], [37, -147], [47, -144], [89, -116], [103, -99], [113, -96.5], [98, -74], [110, -50], [87, 154], [75, 153], [74, 160], [9, 174], [-4, 181], [-66, 168], [-130, 126], [-166, 75]], CREUX = [[53.5, -65.8], [7.6, -95.7], [-52.8, -82.8], [-103, -6.2], [-90.8, 53.9], [-14.2, 104.3], [39, 93.4], [55, 68.4], [60.8, 23.4], [65.7, -21.8]];

const dans = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
// Obstacles : [contour, bas, haut, nom]
const OBST = [[SOCLE, 0, 80, 'socle'], [AILE_EST, 0, 51, 'socle'], [AILE_OUEST, 0, 51, 'socle'], ...TOURS.map(t => [CONTOURS[t.id], 50, { zamzam: 279, hajar: 279, safa: 232, marwa: 232, qibla: 232, maqam: 232, horloge: 400 }[t.id], t.id]), ...VOISINS.filter(v => v[0] > 24).map(([h, p]) => [p, 0, h, 'voisin'])].map(([p, a, b, nom]) => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return { p, a, b, nom, x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) }; });
// le segment oeil -> but traverse-t-il un volume ? On coupe avec chaque face, puis on regarde la hauteur à l'entrée et à la sortie.
function bloque(o, e, c) {
  const dx = c[0] - e[0], dy = c[1] - e[1], dz = c[2] - e[2]; if (Math.max(e[0], c[0]) < o.x0 || Math.min(e[0], c[0]) > o.x1 || Math.max(e[1], c[1]) < o.y0 || Math.min(e[1], c[1]) > o.y1) return false;
  const T = []; for (let i = 0, n = o.p.length; i < n; i++) { const a = o.p[i], b = o.p[(i + 1) % n], ux = b[0] - a[0], uy = b[1] - a[1], d = dx * uy - dy * ux; if (Math.abs(d) < 1e-9) continue; const t = ((a[0] - e[0]) * uy - (a[1] - e[1]) * ux) / d, s = ((a[0] - e[0]) * dy - (a[1] - e[1]) * dx) / d; if (t > .0005 && t < 1 && s >= 0 && s <= 1) T.push(t); }
  T.sort((a, b) => a - b); if (dans(o.p, e[0], e[1])) T.unshift(0); for (let i = 0; i + 1 < T.length; i += 2) { const z0 = e[2] + dz * T[i], z1 = e[2] + dz * T[i + 1]; if (Math.max(z0, z1) > o.a && Math.min(z0, z1) < o.b) return true; } return false;
}
const toitCache = (e, c) => { if (c[2] >= TOIT || e[2] <= TOIT) return false; const t = (e[2] - TOIT) / (e[2] - c[2]), x = e[0] + (c[0] - e[0]) * t, y = e[1] + (c[1] - e[1]) * t; return dans(HARAM, x, y) && !dans(CREUX, x, y); };
const obstacle = (e, c) => { for (const o of OBST) if (bloque(o, e, c)) return o.nom; return toitCache(e, c) ? 'toit' : null; };

// Point de la façade : u va de 0 à 1 le long du contour ; n regarde dehors
export function fenetre(id, u) {
  const p = CONTOURS[id], L = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), tot = L.reduce((s, l) => s + l, 0); let d = ((u % 1) + 1) % 1 * tot, i = 0; while (d > L[i] && i < L.length - 1) d -= L[i++]; const m = Math.min(3, L[i] * .3), k = Math.max(m, Math.min(L[i] - m, d)) / L[i], a = p[i], b = p[(i + 1) % p.length], t = [(b[0] - a[0]) / L[i], (b[1] - a[1]) / L[i]]; // jamais collé à un angle
  return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], n: [t[1], -t[0]], cote: i };
}
export function plusPres(id, x, y) { // l'endroit de la façade le plus proche d'un point du plan
  const p = CONTOURS[id]; let m = 1e9, u = 0, s = 0; const L = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), tot = L.reduce((a, l) => a + l, 0); p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (L[i] * L[i]))), d = Math.hypot(x - a[0] - (b[0] - a[0]) * k, y - a[1] - (b[1] - a[1]) * k); if (d < m) { m = d; u = (s + L[i] * k) / tot; } s += L[i]; }); return u;
}
export const COTES = { haram: [.12, .99], ajyad: [1, -.05], sud: [-.1, -1], khalil: [-1, .05] }; // vers le nord, l'est, le sud, l'ouest
export function versCote(id, cote) { const [dx, dy] = COTES[cote]; let m = -1e9, u = 0; for (let i = 0; i < 240; i++) { const f = fenetre(id, i / 240), v = f.n[0] * dx + f.n[1] * dy, q = v * 100 - Math.abs(ecartMilieu(id, i / 240)) * 8; if (q > m) { m = q; u = i / 240; } } return u; }
function ecartMilieu(id, u) { const p = CONTOURS[id], f = fenetre(id, u), a = p[f.cote], b = p[(f.cote + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.hypot(f.p[0] - a[0], f.p[1] - a[1]) / l - .5; }

// Hauteur de la fenêtre pour l'étage de chambres e, de 1 au dernier
export const hauteur = (id, e) => { const c = tour(id).ch; return c.z0 + (c.z1 - c.z0) * (Math.max(1, Math.min(c.n, e)) - 1) / (c.n - 1); };

// Ce que l'on voit : part visible de la Kaaba et du Haram, direction de la Kaaba par rapport à la fenêtre
const POINTS = [...KAABA, ...KAABA.map((a, i) => { const b = KAABA[(i + 1) % 4]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; })].flatMap(([x, y]) => [.08, .5, .97].map(k => [KC[0] + (x - KC[0]) * .98, KC[1] + (y - KC[1]) * .98, K0 + (K1 - K0) * k]));
const MOSQUEE = [[-60, -150], [-120, -186], [-15, -160], [40, -150], [-200, -120], [95, -100], [-140, 100], [80, 120], [0, 170], [-60, 60], [30, 60], [40, -40], [-60, -40]].map(q => [...q, dans(CREUX, ...q) ? -4 : 22]);
export function regarder(p, n, h) {
  const e = [p[0] + n[0] * .8, p[1] + n[1] * .8, h], dk = [KC[0] - e[0], KC[1] - e[1]], dist = Math.hypot(...dk), angle = c => { const d = [c[0] - e[0], c[1] - e[1]], l = Math.hypot(...d); return Math.acos(Math.max(-1, Math.min(1, (d[0] * n[0] + d[1] * n[1]) / l))) * 180 / Math.PI; };
  const cote = Math.sign(n[0] * dk[1] - n[1] * dk[0]), a = angle(KC), caches = {}; let vu = 0; for (const c of POINTS) { const o = a > 82 ? 'angle' : obstacle(e, c); if (o) caches[o] = (caches[o] || 0) + 1; else vu++; }
  let har = 0; for (const c of MOSQUEE) if (angle(c) < 82 && !obstacle(e, c)) har++;
  const kaaba = vu / POINTS.length, haram = har / MOSQUEE.length; return { kaaba, haram, angle: a * -cote, dist: Math.hypot(dist, h - 2), cache: Object.entries(caches).sort((x, y) => y[1] - x[1])[0]?.[0] || null, verdict: kaaba > .8 ? 'kaaba' : kaaba > .06 ? 'partie' : haram > .15 ? 'haram' : a > 82 ? 'dos' : 'cachee' }; // angle : négatif à gauche, positif à droite
}
// La meilleure fenêtre d'une tour, à un étage donné
export function meilleure(id, h) { let m = -1, u = 0; for (let i = 0; i < 120; i++) { const f = fenetre(id, i / 120), r = regarder(f.p, f.n, h), q = r.kaaba * 100 + r.haram * 12 - Math.abs(r.angle) * .06; if (q > m) { m = q; u = i / 120; } } return u; }
