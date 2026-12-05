
(function () {
  'use strict';
  if (window.GOTA_LIQUIDA_P7D) return;
  var ROOT = document.documentElement, VERSAO = 'v374.037-P7d', LIGADO = false, BARRA = null, CAMADA = null, PARTES = null, ultimo = -1, apertado = false, tmFim = null, tmFiltro = null, viagens = 0;
  function kill() { try { return /[?&](gotaLiquida|efeitoAgua)=0(&|$)/.test(String(window.location && window.location.search)); } catch (e) { return false; } }
  function reduzido() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function valido() { return ROOT.classList.contains('p7b-toque') && !ROOT.classList.contains('p8-leve') && !reduzido(); }
  function botoes() { return BARRA && BARRA.querySelectorAll ? Array.prototype.slice.call(BARRA.querySelectorAll('.p6-botao')) : []; }
  function botaoDe(el) { return el && el.closest ? el.closest('.p6-botao') : null; }
  function mk(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  function garantir() { // a P6 limpa a barra ao desligar/religar: recria a camada se sumiu
    if (CAMADA && CAMADA.parentNode === BARRA) return true; if (!BARRA || !BARRA.insertBefore) return false;
    CAMADA = mk('p7d-camada'); CAMADA.setAttribute('aria-hidden', 'true');
    PARTES = { p: mk('p7d-blob p7d-principal'), s: [mk('p7d-blob p7d-sat1'), mk('p7d-blob p7d-sat2'), mk('p7d-blob p7d-sat3')], g: [mk('p7d-gotinha'), mk('p7d-gotinha')], b: [mk('p7d-bolha'), mk('p7d-bolha'), mk('p7d-bolha')] };
    [PARTES.p].concat(PARTES.s, PARTES.g, PARTES.b).forEach(function (e) { CAMADA.appendChild(e); });
    BARRA.insertBefore(CAMADA, BARRA.firstChild || null); return true;
  }
  function centroX(b) { var r = b.getBoundingClientRect(), p = BARRA.getBoundingClientRect(); return r.left - p.left + r.width / 2; }
  function pos(e, x) { e.style.setProperty('--p7d-x', Math.round(x) + 'px'); }
  function reiniciar(e, cls) { e.classList.remove(cls); void (e.offsetWidth); e.classList.add(cls); }
  function viajar(idx, bs) {
    if (!garantir()) return; var para = centroX(bs[idx]), de = ultimo >= 0 && bs[ultimo] ? centroX(bs[ultimo]) : para, nasce = ultimo < 0;
    if (tmFim !== null) { clearTimeout(tmFim); tmFim = null; } if (tmFiltro !== null) { clearTimeout(tmFiltro); tmFiltro = null; }
    CAMADA.classList.add('p7d-filtro'); CAMADA.classList.add('p7d-vivo');
    if (nasce) { // 1º toque: a gota nasce sob o botão (sem percurso)
      [PARTES.p].concat(PARTES.s).forEach(function (e) { e.classList.add('p7d-parado'); pos(e, para); }); void (CAMADA.offsetWidth);
      [PARTES.p].concat(PARTES.s).forEach(function (e) { e.classList.remove('p7d-parado'); }); reiniciar(PARTES.p, 'p7d-nasce');
    } else if (de !== para) { // toque seguinte: o líquido escorre do botão anterior; satélites ficam para trás e alcançam
      var dir = para > de ? 1 : -1; pos(PARTES.p, para); PARTES.s.forEach(function (e, i) { pos(e, para - dir * (10 - i * 3)); }); reiniciar(PARTES.p, 'p7d-estica');
      var meio = (de + para) / 2; PARTES.g.forEach(function (g, i) { g.style.setProperty('--p7d-gx', Math.round(meio + dir * i * 18) + 'px'); g.style.setProperty('--p7d-dx', Math.round(dir * -10) + 'px'); reiniciar(g, 'p7d-solta'); });
      PARTES.b.forEach(function (b, i) { b.style.setProperty('--p7d-gx', Math.round(meio + (i - 1) * 24) + 'px'); reiniciar(b, 'p7d-solta'); });
      PARTES.s.forEach(function (e, i) { setTimeout(function () { pos(e, para); }, 60 + i * 40); });
    }
    ultimo = idx; viagens++;
    if (!apertado) agendarFim();
  }
  function agendarFim() {
    if (tmFim !== null) clearTimeout(tmFim);
    tmFim = setTimeout(function () { tmFim = null; if (CAMADA) CAMADA.classList.remove('p7d-vivo'); ultimo = -1;
      tmFiltro = setTimeout(function () { tmFiltro = null; if (CAMADA) CAMADA.classList.remove('p7d-filtro'); }, 500); }, 1000); // após apagar, tira o filtro (não custa nada parado)
  }
  function descer(ev) { if (!valido()) return; var b = botaoDe(ev && ev.target); if (!b) return; var bs = botoes(), i = bs.indexOf(b); if (i < 0) return; apertado = true; if (tmFim !== null) { clearTimeout(tmFim); tmFim = null; } if (i !== ultimo) viajar(i, bs); }
  function mover(ev) { // dedo arrastando sobre a barra: a gota acompanha o botão sob o dedo
    if (!apertado || !valido() || !document.elementFromPoint || !ev) return; var b = botaoDe(document.elementFromPoint(ev.clientX, ev.clientY)); if (!b) return; var bs = botoes(), i = bs.indexOf(b); if (i >= 0 && i !== ultimo) viajar(i, bs);
  }
  function subir() { apertado = false; if (CAMADA && CAMADA.classList.contains('p7d-vivo')) agendarFim(); }
  function ativar() {
    if (LIGADO) return true; if (kill()) return false;
    BARRA = document.getElementById('p6-barra-liquida'); if (!BARRA) return false;
    BARRA.addEventListener('pointerdown', descer); BARRA.addEventListener('pointermove', mover);
    BARRA.addEventListener('pointerup', subir); BARRA.addEventListener('pointercancel', subir); BARRA.addEventListener('pointerleave', subir);
    ROOT.classList.add('p7d-fx'); LIGADO = true; return true;
  }
  function limpar() { if (tmFim !== null) { clearTimeout(tmFim); tmFim = null; } if (tmFiltro !== null) { clearTimeout(tmFiltro); tmFiltro = null; } if (CAMADA && CAMADA.parentNode) CAMADA.parentNode.removeChild(CAMADA); CAMADA = null; PARTES = null; ultimo = -1; apertado = false; }
  function reverter() {
    if (!LIGADO) return false;
    BARRA.removeEventListener('pointerdown', descer); BARRA.removeEventListener('pointermove', mover);
    BARRA.removeEventListener('pointerup', subir); BARRA.removeEventListener('pointercancel', subir); BARRA.removeEventListener('pointerleave', subir);
    limpar(); ROOT.classList.remove('p7d-fx'); LIGADO = false; BARRA = null; return true;
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { ativar(); pronto = true; } catch (e) { pronto = false; }
  window.GOTA_LIQUIDA_P7D = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, camada: !!CAMADA, viva: !!(CAMADA && CAMADA.classList.contains('p7d-vivo')), filtro: !!(CAMADA && CAMADA.classList.contains('p7d-filtro')), viagens: viagens, inicializou: pronto, killSwitch: kill() }; } };
})();
// ===== fim [HUB-P7D-GOTA-JS] =====
