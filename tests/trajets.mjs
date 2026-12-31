// Tous les trajets : chaque départ, chaque arrivée, chaque tour, dans les trois modes. Vérifie que les étapes s'enchaînent sans trou.
// node tests/trajets.mjs            bilan
// node tests/trajets.mjs zamzam chambre priereH esc    un seul trajet, étape par étape
import { trajet, variantes, DEPARTS, BUTS, TOURS } from '../public/js/trajet.js';
import { ESCALATORS, niveauReel, tour } from '../public/js/donnees.js';
const [t, d, b, m = 'auto'] = process.argv.slice(2), O = { voiture: process.env.VOITURE || 'P6', parc: process.env.PARC || 'B2' }, CAS = [O, { voiture: 'B1', parc: 'B1' }, { voiture: 'B2', parc: 'B2' }]; // le parking et la voiture se contrôlent aux deux niveaux, -1 et -2
if (d) { const r = trajet(d, b, tour(t), m, O); console.log(r ? r.etapes.map(e => `${e.type} ${e.cle} ${e.de}>${e.a}${e.escs ? ' ' + JSON.stringify(e.escs) : ''}${e.pts ? ' ' + JSON.stringify(e.pts) : ''}`).join('\n') : 'pas de trajet'); process.exit(); }
let n = 0, ko = 0, esc = 0, deux = 0; const dit = (...a) => { if (ko++ < 25) console.log('KO', ...a); };
for (const T of [null, ...TOURS]) for (const D of DEPARTS) for (const B of BUTS) for (const M of ['auto', 'esc', 'asc']) for (const O of CAS) {
  if (O !== CAS[0] && ![D, B].some(v => v === 'parking' || v === 'voiture')) continue;
  if (!T && (D === 'chambre' || B === 'chambre' || B === 'recep') || D === B) continue; const r = trajet(D, B, T, M, O); n++; const nom = [T?.id || 'visiteur', D, B, M, O.parc].join(' ');
  if (!r) { dit(nom, 'aucun trajet'); continue; } if (!r.etapes.length) continue; if (r.etapes.some(e => e.type === 'esc')) esc++;
  if (M === 'asc' && r.etapes.some(e => e.type === 'esc')) dit(nom, 'escalator malgré le choix ascenseur');
  let niv = niveauReel(D) ? D : D === 'haram' ? 'GF' : 'CH', pos = null; for (const e of r.etapes) { if (e.de !== niv) dit(nom, 'étage', niv, '->', e.de, e.cle); niv = e.a; if (e.type === 'marche') { if (pos && Math.hypot(pos[0] - e.pts[0][0], pos[1] - e.pts[0][1]) > 26) dit(nom, 'saut avant', e.cle, pos, e.pts[0]); pos = e.pts.at(-1); if (e.pts.length < 2 || e.pts.flat().some(v => !Number.isFinite(v))) dit(nom, 'points', e.cle); } else if (e.type === 'asc') { const f = [e.lift.s[0] + e.lift.n[0] * 12, e.lift.s[1] + e.lift.n[1] * 12]; if (pos && Math.hypot(pos[0] - f[0], pos[1] - f[1]) > 3) dit(nom, 'ascenseur loin de', e.cle, pos, f); if (e.lift.arrets && !e.lift.arrets.includes(e.a)) dit(nom, 'arrêt', e.cle, e.a); pos = f; } else { for (const [i, s] of e.escs) if (ESCALATORS[i].monte && s < 0) dit(nom, 'escalator à sens unique'); const [i, s] = e.escs.at(-1), k = ESCALATORS[i]; pos = [k.x, s > 0 ? k.y1 : k.y0]; } }
  if (r.etapes.length > 9) dit(nom, r.etapes.length, 'étapes'); if (M === 'auto' && variantes(D, B, T, O)) deux++;
}
console.log(`${n} trajets, ${ko} défauts, ${esc} passent par un escalator, ${deux} ont le choix ascenseur ou escalator`); process.exit(ko ? 1 : 0);
