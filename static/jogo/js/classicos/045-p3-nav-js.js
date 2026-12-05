
(function () {
  'use strict';
  if (window.NAVEGACAO_P3) return;
  var ROOT = document.documentElement, VERSAO = 'v374.028-P3', LIGADO = false, escolheuAba = false, programatico = false, S = null;
  // Mesmos destinos de MW_MAPA_BARRA (barra unificada), reorganizados por assunto. Nenhum botão é criado/clonado/apagado: só MOVIDO.
  var GRUPOS_JOGO = [
    { t: '🧭 Aventura', ids: ['botao-picareta-voxel', 'botao-missoes', 'botao-missoes-diarias'] },
    { t: '🎒 Itens e preparo', ids: ['botao-fabricacao', 'botao-montar'] },
    { t: '🌟 Progresso', ids: ['botao-progressao', 'btn-abrir-conquistas', 'btn-abrir-placar-local', 'btn-abrir-sala-compartilhada'] },
    { t: '📚 Mais', ids: ['botao-enciclopedia', 'botao-modo-editar'] } ];
  var CONFIG_IDS = ['btn-abrir-acessibilidade', 'btn-abrir-config-global', 'btn-abrir-tutorial', 'btn-abrir-atalhos-pc', 'botao-perfil-toggle'];
  var DEV_ACOES = ['diagnostico', 'marcar-problema', 'profiling', 'preview-voxel', 'minerar-voxel', 'malha-voxel'];
  function id(x) { return document.getElementById(x); }
  function lista(el) { return el && el.children ? Array.prototype.slice.call(el.children) : []; }
  function secao(nome) { return lista(id('modal-painel-acoes-corpo')).filter(function (s) { return s.dataset && s.dataset.secaoPainelAcoes === nome; })[0] || null; }
  function aba(nome) { return lista(id('modal-painel-acoes-abas')).filter(function (a) { return a.dataset && a.dataset.secaoPainelAcoes === nome; })[0] || null; }
  function achar(grade, chave, valor) { return lista(grade).filter(function (b) { return b.dataset && b.dataset[chave] === valor; })[0] || null; }
  function mk(tag, cls, txt) { var e = document.createElement(tag); e.className = cls || ''; if (txt) e.textContent = txt; return e; }
  function grupo(titulo, botoes, cls) {
    var g = mk('div', 'p3-grupo ' + (cls || '')), gr = mk('div', 'grade-painel-acoes p3-grade');
    g.appendChild(mk('div', 'p3-grupo-titulo', titulo)); botoes.forEach(function (b) { gr.appendChild(b); }); g.appendChild(gr); return g;
  }
  function ativar() {
    if (LIGADO) return true;
    var jogo = secao('jogo'), conf = secao('configuracoes'); if (!jogo || !conf) return false;
    var grade = lista(jogo).filter(function (x) { return String(x.className).indexOf('grade-painel-acoes') >= 0; })[0]; if (!grade) return false;
    S = { grade: grade, orig: lista(grade), criados: [], faltando: [], movidos: { jogo: 0, config: 0, dev: 0 }, placeholder: null, titulo: null };
    var antes = grade;
    GRUPOS_JOGO.forEach(function (g) {
      var bs = []; g.ids.forEach(function (i) { var b = achar(grade, 'forwardId', i); if (b) bs.push(b); else S.faltando.push(i); });
      if (bs.length) { var el = grupo(g.t, bs); jogo.insertBefore(el, antes); S.criados.push(el); S.movidos.jogo += bs.length; }
    });
    var cb = []; CONFIG_IDS.forEach(function (i) { var b = achar(grade, 'forwardId', i); if (b) cb.push(b); else S.faltando.push(i); });
    if (cb.length) {
      var ph = lista(conf).filter(function (x) { return String(x.className).indexOf('secao-painel-acoes-vazia') >= 0; })[0];
      if (ph) { ph.classList.add('p3-oculto'); S.placeholder = ph; }
      var gc = grupo('⚙️ Configurações do jogo', cb); conf.appendChild(gc); S.criados.push(gc); S.movidos.config = cb.length;
    }
    var db = []; DEV_ACOES.forEach(function (a) { var b = achar(grade, 'diagnosticAction', a); if (b) db.push(b); else S.faltando.push(a); });
    if (db.length) {
      var det = mk('details', 'p3-dev'), sm = mk('summary', '', '🧪 Ferramentas do desenvolvedor'), gd = mk('div', 'grade-painel-acoes p3-grade');
      det.appendChild(sm); db.forEach(function (b) { gd.appendChild(b); }); det.appendChild(gd); jogo.appendChild(det); S.criados.push(det); S.movidos.dev = db.length;
    }
    var bp = id('mw-atalho-painel-acoes'); if (bp && bp.setAttribute) { S.titulo = bp.getAttribute('title'); bp.setAttribute('title', 'Menu: jogo e configurações'); bp.setAttribute('aria-label', 'Abrir menu: jogo e configurações'); }
    ROOT.classList.add('p3-nav'); LIGADO = true; return true;
  }
  function reverter() {
    if (!LIGADO || !S) return false;
    S.orig.forEach(function (b) { S.grade.appendChild(b); });
    S.criados.forEach(function (e) { e.remove(); });
    if (S.placeholder) S.placeholder.classList.remove('p3-oculto');
    var bp = id('mw-atalho-painel-acoes'); if (bp && bp.setAttribute && S.titulo != null) { bp.setAttribute('title', S.titulo); }
    ROOT.classList.remove('p3-nav'); LIGADO = false; S = null; return true;
  }
  function aoAbrirMenu() {
    if (!LIGADO || escolheuAba) return;
    var a = aba('jogo'); if (a && a.click) { programatico = true; try { a.click(); } finally { programatico = false; } }
  }
  function ligarEventos() {
    var bp = id('mw-atalho-painel-acoes'); if (bp && bp.addEventListener) bp.addEventListener('click', aoAbrirMenu);
    lista(id('modal-painel-acoes-abas')).forEach(function (a) { if (a.addEventListener) a.addEventListener('click', function () { if (!programatico) escolheuAba = true; }); });
  }
  function ativo(v) { if (v === undefined) return LIGADO; if (v) ativar(); else reverter(); return LIGADO; }
  var pronto = false; try { pronto = ativar(); ligarEventos(); } catch (e) { pronto = false; }
  window.NAVEGACAO_P3 = { versao: VERSAO, ativo: ativo, ativar: ativar, reverter: reverter,
    resumo: function () { return { versao: VERSAO, ligado: LIGADO, movidos: S ? S.movidos : null, faltando: S ? S.faltando : null, inicializou: pronto }; } };
})();
// ===== fim [HUB-P3-NAV-JS] =====
