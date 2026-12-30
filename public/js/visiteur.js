// Le visiteur : un personnage simple, sans visage, en qamis et ghutra ou en abaya et voile. Il regarde vers +z ; hauteurs en mètres.
import { THREE, Lot, hex, cv, T } from './base.js';

const carreaux = () => { const [c, g] = cv(64, 64); g.fillStyle = '#fbf4ee'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#b8343c'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 8, j * 8, 8, 8); g.fillStyle = 'rgba(184,52,60,.45)'; g.fillRect(0, 0, 64, 64); const t = T(c); t.repeat.set(5, 2.4); return t; };
let CAR = null;

export function visiteur(genre = 'h') {
  const F = genre === 'f', g = new THREE.Group(), corps = new THREE.Group(), peau = hex('#c99a72'), robe = hex(F ? '#4a5f6e' : '#faf7ef'), voile = hex(F ? '#efe2c8' : '#fbf4ee'), M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: THREE.DoubleSide }), jeter = [M]; g.add(corps);
  const pose = (lot, p = corps, m = M) => { const q = new THREE.Mesh(lot.geo(), m); q.castShadow = true; p.add(q); return q; };
  // robe : plis légers, ourlet près du sol
  const r = new Lot(), n = 28, prof = F ? [[.3, .03], [.27, .35], [.235, .75], [.2, 1.02], [.215, 1.22], [.19, 1.38], [.08, 1.47], [.05, 1.52]] : [[.275, .07], [.25, .4], [.22, .8], [.205, 1.05], [.225, 1.27], [.205, 1.4], [.085, 1.49], [.055, 1.54]]; r.tour(0, 0, n, prof, robe); const mr = pose(r); mr.scale.z = .74;
  { const p = mr.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .045 * Math.sin(a * 9) * Math.max(0, 1 - y / 1.1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } mr.geometry.computeVertexNormals(); }
  // tête, puis coiffe : dôme et drapé ouvert devant
  const t = new Lot(); t.tour(0, 0, 18, [[.02, 1.52], [.07, 1.54], [.098, 1.6], [.106, 1.67], [.096, 1.74], [.06, 1.79], [.005, 1.805]], peau); pose(t);
  const c = new Lot(), da = Math.PI * (F ? 1.62 : 1.36); c.tour(0, 0, 22, [[.128, 1.71], [.124, 1.765], [.092, 1.822], [.045, 1.848], [.004, 1.852]], voile); c.tour(0, 0, 22, F ? [[.25, 1.27], [.2, 1.4], [.142, 1.52], [.126, 1.62], [.13, 1.73]] : [[.262, 1.24], [.225, 1.38], [.165, 1.5], [.133, 1.61], [.132, 1.72]], voile, (3 * Math.PI - da) / 2, true, da);
  let mc = M; if (!F) { CAR ??= carreaux(); mc = new THREE.MeshStandardMaterial({ map: CAR, roughness: .8, side: THREE.DoubleSide }); jeter.push(mc); } pose(c, corps, mc);
  if (F) { const v = new Lot(); v.tour(0, 0, 18, [[.21, 1.3], [.15, 1.45], [.1, 1.545]], voile); pose(v).scale.z = .86; } else { const a = new Lot(); for (const h of [1.742, 1.764]) a.tour(0, 0, 20, [[.128, h - .009], [.142, h], [.128, h + .009]], hex('#15171a')); pose(a); }
  // bras : manches larges, mains
  const bras = [-1, 1].map(s => { const b = new THREE.Group(), l = new Lot(); b.position.set(s * .205, 1.37, 0); l.tour(0, 0, 10, [[.074, -.52], [.07, -.3], [.066, -.05], [.045, .03], [.004, .05]], robe); l.tour(0, 0, 8, [[.004, -.63], [.036, -.6], [.034, -.54], [.026, -.5]], peau); pose(l, b); b.rotation.z = s * .12; corps.add(b); return b; });
  // pieds
  const pieds = [-1, 1].map(s => { const l = new Lot(); l.boite(0, -.05, .045, .115, 0, .06, hex(F ? '#2a2622' : '#6d4a2c')); const m = pose(l, g); m.position.x = s * .085; return m; });
  let ph = 0, sou = 0;
  return { g, e: F ? .965 : 1, libere() { g.traverse(o => o.geometry?.dispose()); jeter.forEach(m => m.dispose()); },
    anime(v, dt) { // v : allure ; 0 il attend
      ph += v * dt * 4.4; sou += dt; const a = Math.min(1, v), s = Math.sin(ph); corps.position.y = Math.abs(Math.cos(ph)) * .035 * a; corps.rotation.set(.05 * a, -s * .07 * a, s * .02 * a); const r_ = Math.sin(sou * 1.6) * .02; bras[0].rotation.x = s * .62 * a + r_; bras[1].rotation.x = -s * .62 * a - r_;
      pieds.forEach((p, i) => { const q = ph + (i ? Math.PI : 0); p.position.z = .04 + Math.sin(q) * .27 * a; p.position.y = Math.max(0, Math.cos(q)) * .09 * a; }); } };
}
