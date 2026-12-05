
(function () {
  'use strict';
  if (window.AVISOS_MISSAO) return;
  var ROOT = document.documentElement, VERSAO = 'v374.027-P2', LIGADO = true, MAX_VISIVEIS = 2, MAX_FILA = 8;
  var T = { nova: { ic: '🆕', rot: 'Nova missão', dur: 4200 }, progresso: { ic: '📈', rot: 'Progresso', dur: 2400 }, concluida: { ic: '✅', rot: 'Missão concluída', dur: 3800 },
            recompensa: { ic: '🎁', rot: 'Recompensa', dur: 3400 }, contextual: { ic: '💡', rot: 'Dica', dur: 3200 }, indisponivel: { ic: '🔒', rot: 'Indisponível', dur: 3000 } };
  var ativos = [], fila = [], cont = null, suprimirAte = 0, toastEl = null;
  function agora() { return Date.now(); }
  function reduzido() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function container() {
    if (cont) return cont;
    cont = document.getElementById('p2-avisos-missao');
    if (!cont) { cont = document.createElement('div'); cont.id = 'p2-avisos-missao'; cont.setAttribute('role', 'status'); cont.setAttribute('aria-live', 'polite'); (document.body || ROOT).appendChild(cont); }
    return cont;
  }
  function div(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  function preencher(c, o) {
    var d = T[c.tipo], rot = o.rotulo || d.rot;
    if (c.tipo === 'progresso' && o.meta) { rot += ' · ' + o.atual + '/' + o.meta; }
    c.rot.textContent = rot; c.ti.textContent = String(o.titulo == null ? '' : o.titulo);
    if (c.fill) { var p = o.meta ? Math.max(0, Math.min(100, Math.round(o.atual / o.meta * 100))) : 0; c.fill.style.width = p + '%'; }
  }
  function armar(c) { clearTimeout(c.timer); c.timer = setTimeout(function () { sair(c); }, T[c.tipo].dur); }
  function exibir(item) {
    var c = { key: item.key, tipo: item.tipo, id: item.id }, el = div('p2-cartao p2-t-' + item.tipo), ic = document.createElement('span'), tx = div('p2-tx');
    ic.className = 'p2-ic'; ic.textContent = T[item.tipo].ic; c.rot = div('p2-rot'); c.ti = div('p2-ti'); tx.appendChild(c.rot); tx.appendChild(c.ti);
    if (item.tipo === 'progresso') { var b = div('p2-barra'), i = document.createElement('i'); i.className = 'p2-barra-i'; b.appendChild(i); tx.appendChild(b); c.fill = i; }
    el.appendChild(ic); el.appendChild(tx); c.el = el; preencher(c, item.o); container().appendChild(el); ativos.push(c); armar(c); return c;
  }
  function drenar() { while (LIGADO && ativos.length < MAX_VISIVEIS && fila.length) exibir(fila.shift()); }
  function sair(c, semDrenar) {
    var k = ativos.indexOf(c); if (k < 0) return; ativos.splice(k, 1); clearTimeout(c.timer);
    if (c.el.classList) c.el.classList.add('p2-saindo');
    if (reduzido()) c.el.remove(); else setTimeout(function () { c.el.remove(); }, 220);
    if (!semDrenar) drenar();
  }
  function tirarPorId(id, tipo) {
    ativos.slice().forEach(function (c) { if (c.id === id && c.tipo === tipo) sair(c); });
    fila = fila.filter(function (q) { return !(q.id === id && q.tipo === tipo); });
  }
  function mostrar(tipo, o) {
    if (!LIGADO || !T[tipo]) return false;
    o = o || {}; var id = o.id == null ? '' : String(o.id), key = tipo + ':' + id, i;
    if (tipo === 'concluida') tirarPorId(id, 'progresso');
    for (i = 0; i < ativos.length; i++) { if (ativos[i].key === key) { preencher(ativos[i], o); armar(ativos[i]); return true; } }
    for (i = 0; i < fila.length; i++) { if (fila[i].key === key) { fila[i].o = o; return true; } }
    var item = { key: key, tipo: tipo, id: id, o: o }, alta = (tipo === 'concluida' || tipo === 'recompensa');
    if (ativos.length < MAX_VISIVEIS) { exibir(item); return true; }
    if (alta) {
      var baixo = ativos.filter(function (c) { return c.tipo === 'progresso' || c.tipo === 'contextual'; })[0];
      if (baixo) sair(baixo, true);
      if (ativos.length < MAX_VISIVEIS) exibir(item); else fila.unshift(item);
      return true;
    }
    fila.push(item);
    while (fila.length > MAX_FILA) { var j = -1; for (i = 0; i < fila.length; i++) { if (fila[i].tipo === 'progresso' || fila[i].tipo === 'contextual') { j = i; break; } } fila.splice(j < 0 ? 0 : j, 1); }
    return true;
  }
  function pref(diaria) { return diaria ? 'd:' : 'm:'; }
  function marcarSuprimirToast() { suprimirAte = agora() + 250; }
  function progresso(def, prog, diaria) { if (!def || !prog || prog.progresso >= def.meta) return false; return mostrar('progresso', { id: pref(diaria) + def.id, titulo: def.titulo, atual: prog.progresso, meta: def.meta }); }
  function concluida(def, diaria) { if (!def) return false; var r = mostrar('concluida', { id: pref(diaria) + def.id, titulo: def.titulo, rotulo: diaria ? 'Missão diária concluída' : 'Missão concluída' }); if (r) marcarSuprimirToast(); return r; }
  function recompensa(def, diaria) { if (!def || !def.recompensa) return false; var r = mostrar('recompensa', { id: pref(diaria) + def.id, titulo: '+' + def.recompensa.valor + ' ⭐ recebido!', rotulo: 'Recompensa' }); if (r) marcarSuprimirToast(); return r; }
  function limpar() { ativos.slice().forEach(function (c) { clearTimeout(c.timer); c.el.remove(); }); ativos = []; fila = []; }
  function ativo(v) {
    if (v === undefined) return LIGADO; LIGADO = !!v;
    if (LIGADO) ROOT.classList.add('p2-avisos'); else { ROOT.classList.remove('p2-avisos'); limpar(); if (toastEl && toastEl.classList) toastEl.classList.remove('p2-oculto'); }
    return LIGADO;
  }
  function observarToast() {
    toastEl = document.getElementById('toast-notificacao'); if (!toastEl || typeof MutationObserver !== 'function') return;
    new MutationObserver(function () {
      if (!LIGADO) { toastEl.classList.remove('p2-oculto'); return; }
      if (agora() <= suprimirAte) { toastEl.classList.add('p2-oculto'); suprimirAte = 0; } else toastEl.classList.remove('p2-oculto');
    }).observe(toastEl, { childList: true, characterData: true, subtree: true });
  }
  ROOT.classList.add('p2-avisos'); observarToast();
  window.AVISOS_MISSAO = { versao: VERSAO, ativo: ativo, mostrar: mostrar, progresso: progresso, concluida: concluida, recompensa: recompensa, limpar: limpar,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, visiveis: ativos.length, fila: fila.length, tipos: Object.keys(T) }; } };
})();
// ===== fim [HUB-P2-AVISOS-JS] =====
