// Éclairage : soleil et lune à leur vraie place, ciel qui éclaire les matières polies, nuit illuminée.
import * as THREE from './three.js';
import { soleil, lune, dateLocale, palette, dome } from './ciel.js';

const dirDe = s => { const a = s.alt * Math.PI / 180, z = s.az * Math.PI / 180; return new THREE.Vector3(Math.sin(z) * Math.cos(a), Math.sin(a), -Math.cos(z) * Math.cos(a)); };

// éclairage d'ambiance calculé une fois ; cible gardée pour pouvoir la libérer
const ambiance = (R, s, loin) => { const p = new THREE.PMREMGenerator(R), c = p.fromScene(s, .02, .1, loin), t = c.texture; t.cible = c; p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t; };

// Lumière intérieure : salle claire, plafond bas, rangées de lampes. Sert aux colonnes, aux laitons et au marbre.
export function envInterieur(R) {
  const s = new THREE.Scene(), b = (w, h, d, x, y, z, c, i = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(40, 12, 40, 0, 4, 0, '#8d7660', .5); b(39, .1, 39, 0, 9.4, 0, '#e8d6b4', .55); b(39, .1, 39, 0, -1.4, 0, '#7c3630', .35);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) b(1.5, .5, 1.5, i * 7, 7.6, j * 7, '#ffd9a0', 9); for (let i = -3; i <= 3; i++) for (const z of [-17, 17]) { b(1.4, 9, .5, i * 5.4, 3, z, '#f3ead8', 1); b(.5, 9, 1.4, z, 3, i * 5.4, '#f3ead8', 1); }
  return ambiance(R, s, 60);
}

// Lumière du parking : néons blancs, sol et plafond gris
export function envGarage(R) {
  const s = new THREE.Scene(), b = (w, h, d, x, y, z, c, i = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(60, 7, 60, 0, 1.6, 0, '#aab0b4', .5); b(59, .1, 59, 0, 4.9, 0, '#d9dcdd', .62); b(59, .1, 59, 0, -1.6, 0, '#8d9490', .4); for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) b(2.2, .2, .4, j * 6, 4.5, i * 8, '#f4f8ff', 11);
  return ambiance(R, s, 80);
}

export function eclairage(scene, renderer, monde, { mobile }) {
  const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; const S = mobile ? 1536 : 2048; sun.shadow.mapSize.set(S, S); sun.shadow.bias = -.0005; sun.shadow.normalBias = .3; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#fff', '#ccc', 1); scene.add(hemi); const ciel = dome(); scene.add(ciel); scene.fog = new THREE.Fog('#ffffff', 260, 2700); const lampe = new THREE.DirectionalLight('#fff', 0); lampe.position.set(.45, 1, .62); scene.add(lampe, lampe.target); for (const o of [sun, hemi, ciel, lampe]) o.layers.enable(1);
  // ciel de poche pour l'éclairage d'ambiance
  const poche = new THREE.Scene(), cp = dome(); cp.material.uniforms.net.value = 0; poche.add(cp); const solP = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#cbbfa8' })); solP.position.y = -.6; poche.add(solP); let pm = null, rt = null, dernier = null;
  const dir = new THREE.Vector3(0, 1, 0), nuitDir = new THREE.Vector3(.34, .86, .38).normalize(), cible = new THREE.Vector3(), tmp = new THREE.Vector3(); let P = null, rayon = 0; const chaud = new THREE.Color('#fff3df'), chaudS = new THREE.Color('#b79a80'), neon = new THREE.Color('#f3f7ff'), neonS = new THREE.Color('#a9aeac'), gris = new THREE.Color();
  const api = { sun, hemi, ciel, etat: null, interieur: 0, haut: 0, cave: 0,
    heure(min, jour) {
      const dt = dateLocale(min, jour), s = soleil(dt), p = palette(s.alt), v = dirDe(s), l = dirDe(lune(dt, monde.lune == null ? null : monde.lune + (min > 720 ? -.75 : .25) + min / 1440)), n = p.nuit; /* monde.lune : âge de la lune au coucher du soleil, la nuit que le lieu raconte */ P = p; api.etat = { ...s, nuit: n };
      for (const c of [ciel, cp]) { const u = c.material.uniforms; u.haut.value.copy(p.haut); u.hor.value.copy(p.horizon); u.sc.value.copy(p.sol); u.sd.value.copy(v); u.md.value.copy(l); u.nuit.value = n; u.jour.value = Math.max(0, Math.min(1, (s.alt + 5) / 6)); } { const u = cp.material.uniforms; for (const k of ['haut', 'hor']) { const q = u[k].value, l = q.r * .21 + q.g * .72 + q.b * .07; q.lerp(gris.setRGB(l, l, l), .42); } } scene.fog.color.copy(p.horizon);
      p.rebond = THREE.MathUtils.smoothstep(s.alt, -2, 7); const m = THREE.MathUtils.smoothstep(s.alt, -5, 2); dir.copy(nuitDir).lerp(tmp.copy(v).setY(Math.max(v.y, .06)), m).normalize(); sun.color.copy(p.sol); sun.intensity = p.fs; { const q = p.amb, l = q.r * .21 + q.g * .72 + q.b * .07; q.lerp(gris.setRGB(l, l * .985, l * .95), .45); } hemi.color.copy(p.amb); hemi.groundColor.copy(p.sola); hemi.intensity = p.fa;
      for (const [mt, k] of monde.nuit) mt.emissiveIntensity = Math.max(k * n, mt.userData.min || 0); for (const [mt, k] of monde.vitraux || []) mt.emissiveIntensity = k * (1 - n) + .05; /* le jour traverse les fenêtres hautes */ for (const [mt, k, c] of monde.sombre) mt.color.copy(c).multiplyScalar(1 - (1 - k) * n); if (monde.uN) monde.uN.value = n; if (monde.haloM) { monde.haloM.opacity = n * .8; monde.halos.visible = n > .05; } for (const mt of monde.plaquesM) mt.color.setScalar(1.05 - .1 * n);
      if (dernier == null || Math.abs(dernier - s.alt) > 1.2) { dernier = s.alt; solP.material.color.set('#cbbfa8').multiplyScalar(.12 + .75 * (1 - n) + .2 * n); pm ??= new THREE.PMREMGenerator(renderer); const a = renderer.getRenderTarget(), o = pm.fromScene(poche, 0, .1, 40); renderer.setRenderTarget(a); rt?.dispose(); rt = o; scene.environment = o.texture; } scene.environmentIntensity = .55 + .25 * n;
      api.expo(); api.viser(cible.x, -cible.z, rayon || 80, true, cible.y); return api.etat; },
    expo() { const n = P ? P.nuit : 0, i = api.interieur; renderer.toneMappingExposure = (.8 + (.22 + .42 * api.haut) * n) * (1 - i) + (1.02 - .02 * n) * i; if (P) { const c = api.cave; const r = P.rebond * (1 - i); /* dehors, le jour, le sol au soleil renvoie sa lumière sur les façades à l'ombre */ hemi.color.copy(P.amb).multiplyScalar(1 + .22 * r).lerp(chaud, .72 * i).lerp(neon, c); hemi.groundColor.copy(P.sola).multiplyScalar(1 + 1.5 * r).lerp(chaudS, .72 * i).lerp(neonS, c); hemi.intensity = (P.fa * (1 - i) + Math.max(P.fa * 1.35, 1.15) * i) * (1 - c) + 1.05 * c; sun.intensity = P.fs * (1 - c); sun.shadow.intensity = 1 - (monde.uN ? .78 : 0) * n * (1 - i); /* dehors, la nuit, sous les lampadaires, la lumière vient de partout : les ombres s'effacent presque */ lampe.intensity = .45 * i * (1 - c) + 1.75 * c; } },
    avance(T) { ciel.material.uniforms.T.value = T; },
    libere() { rt?.dispose(); pm?.dispose(); poche.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); },
    // recentre la zone d'ombres ; aligne sur la grille de texels pour éviter les tremblements
    viser(x, y, r, force, h = 0) { const c = sun.shadow.camera; if (r !== rayon || force) { rayon = r; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 2 + 520; c.updateProjectionMatrix(); sun.shadow.normalBias = Math.max(.3, 6 * r / S); /* trois points de la carte d'ombre, sinon le sol se raye */ } const pas = r / 6; const nx = Math.round(x / pas) * pas, nz = Math.round(-y / pas) * pas, ny = Math.round(h / pas) * pas; if (!force && nx === cible.x && nz === cible.z && ny === cible.y) return false; cible.set(nx, ny, nz); sun.target.position.copy(cible); sun.position.copy(cible).addScaledVector(dir, r + 260); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; return true; } };
  return api;
}
