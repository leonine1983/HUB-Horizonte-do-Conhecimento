
/* [v375.244 · UI-E02] HUB_LAYOUT — módulo central de layout (SÓ LEITURA, sem efeito visual).
   Deriva dispositivo, orientação, perfil (retrato|paisagem|pc) e contexto (hub|casa|caverna|submersa|oceano|arena|arenaChefes|refugio|intro), lidos de window (REFUGIO, ARENA_CHEFES, LJX_ARENA, diagnosticarMundo)
   e publica em <html data-hub-*> + variáveis --hl-*. Não escreve em nenhuma variável do jogo, não move nem cria botões.
   Kill-switch: ?hudNovo=off. Forçar perfil p/ teste: ?hudPerfil=retrato|paisagem|pc. Rollback: remover este bloco. */
(function(){
  'use strict';
  var VERSAO = 'ui-e02.1', H = document.documentElement, busca = '';
  try{ busca = String(location.search || ''); }catch(_){}
  var OFF = /[?&]hudNovo=off\b/.test(busca);
  var m = busca.match(/[?&]hudPerfil=(retrato|paisagem|pc)\b/), FORCA = m ? m[1] : null;
  var ouvintes = [], ultimo = null, rafId = 0;
  var TOKENS = Object.freeze({ toqueMin: 48, toqueIdeal: 56, gap: 8, gapGrande: 16, raio: 12 });
  /* O código do jogo é um <script type="module">: let/const dele NÃO são visíveis aqui. Só lemos o que ele expõe em window. */
  var diag = null, diagT = 0, DIAG_MS = 700;
  function lerDiag(){
    var agora = Date.now();
    if(diag && agora - diagT < DIAG_MS) return diag;
    diagT = agora;
    try{ diag = (typeof window.diagnosticarMundo === 'function') ? window.diagnosticarMundo() : null; }catch(_){ diag = null; }
    return diag;
  }
  function dispositivo(w, h){
    var toque = false; try{ toque = ('ontouchstart' in window) || navigator.maxTouchPoints > 0; }catch(_){}
    var menor = Math.min(w, h);
    if(!toque) return 'desktop';
    return menor < 600 ? 'celular' : (menor <= 1100 ? 'tablet' : 'desktop');   /* mesmo corte do p7 (600) */
  }
  function contexto(){
    try{
      if(document.body && document.body.classList.contains('intro-ativa')) return 'intro';
      if(window.ARENA_CHEFES && window.ARENA_CHEFES.dentro) return 'arenaChefes';
      if(window.LJX_ARENA && window.LJX_ARENA.dentro) return 'arena';
      if(window.REFUGIO && window.REFUGIO.dentro) return 'refugio';
      var d = lerDiag(); if(!d) return 'hub';
      var dentro = d.dentro || {};
      if(dentro.submersa) return 'submersa';
      if(dentro.oceano) return 'oceano';
      if(dentro.caverna) return 'caverna';
      if(dentro.casa) return 'casa';
      return 'hub';
    }catch(_){ return 'hub'; }
  }
  function calcular(){
    var vv = window.visualViewport, w = Math.round((vv && vv.width) || window.innerWidth), h = Math.round((vv && vv.height) || window.innerHeight);
    var disp = dispositivo(w, h), orient = w >= h ? 'paisagem' : 'retrato';
    var perfil = FORCA || (disp === 'desktop' ? 'pc' : orient);
    return { versao: VERSAO, ativo: !OFF, largura: w, altura: h, dispositivo: disp, orientacao: orient, perfil: perfil, contexto: contexto(), forcado: !!FORCA };
  }
  function aplicar(e){
    H.setAttribute('data-hub-dispositivo', e.dispositivo); H.setAttribute('data-hub-orientacao', e.orientacao);
    H.setAttribute('data-hub-perfil', e.perfil); H.setAttribute('data-hub-contexto', e.contexto);
    var s = H.style; s.setProperty('--hl-vw', e.largura + 'px'); s.setProperty('--hl-vh', e.altura + 'px');
    s.setProperty('--hl-toque-min', TOKENS.toqueMin + 'px'); s.setProperty('--hl-toque-ideal', TOKENS.toqueIdeal + 'px');
    s.setProperty('--hl-gap', TOKENS.gap + 'px'); s.setProperty('--hl-gap-grande', TOKENS.gapGrande + 'px'); s.setProperty('--hl-raio', TOKENS.raio + 'px');
  }
  function mudou(a, b){ return !a || a.perfil !== b.perfil || a.contexto !== b.contexto || a.largura !== b.largura || a.altura !== b.altura || a.dispositivo !== b.dispositivo; }
  function atualizar(){
    rafId = 0;
    if(OFF) return ultimo;
    var e = calcular();
    if(!mudou(ultimo, e)) return ultimo;
    var anterior = ultimo; ultimo = e; aplicar(e);
    try{ window.dispatchEvent(new CustomEvent('hub-layout:mudou', { detail: { atual: e, anterior: anterior } })); }catch(_){}
    ouvintes.slice().forEach(function(fn){ try{ fn(e, anterior); }catch(err){ console.warn('[HUB_LAYOUT] ouvinte', err); } });
    return e;
  }
  function agendar(){ if(rafId) return; rafId = (window.requestAnimationFrame || setTimeout)(atualizar); }
  var API = {
    versao: VERSAO, ativo: !OFF, tokens: TOKENS,
    estado: function(){ return ultimo ? Object.assign({}, ultimo) : calcular(); },
    perfil: function(){ return (ultimo || calcular()).perfil; },
    contexto: function(){ return (ultimo || calcular()).contexto; },
    on: function(fn){ if(typeof fn === 'function') ouvintes.push(fn); return function(){ var i = ouvintes.indexOf(fn); if(i >= 0) ouvintes.splice(i, 1); }; },
    atualizar: atualizar
  };
  window.HUB_LAYOUT = API;
  if(OFF){ H.setAttribute('data-hub-layout', 'off'); return; }
  H.setAttribute('data-hub-layout', VERSAO);
  atualizar();
  window.addEventListener('resize', agendar, { passive: true });
  window.addEventListener('orientationchange', agendar, { passive: true });
  try{ if(window.visualViewport){ window.visualViewport.addEventListener('resize', agendar, { passive: true }); } }catch(_){}
  try{ if(typeof ResizeObserver !== 'undefined') new ResizeObserver(agendar).observe(H); }catch(_){}
  /* o contexto do mundo não emite evento: amostra barata (compara 2 variáveis) */
  setInterval(agendar, 500);
})();
