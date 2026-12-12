(function () {
  "use strict";
  function fechar(el) {
    if (!el || !el.parentNode) return;
    el.classList.add("saindo");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
  }
  document.querySelectorAll("[data-mensagem]").forEach(function (m) {
    var botao = m.querySelector("[data-fechar]");
    if (botao) botao.addEventListener("click", function () { fechar(m); });
    // Só o aviso de sucesso some sozinho; erros ficam até serem lidos e fechados.
    if (m.classList.contains("success")) setTimeout(function () { fechar(m); }, 8000);
  });
})();
