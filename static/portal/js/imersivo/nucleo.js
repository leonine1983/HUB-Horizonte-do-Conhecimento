// Núcleo das cenas 3D do portal: capacidades, carga sob demanda do Three e ciclo de vida (resize, pausa, dispose).
// Reaproveita o Three.js 0.185 já vendorizado para o jogo (CSP do site: script-src 'self'; sem CDN, sem inline).

export function capacidades() {
  const mm = (q) => (window.matchMedia ? window.matchMedia(q).matches : false);
  const toque = mm('(pointer: coarse)');
  const reduzMov = mm('(prefers-reduced-motion: reduce)');
  const fraco = toque || (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 4 ||
    new URLSearchParams(location.search).has('leve');
  return { toque, reduzMov, fraco };
}

let _three = null;
export function carregarThree() {
  // Caminho relativo: /static/portal/js/imersivo/ -> /static/jogo/vendor/three/0.185.0/
  _three = _three || import('../../../jogo/vendor/three/0.185.0/three.module.js');
  return _three;
}

export function semente(n) {            // mulberry32: cenas determinísticas (mesma imagem em toda visita)
  let a = n >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Descarta geometrias, materiais e texturas de uma árvore de objetos. */
export function liberar(raiz) {
  raiz.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }
  });
}

/**
 * Cria um renderizador para `canvas` e um laço que só roda com a seção visível e a aba ativa.
 * `cena` = { scene, camera, atualizar(t, dt), aoRedimensionar(w, h), dispose() }
 */
export function iniciarCiclo({ THREE, canvas, alvo, cena, caps, pixelMax = 1.5 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !caps.fraco, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const dpr = () => Math.min(window.devicePixelRatio || 1, caps.fraco ? 1 : pixelMax);
  let visivel = true, rodando = false, raf = 0, ultimo = 0, t = 0, destruido = false, pendente = true;

  function medir() {
    const w = Math.max(1, alvo.clientWidth), h = Math.max(1, alvo.clientHeight);
    renderer.setPixelRatio(dpr());
    renderer.setSize(w, h, false);
    cena.aoRedimensionar && cena.aoRedimensionar(w, h);
    pendente = true;
  }
  const ro = new ResizeObserver(medir); ro.observe(alvo);
  const io = new IntersectionObserver((es) => { visivel = es[0].isIntersecting; talvez(); }, { rootMargin: '80px' });
  io.observe(alvo);
  const aba = () => talvez(); document.addEventListener('visibilitychange', aba);
  const parar = () => { visivel = false; rodando = false; pendente = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  window.addEventListener('horizonte:saindo', parar);        // transição de portal: libera a CPU na hora

  function quadro(agora) {
    raf = 0; if (destruido) return;
    if (document.documentElement.classList.contains('saindo')) { rodando = false; return; }
    const dt = Math.min(0.05, ((agora - ultimo) / 1000) || 0.016); ultimo = agora; t += dt;
    cena.atualizar(t, dt);
    renderer.render(cena.scene, cena.camera);
    pendente = false;
    if (rodando) raf = requestAnimationFrame(quadro);
  }
  function talvez() {
    const deve = visivel && document.visibilityState === 'visible' && !destruido;
    if (caps.reduzMov) {                 // sem laço contínuo: só quadros sob demanda
      rodando = false; if (deve && pendente && !raf) raf = requestAnimationFrame(quadro); return;
    }
    if (deve && !rodando) { rodando = true; ultimo = performance.now(); raf = requestAnimationFrame(quadro); }
    else if (!deve && rodando) { rodando = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  }
  medir(); talvez();

  return {
    renderer,
    pedirQuadro() { pendente = true; if (!rodando && !raf && !destruido) raf = requestAnimationFrame(quadro); },
    destruir() {
      destruido = true; rodando = false; if (raf) cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', aba); window.removeEventListener('horizonte:saindo', parar);
      cena.dispose && cena.dispose(); liberar(cena.scene);
      renderer.dispose(); renderer.forceContextLoss();
    },
  };
}

/**
 * Cria a cena UMA vez, quando `alvo` chega perto da tela (carregamento sob demanda). Depois disso o ciclo da cena
 * pausa sozinho fora da tela (iniciarCiclo). Não recria contextos WebGL a cada rolagem: navegadores limitam
 * contextos simultâneos (~16) e liberam os destruídos só depois. Ao sair da página o navegador libera tudo
 * (destruir em `pagehide` só atrasaria a navegação e quebraria o cache de volta/avançar).
 * `fabrica()` -> Promise<{ destruir() }>. Retorna função de cancelamento.
 */
export function sobDemanda(alvo, fabrica, margem = '450px') {
  let ativa = null, criando = false, falhas = 0, parou = false;
  const io = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting || ativa || criando || parou) return;
    criando = true;
    try { ativa = await fabrica(); io.disconnect(); } catch (e) { falhas++; console.warn('Cena indisponível', e); if (falhas >= 3) io.disconnect(); }
    criando = false;
  }, { rootMargin: margem });
  io.observe(alvo);
  const fim = () => { parou = true; io.disconnect(); if (ativa) { ativa.destruir(); ativa = null; } };
  return fim;
}
