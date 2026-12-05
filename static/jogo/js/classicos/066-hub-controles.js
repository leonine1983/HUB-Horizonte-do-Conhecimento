/* HUB Etapa 6 — 06 saves: ver e excluir o save do progresso, com confirmação e trava contra recriação pelo autosave. */
(function () {
  'use strict';
  var C = window.HUB_CONTROLES;
  var b = C.secao('configuracoes'); if (!b) return;
  var G = function () { return window.HUB_SAVE_GUARD; };
  b.innerHTML = '<h3>Save do jogo</h3><div class="hubc-msg" id="hubc-info-save"></div>' +
    '<div class="hubc-linha"><button type="button" id="hubc-del">🗑️ Excluir save</button></div><div class="hubc-msg" id="hubc-msg-save"></div>';
  var info = b.querySelector('#hubc-info-save'), msg = b.querySelector('#hubc-msg-save');
  function chave() { return G() ? G().chave : 'zonas_conhecimento_save_v2'; }
  C.infoSave = function () {
    var v = null; try { v = localStorage.getItem(chave()); } catch (e) { /* ignora */ }
    C.msg(info, v === null ? 'Nenhum save neste endereço/porta.' : 'Save encontrado (' + Math.max(1, Math.round(v.length / 1024)) + ' KB). Seus controles personalizados ficam separados e não são apagados.');
    return v !== null;
  };
  C.excluirSave = function () {
    var g = G(); if (!g) { C.msg(msg, 'Proteção de save indisponível; nada foi apagado.', true); return false; }
    if (!window.confirm('Excluir o save do jogo? Esta ação não pode ser desfeita. Seus controles personalizados não serão apagados.')) { C.msg(msg, 'Cancelado. Nada foi apagado.'); return false; }
    var jaTravado = g.travado();
    g.travar();                                     // ANTES de remover: impede o autosave de recriar
    try {
      localStorage.removeItem(g.chave);
      if (localStorage.getItem(g.chave) !== null) throw new Error('permanece');
    } catch (e) { if (!jaTravado) g.destravar(); C.msg(msg, 'Não foi possível excluir o save.', true); C.infoSave(); return false; }
    C.infoSave(); C.msg(msg, 'Save excluído. Recomeçando…');
    setTimeout(function () { location.reload(); }, 800);
    return true;
  };
  b.querySelector('#hubc-del').addEventListener('click', C.excluirSave);
  document.addEventListener('click', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-secao-painel-acoes') === 'configuracoes') C.infoSave(); }, true);
  C.infoSave();
})();
