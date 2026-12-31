// Calcul d'un trajet dans les tours : un petit graphe (parvis, halls, ascenseurs, escalators), le plus court chemin, puis des étapes.
import { TOURS, tour, niveauReel, LIEUX, MUSEE, VUE, VITRES, ESCALATORS, PARKING, PORTE1, PORTAIL, NIVEAUX } from './donnees.js';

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
const PARVIS_B2 = [[-101, -298], [-84, -296], [-62, -262], [-46, -215], [-41, -196]]; // du haut de l'escalator du B2 à la porte 1
const COMMUNS = ['B2', 'B1', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12']; // étages demandés à « l'ascenseur le plus proche »

function graphe(T, dep, O) {
  const N = {}, E = [];
  const noeud = (id, p, n) => { N[id] = { id, p, n }; return id; };
  const lien = (a, b, o) => { if (!N[a] || !N[b]) return; E.push({ a, b, ...o }); if (!o.seul) E.push({ a: b, b: a, ...o, inv: 1, pts: o.pts && [...o.pts].reverse(), cle: o.cleInv || o.cle }); };
  const marche = (a, b, cle, cleInv, pts, o = {}) => { if (!N[a] || !N[b]) return; const p = pts || parGalerie(N[a].p, N[b].p); lien(a, b, { type: 'marche', cle, cleInv, pts: p, n: N[a].n, w: long(p), ...o }); };
  const asc = (a, b, cle, L, o = {}) => lien(a, b, { type: 'asc', cle, lift: L, w: 90 + 6 * Math.abs((niveauReel(N[a].n)?.n ?? 16) - (niveauReel(N[b].n)?.n ?? 16)), ...o });
  const droit = (a, b) => [N[a].p, N[b].p];

  noeud('haram', PORTE1, 'GF'); noeud('portail', PORTAIL, 'GF');
  marche('haram', 'portail', 'sortirHaram', 'versHaram', [PORTE1, [-44, -215], [-58, -275], PORTAIL], { dehors: 1 });

  // escalators : un point par étage, là où l'on pose le pied
  ESCALATORS.forEach((s, i) => { if (s.monte) return; if (!N['e' + s.de]) noeud('e' + s.de, [s.x, s.y0], s.de); if (!N['e' + s.a]) noeud('e' + s.a, [s.x, s.y1], s.a); lien('e' + s.de, 'e' + s.a, { type: 'esc', cle: 'esc', esc: i, w: s.sur ? 45 : 320 }); }); // un escalator jamais signalé n'est proposé que si on le demande
  { const g = ESCALATORS.find(s => s.de === 'GF'); N.eGF.p = [g.x, g.y0]; }
  { const i = ESCALATORS.findIndex(s => s.monte), s = ESCALATORS[i]; noeud('k0', [s.x, s.y0], 'B2'); noeud('k1', [s.x, s.y1], 'GF'); lien('k0', 'k1', { type: 'esc', cle: 'escB2', esc: i, w: 60, seul: 1 }); marche('k1', 'haram', 'versHaramB2', '', [N.k1.p, ...PARVIS_B2], { seul: 1 }); marche('k1', 'portail', 'versEntree', '', [N.k1.p, [-101, -298], [-84, -296], [-72, -308], PORTAIL], { seul: 1 }); }
  marche('portail', 'eGF', 'versEsc', 'versSortie', [PORTAIL, [HALL, -342], [HALL, -376], N.eGF.p]);

  const parc = PARKING.includes(O.parc) ? O.parc : LIEUX.parking.n, garee = PARKING.includes(O.voiture); // niveau du parking où l'on va ou d'où l'on vient
  for (const k in LIEUX) if (!N[k]) noeud(k, LIEUX[k].p, k === 'parking' ? parc : LIEUX[k].n);
  if (O.voiture) noeud('voiture', garee ? LIEUX.parking.p : [HALL, -404], O.voiture);
  const auParc = a => { const q = N[a].p; return q[0] < -85 && q[1] < -420 ? [q, [-92, -450], LIEUX.parking.p] : net([...parGalerie(q, [HALL, -434]), [-92, -448], LIEUX.parking.p]); }, VERS_K0 = [LIEUX.parking.p, [-92, -448], [HALL, -430], [HALL, -414], [-92, -380], [-101, -366], N.k0.p]; // le parking est derrière les ascenseurs de l'Horloge
  marche('eP1', 'courses', 'courses', 'chercheEsc'); marche('eP3', 'manger', 'manger', 'chercheEsc', droit('eP3', 'manger')); marche('eP4', 'wc', 'wc', 'chercheEsc', droit('eP4', 'wc'));
  marche('eP9', 'priereH', 'priereH', 'chercheEsc'); marche('eP9', 'musee', 'musee', 'chercheEsc', [N.eP9.p, [-88, -404], [-88, -456], N.musee.p]); marche('eP10', 'priereF', 'priereF', 'chercheEsc', [N.eP10.p, [HALL, -418], [HALL, -370], N.priereF.p]); marche('eP11', 'shorfa', 'shorfa', 'chercheEsc');
  marche('portail', 'infos', 'infos', 'versSortie', [PORTAIL, [HALL, -342], [HALL, -372], N.infos.p]); marche('eGF', 'infos', 'infos', 'versEsc', [N.eGF.p, [HALL, -378], N.infos.p]);
  marche('taxi', 'k0', 'versEscB2', '', [N.taxi.p, [-92, -376], [-101, -366], N.k0.p], { seul: 1 }); if (parc === 'B2') marche('parking', 'k0', 'versEscB2', '', VERS_K0, { seul: 1 });

  // ascenseurs réservés au musée, et ceux qui montent à P13
  for (const [k, L, bas, haut, but] of [['m', { ...MUSEE, id: 'musee' }, 'versMusee', 'ascMusee', 'musee'], ['w', { ...VUE, id: 'vue' }, 'versVue', 'ascVue', 'p13']]) {
    const f = devant(L); for (const n of L.arrets) noeud(k + n, f, n); marche('portail', k + 'GF', bas, 'versSortie', [PORTAIL, [HALL, -342], [HALL, -444], f]); marche('eGF', k + 'GF', bas, 'versEsc', [N.eGF.p, [HALL, -384], [HALL, -444], f]); marche('infos', k + 'GF', bas, 'infos', [N.infos.p, [HALL, -376], [HALL, -444], f]); asc(k + 'GF', k + L.arrets[1], haut, L);
    if (k === 'm') marche('mP9', 'musee', 'musee', 'chercheMusee', [f, [-60, -444], [-84, -452], N.musee.p]); else marche('wP13', 'p13', 'p13', 'chercheVue', [f, [HALL, -444], [HALL, -352], N.p13.p]); void but;
  }
  // ascenseurs vitrés du centre commercial
  { const f = devant(VITRES), L = { ...VITRES, id: 'vitres' }; for (const n of VITRES.arrets) noeud('v' + n, f, n); marche('portail', 'vGF', 'versVitre', 'versSortie', [PORTAIL, [HALL, -342], [HALL, -428], f]); marche('eGF', 'vGF', 'versVitre', 'versEsc', [N.eGF.p, [HALL, -384], [HALL, -428], f]); VITRES.arrets.forEach((a, i) => VITRES.arrets.slice(i + 1).forEach(b => asc('v' + a, 'v' + b, 'ascVitre', L, { w: 230 }))); marche('vP1', 'courses', 'courses', 'chercheVitre'); marche('vP3', 'manger', 'manger', 'chercheVitre', [f, [-76, -424], N.manger.p]); marche('vP4', 'wc', 'wc', 'chercheVitre', [f, [HALL, -426], N.wc.p]); }

  // ascenseurs communs, pour qui n'a pas d'ascenseur direct : ceux de Zamzam
  const Z = tour('zamzam'), gen = { ...Z.a, id: 'zamzam' }, fz = devant(Z.a);
  for (const n of ['GF', ...COMMUNS]) noeud('g' + n, fz, n); for (const n of COMMUNS) asc('gGF', 'g' + n, 'ascGen', gen, { w: 175 });
  marche('portail', 'gGF', 'versGen', 'versSortie', [PORTAIL, [HALL, -342], [HALL, fz[1]], fz]); marche('eGF', 'gGF', 'versGen', 'versEsc', [N.eGF.p, [HALL, -384], [HALL, fz[1]], fz]); marche('infos', 'gGF', 'versGen', 'infos'); for (const k of ['m', 'w']) marche('gGF', k + 'GF', k === 'm' ? 'versMusee' : 'versVue', 'versGen');
  marche('gP9', 'priereH', 'priereH', 'chercheGen'); marche('gP10', 'priereF', 'priereF', 'chercheGen'); marche('gP11', 'shorfa', 'shorfa', 'chercheGen'); marche('gB2', 'taxi', 'taxi', 'chercheGen'); marche('g' + parc, 'parking', 'parking', 'chercheGen', auParc('g' + parc)); if (parc === 'B1') marche('eB1', 'parking', 'parking', 'chercheEsc', auParc('eB1'));
  for (const n of ['P9', 'P10', 'P11', 'B1']) marche('g' + n, 'e' + n, 'chercheEsc', 'chercheGen'); if (O.voiture) marche('g' + O.voiture, 'voiture', 'voiture', 'chercheGen', garee ? auParc('g' + O.voiture) : undefined); marche('e' + O.voiture, 'voiture', 'voiture', 'chercheEsc', O.voiture === 'B1' ? auParc('eB1') : undefined); marche('v' + O.voiture, 'voiture', 'voiture', 'chercheVitre'); if (O.voiture === 'B2') marche('voiture', 'k0', 'versEscB2', '', VERS_K0, { seul: 1 });

  if (T) {
    const f = devant(T.a), A = { ...T.a, id: T.id };
    for (const n of T.arrets) noeud('a' + n, f, n);
    if (T.un) { // une seule cabine du niveau du Haram à la chambre, entrée par la rue Ajyad
      noeud('chambre', f, 'CH'); noeud('recep', [74, -440], T.rec);
      marche('haram', 'aGF', 'ajyad', 'ajyadInv', [PORTE1, ...AJYAD, f], { dehors: 1 });
      marche('portail', 'aGF', 'versAile', 'versSortie', [PORTAIL, [HALL, -342], ...coude(f), f], { w: 420 });
      asc('aGF', 'chambre', 'ascUn', A); asc('aGF', 'aP5', 'ascUn', A); asc('aP5', 'chambre', 'ascUn', A); marche('aP5', 'recep', 'recep', 'chercheAsc', droit('aP5', 'recep'));
    } else {
      const aile = T.id === 'maqam', R = T.rec || 'P5', fb = devant(T.b), dans = [f, ...LOBBY[T.id], fb], B = { ...T.b, id: T.id, chambres: 1 };
      noeud('b', fb, R); noeud('chambre', fb, 'CH'); noeud('recep', fb, R);
      if (aile) { marche('haram', 'aGF', 'khalil', 'khalilInv', [PORTE1, ...KHALIL, f], { dehors: 1 }); marche('portail', 'aGF', 'versAile', 'versSortie', [PORTAIL, [HALL, -342], ...coude(f), f], { w: 420 }); }
      else marche('portail', 'aGF', 'versAsc', 'versSortie', [PORTAIL, [HALL, -342], [HALL, f[1]], f]);
      for (const n of T.arrets) if (n !== 'GF') asc('aGF', 'a' + n, 'asc1', A);
      const autres = T.arrets.filter(n => n !== 'GF'); for (let i = 0; i < autres.length; i++) for (let j = i + 1; j < autres.length; j++) asc('a' + autres[i], 'a' + autres[j], 'asc1', A);
      marche('a' + R, 'b', 'changer', 'ressortir', dans); marche('a' + R, 'recep', 'recep', 'ressortir', dans, { w: long(dans) + 1 }); marche('b', 'recep', 'recep', 'changer', droit('b', 'recep'), { w: 1 });
      asc('b', 'chambre', 'asc2', B);
    }
    marche('aGF', 'eGF', 'versEsc', 'versAscIci', net([f, ...[...coude(f)].reverse(), [HALL, -384], N.eGF.p])); marche('aGF', 'infos', 'infos', 'versAscIci'); marche('aGF', 'vGF', 'versVitre', 'versAscIci'); for (const k of ['m', 'w']) marche('aGF', k + 'GF', k === 'm' ? 'versMusee' : 'versVue', 'versAscIci');
    marche('aGF', 'gGF', 'versGen', 'versAscIci'); // au même endroit pour Zamzam : pas d'étape
    for (const [n, b] of [['P9', 'priereH'], ['P10', 'priereF'], ['P3', 'manger'], ['P4', 'wc'], ['B2', 'taxi'], [parc, 'parking'], ['P11', 'shorfa'], ['P9', 'eP9'], ['P10', 'eP10'], ['P11', 'eP11'], ['P3', 'eP3'], ['P4', 'eP4']]) marche('a' + n, b, b[0] === 'e' ? 'chercheEsc' : b, 'chercheAsc', b === 'parking' && N['a' + n] ? auParc('a' + n) : undefined);
    if (O.voiture) marche('a' + O.voiture, 'voiture', 'voiture', 'chercheAsc', garee && N['a' + O.voiture] ? auParc('a' + O.voiture) : undefined);
    if (N.aS2) { noeud('priereS2', [-70, -482], 'S2'); marche('aS2', 'priereS2', 'priereS2', 'chercheAsc', [f, [-94, -450], [-94, -480], N.priereS2.p]); }
  }

  // restaurants d'un autre hôtel : on prend les ascenseurs de sa tour
  for (const [k, id, but, p] of [['y', 'marwa', 'albayt', [-16, -352]], ['z', 'horloge', 'terrasseF', [-70, -478]]]) {
    const H = tour(id), n = H.rec, dans = k === 'y' ? [[-38, -361]] : [[-94, -450], [-94, -478]]; noeud(but, p, n);
    if (T === H) { marche('a' + n, but, but, 'chercheAsc', [N['a' + n].p, ...dans, p]); marche('b', but, but, 'changer', [N.b.p, p], { w: 14 }); continue; }
    const f = devant(H.a), L = { ...H.a, id }; noeud(k + 'GF', f, 'GF'); noeud(k + n, f, n); const v = { v: id }; marche('portail', k + 'GF', 'versAutre', 'versSortie', [PORTAIL, [HALL, -342], [HALL, f[1]], f], v); marche('eGF', k + 'GF', 'versAutre', 'versEsc', undefined, v); if (T) marche('aGF', k + 'GF', 'versAutre', 'versAscIci', undefined, v); marche('gGF', k + 'GF', 'versAutre', 'versGen', undefined, v); marche('infos', k + 'GF', 'versAutre', 'infos', undefined, v);
    asc(k + 'GF', k + n, 'ascAutre', L, v); marche(k + n, but, but, 'chercheAutre', [f, ...dans, p], v); if (k === 'y') for (const q of ['aP11', 'gP11', 'eP11', 'shorfa']) if (N[q]) marche(q, but, but, 'chercheGen', net([...parGalerie(N[q].p, f), ...dans, p]));
  }

  // « je suis à l'étage… » : un point au milieu de l'étage, d'où l'on rejoint l'ascenseur ou l'escalator utile
  if (niveauReel(dep)) {
    const F = dep === 'M2' || dep === 'S2', c = F ? [-94, -474] : [HALL, dep === 'GF' ? -366 : -400], H = tour('horloge'); noeud('ici', c, dep);
    const vers = (b, cle, pts) => marche('ici', b, cle, cle, pts);
    if (F) { const h = devant(H.a); if (T?.id !== 'horloge') { noeud('h' + dep, h, dep); noeud('hGF', h, 'GF'); asc('h' + dep, 'hGF', 'ascGen', { ...H.a, id: 'horloge' }); marche('hGF', 'portail', 'versSortie', 'versGen'); for (const [b, cle] of [['gGF', 'versGen'], ['eGF', 'versEsc'], ['mGF', 'versMusee'], ['wGF', 'versVue'], ['infos', 'infos'], ['aGF', 'versAscIci'], ['vGF', 'versVitre'], ['yGF', 'versAutre']]) marche('hGF', b, cle, 'versGen', undefined, b === 'yGF' ? { v: 'marwa' } : {}); vers('h' + dep, 'chercheGen', [c, [-94, -450], h]); if (dep === 'M2') vers('terrasseF', 'terrasseF', [c, N.terrasseF.p]); } else { vers('a' + dep, 'chercheAsc', [c, [-94, -450], h]); if (dep === 'M2') { vers('b', 'changer', [c, [-94, -480], N.b.p]); vers('terrasseF', 'terrasseF', [c, N.terrasseF.p]); } } }
    else {
      const bas = dep === 'GF'; vers('a' + dep, bas ? 'versAscIci' : 'chercheAsc'); if (bas || !N['a' + dep]) vers('g' + dep, bas ? 'versGen' : 'chercheGen'); vers('v' + dep, bas ? 'versVitre' : 'chercheVitre'); vers('e' + dep, bas ? 'versEsc' : 'chercheEsc');
      if (bas) { vers('portail', 'versSortie', [c, [HALL, -342], PORTAIL]); vers('mGF', 'versMusee'); vers('wGF', 'versVue'); for (const [k, id] of [['y', 'marwa'], ['z', 'horloge']]) marche('ici', k + 'GF', 'versAutre', 'versAutre', undefined, { v: id }); }
      if (dep === 'P13') vers('wP13', 'chercheVue'); if (dep === 'P11') vers('albayt', 'albayt', [c, [HALL, -376], [-38, -376], [-38, -361], N.albayt.p]);
      if (dep === 'B2') vers('k0', 'versEscB2', [c, [-92, -380], [-101, -366], N.k0.p]);
      for (const k in LIEUX) if (!['haram', 'portail'].includes(k) && N[k].n === dep) vers(k, k, k === 'musee' ? [c, [-88, -404], [-88, -456], N.musee.p] : k === 'parking' ? auParc('ici') : undefined); if (O.voiture === dep) vers('voiture', 'voiture', garee ? auParc('ici') : undefined);
    }
  }
  return { N, E };
}
const FINS = new Set(['infos', 'courses', 'manger', 'wc', 'priereH', 'priereF', 'priereS2', 'taxi', 'parking', 'voiture', 'musee', 'recep', 'shorfa', 'albayt', 'terrasseF', 'p13']); // on y arrive, on n'y passe pas
const RESERVES = { mGF: ['musee'], wGF: ['p13'], yGF: ['albayt'], zGF: ['terrasseF'] };

// mode : auto (le plus simple), esc (l'escalator dès qu'il existe), asc (sans escalator : fauteuil, poussette, valises)
// rend { etapes: [{ type, cle, n, de, a, pts, lift, escs, dehors, v }], but, poids } ou null si le but n'existe pas pour cette tour
export function trajet(dep, but, T, mode = 'auto', O = {}) {
  if (T?.id === 'horloge' && (but === 'priereH' || but === 'priereF')) but = 'priereS2';
  const { N, E } = graphe(T, dep, O), d0 = niveauReel(dep) ? 'ici' : dep; if (!N[d0] || !N[but]) return null; if (d0 === but) return { etapes: [], but };
  const D = { [d0]: 0 }, avant = {}, fait = new Set(), cout = e => e.w + (e.type === 'asc' && mode === 'esc' ? 2000 : 0);
  for (;;) { let u = null; for (const k in D) if (!fait.has(k) && (u === null || D[k] < D[u])) u = k; if (u === null || u === but) break; fait.add(u); if (u !== d0 && (FINS.has(u) || RESERVES[u] && !RESERVES[u].includes(but) && avant[u].type !== 'asc')) continue; for (const e of E) if (e.a === u && !fait.has(e.b) && !(mode === 'asc' && e.type === 'esc') && D[u] + cout(e) < (D[e.b] ?? 1e9)) { D[e.b] = D[u] + cout(e); avant[e.b] = e; } }
  if (!(but in avant)) return null;
  const L = []; for (let u = but; u !== d0; u = avant[u].a) L.unshift(avant[u]);
  const etapes = [];
  for (const e of L) {
    const de = N[e.a], a = N[e.b], p = etapes.at(-1);
    if (e.type === 'esc' && p?.type === 'esc') { p.escs.push([e.esc, e.inv ? -1 : 1]); p.a = a.n; continue; } // plusieurs escalators de suite : une seule étape
    if (e.type === 'marche' && long(e.pts) < 3) continue;
    const parvis = e.cle === 'versHaram'; // au retour, on suit le parvis de la maquette ouverte : les tours ne cachent pas le chemin
    etapes.push({ type: e.type, cle: e.cle, n: de.n, de: de.n, a: a.n, pts: parvis ? [PORTAIL, [-60, -290], [-46, -222], [-41, -196]] : e.pts && net(e.pts), lift: e.lift, escs: e.type === 'esc' ? [[e.esc, e.inv ? -1 : 1]] : undefined, dehors: !!e.dehors && !parvis, v: e.v, sens: e.type === 'marche' ? 0 : Math.sign(rang(a.n) - rang(de.n)) });
  }
  if (but === 'recep' && etapes.at(-1)?.cle === 'changer') etapes.at(-1).cle = 'recep';
  return { etapes, but, poids: D[but] };
}
// les deux façons de faire, quand elles existent : { asc, esc } ; null si l'escalator ne change rien
export function variantes(dep, but, T, O) { const e = trajet(dep, but, T, 'esc', O); if (!e?.etapes.some(s => s.type === 'esc')) return null; const a = trajet(dep, but, T, 'asc', O); return a?.etapes.length ? { asc: a, esc: e } : null; }
export const rang = n => n === 'CH' ? 20 : niveauReel(n)?.n ?? 0;
export const DEPARTS = ['haram', 'chambre', ...NIVEAUX.map(n => n.id), 'S2', 'M2'];
export const BUTS = ['haram', 'chambre', 'recep', 'infos', 'courses', 'manger', 'priereH', 'priereF', 'wc', 'taxi', 'parking', 'voiture', 'musee', 'p13', 'shorfa', 'albayt', 'terrasseF'];
export { TOURS };
