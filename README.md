# Duna: atravesse Arrakis

![O título Duna feito de grãos de areia, sobre o planeta Arrakis](apresentacao/capa.jpg)

Um site de fã, para atravessar em vez de só ler. Você segura para pousar em Arrakis, anda pela areia, descobre a especiaria com a mão, conhece os quatro mundos, compara o livro com os filmes e chama o verme.

**Abra aqui:** https://pedrojj-01.github.io/duna/

## O que dá para fazer

- **Pousar.** O título é feito de grãos de areia que o mouse espalha. Segurando o botão, você desce do espaço até o deserto.
- **Andar sem ritmo.** O traço no rodapé registra o seu jeito de rolar a página. Rolou sempre igual, o verme escuta.
- **Passar a mão na areia** para achar a especiaria.
- **Ler a história dos dois lados.** O livro fica em um, os filmes no outro, cena por cena e personagem por personagem. Conta o enredo inteiro.
- **Bater no martelador.** Oito batidas no mesmo compasso e o verme sai da areia.

![Tela dos mundos, com Caladan aberto](apresentacao/mundos.jpg)

![O verme de pé diante do martelador](apresentacao/verme.jpg)

## Como foi feito

HTML, CSS e JavaScript, sem etapa de montagem: o que está aqui é o que roda.

| Parte | Como |
| --- | --- |
| Areia, planeta, dunas e verme | three.js e sombreadores escritos para o site (`js/cena.js`, `js/verme.js`, `js/sombras.js`) |
| Som | criado na hora pelo navegador, sem nenhum áudio gravado (`js/som.js`) |
| Traço do rodapé | canvas (`js/sismografo.js`) |
| Livro e filme | `js/historia.js` e `historia.css` |
| Rolagem | Lenis |

Funciona no celular e no computador, com teclado, e respeita quem pede menos movimento no aparelho.

## Rodar no computador

Precisa do Node 18 ou mais novo.

```bash
node servidor.mjs
```

Depois abra http://localhost:4321. No Mac, dois cliques em `abrir.command` fazem o mesmo.

## Créditos e direitos

Projeto de fã, sem fins comerciais e sem ligação com a Legendary, a Warner Bros. ou os herdeiros de Frank Herbert. As fotos, as pinturas, as letras e as bibliotecas têm autores próprios: está tudo em [CREDITOS.md](CREDITOS.md).

Site de Pedro Jorge.
