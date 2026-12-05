/* HUB Etapa 6 — 05 arquivos: exportar/importar JSON de controles e restaurar padrões. Só dados; sem eval. */
(function () {
  'use strict';
  var C = window.HUB_CONTROLES;
  C.exportar = function () {
    var doc = { tipo: 'hub-controles', schemaVersion: 1, game: 'HUB', controls: C.atual };
    var blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hub-controles-personalizados.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  /* Valida o texto SEM alterar nada. Retorna {ok, perfis, total, erro}. */
  C.validarImportacao = function (texto) {
    if (typeof texto !== 'string' || texto.length > 200000) return { ok: false, erro: 'arquivo grande demais ou ilegível' };
    var d; try { d = JSON.parse(texto); } catch (e) { return { ok: false, erro: 'não é um JSON válido' }; }
    if (!d || d.tipo !== 'hub-controles') return { ok: false, erro: 'não é um arquivo de controles do HUB' };
    if (d.schemaVersion !== 1) return { ok: false, erro: 'versão não suportada' };
    if (d.game !== 'HUB') return { ok: false, erro: 'arquivo de outro jogo' };
    return C.validarPerfis(d.controls);
  };
  C.importarTexto = function (texto, msgEl) {
    var r = C.validarImportacao(texto);
    if (!r.ok) { C.msg(msgEl, 'Importação recusada: ' + r.erro + '. Nada foi alterado.', true); return false; }
    if (!window.confirm('Importar ' + r.total + ' controle(s) e substituir seus controles atuais?')) { C.msg(msgEl, 'Importação cancelada.'); return false; }
    if (!C.gravar(r.perfis)) { C.msg(msgEl, 'Não foi possível salvar.', true); return false; }
    C.atual = C.ler(); C.aplicarSalvo(); C.msg(msgEl, 'Controles importados (' + r.total + ').'); return true;
  };
  var b = C.secao('controles');
  if (!b) return;
  var d = document.createElement('div');
  d.innerHTML = '<div class="hubc-linha"><button type="button" id="hubc-exp">⬇️ Exportar</button><button type="button" id="hubc-imp">⬆️ Importar</button>' +
    '<button type="button" id="hubc-pad">↺ Restaurar padrões</button></div><input type="file" id="hubc-arq" accept=".json,application/json" hidden><div class="hubc-msg" id="hubc-msg-arq"></div>';
  b.appendChild(d);
  var msg = d.querySelector('#hubc-msg-arq'), arq = d.querySelector('#hubc-arq');
  d.querySelector('#hubc-exp').addEventListener('click', function () { C.exportar(); C.msg(msg, 'Arquivo exportado.'); });
  d.querySelector('#hubc-imp').addEventListener('click', function () { arq.value = ''; arq.click(); });
  arq.addEventListener('change', function () {
    var f = arq.files && arq.files[0]; if (!f) return;
    var fr = new FileReader(); fr.onload = function () { C.importarTexto(String(fr.result), msg); };
    fr.onerror = function () { C.msg(msg, 'Não foi possível ler o arquivo.', true); }; fr.readAsText(f);
  });
  d.querySelector('#hubc-pad').addEventListener('click', function () {
    if (!window.confirm('Restaurar a posição padrão de todos os controles? Seu progresso do jogo não é apagado.')) return;
    if (C.restaurarPadroes()) { C.atual = C.ler(); C.aplicarSalvo(); C.msg(msg, 'Controles restaurados ao padrão.'); } else C.msg(msg, 'Falha ao restaurar.', true);
  });
})();
