// Numéros de portes vus du ciel : pastilles de taille constante, dessinées par la carte graphique.
import * as THREE from './three.js';

export function numeros(liste) { // {x, y, h, n, c, e (encre), p (1 = prioritaire)}
  const NC = 12, cw = 128, ch = 84, nl = Math.ceil(liste.length / NC), c = document.createElement('canvas'); c.width = NC * cw; c.height = nl * ch; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "700 58px 'Readex Pro',Arial,sans-serif";
  const pos = [], uv = [], co = [], im = [], C = new THREE.Color(); liste.forEach((o, i) => { const X = (i % NC) * cw, Y = Math.floor(i / NC) * ch; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(X + 3, Y + 3, cw - 6, ch - 6, 26); g.fill(); g.fillStyle = o.c; g.beginPath(); g.roundRect(X + 7, Y + 7, cw - 14, ch - 14, 23); g.fill(); g.fillStyle = o.e || '#fff'; g.fillText(o.n, X + cw / 2, Y + ch / 2 + 4); pos.push(o.x, o.h, -o.y); uv.push(i % NC, Math.floor(i / NC)); C.set(o.c); co.push(C.r, C.g, C.b); im.push(o.p || 0); });
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4;
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('cel', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('imp', new THREE.Float32BufferAttribute(im, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: t }, px: { value: 30 }, loin: { value: 0 }, expo: { value: 1 }, dim: { value: new THREE.Vector2(NC, nl) } },
    vertexShader: 'attribute vec2 cel;attribute float imp;varying vec2 vC;varying float vA;uniform float px,loin;void main(){vC=cel;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float k=clamp(420./-p.z,.8,1.15);vA=imp>.5?1.:1.-loin;gl_PointSize=px*k*(imp>.5?1.12:1.)*step(.02,vA);}',
    fragmentShader: 'varying vec2 vC;varying float vA;uniform sampler2D t;uniform vec2 dim;uniform float expo;void main(){vec2 q=gl_PointCoord;q.y=(q.y-.5)*1.524+.5;if(q.y<0.||q.y>1.)discard;vec4 c=texture2D(t,(vC+q)/dim);if(c.a<.05)discard;gl_FragColor=vec4(c.rgb*expo,c.a*vA);\n#include <colorspace_fragment>\n}' });
  const P = new THREE.Points(G, m); P.frustumCulled = false; P.renderOrder = 20; P.visible = false; return P;
}
