/* Abre e fecha o sidebar em telas estreitas. Delegação: serve também ao HTML inserido depois (menu do jogo). */
(function () {
  'use strict';
  function definir(aberta) {
    var botao = document.querySelector('.hz-abrir');
    document.body.classList.toggle('hz-aberta', aberta);
    if (!botao) return;
    botao.setAttribute('aria-expanded', String(aberta));
    var alvo = aberta ? document.querySelector('.hz-fechar') : botao;
    if (alvo) requestAnimationFrame(function () { alvo.focus(); });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-hz-abrir]')) definir(true);
    else if (e.target.closest('[data-hz-fechar]')) definir(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('hz-aberta')) definir(false);
  });
})();
