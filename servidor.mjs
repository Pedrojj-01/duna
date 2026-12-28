// Servidor simples, só para ver o site neste computador.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const raiz = dirname(fileURLToPath(import.meta.url));
const abrir = process.argv.includes('--abrir');
let porta = Number(process.env.PORT) || 4321, tentativas = 0;
const tipo = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
};

const servidor = http.createServer(async (pedido, resposta) => {
  const fim = (codigo, texto = '') => { resposta.writeHead(codigo); resposta.end(texto); };
  let caminho;
  try { caminho = normalize(decodeURIComponent(pedido.url.split('?')[0])); } catch { return fim(400); }
  if (caminho.endsWith('/')) caminho += 'index.html';
  const arquivo = join(raiz, caminho);
  if (!arquivo.startsWith(raiz + sep) || caminho.split('/').some(p => p.startsWith('.'))) return fim(403);
  try {
    const dados = await readFile(arquivo);
    resposta.writeHead(200, { 'content-type': tipo[extname(arquivo)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    resposta.end(dados);
  } catch { fim(404, 'Não encontrado'); }
});
servidor.on('error', erro => {
  if (erro.code === 'EADDRINUSE' && abrir && tentativas++ < 20) return servidor.listen(++porta, '127.0.0.1');
  console.error(erro.message); process.exit(1);
});
servidor.on('listening', () => {
  const endereco = `http://localhost:${porta}`;
  console.log(`Duna em ${endereco}\nDeixe esta janela aberta enquanto estiver usando.`);
  if (abrir) execFile('open', [endereco]);
});
servidor.listen(porta, '127.0.0.1');
