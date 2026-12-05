// Seções interativas da Home: Lenda (fragmentos) e Mapa dos reinos. O painel/lista funcionam mesmo sem WebGL.
import { capacidades, carregarThree, iniciarCiclo, sobDemanda } from './nucleo.js';

const caps = capacidades();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dados = JSON.parse($('#dados-cena').textContent);
const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
const sem3d = new URLSearchParams(location.search).has('sem3d');

/* ---- ponteiro compartilhado: converte eventos em coordenadas do canvas ---- */
function ligarPonteiro(palco, api, aoClicar) {
  const canvas = $('canvas', palco), dica = $('.dica3d', palco); let ult = 0;
  const xy = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
  const mostrar = (s, rot) => { if (!s) { dica.classList.remove('visivel'); canvas.style.cursor = ''; return; } dica.textContent = rot; dica.style.left = s.x + 'px'; dica.style.top = s.y + 'px'; dica.classList.add('visivel'); canvas.style.cursor = 'pointer'; };
  const mov = (e) => { if (e.pointerType === 'touch') return; const [x, y, r] = xy(e); api.cena.apontar((x / r.width) * 2 - 1, (y / r.height) * 2 - 1);
    const t = performance.now(); if (t - ult < 50) return; ult = t; const s = api.cena.sondar(x, y); mostrar(s, s && (s.rotulo || api.rotulo(s))); api.ciclo.pedirQuadro(); };
  const sai = () => { api.cena.apontar(0, 0); api.cena.limparHover && api.cena.limparHover(); mostrar(null); };
  const clique = (e) => { const [x, y] = xy(e); const s = api.cena.sondar(x, y); if (s) aoClicar(s); };
  palco.addEventListener('pointermove', mov); palco.addEventListener('pointerleave', sai); palco.addEventListener('click', clique);
  return () => { palco.removeEventListener('pointermove', mov); palco.removeEventListener('pointerleave', sai); palco.removeEventListener('click', clique); };
}

/* ---------------- LENDA ---------------- */
(function lenda() {
  const palco = $('[data-palco="lenda"]'), painel = $('#painel-fragmento'); if (!palco) return;
  const botoes = $$('.fragmento__btn'), reunir = $('[data-reunir]'); let ativo = null, atual = null, reunido = false;
  const porN = new Map(dados.fragmentos.map((f) => [String(f.n), f]));
  function selecionar(n) {
    atual = atual === String(n) ? null : String(n);
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.frag === atual)));
    if (ativo) { ativo.cena.selecionar(atual && Number(atual)); ativo.ciclo.pedirQuadro(); }
    painel.replaceChildren();
    if (!atual) { painel.hidden = true; return; }
    const f = porN.get(atual); painel.style.setProperty('--cor', f.cor); painel.hidden = false;
    painel.append(el('h3', f.nome), el('p', `${f.reino} · regido por ${f.regente}, ${f.titulo}.`), el('p', `Virtude: ${f.virtude}.`));
  }
  botoes.forEach((b) => b.addEventListener('click', () => selecionar(b.dataset.frag)));
  if (reunir) reunir.addEventListener('click', () => {
    reunido = !reunido; reunir.setAttribute('aria-pressed', String(reunido)); reunir.textContent = reunido ? 'Partir a Luz outra vez' : 'Reunir os fragmentos';
    if (ativo) { ativo.cena.reunir(reunido); ativo.ciclo.pedirQuadro(); }
  });
  if (sem3d) { palco.classList.add('palco--sem3d'); $('.palco__nota').hidden = true; return; }
  sobDemanda(palco, async () => {
    const [THREE, { criarLenda }] = await Promise.all([carregarThree(), import('./cena-lenda.js')]);
    const cena = criarLenda(THREE, { fragmentos: dados.fragmentos, caps }); const ciclo = iniciarCiclo({ THREE, canvas: $('canvas', palco), alvo: palco, cena, caps });
    const api = { cena, ciclo, rotulo: (n) => porN.get(String(n)).nome }; ativo = api; cena.reunir(reunido); if (atual) cena.selecionar(Number(atual));
    reunir.hidden = false; palco.dataset.cena = 'pronta';
    const solta = ligarPonteiro(palco, api, (s) => selecionar(s.n));
    return { destruir() { solta(); ciclo.destruir(); ativo = null; palco.dataset.cena = ''; } };
  });
})();

/* ---------------- MAPA ---------------- */
(function mapa() {
  const palco = $('[data-palco="mapa"]'), painel = $('#painel-reino'); if (!palco) return;
  const chips = $$('.chip[data-reino]'), cartoes = $$('.reino'); let ativo = null, atual = null;
  const porId = new Map(dados.reinos.map((r) => [r.id, r]));
  $$('.reino__ver').forEach((b) => { b.hidden = false; });
  function selecionar(id, rolar = false) {
    atual = id && atual !== id ? id : null;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.reino === atual)));
    cartoes.forEach((c) => c.classList.toggle('sel', c.id === 'reino-' + atual));
    if (ativo) { ativo.cena.selecionar(atual); ativo.ciclo.pedirQuadro(); }
    painel.replaceChildren();
    if (!atual) { painel.style.removeProperty('--cor'); painel.append(el('p', 'Selecione um reino para ver o regente, as missões e o fragmento que ele guarda.', 'painel__vazio')); return; }
    const r = porId.get(atual); painel.style.setProperty('--cor', r.cor);
    const lista = el('ul'); r.missoes.forEach((m) => lista.append(el('li', m)));
    painel.append(el('h3', `Reino ${r.nome}`), el('p', `Regente: ${r.regente}.`), el('p', r.tema), el('p', r.fragmento ? `Guarda o ${r.fragmento}.` : 'Reino regente: não guarda fragmento.'), el('p', r.missoes.length > 1 ? 'Missões:' : 'Missão:'), lista);
    const x = el('button', 'Ver o mapa inteiro', 'botao botao--sec botao--mini'); x.type = 'button'; x.style.marginTop = '.8rem'; x.addEventListener('click', () => selecionar(atual)); painel.append(x);
    if (rolar) palco.scrollIntoView({ behavior: caps.reduzMov ? 'auto' : 'smooth', block: 'center' });
  }
  chips.forEach((c) => c.addEventListener('click', () => selecionar(c.dataset.reino)));
  $$('.reino__ver').forEach((b) => b.addEventListener('click', () => { if (atual !== b.dataset.reino) selecionar(b.dataset.reino); palco.scrollIntoView({ behavior: caps.reduzMov ? 'auto' : 'smooth', block: 'center' }); }));
  document.addEventListener('horizonte:reino', (e) => { if (atual !== e.detail) selecionar(e.detail); $('#reinos').scrollIntoView({ behavior: caps.reduzMov ? 'auto' : 'smooth' }); });
  if (sem3d) { palco.classList.add('palco--sem3d'); $('.mapa-grade').style.gridTemplateColumns = '1fr'; return; }
  sobDemanda(palco, async () => {
    const [THREE, { criarMapa }] = await Promise.all([carregarThree(), import('./cena-mapa.js')]);
    const cena = criarMapa(THREE, { reinos: dados.reinos, caps }); const ciclo = iniciarCiclo({ THREE, canvas: $('canvas', palco), alvo: palco, cena, caps });
    ativo = { cena, ciclo }; if (atual) cena.selecionar(atual); palco.dataset.cena = 'pronta';
    const solta = ligarPonteiro(palco, { cena, ciclo, rotulo: () => '' }, (s) => { if (s.id) selecionar(s.id); });
    return { destruir() { solta(); ciclo.destruir(); ativo = null; palco.dataset.cena = ''; } };
  });
})();

/* ---------------- PERSONAGENS: filtros ---------------- */
(function filtros() {
  const barra = $('.filtros'); if (!barra) return; barra.hidden = false;
  const botoes = $$('.chip[data-filtro]', barra), itens = $$('#galeria .pers');
  botoes.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filtro; botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    itens.forEach((li) => { li.hidden = !(f === 'todos' || li.dataset.grupo === f); });
  }));
})();

/* ---------------- CONSTRUÇÃO: antes e depois ---------------- */
(function antesDepois() {
  const fig = $('.antes-depois'), ctl = $('.ad__controle'); if (!fig || !ctl) return; ctl.hidden = false;
  ctl.addEventListener('input', () => fig.style.setProperty('--pos', ctl.value + '%'));
})();

/* ---------------- AVATAR ---------------- */
(function avatar() {
  const palco = $('[data-palco="avatar"]'), ctl = $('.avatar-ctl'); if (!palco) return;
    const botoes = $$('[data-acao-avatar]'), faixa = $('#avatar-etapa'); let ativo = null, acao = 'caminhar', nivel = 1;
  if (sem3d) { palco.classList.add('palco--sem3d'); $('.palco__nota', palco.parentElement).hidden = true; return; }
  ctl.hidden = false;
  botoes.forEach((b) => b.addEventListener('click', () => { acao = b.dataset.acaoAvatar; botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (ativo) { ativo.cena.definirAcao(acao); ativo.ciclo.pedirQuadro(); } }));
  faixa.addEventListener('input', () => { nivel = Number(faixa.value); const n = JSON.parse(faixa.dataset.nomes)[nivel - 1]; $('#avatar-etapa-nome').textContent = n; faixa.setAttribute('aria-valuetext', n); if (ativo) { ativo.cena.definirNivel(nivel); ativo.ciclo.pedirQuadro(); } });
  sobDemanda(palco, async () => {
    const [THREE, { criarAvatar }] = await Promise.all([carregarThree(), import('./cena-avatar.js')]);
    const cena = criarAvatar(THREE, { caps }); const ciclo = iniciarCiclo({ THREE, canvas: $('canvas', palco), alvo: palco, cena, caps });
    cena.definirAcao(acao); cena.definirNivel(nivel); ativo = { cena, ciclo }; palco.dataset.cena = 'pronta';
    return { destruir() { ciclo.destruir(); ativo = null; } };
  });
})();

/* ---------------- REINO DAS LETRAS (demonstração conceitual) ---------------- */
(function letras() {
  const palco = $('[data-palco="letras"]'); if (!palco) return;
  const slotsEl = $('#letras-slots'), palavra = slotsEl.dataset.palavra, msg = $('#letras-msg'), fmsg = $('#frase-msg'), teclas = $$('.tecla'), spans = $$('.slot-letra', slotsEl);
  const modos = $('[data-letras-modos]'), painel = (m) => $(`[data-modo-painel="${m}"]`), btFrase = $('[data-frase-viva]');
  let n = 0, ativo = null, modo = 'palavra', viva = false;
  modos.hidden = false;
  function tentar(i) {
    const t = teclas[i]; if (!t || t.disabled || modo !== 'palavra') return;
    if (t.dataset.letra === palavra[n]) {
      t.disabled = true; spans[n].textContent = t.dataset.letra; spans[n].classList.add('cheio'); if (ativo) ativo.cena.colocar(i, n); n++;
      msg.textContent = n < palavra.length ? `Muito bem! Faltam ${palavra.length - n} letra${palavra.length - n > 1 ? 's' : ''}.` : `${palavra}! A palavra surgiu e a casinha apareceu.`;
      if (n === palavra.length && ativo) ativo.cena.vitoria();
    } else { msg.textContent = 'Quase! Tente outra letra.'; if (ativo) ativo.cena.errar(i); }
    if (ativo) ativo.ciclo.pedirQuadro();
  }
  function recomecar() { n = 0; teclas.forEach((t) => { t.disabled = false; }); spans.forEach((s) => { s.textContent = '_'; s.classList.remove('cheio'); }); msg.textContent = ''; if (ativo) { ativo.cena.reiniciar(); ativo.ciclo.pedirQuadro(); } }
  teclas.forEach((t, i) => t.addEventListener('click', () => tentar(i)));
  $('[data-letras-reset]').addEventListener('click', recomecar);
  $$('.chip[data-modo]', modos).forEach((b) => b.addEventListener('click', () => {
    modo = b.dataset.modo; $$('.chip[data-modo]', modos).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    painel('palavra').hidden = modo !== 'palavra'; painel('frase').hidden = modo !== 'frase'; if (ativo) { ativo.cena.modo(modo); ativo.ciclo.pedirQuadro(); }
  }));
  btFrase.addEventListener('click', () => { viva = !viva; btFrase.setAttribute('aria-pressed', String(viva)); btFrase.textContent = viva ? 'Voltar à frase' : 'Dar vida à frase'; fmsg.textContent = viva ? 'Os peixes nadam no mar: a frase virou paisagem!' : ''; if (ativo) { ativo.cena.viva(viva); ativo.ciclo.pedirQuadro(); } });
  if (sem3d) { palco.classList.add('palco--sem3d'); return; }
  sobDemanda(palco, async () => {
    const [THREE, { criarLetras }] = await Promise.all([carregarThree(), import('./cena-letras.js')]);
    const cena = criarLetras(THREE, { letras: teclas.map((t) => t.dataset.letra), palavra, caps }); const ciclo = iniciarCiclo({ THREE, canvas: $('canvas', palco), alvo: palco, cena, caps });
    cena.modo(modo); cena.viva(viva); ativo = { cena, ciclo }; palco.dataset.cena = 'pronta';
    teclas.forEach((t, i) => { if (t.disabled) cena.colocar(i, spans.findIndex((s) => s.textContent === t.dataset.letra && !s.dataset.usado)); });
    const clique = (e) => { const r = palco.getBoundingClientRect(); const i = cena.sondar(e.clientX - r.left, e.clientY - r.top); if (i != null) tentar(i); };
    palco.addEventListener('click', clique);
    return { destruir() { palco.removeEventListener('click', clique); ciclo.destruir(); ativo = null; } };
  });
})();

/* ---------------- MUNDO VIVO ---------------- */
(function mundo() {
  const ctl = $('[data-mundo-ctl]'), cena = $('.janela-mundo'); if (!ctl || !cena) return; ctl.hidden = false;
  const bs = $$('.chip[data-mundo]', ctl);
  bs.forEach((b) => b.addEventListener('click', () => { cena.dataset.mundoCena = b.dataset.mundo; bs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
})();
