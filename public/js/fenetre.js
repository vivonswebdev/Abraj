// La vue depuis une fenêtre ou une terrasse : le Haram et la ville de Ziyara 3D, regardés d'un point et d'une hauteur donnés.
// Même carte graphique que la maquette : une seule des deux scènes travaille à la fois.
import * as THREE from '../haram/three.js';
import { creerRendu } from '../haram/rendu.js';
import { eclairage } from '../haram/lumiere.js';
import { situer, soleil, dateLocale, minutesLocales } from '../haram/ciel.js';
import { construire } from '../haram/makkah/monde.js';
import { trieur } from '../haram/tri.js';
import { Lot, hex, mat4, inside } from '../haram/outils.js';
import { COURS, GRAND } from '../haram/makkah/geo.js';
import { KC, CONTOURS } from './vue-calcul.js';

const RAD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ecart = a => Math.atan2(Math.sin(a), Math.cos(a));
const DEDANS = ['cols', 'nm', 'n0', 'n1', 'n2', 'a0', 'a1', 'dome', 'cages']; // l'intérieur de la mosquée ne se voit pas d'une fenêtre : on le retire
const MATAF = -4.95;

export async function creerFenetre(R, zone, { mobile = false, qualite = '', etape = async () => {} } = {}) {
  situer(21.422487, 39.826206); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .5, 6000), Q = creerRendu(R, scene, { mobile, depart: qualite });
  const monde = await construire({ mobile, Q, R }, etape); for (const k of DEDANS) { const g = monde[k]; if (!g?.isObject3D) continue; g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); }
  scene.add(monde.racine); if (monde.numeros) monde.numeros.visible = false; await etape(); foule(monde); toits(); const dessous = o => { while (o.parent) o = o.parent; return o === scene; }, tri = trieur((monde.repetes || []).filter(dessous)), L = eclairage(scene, R, monde, { mobile });

  // ——— Pèlerins : des silhouettes, en cercles autour de la Kaaba, et des passants sur l'esplanade ———
  function foule(monde) {
    const o = new Lot(); o.tour(0, 0, 5, [[.3, 0], [.24, .9], [.27, 1.3], [.07, 1.5]]); o.tour(0, 0, 5, [[.04, 1.47], [.13, 1.6], [.1, 1.76], [.01, 1.8]], hex('#8a6a50')); const g = o.geo(), m = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0 }), C = ['#f7f4ec', '#f3efe4', '#fbf9f3', '#ece6d8', '#1c1c20', '#23232a', '#3a3f4a', '#6d5a48', '#5a6f66'].map(c => new THREE.Color(c)); monde.nuit.push([m, .16]); let gr = 7; const h = () => (gr = (gr * 16807) % 2147483647) / 2147483647;
    const cercles = []; for (let b = 0; b < 8; b++) { const r0 = 13.4 + b * 4.7, P = []; for (let r = r0; r < r0 + 4.6; r += 1.15) { const pas = 1 + b * .17, n = Math.floor(2 * Math.PI * r / pas); for (let i = 0; i < n; i++) if (h() < .86 - b * .05) { const a = (i + h() * .7) / n * 2 * Math.PI, q = r + (h() - .5) * .8; P.push([Math.cos(a) * q, Math.sin(a) * q, a]); } } const I = new THREE.InstancedMesh(g, m, P.length); P.forEach((p, i) => { I.setMatrixAt(i, mat4(p[0], p[1], 0, p[2], 1, .94 + h() * .1, 1)); I.setColorAt(i, C[Math.floor(h() ** 1.35 * C.length)]); }); I.frustumCulled = false; const G = new THREE.Group(); G.position.set(KC[0], MATAF, -KC[1]); G.add(I); scene.add(G); cercles.push([G, .92 / (r0 + 2)]); }
    const P = []; for (let i = 0; i < 5200 && P.length < 900; i++) { const x = -190 + h() * 260, y = -330 + h() * 190; if (inside(COURS, x, y) && !inside(GRAND, x, y) && y > -322) P.push([x, y, h() * 6.28]); } const I = new THREE.InstancedMesh(g, m, P.length); P.forEach((p, i) => { I.setMatrixAt(i, mat4(p[0], p[1], .06, p[2])); I.setColorAt(i, C[Math.floor(h() * C.length)]); }); I.frustumCulled = false; scene.add(I); monde.cercles = cercles;
  }

  function toits() { // les toits des tours, vus de plus haut : un muret, un sol, quelques machines
    const o = new Lot(), sol = hex('#b4ac9b'), mur = hex('#d5ccba'), ma = [hex('#a9a598'), hex('#c4bfb1'), hex('#8f8c82')]; for (const [id, h] of [['safa', 232], ['marwa', 232], ['zamzam', 279], ['hajar', 279], ['maqam', 232.4], ['qibla', 232.4]]) { const p = CONTOURS[id], c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), k = f => p.map(q => [c[0] + (q[0] - c[0]) * f, c[1] + (q[1] - c[1]) * f]), i = [...p.keys()].sort((a, b) => Math.hypot(p[b][0] - c[0], p[b][1] - c[1]) - Math.hypot(p[a][0] - c[0], p[a][1] - c[1]))[0], a = Math.atan2(p[i][1] - c[1], p[i][0] - c[0]), L_ = Math.hypot(p[i][0] - c[0], p[i][1] - c[1]) * .62; o.plat(k(.95), h + .12, sol); o.murs(k(.985), h, h + 1.7, mur, 40, 40); o.murs([...k(.95)].reverse(), h, h + 1.7, mur, 40, 40); for (let j = -3; j <= 3; j++) { const d = j / 3 * L_, s = j % 2 ? 4.5 : -4.5; o.boite(c[0] + Math.cos(a) * d - Math.sin(a) * s, c[1] + Math.sin(a) * d + Math.cos(a) * s, 3.6 - Math.abs(j) * .4, 2.4, h, h + 2.6 + (j & 1), ma[(j + 6) % 3], a); } }
    const m = new THREE.Mesh(o.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); monde.sombre.push([m.material, .55, m.material.color.clone()]); m.castShadow = m.receiveShadow = true; scene.add(m);
  }

  // ——— Regard : cap (0 au nord, vers l'est), inclinaison, ouverture ———
  const W = { w: 1, h: 1, haut: 0, bas: 0 }, C = { cap: 0, inc: -.1, fov: 46 }, B = { ...C }, O = { x: 0, y: -400, h: 100, cap: 0, lim: 80 * RAD }; let actif = false, id = 0, av = 0, rendu = 0, touche = 0, imgs = 0, somme = 0, surPas = null;
  const versPoint = (x, y, h) => { const dx = x - O.x, dy = y - O.y; return { cap: Math.atan2(dx, dy), inc: Math.atan2(h - O.h, Math.hypot(dx, dy)) }; }, limiter = () => { B.cap = O.cap + borne(ecart(B.cap - O.cap), -O.lim, O.lim); B.inc = borne(B.inc, -75 * RAD, 35 * RAD); B.fov = borne(B.fov, 5, 68); };
  function poser({ p, n, h, libre = false }, net) { O.x = p[0] + n[0] * (libre ? 0 : .8); O.y = p[1] + n[1] * (libre ? 0 : .8); O.h = h; O.cap = Math.atan2(n[0], n[1]); O.lim = (libre ? 105 : 80) * RAD; limiter(); if (net) Object.assign(C, B); reveiller(); }
  function vers(x, y, h, fov, net) { const q = versPoint(x, y, h); B.cap = q.cap; B.inc = q.inc; if (fov) B.fov = fov; limiter(); if (net) Object.assign(C, B); reveiller(); }
  function devant(inc = -.12, fov = 46, net) { B.cap = O.cap; B.inc = inc; B.fov = fov; limiter(); if (net) Object.assign(C, B); reveiller(); }
  const reveiller = () => { touche = performance.now(); };
  // un doigt tourne le regard, deux doigts rapprochent
  const D = new Map(); let pince = 0; const parPixel = () => C.fov * RAD / Math.max(200, W.h - W.haut - W.bas);
  zone.addEventListener('pointerdown', e => { if (e.target !== zone) return; zone.setPointerCapture?.(e.pointerId); D.set(e.pointerId, [e.clientX, e.clientY]); pince = 0; }); const lever = e => { D.delete(e.pointerId); pince = 0; }; zone.addEventListener('pointerup', lever); zone.addEventListener('pointercancel', lever); zone.addEventListener('contextmenu', e => e.preventDefault());
  zone.addEventListener('pointermove', e => { const a = D.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1], k = parPixel(); a[0] = e.clientX; a[1] = e.clientY; if (D.size === 1) { B.cap -= dx * k; B.inc += dy * k; } else { const [p, q] = [...D.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pince) B.fov *= pince / l; pince = l; } limiter(); reveiller(); });
  zone.addEventListener('wheel', e => { e.preventDefault(); B.fov *= Math.exp(e.deltaY * .0011); limiter(); reveiller(); }, { passive: false });

  // ——— Heure ———
  let mode = '', minute = 0; const HEURES = { matin: () => 9 * 60, apres: () => 15 * 60 + 30, coucher: () => { let m = 16 * 60; while (m < 20 * 60 && soleil(dateLocale(m)).alt > 2.2) m += 2; return m; }, nuit: () => 21 * 60 + 30, direct: () => minutesLocales() };
  function heure(m) { mode = m; minute = HEURES[m](); L.heure(minute); monde.heure?.(minute); L.viser(-40, -120, 430, true); R.shadowMap.needsUpdate = true; reveiller(); return minute; }

  R.domElement.addEventListener('webglcontextrestored', () => { if (!mode) return; L.heure((minute + 300) % 1440); heure(mode); if (!actif) { R.toneMappingExposure = 1.02; } }); // le téléphone avait repris la mémoire graphique : ciel, reflets et ombres sont refaits
  function dimension(w, h, haut, bas) { const ch = w !== W.w || h !== W.h; Object.assign(W, { w, h, haut, bas }); if (ch || !actif) Q.dimension(w, h); reveiller(); }
  function image() {
    const libre = Math.max(120, W.h - W.haut - W.bas); cam.fov = 2 * Math.atan(Math.tan(C.fov * RAD / 2) * W.h / libre) / RAD; cam.aspect = W.w / W.h; cam.position.set(O.x, O.h, -O.y); const ci = Math.cos(C.inc); cam.lookAt(O.x + Math.sin(C.cap) * ci, O.h + Math.sin(C.inc), -(O.y + Math.cos(C.cap) * ci)); cam.setViewOffset(W.w, W.h, 0, (W.bas - W.haut) / 2, W.w, W.h); cam.updateMatrixWorld(); tri.avance(cam, false); Q.rendre(cam, null);
  }
  function pas(dt) { const k = 1 - Math.exp(-dt * (D.size ? 22 : 6)); C.cap += ecart(B.cap - C.cap) * k; C.inc = mix(C.inc, B.inc, k); C.fov = Math.exp(mix(Math.log(C.fov), Math.log(B.fov), k)); for (const [g, v] of monde.cercles) g.rotation.y += v * dt; L.avance?.(av / 1000); surPas?.(); }
  function boucle(t) {
    if (!actif) return; id = requestAnimationFrame(boucle); if (document.hidden) { av = t; return; } const calme = t - touche > 2500; if (calme && t - rendu < 30) return; // au repos, trente images par seconde suffisent
    const brut = (t - av) / 1000; av = t; rendu = t; pas(borne(brut || .016, .001, .06)); image(); if (!calme && brut < .4) { imgs++; somme += brut; if (imgs >= 36) { const m = somme / imgs; imgs = somme = 0; if (m > .036 && Q.niveau > 1) { Q.maxi = Q.niveau - 1; Q.niveau_(Q.niveau - 1); R.shadowMap.needsUpdate = false; } } }
  }
  const tmp = new THREE.Vector3(), ecran = (x, y, h) => { tmp.set(x, h, -y).project(cam); return { x: (tmp.x + 1) / 2 * W.w, y: (1 - tmp.y) / 2 * W.h, devant: tmp.z < 1 }; };
  return { poser, vers, devant, heure, dimension, ecran, pas, image, C, B, O, monde, scene, cam, L, Q, get qualite() { return Q.niveau; }, get minute() { return minute; }, get mode() { return mode; }, set surPas(f) { surPas = f; },
    ouvrir(tourne = true) { if (actif) return; actif = true; Q.dimension(W.w, W.h); if (mode) { L.expo(); R.shadowMap.needsUpdate = true; } reveiller(); av = performance.now(); if (tourne) id = requestAnimationFrame(boucle); }, fermer() { actif = false; cancelAnimationFrame(id); D.clear(); Q.libere(); R.setRenderTarget(null); } };
}
