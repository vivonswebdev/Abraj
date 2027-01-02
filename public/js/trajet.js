// Calcul d'un trajet dans les tours : des points par étage (halls, ascenseurs, escalators, lieux), les couloirs de plan.js pour aller
// de l'un à l'autre à pied, le plus court chemin, puis des étapes.
import { TOURS, tour, niveauReel, LIEUX, MUSEE, VUE, VITRES, ESCALATORS, PARKING, PORTE1, PORTAIL, NIVEAUX, attente } from './donnees.js';
import { chemin } from './plan.js';
import { BOUTIQUES } from './boutiques.js';

const long = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
const net = p => p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > .5);
const FAIR = n => n === 'M2' || n === 'S2';
// « je suis à l'étage… » : le milieu de l'étage, sur un couloir
const MILIEU = n => n === 'GF' ? [-62, -384] : n === 'B1' ? [-90, -394] : n === 'B2' ? [-86, -395] : FAIR(n) ? [-62, -478] : /^P[1-4]$/.test(n) ? [-64, -401.5] : [-62, -414];

// chemins à l'intérieur des réceptions, de l'ascenseur du bas à celui des chambres (place estimée)
const LOBBY = { zamzam: [[-108.5, -436], [-126, -444]], hajar: [[-17.4, -434], [-4, -446]], marwa: [[-16, -370]], safa: [[-108.5, -364], [-122, -358]], horloge: [[-56, -489]], maqam: [] };
const AJYAD = [[4, -210], [40, -258], [52, -300], [80, -372], [98, -418], [90, -431]];
const KHALIL = [[-100, -212], [-150, -276], [-178, -328], [-212, -386], [-234, -424]];
// boutiques du dehors : de la porte 1, ou de la sortie des tours, jusqu'à la façade ouest que l'on longe sans entrer
const PAR_HARAM = [[-44, -215], [-98, -256], [-149, -284.5]], PAR_SORTIE = [[-62, -302], [-84, -296.5], [-114, -293], [-134, -278.5], [-149, -284.5]];
const TAXI_EST = [-27.3, -404]; // les taxis s'arrêtent des deux côtés de la route : on reste sur le trottoir de sa tour
const COMMUNS = ['B2', 'B1', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12']; // étages demandés à « l'ascenseur le plus proche »

function graphe(T, dep, O) {
  const N = {}, E = [];
  // va : nom de l'étape qui mène à ce point ; prive : on n'y arrive pas à pied par les couloirs ; clos : on n'en repart pas par les couloirs
  const noeud = (id, p, n, va = '', o = {}) => { N[id] = { id, p, n, va, ...o }; return id; }, seul = { prive: 1, clos: 1 };
  const lien = (a, b, o) => { if (!N[a] || !N[b]) return; E.push({ a, b, ...o }); if (!o.seul) E.push({ a: b, b: a, ...o, inv: 1, pts: o.pts && [...o.pts].reverse(), cle: o.cleInv || o.cle }); };
  const marche = (a, b, cle, cleInv, pts, o = {}) => lien(a, b, { type: 'marche', cle, cleInv, pts, n: N[a]?.n, w: long(pts), ...o });
  const asc = (a, b, cle, L, o = {}) => lien(a, b, { type: 'asc', cle, lift: L, w: 90 + 6 * Math.abs((niveauReel(N[a].n)?.n ?? 16) - (niveauReel(N[b].n)?.n ?? 16)), ...o });
  const tous = (k, L, l, cle, o) => l.forEach((a, i) => l.slice(i + 1).forEach(b => asc(k + a, k + b, cle, L, o))); // un groupe d'ascenseurs relie tous ses étages

  noeud('haram', PORTE1, 'GF', '', seul); noeud('portail', PORTAIL, 'GF', 'versSortie');
  marche('haram', 'portail', 'sortirHaram', 'versHaram', [PORTE1, [-42, -215], [-53, -270], PORTAIL], { dehors: 1 });

  // escalators : un pied et une tête chacun ; de l'un au suivant, on fait le tour à pied. Celui du B2 à l'esplanade ne sert qu'à qui est déjà au B2
  const auB2 = dep === 'B2' || dep === 'taxi' || dep === 'parking' && (O.parc || LIEUX.parking.n) === 'B2' || dep === 'voiture' && O.voiture === 'B2';
  ESCALATORS.forEach((s, i) => {
    if (s.monte) { if (!auB2) return; noeud('k0', s.p0, s.de, 'versEscB2', { ou: s.ou }); noeud('k1', s.p1, s.a, '', seul); lien('k0', 'k1', { type: 'esc', cle: 'escB2', esc: i, w: 60, seul: 1 }); marche('k1', 'haram', 'versHaramB2', '', [s.p1, [-17, -245], [-28, -215], [-38, -190]], { seul: 1 }); marche('k1', 'portail', 'versEntree', '', [s.p1, [-30, -262], [-47, -300], PORTAIL], { seul: 1 }); return; }
    const va = (n, u) => N[u.id]?.esc ? 'suite' : n === 'GF' ? 'versEsc' : 'chercheEsc'; noeud('b' + i, s.p0, s.de, u => va(s.de, u), { esc: 1, ou: s.ou }); noeud('h' + i, s.p1, s.a, u => va(s.a, u), { esc: 1, ou: s.ou }); lien('b' + i, 'h' + i, { type: 'esc', cle: 'esc', esc: i, w: s.de === 'B2' ? 140 : s.sur > 1 ? 40 : 60 }); // au B2, l'ascenseur le plus proche est plus simple à trouver
  });

  const parc = PARKING.includes(O.parc) ? O.parc : LIEUX.parking.n; // niveau du parking où l'on va ou d'où l'on vient
  for (const k in LIEUX) if (!N[k]) noeud(k, k === 'taxi' && T && (T.id === 'marwa' || T.id === 'hajar') ? TAXI_EST : LIEUX[k].p, k === 'parking' ? parc : k === 'wc' && dep === 'P4' ? 'P4' : LIEUX[k].n, k);
  if (O.voiture) noeud('voiture', PARKING.includes(O.voiture) ? LIEUX.parking.p : MILIEU(O.voiture), O.voiture, 'voiture');

  // commerces utiles : ceux du dedans se rejoignent par les couloirs, ceux du dehors en longeant les tours
  for (const B of BOUTIQUES) if (!B.but) {
    if (!B.dehors) { noeud(B.id, B.p, B.n, 'boutique', { bout: B.id }); continue; }
    noeud(B.id, B.p, B.n, '', seul); for (const [a, pts, cle] of [['haram', PAR_HARAM, 'boutique'], ['portail', PAR_SORTIE, 'boutiqueS']]) marche(a, B.id, cle, '', [N[a].p, ...pts, B.p], { dehors: 1, seul: 1, bout: B.id });
  }

  // ascenseurs réservés au musée, et ceux qui montent à P13
  for (const [k, L, bas, haut, monte] of [['m', { ...MUSEE, id: 'musee' }, 'versMusee', 'chercheMusee', 'ascMusee'], ['w', { ...VUE, id: 'vue' }, 'versVue', 'chercheVue', 'ascVue']]) { const f = attente(L); for (const n of L.arrets) noeud(k + n, f, n, n === 'GF' ? bas : haut); tous(k, L, L.arrets, monte); }
  // ascenseurs vitrés du centre commercial
  VITRES.forEach((L, j) => { const f = attente(L), k = 'v' + j; for (const n of L.arrets) noeud(k + n, f, n, n === 'GF' ? 'versVitre' : 'chercheVitre'); tous(k, L, L.arrets, 'ascVitre', { w: 230 }); });
  // ascenseurs communs, pour qui n'a pas d'ascenseur direct : ceux de Zamzam
  { const Z = tour('zamzam'), L = { ...Z.a, id: 'zamzam' }, f = attente(Z.a); for (const n of ['GF', ...COMMUNS]) noeud('g' + n, f, n, n === 'GF' ? 'versGen' : 'chercheGen'); for (const n of COMMUNS) asc('gGF', 'g' + n, 'ascGen', L, { w: 175 }); }
  // de l'autre côté de la route, pour le parking : ceux de Hajar
  { const H = tour('hajar'), L = { ...H.a, id: 'hajar' }, f = attente(H.a), l = ['B2', 'B1', 'GF'], v = { v: 'hajar' }; for (const n of l) noeud('q' + n, f, n, n === 'GF' ? 'versAutre' : 'chercheAsc', v); tous('q', L, l, 'ascGen', { w: 175 }); }

  if (T) {
    const f = attente(T.a), A = { ...T.a, id: T.id }, aile = T.cote === 'ajyad' || T.cote === 'khalil', l = T.arrets.filter(n => !T.sansAcces?.includes(n));
    for (const n of l) noeud('a' + n, f, n, n !== 'GF' ? 'chercheAsc' : u => u.id === 'portail' ? aile ? 'versAile' : 'versAsc' : 'versAscIci');
    if (aile) { const c = T.cote; marche('haram', 'aGF', c, c + 'Inv', [PORTE1, ...(c === 'ajyad' ? AJYAD : KHALIL), f], { dehors: 1 }); }
    if (T.un) { // une seule cabine du niveau du Haram à la chambre
      noeud('chambre', f, 'CH', '', seul); noeud('recep', [f[0], f[1] + 5], T.rec, 'recep', seul); tous('a', A, l, 'ascUn'); for (const n of l) asc('a' + n, 'chambre', 'ascUn', A); marche('a' + T.rec, 'recep', 'recep', 'chercheAsc', [f, N.recep.p]);
    } else {
      const R = T.rec || 'P5', fb = attente(T.b), dans = [f, ...LOBBY[T.id], fb], B = { ...T.b, id: T.id, chambres: 1 };
      noeud('b', fb, R, '', seul); noeud('chambre', fb, 'CH', '', seul); noeud('recep', fb, R, '', seul); tous('a', A, l, 'asc1');
      marche('a' + R, 'b', 'changer', 'ressortir', dans); marche('a' + R, 'recep', 'recep', 'ressortir', dans, { w: long(dans) + 1 }); marche('b', 'recep', 'recep', 'changer', [fb, fb], { w: 1 }); asc('b', 'chambre', 'asc2', B);
    }
    if (N.aS2) { noeud('priereS2', [-80, -482], 'S2', '', seul); marche('aS2', 'priereS2', 'priereS2', 'chercheAsc', [f, [-56, -489], N.priereS2.p]); }
  }

  // restaurants d'un autre hôtel : on prend les ascenseurs de sa tour
  for (const [k, id, but, p] of [['y', 'marwa', 'albayt', [-16, -352]], ['z', 'horloge', 'terrasseF', [-72, -478]]]) {
    const H = tour(id), n = H.rec, f = attente(H.a), dans = LOBBY[id], v = { v: id }; noeud(but, p, n, but, seul);
    if (T === H) { marche('a' + n, but, but, 'chercheAsc', [f, ...dans, p]); marche('b', but, but, 'changer', [N.b.p, p], { w: 14 }); continue; }
    noeud(k + 'GF', f, 'GF', 'versAutre', v); noeud(k + n, f, n, 'chercheAutre', v); asc(k + 'GF', k + n, 'ascAutre', { ...H.a, id }, v); marche(k + n, but, but, 'chercheAutre', [f, ...dans, p], v);
    if (k === 'y') for (const q of ['aP11', 'gP11', 'h11', 'shorfa']) if (N[q]?.n === 'P11') marche(q, but, but, 'chercheGen', net([...chemin(N[q].p, f, 'P11'), ...dans, p]));
  }

  if (niveauReel(dep)) { // « je suis à l'étage… »
    noeud('ici', MILIEU(dep), dep, '', { prive: 1 });
    if (FAIR(dep)) { const H = tour('horloge'), f = attente(H.a); if (T !== H) { noeud('f' + dep, f, dep, 'chercheGen'); noeud('fGF', f, 'GF', '', { prive: 1 }); asc('f' + dep, 'fGF', 'ascGen', { ...H.a, id: 'horloge' }); if (dep === 'S2') asc('fS2', 'zM2', 'ascAutre', { ...H.a, id: 'horloge' }, { v: 'horloge' }); } if (dep === 'M2') { marche('ici', 'terrasseF', 'terrasseF', '', [N.ici.p, N.terrasseF.p], { seul: 1 }); if (T === H) marche('ici', 'b', 'changer', '', [N.ici.p, N.b.p], { seul: 1 }); } }
    if (dep === 'P11') marche('ici', 'albayt', 'albayt', '', net([...chemin(N.ici.p, attente(tour('marwa').a), dep), ...LOBBY.marwa, N.albayt.p]), { seul: 1 });
  }
  return { N, E };
}
const FINS = new Set(['infos', 'courses', 'manger', 'wc', 'priereH', 'priereF', 'priereS2', 'taxi', 'parking', 'voiture', 'musee', 'recep', 'shorfa', 'albayt', 'terrasseF', 'p13', ...BOUTIQUES.map(b => b.id)]); // on y arrive, on n'y passe pas
const RESERVES = { mGF: ['musee'], wGF: ['p13'], yGF: ['albayt'], zGF: ['terrasseF'] };
const PAS = 6; // un peu de peine par marche, pour ne pas couper un même chemin en deux étapes

// mode : auto (le plus simple), esc (l'escalator dès qu'il existe), asc (sans escalator : fauteuil, poussette, valises)
// rend { etapes: [{ type, cle, n, de, a, pts, lift, escs, dehors, v, ou, bout }], but, poids } ou null si le but n'existe pas pour cette tour
export function trajet(dep, but, T, mode = 'auto', O = {}) {
  if (T?.id === 'horloge' && (but === 'priereH' || but === 'priereF')) but = 'priereS2';
  const { N, E } = graphe(T, dep, O), d0 = niveauReel(dep) ? 'ici' : dep; if (!N[d0] || !N[but]) return null; if (d0 === but) return { etapes: [], but };
  const D = { [d0]: 0 }, avant = {}, fait = new Set(), voir = (u, e, w) => { if (!fait.has(e.b) && D[u] + w < (D[e.b] ?? 1e9)) { D[e.b] = D[u] + w; avant[e.b] = e; } };
  for (;;) {
    let u = null; for (const k in D) if (!fait.has(k) && (u === null || D[k] < D[u])) u = k; if (u === null || u === but) break; fait.add(u);
    if (u !== d0 && (FINS.has(u) || RESERVES[u] && !RESERVES[u].includes(but) && avant[u].type !== 'asc')) continue;
    for (const e of E) if (e.a === u && !(mode === 'asc' && e.type === 'esc')) voir(u, e, e.w + (e.type === 'asc' && mode === 'esc' ? 2000 : 0));
    const a = N[u]; if (!a.clos) for (const k in N) { const b = N[k]; if (k === u || b.n !== a.n || b.prive || fait.has(k) || mode === 'asc' && b.esc) continue; const pts = chemin(a.p, b.p, a.n); if (!pts) continue; const cle = typeof b.va === 'function' ? b.va(a) : b.va; voir(u, { a: u, b: k, type: 'marche', cle, pts, v: b.v, ou: b.ou, bout: b.bout }, long(pts) + (cle === 'suite' ? 0 : PAS)); }
  }
  if (!(but in avant)) return null;
  const L = []; for (let u = but; u !== d0; u = avant[u].a) L.unshift(avant[u]);
  const etapes = [];
  for (const e of L) {
    const de = N[e.a], a = N[e.b], p = etapes.at(-1);
    if (e.cle === 'suite') continue; // d'un escalator au suivant : dans la même étape
    if (e.type === 'esc' && p?.type === 'esc') { p.escs.push([e.esc, e.inv ? -1 : 1]); p.a = a.n; continue; } // plusieurs escalators de suite : une seule étape
    if (e.type === 'marche' && long(e.pts) < 3) continue;
    const parvis = e.cle === 'versHaram'; // au retour, on suit le parvis de la maquette ouverte : les tours ne cachent pas le chemin
    etapes.push({ type: e.type, cle: e.cle, n: de.n, de: de.n, a: a.n, pts: parvis ? [PORTAIL, [-53, -270], [-42, -222], [-38, -196]] : e.pts && net(e.pts), lift: e.lift, escs: e.type === 'esc' ? [[e.esc, e.inv ? -1 : 1]] : undefined, dehors: !!e.dehors && !parvis, v: e.v, ou: e.ou, bout: e.bout, sens: e.type === 'marche' ? 0 : Math.sign(rang(a.n) - rang(de.n)) });
  }
  if (but === 'recep' && etapes.at(-1)?.cle === 'changer') etapes.at(-1).cle = 'recep';
  return { etapes, but, poids: D[but] };
}
// les deux façons de faire, quand elles existent : { asc, esc } ; null si l'escalator ne change rien
export function variantes(dep, but, T, O) { const e = trajet(dep, but, T, 'esc', O); if (!e?.etapes.some(s => s.type === 'esc')) return null; const a = trajet(dep, but, T, 'asc', O); return a?.etapes.length ? { asc: a, esc: e } : null; }
export const rang = n => n === 'CH' ? 20 : niveauReel(n)?.n ?? 0;
export const DEPARTS = ['haram', 'chambre', ...NIVEAUX.map(n => n.id), 'S2', 'M2'];
export const BUTS = ['haram', 'chambre', 'recep', 'infos', 'courses', 'manger', 'priereH', 'priereF', 'wc', 'taxi', 'parking', 'voiture', 'musee', 'p13', 'shorfa', 'albayt', 'terrasseF', ...BOUTIQUES.filter(b => !b.but).map(b => b.id)];
export { TOURS };
