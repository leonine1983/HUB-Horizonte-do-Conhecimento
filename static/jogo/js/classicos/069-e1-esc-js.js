
// Só PC (ponteiro fino). Reflete o estado REAL do ponteiro (document.pointerLockElement + evento pointerlockchange); não intercepta teclas.
// Capturando → "ESC — Liberar mouse" (clicável: libera como o ESC). Livre → dica contextual curta. Depois que o jogador libera o mouse
// com ESC 2 vezes, vira só a tecla (apagada), com o texto reaparecendo ao passar o mouse ou por 4 s quando o estado muda.
(function(){
  'use strict';
  if (window.HUB_E1_ESC) return;
  var E = { versao: 'v374.094', ligado: true, erro: null, estado: 'oculto', liberacoesPorEsc: 0, compacto: false, trocas: 0 };
  window.HUB_E1_ESC = E;
  function pcMouse(){ try{ return !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches) && !(window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0 && !window.matchMedia('(hover: hover)').matches); }catch(_){ return false; } }
  if (!pcMouse()) { E.estado = 'nao-pc'; return; }
  var CH = 'hub_e1_esc_lib';
  try{ E.liberacoesPorEsc = parseInt(localStorage.getItem(CH) || '0', 10) || 0; }catch(_){}
  E.compacto = E.liberacoesPorEsc >= 2;
  var el = document.createElement('div'); el.id = 'e1-esc'; el.setAttribute('role','status'); el.setAttribute('aria-live','off');
  el.innerHTML = '<span class="e1-tecla">ESC</span><span class="e1-txt"></span>';
  var txt = el.querySelector('.e1-txt');
  function montar(){ if (!el.parentNode) (document.body || document.documentElement).appendChild(el); }
  function visivel(id){ var e = document.getElementById(id); if (!e) return false; var cs = getComputedStyle(e); return !(e.hidden || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0'); }
  function jogoRodando(){
    if (visivel('ra-menu') || visivel('tela-carregamento') || visivel('intro-cinematica-overlay')) return false;
    var h = document.getElementById('hud'); return !!(h && visivel('hud'));
  }
  var timerAcorda = 0;
  function acordar(){ el.classList.add('e1-acorda'); clearTimeout(timerAcorda); timerAcorda = setTimeout(function(){ el.classList.remove('e1-acorda'); }, 4000); }
  function capturando(){ return !!document.pointerLockElement; }
  function aplicar(){
    if (!E.ligado) { el.classList.remove('e1-on'); E.estado = 'desligado'; return; }
    try{
      montar();
      if (!jogoRodando() || (window.HUB_API && window.HUB_API.xr)) { el.classList.remove('e1-on'); E.estado = 'oculto'; return; }
      var cap = capturando(), novo = cap ? 'capturando' : 'livre';
      el.classList.add('e1-on'); el.classList.toggle('e1-capturando', cap); el.classList.toggle('e1-livre', !cap); el.classList.toggle('e1-compacto', E.compacto);
      if (novo !== E.estado) { E.estado = novo; E.trocas++; if (E.compacto) acordar(); }
      txt.textContent = cap ? 'ESC — Liberar mouse' : 'Mouse livre · 2 cliques retomam a câmera';
      el.title = cap ? 'Pressione ESC (ou clique aqui) para liberar o mouse' : 'O mouse está livre para menus e botões';
    }catch(e){ E.erro = String(e && e.message || e).slice(0, 120); E.ligado = false; try{ el.classList.remove('e1-on'); }catch(_){} }
  }
  var ultimoEsc = 0;
  document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape' || ev.code === 'Escape') ultimoEsc = Date.now(); }, true);
  document.addEventListener('pointerlockchange', function(){
    // saiu do bloqueio logo após um ESC → o jogador aprendeu a liberar; passados 2 usos, vira só a tecla
    if (!capturando() && Date.now() - ultimoEsc < 600) {
      E.liberacoesPorEsc++; try{ localStorage.setItem(CH, String(E.liberacoesPorEsc)); }catch(_){}
      if (E.liberacoesPorEsc >= 2) E.compacto = true;
    }
    aplicar();
  });
  el.addEventListener('click', function(){ if (capturando()) { try{ document.exitPointerLock(); }catch(_){} } });
  setInterval(aplicar, 500); aplicar();
  window.indicadorEscHub = function(v){ E.ligado = (v !== false); if (E.ligado) E.erro = null; aplicar(); return { ligado: E.ligado }; };
  window.diagnosticarEscHub = function(){ return { versao: E.versao, ligado: E.ligado, estado: E.estado, compacto: E.compacto, liberacoesPorEsc: E.liberacoesPorEsc, trocas: E.trocas, erro: E.erro, visivelNaTela: el.classList.contains('e1-on'), texto: txt.textContent }; };
})();
