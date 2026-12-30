// Escaliers et ascenseurs entre deux niveaux : hauteur du sol, ouverture de la grille, changement de niveau.
// Un passage : { id, t, a, b, … } ; a = niveau du bas, b = niveau du haut ; t : e escalier mécanique, m escalier, r rampe, a ascenseur.
// Escalier : vol = volées { a: [x, y] en bas, b: [x, y] en haut, z0, z1, w } dans l'ordre de la montée, pal = paliers [x0, y0, x1, y1, z].
// long : pont ou rampe ; chaque niveau n'en voit que sa moitié, pour que l'on puisse passer dessous.
// Ascenseur : p et q = point d'attente en bas et en haut, r = emprise de la cabine.
const C = 24, cle = (x, y) => Math.floor(x / C) + '_' + Math.floor(y / C);
export class Passages {
  constructor(l) {
    this.l = l; this.v = l.filter(p => p.vol); this.k = new Map();
    for (const p of this.v) {
      const X = [], Y = []; for (const v of p.vol) { v.L = Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]); v.ux = (v.b[0] - v.a[0]) / v.L; v.uy = (v.b[1] - v.a[1]) / v.L; for (const q of [v.a, v.b]) { X.push(q[0] - v.w / 2, q[0] + v.w / 2); Y.push(q[1] - v.w / 2, q[1] + v.w / 2); } } for (const q of p.pal || []) { X.push(q[0], q[2]); Y.push(q[1], q[3]); }
      p.r = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; const d = p.vol[0], f = p.vol[p.vol.length - 1]; p.zb = d.z0; p.zh = f.z1; p.zm = (p.zb + p.zh) / 2; p.up = this.point(p, p.zm + .62); p.dn = this.point(p, p.zm - .62);
      p.p = [d.a[0] - d.ux * (p.ea ?? 1.4), d.a[1] - d.uy * (p.ea ?? 1.4)]; p.q = [f.b[0] + f.ux * (p.eb ?? 1.4), f.b[1] + f.uy * (p.eb ?? 1.4)];
      for (let x = Math.floor(p.r[0] / C); x <= Math.floor(p.r[2] / C); x++) for (let y = Math.floor(p.r[1] / C); y <= Math.floor(p.r[3] / C); y++) { const k = x + '_' + y; this.k.has(k) ? this.k.get(k).push(p) : this.k.set(k, [p]); }
    }
  }
  point(p, z) { for (const v of p.vol) if (z >= Math.min(v.z0, v.z1) && z <= Math.max(v.z0, v.z1)) { const t = (z - v.z0) / (v.z1 - v.z0) * v.L; return [v.a[0] + v.ux * t, v.a[1] + v.uy * t]; } return p.vol[0].a; }
  // hauteur dans un escalier relié au niveau n ; undefined en dehors
  z(x, y, n) { const l = this.k.get(cle(x, y)); if (l) for (const p of l) { if ((p.a !== n && p.b !== n) || x < p.r[0] || x > p.r[2] || y < p.r[1] || y > p.r[3]) continue; const z = this.dans(p, x, y); if (z !== undefined && !(p.long && (n === p.a ? z > p.zm + .9 : z < p.zm - .9))) { this.dernier = p; return z; } } }
  dans(p, x, y) { for (const q of p.pal || []) if (x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]) return q[4]; for (const v of p.vol) { const dx = x - v.a[0], dy = y - v.a[1], t = dx * v.ux + dy * v.uy; if (t >= -.02 && t <= v.L + .02 && Math.abs(dy * v.ux - dx * v.uy) <= v.w / 2 + .1) return v.z0 + (v.z1 - v.z0) * Math.max(0, Math.min(1, t / v.L)); } }
  de(x, y, n) { return this.z(x, y, n) === undefined ? null : this.dernier; }
  // niveau atteint quand on dépasse la mi-hauteur
  etage(x, y, n) { const z = this.z(x, y, n); if (z === undefined) return null; const p = this.dernier; if (n === p.a && z > p.zm + .12) return { n: p.b, p }; if (n === p.b && z < p.zm - .12) return { n: p.a, p }; return null; }
  // grille de marche : murs latéraux d'au moins une case (e = .92 pour la grille d'un mètre), puis volées et paliers libres ; l'autre bout reste fermé
  ouvre({ bande, rect }, n, grilles, e = .92) {
    const m = e > .5 ? 1 : e;
    const L = this.v.filter(p => p.a === n || p.b === n), sur = f => grilles.forEach(f);
    const moitie = (p, v) => { if (!p.long) return [v.a, v.b]; const k = n === p.a, zc = p.zm + (k ? .8 : -.8); if (k ? v.z0 >= zc : v.z1 <= zc) return null; if (k ? v.z1 <= zc : v.z0 >= zc) return [v.a, v.b]; const t = (zc - v.z0) / (v.z1 - v.z0), m = [v.a[0] + (v.b[0] - v.a[0]) * t, v.a[1] + (v.b[1] - v.a[1]) * t]; return k ? [v.a, m] : [m, v.b]; };
    for (const p of L) { for (const v of p.vol) { const s = moitie(p, v); if (s) sur(g => bande(s[0], s[1], v.w / 2 + e, 1, g)); } for (const q of p.pal || []) if (!p.long || (n === p.a ? q[4] < p.zm : q[4] > p.zm)) sur(g => rect(q[0] - m, q[1] - m, q[2] + m, q[3] + m, 1, g)); const f = p.vol[p.vol.length - 1], d = p.vol[0]; if (p.long) continue; if (n === p.a) sur(g => bande([f.b[0] + f.ux, f.b[1] + f.uy], [f.b[0] + f.ux * 1.4, f.b[1] + f.uy * 1.4], f.w / 2 + e, 1, g)); else sur(g => bande([d.a[0] - d.ux, d.a[1] - d.uy], [d.a[0] - d.ux * 1.4, d.a[1] - d.uy * 1.4], d.w / 2 + e, 1, g)); }
    const lib = v => v.wl ? v.wl / 2 : v.w / 2 - .12; for (const p of L) { for (const v of p.vol) { const s = moitie(p, v); if (s) sur(g => bande(s[0], s[1], lib(v), 0, g)); } for (const q of p.pal || []) if (!p.long || (n === p.a ? q[4] < p.zm : q[4] > p.zm)) sur(g => rect(q[0], q[1], q[2], q[3], 0, g)); const f = p.vol[p.vol.length - 1], d = p.vol[0]; if (n === p.a) sur(g => bande(d.a, p.p, lib(d), 0, g)); else sur(g => bande(f.b, p.q, lib(f), 0, g)); }
    for (const p of this.l) if (p.t === 'a' && p.r && (p.a === n || p.b === n)) sur(g => rect(p.r[0], p.r[1], p.r[2], p.r[3], 1, g));
  }
}
