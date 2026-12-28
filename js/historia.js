// A história contada duas vezes: o livro de um lado, os filmes do outro.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };

const cenas = [
  {
    titulo: 'A armadilha',
    foto: { nome: 'nave', w: 1600, h: 2145, alt: 'Pintura de uma nave imensa e oval pousada no deserto, sob um céu vermelho. Pilares de pedra fazem sombra na areia.' },
    livro: ['O Imperador entrega Arrakis ao duque Leto para destruí-lo, e Leto sabe. O leitor sabe ainda mais: o livro conta logo no começo que o traidor é o doutor Yueh, enquanto a suspeita cai em Jessica.', 'O ataque vem do céu. Só a Guilda leva naves de um mundo a outro, e o Barão paga uma fortuna para trazer muito mais tropas do que se esperava. Leto morre tentando matá-lo com um gás escondido num dente.'],
    filme: ['A traição de Yueh é surpresa e só aparece na noite do ataque. As suspeitas contra Jessica somem.', 'No lugar das intrigas, o filme mostra o tamanho da queda: naves enormes descem no escuro e a frota Atreides queima no chão. Leto morre do mesmo jeito, e o Barão escapa por pouco nos dois.']
  },
  {
    titulo: 'A travessia',
    foto: { nome: 'passos', w: 1700, h: 3045, sobe: true, alt: 'Ilustração de dunas vermelhas e alaranjadas sob duas luas. Uma pessoa de capa branca caminha para longe e deixa uma trilha de pegadas.' },
    livro: ['Paul e Jessica fogem num ornitóptero por dentro de uma tempestade e seguem a pé. Herbert descreve o jeito certo de andar: passo, arrasto, pausa, para soar como areia que se mexe sozinha.', 'É nessa fuga que Paul enxerga a guerra que virá em seu nome e conta à mãe que ela é filha do Barão.'],
    filme: ['O passo virou coreografia. Quem criou foi Benjamin Millepied, o mesmo das danças de Cisne Negro.', 'A tempestade e a visão da guerra também estão lá, e Paul culpa a mãe pelo que fizeram com ele. Sobre o Barão ser seu avô, nenhuma palavra até a Parte Dois.']
  },
  {
    titulo: 'Entre os Fremen',
    foto: { nome: 'fremen', w: 2560, h: 2560, alt: 'Pintura de dois Fremen com trajestiladores e máscaras. Os olhos brilham em azul e um deles segura uma lâmina curva.' },
    livro: ['Paul mata Jamis num duelo e chora por ele. Num povo que não desperdiça água, é um gesto enorme. Vira Muad\'Dib.', 'Passam dois anos. Ele e Chani têm um filho, Leto, e Jessica dá à luz Alia, que já nasce com a mente de uma adulta.'],
    filme: ['O duelo com Jamis encerra a Parte Um. Na Parte Dois, tudo cabe em alguns meses: Jessica continua grávida até o fim e conversa com Alia no ventre. Paul e Chani não têm filho.', 'Os Fremen também se dividem. Chani acha que a profecia é invenção das Bene Gesserit. No sul, esperam o messias.']
  },
  {
    titulo: 'O sonho verde',
    foto: { nome: 'sonho', w: 1800, h: 1988, alt: 'Pintura de uma pessoa Fremen com véu verde e olhos azuis. Atrás dela, uma fila de gente de capa caminha pelo deserto e uma máquina voa sob a lua.' },
    livro: ['Os Fremen escondem água debaixo da terra há gerações. É um plano de cientista: Liet-Kynes e o pai calcularam quanto falta para nascer capim, e depois árvores, em Arrakis.', 'Para ninguém descobrir, eles pagam à Guilda em especiaria. É por isso que nenhum satélite vigia o deserto.'],
    filme: ['O plano vira fé. Stilgar mostra a Jessica o reservatório do Sietch Tabr, cheio de água tirada dos mortos. Ninguém bebe dali, nem morrendo de sede.', 'A água espera o messias, que faria do deserto um paraíso verde. Para Chani, é assim que se controla um povo: mandando esperar.']
  },
  {
    titulo: 'Montar o verme',
    foto: { nome: 'cavaleiro', w: 2400, h: 1520, alt: 'Pintura de Paul ajoelhado no dorso de um verme da areia, com um gancho comprido em cada mão.' },
    livro: ['A prova vem tarde, quando Paul já comanda ataques e tem fama de profeta. É o que falta para ele ser Fremen por inteiro.', 'Logo depois, os jovens querem que ele mate Stilgar e tome o comando, como manda o costume. Paul se recusa.'],
    filme: ['A prova vem cedo, enquanto Paul ainda aprende a viver no deserto. O verme que atende é imenso.', 'Chani vê um rapaz que aprendeu. Stilgar vê mais um sinal do messias. É essa diferença que move o resto do filme.']
  },
  {
    titulo: 'O profeta',
    foto: { nome: 'profeta', w: 2400, h: 1750, alt: 'Pintura em vermelho: Paul de braços abertos sobre uma pedra, diante de uma multidão Fremen que ergue facas curvas sob globos de luz.' },
    livro: ['Diante das tribos, Paul muda a lei: ninguém quebra a própria faca antes da batalha, então Stilgar vive.', 'Só depois ele bebe a Água da Vida, escondido, e passa três semanas como morto até Chani entender como acordá-lo. Que é neto do Barão, já sabia desde a fuga para o deserto.'],
    filme: ['A ordem se inverte. Paul evita o sul porque já viu a guerra santa que o espera lá. Quando Feyd-Rautha destrói o Sietch Tabr, ele cede.', 'Bebe a Água da Vida, descobre que é neto do Barão e só então fala às tribos, como o messias que dizia não ser.']
  },
  {
    titulo: 'O trono',
    foto: { nome: 'lisan', w: 1800, h: 2338, alt: 'Pintura de Paul de olhos azuis erguendo uma lâmina na horizontal. O sol atrás dele forma uma coroa de raios, e a capa voa ao vento.' },
    livro: ['O primeiro filho de Paul morre num ataque dos Sardaukar. Alia, ainda criança, mata o Barão com uma agulha envenenada.', 'Paul vence Feyd-Rautha, ameaça acabar com a especiaria e o Imperador cede. Casa com Irulan por política, e Chani fica. A guerra santa ainda não começou, mas ele entende que não consegue mais impedi-la.'],
    filme: ['É Paul quem mata o Barão. Ele vence Feyd-Rautha e exige a mão de Irulan.', 'As Grandes Casas não o reconhecem, e a guerra santa começa ali mesmo, com os Fremen tomando as naves. Chani não se curva: vai embora sozinha, num verme.']
  }
];

const filho = {
  titulo: 'O filho de Paul',
  foto: { nome: 'leto', w: 1700, h: 2659, alt: 'Escultura de Leto depois da transformação: rosto humano, olhos azuis e um corpo enorme e enrugado de verme, cercado de espinhos de pedra.' },
  livro: ['Em Filhos de Duna, de 1976, Leto, o segundo filho com esse nome, cobre o corpo com filhotes de verme e começa a virar um deles. Paul tinha visto esse caminho e recusado. O filho aceita.', 'Em Imperador-Deus de Duna, de 1981, ele governa há 3.500 anos e quase nada nele é humano. Arrakis ficou verde, e o último verme é ele.'],
  filme: ['Nenhum dos três filmes de Villeneuve chega a esta parte.', 'Quem quiser ver o começo dela filmado tem a minissérie Filhos de Duna, de 2003, com James McAvoy no papel de Leto.']
};

const pessoas = [
  ['Paul Atreides', 'Teme o que enxerga no futuro, perde o filho na guerra e chega ao trono sabendo o preço.', 'Foge do papel de messias até a viagem ao sul. Quando aceita, aceita tudo: o trono, Irulan e a guerra.'],
  ['Chani', 'Filha de Liet-Kynes e mãe do primeiro filho de Paul. Fica ao lado dele: Irulan leva o título, Chani é a esposa de verdade.', 'Guerreira que não acredita em profecia. Acorda Paul com uma lágrima e parte quando ele escolhe o trono.'],
  ['Jessica', 'Torna-se Reverenda Madre dos Fremen e passa a temer o que o filho está virando.', 'Torna-se Reverenda Madre e espalha a profecia ela mesma, aconselhada pela filha que ainda nem nasceu.'],
  ['Alia', 'Nasce no deserto, fala como adulta ainda pequena, é capturada e mata o Barão.', 'Até a Parte Dois, não nasce. Aparece adulta numa visão de Paul, vivida por Anya Taylor-Joy.'],
  ['Stilgar', 'Começa como chefe e amigo. Termina como devoto, e Paul sente falta do amigo.', 'Acredita desde cedo e vê sinal em tudo. No fim, é ele quem leva os Fremen para as naves.'],
  ['Duncan Idaho', 'Morre segurando os Sardaukar para Paul e Jessica fugirem. É rápido, quase de passagem.', 'Morre pelo mesmo motivo, mas a despedida ganha uma cena inteira.'],
  ['Gurney Halleck', 'Vira contrabandista e volta certo de que Jessica foi a traidora. Quase a mata; Paul o impede.', 'Vira contrabandista, reencontra Paul, mostra onde estão as armas atômicas da família e mata Rabban.'],
  ['Thufir Hawat', 'É capturado e obrigado a servir o Barão. No fim, recebe a ordem de matar Paul e prefere morrer.', 'Some depois da queda de Arrakeen. A Parte Dois não conta o que houve com ele.'],
  ['Liet-Kynes', 'É homem e pai de Chani. Os Harkonnen o abandonam no deserto sem trajestilador, e ele morre ali.', 'É mulher, vivida por Sharon Duncan-Brewster. Ferida, chama um verme que engole a ela e aos inimigos.'],
  ['Barão Harkonnen', 'Falante e vaidoso, trama para pôr Feyd-Rautha no trono. Morre pela mão da neta, Alia.', 'Quase não fala. Morre pela mão do neto, Paul.'],
  ['Feyd-Rautha', 'Trapaceia no duelo final com uma ponta envenenada escondida na roupa e perde mesmo assim.', 'Destrói o Sietch Tabr, fere Paul no duelo final e perde.'],
  ['Imperador Shaddam IV', 'Perde o trono e entrega a filha em casamento para encerrar a guerra.', 'Vivido por Christopher Walken. Rende-se, ajoelha e beija o anel de Paul.'],
  ['Irulan', 'Assina os textos que abrem cada capítulo, mas só entra em cena no final.', 'Abre a Parte Dois com seu diário e aceita casar com Paul para salvar o pai.'],
  ['Conde Fenring', 'Assassino do Imperador. Recebe a ordem de matar Paul e se nega.', 'Não aparece. Só a esposa, Margot, entra na história, enviada para seduzir Feyd-Rautha.']
];

const depois = {
  livro: { antes: 'Herbert continuou em Messias de Duna, de 1969.', botao: 'Contar o fim do livro', texto: ['Doze anos depois, a guerra em nome de Paul já matou 61 bilhões de pessoas. Chani morre ao dar à luz os gêmeos Leto e Ghanima.', 'Cego por uma arma atômica, Paul segue o costume Fremen e caminha sozinho para o deserto. Alia governa no lugar das crianças.'] },
  filme: { antes: 'Villeneuve fechou a trilogia na Parte Três, que estreou em dezembro de 2026. Se ainda não viu, pare aqui.', botao: 'Contar o fim do filme', texto: ['Quase vinte anos depois, Chani lidera a resistência contra Paul e cria os gêmeos sem dizer quem é o pai. Ela morre pelas mãos de Scytale, que usa o rosto de Paul.', 'Paul devolve Arrakis aos Fremen e caminha cego para o deserto. O diário de Irulan diz que ele morreu como homem, não como deus.'] }
};

const par = t => t.map(x => `<p>${x}</p>`).join('');
const duas = (l, f, extra = '') => `<div class="duas ${extra}"><div class="do-livro" data-vento><h4 class="so-leitor">No livro</h4>${l}</div><div class="do-filme" data-vento><h4 class="so-leitor">No filme</h4>${f}</div></div>`;
export const quadroDe = f => `<figure class="pintura${f.sobe ? ' sobe' : ''}" data-vento style="--r:${(f.w / f.h).toFixed(4)}"><button type="button" aria-label="Ampliar imagem"><img src="imagens/historia/${f.nome}-p.webp" srcset="imagens/historia/${f.nome}-p.webp ${f.h > f.w * 1.05 ? 1000 : 1200}w, imagens/historia/${f.nome}.webp ${f.w}w" sizes="${f.h > f.w * 1.05 ? '(max-width:760px) 92vw, 44vw' : '(max-width:760px) 92vw, 88vw'}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async" alt="${f.alt}"></button></figure>`;

const cenaDe = c => `<article class="cena${c.foto && c.foto.h > c.foto.w * 1.05 ? ' triptico' : ''}">${c.foto ? quadroDe(c.foto) : ''}<h3 class="abre">${c.titulo}</h3>${duas(par(c.livro), par(c.filme))}</article>`;

export function criarHistoria({ lenis, calmo, aoMudar }) {
  const raiz = $('#historia'), corpo = document.body; const estreita = matchMedia('(max-width:760px)');
  $('#hist-mural').outerHTML = quadroDe({ nome: 'mural', w: 2250, h: 1062, alt: 'Mural dourado em relevo: um verme da areia se enrola sobre as dunas, com raios de sol saindo da boca e três pessoas minúsculas ao lado.' });
  $('#hist-cenas').innerHTML = cenas.map(cenaDe).join('');
  $('#hist-filho').innerHTML = cenaDe(filho);
  $('#hist-pessoas').innerHTML = pessoas.map(([nome, l, f], i) => `<div class="pessoa${i ? '' : ' aberta'}"><h4><button type="button" aria-expanded="${!i}" aria-controls="pessoa-${i}">${nome}</button></h4><div class="pessoa-texto" id="pessoa-${i}"><div>${duas(`<p>${l}</p>`, `<p>${f}</p>`).replaceAll(' data-vento', '').replaceAll('h4', 'h5')}</div></div></div>`).join('');
  $('#hist-depois').innerHTML = duas(...['livro', 'filme'].map(k => `<p>${depois[k].antes}</p><button class="contar" type="button" aria-expanded="false">${depois[k].botao}</button><div class="contado" hidden>${par(depois[k].texto)}</div>`));

  /* quem é quem: cada nome estica e abre as duas versões */
  const trancar = p => { $('.pessoa-texto', p).inert = !p.classList.contains('aberta'); };
  $$('.pessoa', raiz).forEach(p => { trancar(p); $('button', p).addEventListener('click', e => { const a = p.classList.toggle('aberta'); e.currentTarget.setAttribute('aria-expanded', a); trancar(p); }); });
  $$('.contar', raiz).forEach(b => b.addEventListener('click', () => { const t = b.nextElementSibling; t.hidden = false; t.tabIndex = -1; t.focus({ preventScroll: true }); b.remove(); medir(); }));

  /* livro ou filme: na tela larga os dois; na estreita, um por vez */
  const lados = $$('.lados button', raiz);
  function pintar(lado) { raiz.dataset.lado = corpo.dataset.lado = lado; lados.forEach(b => b.setAttribute('aria-pressed', b.dataset.lado === lado)); }
  function escolher(lado) {
    if (raiz.dataset.lado === lado) return; const topo = innerHeight * .3; let ancora = null;
    for (const el of $$('.abre,.pessoa,.pintura,.hist-titulo', raiz)) { const b = el.getBoundingClientRect(); if (b.top < topo) ancora = el; else break; }
    const antes = ancora?.getBoundingClientRect().top; pintar(lado);
    if (ancora) { const d = ancora.getBoundingClientRect().top - antes; if (Math.abs(d) > 1) lenis.scrollTo(scrollY + d, { immediate: true, force: true }); }
    medir(); aoMudar?.();
  }
  lados.forEach(b => b.addEventListener('click', () => escolher(b.dataset.lado)));
  const modo = () => { lados.forEach(b => { b.tabIndex = estreita.matches ? 0 : -1; }); $('.lados', raiz).setAttribute('aria-hidden', !estreita.matches); };
  estreita.addEventListener('change', modo); modo(); pintar('livro');
  raiz.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && !estreita.matches) raiz.dataset.olha = e.clientX < innerWidth / 2 ? 'livro' : 'filme'; }, { passive: true });
  raiz.addEventListener('pointerleave', () => { delete raiz.dataset.olha; });

  /* a imagem inteira, de perto */
  const lupa = $('#lupa'), alvo = $('img', lupa), janela = $('.lupa-janela', lupa); let volta = null, pega = null;
  function perto(sim, x = .5, y = .5) { lupa.classList.toggle('perto', sim); if (sim) { janela.scrollLeft = (janela.scrollWidth - janela.clientWidth) * x; janela.scrollTop = (janela.scrollHeight - janela.clientHeight) * y; } }
  $$('.pintura button', raiz).forEach(b => b.addEventListener('click', () => { const i = $('img', b); volta = b; alvo.src = i.getAttribute('src').replace('-p.webp', '.webp'); alvo.alt = i.alt; alvo.width = i.getAttribute('width'); alvo.height = i.getAttribute('height'); lupa.style.setProperty('--r', alvo.width / alvo.height); perto(false); lenis.stop(); lupa.showModal(); }));
  lupa.addEventListener('close', () => { lenis.start(); volta?.focus({ preventScroll: true }); });
  $('.lupa-fecha', lupa).addEventListener('click', () => lupa.close());
  janela.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { pega = { x: e.clientX, y: e.clientY, l: janela.scrollLeft, t: janela.scrollTop, andou: false }; } });
  janela.addEventListener('pointermove', e => { if (!pega) return; const dx = e.clientX - pega.x, dy = e.clientY - pega.y; if (Math.hypot(dx, dy) > 5) pega.andou = true; janela.scrollLeft = pega.l - dx; janela.scrollTop = pega.t - dy; });
  addEventListener('pointerup', () => { setTimeout(() => { pega = null; }, 0); });
  janela.addEventListener('click', e => { if (pega?.andou) return; if (e.target !== alvo) return lupa.close(); const b = alvo.getBoundingClientRect(); perto(!lupa.classList.contains('perto'), lim((e.clientX - b.left) / b.width), lim((e.clientY - b.top) / b.height)); });

  /* medidas: o vento descobre os blocos e os títulos esticam a partir da divisa */
  let ventos = [], titulos = [];
  function medir() { const y = scrollY; ventos = $$('[data-vento]', raiz).map(el => ({ el, topo: el.getBoundingClientRect().top + y, ate: el.classList.contains('sobe') ? .95 : .42, v: -1 })); titulos = $$('.abre', raiz).map(el => ({ el, topo: el.getBoundingClientRect().top + y, max: +el.dataset.max || 120, v: -1 })); }
  function caber() { const faixa = document.createRange(); for (const el of $$('.abre', raiz)) { const cabe = el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft); faixa.selectNodeContents(el); el.style.transition = 'none'; const antes = el.style.getPropertyValue('--l'); let m = 135; for (; m > 55; m -= 5) { el.style.setProperty('--l', m + '%'); if (faixa.getBoundingClientRect().width <= cabe) break; } el.dataset.max = m; el.style.setProperty('--l', calmo ? m + '%' : antes || m + '%'); void el.offsetWidth; el.style.transition = ''; } medir(); }
  function quadro(y, vh) {
    if (calmo) return;
    for (const q of ventos) { const t = (y + vh - q.topo) / vh; if (t < -.3) break; const v = suave(q.ate > .5 ? .12 : .04, q.ate, t); if (Math.abs(v - q.v) > .002) { q.v = v; q.el.style.setProperty('--e', v.toFixed(3)); } }
    for (const q of titulos) { const t = (y + vh - q.topo) / vh; if (t < -.3) break; const v = 50 + (q.max - 50) * suave(0, .6, t); if (Math.abs(v - q.v) > .15) { q.v = v; q.el.style.setProperty('--l', v.toFixed(1) + '%'); } }
  }
  new ResizeObserver(() => { medir(); aoMudar?.(); }).observe(raiz);
  document.fonts.ready.then(caber); addEventListener('resize', caber);
  return { quadro, medir, escolher, get lado() { return raiz.dataset.lado; } };
}
