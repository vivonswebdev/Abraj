// Tous les trajets : chaque départ, chaque arrivée, chaque tour, dans les trois modes. Vérifie que les étapes s'enchaînent sans trou.
// node tests/trajets.mjs            bilan
// node tests/trajets.mjs zamzam chambre priereH esc    un seul trajet, étape par étape
import { trajet, variantes, DEPARTS, BUTS, TOURS } from '../public/js/trajet.js';
import { ESCALATORS, LIEUX, MUSEE, VUE, VITRES, attente, niveauReel, tour } from '../public/js/donnees.js';
import { BLOCS, VIDES, RAMPES, CONTOUR, lignes } from '../public/js/plan.js';
import { BOUTIQUES } from '../public/js/boutiques.js';
import { TOURS3D, VOISINS } from '../public/js/releve.js';
const [t, d, b, m = 'auto'] = process.argv.slice(2), O = { voiture: process.env.VOITURE || 'P6', parc: process.env.PARC || 'B2' }, CAS = [O, { voiture: 'B1', parc: 'B1' }, { voiture: 'B2', parc: 'B2' }]; // le parking et la voiture se contrôlent aux deux niveaux, -1 et -2
if (d) { const r = trajet(d, b, tour(t), m, O); console.log(r ? r.etapes.map(e => `${e.type} ${e.cle} ${e.de}>${e.a}${e.escs ? ' ' + JSON.stringify(e.escs) : ''}${e.pts ? ' ' + JSON.stringify(e.pts) : ''}`).join('\n') : 'pas de trajet'); process.exit(); }
let n = 0, ko = 0, esc = 0, deux = 0; const dit = (...a) => { if (ko++ < 25) console.log('KO', ...a); };
for (const T of [null, ...TOURS]) for (const D of DEPARTS) for (const B of BUTS) for (const M of ['auto', 'esc', 'asc']) for (const O of CAS) {
  if (O !== CAS[0] && ![D, B].some(v => v === 'parking' || v === 'voiture')) continue;
  if (!T && (D === 'chambre' || B === 'chambre' || B === 'recep') || D === B) continue; const r = trajet(D, B, T, M, O); n++; const nom = [T?.id || 'visiteur', D, B, M, O.parc].join(' ');
  if (!r) { dit(nom, 'aucun trajet'); continue; } if (!r.etapes.length) continue; if (r.etapes.some(e => e.type === 'esc')) esc++;
  if (M === 'asc' && r.etapes.some(e => e.type === 'esc')) dit(nom, 'escalator malgré le choix ascenseur');
  let niv = niveauReel(D) ? D : D === 'haram' ? 'GF' : 'CH', pos = null; for (const e of r.etapes) { if (e.de !== niv) dit(nom, 'étage', niv, '->', e.de, e.cle); niv = e.a; if (e.type === 'marche') { if (pos && Math.hypot(pos[0] - e.pts[0][0], pos[1] - e.pts[0][1]) > 26) dit(nom, 'saut avant', e.cle, pos, e.pts[0]); pos = e.pts.at(-1); if (e.pts.length < 2 || e.pts.flat().some(v => !Number.isFinite(v))) dit(nom, 'points', e.cle); } else if (e.type === 'asc') { const f = attente(e.lift); if (pos && Math.hypot(pos[0] - f[0], pos[1] - f[1]) > 3) dit(nom, 'ascenseur loin de', e.cle, pos, f); if (e.lift.arrets && !e.lift.arrets.includes(e.a)) dit(nom, 'arrêt', e.cle, e.a); pos = f; } else { for (const [i, s] of e.escs) if (ESCALATORS[i].monte && s < 0) dit(nom, 'escalator à sens unique'); const [i, s] = e.escs.at(-1), k = ESCALATORS[i]; pos = s > 0 ? k.p1 : k.p0; } }
  if (r.etapes.length > 9) dit(nom, r.etapes.length, 'étapes'); if (M === 'auto' && variantes(D, B, T, O)) deux++;
}
// ——— Les chemins à pied ne traversent ni mur, ni vide, ni rampe ; les ascenseurs et les escalators ne sont pas posés sur une boutique ———
const dedans = (p, [x, y]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; }, loin = (p, [x, y]) => Math.min(...p.map((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y); }));
const pas = (a, b, m = .5) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(l / m)); return Array.from({ length: k + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); }; let murs = 0, points = 0; const mur = (...a) => { if (murs++ < 40) console.log('MUR', ...a); };
for (const N of ['B2', 'B1', 'GF', 'P1', 'P2', 'P3', 'P4']) {
  const ob = [...BLOCS[N].map(([, p], i) => ['bloc ' + i, p]), ...(VIDES[N] || []).map((p, i) => ['vide ' + i, p])], libre = (p, marge, nom) => { points++; for (const [k, q] of ob) { if (dedans(q, p)) { mur(N, nom, 'dans', k, p.map(v => +v.toFixed(1))); return; } if (loin(q, p) < marge) { mur(N, nom, 'à', loin(q, p).toFixed(2), 'm de', k, p.map(v => +v.toFixed(1))); return; } } for (const R of RAMPES) if (R.n.includes(N) && Math.hypot(p[0] - R.c[0], p[1] - R.c[1]) < R.r + marge) mur(N, nom, 'dans une rampe', p); };
  for (const l of lignes(N)) for (let i = 1; i < l.length; i++) { const nom = 'couloir ' + l[i - 1] + ' > ' + l[i]; let dit_ = 0; for (const p of pas(l[i - 1], l[i])) { const avant = murs; if (!dit_) libre(p, 1.4, nom); dit_ ||= murs > avant; } }
  const rangees = (L, nom) => { for (const r of [L, L.e].filter(Boolean)) { const t = [-L.n[1], L.n[0]], k = r.l / 2; for (const q of pas([r.s[0] - t[0] * k, r.s[1] - t[1] * k], [r.s[0] + t[0] * k, r.s[1] + t[1] * k], 2)) libre(q, .3, 'ascenseur ' + nom); } libre(attente(L), 2, 'attente ' + nom); };
  for (const T of TOURS) if (T.arrets.includes(N) && T.a.e) rangees(T.a, T.id); if (N === 'GF') { rangees(MUSEE, 'musée'); rangees(VUE, 'P13'); } for (const L of VITRES) if (L.arrets.includes(N)) libre(attente(L), 1.2, 'attente ' + L.id);
  for (const s of ESCALATORS) for (const [n, p] of [[s.de, s.p0], [s.a, s.p1]]) if (n === N && !s.monte) libre(p, .8, `escalator ${s.de}>${s.a}`);
  for (const k in LIEUX) if (LIEUX[k].n === N && !['haram', 'portail'].includes(k)) libre(LIEUX[k].p, .5, k);
}
// ——— Dehors, le chemin des boutiques ne traverse ni les tours ni leurs voisins, et chaque enseigne est devant la façade ———
{ const sol = [...TOURS3D.filter(q => q[1] < 5).map(([f]) => f.reduce((r, v, i) => (i % 2 ? r.at(-1).push(v / 10) : r.push([v / 10]), r), [])), ...VOISINS.map(v => v[1])], bati = (p, marge) => sol.some(q => dedans(q, p) || loin(q, p) < marge);
  for (const B of BOUTIQUES.filter(b => b.dehors)) { points++; if (bati(B.e, .5)) mur('dehors', 'enseigne', B.id, B.e); for (const D of ['haram', 'GF']) { const e = trajet(D, B.id, null, 'auto', O).etapes.at(-1); let dit_ = 0; for (let i = 1; i < e.pts.length; i++) for (const p of pas(e.pts[i - 1], e.pts[i])) { points++; if (!dit_ && Math.hypot(p[0] + 62, p[1] + 314) > 16 && bati(p, 1.5)) { dit_ = 1; mur('dehors', D, B.id, p.map(v => +v.toFixed(1))); } } } } }
console.log(`${points} points contrôlés sur le plan, ${murs} dans un mur`); ko += murs;
console.log(`${n} trajets, ${ko} défauts, ${esc} passent par un escalator, ${deux} ont le choix ascenseur ou escalator`); process.exit(ko ? 1 : 0);
