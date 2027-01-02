// Le dehors : les tours en vrai volume, l'esplanade et la porte 1 du Haram, posées sur un socle de maquette.
import { THREE, Lot, V, hex, W1, ccw, centre, dalles, pave, facade, fenetres, cadran, plaques } from './base.js';
import { CADRE, HARAM, ESPLANADE, RUES, VOISINS, TOURS3D } from './releve.js';
import { TOURS } from './donnees.js';
import { BOUTIQUES } from './boutiques.js';
import { enseignes } from './enseignes.js';

const couper = (p, ok, inter) => { const r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = ok(a), B = ok(b); if (A) r.push(a); if (A !== B) r.push(inter(a, b)); }); return r; };
function dansCadre(p) { // garde ce qui tient sur le socle
  const c = CADRE, t = (a, b, k, v) => { const f = (v - a[k]) / (b[k] - a[k]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  p = couper(p, q => q[0] >= c.x0, (a, b) => t(a, b, 0, c.x0)); p = couper(p, q => q[0] <= c.x1, (a, b) => t(a, b, 0, c.x1));
  p = couper(p, q => q[1] >= c.y0, (a, b) => t(a, b, 1, c.y0)); return couper(p, q => q[1] <= c.y1, (a, b) => t(a, b, 1, c.y1));
}
const TEINTES = { '#3d696b': '#2f7a68', '#aca392': '#dccfb6', '#bba57c': '#d8c49c', '#786c57': '#b7a482', '#544c37': '#aa9d83', '#787d79': '#9aa09c', '#5e454b': '#84705f', '#9e7c62': '#c7ae8a', '#9b8278': '#c6b197' };

// portail de la porte 1 et ses deux minarets ; sert aussi, en réduction, au bout du parvis de l'étage GF
export function porteHaram(lot, or, x, y, nx, ny, k = 1) {
  const tx = -ny, ty = nx, B = hex('#efe9dc'), G_ = hex('#cfc7b6'), OR = hex('#d2a64a'), N = hex('#2b1d10'), a = Math.atan2(ty, tx), P = (u, d, h) => V(x + tx * u * k + nx * d * k, y + ty * u * k + ny * d * k, h * k);
  lot.boite(x - nx * 3 * k, y - ny * 3 * k, 13 * k, 4.4 * k, 0, 30 * k, B, a); lot.boite(x - nx * 3 * k, y - ny * 3 * k, 13.8 * k, 5 * k, 30 * k, 31.6 * k, G_, a);
  const n = 12, arc = (l, h0, f, d, c) => { for (let i = 0; i < n; i++) { const p = j => { const t = Math.PI * (1 - j / n); return [Math.cos(t) * l, h0 + f * Math.pow(Math.sin(t), .8)]; }, [u0, z0] = p(i), [u1, z1] = p(i + 1); lot.quad(P(u0, d, .2), P(u1, d, .2), P(u1, d, z1), P(u0, d, z0), undefined, c); } };
  arc(9.6, 15, 9.4, 1.55, OR); arc(8.8, 15, 8.6, 1.7, G_); arc(7.4, 14, 7.4, 1.85, N); for (const u of [-3.6, 0, 3.6]) lot.quad(P(u - 1.4, 2, .2), P(u + 1.4, 2, .2), P(u + 1.4, 2, 11), P(u - 1.4, 2, 11), undefined, OR);
  for (const s of [-1, 1]) { const mx = x + tx * s * 19 * k - nx * 4 * k, my = y + ty * s * 19 * k - ny * 4 * k, t = p => lot.tour(mx, my, 8, p.map(([r, h, c]) => [r * k, h * k, c]), B, Math.PI / 8, false);
    t([[5, 0, G_], [5, 21, B], [5.4, 22, G_], [4.1, 22.3], [4, 39, B], [5.7, 42, G_], [5.7, 44, G_], [3.1, 44.2], [3, 69, B], [4.1, 71.4, G_], [4.1, 73, G_], [2.2, 73.2], [2.1, 78, B], [2.3, 80, G_], [1.4, 82.6], [.3, 84.2]]); or.tour(mx, my, 8, [[.25 * k, 84 * k], [.6 * k, 85.4 * k], [.2 * k, 86.6 * k], [.45 * k, 87.6 * k], [.08 * k, 90 * k]], hex('#e2b65a')); }
}

export function cadransEt(groupe, x, y, z, R, mC, demi) { // quatre cadrans à l'heure de La Mecque
  const gd = new THREE.CircleGeometry(R, 48), mA = new THREE.MeshBasicMaterial({ color: '#0b3f2a', clippingPlanes: mC.clippingPlanes }), ga = (l, w) => new THREE.PlaneGeometry(w, l).translate(0, l * .36, 0), gH = ga(R * .535, R * .088), gM = ga(R * .81, R * .06), A = [];
  for (const [dx, dy, a] of [[0, demi[1], Math.PI], [0, -demi[1], 0], [demi[0], 0, Math.PI / 2], [-demi[0], 0, -Math.PI / 2]]) { const g = new THREE.Group(), d = new THREE.Mesh(gd, mC), h = new THREE.Mesh(gH, mA), m = new THREE.Mesh(gM, mA); g.position.set(x + dx, z, -(y + dy)); g.rotation.y = a; h.position.z = R * .012; m.position.z = R * .017; g.add(d, h, m); groupe.add(g); A.push([h, m]); }
  return () => { const t = new Date(Date.now() + 3 * 36e5), mi = t.getUTCMinutes() + t.getUTCSeconds() / 60, he = t.getUTCHours() % 12 + mi / 60; for (const [h, m] of A) { h.rotation.z = -he * Math.PI / 6; m.rotation.z = -mi * Math.PI / 30; } };
}

export function dehors(plan) {
  const g = new THREE.Group(), clip = [plan], S = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, clippingPlanes: clip, ...o }), L = o => new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: clip, ...o });
  const pose = (lot, m, o = {}) => { const q = new THREE.Mesh(lot.geo(), m); q.castShadow = o.cast !== false; q.receiveShadow = true; q.renderOrder = o.ro || 0; g.add(q); return q; };
  // ——— Socle, esplanade, rues ———
  const { x0, x1, y0, y1 } = CADRE, R = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], so = new Lot(), vert = hex('#123b2e'), vf = hex('#0a241c'), dor = hex('#c99a45'); so.murs(R, -16, -1.6, vert, 60, 60); so.murs(R, -1.6, -.4, dor, 60, 60); so.plat(R, -16, vf, undefined, true); pose(so, S({ roughness: .42, metalness: .15 }));
  const sol = new Lot(); sol.plat(R, -.4, hex('#b9ad97')); pose(sol, L({ map: pave() }), { cast: false });
  const cour = new Lot(); cour.plat(ESPLANADE, -.05, W1, p => [p[0] / 9.6, p[1] / 9.6]); pose(cour, S({ map: dalles(1), roughness: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), { cast: false });
  const route = new Lot(); for (const [w, r] of RUES) { for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w, q = dansCadre([[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]); if (q.length > 2) route.plat(q, .02, hex('#8b857b')); } }
  if (route.k.length) pose(route, L({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { cast: false });
  // ——— Voisins : blocs simples et bas, pour ne pas cacher les tours ———
  const vo = new Lot(); for (const [haut, p] of VOISINS) { const h = 7 + haut * .11; vo.murs(p, -.4, h, hex('#cbc1ae'), 40, 40); vo.plat(p, h, hex('#ddd5c5')); } pose(vo, L());
  // ——— La mosquée : façade sud, porte 1 ———
  const mu = new Lot(), to = new Lot(), H = HARAM, OR = new Lot(); mu.murs(H, 0, 22.3, W1, 10.4, 21); to.plat(H, 22.3, hex('#efe9dd')); to.murs(H, 22.3, 23.6, hex('#e6dfd0'), 50, 50);
  pose(mu, L({ map: facade(0), emissiveMap: facade(1), emissive: '#ffffff', emissiveIntensity: .75, color: new THREE.Color(1.25, 1.23, 1.2) })); porteHaram(to, OR, -37, -161.6, -.2, -.98); pose(to, S({ roughness: .6 }));
  // ——— Les tours, volumes relevés ———
  const fen = new Lot(), uni = new Lot(), coul = new Lot(), dore = '#ffcc00';
  for (const [f, m, h, rs, rh, c, rc, st] of TOURS3D) {
    const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i] / 10, f[i + 1] / 10]); const col = hex(TEINTES[c] || c), cr = hex(TEINTES[rc] || rc), q = ccw(p), lot = c === dore ? OR : h - m > 24 && c !== 'white' && c !== '#3d696b' ? fen : uni, base = rs && rh ? h - rh : h, T = rc === dore ? OR : uni, cx = q.reduce((s, a) => s + a[0], 0) / q.length, cy = q.reduce((s, a) => s + a[1], 0) / q.length;
    if (base > m) lot.murs(q, m, base, col, 27, 24, m / 24 % 1);
    if (rs === 1 || rs === 3) { const n = rs === 1 ? 5 : 1; for (let j = 0; j < n; j++) { const a0 = j / n * Math.PI / 2, a1 = (j + 1) / n * Math.PI / 2, k0 = rs === 1 ? Math.cos(a0) : 1, k1 = rs === 1 ? Math.cos(a1) : 0, z0 = base + (rs === 1 ? Math.sin(a0) : 0) * rh, z1 = base + (rs === 1 ? Math.sin(a1) : 1) * rh; q.forEach((a, i) => { const b = q[(i + 1) % q.length], e = (s, k, z) => V(cx + (s[0] - cx) * k, cy + (s[1] - cy) * k, z); T.quad(e(a, k0, z0), e(b, k0, z0), e(b, Math.max(k1, .002), z1), e(a, Math.max(k1, .002), z1), undefined, cr); }); } }
    else if (rs === 4 && rh) { const a = st * Math.PI / 180, dx = Math.sin(a), dy = Math.cos(a), pr = q.map(s => s[0] * dx + s[1] * dy), lo = Math.min(...pr), hi = Math.max(...pr), z = q.map((_, i) => h - (pr[i] - lo) / (hi - lo || 1) * rh); q.forEach((s, i) => { const j = (i + 1) % q.length; T.quad(V(...s, base), V(...q[j], base), V(...q[j], z[j]), V(...s, z[i]), undefined, cr); }); for (let i = 1; i < q.length - 1; i++) T.quad(V(...q[0], z[0]), V(...q[i], z[i]), V(...q[i + 1], z[i + 1]), V(...q[i + 1], z[i + 1]), undefined, cr); }
    else T.plat(q, h, cr);
  }
  // chaque tour porte sa couleur, la même que dans la liste et sur les ascenseurs
  ['safa', 'marwa', 'zamzam', 'hajar', 'maqam', 'qibla'].forEach((id, i) => { const [f, , h] = TOURS3D[i], p = [], c = hex(TOURS.find(t => t.id === id).c); for (let j = 0; j < f.length; j += 2) p.push([f[j] / 10, f[j + 1] / 10]); const m = centre(p), q = p.map(a => [m[0] + (a[0] - m[0]) * 1.03, m[1] + (a[1] - m[1]) * 1.03]); coul.murs(q, h - 7, h + 2.4, c, 60, 60); coul.plat(q, h + 2.4, c); }); pose(coul, L({ emissive: '#ffffff', emissiveIntensity: .04 }));
  pose(fen, L({ map: fenetres(0), emissiveMap: fenetres(1), emissive: '#ffffff', emissiveIntensity: .95, color: new THREE.Color(1.35, 1.31, 1.25) })); pose(uni, L({ side: THREE.DoubleSide }));
  // croissant de la flèche
  OR.tour(-68.6, -483, 10, [[1.1, 571], [1, 574], [2.6, 577], [1, 579.4], [.8, 581.6], [1.9, 583.6], [.5, 586]], hex('#d9a83f')); for (let i = 0; i < 14; i++) { const f = t => { const a = -Math.PI / 2 + (t / 14 - .5) * 5.1, w = 1.9 * Math.sin(t / 14 * Math.PI); return [[Math.cos(a) * 4.6, Math.sin(a) * 4.6], [Math.cos(a) * (4.6 - w), Math.sin(a) * (4.6 - w) + w * .15]]; }, [a, b] = f(i), [d, e] = f(i + 1); for (const k of [-.4, .4]) OR.quad([-68.6 + a[0], 591 + a[1], 483 + k], [-68.6 + d[0], 591 + d[1], 483 + k], [-68.6 + e[0], 591 + e[1], 483 + k], [-68.6 + b[0], 591 + b[1], 483 + k], undefined, hex('#e8bc55')); }
  pose(OR, S({ metalness: .75, roughness: .34, side: THREE.DoubleSide, emissive: '#ffb93c', emissiveIntensity: .28 }));
  const tC = cadran(), mC = new THREE.MeshLambertMaterial({ map: tC, transparent: true, alphaTest: .4, emissive: '#ffffff', emissiveMap: tC, emissiveIntensity: .8, clippingPlanes: clip }), heure = cadransEt(g, -68.6, -483, 447.4, 21.5, mC, [32.2, 22.6]);
  const ec = plaques([1], 1, 1024, 256, (c, _, w, h) => { c.fillStyle = '#7dffa8'; c.direction = 'rtl'; c.font = "700 190px 'Readex Pro','Noto Naskh Arabic',Arial,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('الله أكبر', w / 2, h * .54); }), le = new Lot();
  for (const [x, y, nx, ny] of [[-68.6, -459.2, 0, 1], [-68.6, -506.8, 0, -1], [-35.2, -483, 1, 0], [-102, -483, -1, 0]]) { const tx = -ny, ty = nx, w = 13; le.quad(V(x - tx * w, y - ty * w, 473), V(x + tx * w, y + ty * w, 473), V(x + tx * w, y + ty * w, 479.5), V(x - tx * w, y - ty * w, 479.5), ec.uv(0)); } pose(le, new THREE.MeshBasicMaterial({ map: ec.t, transparent: true, clippingPlanes: clip }), { cast: false });
  g.add(...enseignes(BOUTIQUES.filter(b => b.dehors), clip)); // commerces utiles le long de la façade ouest
  return { g, heure };
}
