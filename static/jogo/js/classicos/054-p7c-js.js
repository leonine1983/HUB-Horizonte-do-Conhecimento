
(function () {
  'use strict';
  if (window.EFEITO_AGUA_P7C) return;
  var ROOT = document.documentElement, VERSAO = 'v374.036-P7c', LIGADO = false, BARRA = null, soltar = null, ondas = 0;
  function kill() { try { return /[?&]efeitoAgua=0(&|$)/.test(String(window.location && window.location.search)); } catch (e) { return false; } }
  function reduzido() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function valido() { return ROOT.classList.contains('p7b-toque'); } // só na barra por toque
  function botaoDe(ev) { var t = ev && ev.target; return t && t.closest ? t.closest('.p6-botao') : null; }
  function posicionar(ev) { if (!BARRA || !BARRA.getBoundingClientRect || !ev) return; var r = BARRA.getBoundingClientRect(); if (r.width > 0) BARRA.style.setProperty('--p6-x', Math.round(ev.clientX - r.left) + 'px'); }
  function onda(b, ev) {
    if (reduzido() || !b.getBoundingClientRect || !document.createElement) return;
    var r = b.getBoundingClientRect(), o = document.createElement('span'); o.className = 'p7c-onda';
    if (r.width > 0 && ev && typeof ev.clientX === 'number') { o.style.setProperty('--p7c-ox', Math.round(ev.clientX - r.left) + 'px'); o.style.setProperty('--p7c-oy', Math.round(ev.clientY - r.top) + 'px'); }
    var fim = function () { if (o.parentNode) o.parentNode.removeChild(o); ondas = Math.max(0, ondas - 1); };
    o.addEventListener('animationend', fim); setTimeout(function () { if (o.parentNode) fim(); }, 800); // rede de segurança se animationend não vier
    if (ondas >= 4) return; ondas++; b.appendChild(o);
  }
  function descer(ev) { if (!valido()) return; var b = botaoDe(ev); if (!b) return; posicionar(ev); BARRA.classList.add('p7c-toque'); onda(b, ev); }
  function mover(ev) { if (!valido() || !BARRA.classList.contains('p7c-toque')) return; posicionar(ev); }
  function subir() { if (soltar !== null) clearTimeout(soltar); soltar = setTimeout(function () { soltar = null; if (BARRA) BARRA.classList.remove('p7c-toque'); }, 350); }
  function clicar(ev) {
    if (!valido() || reduzido()) return; var b = botaoDe(ev); if (!b) return;
    b.classList.remove('p7c-pulo'); void (b.offsetWidth); b.classList.add('p7c-pulo');
    var fim = function () { b.classList.remove('p7c-pulo'); }; b.addEventListener('animationend', fim); setTimeout(fim, 600);
  }
  function ativar() {
    if (LIGADO) return true; if (kill()) return false;
    BARRA = document.getElementById('p6-barra-liquida'); if (!BARRA) return false;
    BARRA.addEventListener('pointerdown', descer); BARRA.addEventListener('pointermove', mover);
    BARRA.addEventListener('pointerup', subir); BARRA.addEventListener('pointercancel', subir); BARRA.addEventListener('pointerleave', subir); BARRA.addEventListener('click', clicar);
    ROOT.classList.add('p7c-fx'); LIGADO = true; return true;
  }
  function reverter() {
    if (!LIGADO) return false;
    BARRA.removeEventListener('pointerdown', descer); BARRA.removeEventListener('pointermove', mover);
    BARRA.removeEventListener('pointerup', subir); BARRA.removeEventListener('pointercancel', subir); BARRA.removeEventListener('pointerleave', subir); BARRA.removeEventListener('click', clicar);
    if (soltar !== null) { clearTimeout(soltar); soltar = null; } BARRA.classList.remove('p7c-toque');
    ROOT.classList.remove('p7c-fx'); LIGADO = false; BARRA = null; return true;
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { ativar(); pronto = true; } catch (e) { pronto = false; }
  window.EFEITO_AGUA_P7C = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, ondasAtivas: ondas, reduzido: reduzido(), inicializou: pronto, killSwitch: kill() }; } };
})();
// ===== fim [HUB-P7C-EFEITO-JS] =====
