// Sombreadores (GLSL) das cenas. Tudo em espaço de cor de tela, sem conversão.

const RUIDO = /* glsl */`
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
}
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+17.1; a*=.5; } return s; }
`;

export const vQuadro = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/* Rastro do ponteiro: r = sulco rápido, gb = velocidade, a = areia removida (dura mais) */
export const fRastro = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D uAntes;
uniform vec2 uDe, uPara, uVel;
uniform float uAspecto, uForca, uRaio, uCava, uSopro;
void main(){
  vec4 v = texture2D(uAntes, vUv);
  vec4 s = texture2D(uAntes, vUv - v.gb*.006);
  s.r *= .965; s.gb *= .945; s.a = max(0., s.a - uSopro);
  vec2 k = vec2(uAspecto, 1.);
  vec2 p = vUv*k, a = uDe*k, b = uPara*k, ab = b-a;
  float t = clamp(dot(p-a,ab)/max(dot(ab,ab),1e-6), 0., 1.);
  float d = length(p-a-ab*t);
  float g = exp(-d*d/(uRaio*uRaio));
  s.r = min(1., s.r + g*uForca*.35);
  s.gb += g*uVel*uForca;
  s.gb = clamp(s.gb, -1.6, 1.6);
  s.a = min(1., s.a + g*uCava*uForca*.30);
  gl_FragColor = s;
}`;

export const fFoto = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB, uRastro;
uniform vec4 uQA, uQB;           // centro e tamanho do recorte na foto
uniform vec3 uPA, uPB;           // x: horizonte (de baixo para cima)  y: avanço  z: vento
uniform vec3 uCA, uCB;           // cor da areia que voa
uniform vec2 uRato;
uniform float uTopo, uVeuAlto, uMix, uT, uAspecto, uSulco, uEspec, uAbre, uCalor, uTremor, uLuas, uVeu, uBrilho;
uniform vec4 uSinal;             // x, y, força, sentido
${RUIDO}
vec3 cena(sampler2D foto, vec4 q, vec3 par, vec3 corAreia, vec2 uv, vec4 r, vec2 grad, out float chao){
  vec2 p = q.xy + (uv-.5)*q.zw;
  float base = q.y - .5*q.w;
  float d = clamp((par.x-p.y)/max(par.x-base,.05), 0., 1.);
  chao = smoothstep(0., .06, d);
  vec2 foco = vec2(q.x, min(par.x, q.y+.30*q.w));
  p = foco + (p-foco)/(1. + par.y*(.08+.30*d));
  p -= uRato*vec2(.004+.017*d, .003+.010*d);
  // calor tremendo rente ao horizonte
  float faixa = exp(-abs(p.y-par.x)*26.);
  p.x += (ruido(vec2(p.x*30., p.y*220. - uT*2.6))-.5)*.0040*faixa*uCalor;
  // areia empurrada pelo ponteiro
  p += grad*.010*chao*uSulco;
  vec3 c = texture2D(foto, clamp(p, .001, .999)).rgb;
  // luz no sulco
  c *= 1. + clamp(dot(grad, vec2(-.75,.65))*2.4, -.55, .75)*chao*uSulco*(1.-uEspec*.4);
  // areia soprada rente ao chão, em perspectiva
  vec2 g = vec2((uv.x-.5)*uAspecto/(d+.10), 1./(d+.10));
  float v = fbm(vec2(g.x*1.1 - uT*.85, g.y*3.2 + fbm(g*.7)*1.5));
  float fio = ruido(vec2(g.x*5. - uT*3.2, g.y*26.));
  float voa = smoothstep(.50,.86, v*.82 + fio*.24)*par.z*chao*smoothstep(0.,.18,d);
  c = mix(c, corAreia*(.86+.3*v), voa*.62);
  return c;
}
float lua(vec2 p, vec2 c, float r){ return smoothstep(r, r-.0018, length(p-c)); }
void main(){
  vec2 uv = vUv;
  uv += (vec2(ruido(vec2(uT*31.,1.)), ruido(vec2(3.,uT*29.)))-.5)*.018*uTremor;
  uv = mix(uv, .5+(uv-.5)*.985, uTremor);
  // dorso do verme passando por baixo da areia
  vec2 q = (uv-uSinal.xy)*vec2(uAspecto*uSinal.w, 1.);
  float cab = q.x>0. ? exp(-q.x*q.x*90.) : exp(q.x*2.3);
  float dorso = cab*exp(-q.y*q.y*900.)*uSinal.z;
  float luzD = clamp(-q.y*34.,-1.,1.)*dorso;
  uv.y -= dorso*.020;
  vec4 r = texture2D(uRastro, vUv);
  vec2 e = vec2(.0045*1., .0045*uAspecto);
  float cana = uEspec;
  vec4 rx1=texture2D(uRastro,vUv+vec2(e.x,0.)), rx0=texture2D(uRastro,vUv-vec2(e.x,0.));
  vec4 ry1=texture2D(uRastro,vUv+vec2(0.,e.y)), ry0=texture2D(uRastro,vUv-vec2(0.,e.y));
  vec2 grad = vec2(mix(rx1.r-rx0.r, rx1.a-rx0.a, cana), mix(ry1.r-ry0.r, ry1.a-ry0.a, cana))*2.;

  float ca, cb=0.; vec3 c = vec3(0.);
  // dissolução em areia: o vento leva a foto da esquerda para a direita, grão a grão
  float limiar = uv.x*.55 + fbm(uv*vec2(3.*uAspecto,3.)+vec2(0.,uT*.03))*.62 + hash(floor(uv*vec2(uAspecto,1.)*520.))*.16;
  float m = uMix*1.52;
  float troca = smoothstep(m, m-.13, limiar)*step(.0005,uMix);
  float borda = smoothstep(.0,.10,m-limiar)*(1.-smoothstep(.10,.34,m-limiar))*step(.0005,uMix)*step(uMix,.9995);
  float frente = smoothstep(-.20,.0,m-limiar)*(1.-smoothstep(.0,.10,m-limiar))*step(.0005,uMix)*step(uMix,.9995);
  vec2 leva = vec2(-.05,.012)*(frente);
  if(troca<.999) c = cena(uA,uQA,uPA,uCA,uv+leva,r,grad,ca);
  if(troca>.001){ vec3 b = cena(uB,uQB,uPB,uCB,uv-vec2(.03,0.)*borda,r,grad,cb); c = mix(c,b,troca); }
  float chao = mix(ca,cb,troca);
  vec3 areia = mix(uCA,uCB,troca);
  float grao = hash(floor(uv*vec2(uAspecto,1.)*620.)+floor(uT*18.));
  c = mix(c, areia*(.75+.5*grao), (borda*.62+frente*.42)*smoothstep(.25,.8,grao+.25));

  // especiaria escondida embaixo da areia
  if(uEspec>.001){
    float ru = (fbm(vUv*vec2(uAspecto,1.)*26.)-.5)*.42 + (hash(floor(vUv*vec2(uAspecto,1.)*700.))-.5)*.22;
    // depois do toque, o vento abre o campo inteiro a partir do centro
    float dc = length((vUv-vec2(.62,.62))*vec2(uAspecto,1.)*vec2(.62,1.)) + (fbm(vUv*vec2(uAspecto,1.)*5.+uT*.02)-.5)*.55;
    float campo = smoothstep(uAbre*1.75, uAbre*1.75-.34, dc)*step(.001,uAbre);
    float a = max(r.a, campo);
    float dentro = smoothstep(.30,.62,a+ru*smoothstep(0.,.25,a))*uEspec*chao;
    float monte = (smoothstep(.04,.22,a)-smoothstep(.26,.55,a))*uEspec*chao;
    float l = dot(c, vec3(.34,.5,.16));
    float veio = fbm(vUv*vec2(uAspecto*3.2,7.)+vec2(uT*.015,0.));
    vec3 esp = mix(vec3(.105,.022,.012), vec3(.80,.235,.050), smoothstep(.05,.60,l));
    esp = mix(esp, vec3(1.,.50,.13), smoothstep(.42,.78,l)*(.35+.65*smoothstep(.42,.70,veio)));
    esp *= .62+.72*smoothstep(.28,.74,veio);
    float fino = hash(floor(vUv*vec2(uAspecto,1.)*820.));
    esp *= .74+.52*fino;
    vec2 cel = floor((vUv+uRato*.004)*vec2(uAspecto,1.)*330.);
    float h = hash(cel);
    float cint = pow(max(0.,sin(h*90.+uT*(1.1+h*3.)+uRato.x*7.+uRato.y*5.)),14.)*step(.915,hash(cel+9.));
    esp += mix(vec3(1.,.62,.28), vec3(.62,.80,1.), step(.72,hash(cel+31.))*uAbre)*cint*.95;
    c = mix(c, esp, dentro);
    c *= 1. + monte*clamp(dot(grad,vec2(-.7,.7))*3.2,-.5,.8);
  }
  c *= 1. + luzD*1.1; c = mix(c, areia*1.05, dorso*smoothstep(.35,.9,ruido(vUv*vec2(140.,220.)+uT*6.))*.35);

  // duas luas
  if(uLuas>.001){
    vec2 p = vec2((vUv.x-.5)*uAspecto, vUv.y) - uRato*.006;
    float ex = min(uAspecto*.5, 1.);
    vec2 l1 = vec2(ex*.50, .80), l2 = vec2(ex*.72, .63);
    float r1=.062, r2=.026;
    vec2 n1=(p-l1)/r1, n2=(p-l2)/r2;
    float s1 = smoothstep(-.35,.75,dot(n1,normalize(vec2(-.8,-.35)))+sqrt(max(0.,1.-dot(n1,n1)))*.35);
    float s2 = smoothstep(-.35,.75,dot(n2,normalize(vec2(-.8,-.35)))+sqrt(max(0.,1.-dot(n2,n2)))*.35);
    float t1 = .62+.5*fbm(n1*2.3+4.), t2=.6+.5*fbm(n2*2.+9.);
    float halo = exp(-length(p-l1)*9.)*.20 + exp(-length(p-l2)*16.)*.12;
    c += vec3(.72,.78,.95)*halo*uLuas;
    c = mix(c, vec3(.96,.93,.86)*t1*s1+vec3(.03,.04,.09), lua(p,l1,r1)*uLuas);
    c = mix(c, vec3(.98,.86,.72)*t2*s2+vec3(.03,.04,.09), lua(p,l2,r2)*uLuas);
  }
  // véus para leitura
  float baixo = smoothstep(uVeuAlto,.0,vUv.y);
  c *= 1. - min(.86, uVeu*baixo*.62*mix(.72,1.18,smoothstep(.95,.05,vUv.x)));
  c *= mix(vec3(1.), vec3(.60,.565,.555), uTopo*smoothstep(.68,1.,vUv.y));
  c *= uBrilho;
  c += (hash(vUv*913.+fract(uT))-.5)*.022;
  gl_FragColor = vec4(c,1.);
}`;

export const fPlaneta = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform float uAspecto, uT, uDist, uMergulho, uTremor, uGiro;
uniform vec2 uRato, uCentro;
${RUIDO}
vec3 textura(vec3 n, float esc){
  vec3 w = pow(abs(n), vec3(5.)); w /= w.x+w.y+w.z;
  vec3 a = texture2D(uTex, n.zy*esc+vec2(.13,.4)).rgb;
  vec3 b = texture2D(uTex, n.xz*esc+vec2(.5,.21)).rgb;
  vec3 c = texture2D(uTex, n.xy*esc+vec2(.37,.63)).rgb;
  return a*w.x+b*w.y+c*w.z;
}
float bola(vec3 o, vec3 d, vec3 c, float r){ vec3 k=o-c; float b=dot(k,d); float h=b*b-dot(k,k)+r*r; return h<0.?-1.:-b-sqrt(h); }
void main(){
  vec2 p = (vUv-.5)*vec2(uAspecto,1.);
  p += (vec2(ruido(vec2(uT*27.,1.)),ruido(vec2(4.,uT*25.)))-.5)*.02*uTremor;
  p -= uCentro;
  vec3 ro = vec3(uRato*.05, uDist);
  vec3 rd = normalize(vec3(p, -1.35));
  vec3 sol = normalize(vec3(-.62,.52,.46));
  // céu
  vec2 g = floor((vUv+uRato*.002)*vec2(uAspecto,1.)*300.);
  float h = hash(g);
  float est = step(.9965,h)*(.25+.75*hash(g+3.))*(.75+.25*sin(uT*2.+h*600.));
  vec3 c = vec3(.030,.020,.022) + vec3(.05,.028,.018)*fbm(p*2.2+3.) + vec3(1.,.93,.84)*est*(1.-uMergulho);
  float b = dot(ro, rd); float perto = sqrt(max(0., dot(ro,ro)-b*b));
  vec3 pp = ro - rd*b;
  float t = bola(ro, rd, vec3(0.), 1.);
  float luz0 = clamp(dot(normalize(pp),sol)*.8+.35, 0., 1.);
  if(t<0.){
    float alt = max(perto-1.,0.);
    c += vec3(1.,.62,.34)*exp(-alt*26.)*luz0*.95 + vec3(.85,.42,.22)*exp(-alt*7.)*luz0*.34;
  }
  // luas ao longe
  for(int i=0;i<2;i++){
    vec3 lc = i==0 ? vec3(1.55,.62,-1.1) : vec3(1.02,.98,-2.0); float lr = i==0?.105:.07;
    float tl = bola(ro,rd,lc,lr);
    if(tl>0. && t<0.){ vec3 n=normalize(ro+rd*tl-lc); float s=smoothstep(-.05,.6,dot(n,sol)); c = mix(c, vec3(.86,.78,.68)*(.55+.6*fbm(n.xy*5.+float(i)*7.))*s+.012, 1.); }
  }
  if(t>0.){
    vec3 n = ro+rd*t;
    float a = uGiro; mat2 R = mat2(cos(a),-sin(a),sin(a),cos(a));
    vec3 m = n; m.xz = R*m.xz; m.xy = mat2(.92,-.39,.39,.92)*m.xy;
    vec3 k1 = textura(m, .55), k2 = textura(m.yzx, 1.7);
    vec3 tx = mix(k1, k2, .38);
    float gr = fbm(m.xy*2.6+m.z*2.)*.7 + fbm(m.yz*6.)*.3;
    tx = mix(tx, vec3(.93,.72,.47), smoothstep(.44,.74,gr)*.55);
    tx *= .72+.56*smoothstep(.25,.7,gr);
    tx = mix(tx, vec3(.95,.86,.72), smoothstep(.80,.97,abs(m.y))*.5);
    float dif = dot(n,sol);
    float luz = smoothstep(-.10,.85,dif);
    vec3 s = tx*(luz*1.30+.012);
    s += tx*vec3(.35,.12,.05)*smoothstep(.22,.0,abs(dif))*.35;
    float borda = pow(1.-max(0.,dot(n,-rd)), 2.6);
    s += vec3(1.,.63,.36)*borda*smoothstep(-.25,.7,dif)*.85;
    // névoa de poeira que cresce na descida
    float po = smoothstep(.38,.75, fbm(m.xy*5.+vec2(uT*.03,0.))+.25*fbm(m.zy*13.-uT*.05));
    s = mix(s, vec3(.92,.70,.46)*luz, po*mix(.20,.72,uMergulho));
    c = s;
  }
  c *= 1. - .66*smoothstep(.50,.06,vUv.y)*(1.-uMergulho);
  c += (hash(vUv*913.+fract(uT))-.5)*.02;
  gl_FragColor = vec4(c,1.);
}`;

/* Nuvem de poeira que cobre a tela nas passagens */
export const fPoeira = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uQ, uT, uAspecto, uEscuro;
uniform vec3 uCor;
${RUIDO}
void main(){
  vec2 p = vUv*vec2(uAspecto,1.);
  vec2 q = vec2(fbm(p*1.6+vec2(-uT*.55,uT*.08)), fbm(p*1.6+vec2(4.-uT*.4,2.)));
  float f = fbm(p*2.1+q*1.5+vec2(-uT*.8,0.));
  float a = smoothstep(1.02-uQ*1.12, 1.30-uQ*1.32, f);
  a = mix(a, 1., smoothstep(.86,1.,uQ))*smoothstep(0.,.05,uQ);
  float g = hash(floor(p*560.)+floor(uT*20.));
  vec3 c = uCor*(.72+.55*f+.16*(g-.5));
  c = mix(c, vec3(.012,.008,.010), uEscuro);
  gl_FragColor = vec4(c, max(a, uEscuro));
}`;

/* Título em grãos */
export const vTitulo = /* glsl */`
precision highp float;
attribute vec4 aSorte;
uniform sampler2D uRastro;
uniform float uT, uMonta, uVai, uAspecto, uPonto, uLarg, uAlt, uY;
varying float vA; varying float vL;
${RUIDO}
void main(){
  vec2 casa = position.xy*vec2(uLarg, uAlt) + vec2(0., uY);      // -1..1
  float at = clamp(uMonta*1.7 - aSorte.x*.35 - (position.x*.5+.5)*.35, 0., 1.); at = 1.-pow(1.-at,3.);
  vec2 longe = casa + vec2(-1.1-aSorte.y*1.3, (aSorte.z-.5)*.9 + sin(aSorte.w*6.28)*.25);
  vec2 p = mix(longe, casa, at);
  p.y += (1.-at)*sin(at*5.+aSorte.w*6.)*.10;
  // brisa constante: poucos grãos escapam
  float solto = step(.90,aSorte.w);
  float vida = fract(uT*.10*(.6+aSorte.y)+aSorte.z);
  p += solto*vec2(vida*.55, (ruido(vec2(casa.x*3.+uT*.3,aSorte.y*9.))-.45)*.34*vida)*at;
  p += (vec2(ruido(casa*9.+uT*.5),ruido(casa*9.-uT*.5+7.))-.5)*.006;
  // sopro do ponteiro
  vec4 r = texture2D(uRastro, casa*.5+.5);
  p += r.gb*(.10+.55*aSorte.y*aSorte.y)*vec2(1.,1.) ;
  p += (aSorte.xy-.5)*length(r.gb)*.16;
  // mergulho: os grãos passam pela câmera
  float v = uVai*uVai;
  p *= 1. + v*(1.5+9.*aSorte.y);
  p += (aSorte.zw-.5)*v*.8;
  vA = mix(.95, 1.-vida, solto)*(1.-smoothstep(.55,1.,uVai))*smoothstep(0.,.10,at+.02);
  vL = .66 + .40*aSorte.z;
  gl_Position = vec4(p, 0., 1.);
  gl_PointSize = uPonto*(.75+.75*aSorte.x)*(1.+v*3.);
}`;
export const fTitulo = /* glsl */`
precision mediump float;
varying float vA; varying float vL;
uniform vec3 uCor;
void main(){ vec2 d = gl_PointCoord-.5; if(dot(d,d)>.25) discard; gl_FragColor = vec4(uCor*vL, vA); }`;

/* Grãos soltos no ar, em todas as cenas */
export const vAr = /* glsl */`
precision highp float;
attribute vec4 aSorte;
uniform sampler2D uRastro;
uniform float uT, uVento, uPonto, uRola;
varying float vA;
${RUIDO}
void main(){
  float vel = .03+.10*aSorte.x;
  vec2 p;
  p.x = fract(aSorte.y + uT*vel*uVento)*2.3-1.15;
  p.y = fract(aSorte.z + uRola*(.10+.35*aSorte.x) + sin(uT*.3+aSorte.w*6.28)*.02)*2.2-1.1;
  p.y += (ruido(vec2(p.x*1.6-uT*.12, aSorte.w*8.))-.5)*.30;
  vec4 r = texture2D(uRastro, clamp(p*.5+.5,0.,1.));
  p += r.gb*(.12+.5*aSorte.w);
  vA = (.18+.62*aSorte.x)*smoothstep(1.12,.9,abs(p.x));
  gl_Position = vec4(p,0.,1.);
  gl_PointSize = uPonto*(.6+2.6*aSorte.x*aSorte.x*aSorte.w);
}`;
export const fAr = /* glsl */`
precision mediump float;
varying float vA; uniform vec3 uCor; uniform float uForca;
void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(uCor, vA*uForca*smoothstep(.5,.12,d)); }`;

export { RUIDO };
