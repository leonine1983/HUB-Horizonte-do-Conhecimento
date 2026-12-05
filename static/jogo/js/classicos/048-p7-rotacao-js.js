
(function () {
  'use strict';
  if (window.ROTACAO_P7) return;
  var ROOT = document.documentElement, VERSAO = 'v374.033-P7a', LIGADO = false, ultimo = null, timers = [], disparos = 0;
  var ATRASOS = [120, 450]; // alguns navegadores móveis atualizam innerWidth/innerHeight depois do evento de rotação
  function killSwitch() { try { return /[?&]rotacao=0(&|$)/.test(String(window.location && window.location.search)); } catch (e) { return false; } }
  function tamanho() { return { w: Math.round(window.innerWidth || 0), h: Math.round(window.innerHeight || 0) }; }
  function toque() { try { return ('ontouchstart' in window) || (navigator && navigator.maxTouchPoints > 0); } catch (e) { return false; } }
  function formato(t) { if (!toque()) return 'pc'; return Math.min(t.w, t.h) >= 600 ? 'tablet' : 'celular'; }
  function marcar() {
    var t = tamanho(); ROOT.setAttribute('data-p7-orientacao', t.w > t.h ? 'paisagem' : 'retrato'); ROOT.setAttribute('data-p7-formato', formato(t)); return t;
  }
  function limpar() { timers.forEach(function (x) { clearTimeout(x); }); timers = []; }
  function redisparar() {
    // só repete o resize se o tamanho mudou desde a última vez (evita trabalho à toa); os ouvintes do jogo são os mesmos de um resize real
    var t = marcar(); if (ultimo && ultimo.w === t.w && ultimo.h === t.h) return false; ultimo = t;
    try { var ev = (typeof Event === 'function') ? new Event('resize') : null; if (ev && window.dispatchEvent) { window.dispatchEvent(ev); disparos++; return true; } } catch (e) {}
    return false;
  }
  function aoGirar() { limpar(); ATRASOS.forEach(function (ms) { timers.push(setTimeout(redisparar, ms)); }); }
  function aoRedimensionar() { var t = marcar(); ultimo = t; } // resize real/sintético só atualiza as marcas (não redispara: sem laço)
  function ativar() {
    if (LIGADO || killSwitch()) return LIGADO; ultimo = marcar();
    try { window.addEventListener('orientationchange', aoGirar); window.addEventListener('resize', aoRedimensionar);
      if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) window.screen.orientation.addEventListener('change', aoGirar); } catch (e) {}
    LIGADO = true; return true;
  }
  function reverter() {
    if (!LIGADO) return false; limpar();
    try { window.removeEventListener('orientationchange', aoGirar); window.removeEventListener('resize', aoRedimensionar);
      if (window.screen && window.screen.orientation && window.screen.orientation.removeEventListener) window.screen.orientation.removeEventListener('change', aoGirar); } catch (e) {}
    ROOT.removeAttribute('data-p7-orientacao'); ROOT.removeAttribute('data-p7-formato'); LIGADO = false; return true;
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { ativar(); pronto = true; } catch (e) { pronto = false; }
  window.ROTACAO_P7 = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, orientacao: ROOT.getAttribute('data-p7-orientacao'), formato: ROOT.getAttribute('data-p7-formato'), redisparos: disparos, inicializou: pronto, killSwitch: killSwitch() }; } };
})();
// ===== fim [HUB-P7-ROTACAO-JS] =====
