/* Figurinhas: liga/desliga em Painel de Ações > Configurações (padrão: desligadas). */
(function () {
  'use strict';
  try {
    var C = window.HUB_CONTROLES; if (!C || !C.secao) return;
    var b = C.secao('configuracoes'); if (!b || !b.parentNode) return;
    var K = 'hub_figurinhas_ativas_v1';
    var bloco = document.createElement('div'); bloco.className = 'hubc-secao'; bloco.id = 'hubc-figurinhas';
    bloco.innerHTML = '<h3>Figurinhas</h3><div class="hubc-msg" id="hubc-fig-info"></div>' +
      '<div class="hubc-linha"><button type="button" id="hubc-fig-btn"></button></div>';
    b.parentNode.appendChild(bloco);
    var info = bloco.querySelector('#hubc-fig-info'), btn = bloco.querySelector('#hubc-fig-btn');
    function ativas() { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } }
    function pintar() {
      var on = ativas();
      info.textContent = on ? 'Figurinhas ativadas: novos personagens do Álbum são descobertos e mostram o cartão.' : 'Figurinhas desativadas: nenhuma descoberta nova acontece e nenhum cartão aparece.';
      btn.textContent = on ? '⏸️ Desativar figurinhas' : '▶️ Reativar figurinhas';
    }
    btn.addEventListener('click', function () {
      try { localStorage.setItem(K, ativas() ? '0' : '1'); } catch (e) { info.textContent = 'Não foi possível salvar a preferência neste navegador.'; return; }
      pintar();
    });
    pintar();
  } catch (e) { /* ignora */ }
})();
