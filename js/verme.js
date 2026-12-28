// O deserto em 3D do ato do martelador e o verme da areia.
import * as T from '../vendor/three.js';
import { RUIDO } from './sombras.js';

const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mistura = (a, b, t) => a + (b - a) * t;

const LUZ = /* glsl */`
const vec3 SOL = vec3(-.30,.20,-.93);
const vec3 NEVOA = vec3(.880,.700,.490);
uniform float uErup;
vec3 ar(vec3 c, vec3 mundo, float dist){
  float f = 1.-exp(-dist*.0068);
  float p = exp(-max(mundo.y,0.)*.055)*(.10+.62*uErup)*smoothstep(20.,120.,dist);
  vec3 dir = normalize(mundo-cameraPosition);
  vec3 n = NEVOA + vec3(.10,.09,.07)*pow(max(0.,dot(dir,SOL)),6.);
  return mix(c, n, clamp(f+p, 0., .985));
}
vec3 arV(vec3 c, vec3 mundo, float dist){
  float f = 1.-exp(-max(0.,dist-20.)*.0030);
  float p = exp(-max(mundo.y,0.)*.085)*(.10+.60*uErup)*smoothstep(20.,90.,dist);
  vec3 dir = normalize(mundo-cameraPosition);
  vec3 n = NEVOA*.93 + vec3(.10,.09,.07)*pow(max(0.,dot(dir,SOL)),6.);
  return mix(c, n, clamp(f+p, 0., .985));
}`;

const vCeu = /* glsl */`varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = p.xyww; }`;
const fCeu = /* glsl */`precision highp float; varying vec3 vD; uniform float uT;${RUIDO}${LUZ}
void main(){ vec3 d = normalize(vD); float h = clamp(d.y,0.,1.);
 vec3 c = mix(NEVOA, mix(vec3(.70,.50,.335), vec3(.43,.275,.18), uErup), smoothstep(0.,.62,h));
 float s = max(0.,dot(d,SOL));
 c += vec3(.10,.10,.11)*pow(s,6.) + vec3(.13,.17,.20)*pow(s,50.) + vec3(1.,.95,.85)*smoothstep(.9988,.9993,s)*.5;
 float n = fbm(vec2(atan(d.x,-d.z)*3.+uT*.02, d.y*7.)); c *= .93+.15*n;
 c = mix(c, NEVOA*.94, uErup*.35*exp(-h*3.));
 c += (hash(gl_FragCoord.xy)-.5)*.02;
 gl_FragColor = vec4(c,1.); }`;

const ALTURA = /* glsl */`
uniform vec4 uMonte; uniform float uOnda[4]; uniform vec2 uMart; uniform float uT;
float dunas(vec2 p){
  float d = length(p-vec2(0.,20.));
  float a = smoothstep(14.,120.,d);
  float n = fbm(p*.011+3.7); float c = 1.-abs(n*2.-1.);
  float lad = ruido(p*vec2(.020,.034)+9.);
  return (c*c*17. + lad*7. - 9.)*a + (ruido(p*.10)-.5)*.55;
}
float relevo(vec2 p){
  float y = dunas(p);
  vec2 q = p-uMonte.xy; float atras = max(0.,-q.y);
  float m = exp(-(q.x*q.x)/70.)*(q.y>0.?exp(-q.y*q.y/110.):exp(-atras*.022));
  y += m*uMonte.z*(.82+.36*ruido(p*.28+uT*1.4));
  float d = length(p-uMart);
  for(int i=0;i<4;i++){ float r = uOnda[i]*24.; float k = d-r; y += sin(k*1.5)*exp(-k*k*.28)*exp(-d*.045)*.26*step(0.,uOnda[i]); }
  return y;
}`;
const vChao = /* glsl */`varying vec3 vP; ${RUIDO}${ALTURA}
void main(){ vec3 p = (modelMatrix*vec4(position,1.)).xyz; p.y = relevo(p.xz); vP = p; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`;
const fChao = /* glsl */`precision highp float; varying vec3 vP; ${RUIDO}${ALTURA}${LUZ}
void main(){
  float dist = length(vP-cameraPosition);
  float e = .22+dist*.012;
  vec2 p = vP.xz; float h = relevo(p);
  vec3 n = normalize(vec3(h-relevo(p+vec2(e,0.)), e, h-relevo(p+vec2(0.,e))));
  float w = fbm(p*.16)*7.; float perto = exp(-dist*.020);
  float fase = p.y*2.3 + p.x*.55 + w; float on = cos(fase)*.40*perto + cos(fase*2.1+w)*.12*perto;
  n = normalize(n + vec3(on*.25,0.,on));
  float g = hash(floor(p*42.)); float g2 = hash(floor(p*19.)+7.);
  float dif = max(0.,dot(n,SOL)); float ceu = .5+.5*n.y;
  vec3 b = mix(vec3(.56,.345,.18), vec3(.70,.47,.27), fbm(p*.05));
  vec3 c = b*(ceu*.50 + dif*1.55) + vec3(1.,.80,.55)*pow(dif,5.)*.35;
  c *= .90+.20*g*perto+.05*g2;
  vec3 v = normalize(vP-cameraPosition);
  c += vec3(1.,.88,.7)*.45*step(.994,g)*pow(max(0.,dot(reflect(v,n),SOL)),3.)*1.2*perto;
  gl_FragColor = vec4(ar(c,vP,dist),1.);
}`;

const vCorpo = /* glsl */`attribute vec2 aSA; varying vec3 vP, vN; varying vec2 vSA; void main(){ vSA=aSA; vP=position; vN=normal; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }`;
const fCorpo = /* glsl */`precision highp float; varying vec3 vP, vN; varying vec2 vSA; uniform sampler2D uPele; uniform float uT, uAberta; uniform mat4 uDentro; ${RUIDO}${LUZ}
void main(){
  if(uAberta>.05){ vec3 k = (uDentro*vec4(vP,1.)).xyz; if(k.z<-.6 && k.z>-31. && length(k.xy)<15.5*(.96-.80*pow(clamp(-k.z/29.,0.,1.),.85))+.1) discard; }
  float dist = length(vP-cameraPosition); vec3 v = normalize(cameraPosition-vP);
  vec3 n = normalize(vN);
  float s = vSA.x, a = vSA.y;
  float an = fract(s/5.2); float sulco = smoothstep(0.,.20,an)*smoothstep(1.,.72,an);
  float dobra = .5+.5*cos(s*6.2832/1.3+ruido(vec2(a*20.,s*.3))*1.6);
  vec2 k = vec2(a*1.27, s*.045);
  vec3 t1 = texture2D(uPele, k).rgb, t2 = texture2D(uPele, k*vec2(3.,3.1)+.3).rgb;
  float r = dot(t1,vec3(.4))*.62+dot(t2,vec3(.4))*.55;
  float vinco = smoothstep(.12,.0,abs(fract(a*7.+ruido(vec2(s*.5,a*9.))*.35)-.5)-.40);
  r = r*.72 + fbm(vec2(a*90., s*1.1))*.42;
  vec3 b = mix(vec3(.100,.053,.032), vec3(.52,.31,.175), smoothstep(.18,.80,r));
  float dif = max(0.,dot(n,SOL)); float ceu = .5+.5*n.y;
  vec3 c = b*(.20+ceu*.46 + dif*1.7)*(.16+.84*sulco)*(.80+.20*dobra)*(1.-vinco*.35);
  float bo = pow(1.-max(0.,dot(n,v)), 3.);
  c += vec3(1.,.78,.50)*bo*(.12+1.05*smoothstep(-.25,.7,dot(n,SOL)))*(.35+.65*sulco);
  // areia escorrendo pelos anéis
  float esc = smoothstep(.60,.95, ruido(vec2(a*210., s*.16+uT*1.6))*.62+ruido(vec2(a*70., s*.07+uT*.9))*.46);
  c = mix(c, vec3(.88,.66,.43), esc*.20*(.4+.6*sulco));
  gl_FragColor = vec4(arV(c,vP,dist),1.);
}`;

const vGarg = /* glsl */`varying vec3 vP; varying vec3 vL; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const fGarg = /* glsl */`precision highp float; varying vec3 vP; varying vec3 vL; uniform float uT, uProf; ${RUIDO}${LUZ}
void main(){ float f = clamp(-vL.z/uProf,0.,1.); float a = atan(vL.y,vL.x);
  float d = smoothstep(.2,.95,.5+.5*cos(f*54.+sin(a*3.)*.5)); float r = .5+.5*cos(a*46.+ruido(vec2(a*5.,f*9.))*4.);
  vec3 c = mix(vec3(.44,.24,.155), vec3(.045,.014,.012), smoothstep(.0,.62,f));
  c *= (.55+.45*d)*(.72+.28*r); float dist=length(vP-cameraPosition);
  gl_FragColor = vec4(mix(c, arV(c,vP,dist), 1.-f*.85), 1.); }`;
const vDente = /* glsl */`varying vec3 vP; varying float vF, vPt; varying vec3 vN; uniform float uProf;
void main(){ vec4 l = instanceMatrix*vec4(position,1.); vF = clamp(-l.z/uProf,0.,1.); vPt = position.y+.5; vec4 w = modelMatrix*l; vP=w.xyz; vN = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const fDente = /* glsl */`precision highp float; varying vec3 vP; varying float vF, vPt; varying vec3 vN; ${LUZ}
void main(){ vec3 v = normalize(cameraPosition-vP); float l = .42+.58*abs(dot(normalize(vN),v));
  vec3 c = mix(vec3(.42,.25,.155), vec3(.97,.87,.70), smoothstep(.0,.8,vPt))*l; c *= mix(1.,.10,smoothstep(.0,.72,vF));
  gl_FragColor = vec4(mix(c, arV(c,vP,length(vP-cameraPosition)), 1.-vF*.8),1.); }`;

const vNuv = /* glsl */`attribute vec4 aS; varying vec2 vU; varying float vA, vR; uniform float uT, uErup; uniform vec3 uBoca, uCam2; uniform float uFrente;
void main(){ vU = uv; float vida = fract(uT*(.07+.09*aS.x)+aS.y); float an = aS.z*6.2832;
  vec3 c = uBoca + vec3(cos(an)*(12.+vida*58.*aS.w), 1.+vida*(12.+40.*aS.x*aS.x)*uErup, sin(an)*(6.+vida*26.*aS.w)+5.);
  float t = (12.+30.*vida)*(.6+.8*aS.w);
  vec4 m = viewMatrix*vec4(c,1.); float g = aS.x*6.+uT*.10*(aS.w-.5); vec2 q = mat2(cos(g),-sin(g),sin(g),cos(g))*position.xy; m.xy += q*t;
  vA = smoothstep(0.,.14,vida)*(1.-vida)*uErup; vR = aS.w; gl_Position = projectionMatrix*m; }`;
const fNuv = /* glsl */`precision highp float; varying vec2 vU; varying float vA, vR; ${RUIDO}
void main(){ vec2 p = vU-.5; float d = length(p); float n = fbm(vU*4.2+vR*20.); float a = smoothstep(.5,.08,d+(n-.5)*.42)*vA*.85; if(a<.004) discard;
  vec3 c = mix(vec3(.50,.325,.195), vec3(.93,.745,.52), clamp(n*1.05+p.y*1.1+.05,0.,1.)); gl_FragColor = vec4(c,a); }`;

const vQueda = /* glsl */`attribute vec4 aS; uniform vec4 uTr[24]; uniform float uT, uPt, uErup; varying float vA;
void main(){ int i = int(aS.x*23.99); vec4 tr = uTr[i]; float vida = fract(uT*(.35+.3*aS.y)+aS.z); float an = aS.w*6.2832;
  vec3 p = tr.xyz + vec3(cos(an)*15.5, sin(an)*6.-3., sin(an)*12.); p.y -= vida*vida*46.; p.x += (aS.y-.5)*vida*7.; p.z += vida*5.;
  vA = tr.w*(1.-vida)*.6*smoothstep(0.,.06,vida); vec4 m = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = min(uPt*4.5, uPt*(.7+aS.y*aS.y*2.2)*130./max(4.,-m.z)); }`;
const fQueda = /* glsl */`precision mediump float; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(.96,.78,.54, vA*smoothstep(.5,.1,d)); }`;

const vSol = /* glsl */`varying vec3 vP, vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const fSol = /* glsl */`precision highp float; varying vec3 vP, vN; uniform vec3 uCorM; uniform float uAceso; ${LUZ}
void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vP); vec3 c=uCorM*(.34+.36*(n.y*.5+.5)+max(0.,dot(n,SOL))*1.3); c+=vec3(1.,.78,.5)*pow(1.-max(0.,dot(n,v)),3.)*.45; c+=uCorM*uAceso; gl_FragColor=vec4(ar(c,vP,length(vP-cameraPosition)),1.); }`;

const fLabio = /* glsl */`precision highp float; varying vec3 vP, vN; ${RUIDO}${LUZ}
void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vP); float r=fbm(vP.xy*1.3+vP.z); vec3 c=mix(vec3(.17,.085,.052),vec3(.50,.29,.18),r)*(.36+.5*(n.y*.5+.5)+max(0.,dot(n,SOL))*1.2); c+=vec3(1.,.76,.48)*pow(1.-max(0.,dot(n,v)),3.)*.4; gl_FragColor=vec4(arV(c,vP,length(vP-cameraPosition)),1.); }`;

export function criarVerme({ pele, leve }) {
  const cena = new T.Scene();
  const cam = new T.PerspectiveCamera(50, 1, .1, 1500);
  const comum = { uT: { value: 0 }, uErup: { value: 0 }, uMonte: { value: new T.Vector4(-30, -240, 0, 0) }, uOnda: { value: [-1, -1, -1, -1] }, uMart: { value: new T.Vector2(2.6, 15) }, uPele: { value: pele }, uProf: { value: 29 } };
  const mat = (v, f, mais = {}, op = {}) => new T.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: { ...comum, ...mais }, ...op });

  const ceu = new T.Mesh(new T.SphereGeometry(10, 32, 16), mat(vCeu, fCeu, {}, { side: T.BackSide, depthWrite: false })); ceu.frustumCulled = false; ceu.renderOrder = -2; cena.add(ceu);

  const q = leve ? 150 : 250;
  const gChao = new T.PlaneGeometry(1, 1, q, q); gChao.rotateX(-Math.PI / 2);
  { // mais vértices perto da câmera
    const p = gChao.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, z = p.getZ(i) + .5; const k = z ** 1.0; const d = (1 - k) ** 2.1; p.setX(i, Math.sign(x) * Math.abs(x) ** 1.35 * (26 + d * 420)); p.setZ(i, 30 - d * 460); p.setY(i, 0); }
  }
  const chao = new T.Mesh(gChao, mat(vChao, fChao, {}, { side: T.DoubleSide })); chao.frustumCulled = false; cena.add(chao);

  // martelador
  const mart = new T.Group(); const metal = c => mat(vSol, fSol, { uCorM: { value: new T.Color().setRGB(...c) }, uAceso: { value: 0 } });
  const mEsc = metal([.105, .078, .062]), mMed = metal([.27, .20, .15]), mAc = metal([.80, .30, .10]);
  const peca = (g, m, x, y, z, rx = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); mart.add(o); return o; };
  peca(new T.CylinderGeometry(.055, .055, 3.3, 12), mMed, 0, 1.5, 0);
  peca(new T.CylinderGeometry(.24, .30, .95, 8), mEsc, 0, .62, 0);
  peca(new T.CylinderGeometry(.34, .34, .10, 8), mMed, 0, 1.14, 0);
  peca(new T.CylinderGeometry(.10, .16, .34, 8), mEsc, 0, 3.12, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5, cima = new T.Vector3(Math.cos(a) * .24, 1.0, Math.sin(a) * .24), pe = new T.Vector3(Math.cos(a) * 1.02, -.35, Math.sin(a) * 1.02), eixo = pe.clone().sub(cima); const o = new T.Mesh(new T.CylinderGeometry(.045, .028, eixo.length(), 6), mEsc); o.position.copy(cima).addScaledVector(eixo, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), eixo.normalize()); mart.add(o); }
  const peso = new T.Group(); mart.add(peso);
  for (const [y, r, h, m] of [[0, .31, .52, mEsc], [.30, .345, .07, mAc], [-.28, .345, .06, mMed]]) { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 8), m); o.position.y = y; peso.add(o); }
  cena.add(mart);

  // caminho do verme
  const curva = new T.CatmullRomCurve3([[-9, -120, -146], [-9, -56, -134], [-9, -8, -120], [-8, 27, -106], [-6, 47, -86], [-2.5, 53, -62], [0, 44, -38], [0, 25, -12], [0, 3, 14], [0, -15, 34], [0, -40, 60]].map(p => new T.Vector3(...p)), false, 'centripetal');
  const N = 900; curva.arcLengthDivisions = 1200; const pts = curva.getSpacedPoints(N); const comp = curva.getLength(); const passo = comp / N;
  const tg = pts.map((p, i) => pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize());
  const lugar = (u, P, D) => { const f = Math.min(N - .001, Math.max(0, u / passo)); const i = f | 0, t = f - i; P.lerpVectors(pts[i], pts[i + 1], t); D.lerpVectors(tg[i], tg[i + 1], t).normalize(); if (u < 0) P.addScaledVector(D, u); };
  const acha = z => { let m = 0; for (let i = 0; i <= N; i++) if (pts[i].z < z) m = i; return m * passo; };
  const uSai = (() => { for (let i = 0; i <= N; i++) if (pts[i].y > -30) return i * passo; })(), uAlto = acha(-41), uFim = acha(40);

  const AN = leve ? 40 : 72, SE = leve ? 130 : 230, CP = 190;
  const g = new T.BufferGeometry(); const nv = (AN + 1) * SE; const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), sa = new Float32Array(nv * 2); const idx = [];
  const sDe = i => { const t = i / (SE - 1); return CP * (t ** 1.55); };
  for (let i = 0; i < SE; i++) for (let j = 0; j <= AN; j++) { const k = i * (AN + 1) + j; sa[k * 2] = sDe(i); sa[k * 2 + 1] = j / AN; if (i < SE - 1 && j < AN) idx.push(k, k + 1, k + AN + 1, k + 1, k + AN + 2, k + AN + 1); }
  g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aSA', new T.BufferAttribute(sa, 2));
  const uDentro = { value: new T.Matrix4() }, uAberta = { value: 0 };
  const corpo = new T.Mesh(g, mat(vCorpo, fCorpo, { uDentro, uAberta }, { side: T.DoubleSide })); corpo.frustumCulled = false; cena.add(corpo);

  const R = 15.5, cabeca = new T.Group(); cena.add(cabeca);
  const PROF = 29; const perfil = z => R * (.96 - .80 * (z / PROF) ** .85);
  const gg = []; for (let i = 0; i <= 30; i++) { const z = PROF * i / 30; gg.push(new T.Vector2(perfil(z), z)); } gg.push(new T.Vector2(.01, PROF + .6));
  const gGarg = new T.LatheGeometry(gg, 72); gGarg.rotateX(-Math.PI / 2);
  const garganta = new T.Mesh(gGarg, mat(vGarg, fGarg, {}, { side: T.DoubleSide })); garganta.frustumCulled = false; cabeca.add(garganta);
  const labio = new T.Mesh(new T.TorusGeometry(R * .975, .62, 12, 96), mat(vSol, fLabio)); labio.scale.z = 1.5; labio.position.z = -.35; labio.frustumCulled = false; cabeca.add(labio);
  const gD = new T.ConeGeometry(1, 1, 5, 1, true); const fil = leve ? 9 : 13; let nD = 0; const por = []; for (let r = 0; r < fil; r++) { const n = Math.round((leve ? 84 : 150) * (1 - r / fil * .62)); por.push(n); nD += n; }
  const dentes = new T.InstancedMesh(gD, mat(vDente, fDente, {}, { side: T.DoubleSide }), nD); dentes.frustumCulled = false; cabeca.add(dentes);
  { const o = new T.Object3D(), cima = new T.Vector3(0, 1, 0), dir = new T.Vector3(); let c = 0; let sem = 7; const al = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    por.forEach((n, r) => { const z = .5 + r / fil * PROF * .74; for (let i = 0; i < n; i++) { const a = (i + (r % 2) * .5 + (al() - .5) * .5) / n * 6.2832; const zz = z + (al() - .5) * .9; const rr = perfil(zz); const L = (2.8 + 4.4 * al()) * (1 - .25 * r / fil); const e = .065 + .085 * al();
      dir.set(-Math.cos(a), -Math.sin(a), .42 - .5 * r / fil + (al() - .5) * .3).normalize(); o.position.set(Math.cos(a) * rr, Math.sin(a) * rr, -zz).addScaledVector(dir, L * .46); o.quaternion.setFromUnitVectors(cima, dir); o.scale.set(e, L, e); o.updateMatrix(); dentes.setMatrixAt(c++, o.matrix); } }); }

  // poeira
  const nNuv = leve ? 60 : 150, gN = new T.InstancedBufferGeometry(); const pl = new T.PlaneGeometry(1, 1); gN.index = pl.index; gN.attributes.position = pl.attributes.position; gN.attributes.uv = pl.attributes.uv; gN.setAttribute('aS', new T.InstancedBufferAttribute(Float32Array.from({ length: nNuv * 4 }, Math.random), 4)); gN.instanceCount = nNuv;
  const uBoca = { value: new T.Vector3(-9, 0, -118) }; const nuv = new T.Mesh(gN, mat(vNuv, fNuv, { uBoca }, { transparent: true, depthWrite: false })); nuv.frustumCulled = false; nuv.renderOrder = 3; cena.add(nuv);
  const nQ = leve ? 2200 : 7000, gQ = new T.BufferGeometry(); gQ.setAttribute('position', new T.BufferAttribute(new Float32Array(nQ * 3), 3)); gQ.setAttribute('aS', new T.BufferAttribute(Float32Array.from({ length: nQ * 4 }, Math.random), 4));
  const uTr = { value: Array.from({ length: 24 }, () => new T.Vector4(0, -99, 0, 0)) }, uPt = { value: 2 }; const queda = new T.Points(gQ, mat(vQueda, fQueda, { uTr, uPt }, { transparent: true, depthWrite: false })); queda.frustumCulled = false; queda.renderOrder = 4; cena.add(queda);

  const Bm = new T.Vector3(), P0 = new T.Vector3(), D0 = new T.Vector3(), Ps = new T.Vector3(), P = new T.Vector3(), D = new T.Vector3(), X = new T.Vector3(1, 0, 0), Nn = new T.Vector3(), B = new T.Vector3(), Mx = new T.Matrix4(), alvo = new T.Vector3(0, 6, -60), olha = new T.Vector3();
  function montar(u, boca, t) {
    for (let i = 0, k = 0; i < SE; i++) {
      const s = sDe(i); lugar(u - s, P, D); if (i === 0) { P0.copy(P); D0.copy(D); } else { const w = 1 - suave(20, 74, s); if (w > 0) { Ps.copy(P0).addScaledVector(D0, -s); P.lerp(Ps, w); D.lerp(D0, w).normalize(); } } Nn.crossVectors(X, D).normalize(); B.crossVectors(D, Nn);
      const sw = Math.sin(s * .055 - t * 1.6) * 1.1 * suave(4, 50, s); P.addScaledVector(X, sw);
      const x = Math.min(1, s / 17); const fech = R * Math.sqrt(Math.max(0, 1 - (1 - x) ** 2)); const abre = R * (1 + .13 * Math.exp(-s / 3.2) - .05 * Math.exp(-((s - 9) ** 2) / 26)); const an = (s / 5.2) % 1; const anel = 1 + .040 * Math.sin(Math.min(1, an * 1.15) * Math.PI) - .02;
      const base = mistura(fech, abre, boca) * anel; const lob = (1 - boca) * .16 * Math.exp(-s / 7);
      const incl = (1 - x) * (1 - boca) * .9;
      for (let j = 0; j <= AN; j++, k++) { const a = j / AN * 6.2832, c = Math.cos(a), e = Math.sin(a); const r = base * (1 + lob * Math.cos(a * 3 + .5)); const nx = X.x * 0 + B.x * c + Nn.x * e, ny = B.y * c + Nn.y * e, nz = B.z * c + Nn.z * e;
        pos[k * 3] = P.x + nx * r; pos[k * 3 + 1] = P.y + ny * r; pos[k * 3 + 2] = P.z + nz * r; nor[k * 3] = nx + D.x * incl; nor[k * 3 + 1] = ny + D.y * incl; nor[k * 3 + 2] = nz + D.z * incl; }
      if (i === 0) { Mx.makeBasis(Bm.copy(B).negate(), Nn, D); cabeca.quaternion.setFromRotationMatrix(Mx); cabeca.position.copy(P).addScaledVector(D, .02); }
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
    const e = Math.max(.001, boca * 1.14); cabeca.scale.set(e, e, 1); cabeca.visible = boca > .02; cabeca.updateMatrixWorld(true); uDentro.value.copy(cabeca.matrixWorld).invert(); uAberta.value = boca;
    for (let i = 0; i < 24; i++) { const s = 6 + i * 4.6; lugar(u - s, P, D); uTr.value[i].set(P.x, P.y, P.z, P.y > 2 && u > uSai ? 1 : 0); }
  }

  const est = { batidas: 0, alvoMonte: 0, monte: 0, evento: -1, ultima: -9, som: null, fim: null, escuro: 0, tremor: 0, rugiu: false };
  let onda = 0;
  return {
    cena, cam, est,
    bater(n) { est.batidas = n; est.alvoMonte = n / 8; est.ultima = comum.uT.value; comum.uOnda.value[onda++ % 4] = 0; },
    chamar() { if (est.evento < 0) { est.evento = 0; est.rugiu = false; } },
    zerar() { Object.assign(est, { batidas: 0, alvoMonte: 0, monte: 0, evento: -1, escuro: 0, tremor: 0, rugiu: false }); },
    quadro(dt, t, rato, aspecto, dpr, calmo) {
      comum.uT.value = t; uPt.value = dpr;
      const o = comum.uOnda.value; for (let i = 0; i < 4; i++) if (o[i] >= 0) { o[i] += dt; if (o[i] > 5) o[i] = -1; }
      est.monte += (est.alvoMonte - est.monte) * Math.min(1, dt * 1.6);
      const ev = est.evento; if (ev >= 0) est.evento += dt;
      const corre = ev < 0 ? 0 : suave(0, 1.7, ev);
      const m = Math.min(1, est.monte * .72 + corre * .28);
      const z = mistura(-250, -122, m), x = mistura(-58, -9, m) + Math.sin(m * 9) * 9 * (1 - m);
      const sumido = ev < 0 ? 1 : 1 - suave(1.9, 3.4, ev);
      comum.uMonte.value.set(x, z, (est.monte > .02 ? mistura(3.5, 13, m) * Math.min(1, est.monte * 9) : 0) * mistura(.35, 1, sumido), 0);
      const erup = ev < 0 ? m * .16 * Math.min(1, est.monte * 6) : mistura(.16, 1, suave(1.1, 3., ev)) * (1 - .25 * suave(5.5, 8, ev));
      comum.uErup.value = erup; uBoca.value.set(x, 0, z + 2);
      let u = -20, boca = 0;
      if (ev >= 0) {
        if (ev < 6.5) { const k = Math.min(1, Math.max(0, (ev - 1.5) / 3.9)); u = mistura(uSai - 14, uAlto, 1 - (1 - k) ** 2.4); u += Math.sin(ev * 1.4) * .8 * suave(4.6, 5.4, ev); }
        else { const k = Math.min(1, (ev - 6.5) / 1.75); u = mistura(uAlto, uFim, k * k * (1.15 - .15 * k)); }
        boca = suave(3.9, 5.9, ev) * (.92 + .08 * Math.sin(ev * 5));
        est.escuro = calmo ? suave(5.7, 6.3, ev) : suave(7.72, 8.15, ev);
        est.tremor = calmo ? 0 : suave(0, 1.4, ev) * (.55 + .45 * suave(3.6, 4.6, ev)) * (1 - .4 * suave(5.8, 6.4, ev)) + suave(6.5, 7.8, ev) * .7;
      } else est.tremor = calmo ? 0 : Math.max(0, m * .10) + Math.max(0, .16 - (t - est.ultima) * .7);
      corpo.visible = cabeca.visible = ev > 1.2; queda.visible = ev > 2; if (corpo.visible) montar(u, boca, t);
      // martelador
      const dd = t - est.ultima; peso.position.y = 1.55 + 1.0 * suave(.05, .42, dd); mAc.uniforms.uAceso.value = Math.max(0, 1 - dd * 2.4) * .8;
      const est2 = aspecto < .8; comum.uMart.value.set(est2 ? .9 : 3.4, est2 ? 8.5 : 15.6); mart.position.set(comum.uMart.value.x, -.05 - (ev > 0 ? suave(6.2, 7, ev) * .2 : 0), comum.uMart.value.y); mart.scale.setScalar(est2 ? .9 : 1.06);
      // câmera
      cam.fov = est2 ? 66 : 50; cam.aspect = aspecto; cam.updateProjectionMatrix();
      const sobe = ev < 0 ? 0 : suave(2.2, 4.6, ev); const q2 = est.tremor * .32;
      const sac = (f, k) => (Math.sin(t * 37 * f + k) + Math.sin(t * 23.7 * f + k * 2.1)) * .5 * q2;
      cam.position.set(rato.x * .7 + sac(1, 0), 2.7 + rato.y * .3 + sac(1.1, 2) * .7, 26);
      alvo.set(rato.x * 3 - 2 * sobe, mistura(est2 ? 6 : 7.5, est2 ? 30 : 29, sobe) + rato.y * 1.5, -44); olha.copy(alvo); olha.x += sac(.9, 4) * 2; olha.y += sac(1.2, 6) * 2; cam.lookAt(olha);
      return est;
    },
    dispose() {}
  };
}
