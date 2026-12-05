
/* [v375.172 · ECO-E6c-a] ECOLOGIA_PISOTEIO_V1 — PISOTEIO DO AVATAR E COMPACTAÇÃO (1ª parte da E6c): por onde o avatar anda, a compactação das células sobe (argila compacta fácil, areia e canga pouco), até um teto, e se recupera MUITO devagar (relaxação de 1%/dia da grade da E6a). A E5 já lê a compactação e a compara com a tolerância de cada espécie: caminho muito batido deixa de ser bom para plantas sensíveis (a árvore da várzea tolera pouco, a canga muito). Lê a posição do avatar (`window.grupoAvatar`) a cada passo da E2 (≈ 2 s, só no mundo ativo; assinatura, sem timer próprio, sem rAF, sem malhas, sem save), interpola o trecho andado (ignora saltos de teletransporte/portal) e escreve na grade da E6a. NÃO mata plantas pisadas, NÃO inclui animais/NPCs (E6c-b: dependem de leitura do módulo principal) nem fogo/corte (E6d). Kill-switch: ?ecologiaPisoteioV375=off. Console: ecologiaPisoteioV375(), testarEcologiaPisoteioV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_PISOTEIO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaPisoteioV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, N = window.ECOLOGIA_NUTRIENTES_V1, C = window.ECOLOGIA_CICLO_V1;
  const PRONTO = !!(E && S && N && C && N.campos().indexOf('compactacao') >= 0 && typeof N.base === 'function');
  try{ window.ECOLOGIA_PISOTEIO_ATIVO = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_PISOTEIO_ATIVO !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const K_PISO = 0.6;              // pontos de compactação por amostra de passada (a cada ~2,5 m andados)
  const FATOR_SOLO = { 'argila-planicie':1.5, 'aluviao-varzea':1, 'solo-salino':1, 'areia-quartzosa':0.6, 'canga':0.5 };   // argila compacta fácil
  const TETO = 45;                 // máximo que o pisoteio soma à compactação do solo
  const PASSO_AMOSTRA = 2.5;       // m entre amostras ao longo do trecho andado
  const MIN_MOV = 0.3;             // abaixo disto o avatar está parado
  const MAX_VEL = 25;              // m/s: acima disto é salto (portal, teletransporte), não caminhada
  const MAX_AMOSTRAS = 40;
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  let posFn = null, ultimo = null, passagens = 0, somado = 0, saltos = 0;
  function posAvatar(){ if(posFn) return _g(posFn, null); return _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, null); }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  // soma compactação numa posição, respeitando o teto; devolve o que realmente entrou
  function compactar(m, x, z, qtd){
    const b = N.base(m, x, z); if(!b) return 0; const f = FATOR_SOLO[b.solo] === undefined ? 1 : FATOR_SOLO[b.solo];
    const c = N.celula(m, x, z), atual = c ? c.compactacao : 0, livre = Math.max(0, TETO - atual); if(livre <= 0) return 0;
    const r = N.alterar(m, x, z, { compactacao:Math.min(livre, qtd * f) }); return r && r.compactacao > 0 ? r.compactacao : 0;
  }
  // trecho andado (x0,z0)→(x1,z1) em m: amostras a cada PASSO_AMOSTRA, cada uma compacta a célula onde cai
  function registrarPassagem(m, x0, z0, x1, z1, dt){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    if(!_g(function(){ return E.config(m); }, null)) return { ok:false, motivo:'mundo_desconhecido' };
    x0 = Number(x0); z0 = Number(z0); x1 = Number(x1); z1 = Number(z1); if(![x0, z0, x1, z1].every(isFinite)) return { ok:false, motivo:'posicao_invalida' };
    const dist = Math.hypot(x1 - x0, z1 - z0); dt = clamp(dt, 0.001, 60, 2);
    if(dist < MIN_MOV) return { ok:true, parado:true, amostras:0, somado:0 };
    if(dist / dt > MAX_VEL){ saltos++; return { ok:true, salto:true, amostras:0, somado:0 }; }
    const n = Math.min(MAX_AMOSTRAS, Math.max(1, Math.round(dist / PASSO_AMOSTRA))); let soma = 0;
    for(let i = 1; i <= n; i++){ const t = i / n; soma += compactar(m, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, K_PISO); }
    passagens++; somado += soma; return { ok:true, amostras:n, somado:arred(soma), distancia:arred(dist) };
  }
  function passo(m, dt){
    const p = posAvatar(); if(!p || !isFinite(p.x) || !isFinite(p.z)){ ultimo = null; return null; }
    const a = ultimo; ultimo = { x:p.x, z:p.z, m:m }; if(!a || a.m !== m) return null;
    return registrarPassagem(m, a.x, a.z, p.x, p.z, dt);
  }
  const desassinar = E.assinar('pisoteio-e6c', { aoEntrar:function(){ ultimo = null; }, aoSair:function(){ ultimo = null; }, passo:function(id, dt){ if(ligada()) passo(id, dt); } });
  const API = {
    versao:VERSAO, registrarPassagem:registrarPassagem,
    parametros:function(){ return JSON.parse(JSON.stringify({ K_PISO:K_PISO, FATOR_SOLO:FATOR_SOLO, TETO:TETO, PASSO_AMOSTRA:PASSO_AMOSTRA, MIN_MOV:MIN_MOV, MAX_VEL:MAX_VEL })); },
    diagnostico:function(){ const c = {}; ['hub','refugio'].forEach(function(m){ const l = N.listarCelulas(m).filter(function(x){ return x.deltas.compactacao > 0.01; }); c[m] = { celulasPisadas:l.length, maxima:arred(l.reduce(function(a, x){ return Math.max(a, x.deltas.compactacao); }, 0)) }; }); return { versao:VERSAO, ativa:ligada(), passagens:passagens, saltosIgnorados:saltos, compactacaoSomada:arred(somado), mundos:c, assinaturaOk:typeof desassinar === 'function' }; },
    _pos:function(fn){ const a = posFn; posFn = typeof fn === 'function' ? fn : null; return a; }, _passo:passo, _reiniciar:function(){ ultimo = null; }
  };
  window.ECOLOGIA_PISOTEIO_V1 = Object.freeze(API);
  window.ecologiaPisoteioV375 = function(){ return API.diagnostico(); };
  // ---- suíte (Node/navegador): solo base por posição, posição do avatar injetada; restaura tudo no fim ----
  window.testarEcologiaPisoteioV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const V = window.ECOLOGIA_VEGETACAO_V1;
    const SOLOX = function(x){ return x < -50 ? 'areia-quartzosa' : (x < 0 ? 'canga' : (x < 50 ? 'aluviao-varzea' : 'argila-planicie')); };
    const BASE = function(m, x){ return { solo:SOLOX(x), indicadores:{ umidade:50, materiaOrganica:40, nitrogenio:60, fosforo:50, calcio:50, potassio:50, salinidade:0, compactacao:30 } }; };
    const antBase = N._base(BASE), antPos = API._pos(null), antR = C ? C._rng(function(){ return 0.99; }) : null, antA = C._ativoDe(function(){ return true; }), antV = V._ativoDe(function(){ return true; }), antVel = C.definirVelocidade(1);
    const mem = { E:{} }, antIo = E._io({ ler:function(){ return mem.E; }, salvar:function(){} }); E._parar(); const antAg = E._agenda({ ultimo:null, acum:0, pendente:null });
    function limpa(){ C.limpar('hub'); V.limpar('hub'); C.limpar('refugio'); V.limpar('refugio'); N.limpar('hub'); N.limpar('refugio'); C.tomarEventos(); ultimo = null; }
    function cp(x, z){ const c = N.celula('hub', x, z); return c ? c.compactacao : 0; }
    function anda(x0, x1){ return registrarPassagem('hub', x0, 0, x1, 0, 2); }
    try{
      limpa();
      t('API congelada, versão 1.0, assinatura feita', function(){ return Object.isFrozen(window.ECOLOGIA_PISOTEIO_V1) && API.versao === '1.0' && API.diagnostico().assinaturaOk; });
      t('compactação é campo da grade', function(){ return N.campos().indexOf('compactacao') >= 0; });
      t('parado (< 0,3 m) não compacta e não cria célula', function(){ const r = anda(10, 10.2); return r.ok && r.parado === true && N.listarCelulas('hub').length === 0; });
      t('andar 20 m compacta só as células do caminho', function(){ const r = anda(10, 30); return r.ok && r.amostras === 8 && cp(15, 0) > 0 && cp(25, 0) > 0 && cp(15, 40) === 0 && cp(60, 0) === 0; });
      limpa();
      t('ordem por solo: argila > aluvião > areia > canga (mesma distância)', function(){ anda(-110, -90); anda(-40, -20); anda(10, 30); anda(70, 90); const a = cp(-100, 0), c = cp(-30, 0), v = cp(20, 0), g = cp(80, 0); return g > v && v > a && a > c && c > 0; });
      limpa();
      t('teto: pisoteio repetido não passa de 45 (indicador final ≤ 100)', function(){ for(let i = 0; i < 400; i++) anda(70, 90); return cp(80, 0) <= 45.001 && cp(80, 0) > 40 && N.indicadoresEm('hub', 80, 0).indicadores.compactacao <= 100; });
      limpa();
      t('salto (teletransporte/portal) é ignorado', function(){ const r = registrarPassagem('hub', 0, 0, 200, 0, 2); return r.ok && r.salto === true && N.listarCelulas('hub').length === 0 && API.diagnostico().saltosIgnorados >= 1; });
      t('entradas inválidas e mundo desconhecido', function(){ return registrarPassagem('hub', NaN, 0, 1, 0, 2).motivo === 'posicao_invalida' && registrarPassagem('hub', 'a', 0, 1, 0, 2).motivo === 'posicao_invalida' && registrarPassagem('xyz', 0, 0, 5, 0, 2).motivo === 'mundo_desconhecido' && N.listarCelulas('hub').length === 0; });
      t('trecho enorme é limitado a 40 amostras', function(){ const r = registrarPassagem('hub', 0, 0, 40, 0, 2); const r2 = registrarPassagem('hub', 0, 0, 24, 0, 1); return r.amostras <= 40 && r2.amostras >= 1; });
      limpa();
      t('passo(): primeira leitura só marca; segunda registra; troca de mundo reinicia', function(){ let p = { x:10, z:0 }; API._pos(function(){ return p; }); API._reiniciar(); const a = API._passo('hub', 2); p = { x:20, z:0 }; const b = API._passo('hub', 2); const c = API._passo('refugio', 2); return a === null && b && b.ok && b.amostras === 4 && c === null && cp(15, 0) > 0; });
      limpa();
      t('posição do avatar inválida ou ausente não lança', function(){ API._pos(function(){ return null; }); const a = API._passo('hub', 2); API._pos(function(){ return { x:NaN, z:0 }; }); const b = API._passo('hub', 2); API._pos(function(){ throw new Error('x'); }); let ok = true; try{ API._passo('hub', 2); }catch(_){ ok = false; } API._pos(null); return a === null && b === null && ok; });
      limpa();
      t('integração com a agenda da E2: entrar, 2 passos de 2 s com o avatar andando', function(){ let p = { x:10, z:0 }; API._pos(function(){ return p; }); E._tickCom('hub', 0); E._tickCom('hub', 2); p = { x:30, z:0 }; E._tickCom('hub', 2); E._tickCom(null, 0); API._pos(null); return cp(20, 0) > 0 && API.diagnostico().passagens >= 1; });
      limpa();
      t('mundo planejado/inativo: a E2 não chama o passo', function(){ let p = { x:10, z:0 }; API._pos(function(){ return p; }); E._tickCom('caverna', 0); E._tickCom('caverna', 2); p = { x:30, z:0 }; E._tickCom('caverna', 2); E._tickCom(null, 0); API._pos(null); return N.listarCelulas('hub').length === 0; });
      limpa();
      t('mundos separados: pisar no Refúgio não compacta o Hub', function(){ registrarPassagem('refugio', 10, 0, 30, 0, 2); return N.listarCelulas('hub').length === 0 && N.listarCelulas('refugio').length > 0; });
      limpa();
      t('realimentação: caminho batido limita a árvore da várzea (tolera pouco) bem mais que o capim', function(){ for(let i = 0; i < 60; i++) anda(10, 30); const a = C.avaliar('arvore-da-varzea', 'hub', 20, 0), b = C.avaliar('capim-verde', 'hub', 20, 0), c = C.avaliar('arvore-da-varzea', 'hub', 20, 40); return a.limitante === 'compactacao' && a.taxa < 1 && b.taxa > a.taxa && c.limitante !== 'compactacao'; });
      limpa();
      t('recuperação lenta: depois de 10 dias sobra a maior parte', function(){ N.alterar('hub', 20, 0, { compactacao:20 }); N._passoDia('hub', 10, []); const v = cp(20, 0); return v < 20 && v > 17; });
      limpa();
      t('300 passagens longas: rápido, sem NaN e indicadores em 0–100', function(){ const t0 = Date.now(); for(let i = 0; i < 300; i++){ const z = -100 + (i % 40) * 5; registrarPassagem('hub', -100, z, 100, z, 8); } const dt = Date.now() - t0; let ok = true; for(let i = 0; i < 40; i++){ const r = N.indicadoresEm('hub', -100 + i * 5, -100 + i * 5); if(r){ Object.keys(r.indicadores).forEach(function(k){ if(!(r.indicadores[k] >= 0 && r.indicadores[k] <= 100)) ok = false; }); } } return dt < 4000 && ok && isFinite(API.diagnostico().compactacaoSomada) && N.listarCelulas('hub').length <= 2304; });
      limpa();
      t('parâmetros e diagnóstico: cópias, sem lançar', function(){ const p = API.parametros(); p.FATOR_SOLO.canga = 99; return API.parametros().FATOR_SOLO.canga === 0.5 && !API.diagnostico().erro; });
      t('testes da E5, E6a e E6b continuam passando com o pisoteio ligado', function(){ const a = window.testarEcologiaCicloV375(), b = window.testarEcologiaNutrientesV375(), c = typeof window.testarEcologiaChuvaV375 === 'function' ? window.testarEcologiaChuvaV375() : { ok:true }; return a.ok === true && b.ok === true && c.ok === true; });
      limpa();
      t('nenhuma célula sobra depois dos testes', function(){ return N.listarCelulas('hub').length === 0 && N.listarCelulas('refugio').length === 0; });
    } finally {
      limpa(); N._base(antBase); API._pos(antPos); if(antR) C._rng(antR); C._ativoDe(antA); V._ativoDe(antV); C.definirVelocidade(antVel); E._agenda(antAg); E._io(antIo); E._iniciar();
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_PISOTEIO_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
