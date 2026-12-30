// La maquette : caméra, ouverture des tours, étages montrés, trajet joué par le visiteur, étiquettes.
import { THREE, Lot, V, hex, cv, T as texture, etoile8, reflets } from './base.js';
import { visiteur } from './visiteur.js';
import { NIVEAUX, HAUT, FAIRMONT, ESCALATORS, parId } from './donnees.js';
import { dehors } from './decor.js';
import { dedans } from './dedans.js';

const borne = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, lisse = (a, b, x) => { const t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, ecart = a => Math.atan2(Math.sin(a), Math.cos(a));
const TAILLE = 5.4; // le visiteur est agrandi, comme un pion sur une maquette
const reel = id => FAIRMONT[id] || id;

export function creerMaquette(toile, calque, { mobile = false, densite = 0 } = {}) {
  const R = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true; R.info.autoReset = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 2, 9000); scene.environment = reflets(R); scene.environmentIntensity = .42; let dens = densite || Math.min(devicePixelRatio || 1, 2);
  const sol = new THREE.DirectionalLight('#ffe6c0', 2.35); sol.position.set(-420, 720, -140); sol.target.position.set(-66, 60, 400); sol.castShadow = true; sol.shadow.mapSize.set(mobile ? 1536 : 2048, mobile ? 1536 : 2048); Object.assign(sol.shadow.camera, { left: -330, right: 330, top: 420, bottom: -330, near: 100, far: 1700 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = 1.2; scene.add(sol, sol.target, new THREE.HemisphereLight('#cfe6dc', '#8a7452', .95)); const contre = new THREE.DirectionalLight('#9fd9ff', .7); contre.position.set(500, 260, 500); scene.add(contre);
  // fond : vert profond du site, un peu plus clair à l'horizon, et une étoile à huit branches sous la maquette
  { const g = new THREE.SphereGeometry(4200, 32, 24), c = [], p = g.attributes.position, a = new THREE.Color('#0a2c22'), b = new THREE.Color('#17553f'), d = new THREE.Color('#0d382b'), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 4200; k.copy(b).lerp(y > 0 ? a : d, Math.pow(Math.min(1, Math.abs(y) * 1.7), .7)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false })); m.renderOrder = -10; m.frustumCulled = false; scene.add(m); }
  const etoile = (() => { const [c, g] = cv(1024, 1024); g.strokeStyle = '#8fe0bf'; for (const [r, w, k] of [[500, 3, .54], [430, 2, .54], [330, 2, .6], [240, 2, .54]]) { etoile8(g, 512, 512, r, k); g.lineWidth = w; g.stroke(); } for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(512 + Math.cos(a) * 180, 512 + Math.sin(a) * 180); g.lineTo(512 + Math.cos(a) * 500, 512 + Math.sin(a) * 500); g.lineWidth = 1; g.stroke(); } const m = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, opacity: .1, depthWrite: false })); m.position.set(-66, -110, 400); m.renderOrder = -5; scene.add(m); return m; })();

  const plan = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e4); const D = dehors(plan), I = dedans(); scene.add(D.g, I.racine); D.heure(); I.tours.horloge.g.userData.heure();
  // nappe de lumière qui suit la coupe
  const nappe = (() => { const [c, g] = cv(256, 256), d = g.createRadialGradient(128, 128, 10, 128, 128, 126); d.addColorStop(0, 'rgba(90,240,180,.55)'); d.addColorStop(.7, 'rgba(90,240,180,.22)'); d.addColorStop(1, 'rgba(90,240,180,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(640, 640).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.position.set(-66, 0, 405); m.visible = false; m.renderOrder = 8; scene.add(m); return m; })();

  // ——— Hauteurs : tours fermées ou étages écartés ———
  let ouv = 0, ouvB = 0, e = 0, sch = 0, schB = 0; // sch : vue des escalators, étages rapprochés et rampes agrandies
  const H = id => { const n = parId[reel(id)]; return mix(n.zf, n.zo, e) - (n.n >= 9 ? 52 * lisse(0, 1, sch) : 0); }, baseCh = t => t === 'qibla' || t === 'maqam' ? mix(51, 192, e) : mix(80, HAUT, e), hautCh = t => baseCh(t) + I.tours[t].h;
  function placer() {
    for (const id in I.niv) I.niv[id].g.position.y = H(id); for (const t in I.tours) I.tours[t].g.position.y = baseCh(t);
    for (const k in I.asc) { const a = I.asc[k], h = a.arrets.map(H), t = k.slice(0, -1); a.lo = Math.min(...h); a.hi = a.haut ? hautCh(t) - 3 : Math.max(...h) + 12; for (const m of [a.vg, a.mo]) { m.position.y = a.lo; m.scale.y = Math.max(.1, a.hi - a.lo); } }
    for (const id in I.paliers) I.paliers[id].position.y = H(id); const K = 1 + 1.2 * lisse(0, 1, sch); for (const s of I.esc) { const a = H(s.de), b = H(s.a), cx = s.monte ? -104 : -70, cy = s.monte ? -322 : -403; s.g.position.set(cx * (1 - K), a, -cy * (1 - K)); s.g.scale.set(K, Math.max(.1, b - a), K); const large = sch > .25; s.g.children.forEach(q => { q.visible = (q === s.gros) === large; }); }
  }
  function ouvrir(v, net) { ouvB = v ? 1 : 0; if (net) { ouv = ouvB; majOuverture(); } }
  function majOuverture() {
    const c = lisse(0, .56, ouv), h = mix(615, -20, c); plan.constant = ouv <= 0 ? 1e4 : h; D.g.visible = ouv < .57; I.racine.visible = ouv > .015; nappe.visible = ouv > .01 && ouv < .56; nappe.position.y = h; nappe.material.opacity = Math.sin(Math.PI * borne(ouv / .56, 0, 1)) * .9; e = lisse(.34, 1, ouv); R.shadowMap.needsUpdate = true; etoile.material.opacity = .05 * lisse(.4, 1, ouv); placer();
  }

  // ——— Ce que l'on montre ———
  const vue = { niv: {}, asc: {}, tours: {}, esc: null };
  function montrer({ pleins = [], vides = [], gaines = {}, tours = {}, esc = [], paliers = false }) { schB = paliers ? 1 : 0; for (const id in I.paliers) I.paliers[id].visible = paliers; vue.niv = {}; for (const i of vides) vue.niv[reel(i)] = 1; for (const i of pleins) vue.niv[reel(i)] = 2; vue.asc = gaines; vue.tours = tours; vue.esc = new Set(esc); }
  function majVue(dt) {
    const k = 1 - Math.exp(-dt * 7); for (const id in I.niv) { const N = I.niv[id], v = vue.niv[id] || 0; N.leve += ((v === 2 ? 1 : 0) - N.leve) * (1 - Math.exp(-dt * (v === 2 ? 5.5 : 14))); if (N.leve > .995) N.leve = 1; if (N.leve !== N.avant) { N.avant = N.leve; R.shadowMap.needsUpdate = true; } N.g.visible = v > 0 || N.leve > .05; N.plein.visible = v === 2 || N.leve > .05; N.vide.visible = v === 1; N.cont.scale.y = Math.max(.001, N.leve * (1 + .28 * Math.sin(N.leve * Math.PI))); }
    for (const c in I.asc) { const a = I.asc[c], f = vue.asc[c] ?? 0; a.f = mix(a.f ?? 0, f, k); a.g.visible = a.f > .02; a.mats[0].opacity = .26 * a.f; a.mats[1].opacity = borne(a.f * 1.1, 0, 1); a.mats[2].opacity = .26 * a.f; a.mats[3].opacity = a.f; }
    for (const t in I.tours) { const o = I.tours[t], f = vue.tours[t] ?? 0; o.f = mix(o.f ?? 0, f, k); o.g.visible = o.f > .03; o.m.opacity = o.f; o.mb.opacity = borne(o.f * 1.3, 0, 1); o.m.depthWrite = o.mb.depthWrite = o.f > .8; }
    for (const s of I.esc) s.g.visible = !!vue.esc?.has(s.de + s.a);
  }

  // ——— Le visiteur et son chemin ———
  let moi = null, sexe = ''; function habiller(g) { if (g === sexe) return; sexe = g; if (moi) { scene.remove(moi.g); moi.libere(); } moi = visiteur(g); moi.g.scale.multiplyScalar(TAILLE); moi.g.visible = false; scene.add(moi.g); }
  habiller('h');
  const halo = (() => { const m = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.6, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3ccf98', transparent: true, depthWrite: false })); m.renderOrder = 6; m.visible = false; scene.add(m); return m; })();
  const fleche = (() => { const o = new Lot(); o.tour(0, 0, 4, [[.02, 0], [1.9, 3.1], [1.9, 3.7], [.02, 3.7]], hex('#3ccf98'), 0, false); const m = new THREE.Mesh(o.geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.visible = false; scene.add(m); return m; })();
  const but = (() => { const g = new THREE.Group(), o = new Lot(); o.tour(0, 0, 20, [[.05, 0], [3.1, 7], [3.6, 9], [3.2, 11.2], [1.8, 12.7], [0, 13.2]], hex('#e8c572')); g.add(new THREE.Mesh(o.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .55, roughness: .3, emissive: '#c98a1c', emissiveIntensity: .45 }))); g.visible = false; scene.add(g); return g; })();
  const tF = (() => { const [c, g] = cv(64, 64); g.fillStyle = '#1fb27d'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#eafff5'; g.beginPath(); g.moveTo(8, 46); g.lineTo(32, 18); g.lineTo(56, 46); g.lineTo(56, 58); g.lineTo(32, 32); g.lineTo(8, 58); g.closePath(); g.fill(); return texture(c); })(), mF = new THREE.MeshBasicMaterial({ map: tF, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }); let ruban = null;
  function tracer(P, w = 1.9) { // P : points [x, y, h] ; ruban de flèches
    if (ruban) { scene.remove(ruban); ruban.geometry.dispose(); ruban = null; } if (!P || P.length < 2) return; const o = new Lot(), pasF = w * 2.42; let s = 0; const n = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; if (i && i < P.length - 1) { const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, d1 = [-(p[1] - a[1]) / l1, (p[0] - a[0]) / l1], c = Math.max(.5, d[0] * d1[0] + d[1] * d1[1]); return [d[0] / c, d[1] / c]; } return d; });
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (l < .4) continue; o.quad(V(a[0] - n[i - 1][0] * w, a[1] - n[i - 1][1] * w, a[2]), V(a[0] + n[i - 1][0] * w, a[1] + n[i - 1][1] * w, a[2]), V(b[0] + n[i][0] * w, b[1] + n[i][1] * w, b[2]), V(b[0] - n[i][0] * w, b[1] - n[i][1] * w, b[2]), [0, s / pasF, 1, (s + l) / pasF]); s += l; }
    ruban = new THREE.Mesh(o.geo(), mF); ruban.renderOrder = 3; ruban.frustumCulled = false; scene.add(ruban);
  }

  // ——— Caméra ———
  const W = { w: 1, h: 1, haut: 0, bas: 0, g: 0, d: 0 }, C = { x: -66, y: 200, z: 400, d: 1500, az: .5, el: .3 }, B = { ...C }; let libre = 0, derive = 0, repos = 9;
  const base = (az, el) => { const f = [-Math.sin(az) * Math.cos(el), -Math.sin(el), Math.cos(az) * Math.cos(el)], r = [-Math.cos(az), 0, -Math.sin(az)], u = [-Math.sin(az) * Math.sin(el), Math.cos(el), Math.cos(az) * Math.sin(el)]; return { f, r, u }; }; // vers l'avant, à droite, en haut
  function cadrer(P, az, el, { marge = 1.08, min = 60 } = {}) { // P : points [x, y, h] à faire tenir dans la partie libre de l'écran
    const { f, r, u } = base(az, el), tv = Math.tan(cam.fov * Math.PI / 360), libreH = Math.max(120, W.h - W.haut - W.bas), th = tv * (W.w - W.g - W.d) / W.h / marge * .95, tV = tv * libreH / W.h / marge, dot = (a, p) => a[0] * p[0] + a[1] * p[2] + a[2] * -p[1]; let a1 = -1e9, a2 = 1e9, b1 = -1e9, b2 = 1e9, mf = 0;
    for (const p of P) { const x = dot(r, p), y = dot(u, p), z = dot(f, p); a1 = Math.max(a1, x - th * z); a2 = Math.min(a2, x + th * z); b1 = Math.max(b1, y - tV * z); b2 = Math.min(b2, y + tV * z); mf += z / P.length; }
    const D_ = Math.max((a1 - a2) / (2 * th), (b1 - b2) / (2 * tV)), sx = (a1 + a2) / 2, sy = (b1 + b2) / 2, d = Math.max(min, D_ + mf); // la cible est ramenée au milieu des points
    return { x: r[0] * sx + u[0] * sy + f[0] * mf, y: r[1] * sx + u[1] * sy + f[1] * mf, z: r[2] * sx + u[2] * sy + f[2] * mf, d, az, el };
  }
  function viser(b, net) { Object.assign(B, b); libre = 0; derive = 0; if (net) Object.assign(C, B, { az: B.az }); }
  function majCam(dt) {
    const k = 1 - Math.exp(-dt * (libre ? 11 : 3.1)); for (const q of ['x', 'y', 'z', 'el']) C[q] = mix(C[q], B[q], k); C.d = Math.exp(mix(Math.log(C.d), Math.log(B.d), k)); C.az += ecart(B.az - C.az) * k; repos += dt; const o = libre ? 0 : Math.sin(derive += dt * .22) * .07, az = C.az + o, { f } = base(az, C.el);
    cam.position.set(C.x - f[0] * C.d, C.y - f[1] * C.d, C.z - f[2] * C.d); cam.lookAt(C.x, C.y, C.z); cam.near = Math.max(1, C.d * .04); cam.far = C.d + 9000; cam.setViewOffset(W.w, W.h, (W.d - W.g) / 2, (W.bas - W.haut) / 2, W.w, W.h); cam.updateMatrixWorld();
  }
  // gestes : un doigt tourne, deux doigts zooment et déplacent
  const doigts = new Map(); let pince = 0, touche = null, surTape = null, surGeste = null;
  toile.addEventListener('pointerdown', ev => { toile.setPointerCapture?.(ev.pointerId); doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); pince = 0; touche = doigts.size === 1 ? { x: ev.clientX, y: ev.clientY, t: performance.now() } : null; });
  toile.addEventListener('pointermove', ev => { const a = doigts.get(ev.pointerId); if (!a) return; const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; if (touche && Math.hypot(ev.clientX - touche.x, ev.clientY - touche.y) < 8) return; touche = null; if (!libre) { libre = 1; Object.assign(B, C); surGeste?.(); } a[0] = ev.clientX; a[1] = ev.clientY;
    if (doigts.size === 1 && !ev.shiftKey && ev.buttons !== 2) { B.az += dx * .0055; B.el = borne(B.el + dy * .0045, .04, 1.45); }
    else { const [p, q] = [...doigts.values()], { r, u } = base(C.az, C.el), k = C.d * Math.tan(cam.fov * Math.PI / 360) * 2 / W.h / (q ? 2 : 1); for (const [i, c] of [['x', 0], ['y', 1], ['z', 2]]) B[i] += (-r[c] * dx + u[c] * dy) * k; B.x = borne(B.x, -300, 170); B.z = borne(B.z, 120, 560); B.y = borne(B.y, -80, 520); if (q) { const l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pince) B.d = borne(B.d * pince / l, 60, 2600); pince = l; } } });
  const lever = ev => { if (touche && doigts.size === 1 && performance.now() - touche.t < 450) taper(ev.clientX, ev.clientY); doigts.delete(ev.pointerId); pince = 0; touche = null; }; toile.addEventListener('pointerup', lever); toile.addEventListener('pointercancel', ev => { doigts.delete(ev.pointerId); touche = null; });
  toile.addEventListener('wheel', ev => { ev.preventDefault(); if (!libre) { libre = 1; Object.assign(B, C); surGeste?.(); } B.d = borne(B.d * Math.exp(ev.deltaY * .0012), 60, 2600); }, { passive: false }); toile.addEventListener('contextmenu', ev => ev.preventDefault());
  const rayon = new THREE.Raycaster(), souris = new THREE.Vector2(); function taper(x, y) { if (!surTape) return; const b = toile.getBoundingClientRect(); souris.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); rayon.setFromCamera(souris, cam); if (ouv < .5) { surTape({ dehors: rayon.intersectObject(D.g, true).length > 0 }); return; } const l = []; for (const id in I.niv) { const N = I.niv[id]; if (N.g.visible) l.push(N.plein.visible ? N.dalle : N.vide.children[0]); } for (const t in I.tours) if (I.tours[t].g.visible) { I.tours[t].A.userData.tour = t; l.push(I.tours[t].A); } const h = rayon.intersectObjects(l, false)[0]; surTape(h ? h.object.userData : {}); }

  // ——— Étiquettes : posées sur la maquette, rangées pour ne pas se couvrir ———
  let ET = []; const tmp = new THREE.Vector3();
  const etiqueter = l => { const avant = new Map(ET.map(x => [x.id, x])); ET = l.map(x => { const o = avant.get(x.id); avant.delete(x.id); if (o && o.el !== x.el) o.el.remove(); if (x.el.parentNode !== calque) calque.append(x.el); return { ...x, o: o?.o ?? 0, vx: o?.vx, vy: o?.vy, l: 0 }; }); for (const x of avant.values()) x.el.remove(); };
  const tmpOk = x => x.z < 1 && x.sy > W.haut - 60 && x.sy < W.h - W.bas + 60; // un étage un peu hors de la vue garde son nom
  function majEtiquettes(dt) {
    const pr = [], bord = 10, col = []; for (const x of ET) { const [a, b, n, dh = 0] = typeof x.p === 'function' ? x.p() : x.p, h = typeof n === 'number' ? n : H(n) + dh; tmp.set(a, h, -b).project(cam); x.sx = (tmp.x + 1) / 2 * W.w; x.sy = (1 - tmp.y) / 2 * W.h; x.z = tmp.z; x.ok = tmp.z < 1 && x.sy > W.haut - 6 && x.sy < W.h - W.bas + 6 && (x.colonne || x.sx > -10 && x.sx < W.w + 10); if (!x.l) { x.l = x.el.offsetWidth; x.ht = x.el.offsetHeight; } pr.push(x); }
    pr.sort((a, b) => (b.prio || 0) - (a.prio || 0)); const mis = W.coin ? [W.coin] : [];
    { const hautL = W.haut - 2, basL = W.h - W.bas + 2, pas_ = 34; for (const x of pr) if (x.colonne) { x.yc = null; if (tmpOk(x) && (col.length + 1) * pas_ - 4 <= basL - hautL) col.push(x); } col.sort((a, b) => a.sy - b.sy); let y = hautL; for (const x of col) { x.yc = Math.max(y, borne(x.sy - x.ht / 2, hautL, basL - x.ht)); y = x.yc + pas_; } y = basL; for (let i = col.length - 1; i >= 0; i--) { const x = col[i]; x.yc = Math.min(x.yc, y - x.ht); y = x.yc - (pas_ - x.ht); } }
    for (const x of pr) { let vis = x.colonne ? x.yc != null : x.ok, X_ = x.colonne ? bord : borne(x.sx - x.l / 2, bord, W.w - x.l - Math.max(bord, W.d)), Y_ = x.colonne ? x.yc ?? x.sy : x.sy - x.ht - 8; if (vis && x.colonne) mis.push({ x: X_, y: Y_, l: x.l, h: x.ht, sy: x.sy }); else if (vis) { const gene = () => Y_ < W.haut - 4 ? x : mis.find(m => X_ < m.x + m.l + 4 && X_ + x.l + 4 > m.x && Y_ < m.y + m.h + 3 && Y_ + x.ht + 3 > m.y); let g = gene(); if (g) { const x0 = X_, y0 = Y_; for (const [a, b] of [[x0, x.sy + 6], [borne(x.sx + 16, bord, W.w - x.l - Math.max(bord, W.d)), x.sy - x.ht / 2], [borne(x.sx - x.l - 16, bord, 1e4), x.sy - x.ht / 2], [x0, y0 - x.ht - 4], [x0, x.sy + x.ht + 10]]) { X_ = a; Y_ = b; g = gene(); if (!g) break; } } if (g || Y_ < W.haut - 4 || Y_ + x.ht > W.h - W.bas + 4) vis = false; else mis.push({ x: X_, y: Y_, l: x.l, h: x.ht, sy: x.sy }); }
      x.o = mix(x.o, vis ? 1 : 0, 1 - Math.exp(-dt * 12)); if (vis) { const s = x.vx == null || x.o < .1 ? 1 : 1 - Math.exp(-dt * 26); x.vx = mix(x.vx ?? X_, X_, s); x.vy = mix(x.vy ?? Y_, Y_, s); } if (x.vx != null) x.el.style.transform = `translate(${x.vx.toFixed(1)}px,${x.vy.toFixed(1)}px)`; x.el.style.opacity = x.o < .02 ? 0 : x.o.toFixed(2); x.el.style.visibility = x.o < .05 ? 'hidden' : 'visible'; x.el.style.pointerEvents = vis ? '' : 'none'; if (x.colonne && vis) { const dx = borne(x.sx - X_ - x.l, 0, 190), dy = borne(x.sy - Y_ - x.ht / 2, -90, 90); x.el.style.setProperty('--l', (dx < 6 ? 0 : Math.hypot(dx, dy)).toFixed(0) + 'px'); x.el.style.setProperty('--a', Math.atan2(dy, dx).toFixed(3) + 'rad'); } }
  }

  // ——— Jouer une étape ———
  let J = null, surFin = null; const enHaut = (P, h) => P.map(p => [p[0], p[1], h]);
  const longueur = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); return s; };
  const azVers = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); // caméra derrière le départ, tournée vers l'arrivée : le trajet monte dans l'écran
  function jouer(x, T, o = {}) {
    const { dernier = false } = o;
    const S = [], h = id => { const n = parId[reel(id)]; return x.dehors ? .3 : n.zo + .3; }, t = T?.id; let P = null, vu = null, azi = 0, elv = .72, suit = null, phases = [];
    if (x.type === 'marche') {
      P = enHaut(x.pts, h(x.n)); const l = longueur(P), v = Math.max(24, l / 6.2); for (let i = 1; i < P.length; i++) S.push({ a: P[i - 1], b: P[i], d: longueur([P[i - 1], P[i]]) / v, v: 1 }); azi = { sortirHaram: azVers(P[0], P.at(-1)) + .42, ajyad: .12, ajyadInv: .55, khalil: -.12, khalilInv: -.55 }[x.cle] ?? azVers(P[0], P.at(-1)); if (Math.hypot(P.at(-1)[0] - P[0][0], P.at(-1)[1] - P[0][1]) < 14) azi = C.az;
      if (x.dehors) { montrer({}); vu = [...P, ...P.map(p => [p[0], p[1], 14])]; elv = x.cle === 'sortirHaram' ? .4 : .62; if (x.cle === 'sortirHaram') vu.push([-150, -330, 60], [20, -330, 60], [-69, -470, 250]); else vu.push([-66, -160, 60], [-10, -160, 60]); }
      else { montrer({ pleins: [x.n], gaines: gainesDe(x.n, t, x), tours: {}, esc: /^vers(Sortie|Haram)/.test(x.cle) ? x.cle === 'versHaramB2' ? ['B2GF'] : [] : escDe(x.n) }); vu = [...P, ...P.map(p => [p[0], p[1], p[2] + 12])]; const fin = P.at(-1), la = l < 40 ? 36 : 20; for (const u of [-la, la]) vu.push([fin[0] + u, fin[1], fin[2] + 34]); if (l < 40) vu.push([fin[0], fin[1] - 34, fin[2]], [fin[0], fin[1] + 34, fin[2]]); elv = .8; }
    } else if (x.type === 'asc') {
      const L = x.lift, s = L.s, n = L.n, cle = L.id + (L.chambres ? '2' : '1'), monte = x.sens > 0, bas = x.de === 'CH', hd = bas ? piece(L.id) : h(x.de), ha = x.a === 'CH' ? piece(L.id) : h(x.a), f = [s[0] + n[0] * 12, s[1] + n[1] * 12], nb = Math.abs(ha - hd) / 24, dr = borne(.5 + nb * .42, 1.6, 5.4);
      S.push({ a: [...f, hd], b: [...f, hd], d: .35, v: 0 }, { a: [...f, hd], b: [...s, hd], d: .8, v: 1 }, { a: [...s, hd], b: [...s, ha], d: dr, v: 0, cab: cle, doux: 1, tourne: 1 }, { a: [...s, ha], b: [...f, ha], d: .8, v: 1, cab: cle }); const vides = NIVEAUX.filter(N => N.n >= 0 || x.de === 'B2' || x.a === 'B2').map(N => N.id).filter(i => { const z = parId[i].zo; return z > Math.min(hd, ha) - 4 && z < Math.max(hd, ha) + 4; });
      // en montant, l'étage d'arrivée ne se pose qu'à la fin ; en descendant, celui du départ s'efface dès que la cabine est passée
      const cfg = p => ({ pleins: p, vides, gaines: { [cle]: 1 }, tours: bas || x.a === 'CH' ? { [L.id]: .34 } : {} }), dep = x.de === 'CH' ? [] : [x.de], arr = x.a === 'CH' ? [] : [x.a]; montrer(cfg(dep)); phases = monte ? [[1.15 + dr * .84, () => montrer(cfg([...dep, ...arr]))]] : [[1.15 + dr * .2, () => montrer(cfg(arr))]]; azi = Math.atan2(n[0], n[1]) + (n[1] > .5 ? .5 : n[0] > 0 ? -.5 : .5); elv = .34; suit = z => [[s[0] - 34, s[1], z - 26], [s[0] + 34, s[1], z + 44], [s[0], s[1] - 30, z], [s[0], s[1] + 30, z]]; 
    } else { // escalators, l'un après l'autre
      P = []; const vus = []; for (const [i, sens] of x.escs) { const k = ESCALATORS[i], bas_ = [k.x, k.y0, h(k.de)], haut_ = [k.x, k.y1, h(k.a)], a = sens > 0 ? bas_ : haut_, b = sens > 0 ? haut_ : bas_, off = sens > 0 ? -2.5 : 2.5; a[0] += off; b[0] += off; if (P.length) { const p = P.at(-1), c = [[p[0], a[1] + (a[1] < -403 ? -7 : 7), p[2]], [a[0], a[1] + (a[1] < -403 ? -7 : 7), a[2]]]; for (const q of c) { S.push({ a: P.at(-1), b: q, d: .35, v: 1 }); P.push(q); } S.push({ a: P.at(-1), b: a, d: .3, v: 1 }); } P.push(a, b); S.push({ a, b, d: 1.7, v: 0 }); vus.push(k); }
      const bas_ = Math.min(parId[x.de].n, parId[x.a].n), haut_ = Math.max(parId[x.de].n, parId[x.a].n), entre = NIVEAUX.filter(N => N.n > bas_ && N.n <= haut_).map(N => N.id), pied = NIVEAUX.find(N => N.n === bas_).id, cote = vus[0].monte, cfg = p => montrer({ pleins: p, vides: entre, esc: vus.map(k => k.de + k.a), gaines: {} }); cfg([pied]); if (parId[x.a].n === haut_) phases = [[S.reduce((s, q) => s + q.d, 0) - .5, () => cfg([pied, x.a])]];
      vu = [...P, ...P.map(p => [p[0], p[1], p[2] + 20])]; for (const k of vus) for (const [z, y] of [[h(k.de), k.y0], [h(k.a), k.y1]]) vu.push([k.x - (cote ? 34 : 30), y, z], [k.x + (cote ? 34 : 30), y, z]); azi = cote ? -.78 : 1.05; elv = cote ? .34 : .3;
    }
    const dt = S.reduce((s, q) => s + q.d, 0); J = { x, S, t: 0, dt, suit, P, phases }; const gd = x.dehors ? 1.9 : 1; J.gd = gd; tracer(P ? P.map(p => [p[0], p[1], p[2] + (x.type === 'esc' ? .9 : .12)]) : null, 1.9 * gd); moi.g.scale.setScalar(TAILLE * moi.e * gd); fleche.scale.setScalar(gd); J.args = [x, T, o]; moi.g.visible = true; halo.visible = true; J.ang = S.find(q => q.v)?.a ? cap(S.find(q => q.v)) : 0;
    const fin = S.at(-1).b; J.fin = dernier && x.a !== 'CH'; if (J.fin) { const L = fin; but.position.set(L[0], L[2] + 9.5, -L[1]); but.userData.y = L[2] + 9.5; }
    viser(suit ? cadrer(suit(S[0].a[2]), azi, elv) : cadrer(vu, azi, elv, { marge: 1.16, min: 90 })); J.az = azi; J.el = elv; avancer(0);
  }
  const cap = q => Math.atan2(q.b[0] - q.a[0], -(q.b[1] - q.a[1])), piece = t => hautCh_(t) - 26, hautCh_ = t => (t === 'qibla' || t === 'maqam' ? 192 : HAUT) + I.tours[t].h;
  const gainesDe = (n, t, x) => { const g = {}, r = reel(n); for (const k in I.asc) if (I.asc[k].arrets.includes(r)) g[k] = .16; if (t) for (const k of [t + '1', t + '2']) if (I.asc[k]?.arrets.includes(r)) g[k] = .42; if (/^vers(Sortie|Esc|Musee|Gen|Vue|Vitre|Autre)|infos/.test(x?.cle || '')) for (const k of [t + '1', t + '2']) if (g[k]) g[k] = .12; for (const [m, k] of [[/usee/, 'musee1'], [/Gen/, 'zamzam1'], [/Vue/, 'vue1'], [/Vitre/, 'vitres1'], [/Autre/, x?.v + '1']]) if (m.test(x?.cle || '') && g[k]) g[k] = .8; return g; };
  const escDe = n => { const r = reel(n); return ESCALATORS.filter(s => s.de === r).map(s => s.de + s.a); }; // ceux qui montent ; ceux qui descendent sont dessinés dans le sol
  function avancer(dt) {
    if (!J) return; const fini0 = J.t >= J.dt; J.t = Math.min(J.dt, J.t + dt); while (J.phases.length && J.t >= J.phases[0][0]) J.phases.shift()[1](); let t = J.t, q = J.S[0]; for (const s of J.S) { q = s; if (t <= s.d) break; t -= s.d; } let k = borne(t / (q.d || 1), 0, 1); if (q.doux) k = k * k * (3 - 2 * k); const p = q.a.map((v, i) => mix(v, q.b[i], k)); moi.g.position.set(p[0], p[2], -p[1]); if (q.v && longueur([q.a, q.b]) > .3) J.ang = cap(q); if (q.tourne && k > .3) J.ang = cap({ a: J.S[3].a, b: J.S[3].b }); moi.g.rotation.y += ecart(J.ang - moi.g.rotation.y) * (dt ? 1 - Math.exp(-dt * 9) : 1); moi.anime(q.v && J.t < J.dt ? 1 : 0, dt || .001); halo.position.set(p[0], p[2] + .16, -p[1]); fleche.position.set(p[0], p[2] + (11.4 + Math.sin(T0 * 3.4) * .5) * J.gd, -p[1]); fleche.rotation.y = T0 * 1.6; fleche.visible = !q.cab;
    for (const c in I.asc) I.asc[c].tenu = null; const s = J.S.find(z => z.cab); if (s) I.asc[s.cab].tenu = q.cab ? p[2] - .3 : J.S.indexOf(q) < 2 ? s.a[2] - .3 : s.b[2] - .3; J.h = p[2]; if (J.suit && !libre) { const c = cadrer(J.suit(p[2]), J.az, J.el); Object.assign(B, { x: c.x, y: c.y, z: c.z, d: c.d }); }
    if (!fini0 && J.t >= J.dt) surFin?.(J.x);
  }
  function arreter() { J = null; tracer(null); moi.g.visible = halo.visible = but.visible = fleche.visible = false; for (const c in I.asc) I.asc[c].tenu = null; }

  // ——— Vues d'ensemble ———
  function ensemble(T, ouvert) {
    arreter(); if (!ouvert) { ouvrir(false); montrer({}); viser(W.w < W.h ? cadrer([[-250, -440, 0], [118, -450, 0], [-69, -480, 596], [-37, -150, 0]], .5, .24, { marge: 1.03 }) : cadrer([[-262, -420, 0], [140, -430, 0], [-69, -480, 596], [-60, -170, 0]], .5, .2)); return; }
    ouvrir(true); const g = {}, t = {}; for (const k in I.asc) g[k] = T ? (k.slice(0, -1) === T.id ? 1 : .13) : .8; for (const k in I.tours) t[k] = T ? (k === T.id ? .5 : .16) : .62; montrer({ pleins: ['GF', 'P13', 'P11', 'P9', 'P10', 'P3', 'B2'], vides: NIVEAUX.map(n => n.id), gaines: g, tours: t, esc: ESCALATORS.map(s => s.de + s.a) });
    const P = [[-262, -450, 0], [128, -450, 0], [-60, -180, 0], [-66, -400, -58], [-66, -500, HAUT + 150], [-150, -400, HAUT + 50], [20, -400, HAUT + 50]]; viser(cadrer(P, .4, .3, { marge: 1.02 }));
  }
  function escalators() { // tous les escalators, agrandis
    arreter(); ouvrir(true); const P = []; montrer({ paliers: true, esc: ESCALATORS.map(s => s.de + s.a) }); P.push([-118, -344, -58], [-22, -462, -58], [-150, -270, 0], [-118, -462, 206], [-22, -344, 206], [-70, -403, 216]); viser(cadrer(P, .84, .3, { marge: 1.02 }));
  }
  function niveau(id, T) { arreter(); ouvrir(true); montrer({ pleins: [id], gaines: gainesDe(id, T?.id), esc: escDe(id) }); const z = parId[reel(id)].zo, n = parId[reel(id)].n, F = id === 'M2' || id === 'S2'; const P = F ? [[-118, -430, z], [-20, -430, z], [-118, -506, z], [-20, -506, z], [-69, -470, z + 26]] : n >= 8 ? [[-190, -392, z], [14, -385, z], [-137, -300, z], [-16, -304, z], [-129, -504, z], [36, -487, z]] : [[-161, -470, z], [36, -487, z], [-137, -300, z], [-16, -304, z], [-109, -507, z], [-20, -505, z], ...(T?.un || T?.id === 'maqam' ? [[-249, -452, z], [117, -450, z]] : []), ...(n === 0 ? [[-40, -180, z]] : [])]; for (const p of [...P]) P.push([p[0], p[1], z + 16]); viser(cadrer(P, .001, .92, { marge: 1.03 })); }

  // ——— Boucle ———
  let T0 = 0, av = 0, lent = 0, imgs = 0, somme = 0; const heureT = { t: 0 };
  function pas(dt) {
    T0 += dt; if (ouv !== ouvB) { ouv = ouvB > ouv ? Math.min(ouvB, ouv + dt / 2.1) : Math.max(ouvB, ouv - dt / 1.7); majOuverture(); } if (sch !== schB) { sch = schB > sch ? Math.min(schB, sch + dt / .9) : Math.max(schB, sch - dt / .6); placer(); } majVue(dt); I.avance(dt, T0); mF.map.offset.y -= dt * .9; halo.scale.setScalar((1 + .1 * Math.sin(T0 * 4)) * (J?.gd || 1)); halo.material.opacity = .75 + .2 * Math.sin(T0 * 4); if (but.visible) { but.position.y = but.userData.y + Math.abs(Math.sin(T0 * 2.4)) * 2.2; but.rotation.y += dt * 1.2; }
    for (const c in I.asc) { const a = I.asc[c]; if (!a.g.visible) continue; const u = .5 - .5 * Math.cos(borne((T0 * a.vit * .22 + a.ph) % 2, .12, 1.88) * Math.PI), h = a.tenu ?? mix(a.lo, a.hi - 10, u); a.cab.position.y = a.tenu != null ? h : a.cab.position.y ? mix(a.cab.position.y, h, 1 - Math.exp(-dt * 6)) : h; }
    const pret = ouv === ouvB; if (pret) avancer(dt); if (J) { moi.g.visible = halo.visible = pret; if (!pret) fleche.visible = false; if (ruban) ruban.visible = pret; but.visible = pret && !!J.fin; } if ((heureT.t += dt) > 5) { heureT.t = 0; D.heure(); I.tours.horloge.g.userData.heure(); } majCam(dt); majEtiquettes(dt);
  }
  const rendre = () => { R.info.reset(); R.render(scene, cam); };
  function boucle(t) { requestAnimationFrame(boucle); if (document.hidden || api.fige || api.arretee) { av = t; return; } const brut = (t - av) / 1000, dt = borne(brut || .016, .001, .05); av = t; pas(dt); rendre(); if (brut < .4) { imgs++; somme += brut; } if (imgs >= 50) { const m = somme / imgs; imgs = somme = 0; if (m > .03 && dens > .9) { if (++lent > 1) { dens = Math.max(.85, dens * .8); taille(); lent = 0; } } else lent = 0; } }
  function dimension(w, h, haut, bas, g = 0, d = 0) { const ch = w !== W.w || h !== W.h; Object.assign(W, { w, h, haut, bas, g, d }); if (ch) { cam.aspect = w / h; cam.fov = w < h ? 34 : 30; cam.updateProjectionMatrix(); if (!api.arretee) taille(); } }
  function preparer() { // prépare les matières des étages pendant que l'on regarde le dehors : pas d'à-coup à l'ouverture. Le petit rendu à vide oublie le plan de coupe du dehors.
    if (api.arretee) return; const t = new THREE.WebGLRenderTarget(1, 1), s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()); m.frustumCulled = false; s.add(m); R.setRenderTarget(t); R.render(s, cam); R.setRenderTarget(null); t.dispose(); R.compileAsync(I.racine, cam, scene).catch(() => { /* les étages se prépareront à l'ouverture */ });
  }
  const taille = () => { R.setPixelRatio(dens); R.setSize(W.w, W.h, false); };
  toile.addEventListener('webglcontextrestored', () => { scene.environment = reflets(R); R.shadowMap.needsUpdate = true; }); // le téléphone a repris la mémoire graphique : on redessine reflets et ombres
  majOuverture(); R.shadowMap.needsUpdate = true;
  const api = { R, pause() { api.arretee = true; }, reprendre() { api.arretee = false; R.setRenderTarget(null); R.toneMappingExposure = 1.02; R.shadowMap.needsUpdate = true; taille(); }, arretee: false, dimension, ensemble, escalators, niveau, jouer, arreter, ouvrir, etiqueter, habiller, cadrer, viser, montrer, pas, rendre, H, niv: () => J ? J.h : null, zones: W, fige: false, lancer() { requestAnimationFrame(t => { av = t; boucle(t); }); setTimeout(preparer, 500); }, set surTape(f) { surTape = f; }, set surGeste(f) { surGeste = f; }, set surFin(f) { surFin = f; }, get joue() { return J && J.t < J.dt; }, rejouer() { if (J) jouer(...J.args); }, finir() { if (J) { J.t = J.dt; avancer(0); } }, get ouverte() { return ouvB === 1; }, get stable() { return ouv === ouvB; }, info: () => ({ tri: R.info.render.triangles, appels: R.info.render.calls, densite: dens }), I, D, C, B, cam, scene };
  return api;
}
