// Les écrans « Ma vue » et « À voir » : choix de la fenêtre, de l'étage et de l'heure, liste des points de vue. Le paysage est dans fenetre.js.
import { TOURS, VUES, tour } from './donnees.js';
import { nomTour } from './textes.js';
import { CONTOURS, KC, fenetre, hauteur, meilleure, plusPres, regarder } from './vue-calcul.js';

const NS = 'http://www.w3.org/2000/svg', svg = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; }, borne = (v, a, b) => Math.max(a, Math.min(b, v));
const HEURES = [['direct', 'heureI'], ['matin', 'soleilI'], ['apres', 'soleilI'], ['coucher', 'couchantI'], ['nuit', 'luneI']];

export function creerEcranVue(o) {
  const { $, el, ico, bouton, garde, x, E, ecran, partir, nomBref, mesurer, lien } = o, zone = $('#fen'); let F = null, prete = null, plan = null, maj = () => {}, zoom = false;
  const S = { t: '', u: .5, e: 1, h: 'direct', lieu: 'moment', plein: false, ...(() => { try { return JSON.parse(garde.lire('vue', '')) || {}; } catch { return {}; } })() }; S.plein = false; if (!HEURES.some(h => h[0] === S.h)) S.h = 'direct'; if (!VUES.some(v => v.id === S.lieu && v.p)) S.lieu = 'moment';
  const garder = () => garde.ecrire('vue', JSON.stringify({ t: S.t, u: +S.u.toFixed(4), e: S.e, h: S.h, lieu: S.lieu, vient: S.vient })), choisir = t => { S.t = t; S.e = Math.round(tour(t).ch.n * .6); S.u = meilleure(t, hauteur(t, S.e)); };
  const T = () => tour(S.t), etat = () => { const h = hauteur(S.t, S.e), f = fenetre(S.t, S.u); return { h, f, r: regarder(f.p, f.n, h) }; }, lieu = () => VUES.find(v => v.id === S.lieu);
  const dir = a => { const d = x().mv.dirs, b = Math.abs(a); return b < 12 ? d[0] : b > 100 ? d[5] : a < 0 ? d[b > 55 ? 3 : 1] : d[b > 55 ? 4 : 2]; }, maj1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  function phrase(r) { const m = x().mv, d = Math.round(r.dist / 10) * 10, t = tour(r.cache); return [m.verdict[r.verdict], r.verdict === 'kaaba' || r.verdict === 'partie' ? m.loin(maj1(dir(r.angle)), d) : r.verdict === 'dos' ? m.autre : r.cache === 'toit' ? m.toit : m.devant(t ? m.tour(nomTour(t, E.l)) : m[r.cache] || m.voisin), m.qibla(dir(r.angle))]; }

  // ——— Le paysage ———
  function viser(net) { // place l'œil, puis tourne vers la Kaaba quand on la voit
    if (!F) return; zoom = false; if (E.ecran === 'voir') { const v = lieu(); F.poser({ p: v.p, n: v.n, h: v.h, libre: true }, net); F.vers(KC[0] * .5, -60, 0, v.h > 300 ? 38 : 50, net); }
    else { const { h, f, r } = etat(); F.poser({ p: f.p, n: f.n, h }, net); if (r.verdict === 'kaaba' || r.verdict === 'partie') F.vers(KC[0], KC[1] - 40, 0, 48, net); else F.devant(h > 150 ? -.2 : -.12, 50, net); } boutons();
  }
  async function ouvrir() {
    const M = o.M(); if (!M) return; M.pause(); $('#calque').hidden = true; zone.hidden = false; mesurer();
    if (!F) { const c = $('#charge'); c.classList.remove('fini', 'rate'); $('#chargeT').textContent = x().mv.charge; prete ??= (async () => { const { creerFenetre } = await import('./fenetre.js'); return creerFenetre(M.R, zone, { mobile: o.mobile(), qualite: garde.lire('qualite', ''), etape: () => new Promise(r => setTimeout(r)) }); })(); try { F = await prete; } catch (e) { console.error(e); prete = null; if (actif()) { c.classList.add('rate'); $('#chargeT').textContent = x().mv.echec; } return; } F.surPas = suivre; if (!actif()) return; c.classList.add('fini'); }
    mesurer(); if (F.mode !== S.h || S.h === 'direct') F.heure(S.h); viser(true); F.ouvrir(!o.fige); mesurer();
  }
  function fermer() { if (F) { garde.ecrire('qualite', F.qualite); F.fermer(); } plein(false); zone.hidden = true; $('#calque').hidden = false; $('#charge').classList.toggle('fini', !!o.M()); o.M()?.reprendre(); }
  const actif = () => E.ecran === 'vue' || E.ecran === 'voir';
  function plein(v) { S.plein = v; document.body.classList.toggle('plein', v); boutons(); }
  const kb = $('#kb'), bZ = $('#bZoom'), bP = $('#bPlein'); kb.onclick = () => { F?.vers(KC[0], KC[1], 0, zoom ? 11 : 40); }; bZ.onclick = () => { zoom = !zoom; if (zoom) F?.vers(KC[0], KC[1], 0, 11); else viser(); boutons(); }; bP.onclick = () => { plein(!S.plein); mesurer(); };
  function boutons() { const m = x().mv, r = E.ecran === 'vue' ? etat().r : null; bZ.hidden = !!r && r.verdict !== 'kaaba' && r.verdict !== 'partie'; bZ.replaceChildren(ico(zoom ? 'loupeM' : 'loupeP')); bZ.setAttribute('aria-label', zoom ? m.large : m.approcher); bP.replaceChildren(ico(S.plein ? 'reduireI' : 'pleinI')); bP.setAttribute('aria-label', S.plein ? m.quitter : m.plein); kb.lastChild.textContent = m.kaaba; kb.setAttribute('aria-label', m.tourner); }
  let cone = null; function suivre() { // à chaque image : l'étiquette de la Kaaba et le cône du plan suivent le regard
    const W = o.libre(), q = F.ecran(KC[0], KC[1], 11), d = Math.atan2(Math.sin(Math.atan2(KC[0] - F.O.x, KC[1] - F.O.y) - F.C.cap), Math.cos(Math.atan2(KC[0] - F.O.x, KC[1] - F.O.y) - F.C.cap)), dedans = q.devant && q.x > 26 && q.x < W.w - 26 && q.y > W.haut + 34 && q.y < W.h - W.bas - 4; kb.classList.toggle('bord', !dedans); kb.classList.toggle('g', !dedans && d < 0); const l = kb.offsetWidth; let X, Y; if (dedans) { X = q.x - l / 2; Y = q.y - 44; } else { X = d < 0 ? 22 : W.w - l - 22; Y = W.haut + (W.h - W.haut - W.bas) * .42; } kb.style.transform = `translate(${borne(X, 6, W.w - l - 6).toFixed(1)}px,${Y.toFixed(1)}px)`; kb.style.opacity = dedans && F.C.fov < 16 ? 0 : 1;
    if (cone) cone.setAttribute('transform', `rotate(${(F.C.cap * 180 / Math.PI).toFixed(1)})`);
  }

  // ——— Plan de la tour : on touche le côté de sa fenêtre ———
  function dessinerPlan() {
    const p = CONTOURS[S.t], X = p.map(q => q[0]), Y = p.map(q => q[1]), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2, R = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)) / 2 + 19, d = q => q.map((a, i) => `${i ? 'L' : 'M'}${(a[0] - cx).toFixed(1)} ${(cy - a[1]).toFixed(1)}`).join('') + 'Z';
    const s = svg('svg', { viewBox: `${-R} ${-R} ${2 * R} ${2 * R}`, class: 'plan', role: 'slider', tabindex: 0, 'aria-label': x().mv.plan, 'aria-valuemin': 0, 'aria-valuemax': 100 }), k = R / 64; for (const t of TOURS) if (t.id !== S.t) s.append(svg('path', { d: d(CONTOURS[t.id]), class: 'autre' }));
    const a = Math.atan2(KC[0] - cx, KC[1] - cy), q = [Math.sin(a), Math.cos(a)], m = (R - 9 * k) / Math.max(Math.abs(q[0]), Math.abs(q[1])), K = svg('g', { transform: `translate(${(q[0] * m).toFixed(1)} ${(-q[1] * m).toFixed(1)}) scale(${k.toFixed(3)})` }); K.append(svg('rect', { x: -6, y: -6, width: 12, height: 12, class: 'kaaba' }), svg('path', { d: 'M-6 -2.4H6', class: 'kiswa' }));
    const corps = svg('path', { d: d(p), class: 'corps' }); corps.style.setProperty('--c', T().c); const trait = svg('line', { class: 'trait' }), G = svg('g'), g2 = svg('g', { transform: `scale(${k.toFixed(3)})` }); cone = svg('path', { d: 'M0 0L-15 -34A37 37 0 0 1 15 -34Z', class: 'cone' }); g2.append(cone, svg('circle', { r: 7.5, class: 'point' })); G.append(g2); s.append(corps, trait, K, G);
    const place = ev => { const b = s.getBoundingClientRect(), c = Math.min(b.width, b.height), px = (ev.clientX - b.left - b.width / 2) / c * 2 * R + cx, py = cy - (ev.clientY - b.top - b.height / 2) / c * 2 * R; S.u = plusPres(S.t, px, py); bouge(); }; let tient = false; s.addEventListener('pointerdown', ev => { ev.preventDefault(); tient = true; s.setPointerCapture(ev.pointerId); place(ev); }); s.addEventListener('pointermove', ev => { if (tient) place(ev); }); for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, () => { if (tient) { tient = false; garder(); } }); s.addEventListener('keydown', ev => { const v = { ArrowRight: -.025, ArrowUp: -.025, ArrowLeft: .025, ArrowDown: .025 }[ev.key]; if (v) { ev.preventDefault(); ev.stopPropagation(); S.u = (S.u + v + 1) % 1; bouge(); garder(); } });
    plan = { s, maj(f, r) { G.setAttribute('transform', `translate(${(f.p[0] - cx).toFixed(1)} ${(cy - f.p[1]).toFixed(1)})`); const vu = r.verdict === 'kaaba' || r.verdict === 'partie'; for (const [n, v] of [['x1', f.p[0] - cx], ['y1', cy - f.p[1]], ['x2', q[0] * m], ['y2', -q[1] * m]]) trait.setAttribute(n, v.toFixed(1)); s.classList.toggle('vu', vu); s.setAttribute('aria-valuenow', Math.round(S.u * 100)); s.setAttribute('aria-valuetext', x().mv.verdict[r.verdict]); if (!F) cone.setAttribute('transform', `rotate(${(Math.atan2(f.n[0], f.n[1]) * 180 / Math.PI).toFixed(1)})`); } }; return s;
  }
  const bouge = () => { maj(); viser(); };

  function vue() {
    if (!tour(S.t) || (E.tour !== S.vient && tour(E.tour))) { choisir(tour(E.tour) ? E.tour : tour(S.t) ? S.t : 'zamzam'); S.vient = E.tour; garder(); } const m = x().mv, t = T();
    const puces = el('div', 'puces'); puces.setAttribute('role', 'group'); puces.setAttribute('aria-label', m.hotels); for (const q of TOURS) { const b = bouton('', [el('i'), nomBref(q)], () => { choisir(q.id); garder(); ecran('vue'); viser(); }, { 'aria-pressed': q.id === S.t }); b.style.setProperty('--c', q.c); puces.append(b); } requestAnimationFrame(() => { const b = puces.querySelector('[aria-pressed=true]'); if (b) puces.scrollLeft = b.offsetLeft - (puces.clientWidth - b.offsetWidth) / 2; });
    const v = el('div', 'verdict'), h = el('h2'), p1 = el('p'); v.setAttribute('role', 'status'); v.append(h, p1); const g = el('div', 'fenP'), d = el('div'), pl = el('div', 'planB'); pl.append(dessinerPlan(), el('small', '', m.touche));
    const n = el('b'), sur = el('small'), alt = el('small'), c = el('div', 'compte'), l = el('div'), pas = k => { S.e = borne(S.e + k, 1, t.ch.n); bouge(); garder(); }, moins = bouton('fx', ico('moinsI'), () => pas(-1), { 'aria-label': m.moins }), plus = bouton('fx', ico('plusI'), () => pas(1), { 'aria-label': m.plus }); l.append(n, sur, alt); c.append(moins, l, plus);
    const r = el('input'); r.type = 'range'; r.min = 1; r.max = t.ch.n; r.value = S.e; r.setAttribute('aria-label', m.etage('').trim()); r.oninput = () => { S.e = +r.value; bouge(); }; r.onchange = garder; const best = bouton('mieux', [ico('etoileI'), m.mieux], () => { S.u = meilleure(S.t, hauteur(S.t, S.e)); bouge(); garder(); }); d.append(c, r, best); g.append(pl, d);
    const H = el('div', 'puces heures'); H.setAttribute('role', 'group'); H.setAttribute('aria-label', m.heure); for (const [k, i] of HEURES) H.append(bouton('', [ico(i), m.heures[k]], ev => { S.h = k; garder(); F?.heure(k); for (const b of H.children) b.setAttribute('aria-pressed', b === ev.currentTarget); }, { 'aria-pressed': S.h === k }));
    maj = () => { const s = etat(), [a, b, q] = phrase(s.r); h.textContent = a; p1.textContent = s.r.verdict === 'kaaba' || s.r.verdict === 'partie' ? `${b} ${m.cestQibla}` : `${b} ${q}`; v.dataset.v = s.r.verdict; n.textContent = m.etage(S.e); sur.textContent = m.sur(t.ch.n); alt.textContent = m.haut(Math.round(s.h)); r.value = S.e; r.setAttribute('aria-valuetext', `${n.textContent}, ${m.haut(Math.round(s.h))}`); moins.disabled = S.e <= 1; plus.disabled = S.e >= t.ch.n; plan.maj(s.f, s.r); }; maj(); return [puces, v, g, H, el('p', 'note', m.note)];
  }

  function voir() {
    const a = x().av, r = [], carte = v => {
      const [nom, ou, texte] = a.l[v.id], c = el('div', 'lieu' + (v.p ? ' vu' : '')), d = el('div', 'corpsL'), q = el('div', 'rang'); d.append(el('b', '', nom), el('em', '', ou), el('span', '', texte)); c.dataset.id = v.id; if (v.but) q.append(bouton('gros', [ico('pas'), a.yAller], () => partir(v.but, tour(E.tour) && !['p13', 'musee'].includes(v.but) ? 'chambre' : 'haram')));
      if (v.carte) q.append(lienCourt(a.itineraire, 'carteI', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.carte)}`)); if (v.site) q.append(lienCourt(a.visite3d, 'oeilI', `https://ziyara3d.com/${v.site}`)); if (v.p) { const b = bouton('tete2', d, () => { S.lieu = v.id; garder(); for (const e of document.querySelectorAll('.lieu')) { e.classList.toggle('la', e.dataset.id === v.id); e.querySelector('.tete2')?.setAttribute('aria-pressed', e.dataset.id === v.id); } viser(); }, { 'aria-pressed': S.lieu === v.id }); b.append(ico('oeilI')); c.append(b); if (S.lieu === v.id) c.classList.add('la'); } else c.append(d); c.append(q); return c; };
    const t = el('div', 'tete'), g = el('div'); g.append(el('h2', '', a.titre), el('p', 'note', a.note)); t.append(g); r.push(t); for (const [k, titre] of [[undefined, null], ['pres', a.pres], ['visites', a.visites]]) { if (titre) r.push(el('h2', 'q', titre)); const u = el('div', 'lieux'); for (const v of VUES) if (v.groupe === k) u.append(carte(v)); r.push(u); } return r;
  }
  const lienCourt = (nom, i, url) => { const a = el('a', 'gros creux'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.append(ico(i), nom); return a; };
  return { vue, voir, ouvrir, fermer, viser, boutons, get F() { return F; }, get etat() { return S; }, dimension(w, h, haut, bas) { F?.dimension(w, h, haut, bas); if (F && o.fige) { F.pas(.05); F.image(); } }, quitterPlein() { if (S.plein) { plein(false); mesurer(); return true; } return false; }, actif };
}
