
(function () {
  'use strict';
  if (window.BOTOES_P1) return;               // idempotente
  var ROOT = document.documentElement, LIGADO = true, VERSAO = 'v374.026-P1';
  var CATS = [['sair', /^(sair|voltar|subir)/i], ['falar', /^(falar|ajudar|perguntar|conversar)/i], ['coletar', /^(pegar|colher|cortar|coletar)/i],
              ['examinar', /^examinar/i], ['perigo', /^(desafiar|atacar)/i], ['porta', /^(abrir|fechar)/i], ['entrar', /^(entrar|explorar|mergulhar)/i]];
  function classificar(rotulo) {
    var t = String(rotulo == null ? '' : rotulo).trim();
    for (var i = 0; i < CATS.length; i++) { if (CATS[i][1].test(t)) return CATS[i][0]; }
    return 'entrar';
  }
  function texto(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function id(x) { return document.getElementById(x); }
  var ult = { ctx: null, rot: null };
  function aplicarInteragir() {
    var b = id('botao-interagir-toque'); if (!b) return;
    var r = b.querySelector ? b.querySelector('.rotulo-interagir-toque') : null, rot = texto(r), ctx = classificar(rot);
    if (b.dataset) b.dataset.p1Ctx = ctx;
    if (rot && b.setAttribute) b.setAttribute('aria-label', rot);
    var mudou = (ctx !== ult.ctx || rot !== ult.rot); ult.ctx = ctx; ult.rot = rot;
    if (mudou && b.dataset) { b.dataset.p1Anim = '0'; void b.offsetWidth; b.dataset.p1Anim = '1'; }
  }
  function aplicarRotuloAria(idBtn, padrao) {
    var b = id(idBtn); if (!b || !b.setAttribute) return;
    var t = texto(b); b.setAttribute('aria-label', t || padrao);
  }
  function marcarGrupos() {
    var g = { 'botao-pular-toque': 'principal', 'botao-acao-toque': 'principal', 'botao-interagir-toque': 'contextual',
              'dock-esquerda': 'navegacao', 'dock-direita': 'navegacao', 'barra-acoes-unificada': 'navegacao' };
    Object.keys(g).forEach(function (k) { var e = id(k); if (e && e.dataset) e.dataset.p1Grupo = g[k]; });
  }
  function atualizar() { try { aplicarInteragir(); aplicarRotuloAria('botao-pular-toque', 'Pular'); aplicarRotuloAria('botao-acao-toque', 'Ação'); } catch (e) { /* visual apenas: nunca quebra o jogo */ } }
  function observar() {
    if (typeof MutationObserver !== 'function') return;
    ['botao-interagir-toque', 'botao-acao-toque', 'botao-pular-toque'].forEach(function (k) {
      var e = id(k); if (!e) return;
      new MutationObserver(function () { if (LIGADO) atualizar(); }).observe(e, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    });
  }
  function ativo(v) { if (v === undefined) return LIGADO; LIGADO = !!v; ROOT.classList[LIGADO ? 'add' : 'remove']('p1-botoes'); if (LIGADO) atualizar(); return LIGADO; }
  ROOT.classList.add('p1-botoes'); marcarGrupos(); atualizar(); observar();
  window.BOTOES_P1 = { versao: VERSAO, ativo: ativo, classificar: classificar, atualizar: atualizar,
    resumo: function () { var b = id('botao-interagir-toque'); return { versao: VERSAO, ligado: LIGADO, ctx: b && b.dataset ? b.dataset.p1Ctx : null, aria: b && b.getAttribute ? b.getAttribute('aria-label') : null }; } };
})();
// ===== fim [HUB-P1-BOTOES-JS] =====
