/* HUB Etapa 6 — 02 armazenamento: hub_controles_v1 (fora do save do jogo). Tudo em try/catch. */
(function () {
  'use strict';
  var C = window.HUB_CONTROLES;
  var K = C.CHAVE;
  C.ler = function () {
    var raw = null;
    try { raw = localStorage.getItem(K); } catch (e) { return C.vazio(); }
    if (raw === null) return C.vazio();
    try {
      var d = JSON.parse(raw);
      if (d && d.schemaVersion === 1) { var r = C.validarPerfis(d.perfis); if (r.ok) return r.perfis; }
    } catch (e) { /* cai para recuperação */ }
    try { localStorage.setItem(K + '_corrompido', raw); localStorage.removeItem(K); } catch (e) { /* ignora */ }
    return C.vazio();
  };
  C.gravar = function (perfis) {
    var r = C.validarPerfis(perfis);
    if (!r.ok) return false;
    try {
      var ant = localStorage.getItem(K);
      if (ant !== null) localStorage.setItem(K + '_anterior', ant);
      if (C.contar(r.perfis) === 0) localStorage.removeItem(K);
      else localStorage.setItem(K, JSON.stringify({ tipo: 'hub-controles', schemaVersion: 1, perfis: r.perfis }));
      return true;
    } catch (e) { return false; }
  };
  C.restaurarPadroes = function () { return C.gravar(C.vazio()); };
  C.atual = C.ler();   // perfis salvos em uso
})();
