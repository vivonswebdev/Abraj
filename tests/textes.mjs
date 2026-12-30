// Contrôle des textes : mêmes clés partout, aucune phrase vide, « undefined » ou trop longue, sur tous les trajets possibles.
import { TXT, dire } from '../public/js/textes.js';
import { trajet, DEPARTS, BUTS, TOURS } from '../public/js/trajet.js';
const cles = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? cles(v, p + k + '.') : [p + k]).sort(), ref = cles(TXT.fr).join(); let n = 0, ko = 0, max = {};
for (const l in TXT) if (cles(TXT[l]).join() !== ref) { ko++; console.log('clés différentes', l, cles(TXT[l]).filter(k => !ref.includes(k)), cles(TXT.fr).filter(k => !cles(TXT[l]).includes(k))); }
for (const l in TXT) for (const T of [null, ...TOURS]) for (const d of DEPARTS) for (const b of BUTS) { for (const m of ['auto', 'esc', 'asc']) { const r = trajet(d, b, T, m, { voiture: 'P6' }); if (!r) continue; for (const e of r.etapes) { const x = dire(l, e, T, m === 'esc' ? 'C12' : ''); n++; if (x.length !== 2 || x.some(s => !s || /undefined|null|NaN|\[object/.test(s))) { ko++; console.log(l, T?.id, d, b, e.cle, x); } const t = x[0].length; if (t > (max[l]?.[0] || 0)) max[l] = [t, x[0]]; } } }
console.log(n, 'textes,', ko, 'défauts'); console.log(max);
