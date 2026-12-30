// Portes du Masjid al-Harâm en relief, d'après photographies : grandes portes à trois arcs entre deux massifs de marbre gris
// (1, 45, 62, 79 et 100), portes simples et doubles à claveaux clairs, tympan doré et auvent de tuiles vertes.
import { Lot, hex } from '../outils.js';
import { Porte, PI, W1, uv, marbreGris, reseau, ornements, alterne, auvent, BLANC } from '../portail.js';

const CR = hex('#f3ead4'), CR2 = hex('#e2d6b8'), VE = hex('#2f7a57'), BEIGE = [1.95, 1.78, 1.46], FOND = hex('#2a211a');
const creme = (p, C, f) => { const P = p.P; p.P = C; f(); p.P = P; };
const clair = i => i % 2 ? [W1, 'sculpt'] : [CR, 'uni'];

// Une porte simple, ou une baie d'une porte double : a, b = largeur de mur nu à gauche et à droite
function baie(p, W, H, { a, b, ferme, teinte, toit, bande }) {
  const bas = H < 6, ho = Math.min(bas ? 1.4 : 1.95, W / 2 - .62), ys = H - ho - (bas ? .55 : 1.5), zf = .3, zb = -.7, X = W / 2, x0 = -X - a, x1 = X + b, H1 = H + (toit ? 1.75 : .9), L = p.arc(ho, ys, ho, 15, .25), e = .42, hd = Math.min(1.55, ho - .22), hp = bas ? ys - .62 : Math.min(4.1, ys - 1.05), hh = hp + (bas ? .1 : .82);
  p.tympan(L, x0, x1, H1, zf, teinte); p.mur(x0, -ho, 0, ys, zf, teinte); p.mur(ho, x1, 0, ys, zf, teinte); if (a) p.cote(x0, 0, zf, 0, H1, teinte); if (b) p.cote(x1, 0, zf, 0, H1, teinte); p.sol(x0, x1, 0, zf, H1, teinte);
  // encadrement clair : piédroits, claveaux, filet vert
  p.claveaux(L, e, zf, .08, clair); for (const s of [-1, 1]) { const u = s < 0 ? -ho - e : ho, v = s < 0 ? -ho : ho + e; p.pave(u, v, 0, ys, zf, zf + .08, CR, 'uni', 'fgr'); p.pave(u - .02, v + .02, ys - .34, ys, zf, zf + .14, W1, 'sculpt', 'fgrhb', [0, 0, .3, 1]); p.pave(u - .02, v + .02, 0, .5, zf, zf + .13, CR2, 'uni', 'fgrh'); p.flanc(s * ho, zb, zf + .08, 0, ys, 'uni', -s, CR); }
  { const V_ = L.map(([x, y]) => { const l = Math.hypot(x, y - ys) || 1; return [x + x / l * e, y + (y - ys) / l * e]; }); p.claveaux(V_, .07, zf, .1, () => [VE, 'uni']); }
  if (bande) for (const [u, v] of [[x0, -ho - e], [ho + e, x1]]) if (v - u > .1) p.pave(u, v, bande[0], bande[1], zf, zf + .05, W1, 'texte', 'fhb', [0, 0, Math.min(1, (v - u) / 4.4), 1]);
  p.soffite(L, zb, zf + .08, CR);
  // fond : porte, imposte, tympan au treillis doré
  for (const s of [-1, 1]) p.panneau(s < 0 ? -ho : hd, s < 0 ? -hd : ho, 0, ys, zb, 'uni', CR2); if (ys > hh) p.panneau(-hd, hd, hh, ys, zb, 'sculpt', W1, [0, 0, 1, .8]); p.vantaux(hd, hp, zb + .05, { ferme, imposte: bas ? 0 : .72 }); const F = p.arc(ho - .16, ys + .02, ho - .16, 13, .22); p.plein([[-ho, ys], ...L.slice(1, -1), [ho, ys]], ys, zb - .02, 'uni', CR2); p.plein(F, ys, zb + .02, 'uni', FOND); p.plein(F, ys, zb + .06, 'eventail'); p.claveaux(F, .1, zb, .1, () => [W1, 'or']);
  if (toit) auvent(p, W, H + .75, zf, x0 + .25 * !!a, x1 - .25 * !!b);
  return { hd, hh, zb, zf: toit ? zf + 1.05 : zf + .1 };
}

// Une des trois arches d'une grande porte ; tout le porche avance devant le mur
function arche(p, W, k, C, dernier, plaque) {
  const ho = W / 2 - .66 * k, ys = 6.15 * k, X = W / 2, zA = 2 * k, zr = 1.1 * k, zb = -.3, L = p.arc(ho, ys, ho, 18, .3 * k), H1 = 10.6 * k, HB = 15.9 * k, ciel = 9.5 * k, hd = 1.75 * k, hp = 4.2 * k, hh = hp + .82;
  creme(p, C, () => { p.tympan(L, -X, X, H1, zA, W1); p.tympan(L, -X, X, ciel, zr, W1); p.mur(-X, X, H1, HB, zA, W1); });
  p.claveaux(L, .52 * k, zA, .07, alterne); p.claveaux(L, .52 * k, zr - .07, .02, alterne); p.soffite(L, zr, zA + .07, i => alterne(i));
  // colonnes de marbre et sommiers sculptés
  for (const s of dernier ? [-1, 1] : [-1]) { const x = s * X, z = (zA + zr) / 2; p.pave(x - .44 * k, x + .44 * k, 0, .5 * k, z - .44 * k, z + .44 * k, CR2, 'uni', 'fgrhd'); p.tour(x, z, 14, [[.4 * k, .5 * k], [.4 * k, .6 * k], [.31 * k, .72 * k], [.285 * k, 4.55 * k]], 'marbre'); p.tour(x, z, 14, [[.32 * k, 4.55 * k], [.29 * k, 4.66 * k], [.34 * k, 4.95 * k], [.5 * k, 5.25 * k], [.52 * k, 5.32 * k]], 'uni', CR); }
  for (const s of [-1, 1]) { const a = s < 0 ? -X : ho, b = s < 0 ? -ho : X; p.pave(a, b, 5.32 * k, ys, zr - .03, zA + .05, W1, 'sculpt', 'fgrbd', [0, 0, .5, 1]); }
  // corniche, filet vert, fenêtre à colonnettes, rang de niches
  p.pave(-X, X, H1, H1 + .3 * k, zA, zA + .2 * k, CR, 'uni', 'fhb'); p.pave(-X, X, H1 - .12 * k, H1, zA, zA + .05, VE, 'uni', 'fb'); p.panneau(-1.85 * k, 1.85 * k, 11.5 * k, 14.35 * k, zA + .07, 'bleublanc'); p.pave(-1.98 * k, 1.98 * k, 14.35 * k, 14.55 * k, zA, zA + .16 * k, CR, 'uni', 'fgrhb'); p.pave(-1.98 * k, 1.98 * k, 11.32 * k, 11.5 * k, zA, zA + .22 * k, CR, 'uni', 'fgrhb');
  p.pave(-X, X, HB, 16.9 * k, zA, zA + .36 * k, W1, 'rouge', 'f'); p.pave(-X, X, HB, 16.9 * k, zA, zA + .36 * k, CR, 'uni', 'hb'); p.mur(-X, X, 16.9 * k, 18.3 * k, zA);
  // porche : plafond, boiserie du fond percée de la porte, lanterne
  p.pave(-X, X, ciel, ciel + .1, zb, zA - .02, CR, 'uni', 'b'); const q = (a, b, c, d) => p.panneau(a, b, c, d, zb, 'bandes', W1, [(a + X) / W, c / ciel, (b + X) / W, d / ciel]); q(-X, -hd, 0, ciel); q(hd, X, 0, ciel); q(-hd, hd, hh, ciel); p.vantaux(hd, hp, zb + .05); p.lanterne(0, 5.3 * k, .55 * k, ciel);
  return { hd, hh, zb, zf: zA + .1 };
}
// Massifs latéraux, corniche et balustrade ; p : repère de la baie du milieu
function massifs(p, W, k, bout) {
  const X = 1.5 * W, zA = 2 * k, zT = 3.1 * k, HT = 18.3 * k; for (const s of [-1, 1]) {
    const l = Math.min(4.4 * k, bout[s < 0 ? 0 : 1] - X - .1), a = s < 0 ? -X - l : X, b = s < 0 ? -X : X + l, m = (a + b) / 2; p.mur(a, b, 0, HT, zT); p.cote(s * (X + l), s < 0 ? 0 : zT, s < 0 ? zT : 0, 0, HT); p.cote(s * X, s < 0 ? zT : -.3, s < 0 ? -.3 : zT, 0, HT); p.sol(a, b, 0, zT, HT);
    for (const [y0, y1] of [[3.3, 4.1], [13.3, 14.2]]) p.pave(a - .04, b + .04, y0 * k, y1 * k, zT - .02, zT + .08, W1, 'texte', 'fhbgr', [0, 0, Math.min(1, l / (4.4 * k)), 1]); p.pave(a - .05, b + .05, 0, .6 * k, zT, zT + .12, CR2, 'uni', 'fhgr');
    // meurtrière dorée sous un cartouche sculpté
    p.pave(m - .62 * k, m + .62 * k, 4.5 * k, 8.5 * k, zT, zT + .08, CR, 'uni', 'fgrhb'); p.panneau(m - .44 * k, m + .44 * k, 4.75 * k, 7.2 * k, zT + .1, 'etoiles', W1, [0, 0, .6, 1]); p.panneau(m - .44 * k, m + .44 * k, 7.35 * k, 8.35 * k, zT + .1, 'sculpt', W1, [0, 0, .5, 1]); p.pave(m - .5 * k, m + .5 * k, 15 * k, 16 * k, zT, zT + .08, CR, 'uni', 'fgrhb'); p.panneau(m - .38 * k, m + .38 * k, 15.12 * k, 15.88 * k, zT + .1, 'dado');
    // console de la corniche
    p.pave(s * (X + l * .5) - .28 * k, s * (X + l * .5) + .28 * k, 16.3 * k, HT, zT, zT + .55 * k, CR, 'uni', 'fgrb'); p.tour(s * (X + l * .5), zT + .3 * k, 10, [[.05 * k, 15.75 * k], [.34 * k, 15.95 * k], [.4 * k, 16.2 * k], [.3 * k, 16.4 * k]], 'uni', CR);
  }
  const Y = X + Math.min(4.4 * k, bout[0] - X - .1, bout[1] - X - .1) * .5 + .28 * k; p.pave(-Y, Y, HT, 19 * k, 0, zT + .75 * k, CR, 'uni', 'fgrb'); p.pave(-Y - .15 * k, Y + .15 * k, 19 * k, 19.2 * k, 0, zT + .95 * k, CR, 'uni', 'fgrhb'); const n = Math.max(4, Math.round(2 * Y / (3 * k))); for (let i = 0; i < n; i++) p.pave(-Y + i * 2 * Y / n, -Y + (i + 1) * 2 * Y / n, 19.2 * k, 20.2 * k, zT + .55 * k, zT + .7 * k, W1, 'rouge', 'fd'); p.pave(-Y, Y, 20.2 * k, 20.42 * k, zT + .45 * k, zT + .8 * k, CR, 'uni', 'fdhb'); for (const s of [-1, 1]) p.pave(s * Y - .1, s * Y + .1, 19.2 * k, 20.42 * k, 0, zT + .8 * k, CR, 'uni', 'fgrh');
}

export function portes(at, D, GATES, g) {
  const { S, mesh, nuit, plaques, numero, police, face, M } = at, [col, orm] = ornements(1), res = reseau(); res.repeat.set(2, 2);
  const mO = nuit(S({ map: col, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, alphaTest: .45, side: 2, envMapIntensity: 1.05, emissive: '#ffe6c0', emissiveMap: col, emissiveIntensity: 0 }), .24), mP = nuit(S({ map: marbreGris(), roughness: .34, side: 2, emissive: '#dfe6f0', emissiveIntensity: 0 }), .05), mC = nuit(S({ map: res, roughness: .6, side: 2, emissive: '#ffe2b4', emissiveIntensity: 0 }), .16);
  const lots = {}, VERT = '#0f4a36', IV = '#ffe9b0', DO = '#e0b65c', nm = GATES.filter(q => q.nom), pq = plaques(GATES, 12, 160, 112, (c, o, w, h) => numero(c, w, h, o.n, VERT, IV, DO)), pn = plaques(nm, 3, 640, 112, (c, o, w, h) => { c.fillStyle = VERT; c.fillRect(0, 0, w, h); c.strokeStyle = DO; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#fbf6e8'; c.direction = 'rtl'; police(c, w - 40, h, o.ar, 58, '600', 20); c.fillText(o.ar, w / 2, h / 2 + 4); c.direction = 'ltr'; });
  const l1 = new Lot(), l2 = new Lot(), cn = new Lot(), OR = hex('#c39a4e');
  GATES.forEach((q, i) => {
    const ds = D.filter(d => d.g === q), n = ds.length, k0 = Math.floor((q.x + 600) / 90) + '_' + Math.floor((q.y + 600) / 90), l = lots[k0] ??= [new Lot(), new Lot(), new Lot()], c = ds[n >> 1], tx = -q.ny, ty = q.nx, W = c.W, A = Math.atan2(q.nx, -q.ny), av = q.bat === 'A', z0 = c.z0, e = q.edge; let r;
    // place libre de chaque côté, jusqu'à la porte voisine ou au bout du mur
    const sens = tx * e.dx + ty * e.dy, bornes = [0, e.L]; for (const o of e.open) if (!ds.includes(o) && Math.abs((o.z0 || 0) - z0) < 5) { const m = o.t; if (m < c.t) bornes[0] = Math.max(bornes[0], m + o.W / 2); else bornes[1] = Math.min(bornes[1], m - o.W / 2); } const mil = (Math.min(...ds.map(d => d.t)) + Math.max(...ds.map(d => d.t))) / 2, lib = [mil - n * W / 2 - bornes[0], bornes[1] - mil - n * W / 2], [ga, dr] = (sens > 0 ? lib : [lib[1], lib[0]]).map(v => Math.max(0, Math.min(1.5, v / 2)));
    const face_ = (lot, lat, w, h, z, u, d) => face(lot, q.x + tx * lat, q.y + ty * lat, q.nx, q.ny, w, h, z0 + z, u, d), cadre = (lat, w, h, z, d) => cn.boite(q.x + tx * lat + q.nx * (d - .09), q.y + ty * lat + q.ny * (d - .09), w / 2 + .1, .08, z0 + z - .1, z0 + z + h + .1, OR, A);
    const ordre = [...ds].sort((a, b) => (a.x - b.x) * tx + (a.y - b.y) * ty);
    if (q.t === 'P') { const k = W / 6.4; ordre.forEach((d, j) => { r = arche(new Porte(l[0], l[1], d), W, k, l[2], j === 2); Object.assign(d, r); }); const p = new Porte(l[0], l[1], c), bout = sens > 0 ? [c.t, e.L - c.t] : [e.L - c.t, c.t]; massifs(p, W, k, bout.map(v => Math.min(v, 1.5 * W + 4.5 * k)));
      const la = 1.5 * W + 2.2 * k, w = 3 * k; for (const s of [-1, 1]) { face_(l1, s * la, w, w * .7, 10 * k, pq.uv(i), 3.1 * k + .16); cadre(s * la, w, w * .7, 10 * k, 3.1 * k + .16); } const j = nm.indexOf(q); if (j >= 0) { face_(l2, 0, 7.4 * k, 7.4 * k * .175, 10.3 * k, pn.uv(j), 2 * k + .32 * k); face_(l2, 0, 3.4 * k, 3.4 * k * .175, 5.25 * k, pn.uv(j), -.2); } q.dem = 1.5 * W + 4.4 * k; q.av = 3.1 * k;
    } else { const H = q.H, toit = !av && !z0 && q.bat !== 'S' && q.bat !== 'J', bande = av ? null : [3.3, 4.1]; ordre.forEach((d, j) => { r = baie(new Porte(l[0], l[1], d), W, H, { a: j ? 0 : ga, b: j < n - 1 ? 0 : dr, ferme: q.niv < 0 && ![17, 19].includes(q.n), teinte: av ? BEIGE : W1, toit, bande: z0 ? null : bande }); Object.assign(d, r); });
      const w = z0 > 0 ? 1.3 : n > 1 ? 1.8 : 1.45, h = w * .7, y = H - .98 + (n > 1 ? -.2 : 0), d = z0 > 0 ? .42 : .44; face_(l1, 0, w, h, y + .12, pq.uv(i), d); cadre(0, w, h, y + .12, d); const j = nm.indexOf(q); if (j >= 0 && !z0) { const u = n > 1 ? 5.6 : 4.4; face_(l2, 0, u, u * .175, toit ? H + 1.55 : H + .95, pn.uv(j), toit ? .7 : .4); } q.dem = n * W / 2 + Math.max(ga, dr); q.av = toit ? 1.35 : .4; }
    face(l1, q.x, q.y, -q.nx, -q.ny, 1.7, 1.19, z0 + r.hh + .5, pq.uv(i), -r.zb + .4);
    // grands panneaux sur le toit pour les portes connues, drapeaux lisibles en longeant le mur
    if (q.t === 'P' || q.t === 'M' && q.nom && !z0) { const w = q.t === 'P' ? 8 : 4.8, hh = w * .66, Q = e.H + (q.t === 'P' ? 1.6 : .9); for (const s of [1, -1]) face(l1, q.x, q.y, q.nx * s, q.ny * s, w, hh, Q, pq.uv(i), .2); cn.boite(q.x, q.y, w / 2 + .2, .17, Q - .2, Q + hh + .2, OR, A); for (const s of [-1, 1]) cn.boite(q.x + tx * s * w * .32, q.y + ty * s * w * .32, .14, .14, e.H - 1, Q, OR, A); }
    if (!z0 && q.t !== 'P') for (const s of n > 1 ? [-1, 1] : [1]) { const la = n * W / 2 + (s < 0 ? ga : dr) - .1, px = q.x + tx * s * la + q.nx * 1.35, py = q.y + ty * s * la + q.ny * 1.35; for (const o of [1, -1]) face(l1, px, py, tx * o, ty * o, 1.5, 1.05, 4.5, pq.uv(i), .05); cn.boite(px - q.nx * .4, py - q.ny * .4, .04, .9, 5.58, 5.66, OR, A); }
  });
  for (const [a, b, c] of Object.values(lots)) for (const [o, m] of [[a, mP], [b, mO], [c, mC]]) if (o.p.length) mesh(o, m, g('mosquee'), { cast: 1, rf: 1 });
  mesh(cn, at.matOr(), g('mosquee'), { cast: 1, rf: 1 }); mesh(l1, pq.m, g('mosquee'), { recv: false, rf: 1 }); mesh(l2, pn.m, g('mosquee'), { recv: false, rf: 1 });
  void PI; void uv; void BLANC; void M;
}
