
(function () {
  'use strict';
  if (window.A11Y_LEITOR_P8B) return;
  var ROOT = document.documentElement, VERSAO = 'v374.038-P8b', LIGADO = false, BARRA = null, obsBarra = null, obsCart = null, obsCorpo = null, segura = null, soltaTm = null, atual = null, ESPERA = 400;
  function kill() { try { return /[?&](a11y|leitor)=0(&|$)/.test(String(window.location && window.location.search)); } catch (e) { return false; } }
  function id(x) { return document.getElementById(x); }
  // --- leitor de tela: barra ---
  function rotularBarra() {
    if (!BARRA || !BARRA.querySelectorAll) return; BARRA.setAttribute('aria-orientation', 'horizontal');
    var ics = BARRA.querySelectorAll('.p6-icone, .p6-rotulo'); for (var i = 0; i < ics.length; i++) ics[i].setAttribute('aria-hidden', 'true'); // o nome vem do aria-label do botão; emoji e rótulo visual não são lidos duas vezes
    var bd = BARRA.querySelectorAll('.p6-badge'); for (var j = 0; j < bd.length; j++) { var b = bd[j].parentNode, n = String(bd[j].textContent || '').trim(), r = b && b.getAttribute ? b.getAttribute('aria-label') : null; if (b && b.setAttribute && r) { var base = String(r).replace(/ \(\d+.*\)$/, ''); b.setAttribute('aria-label', n && bd[j].classList.contains('visivel') ? base + ' (' + n + ')' : base); } } // contagem lida junto do nome
  }
  // --- leitor de tela: cartões da P2 (container já é role=status/aria-live) ---
  function rotularCartoes(cont) {
    if (!cont || !cont.querySelectorAll) return; var l = cont.querySelectorAll('.p2-ic, .p2-barra'); for (var i = 0; i < l.length; i++) l[i].setAttribute('aria-hidden', 'true'); // emoji decorativo; progresso já está no texto "atual/meta"
  }
  function achar() {
    var c = id('p2-avisos-missao'); if (c && !obsCart && typeof MutationObserver === 'function') { rotularCartoes(c); obsCart = new MutationObserver(function () { rotularCartoes(c); }); obsCart.observe(c, { childList: true, subtree: true }); }
    return !!c;
  }
  // --- rótulo ao segurar (toque) ---
  function botaoDe(ev) { var t = ev && ev.target; return t && t.closest ? t.closest('.p6-botao') : null; }
  function mostrar(b) { if (atual && atual !== b) atual.classList.remove('p8b-rotulo'); atual = b; b.classList.add('p8b-rotulo'); }
  function esconder() { if (segura !== null) { clearTimeout(segura); segura = null; } if (atual) { atual.classList.remove('p8b-rotulo'); atual = null; } }
  function descer(ev) { if (!ROOT.classList.contains('p7b-toque')) return; var b = botaoDe(ev); if (!b) return; esconder(); segura = setTimeout(function () { segura = null; mostrar(b); }, ESPERA); }
  function subir() { if (segura !== null) { clearTimeout(segura); segura = null; } if (soltaTm !== null) clearTimeout(soltaTm); soltaTm = setTimeout(function () { soltaTm = null; esconder(); }, 700); } // fica um instante após soltar p/ dar tempo de ler
  function ativar() {
    if (LIGADO) return true; if (kill()) return false;
    BARRA = id('p6-barra-liquida'); if (!BARRA) return false;
    BARRA.addEventListener('pointerdown', descer); BARRA.addEventListener('pointerup', subir); BARRA.addEventListener('pointercancel', subir); BARRA.addEventListener('pointerleave', subir);
    rotularBarra(); ROOT.classList.add('p8b-fx'); LIGADO = true;
    try { if (typeof MutationObserver === 'function') { obsBarra = new MutationObserver(rotularBarra); obsBarra.observe(BARRA, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      if (!achar() && document.body) { obsCorpo = new MutationObserver(function () { if (achar() && obsCorpo) { obsCorpo.disconnect(); obsCorpo = null; } }); obsCorpo.observe(document.body, { childList: true }); } } } catch (e) {}
    return true;
  }
  function reverter() {
    if (!LIGADO) return false;
    BARRA.removeEventListener('pointerdown', descer); BARRA.removeEventListener('pointerup', subir); BARRA.removeEventListener('pointercancel', subir); BARRA.removeEventListener('pointerleave', subir);
    [obsBarra, obsCart, obsCorpo].forEach(function (o) { if (o) { try { o.disconnect(); } catch (e) {} } }); obsBarra = obsCart = obsCorpo = null;
    if (soltaTm !== null) { clearTimeout(soltaTm); soltaTm = null; } esconder(); ROOT.classList.remove('p8b-fx'); LIGADO = false; BARRA = null; return true;
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { ativar(); pronto = true; } catch (e) { pronto = false; }
  window.A11Y_LEITOR_P8B = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter, rotularBarra: rotularBarra,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, rotuloVisivel: !!atual, inicializou: pronto, killSwitch: kill() }; } };
})();
// ===== fim [HUB-P8B-A11Y-JS] =====
