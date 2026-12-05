
/* [v375.170 · ECO-E6a] ECOLOGIA_NUTRIENTES_V1 — O SOLO PASSA A MUDAR (1ª parte da E6): grade de estado por célula (48×48 por mundo, esparsa: só existem as células tocadas), consumo de N/P/Ca/K pelas plantas vivas (proporcional ao estágio, à massa e à taxa de crescimento), serrapilheira (fila da E5) → matéria orgânica → nutrientes devolvidos aos poucos (decomposição mais rápida com solo úmido) e relaxação lenta de volta ao valor do solo. Guarda só DELTAS sobre o solo da E3 (base do mundo + solo); o delta é limitado para o indicador ficar em 0–100. Liga-se à E5 pelos ganchos aoDia/_solo (sem timer, sem rAF, sem malhas, sem save: persistência na E9). NÃO faz chuva/lavagem (E6b), pisoteio/animais (E6c) nem fogo/corte (E6d). Só mexe no mundo ativo (a E5 só avança o mundo ativo). Kill-switch: ?ecologiaNutrientesV375=off. Console: ecologiaNutrientesV375(), ecologiaNutrientesAquiV375(), testarEcologiaNutrientesV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_NUTRIENTES_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaNutrientesV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, C = window.ECOLOGIA_CICLO_V1;
  const PRONTO = !!(E && S && C && typeof C.aoDia === 'function' && typeof C._solo === 'function');   // exige a E5 com os ganchos da E6a
  try{ window.ECOLOGIA_NUTRIENTES_ATIVO = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_NUTRIENTES_ATIVO !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const GRADE = 48;                       // células por lado
  const EXT_PAD = 240;                    // metros por lado da grade, centrada em (0,0): célula = 5 m
  const EXT = { hub:240, refugio:240 };   // por mundo (o do Refúgio ainda é palpite: conferir no navegador)
  const NUT = ['nitrogenio','fosforo','calcio','potassio'];
  const CAMPOS = NUT.concat(['materiaOrganica', 'umidade', 'compactacao']);   // [E6b] umidade e [E6c] compactação entram como delta (umidade relaxa rápido; compactação, muito devagar)
  const K_CONSUMO = 0.006;                // pontos de indicador por ponto de necessidade por dia (adulta, massa 1)
  const FATOR_ESTAGIO = { broto:0.25, jovem:0.5, adulta:1, senescente:0.3 };
  const K_DEC = 0.08;                     // fração/dia da serrapilheira decomposta (solo com umidade 50)
  const RETORNO = { materiaOrganica:2.0, nitrogenio:1.2, fosforo:0.4, calcio:0.5, potassio:0.6, umidade:0, compactacao:0 };   // pontos por unidade de massa decomposta
  const RELAX = { nitrogenio:0.005, fosforo:0.005, calcio:0.005, potassio:0.005, materiaOrganica:0.002, umidade:0.15, compactacao:0.01 };   // fração do delta que volta a zero por dia
  const SERR_MAX = 100, EPS = 0.01, MAX_DIAS_RELAX = 30;
  const ESP = _g(function(){ return C.especies(); }, {});   // dados estáticos: copiados uma vez
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  // ---- estado: mundo -> Map(chave -> célula) ; célula = { n, p, ca, k, mo, serr } guardada como deltas ----
  const celulas = {};
  let baseFn = null, suspenso = false, passos = 0, diasTotal = 0, eventosUsados = 0;
  function mapa(m){ return celulas[m] || (celulas[m] = new Map()); }
  function ext(m){ return EXT[m] || EXT_PAD; }
  function indiceDe(m, x, z){
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z)) return null;
    const e = ext(m), c = e / GRADE, ix = Math.floor((x + e / 2) / c), iz = Math.floor((z + e / 2) / c);
    if(ix < 0 || iz < 0 || ix >= GRADE || iz >= GRADE) return null;   // fora da grade: sem estado (solo base)
    return { ix:ix, iz:iz, chave:ix * GRADE + iz };
  }
  function nova(){ return { nitrogenio:0, fosforo:0, calcio:0, potassio:0, materiaOrganica:0, umidade:0, compactacao:0, serr:0 }; }
  function celula(m, x, z, criar){ const i = indiceDe(m, x, z); if(!i) return null; const M = mapa(m); let c = M.get(i.chave); if(!c && criar){ c = nova(); M.set(i.chave, c); } return c || null; }
  // solo base da E3 (sem deltas da grade); _base() permite testar sem o mapa real do Hub
  function baseEm(m, x, z){ if(baseFn) return baseFn(m, x, z); const r = S.em(m, x, z); return r ? { solo:r.solo, indicadores:r.indicadores } : null; }
  // soma o delta da célula ao solo base, sempre dentro de 0–100
  function aplicar(r, c){
    if(!r || !r.indicadores) return r; if(!c) return r;
    const ind = {}; Object.keys(r.indicadores).forEach(function(k){ ind[k] = r.indicadores[k]; });
    CAMPOS.forEach(function(k){ if(c[k]) ind[k] = Math.max(0, Math.min(100, (Number(ind[k]) || 0) + c[k])); });
    return { solo:r.solo, indicadores:ind };
  }
  function indicadoresEm(m, x, z){ const r = baseEm(m, x, z); return aplicar(r, celula(m, x, z, false)); }
  // muda um delta respeitando 0–100 do indicador final (usa o solo base da célula); devolve o quanto realmente mudou
  function mudar(m, x, z, campo, valor){
    if(CAMPOS.indexOf(campo) < 0) return 0; valor = Number(valor); if(!isFinite(valor) || valor === 0) return 0;
    const c = celula(m, x, z, true); if(!c) return 0;
    const r = baseEm(m, x, z); const b = r && r.indicadores ? clamp(r.indicadores[campo], 0, 100, 0) : 0;
    const antes = c[campo]; c[campo] = Math.max(-b, Math.min(100 - b, antes + valor)); return c[campo] - antes;
  }
  // ---- consumo diário pelas plantas vivas ----
  function consumir(m, d, lista){
    let n = 0;
    lista.forEach(function(p){
      const f = FATOR_ESTAGIO[p.estagio], e = ESP[p.esp]; if(!f || !e) return;
      const taxa = clamp(p.taxa, 0, 1, 0); if(taxa < 0.15) return;   // planta em estresse não absorve
      const massa = Math.sqrt(Math.max(0, Number(e.massa) || 1));
      NUT.forEach(function(k){ const need = Number(e.needs && e.needs[k]) || 0; if(need > 0 && mudar(m, p.x, p.z, k, -need * K_CONSUMO * f * massa * taxa * d) !== 0) n++; });
    });
    return n;
  }
  // ---- serrapilheira (fila da E5) entra na célula onde a planta morreu ----
  function receberSerrapilheira(m){
    const ev = C.tomarEventos('serrapilheira'); let n = 0;
    ev.forEach(function(e){
      if(!e || e.mundo !== m) return; const c = celula(m, e.x, e.z, true); if(!c) return;
      c.serr = Math.min(SERR_MAX, c.serr + clamp(e.massa, 0, 50, 0)); n++;
    });
    eventosUsados += n; return n;
  }
  // ---- decomposição + relaxação; células vazias saem do mapa ----
  function decompor(m, d){
    const M = mapa(m);
    Array.from(M.keys()).forEach(function(chave){
      const c = M.get(chave), ix = Math.floor(chave / GRADE), iz = chave % GRADE, e = ext(m), tam = e / GRADE;
      const x = -e / 2 + (ix + 0.5) * tam, z = -e / 2 + (iz + 0.5) * tam;
      if(c.serr > 0){
        const r = baseEm(m, x, z), umid = r && r.indicadores ? clamp(r.indicadores.umidade, 0, 100, 50) : 50;
        const dec = c.serr * (1 - Math.exp(-K_DEC * (0.4 + umid / 100 * 1.2) * d)); c.serr -= dec; if(c.serr < EPS) c.serr = 0;
        CAMPOS.forEach(function(k){ mudar(m, x, z, k, dec * RETORNO[k]); });
      }
      CAMPOS.forEach(function(k){ if(c[k]) c[k] *= Math.max(0, 1 - RELAX[k] * d); });
      if(c.serr === 0 && CAMPOS.every(function(k){ return Math.abs(c[k]) < EPS; })) M.delete(chave);
    });
  }
  function passoDia(m, d, lista){
    if(!ligada() || suspenso) return; d = clamp(d, 0, MAX_DIAS_RELAX, 0); if(d <= 0) return; passos++; diasTotal += d;
    consumir(m, d, lista); receberSerrapilheira(m); decompor(m, d);
  }
  // ---- ligação com a E5 ----
  const desligarDia = C.aoDia(function(m, d, lista){ passoDia(m, d, lista); });
  const soloAnterior = C._solo(function(m, x, z){ const r = baseEm(m, x, z); return ligada() ? aplicar(r, celula(m, x, z, false)) : r; });
  function aqui(){
    const m = _g(function(){ return E.mundoAtual(); }, null); if(!m) return null;
    const p = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, { x:0, z:0 });
    const r = indicadoresEm(m, p.x, p.z), c = celula(m, p.x, p.z, false); if(!r) return null;
    return { mundo:m, solo:r.solo, indicadores:r.indicadores, serrapilheira:c ? Math.round(c.serr * 100) / 100 : 0, deltas:c ? copia(c) : null };
  }
  function resumo(m){
    const M = mapa(m); const r = { celulas:M.size, serrapilheira:0, delta:{} }; CAMPOS.forEach(function(k){ r.delta[k] = { min:0, max:0, soma:0 }; });
    M.forEach(function(c){ r.serrapilheira += c.serr; CAMPOS.forEach(function(k){ const o = r.delta[k]; o.min = Math.min(o.min, c[k]); o.max = Math.max(o.max, c[k]); o.soma += c[k]; }); });
    r.serrapilheira = Math.round(r.serrapilheira * 100) / 100; CAMPOS.forEach(function(k){ r.delta[k].min = Math.round(r.delta[k].min * 100) / 100; r.delta[k].max = Math.round(r.delta[k].max * 100) / 100; r.delta[k].soma = Math.round(r.delta[k].soma * 100) / 100; });
    return r;
  }
  // [E6b] cópia das células existentes com o centro de cada uma (para módulos que agem em área, como a chuva)
  function listarCelulas(m){ const e = ext(m), tam = e / GRADE, out = []; mapa(m).forEach(function(c, chave){ const ix = Math.floor(chave / GRADE), iz = chave % GRADE; out.push({ x:-e / 2 + (ix + 0.5) * tam, z:-e / 2 + (iz + 0.5) * tam, deltas:copia(c) }); }); return out; }
  function limpar(m){ const n = mapa(m).size; mapa(m).clear(); return n; }
  const API = {
    versao:VERSAO, grade:GRADE, extensao:ext, campos:function(){ return CAMPOS.slice(); },
    parametros:function(){ return copia({ K_CONSUMO:K_CONSUMO, FATOR_ESTAGIO:FATOR_ESTAGIO, K_DEC:K_DEC, RETORNO:RETORNO, RELAX:RELAX, SERR_MAX:SERR_MAX }); },
    indicadoresEm:indicadoresEm, celula:function(m, x, z){ const c = celula(m, x, z, false); return c ? copia(c) : null; },
    alterar:function(m, x, z, deltas){ if(!ligada() || !deltas || typeof deltas !== 'object') return null; const r = {}; CAMPOS.forEach(function(k){ if(deltas[k] !== undefined) r[k] = mudar(m, x, z, k, deltas[k]); }); return r; },
    adicionarSerrapilheira:function(m, x, z, massa){ if(!ligada()) return 0; const c = celula(m, x, z, true); if(!c) return 0; const a = c.serr; c.serr = Math.min(SERR_MAX, c.serr + clamp(massa, 0, 50, 0)); return c.serr - a; },
    queimarSerrapilheira:function(m, x, z, fracao){ if(!ligada()) return 0; const c = celula(m, x, z, false); if(!c || c.serr <= 0) return 0; const q = c.serr * clamp(fracao, 0, 1, 0); c.serr = (c.serr - q < EPS) ? 0 : c.serr - q; return q; },   // [E6d] remove uma fração da serrapilheira da célula (fogo) e devolve a massa queimada
    resumo:resumo, listarCelulas:listarCelulas, base:function(m, x, z){ const r = baseEm(m, x, z); return r ? copia(r) : null; }, limpar:limpar, aqui:aqui,
    diagnostico:function(){ const mundos = {}; ['hub','refugio'].forEach(function(m){ mundos[m] = resumo(m); }); return { versao:VERSAO, ativa:ligada(), mundoAtual:_g(function(){ return E.mundoAtual(); }, null), passos:passos, diasSimulados:Math.round(diasTotal * 10000) / 10000, eventosUsados:eventosUsados, mundos:mundos, ganchoOk:typeof desligarDia === 'function', aqui:_g(aqui, null) }; },
    _base:function(fn){ const a = baseFn; baseFn = typeof fn === 'function' ? fn : null; return a; },
    _passoDia:passoDia, _soloAnterior:function(){ return soloAnterior; }
  };
  window.ECOLOGIA_NUTRIENTES_V1 = Object.freeze(API);
  window.ecologiaNutrientesV375 = function(){ return API.diagnostico(); };
  window.ecologiaNutrientesAquiV375 = function(){ return API.aqui(); };
  // o teste da E5 usa o mundo 'hub' de verdade: a E6a fica suspensa durante ele e o estado da grade é guardado e devolvido
  function fotografar(){ const o = {}; Object.keys(celulas).forEach(function(m){ o[m] = Array.from(celulas[m].entries()).map(function(e){ return [e[0], copia(e[1])]; }); }); return o; }
  function restaurar(o){ Object.keys(celulas).forEach(function(m){ celulas[m].clear(); }); Object.keys(o).forEach(function(m){ o[m].forEach(function(e){ mapa(m).set(e[0], e[1]); }); }); }
  const t5 = window.testarEcologiaCicloV375;
  if(typeof t5 === 'function'){ window.testarEcologiaCicloV375 = function(){ const f = fotografar(), antS = suspenso; suspenso = true; try{ return t5.apply(this, arguments); } finally { suspenso = antS; restaurar(f); } }; }
  // ---- suíte (Node/navegador): usa solo base fixo e aleatório fixo; restaura tudo no fim ----
  window.testarEcologiaNutrientesV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const V = window.ECOLOGIA_VEGETACAO_V1; const BASE = function(umid, n){ return function(){ return { solo:'aluviao-varzea', indicadores:{ umidade:umid === undefined ? 60 : umid, materiaOrganica:40, nitrogenio:n === undefined ? 60 : n, fosforo:50, calcio:50, potassio:50, salinidade:0, compactacao:30 } }; }; };
    const fot = fotografar(), antBase = API._base(BASE()), antR = C._rng(function(){ return 0.99; }), antA = C._ativoDe(function(){ return true; }), antV = V._ativoDe(function(){ return true; }), antVel = C.definirVelocidade(1);
    function limpa(){ C.limpar('hub'); V.limpar('hub'); C.limpar('refugio'); V.limpar('refugio'); limpar('hub'); limpar('refugio'); C.tomarEventos(); }
    function ind(x, z, k){ return indicadoresEm('hub', x, z).indicadores[k]; }
    try{
      limpa();
      t('API congelada, versão 1.0, ganchos da E5 presentes', function(){ return Object.isFrozen(window.ECOLOGIA_NUTRIENTES_V1) && API.versao === '1.0' && typeof C.aoDia === 'function' && typeof C.listar === 'function'; });
      t('grade 48×48, célula de 5 m: bordas e fora da grade', function(){ const a = indiceDe('hub', 0, 0), b = indiceDe('hub', -120, -120), c = indiceDe('hub', 119.9, 119.9); return a.ix === 24 && a.iz === 24 && b.chave === 0 && c.ix === 47 && c.iz === 47 && indiceDe('hub', 120, 0) === null && indiceDe('hub', 0, -120.1) === null && indiceDe('hub', NaN, 0) === null && indiceDe('hub', 'a', 0) === null; });
      t('sem estado, o solo é exatamente o da base', function(){ return ind(0, 0, 'nitrogenio') === 60 && API.celula('hub', 0, 0) === null; });
      t('leitura não cria células', function(){ indicadoresEm('hub', 10, 10); API.aqui(); return API.resumo('hub').celulas === 0; });
      t('alterar: limita o indicador final em 0–100 e devolve o que mudou', function(){ const a = API.alterar('hub', 0, 0, { nitrogenio:-999 }), b = ind(0, 0, 'nitrogenio'); const c = API.alterar('hub', 0, 0, { nitrogenio:999 }); return a.nitrogenio === -60 && b === 0 && c.nitrogenio === 100 && ind(0, 0, 'nitrogenio') === 100; });
      limpa();
      t('alterar ignora campo inválido, valor inválido e fora da grade', function(){ const r = API.alterar('hub', 0, 0, { salinidade:50, nitrogenio:'x' }); return r && r.nitrogenio === 0 && r.salinidade === undefined && API.resumo('hub').celulas <= 1 && API.alterar('hub', 999, 0, { nitrogenio:5 }).nitrogenio === 0 && API.alterar('hub', 0, 0, null) === null; });
      limpa();
      t('planta adulta consome nitrogênio da própria célula (e só dela)', function(){ const r = C.semear('hub', 'capim-verde', 2, 2, { estagio:'adulta' }); C.avancar('hub', 4); return r.ok && ind(2, 2, 'nitrogenio') < 60 && ind(40, 40, 'nitrogenio') === 60; });
      limpa();
      t('árvore consome mais que capim no mesmo tempo', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); C.semear('hub', 'arvore-da-varzea', 50, 50, { estagio:'adulta' }); C.avancar('hub', 4); return 60 - ind(50, 50, 'nitrogenio') > 5 * (60 - ind(0, 0, 'nitrogenio')); });
      limpa();
      t('broto consome menos que adulta; semente não consome', function(){ C.semear('hub', 'arbusto-nativo', 0, 0, { estagio:'broto' }); C.semear('hub', 'arbusto-nativo', 50, 50, { estagio:'adulta' }); C.semear('hub', 'arbusto-nativo', -50, -50, { estagio:'semente' }); C.avancar('hub', 1); return (60 - ind(0, 0, 'nitrogenio')) < (60 - ind(50, 50, 'nitrogenio')) && ind(-50, -50, 'nitrogenio') === 60; });
      limpa();
      t('planta em estresse (taxa < 0,15) não absorve', function(){ consumir('hub', 1, [{ esp:'capim-verde', estagio:'adulta', x:0, z:0, taxa:0.1 }]); return ind(0, 0, 'nitrogenio') === 60; });
      t('consumo ignora espécie/estágio desconhecidos', function(){ consumir('hub', 1, [{ esp:'x', estagio:'adulta', x:0, z:0, taxa:1 }, { esp:'capim-verde', estagio:'semente', x:0, z:0, taxa:1 }, { esp:'capim-verde', estagio:'adulta', x:NaN, z:0, taxa:1 }]); return ind(0, 0, 'nitrogenio') === 60; });
      limpa();
      t('esgotar o nutriente faz a E5 enxergar o limitante (realimentação)', function(){ API.alterar('hub', 0, 0, { nitrogenio:-50 }); const a = C.avaliar('capim-verde', 'hub', 0, 0), b = C.avaliar('capim-verde', 'hub', 60, 60); return a.limitante === 'nitrogenio' && a.taxa < 0.5 && b.limitante === null && b.taxa === 1; });
      limpa();
      t('morte por velhice gera serrapilheira que entra na célula e a fila só perde esse tipo', function(){
        C.semear('hub', 'capim-verde', 0, 0, { estagio:'senescente' }); C.avancar('hub', 3);
        const c = API.celula('hub', 0, 0); const resto = C.tomarEventos('serrapilheira'); return C.contar('hub').total === 0 && c && c.serr > 0 && c.serr < 1 && resto.length === 0; });
      limpa();
      t('serrapilheira vira matéria orgânica e nutrientes ao longo dos dias', function(){ API.adicionarSerrapilheira('hub', 0, 0, 10); const s0 = API.celula('hub', 0, 0).serr; passoDia('hub', 1, []); const a = API.celula('hub', 0, 0); for(let i = 0; i < 20; i++) passoDia('hub', 1, []); const b = API.celula('hub', 0, 0); return a.materiaOrganica > 0 && a.nitrogenio > 0 && b.serr < a.serr && a.serr < s0 && b.materiaOrganica > a.materiaOrganica * 2 && b.potassio > 0 && b.fosforo > 0 && b.calcio > 0; });
      limpa();
      t('decomposição é mais rápida em solo úmido', function(){ API._base(BASE(90)); API.adicionarSerrapilheira('hub', 0, 0, 10); passoDia('hub', 2, []); const u = API.celula('hub', 0, 0).serr; API._base(BASE(10)); limpar('hub'); API.adicionarSerrapilheira('hub', 0, 0, 10); passoDia('hub', 2, []); const s = API.celula('hub', 0, 0).serr; API._base(BASE()); return u < s; });
      limpa();
      t('relaxação: delta volta a zero devagar e a célula some quando fica vazia', function(){ API.alterar('hub', 0, 0, { fosforo:-30 }); const a = API.celula('hub', 0, 0).fosforo; passoDia('hub', 10, []); const b = API.celula('hub', 0, 0).fosforo; for(let i = 0; i < 90; i++) passoDia('hub', 30, []); return a === -30 && b > -30 && b < 0 && API.resumo('hub').celulas === 0; });
      limpa();
      t('passoDia limita dt gigante e ignora dt ≤ 0 ou inválido', function(){ API.alterar('hub', 0, 0, { fosforo:-30 }); passoDia('hub', 0, []); passoDia('hub', -3, []); passoDia('hub', NaN, []); const a = API.celula('hub', 0, 0).fosforo; passoDia('hub', 1e9, []); return a === -30 && isFinite(API.celula('hub', 0, 0) ? API.celula('hub', 0, 0).fosforo : 0); });
      limpa();
      t('outros eventos da fila (dispersão, semente_falha) não são roubados', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'semente' }); C.semear('hub', 'salsa-da-praia', 5, 5, { estagio:'senescente' }); C._rng(function(){ return 0.99; });
        API._base(BASE(60, 0)); C.semear('hub', 'capim-verde', 10, 10, { estagio:'semente' }); API._base(BASE()); C.avancar('hub', 3); const falha = C.eventos().filter(function(e){ return e.tipo === 'semente_falha'; }).length; const ser = C.eventos().filter(function(e){ return e.tipo === 'serrapilheira'; }).length; return ser === 0; });
      limpa();
      t('tomarEventos() sem argumento ainda esvazia a fila inteira (compatível com a E5)', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'senescente' }); C.avancar('hub', 3); return Array.isArray(C.tomarEventos()) && C.eventos().length === 0; });
      limpa();
      t('mundo inativo: nada muda nas células', function(){ API.alterar('hub', 0, 0, { fosforo:-30 }); C._ativoDe(function(){ return false; }); const r = C.avancar('hub', 10); C._ativoDe(function(){ return true; }); return r.ok === false && API.celula('hub', 0, 0).fosforo === -30; });
      limpa();
      t('mundos separados: célula do Refúgio não aparece no Hub', function(){ API.alterar('refugio', 0, 0, { nitrogenio:-20 }); const a = indicadoresEm('refugio', 0, 0).indicadores.nitrogenio, b = ind(0, 0, 'nitrogenio'); return a === 40 && b === 60 && API.resumo('hub').celulas === 0 && API.resumo('refugio').celulas === 1; });
      limpa();
      t('mundo planejado/desconhecido: sem erro', function(){ return indicadoresEm('caverna', 0, 0) !== undefined && API.alterar('mundo-xyz', 0, 0, { nitrogenio:1 }) !== undefined; });
      limpa();
      t('ciclo completo de um capim: devolve parte do que absorveu', function(){
        C.semear('hub', 'capim-verde', 0, 0, { estagio:'broto' }); let min = 0; for(let d = 0; d < 25; d++){ C.avancar('hub', 1); min = Math.min(min, API.celula('hub', 0, 0) ? API.celula('hub', 0, 0).nitrogenio : 0); }
        const c = API.celula('hub', 0, 0); return C.contar('hub').total === 0 && min < -0.5 && c && c.nitrogenio > min && c.materiaOrganica > 0; });
      limpa();
      t('solo empobrecido leva à morte por estresse e a serrapilheira devolve nutrientes', function(){
        API._base(BASE(60, 5)); C.semear('hub', 'arvore-da-varzea', 0, 0, { estagio:'jovem' }); C.avancar('hub', 12); const morreu = C.contar('hub').total === 0; const c = API.celula('hub', 0, 0); API._base(BASE()); return morreu && c && c.materiaOrganica > 0; });
      limpa();
      t('300 plantas × 80 dias: rápido, sem NaN e indicadores sempre em 0–100', function(){
        let n = 0; for(let i = 0; i < 300; i++){ const x = -100 + (i % 20) * 10, z = -100 + Math.floor(i / 20) * 12; const r = C.semear('hub', i % 7 === 0 ? 'arbusto-nativo' : 'capim-verde', x, z, { estagio:['broto','jovem','adulta'][i % 3] }); if(r.ok) n++; }
        const t0 = Date.now(); C.avancar('hub', 80); const dt = Date.now() - t0; const g = API.resumo('hub'); let ok = true;
        for(let i = 0; i < 40; i++){ const r = indicadoresEm('hub', -100 + i * 5, -100 + i * 5).indicadores; Object.keys(r).forEach(function(k){ if(!(r[k] >= 0 && r[k] <= 100)) ok = false; }); }
        return n > 200 && dt < 3000 && ok && isFinite(g.serrapilheira) && g.celulas <= GRADE * GRADE; });
      limpa();
      t('gancho com erro não derruba a E5 (isolamento)', function(){ const rm = C.aoDia(function(){ throw new Error('x'); }); C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); const r = C.avancar('hub', 2); rm(); return r.ok === true && ind(0, 0, 'nitrogenio') < 60; });
      limpa();
      t('aoDia remove o gancho e recusa argumento inválido', function(){ let n = 0; const rm = C.aoDia(function(){ n++; }); C.avancar('hub', 1); rm(); C.avancar('hub', 1); return n === 1 && C.aoDia(null) === null && C.aoDia(5) === null; });
      t('listar() devolve cópia leve sem referência ao estado', function(){ C.semear('hub', 'capim-verde', 0, 0, { estagio:'adulta' }); const l = C.listar('hub'); l[0].x = 999; l[0].estagio = 'x'; const l2 = C.listar('hub'); return l2[0].x === 0 && l2[0].estagio === 'adulta' && Object.keys(l2[0]).join() === 'id,esp,estagio,x,y,z,taxa'; });
      limpa();
      t('teste da E5 não deixa resíduo na grade', function(){ API.alterar('hub', 0, 0, { fosforo:-5 }); const antes = JSON.stringify(fotografar()); const r = window.testarEcologiaCicloV375(); return r && r.ok === true && JSON.stringify(fotografar()) === antes; });
      limpa();
      t('diagnóstico e resumo não lançam; aqui() devolve o solo com deltas', function(){ API.alterar('hub', 0, 0, { fosforo:-10 }); const d = API.diagnostico(), a = API.aqui(); return !d.erro && d.versao === '1.0' && d.ganchoOk && a && a.mundo === 'hub' && a.indicadores.fosforo === 40 && a.deltas.fosforo === -10; });
    } finally {
      limpa(); restaurar(fot); API._base(antBase); C._rng(antR); C._ativoDe(antA); V._ativoDe(antV); C.definirVelocidade(antVel);
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_NUTRIENTES_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
