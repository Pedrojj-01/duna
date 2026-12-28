// Som sintetizado na hora. Nenhum áudio gravado.
export function criarSom() {
  let c = null, geral, vento, fv, grave, brilho, espaco, ligado = true, ruidoB, marromB;
  const agora = () => c.currentTime;
  function abrir() {
    if (c) { c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A();
    geral = c.createGain(); geral.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; geral.connect(comp).connect(c.destination);
    const n = c.sampleRate * 4; ruidoB = c.createBuffer(1, n, c.sampleRate); marromB = c.createBuffer(1, n, c.sampleRate); const a = ruidoB.getChannelData(0), b = marromB.getChannelData(0); let u = 0; for (let i = 0; i < n; i++) { a[i] = Math.random() * 2 - 1; u = (u + .02 * a[i]) / 1.02; b[i] = u * 3.4; }
    const laco = (buf, dest) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(dest); s.start(); return s; };
    vento = c.createGain(); vento.gain.value = 0; fv = c.createBiquadFilter(); fv.type = 'bandpass'; fv.frequency.value = 420; fv.Q.value = .8; laco(ruidoB, fv); fv.connect(vento).connect(geral);
    const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1500; f2.Q.value = 5; const g2 = c.createGain(); g2.gain.value = .10; laco(ruidoB, f2); f2.connect(g2).connect(vento);
    for (const [fr, prof, par] of [[.07, 190, fv.frequency], [.043, 700, f2.frequency], [.11, .05, g2.gain]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = fr; g.gain.value = prof; o.connect(g).connect(par); o.start(); }
    grave = c.createGain(); grave.gain.value = 0; const fg = c.createBiquadFilter(); fg.type = 'lowpass'; fg.frequency.value = 95; laco(marromB, fg); fg.connect(grave).connect(geral);
    espaco = c.createGain(); espaco.gain.value = 0; const fe = c.createBiquadFilter(); fe.type = 'lowpass'; fe.frequency.value = 340; for (const [fr, g] of [[55, .5], [82.6, .32], [110.4, .16], [164.2, .07]]) { const o = c.createOscillator(), k = c.createGain(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = Math.random() * 10 - 5; k.gain.value = g; o.connect(k).connect(fe); o.start(); } fe.connect(espaco).connect(geral);
    brilho = c.createGain(); brilho.gain.value = 0; for (const fr of [1318, 1760, 2217, 2637]) { const o = c.createOscillator(), k = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.frequency.value = fr; k.gain.value = .05; l.frequency.value = .3 + Math.random() * .9; lg.gain.value = .05; l.connect(lg).connect(k.gain); o.connect(k).connect(brilho); o.start(); l.start(); } brilho.connect(geral);
    geral.gain.setTargetAtTime(ligado ? .85 : 0, agora(), .6);
  }
  document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : c.resume(); });
  const golpe = (freq, fim, dur, vol, tipo = 'sine') => { if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = agora(); o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(fim, t + dur * .7); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(geral); o.start(t); o.stop(t + dur + .05); };
  const sopro = (freq, q, dur, vol, tipo = 'lowpass', ataque = .005) => { if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = agora(); s.buffer = ruidoB; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(geral); s.start(t, Math.random() * 3); s.stop(t + dur + .05); };
  return {
    abrir, get ligado() { return ligado; },
    alternar() { ligado = !ligado; if (ligado) abrir(); if (c) geral.gain.setTargetAtTime(ligado ? .85 : 0, agora(), .15); return ligado; },
    ambiente({ v, g, b, e }) { if (!c) return; const t = agora(); vento.gain.setTargetAtTime(v, t, .35); grave.gain.setTargetAtTime(g, t, .18); brilho.gain.setTargetAtTime(b, t, .3); espaco.gain.setTargetAtTime(e, t, .6); },
    passo() { sopro(700 + Math.random() * 300, .6, .16, .20); sopro(2600, .8, .09, .05, 'bandpass'); golpe(82, 46, .12, .16); },
    batida(firme) { golpe(118, 34, .55, .95); golpe(240, 60, .07, .35, 'triangle'); sopro(320, .7, .22, .42); if (firme) golpe(58, 29, .9, .35); },
    rugido() { if (!c) return; const t = agora(), s = c.createWaveShaper(); const k = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; k[i] = Math.tanh(x * 5); } s.curve = k; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 4; f.frequency.setValueAtTime(140, t); f.frequency.linearRampToValueAtTime(820, t + 1.1); f.frequency.exponentialRampToValueAtTime(110, t + 3.6); const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.55, t + .7); g.gain.setValueAtTime(.55, t + 1.8); g.gain.exponentialRampToValueAtTime(.001, t + 3.9); for (const fr of [36, 37.1, 54.5, 73.6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fr * .8, t); o.frequency.linearRampToValueAtTime(fr * 1.5, t + 1.2); o.frequency.exponentialRampToValueAtTime(fr * .6, t + 3.8); o.connect(s); o.start(t); o.stop(t + 4); } const n = c.createBufferSource(); n.buffer = marromB; const ng = c.createGain(); ng.gain.value = 1.4; n.connect(ng).connect(s); n.start(t); n.stop(t + 4); s.connect(f).connect(g).connect(geral); },
    mergulho() { sopro(520, .7, 3.6, .55, 'bandpass', 2.2); golpe(46, 30, 3.4, .5); },
    olhos() { for (const [f, d] of [[440, 2.6], [659, 3.0], [988, 3.4]]) golpe(f, f * .995, d, .09); golpe(55, 54, 3, .4); }
  };
}
