// Calcul d'un trajet dans les tours : un petit graphe (parvis, halls, ascenseurs, escalators), le plus court chemin, puis des étapes.
import { TOURS, tour, niveauReel, LIEUX, MUSEE, ESCALATORS, PORTE1, PORTAIL } from './donnees.js';

const HALL = -70; // axe de la grande galerie
const devant = (a, d = 12) => [a.s[0] + a.n[0] * d, a.s[1] + a.n[1] * d];
const long = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
const net = p => p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > .5);
const coude = p => p[0] < -165 ? [[HALL, -430], [-150, -430], [-172, -446]] : p[0] > 40 ? [[HALL, -430], [8, -430], [34, -450]] : [[HALL, p[1]]]; // les ailes se rejoignent par le fond de la galerie
const parGalerie = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1 ? [a, b] : net([a, ...[...coude(a)].reverse(), ...coude(b), b]); // on rejoint la galerie, on la suit, on en sort

// chemins à l'intérieur des réceptions, de l'ascenseur du bas à celui des chambres
const LOBBY = {
  zamzam: [[-105, -424], [-128, -424], [-141, -436]], hajar: [[-35, -424], [-12, -424], [6, -440]],
  marwa: [[-38, -361]], safa: [[-105, -361]], horloge: [[-94, -450], [-94, -480]], maqam: [],
};
const AJYAD = [[4, -210], [40, -258], [52, -300], [80, -372], [98, -418], [90, -431]];
const KHALIL = [[-100, -212], [-150, -276], [-178, -328], [-212, -386], [-234, -424]];

function graphe(T, dep) {
  const N = {}, E = [];
  const noeud = (id, p, n) => { N[id] = { id, p, n }; return id; };
  const lien = (a, b, o) => { E.push({ a, b, ...o }, { a: b, b: a, ...o, inv: 1, pts: o.pts && [...o.pts].reverse(), cle: o.cleInv || o.cle }); };
  const marche = (a, b, cle, cleInv, pts, o = {}) => { const p = pts || [N[a].p, N[b].p]; lien(a, b, { type: 'marche', cle, cleInv, pts: p, n: N[a].n, w: long(p), ...o }); };
  const asc = (a, b, cle, L, o = {}) => lien(a, b, { type: 'asc', cle, lift: L, w: 90 + 6 * Math.abs((niveauReel(N[a].n)?.n ?? 14) - (niveauReel(N[b].n)?.n ?? 14)), ...o });

  noeud('haram', PORTE1, 'P0'); noeud('portail', PORTAIL, 'P0');
  marche('haram', 'portail', 'sortirHaram', 'versHaram', [PORTE1, [-44, -215], [-58, -275], PORTAIL], { dehors: 1 });

  // escalators du centre commercial
  noeud('e0', [ESCALATORS[0].x, ESCALATORS[0].y0], 'P0');
  marche('portail', 'e0', 'versEsc', 'versSortie', [PORTAIL, [HALL, -342], [HALL, -376], N.e0.p]);
  ['P1', 'P2', 'P3', 'P4'].forEach((n, i) => { const s = ESCALATORS[i]; noeud('e' + (i + 1), [s.x, s.y1], n); lien('e' + i, 'e' + (i + 1), { type: 'esc', cle: 'esc', esc: i, w: 45 }); });
  noeud('manger', LIEUX.manger.p, 'P3'); marche('e3', 'manger', 'manger', 'chercheEsc');
  noeud('wc', LIEUX.wc.p, 'P4'); marche('e4', 'wc', 'wc', 'chercheEsc');

  // ascenseurs réservés au musée
  noeud('m0', devant(MUSEE), 'P0'); noeud('m9', devant(MUSEE), 'P9'); noeud('musee', LIEUX.musee.p, 'P9');
  marche('portail', 'm0', 'versMusee', 'versSortie', [PORTAIL, [HALL, -342], [HALL, -444], N.m0.p]); marche('e0', 'm0', 'versMusee', 'versEsc', [N.e0.p, [HALL, -384], [HALL, -444], N.m0.p]);
  asc('m0', 'm9', 'ascMusee', { ...MUSEE, id: 'musee' }); marche('m9', 'musee', 'musee', 'chercheMusee', [N.m9.p, [-60, -444], [-84, -452], N.musee.p]);

  noeud('priereH', LIEUX.priereH.p, 'P9'); noeud('priereF', LIEUX.priereF.p, 'P10'); noeud('taxi', LIEUX.taxi.p, 'B2');

  // ascenseurs communs, pour qui n'a pas d'ascenseur direct : ceux de Zamzam
  const Z = tour('zamzam'), gen = { ...Z.a, id: 'zamzam' }, fz = devant(Z.a);
  for (const n of ['B2', 'P0', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11']) noeud('g' + n, fz, n);
  for (const n of ['B2', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11']) asc('gP0', 'g' + n, 'ascGen', gen, { w: 175 });
  marche('portail', 'gP0', 'versGen', 'versSortie', [PORTAIL, [HALL, -342], [HALL, fz[1]], fz]); marche('e0', 'gP0', 'versGen', 'versEsc', [N.e0.p, [HALL, -384], [HALL, fz[1]], fz]); marche('gP0', 'm0', 'versMusee', 'versGen', parGalerie(fz, N.m0.p)); 
  { marche('gP9', 'priereH', 'priereH', 'chercheGen', parGalerie(fz, N.priereH.p)); marche('gP10', 'priereF', 'priereF', 'chercheGen', parGalerie(fz, N.priereF.p)); }
  marche('gB2', 'taxi', 'taxi', 'chercheGen', parGalerie(fz, N.taxi.p));

  if (T) {
    const f = devant(T.a), A = { ...T.a, id: T.id };
    for (const n of T.arrets) noeud('a' + n, f, n);
    if (T.un) { // une seule cabine du niveau du Haram à la chambre, entrée par la rue Ajyad
      noeud('chambre', f, 'CH'); noeud('recep', [74, -440], T.rec);
      marche('haram', 'aP0', 'ajyad', 'ajyadInv', [PORTE1, ...AJYAD, f], { dehors: 1 });
      marche('portail', 'aP0', 'versAile', 'versSortie', [PORTAIL, [HALL, -342], ...coude(f), f], { w: 420 });
      asc('aP0', 'chambre', 'ascUn', A); asc('aP0', 'aP5', 'ascUn', A); asc('aP5', 'chambre', 'ascUn', A); marche('aP5', 'recep', 'recep', 'chercheAsc');
    } else {
      const aile = T.id === 'maqam', R = T.rec || 'P5', fb = devant(T.b), dans = [f, ...LOBBY[T.id], fb], B = { ...T.b, id: T.id, chambres: 1 };
      noeud('b', fb, R); noeud('chambre', fb, 'CH'); noeud('recep', fb, R);
      if (aile) { marche('haram', 'aP0', 'khalil', 'khalilInv', [PORTE1, ...KHALIL, f], { dehors: 1 }); marche('portail', 'aP0', 'versAile', 'versSortie', [PORTAIL, [HALL, -342], ...coude(f), f], { w: 420 }); }
      else marche('portail', 'aP0', 'versAsc', 'versSortie', [PORTAIL, [HALL, -342], [HALL, f[1]], f]);
      for (const n of T.arrets) if (n !== 'P0') asc('aP0', 'a' + n, 'asc1', A);
      const autres = T.arrets.filter(n => n !== 'P0'); for (let i = 0; i < autres.length; i++) for (let j = i + 1; j < autres.length; j++) asc('a' + autres[i], 'a' + autres[j], 'asc1', A);
      marche('a' + R, 'b', 'changer', 'ressortir', dans); marche('a' + R, 'recep', 'recep', 'ressortir', dans, { w: long(dans) + 1 }); marche('b', 'recep', 'recep', 'changer', undefined, { w: 1 });
      asc('b', 'chambre', 'asc2', B);
    }
    marche('aP0', 'e0', 'versEsc', 'versAscIci', net([f, ...[...coude(f)].reverse(), [HALL, -384], N.e0.p])); marche('aP0', 'm0', 'versMusee', 'versAscIci', parGalerie(f, N.m0.p));
    marche('aP0', 'gP0', 'versGen', 'versAscIci', parGalerie(f, fz)); // au même endroit pour Zamzam : pas d'étape
    if (N.aP9) marche('aP9', 'priereH', 'priereH', 'chercheAsc', parGalerie(f, N.priereH.p)); if (N.aP10) marche('aP10', 'priereF', 'priereF', 'chercheAsc', parGalerie(f, N.priereF.p));
    if (N.aP3) marche('aP3', 'manger', 'manger', 'chercheAsc', parGalerie(f, N.manger.p)); if (N.aP4) marche('aP4', 'wc', 'wc', 'chercheAsc', parGalerie(f, N.wc.p));
    if (N.aB2) marche('aB2', 'taxi', 'taxi', 'chercheAsc', parGalerie(f, N.taxi.p));
    if (N.aS2) { noeud('priereS2', [-70, -482], 'S2'); marche('aS2', 'priereS2', 'priereS2', 'chercheAsc', [f, [-94, -450], [-94, -480], N.priereS2.p]); }
  }

  // « je suis à l'étage… » : un point au milieu de l'étage, d'où l'on rejoint l'ascenseur ou l'escalator utile
  if (niveauReel(dep)) {
    const F = dep === 'M2' || dep === 'S2', c = F ? [-94, -474] : [HALL, dep === 'P0' ? -366 : -400], H = tour('horloge'); noeud('ici', c, dep);
    const vers = (b, cle, pts) => { if (N[b]) marche('ici', b, cle, cle, pts || parGalerie(c, N[b].p)); };
    if (F) { const h = devant(H.a); if (T?.id !== 'horloge') { noeud('h' + dep, h, dep); noeud('hP0', h, 'P0'); asc('h' + dep, 'hP0', 'ascGen', { ...H.a, id: 'horloge' }); marche('hP0', 'portail', 'versSortie', 'versGen', parGalerie(h, PORTAIL)); marche('hP0', 'gP0', 'versGen', 'versGen', parGalerie(h, fz)); marche('hP0', 'e0', 'versEsc', 'versGen', [h, [HALL, -384], N.e0.p]); marche('hP0', 'm0', 'versMusee', 'versGen', [h, N.m0.p]); if (N.aP0) marche('hP0', 'aP0', 'versAscIci', 'versGen', parGalerie(h, N.aP0.p)); vers('h' + dep, 'chercheGen', [c, [-94, -450], h]); } else { vers('a' + dep, 'chercheAsc', [c, [-94, -450], h]); if (dep === 'M2') vers('b', 'changer', [c, [-94, -480], N.b.p]); } }
    else {
      vers('a' + dep, dep === 'P0' ? 'versAscIci' : 'chercheAsc'); if (dep === 'P0' || !N['a' + dep]) vers('g' + dep, dep === 'P0' ? 'versGen' : 'chercheGen');
      if (dep === 'P0') { vers('portail', 'versSortie', [c, [HALL, -342], PORTAIL]); vers('e0', 'versEsc'); vers('m0', 'versMusee'); }
      const k = +dep.slice(1); if (dep[0] === 'P' && k >= 1 && k <= 4) vers('e' + k, 'chercheEsc');
      if (dep === 'P9') { vers('priereH', 'priereH'); vers('musee', 'musee'); } if (dep === 'P10') vers('priereF', 'priereF'); if (dep === 'P3') vers('manger', 'manger'); if (dep === 'P4') { vers('wc', 'wc'); } if (dep === 'B2') vers('taxi', 'taxi');
    }
  }
  return { N, E };
}
const FINS = new Set(['manger', 'wc', 'priereH', 'priereF', 'priereS2', 'taxi', 'musee', 'recep']); // on y arrive, on n'y passe pas

// rend { etapes: [{ type, cle, n, de, a, pts, lift, escs, dehors, v }], arrivee } ou null si le but n'existe pas pour cette tour
export function trajet(dep, but, T) {
  if (T?.id === 'horloge' && (but === 'priereH' || but === 'priereF')) but = 'priereS2';
  const { N, E } = graphe(T, dep), d0 = niveauReel(dep) ? 'ici' : dep; if (!N[d0] || !N[but]) return null; if (d0 === but) return { etapes: [], but };
  const D = { [d0]: 0 }, avant = {}, fait = new Set();
  for (;;) { let u = null; for (const k in D) if (!fait.has(k) && (u === null || D[k] < D[u])) u = k; if (u === null || u === but) break; fait.add(u); if (u !== d0 && (FINS.has(u) || u === 'm0' && but !== 'musee')) continue; for (const e of E) if (e.a === u && !fait.has(e.b) && D[u] + e.w < (D[e.b] ?? 1e9)) { D[e.b] = D[u] + e.w; avant[e.b] = e; } }
  if (!(but in avant)) return null;
  const L = []; for (let u = but; u !== d0; u = avant[u].a) L.unshift(avant[u]);
  const etapes = [];
  for (const e of L) {
    const de = N[e.a], a = N[e.b], p = etapes.at(-1);
    if (e.type === 'esc' && p?.type === 'esc') { p.escs.push([e.esc, e.inv ? -1 : 1]); p.a = a.n; continue; } // plusieurs escalators de suite : une seule étape
    if (e.type === 'marche' && long(e.pts) < 3) continue;
    const parvis = e.cle === 'versHaram'; // au retour, on suit le parvis de la maquette ouverte : les tours ne cachent pas le chemin
    etapes.push({ type: e.type, cle: e.cle, n: de.n, de: de.n, a: a.n, pts: parvis ? [PORTAIL, [-60, -290], [-46, -222], [-41, -196]] : e.pts && net(e.pts), lift: e.lift, escs: e.type === 'esc' ? [[e.esc, e.inv ? -1 : 1]] : undefined, dehors: !!e.dehors && !parvis, sens: e.type === 'marche' ? 0 : Math.sign(rang(a.n) - rang(de.n)) });
  }
  if (but === 'recep' && etapes.at(-1)?.cle === 'changer') etapes.at(-1).cle = 'recep';
  return { etapes, but, poids: D[but] };
}
export const rang = n => n === 'CH' ? 20 : niveauReel(n)?.n ?? 0;
export const DEPARTS = ['haram', 'chambre', 'B2', 'P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'S2', 'M2'];
export const BUTS = ['haram', 'chambre', 'recep', 'manger', 'priereH', 'priereF', 'wc', 'taxi', 'musee'];
export { TOURS };
