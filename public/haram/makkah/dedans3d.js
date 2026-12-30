// Murs intérieurs de La Mecque : marbre blanc et gris, rez-de-chaussée et premier étage.
import { Lambris, planche } from '../revetement.js';
import { EDGES, Z1 } from './plan.js';

export function dedans(at, g) {
  const H0 = 8.95, H1 = 10.9, bas = new Lambris(H0, H0 - .02, 0, { zf: 7.88 }), haut = new Lambris(H1, H1 - .02, Z1 + .02, { zf: 9.93 }), rdc = e => e.open.filter(o => !o.baie && !o.z0 && o.hd), et = e => e.open.filter(o => o.z0 > 0).map(o => o.baie ? { ...o, hd: o.W / 2 - .3, hh: 5.1, zb: -.1 } : o);
  for (const k of ['H', 'M', 'A', 'S', 'J']) { const E = EDGES.filter(e => e.k === k); bas.contour(E, e => !e.mit, rdc); if (k !== 'A') haut.contour(E, e => !e.mit, et); }
  const teintes = { pierre: [240, 238, 233], dado: ['#e6e8ea', '#c3c8cd', '104,110,118'], veines: 15, plinthe: '#6f7378', arcs: ['#8e9398', '#fbf9f4'], bois: '#b98a3c', vert: '#2f7a57', frise: '#7f9a9c' };
  bas.pose(at, planche({ HI: H0, ys: 4.7, fe: [2.6, 5.4], rp: 1.35, yp: 5.45, med: 7.1, fr: [7.95, 8.6], ...teintes }), .1, g('n0')); haut.pose(at, planche({ HI: H1, ys: 2.7, fe: [2.3, 3.9], rp: 1.2, yp: 3.35, med: 7.4, fr: [10, 10.65], ...teintes }), .1, g('n1'));
}
