// Rendu : image à grande dynamique, halo des lumières, reflets du marbre poli. La qualité s'adapte à l'appareil.
import * as THREE from './three.js';

const VS = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const BAS = `varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float seuil;vec3 s(float a,float b){return min(texture2D(t,v+vec2(a,b)*px).rgb,vec3(30.));}
void main(){vec3 a=(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+s(0.,0.)*.125+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125+(s(0.,-2.)+s(-2.,0.)+s(2.,0.)+s(0.,2.))*.0625;
if(seuil>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(seuil,seuil*2.6,l);a/=1.+l*.05;}gl_FragColor=vec4(a,1.);}`;
const HAUT = `varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;vec3 s(float a,float b){return texture2D(t,v+vec2(a,b)*px).rgb;}
void main(){gl_FragColor=vec4((s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.))*k/16.,1.);}`;
const FIN = `varying vec2 v;uniform sampler2D t,b;uniform float kb,vig,sat;void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*kb;vec2 q=(v-.5)*1.3;c*=1.-vig*pow(dot(q,q),1.3);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
float l=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));gl_FragColor.rgb=max(vec3(0.),mix(vec3(l),gl_FragColor.rgb,sat));
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}`;

// niveaux : [densité de pixels, lissage, halo, taille du reflet]
const NIV = [[.8, 0, 0, 0], [1, 2, 0, 0], [1.25, 4, 1, .3], [1.6, 4, 1, .4], [2, 4, 1, .5], [2.5, 4, 1, .5]];

export function creerRendu(R, scene, { mobile, depart }) {
  const gl = R.getContext(), hdr = R.capabilities.isWebGL2 && !!(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(g), sc = new THREE.Scene(), cp = new THREE.Camera(); quad.frustumCulled = false; sc.add(quad);
  const mat = (fs, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, ...o });
  const mB = mat(BAS, { t: null, px: new THREE.Vector2(), seuil: 0 }, { toneMapped: false }), mH = mat(HAUT, { t: null, px: new THREE.Vector2(), k: 1 }, { toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), mF = mat(FIN, { t: null, b: null, kb: .05, vig: .28, sat: 1.06 });
  const noir = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); noir.needsUpdate = true;
  const passe = (m, c) => { quad.material = m; R.setRenderTarget(c); R.render(sc, cp); };
  // au téléphone : 2 pixels par point au départ sur iPhone, un peu moins ailleurs, puis la boucle ajuste ; le dernier réglage tenu est gardé
  const dpr = devicePixelRatio || 1, pomme = /iPhone|iPad|Macintosh/.test(navigator.userAgent); let W = 1, H = 1, Lw = 1, Lh = 1, img = null, et = [], ref = null, maxi0 = mobile && dpr > 2.2 ? 5 : 4, maxi = maxi0, niv = Math.min(maxi, depart !== '' && depart >= 1 ? Math.max(2, +depart) : mobile && !pomme ? 3 : 4), pr = 1; // un mauvais jour ne condamne pas les suivants : on ne repart jamais du plus bas
  const libere = () => { img?.dispose(); et.forEach(e => e.dispose()); ref?.dispose(); img = ref = null; et = []; };
  // reflet : caméra symétrique par rapport au sol, qui ne voit que la couche 1
  const vc = new THREE.PerspectiveCamera(), mR = new THREE.Matrix4(), rot = new THREE.Matrix4(), N = new THREE.Vector3(0, 1, 0), O = new THREE.Vector3(), cam0 = new THREE.Vector3(), vue = new THREE.Vector3(), but = new THREE.Vector3(), plan = new THREE.Plane(), cl = new THREE.Vector4(), q = new THREE.Vector4(); vc.layers.set(1);
  const U = { tRef: { value: noir }, mRef: { value: mR }, fRef: { value: 0 } };
  function miroir(cam, y0) {
    O.set(0, y0, 0); cam0.setFromMatrixPosition(cam.matrixWorld); if (cam0.y <= y0 + .02) return false; rot.extractRotation(cam.matrixWorld);
    vue.subVectors(O, cam0).reflect(N).negate().add(O); const vise = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(cam0); but.subVectors(O, vise).reflect(N).negate().add(O);
    vc.position.copy(vue); vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(N); vc.lookAt(but); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    mR.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    plan.setFromNormalAndCoplanarPoint(N, O).applyMatrix4(vc.matrixWorldInverse); cl.set(plan.normal.x, plan.normal.y, plan.normal.z, plan.constant); const pm = vc.projectionMatrix.elements;
    q.set((Math.sign(cl.x) + pm[8]) / pm[0], (Math.sign(cl.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]); cl.multiplyScalar(2 / cl.dot(q)); pm[2] = cl.x; pm[6] = cl.y; pm[10] = cl.z + 1 - .003; pm[14] = cl.w;
    const om = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; R.setRenderTarget(ref); R.clear(); R.render(scene, vc); R.shadowMap.needsUpdate = om; return true;
  }
  const api = { U, hdr, libere, reflet: 1, get niveau() { return niv; }, get pr() { return pr; }, set maxi(v) { maxi = Math.max(0, Math.min(maxi, v)); }, oublie() { maxi = maxi0; },
    niveau_(n) { n = Math.max(0, Math.min(maxi, n)); if (n === niv) return false; niv = n; api.dimension(Lw, Lh); return true; },
    dimension(w, h) {
      Lw = w; Lh = h; const [d, ms, bl, rf] = NIV[niv]; pr = Math.min(devicePixelRatio || 1, d); if (niv === 0) pr = Math.min(1, (devicePixelRatio || 1)) * .8; R.setPixelRatio(pr); R.setSize(w, h, false); W = Math.max(2, Math.floor(w * pr)); H = Math.max(2, Math.floor(h * pr)); libere(); if (!hdr) return;
      const o = { type: THREE.HalfFloatType, depthBuffer: false }; img = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: ms });
      if (bl) { let a = W >> 1, b = H >> 1; for (let i = 0; i < 5 && a > 8 && b > 8; i++) { et.push(new THREE.WebGLRenderTarget(a, b, o)); a >>= 1; b >>= 1; } }
      if (rf) { ref = new THREE.WebGLRenderTarget(Math.round(W * rf), Math.round(H * rf), { ...o, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); U.tRef.value = ref.texture; } else U.tRef.value = noir;
    },
    halo: 1, vignette: .28,
    rendre(cam, y0 = null) {
      U.fRef.value = 0; if (ref && y0 != null && api.reflet > .01) { cam.updateMatrixWorld(); if (miroir(cam, y0)) U.fRef.value = api.reflet; }
      if (!hdr) { R.setRenderTarget(null); R.render(scene, cam); return; }
      R.setRenderTarget(img); R.render(scene, cam); const s = 1.15 / R.toneMappingExposure;
      if (et.length) { let t = img.texture, a = W, b = H; et.forEach((e, i) => { mB.uniforms.t.value = t; mB.uniforms.px.value.set(1 / a, 1 / b); mB.uniforms.seuil.value = i ? 0 : s; passe(mB, e); t = e.texture; a = e.width; b = e.height; }); const ac = R.autoClear; R.autoClear = false; for (let i = et.length - 1; i > 0; i--) { mH.uniforms.t.value = et[i].texture; mH.uniforms.px.value.set(1 / et[i].width, 1 / et[i].height); mH.uniforms.k.value = .85; passe(mH, et[i - 1]); } R.autoClear = ac; }
      mF.uniforms.t.value = img.texture; mF.uniforms.b.value = et[0]?.texture || noir; mF.uniforms.kb.value = et.length ? .16 * api.halo : 0; mF.uniforms.vig.value = api.vignette; passe(mF, null);
    },
    // couleur moyenne du haut de l'image, lue sans bloquer le rendu
    bords(cb) {
      if (!gl.fenceSync || lecture) return; const L = Math.min(gl.drawingBufferWidth, 1024), t = new Uint8Array(L * 4); lecture = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, lecture); gl.bufferData(gl.PIXEL_PACK_BUFFER, t.length, gl.STREAM_READ); gl.readPixels((gl.drawingBufferWidth - L) >> 1, gl.drawingBufferHeight - 3, L, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); let essais = 0;
      const fin = () => { gl.deleteSync(f); gl.deleteBuffer(lecture); lecture = null; }, voir = () => { const e = gl.clientWaitSync(f, 0, 0); if (e === gl.TIMEOUT_EXPIRED && ++essais < 40) { setTimeout(voir, 30); return; } if (e === gl.ALREADY_SIGNALED || e === gl.CONDITION_SATISFIED) { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, lecture); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, t); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); let a = 0, b = 0, c = 0; for (let i = 0; i < t.length; i += 4) { a += t[i]; b += t[i + 1]; c += t[i + 2]; } if (a + b + c) cb([a, b, c].map(v => Math.round(v / L))); } fin(); }; setTimeout(voir, 30);
    } };
  let lecture = null; return api;
}

// Marbre poli : ajoute le reflet du décor au matériau ; k = éclat, flou = étalement
// detail : second motif, plus serré, répété rep fois ; nappe : lumière des lampes sur le sol, la nuit
export function polir(m, U, { k = .62, flou = 1.6, f0 = .06, joints = 0, detail = null, rep = 1, nappe = '', uN = null, jour = 1, plus = null } = {}) { // jour : part du reflet gardée en plein jour ; plus : dessin du sol propre à un lieu { u, decl, code }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (detail) s.uniforms.tDet = { value: detail }; if (uN) s.uniforms.uN = uN; if (plus) Object.assign(s.uniforms, plus.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMde;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 pm_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npm_=instanceMatrix*pm_;\n#endif\nvMde=(modelMatrix*pm_).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMde;uniform sampler2D tRef;uniform mat4 mRef;uniform float fRef;' + (detail ? 'uniform sampler2D tDet;' : '') + (uN ? 'uniform float uN;' : '') + (plus ? plus.decl : '')).replace('#include <map_fragment>', '#include <map_fragment>' + (plus ? '\n' + plus.code : detail ? `\ndiffuseColor.rgb*=texture2D(tDet,vMapUv*${rep.toFixed(1)}).rgb;` : '')).replace('#include <opaque_fragment>', `${nappe}if(fRef>0.){vec4 p_=mRef*vec4(vMde,1.);vec2 u_=p_.xy/p_.w;vec3 w_=cameraPosition-vMde;float d_=length(w_);float c_=clamp(w_.y/d_,0.,1.);float f_=${f0.toFixed(3)}+${(k).toFixed(3)}*pow(1.-c_,3.2);${uN && jour < 1 ? `f_*=mix(${jour.toFixed(2)},1.,uN);` : ''}${plus?.reflet || ''}
vec2 j_=vec2(sin(vMde.x*1.7+vMde.z*.6),cos(vMde.z*1.9-vMde.x*.4))*.0016;float l_=${flou.toFixed(2)}+1.4*clamp(d_/60.,0.,1.);vec3 r_=textureLod(tRef,u_+j_,l_).rgb;r_=mix(r_,textureLod(tRef,u_+j_*1.5,l_+2.).rgb,.35);
${uN && jour < 1 ? 'r_=mix(mix(vec3(dot(r_,vec3(.33,.4,.27))),r_,.35),r_,uN);' : ''}${joints ? `vec2 g_=abs(fract(vMde.xz/${joints.toFixed(3)})-.5);f_*=mix(.35,1.,1.-smoothstep(.485,.497,max(g_.x,g_.y)));` : ''}outgoingLight=mix(outgoingLight,r_,clamp(f_*fRef,0.,.85));}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'poli' + k + flou + f0 + joints + (detail ? 'd' + rep : '') + (nappe ? 'n' : '') + (jour < 1 ? 'j' + jour : '') + (plus ? 'p' : ''); return m;
}
export const couche = (o, c = 1) => { o.traverse(x => x.layers.enable(c)); return o; };
