// Eau de Zamzam : bidons isothermes beiges, gobelets propres à droite, usagés à gauche. Commun aux deux mosquées.
import { Lot, V, hex, mat4, W1, THREE, X } from './atelier.js';

// une rangée de n bidons ; a : direction du robinet, comme le regard du visiteur (sin a, -cos a) ; f : 1 frais, 0 non frais
const HS = .2; export const ECART = .6, devant = (p, d) => [p.x + Math.sin(p.a) * d, p.y - Math.cos(p.a) * d];
export const rangee = (x, y, a, nb, o = {}) => Array.from({ length: nb }, (_, i) => { const u = (i - (nb - 1) / 2) * ECART; return { x: x + Math.cos(a) * u, y: y + Math.sin(a) * u, a, f: 1, n: 0, ...o }; });
export const emprise = (x, y, a, nb, m = 0) => { const l = nb * ECART / 2 + m, d = .42 + m, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return [x - l * c - d * s, y - l * s - d * c, x + l * c + d * s, y + l * s + d * c]; };

function etiquette() {
  const [c, g] = X.cv(1024, 256); g.fillStyle = '#e7e1d4'; g.fillRect(0, 0, 1024, 256); for (let y = 92; y < 240; y += 9) { g.fillStyle = 'rgba(96,86,66,.3)'; g.fillRect(0, y, 1024, 2.6); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, y + 4, 1024, 2.4); } g.fillStyle = 'rgba(96,86,66,.28)'; for (const y of [58, 84]) g.fillRect(0, y, 1024, 2);
  for (const [i, t, u, f] of [[0, 'مبرد', 'Cold', '#1f6fb8'], [1, 'غير مبرد', 'Not cold', '#94682a']]) { const x = 256 + i * 512; g.fillStyle = '#f4f0e6'; g.beginPath(); g.roundRect(x - 72, 92, 144, 146, 9); g.fill(); g.strokeStyle = 'rgba(96,86,66,.35)'; g.lineWidth = 1.5; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#1c2422'; g.font = "700 38px 'Readex Pro','Noto Naskh Arabic',Arial"; g.fillText('ماء زمزم', x, 124); g.fillStyle = f; g.beginPath(); g.roundRect(x - 65, 155, 130, 76, 8); g.fill(); g.fillStyle = '#fff'; g.font = "700 30px 'Readex Pro','Noto Naskh Arabic',Arial"; g.fillText(t, x, 178); g.direction = 'ltr'; g.font = "600 24px 'Readex Pro',Arial"; g.fillText(u, x, 210); }
  g.fillStyle = '#fff'; g.fillRect(0, 0, 12, 12); return X.T(c);
}
function bidon(f) { // l'avant est vers -y
  const o = new Lot(), blanc = hex('#f7f7f5'), beige = hex('#e9e4d8'), plateau = hex('#cbc4b4'), metal = hex('#8f959a'), sombre = hex('#5b6064'), n = 18, pr = [[.198, .3], [.232, .42], [.243, .78], [.254, .8], [.254, .98]];
  o.boite(0, 0, .232, .19, .03, .235, metal); o.boite(0, 0, .25, .215, .2, .235, hex('#b4b9bc')); for (const s of [-1, 1]) o.boite(s * .1, -.192, .085, .004, .06, .17, sombre); o.tour(0, 0, 14, [[.25, .235], [.274, .36], [.262, .36], [.24, .28]], plateau); o.boite(0, -.29, .17, .075, .235, .262, plateau);
  o.tour(0, 0, 16, [[.258, .975], [.264, 1], [.25, 1.03], [.12, 1.045], [.01, 1.046]], beige); for (const s of [-1, 1]) { o.boite(s * .285, 0, .03, .07, .86, .895, beige); o.boite(s * .305, 0, .01, .07, .82, .895, beige); }
  o.boite(0, -.262, .026, .03, .4, .455, blanc); o.boite(0, -.29, .012, .02, .395, .44, sombre); for (const s of [-1, 1]) o.tour(s * .125, -.31, 10, [[.044, .25], [.044, .46], [.038, .46], [.036, .3]], plateau); o.tour(.125, -.31, 10, [[.031, .3], [.036, .84], [.031, .84], [.027, .8]], blanc); for (let z = .5; z < .84; z += .045) o.tour(.125, -.31, 10, [[.0375, z], [.0375, z + .006]], hex('#d9dcdd')); o.tour(-.125, -.31, 8, [[.026, .38], [.034, .49], [.03, .49]], blanc);
  for (let i = 1; i < o.p.length; i += 3) if (o.p[i] > .19) o.p[i] += HS; // bidon posé sur un socle
  for (let i = 0; i < o.u.length; i += 2) { o.u[i] = .004; o.u[i + 1] = .985; } // le reste prend le blanc de l'image, coloré par les sommets
  for (const q of pr) q[1] += HS; for (let j = 1; j < pr.length; j++) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n - .5) * 2 * Math.PI, b = a + 2 * Math.PI / n, [r0, h0] = pr[j - 1], [r1, h1] = pr[j], u0 = (1 - f + i / n) / 2, u1 = u0 + .5 / n, v = h => Math.max(0, (h - HS - .42) / .56); o.quad(V(Math.cos(a) * r0, Math.sin(a) * r0, h0), V(Math.cos(b) * r0, Math.sin(b) * r0, h0), V(Math.cos(b) * r1, Math.sin(b) * r1, h1), V(Math.cos(a) * r1, Math.sin(a) * r1, h1), [u0, v(h0), u1, v(h1)], W1); }
  return o.geo();
}
// L : [{ x, y, a, f, n, z }] ; groupe(p) : le groupe 3D où ranger le bidon
export function bidons(at, L, groupe, SI = at.SI) {
  const m = SI({ map: etiquette(), roughness: .42, emissive: '#fff', emissiveIntensity: .05, side: THREE.DoubleSide }), G = [bidon(0), bidon(1)], lots = []; const T = {}; for (const p of L) (T[`${p.f}_${p.n}_${Math.floor(p.x / 45)}_${Math.floor(p.y / 45)}`] ??= []).push(p);
  for (const l of Object.values(T)) lots.push({ n: l[0].n, x: l.reduce((s, p) => s + p.x, 0) / l.length, y: l.reduce((s, p) => s + p.y, 0) / l.length, m: at.inst(G[l[0].f], m, l.length, i => mat4(l[i].x, l[i].y, l[i].z, l[i].a), groupe(l[0]), { cast: 1, recv: 1 }) });
  return (x, y, n) => { for (const l of lots) l.m.visible = l.n === n && Math.abs(l.x - x) < 78 && Math.abs(l.y - y) < 78; }; // on ne dessine que les bidons proches
}
// gobelet et filet d'eau, pour le geste de boire
export function gobelet() { const o = new Lot(); o.tour(0, 0, 12, [[.024, 0], [.033, .085], [.03, .085], [.022, .006], [.002, .006]], hex('#fdfdfb')); const g = new THREE.Mesh(o.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#fff', emissiveIntensity: .12 })), e = new THREE.Mesh(new THREE.CircleGeometry(.026, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#bfe4f2', transparent: true, opacity: .8 })); g.add(e); e.position.y = .01; g.eau = v => { e.position.y = .012 + .058 * v; e.scale.setScalar(.82 + .3 * v); e.visible = v > .02; }; return g; }
export const filet = () => new THREE.Mesh(new THREE.CylinderGeometry(.006, .005, 1, 8, 1, true).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: '#cfeefa', transparent: true, opacity: .75, depthWrite: false }));
