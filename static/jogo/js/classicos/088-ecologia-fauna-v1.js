
/* [v375.173 · ECO-E6c-b] ECOLOGIA_FAUNA_V1 — ANIMAIS NA ECOLOGIA (2ª parte da E6c): os animais do Hub (coelho, gato, cavalo, lobos e elefantes) pisoteiam o solo (compactação por célula, proporcional ao peso, com teto menor que o do avatar), os herbívoros (coelho, cavalo, elefante) comem sementes e brotos por perto (jovens têm 30% do risco; adultas não são tocadas) e todos devolvem esterco, que entra como serrapilheira na célula onde estão e vira matéria orgânica e nutrientes pela decomposição da E6a (ajuda o balanço consumo × devolução). Lê os animais por `window.faunaV375()` (1 função só-leitura adicionada ao módulo principal, junto à lista de lobos; devolve tipo, subtipo, x, z e se está vivo). Age a cada passo da E2 (≈ 2 s), só no mundo ativo e só no Hub (os animais existentes vivem lá); assinatura, sem timer próprio, sem rAF, sem malhas, sem save. Usa a grade da E6a e `danificar()` da E5. Taxas por dia de jogo (90 s) escaladas pelo tempo real do passo. NÃO inclui NPCs humanos, animais aquáticos/de caverna (E7), fogo/corte (E6d) nem caça entre animais. Kill-switch: ?ecologiaFaunaV375=off. Console: ecologiaFaunaV375(), testarEcologiaFaunaV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_FAUNA_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaFaunaV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && C && N && typeof C.danificar === 'function' && typeof N.adicionarSerrapilheira === 'function' && N.campos().indexOf('compactacao') >= 0);
  try{ window.ECOLOGIA_FAUNA_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_FAUNA_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const TEMPO_DIA_S = _g(function(){ return Number(C.tempoDiaS) || 90; }, 90);
  const MUNDOS = ['hub'];                       // onde a fauna atual existe
  const FAUNA = {                               // por espécie: peso (pisoteio), herbívoro?, risco de herbivoria por dia de jogo, esterco (massa/dia)
    coelho:   { peso:0.05, herb:true,  herbP:0.5, esterco:0.05 },
    gato:     { peso:0.05, herb:false, herbP:0,   esterco:0.03 },
    cavalo:   { peso:0.4,  herb:true,  herbP:0.4, esterco:0.8 },
    lobo:     { peso:0.15, herb:false, herbP:0,   esterco:0.1 },
    elefante: { peso:1,    herb:true,  herbP:0.8, esterco:3 }
  };
  const COMP_DIA = 6;                           // pontos de compactação por dia por unidade de peso (animal parado)
  const TETO_ANIMAL = 25;                       // máximo que animais somam à compactação
  const FATOR_SOLO = { 'argila-planicie':1.5, 'aluviao-varzea':1, 'solo-salino':1, 'areia-quartzosa':0.6, 'canga':0.5 };
  const RAIO_HERB = 2.5;                        // m
  const MAX_ANIMAIS = 400, MAX_DT = 10;
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  let faunaFn = null, passos = 0, comidas = 0, esterco = 0, compSomada = 0, ignorados = 0;
  const porEspecie = {};
  function fonte(){ if(faunaFn) return faunaFn; return typeof window.faunaV375 === 'function' ? window.faunaV375 : null; }
  function chaveDe(a){ if(!a || typeof a !== 'object') return null; const k = a.tipo === 'fauna' ? a.subtipo : a.tipo; return FAUNA[k] ? k : null; }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  // efeito de UM animal em dt segundos reais no mundo m (puro em relação ao tempo: usa dt/TEMPO_DIA_S)
  function efeito(m, a, dt){
    const k = chaveDe(a); if(!k){ ignorados++; return null; } if(a.vivo === false) return null;
    const x = Number(a.x), z = Number(a.z); if(!isFinite(x) || !isFinite(z)){ ignorados++; return null; }
    const F = FAUNA[k], dias = clamp(dt, 0, MAX_DT, 0) / TEMPO_DIA_S; if(dias <= 0) return null; const r = { especie:k, comp:0, esterco:0, comidas:0 };
    // pisoteio
    const b = N.base(m, x, z); if(!b) return null;
    const f = FATOR_SOLO[b.solo] === undefined ? 1 : FATOR_SOLO[b.solo], c = N.celula(m, x, z), atual = c ? c.compactacao : 0, livre = Math.max(0, TETO_ANIMAL - atual);
    if(livre > 0){ const q = Math.min(livre, F.peso * COMP_DIA * dias * f); const rr = N.alterar(m, x, z, { compactacao:q }); if(rr && rr.compactacao > 0) r.comp = rr.compactacao; }
    // esterco → serrapilheira da célula
    r.esterco = N.adicionarSerrapilheira(m, x, z, F.esterco * dias);
    // herbivoria
    if(F.herb) r.comidas = C.danificar(m, x, z, RAIO_HERB, Math.min(1, F.herbP * dias));
    return r;
  }
  function passo(m, dt){
    if(!ligada() || MUNDOS.indexOf(m) < 0) return null; const f = fonte(); if(!f) return null;
    const lista = _g(f, null); if(!Array.isArray(lista)) return null; passos++;
    let n = 0, cs = 0, es = 0, cm = 0;
    lista.slice(0, MAX_ANIMAIS).forEach(function(a){ const r = _g(function(){ return efeito(m, a, dt); }, null); if(!r) return; n++; cs += r.comp; es += r.esterco; cm += r.comidas; const p = porEspecie[r.especie] || (porEspecie[r.especie] = { passos:0, comp:0, esterco:0, comidas:0 }); p.passos++; p.comp += r.comp; p.esterco += r.esterco; p.comidas += r.comidas; });
    compSomada += cs; esterco += es; comidas += cm; return { animais:n, comp:arred(cs), esterco:arred(es), comidas:cm };
  }
  const desassinar = E.assinar('fauna-e6c', { passo:function(id, dt){ passo(id, dt); } });
  const API = {
    versao:VERSAO, efeito:efeito, passo:passo, especies:function(){ return Object.keys(FAUNA); },
    parametros:function(){ return JSON.parse(JSON.stringify({ FAUNA:FAUNA, COMP_DIA:COMP_DIA, TETO_ANIMAL:TETO_ANIMAL, FATOR_SOLO:FATOR_SOLO, RAIO_HERB:RAIO_HERB, TEMPO_DIA_S:TEMPO_DIA_S, MUNDOS:MUNDOS })); },
    diagnostico:function(){ const p = {}; Object.keys(porEspecie).forEach(function(k){ const o = porEspecie[k]; p[k] = { passos:o.passos, compactacao:arred(o.comp), esterco:arred(o.esterco), comidas:o.comidas }; }); const f = fonte(); return { versao:VERSAO, ativa:ligada(), fonteFauna:faunaFn ? 'teste' : (f ? 'jogo' : 'indisponivel'), passos:passos, compactacaoSomada:arred(compSomada), estercoSomado:arred(esterco), plantasComidas:comidas, ignorados:ignorados, porEspecie:p, assinaturaOk:typeof desassinar === 'function' }; },
    _fauna:function(fn){ const a = faunaFn; faunaFn = typeof fn === 'function' ? fn : null; return a; }
  };
  window.ECOLOGIA_FAUNA_V1 = Object.freeze(API);
  window.ecologiaFaunaV375 = function(){ return API.diagnostico(); };
  // ---- suíte (Node/navegador): solo base por posição, lista de animais injetada, aleatório fixo; restaura tudo no fim ----
  window.testarEcologiaFaunaV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const V = window.ECOLOGIA_VEGETACAO_V1;
    const SOLOX = function(x){ return x < -50 ? 'areia-quartzosa' : (x < 0 ? 'canga' : (x < 50 ? 'aluviao-varzea' : 'argila-planicie')); };
    const BASE = function(m, x){ return { solo:SOLOX(x), indicadores:{ umidade:50, materiaOrganica:40, nitrogenio:60, fosforo:50, calcio:50, potassio:50, salinidade:0, compactacao:30 } }; };
    const antBase = N._base(BASE), antFa = API._fauna(null), antR = C._rng(function(){ return 0; }), antA = C._ativoDe(function(){ return true; }), antV = V._ativoDe(function(){ return true; }), antVel = C.definirVelocidade(1);
    const mem = { E:{} }, antIo = E._io({ ler:function(){ return mem.E; }, salvar:function(){} }); E._parar(); const antAg = E._agenda({ ultimo:null, acum:0, pendente:null });
    const A = function(tipo, sub, x, z, vivo){ return { tipo:tipo, subtipo:sub || null, x:x, z:z, vivo:vivo === undefined ? true : vivo }; };
    function limpa(){ C.limpar('hub'); V.limpar('hub'); C.limpar('refugio'); V.limpar('refugio'); N.limpar('hub'); N.limpar('refugio'); C.tomarEventos(); }
    function cel(x, z){ return N.celula('hub', x, z); }
    try{
      limpa();
      t('API congelada, versão 1.0, assinatura feita, espécies conhecidas', function(){ return Object.isFrozen(window.ECOLOGIA_FAUNA_V1) && API.versao === '1.0' && API.diagnostico().assinaturaOk && API.especies().join() === 'coelho,gato,cavalo,lobo,elefante'; });
      t('danificar() existe na E5 e a E6a tem compactação', function(){ return typeof C.danificar === 'function' && N.campos().indexOf('compactacao') >= 0; });
      t('sem função de fauna no jogo: nada acontece e o diagnóstico diz o motivo', function(){ const d = API.diagnostico(); return passo('hub', 2) === null || d.fonteFauna === 'jogo'; });
      t('função de fauna que lança erro ou devolve lixo: sem exceção e sem efeito', function(){ API._fauna(function(){ throw new Error('x'); }); const a = passo('hub', 2); API._fauna(function(){ return 'lixo'; }); const b = passo('hub', 2); API._fauna(null); return a === null && b === null && N.listarCelulas('hub').length === 0; });
      limpa();
      t('coelho deixa esterco (serrapilheira) e pisoteia pouco', function(){ API._fauna(function(){ return [A('fauna', 'coelho', 10, 10)]; }); const r = passo('hub', 9); API._fauna(null); const c = cel(10, 10); return r.animais === 1 && c.serr > 0 && c.serr < 0.01 && c.compactacao > 0 && c.compactacao < 0.1; });
      limpa();
      t('cavalo e elefante pisoteiam e adubam bem mais que o coelho', function(){ API._fauna(function(){ return [A('fauna', 'coelho', 10, 10), A('fauna', 'cavalo', 20, 10), A('elefante', null, 30, 10)]; }); passo('hub', 9); API._fauna(null); return cel(20, 10).compactacao > 4 * cel(10, 10).compactacao && cel(30, 10).compactacao > cel(20, 10).compactacao && cel(30, 10).serr > cel(20, 10).serr && cel(20, 10).serr > cel(10, 10).serr; });
      limpa();
      t('pisoteio respeita o solo: argila > várzea > areia > canga', function(){ API._fauna(function(){ return [A('elefante', null, -100, 0), A('elefante', null, -30, 0), A('elefante', null, 20, 0), A('elefante', null, 80, 0)]; }); passo('hub', 9); API._fauna(null); const a = cel(-100, 0).compactacao, c = cel(-30, 0).compactacao, v = cel(20, 0).compactacao, g = cel(80, 0).compactacao; return g > v && v > a && a > c && c > 0; });
      limpa();
      t('teto do pisoteio animal: 25', function(){ API._fauna(function(){ return [A('elefante', null, 80, 0)]; }); for(let i = 0; i < 300; i++) passo('hub', 9); API._fauna(null); return cel(80, 0).compactacao <= 25.001 && cel(80, 0).compactacao > 20; });
      limpa();
      t('herbívoro come broto e semente por perto; não toca adulta nem fora do raio', function(){ C.semear('hub', 'capim-verde', 10, 10, { estagio:'broto' }); C.semear('hub', 'capim-verde', 11, 10, { estagio:'semente' }); C.semear('hub', 'capim-verde', 10.5, 10, { estagio:'adulta' }); C.semear('hub', 'capim-verde', 40, 10, { estagio:'broto' }); API._fauna(function(){ return [A('elefante', null, 10, 10)]; }); passo('hub', 9); API._fauna(null); const c = C.contar('hub'); return c.broto === 1 && c.semente === 0 && c.adulta === 1 && c.total === 2; });
      limpa();
      t('carnívoro (lobo, gato) não come plantas', function(){ C.semear('hub', 'capim-verde', 10, 10, { estagio:'broto' }); API._fauna(function(){ return [A('lobo', null, 10, 10), A('fauna', 'gato', 10, 10)]; }); passo('hub', 9); API._fauna(null); return C.contar('hub').broto === 1; });
      limpa();
      t('jovem corre 30% do risco do broto (aleatório fixo)', function(){ C.semear('hub', 'capim-verde', 10, 10, { estagio:'jovem' }); C.semear('hub', 'capim-verde', 10.2, 10, { estagio:'jovem' }); C._rng(function(){ return 0.9; }); API._fauna(function(){ return [A('elefante', null, 10, 10)]; }); passo('hub', 9); const a = C.contar('hub').jovem; C._rng(function(){ return 0; }); passo('hub', 9); const b = C.contar('hub').jovem; API._fauna(null); return a === 2 && b === 0; });
      limpa();
      t('planta comida vira serrapilheira (evento consumido pela E6a no dia seguinte)', function(){ C._rng(function(){ return 0; }); C.semear('hub', 'capim-verde', 10, 10, { estagio:'broto' }); API._fauna(function(){ return [A('cavalo', null, 10, 10)]; }); passo('hub', 9); API._fauna(null); const ev = C.eventos().filter(function(e){ return e.tipo === 'serrapilheira' && e.motivo === 'herbivoria'; }).length; C.semear('hub', 'capim-verde', 12, 12, { estagio:'adulta' }); C.avancar('hub', 1); return ev === 1 && C.eventos().filter(function(e){ return e.tipo === 'serrapilheira'; }).length === 0 && cel(10, 10) && cel(10, 10).serr > 0; });
      limpa();
      t('esterco vira matéria orgânica e nutrientes ao longo dos dias', function(){ API._fauna(function(){ return [A('elefante', null, 20, 20)]; }); for(let i = 0; i < 45; i++) passo('hub', 2); API._fauna(null); const a = cel(20, 20); N._passoDia('hub', 1, []); for(let i = 0; i < 15; i++) N._passoDia('hub', 1, []); const b = cel(20, 20); return a.serr > 0 && b.materiaOrganica > 0 && b.nitrogenio > 0 && b.potassio > 0; });
      limpa();
      t('animal morto, espécie desconhecida e coordenadas inválidas são ignorados', function(){ API._fauna(function(){ return [A('fauna', 'coelho', 10, 10, false), A('dragao', null, 10, 10), A('lobo', null, NaN, 0), null, 5, { tipo:'fauna', subtipo:'unicornio', x:1, z:1 }]; }); const r = passo('hub', 9); API._fauna(null); return r.animais === 0 && N.listarCelulas('hub').length === 0 && API.diagnostico().ignorados >= 4; });
      limpa();
      t('só no Hub: Refúgio, mundo planejado e desconhecido não recebem efeito', function(){ API._fauna(function(){ return [A('elefante', null, 10, 10)]; }); const a = passo('refugio', 9), b = passo('caverna', 9), c = passo('xyz', 9); API._fauna(null); return a === null && b === null && c === null && N.listarCelulas('refugio').length === 0 && N.listarCelulas('hub').length === 0; });
      limpa();
      t('dt inválido, zero ou enorme: limitado, sem NaN', function(){ API._fauna(function(){ return [A('elefante', null, 10, 10)]; }); passo('hub', 0); passo('hub', -5); passo('hub', NaN); const vazio = N.listarCelulas('hub').length; passo('hub', 1e9); API._fauna(null); const c = cel(10, 10); return vazio === 0 && c && isFinite(c.compactacao) && isFinite(c.serr) && c.compactacao <= 25; });
      limpa();
      t('integração com a agenda da E2: passo a cada 2 s só no Hub', function(){ API._fauna(function(){ return [A('cavalo', null, 10, 10)]; }); E._tickCom('hub', 0); E._tickCom('hub', 2); E._tickCom('hub', 2); E._tickCom(null, 0); const a = cel(10, 10); limpa(); E._tickCom('refugio', 0); E._tickCom('refugio', 2); E._tickCom(null, 0); API._fauna(null); return a && a.serr > 0 && N.listarCelulas('hub').length === 0; });
      limpa();
      t('realimentação: pisoteio de cavalos limita a árvore da várzea no local', function(){ API._fauna(function(){ return [A('elefante', null, 20, 20), A('elefante', null, 20.5, 20.5), A('cavalo', null, 20, 20.2)]; }); for(let i = 0; i < 200; i++) passo('hub', 9); API._fauna(null); const a = C.avaliar('arvore-da-varzea', 'hub', 20, 20); return a.limitante === 'compactacao' && a.taxa < 1; });
      limpa();
      t('danificar da E5: mundo inativo, entradas inválidas e prob 0 não matam nada', function(){ C.semear('hub', 'capim-verde', 10, 10, { estagio:'broto' }); const a = C.danificar('hub', 10, 10, 2, 0), b = C.danificar('hub', NaN, 10, 2, 1), c = C.danificar('xyz', 10, 10, 2, 1); C._ativoDe(function(){ return false; }); const d = C.danificar('hub', 10, 10, 2, 1); C._ativoDe(function(){ return true; }); return a === 0 && b === 0 && c === 0 && d === 0 && C.contar('hub').broto === 1; });
      limpa();
      t('100 animais × 200 passos: rápido, sem NaN, células ≤ 2304 e indicadores em 0–100', function(){ const L = []; for(let i = 0; i < 100; i++) L.push(A(i % 5 === 0 ? 'elefante' : (i % 3 === 0 ? 'lobo' : 'fauna'), i % 2 ? 'coelho' : 'cavalo', -110 + (i % 20) * 11, -110 + Math.floor(i / 20) * 40)); for(let i = 0; i < 100; i++) C.semear('hub', 'capim-verde', -110 + (i % 20) * 11 + 1, -110 + Math.floor(i / 20) * 40 + 1, { estagio:'broto' }); API._fauna(function(){ return L; }); const t0 = Date.now(); for(let i = 0; i < 200; i++) passo('hub', 2); const dt = Date.now() - t0; API._fauna(null); let ok = true; for(let i = 0; i < 40; i++){ const r = N.indicadoresEm('hub', -100 + i * 5, -100 + i * 5); if(r) Object.keys(r.indicadores).forEach(function(k){ if(!(r.indicadores[k] >= 0 && r.indicadores[k] <= 100)) ok = false; }); } const d = API.diagnostico(); return dt < 4000 && ok && isFinite(d.compactacaoSomada) && isFinite(d.estercoSomado) && N.listarCelulas('hub').length <= 2304; });
      limpa();
      t('parâmetros e diagnóstico: cópias, sem lançar', function(){ const p = API.parametros(); p.FAUNA.lobo.peso = 99; return API.parametros().FAUNA.lobo.peso === 0.15 && !API.diagnostico().erro; });
      t('testes da E5, E6a, E6b e E6c-a continuam passando com a fauna ligada', function(){ const a = window.testarEcologiaCicloV375(), b = window.testarEcologiaNutrientesV375(), c = typeof window.testarEcologiaChuvaV375 === 'function' ? window.testarEcologiaChuvaV375() : { ok:true }, d = typeof window.testarEcologiaPisoteioV375 === 'function' ? window.testarEcologiaPisoteioV375() : { ok:true }; return a.ok === true && b.ok === true && c.ok === true && d.ok === true; });
      limpa();
      t('nenhuma célula sobra depois dos testes', function(){ return N.listarCelulas('hub').length === 0 && N.listarCelulas('refugio').length === 0; });
    } finally {
      limpa(); N._base(antBase); API._fauna(antFa); C._rng(antR); C._ativoDe(antA); V._ativoDe(antV); C.definirVelocidade(antVel); E._agenda(antAg); E._io(antIo); E._iniciar();
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_FAUNA_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
