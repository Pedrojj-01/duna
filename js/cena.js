// Junta tudo numa tela só: planeta, fotos, areia, título, poeira e o ato em 3D.
import * as T from '../vendor/three.js';
import * as S from './sombras.js';
import { criarVerme } from './verme.js';

const f = (nome, w, h, horizonte, foco, vento, areia, extra = {}) => ({ nome, w, h, horizonte, foco, vento, areia, sulco: 1, calor: 0, veu: .5, topo: 0, ...extra });
export const FOTOS = {
  aurora: f('aurora', 3000, 2250, .80, [.52, .62, .40], .55, [.84, .62, .43], { calor: .5, veu: .45, topo: .75 }),
  crista: f('crista', 3000, 2250, .78, [.52, .60, .60], .45, [.95, .72, .48], { calor: .9, veu: .55 }),
  vento: f('vento', 3000, 1967, .71, [.50, .60, .48], 1.0, [.95, .69, .41], { calor: 1.2, veu: .35 }),
  branco: f('branco', 3000, 2009, .69, [.50, .62, .40], .60, [.93, .76, .56], { calor: .7, veu: .0 }),
  grao: f('grao', 3000, 1817, 1.02, [.5, .5, .5], .28, [.86, .62, .40], { veu: .25 }),
  caladan: f('caladan', 3000, 2250, .57, [.5, .62, .62], .0, [.66, .72, .78], { sulco: .5, veu: 1.0, topo: .8 }),
  arrakis: f('arrakis', 3000, 2250, .52, [.45, .56, .22], .5, [.70, .43, .36], { veu: .8, topo: .9 }),
  giedi: f('giedi', 3000, 2309, 1.35, [.40, .68, .36], .0, [.72, .72, .71], { sulco: 0, veu: 1.25, topo: .8 }),
  kaitain: f('kaitain', 3000, 2250, .38, [.44, .56, .37], .0, [.76, .66, .53], { sulco: 0, veu: 1.25, topo: .7 }),
  noite: f('noite', 3000, 2197, .37, [.5, .56, .62], .0, [.17, .19, .34], { sulco: .6, veu: .3 })
};

export async function criarCena(tela, { leve, calmo, base = 'imagens/' }) {
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false;
  let larg = 1, alt = 1, asp = 1, dpr = 1, teto = leve ? 1.5 : 1.6;

  // texturas: primeiro a leve, depois a grande
  const max = r.capabilities.getMaxAnisotropy();
  const ler = async url => {
    const b = await (await fetch(url)).blob(); let img, vira = false;
    try { img = await createImageBitmap(b, { imageOrientation: 'flipY' }); } catch { img = await createImageBitmap(b); vira = true; }
    const t = new T.Texture(img); t.flipY = vira; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = Math.min(4, max); t.needsUpdate = true; return t;
  };
  const lisa = c => { const t = new T.DataTexture(new Uint8Array([...c.map(v => v * 200), 255]), 1, 1); t.needsUpdate = true; return t; };
  const tex = {}; for (const k in FOTOS) tex[k] = lisa(FOTOS[k].areia); tex.orbita = lisa([.6, .4, .25]);
  const usar = (k, t) => { if (k === 'orbita') { t.wrapS = t.wrapT = T.MirroredRepeatWrapping; } r.initTexture(t); const velha = tex[k]; tex[k] = t; if (k === 'orbita') { uPlan.uTex.value = t; verme?.cena.traverse(o => { const u = o.material?.uniforms?.uPele; if (u) u.value = t; }); } velha.dispose(); };

  const quad = new T.PlaneGeometry(2, 2), cam = new T.Camera();
  const folha = (frag, uniforms, op = {}) => { const m = new T.Mesh(quad, new T.ShaderMaterial({ vertexShader: S.vQuadro, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...op })); m.frustumCulled = false; const c = new T.Scene(); c.add(m); return { m, c, u: uniforms }; };
  const v = x => ({ value: x });

  // rastro do ponteiro
  const alvoRT = () => new T.WebGLRenderTarget(256, 160, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  let ra = alvoRT(), rb = alvoRT();
  const uRas = { uAntes: v(null), uDe: v(new T.Vector2()), uPara: v(new T.Vector2()), uVel: v(new T.Vector2()), uAspecto: v(1), uForca: v(0), uRaio: v(.05), uCava: v(0), uSopro: v(.02) };
  const ras = folha(S.fRastro, uRas);

  const uFoto = { uA: v(tex.aurora), uB: v(tex.crista), uRastro: v(null), uQA: v(new T.Vector4()), uQB: v(new T.Vector4()), uPA: v(new T.Vector3()), uPB: v(new T.Vector3()), uCA: v(new T.Vector3()), uCB: v(new T.Vector3()), uRato: v(new T.Vector2()), uMix: v(0), uTopo: v(0), uVeuAlto: v(.62), uT: v(0), uAspecto: v(1), uSulco: v(1), uEspec: v(0), uAbre: v(0), uCalor: v(0), uTremor: v(0), uLuas: v(0), uVeu: v(.5), uBrilho: v(1), uSinal: v(new T.Vector4(0, 0, 0, 1)) };
  const foto = folha(S.fFoto, uFoto);
  const uPlan = { uTex: v(tex.orbita), uAspecto: v(1), uT: v(0), uDist: v(2.2), uMergulho: v(0), uTremor: v(0), uGiro: v(0), uRato: v(new T.Vector2()), uCentro: v(new T.Vector2(0, -.55)) };
  const plan = folha(S.fPlaneta, uPlan);

  const sobre = new T.Scene();
  const uAr = { uRastro: v(null), uT: v(0), uVento: v(1), uPonto: v(2), uRola: v(0), uCor: v(new T.Vector3(1, .85, .65)), uForca: v(.6) };
  const nAr = leve ? 260 : 620, gAr = new T.BufferGeometry(); gAr.setAttribute('position', new T.BufferAttribute(new Float32Array(nAr * 3), 3)); gAr.setAttribute('aSorte', new T.BufferAttribute(Float32Array.from({ length: nAr * 4 }, Math.random), 4));
  const ar = new T.Points(gAr, new T.ShaderMaterial({ vertexShader: S.vAr, fragmentShader: S.fAr, uniforms: uAr, transparent: true, depthTest: false, depthWrite: false })); ar.frustumCulled = false; ar.renderOrder = 1; sobre.add(ar);

  const uTit = { uRastro: v(null), uT: v(0), uMonta: v(0), uVai: v(0), uAspecto: v(1), uPonto: v(2), uLarg: v(.8), uAlt: v(.2), uY: v(.42), uCor: v(new T.Vector3(1, .90, .75)) };
  let titulo = null, molde = null;
  async function moldar(alto) {
    if (molde === alto) return; molde = alto;
    const img = await createImageBitmap(await (await fetch(base + (alto ? 'titulo-alto.png' : 'titulo-largo.png'))).blob());
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data;
    const dentro = []; for (let i = 0; i < c.width * c.height; i++) if (d[i * 4] > 120) dentro.push(i);
    const n = leve ? 17000 : 40000, p = new Float32Array(n * 3), s = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const k = dentro[Math.random() * dentro.length | 0]; p[i * 3] = ((k % c.width) + Math.random()) / c.width * 2 - 1; p[i * 3 + 1] = 1 - ((k / c.width | 0) + Math.random()) / c.height * 2; for (let j = 0; j < 4; j++) s[i * 4 + j] = Math.random(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aSorte', new T.BufferAttribute(s, 4));
    if (titulo) { sobre.remove(titulo); titulo.geometry.dispose(); }
    titulo = new T.Points(g, new T.ShaderMaterial({ vertexShader: S.vTitulo, fragmentShader: S.fTitulo, uniforms: uTit, transparent: true, depthTest: false, depthWrite: false })); titulo.frustumCulled = false; titulo.renderOrder = 2; titulo.userData.razao = c.width / c.height; sobre.add(titulo); medirTitulo();
  }
  function medirTitulo() { if (!titulo) return; const W = asp < .8 ? .86 : Math.min(.80, 1.62 / asp * .9 + .02); uTit.uLarg.value = W; uTit.uAlt.value = W * asp / titulo.userData.razao; uTit.uY.value = asp < .8 ? .43 : .42; }

  const uPo = { uQ: v(0), uT: v(0), uAspecto: v(1), uEscuro: v(0), uCor: v(new T.Vector3(.86, .63, .40)) };
  const po = folha(S.fPoeira, uPo, { transparent: true });

  let verme = null;
  const pegarVerme = () => verme ??= criarVerme({ pele: tex.orbita, leve });

  function medir() {
    larg = innerWidth; alt = tela.clientHeight || innerHeight; asp = larg / alt; dpr = Math.min(devicePixelRatio || 1, teto);
    r.setPixelRatio(dpr); r.setSize(larg, alt, false);
    for (const u of [uRas, uFoto, uPlan, uPo, uTit]) u.uAspecto.value = asp;
    uAr.uPonto.value = 2.1 * dpr; uTit.uPonto.value = (asp < .8 ? 1.3 : 1.55) * dpr * Math.max(1, Math.min(1.7, larg / 1500)); moldar(asp < .8); medirTitulo();
  }
  function recorte(k, q) {
    const m = FOTOS[k], ai = m.w / m.h; let sx = 1, sy = 1; if (asp > ai) sy = ai / asp; else sx = asp / ai; sx *= .955; sy *= .955;
    const fx = asp < .8 ? m.foco[2] : m.foco[0]; q.set(Math.min(1 - sx / 2, Math.max(sx / 2, fx)), Math.min(1 - sy / 2, Math.max(sy / 2, m.foco[1])), sx, sy);
  }

  const mist = (a, b, t) => a + (b - a) * t;
  let lentos = 0, quadros = 0;
  return {
    r, FOTOS, medir, pegarVerme, get verme() { return verme; }, get dpr() { return dpr; },
    async carregar(aviso) {
      const nomes = ['orbita', ...Object.keys(FOTOS)]; let n = 0;
      const pega = async (k, s) => { try { usar(k, await ler(base + k + s + '.webp')); } catch (e) { console.warn('foto', k, e); } };
      await Promise.all(['orbita', 'aurora'].map(async k => { await pega(k, '-p'); aviso?.(++n / 3); })); await moldar(asp < .8); aviso?.(1);
      (async () => { for (const k of nomes.slice(2)) await pega(k, '-p'); if (larg * dpr > 1300) for (const k of nomes) { await pega(k, ''); await new Promise(z => setTimeout(z, 120)); } })();
    },
    quadro(E, dt, t) {
      // rastro
      const p = E.ponteiro; uRas.uAntes.value = ra.texture; uRas.uDe.value.set(p.ax, p.ay); uRas.uPara.value.set(p.x, p.y);
      const vx = (p.x - p.ax) / Math.max(dt, .008), vy = (p.y - p.ay) / Math.max(dt, .008); const vel = Math.hypot(vx * asp, vy);
      uRas.uVel.value.set(Math.max(-1, Math.min(1, vx * .12)), Math.max(-1, Math.min(1, vy * .12))); uRas.uForca.value = p.ativo ? Math.min(1, vel * 1.6) : 0;
      uRas.uCava.value = E.espec; uRas.uSopro.value = E.espec > .5 ? .0007 : .03; uRas.uRaio.value = E.espec > .5 ? (asp < .8 ? .062 : .085) : .036;
      p.ax = p.x; p.ay = p.y; r.setRenderTarget(rb); r.render(ras.c, cam); r.setRenderTarget(null);[ra, rb] = [rb, ra];
      uFoto.uRastro.value = uAr.uRastro.value = uTit.uRastro.value = ra.texture;

      r.clear();
      if (E.motor === 'planeta') {
        uPlan.uT.value = t; uPlan.uDist.value = E.dist; uPlan.uMergulho.value = E.mergulho; uPlan.uTremor.value = E.tremor; uPlan.uGiro.value = t * .012 + E.mergulho * .12; uPlan.uRato.value.copy(E.rato); uPlan.uCentro.value.set(0, mist(-.55, 0, E.mergulho)); r.render(plan.c, cam);
      } else if (E.motor === 'verme') {
        const V = pegarVerme(); V.quadro(dt, t, E.rato, asp, dpr, calmo); r.render(V.cena, V.cam);
      } else {
        const a = FOTOS[E.a], b = FOTOS[E.b]; uFoto.uA.value = tex[E.a]; uFoto.uB.value = tex[E.b]; recorte(E.a, uFoto.uQA.value); recorte(E.b, uFoto.uQB.value);
        uFoto.uPA.value.set(a.horizonte, E.pa, a.vento * E.ventania); uFoto.uPB.value.set(b.horizonte, E.pb, b.vento * E.ventania); uFoto.uCA.value.fromArray(a.areia); uFoto.uCB.value.fromArray(b.areia);
        uFoto.uMix.value = E.mix; uFoto.uVeuAlto.value = asp < .8 ? 1.02 : .66; uFoto.uT.value = t; uFoto.uRato.value.copy(E.rato); uFoto.uSulco.value = mist(a.sulco, b.sulco, E.mix); uFoto.uCalor.value = calmo ? 0 : mist(a.calor, b.calor, E.mix); uFoto.uVeu.value = mist(a.veu, b.veu, E.mix) + E.abre * E.espec * .75; uFoto.uTopo.value = mist(a.topo, b.topo, E.mix) * (asp < .8 ? .8 : 1);
        uFoto.uEspec.value = E.espec; uFoto.uAbre.value = E.abre; uFoto.uTremor.value = E.tremor; uFoto.uLuas.value = E.luas; uFoto.uBrilho.value = E.brilho; uFoto.uSinal.value.copy(E.sinal); r.render(foto.c, cam);
      }
      uAr.uT.value = t; uAr.uRola.value = E.rola; uAr.uVento.value = 1; uAr.uForca.value = E.ar; uAr.uCor.value.lerp(E.corAr, .05);
      uTit.uT.value = t; uTit.uMonta.value = E.monta; uTit.uVai.value = E.vai; if (titulo) titulo.visible = E.motor === 'planeta';
      r.render(sobre, cam);
      if (E.poeira > .001 || E.escuro > .001) { uPo.uQ.value = E.poeira; uPo.uT.value = t; uPo.uEscuro.value = E.escuro; uPo.uCor.value.copy(E.corPoeira); r.render(po.c, cam); }
      // se a máquina não acompanha, baixa a nitidez aos poucos
      if (document.visibilityState === 'visible' && dt < .2) { quadros++; if (dt > .027) lentos++; if (quadros > 90) { if (lentos > 50 && teto > .8) { teto = Math.max(.8, teto * .8); medir(); } quadros = lentos = 0; } }
    }
  };
}
