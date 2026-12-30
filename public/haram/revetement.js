// Murs vus de l'intérieur, dans les deux villes : lambris de marbre, arcs aveugles autour des fenêtres, frise, encadrement des portes.
import { Lot, V, hex, X, THREE } from './atelier.js';

export const LT = 12.4, B = 6.2; // une planche : une travée à fenêtre, puis une travée de porte
// o : HI hauteur habillée, ys naissance des arcs, fe fenêtre [bas, haut], haute petite fenêtre au-dessus, fr frise [bas, haut], couleurs
export function planche(o) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), HI = o.HI, k = N / HI, kx = N / LT, Y = v => N - v * k, { star8, arch, rnd } = X; X.reseed(91); const [pr, pg, pb] = o.pierre;
  for (let y = 0, j = 0; y < N; y += 36, j++) for (let i = -1; i < 12; i++) { const e = rnd() * 9 - 4; g.fillStyle = `rgb(${pr + e},${pg + e},${pb + e})`; g.fillRect(i * 93 + (j % 2) * 46, y, 93, 36); g.strokeStyle = 'rgba(150,136,112,.38)'; g.lineWidth = 1.4; g.strokeRect(i * 93 + (j % 2) * 46, y, 93, 36); }
  // lambris de marbre veiné, plinthe et filet doré
  for (let i = 0; i < 8; i++) { const x = i * 128; g.fillStyle = o.dado[0]; g.fillRect(x, Y(1.95), 128, 1.95 * k); g.save(); g.beginPath(); g.rect(x + 6, Y(1.8), 116, 1.5 * k); g.clip(); g.fillStyle = o.dado[1]; g.fillRect(x, Y(1.8), 128, 1.5 * k); for (let v = 0; v < o.veines; v++) { g.strokeStyle = `rgba(${v % 3 ? o.dado[2] : '255,255,255'},${.12 + rnd() * .2})`; g.lineWidth = .8 + rnd() * 2.2; let a = x + rnd() * 128, b = Y(1.9); g.beginPath(); g.moveTo(a, b); while (b < N) { a += rnd() * 34 - 13; b += 14 + rnd() * 18; g.lineTo(a, b); } g.stroke(); } g.restore(); g.strokeStyle = 'rgba(120,112,98,.55)'; g.lineWidth = 2; g.strokeRect(x + 6, Y(1.8), 116, 1.5 * k); }
  g.fillStyle = o.plinthe; g.fillRect(0, Y(.24), N, .24 * k); g.fillStyle = '#c9a052'; g.fillRect(0, Y(2.03), N, .08 * k); g.fillStyle = '#efe9dd'; g.fillRect(0, Y(2.12), N, .09 * k);
  const anneau = (x, r, ys, e, n) => { for (let i = 0; i < n; i++) { const A = Math.PI * (1 - i / n), Z = Math.PI * (1 - (i + 1) / n), q = (t, h) => [x + Math.cos(t) * h * kx, Y(ys) - Math.sin(t) * h * k]; g.fillStyle = i % 2 ? o.arcs[0] : o.arcs[1]; g.beginPath(); g.moveTo(...q(A, r)); g.lineTo(...q(A, r + e)); g.lineTo(...q(Z, r + e)); g.lineTo(...q(Z, r)); g.fill(); } g.strokeStyle = '#c6a15a'; g.lineWidth = 3; for (const h of [r, r + e]) { g.beginPath(); g.ellipse(x, Y(ys), h * kx, h * k, 0, Math.PI, 0); g.stroke(); } };
  const stuc = (x, r, y0, ys) => { g.save(); g.beginPath(); arch(g, x, Y(y0), 2 * r * kx, Y(ys), Y(ys + r)); g.clip(); g.fillStyle = '#f4efe4'; g.fillRect(x - r * kx, Y(ys + r), 2 * r * kx, (ys + r - y0) * k); g.strokeStyle = 'rgba(196,164,98,.75)'; g.lineWidth = 2; for (let yy = Y(ys + r); yy < Y(y0) + 34; yy += 34) for (let i = -4; i <= 4; i++) { star8(g, x + i * 34, yy, 20); g.stroke(); } g.restore(); };
  // travée à fenêtre
  { const x = B / 2 * kx, r = 1.75, ys = o.ys, [f0, f1] = o.fe; stuc(x, r, 2.3, ys); anneau(x, r, ys, .5, 19); for (const s of [-1, 1]) { const a = x + s * (r + .25) * kx; g.fillStyle = '#f7f4ee'; g.fillRect(a - .2 * kx, Y(ys), .4 * kx, (ys - 2.12) * k); g.fillStyle = 'rgba(120,112,98,.28)'; g.fillRect(a - .2 * kx, Y(ys), 3, (ys - 2.12) * k); g.fillStyle = '#c9a052'; g.fillRect(a - .27 * kx, Y(ys), .54 * kx, .32 * k); g.fillRect(a - .25 * kx, Y(2.5), .5 * kx, .2 * k); }
    const f = (x0, x1, y0, y1, e) => { g.fillStyle = '#e4eef2'; g.fillRect(x0, y1, x1 - x0, y0 - y1); g.strokeStyle = o.bois; g.lineWidth = 3.6; for (let yy = y1; yy < y0 + e; yy += e) for (let xx = x0; xx < x1 + e; xx += e) { star8(g, xx, yy, e * .6); g.stroke(); } }; g.save(); g.beginPath(); g.rect(x - .8 * kx, Y(f1), 1.6 * kx, (f1 - f0) * k); g.clip(); f(x - .8 * kx, x + .8 * kx, Y(f0), Y(f1), 24); g.restore(); g.strokeStyle = '#6d4722'; g.lineWidth = 8; g.strokeRect(x - .8 * kx, Y(f1), 1.6 * kx, (f1 - f0) * k);
    if (o.haute) { g.save(); g.beginPath(); arch(g, x, Y(8.75), 1.12 * kx, Y(9.55), Y(10.1)); g.clip(); f(x - .56 * kx, x + .56 * kx, Y(8.75), Y(10.1), 22); g.restore(); g.strokeStyle = '#6d4722'; g.lineWidth = 6; g.beginPath(); arch(g, x, Y(8.75), 1.12 * kx, Y(9.55), Y(10.1)); g.stroke(); } }
  // travée de porte : arc aveugle au-dessus du linteau
  { const x = B * 1.5 * kx, r = o.rp, ys = o.yp; stuc(x, r, ys, ys); anneau(x, r, ys, .5, 17); g.fillStyle = '#f7f4ee'; g.fillRect(x - 2.25 * kx, Y(ys + .02), 4.5 * kx, .34 * k); g.fillStyle = '#c9a052'; g.fillRect(x - 2.25 * kx, Y(ys - .3), 4.5 * kx, 4); star8(g, x, Y(ys + r * .46), 34); g.fillStyle = o.vert; g.fill(); star8(g, x, Y(ys + r * .46), 21); g.fillStyle = '#e2bd68'; g.fill(); }
  // médaillons, frise et corniche
  const [r0, r1] = o.fr; g.save(); g.beginPath(); g.rect(0, 0, B * kx, N); g.clip(); for (const x of [0, B * kx]) for (const [r, f] of [[30, '#c6a15a'], [26, '#f3eee3'], [15, o.frise], [8, '#e2bd68']]) { g.fillStyle = f; star8(g, x, Y(o.med), r); g.fill(); } g.restore();
  g.fillStyle = '#f4efe4'; g.fillRect(0, Y(r1), N, (r1 - r0) * k); g.fillStyle = '#c6a15a'; for (const v of [r1 + .05, r0]) g.fillRect(0, Y(v), N, .06 * k); const R = (r1 - r0) * k * .25; for (let i = 0; i < 24; i++) { const x = (i + .5) * N / 24, y = Y((r0 + r1) / 2); g.fillStyle = i % 2 ? '#c6a15a' : o.frise; star8(g, x, y, R); g.fill(); g.fillStyle = '#f4efe4'; star8(g, x, y, R * .47); g.fill(); } g.fillStyle = '#e3dccd'; g.fillRect(0, 0, N, Y(r1 + .07));
  return texture(c);
}
export const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

// Pose le revêtement sur un lot ; HM : hauteur réelle, z0 : niveau du sol, zf : bas de la frise. Trois bandes : lambris, mur, frise,
// chacune avec des motifs entiers quelle que soit la longueur du pan.
export class Lambris {
  constructor(HI, HM = HI, z0 = 0, { zf = HM, zl = 2.12, rang = 36 } = {}) { this.lot = new Lot(); this.HI = HI; this.HM = HM; this.z0 = z0; this.zf = zf; const k = 1024 / HI; this.zb = Math.min(HM, (1024 - rang * Math.floor((1024 - zl * k) / rang)) / k); } // zb : premier joint de pierre au-dessus du lambris (zl)
  // p(s, z) : du plan vers la scène ; le mur est vu du côté où s va vers la gauche : u0 se pose en s1, u1 en s0
  quad(p, s0, s1, a, b, u0, u1) { const z = this.z0, H = this.HI; if (s1 - s0 > .02 && b - a > .02) this.lot.quad(p(s1, z + a), p(s0, z + a), p(s0, z + b), p(s1, z + b), [u0, a / H, u1, b / H]); }
  bas(p, s0, s1) { const l = s1 - s0, n = Math.max(1, Math.round(l / (LT / 8))), w = l / n, z = this.zb; for (let i = 0; i < n; i++) { const a = s0 + i * w, b = a + w, c = a + w / 2; if (w > LT / 16) this.quad(p, a, b, 0, z, .5, .625); else { this.quad(p, a, c, 0, z, .59, .625); this.quad(p, c, b, 0, z, .5, .535); } } } // étroit : un panneau sans étoile
  haut(p, s0, s1) { const l = s1 - s0, n = Math.ceil(l / .84), w = l / n; for (let i = 0; i < n; i++) { const u = i % 2 ? .933 : .5; this.quad(p, s0 + i * w, s0 + (i + 1) * w, this.zb, this.zf, u, u + w / LT); } } // mur nu, entre l'arc de la porte et la travée voisine
  frise(p, s0, s1) { if (this.zf < this.HM) this.quad(p, s0, s1, this.zf, this.HM, 0, s1 - s0 < .7 ? 1 / 24 : Math.max(1, Math.round((s1 - s0) * 12 / LT)) / 12); }
  uni(p, s0, s1) { if (s1 - s0 < .02) return; this.bas(p, s0, s1); this.haut(p, s0, s1); this.frise(p, s0, s1); }
  travees(p, s0, s1) { const l = s1 - s0; if (l < .05) return; if (l < 3.6) return this.uni(p, s0, s1); const n = Math.max(1, Math.round(l / B)), w = l / n; for (let i = 0; i < n; i++) { const a = s0 + i * w, b = a + w; this.quad(p, a, b, 0, this.zb, 0, .5); this.quad(p, a, b, this.zb, this.zf, i === n - 1 ? .031 : 0, i ? .5 : .469); } this.frise(p, s0, s1); } // pas de demi-médaillon au bout du mur
  // un côté du contour ; portes : battants posés (t, W, hd demi-passage, hh hauteur, zb fond du portail) ; vc : teinte du chambranle dans la planche
  mur(e, portes, { r0 = -.12, deb = 0, fin = 0, vc = .19 } = {}) {
    const o = this.lot, { HM, HI, z0 } = this, MAR = hex('#f6f3ec'), OR = hex('#c9a052'), at_ = d => (s, z) => V(e.a[0] + e.dx * s + e.nx * d, e.a[1] + e.dy * s + e.ny * d, z), A = at_(r0); let t = deb;
    for (const d of [...portes].sort((a, b) => a.t - b.t)) {
      this.travees(A, t, d.t - d.W / 2); t = d.t + d.W / 2; const zi = Math.min(r0 - .02, d.zb - .22), F = at_(zi), a = d.t - d.W / 2, b = t, h = d.hd + .02, m = Math.min(B / 2, d.W / 2), j = Math.min(h + .3, d.W / 2), { zb, zf } = this, arc = (s0, s1, z) => this.quad(F, s0, s1, z, zf, .75 - (s1 - d.t) / LT, .75 - (s0 - d.t) / LT);
      for (const [x0, x1] of [[a, d.t - j], [d.t + j, b]]) if (x1 - x0 > .02) this.bas(F, x0, x1); this.quad(F, d.t - j, d.t - h, 0, zb, .506, .509); this.quad(F, d.t + h, d.t + j, 0, zb, .506, .509); // derrière le chambranle : uni
      arc(d.t - m, d.t - h, zb); arc(d.t + h, d.t + m, zb); arc(d.t - h, d.t + h, d.hh); for (const [x0, x1] of [[a, d.t - m], [d.t + m, b]]) if (x1 - x0 > .02) this.haut(F, x0, x1); this.frise(F, a, b);
      // retours entre le fond du portail et le mur, puis chambranle de marbre
      for (const [s, sg] of [[a, 1], [b, -1]]) { const R = (q, z) => V(e.a[0] + e.dx * s + e.nx * q, e.a[1] + e.dy * s + e.ny * q, z0 + z), v = HM / HI; sg > 0 ? o.quad(R(r0, 0), R(zi, 0), R(zi, HM), R(r0, HM), [.5, 0, .535, v]) : o.quad(R(zi, 0), R(r0, 0), R(r0, HM), R(zi, HM), [.5, 0, .535, v]); }
      const bx = (s0, s1, a, b, ep, c) => { const an = Math.atan2(e.dy, e.dx), s = (s0 + s1) / 2, q = zi - ep / 2; o.boite(e.a[0] + e.dx * s + e.nx * q, e.a[1] + e.dy * s + e.ny * q, (s1 - s0) / 2, ep / 2, z0 + a, z0 + b, c, an); }, i0 = o.u.length; for (const s of [-1, 1]) { const x = d.t + s * (h + .17); bx(x - .17, x + .17, 0, d.hh + .1, .1, MAR); bx(x - .2, x + .2, 0, .3, .13, OR); } bx(d.t - h - .34, d.t + h + .34, d.hh + .1, d.hh + .34, .12, MAR); bx(d.t - h - .4, d.t + h + .4, d.hh + .34, d.hh + .4, .16, OR); for (let i = i0; i < o.u.length; i += 2) { o.u[i] = .515; o.u[i + 1] = vc; }
    }
    this.travees(A, t, e.L - fin);
  }
  // contour complet : l'habillage déborde aux angles rentrants
  contour(E, garde, portes, r0 = -.12, vc) { const n = E.length, rentrant = i => { const a = E[(i + n) % n], b = E[(i + 1 + n) % n]; return a.dx * b.dy - a.dy * b.dx < 0; }; for (let i = 0; i < n; i++) if (garde(E[i])) this.mur(E[i], portes(E[i]), { r0, deb: rentrant(i - 1) ? r0 : 0, fin: rentrant(i) ? r0 : 0, vc }); }
  pose(at, map, e, gr) { if (this.lot.p.length) at.mesh(this.lot, at.SI({ map, emissiveMap: map, emissive: '#fff', emissiveIntensity: e, roughness: .42, side: THREE.DoubleSide }), gr, { rf: 1 }); }
}
