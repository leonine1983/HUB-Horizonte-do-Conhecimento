// Ponto de entrada da Home imersiva. Tudo aqui é aprimoramento: sem JS/WebGL o conteúdo continua legível.
import { capacidades, carregarThree, iniciarCiclo } from './nucleo.js';

const caps = capacidades();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Menu móvel ---------- */
(function menu() {
  const b = $('.topo__alternar'), nav = $('#menu-principal'); if (!b || !nav) return;
  b.hidden = false;
  const fechar = () => { nav.classList.remove('aberto'); b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', () => { const a = nav.classList.toggle('aberto'); b.setAttribute('aria-expanded', String(a)); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { fechar(); b.focus(); } });
})();

/* ---------- Revelação ao rolar + destaque do menu ---------- */
(function rolagem() {
  const rev = $$('.revela');
  if ('IntersectionObserver' in window && !caps.reduzMov) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vista'); io.unobserve(e.target); } }), { threshold: 0.12 });
    rev.forEach((el) => io.observe(el));
  } else rev.forEach((el) => el.classList.add('vista'));
  const links = new Map($$('.menu a[data-secao]').map((a) => [a.dataset.secao, a]));
  if (!('IntersectionObserver' in window)) return;
  const so = new IntersectionObserver((es) => es.forEach((e) => {
    const a = links.get(e.target.id); if (!a || !e.isIntersecting) return;
    links.forEach((l) => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
})();

/* ---------- Portal de entrada no jogo ---------- */
(function portal() {
  const veu = $('.portal-transicao'); if (!veu) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-portal]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || caps.reduzMov) return;
    e.preventDefault();
    const r = a.getBoundingClientRect();
    veu.style.setProperty('--px', ((r.left + r.width / 2) / innerWidth) * 100 + '%'); veu.style.setProperty('--py', ((r.top + r.height / 2) / innerHeight) * 100 + '%');
    document.documentElement.classList.add('saindo'); window.dispatchEvent(new Event('horizonte:saindo'));          // a cena 3D para de desenhar: a transição fica fluida
    veu.classList.add('ativo');
    let foi = false; const ir = () => { if (!foi) { foi = true; location.href = a.href; } };
    veu.addEventListener('animationend', ir, { once: true }); setTimeout(ir, 900);
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) veu.classList.remove('ativo'); document.documentElement.classList.remove('saindo'); });   // voltar do jogo
})();

/* ---------- Hero 3D + carrossel ---------- */
(async function hero() {
  const raiz = $('.viagem'); if (!raiz) return;
  const canvas = $('.viagem__tela', raiz), slides = $$('.carrossel__slide', raiz), pontos = $$('.ponto', raiz);
  const btPausa = $('[data-acao="pausa"]', raiz), prog = $('.carrossel__prog', raiz), dica = $('.dica3d', raiz);
  const DUR = 8000;
  let atual = 0, pausadoUser = caps.reduzMov, pausadoTemp = false, timer = 0, cena = null, ciclo = null;

  function ir(i) {
    atual = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { const on = k === atual; s.classList.toggle('ativo', on); s.setAttribute('aria-hidden', String(!on)); s.inert = !on; });
    pontos.forEach((p, k) => (k === atual ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
    if (cena) { cena.definirVista(Number(slides[atual].dataset.vista)); ciclo.pedirQuadro(); }
    reiniciar();
  }
  function reiniciar() {
    clearTimeout(timer); prog.classList.remove('corre'); void prog.offsetWidth;
    if (pausadoUser || pausadoTemp) return;
    prog.style.setProperty('--dur', DUR + 'ms'); prog.classList.add('corre');
    timer = setTimeout(() => ir(atual + 1), DUR);
  }
  $$('[data-acao]', raiz).forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.acao;
    if (a === 'anterior') ir(atual - 1); else if (a === 'proximo') ir(atual + 1);
    else if (a === 'pausa') {
      pausadoUser = !pausadoUser; b.setAttribute('aria-pressed', String(pausadoUser));
      b.setAttribute('aria-label', pausadoUser ? 'Retomar a apresentação automática' : 'Pausar a apresentação automática'); b.dataset.estado = pausadoUser ? 'pausado' : 'tocando'; reiniciar();
    }
  }));
  pontos.forEach((p, k) => p.addEventListener('click', () => ir(k)));
  const car = $('.carrossel', raiz);
  const temp = (v) => () => { pausadoTemp = v; reiniciar(); };
  car.addEventListener('mouseenter', temp(true)); car.addEventListener('mouseleave', temp(false));
  car.addEventListener('focusin', temp(true)); car.addEventListener('focusout', temp(false));
  car.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { ir(atual + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { ir(atual - 1); e.preventDefault(); } });
  document.addEventListener('visibilitychange', () => { pausadoTemp = document.hidden; reiniciar(); });
  btPausa.hidden = false; btPausa.setAttribute('aria-pressed', String(pausadoUser)); btPausa.dataset.estado = pausadoUser ? 'pausado' : 'tocando';
  btPausa.setAttribute('aria-label', pausadoUser ? 'Retomar a apresentação automática' : 'Pausar a apresentação automática');
  ir(0);

  // --- 3D (aprimoramento) ---
  if (new URLSearchParams(location.search).has('sem3d')) return;
  try {
    const dados = JSON.parse($('#dados-cena').textContent);
    const [THREE, { criarHero }] = await Promise.all([carregarThree(), import('./cena-hero.js')]);
    cena = criarHero(THREE, { reinos: dados.reinos, fragmentos: dados.fragmentos, caps });
    ciclo = iniciarCiclo({ THREE, canvas, alvo: raiz, cena, caps });
    cena.definirVista(Number(slides[atual].dataset.vista));
    ciclo.pedirQuadro();
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('viagem--3d')));
    raiz.dataset.cena = 'pronta';
    if (location.search.includes('diag')) window.__hero = { info: ciclo.renderer.info };   // só para medição (?diag)

    const posicao = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
    let ult = 0, acaoHover = null;
    raiz.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const [x, y, r] = posicao(e); cena.apontar((x / r.width) * 2 - 1, (y / r.height) * 2 - 1);
      const agora = performance.now(); if (agora - ult < 50) return; ult = agora;
      if (e.target.closest('.carrossel, .viagem__texto, a, button')) { cena.limparHover(); dica.classList.remove('visivel'); canvas.style.cursor = ''; acaoHover = null; return; }
      const s = cena.sondar(x, y);
      if (s) { dica.textContent = s.rotulo; dica.style.left = s.x + 'px'; dica.style.top = s.y + 'px'; dica.classList.add('visivel'); canvas.style.cursor = 'pointer'; acaoHover = s.acao; }
      else { dica.classList.remove('visivel'); canvas.style.cursor = ''; acaoHover = null; }
      ciclo.pedirQuadro();
    });
    raiz.addEventListener('pointerleave', () => { cena.apontar(0, 0); cena.limparHover(); dica.classList.remove('visivel'); });
    raiz.addEventListener('click', (e) => {
      const [x, y] = posicao(e); const s = e.target.closest('.carrossel, .viagem__texto, a, button') ? null : cena.sondar(x, y);
      if (s && s.acao && s.acao.startsWith('reino-')) { document.dispatchEvent(new CustomEvent('horizonte:reino', { detail: s.acao.slice(6) })); return; }
      const alvo = s && s.acao && document.getElementById(s.acao); if (alvo) alvo.scrollIntoView({ behavior: caps.reduzMov ? 'auto' : 'smooth' });
    });
  } catch (err) {
    console.warn('Cena 3D indisponível; mantendo a imagem de fallback.', err);
  }
})();

/* ---------- Seções interativas (Lenda e Mapa): módulo carregado em ociosidade ---------- */
(window.requestIdleCallback || ((f) => setTimeout(f, 300)))(() => { import('./secoes.js'); import('./galeria-modelos.js'); }, { timeout: 1500 });
