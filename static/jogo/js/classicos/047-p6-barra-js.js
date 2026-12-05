
(function () {
  'use strict';
  if (window.BARRA_LIQUIDA_P6) return;
  var ROOT = document.documentElement, VERSAO = 'v374.032-P6b', LIGADO = false, S = null, MQ = null;
  var CONSULTA_PC = '(min-width: 1100px) and (hover: hover) and (pointer: fine)';
  function id(x) { return document.getElementById(x); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); e.className = cls || ''; if (txt) e.textContent = txt; return e; }
  function matches(q) { try { return !!(window.matchMedia && window.matchMedia(q).matches); } catch (e) { return false; } }
  function killSwitch() { try {   return !/[?&]barraLiquida=1(&|$)/.test(String(window.location && window.location.search)); } catch (e) { return true; } }
  function executar(acao) {
    if (!acao) return;
    if (acao.tipo === 'home' && typeof mwTeleportarParaHome === 'function') mwTeleportarParaHome();
    else if (acao.tipo === 'forward' && typeof mwForwardClick === 'function') mwForwardClick(acao.id);
    else if (acao.tipo === 'submenu' && typeof mwAbrirSubmenu === 'function') mwAbrirSubmenu(acao);
  }
  function espelharBadge(origemId, destino) {
    var o = id(origemId); if (!o || !destino) return null;
    function copiar() { var t = String(o.textContent || '').trim(); destino.textContent = t; destino.classList.toggle('visivel', !(t === '' || t === '0' || /^0\//.test(t))); }
    copiar(); var obs = null;
    try { if (typeof MutationObserver === 'function') { obs = new MutationObserver(copiar); obs.observe(o, { childList: true, characterData: true, subtree: true }); } } catch (e) { obs = null; }
    return obs;
  }
  function construir() {
    var barra = id('p6-barra-liquida'); if (!barra || typeof MW_MAPA_BARRA === 'undefined') return null;
    var botoes = [], obs = [];
    barra.innerHTML = '';
    MW_MAPA_BARRA.forEach(function (slot) {
      var b = mk('button', 'p6-botao'); b.type = 'button'; b.setAttribute('aria-label', slot.rotulo); b.style.setProperty('--p6-acento', slot.acento || '#DFE6E9');
      b.appendChild(mk('span', 'p6-icone', slot.icone)); b.appendChild(mk('span', 'p6-rotulo', slot.rotulo));
      if (slot.badgeDe) { var bd = mk('span', 'p6-badge'); b.appendChild(bd); var o = espelharBadge(slot.badgeDe, bd); if (o) obs.push(o); }
      b.addEventListener('click', function (ev) { executar(slot.acao); if (ev && ev.detail > 0 && b.blur) b.blur(); }); // mouse: solta o foco p/ Espaço/Enter do jogo não reabrirem
      barra.appendChild(b); botoes.push(b);
    });
    return { barra: barra, botoes: botoes, obs: obs };
  }
  // ---- P6b: convivência com o HUD (compacta -> some) e VR ----
  function vis(r) { return !!r && r.width > 0 && r.height > 0; }
  function colide(a, b) { return a.left < b.right + 8 && a.right > b.left - 8 && a.top < b.bottom + 8 && a.bottom > b.top - 8; }
  function bate() {
    if (!S || !S.barra.getBoundingClientRect) return false; var r = S.barra.getBoundingClientRect(); if (!vis(r)) return false;
    return ['hud-topo-esquerda', 'hud-topo-direita', 'botao-tema'].some(function (n) { var e = id(n); if (!e || !e.getBoundingClientRect) return false; var a = e.getBoundingClientRect(); return vis(a) && colide(r, a); });
  }
  function ajustar() {
    if (!LIGADO || !S) return;
    ROOT.classList.remove('p6-oculta'); ROOT.classList.remove('p6-compacta');
    if (!bate()) return; ROOT.classList.add('p6-compacta'); if (!bate()) return;
    ROOT.classList.remove('p6-compacta'); ROOT.classList.add('p6-oculta'); // sem espaço: some; o menu ☰ continua disponível
  }
  function agendar() { if (S && S.pend) return; if (S) S.pend = true; var f = function () { if (S) S.pend = false; ajustar(); }; if (window.requestAnimationFrame) window.requestAnimationFrame(f); else f(); }
  function vrIni() { ROOT.classList.add('p6-vr'); } function vrFim() { ROOT.classList.remove('p6-vr'); }
  function tentarVR() {
    if (!S || S.xr) return;
    try { var x = (typeof renderer !== 'undefined' && renderer && renderer.xr) ? renderer.xr : null; if (!x || !x.addEventListener) return;
      x.addEventListener('sessionstart', vrIni); x.addEventListener('sessionend', vrFim); S.xr = x; if (x.isPresenting) vrIni(); } catch (e) {}
  }
  function aoCarregar() { tentarVR(); agendar(); }
  function teclas(ev) {
    var k = ev && ev.key; if (k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'Home' && k !== 'End') return;
    var bs = S.botoes, i = bs.indexOf(document.activeElement); if (i < 0) return;
    var n = k === 'ArrowLeft' ? (i + bs.length - 1) % bs.length : k === 'ArrowRight' ? (i + 1) % bs.length : k === 'Home' ? 0 : bs.length - 1;
    bs[n].focus(); if (ev.preventDefault) ev.preventDefault(); if (ev.stopPropagation) ev.stopPropagation();
  }
  function mover(ev) { if (!S || !ev || !S.barra.getBoundingClientRect) return; var r = S.barra.getBoundingClientRect(); if (r.width > 0) S.barra.style.setProperty('--p6-x', Math.round(ev.clientX - r.left) + 'px'); }
  function ativar() {
    if (LIGADO) return true; if (killSwitch()) return false;
    var c = construir(); if (!c) return false; S = c;
    S.barra.addEventListener('keydown', teclas); S.barra.addEventListener('pointermove', mover);
    ROOT.classList.add('p6-barra'); LIGADO = true;
    try { if (window.addEventListener) { window.addEventListener('resize', agendar); window.addEventListener('load', aoCarregar); }
      var hud = id('hud-moedas-compacto'); if (hud && typeof MutationObserver === 'function') { var mo = new MutationObserver(agendar); mo.observe(hud, { childList: true, characterData: true, subtree: true }); S.obs.push(mo); } } catch (e) {}
    tentarVR(); ajustar(); return true;
  }
  function reverter() {
    if (!LIGADO || !S) return false;
    S.obs.forEach(function (o) { try { o.disconnect(); } catch (e) {} });
    S.barra.removeEventListener('keydown', teclas); S.barra.removeEventListener('pointermove', mover); S.barra.innerHTML = '';
    try { if (window.removeEventListener) { window.removeEventListener('resize', agendar); window.removeEventListener('load', aoCarregar); } if (S.xr && S.xr.removeEventListener) { S.xr.removeEventListener('sessionstart', vrIni); S.xr.removeEventListener('sessionend', vrFim); } } catch (e) {}
    ['p6-vr', 'p6-oculta', 'p6-compacta'].forEach(function (c) { ROOT.classList.remove(c); });
    ROOT.classList.remove('p6-barra'); LIGADO = false; S = null; return true;
  }
  function sincronizar() { if (matches(CONSULTA_PC)) ativar(); else reverter(); }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false;
  try { sincronizar(); pronto = true; if (window.matchMedia) { MQ = window.matchMedia(CONSULTA_PC); if (MQ.addEventListener) MQ.addEventListener('change', sincronizar); } } catch (e) { pronto = false; }
  window.BARRA_LIQUIDA_P6 = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter, sincronizar: sincronizar, ajustar: ajustar,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, compacta: ROOT.classList.contains('p6-compacta'), oculta: ROOT.classList.contains('p6-oculta'), vr: ROOT.classList.contains('p6-vr'), botoes: S ? S.botoes.length : 0, inicializou: pronto, killSwitch: killSwitch() }; } };
})();
// ===== fim [HUB-P6-BARRA-JS] =====
