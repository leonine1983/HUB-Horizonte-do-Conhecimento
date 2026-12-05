
(function () {
  'use strict';
  if (window.DESEMPENHO_P8A) return;
  var ROOT = document.documentElement, VERSAO = 'v374.035-P8a', LIGADO = false, iv = null, LEVES = ['simples', 'ultraleve'];
  function kill() { try { return /[?&]a11y=0(&|$)/.test(String(window.location && window.location.search)); } catch (e) { return false; } }
  function perfil() { try { var st = window.estadoJogador; return st && typeof st.qualidadeGrafica === 'string' ? st.qualidadeGrafica : null; } catch (e) { return null; } }
  function leve() { var p = perfil(); return p !== null && LEVES.indexOf(p) >= 0; }
  function atualizar() { if (!LIGADO) return; ROOT.classList.toggle('p8-leve', leve()); }
  function ativar() {
    if (LIGADO) return true; if (kill()) return false;
    LIGADO = true; ROOT.classList.add('p8-a11y');
    try { if (window.addEventListener) window.addEventListener('load', atualizar); iv = setInterval(atualizar, 3000); } catch (e) {}
    atualizar(); return true;
  }
  function reverter() {
    if (!LIGADO) return false;
    try { if (window.removeEventListener) window.removeEventListener('load', atualizar); if (iv !== null) clearInterval(iv); } catch (e) {}
    iv = null; ROOT.classList.remove('p8-a11y'); ROOT.classList.remove('p8-leve'); LIGADO = false; return true;
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { ativar(); pronto = true; } catch (e) { pronto = false; }
  window.DESEMPENHO_P8A = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter, atualizar: atualizar,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, perfil: perfil(), leve: ROOT.classList.contains('p8-leve'), inicializou: pronto, killSwitch: kill() }; } };
})();
// ===== fim [HUB-P8A-JS] =====
