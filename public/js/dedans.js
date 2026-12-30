// Le dedans : un plateau par étage, les ascenseurs de chaque tour, les escalators, les chambres au-dessus.
// Les boutiques sont là pour l'ambiance ; seuls les étages, les noms et les ascenseurs renseignent.
import { THREE, Lot, V, hex, W1, mat4, centre, cv, T as texture, dalles, boutiques, fenetres, cadran, plaques } from './base.js';
import { TOURS3D } from './releve.js';
import { NIVEAUX, SOCLE, AILE_EST, AILE_OUEST, PARVIS, TOURS, MUSEE, ESCALATORS, PORTAIL } from './donnees.js';
import { porteHaram, cadransEt } from './decor.js';

const ENCRE = '#06180f';
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const S = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, ...o }), L = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });

export function dedans() {
  const racine = new THREE.Group(), niv = {}, asc = {}, esc = [], tours = {}, police = (g, w, x, s, f = 700) => { do { g.font = `${f} ${s}px 'Readex Pro','Noto Naskh Arabic',Arial,sans-serif`; s -= 2; } while (g.measureText(x).width > w && s > 12); };
  // ——— Matières communes ———
  const tD = dalles(0), mP = S({ map: tD, roughness: .46, envMapIntensity: .7 }), mU = S({ roughness: .55 }), mB = L({ map: boutiques(0), emissiveMap: boutiques(1), emissive: '#ffffff', emissiveIntensity: .8 }), mO = S({ metalness: .75, roughness: .34, emissive: '#ffb93c', emissiveIntensity: .2 }), mMet = S({ metalness: .8, roughness: .3 }), mLum = new THREE.MeshBasicMaterial({ vertexColors: true });
  const mVide = new THREE.MeshBasicMaterial({ color: '#8fd6b6', transparent: true, opacity: .055, depthWrite: false, side: THREE.DoubleSide }), mTrait = new THREE.LineBasicMaterial({ color: '#a9e2c8', transparent: true, opacity: .55 });
  const pose = (lot, m, gr, ro = 0, ombre = 0) => { if (!(lot.k ? lot.k.length : 1)) return null; const q = new THREE.Mesh(lot.geo ? lot.geo() : lot, m); q.renderOrder = ro; q.castShadow = ombre === 2; q.receiveShadow = ombre > 0; gr.add(q); return q; };
  const contours = n => n >= 8 ? [SOCLE] : n === 0 ? [SOCLE, AILE_EST, AILE_OUEST, PARVIS] : [SOCLE, AILE_EST, AILE_OUEST];

  // ——— Panneaux ———
  const signes = [...TOURS.map(t => ({ c: t.c, ar: t.ar, h: t.hotel })), { c: '#f7f2e5', ar: 'المتحف', h: 'Clock Tower Museum' }], pl = plaques(signes, 2, 512, 192, (g, s, w, h) => { g.fillStyle = s.c; g.fillRect(0, 0, w, h); g.fillStyle = ENCRE; g.fillRect(0, h - 10, w, 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; police(g, w - 60, s.ar, 92); g.fillText(s.ar, w / 2, 62); g.direction = 'ltr'; police(g, w - 50, s.h, 52, 600); g.fillText(s.h, w / 2, 144); });
  const mPan = new THREE.MeshBasicMaterial({ map: pl.t }), noms = [...NIVEAUX.map(n => n.id), 'M2', 'S2', '1', '2'], pn = plaques(noms, 4, 256, 256, (g, s, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; if (s === '1' || s === '2') { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, 7); g.fill(); g.fillStyle = ENCRE; police(g, w, s, 170); g.fillText(s, w / 2, h * .54); return; } g.fillStyle = '#ffffff'; police(g, w - 10, s, 140); g.fillText(s, w / 2, h * .54); });
  const mSol = new THREE.MeshBasicMaterial({ map: pn.t, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const auSol = (lot, x, y, w, h, nom, c, dir = [0, -1]) => { const u = [dir[1], -dir[0]], P = (a, b) => V(x + u[0] * a * w / 2 + dir[0] * b * h / 2, y + u[1] * a * w / 2 + dir[1] * b * h / 2, .12); lot.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), pn.uv(noms.indexOf(nom)), hex(c)); };
  const disque = (lot, x, y, r, c, h = .1) => { const n = 28; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; lot.quad(V(x, y, h), V(x + Math.cos(a) * r, y + Math.sin(a) * r, h), V(x + Math.cos(b) * r, y + Math.sin(b) * r, h), V(x, y, h), undefined, c); } };

  // ——— Plateaux ———
  for (const N of NIVEAUX) {
    const g = new THREE.Group(), plein = new THREE.Group(), vide = new THREE.Group(), cont = new THREE.Group(); g.name = N.id; plein.add(cont); g.add(plein, vide); racine.add(g);
    const P = contours(N.n), pl_ = new Lot(), bo = new Lot(), sol = new Lot(), v = new Lot(), teinte = N.n < 0 ? hex('#c3c4bd') : hex('#fbf8f0');
    P.forEach((p, i) => { pl_.plat(p, i * -.02, teinte, q => [q[0] / 9.6, q[1] / 9.6]); bo.murs(p, -2.2 + i * .02, i * -.02, hex('#c9a45a'), 60, 60); bo.plat(p, -2.2 + i * .02, hex('#8a7a5c'), undefined, true); v.plat(p, 0, W1); });
    const dalle = pose(pl_, mP, plein, 0, 1); dalle.userData.niveau = N.id; pose(bo, mU, plein); const voile = pose(v, mVide, vide, 1); voile.userData.niveau = N.id;
    for (const p of P) { const q = p.map(a => new THREE.Vector3(a[0], .1, -a[1])), l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(q), mTrait); vide.add(l); }
    auSol(sol, -136, -323, 34, 34, N.id, '#1f7d5c'); pose(sol, mSol, plein, 2);
    niv[N.id] = { ...N, g, plein, vide, cont, dalle, lots: { mur: new Lot(), uni: new Lot(), or: new Lot(), met: new Lot(), lum: new Lot(), sol: new Lot(), pan: new Lot() }, etat: 0, leve: 0 };
  }
  const lot = (id, k) => niv[id].lots[k];
  const bande = (id, l) => { const u = lot(id, 'uni'), c = hex('#e2cfa6'); l.forEach(([x0, y0, x1, y1], i) => { u.boite((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, .01, .05 + i * .006, c); }); };
  const bloc = (id, p, h, c = '#f2ecdf', toit = '#e9e1d0') => { lot(id, 'mur').murs(p, 0, h, hex(c), 54, h); lot(id, 'uni').plat(p, h, hex(toit)); lot(id, 'uni').murs(p, h, h + .7, hex('#d9cdb4'), 50, 50); };
  const coin = (l, x, y, w, d, h, c) => l.boite(x, y, w / 2, d / 2, 0, h, hex(c));

  // boutiques des étages P0 à P2, stands des étages de restauration
  const ILOTS = [rect(-108, -366, -86, -338), rect(-54, -366, -36, -338), rect(-108, -430, -90, -390), rect(-52, -430, -32, -390)], BORDS = [rect(-154, -480, -130, -404), rect(-14, -478, 14, -418), [[-140, -312], [-122, -326], [-128, -366], [-172, -380]], [[-22, -322], [2, -378], [-8, -388], [-30, -360]]];
  const GAL = [[-83, -452, -57, -332], [-106, -384, -34, -368], [-106, -448, -34, -432]]; for (const id of ['P0', 'P1', 'P2']) { bande(id, id === 'P0' ? [...GAL, [-166, -444, -106, -432], [-34, -444, 40, -432]] : GAL); ILOTS.forEach((p, i) => bloc(id, p, 9, ['#f2ecdf', '#efe4d2', '#f5efe4', '#ece2cf'][(i + niv[id].n) % 4])); BORDS.forEach(p => bloc(id, p, 9)); }
  bloc('B1', ILOTS[2], 7); bloc('B1', ILOTS[3], 7); bloc('B1', BORDS[2], 7); bloc('B1', BORDS[3], 7);
  const tables = [], assis = []; for (const id of ['P3', 'P4']) {
    BORDS.forEach((p, i) => bloc(id, p, 7, ['#ffd9b0', '#f7c9b8', '#cfe6d2', '#f6e3a8'][(i + niv[id].n) % 4])); bloc(id, rect(-108, -360, -92, -338), 7, '#f6e3a8'); if (id === 'P3') bloc(id, rect(-52, -360, -38, -338), 7, '#cfe0f2');
    for (let x = -108; x <= -30; x += 9) for (let y = -432; y <= -372; y += 10) { if (x > -90 && x < -50 || id === 'P4' && x > -60 && y > -426 && y < -388) continue; tables.push([id, x, y]); }
  }
  { const w = lot('P4', 'uni'), p = rect(-54, -424, -34, -400); w.murs(p, 0, 7.6, hex('#2f6fd0'), 40, 40); w.plat(p, 7.6, hex('#dfe9f7')); const pi = plaques([1], 1, 256, 128, (g, _, W, H) => { g.fillStyle = '#2f6fd0'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "700 92px 'Readex Pro',Arial,sans-serif"; g.fillText('WC', W / 2, H * .55); }), f = new Lot(); f.quad(V(-54.1, -417, 1.4), V(-54.1, -407, 1.4), V(-54.1, -407, 6.4), V(-54.1, -417, 6.4), [1, 0, 0, 1]); f.quad(V(-39, -399.9, 1.4), V(-49, -399.9, 1.4), V(-49, -399.9, 6.4), V(-39, -399.9, 6.4)); f.quad(V(-54.1, -407, 1.4), V(-54.1, -417, 1.4), V(-54.1, -417, 6.4), V(-54.1, -407, 6.4)); pose(f, new THREE.MeshBasicMaterial({ map: pi.t }), niv.P4.cont); }
  // tables et tabourets
  for (const id of ['P3', 'P4']) { const l = tables.filter(t => t[0] === id), o = new Lot(); o.tour(0, 0, 10, [[.3, 0], [.3, 2.2], [2.2, 2.3], [2.2, 2.6], [0, 2.6]], hex('#a9764a')); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; o.tour(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 7, [[.8, 0], [.9, 1.4], [0, 1.4]], hex('#2f6b52')); } const m = new THREE.InstancedMesh(o.geo(), mU, l.length); l.forEach((t, i) => m.setMatrixAt(i, mat4(t[1], t[2], 0, i % 3 * .3))); niv[id].cont.add(m); l.forEach((t, i) => { if (i % 2) assis.push([id, t[1] + 2.4, t[2] + 2.4]); }); }
  // entrée du Haram au bout du parvis, et porche des tours
  porteHaram(lot('P0', 'uni'), lot('P0', 'or'), -37, -184, -.2, -.98, .62);
  { const l = lot('P0', 'uni'), [x, y] = PORTAIL; for (const s of [-1, 1]) coin(l, x + s * 19, y - 4, 7, 7, 15, '#e6d9bd'); l.boite(x, y - 4, 22.5, 3.5, 13, 17, hex('#e6d9bd')); lot('P0', 'or').boite(x, y - .4, 15.4, .3, 12.4, 13, hex('#d2a64a')); }
  // salles de prière : tapis tournés vers le Haram, baie vitrée au nord
  for (const [id, c0, c1] of [['P9', '#8e2f33', '#b8474a'], ['P10', '#1f6b50', '#2f8a68']]) { const l = lot(id, 'uni'); for (let y = -366, i = 0; y < -334; y += 3.6, i++) l.boite(-73, y, 33, 1.62, .02, .22, hex(i % 2 ? c0 : c1)); const v = new Lot(); v.quad(V(-44, -330.6, 0), V(-104, -329.2, 0), V(-104, -329.2, 9), V(-44, -330.6, 9)); pose(v, new THREE.MeshBasicMaterial({ color: '#bfe9ff', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }), niv[id].cont, 3); for (let x = -104; x <= -44; x += 10) lot(id, 'or').boite(x, -330, .35, .35, 0, 9, hex('#d2a64a')); }
  // taxis au B2
  { const l = lot('B2', 'uni'), noir = hex('#23282b'); lot('B2', 'uni').boite(-70, -392, 44, 13, .02, .16, hex('#5e6462')); for (let i = 0; i < 7; i++) { const x = -106 + i * 12, y = i % 2 ? -386 : -398, c = hex(['#f2c230', '#f7f5ee', '#2f8a68', '#f2c230', '#f7f5ee', '#f2c230', '#2f8a68'][i]); l.boite(x, y, 4.6, 2, .7, 2.4, c); l.boite(x - .3, y, 2.6, 1.75, 2.4, 3.8, noir); l.boite(x - .3, y, 2.3, 1.6, 3.8, 4, c); for (const s of [-1, 1]) for (const t of [-1, 1]) l.boite(x + s * 2.8, y + t * 1.8, .8, .3, 0, 1.5, noir); } }

  // ——— Réceptions : une zone à la couleur de la tour, un comptoir ———
  const receptions = []; for (const t of TOURS) { const id = t.rec === 'M2' ? 'P8' : t.rec || 'P5', c = hex(t.c), z = new Lot(), q = centre(t.lob); z.plat(t.lob, .06, c); pose(z, receptions[0] ? receptions[0].material : new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), niv[id].plein, 1, 1); receptions.push(niv[id].plein.children.at(-1)); const l = lot(id, 'uni'); l.boite(q[0] + (t.id === 'zamzam' ? -8 : t.id === 'hajar' ? 2 : 0), q[1] + (t.id === 'horloge' ? 12 : t.id === 'marwa' ? 14 : t.id === 'safa' ? 20 : 10), 7, 1.6, 0, 3.4, hex('#7b5a36')); l.boite(q[0] + (t.id === 'zamzam' ? -8 : t.id === 'hajar' ? 2 : 0), q[1] + (t.id === 'horloge' ? 12 : t.id === 'marwa' ? 14 : t.id === 'safa' ? 20 : 10), 7.4, 2, 3.4, 3.8, hex('#efe6d3')); }
  { const z = new Lot(), t = TOURS.find(q => q.id === 'horloge'); z.plat(t.lob, .06, hex('#8e2f33')); pose(z, receptions[0].material, niv.P6.plein, 1); for (let y = -500, i = 0; y < -470; y += 3.6, i++) lot('P6', 'uni').boite(-70, y, 30, 1.6, .08, .26, hex(i % 2 ? '#8e2f33' : '#b8474a')); const s = new Lot(); auSol(s, -70, -430, 30, 30, 'S2', '#a8802a'); pose(s, mSol, niv.P6.plein, 2); const u = new Lot(); auSol(u, -70, -430, 30, 30, 'M2', '#a8802a'); pose(u, mSol, niv.P8.plein, 2); }

  // ——— Ascenseurs ———
  const porte = (id, s, n, l, i, c, num) => { // l : largeur ; i : rang du panneau
    const HP = 12.6, [tx, ty] = [-n[1], n[0]], a = Math.atan2(ty, tx), C = hex(c), P = (u, d, h) => V(s[0] + tx * u + n[0] * d, s[1] + ty * u + n[1] * d, h), u_ = lot(id, 'uni'), m = lot(id, 'met'), k = l > 16 ? 3 : 2, w = l / k;
    u_.boite(s[0], s[1], l / 2 + 1.2, 4.4, 0, HP, hex('#ece4d3'), a); u_.boite(s[0], s[1], l / 2 + 1.5, 4.8, HP, HP + .9, C, a); u_.boite(s[0] + n[0] * 4.45, s[1] + n[1] * 4.45, l / 2 + 1.2, .3, HP - 1.7, HP, C, a); for (const e of [-1, 1]) u_.boite(s[0] + tx * e * (l / 2 + .6) + n[0] * 4.5, s[1] + ty * e * (l / 2 + .6) + n[1] * 4.5, .75, .35, 0, HP, C, a);
    for (let j = 0; j < k; j++) { const o = (j - (k - 1) / 2) * w; m.boite(s[0] + tx * o + n[0] * 4.45, s[1] + ty * o + n[1] * 4.45, w * .41, .14, 0, 9.4, hex('#d5dbda'), a); lot(id, 'lum').boite(s[0] + tx * o + n[0] * 4.64, s[1] + ty * o + n[1] * 4.64, .14, .08, .2, 9.3, hex('#2a3330'), a); lot(id, 'lum').boite(s[0] + tx * o + n[0] * 4.64, s[1] + ty * o + n[1] * 4.64, 1.3, .1, 9.75, 10.5, hex('#ffb53c'), a); }
    const H = l * .4, z = HP + 1.1; lot(id, 'pan').quad(P(-l / 2, 4.6, z), P(l / 2, 4.6, z), P(l / 2, 4.6, z + H), P(-l / 2, 4.6, z + H), pl.uv(i)); lot(id, 'pan').quad(P(l / 2, 4.3, z), P(-l / 2, 4.3, z), P(-l / 2, 4.3, z + H), P(l / 2, 4.3, z + H), pl.uv(i));
    disque(lot(id, 'lum'), s[0] + n[0] * 12, s[1] + n[1] * 12, 5.4, C, .14); auSol(lot(id, 'sol'), s[0] + n[0] * 12, s[1] + n[1] * 12, 8.4, 8.4, num, '#ffffff', [-n[0], -n[1]]);
  };
  const montant = (w, d) => { const o = new Lot(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) o.boite(i * w / 2, j * d / 2, .28, .28, 0, 1); return o.geo(); };
  const gaine = (cle, s, n, l, c, arrets, haut) => { // haut : 'CH' quand la cabine monte aux chambres
    const g = new THREE.Group(), a = Math.atan2(n[0], -n[1]), w = l + 1, d = 6.4, vg = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })), mo = new THREE.Mesh(montant(w, d), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .95 })), cab = new THREE.Group();
    g.position.set(s[0], 0, -s[1]); g.rotation.y = -a; vg.renderOrder = 4; const cw = Math.max(8, l > 17 ? l / 3 : l / 2), cm = new THREE.MeshBasicMaterial({ color: '#fff2cf', transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }), ct = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1 }), cv_ = new THREE.Mesh(new THREE.BoxGeometry(cw * .96, 11, 6).translate(0, 5.6, 0), cm); cv_.renderOrder = 5; cab.add(cv_); for (const y of [0, 11.3]) cab.add(new THREE.Mesh(new THREE.BoxGeometry(cw * 1.06, .7, 6.6).translate(0, y, 0), ct)); { const o = new Lot(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) o.boite(i * cw * .5, j * 3.1, .26, .26, 0, 11.3); cab.add(new THREE.Mesh(o.geo(), ct)); } g.add(vg, mo, cab); racine.add(g);
    asc[cle] = { cle, g, vg, mo, cab, s, n, l, c, arrets, haut, mats: [vg.material, mo.material, cm, ct], vit: .75 + Math.random() * .5, ph: Math.random() * 9 }; return asc[cle];
  };
  const reel = id => id === 'M2' ? 'P8' : id === 'S2' ? 'P6' : id;
  TOURS.forEach((t, i) => {
    for (const id of t.arrets) porte(reel(id), t.a.s, t.a.n, t.a.l || 17, i, t.c, '1'); gaine(t.id + '1', t.a.s, t.a.n, t.a.l || 17, t.c, t.arrets.map(reel), t.un ? 'CH' : null);
    if (t.b) { const r = reel(t.rec || 'P5'); porte(r, t.b.s, t.b.n, t.b.l || 17, i, t.c, '2'); gaine(t.id + '2', t.b.s, t.b.n, t.b.l || 17, t.c, [r], 'CH'); }
  });
  for (const id of ['P0', 'P9']) porte(id, MUSEE.s, MUSEE.n, 14, TOURS.length, '#f7f2e5', '1'); gaine('musee1', MUSEE.s, MUSEE.n, 14, '#f7f2e5', ['P0', 'P9']);

  // ——— Musée : quatre petits cadrans ———
  const petit = new THREE.MeshBasicMaterial({ map: cadran(), transparent: true, alphaTest: .4 }); { const g = new THREE.Group(); lot('P9', 'uni').boite(-84, -490, 9, 7, 0, 11, hex('#dccfb6')); cadransEt(g, -84, -490, 6, 4.6, petit, [9.2, 7.2]); niv.P9.cont.add(g); }

  // ——— Fin des étages : un objet par matière ———
  for (const id in niv) { const N = niv[id], l = N.lots; pose(l.mur, mB, N.cont, 0, 2); pose(l.uni, mU, N.cont, 0, 2); pose(l.or, mO, N.cont, 0, 2); pose(l.met, mMet, N.cont); pose(l.lum, mLum, N.cont); pose(l.pan, mPan, N.cont); pose(l.sol, mSol, N.cont, 3); delete N.lots; }

  // ——— Escalators : rampes de hauteur 1, étirées entre deux étages ———
  const tE = (() => { const [c, g] = cv(32, 64); g.fillStyle = '#5a6262'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#d9dedd'; g.fillRect(0, 0, 32, 10); g.fillStyle = '#8b9594'; for (let i = 0; i < 8; i++) g.fillRect(i * 4, 12, 2, 50); return texture(c); })(), mE = new THREE.MeshLambertMaterial({ map: tE, side: THREE.DoubleSide }), mE2 = new THREE.MeshLambertMaterial({ map: tE.clone(), side: THREE.DoubleSide }), mR = new THREE.MeshBasicMaterial({ color: '#7fe3bd', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }), mM = L({ side: THREE.DoubleSide });
  for (const e of ESCALATORS) { const g = new THREE.Group(), q = (x0, x1, h0, h1, m, uv) => { const o = new Lot(); o.quad(V(x0, e.y0, h0), V(x1, e.y0, h0), V(x1, e.y1, 1 + h1), V(x0, e.y1, 1 + h1), uv); return pose(o, m, g); }, n = 14; for (const [s, m, d] of [[-1, mE, 1], [1, mE2, -1]]) { const x = e.x + s * 2.5; q(x - 1.8, x + 1.8, .02, .02, m, [0, 0, 1, n * d]); } const c = new Lot(), dc = hex('#c9a45a'); for (const x of [-4.7, -.45, 3.8]) { c.quad(V(e.x + x, e.y0, .06), V(e.x + x + .9, e.y0, .06), V(e.x + x + .9, e.y1, 1.06), V(e.x + x, e.y1, 1.06), undefined, dc); } pose(c, mM, g); for (const x of [-4.4, 4.4]) { const o = new Lot(); o.quad(V(e.x + x, e.y0, 0), V(e.x + x, e.y1, 1), V(e.x + x, e.y1, 1.13), V(e.x + x, e.y0, .13)); pose(o, mR, g, 5); } racine.add(g); esc.push({ ...e, g }); }

  // ——— Chambres : le bas de chaque tour, coupé ———
  const pied = { safa: 0, marwa: 1, zamzam: 2, hajar: 3, maqam: 4, qibla: 5 }, tT = fenetres(0), tN = fenetres(1), pts = f => { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i] / 10, f[i + 1] / 10]); return p; };
  for (const t of TOURS) { const g = new THREE.Group(), p = t.id === 'horloge' ? rect(-109, -506.8, -29.2, -459.1) : pts(TOURS3D[pied[t.id]][0]), h = { horloge: 92, zamzam: 66, hajar: 66 }[t.id] || 48, o = new Lot(), b = new Lot(); o.murs(p, 0, h, hex('#e9dcc2'), 16, 14); b.plat(p, h, hex(t.c)); b.murs(p, h - 1.6, h + .3, hex(t.c), 40, 40); b.murs(p, -.3, 1.6, hex(t.c), 40, 40);
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: tT, emissiveMap: tN, emissive: '#ffffff', emissiveIntensity: .8, transparent: true, opacity: 1 }), mb = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, side: THREE.DoubleSide }); const A = pose(o, m, g, 6), B = pose(b, mb, g, 6);
    if (t.id === 'horloge') { const d = new Lot(), e = new Lot(); d.boite(-69, -483, 30, 20, h, h + 46, hex('#e6dcc6')); e.boite(-69, -483, 31, 21, h + 46, h + 49, hex('#e2b65a')); e.tour(-69, -483, 8, [[20, h + 49], [15, h + 60], [6, h + 78], [2, h + 100], [.3, h + 116]], hex('#2f7a68'), Math.PI / 8, false); e.boite(-69, -483, 31, 21, h - .2, h + 1.6, hex('#e2b65a')); pose(d, mU, g); pose(e, mO, g); g.userData.heure = cadransEt(g, -69, -483, h + 23, 17, petit, [30.4, 20.4]); }
    racine.add(g); tours[t.id] = { g, m, mb, A, B, h, c: centre(p) }; }

  // ——— Passants : pions simples, à l'échelle du visiteur ———
  const pion = new Lot(); pion.tour(0, 0, 8, [[1, 0], [.95, .5], [.62, 3.2], [.66, 4.4], [.3, 5]], W1); pion.tour(0, 0, 8, [[.05, 4.8], [.5, 5.1], [.55, 5.6], [.36, 6.1], [.02, 6.25]], hex('#c9956a')); const gP = pion.geo(), mPi = L({}), habits = ['#efe9db', '#e6ddca', '#8d8a80', '#e9dcc0', '#b9b19c', '#9aa39c', '#efe9db', '#cdbfa6'], gens = {};
  const troupe = (id, l, bouge) => { const m = new THREE.InstancedMesh(gP, mPi, l.length), c = new THREE.Color(); l.forEach((q, i) => { m.setMatrixAt(i, mat4(q[0], q[1], 0, q[2] || 0, .85, .85 * (q[3] || 1), .85)); m.setColorAt(i, c.set(habits[(i * 5 + id.length) % habits.length])); }); m.frustumCulled = false; niv[id].cont.add(m); gens[id] = { m, l, bouge }; };
  const file = n => Array.from({ length: n }, (_, i) => ({ u: (i * .618) % 1, v: .035 + (i * .37 % 1) * .03, d: i % 2 ? 1 : -1, x: (i % 2 ? -1 : 1) * (2.6 + i * .73 % 5) })); for (const [id, n] of [['P0', 34], ['P1', 14], ['P2', 14]]) { const l = file(n); troupe(id, l.map(() => [0, 0]), l); }
  for (const id of ['P3', 'P4']) troupe(id, assis.filter(a => a[0] === id).map((a, i) => [a[1], a[2], i, .72])); { const r = []; for (let y = -362, j = 0; y < -340; y += 7.2, j++) for (let x = -102; x < -44; x += 5.2) if ((x * 7 + j * 13 | 0) % 4) r.push([x, y, 0]); troupe('P9', r); troupe('P10', r.map(q => [q[0] + 1, q[1], 0])); } troupe('B2', [[-96, -378], [-84, -406], [-60, -379], [-48, -405], [-40, -380]]); troupe('P11', [[-130, -420], [-140, -410], [-12, -430], [4, -424], [-20, -340], [-126, -340], [-120, -350]]);

  const M4 = new THREE.Matrix4();
  return {
    racine, niv, asc, esc, tours, petit,
    avance(dt, T) { // vie de la maquette : escalators, passants
      tE.offset.y -= dt * .55; mE2.map.offset.y -= dt * .55; for (const id in gens) { const { m, bouge } = gens[id]; if (!bouge || !m.parent.parent.visible || !niv[id].g.visible) continue; const y0 = id === 'P0' ? -210 : -340, y1 = -446; bouge.forEach((b, i) => { b.u = (b.u + b.v * dt * (id === 'P0' ? .55 : 1) + 1) % 1; const u = b.d > 0 ? b.u : 1 - b.u, y = y0 + (y1 - y0) * u, dehors_ = y > -322, x = (dehors_ ? -66 + (y + 322) * .22 : -70) + b.x * (dehors_ ? 2.4 : 1); M4.copy(mat4(x, y, Math.abs(Math.sin(T * 7 + i)) * .18, 0, .85, .85, .85)); m.setMatrixAt(i, M4); }); m.instanceMatrix.needsUpdate = true; }
    },
  };
}
