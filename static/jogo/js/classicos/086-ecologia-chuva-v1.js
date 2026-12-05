
/* [v375.171 · ECO-E6b] ECOLOGIA_CHUVA_V1 — CHUVA E ÁGUA NO SOLO (2ª parte da E6): quando chove no jogo, a umidade das células com planta sobe (até um teto que depende do solo: argila segura mais água que areia) e a chuva LAVA os nutrientes soltos (N, K e Ca acima do solo base, ou seja, o que a decomposição devolveu; o fósforo e a matéria orgânica não são lavados; o que o solo tem de origem não é tocado). A areia perde muito, a argila e a canga pouco (traço `perdaPorChuva` da E3). Lê o clima do jogo por `window.climaV375()` (1 linha adicionada ao módulo principal, junto às variáveis de clima), com a mesma fórmula do crossfade do clima do jogo. Age só no mundo ativo e só em mundo cuja configuração tem chuva (E2). Usa a grade da E6a (`ECOLOGIA_NUTRIENTES_V1`) e o gancho `aoDia` da E5: sem timer, sem rAF, sem malhas, sem save. A chuva é tratada como global no mundo ativo (a caixa de gotas ao redor do jogador é só visual). NÃO faz encharcamento/inundação, pisoteio, animais, fogo nem corte. Kill-switch: ?ecologiaChuvaV375=off. Console: ecologiaChuvaV375(), ecologiaChuvaForcarV375(0..1 | null), testarEcologiaChuvaV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_CHUVA_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaChuvaV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && S && C && N && typeof N.listarCelulas === 'function' && typeof C.aoDia === 'function');
  try{ window.ECOLOGIA_CHUVA_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_CHUVA_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const FREQ = { nenhuma:0, rara:0.5, media:1, alta:1.5 };           // multiplica o efeito da chuva (config.agua.chuva da E2)
  const TETO_UMID = { alta:20, media:30, baixa:40 };                 // quanto a chuva consegue somar à umidade, por perdaPorChuva do solo
  const K_UMID = 0.5;                                                // por dia de chuva cheia: fração do que falta até o teto
  const LAVAGEM = { alta:0.25, media:0.12, baixa:0.05 };             // fração/dia de chuva cheia dos nutrientes soltos que vai embora
  const SOLUVEL = { nitrogenio:1, potassio:0.8, calcio:0.5 };       // fósforo e matéria orgânica não são lavados
  const MAX_DIAS = 30;
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  // ---- clima ----
  let climaFn = null, forcada = null, passos = 0, lavadoTotal = 0, umidadeTotal = 0;
  function intensidadeDe(c){   // pura: mesma fórmula do crossfade do jogo (anterior some, alvo cresce)
    if(!c || typeof c !== 'object') return 0; const t = clamp(c.progresso, 0, 1, 1);
    return Math.max(0, Math.min(1, (c.anterior === 'chuva' ? 1 - t : 0) + (c.alvo === 'chuva' ? t : 0)));
  }
  function fonteClima(){ if(climaFn) return climaFn; return typeof window.climaV375 === 'function' ? window.climaV375 : null; }
  function intensidade(){ if(forcada !== null) return forcada; const f = fonteClima(); if(!f) return 0; return intensidadeDe(_g(f, null)); }
  const perdaCache = {};
  function perdaDe(solo){ if(perdaCache[solo] === undefined){ const s = _g(function(){ return S.solo(solo); }, null); perdaCache[solo] = (s && TETO_UMID[s.perdaPorChuva]) ? s.perdaPorChuva : 'media'; } return perdaCache[solo]; }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  // ---- um passo de chuva em um mundo (intensidade i, d dias) ----
  function passoChuva(m, d, i){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    const cfg = _g(function(){ return E.config(m); }, null); if(!cfg) return { ok:false, motivo:'mundo_desconhecido' };
    const fr = FREQ[cfg.agua && cfg.agua.chuva] || 0; if(fr <= 0) return { ok:false, motivo:'mundo_sem_chuva' };
    d = clamp(d, 0, MAX_DIAS, 0); i = clamp(i, 0, 1, 0); if(d <= 0 || i <= 0) return { ok:true, parado:true, celulas:0, lavado:0, umidade:0 };
    const e = N.extensao(m), tam = e / N.grade, pontos = new Map();   // células com estado + células onde há planta
    N.listarCelulas(m).forEach(function(c){ pontos.set(Math.round(c.x * 10) + ',' + Math.round(c.z * 10), { x:c.x, z:c.z, d:c.deltas }); });
    C.listar(m).forEach(function(p){
      const ix = Math.floor((p.x + e / 2) / tam), iz = Math.floor((p.z + e / 2) / tam); if(ix < 0 || iz < 0 || ix >= N.grade || iz >= N.grade) return;
      const x = -e / 2 + (ix + 0.5) * tam, z = -e / 2 + (iz + 0.5) * tam, k = Math.round(x * 10) + ',' + Math.round(z * 10); if(!pontos.has(k)) pontos.set(k, { x:x, z:z, d:null });
    });
    let lavado = 0, umid = 0, n = 0;
    pontos.forEach(function(p){
      const b = N.base(m, p.x, p.z); if(!b) return; const perda = perdaDe(b.solo), dl = p.d || {}; n++;
      const teto = TETO_UMID[perda], ganho = Math.max(0, teto - (dl.umidade || 0)) * (1 - Math.exp(-K_UMID * i * fr * d));
      const alt = {};
      if(ganho > 0) alt.umidade = ganho;
      Object.keys(SOLUVEL).forEach(function(k){ const v = dl[k] || 0; if(v > 0){ const perdeu = v * (1 - Math.exp(-LAVAGEM[perda] * SOLUVEL[k] * i * fr * d)); if(perdeu > 0) alt[k] = -perdeu; } });
      if(!Object.keys(alt).length) return;
      const r = N.alterar(m, p.x, p.z, alt); if(!r) return;
      if(r.umidade > 0) umid += r.umidade; Object.keys(SOLUVEL).forEach(function(k){ if(r[k] < 0) lavado += -r[k]; });
    });
    lavadoTotal += lavado; umidadeTotal += umid; passos++;
    return { ok:true, celulas:n, lavado:arred(lavado), umidade:arred(umid), intensidade:i };
  }
  const desassinar = C.aoDia(function(m, d){ const i = intensidade(); if(i > 0) passoChuva(m, d, i); });
  const API = {
    versao:VERSAO, intensidade:intensidade, intensidadeDe:intensidadeDe, passoChuva:passoChuva,
    parametros:function(){ return JSON.parse(JSON.stringify({ FREQ:FREQ, TETO_UMID:TETO_UMID, K_UMID:K_UMID, LAVAGEM:LAVAGEM, SOLUVEL:SOLUVEL })); },
    forcar:function(v){ forcada = (v === null || v === undefined) ? null : clamp(v, 0, 1, 0); return forcada; },
    diagnostico:function(){ return { versao:VERSAO, ativa:ligada(), fonteClima:climaFn ? 'teste' : (typeof window.climaV375 === 'function' ? 'jogo' : 'indisponivel'), forcada:forcada, intensidade:intensidade(), passos:passos, lavadoTotal:arred(lavadoTotal), umidadeSomada:arred(umidadeTotal), ganchoOk:typeof desassinar === 'function' }; },
    _clima:function(fn){ const a = climaFn; climaFn = typeof fn === 'function' ? fn : null; return a; }
  };
  window.ECOLOGIA_CHUVA_V1 = Object.freeze(API);
  window.ecologiaChuvaV375 = function(){ return API.diagnostico(); };
  window.ecologiaChuvaForcarV375 = function(v){ return API.forcar(v); };
  // ---- suíte (Node/navegador): solo base fixo, clima injetado, aleatório fixo; restaura tudo no fim ----
  window.testarEcologiaChuvaV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const V = window.ECOLOGIA_VEGETACAO_V1;
    const BASE = function(solo, umid, n){ return function(){ return { solo:solo || 'aluviao-varzea', indicadores:{ umidade:umid === undefined ? 50 : umid, materiaOrganica:40, nitrogenio:n === undefined ? 60 : n, fosforo:50, calcio:50, potassio:50, salinidade:0, compactacao:30 } }; }; };
    const BASEPOS = function(){ return function(m, x){ return BASE(x > 25 ? 'argila-planicie' : 'areia-quartzosa')(); }; };
    const antBase = N._base(BASE()), antClima = API._clima(null), antForc = forcada, antR = C._rng(function(){ return 0.99; }), antA = C._ativoDe(function(){ return true; }), antV = V._ativoDe(function(){ return true; }), antVel = C.definirVelocidade(1);
    const snap = N.listarCelulas('hub').concat(N.listarCelulas('refugio')).length;
    function limpa(){ C.limpar('hub'); V.limpar('hub'); C.limpar('refugio'); V.limpar('refugio'); N.limpar('hub'); N.limpar('refugio'); C.tomarEventos(); forcada = null; }
    function ind(x, z, k, m){ return N.indicadoresEm(m || 'hub', x, z).indicadores[k]; }
    try{
      limpa();
      t('API congelada, versão 1.0, gancho ligado', function(){ return Object.isFrozen(window.ECOLOGIA_CHUVA_V1) && API.versao === '1.0' && API.diagnostico().ganchoOk; });
      t('intensidade pelo crossfade do jogo: sol→chuva, chuva→sol, sol, neve, inválidos', function(){ return API.intensidadeDe({ anterior:'sol', alvo:'chuva', progresso:0.5 }) === 0.5 && API.intensidadeDe({ anterior:'chuva', alvo:'sol', progresso:0.25 }) === 0.75 && API.intensidadeDe({ anterior:'sol', alvo:'sol', progresso:1 }) === 0 && API.intensidadeDe({ anterior:'neve', alvo:'neve', progresso:1 }) === 0 && API.intensidadeDe(null) === 0 && API.intensidadeDe({ alvo:'chuva', progresso:7 }) === 1 && API.intensidadeDe({ alvo:'chuva', progresso:'x' }) === 1 && API.intensidadeDe({ anterior:'chuva', alvo:'chuva', progresso:0.3 }) === 1; });
      t('sem fonte de clima a intensidade é 0 (e o diagnóstico diz o motivo)', function(){ const d = API.diagnostico(); return API.intensidade() === 0 && (d.fonteClima === 'indisponivel' || d.fonteClima === 'jogo'); });
      t('fonte de clima que lança erro → intensidade 0, sem exceção', function(){ API._clima(function(){ throw new Error('x'); }); const v = API.intensidade(); API._clima(null); return v === 0; });
      t('clima injetado vira intensidade; forçar tem prioridade, clampa e null volta ao clima', function(){ API._clima(function(){ return { anterior:'sol', alvo:'chuva', progresso:1 }; }); const a = API.intensidade(); API.forcar(0.4); const b = API.intensidade(); API.forcar(9); const c = API.intensidade(); API.forcar('lixo'); const d = API.intensidade(); API.forcar(null); const e = API.intensidade(); API._clima(null); return a === 1 && b === 0.4 && c === 1 && d === 0 && e === 1; });
      limpa();
      t('chuva sobe a umidade das células com planta e respeita o teto do solo', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); const r = API.passoChuva('hub', 5, 1); const u = ind(0, 0, 'umidade'); return r.ok && r.umidade > 5 && u > 50 && u <= 50 + 30 + 0.001; });
      limpa();
      t('areia retém menos água que argila (teto por solo)', function(){ N._base(BASEPOS()); C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); C.semear('hub', 'capim-verde', 50, 50, { estagio:'adulta' }); API.passoChuva('hub', 30, 1); const a = N.celula('hub', 0, 0).umidade, b = N.celula('hub', 50, 50).umidade; N._base(BASE()); return a > 18 && a <= 20.01 && b > 38 && b <= 40.01; });
      limpa();
      t('umidade final nunca passa de 100', function(){ N._base(BASE('aluviao-varzea', 95)); C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); API.passoChuva('hub', 30, 1); const u = ind(0, 0, 'umidade'); N._base(BASE()); return u <= 100 && u >= 95; });
      limpa();
      t('intensidade 0, dt 0 ou inválido: nada muda', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); const a = API.passoChuva('hub', 5, 0), b = API.passoChuva('hub', 0, 1), c = API.passoChuva('hub', NaN, 1), d = API.passoChuva('hub', 5, -1); return a.ok && b.ok && c.ok && d.ok && N.celula('hub', 0, 0) === null; });
      limpa();
      t('lavagem: nutriente solto (delta > 0) diminui; consumido (delta < 0), fósforo e matéria orgânica não', function(){ N.alterar('hub', 0, 0, { nitrogenio:10, potassio:10, calcio:10, fosforo:10, materiaOrganica:10 }); N.alterar('hub', 50, 50, { nitrogenio:-10 }); API.passoChuva('hub', 5, 1); const a = N.celula('hub', 0, 0), b = N.celula('hub', 50, 50); return a.nitrogenio < 10 && a.potassio < 10 && a.calcio < 10 && a.fosforo === 10 && a.materiaOrganica === 10 && b.nitrogenio === -10; });
      limpa();
      t('areia lava mais que argila; N mais que K e Ca', function(){ N._base(BASEPOS()); N.alterar('hub', 0, 0, { nitrogenio:10, potassio:10, calcio:10 }); N.alterar('hub', 50, 50, { nitrogenio:10 }); API.passoChuva('hub', 3, 1); const a = N.celula('hub', 0, 0), b = N.celula('hub', 50, 50); N._base(BASE()); return a.nitrogenio < b.nitrogenio && a.nitrogenio < a.potassio && a.potassio < a.calcio; });
      limpa();
      t('lavagem proporcional à intensidade (chuva fraca lava menos)', function(){ N.alterar('hub', 0, 0, { nitrogenio:10 }); N.alterar('hub', 50, 50, { nitrogenio:10 }); API.passoChuva('hub', 2, 1); const forte = N.celula('hub', 0, 0).nitrogenio; limpa(); N.alterar('hub', 0, 0, { nitrogenio:10 }); API.passoChuva('hub', 2, 0.2); const fraca = N.celula('hub', 0, 0).nitrogenio; return forte < fraca && fraca < 10; });
      limpa();
      t('mundo sem chuva na configuração e mundo desconhecido: recusa sem efeito', function(){ const a = API.passoChuva('caverna', 5, 1), b = API.passoChuva('xyz', 5, 1); return a.ok === false && a.motivo === 'mundo_sem_chuva' && b.ok === false && b.motivo === 'mundo_desconhecido'; });
      limpa();
      t('mundos separados: chuva no Refúgio não mexe no Hub', function(){ N.alterar('hub', 0, 0, { nitrogenio:10 }); N.alterar('refugio', 0, 0, { nitrogenio:10 }); API.passoChuva('refugio', 5, 1); return N.celula('hub', 0, 0).nitrogenio === 10 && N.celula('refugio', 0, 0).nitrogenio < 10; });
      limpa();
      t('integração: dia simulado com chuva forçada → umidade sobe e solto é lavado; sem chuva não', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); N.alterar('hub', 0, 0, { nitrogenio:10 }); API.forcar(0); C.avancar('hub', 1); const a = N.celula('hub', 0, 0); const sem = a.umidade === 0; API.forcar(0.8); C.avancar('hub', 2); const b = N.celula('hub', 0, 0); return sem && b.umidade > 5 && b.nitrogenio < a.nitrogenio; });
      limpa();
      t('mundo inativo: a chuva não age', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); N.alterar('hub', 0, 0, { nitrogenio:10 }); API.forcar(1); C._ativoDe(function(){ return false; }); const r = C.avancar('hub', 5); C._ativoDe(function(){ return true; }); return r.ok === false && N.celula('hub', 0, 0).nitrogenio === 10; });
      limpa();
      t('depois da chuva a umidade seca devagar (relaxação da E6a)', function(){ N.alterar('hub', 0, 0, { umidade:20 }); N.passoDia ? 0 : 0; const a = N.celula('hub', 0, 0).umidade; N._passoDia('hub', 3, []); const b = N.celula('hub', 0, 0).umidade; return a === 20 && b < a && b > 5; });
      limpa();
      t('realimentação: planta exigente em água passa de limitada a plena com a chuva', function(){ N._base(BASE('aluviao-varzea', 40)); const a = C.avaliar('arvore-da-varzea', 'hub', 0, 0); N.alterar('hub', 0, 0, { umidade:20 }); const b = C.avaliar('arvore-da-varzea', 'hub', 0, 0); N._base(BASE()); return a.limitante === 'umidade' && a.taxa < 1 && b.taxa > a.taxa; });
      limpa();
      t('300 plantas × 40 dias com chuva: rápido, sem NaN e indicadores em 0–100', function(){
        let n = 0; for(let i = 0; i < 300; i++){ const r = C.semear('hub', i % 7 === 0 ? 'arbusto-nativo' : 'capim-verde', -100 + (i % 20) * 10, -100 + Math.floor(i / 20) * 12, { estagio:['broto','jovem','adulta'][i % 3] }); if(r.ok) n++; }
        API.forcar(0.7); const t0 = Date.now(); C.avancar('hub', 40); const dt = Date.now() - t0; let ok = true;
        for(let i = 0; i < 40; i++){ const r = N.indicadoresEm('hub', -100 + i * 5, -100 + i * 5).indicadores; Object.keys(r).forEach(function(k){ if(!(r[k] >= 0 && r[k] <= 100)) ok = false; }); }
        const d = API.diagnostico(); return n > 200 && dt < 4000 && ok && isFinite(d.lavadoTotal) && isFinite(d.umidadeSomada) && d.passos > 0; });
      limpa();
      t('parâmetros e diagnóstico: cópias, sem lançar', function(){ const p = API.parametros(); p.LAVAGEM.alta = 99; return API.parametros().LAVAGEM.alta === 0.25 && !API.diagnostico().erro; });
      t('teste da E5 e da E6a continuam passando com a chuva ligada', function(){ API.forcar(1); const a = window.testarEcologiaCicloV375(), b = window.testarEcologiaNutrientesV375(); API.forcar(null); return a.ok === true && b.ok === true; });
      limpa();
      t('nenhuma célula sobra depois dos testes', function(){ return N.listarCelulas('hub').length === 0 && N.listarCelulas('refugio').length === 0; });
    } finally {
      limpa(); N._base(antBase); API._clima(antClima); forcada = antForc; C._rng(antR); C._ativoDe(antA); V._ativoDe(antV); C.definirVelocidade(antVel);
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_CHUVA_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
