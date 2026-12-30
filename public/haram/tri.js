// N'envoie à la carte graphique que les objets répétés que l'on peut voir : 250 parasols, mille colonnes et leurs arcs étaient dessinés en entier à chaque image,
// même derrière la personne. À pied, on garde ce qui est dans le champ, à gauche comme à droite (le sol reflète ce qui est plus haut que l'image), et tout ce qui
// peut porter une ombre autour d'elle. Vu du ciel, on garde ce qui est dans l'image.
import * as THREE from './three.js';

const MARGE = 1.3, OMBRE = 104; // champ élargi, pour que rien n'apparaisse au bord en tournant ; portée des ombres
export function trieur(liste) {
  const V = new THREE.Vector3(), M4 = new THREE.Matrix4(), PV = new THREE.Matrix4(), F = new THREE.Frustum(), L = liste.filter(m => m.count).map(m => {
    const n = m.count, A = m.instanceMatrix.array.slice(0, n * 16), C = m.instanceColor?.array.slice(0, n * 3), S = new Float32Array(n * 4), g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere;
    for (let i = 0; i < n; i++) { M4.fromArray(A, i * 16); V.copy(b.center).applyMatrix4(M4); S.set([V.x, V.y, V.z, b.radius * M4.getMaxScaleOnAxis() + .5], i * 4); }
    const [d0, d1] = m.userData.anneau || []; // montré seulement entre deux distances : le détail près de soi, plus léger au loin
    m.frustumCulled = false; return { m, n, A, C, S, vus: n, an: d1 !== undefined, d0: d0 * d0, d1: d1 * d1 };
  });
  let x = 1e9, y = 0, z = 0, dx = 0, dy = 0, dz = 0, mode = -1, fov = 0; const D = new THREE.Vector3();
  return { liste: L,
    avance(cam, marche) {
      cam.getWorldDirection(D); const p = cam.position; if (mode === +marche && Math.abs(fov - cam.fov * cam.aspect) < .5 && Math.hypot(p.x - x, p.y - y, p.z - z) < (marche ? 1.6 : p.y * .02) && D.x * dx + D.y * dy + D.z * dz > .9986) return false; // moins de 3 degrés
      x = p.x; y = p.y; z = p.z; dx = D.x; dy = D.y; dz = D.z; mode = +marche; fov = cam.fov * cam.aspect; cam.updateMatrixWorld(); PV.copy(cam.projectionMatrix); PV.elements[0] /= MARGE; PV.elements[5] /= MARGE; F.setFromProjectionMatrix(PV.multiply(cam.matrixWorldInverse)); const P = F.planes, Q = marche ? [P[0], P[1]] : [P[0], P[1], P[2], P[3]];
      for (const o of L) { const { m, n, A, C, S } = o, T = m.instanceMatrix.array, K = m.instanceColor?.array, ombre = marche && m.castShadow; let k = 0;
        for (let i = 0, j = 0; i < n; i++, j += 4) { const a = S[j], b = S[j + 1], c = S[j + 2], r = S[j + 3]; if (o.an) { const d = (a - x) ** 2 + (c - z) ** 2 + (marche ? 0 : (b - y) ** 2); if (d < o.d0 || d >= o.d1) continue; } let ok = true; for (const q of Q) if (q.normal.x * a + q.normal.y * b + q.normal.z * c + q.constant < -r) { ok = false; break; } if (!ok && !(ombre && (a - x) ** 2 + (c - z) ** 2 < OMBRE * OMBRE) && !(marche && (a - x) ** 2 + (c - z) ** 2 < (r + 5) ** 2)) continue; if (k !== i || o.vus !== n) { const u = k * 16, v = i * 16; for (let e = 0; e < 16; e++) T[u + e] = A[v + e]; if (C) { K[k * 3] = C[i * 3]; K[k * 3 + 1] = C[i * 3 + 1]; K[k * 3 + 2] = C[i * 3 + 2]; } } k++; }
        if (k === n && o.vus === n) continue; o.vus = m.count = k; m.instanceMatrix.clearUpdateRanges(); if (k) m.instanceMatrix.addUpdateRange(0, k * 16); m.instanceMatrix.needsUpdate = true; if (C) { m.instanceColor.clearUpdateRanges(); if (k) m.instanceColor.addUpdateRange(0, k * 3); m.instanceColor.needsUpdate = true; } }
      return true; } };
}
