/* Carrossel da Home (P1b). Padrão APG + estilo de loja:
   - rotação automática (7 s) só se a pessoa não pediu menos movimento; botão Pausar sempre visível;
   - pausa ao passar o mouse, ao focar e com a aba oculta; qualquer clique do usuário desliga a rotação;
   - miniaturas, setas, teclado (← →) e deslizar no toque; sem JS, os slides ficam empilhados. */
(function () {
  "use strict";
  var raiz = document.getElementById("carrossel");
  if (!raiz) return;
  var slides = Array.prototype.slice.call(raiz.querySelectorAll(".carrossel__slide"));
  if (slides.length < 2) return;
  var minis = Array.prototype.slice.call(raiz.querySelectorAll(".mini"));
  var fundos = Array.prototype.slice.call(document.querySelectorAll(".loja__fundo"));
  var visor = raiz.querySelector(".carrossel__visor");
  var prog = raiz.querySelector(".carrossel__progresso");
  var btnPausa = raiz.querySelector('[data-acao="pausa"]');
  var reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
  var TEMPO = 7000;
  var atual = 0, timer = null, emAuto = !reduzir.matches, pausaTemp = false;

  function mostrar(i) {
    atual = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.hidden = n !== atual; });
    minis.forEach(function (m, n) {
      if (n === atual) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current");
    });
    fundos.forEach(function (f, n) { f.classList.toggle("ativo", n === atual); });
    atualizar();
  }
  function parouTimer() { if (timer) { clearTimeout(timer); timer = null; } prog.classList.remove("rodando"); }
  function atualizar() {
    parouTimer();
    var rodando = emAuto && !pausaTemp && !document.hidden;
    visor.setAttribute("aria-live", emAuto ? "off" : "polite");
    if (rodando) {
      void prog.offsetWidth; /* reinicia a animação da barra */
      prog.style.setProperty("--tempo", TEMPO + "ms");
      prog.classList.add("rodando");
      timer = setTimeout(function () { mostrar(atual + 1); }, TEMPO);
    }
    var texto = btnPausa.querySelector("span");
    btnPausa.setAttribute("aria-pressed", emAuto ? "false" : "true");
    texto.textContent = emAuto ? "Pausar" : "Reproduzir";
    btnPausa.querySelector("use").setAttribute("href", emAuto ? "#i-pausa" : "#i-play");
  }
  function pelaPessoa(i) { emAuto = false; mostrar(i); }

  raiz.classList.add("js-ativo");
  btnPausa.hidden = reduzir.matches;
  if (reduzir.addEventListener) reduzir.addEventListener("change", function () {
    btnPausa.hidden = reduzir.matches;
    if (reduzir.matches) emAuto = false;
    atualizar();
  });

  raiz.querySelector('[data-acao="anterior"]').addEventListener("click", function () { pelaPessoa(atual - 1); });
  raiz.querySelector('[data-acao="proximo"]').addEventListener("click", function () { pelaPessoa(atual + 1); });
  minis.forEach(function (m) {
    m.addEventListener("click", function () { pelaPessoa(parseInt(m.getAttribute("data-ir"), 10)); });
  });
  btnPausa.addEventListener("click", function () { emAuto = !emAuto; atualizar(); });
  raiz.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { pelaPessoa(atual - 1); e.preventDefault(); }
    else if (e.key === "ArrowRight") { pelaPessoa(atual + 1); e.preventDefault(); }
  });
  raiz.addEventListener("mouseenter", function () { pausaTemp = true; atualizar(); });
  raiz.addEventListener("mouseleave", function () { pausaTemp = false; atualizar(); });
  raiz.addEventListener("focusin", function () { pausaTemp = true; atualizar(); });
  raiz.addEventListener("focusout", function () { pausaTemp = false; atualizar(); });
  document.addEventListener("visibilitychange", atualizar);

  /* Deslizar no toque (o visor usa touch-action: pan-y). */
  var x0 = null;
  visor.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") x0 = e.clientX; });
  visor.addEventListener("pointerup", function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) pelaPessoa(atual + (dx < 0 ? 1 : -1));
  });
  visor.addEventListener("pointercancel", function () { x0 = null; });

  mostrar(0);
})();
