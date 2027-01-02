// Les enseignes des commerces utiles, posées sur la maquette : un poteau et une plaque toujours tournée vers l'œil, avec le pictogramme du genre. Aucun logo.
import { THREE, Lot, hex, cv, T as texture } from './base.js';
import { PICTO, TEINTE } from './boutiques.js';

const images = {}; const image = k => images[k] ??= (() => {
  const w = 192, [c, g] = cv(w, w), p = new Path2D(PICTO[k]), z = w * .7 / 24; g.beginPath(); g.roundRect(7, 7, w - 14, w - 14, 42); g.fillStyle = TEINTE[k]; g.fill(); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke();
  g.translate(w * .15, w * .15); g.scale(z, z); g.lineWidth = 1.9; g.lineCap = g.lineJoin = 'round'; if (k === 'pharmacie') { g.fillStyle = '#fff'; g.fill(p); } g.stroke(p); return texture(c, true);
})();
/** les enseignes de ces boutiques, prêtes à ajouter à la scène ; coupe : plans qui effacent le dehors quand les tours s'ouvrent */
export function enseignes(l, coupe = null) {
  const m = new Lot(), r = l.map(b => { const [x, y] = b.e, z = b.dehors ? 8 : 6, t = b.dehors ? 9 : 6.6, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: image(b.g), alphaTest: .5, clippingPlanes: coupe })); m.boite(x, y, .24, .24, 0, z, hex('#9aa3a0')); s.center.set(.5, 0); s.position.set(x, z, -y); s.scale.set(t, t, 1); return s; });
  return [...r, new THREE.Mesh(m.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: coupe }))];
}
