/* HUB Etapa 6 — 04 editor: modo de edição arrastável (camada própria; removida por completo ao sair). */
(function () {
  'use strict';
  var C = window.HUB_CONTROLES, H = document.documentElement;
  var ov = null, bar = null, perfil = null, rasc = null, base = null, sel = null, drag = null, inset = { t: 0, r: 0, b: 0, l: 0 };
  C.editando = false;
  function insets() {
    var p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
    document.body.appendChild(p); var cs = getComputedStyle(p);
    inset = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    p.remove();
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function entrada(k) { return rasc[k] || base[k].def; }
  function tam(k) { var e = entrada(k); return { w: base[k].w * e.s, h: base[k].h * e.s }; }
  function limitar(k, x, y) {
    var W = innerWidth, Hh = innerHeight, t = tam(k), m = 4;
    return {
      x: clamp(x, (t.w / 2 + m + inset.l) / W, 1 - (t.w / 2 + m + inset.r) / W),
      y: clamp(y, (t.h / 2 + m + inset.t) / Hh, 1 - (t.h / 2 + m + inset.b) / Hh)
    };
  }
  function set(k, parte) {
    var e = Object.assign({}, entrada(k), parte), l = limitar(k, e.x, e.y);
    e.x = l.x; e.y = l.y;
    e.s = clamp(e.s, C.LIM.s[0], C.LIM.s[1]); e.o = clamp(e.o, C.LIM.o[0], C.LIM.o[1]);
    rasc[k] = e; redesenha();
  }
  function redesenha() {
    C.aplicar(rasc, true);
    Object.keys(C.IDS).forEach(function (k) {
      var h = ov.querySelector('[data-k="' + k + '"]'), e = entrada(k), t = tam(k);
      h.style.cssText = 'left:' + e.x * 100 + '%;top:' + e.y * 100 + '%;width:' + t.w + 'px;height:' + t.h + 'px';
      h.classList.toggle('hubc-sel', k === sel);
    });
    var e = entrada(sel);
    bar.querySelector('[data-r="s"]').value = Math.round(e.s * 100);
    bar.querySelector('[data-r="o"]').value = Math.round(e.o * 100);
    bar.querySelector('.hubc-nome').textContent = C.NOMES[sel];
  }
  function ajustaBarra() {
    var r = bar.getBoundingClientRect(), sobre = false;
    Object.keys(C.IDS).forEach(function (k) {
      var h = ov.querySelector('[data-k="' + k + '"]').getBoundingClientRect();
      if (h.right > r.left && h.left < r.right && h.bottom > r.top && h.top < r.bottom) sobre = true;
    });
    if (sobre) bar.classList.toggle('hubc-topo');
  }
  function fecha() {
    window.removeEventListener('pointerdown', ptr, true); window.removeEventListener('pointermove', ptr, true);
    window.removeEventListener('pointerup', ptr, true); window.removeEventListener('pointercancel', ptr, true);
    ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup'].forEach(function (t) { window.removeEventListener(t, bloqueia, true); });
    window.removeEventListener('keydown', tecla, true); window.removeEventListener('keyup', teclaUp, true);
    ov.remove(); ov = bar = null; C.editando = false; H.removeAttribute('data-hubc-edit');
    C.aplicarSalvo();
  }
  function salvar() {
    var novo = JSON.parse(JSON.stringify(C.atual));
    novo[perfil] = {}; Object.keys(rasc).forEach(function (k) { novo[perfil][k] = rasc[k]; });
    if (C.gravar(novo)) { C.atual = C.ler(); fecha(); if (C.aoSalvar) C.aoSalvar(true); }
    else { var m = bar.querySelector('.hubc-aviso'); C.msg(m, 'Não foi possível salvar (armazenamento indisponível).', true); }
  }
  function cancela() { fecha(); if (C.aoSalvar) C.aoSalvar(false); }
  function padrao() { rasc = {}; redesenha(); }
  function dentro(e) { return ov && ov.contains(e.target); }
  function bloqueia(e) { if (dentro(e)) e.stopPropagation(); }
  function ptr(e) {
    if (!dentro(e)) { e.stopPropagation(); e.preventDefault(); return; }   // nada fora do editor chega ao jogo
    e.stopPropagation();
    var h = e.target.closest ? e.target.closest('.hubc-alca') : null;
    if (e.type === 'pointerdown' && h) {
      sel = h.getAttribute('data-k'); var en = entrada(sel);
      drag = { id: e.pointerId, dx: e.clientX / innerWidth - en.x, dy: e.clientY / innerHeight - en.y, k: sel };
      try { h.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
      e.preventDefault(); redesenha();
    } else if (e.type === 'pointermove' && drag && e.pointerId === drag.id) {
      set(drag.k, { x: e.clientX / innerWidth - drag.dx, y: e.clientY / innerHeight - drag.dy });
    } else if ((e.type === 'pointerup' || e.type === 'pointercancel') && drag && e.pointerId === drag.id) {
      drag = null; ajustaBarra();
    }
  }
  function tecla(e) {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cancela(); return; }
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    var emBarra = bar && bar.contains(e.target) && /^(INPUT|BUTTON)$/.test(e.target.tagName);
    if (d && !(emBarra && e.target.tagName === 'INPUT')) {
      var p = e.shiftKey ? 0.05 : 0.01, en = entrada(sel);
      set(sel, { x: en.x + d[0] * p, y: en.y + d[1] * p }); e.stopPropagation(); e.preventDefault(); return;
    }
    if (!emBarra) e.stopPropagation();
  }
  function teclaUp(e) { if (!(bar && bar.contains(e.target))) e.stopPropagation(); }
  C.abrirEditor = function () {
    if (C.editando) return;
    var fp = document.getElementById('botao-fechar-painel-acoes'); if (fp) fp.click();
    perfil = C.perfilAtual(); insets();
    H.setAttribute('data-hubc-edit', '1'); C.editando = true;
    rasc = JSON.parse(JSON.stringify(C.atual[perfil] || {}));
    C.aplicar(rasc, true);                       // mede já com o perfil salvo aplicado
    base = {};
    Object.keys(C.IDS).forEach(function (k) {
      var el = document.getElementById(C.IDS[k]); if (!el) return;
      var r = el.getBoundingClientRect(), e = rasc[k] || {}, s = e.s || 1;
      var w = el.offsetWidth || 64, hh = el.offsetHeight || 64;
      base[k] = { w: w, h: hh, def: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, s: s, o: 1 } };
    });
    ov = document.createElement('div'); ov.id = 'hubc-editor';
    var html = '';
    Object.keys(C.IDS).forEach(function (k) { html += '<div class="hubc-alca" data-k="' + k + '"><span>' + C.NOMES[k] + '</span></div>'; });
    html += '<div id="hubc-barra"><div class="hubc-tit">Editar controles — ' + C.NOMES_PERFIL[perfil] + ' · <b class="hubc-nome"></b></div>' +
      '<label>Tamanho <input type="range" data-r="s" min="60" max="160" step="5"></label>' +
      '<label>Opacidade <input type="range" data-r="o" min="30" max="100" step="5"></label>' +
      '<div class="hubc-botoes"><button type="button" data-a="padrao">Padrão</button><button type="button" data-a="cancelar">Cancelar</button><button type="button" data-a="salvar">Salvar</button></div>' +
      '<div class="hubc-aviso hubc-msg"></div></div>';
    ov.innerHTML = html; document.body.appendChild(ov); bar = ov.querySelector('#hubc-barra');
    sel = Object.keys(base)[0];
    bar.addEventListener('input', function (e) { var r = e.target.getAttribute('data-r'); if (r) { var o = {}; o[r] = e.target.value / 100; set(sel, o); } });
    bar.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'salvar') salvar(); else if (a === 'cancelar') cancela(); else if (a === 'padrao') padrao();
      e.stopPropagation();
    });
    ov.addEventListener('click', function (e) { e.stopPropagation(); });
    window.addEventListener('pointerdown', ptr, true); window.addEventListener('pointermove', ptr, true);
    window.addEventListener('pointerup', ptr, true); window.addEventListener('pointercancel', ptr, true);
    ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup'].forEach(function (t) { window.addEventListener(t, bloqueia, true); });
    window.addEventListener('keydown', tecla, true); window.addEventListener('keyup', teclaUp, true);
    redesenha(); ajustaBarra();
  };
  /* Se o perfil (orientação) mudar durante a edição, cancela para não gravar no perfil errado. */
  C.aoMudarPerfil = function () { if (C.editando && C.perfilAtual() !== perfil) cancela(); };
  /* Entrada no menu: Painel de Ações > Controles */
  var b = C.secao('controles');
  if (b) {
    b.innerHTML = '<h3>Personalizar controles</h3><p>Arraste joystick, Pular, Ação e Entrar. Cada orientação (retrato, paisagem, computador) tem seu próprio layout.</p>' +
      '<div class="hubc-linha"><button type="button" id="hubc-abrir">🎮 Personalizar controles</button></div><div class="hubc-msg" id="hubc-msg-ctrl"></div>';
    b.querySelector('#hubc-abrir').addEventListener('click', C.abrirEditor);
    C.aoSalvar = function (ok) { C.msg(document.getElementById('hubc-msg-ctrl'), ok ? 'Controles salvos.' : 'Edição cancelada.'); };
  }
})();
