// O traço no rodapé: registra passos, batidas e o que vem por baixo da areia.
export function criarSismografo(tela, calmo) {
  const x = tela.getContext('2d'); let w = 0, h = 0, d = 1, dados = [], fase = 0, resto = 0; const golpes = [];
  function medir() { d = Math.min(2, devicePixelRatio || 1); w = tela.clientWidth; h = tela.clientHeight; tela.width = w * d; tela.height = h * d; const n = Math.ceil(w / 2) + 2; while (dados.length < n) dados.unshift(0); dados = dados.slice(-n); }
  medir(); addEventListener('resize', medir);
  return {
    medir, golpe(f) { golpes.push({ f, t: 0 }); if (golpes.length > 8) golpes.shift(); },
    quadro(dt, fundo, cor, alerta, acento) {
      resto += dt * (calmo ? 30 : 95); while (resto >= 1) { resto--; fase += .0105; let y = (Math.random() - .5) * (.05 + fundo * .9) + Math.sin(fase * 61) * fundo * .32; for (const g of golpes) { y += Math.sin(g.t * 58) * Math.exp(-g.t * 5.2) * g.f; g.t += .0105; } dados.push(Math.max(-1, Math.min(1, y))); dados.shift(); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); const m = h / 2; x.lineJoin = 'round'; x.lineWidth = 1.35; const n = dados.length;
      const risca = (de, c, a) => { x.beginPath(); x.strokeStyle = c; x.globalAlpha = a; for (let i = de; i < n; i++) { const px = w - (n - 1 - i) * 2, py = m - dados[i] * m * .94; i === de ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); };
      risca(0, cor, .85); if (alerta > .02) risca(0, acento, Math.min(1, alerta)); x.globalAlpha = 1;
    }
  };
}
