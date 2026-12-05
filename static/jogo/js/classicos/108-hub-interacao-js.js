
/* [v375.249 · UI-E06.2] Traduz o rótulo curto do botão de interagir para 5 categorias (+ Sair) sem tocar nos ramos do jogo.
   Observa .rotulo-interagir-toque e #nome-zona-alvo; grava data-acao no botão e no painel, aria-label com o alvo, e reescreve o rótulo.
   Kill-switch: ?hudNovo=off. Rollback: remover este bloco e o <style id="hub-interacao-css">. */
(function(){
  'use strict';
  try{ if(/[?&]hudNovo=off\b/.test(String(location.search||''))) return; }catch(_){}
  var CAT = { conversar:'Conversar', abrir:'Abrir', coletar:'Coletar', entrar:'Entrar', sair:'Sair', interagir:'Interagir' };
  var MAPA = {
    falar:'conversar', ficar:'conversar', chamar:'conversar', ajudar:'conversar',
    abrir:'abrir', fechar:'abrir', acionar:'abrir', acender:'abrir',
    pegar:'coletar', colher:'coletar', cortar:'coletar',
    entrar:'entrar', mergulhar:'entrar', explorar:'entrar', avancar:'entrar',
    sair:'sair'
  };
  function norm(s){ try{ return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(); }catch(_){ return String(s||'').toLowerCase().trim(); } }
  function setAttr(el, k, v){ if(el && el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function iniciar(){
    var B = document.getElementById('botao-interagir-toque'), P = document.getElementById('prompt-interacao'), N = document.getElementById('nome-zona-alvo');
    var R = B && B.querySelector('.rotulo-interagir-toque');
    if(!B || !R) return false;
    var ocupado = false;
    function aplicar(){
      if(ocupado) return; ocupado = true;
      try{
        var original = R.textContent || '', k = norm(original);
        var cat = CAT[k] ? k : (MAPA[k] || 'interagir');
        if(CAT[k] === undefined) setAttr(B, 'data-verbo', original);
        setAttr(B, 'data-acao', cat); setAttr(P, 'data-acao', cat);
        if(R.textContent !== CAT[cat]) R.textContent = CAT[cat];
        var alvo = N ? (N.textContent || '').trim() : '';
        setAttr(B, 'aria-label', alvo || B.getAttribute('data-verbo') || CAT[cat]);
      }catch(e){ try{ console.warn('[HUB_INTERACAO]', e); }catch(_){} }
      ocupado = false;
    }
    var mo = new MutationObserver(aplicar);
    mo.observe(R, { childList:true, characterData:true, subtree:true });
    if(N) mo.observe(N, { childList:true, characterData:true, subtree:true });
    aplicar();
    window.HUB_INTERACAO = { versao:'ui-e06.2', categorias: CAT, mapa: MAPA, desligar:function(){ mo.disconnect(); B.removeAttribute('data-acao'); P && P.removeAttribute('data-acao'); } };
    return true;
  }
  if(!iniciar()){ document.addEventListener('DOMContentLoaded', iniciar); }
})();
