// L'écran : choix de la tour, destination, étapes, étages. La 3D est dans maquette.js, les trajets dans trajet.js.
import { TOURS, NIVEAUX, SOURCES, MUSEE, PORTAIL, LIEUX, FAIRMONT, HAUT, ESCALATORS, parId, tour } from './donnees.js';
import { trajet, rang } from './trajet.js';
import { TXT, LANGUES, dire, nomHotel, nomTour } from './textes.js';

const $ = s => document.querySelector(s), params = new URLSearchParams(location.search);
const garde = { lire(k, d) { try { return localStorage.getItem('ziyara.' + k) ?? d; } catch { return d; } }, ecrire(k, v) { try { localStorage.setItem('ziyara.' + k, v); } catch { /* sans mémoire, tout marche quand même */ } } };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const ico = (n, m) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'i' + (m ? ' miroir' : '')); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + n); s.append(u); return s; };
const bouton = (c, contenu, f, a = {}) => { const b = el('button', c); b.type = 'button'; b.append(...[contenu].flat().filter(x => x != null)); b.onclick = f; for (const k in a) b.setAttribute(k, a[k]); return b; };

const l0 = (params.get('l') || garde.lire('langue', '') || (navigator.languages || ['fr']).find(l => TXT[l.slice(0, 2)]) || 'fr').slice(0, 2);
const E = { l: TXT[l0] ? l0 : 'fr', tour: null, ecran: 'choix', vue: 'dehors', niveau: null, dep: 'haram', but: null, r: null, i: 0, sexe: garde.lire('tours.sexe', 'h') };
{ const h = location.hash.slice(1), t = tour(h) ? h : garde.lire('tours.tour', ''); if (tour(t)) { E.tour = t; E.ecran = 'accueil'; } else if (t === 'visiteur') { E.tour = 'visiteur'; E.ecran = 'accueil'; } }
const T = () => tour(E.tour) || null, x = () => TXT[E.l], P = $('#panneau');
let M = null;

// ——— Panneau du bas, un écran à la fois ———
function ecran(nom, o = {}) { E.ecran = nom; Object.assign(E, o); dessiner(); }
function dessiner() { const f = document.activeElement, dans = P.contains(f), suite = f?.id === 'bSuite'; P.replaceChildren(...ECRANS[E.ecran]().filter(Boolean)); P.scrollTop = 0; if (dans) ((suite && $('#bSuite')) || P).focus({ preventScroll: true }); barres(); mesurer(); vue3D(); if (E.ecran !== 'trajet') garde.ecrire('tours.trajet', ''); }
const fermer = f => bouton('fx', ico('croix'), f, { 'aria-label': x().fermer });
const tete = (titre, note, f) => { const d = el('div', 'tete'), g = el('div'); g.append(el('h2', '', titre)); if (note) g.append(el('p', 'note', note)); d.append(g); if (f) d.append(fermer(f)); return d; };
const rec = t => t.rec ? t.un ? `${x().receptionA(t.rec)}, ${x().unSeul}` : x().receptionA(t.rec) : `${x().recep} : ${x().aConfirmer}`.replace(' :', E.l === 'fr' ? ' :' : ':');
const voie = t => { const d = el('span', 'voie'), b = s => el('em', '', s), f = () => ico('suite', 1); if (t.un) d.append(b('P0'), f(), b('P5'), f(), x().chambre); else d.append(b('P0'), f(), t.rec ? b(t.rec) : x().recep, f(), x().chambre); return d; };
const choisirTour = id => { E.tour = id; garde.ecrire('tours.tour', id); try { history.replaceState(null, '', id === 'visiteur' ? location.pathname + location.search : '#' + id); } catch { /* cadre fermé */ } ecran('accueil'); };
const partir = (but, dep) => { const t = T(); if (!dep) dep = but === 'haram' && t ? 'chambre' : 'haram'; if (dep === but) dep = but === 'haram' ? 'P0' : 'haram'; const r = trajet(dep, but, t); if (!r || !r.etapes.length) return; Object.assign(E, { dep, but, r, i: 0 }); ecran('trajet'); };

const ECRANS = {
  choix() {
    const u = el('ul', 'tours'); for (const t of TOURS) { const li = el('li'), n = nomTour(t, E.l), b = bouton('', [el('i'), el('b', '', nomHotel(t, E.l)), el('small', '', t.rec ? `${n}, ${t.rec}` : n)], () => choisirTour(t.id), { 'aria-pressed': E.tour === t.id }); b.style.setProperty('--c', t.c); li.append(b); u.append(li); }
    const s = el('li', 'seul'); s.append(bouton('', x().pasIci, () => choisirTour('visiteur'))); u.append(s); return [tete(x().loges, x().logesAide, E.tour ? () => ecran('accueil') : null), u];
  },
  accueil() {
    const t = T(), d = el('div'), b = bouton('maTour', [el('i'), d, ico('suite', 1)], () => ecran('choix'), { 'aria-label': `${x().maTour} : ${t ? nomHotel(t, E.l) : x().visiteur}` }); b.style.setProperty('--c', t?.c || '#b9cdc1'); d.append(el('b', '', t ? nomHotel(t, E.l) : x().visiteur)); d.append(t ? voie(t) : el('span', 'voie', x().pasIci));
    const g = el('div', 'tuiles'), k = (n, i, f, c = '') => g.append(bouton(c, [ico(i), el('span', '', n)], f)); k(x().haram, 'kaabaI', () => partir('haram')); if (t) k(x().chambre, 'lit', () => partir('chambre')); k(x().manger, 'mangerI', () => partir('manger', t ? 'chambre' : 'haram')); k(x().prier, 'tapis', () => t?.id === 'horloge' ? partir('priereH', 'chambre') : ecran('priere', { depP: null })); k(x().wc, 'wc', () => partir('wc', t ? 'chambre' : 'haram')); k(x().taxi, 'voitureI', () => partir('taxi', t ? 'chambre' : 'haram')); k(x().musee, 'heureI', () => partir('musee', 'haram')); k(x().perdu, 'questionI', () => ecran('perdu', { depP: null }), 'perdu');
    const plus = el('div', 'large'); plus.append(el('h2', 'q', x().regles), regles()); return [b, el('h2', 'q', x().aller), g, plus];
  },
  priere() { const d = el('div', 'choix'), dep = E.depP || (T() ? 'chambre' : 'haram'); for (const [b, i, n, s] of [['priereH', 'homme', x().hommes, 'h'], ['priereF', 'femme', x().femmes, 'f']]) d.append(bouton('', [ico(i), n], () => { E.sexe = s; garde.ecrire('tours.sexe', s); M?.habiller(s); partir(b, dep); })); return [tete(x().priereQui, null, () => ecran('accueil')), d]; },
  perdu() {
    if (!E.depP) { const c = cabine(); for (const n of boutonsEtage(true)) c.append(bouton('', n, () => ecran('perdu', { depP: n }))); return [tete(x().perduQ, x().perduA, () => ecran('accueil')), c]; }
    const g = el('div', 'tuiles'), t = T(), n = E.depP, k = (nom, i, b) => { const r = trajet(n, b, t); if (r?.etapes.length) g.append(bouton('', [ico(i), el('span', '', nom)], () => partir(b, n))); }; k(x().haram, 'kaabaI', 'haram'); if (t) { k(x().chambre, 'lit', 'chambre'); k(x().recep, 'cloche', 'recep'); } k(x().manger, 'mangerI', 'manger'); if (t?.id === 'horloge') k(x().prier, 'tapis', 'priereH'); else { k(x().hommes, 'homme', 'priereH'); k(x().femmes, 'femme', 'priereF'); } k(x().wc, 'wc', 'wc'); k(x().taxi, 'voitureI', 'taxi'); if (!t) k(x().musee, 'heureI', 'musee'); return [tete(x().perduOu(n), x().niv[n][0], () => ecran('perdu', { depP: null })), g];
  },
  depart() {
    const d = el('div', 'choix'), t = T(), but = E.but, ok = v => v !== but && trajet(v, but, t)?.etapes.length; for (const [v, i, n] of [['haram', 'kaabaI', x().haram], ['chambre', 'lit', x().chambre]]) if (ok(v)) d.append(bouton('', [ico(i), n], () => partir(but, v), { 'aria-pressed': E.dep === v }));
    const c = cabine(); for (const n of boutonsEtage(true)) if (ok(n)) c.append(bouton('', n, () => partir(but, n), { 'aria-pressed': E.dep === n })); return [tete(x().partir, null, () => ecran('trajet')), d, c];
  },
  niveau() {
    const n = E.niveau, t = T(), [a, b] = x().niv[n], but = { P0: 'haram', P3: 'manger', P4: 'wc', P9: 'priereH', P10: 'priereF', B2: 'taxi', S2: 'priereH' }[n] || (t?.rec === n ? 'recep' : null), r = el('div', 'rang'); if (but) r.append(bouton('gros', [ico('pas'), x().guide], () => { if (n === 'P10') M?.habiller('f'); if (n === 'P9') M?.habiller('h'); partir(but, n === 'P0' ? (t ? 'chambre' : 'P0') : 'haram'); })); if (n !== 'P0') r.append(bouton('gros creux', [ico(rang(n) > 0 ? 'descendre' : 'monter'), rang(n) > 0 ? x().versP0 : 'P0'], () => partir('haram', n)));
    return [tete(`${n} · ${a}`, b, () => { E.vue = 'etages'; ecran('accueil'); }), r, el('p', 'note', x().approx)];
  },
  trajet() {
    const { r, i } = E, e = r.etapes[i], t = T(), [a, b] = dire(E.l, e, t), n = r.etapes.length, nomLieu = v => ({ haram: x().haram, chambre: x().chambre, recep: x().recep, manger: x().manger, priereH: x().hommes, priereF: x().femmes, wc: x().wc, taxi: x().taxi, musee: x().musee })[v] || x().etageN(v);
    const ro = el('div', 'route'), q = el('span', '', nomLieu(E.dep)); ro.append(bouton('', [el('small', '', x().de), q], () => ecran('depart'), { 'aria-label': `${x().partir} ${nomLieu(E.dep)}` }), ico('suite', 1), bouton('', el('span', '', r.but === 'priereS2' ? x().prier : nomLieu(E.but)), () => ecran('accueil'), { 'aria-label': `${x().aller} ${r.but === 'priereS2' ? x().prier : nomLieu(E.but)}` }), fermer(() => ecran('accueil')));
    const av = el('div', 'avance'); r.etapes.forEach((_, j) => av.append(bouton(j < i ? 'vu' : j === i ? 'la' : '', null, () => aller(j), { 'aria-label': x().etape(j + 1, n) })));
    const d = el('div', 'etape'), c = el('div'), s = el('div', 'signe'); if (e.type === 'asc') { s.classList.add('led'); s.id = 'led'; s.append(el('span', '', e.de === 'CH' ? '' : e.de)); if (e.de === 'CH') s.append(ico('lit')); } else s.append(ico(e.type === 'esc' ? 'escalatorI' : icoMarche(e), /gauche|droite/.test(icoMarche(e)) ? 0 : 1)); c.append(el('small', '', x().etape(i + 1, n)), el('h2', '', a), el('p', '', b)); d.append(s, c);
    const k = el('div', 'rang'); k.append(bouton('fx', ico('retour', 1), () => i ? aller(i - 1) : ecran('depart'), { 'aria-label': x().precedent, style: 'width:54px;height:54px' }), bouton('fx', ico('boucle'), () => { M?.rejouer(); $('#bSuite')?.classList.remove('appel'); }, { 'aria-label': x().revoir, style: 'width:54px;height:54px' }), bouton('gros', i < n - 1 ? [x().suivant, ico('suite', 1)] : [ico('oui'), x().fini], () => i < n - 1 ? aller(i + 1) : ecran('accueil'), { id: 'bSuite' }));
    garde.ecrire('tours.trajet', JSON.stringify({ d: E.dep, b: E.but, i, t: Date.now(), o: E.tour })); const tout = el('ol', 'large regles liste'); r.etapes.forEach((s, j) => { const li = el('li', j === i ? 'la' : ''); li.append(bouton('', dire(E.l, s, t)[0], () => aller(j))); tout.append(li); }); return [ro, av, d, k, tout];
  },
  aide() {
    const o = regles(), s = el('div', 'sur'), u = el('ul'); s.append(el('h2', '', x().fiable), el('p', '', x().fiableT)); for (const [n, h] of [...SOURCES, ['OpenStreetMap', 'https://www.openstreetmap.org/#map=18/21.41900/39.82550']]) { const li = el('li'), a = el('a', '', n); a.href = h; a.target = '_blank'; a.rel = 'noopener'; li.append(a); u.append(li); } s.append(el('p', 'note', x().sources), u, el('p', '', '© OpenStreetMap contributors, ODbL'), el('p', '', x().indep)); return [tete(x().regles, null, () => ecran(E.tour ? 'accueil' : 'choix')), o, s];
  },
  langue() { const d = el('div', 'choix'); for (const l in LANGUES) d.append(bouton('', el('span', '', LANGUES[l]), () => { E.l = l; garde.ecrire('langue', l); langue(); ecran(E.avant || 'accueil'); }, { 'aria-pressed': l === E.l, lang: l })); return [tete(x().langue, null, () => ecran(E.avant || 'accueil')), d]; },
};
const icoMarche = e => ({ haram: 'kaabaI', versHaram: 'kaabaI', manger: 'mangerI', wc: 'wc', priereH: 'tapis', priereF: 'tapis', priereS2: 'tapis', taxi: 'voitureI', musee: 'heureI', recep: 'cloche', changer: 'ascenseur', ajyad: 'gauche', khalil: 'droite' })[e.cle] || (e.cle === 'versAsc' ? { gauche: 'gauche', fondGauche: 'gauche', droite: 'droite', fondDroite: 'droite', fond: 'pas' }[T()?.cote] || 'pas' : 'pas');
const regles = () => { const o = el('ol', 'regles'); for (const [a, b] of x().liste) { const li = el('li'); li.append(el('b', '', a), el('span', '', b)); o.append(li); } return o; };
const cabine = () => { const c = el('div', 'cabine'); c.style.setProperty('--n', T()?.id === 'horloge' ? 5 : 7); return c; };
const aller = i => { E.i = i; ecran('trajet'); };
const boutonsEtage = tous => { const l = tous ? ['B2', 'B1', 'P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11'] : ['P11', 'P10', 'P9', 'P5', 'P4', 'P3', 'P2', 'P1', 'P0', 'B2']; if (T()?.id === 'horloge') tous ? l.push('S2', 'M2') : l.splice(3, 0, 'M2', 'S2'); return tous ? l.filter(n => n !== 'B1') : l; };

// ——— Barres posées sur la maquette ———
function barres() {
  const maq = ['accueil', 'niveau', 'choix'].includes(E.ecran) && !!M; $('#vues').hidden = !maq || E.ecran === 'choix'; for (const b of document.querySelectorAll('#vues button')) { b.textContent = x()[b.dataset.v]; b.setAttribute('aria-pressed', E.ecran === 'niveau' ? b.dataset.v === 'etages' : b.dataset.v === E.vue); b.onclick = () => { E.vue = b.dataset.v; ecran('accueil'); }; }
  const g = $('#etg'); g.hidden = !maq || E.ecran !== 'niveau'; const fort = T()?.un ? ['P0', 'P5'] : T() ? ['P0', T().rec] : ['P0']; g.replaceChildren(...boutonsEtage().map(n => bouton(fort.includes(n) ? 'fort' : '', n, () => { if (E.ecran === 'niveau' && E.niveau === n) { E.vue = 'etages'; ecran('accueil'); } else ecran('niveau', { niveau: n }); }, { 'aria-pressed': E.ecran === 'niveau' && E.niveau === n, 'aria-label': `${n}, ${x().niv[n][0]}` })));
  const app = ['trajet', 'depart'].includes(E.ecran); $('#titre').style.visibility = app ? 'hidden' : ''; $('#bAide').hidden = app;
}
function langue() { const h = document.documentElement; h.lang = E.l; h.dir = E.l === 'ar' ? 'rtl' : 'ltr'; $('#titre').textContent = document.title = x().titre; { const r = $('#charge').classList.contains('rate'); $('#chargeT').textContent = r ? x().echec : x().charge; $('#reessai').textContent = x().reessai; } $('#bLangue').textContent = E.l === 'ar' ? 'ع' : E.l.toUpperCase(); $('#bLangue').setAttribute('aria-label', x().langue); $('#bAide').setAttribute('aria-label', x().aide); $('#etg').setAttribute('aria-label', x().etages); }
$('#bAide').onclick = () => ecran('aide'); $('#bLangue').onclick = () => { if (E.ecran !== 'langue') E.avant = E.ecran; ecran('langue'); };

addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape' && !['accueil', 'choix'].includes(E.ecran)) ecran(E.ecran === 'depart' ? 'trajet' : E.tour ? 'accueil' : 'choix'); const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key] * (E.l === 'ar' ? -1 : 1); if (s && E.ecran === 'trajet' && E.r.etapes[E.i + s]) aller(E.i + s); });

// ——— Place libre pour la 3D ———
let cote = false; function mesurer() {
  cote = matchMedia('(min-width:900px),(orientation:landscape) and (max-height:560px)').matches; const s = $('#scene').getBoundingClientRect(), p = cote ? 0 : P.getBoundingClientRect().height, haut = E.ecran === 'trajet' ? parseFloat(getComputedStyle($('#haut')).top) + 6 : $('#haut').getBoundingClientRect().bottom - s.top; for (const q of ['#vues', '#etg']) $(q).style.bottom = p + 12 + 'px'; $('#charge').style.bottom = p + 'px';
  const libre = s.height - p - haut - 34, taille = () => { const n = $('#etg').children.length || 10; return Math.min(44, (libre - (n - 1) * 3 - 14) / n); }; for (const b of [...$('#etg').children]) if (taille() < 33 && /^P[12]$/.test(b.textContent) && b.getAttribute('aria-pressed') !== 'true') b.remove(); const te = Math.max(27, taille()); $('#etg').style.setProperty('--te', te + 'px'); $('#etg').style.setProperty('--ge', te < 34 ? '2px' : '4px'); { const c = $('#bLangue').getBoundingClientRect(); if (M) M.zones.coin = { x: c.left - s.left - 4, y: c.top - s.top - 4, l: c.width + 8, h: c.height + 8, sy: 0 }; } const eg = $('#etg').hidden ? 0 : $('#etg').offsetWidth + 14, rtl = E.l === 'ar'; M?.dimension(s.width, s.height, haut + 2, p + (E.ecran === 'accueil' || E.ecran === 'niveau' ? 66 : 8), rtl ? eg : 0, rtl ? 0 : eg);
}
let cadreT = 0; const recadrer = () => { clearTimeout(cadreT); cadreT = setTimeout(() => { mesurer(); vue3D(true); }, 120); }; addEventListener('resize', recadrer); let hP = 0; new ResizeObserver(() => { const h = P.offsetHeight; if (Math.abs(h - hP) > 3) { hP = h; mesurer(); } }).observe(P);

// ——— Ce que la maquette montre pour chaque écran ———
const pastille = (texte, o = {}) => { const e = o.f ? bouton('et ' + (o.c || ''), null, o.f) : el('span', 'et ' + (o.c || '')); if (o.n) e.append(el('b', '', o.n)); else if (o.coul) e.append(el('i')); if (texte) e.append(el('span', '', texte)); if (o.coul) e.style.setProperty('--c', o.coul); if (E.l === 'ar') e.dir = 'rtl'; return e; };
const bref = n => x().court[n] || '';
const NOMS_COURTS = { zamzam: 'Pullman', hajar: 'Mövenpick', horloge: 'Fairmont', marwa: 'Rotana', safa: 'Raffles', qibla: 'Swissôtel Makkah', maqam: 'Swissôtel Al Maqam' }, nomBref = t => E.l === 'ar' ? nomHotel(t, 'ar') : NOMS_COURTS[t.id];
const SOMMET = { zamzam: [-138, -445, 281], hajar: [2, -455, 281], horloge: [-69, -470, 505], marwa: [-17, -350, 234], safa: [-138, -345, 234], qibla: [78, -452, 234], maqam: [-207, -450, 234] };
let derniere = ''; function vue3D(force) {
  if (!M) return; const t = T(), cle = [E.ecran === 'trajet' ? 'T' + E.dep + E.but + E.i + E.tour : E.ecran === 'niveau' ? 'N' + E.niveau : ['langue', 'aide', 'depart'].includes(E.ecran) ? derniere.split('|')[0] : 'A' + E.vue + E.ecran + (E.depP || ''), E.tour, E.l].join('|'); if (cle === derniere && !force) return; const memeVue = cle.split('|')[0] === derniere.split('|')[0] && cle.split('|')[1] === derniere.split('|')[1]; derniere = cle;
  const L = [];
  if (E.ecran === 'trajet') {
    const e = E.r.etapes[E.i]; if (!memeVue || force) { M.ouvrir(!e.dehors); M.jouer({ ...e, but: E.r.but }, t, { dernier: E.i === E.r.etapes.length - 1 }); led(e); }
    if (e.type === 'marche') { const f = e.pts.at(-1), n = e.dehors ? .3 : e.n, vers = /^vers(Asc|Aile)|cherche(Asc)|changer|ressortir/.test(e.cle) && t; if (e.dehors) { L.push({ id: 'h', el: pastille(x().nord, { c: 'or' }), p: [-37, -160, 58], prio: 4 }); if (t) L.push({ id: 't', el: pastille(nomBref(t), { coul: t.c, c: 'plein' }), p: ['ajyad', 'khalil'].includes(e.cle) ? [f[0], f[1], 26] : SOMMET[t.id], prio: 6 }); else L.push({ id: 't', el: pastille(x().titre, { c: 'or' }), p: [-66, -330, 84], prio: 5 }); }
      else { if (e.cle === 'changer') L.push({ id: 'v', el: pastille(x().chambres, { coul: t.c, c: 'plein' }), p: [t.b.s[0], t.b.s[1], n, 22], prio: 9 }); else if (vers) L.push({ id: 'v', el: pastille(e.cle === 'ressortir' ? bref('P0') + ', P0' : nomHotel(t, E.l), { coul: t.c, c: 'plein' }), p: [t.a.s[0], t.a.s[1], n, 22], prio: 9 }); else { const nb = { versSortie: [x().nord, [PORTAIL[0], PORTAIL[1], n, 20]], versHaram: [x().nord, [-38, -188, n, 26]], versEsc: [bref('P3') + ', P3', [ESCALATORS[0].x, -396, n, 16]], versMusee: [x().musee, [MUSEE.s[0], MUSEE.s[1], n, 21]], versGen: [E.l === 'ar' ? 'زمزم' : 'Zamzam', [-117, -440, n, 22]] }[e.cle]; if (nb) L.push({ id: 'v', el: pastille(nb[0], { c: 'or' }), p: nb[1], prio: 9 }); else if (E.i === E.r.etapes.length - 1) L.push({ id: 'v', el: pastille(dire(E.l, e, t)[0], { c: 'or' }), p: [f[0], f[1], n, 24], prio: 9 }); }
        for (const q of TOURS) if (q !== t && q.arrets.includes(n) && q.cote !== 'ajyad' && q.cote !== 'khalil') L.push({ id: 'q' + q.id, el: pastille(nomBref(q), { coul: q.c }), p: [q.a.s[0], q.a.s[1], n, 22], prio: 2 }); }
    } else { const de = rang(e.de), a = rang(e.a), lo = Math.min(de, a), hi = Math.max(de, a); for (const n of NIVEAUX) if (n.n >= Math.min(lo, 0) - (lo < 0 ? 2 : 0) && n.n >= lo && n.n <= hi) { const id = e.de === 'M2' || e.a === 'M2' || e.de === 'S2' || e.a === 'S2' ? { P8: 'M2', P6: 'S2' }[n.id] || n.id : n.id, bout = id === e.de || id === e.a; L.push({ id: 'n' + n.id, el: pastille(bout ? bref(id) : '', { n: id, c: 'niv' + (id === e.a ? ' ici' : bout ? '' : ' sec') }), p: e.type === 'asc' ? [e.lift.s[0], e.lift.s[1], n.id, 2] : [-40, -403, n.id, 2], colonne: 1, prio: bout ? 9 : 3 }); } if (e.a === 'CH' || e.de === 'CH') L.push({ id: 'ch', el: pastille(x().chambres, { coul: t?.c, c: 'plein' }), p: [e.lift.s[0], e.lift.s[1], (t.un || t.id === 'maqam' ? 192 : HAUT) + 40], colonne: 1, prio: 9 }); }
  } else if (E.ecran === 'niveau') {
    const n = E.niveau; if (!memeVue || force) M.niveau(n, t); for (const q of TOURS) if (q.arrets.includes(n) && (q.sur || n !== 'P5')) L.push({ id: 'q' + q.id, el: pastille(nomBref(q), { coul: q.c, c: q === t ? 'plein' : '' }), p: [q.a.s[0], q.a.s[1], n, 22], prio: q === t ? 9 : 5 });
    const plus = { P0: [[x().nord, [-40, -190, n, 22], 'or'], [bref('P3') + ', P3', [-70, -403, n, 4], '']], P1: [[bref('P3') + ', P3', [-70, -403, n, 4], '']], P2: [[bref('P3') + ', P3', [-70, -403, n, 4], '']], P3: [[bref('P3'), [-98, -402, n, 12], 'or']], P4: [[x().wc, [-44, -412, n, 14], 'or'], [bref('P3'), [-98, -402, n, 12], '']], P9: [[bref('P9'), [-74, -348, n, 12], 'or'], [x().musee, [-84, -488, n, 14], 'or']], P10: [[bref('P10'), [-74, -348, n, 12], 'or']], B2: [[bref('B2'), [-70, -392, n, 12], 'or']], S2: [[x().prier, [-70, -485, n, 12], 'or']], M2: [[x().recep, [-70, -485, n, 12], 'or']] }[n] || []; plus.forEach(([a, p, c], i) => L.push({ id: 'p' + i, el: pastille(a, { c }), p, prio: c ? 7 : 3 }));
  } else if (E.vue === 'etages' && E.ecran !== 'choix') {
    if (!memeVue || force) M.ensemble(t, true); for (const n of boutonsEtage()) if (bref(n)) L.push({ id: 'n' + n, el: pastille(bref(n), { n, c: 'niv' + (t && (n === t.rec || n === 'P0') ? ' ici' : ''), f: () => ecran('niveau', { niveau: n }) }), p: [parId[FAIRMONT[n] || n].n >= 8 ? 12 : 112, parId[FAIRMONT[n] || n].n >= 8 ? -388 : -446, n, 1], colonne: 1, prio: t && (n === t.rec || n === 'P0') ? 9 : 5 });
    for (const q of TOURS) if (!t || q === t) L.push({ id: 'q' + q.id, el: pastille(t ? nomHotel(q, E.l) : nomBref(q), { coul: q.c, c: 'plein', f: () => choisirTour(q.id) }), p: [M.I.tours[q.id].c[0], M.I.tours[q.id].c[1], (q.un || q.id === 'maqam' ? 192 : HAUT) + M.I.tours[q.id].h + (q.id === 'horloge' ? -50 : 2)], prio: q === t ? 8 : 4 });
  } else {
    if (!memeVue || force) M.ensemble(t, false); for (const q of TOURS) if (q === t && E.ecran !== 'choix') L.push({ id: 'q' + q.id, el: pastille(nomBref(q), { coul: q.c, c: 'plein' }), p: SOMMET[q.id], prio: 9 }); L.push({ id: 'h', el: pastille(x().nord, { c: 'or' }), p: [-37, -160, 40], prio: 5 });
  }
  M.etiqueter(L);
}
// afficheur d'étage, comme dans la cabine
let ledT = 0; function led(e) { cancelAnimationFrame(ledT); if (e.type !== 'asc') return; const F = [e.de, e.a].some(n => n === 'M2' || n === 'S2'), l = NIVEAUX.map(n => [F && { P8: 'M2', P6: 'S2' }[n.id] || n.id, n.zo]), va = () => { const s = $('#led'), h = M.niv(); if (!s || E.ecran !== 'trajet') return; if (h != null) { const haut = (T()?.un || T()?.id === 'maqam' ? 170 : 270), n = h > haut + 6 ? null : l.reduce((a, b) => Math.abs(b[1] - h) < Math.abs(a[1] - h) ? b : a)[0], v = n || 'CH'; if (s.dataset.v !== v) { s.dataset.v = v; s.replaceChildren(ico(e.sens > 0 ? 'monter' : 'descendre'), n ? el('span', '', n) : ico('lit')); s.lastChild.style && (s.lastChild.style.width = n ? '' : '30px', s.lastChild.style.height = n ? '' : '30px'); } } ledT = requestAnimationFrame(va); }; va(); }

// ——— Départ ———
langue(); { let d = null; try { d = JSON.parse(garde.lire('tours.trajet', '')); } catch { /* rien à reprendre */ } if (d && d.o === E.tour && Date.now() - d.t < 27e5) { const r = trajet(d.d, d.b, T()); if (r?.etapes[d.i]) { Object.assign(E, { dep: d.d, but: d.b, r, i: d.i }); E.ecran = 'trajet'; } } }
dessiner();
let essai = 0; async function demarrer() {
  const C = $('#charge'); C.classList.remove('rate'); $('#chargeT').textContent = x().charge; $('#reessai').textContent = x().reessai;
  try {
    await Promise.race([Promise.all(['700 40px "Readex Pro"', '600 40px "Readex Pro"', '600 40px "El Messiri"'].map(f => document.fonts.load(f, 'P0 زمزم'))), new Promise(r => setTimeout(r, 2500))]).catch(() => { /* lettres du système */ });
    const { charger } = await import('./three.js'); await charger(essai++); const { creerMaquette } = await import('./maquette.js'), mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760; M = creerMaquette($('#vue'), $('#calque'), { mobile, densite: +params.get('d') || 0 }); M.habiller(E.sexe); M.surFin = () => $('#bSuite')?.classList.add('appel');
    M.surTape = o => { if (['trajet', 'depart', 'langue', 'aide', 'perdu', 'priere'].includes(E.ecran)) return; if (o.dehors) { if (E.ecran === 'accueil') { E.vue = 'etages'; ecran('accueil'); } } else if (o.tour) choisirTour(o.tour); else if (o.niveau && E.ecran === 'accueil') ecran('niveau', { niveau: o.niveau === 'P8' && T()?.id === 'horloge' ? 'M2' : o.niveau }); };
    barres(); mesurer(); vue3D(true); M.pas(.001); Object.assign(M.C, M.B); M.pas(.001); M.rendre(); if (!params.has('fige')) M.lancer(); C.classList.add('fini'); window.tours = { M, E, ecran, partir, aller, choisirTour, langue: l => { E.l = l; langue(); dessiner(); } };
  } catch (e) { console.error(e); M = null; C.classList.add('rate'); $('#chargeT').textContent = x().echec; }
}
$('#reessai').onclick = demarrer; addEventListener('online', () => { if ($('#charge').classList.contains('rate')) demarrer(); }); demarrer();
