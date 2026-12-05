
(function () {
  'use strict';
  if (window.TOQUE_P7B) return;
  var ROOT = document.documentElement, VERSAO = 'v374.034-P7b', LIGADO = false, EU = false, MQ = null, tm = null;
  var CONSULTA_PC = '(min-width: 1100px) and (hover: hover) and (pointer: fine)', LADO_TABLET = 600;
  function param(n) { try { var m = new RegExp('[?&]' + n + '=([A-Za-z0-9]+)').exec(String(window.location && window.location.search)); return m ? m[1] : null; } catch (e) { return null; } }
  function matches(q) { try { return !!(window.matchMedia && window.matchMedia(q).matches); } catch (e) { return false; } }
  function toque() { try { return (window.navigator && window.navigator.maxTouchPoints > 0) || ('ontouchstart' in window); } catch (e) { return false; } }
  function menorLado() { return Math.min(window.innerWidth || 0, window.innerHeight || 0); }
  // Quem recebe a barra por toque: tablet por padrão; celular só com ?barraToque=1 (decisão: tela pequena, joystick/botões nas bordas); ?barraToque=0 desliga.
  function quer() { var p = param('barraToque'); if (p === '0') return false; if (p === '1') return true; return toque() && menorLado() >= LADO_TABLET; }
  function avaliar() {
    var B = window.BARRA_LIQUIDA_P6; if (!B || !LIGADO) return;
    if (quer()) { if (!B.ativo() && B.ativar()) EU = true; }
    else if (EU) { if (B.ativo() && !matches(CONSULTA_PC)) B.reverter(); EU = false; }
    ROOT.classList.toggle('p7b-toque', quer() && !!B.ativo());
  }
  function agendar() { if (tm !== null) return; tm = setTimeout(function () { tm = null; avaliar(); }, 0); } // adia p/ rodar depois do sincronizar() da P6
  function ativar() {
    if (LIGADO) return true;
    LIGADO = true; if (param('areaSegura') !== '0') ROOT.classList.add('p7b-seguro');
    try { if (window.addEventListener) { window.addEventListener('resize', agendar); window.addEventListener('load', agendar); }
      if (window.matchMedia) { MQ = window.matchMedia(CONSULTA_PC); if (MQ.addEventListener) MQ.addEventListener('change', agendar); } } catch (e) {}
    avaliar(); return true;
  }
  function reverter() {
    if (!LIGADO) return false;
    try { if (window.removeEventListener) { window.removeEventListener('resize', agendar); window.removeEventListener('load', agendar); } if (MQ && MQ.removeEventListener) MQ.removeEventListener('change', agendar); } catch (e) {}
    if (tm !== null) { clearTimeout(tm); tm = null; }
    var B = window.BARRA_LIQUIDA_P6; if (EU && B && B.ativo() && !matches(CONSULTA_PC)) B.reverter();
    EU = false; MQ = null; ROOT.classList.remove('p7b-toque'); ROOT.classList.remove('p7b-seguro'); LIGADO = false; return true;
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { ativar(); pronto = true; } catch (e) { pronto = false; }
  window.TOQUE_P7B = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter, avaliar: avaliar,
    resumo: function () { var B = window.BARRA_LIQUIDA_P6, r = B && B.resumo ? B.resumo() : {}; return { versao: VERSAO, ligado: LIGADO, barraPorToque: ROOT.classList.contains('p7b-toque'), areaSegura: ROOT.classList.contains('p7b-seguro'),
      barraP6: !!(B && B.ativo()), oculta: !!r.oculta, ativadaPorMim: EU, inicializou: pronto, barraToqueParam: param('barraToque') } ; } };
})();
// ===== fim [HUB-P7B-TOQUE-JS] =====
