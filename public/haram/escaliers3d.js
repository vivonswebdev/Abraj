// Escaliers fixes et mécaniques en 3D. Les marches des escaliers mécaniques proches du visiteur avancent vraiment.
import { Lot, mat4, V, hex, W1, THREE } from './atelier.js';

const T30 = .4, NOIR = hex('#17191b'), ACIER = hex('#aeb4b8'), OR = hex('#c39a4e'), PIERRE = hex('#efe9dc');
export const P3 = (v, t, o, h) => V(v.a[0] + v.ux * t - v.uy * o, v.a[1] + v.uy * t + v.ux * o, v.z0 + (v.z1 - v.z0) * Math.max(0, Math.min(1, t / v.L)) + h);
// poutre qui suit la pente : de t0 à t1, décalée de o, demi-largeur d, entre h0 et h1 au-dessus des marches
export const pente = (lot, v, t0, t1, o, d, h0, h1, c) => { const q = (t, s, h) => P3(v, t, o + s * d, h); lot.quad(q(t0, -1, h0), q(t1, -1, h0), q(t1, -1, h1), q(t0, -1, h1), undefined, c); lot.quad(q(t1, 1, h0), q(t0, 1, h0), q(t0, 1, h1), q(t1, 1, h1), undefined, c); lot.quad(q(t0, -1, h1), q(t1, -1, h1), q(t1, 1, h1), q(t0, 1, h1), undefined, c); lot.quad(q(t0, 1, h0), q(t1, 1, h0), q(t1, -1, h0), q(t0, -1, h0), undefined, c); };

function texMarche() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#5d6266'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#33373a'; for (let x = 4; x < 128; x += 6) g.fillRect(x, 0, 3, 128); g.fillStyle = '#e8b93a'; g.fillRect(0, 0, 128, 7); g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export function escaliers(at) {
  const { SI, inst, mesh } = at, mats = at.M.matEsc ??= { marche: SI({ map: texMarche(), roughness: .5, metalness: .35 }), metal: SI({ roughness: .34, metalness: .7, side: THREE.DoubleSide }), pierre: SI({ roughness: .4, side: THREE.DoubleSide, emissive: '#fff', emissiveIntensity: .03 }), verre: SI({ color: '#d9ecee', transparent: true, opacity: .2, roughness: .08, metalness: .2, side: THREE.DoubleSide, depthWrite: false }) };
  const un = new Lot(); un.quad(V(-.5, 0, 0), V(.5, 0, 0), V(.5, T30, 0), V(-.5, T30, 0), [0, 0, 1, 1]); un.quad(V(-.5, 0, -.24), V(.5, 0, -.24), V(.5, 0, 0), V(-.5, 0, 0), [0, .4, 1, .9], hex('#8d9296')); const marcheGeo = un.geo();
  // construit une liste de volées ; type e : deux escaliers mécaniques côte à côte, m : marches de pierre
  return function pose(volees, gr, { rf = 1 } = {}) {
    const metal = new Lot(), verre = new Lot(), pierre = new Lot(), U = []; let n = 0;
    for (const { v, t, sens } of volees) {
      const k = (v.z1 - v.z0) / v.L; pente(pierre, v, 0, v.L, 0, v.w / 2 + .1, -.62, -.3, PIERRE);
      if (t === 'e') { for (const [o, s] of [[0, sens || 1]]) { const nb = Math.ceil(v.L / T30) + 1; U.push({ v, o, s, k, i0: n, nb, x: (v.a[0] + v.b[0]) / 2, y: (v.a[1] + v.b[1]) / 2, ph: 0 }); n += nb; for (const c of [-1.28, 1.28]) pente(pierre, v, -.3, v.L + .3, c, v.w / 2 - 1.24, -.3, .5, PIERRE); for (const c of [-.86, .86]) { pente(metal, v, 0, v.L, o + c, .1, -.32, .16, ACIER); pente(verre, v, .1, v.L - .1, o + c, .012, .16, .92, W1); pente(metal, v, -.5, v.L + .5, o + c, .05, .92, 1.0, NOIR); for (const e of [-.5, v.L + .5]) pente(metal, v, e - .04, e + .04, o + c, .05, 0, .95, NOIR); pente(verre, v, -.5, .1, o + c, .012, .05, .92, W1); pente(verre, v, v.L - .1, v.L + .5, o + c, .012, .05, .92, W1); } for (const [a, b] of [[-.7, .16], [v.L - .1, v.L + .75]]) pente(metal, v, a, b, o, .78, -.02, .025, hex('#8a9094')); } }
      else { const nb = Math.round(v.L / .3), h = (v.z1 - v.z0) / nb, l = v.L / nb, q = (t_, o, z) => V(v.a[0] + v.ux * t_ - v.uy * o, v.a[1] + v.uy * t_ + v.ux * o, z), d = v.w / 2; for (let i = 0; i < nb; i++) { const z = v.z0 + h * (i + 1), a = i * l, b = a + l; pierre.quad(q(a, d, z - h), q(a, -d, z - h), q(a, -d, z), q(a, d, z), undefined, hex('#d8cfbe')); pierre.quad(q(a, d, z), q(a, -d, z), q(b, -d, z), q(b, d, z), undefined, PIERRE); metal.quad(q(a + .012, d - .05, z + .004), q(a + .012, -d + .05, z + .004), q(a + .034, -d + .05, z + .004), q(a + .034, d - .05, z + .004), undefined, ACIER); } for (const o of [-d + .1, d - .1]) { pente(metal, v, -.3, v.L + .3, o, .03, .92, .98, OR); for (let t_ = .3; t_ < v.L; t_ += 1.6) pente(metal, v, t_ - .02, t_ + .02, o, .02, 0, .92, OR); } }
    }
    const o = { rf }; mesh(pierre, mats.pierre, gr, o); mesh(metal, mats.metal, gr, o); const g = mesh(verre, mats.verre, gr, { recv: false }); g.renderOrder = 2;
    let im = null; const place = (u, i) => { let t = i * T30 + u.ph; const L = u.v.L; t = Math.min(t, L + .02); const x = u.v.a[0] + u.v.ux * t - u.v.uy * u.o, y = u.v.a[1] + u.v.uy * t + u.v.ux * u.o; return mat4(x, y, u.v.z0 + u.k * Math.min(t + .2, L), Math.atan2(u.v.uy, u.v.ux) - Math.PI / 2, 1.52, 1, 1); };
    if (n) { im = inst(marcheGeo, mats.marche, n, () => mat4(0, 0, 0), gr, { cull: false, rf, libre: 1 }); for (const u of U) for (let i = 0; i < u.nb; i++) im.setMatrixAt(u.i0 + i, place(u, i)); im.instanceMatrix.needsUpdate = true; }
    return { avance(dt, x, y) { if (!im || !gr.visible) return; let c = false; for (const u of U) { if (Math.abs(u.x - x) > 26 || Math.abs(u.y - y) > 26) continue; u.ph = (u.ph + u.s * dt * .5 + T30) % T30; for (let i = 0; i < u.nb; i++) im.setMatrixAt(u.i0 + i, place(u, i)); c = true; } if (c) im.instanceMatrix.needsUpdate = true; } };
  };
}
