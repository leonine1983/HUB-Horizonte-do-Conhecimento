/* HUB Etapa 6 — 01 esquema: ids, perfis, limites e validação. Nada aqui altera o jogo. */
(function () {
  'use strict';
  var C = window.HUB_CONTROLES = window.HUB_CONTROLES || {};
  C.CHAVE = 'hub_controles_v1';
  C.IDS = { joystick: 'joystick-base', pular: 'botao-pular-toque', acao: 'botao-acao-toque', entrar: 'botao-interagir-toque' };
  C.NOMES = { joystick: 'Joystick', pular: 'Pular', acao: 'Ação', entrar: 'Entrar' };
  C.PERFIS = ['portrait', 'landscape', 'desktop'];
  C.NOMES_PERFIL = { portrait: 'Retrato', landscape: 'Paisagem', desktop: 'Computador' };
  C.LIM = { x: [0, 1], y: [0, 1], s: [0.6, 1.6], o: [0.3, 1] };
  C.perfilAtual = function () {
    var h = document.documentElement;
    if (h.getAttribute('data-p7-formato') === 'pc') return 'desktop';
    var o = h.getAttribute('data-p7-orientacao');
    if (o === 'paisagem') return 'landscape';
    if (o === 'retrato') return 'portrait';
    return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
  };
  C.vazio = function () { return { portrait: {}, landscape: {}, desktop: {} }; };
  function num(v, lim) { return typeof v === 'number' && isFinite(v) && v >= lim[0] && v <= lim[1]; }
  function simples(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
  /* Um controle: só x,y (obrigatórios) e s,o (opcionais), todos dentro dos limites. Retorna cópia limpa ou null. */
  C.validarControle = function (c) {
    if (!simples(c)) return null;
    var ks = Object.keys(c);
    for (var i = 0; i < ks.length; i++) if (['x', 'y', 's', 'o'].indexOf(ks[i]) < 0) return null;
    var s = c.s === undefined ? 1 : c.s, o = c.o === undefined ? 1 : c.o;
    if (!num(c.x, C.LIM.x) || !num(c.y, C.LIM.y) || !num(s, C.LIM.s) || !num(o, C.LIM.o)) return null;
    return { x: c.x, y: c.y, s: s, o: o };
  };
  /* Perfis inteiros (modo estrito: qualquer chave/valor desconhecido ou fora do limite recusa tudo). */
  C.validarPerfis = function (p) {
    if (!simples(p)) return { ok: false, erro: 'formato inválido' };
    var out = C.vazio(), n = 0, ps = Object.keys(p);
    for (var i = 0; i < ps.length; i++) {
      if (C.PERFIS.indexOf(ps[i]) < 0) return { ok: false, erro: 'perfil desconhecido: ' + String(ps[i]).slice(0, 20) };
      if (!simples(p[ps[i]])) return { ok: false, erro: 'perfil inválido' };
      var cs = Object.keys(p[ps[i]]);
      for (var j = 0; j < cs.length; j++) {
        if (!C.IDS[cs[j]]) return { ok: false, erro: 'controle desconhecido: ' + String(cs[j]).slice(0, 20) };
        var v = C.validarControle(p[ps[i]][cs[j]]);
        if (!v) return { ok: false, erro: 'valor inválido em ' + cs[j] };
        out[ps[i]][cs[j]] = v; n++;
      }
    }
    return { ok: true, perfis: out, total: n };
  };
  C.contar = function (p) { var n = 0; C.PERFIS.forEach(function (k) { n += Object.keys(p[k] || {}).length; }); return n; };
  /* Painel de Ações: devolve (criando) um bloco dentro da seção existente "controles"/"configuracoes". */
  C.secao = function (nome) {
    var corpo = document.getElementById('modal-painel-acoes-corpo');
    if (!corpo) return null;
    var sec = corpo.querySelector('.secao-painel-acoes[data-secao-painel-acoes="' + nome + '"]');
    if (!sec) return null;
    var b = sec.querySelector('.hubc-secao');
    if (!b) {
      b = document.createElement('div'); b.className = 'hubc-secao'; b.setAttribute('data-hubc-sec', nome);
      sec.appendChild(b);
      var v = sec.querySelector('.secao-painel-acoes-vazia'); if (v) v.style.display = 'none';
    }
    return b;
  };
  C.msg = function (el, texto, erro) { if (!el) return; el.textContent = texto; el.className = 'hubc-msg' + (erro ? ' hubc-erro' : ''); };
})();
