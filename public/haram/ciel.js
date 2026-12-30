// Position réelle du soleil et de la lune, heures de prière calculées, couleurs du ciel et nuages.
import * as THREE from './three.js';
const R = Math.PI / 180, TZ = 3; let LAT = 24.4683, LON = 39.611;
export const situer = (lat, lon) => { LAT = lat; LON = lon; };

export function soleil(date) {
  const d = date.getTime() / 864e5 + 2440587.5 - 2451545, g = (357.529 + .98560028 * d) * R, L = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = (23.439 - 3.6e-7 * d) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), de = Math.asin(Math.sin(e) * Math.sin(L)), H = ((18.697374558 + 24.06570982441908 * d) * 15 + LON) * R - ra, p = LAT * R;
  return { alt: Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(H)) / R, az: Math.atan2(-Math.sin(H), Math.tan(de) * Math.cos(p) - Math.sin(p) * Math.cos(H)) / R };
}
// lune : même longitude que le soleil, décalée de l'âge de la lunaison (précision de quelques degrés) ; age : jours depuis la nouvelle lune, pour une nuit choisie du mois
export function lune(date, age) {
  const d = date.getTime() / 864e5 + 2440587.5 - 2451545, D = (age == null ? 297.85 + 12.19074912 * d : 12.19074912 * age) * R, g = (357.529 + .98560028 * d) * R, Mm = (134.963 + 13.06499295 * d) * R, F = (93.272 + 13.22935 * d) * R, e = 23.439 * R, L = (280.459 + .98564736 * d) * R + D + (6.289 * Math.sin(Mm) - 1.274 * Math.sin(Mm - 2 * D) + .658 * Math.sin(2 * D) - .186 * Math.sin(g)) * R, b = 5.128 * Math.sin(F) * R;
  const ra = Math.atan2(Math.sin(L) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(L)), de = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(L)), H = ((18.697374558 + 24.06570982441908 * d) * 15 + LON) * R - ra, p = LAT * R;
  return { alt: Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(H)) / R, az: Math.atan2(-Math.sin(H), Math.tan(de) * Math.cos(p) - Math.sin(p) * Math.cos(H)) / R };
}
// minutes écoulées depuis minuit, heure d'Arabie
export const minutesLocales = (d = new Date()) => { const t = new Date(d.getTime() + TZ * 36e5); return t.getUTCHours() * 60 + t.getUTCMinutes() + t.getUTCSeconds() / 60; };
export const dateLocale = (min, d = new Date()) => { const t = new Date(d.getTime() + TZ * 36e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()) + min * 6e4 - TZ * 36e5); };
const ramadan = d => { try { return +new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', timeZone: 'Asia/Riyadh' }).format(d) === 9; } catch { return false; } };
// Méthode Umm al-Qura : Fajr à 18,5°, 'Isha 90 min après Maghrib (120 en Ramadan)
export function prieres(jour = new Date()) {
  const alt = m => soleil(dateLocale(m, jour)).alt; let noon = 720, mx = -99; for (let m = 660; m < 800; m += .5) { const a = alt(m); if (a > mx) { mx = a; noon = m; } }
  const find = (a, m0, m1) => { let lo = m0, hi = m1; const up = alt(m1) > alt(m0); for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; ((alt(m) < a) === up) ? lo = m : hi = m; } return (lo + hi) / 2; };
  const asr = Math.atan(1 / (1 + Math.tan((90 - mx) * R))) / R, mg = find(-.833, noon, 1430);
  return { fajr: find(-18.5, noon - 700, noon), lever: find(-.833, noon - 700, noon), dhuhr: noon + 1, asr: find(asr, noon, 1430), maghrib: mg, isha: mg + (ramadan(jour) ? 120 : 90) };
}
export const hhmm = m => { m = Math.round(((m % 1440) + 1440) % 1440); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// altitude du soleil → [haut du ciel, horizon, soleil, force soleil, ciel ambiant, sol ambiant, force ambiante, nuit]
const K = [
  [-90, '#070d24', '#2a2a48', '#fff5e8', 2.2, '#abb1c6', '#ddd3c4', 1.1, 1],
  [-13, '#08102a', '#33304e', '#fff5e8', 2.2, '#abb1c6', '#ddd3c4', 1.1, 1],
  [-7, '#10204a', '#654a63', '#ffe4c0', 1.9, '#a2acd2', '#e4c89e', 1.02, .92],
  [-3, '#23407c', '#d67f5f', '#ffbe88', 1.0, '#a4aed2', '#d9aa80', .84, .62],
  [1, '#31599b', '#f5a968', '#ff9650', 2.1, '#a9bfe4', '#d8ab80', .82, .24],
  [8, '#3a72b8', '#f0cfa0', '#ffc17c', 3.9, '#c6d8ee', '#e0bf95', .86, .02],
  [20, '#2f70bd', '#d5e2e8', '#ffeed2', 4.5, '#cfe0f1', '#e2cba6', .9, 0],
  [90, '#2a68b6', '#cfdfeb', '#fff7ea', 4.7, '#d6e4f3', '#e6d2b0', .94, 0]];
const c0 = new THREE.Color(), c1 = new THREE.Color();
export function palette(alt) {
  let i = 0; while (i < K.length - 2 && alt > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = Math.max(0, Math.min(1, (alt - a[0]) / (b[0] - a[0])));
  const c = k => new THREE.Color().copy(c0.set(a[k])).lerp(c1.set(b[k]), t), n = k => a[k] + (b[k] - a[k]) * t;
  return { haut: c(1), horizon: c(2), sol: c(3), fs: n(4), amb: c(5), sola: c(6), fa: n(7), nuit: n(8) };
}
export function dome() {
  const U = { haut: new THREE.Color(), hor: new THREE.Color(), sc: new THREE.Color(), sd: new THREE.Vector3(0, 1, 0), md: new THREE.Vector3(-.45, .62, .5).normalize(), nuit: 0, jour: 1, T: 0, nuages: .5, net: 1 };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: Object.fromEntries(Object.entries(U).map(([k, value]) => [k, { value }])),
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 haut,hor,sc,sd,md;uniform float nuit,jour,T,nuages,net;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(hor,haut,1.-pow(1.-h,3.2));c=mix(c,hor*1.06,exp(-h*9.)*.6);float s=max(dot(v,sd),0.);
c+=sc*(pow(s,220.)*.5+pow(s,24.)*.22+pow(s,5.)*.13)*jour;
if(nuages>.01&&v.y>.015){vec2 p=v.xz/(v.y+.12);float f=fb(p*vec2(.75,1.5)+vec2(T*.004,0.)),k=smoothstep(.5,.86,f+.12*n2(p*5.))*smoothstep(.015,.2,v.y)*nuages;vec3 cn=mix(hor*1.15+sc*.12*jour,vec3(1.)*(.25+.95*jour)+sc*pow(s,3.)*.35*jour,.55);cn=mix(cn,hor*.8,nuit*.85);c=mix(c,cn,k*.72);}
c+=sc*smoothstep(.99985,.99994,s)*14.*jour*net;
if(nuit>.3&&v.y>.02&&net>.5){vec3 q=v*170.;vec3 f=floor(q);float r=h3(f);vec3 o=fract(q)-.5;float st=smoothstep(.16,.0,length(o))*step(.984,r);c+=vec3(.95,.97,1.)*st*(.35+.65*fract(r*91.))*(.75+.25*sin(T*2.+r*600.))*(nuit-.3)*1.2*smoothstep(.02,.25,v.y);}
if(md.y>-.05){float m=dot(v,md);vec3 x=normalize(cross(md,vec3(0.,1.,0.))),y=cross(x,md),w=v-md*m;vec2 q=vec2(dot(w,x),dot(w,y))/.0125;float r=dot(q,q),n=mix(.25,1.,nuit);
if(r<1.&&m>0.){vec3 nn=normalize(x*q.x+y*q.y-md*sqrt(1.-r));float l=smoothstep(-.06,.16,dot(nn,sd));float t=.82+.18*n2(q*3.+7.);c=mix(c,vec3(1.,.97,.9)*2.6*t*n+c*.4,l*smoothstep(1.,.93,r)*net);}
c+=vec3(1.,.95,.84)*(pow(max(m,0.),900.)*.22+pow(max(m,0.),60.)*.035)*nuit;}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
