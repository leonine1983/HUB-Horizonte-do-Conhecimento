
/* [v375.252 · UI-E08.2] Acessibilidade de teclado e leitor de tela, sem tocar no JS do jogo.
   A) Tab/Shift+Tab: antes de mover o foco, controles dentro de áreas invisíveis e sem clique (opacity 0 + pointer-events none) recebem tabindex=-1; voltam ao normal quando a área reabre. Custo zero fora do Tab.
   B) Painéis automáticos (tutorial, login diário, narrativa): role=dialog, aria-modal, aria-label; foco no 1º botão ao abrir, devolução do foco ao fechar; Esc fecha o tutorial.
   Kill-switch: ?hudNovo=off. window.HUB_A11Y.desligar() remove os efeitos. Rollback: remover este <script> e o <style id="hub-a11y-css">. */
(function(){
  try{ if(/[?&]hudNovo=off\b/.test(String(location.search||''))) return; }catch(_){}
  var SEL = 'button,a[href],input,select,textarea,[tabindex],[data-hub-tab-orig]';
  function fechadoInvisivel(e){
    for(var n=e; n && n.nodeType===1; n=n.parentElement){
      var s=getComputedStyle(n);
      if(parseFloat(s.opacity) < 0.05 && s.pointerEvents === 'none') return true;
    }
    return false;
  }
  function varrer(){
    var l = document.querySelectorAll(SEL), i, e, h, o;
    for(i=0;i<l.length;i++){
      e=l[i]; if(e.disabled) continue;
      h=fechadoInvisivel(e); o=e.getAttribute('data-hub-tab-orig');
      if(h && o===null){ e.setAttribute('data-hub-tab-orig', e.hasAttribute('tabindex') ? e.getAttribute('tabindex') : ''); e.setAttribute('tabindex','-1'); }
      else if(!h && o!==null){ if(o==='') e.removeAttribute('tabindex'); else e.setAttribute('tabindex',o); e.removeAttribute('data-hub-tab-orig'); }
    }
  }
  function aoTeclar(ev){
    if(ev.key==='Tab'){ try{ varrer(); }catch(_){} }
    else if(ev.key==='Escape'){
      /* [v375.253 · UI-E08.4] Esc fecha só a camada de cima (figurinha z70 > demais z60), pelo botão do próprio jogo.
         Login diário: o único botão é "Coletar", então Esc = coletar (fecha pelo caminho oficial, sem deixar o estado preso). */
      var ordem=[['album-tela-descoberta','album-descoberta-continuar'],['painel-tutorial','btn-tutorial-fechar'],['painel-narrativa-obscuron','btn-fechar-narrativa-obscuron'],['painel-login-diario','btn-coletar-login-diario']];
      for(var k=0;k<ordem.length;k++){
        var t=document.getElementById(ordem[k][0]);
        if(t && getComputedStyle(t).display!=='none'){ var b=document.getElementById(ordem[k][1]); if(b){ ev.preventDefault(); b.click(); } break; }
      }
    }
  }
  document.addEventListener('keydown', aoTeclar, true);
  var ROTULOS = { 'painel-tutorial':'Guia do jogo', 'painel-login-diario':'Bônus de login diário', 'painel-narrativa-obscuron':'História', 'album-tela-descoberta':'Nova figurinha' };
  var anterior = {}, obs = {}, moFoco = null;
  function visivel(p){ return getComputedStyle(p).display !== 'none'; }
  function focarPrimeiro(p, n){
    n = n||0;
    if(n<4 && !p.querySelector('button:not([disabled])')){ setTimeout(function(){ if(visivel(p)) focarPrimeiro(p,n+1); }, 150); return; } /* [v375.253] conteúdo do painel pode renderizar depois de abrir */
    var b = p.querySelector('#btn-tutorial-proximo') || p.querySelector('#album-descoberta-continuar') || p.querySelector('button:not([disabled])');
    if(b){ try{ b.focus({preventScroll:true}); }catch(_){} }
  }
  function ligar(p){
    if(obs[p.id]) return;
    if(!p.hasAttribute('role')){ p.setAttribute('role','dialog'); p.setAttribute('aria-modal','true'); p.setAttribute('aria-label', ROTULOS[p.id]); }
    var estava = visivel(p);
    var mo = new MutationObserver(function(){
      var v = visivel(p);
      if(v && !estava){ anterior[p.id] = document.activeElement; setTimeout(function(){ focarPrimeiro(p); }, 30); }
      else if(!v && estava){ var a=anterior[p.id]; anterior[p.id]=null; if(a && a.focus && document.contains(a)){ try{ a.focus({preventScroll:true}); }catch(_){} } }
      else if(v && p.id==='painel-tutorial' && !p.contains(document.activeElement)){ setTimeout(function(){ focarPrimeiro(p); }, 30); }
      estava = v;
    });
    mo.observe(p,{attributes:true,attributeFilter:['style','class'],childList:true});
    obs[p.id]=mo;
    if(estava){ anterior[p.id]=null; setTimeout(function(){ focarPrimeiro(p); }, 30); }
  }
  function procurar(){ for(var id in ROTULOS){ var p=document.getElementById(id); if(p) ligar(p); } }
  moFoco = new MutationObserver(procurar);
  function iniciar(){ procurar(); moFoco.observe(document.body,{childList:true}); }
  if(document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
  window.HUB_A11Y = { versao:'ui-e08.4', varrer:varrer, desligar:function(){
    document.removeEventListener('keydown', aoTeclar, true);
    if(moFoco) moFoco.disconnect(); for(var k in obs) obs[k].disconnect();
    document.querySelectorAll('[data-hub-tab-orig]').forEach(function(e){ var o=e.getAttribute('data-hub-tab-orig'); if(o==='') e.removeAttribute('tabindex'); else e.setAttribute('tabindex',o); e.removeAttribute('data-hub-tab-orig'); });
  } };
})();
