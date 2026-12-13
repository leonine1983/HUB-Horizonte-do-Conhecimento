(function () {
  "use strict";

  // Mostrar/ocultar senha
  document.querySelectorAll('.campo input[type="password"]').forEach(function (campo) {
    var caixa = document.createElement("div");
    caixa.className = "senha-caixa";
    campo.parentNode.insertBefore(caixa, campo);
    caixa.appendChild(campo);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "senha-ver";
    b.textContent = "Mostrar";
    b.setAttribute("aria-label", "Mostrar senha");
    b.addEventListener("click", function () {
      var oculta = campo.type === "password";
      campo.type = oculta ? "text" : "password";
      b.textContent = oculta ? "Ocultar" : "Mostrar";
      b.setAttribute("aria-label", oculta ? "Ocultar senha" : "Mostrar senha");
    });
    caixa.appendChild(b);
  });

  // Cadastro: confere as duas senhas enquanto a pessoa digita
  var s1 = document.getElementById("id_password1");
  var s2 = document.getElementById("id_password2");
  if (s1 && s2) {
    var dica = document.createElement("p");
    dica.className = "dica-senha";
    dica.setAttribute("aria-live", "polite");
    s2.closest(".campo").appendChild(dica);
    var conferir = function () {
      if (!s2.value) { dica.textContent = ""; dica.className = "dica-senha"; return; }
      var ok = s1.value === s2.value;
      dica.textContent = ok ? "✓ As senhas são iguais." : "As senhas ainda não são iguais.";
      dica.className = "dica-senha " + (ok ? "ok" : "ruim");
    };
    s1.addEventListener("input", conferir);
    s2.addEventListener("input", conferir);
  }

  // Ao enviar: evita clique duplo e avisa que está processando
  document.querySelectorAll("form.formulario").forEach(function (f) {
    f.addEventListener("submit", function () {
      var b = f.querySelector('button[type="submit"]');
      if (!b || b.disabled) return;
      b.dataset.texto = b.textContent;
      b.textContent = f.dataset.enviando || "Enviando…";
      setTimeout(function () { b.disabled = true; }, 0);
    });
  });
  // Voltar pelo histórico não pode deixar o botão travado
  window.addEventListener("pageshow", function () {
    document.querySelectorAll('form.formulario button[type="submit"]').forEach(function (b) {
      if (b.dataset.texto) { b.textContent = b.dataset.texto; b.disabled = false; }
    });
  });

  // Com erro: leva o foco ao aviso e ao primeiro campo com problema
  var resumo = document.querySelector(".resumo-erro");
  var primeiro = document.querySelector(".campo.com-erro input");
  if (resumo) { resumo.setAttribute("tabindex", "-1"); }
  if (primeiro) { primeiro.focus({ preventScroll: true }); }
  if (resumo) { resumo.scrollIntoView({ block: "center" }); }
  else {
    var inicial = document.querySelector(".formulario .campo input");
    if (inicial && !document.querySelector(".mensagem")) inicial.focus({ preventScroll: true });
  }
})();
