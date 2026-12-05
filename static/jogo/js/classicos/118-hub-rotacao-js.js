
(function(){
  'use strict';
  if(/[?&](rotacao|hudLimpo)=off(?:&|$)/.test(location.search)) return;
  function iniciar(){
    var A = window.HUB_TELA_LIMPA_V1, T = A && A.telaCheia; if(!T || !T.toque) return;
    var fim = false, visto = false, t0 = Date.now(), ov = null;
    function introVisivel(){ var e = document.getElementById('intro-cinematica-overlay'); if(!e) return false; var c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity || '1') > .05 && e.getClientRects().length > 0; }
    function retrato(){ return innerHeight > innerWidth; }
    function travar(){ try{ if(screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function(){}); }catch(_){} }
    function montar(){
      ov = document.createElement('div'); ov.id = 'hub-gire-ov';
      ov.innerHTML = '<div class="g-tel">\uD83D\uDCF1</div><b>Gire o celular</b><span>O jogo \u00e9 em modo paisagem</span><button type="button">Jogar em tela cheia</button>';
      ov.addEventListener('click', function(){ T.entrar().then(travar); }); document.body.appendChild(ov);
    }
    function tick(){
      var v = introVisivel(); if(v) visto = true;
      if(!fim && ((visto && !v) || (!visto && Date.now() - t0 > 8000))){ fim = true; T.entrar().then(travar); travar(); }
      if(!ov && document.body) montar();
      if(ov) ov.classList.toggle('on', fim && retrato());
    }
    function gesto(ev){
      var t = ev.target, pular = t && t.closest && t.closest('#intro-pular');
      if(pular){ fim = true; T.entrar().then(travar); return; }
      if(fim && !T.ativo() && !T.preferenciaOff()) T.entrar().then(travar);
    }
    ['pointerup', 'touchend', 'click'].forEach(function(n){ document.addEventListener(n, gesto, { capture:true, passive:true }); });
    setInterval(tick, 400);
    window.HUB_ROTACAO_V1 = { fim:function(){ return fim; }, retrato:retrato, visivel:function(){ return !!(ov && ov.classList.contains('on')); } };
  }
  if(window.HUB_TELA_LIMPA_V1) iniciar(); else window.addEventListener('load', iniciar);
})();
