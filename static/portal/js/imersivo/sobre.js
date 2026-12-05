// Página Sobre: tudo aqui é aprimoramento (o formulário funciona sem JavaScript). Script clássico, sem inline (CSP).
(function () {
  const $ = (s, r = document) => r.querySelector(s);

  /* Menu móvel (mesmo comportamento da Home; sobre.js não carrega o Three.js). */
  const b = $('.topo__alternar'), nav = $('#menu-principal');
  if (b && nav) {
    b.hidden = false;
    const fechar = () => { nav.classList.remove('aberto'); b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', () => { const a = nav.classList.toggle('aberto'); b.setAttribute('aria-expanded', String(a)); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { fechar(); b.focus(); } });
  }

  /* Leva o foco ao aviso de envio/erro, para leitores de tela e teclado. */
  const estado = $('#contato-estado');
  if (estado) estado.focus({ preventScroll: false });

  /* Contador de caracteres e proteção contra duplo clique. */
  const msg = $('#id_mensagem'), cont = $('[data-contador]');
  if (msg && cont) {
    const atualiza = () => { cont.textContent = msg.value.length + ' de 2000.'; };
    msg.addEventListener('input', atualiza); atualiza();
  }
  const form = $('form.formulario'), envio = $('[data-enviar]');
  if (form && envio) {
    form.addEventListener('submit', () => { if (form.checkValidity()) { envio.disabled = true; envio.textContent = 'Enviando…'; } });
    window.addEventListener('pageshow', (e) => { if (e.persisted) { envio.disabled = false; envio.textContent = 'Enviar mensagem'; } });
  }
})();
