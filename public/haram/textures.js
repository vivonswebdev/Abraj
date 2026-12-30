// Textures dessinées par le code : aucune photo, aucun fichier externe.
import * as THREE from './three.js';

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = s => { seed = s; };
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let ANISO = 8;
export const setAniso = a => { ANISO = a; };
export const T = (c, o = {}) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = ANISO;
  t.wrapS = o.clampX ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = o.clampY ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  return t;
};
export const grain = (g, w, h, n, a, dark = '0,0,0', light = '255,255,255') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? dark : light},${rnd() * a})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); } };
// étoile à huit branches
export const star8 = (g, x, y, r, k = .54) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = Math.PI / 8 * i + Math.PI / 8, q = i % 2 ? r * k * 1.32 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
// arc brisé outrepassé : trace l'ouverture, base en bas
export const arch = (g, x, yb, w, ys, yt) => { const l = x - w / 2, r = x + w / 2, b = w * .035; g.moveTo(l, yb); g.lineTo(l, ys); g.bezierCurveTo(l - b, ys - (ys - yt) * .5, x - w * .3, yt + (ys - yt) * .1, x, yt); g.bezierCurveTo(x + w * .3, yt + (ys - yt) * .1, r + b, ys - (ys - yt) * .5, r, ys); g.lineTo(r, yb); };
// claveaux alternés autour d'un arc
export const claveaux = (g, x, w, ys, yt, e, c1, c2, n = 17) => {
  const cy = ys, rx = w / 2, ry = ys - yt;
  for (let i = 0; i < n; i++) { const a0 = Math.PI + Math.PI * i / n, a1 = Math.PI + Math.PI * (i + 1) / n; g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); for (const [a, k] of [[a0, 0], [a1, 0], [a1, e], [a0, e]]) g.lineTo(x + Math.cos(a) * (rx + k), cy + Math.sin(a) * (ry + k)); g.closePath(); g.fill(); }
};

export function marbre() { // module de 25 m : un parasol au centre
  const N = 1024, [c, g] = cv(N, N), n = 21, s = N / n; g.fillStyle = '#dedbd3'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 220 + rnd() * 20, t = rnd() * 5; g.fillStyle = `rgb(${v},${v - 1 - t * .5},${v - 5 - t})`; g.fillRect(i * s + .8, j * s + .8, s - 1.6, s - 1.6); if (rnd() < .55) { g.save(); g.beginPath(); g.rect(i * s + 1, j * s + 1, s - 2, s - 2); g.clip(); g.strokeStyle = `rgba(120,122,124,${.05 + rnd() * .12})`; g.lineWidth = .7 + rnd() * 1.6; g.beginPath(); let x = i * s + rnd() * s, y = j * s; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd() * 22 - 8; y += s / 4; g.lineTo(x, y); } g.stroke(); g.restore(); } }
  // rangées de prière, orientées est-ouest face à la qibla
  g.fillStyle = 'rgba(70,78,74,.55)'; for (let j = 0; j < n; j++) g.fillRect(0, j * s - 1, N, 2.4);
  // grandes bandes de granit
  const B = (o, l, f) => { g.fillStyle = f; for (const p of [o, N - o - l]) { g.fillRect(p, o, l, N - 2 * o); g.fillRect(o, p, N - 2 * o, l); } }; B(0, 17, '#56635c'); B(17, 3, '#e9e4d8'); B(22, 8, '#b88f79'); B(30, 2, '#e9e4d8');
  // rosace au pied de chaque parasol
  const m = N / 2; g.fillStyle = '#cfc8b9'; g.fillRect(m - 124, m - 124, 248, 248); g.strokeStyle = '#56635c'; g.lineWidth = 8; g.strokeRect(m - 120, m - 120, 240, 240); g.lineWidth = 2; g.strokeStyle = '#b88f79'; g.strokeRect(m - 110, m - 110, 220, 220);
  for (const [r, f] of [[112, '#56635c'], [96, '#ebe7dc'], [76, '#b07f68'], [66, '#ebe7dc'], [44, '#56635c'], [36, '#d8d2c5']]) { star8(g, m, m, r); g.fillStyle = f; g.fill(); }
  for (const [x, y] of [[0, 0], [N, 0], [0, N], [N, N]]) for (const [r, f] of [[84, '#56635c'], [70, '#e4dfd3'], [46, '#b07f68'], [36, '#e4dfd3']]) { star8(g, x, y, r); g.fillStyle = f; g.fill(); }
  return T(c);
}
export function pave() { const [c, g] = cv(512, 512); g.fillStyle = '#c9c0b0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = rnd() * 18; g.fillStyle = `rgb(${196 + v},${186 + v},${170 + v})`; g.fillRect(i * 32 + (j % 2) * 16 + 1, j * 32 + 1, 30, 30); g.fillRect(i * 32 + (j % 2) * 16 - 511, j * 32 + 1, 30, 30); } grain(g, 512, 512, 2500, .05); return T(c); }
export function sable() { const [c, g] = cv(512, 512); g.fillStyle = '#b49a78'; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 9000, .1, '90,66,40', '236,214,180'); for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '112,88,62' : '205,184,152'},.5)`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 2 + rnd() * 4, 1 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); } return T(c); }

// Pierre appareillée d'une façade : rangs de h pixels, blocs de l pixels
const appareil = (g, W, y0, y1, h, l, [r, v, b], d = 13) => { let j = 0; for (let y = y0; y < y1; y += h, j++) for (let i = -1; i < W / l + 1; i++) { const e = rnd() * d - d / 2; g.fillStyle = `rgb(${r + e},${v + e},${b + e})`; g.fillRect(i * l + (j % 2) * l / 2 + 1, y + 1, l - 2, h - 2); } };
// Façade de l'extension, d'après photographies : une travée de 6,2 m sur 12,6 m. Socle de granit, haute fenêtre au treillis d'étoiles dorées,
// panneau blanc, puis petite fenêtre en arc à claveaux bleus et blancs
export function facade(nuit) {
  const W = 512, H = 1024, [c, g] = cv(W, H), k = H / 12.6, Y = v => H - v * k, kx = W / 6.2, x = W / 2; g.fillStyle = nuit ? '#000' : '#a59d97'; g.fillRect(0, 0, W, H);
  if (!nuit) { appareil(g, W, 0, Y(2.12), 25.6, 64, [206, 199, 193]); g.fillStyle = '#6d544d'; g.fillRect(0, Y(2.12), W, 2.12 * k); appareil(g, W, Y(2.05), H, 34, 85.4, [146, 114, 104], 18); g.fillStyle = '#b39a90'; g.fillRect(0, Y(2.28), W, .16 * k); g.fillStyle = 'rgba(60,40,34,.5)'; g.fillRect(0, Y(2.12), W, 3); g.fillStyle = 'rgba(0,0,0,.07)'; for (const e of [0, W - 40]) g.fillRect(e, Y(10.3), 40, 8 * k); }
  // treillis d'étoiles : e = côté du motif
  const vitre = (x0, x1, y0, y1, e) => { g.fillStyle = nuit ? '#f6c876' : '#2b2723'; g.fillRect(x0, y1, x1 - x0, y0 - y1); g.strokeStyle = nuit ? '#33200c' : '#c79a48'; g.lineWidth = nuit ? 5 : 4; for (let yy = y1; yy < y0 + e; yy += e) for (let xx = x0; xx < x1 + e; xx += e) { star8(g, xx, yy, e * .6); g.stroke(); } };
  const w = .8 * kx, y0 = Y(2.6), y1 = Y(6.75); g.save(); if (!nuit) { g.fillStyle = '#ddd6cd'; g.fillRect(x - w - 16, y1 - 8, 2 * w + 32, y0 - y1 + 14); } g.beginPath(); g.rect(x - w, y1, 2 * w, y0 - y1); g.clip(); vitre(x - w, x + w, y0, y1, 30); g.restore(); g.strokeStyle = nuit ? '#1a1006' : '#7a5226'; g.lineWidth = 9; g.strokeRect(x - w, y1, 2 * w, y0 - y1); g.lineWidth = 6; g.beginPath(); for (const v of [4, 5.4]) { g.moveTo(x - w, Y(v)); g.lineTo(x + w, Y(v)); } g.stroke();
  const f = .56 * kx, ys = Y(9.05), yt = Y(9.75), yb = Y(7.75);
  if (!nuit) { g.fillStyle = '#efeae2'; g.fillRect(x - 1.05 * kx, Y(7.72), 2.1 * kx, .92 * k); g.strokeStyle = '#c4bbb0'; g.lineWidth = 4; g.strokeRect(x - .92 * kx, Y(7.6), 1.84 * kx, .68 * k); const e = .42 * kx, n = 15; for (let i = 0; i < n; i++) { const A = Math.PI * (1 - i / n), B = Math.PI * (1 - (i + 1) / n), q = (t, r, h) => [x + Math.cos(t) * r, ys - Math.sin(t) * h]; g.fillStyle = i % 2 ? '#efe9df' : '#7d9bb4'; g.beginPath(); g.moveTo(...q(A, f, ys - yt)); g.lineTo(...q(A, f + e, ys - yt + e)); g.lineTo(...q(B, f + e, ys - yt + e)); g.lineTo(...q(B, f, ys - yt)); g.fill(); } for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { g.fillStyle = j % 2 ? '#7d9bb4' : '#efe9df'; const h = (yb - ys) / 4; g.fillRect(s < 0 ? x - f - e : x + f, ys + j * h, e, h + 1); } }
  g.save(); g.beginPath(); arch(g, x, yb, 2 * f, ys, yt); g.clip(); vitre(x - f, x + f, yb, yt, 26); g.restore();
  if (!nuit) { // frise et corniche
    g.fillStyle = '#e9e3d9'; g.fillRect(0, Y(11.55), W, 1.05 * k); g.fillStyle = '#c9a052'; g.fillRect(0, Y(11.55), W, 5); g.fillRect(0, Y(10.52), W, 5); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#7d9bb4' : '#c9bda9'; star8(g, i * 32 + 16, Y(11.02), 16); g.fill(); g.fillStyle = '#efe9df'; star8(g, i * 32 + 16, Y(11.02), 7); g.fill(); } g.fillStyle = '#d3cbc1'; g.fillRect(0, 0, W, Y(11.6)); for (let i = 0; i < 16; i++) { g.fillStyle = '#b5aca2'; g.beginPath(); g.arc(i * 32 + 16, Y(11.68), 13, Math.PI, 0); g.fill(); } g.fillStyle = '#ece6dc'; g.fillRect(0, 0, W, 26);
  } else { g.fillStyle = 'rgba(255,214,140,.35)'; g.fillRect(0, Y(10.45), W, 6); }
  return T(c, { clampY: true });
}
// Façade de la partie ancienne, d'après photographie du côté d'al-Baqî' : pierre rosée, corniche, lunettes blanches à rosace ajourée
export function facadeAncienne(nuit) {
  const W = 512, H = 1024, [c, g] = cv(W, H), k = H / 11.4, Y = v => H - v * k, x = W / 2; g.fillStyle = nuit ? '#000' : '#948884'; g.fillRect(0, 0, W, H);
  if (!nuit) { appareil(g, W, 0, H, 28.4, 73.1, [186, 173, 169], 15); g.fillStyle = '#7d6a64'; g.fillRect(0, Y(.95), W, .95 * k); appareil(g, W, Y(.9), H, 40, 102.4, [150, 128, 121], 12); for (const e of [0, W - 34]) { g.fillStyle = 'rgba(214,203,197,.9)'; g.fillRect(e, Y(6), 34, 5 * k); g.fillStyle = '#eee9e4'; g.fillRect(e, Y(10.2), 34, 4.2 * k); } }
  // lunette : demi-cercle percé, rosace au milieu
  const y = Y(6.35), R = 168, r = 64, cy = y - 92; if (!nuit) { g.fillStyle = '#ece7e2'; g.fillRect(0, Y(6.35), W, .3 * k); g.fillStyle = '#b3a59f'; g.fillRect(0, Y(6.05), W, 5); }
  g.fillStyle = nuit ? '#000' : '#f1ede8'; g.beginPath(); g.arc(x, y, R, Math.PI, 0); g.fill(); g.save(); g.beginPath(); g.arc(x, y, R - 14, Math.PI, 0); g.clip(); g.fillStyle = nuit ? '#ffcf7a' : '#3a3633'; g.beginPath(); g.moveTo(x - R + 16, y - 8); g.quadraticCurveTo(x - R + 40, y - 96, x - 62, y - 140); g.quadraticCurveTo(x - 96, y - 60, x - 58, y - 8); g.fill(); g.beginPath(); g.moveTo(x + R - 16, y - 8); g.quadraticCurveTo(x + R - 40, y - 96, x + 62, y - 140); g.quadraticCurveTo(x + 96, y - 60, x + 58, y - 8); g.fill(); g.strokeStyle = nuit ? '#1c1206' : '#ece7e2'; g.lineWidth = 7; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * (60 + i * 16), y); g.lineTo(x + s * (92 + i * 13), y - 130); g.stroke(); } g.restore();
  g.fillStyle = nuit ? '#120c04' : '#f4f0eb'; g.beginPath(); g.arc(x, cy, r + 16, 0, 7); g.fill(); g.fillStyle = nuit ? '#ffcf7a' : '#3a3633'; g.beginPath(); g.arc(x, cy, r, 0, 7); g.fill(); g.fillStyle = nuit ? '#1c1206' : '#f4f0eb'; for (let i = 0; i < 12; i++) { g.save(); g.translate(x, cy); g.rotate(i * Math.PI / 6); g.beginPath(); g.ellipse(0, -r * .66, 7, r * .33, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(x, cy, r * .4, 0, 7); g.fill();
  if (!nuit) { g.fillStyle = '#e6dfd9'; g.fillRect(0, 0, W, Y(10.75)); g.fillStyle = '#b3a59f'; g.fillRect(0, Y(10.78), W, 5); }
  return T(c, { clampY: true });
}
export function merlons() { const [c, g] = cv(256, 128); g.clearRect(0, 0, 256, 128); for (let i = 0; i < 2; i++) { const x = i * 128 + 64; g.fillStyle = '#efe8da'; g.beginPath(); g.moveTo(x - 58, 128); g.lineTo(x - 58, 92); g.lineTo(x - 34, 70); g.lineTo(x - 34, 44); g.lineTo(x, 6); g.lineTo(x + 34, 44); g.lineTo(x + 34, 70); g.lineTo(x + 58, 92); g.lineTo(x + 58, 128); g.fill(); g.strokeStyle = '#a99c84'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#b8a988'; star8(g, x, 74, 15); g.fill(); } g.fillStyle = '#d8ccb6'; g.fillRect(0, 112, 256, 16); return T(c, { clampY: true }); }
export function toit() { // terrasse : module de 12,4 m
  const N = 1024, [c, g] = cv(N, N), n = 20, s = N / n; g.fillStyle = '#b9b09f'; g.fillRect(0, 0, N, N); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 200 + rnd() * 24; g.fillStyle = `rgb(${v},${v - 5},${v - 17})`; g.fillRect(i * s + 1.2, j * s + 1.2, s - 2.4, s - 2.4); }
  const B = (o, l, f) => { g.fillStyle = f; for (const p of [o, N - o - l]) { g.fillRect(p, o, l, N - 2 * o); g.fillRect(o, p, N - 2 * o, l); } }; B(0, 14, '#6f6a60'); B(14, 34, '#c9a98c'); B(48, 5, '#6f6a60'); const m = N / 2; g.strokeStyle = '#8b8069'; g.lineWidth = 7; g.strokeRect(m - 190, m - 190, 380, 380); for (const [r, f] of [[168, '#6f6a60'], [152, '#e2dccf'], [112, '#c9a98c'], [98, '#e9e4d8'], [58, '#6f6a60'], [48, '#e2dccf']]) { star8(g, m, m, r); g.fillStyle = f; g.fill(); }
  g.globalAlpha = .1; for (let i = 0; i < 26; i++) { const r = 40 + rnd() * 120, x = rnd() * N, y = rnd() * N, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rnd() > .5 ? '#5d5240' : '#fff'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.globalAlpha = 1; return T(c);
}
// Plafond à caissons, 6,2 m
export function plafond() {
  const [c, g] = cv(512, 512); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#d9c9a4'; g.fillRect(0, 0, 512, 34); g.fillRect(0, 478, 512, 34); g.fillRect(0, 0, 34, 512); g.fillRect(478, 0, 34, 512);
  g.strokeStyle = '#b8924f'; g.lineWidth = 7; g.strokeRect(38, 38, 436, 436); g.lineWidth = 3; g.strokeRect(52, 52, 408, 408);
  for (const [r, f] of [[196, '#c9ad72'], [180, '#f3ecda'], [140, '#6f9485'], [126, '#f3ecda'], [88, '#b8924f'], [74, '#f7f1e2'], [36, '#6f9485']]) { star8(g, 256, 256, r); g.fillStyle = f; g.fill(); }
  g.strokeStyle = 'rgba(150,118,60,.65)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 40, 256 + Math.sin(a) * 40); g.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); g.stroke(); }
  for (const [x, y] of [[92, 92], [420, 92], [92, 420], [420, 420]]) { star8(g, x, y, 32); g.fillStyle = '#b8924f'; g.fill(); star8(g, x, y, 22); g.fillStyle = '#f7f1e2'; g.fill(); }
  return T(c);
}
// Plafond peint des petites coupoles ottomanes, 5 m
export function plafondAncien() {
  const [c, g] = cv(512, 512); g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 512, 512); const r0 = g.createRadialGradient(256, 256, 20, 256, 256, 235); r0.addColorStop(0, '#f8f0dc'); r0.addColorStop(.6, '#e8d6b0'); r0.addColorStop(1, '#8f7850'); g.fillStyle = r0; g.beginPath(); g.arc(256, 256, 232, 0, 7); g.fill();
  g.strokeStyle = '#8a3f33'; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 232, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#35695a'; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke();
  for (let i = 0; i < 16; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 8); g.fillStyle = i % 2 ? '#8a3f33' : '#35695a'; g.beginPath(); g.moveTo(0, -70); g.bezierCurveTo(30, -120, 22, -170, 0, -200); g.bezierCurveTo(-22, -170, -30, -120, 0, -70); g.fill(); g.fillStyle = '#d9b260'; g.beginPath(); g.arc(0, -138, 9, 0, 7); g.fill(); g.restore(); }
  star8(g, 256, 256, 66); g.fillStyle = '#d9b260'; g.fill(); star8(g, 256, 256, 50); g.fillStyle = '#8a3f33'; g.fill(); star8(g, 256, 256, 32); g.fillStyle = '#f5ead0'; g.fill();
  for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512]]) { g.fillStyle = '#35695a'; star8(g, x, y, 60); g.fill(); g.fillStyle = '#d9b260'; star8(g, x, y, 40); g.fill(); }
  return T(c);
}
// Arcade intérieure : claveaux noirs et blancs, ou rouges et crème pour la partie ancienne
export function arcade(ancien) {
  const [c, g] = cv(512, 512); const [c1, c2, mur, or] = ancien ? ['#f3e6cb', '#a4493a', '#ecdfc4', '#cf9f45'] : ['#f6f3ec', '#4a4d4e', '#f1ebdd', '#c6a15a'];
  g.fillStyle = mur; g.fillRect(0, 0, 512, 512); g.fillStyle = or; g.fillRect(0, 34, 512, 7); g.fillRect(0, 74, 512, 5);
  for (let i = 0; i < 16; i++) { star8(g, i * 32 + 16, 57, 13); g.fillStyle = i % 2 ? or : (ancien ? '#35695a' : '#6f9485'); g.fill(); }
  g.strokeStyle = or; g.lineWidth = 4; for (const x of [70, 442]) { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, 165, 14 + i * 14, 0, 7); g.stroke(); } star8(g, x, 165, 15); g.fillStyle = or; g.fill(); }
  claveaux(g, 256, 424, 420, 170, 48, c1, c2, 25); g.fillStyle = c1; g.fillRect(0, 420, 44, 92); g.fillRect(468, 420, 44, 92); g.fillStyle = or; g.fillRect(0, 474, 48, 38); g.fillRect(464, 474, 48, 38);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); arch(g, 256, 514, 424, 420, 170); g.fill(); g.globalCompositeOperation = 'source-over';
  return T(c, { clampX: true, clampY: true });
}
// Tapis de la mosquée du Prophète ﷺ, d'après photographie : fond gris-vert, rinceaux crème, bordure olive ; 1,25 m de rangée sur 2,5 m
export function tapisMedine() {
  const N = 512, [c, g] = cv(N, N); g.fillStyle = '#6c7460'; g.fillRect(0, 0, N, N); const cols = ['#a9ad92', '#e0ddc4', '#48524a', '#838b6c', '#c8c9ab'];
  for (let i = 0; i < 1500; i++) { const x = rnd() * N, y = rnd() * N, r = 2 + rnd() * 5, a = rnd() * 6.3; g.fillStyle = cols[rnd() * 5 | 0]; g.globalAlpha = .55; for (const [u, v] of [[0, 0], [N, 0], [0, N]]) { g.beginPath(); g.ellipse(x - u, y - v, r, r * .42, a, 0, 7); g.fill(); } } g.globalAlpha = 1;
  for (let j = 0; j < 2; j++) { const y = j * 256; for (let i = 0; i < 4; i++) { const x = i * 128 + 64; g.strokeStyle = '#d6d2b2'; g.lineWidth = 3; g.beginPath(); arch(g, x, y + 246, 98, y + 128, y + 58); g.stroke(); g.strokeStyle = '#6f7c3e'; g.lineWidth = 5; g.beginPath(); arch(g, x, y + 246, 86, y + 132, y + 68); g.stroke(); g.fillStyle = 'rgba(62,72,62,.42)'; g.beginPath(); arch(g, x, y + 246, 80, y + 134, y + 74); g.fill(); star8(g, x, y + 158, 21); g.fillStyle = '#c9c39a'; g.fill(); star8(g, x, y + 158, 13); g.fillStyle = '#4c5a3c'; g.fill(); g.strokeStyle = '#a9ab86'; g.lineWidth = 2.4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y + 236); g.bezierCurveTo(x + s * 34, y + 224, x + s * 30, y + 196, x + s * 8, y + 186); g.stroke(); g.beginPath(); g.moveTo(x + s * 6, y + 128); g.bezierCurveTo(x + s * 30, y + 122, x + s * 24, y + 96, x, y + 90); g.stroke(); } }
    g.fillStyle = '#7d8a4c'; g.fillRect(0, y, N, 30); g.fillStyle = '#d9d5b6'; g.fillRect(0, y + 30, N, 4); g.fillRect(0, y + 44, N, 2); for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#8f9477' : '#c9c39a'; g.fillRect(i * 16 + 4, y + 36, 8, 6); } }
  grain(g, N, N, 5200, .12); return T(c); }
export function tapis(vert) { // 1,25 m de rangée sur 2,5 m
  const [c, g] = cv(256, 256), [f, b, o, d] = vert ? ['#1f5a3c', '#17462e', '#d9c27c', '#2f7a53'] : ['#8e2424', '#701a1c', '#dcb873', '#a83a33']; g.fillStyle = f; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 2; r++) { const y = r * 128; g.fillStyle = b; g.fillRect(0, y, 256, 16); g.fillStyle = o; g.fillRect(0, y + 3, 256, 2); g.fillRect(0, y + 12, 256, 2); for (let i = 0; i < 4; i++) { const x = i * 64 + 32; g.fillStyle = d; g.beginPath(); arch(g, x, y + 122, 46, y + 74, y + 34); g.fill(); g.strokeStyle = o; g.lineWidth = 1.6; g.beginPath(); arch(g, x, y + 122, 46, y + 74, y + 34); g.stroke(); star8(g, x, y + 82, 10); g.fillStyle = o; g.fill(); star8(g, x, y + 82, 6); g.fillStyle = b; g.fill(); } }
  grain(g, 256, 256, 2600, .1); return T(c);
}
export function toile() { // dessous d'un parasol, vu en plan
  const [c, g] = cv(512, 512), r = g.createRadialGradient(256, 256, 14, 256, 256, 360); r.addColorStop(0, '#d8c79c'); r.addColorStop(.2, '#f3ecda'); r.addColorStop(1, '#fdfbf5'); g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  const cadre = (d, w, f) => { g.strokeStyle = f; g.lineWidth = w; g.strokeRect(d, d, 512 - 2 * d, 512 - 2 * d); }; cadre(3, 6, '#cdb27a'); cadre(17, 13, '#a9c6cf'); cadre(27, 3, '#cdb27a');
  g.fillStyle = '#fdfbf5'; for (let i = 0; i < 24; i++) for (const [x, y] of [[21 + i * 20.4, 17], [21 + i * 20.4, 495], [17, 21 + i * 20.4], [495, 21 + i * 20.4]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-3.4, -3.4, 6.8, 6.8); g.restore(); }
  // rosace à huit pétales
  for (const [R, w, f] of [[208, 5, '#a9c6cf'], [188, 2.5, '#cdb27a'], [118, 3.5, '#a9c6cf'], [104, 2, '#cdb27a']]) for (let i = 0; i < 8; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 4 + Math.PI / 8); g.strokeStyle = f; g.lineWidth = w; const k = R * .4; g.beginPath(); g.moveTo(-k * .98, -R * .42); g.bezierCurveTo(-k * 1.15, -R * .72, -k * .42, -R * .86, 0, -R); g.bezierCurveTo(k * .42, -R * .86, k * 1.15, -R * .72, k * .98, -R * .42); g.stroke(); g.restore(); }
  for (const [x, y] of [[70, 70], [442, 70], [70, 442], [442, 442]]) { star8(g, x, y, 24); g.strokeStyle = '#a9c6cf'; g.lineWidth = 3.5; g.stroke(); star8(g, x, y, 13); g.fillStyle = '#cdb27a'; g.fill(); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = i % 2 ? 362 : 256; g.strokeStyle = 'rgba(146,128,92,.75)'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a) * R, 256 + Math.sin(a) * R); g.stroke(); }
  return T(c, { clampX: true, clampY: true });
}
// Hôtels : 4 travées x 4 étages
export function hotel(nuit) {
  const [c, g] = cv(512, 512); g.fillStyle = nuit ? '#000' : '#fff'; g.fillRect(0, 0, 512, 512); if (!nuit) { grain(g, 512, 512, 1800, .05); g.fillStyle = 'rgba(0,0,0,.1)'; for (let j = 0; j < 4; j++) g.fillRect(0, j * 128, 512, 5); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + 64, y = j * 128, m = i % 2 === 0;
    if (nuit) { if (rnd() > .62) { g.fillStyle = ['#ffce86', '#ffe0ac', '#f7b766', '#e8f1f2'][rnd() * 4 | 0]; g.globalAlpha = .35 + rnd() * .5; g.beginPath(); arch(g, x, y + 108, m ? 58 : 46, y + 52, y + 30); g.fill(); g.globalAlpha = 1; } continue; }
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); arch(g, x, y + 114, m ? 74 : 60, y + 52, y + 20); g.fill(); g.fillStyle = '#46535c'; g.beginPath(); arch(g, x, y + 108, m ? 58 : 46, y + 52, y + 30); g.fill(); g.fillStyle = 'rgba(190,220,235,.32)'; g.fillRect(x - 20, y + 48, 14, 56);
    if (m) { g.fillStyle = '#8a6036'; g.fillRect(x - 37, y + 72, 74, 44); g.strokeStyle = '#c79a63'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(x - 37 + k * 10, y + 72); g.lineTo(x - 37 + k * 10, y + 116); g.stroke(); } g.fillStyle = '#6d4824'; g.fillRect(x - 41, y + 68, 82, 6); g.fillRect(x - 41, y + 114, 82, 6); } }
  return T(c);
}
export function boutiques(nuit) { const [c, g] = cv(1024, 256); g.fillStyle = nuit ? '#000' : '#cbbba1'; g.fillRect(0, 0, 1024, 256); const col = ['#2e6b52', '#7c2f2f', '#24486b', '#8a6a24', '#553a63', '#2f6f78']; for (let i = 0; i < 6; i++) { const x = i * 170.6 + 85; g.fillStyle = nuit ? '#ffdf9e' : '#3b3f42'; g.beginPath(); arch(g, x, 256, 128, 120, 62); g.fill(); if (!nuit) { g.fillStyle = 'rgba(255,225,170,.42)'; g.fillRect(x - 58, 130, 116, 126); g.fillStyle = col[i]; g.fillRect(x - 64, 112, 128, 24); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x - 34, 121, 68, 5); } else { g.fillStyle = '#fff3cf'; g.fillRect(x - 60, 112, 120, 22); } } if (!nuit) { g.fillStyle = '#e4d8c2'; g.fillRect(0, 0, 1024, 26); g.fillStyle = '#a08a66'; g.fillRect(0, 26, 1024, 5); } return T(c, { clampY: true }); }
// Bâtiments à arcades du sud
export function arcadeSud(nuit) { // 7 m sur 9,4 : une grande arche, d'après la photo prise devant la porte 307
  const [c, g] = cv(512, 688), m = 512 / 7, Y = h => 688 - h * m, cx = 256; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; if (!nuit) for (let i = 0; i < 78; i++) rnd(); // la suite des tirages de la ville ne change pas
  const baie = (w, hs, h0 = 0) => { g.beginPath(); g.moveTo(cx - w / 2 * m, Y(h0)); g.lineTo(cx - w / 2 * m, Y(hs)); g.arc(cx, Y(hs), w / 2 * m, Math.PI, 0); g.lineTo(cx + w / 2 * m, Y(h0)); g.closePath(); }, bords = f => { for (const x of [0, 512]) f(x); };
  if (nuit) { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 688); baie(5.2, 4.35); g.fillStyle = '#4a3216'; g.fill(); baie(4.3, 4.35); g.fillStyle = '#2a1d0e'; g.fill(); baie(3.6, 4.25, 3.9); g.fillStyle = '#5b4a30'; g.fill(); bords(x => { for (const [h, l] of [[3.62, 1.9], [3.02, -1.7]]) { const d = g.createRadialGradient(x, Y(h), 2, x, Y(h + l * .4), Math.abs(l) * m * .8); d.addColorStop(0, '#fff0c8'); d.addColorStop(.25, 'rgba(255,196,110,.75)'); d.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(x, Y(h)); g.lineTo(x - 62, Y(h + l)); g.lineTo(x + 62, Y(h + l)); g.closePath(); g.fill(); } }); return T(c, { clampY: true }); }
  g.fillStyle = '#cfc2ab'; g.fillRect(0, 0, 512, 688); for (let j = 0; j < 16; j++) for (let i = -1; i < 7; i++) { const v = r() * 14 - 5; g.fillStyle = `rgb(${214 + v},${202 + v},${180 + v})`; g.fillRect(i * 85.33 + (j % 2) * 42.7 + 1, Y((j + 1) * .6) + 1, 83.3, .6 * m - 2); } g.fillStyle = '#b8a98f'; g.fillRect(0, Y(.45), 512, 688);
  baie(5.24, 4.35); g.fillStyle = '#a6957a'; g.fill(); baie(5.14, 4.35); g.fillStyle = '#ece0ca'; g.fill(); baie(4.42, 4.35); g.fillStyle = '#b9a98d'; g.fill(); { baie(4.3, 4.35); const d = g.createLinearGradient(cx - 157, 0, cx + 157, 0); d.addColorStop(0, '#7f715d'); d.addColorStop(.22, '#a4957c'); d.addColorStop(1, '#cbbca1'); g.fillStyle = d; g.fill(); }
  baie(3.6, 4.25); g.fillStyle = '#c8bba4'; g.fill(); g.save(); baie(3.6, 4.25); g.clip(); g.strokeStyle = 'rgba(120,104,82,.4)'; g.lineWidth = 1.5; for (let h = .6; h < 3.9; h += .6) { g.beginPath(); g.moveTo(120, Y(h)); g.lineTo(392, Y(h)); g.stroke(); } g.fillStyle = '#2b3337'; g.fillRect(cx - 1.55 * m, 0, 3.1 * m, Y(3.9)); { const d = g.createLinearGradient(0, Y(6), 0, Y(3.9)); d.addColorStop(0, 'rgba(150,175,185,.38)'); d.addColorStop(1, 'rgba(60,75,80,.05)'); g.fillStyle = d; g.fillRect(cx - 1.55 * m, 0, 3.1 * m, Y(3.9)); } g.fillStyle = '#8d816c'; for (const x of [-.52, .52]) g.fillRect(cx + x * m - 3, 0, 6, Y(3.9)); g.fillRect(cx - 1.55 * m, Y(5), 3.1 * m, 5); g.fillStyle = '#1b1d1e'; for (let x = -1.5; x < 1.55; x += .15) g.fillRect(cx + x * m, Y(4.78), 2.5, .86 * m); g.fillRect(cx - 1.55 * m, Y(4.8), 3.1 * m, 4); g.fillStyle = '#ddd0b8'; g.fillRect(cx - 1.8 * m, Y(3.95), 3.6 * m, 7); g.restore();
  g.fillStyle = '#a6957a'; g.fillRect(cx - 31, Y(8.12), 62, 74); g.fillStyle = '#efe4d0'; g.fillRect(cx - 28, Y(8.08), 56, 68); g.fillStyle = '#cdbfa6'; g.beginPath(); g.moveTo(cx - 19, Y(7.96)); g.lineTo(cx + 19, Y(7.96)); g.lineTo(cx + 19, Y(7.42)); g.lineTo(cx, Y(7.24)); g.lineTo(cx - 19, Y(7.42)); g.closePath(); g.fill(); // clé de voûte
  bords(x => { g.fillStyle = '#a6957a'; g.beginPath(); g.arc(x, Y(6.3), 33, 0, 7); g.fill(); g.fillStyle = '#efe4d0'; g.beginPath(); g.arc(x, Y(6.3), 30, 0, 7); g.fill(); g.fillStyle = '#4b4338'; g.beginPath(); g.arc(x, Y(6.3), 21, 0, 7); g.fill(); g.fillStyle = '#e8dcc6'; for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, d = i ? 12.5 : 0; g.beginPath(); g.arc(x + Math.cos(a) * d, Y(6.3) + Math.sin(a) * d, 4.4, 0, 7); g.fill(); } g.fillStyle = '#6f6656'; g.fillRect(x - 12, Y(3.58), 24, 38); g.fillStyle = '#c9b88f'; g.fillRect(x - 9, Y(3.52), 18, 28); }); // rosace et applique sur chaque trumeau
  g.fillStyle = '#efe5d3'; g.fillRect(0, Y(9.02), 512, 21); g.fillStyle = 'rgba(70,52,34,.5)'; g.fillRect(0, Y(8.73), 512, 4); g.fillStyle = '#9c5f45'; g.fillRect(0, 0, 512, Y(9.02)); for (let x = 0; x < 512; x += 16) { g.fillStyle = '#b87a5c'; g.fillRect(x, 0, 8, Y(9.02)); } g.fillStyle = 'rgba(40,20,12,.45)'; g.fillRect(0, Y(9.05), 512, 4); return T(c, { clampY: true }); }
export function pierre(nuit) { // petites mosquées ottomanes : moellons, fenêtre en arc
  const [c, g] = cv(512, 512); g.fillStyle = nuit ? '#000' : '#cfcac2'; g.fillRect(0, 0, 512, 512);
  if (!nuit) { for (let j = 0; j < 12; j++) for (let i = -1; i < 7; i++) { const w = 86, v = 185 + rnd() * 60; g.fillStyle = `rgb(${v},${v * .97},${v * .92})`; g.fillRect(i * w + (j % 2) * 43 + 2, j * 43 + 2, w - 4, 39); } g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 34); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 34, 512, 6); claveaux(g, 256, 172, 250, 150, 34, '#ffffff', '#9a948a', 13); g.fillStyle = '#ffffff'; g.fillRect(140, 250, 30, 176); g.fillRect(342, 250, 30, 176); g.fillRect(130, 420, 252, 22); }
  g.save(); g.beginPath(); arch(g, 256, 420, 168, 250, 150); g.clip(); g.fillStyle = nuit ? '#ffcb77' : '#3a332a'; g.fillRect(0, 0, 512, 512); g.strokeStyle = nuit ? '#3a2208' : '#8b6a3a'; g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(178 + i * 31, 140); g.lineTo(178 + i * 31, 430); g.moveTo(160, 180 + i * 46); g.lineTo(350, 180 + i * 46); g.stroke(); } g.restore(); return T(c, { clampY: true });
}
export function grille() { const [c, g] = cv(256, 128); g.clearRect(0, 0, 256, 128); g.strokeStyle = '#4d4632'; g.lineWidth = 7; for (let i = 0; i < 17; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 128); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(0, 8); g.lineTo(256, 8); g.moveTo(0, 120); g.lineTo(256, 120); g.stroke(); g.strokeStyle = '#b08b45'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { star8(g, 32 + i * 64, 64, 28); g.stroke(); } return T(c, { clampY: true }); }
// Grille de la Chambre du Prophète, face sud (dorée) et autres faces (vertes)
export function grilleDoree() {
  const W = 2048, H = 560, [c, g] = cv(W, H); g.fillStyle = '#1d3a2c'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c99b45'; g.fillRect(0, 0, W, 58); g.fillStyle = '#184d38'; g.fillRect(0, 12, W, 34); for (let i = 0; i < 64; i++) { star8(g, i * 32 + 16, 29, 12); g.fillStyle = '#e4c273'; g.fill(); }
  const n = 3, w = W / n; for (let i = 0; i < n; i++) { const x0 = i * w; g.fillStyle = '#d3a650'; g.fillRect(x0 + 26, 70, w - 52, H - 100); g.fillStyle = '#5d4212'; g.fillRect(x0 + 40, 84, w - 80, H - 128); g.strokeStyle = '#e8c578'; g.lineWidth = 7; const q = 42; for (let a = 0; a < 15; a++) for (let b = 0; b < 11; b++) { star8(g, x0 + 62 + a * q, 106 + b * q, 23); if (x0 + 62 + a * q < x0 + w - 50) g.stroke(); } g.fillStyle = '#f4eee0'; for (const x of [x0, x0 + w - 26]) { g.fillRect(x, 58, 26, H); g.fillStyle = '#c99b45'; g.fillRect(x, 80, 26, 20); g.fillRect(x, H - 60, 26, 20); g.fillStyle = '#f4eee0'; } }
  // les trois ouvertures rondes, sur le panneau central : la plus grande à l'ouest
  const rond = (x, y, r) => { g.fillStyle = '#f0d492'; g.beginPath(); g.arc(x, y, r + 22, 0, 7); g.fill(); g.fillStyle = '#a67a2c'; g.beginPath(); g.arc(x, y, r + 12, 0, 7); g.fill(); g.fillStyle = '#f0d492'; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); g.fillStyle = '#0e130f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  rond(w + 170, 300, 44); rond(w + 390, 312, 30); rond(w + 545, 312, 30); return T(c, { clampX: true, clampY: true });
}
export function grilleVerte() { const [c, g] = cv(512, 512); g.fillStyle = '#12382a'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#2f8a63'; g.lineWidth = 8; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { star8(g, i * 64, j * 64, 32); g.stroke(); } g.fillStyle = '#c99b45'; g.fillRect(0, 0, 512, 26); g.fillRect(0, 486, 512, 26); g.fillStyle = '#1b5a42'; g.fillRect(0, 0, 22, 512); g.fillRect(490, 0, 22, 512); return T(c); }
export function qibla() { // mur de la qibla, intérieur
  const [c, g] = cv(1024, 512); g.fillStyle = '#efe5cf'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#1c5a48'; g.fillRect(0, 60, 1024, 70); g.fillStyle = '#c99b45'; g.fillRect(0, 54, 1024, 7); g.fillRect(0, 129, 1024, 7); g.strokeStyle = '#e6c578'; g.lineWidth = 5; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(20 + i * 40, 98, 15, Math.PI, .2); g.lineTo(44 + i * 40, 112); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = i * 170.6 + 85; g.fillStyle = '#23698a'; g.fillRect(x - 74, 168, 148, 250); g.strokeStyle = '#c99b45'; g.lineWidth = 6; g.strokeRect(x - 74, 168, 148, 250); for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) { star8(g, x - 46 + a * 46, 194 + b * 49, 21); g.fillStyle = (a + b) % 2 ? '#e9dcc0' : '#7fb0a0'; g.fill(); star8(g, x - 46 + a * 46, 194 + b * 49, 11); g.fillStyle = '#c99b45'; g.fill(); } }
  g.fillStyle = '#d8ccb4'; g.fillRect(0, 440, 1024, 72); return T(c, { clampY: true });
}
export function mihrab() { const [c, g] = cv(512, 768); g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 512, 768); g.strokeStyle = '#c99b45'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 760); g.fillStyle = '#1c5a48'; g.fillRect(34, 34, 444, 70); g.fillStyle = '#e6c578'; for (let i = 0; i < 13; i++) { star8(g, 56 + i * 33, 69, 14); g.fill(); } claveaux(g, 256, 272, 360, 220, 52, '#f6efdf', '#8a3f33', 17); const r = g.createLinearGradient(120, 0, 392, 0); r.addColorStop(0, '#2b4c43'); r.addColorStop(.5, '#d6c49b'); r.addColorStop(1, '#2b4c43'); g.fillStyle = r; g.beginPath(); arch(g, 256, 768, 268, 360, 220); g.fill(); g.strokeStyle = 'rgba(138,63,51,.8)'; g.lineWidth = 6; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(146 + i * 37, 768); g.lineTo(146 + i * 37, 380); g.stroke(); } g.fillStyle = '#c99b45'; g.fillRect(60, 340, 60, 24); g.fillRect(392, 340, 60, 24); g.fillStyle = '#f4eee0'; g.fillRect(72, 364, 36, 404); g.fillRect(404, 364, 36, 404); return T(c, { clampX: true, clampY: true }); }
export function coupoleDehors() { // céramique : étoiles bleu-vert et or sur fond crème
  const N = 1024, [c, g] = cv(N, N), m = N / 2; g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, N, N); const R = [492, 420, 346, 272, 200, 132];
  R.forEach((r, k) => { const n = [32, 32, 24, 24, 16, 12][k], e = r * Math.PI / n * .92; g.strokeStyle = '#2d6f78'; g.lineWidth = 5; g.beginPath(); g.arc(m, m, r + e * .98, 0, 7); g.stroke(); g.strokeStyle = '#b98d3f'; g.lineWidth = 3; g.beginPath(); g.arc(m, m, r + e * .86, 0, 7); g.stroke(); for (let i = 0; i < n; i++) { const a = (i + (k % 2) / 2) * 2 * Math.PI / n, x = m + Math.cos(a) * r, y = m + Math.sin(a) * r; for (const [q, f] of [[e, '#2d6f78'], [e * .84, '#f0e8d6'], [e * .6, i % 2 ? '#b98d3f' : '#3f8f8f'], [e * .36, '#f0e8d6']]) { star8(g, x, y, q); g.fillStyle = f; g.fill(); } } });
  for (let i = 0; i < 16; i++) { g.strokeStyle = 'rgba(120,96,54,.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(i * Math.PI / 8) * m, m + Math.sin(i * Math.PI / 8) * m); g.stroke(); } for (const [r, f] of [[92, '#2d6f78'], [80, '#e6dcc6'], [62, '#c99b45']]) { star8(g, m, m, r); g.fillStyle = f; g.fill(); } return T(c, { clampX: true, clampY: true });
}
export function coupoleDedans() { // bois de cèdre sculpté et feuille d'or
  const N = 1024, [c, g] = cv(N, N), m = N / 2, d = g.createRadialGradient(m, m, 20, m, m, m); d.addColorStop(0, '#f8e7b8'); d.addColorStop(.6, '#c08d45'); d.addColorStop(1, '#8a5a28'); g.fillStyle = d; g.fillRect(0, 0, N, N);
  for (const [R, n, q, L_] of [[470, 32, 40, ['#5f3617', '#e8c98a', '#7a4a22']], [386, 28, 40, ['#5f3617', '#2f7a72', '#e8c98a']], [302, 24, 38, ['#5f3617', '#e8c98a', '#8d2f26']], [222, 20, 34, ['#5f3617', '#2f7a72', '#e8c98a']], [148, 16, 28, ['#5f3617', '#f3dca4', '#7a4a22']]]) { g.strokeStyle = 'rgba(80,44,16,.7)'; g.lineWidth = 5; g.beginPath(); g.arc(m, m, R + q, 0, 7); g.stroke(); for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, x = m + Math.cos(a) * R, y = m + Math.sin(a) * R; [q, q * .8, q * .5].forEach((r, k) => { star8(g, x, y, r); g.fillStyle = L_[k]; g.fill(); }); } }
  for (const [r, f] of [[104, '#5f3617'], [92, '#e8c98a'], [64, '#2f7a72'], [48, '#f8e7b8']]) { star8(g, m, m, r); g.fillStyle = f; g.fill(); } return T(c, { clampX: true, clampY: true });
}
export function palme() { const [c, g] = cv(256, 128); g.clearRect(0, 0, 256, 128); g.strokeStyle = '#6d7f3c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.quadraticCurveTo(120, 44, 252, 78); g.stroke(); for (let i = 0; i < 40; i++) { const t = i / 40, x = 8 + t * 240, y = 64 - 38 * t * (1 - t) * 1.2 + 14 * t * t, l = 52 * Math.sin(Math.PI * (.14 + t * .82)); g.strokeStyle = i % 2 ? '#4f6d2f' : '#64833c'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24, y - l); g.moveTo(x, y); g.lineTo(x + 24, y + l); g.stroke(); } return T(c, { clampX: true, clampY: true }); }
export function halo() { const [c, g] = cv(64, 64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,248,225,1)'); r.addColorStop(.18, 'rgba(255,236,190,.75)'); r.addColorStop(.5, 'rgba(255,220,160,.18)'); r.addColorStop(1, 'rgba(255,210,150,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return T(c, { clampX: true, clampY: true }); }
export function ombre() { const [c, g] = cv(64, 64), r = g.createRadialGradient(32, 32, 4, 32, 32, 30); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return T(c, { clampX: true, clampY: true }); }
export function fleche() { const [c, g] = cv(64, 128); g.clearRect(0, 0, 64, 128); g.fillStyle = 'rgba(38,190,130,.55)'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#eafff5'; g.beginPath(); g.moveTo(8, 84); g.lineTo(32, 48); g.lineTo(56, 84); g.lineTo(56, 104); g.lineTo(32, 68); g.lineTo(8, 104); g.fill(); return T(c, { clampX: true }); }

// Planches de plaques : une image pour toutes les plaques
export function plaques(items, cols, cw, ch, draw) {
  const rows = Math.ceil(items.length / cols), [c, g] = cv(cols * cw, rows * ch); items.forEach((it, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); draw(g, it, cw, ch); g.restore(); });
  const t = T(c, { clampX: true, clampY: true });
  return { t, uv: i => { const x = i % cols, y = Math.floor(i / cols), e = .5; return [(x * cw + e) / c.width, 1 - ((y + 1) * ch - e) / c.height, ((x + 1) * cw - e) / c.width, 1 - (y * ch + e) / c.height]; } };
}

// Dégradé sombre pour le pied des murs
export function degrade() { const [c, g] = cv(4, 64), d = g.createLinearGradient(0, 64, 0, 0); d.addColorStop(0, 'rgba(255,255,255,.95)'); d.addColorStop(.35, 'rgba(255,255,255,.4)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 4, 64); return T(c, { clampY: true }); }
// Tour de verre : une travée de 16 m sur 14 m, quatre étages
export function verre(nuit) {
  const [c, g] = cv(512, 512); g.fillStyle = nuit ? '#000' : '#8fa3ad'; g.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const x = i * 64, y = j * 128; if (nuit) { if (rnd() > .55) { g.fillStyle = ['#ffce86', '#ffe0ac', '#f7b766', '#dfeaf2'][rnd() * 4 | 0]; g.globalAlpha = .25 + rnd() * .55; g.fillRect(x + 4, y + 30, 56, 88); g.globalAlpha = 1; } continue; } const v = rnd() * 34; g.fillStyle = `rgb(${84 + v},${112 + v},${130 + v})`; g.fillRect(x + 3, y + 26, 58, 96); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, y + 32, 14, 84); g.fillStyle = '#d6cfc0'; g.fillRect(x, y, 64, 20); }
  if (!nuit) { g.fillStyle = '#c9c1b0'; for (let i = 0; i <= 8; i++) g.fillRect(i * 64 - 2, 0, 4, 512); } return T(c);
}
// Terre du Baqî' : sable ocre, petites pierres sombres
export function terre() { const N = 1024, [c, g] = cv(N, N); g.fillStyle = '#ab8d68'; g.fillRect(0, 0, N, N); for (let i = 0; i < 70; i++) { const r = 60 + rnd() * 160, x = rnd() * N, y = rnd() * N, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rnd() > .5 ? 'rgba(134,104,70,.32)' : 'rgba(206,180,142,.32)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } grain(g, N, N, 26000, .16, '86,62,38', '232,208,170'); for (let i = 0; i < 620; i++) { const x = rnd() * N, y = rnd() * N, w = 2 + rnd() * 6; g.fillStyle = 'rgba(60,44,28,.28)'; g.beginPath(); g.ellipse(x + 1.6, y + 1.8, w, w * .7, 0, 0, 7); g.fill(); g.fillStyle = ['#6b5a48', '#7f6d58', '#978369', '#5c5046'][rnd() * 4 | 0]; g.beginPath(); g.ellipse(x, y, w, w * .7, rnd() * 3, 0, 7); g.fill(); } return T(c); }
// Pierre sombre taillée, pour les murets
export function moellon() { const [c, g] = cv(256, 256); g.fillStyle = '#5a5048'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 6; i++) { const v = rnd() * 30, x = i * 48 + (j % 2) * 24; g.fillStyle = `rgb(${104 + v},${94 + v},${84 + v})`; g.beginPath(); g.roundRect(x + 2, j * 32 + 2, 44, 28, 6); g.fill(); } grain(g, 256, 256, 900, .16); return T(c); }
// Mur ouest du Baqî' : deux arcades grillagées sur 9,2 m
export function arcadesBaqi() { const [c, g] = cv(1024, 560); g.fillStyle = '#d8cdb9'; g.fillRect(0, 0, 1024, 560); for (let j = 0; j < 14; j++) for (let i = 0; i < 12; i++) { const v = rnd() * 14; g.fillStyle = `rgb(${208 + v},${196 + v},${176 + v})`; g.fillRect(i * 88 + (j % 2) * 44 - 44 + 1, j * 40 + 1, 86, 38); } for (const x of [256, 768]) { claveaux(g, x, 372, 250, 108, 34, '#e9e0cf', '#9b8f7d', 17); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); arch(g, x, 560, 364, 250, 108); g.fill(); g.restore(); g.save(); g.beginPath(); arch(g, x, 560, 364, 250, 108); g.clip(); g.strokeStyle = '#57615a'; g.lineWidth = 7; for (let k = -7; k <= 7; k++) { g.beginPath(); g.moveTo(x + k * 27, 90); g.lineTo(x + k * 27, 560); g.stroke(); } g.lineWidth = 11; for (const y of [255, 400, 545]) { g.beginPath(); g.moveTo(x - 200, y); g.lineTo(x + 200, y); g.stroke(); } g.lineWidth = 6; for (let k = -3; k <= 3; k++) { star8(g, x + k * 54, 328, 25); g.stroke(); } g.restore(); } return T(c, { clampY: true }); }
