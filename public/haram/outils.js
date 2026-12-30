// Outils communs : géométrie du plan et assembleur de faces.
import * as THREE from './three.js';

export const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
export const distPoly = (p, x, y) => { let m = 1e9; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], dx = c - a, dy = d - b, L = dx * dx + dy * dy; let t = L ? ((x - a) * dx + (y - b) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); m = Math.min(m, Math.hypot(x - a - t * dx, y - b - t * dy)); } return m; };
export const aire = p => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2;
export const ccw = p => aire(p) > 0 ? p : [...p].reverse();

export const V = (x, y, h) => [x, h, -y];
const _c = new THREE.Color();
export const hex = s => { _c.set(s); return [_c.r, _c.g, _c.b]; };
export const W1 = [1, 1, 1];

// ——— Assembleur de faces : tout ce qui partage un matériau devient un seul objet ———
export class Lot {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.k = []; }
  quad(a, b, c, d, uv = [0, 0, 1, 1], col = W1, haut = col) { // haut : couleur des deux derniers sommets, pour les dégradés
    const i = this.p.length / 3, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z);
    if (l < 1e-9) { const e = c[0] - b[0], f = c[1] - b[1], g = c[2] - b[2], h = d[0] - b[0], j = d[1] - b[1], k = d[2] - b[2]; x = f * k - g * j; y = g * h - e * k; z = e * j - f * h; l = Math.hypot(x, y, z); if (l < 1e-9) { x = z = 0; y = l = 1; } } // face réduite à un triangle
    x /= l; y /= l; z /= l;
    this.p.push(...a, ...b, ...c, ...d); for (let j = 0; j < 4; j++) { this.n.push(x, y, z); this.c.push(...(j < 2 ? col : haut)); }
    this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.k.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // boîte orientée : centre x,y (plan), demi-largeurs, base et haut, angle
  boite(x, y, hx, hy, z0, z1, col = W1, ang = 0, uvs = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), q = (a, b, h) => V(x + a * c - b * s, y + a * s + b * c, h), H = z1 - z0;
    const f = [[-hx, -hy, hx, -hy], [hx, -hy, hx, hy], [hx, hy, -hx, hy], [-hx, hy, -hx, -hy]];
    for (const [a, b, d, e] of f) { const L = Math.hypot(d - a, e - b); this.quad(q(a, b, z0), q(d, e, z0), q(d, e, z1), q(a, b, z1), uvs ? [0, 0, L / uvs, H / uvs] : [0, 0, 1, 1], col); }
    this.quad(q(-hx, -hy, z1), q(hx, -hy, z1), q(hx, hy, z1), q(-hx, hy, z1), uvs ? [0, 0, 2 * hx / uvs, 2 * hy / uvs] : [0, 0, 1, 1], col);
  }
  // tronc à n pans ; profil = [[rayon, hauteur, couleur?], ...]
  tour(x, y, n, prof, col = W1, rot = 0, lisse = true) {
    const dir = []; for (let i = 0; i <= n; i++) { const a = rot + i * 2 * Math.PI / n; dir.push([Math.cos(a), Math.sin(a)]); }
    for (let j = 1; j < prof.length; j++) { const [r0, h0] = prof[j - 1], [r1, h1, cc] = prof[j], cl = cc || col, dr = r0 - r1, dh = h1 - h0, l = Math.hypot(dr, dh) || 1, ny = dr / l, nr = dh / l; if (r0 < 1e-3 && r1 < 1e-3) continue;
      if (!lisse) { for (let i = 0; i < n; i++) { const a = dir[i], b = dir[i + 1]; this.quad(V(x + a[0] * r0, y + a[1] * r0, h0), V(x + b[0] * r0, y + b[1] * r0, h0), V(x + b[0] * r1, y + b[1] * r1, h1), V(x + a[0] * r1, y + a[1] * r1, h1), [i / n * 4, h0 / 6, (i + 1) / n * 4, h1 / 6], cl); } continue; }
      const s = this.p.length / 3; for (let i = 0; i <= n; i++) { const d = dir[i]; for (const [r, h, v] of [[r0, h0, 0], [r1, h1, 1]]) { this.p.push(...V(x + d[0] * r, y + d[1] * r, h)); this.n.push(d[0] * nr, ny, -d[1] * nr); this.c.push(...cl); this.u.push(i / n, v); } }
      for (let i = 0; i < n; i++) { const a = s + i * 2; this.k.push(a, a + 2, a + 3, a, a + 3, a + 1); } }
  }
  plat(poly, h, col = W1, uv = p => [p[0] / 8, p[1] / 8], holes = [], bas = false) {
    const co = ccw(poly).map(p => new THREE.Vector2(p[0], p[1])), ho = holes.map(q => ccw(q).reverse().map(p => new THREE.Vector2(p[0], p[1]))), t = THREE.ShapeUtils.triangulateShape(co, ho), all = co.concat(...ho), i0 = this.p.length / 3;
    for (const p of all) { this.p.push(p.x, h, -p.y); this.n.push(0, bas ? -1 : 1, 0); this.c.push(...col); this.u.push(...uv([p.x, p.y])); }
    for (const [a, b, c] of t) bas ? this.k.push(i0 + a, i0 + c, i0 + b) : this.k.push(i0 + a, i0 + b, i0 + c);
  }
  murs(poly, z0, z1, col, su, sv, v0 = 0) { const p = ccw(poly); let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / su)) * 1; this.quad(V(...a, z0), V(...b, z0), V(...b, z1), V(...a, z1), [0, v0, su > 3 && L < su * .5 ? .06 : n, v0 + (z1 - z0) / sv], col); s += L; }); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.k); return g; }
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), PV = new THREE.Vector3(), SV = new THREE.Vector3();
export const mat4 = (x, y, h, ry = 0, sx = 1, sy = 1, sz = 1) => M.compose(PV.set(x, h, -y), Q.setFromEuler(E.set(0, ry, 0)), SV.set(sx, sy, sz));


export const tracer2 = (g, p, k, ox, oy, f = 1) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo((q[0] - ox) * k, -(q[1] - oy) * k) : g.moveTo((q[0] - ox) * k, -(q[1] - oy) * k)); if (f) g.closePath(); };
// translittération simple pour l'anglais et le néerlandais : Bab as-Salâm → Bab as-Salam
export const sansAccent = s => s.normalize('NFD').replace(/[\u0302\u0304\u0323]/g, '').normalize('NFC');
