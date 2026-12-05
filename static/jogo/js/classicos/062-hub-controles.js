/* HUB Etapa 6 — 03 aplicador: transforma perfis em CSS dinâmico. Sem configuração salva, NADA muda no jogo. */
(function () {
  'use strict';
  var C = window.HUB_CONTROLES, H = document.documentElement;
  var estilo = document.createElement('style'); estilo.id = 'hubc-estilo-dinamico';
  document.body.appendChild(estilo);
  var ultimo = null;
  function pc(v) { return (Math.round(v * 10000) / 100) + '%'; }
  C.css = function (perfil, dados, editando) {
    var out = [];
    Object.keys(dados || {}).forEach(function (k) {
      var d = dados[k], id = '#' + C.IDS[k];
      if (!d || !C.IDS[k]) return;
      out.push(id + '{left:' + pc(d.x) + '!important;top:' + pc(d.y) + '!important;right:auto!important;bottom:auto!important;' +
        'transform:translate(-50%,-50%) scale(' + d.s + ')!important;transition:none!important}');
      if (d.o < 1) {
        if (k === 'joystick') out.push(id + '{opacity:' + d.o + '!important}');
        else if (k === 'pular') out.push(id + ':not(.no-ar){opacity:' + d.o + '!important}');
        else out.push(id + '.ativo{opacity:' + d.o + '!important}');
      }
      if (editando) out.push('html[data-hubc-edit] ' + id + '{opacity:' + d.o + '!important}');
    });
    return out.join('\n');
  };
  /* Aplica um perfil (salvo, ou rascunho com editando=true). Idempotente. */
  C.aplicar = function (dados, editando) {
    var css = C.css(C.perfilAtual(), dados, editando);
    if (css !== ultimo) { estilo.textContent = css; ultimo = css; }
    if (css) H.setAttribute('data-hubc', C.perfilAtual()); else H.removeAttribute('data-hubc');
  };
  C.aplicarSalvo = function () { if (!C.editando) C.aplicar(C.atual[C.perfilAtual()] || {}, false); };
  var t = null;
  function agenda() { clearTimeout(t); t = setTimeout(function () { if (C.aoMudarPerfil) C.aoMudarPerfil(); C.aplicarSalvo(); }, 150); }
  new MutationObserver(agenda).observe(H, { attributes: true, attributeFilter: ['data-p7-orientacao', 'data-p7-formato'] });
  window.addEventListener('resize', agenda);
  window.addEventListener('orientationchange', agenda);
  C.aplicarSalvo();
})();
