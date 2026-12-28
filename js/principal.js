import Lenis from '../vendor/lenis.js';
import { criarSom } from './som.js';
import { criarSismografo } from './sismografo.js';
import { creditos } from './creditos.js';
import { criarHistoria } from './historia.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mist = (a, b, t) => a + (b - a) * t;
const corpo = document.body, raiz = document.documentElement;
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const toque = matchMedia('(pointer:coarse)').matches; const leve = toque || innerWidth < 760;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

$('#creditos').innerHTML = creditos.map(c => `<li><a href="${c.pagina}" target="_blank" rel="noopener">${c.titulo}</a>, ${c.autor}, <a href="${c.link}" target="_blank" rel="noopener">${c.licenca}</a></li>`).join('');

const lenis = new Lenis({ lerp: calmo ? 1 : .085, smoothWheel: !calmo, wheelMultiplier: .9, autoRaf: false, anchors: false });
const som = criarSom(); const traco = criarSismografo($('#traco'), calmo);

/* ---------- estado ---------- */
const vetor = (x = 0, y = 0, z = 0, w) => ({ x, y, z, w });
const E = {
  motor: 'planeta', a: 'aurora', b: 'crista', mix: 0, pa: 0, pb: 0, ventania: 1, espec: 0, abre: 0, tremor: 0, luas: 0, brilho: 1, rola: 0, ar: .5,
  dist: 2.2, mergulho: 0, monta: 0, vai: 0, poeira: 0, escuro: 1, corPoeira: vetor(.86, .63, .40), corAr: vetor(1, .85, .65), sinal: vetor(-1, .3, 0, 1),
  rato: vetor(), ponteiro: { x: .5, y: .5, ax: .5, ay: .5, ativo: false }
};
let fase = 'orbita', cena = null, segura = 0, segurando = false, poeiraExtra = 0, escuroExtra = 1, tremorPasso = 0, pronto = false;
const alvoRato = vetor(); let vh = innerHeight;

/* ---------- mapa dos trechos ---------- */
const partes = ['#pouso', ...$$('.trecho'), '#especiaria', '#mundos', '#historia', '#verme', '#noite'].map(x => typeof x === 'string' ? $(x) : x).map(el => ({ el, id: el.id, foto: el.dataset.foto, tom: el.dataset.tom || 'claro', topoTom: el.dataset.topo || el.dataset.tom || 'claro', motor: el.dataset.motor || (el.id === 'pouso' ? 'planeta' : el.id === 'verme' ? 'verme' : 'foto'), falas: $$('.fala h2,.fala p', el), topo: 0, alt: 1 }));
const porId = Object.fromEntries(partes.filter(p => p.id).map(p => [p.id, p]));
function medirPartes() { vh = innerHeight; for (const p of partes) { const b = p.el.getBoundingClientRect(); p.topo = b.top + scrollY; p.alt = b.height; } }
function medir() { medirPartes(); cena?.medir(); traco.medir(); }
const historia = criarHistoria({ lenis, calmo, aoMudar: () => { medirPartes(); if (fase === 'solo') lenis.resize(); } });

// Até onde o título "Arrakis" pode esticar sem passar da margem.
let esticaMax = 150;
const medirEstica = () => {
  const h = $('.estica'), antes = h.style.fontStretch, w = h.style.width, margem = h.getBoundingClientRect().left, tela = document.documentElement.clientWidth;
  h.style.width = 'max-content'; h.style.transition = 'none';
  for (esticaMax = 150; esticaMax > 60; esticaMax -= 5) { h.style.fontStretch = esticaMax + '%'; if (h.offsetWidth <= tela - 2 * margem) break; }
  h.style.fontStretch = antes; h.style.width = w;
  if (calmo) h.style.setProperty('--l', esticaMax + '%');
  void h.offsetWidth; h.style.transition = '';
};
document.fonts.ready.then(medirEstica); addEventListener('resize', medirEstica);

const trancar = v => { for (const p of partes.slice(1)) p.el.inert = v; $('.rodape').inert = v; }; trancar(true);

/* ---------- textos e avisos ---------- */
const aviso = $('#aviso'); let tAviso = 0;
function avisar(txt, ms = 2600) { if (aviso.textContent !== txt) aviso.textContent = txt; aviso.classList.add('viva'); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove('viva'), ms); }

/* ---------- som ---------- */
const bSom = $('#som'); bSom.addEventListener('click', () => { const l = som.alternar(); bSom.setAttribute('aria-pressed', l); $('span', bSom).textContent = l ? 'Som ligado' : 'Som desligado'; });

/* ---------- pouso ---------- */
const bSeg = $('#segure');
const comeca = () => { if (fase !== 'orbita' || !pronto) return; segurando = true; bSeg.classList.add('vai'); if (som.ligado) som.abrir(); };
const solta = () => { segurando = false; bSeg.classList.remove('vai'); };
bSeg.addEventListener('pointerdown', e => { e.preventDefault(); bSeg.setPointerCapture?.(e.pointerId); bSeg.focus({ preventScroll: true }); if (fase === 'solo') return ir('#arrakis'); comeca(); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) bSeg.addEventListener(n, solta);
bSeg.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (fase === 'solo') return ir('#arrakis'); if (!e.repeat) comeca(); } });
bSeg.addEventListener('keyup', solta);
bSeg.addEventListener('click', e => { if (e.detail === 0 && fase === 'orbita') { if (som.ligado) som.abrir(); descer(); } });
bSeg.addEventListener('contextmenu', e => e.preventDefault());
let tChama = 0; const chama = () => { if (fase !== 'orbita' || segurando) return; const a = performance.now(); if (a - tChama < 900) return; tChama = a; bSeg.classList.remove('chama'); void bSeg.offsetWidth; bSeg.classList.add('chama'); };
addEventListener('wheel', e => { if (fase === 'orbita' && pronto) { if (e.deltaY > 0) { segura = Math.min(1, segura + e.deltaY / 2600); if (segura >= 1) descer(); } chama(); } }, { passive: true });
addEventListener('touchmove', () => { if (fase === 'orbita') chama(); }, { passive: true });
let tDesce = 0;
function descer() { if (fase !== 'orbita') return; fase = 'descendo'; tDesce = 0; segurando = false; segura = 1; corpo.classList.add('descendo'); som.mergulho(); cena?.carregarResto?.(); }
function chegar(alvo = '#arrakis', seco = false) {
  fase = 'solo'; corpo.classList.remove('preso', 'descendo'); trancar(false); corpo.classList.add('no-chao'); bSeg.querySelector('span').textContent = 'Voltar para o deserto'; segura = 0; medir(); lenis.start(); lenis.resize();
  lenis.scrollTo($(alvo), { immediate: true, force: true }); poeiraExtra = seco ? .6 : 1; E.mergulho = 0; E.vai = 0; E.dist = 2.2;
}
function ir(alvo) { const el = $(alvo); if (!el) return; if (fase !== 'solo') return chegar(alvo, true); const p = porId[el.id]; const longe = Math.abs(p.topo - scrollY) > vh * 2.2; if (longe && !calmo) { cobrir(() => lenis.scrollTo(p.topo + (el.id === 'especiaria' || el.id === 'mundos' ? 2 : 0), { immediate: true, force: true })); } else lenis.scrollTo(p.topo, { duration: calmo ? 0 : 1.4, immediate: calmo }); }
let cobre = null; function cobrir(faz) { cobre = { t: 0, faz, feito: false }; corpo.classList.add('cobrindo'); }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); if (verme.evento) return; ir(a.getAttribute('href')); });
$('#de-novo').addEventListener('click', () => { reiniciarVerme(); ir('#arrakis'); });

/* ---------- ponteiro ---------- */
const P = E.ponteiro; let ultMov = 0, arrasta = null;
const mover = (cx, cy) => { P.x = cx / innerWidth; P.y = 1 - cy / innerHeight; if (!P.ativo) { P.ax = P.x; P.ay = P.y; P.ativo = true; } alvoRato.x = P.x * 2 - 1; alvoRato.y = P.y * 2 - 1; ultMov = performance.now(); cavarEm(P.x, P.y); };
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') mover(e.clientX, e.clientY); }, { passive: true });
addEventListener('touchstart', e => { const t = e.touches[0]; P.ativo = false; mover(t.clientX, t.clientY); }, { passive: true });
addEventListener('touchmove', e => { const t = e.touches[0]; mover(t.clientX, t.clientY); }, { passive: true });
addEventListener('touchend', () => { P.ativo = false; }, { passive: true });
document.addEventListener('pointerleave', () => { P.ativo = false; });

/* ---------- especiaria ---------- */
const GX = 22, GY = 13; let malha = new Uint8Array(GX * GY), achou = false, tAchou = -1; const elEsp = $('#especiaria');
const naEspec = () => atual?.id === 'especiaria';
function cavarEm(x, y) { if (!naEspec() || fase !== 'solo' || achou) return; const r = innerWidth < 760 ? .14 : .085; const as = innerWidth / vh; let n = 0; for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const k = j * GX + i; if (!malha[k]) { const dx = ((i + .5) / GX - x) * as, dy = (j + .5) / GY - y; if (dx * dx + dy * dy < r * r) malha[k] = 1; } n += malha[k]; } if (n / (GX * GY) > (innerWidth < 760 ? .30 : .24)) achar(); }
function achar() { if (achou) return; achou = true; tAchou = 0; elEsp.classList.add('achou'); corpo.classList.add('ibad'); som.olhos(); traco.golpe(.8); }
let mao = null; $('#cavar').addEventListener('click', () => { mao = { t: 0 }; });

/* ---------- mundos ---------- */
const abas = $$('.mundos-lista button'), folhas = $$('.mundos-textos article'); let mundo = 0, mundoDe = 0, tMundo = 9;
function pintarMundo() { abas.forEach((b, i) => { b.setAttribute('aria-selected', i === mundo); b.tabIndex = i === mundo ? 0 : -1; }); folhas.forEach((f, i) => f.classList.toggle('vivo', i === mundo)); }
function trocarMundo(i) { if (i === mundo) return; mundoDe = mundo; mundo = i; tMundo = 0; pintarMundo(); if (fase === 'solo') { traco.golpe(.45); som.passo(); } }
function irMundo(i, foca) { i = lim(i, 0, 3); const p = porId.mundos; const y = p.topo + (p.alt - vh) * ((i + .5) / 4); lenis.scrollTo(y, { duration: calmo ? 0 : .9, immediate: calmo, force: true }); trocarMundo(i); travaMundo = performance.now() + 1000; if (foca) abas[i].focus({ preventScroll: true }); }
let travaMundo = 0; pintarMundo();
abas.forEach((b, i) => b.addEventListener('click', () => irMundo(i)));
$('.mundos-lista').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); irMundo(mundo + d, true); } });
addEventListener('keydown', e => { if (atual?.id === 'mundos' && !e.target.closest('.mundos-lista') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); irMundo(mundo + (e.key === 'ArrowRight' ? 1 : -1)); } });
const palcoM = $('#mundos .palco');
palcoM.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; arrasta = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', e => { if (!arrasta) return; const dx = e.clientX - arrasta.x, dy = e.clientY - arrasta.y; arrasta = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) irMundo(mundo + (dx < 0 ? 1 : -1)); });
addEventListener('pointercancel', () => { arrasta = null; });

/* ---------- verme ---------- */
if (toque) $('#verme-dica').textContent = 'Este é o martelador. Toque no botão oito vezes, sempre no mesmo compasso, e o verme vem.';
const bBat = $('#bater'), dica = $('#verme-dica'), dicaIni = dica.textContent; const arco = $('#bater svg'); const TOTAL = 8;
arco.innerHTML = Array.from({ length: TOTAL }, (_, i) => { const a0 = (i / TOTAL) * 6.2832 + .09, a1 = ((i + 1) / TOTAL) * 6.2832 - .09, R = 94; return `<path d="M${100 + R * Math.cos(a0)} ${100 + R * Math.sin(a0)}A${R} ${R} 0 0 1 ${100 + R * Math.cos(a1)} ${100 + R * Math.sin(a1)}"/>`; }).join('');
const verme = { n: 0, ult: 0, ref: 0, evento: false, rugiu: false, feito: false }; const longe = ['', '7 km', '6 km', '5 km', '4 km', '3 km', '2 km', '1 km'];
function pintarBatidas() { $$('path', arco).forEach((p, i) => p.classList.toggle('sim', i < verme.n)); }
function bater() {
  if (verme.evento || !pronto || atual?.id !== 'verme') return; if (som.ligado) som.abrir(); const a = performance.now(), d = a - verme.ult; let firme = true;
  if (!verme.n || d > 2600) { if (verme.n) dica.textContent = 'Demorou demais e ele perdeu o rastro. Recomece a contagem.'; verme.n = 1; verme.ref = 0; bBat.classList.remove('compasso'); if (!verme.ult || d > 9000) dica.textContent = 'Boa. Agora repita no mesmo intervalo.'; }
  else if (verme.n === 1) { if (d < 230) return; verme.ref = d; verme.n = 2; bBat.style.setProperty('--ritmo', d + 'ms'); bBat.classList.remove('compasso'); void bBat.offsetWidth; if (!calmo) bBat.classList.add('compasso'); dica.textContent = 'Esse é o seu compasso. Siga o anel que fecha no botão.'; }
  else { const erro = Math.abs(d - verme.ref) / verme.ref; firme = erro < .27; if (firme) { verme.n++; verme.ref = mist(verme.ref, d, .25); bBat.style.setProperty('--ritmo', verme.ref + 'ms'); bBat.classList.remove('compasso'); void bBat.offsetWidth; if (!calmo) bBat.classList.add('compasso'); if (verme.n < TOTAL) dica.textContent = `Ele ouviu. Está a ${longe[verme.n]}.`; } else { verme.n = Math.max(2, verme.n - 1); dica.textContent = d < verme.ref ? 'Rápido demais. Espere o anel fechar.' : 'Atrasou. Bata quando o anel fechar.'; } }
  verme.ult = a; pintarBatidas(); som.batida(firme); traco.golpe(firme ? 1 : .5); cena?.pegarVerme().bater(verme.n); bBat.classList.add('bate'); setTimeout(() => bBat.classList.remove('bate'), 110);
  if (navigator.vibrate && toque) navigator.vibrate(firme ? 28 : 12); if (verme.n >= TOTAL) chamarVerme();
}
bBat.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); bBat.focus({ preventScroll: true }); bater(); });
bBat.addEventListener('click', e => { if (e.detail === 0 && !teclou) bater(); teclou = false; }); let teclou = false;
addEventListener('keydown', e => { if (e.key !== ' ' || atual?.id !== 'verme' || fase !== 'solo') return; const b = e.target.closest?.('button,a,summary'); if (b && b !== bBat) return; e.preventDefault(); if (!e.repeat) { teclou = b === bBat; bater(); } });
function chamarVerme() { verme.evento = true; verme.rugiu = false; dica.textContent = 'Ele está aqui.'; bBat.classList.remove('compasso'); if (!cena) { setTimeout(fimVerme, 1600); return; } corpo.classList.add('vindo'); lenis.scrollTo(porId.verme.topo + (porId.verme.alt - vh) * .4, { duration: .5, force: true, lock: true }); setTimeout(() => lenis.stop(), 520); cena.pegarVerme().chamar(); }
function fimVerme() { verme.evento = false; verme.feito = true; corpo.classList.remove('vindo'); escuroExtra = 1; lenis.start(); lenis.scrollTo(porId.noite.topo + 2, { immediate: true, force: true }); setTimeout(reiniciarVerme, 400); }
function reiniciarVerme() { Object.assign(verme, { n: 0, ult: 0, ref: 0, evento: false, rugiu: false }); dica.textContent = dicaIni; pintarBatidas(); bBat.classList.remove('compasso'); corpo.classList.remove('vindo'); cena?.verme?.zerar(); }
addEventListener('keydown', e => { if (e.key === 'Escape' && verme.evento) fimVerme(); });

/* ---------- passo sem ritmo ---------- */
let andado = 0, ultY = 0, tPasso = 0, perigo = 0, passos = [], ladoPe = 1, sinalT = -1;
function andar(y) {
  const dy = Math.abs(y - ultY); ultY = y; if (fase !== 'solo' || dy > vh * .9) return; const terra = atual && atual.motor === 'foto' && atual.id !== 'mundos' && atual.id !== 'noite'; if (!terra) return; andado += dy; const passada = Math.max(110, vh * .17); if (andado < passada) return; andado = 0;
  const a = performance.now(), d = a - tPasso; tPasso = a; som.passo(); ladoPe *= -1; tremorPasso = 1; traco.golpe(.26 + Math.random() * .12);
  if (atual.id === 'especiaria') return; if (d > 1500) { passos = []; perigo = Math.max(0, perigo - .3); return; } passos.push(d); if (passos.length > 6) passos.shift(); if (passos.length < 4) return;
  const m = passos.reduce((s, v) => s + v, 0) / passos.length, cv = Math.sqrt(passos.reduce((s, v) => s + (v - m) ** 2, 0) / passos.length) / m;
  if (cv < .24) { perigo = Math.min(1, perigo + .13); if (perigo >= 1 && sinalT < 0) { sinalT = 0; perigo = .45; passos = []; avisar('Sinal de verme. Pare de andar.', 4200); som.batida(true); } else if (perigo > .42) avisar('Você está marcando ritmo. Varie o passo.'); }
  else { if (perigo > .42) avisar('Passo quebrado. A areia parou de escutar.'); perigo = Math.max(0, perigo - .16); }
}

/* ---------- laço ---------- */
let atual = null, antes = 0, tempo = 0, falaMax = 0; const links = $$('.rodape nav a');
function copiar(v, a, k) { v.x += (a[0] - v.x) * k; v.y += (a[1] - v.y) * k; v.z += (a[2] - v.z) * k; }
function quadro(agora) {
  requestAnimationFrame(quadro); let dt = Math.min(.1, (agora - antes) / 1000 || .016); const dtr = (agora - antes) / 1000; antes = agora; tempo += dt; lenis.raf(agora);
  const y = scrollY, c = y + vh / 2; andar(y);
  E.rato.x += (alvoRato.x - E.rato.x) * Math.min(1, dt * 3.2); E.rato.y += (alvoRato.y - E.rato.y) * Math.min(1, dt * 3.2);
  let i = 0; while (i < partes.length - 1 && partes[i + 1].topo <= c) i++; const p = partes[i]; if (p !== atual) { atual = p; if (p.id !== 'pouso' || fase === 'solo') { corpo.dataset.tom = p.tom; } const alvo = p.classe || p.id || 'arrakis'; links.forEach(l => { const s = l.hash.slice(1) === (partes.indexOf(p) > 0 && partes.indexOf(p) < 5 ? 'arrakis' : alvo); s ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); }); }

  /* cabeçalho e rodapé seguem o que está debaixo deles, porque a história é uma página opaca */
  if (p.id !== 'pouso' || fase === 'solo') { const h = porId.historia, dentro = v => v >= h.topo && v < h.topo + h.alt, t = dentro(y + 50) ? h : p === h ? partes[partes.indexOf(h) + (y + 50 < h.topo ? -1 : 1)] : p; if (corpo.dataset.topo !== t.topoTom) corpo.dataset.topo = t.topoTom; corpo.classList.toggle('na-historia', fase === 'solo' && dentro(y + vh - 40)); }

  /* pouso */
  if (fase === 'orbita') { segura = lim(segura + (segurando ? dt / 1.35 : -dt * .8)); E.monta = Math.min(1, E.monta + dt / (calmo ? .2 : 2.6) * (pronto ? 1 : 0)); if (segura >= 1) descer(); E.dist = 2.2 - .20 * suave(0, 1, segura); E.tremor = calmo ? 0 : segura * .35; E.vai = segura * .16; bSeg.style.setProperty('--p', segura); bSeg.style.setProperty('--c', suave(.25, .6, segura)); }
  else if (fase === 'descendo') { tDesce += dt / (calmo ? .6 : 3.1); const k = lim(tDesce); E.mergulho = suave(0, 1, k); E.dist = mist(2.0, 1.012, k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); E.vai = .16 + .84 * suave(0, .55, k); E.tremor = calmo ? 0 : .35 + k * .65; poeiraExtra = suave(.52, .97, k); if (k >= 1) chegar(); }
  else { poeiraExtra = Math.max(0, poeiraExtra - dt / 2.1); E.monta = 1; bSeg.style.setProperty('--p', 0); bSeg.style.setProperty('--c', 0); }
  if (pronto) escuroExtra = Math.max(0, escuroExtra - dt / (verme.feito ? 2.6 : 1.4));
  if (cobre) { cobre.t += dt / .55; if (cobre.t >= 1 && !cobre.feito) { cobre.feito = true; cobre.faz(); poeiraExtra = 1; cobre = null; corpo.classList.remove('cobrindo'); } else poeiraExtra = Math.max(poeiraExtra, suave(0, 1, cobre.t)); }

  /* qual cena, e quanto falta para a próxima */
  const av = q => lim((y + vh - q.topo) / (q.alt + vh)); const fotoDe = q => q.id === 'mundos' ? abas[mundo].dataset.foto : q.foto;
  let vizinho = null, borda = 0; const ate = (p.topo + p.alt - c) / vh, desde = (c - p.topo) / vh; if (i < partes.length - 1 && ate < desde) { vizinho = partes[i + 1]; borda = -ate; } else if (i > 0) { vizinho = partes[i - 1]; borda = desde; }
  let poeira = 0; E.motor = p.motor; if (fase !== 'solo') E.motor = 'planeta';
  if (p.motor === 'foto') {
    if (vizinho && vizinho.motor === 'foto' && Math.abs(borda) < .5) { const antesB = borda < 0; const A = antesB ? p : vizinho, B = antesB ? vizinho : p; E.a = fotoDe(A); E.b = fotoDe(B); E.mix = suave(-.46, .46, borda); E.pa = av(A); E.pb = av(B); }
    else if (p.id === 'mundos') { tMundo += dt / (calmo ? .2 : 1.5); E.a = abas[mundoDe].dataset.foto; E.b = abas[mundo].dataset.foto; E.mix = tMundo >= 1 ? 1 : suave(0, 1, tMundo); E.pa = E.pb = .25 + .25 * av(p) + (E.mix < 1 ? .0 : 0); }
    else { E.a = E.b = p.foto; E.mix = 0; E.pa = E.pb = av(p); }
  }
  if (p.motor === 'pagina' && vizinho) { E.motor = vizinho.motor; if (vizinho.motor === 'foto') { E.a = E.b = fotoDe(vizinho); E.mix = 0; E.pa = E.pb = vizinho.id === 'mundos' ? .25 + .25 * av(vizinho) : av(vizinho); } }
  if (vizinho && fase === 'solo' && vizinho.motor !== 'pagina' && p.motor !== 'pagina' && (vizinho.motor !== 'foto' || p.motor !== 'foto') && Math.abs(borda) < .6) { poeira = 1 - suave(.06, .56, Math.abs(borda)); const par = [p.id, vizinho.id]; copiar(E.corPoeira, par.includes('noite') ? [.22, .17, .20] : par.includes('verme') ? [.90, .71, .49] : [.86, .63, .40], .3); }
  if (p.id === 'mundos') { const q = lim((y - p.topo) / (p.alt - vh)); const n = Math.min(3, Math.floor(q * 4)); if (performance.now() > travaMundo) trocarMundo(n); }
  E.poeira = Math.max(poeira, poeiraExtra); E.rola = y / vh * .35;
  const cE = p.id === 'especiaria' ? 1 : 0; E.espec += (cE - E.espec) * Math.min(1, dt * 5); if (E.espec < .004) E.espec = 0;
  { const h = porId.historia; if (y + vh > h.topo - vh && y < h.topo + h.alt) historia.quadro(y, vh); }
  corpo.classList.toggle('lendo', p.id === 'noite' && y > p.topo + vh * .16);
  E.luas = p.id === 'noite' ? 1 - .85 * suave(.2, .7, (y - p.topo) / vh) : (vizinho?.id === 'noite' ? 1 : 0); E.brilho = 1;
  E.ventania = 1 + (p.foto === 'vento' ? .5 : 0); E.ar = E.motor === 'planeta' ? .12 : p.id === 'noite' ? .16 : p.id === 'mundos' ? (mundo === 0 ? .3 : .42) : p.foto === 'branco' ? .5 : .55;
  copiar(E.corAr, p.id === 'especiaria' ? [1, .58, .24] : p.id === 'mundos' && mundo !== 1 ? [.92, .94, .96] : achou ? [.95, .88, .80] : [1, .85, .65], Math.min(1, dt * 3));

  /* textos cobertos e descobertos pela areia */
  if (!calmo) for (const q of partes) if (q.falas.length && q.topo < y + vh * 1.2 && q.topo + q.alt > y - vh * .2) { const d = (c - q.topo) / vh, r = (q.topo + q.alt - c) / vh; q.falas.forEach((el, k) => { el.style.setProperty('--e', suave(-.02 + k * .10, .46 + k * .12, d).toFixed(3)); el.style.setProperty('--s', (1 - suave(.28 - k * .04, .72 - k * .04, r)).toFixed(3)); }); if (q.id === 'arrakis') q.falas[0].style.setProperty('--l', (50 + (esticaMax - 50) * suave(.05, .95, d)).toFixed(1) + '%'); }
  { const el = $$antes[0], d = (c - porId.especiaria.topo) / vh; if (Math.abs(d) < 4) el.style.setProperty('--e', calmo ? 1 : suave(0, .5, d).toFixed(3)); }
  if (tAchou >= 0) { tAchou += dt; E.abre = calmo ? 1 : 1 - (1 - lim(tAchou / 3.4)) ** 2.2; $$depois.forEach((el, k) => el.style.setProperty('--e', suave(.1 + k * .5, 1.5 + k * .6, tAchou).toFixed(3))); const r = (porId.especiaria.topo + porId.especiaria.alt - c) / vh; $$depois.forEach(el => el.style.setProperty('--s', (1 - suave(.3, .75, r)).toFixed(3))); }

  /* mão que cava sozinha: demonstração e alternativa ao arrasto */
  if (mao) { mao.t += dt; const k = mao.t / 2.6; P.ativo = true; P.x = .12 + .76 * (.5 - .5 * Math.cos(k * 9.4)); P.y = .86 - .62 * k; cavarEm(P.x, P.y); if (k > 1) { mao = null; achar(); P.ativo = false; } }
  else if (naEspec() && !achou && !calmo && agora - ultMov > 2600 && (c - porId.especiaria.topo) / vh > .4) { const k = (agora - ultMov - 2600) / 1000; if (k % 4.2 < 1.5) { const j = (k % 4.2) / 1.5; if (!P.demo) { P.ax = .40; P.ay = .60; } P.demo = P.ativo = true; P.x = .40 + .30 * j; P.y = .60 + .06 * Math.sin(j * 6.3); } else if (P.demo) { P.demo = P.ativo = false; } } else P.demo = false;

  /* perigo, sinal de verme e tremores */
  perigo = Math.max(0, perigo - dt * .055); if (sinalT >= 0) { sinalT += dt / 5.2; const k = sinalT; E.sinal.x = -.25 + 1.5 * k; E.sinal.y = .40 - .06 * Math.sin(k * 3.1); E.sinal.z = (p.motor === 'foto' ? 1 : 0) * suave(0, .12, k) * (1 - suave(.88, 1, k)); if (k >= 1) { sinalT = -1; E.sinal.z = 0; } }
  tremorPasso *= Math.exp(-dt * 7); if (!calmo) E.rato.y += -tremorPasso * .035;
  let fundo = .02 + perigo * .22 + (sinalT >= 0 ? .55 * E.sinal.z : 0) + (fase !== 'solo' ? E.tremor * .5 : 0);
  if (fase === 'solo') E.tremor = calmo ? 0 : (sinalT >= 0 ? .16 * E.sinal.z : 0);
  let g = perigo * .35 + (sinalT >= 0 ? 1.0 * E.sinal.z : 0) + (fase === 'descendo' ? .8 : segura * .5);

  /* verme */
  E.escuro = Math.max(escuroExtra, 0);
  if (E.motor === 'verme' && cena?.verme) { const V = cena.verme.est; if (V.evento >= 0) { E.escuro = Math.max(E.escuro, V.escuro); if (V.evento > 4.1 && !verme.rugiu) { verme.rugiu = true; som.rugido(); } if (V.evento > (calmo ? 6.5 : 8.5)) fimVerme(); g = 1.4; fundo = .25 + V.tremor * .8; } else { g = verme.n / TOTAL * .8; fundo = .02 + verme.n / TOTAL * .28; if (verme.n && !verme.evento && performance.now() - verme.ult > 2600) bBat.classList.remove('compasso'); } }
  som.ambiente({ v: fase !== 'solo' ? (fase === 'descendo' ? .5 : .02) : p.id === 'noite' ? .07 : p.id === 'historia' ? .05 : p.id === 'mundos' ? (mundo === 2 ? .04 : .13) : p.foto === 'vento' ? .36 : .19, g, b: p.id === 'especiaria' ? (achou ? .35 : .16) : 0, e: fase === 'orbita' ? .13 : p.id === 'mundos' ? .08 : p.id === 'noite' ? .06 : .015 });
  const est = getComputedStyle(corpo); if (!quadro.cor || quadro.n++ % 12 === 0) { quadro.n ||= 1; quadro.cor = est.color; quadro.ac = corpo.dataset.tom === 'escuro' ? '#8a3208' : est.getPropertyValue('--acento'); } traco.quadro(dt, fundo, quadro.cor, Math.max(perigo > .3 ? perigo : 0, sinalT >= 0 ? 1 : 0, verme.n / TOTAL), quadro.ac);
  const tapada = p.id === 'historia' && !cobre && y >= p.topo && y + vh <= p.topo + p.alt && poeiraExtra <= 0; if (!tapada) cena?.quadro(E, dt, tempo); if (!cena) semTela(p);
}
const $$antes = $$('.esp-antes h2'), $$depois = $$('.esp-depois h2,.esp-depois p');

/* ---------- sem WebGL: as fotos viram fundo simples ---------- */
let fundoAtual = ''; const elFundo = $('.fundo');
function semTela(p) { const k = p.id === 'pouso' ? 'orbita' : p.id === 'mundos' ? abas[mundo].dataset.foto : p.id === 'verme' ? 'vento' : p.foto || fundoAtual || 'aurora'; if (k !== fundoAtual) { fundoAtual = k; elFundo.style.backgroundImage = `url(imagens/${k}${leve ? '-p' : ''}.webp)`; } }

/* ---------- partida ---------- */
addEventListener('resize', medir); document.fonts?.ready.then(medir);
lenis.stop(); medir();
(async () => {
  try { const { criarCena } = await import('./cena.js'); cena = await criarCena($('#tela'), { leve, calmo }); medir(); await cena.carregar(); setTimeout(() => cena.pegarVerme(), 2500); }
  catch (e) { console.warn('Sem WebGL, usando fotos simples.', e); cena = null; corpo.classList.add('sem-gl'); }
  pronto = true; if (location.hash.length > 1 && porId[location.hash.slice(1)] && location.hash !== '#pouso') chegar(location.hash, true);
})();
requestAnimationFrame(quadro);
if (location.search.includes('teste')) window.__duna = { E, get cena() { return cena; }, verme, get perigo() { return perigo; }, set perigo(v) { perigo = v; }, sinal() { sinalT = 0; }, descer, achar, chamarVerme, irMundo, lenis, partes, historia, vai(id, k = 0) { const q = porId[id]; lenis.scrollTo(q.topo + k * innerHeight, { immediate: true, force: true }); }, get fase() { return fase; }, get atual() { return atual?.id || atual?.foto; } };
