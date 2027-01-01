// Outils communs : géométrie, assembleur de faces et matières dessinées par le code. Aucune photo, aucun fichier externe.
import { THREE } from './three.js';
export { THREE };

// ——— Plan ———
export const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const aire = p => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2;
export const ccw = p => aire(p) > 0 ? p : [...p].reverse();
export const centre = p => p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
export const V = (x, y, h) => [x, h, -y]; // du plan (est, nord, hauteur) vers la 3D
const _c = new THREE.Color();
export const hex = s => { _c.set(s); return [_c.r, _c.g, _c.b]; };
export const W1 = [1, 1, 1];

// ——— Assembleur : tout ce qui partage une matière devient un seul objet ———
export class Lot {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.k = []; }
  quad(a, b, c, d, uv = [0, 0, 1, 1], col = W1) {
    const i = this.p.length / 3, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], croix = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    let n = croix(u, v), l = Math.hypot(...n); if (l < 1e-9) { n = croix([c[0] - b[0], c[1] - b[1], c[2] - b[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]]); l = Math.hypot(...n); if (l < 1e-9) { n = [0, 1, 0]; l = 1; } } // face réduite à un triangle
    this.p.push(...a, ...b, ...c, ...d); for (let j = 0; j < 4; j++) { this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(...col); }
    this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.k.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // boîte : centre x, y, demi-largeurs, base et haut, angle
  boite(x, y, hx, hy, z0, z1, col = W1, ang = 0) {
    const c = Math.cos(ang), s = Math.sin(ang), q = (a, b, h) => V(x + a * c - b * s, y + a * s + b * c, h);
    for (const [a, b, d, e] of [[-hx, -hy, hx, -hy], [hx, -hy, hx, hy], [hx, hy, -hx, hy], [-hx, hy, -hx, -hy]]) this.quad(q(a, b, z0), q(d, e, z0), q(d, e, z1), q(a, b, z1), undefined, col);
    this.quad(q(-hx, -hy, z1), q(hx, -hy, z1), q(hx, hy, z1), q(-hx, hy, z1), undefined, col);
  }
  // forme tournée à n pans ; profil = [[rayon, hauteur, couleur?], …] ; a0 et da : portion de tour
  tour(x, y, n, prof, col = W1, rot = 0, lisse = true, da = 2 * Math.PI) {
    const dir = []; for (let i = 0; i <= n; i++) { const a = rot + i * da / n; dir.push([Math.cos(a), Math.sin(a)]); }
    for (let j = 1; j < prof.length; j++) {
      const [r0, h0] = prof[j - 1], [r1, h1, cc] = prof[j], cl = cc || col, dr = r0 - r1, dh = h1 - h0, l = Math.hypot(dr, dh) || 1, ny = dr / l, nr = dh / l; if (r0 < 1e-3 && r1 < 1e-3) continue;
      if (!lisse) { for (let i = 0; i < n; i++) { const a = dir[i], b = dir[i + 1]; this.quad(V(x + a[0] * r0, y + a[1] * r0, h0), V(x + b[0] * r0, y + b[1] * r0, h0), V(x + b[0] * r1, y + b[1] * r1, h1), V(x + a[0] * r1, y + a[1] * r1, h1), undefined, cl); } continue; }
      const s = this.p.length / 3; for (let i = 0; i <= n; i++) { const d = dir[i]; for (const [r, h, v] of [[r0, h0, 0], [r1, h1, 1]]) { this.p.push(...V(x + d[0] * r, y + d[1] * r, h)); this.n.push(d[0] * nr, ny, -d[1] * nr); this.c.push(...cl); this.u.push(i / n, v); } }
      for (let i = 0; i < n; i++) { const a = s + i * 2; this.k.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    }
  }
  plat(poly, h, col = W1, uv = p => [p[0] / 8, p[1] / 8], bas = false, trous = []) { // trous : contours découpés dans la surface
    const v2 = l => l.map(p => new THREE.Vector2(p[0], p[1])), co = v2(ccw(poly)), tr = trous.map(t => v2([...ccw(t)].reverse())), i0 = this.p.length / 3; for (const p of [co, ...tr].flat()) { this.p.push(p.x, h, -p.y); this.n.push(0, bas ? -1 : 1, 0); this.c.push(...col); this.u.push(...uv([p.x, p.y])); }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(co, tr)) bas ? this.k.push(i0 + a, i0 + c, i0 + b) : this.k.push(i0 + a, i0 + b, i0 + c);
  }
  // murs d'un contour ; su et sv : taille du motif en mètres
  murs(poly, z0, z1, col, su, sv, v0 = 0) { const p = ccw(poly); p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.quad(V(...a, z0), V(...b, z0), V(...b, z1), V(...a, z1), [0, v0, L < su * .5 ? .06 : Math.max(1, Math.round(L / su)), v0 + (z1 - z0) / sv], col); }); }
  geo() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setIndex(this.k); return g; }
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), PV = new THREE.Vector3(), SV = new THREE.Vector3();
export const mat4 = (x, y, h, ry = 0, sx = 1, sy = 1, sz = 1) => M.compose(PV.set(x, h, -y), Q.setFromEuler(E.set(0, ry, 0)), SV.set(sx, sy, sz));

// ——— Matières ———
let graine = 7; const rnd = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; };
export const T = (c, fixe = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = fixe ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; return t; };
export const etoile8 = (g, x, y, r, k = .54) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = Math.PI / 8 * (i + 1), q = i % 2 ? r * k * 1.32 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const arc = (g, x, yb, w, ys, yt) => { const l = x - w / 2, r = x + w / 2, b = w * .035; g.moveTo(l, yb); g.lineTo(l, ys); g.bezierCurveTo(l - b, ys - (ys - yt) * .5, x - w * .3, yt + (ys - yt) * .1, x, yt); g.bezierCurveTo(x + w * .3, yt + (ys - yt) * .1, r + b, ys - (ys - yt) * .5, r, ys); g.lineTo(r, yb); };
const veines = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(118,122,126,${.03 + rnd() * a})`; g.lineWidth = .6 + rnd() * 2; let u = rnd() * w, v = 0; g.beginPath(); g.moveTo(u, v); while (v < h) { u += (rnd() - .45) * 26; v += 8 + rnd() * 22; g.lineTo(u, v); } g.stroke(); } };
// dalles de marbre : module de 9,6 m ; cour : étoiles de l'esplanade
export function dalles(cour) {
  graine = cour ? 41 : 40; const N = 768, [c, g] = cv(N, N), n = 12, s = N / n; g.fillStyle = cour ? '#d3d1ca' : '#e6e4de'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (cour ? 208 : 226) + rnd() * 18; g.fillStyle = `rgb(${v},${v - 1},${v - 5})`; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); } veines(g, N, N, 34, .1);
  g.fillStyle = cour ? '#7d8280' : '#b7b9b6'; const e = cour ? 15 : 9; g.fillRect(0, 0, N, e); g.fillRect(0, 0, e, N); g.fillRect(0, N - e, N, e); g.fillRect(N - e, 0, e, N);
  if (cour) for (const [r, f] of [[120, '#8b908d'], [98, '#e4e1d9'], [52, '#b39f83']]) { etoile8(g, N / 2, N / 2, r); g.fillStyle = f; g.fill(); } return T(c);
}
export function pave() { graine = 11; const [c, g] = cv(512, 512); g.fillStyle = '#c9c0b0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = rnd() * 18, x = i * 32 + (j % 2) * 16; g.fillStyle = `rgb(${196 + v},${186 + v},${170 + v})`; g.fillRect(x + 1, j * 32 + 1, 30, 30); g.fillRect(x - 511, j * 32 + 1, 30, 30); } return T(c); }
// étages des tours : quatre travées sur quatre étages ; nuit : les fenêtres allumées seules
export function fenetres(nuit) {
  graine = 91; const [c, g] = cv(512, 512); g.fillStyle = nuit ? '#000' : '#fff'; g.fillRect(0, 0, 512, 512);
  if (!nuit) { veines(g, 512, 512, 14, .05); g.fillStyle = 'rgba(70,56,36,.13)'; for (let j = 0; j < 4; j++) g.fillRect(0, j * 128 + 122, 512, 6); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(70,56,36,.1)'; g.fillRect(i * 128, 0, 5, 512); } }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + 66, y = j * 128, baie = (l, b, s, h, f) => { g.fillStyle = f; g.beginPath(); arc(g, x, y + b, l, y + s, y + h); g.fill(); };
    if (nuit) { if (rnd() > .52) { g.globalAlpha = .3 + rnd() * .5; baie(46, 112, 46, 24, ['#ffce86', '#ffe0ac', '#f7b766', '#e8f1f2'][rnd() * 4 | 0]); g.globalAlpha = 1; } continue; }
    baie(64, 116, 46, 13, 'rgba(120,100,70,.32)'); baie(60, 116, 46, 16, 'rgba(255,255,255,.9)'); const q = g.createLinearGradient(0, y + 20, 0, y + 112); q.addColorStop(0, '#4f6470'); q.addColorStop(1, '#8b9ea6'); baie(46, 112, 46, 24, q); g.fillStyle = '#e6dfd1'; g.fillRect(x - 2, y + 24, 4, 88); g.fillRect(x - 23, y + 66, 46, 4); }
  return T(c);
}
// façade de la mosquée : une travée de 10,4 m sur 21 m, marbre gris, baies au treillis doré
export function facade(nuit) {
  graine = 12; const k = 44, W = 10.4 * k, H = 21 * k, [c, g] = cv(W, H), Y = m => H - m * k; g.fillStyle = nuit ? '#000' : '#b9bcbd'; g.fillRect(0, 0, W, H);
  if (!nuit) { for (let j = 0; j < 24; j++) for (let i = -1; i < 7; i++) { const v = 168 + rnd() * 26; g.fillStyle = `rgb(${v},${v + 3},${v + 5})`; g.fillRect((i + (j % 2) / 2) * W / 6 + 1, j * .875 * k + 1, W / 6 - 2, .875 * k - 2); } for (const [a, b] of [[3.2, 4.2], [14, 15.1], [19, 21]]) { g.fillStyle = '#f5f1e6'; g.fillRect(0, Y(b), W, (b - a) * k); g.fillStyle = '#d6c79f'; g.fillRect(0, Y(b) + .2 * k, W, (b - a - .4) * k); for (let i = 0; i < 8; i++) { etoile8(g, (i + .5) * W / 8, Y((a + b) / 2), (b - a) * k * .28); g.fillStyle = '#fdf8ec'; g.fill(); } } }
  for (const [x, l, b, s, t] of [[W / 2, 5.4, 4.6, 10.4, 13.2], [W * .5, 6.2, .1, 2.2, 3]]) { if (!nuit) { g.fillStyle = '#f3efe4'; g.fillRect(x - (l / 2 + .5) * k, Y(t + .4), (l + 1) * k, (t + .4 - b) * k); } g.save(); g.beginPath(); arc(g, x, Y(b), l * k, Y(s), Y(t)); g.clip(); g.fillStyle = nuit ? '#f0bd6a' : '#2a1d10'; g.fillRect(0, 0, W, H); g.strokeStyle = nuit ? '#1d1206' : '#c9993f'; g.lineWidth = 3; for (let v = 0, j = 0; v < H; v += 13, j++) for (let u = 0; u < W + 13; u += 13) { etoile8(g, u + (j % 2) * 6.5, v, 8); g.stroke(); } g.restore(); }
  for (let i = 0; i < 4; i++) { g.fillStyle = nuit ? '#e9b45e' : '#8d6a2d'; g.fillRect((i + .5) * W / 4 - .5 * k, Y(17.8), k, 1.5 * k); } return T(c);
}
// devantures : six arcades à enseigne
export function boutiques(nuit) {
  const [c, g] = cv(1024, 256), col = ['#2e6b52', '#7c2f2f', '#24486b', '#8a6a24', '#553a63', '#2f6f78']; g.fillStyle = nuit ? '#000' : '#cbbba1'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 6; i++) { const x = i * 170.6 + 85; g.fillStyle = nuit ? '#ffdf9e' : '#3b3f42'; g.beginPath(); arc(g, x, 256, 128, 120, 62); g.fill(); if (nuit) { g.fillStyle = '#fff3cf'; g.fillRect(x - 60, 112, 120, 22); continue; } g.fillStyle = 'rgba(255,225,170,.42)'; g.fillRect(x - 58, 130, 116, 126); g.fillStyle = col[i]; g.fillRect(x - 64, 112, 128, 24); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x - 34, 121, 68, 5); }
  if (!nuit) { g.fillStyle = '#e4d8c2'; g.fillRect(0, 0, 1024, 26); g.fillStyle = '#a08a66'; g.fillRect(0, 26, 1024, 5); } const t = T(c); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function cadran() {
  const N = 1024, [c, g] = cv(N, N), m = N / 2, D = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(m, m, r, 0, 7); g.fill(); }; D(m - 2, '#d8a83c'); D(m - 26, '#0d5a3a'); D(m - 60, '#e9c25a'); D(m - 70, '#f8f6ee'); D(m - 190, '#eef0ea'); g.strokeStyle = '#0f6a45'; g.lineWidth = 10; g.beginPath(); g.arc(m, m, m - 78, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++) { g.save(); g.translate(m, m); g.rotate(i * Math.PI / 30); g.fillStyle = '#0b3f2a'; i % 5 ? g.fillRect(-3, -(m - 92), 6, 26) : g.fillRect(-15, -(m - 92), 30, 92); g.restore(); } return T(c, true);
}
// planche de panneaux : un dessin par case, uv(i) rend sa place
export function plaques(liste, cols, cw, ch, dessin) {
  const rang = Math.ceil(liste.length / cols), [c, g] = cv(cols * cw, rang * ch); liste.forEach((it, i) => { g.save(); g.translate((i % cols) * cw, Math.floor(i / cols) * ch); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); dessin(g, it, cw, ch); g.restore(); });
  return { t: T(c, true), uv: i => { const x = i % cols, y = Math.floor(i / cols), e = .5; return [(x * cw + e) / c.width, 1 - ((y + 1) * ch - e) / c.height, ((x + 1) * cw - e) / c.width, 1 - (y * ch + e) / c.height]; } };
}
// salle claire à rangées de lampes, pour les reflets des laitons et du marbre
export function reflets(R) {
  const s = new THREE.Scene(), b = (w, h, d, x, y, z, c, i = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(40, 12, 40, 0, 4, 0, '#8d7660', .5); b(39, .1, 39, 0, 9.4, 0, '#e8d6b4', .55); b(39, .1, 39, 0, -1.4, 0, '#4d5a50', .35); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) b(1.5, .5, 1.5, i * 7, 7.6, j * 7, '#ffd9a0', 9);
  const p = new THREE.PMREMGenerator(R), t = p.fromScene(s, .02, .1, 60).texture; p.dispose(); return t;
}
