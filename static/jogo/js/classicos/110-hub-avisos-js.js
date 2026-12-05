
/* [v375.254 · UI-E09.3] Mede (sem alterar o jogo) o cartão MQ2, a grade de ação e o botão 🔊, e publica variáveis/posições para o CSS acima.
   Só lê o DOM; polling leve (500 ms). Desliga com ?hudNovo=off ou window.HUB_AVISOS.desligar(). */
(function(){
  'use strict';
  if(/[?&]hudNovo=off\b/.test(String(location.search||''))) return;
  var H = document.documentElement, ligado = true, timer = null;
  function R(id){ var e = document.getElementById(id); if(!e) return null; var r = e.getBoundingClientRect(); return (r.width > 4 && r.height > 4) ? r : null; }
  function ativo(){ return ligado && H.getAttribute('data-hub-layout') !== 'off' && H.getAttribute('data-hub-perfil'); }
  function limpar(){
    H.classList.remove('hub-cartao-ativo','hub-grade-medida');
    H.style.removeProperty('--hub-cartao-base'); H.style.removeProperty('--hub-grade-base');
    var m = document.getElementById('btn-expedicao-e11');
    if(m){ ['left','top','right','bottom','transform','width','height'].forEach(function(p){ m.style.removeProperty(p); }); }
  }
  function medir(){
    try{
      if(!ativo()){ limpar(); return; }
      var perfil = H.getAttribute('data-hub-perfil');
      // 1) cartão MQ2 visível → toast abaixo dele
      var c = document.getElementById('mq-cartao'), cs = c ? getComputedStyle(c) : null;
      var cr = (c && cs.display !== 'none' && parseFloat(cs.opacity) > .05) ? c.getBoundingClientRect() : null;
      if(cr && cr.height > 4){ H.style.setProperty('--hub-cartao-base', Math.round(cr.bottom + 8) + 'px'); H.classList.add('hub-cartao-ativo'); }
      else { H.classList.remove('hub-cartao-ativo'); }
      if(perfil !== 'retrato'){ H.classList.remove('hub-grade-medida'); return; }
      // 2) topo da grade de ação (menor top entre grade e botões de ação) → "Invasão!" logo acima
      var top = Infinity;
      ['barra-acoes-unificada','botao-correr-toque','botao-pular-toque','botao-agachar-toque','botao-acao-toque'].forEach(function(id){ var r = R(id); if(r && r.top < top) top = r.top; });
      if(isFinite(top) && top > 120){ H.style.setProperty('--hub-grade-base', Math.round(window.innerHeight - top) + 'px'); H.classList.add('hub-grade-medida'); }
      else { H.classList.remove('hub-grade-medida'); }
      // 3) 🏅 na fileira de baixo, à esquerda de 🛠️ (que fica à esquerda de 🔊)
      var m = document.getElementById('btn-expedicao-e11'), s = R('botao-mudo-sons');
      if(m && s){
        var w = s.width, gap = 8;
        m.style.setProperty('left', Math.round(s.left - 2 * (w + gap)) + 'px', 'important');
        m.style.setProperty('top', Math.round(s.top) + 'px', 'important');
        m.style.setProperty('right', 'auto', 'important'); m.style.setProperty('bottom', 'auto', 'important');
        m.style.setProperty('transform', 'none', 'important');
        m.style.setProperty('width', Math.round(w) + 'px', 'important'); m.style.setProperty('height', Math.round(s.height) + 'px', 'important');
      }
    }catch(e){}
  }
  var obs = [];
  function observar(){
    ['mq-cartao','toast-notificacao'].forEach(function(id){
      var e = document.getElementById(id);
      if(e && typeof MutationObserver === 'function'){ try{ var mo = new MutationObserver(medir); mo.observe(e, { attributes: true, attributeFilter: ['class','style'] }); obs.push(mo); }catch(_){} }
    });
  }
  function iniciar(){ medir(); observar(); timer = setInterval(medir, 500); window.addEventListener('resize', medir); window.addEventListener('orientationchange', medir); }
  window.HUB_AVISOS = { versao: 'ui-e09.3', medir: medir, desligar: function(){ ligado = false; clearInterval(timer); obs.forEach(function(m){ try{ m.disconnect(); }catch(_){} }); limpar(); return true; } };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
