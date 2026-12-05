
/* [v375.193 · ECO-E9d] ECOLOGIA_ATALHO_V1 — botão de abertura do Caderno da Natureza (E9b) e do painel de observação (E9a). A interface do jogo é densa (HUD, atalhos laterais, joystick, hotbar) e esta etapa não pôde ser vista num aparelho: por isso o botão é pequeno (40 px), semitransparente, tem z-index 12 (fica por baixo do HUD, nunca cobre controles) e pode ser ARRASTADO para qualquer lugar (posição em frações da tela, salva). Aparece pela assinatura `passo` da E2 só nos mundos com ecologia; some no aoSair. Toque = abre/fecha o mini-menu; arrastar > 8 px = mover. */
(function(){
  'use strict';
  if(window.ECOLOGIA_ATALHO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaAtalhoV375=off/.test(_g(function(){ return location.search; }, ''));
  try{ window.ECOLOGIA_ATALHO_ATIVO = !KILL; }catch(_){}
  if(KILL) return;
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1;
  const SAVE_CHAVE = 'ecologiaAtalhoV375', SAVE_VER = 1, ID_BTN = 'ecologia-atalho-v375', ID_MENU = 'ecologia-atalho-menu-v375', TAM = 40, LIMIAR = 8, SAVE_MIN_S = 2;
  const MUNDOS = { hub:1, refugio:1, caverna:1, oceano:1, submersa:1 }, PADRAO = { x:0.98, y:0.42 };
  let storeFn = null, relogioFn = null, acoesFn = null;
  function novoEstado(){ return { x:PADRAO.x, y:PADRAO.y, oculto:false, carregado:false, pendente:false, ultimo:-1e9, gravacoes:0, erros:0, drag:null, ouvindoFora:false }; }
  let S = novoEstado();
  function agoraS(){ return relogioFn ? relogioFn() : Date.now() / 1000; }
  function num01(v, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(0, Math.min(1, n)); }
  // ---- save aditivo (posição e ocultar) ----
  function storeLer(){ if(storeFn) return _g(storeFn.ler, null); return _g(function(){ return (typeof estadoJogador === 'object' && estadoJogador) ? estadoJogador[SAVE_CHAVE] : null; }, null); }
  function storeGravar(d){ if(storeFn) return !!_g(function(){ return storeFn.gravar(d); }, false); return _g(function(){ if(typeof estadoJogador !== 'object' || !estadoJogador) return false; estadoJogador[SAVE_CHAVE] = d; if(typeof salvarEstado === 'function') salvarEstado(); return true; }, false); }
  function carregar(){ if(S.carregado) return; S.carregado = true; const d = storeLer(); if(d && typeof d === 'object' && !Array.isArray(d) && d.v === SAVE_VER){ S.x = num01(d.x, PADRAO.x); S.y = num01(d.y, PADRAO.y); S.oculto = d.o === 1; } }
  function salvar(forcar){
    if(!S.carregado || !S.pendente) return false; if(!forcar && agoraS() - S.ultimo < SAVE_MIN_S) return false;
    const ok = storeGravar({ v:SAVE_VER, x:Math.round(S.x * 1000) / 1000, y:Math.round(S.y * 1000) / 1000, o:S.oculto ? 1 : 0 }); if(ok){ S.pendente = false; S.ultimo = agoraS(); S.gravacoes++; } else S.erros++; return ok;
  }
  function marcar(){ S.pendente = true; salvar(false); }
  // ---- DOM ----
  const temDom = function(){ return typeof document !== 'undefined' && !!document.body; };
  function botao(){ return temDom() ? document.getElementById(ID_BTN) : null; }
  function menu(){ return temDom() ? document.getElementById(ID_MENU) : null; }
  function dims(){ return { w:Math.max(TAM + 8, _g(function(){ return window.innerWidth; }, 360) || 360), h:Math.max(TAM + 8, _g(function(){ return window.innerHeight; }, 640) || 640) }; }
  function posPx(){ const d = dims(); return { l:Math.round(S.x * (d.w - TAM)), t:Math.round(S.y * (d.h - TAM)) }; }
  function posicionar(el){ const p = posPx(); el.style.left = p.l + 'px'; el.style.top = p.t + 'px'; }
  function fecharMenu(){ const m = menu(); if(m && m.parentNode) m.parentNode.removeChild(m); if(S.ouvindoFora){ S.ouvindoFora = false; _g(function(){ document.removeEventListener('pointerdown', fora, true); }, 0); } }
  function fora(ev){ const m = menu(), b = botao(); if(m && !m.contains(ev.target) && !(b && b.contains(ev.target))) fecharMenu(); }
  function acoes(){ return acoesFn || {
    caderno:function(){ const K = window.ECOLOGIA_CADERNO_V1; if(!K) return false; if(K.aberto()){ K.fechar(); return false; } const O = window.ECOLOGIA_OBSERVACAO_V1; if(O && O.aberto()) O.fechar(); return K.abrir(); },
    observar:function(){ const O = window.ECOLOGIA_OBSERVACAO_V1; if(!O) return false; if(O.aberto()){ O.fechar(); return false; } const K = window.ECOLOGIA_CADERNO_V1; if(K && K.aberto()) K.fechar(); return O.abrir(); } }; }
  function abrirMenu(){
    const b = botao(); if(!b || menu()) return false; const m = document.createElement('div'); m.id = ID_MENU;
    const d = dims(), p = posPx(), abaixo = p.t < d.h / 2, largura = 150, esq = Math.max(4, Math.min(d.w - largura - 4, p.l + TAM - largura));
    m.style.cssText = 'position:fixed;z-index:13;width:' + largura + 'px;left:' + esq + 'px;' + (abaixo ? 'top:' + (p.t + TAM + 6) + 'px' : 'bottom:' + (d.h - p.t + 6) + 'px') + ';background:rgba(12,18,16,.95);color:#e8f5ee;font:14px/1.2 system-ui,sans-serif;border:1px solid #3a7;border-radius:10px;padding:4px;box-sizing:border-box';
    const bs = 'display:block;width:100%;text-align:left;padding:9px 10px;margin:2px 0;background:transparent;color:inherit;border:0;font:inherit;border-radius:6px';
    m.innerHTML = '<button type="button" data-a="caderno" style="' + bs + '">📖 Caderno</button><button type="button" data-a="observar" style="' + bs + '">🔬 Observação</button><button type="button" data-a="fechar" style="' + bs + ';opacity:.7">✕ Fechar</button>';
    m.addEventListener('click', function(ev){ const a = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-a'); if(!a) return; fecharMenu(); if(a === 'caderno' || a === 'observar') _g(function(){ return acoes()[a](); }, false); });
    document.body.appendChild(m); S.ouvindoFora = true; _g(function(){ document.addEventListener('pointerdown', fora, true); }, 0); return true;
  }
  function alternarMenu(){ if(menu()){ fecharMenu(); return false; } return abrirMenu(); }
  function criar(){
    const el = document.createElement('button'); el.id = ID_BTN; el.type = 'button'; el.setAttribute('aria-label', 'Natureza: caderno e observação'); el.textContent = '🌿';
    el.style.cssText = 'position:fixed;z-index:12;width:' + TAM + 'px;height:' + TAM + 'px;border-radius:50%;border:1px solid rgba(80,200,140,.8);background:rgba(12,40,28,.72);color:#e8f5ee;font:20px/1 system-ui,sans-serif;padding:0;touch-action:none;opacity:.85;-webkit-tap-highlight-color:transparent;user-select:none';
    posicionar(el);
    el.addEventListener('pointerdown', function(ev){ S.drag = { id:ev.pointerId, sx:ev.clientX, sy:ev.clientY, l:posPx().l, t:posPx().t, mov:false }; _g(function(){ el.setPointerCapture(ev.pointerId); }, 0); });
    el.addEventListener('pointermove', function(ev){
      const d = S.drag; if(!d || d.id !== ev.pointerId) return; const dx = ev.clientX - d.sx, dy = ev.clientY - d.sy;
      if(!d.mov && Math.hypot(dx, dy) > LIMIAR){ d.mov = true; fecharMenu(); } if(!d.mov) return;
      const dm = dims(), l = Math.max(0, Math.min(dm.w - TAM, d.l + dx)), t = Math.max(0, Math.min(dm.h - TAM, d.t + dy)); el.style.left = l + 'px'; el.style.top = t + 'px';
      S.x = dm.w - TAM > 0 ? l / (dm.w - TAM) : PADRAO.x; S.y = dm.h - TAM > 0 ? t / (dm.h - TAM) : PADRAO.y;
    });
    function fim(ev){ const d = S.drag; if(!d || d.id !== ev.pointerId) return; S.drag = null; if(d.mov){ marcar(); return; } if(ev.type === 'pointerup') alternarMenu(); }
    el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
    return el;
  }
  function mostrar(){ if(!temDom()) return false; carregar(); if(S.oculto) return false; if(botao()) return true; document.body.appendChild(criar()); return true; }
  function ocultar(){ fecharMenu(); const b = botao(); if(b && b.parentNode) b.parentNode.removeChild(b); S.drag = null; return true; }
  function atualizar(id){ if(MUNDOS[id]) return mostrar(); ocultar(); return false; }
  const desassinar = E && typeof E.assinar === 'function' ? E.assinar('atalho-e9d', { passo:function(id){ atualizar(id); }, aoSair:function(){ ocultar(); salvar(true); } }) : null;
  try{ if(typeof window.addEventListener === 'function'){ window.addEventListener('pagehide', function(){ salvar(true); }); window.addEventListener('resize', function(){ const b = botao(); if(b) posicionar(b); }); } }catch(_){}
  function diagnostico(){ return { versao:VERSAO, ativa:true, mundoAtual:_g(function(){ return E.mundoAtual(); }, null), botaoVisivel:!!botao(), menuAberto:!!menu(), oculto:S.oculto, x:Math.round(S.x * 1000) / 1000, y:Math.round(S.y * 1000) / 1000, carregado:S.carregado, gravacoes:S.gravacoes, erros:S.erros, assinaturaOk:typeof desassinar === 'function' }; }
  const API = { versao:VERSAO, mostrar:mostrar, ocultar:ocultar, atualizar:atualizar, alternarMenu:alternarMenu, fecharMenu:fecharMenu, salvar:salvar, diagnostico:diagnostico,
    esconder:function(){ carregar(); S.oculto = true; ocultar(); marcar(); return true; }, exibir:function(){ carregar(); S.oculto = false; marcar(); const m = _g(function(){ return E.mundoAtual(); }, null); if(MUNDOS[m]) mostrar(); return true; },
    resetar:function(){ carregar(); S.x = PADRAO.x; S.y = PADRAO.y; marcar(); const b = botao(); if(b) posicionar(b); return true; },
    _store:function(o){ const a = storeFn; storeFn = (o && typeof o === 'object') ? o : null; return a; }, _relogio:function(f){ const a = relogioFn; relogioFn = typeof f === 'function' ? f : null; return a; },
    _acoes:function(o){ const a = acoesFn; acoesFn = (o && typeof o === 'object') ? o : null; return a; }, _estado:function(n){ const a = S; S = n === 'novo' ? novoEstado() : (n || S); return a; } };
  window.ECOLOGIA_ATALHO_V1 = Object.freeze(API);
  window.ecologiaAtalhoV375 = function(modo){ if(modo === 'esconder') return API.esconder(); if(modo === 'mostrar') return API.exibir(); if(modo === 'resetar') return API.resetar(); return diagnostico(); };
  // ---- testes ----
  window.testarEcologiaAtalhoV375 = function(){
    const res = []; function t(nome, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } res.push({ t:nome, ok:ok }); }
    let relogio = 1000, guardado = null, chamadas = []; const gravs = [];
    const antS = API._estado('novo'), antSt = API._store({ ler:function(){ return guardado; }, gravar:function(d){ guardado = JSON.parse(JSON.stringify(d)); gravs.push(1); return true; } }), antR = API._relogio(function(){ return relogio; }), antA = API._acoes({ caderno:function(){ chamadas.push('caderno'); return true; }, observar:function(){ chamadas.push('observar'); return true; } });
    function zerar(){ ocultar(); API._estado('novo'); guardado = null; gravs.length = 0; chamadas = []; relogio = 1000; }
    function ev(tipo, x, y){ return new window.MouseEvent(tipo, { clientX:x, clientY:y, bubbles:true, cancelable:true }); }
    function toque(el, x, y){ el.dispatchEvent(ev('pointerdown', x, y)); el.dispatchEvent(ev('pointerup', x, y)); }
    try{
      t('mundo com ecologia mostra o botão uma só vez', function(){ if(!temDom()) return true; zerar(); atualizar('hub'); atualizar('hub'); const n = document.querySelectorAll('#' + ID_BTN).length; ocultar(); return n === 1; });
      t('mundo sem ecologia (arena, casa, null) não mostra e remove', function(){ if(!temDom()) return true; zerar(); atualizar('hub'); atualizar('arena'); const a = !botao(); atualizar('hub'); atualizar(null); return a && !botao(); });
      t('botão é pequeno, fica abaixo do HUD (z-index 12) e tem rótulo de acessibilidade', function(){ if(!temDom()) return true; zerar(); mostrar(); const b = botao(), z = b.style.zIndex, ok = z === '12' && b.style.width === TAM + 'px' && !!b.getAttribute('aria-label'); ocultar(); return ok; });
      t('posição padrão fica dentro da tela', function(){ if(!temDom()) return true; zerar(); mostrar(); const b = botao(), l = parseInt(b.style.left, 10), tp = parseInt(b.style.top, 10), d = dims(); ocultar(); return l >= 0 && tp >= 0 && l <= d.w - TAM && tp <= d.h - TAM; });
      t('toque abre o menu; novo toque fecha', function(){ if(!temDom()) return true; zerar(); mostrar(); const b = botao(); toque(b, 10, 10); const a = !!menu(); toque(b, 10, 10); const c = !menu(); ocultar(); return a && c; });
      t('menu: Caderno e Observação chamam as ações e fecham o menu', function(){ if(!temDom()) return true; zerar(); mostrar(); toque(botao(), 5, 5); menu().querySelector('[data-a="caderno"]').click(); const a = !menu(); toque(botao(), 5, 5); menu().querySelector('[data-a="observar"]').click(); ocultar(); return a && chamadas.join() === 'caderno,observar'; });
      t('menu: ✕ Fechar só fecha', function(){ if(!temDom()) return true; zerar(); mostrar(); toque(botao(), 5, 5); menu().querySelector('[data-a="fechar"]').click(); ocultar(); return !chamadas.length; });
      t('ação que lança não quebra o menu', function(){ if(!temDom()) return true; zerar(); const ant = API._acoes({ caderno:function(){ throw new Error('x'); }, observar:function(){ return true; } }); mostrar(); toque(botao(), 5, 5); menu().querySelector('[data-a="caderno"]').click(); const ok = !menu(); API._acoes(ant); ocultar(); return ok; });
      t('arrastar > 8 px move o botão, não abre o menu e salva a posição', function(){ if(!temDom()) return true; zerar(); mostrar(); const b = botao(), d = dims(); b.dispatchEvent(ev('pointerdown', 100, 100)); b.dispatchEvent(ev('pointermove', 100, 140)); b.dispatchEvent(ev('pointerup', 100, 140)); const mov = !menu() && gravs.length === 1 && guardado && guardado.v === 1 && guardado.y > 0 && guardado.y <= 1; ocultar(); return mov; });
      t('arrastar para fora da tela é limitado às bordas', function(){ if(!temDom()) return true; zerar(); mostrar(); const b = botao(), d = dims(); b.dispatchEvent(ev('pointerdown', 50, 50)); b.dispatchEvent(ev('pointermove', 50 + 99999, 50 + 99999)); b.dispatchEvent(ev('pointerup', 50 + 99999, 50 + 99999)); const l = parseInt(b.style.left, 10), tp = parseInt(b.style.top, 10); ocultar(); return l === d.w - TAM && tp === d.h - TAM && S.x === 1 && S.y === 1; });
      t('toque sem arrastar NÃO grava', function(){ if(!temDom()) return true; zerar(); mostrar(); toque(botao(), 5, 5); fecharMenu(); ocultar(); return gravs.length === 0; });
      t('carga saneada: lixo, NaN e fora de faixa', function(){ zerar(); guardado = { v:1, x:'abc', y:99, o:1 }; carregar(); const a = S.x === PADRAO.x && S.y === 1 && S.oculto === true; zerar(); guardado = { v:5, x:0.1, y:0.1 }; carregar(); const b = S.x === PADRAO.x; zerar(); guardado = 'lixo'; carregar(); return a && b && S.x === PADRAO.x; });
      t('posição salva volta ao reabrir', function(){ if(!temDom()) return true; zerar(); guardado = { v:1, x:0.5, y:0.25, o:0 }; mostrar(); const b = botao(), d = dims(), ok = parseInt(b.style.left, 10) === Math.round(0.5 * (d.w - TAM)) && parseInt(b.style.top, 10) === Math.round(0.25 * (d.h - TAM)); ocultar(); return ok; });
      t('esconder some, grava e não reaparece; exibir volta', function(){ if(!temDom()) return true; zerar(); mostrar(); API.esconder(); const a = !botao() && guardado.o === 1; atualizar('hub'); const b = !botao(); S.oculto = false; atualizar('hub'); const c = !!botao(); ocultar(); return a && b && c; });
      t('resetar volta ao padrão', function(){ if(!temDom()) return true; zerar(); guardado = { v:1, x:0.1, y:0.9, o:0 }; mostrar(); API.resetar(); const ok = S.x === PADRAO.x && S.y === PADRAO.y && guardado.x === PADRAO.x; ocultar(); return ok; });
      t('NÃO grava antes de ler', function(){ zerar(); S.pendente = true; return salvar(true) === false && gravs.length === 0; });
      t('≤1 gravação/2 s; pendente grava depois e no forçado', function(){ if(!temDom()) return true; zerar(); mostrar(); const b = botao(); b.dispatchEvent(ev('pointerdown', 5, 5)); b.dispatchEvent(ev('pointermove', 5, 60)); b.dispatchEvent(ev('pointerup', 5, 60)); b.dispatchEvent(ev('pointerdown', 5, 5)); b.dispatchEvent(ev('pointermove', 5, 70)); b.dispatchEvent(ev('pointerup', 5, 70)); const g1 = gravs.length; const pend = S.pendente; relogio += 3; const f = salvar(false); ocultar(); return g1 === 1 && pend === true && f === true && gravs.length === 2; });
      t('sem DOM não quebra', function(){ return typeof document !== 'undefined' ? true : (mostrar() === false && abrirMenu() === false); });
      t('diagnóstico coerente; não escreve em estadoJogador (store injetado)', function(){ if(!temDom()) return true; zerar(); mostrar(); const d = diagnostico(); ocultar(); return d.botaoVisivel === true && d.assinaturaOk === (typeof desassinar === 'function') && (typeof window.estadoJogador !== 'object' || !window.estadoJogador || window.estadoJogador[SAVE_CHAVE] === undefined); });
    } finally { ocultar(); API._estado(antS); API._store(antSt); API._relogio(antR); API._acoes(antA); }
    const falhas = res.filter(function(r){ return !r.ok; }).map(function(r){ return r.t; }), ok = res.length - falhas.length;
    try{ console.log('testarEcologiaAtalhoV375: ' + ok + '/' + res.length + (falhas.length ? ' FALHAS: ' + falhas.join(' | ') : '')); }catch(_){}
    return { ok:ok, total:res.length, falhas:falhas };
  };
})();
