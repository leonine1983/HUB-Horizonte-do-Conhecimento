
/* [v375.189 · ECO-E8] ECOLOGIA_REGENERACAO_V1 — REGENERAÇÃO (só lógica, hub e refúgio): (1) SOLO — a cada dia de jogo, o delta de compactação de cada célula da E6a cai um pouco mais (raízes, minhocas, ciclos de umedecer/secar) e os déficits de N/P/Ca/K voltam devagar (intemperismo, deposição, fixação); os excessos (cinzas) NÃO são mexidos aqui (a relaxação e a chuva da E6 cuidam); (2) TOCOS — árvore do Hub que passa de em pé a cortada (lida de `window.fogoV375().arvores`, como a E6d) vira um toco; depois de alguns dias a melhor espécie lenhosa viável do lugar rebrota como broto; se o solo não serve, tenta de novo algumas vezes e desiste; replantio do jogo remove o toco; (3) PIONEIRAS — célula queimada (K e Ca altos, N negativo) recebe, ao acaso, sementes de matinho (a de melhor taxa ali), sem plantar onde já há planta perto. O ritmo de tudo vem do fator `regeneracao` do mundo (E2: 0 = nada se recupera, 1 = padrão, 3 = três vezes mais rápido). Age no gancho diário da E5 (`aoDia`), só no mundo ativo (hub/refúgio); acumula dias e trabalha a cada 0,25 dia; sem timer próprio, sem rAF, sem malhas, sem save (E9). NÃO faz: propagação de fogo, sucessão ecológica entre espécies, erosão. Kill-switch: ?ecologiaRegeneracaoV375=off. Console: ecologiaRegeneracaoV375(), ecologiaRegeneracaoTocoV375(), testarEcologiaRegeneracaoV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_REGENERACAO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaRegeneracaoV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && C && N && typeof C.aoDia === 'function' && typeof C.semear === 'function' && typeof C.avaliar === 'function' && typeof C.listar === 'function' && typeof C.especies === 'function' && typeof N.listarCelulas === 'function' && typeof N.alterar === 'function' && typeof E.config === 'function');
  try{ window.ECOLOGIA_REGENERACAO_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_REGENERACAO_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const MUNDOS = ['hub', 'refugio'];            // onde a E6a guarda estado do solo
  const MUNDOS_TOCOS = ['hub'];                 // onde existem árvores cortáveis (gancho do jogo)
  const NUT = ['nitrogenio', 'fosforo', 'calcio', 'potassio'];
  const K_COMP = 0.02;                          // fração/dia (×fator) do delta de compactação que some, além da relaxação da E6a (0,01)
  const K_NUT = 0.004;                          // fração/dia (×fator) do déficit de N/P/Ca/K que volta, além da relaxação (0,005)
  const ACUM_MIN = 0.25, MAX_DIAS = 30;         // trabalha a cada 0,25 dia acumulado; no máximo 30 dias por vez
  const DIAS_REBROTA = 8, MAX_TENT = 3, DIAS_RETENTA = 2, TAXA_MIN_REBROTA = 0.4, MAX_TOCOS = 200, MAX_ARVORES = 600;
  const FORMAS_TOCO = ['arvore-jovem', 'arbusto'];
  const P_PIONEIRA_DIA = 0.15, TAXA_MIN_PIONEIRA = 0.3, MAX_NOVAS_PASSO = 3, DIST_LIVRE = 1.5, COOLDOWN_DIAS = 5, MAX_COOLDOWN = 500;
  const QUEIMADA = { potassio:2, calcio:1.5 };  // célula queimada: K ≥ 2, Ca ≥ 1.5 e N < 0 (assinatura das cinzas da E6d)
  const EPS = 0.01, MAX_LOG = 30;
  const ESP = _g(function(){ return C.especies(); }, {});
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  let fonteFn = null, fatorFn = null, rngFn = null, suspenso = false;
  let passos = 0, trabalhos = 0, diasTotal = 0, compRec = 0, nutRec = 0, rebrotas = 0, rebrotasFalhas = 0, pioneiras = 0, ignorados = 0, proxV = 1;
  const acum = {};                              // mundo -> dias acumulados desde o último trabalho
  const tocos = new Map();                      // chave -> { mundo, x, z, idade, tent, virtual }
  const arvEstado = new Map();                  // 'origem:id' -> cortada (linha de base)
  const cooldown = new Map();                   // 'mundo:x,z' -> dias restantes sem nova pioneira
  const log = [];
  function registrar(e){ log.push(e); if(log.length > MAX_LOG) log.shift(); }
  function rnd(){ return rngFn ? clamp(rngFn(), 0, 0.999999, 0) : Math.random(); }
  function fonte(){ if(fonteFn) return fonteFn; return typeof window.fogoV375 === 'function' ? window.fogoV375 : null; }
  function fator(m){ if(fatorFn) return clamp(fatorFn(m), 0, 3, 1); const c = _g(function(){ return E.config(m); }, null); return c ? clamp(c.regeneracao, 0, 3, 1) : 1; }
  // melhor espécie viável no ponto, entre as formas pedidas (null = qualquer); devolve { id, taxa } ou null
  function melhorEspecie(m, x, z, formas, taxaMin){
    let melhor = null;
    Object.keys(ESP).forEach(function(id){
      if(formas && formas.indexOf(ESP[id].forma) < 0) return;
      const a = _g(function(){ return C.avaliar(id, m, x, z); }, null); if(!a || !(a.taxa >= taxaMin)) return;
      const mas = Number(ESP[id].massa) || 0; if(!melhor || a.taxa > melhor.taxa + 1e-9 || (Math.abs(a.taxa - melhor.taxa) <= 1e-9 && mas > melhor.massa)) melhor = { id:id, taxa:a.taxa, massa:mas };   // empate de taxa: a maior espécie (árvore antes de arbusto)
    });
    return melhor;
  }
  // ---- (1) solo: compactação e déficits voltam mais rápido ----
  function recuperarSolo(m, dias, reg, celulas){
    if(!ligada() || MUNDOS.indexOf(m) < 0) return { celulas:0, compactacao:0, nutrientes:0 };
    dias = clamp(dias, 0, MAX_DIAS, 0); reg = clamp(reg, 0, 3, 0); if(dias <= 0 || reg <= 0) return { celulas:0, compactacao:0, nutrientes:0 };
    let n = 0, comp = 0, nut = 0;
    (Array.isArray(celulas) ? celulas : _g(function(){ return N.listarCelulas(m); }, [])).forEach(function(c){
      if(!c || !c.deltas) return; const d = c.deltas, al = {}; let tem = false;
      if(d.compactacao > EPS){ const q = d.compactacao * (1 - Math.exp(-K_COMP * reg * dias)); al.compactacao = -q; comp += q; tem = true; }
      NUT.forEach(function(k){ if(d[k] < -EPS){ const q = -d[k] * (1 - Math.exp(-K_NUT * reg * dias)); al[k] = q; nut += q; tem = true; } });
      if(tem){ N.alterar(m, c.x, c.z, al); n++; }
    });
    compRec += comp; nutRec += nut; return { celulas:n, compactacao:arred(comp), nutrientes:arred(nut) };
  }
  // ---- (2) tocos ----
  function novoToco(m, x, z, chave, virtual){
    if(tocos.has(chave)) return false; if(tocos.size >= MAX_TOCOS){ ignorados++; return false; }
    tocos.set(chave, { mundo:m, x:x, z:z, idade:0, tent:0, virtual:!!virtual }); registrar({ tipo:'toco', x:arred(x), z:arred(z) }); return true;
  }
  function detectarCortes(m, arvores){
    if(!Array.isArray(arvores)) return 0; let n = 0;
    arvores.slice(0, MAX_ARVORES).forEach(function(a){
      if(!a || typeof a !== 'object' || (a.origem !== 'pomar' && a.origem !== 'mundo') || !isFinite(Number(a.id))){ ignorados++; return; }
      const k = a.origem + ':' + a.id, antes = arvEstado.get(k), agora = a.cortada === true; arvEstado.set(k, agora);
      if(antes === undefined) return;                                   // 1ª leitura: só linha de base
      if(!antes && agora){ const x = Number(a.x), z = Number(a.z); if(isFinite(x) && isFinite(z)){ if(novoToco(m, x, z, k, false)) n++; } else ignorados++; }
      else if(antes && !agora){ if(tocos.delete(k)) registrar({ tipo:'replantio', origem:a.origem, id:a.id }); }
    });
    return n;
  }
  function envelhecerTocos(m, dias, reg){
    if(reg <= 0) return 0; let n = 0;
    Array.from(tocos.keys()).forEach(function(k){
      const t = tocos.get(k); if(!t || t.mundo !== m) return; t.idade += dias * reg; if(t.idade < DIAS_REBROTA) return;
      const e = melhorEspecie(m, t.x, t.z, FORMAS_TOCO, TAXA_MIN_REBROTA);
      const r = e ? _g(function(){ return C.semear(m, e.id, t.x, t.z, { estagio:'broto' }); }, { ok:false }) : { ok:false };
      if(r && r.ok){ tocos.delete(k); rebrotas++; n++; registrar({ tipo:'rebrota', especie:e.id, x:arred(t.x), z:arred(t.z) }); return; }
      t.tent++; if(t.tent >= MAX_TENT){ tocos.delete(k); rebrotasFalhas++; registrar({ tipo:'toco_desistiu', x:arred(t.x), z:arred(t.z) }); } else t.idade = DIAS_REBROTA - DIAS_RETENTA;
    });
    return n;
  }
  // ---- (3) pioneiras em células queimadas ----
  function semearPioneiras(m, dias, reg, lista, celulas){
    if(reg <= 0) return 0;
    cooldown.forEach(function(v, k){ if(v - dias <= 0) cooldown.delete(k); else cooldown.set(k, v - dias); });
    const p = Math.min(1, P_PIONEIRA_DIA * reg * dias); let n = 0;
    const plantas = Array.isArray(lista) ? lista : _g(function(){ return C.listar(m); }, []);
    const cel = Array.isArray(celulas) ? celulas : _g(function(){ return N.listarCelulas(m); }, []);
    for(let i = 0; i < cel.length && n < MAX_NOVAS_PASSO; i++){
      const c = cel[i], d = c && c.deltas; if(!d) continue;
      if(!(d.potassio >= QUEIMADA.potassio && d.calcio >= QUEIMADA.calcio && d.nitrogenio < 0)) continue;
      const ck = m + ':' + Math.round(c.x) + ',' + Math.round(c.z); if(cooldown.has(ck)) continue;
      if(rnd() >= p) continue;
      const x = c.x + (rnd() - 0.5) * 2, z = c.z + (rnd() - 0.5) * 2;
      if(plantas.some(function(q){ return Math.hypot(q.x - x, q.z - z) < DIST_LIVRE; })) continue;
      const e = melhorEspecie(m, x, z, ['matinho'], TAXA_MIN_PIONEIRA); if(!e) continue;
      const r = _g(function(){ return C.semear(m, e.id, x, z, { estagio:'semente' }); }, { ok:false });
      if(r && r.ok){ n++; pioneiras++; plantas.push({ x:x, z:z }); if(cooldown.size < MAX_COOLDOWN) cooldown.set(ck, COOLDOWN_DIAS); registrar({ tipo:'pioneira', especie:e.id, x:arred(x), z:arred(z) }); }
    }
    return n;
  }
  // ---- gancho diário da E5 (d = dias de jogo desta chamada) ----
  function aoDia(m, d, lista){
    if(!ligada() || suspenso || MUNDOS.indexOf(m) < 0) return null; d = clamp(d, 0, MAX_DIAS, 0); if(d <= 0) return null; passos++;
    const reg = fator(m);
    if(MUNDOS_TOCOS.indexOf(m) >= 0){
      const f = fonte(), L = f ? _g(f, null) : null;
      if(L && typeof L === 'object') _g(function(){ return detectarCortes(m, L.arvores); }, 0);
      envelhecerTocos(m, d, reg);
    }
    acum[m] = Math.min(MAX_DIAS, (acum[m] || 0) + d); if(acum[m] < ACUM_MIN) return { trabalhou:false };
    const dias = acum[m]; acum[m] = 0; trabalhos++; diasTotal += dias;
    const cel = _g(function(){ return N.listarCelulas(m); }, []), s = recuperarSolo(m, dias, reg, cel), np = semearPioneiras(m, dias, reg, lista, cel);   // uma só leitura das células por trabalho
    return { trabalhou:true, dias:arred(dias), solo:s, pioneiras:np };
  }
  function registrarToco(m, x, z){
    if(!ligada()) return { ok:false, motivo:'desligada' }; if(MUNDOS_TOCOS.indexOf(m) < 0) return { ok:false, motivo:'mundo_invalido' };
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > 5000 || Math.abs(z) > 5000) return { ok:false, motivo:'posicao_invalida' };
    const ch = 'v' + (proxV++); return novoToco(m, x, z, ch, true) ? { ok:true, id:ch } : { ok:false, motivo:'capacidade' };
  }
  const desligar = C.aoDia(function(m, d, lista){ aoDia(m, d, lista); });
  const API = {
    versao:VERSAO, aoDia:aoDia, recuperarSolo:recuperarSolo, registrarToco:registrarToco, fator:fator,
    tocos:function(){ const o = []; tocos.forEach(function(t, k){ o.push({ id:k, mundo:t.mundo, x:arred(t.x), z:arred(t.z), idade:arred(t.idade), tentativas:t.tent, virtual:t.virtual }); }); return o; },
    parametros:function(){ return copia({ MUNDOS:MUNDOS, MUNDOS_TOCOS:MUNDOS_TOCOS, K_COMP:K_COMP, K_NUT:K_NUT, ACUM_MIN:ACUM_MIN, DIAS_REBROTA:DIAS_REBROTA, MAX_TENT:MAX_TENT, TAXA_MIN_REBROTA:TAXA_MIN_REBROTA, P_PIONEIRA_DIA:P_PIONEIRA_DIA, TAXA_MIN_PIONEIRA:TAXA_MIN_PIONEIRA, MAX_NOVAS_PASSO:MAX_NOVAS_PASSO, COOLDOWN_DIAS:COOLDOWN_DIAS, QUEIMADA:QUEIMADA }); },
    diagnostico:function(){ const f = fonte(); return { versao:VERSAO, ativa:ligada(), fonteArvores:fonteFn ? 'teste' : (f ? 'jogo' : 'indisponivel'), mundoAtual:_g(function(){ return E.mundoAtual(); }, null), fatorAtual:_g(function(){ const m = E.mundoAtual(); return m ? fator(m) : null; }, null), chamadas:passos, trabalhos:trabalhos, diasSimulados:arred(diasTotal), compactacaoRecuperada:arred(compRec), nutrientesRecuperados:arred(nutRec), tocosAtivos:tocos.size, arvoresObservadas:arvEstado.size, rebrotas:rebrotas, rebrotasFalhas:rebrotasFalhas, pioneiras:pioneiras, ignorados:ignorados, recentes:copia(log), ganchoOk:typeof desligar === 'function' }; },
    _fonte:function(fn){ const a = fonteFn; fonteFn = typeof fn === 'function' ? fn : null; return a; },
    _fator:function(fn){ const a = fatorFn; fatorFn = typeof fn === 'function' ? fn : null; return a; },
    _rng:function(fn){ const a = rngFn; rngFn = typeof fn === 'function' ? fn : null; return a; },
    _suspender:function(b){ const a = suspenso; suspenso = !!b; return a; },
    _reset:function(){ tocos.clear(); arvEstado.clear(); cooldown.clear(); log.length = 0; Object.keys(acum).forEach(function(k){ delete acum[k]; }); }
  };
  window.ECOLOGIA_REGENERACAO_V1 = Object.freeze(API);
  window.ecologiaRegeneracaoV375 = function(){ return API.diagnostico(); };
  window.ecologiaRegeneracaoTocoV375 = function(x, z){ if(x === undefined || z === undefined){ const p = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, { x:0, z:0 }); x = p.x + 3; z = p.z; } return registrarToco('hub', x, z); };
  // ---- suíte (Node/navegador): solo base por posição, fator e aleatório injetados; restaura tudo no fim ----
  window.testarEcologiaRegeneracaoV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const V = window.ECOLOGIA_VEGETACAO_V1;
    const BOM = { solo:'aluviao-varzea', indicadores:{ umidade:60, materiaOrganica:50, nitrogenio:70, fosforo:60, calcio:60, potassio:60, salinidade:0, compactacao:30 } };
    const SALINO = { solo:'solo-salino', indicadores:{ umidade:10, materiaOrganica:5, nitrogenio:5, fosforo:5, calcio:5, potassio:5, salinidade:95, compactacao:80 } };
    let ind = BOM; const BASE = function(){ return ind; };
    const antBase = N._base(BASE), antFo = API._fonte(null), antFa = API._fator(function(){ return 1; }), antRng = API._rng(function(){ return 0; }), antCR = C._rng(function(){ return 0.99; }), antA = C._ativoDe(function(){ return true; }), antV = V._ativoDe(function(){ return true; }), antVel = C.definirVelocidade(1), antSusp = API._suspender(false);
    const mem = { E:{} }, antIo = E._io({ ler:function(){ return mem.E; }, salvar:function(){} }); E._parar(); const antAg = E._agenda({ ultimo:null, acum:0, pendente:null });
    const A = function(origem, id, x, z, cortada){ return { origem:origem, id:id, x:x, z:z, cortada:!!cortada }; };
    function limpa(){ C.limpar('hub'); V.limpar('hub'); C.limpar('refugio'); V.limpar('refugio'); N.limpar('hub'); N.limpar('refugio'); C.tomarEventos(); API._reset(); ind = BOM; API._fonte(null); API._fator(function(){ return 1; }); API._suspender(false); }
    function cel(x, z){ return N.celula('hub', x, z); }
    function fonteCom(a){ API._fonte(function(){ return { fogos:[], arvores:a }; }); }
    function plantasHub(){ return C.listar('hub'); }
    try{
      limpa();
      t('API congelada, versão 1.0, gancho diário registrado', function(){ return Object.isFrozen(window.ECOLOGIA_REGENERACAO_V1) && API.versao === '1.0' && API.diagnostico().ganchoOk; });
      t('fator vem da E2 (regeneracao do mundo, 0–3); mundo sem fator usa 1; desconhecido usa 1', function(){ API._fator(null); const a = API.fator('hub'), b = API.fator('xyz'); API._fator(function(){ return 1; }); return a === 1 && b === 1; });
      limpa();
      t('compactação: delta cai exatamente 1−exp(−K×fator×dias)', function(){ N.alterar('hub', 10, 10, { compactacao:20 }); const a = cel(10, 10).compactacao; const r = API.recuperarSolo('hub', 4, 1); const b = cel(10, 10).compactacao; const esp = a * (1 - Math.exp(-K_COMP * 4)); return r.celulas === 1 && Math.abs((a - b) - esp) < 1e-6; });
      limpa();
      t('fator 0 não recupera nada; fator 3 recupera ≈ 3× o do fator 1 (pouco tempo)', function(){ N.alterar('hub', 10, 10, { compactacao:20 }); const z = API.recuperarSolo('hub', 4, 0); const c0 = cel(10, 10).compactacao; const a = API.recuperarSolo('hub', 1, 1).compactacao; N.limpar('hub'); N.alterar('hub', 10, 10, { compactacao:20 }); const b = API.recuperarSolo('hub', 1, 3).compactacao; return z.celulas === 0 && c0 === 20 && b > 2.9 * a && b < 3.05 * a; });
      limpa();
      t('proporcional ao tempo: 8 dias de uma vez == 2 × 4 dias', function(){ N.alterar('hub', 10, 10, { compactacao:20 }); API.recuperarSolo('hub', 8, 1); const a = cel(10, 10).compactacao; N.limpar('hub'); N.alterar('hub', 10, 10, { compactacao:20 }); API.recuperarSolo('hub', 4, 1); API.recuperarSolo('hub', 4, 1); const b = cel(10, 10).compactacao; return Math.abs(a - b) < 1e-6; });
      limpa();
      t('déficits de N/P/Ca/K voltam; excessos (cinzas) e umidade não são mexidos', function(){ N.alterar('hub', 10, 10, { nitrogenio:-20, fosforo:-10, potassio:15, calcio:-5, umidade:-8 }); API.recuperarSolo('hub', 10, 1); const c = cel(10, 10); return c.nitrogenio > -20 && c.fosforo > -10 && c.calcio > -5 && c.potassio === 15 && c.umidade === -8; });
      limpa();
      t('indicadores ficam em 0–100 e sem NaN depois de muita recuperação', function(){ N.alterar('hub', 10, 10, { compactacao:60, nitrogenio:-60 }); for(let i = 0; i < 40; i++) API.recuperarSolo('hub', 30, 3); const r = N.indicadoresEm('hub', 10, 10); return Object.keys(r.indicadores).every(function(k){ return isFinite(r.indicadores[k]) && r.indicadores[k] >= 0 && r.indicadores[k] <= 100; }); });
      limpa();
      t('mundos fora da lista (caverna, desconhecido), dias inválidos e desligada: sem efeito', function(){ N.alterar('hub', 10, 10, { compactacao:20 }); const a = API.recuperarSolo('caverna', 5, 1), b = API.recuperarSolo('hub', NaN, 1), c = API.recuperarSolo('hub', -3, 1), d = API.recuperarSolo('hub', 5, NaN); window.ECOLOGIA_REGENERACAO_ATIVA = false; const e = API.recuperarSolo('hub', 5, 1); window.ECOLOGIA_REGENERACAO_ATIVA = true; return a.celulas + b.celulas + c.celulas + d.celulas + e.celulas === 0 && cel(10, 10).compactacao === 20; });
      limpa();
      t('pelo ciclo da E5: com o módulo a compactação cai mais que só com a relaxação da E6a', function(){ N.alterar('hub', 10, 10, { compactacao:30 }); API._fator(function(){ return 0; }); C.avancar('hub', 20); const sem = cel(10, 10).compactacao; limpa(); N.alterar('hub', 10, 10, { compactacao:30 }); C.avancar('hub', 20); const com = cel(10, 10).compactacao; return sem > com && com > 0 && sem < 30; });
      limpa();
      t('corte: 1ª leitura é só linha de base; false→true cria toco; replantio remove', function(){ fonteCom([A('pomar', 0, 10, 10, true), A('mundo', 3, 20, 20, false)]); aoDia('hub', 0.1, []); const a = API.tocos().length; fonteCom([A('pomar', 0, 10, 10, true), A('mundo', 3, 20, 20, true)]); aoDia('hub', 0.1, []); const b = API.tocos().length; aoDia('hub', 0.1, []); const c = API.tocos().length; fonteCom([A('pomar', 0, 10, 10, true), A('mundo', 3, 20, 20, false)]); aoDia('hub', 0.1, []); const d = API.tocos().length; return a === 0 && b === 1 && c === 1 && d === 0; });
      limpa();
      t('rebrota: toco vira broto lenhoso no lugar depois de ~8 dias (fator 1); toco sai da lista', function(){ const r0 = API.diagnostico().rebrotas; fonteCom([A('mundo', 1, 10, 10, false)]); aoDia('hub', 0.1, []); fonteCom([A('mundo', 1, 10, 10, true)]); C.avancar('hub', 1); const antes = plantasHub().length; C.avancar('hub', 4); const meio = plantasHub().length; C.avancar('hub', 5); const L = plantasHub(); const p = L[0]; return antes === 0 && meio === 0 && L.length === 1 && Math.hypot(p.x - 10, p.z - 10) < 1e-6 && p.estagio === 'broto' && (p.esp === 'arvore-da-varzea' || p.esp === 'arbusto-nativo' || p.esp === 'arbusto-de-canga') && API.tocos().length === 0 && API.diagnostico().rebrotas - r0 === 1; });
      limpa();
      t('rebrota escolhe a espécie lenhosa de melhor taxa no ponto (aluvião: árvore-da-várzea)', function(){ API.registrarToco('hub', 10, 10); C.avancar('hub', 9); const p = plantasHub()[0]; const a = C.avaliar('arvore-da-varzea', 'hub', 10, 10), b = C.avaliar('arbusto-nativo', 'hub', 10, 10); return p && p.esp === (a.taxa >= b.taxa ? 'arvore-da-varzea' : 'arbusto-nativo'); });
      limpa();
      t('fator 0: toco não rebrota nem envelhece; fator 2: rebrota em metade do tempo', function(){ API._fator(function(){ return 0; }); API.registrarToco('hub', 10, 10); C.avancar('hub', 60); const a = plantasHub().length, idade = API.tocos()[0].idade; limpa(); API._fator(function(){ return 2; }); API.registrarToco('hub', 10, 10); C.avancar('hub', 3); const b = plantasHub().length; C.avancar('hub', 1.5); const c = plantasHub().length; return a === 0 && idade === 0 && b === 0 && c === 1; });
      limpa();
      t('solo ruim: tenta 3 vezes, desiste, nenhuma planta; contador de falhas sobe', function(){ const f0 = API.diagnostico().rebrotasFalhas; ind = SALINO; API.registrarToco('hub', 10, 10); C.avancar('hub', 40); return plantasHub().length === 0 && API.tocos().length === 0 && API.diagnostico().rebrotasFalhas - f0 === 1; });
      limpa();
      t('toco: mundo inválido/posição inválida recusados; limite de 200 tocos', function(){ const a = API.registrarToco('refugio', 1, 1), b = API.registrarToco('hub', NaN, 0), c = API.registrarToco('hub', 1e9, 0); let ult = null; for(let i = 0; i < 205; i++) ult = API.registrarToco('hub', i, 0); return a.motivo === 'mundo_invalido' && b.motivo === 'posicao_invalida' && c.motivo === 'posicao_invalida' && ult.ok === false && API.tocos().length === 200; });
      limpa();
      t('fonte que lança, devolve lixo ou árvores inválidas: sem exceção e sem toco', function(){ API._fonte(function(){ throw new Error('x'); }); aoDia('hub', 0.3, []); API._fonte(function(){ return 'lixo'; }); aoDia('hub', 0.3, []); API._fonte(function(){ return { arvores:5 }; }); aoDia('hub', 0.3, []); fonteCom([A('pomar', 0, 10, 10, false), { origem:'x', id:1 }, { origem:'pomar', id:'a' }, null, 5]); aoDia('hub', 0.3, []); fonteCom([A('pomar', 0, NaN, 10, true)]); aoDia('hub', 0.3, []); return API.tocos().length === 0 && API.diagnostico().ignorados >= 3; });
      limpa();
      t('pioneira: célula queimada (K e Ca altos, N negativo) recebe semente de matinho; célula comum não', function(){ const p0 = API.diagnostico().pioneiras; N.alterar('hub', 10, 10, { potassio:8, calcio:6, nitrogenio:-4 }); N.alterar('hub', 50, 50, { potassio:8 }); N.alterar('hub', 80, 80, { compactacao:20 }); C.avancar('hub', 1); const L = plantasHub(); return L.length === 1 && L[0].estagio === 'semente' && Math.abs(L[0].x - 10) <= 3 && Math.abs(L[0].z - 10) <= 3 && (L[0].esp === 'capim-verde' || L[0].esp === 'salsa-da-praia') && API.diagnostico().pioneiras - p0 === 1; });
      limpa();
      t('pioneira: não semeia onde já há planta perto, e há cooldown por célula', function(){ N.alterar('hub', 10, 10, { potassio:8, calcio:6, nitrogenio:-4 }); const c = N.listarCelulas('hub')[0]; C.semear('hub', 'capim-verde', c.x, c.z, { estagio:'adulta' }); C.avancar('hub', 2); const a = plantasHub().length; C.remover(plantasHub()[0].id); C.avancar('hub', 1); const b = plantasHub().length; C.avancar('hub', 1); const d = plantasHub().length; return a === 1 && b === 1 && d === 1; });
      limpa();
      t('pioneira: máximo de 3 por trabalho e respeita a capacidade do mundo', function(){ const p0 = API.diagnostico().pioneiras; for(let i = 0; i < 8; i++) N.alterar('hub', -100 + i * 20, 0, { potassio:8, calcio:6, nitrogenio:-4 }); aoDia('hub', 0.3, []); const a = plantasHub().length; return a === 3 && API.diagnostico().pioneiras - p0 === 3; });
      limpa();
      t('pioneira: fator 0 não semeia; solo salino (taxa baixa) não semeia', function(){ N.alterar('hub', 10, 10, { potassio:8, calcio:6, nitrogenio:-4 }); API._fator(function(){ return 0; }); C.avancar('hub', 10); const a = plantasHub().length; API._fator(function(){ return 1; }); ind = SALINO; aoDia('hub', 0.3, []); const b = plantasHub().length; return a === 0 && b === 0; });
      limpa();
      t('só no Hub e no Refúgio: gancho em caverna/desconhecido não faz nada; tocos só no Hub', function(){ API.registrarToco('hub', 10, 10); const r = [aoDia('caverna', 5, []), aoDia('xyz', 5, [])]; const t1 = API.tocos()[0].idade; return r[0] === null && r[1] === null && t1 === 0; });
      limpa();
      t('d inválido, zero ou enorme: sem NaN, sem exagero (máx. 30 dias por vez)', function(){ const d0 = API.diagnostico().diasSimulados; N.alterar('hub', 10, 10, { compactacao:20 }); aoDia('hub', 0, []); aoDia('hub', -5, []); aoDia('hub', NaN, []); const vazio = cel(10, 10).compactacao === 20; aoDia('hub', 1e9, []); const c = cel(10, 10).compactacao; return vazio && isFinite(c) && c >= 0 && c < 20 && API.diagnostico().diasSimulados - d0 <= 30.001; });
      limpa();
      t('kill interno: desligada (ECOLOGIA_REGENERACAO_ATIVA=false) o gancho não age; suspensa também', function(){ N.alterar('hub', 10, 10, { compactacao:20 }); window.ECOLOGIA_REGENERACAO_ATIVA = false; const a = aoDia('hub', 5, []); window.ECOLOGIA_REGENERACAO_ATIVA = true; API._suspender(true); const b = aoDia('hub', 5, []); API._suspender(false); return a === null && b === null && cel(10, 10).compactacao === 20; });
      limpa();
      t('desempenho: 1500 células sujas × 50 dias (200 trabalhos) rápido, sem NaN, células ≤ 2304', function(){ for(let i = 0; i < 1500; i++) N.alterar('hub', -115 + (i % 40) * 5.8, -115 + Math.floor(i / 40) * 5.8, { compactacao:20, nitrogenio:-10, potassio:(i % 50 === 0 ? 8 : 0), calcio:(i % 50 === 0 ? 6 : 0) }); const t0 = Date.now(); for(let i = 0; i < 200; i++) aoDia('hub', 0.25, []); const dt = Date.now() - t0; const L = N.listarCelulas('hub'); return dt < 4000 && L.length <= 2304 && L.every(function(c){ return Object.keys(c.deltas).every(function(k){ return isFinite(c.deltas[k]); }); }); });
      limpa();
      t('parâmetros e diagnóstico: cópias, sem lançar', function(){ const p = API.parametros(); p.QUEIMADA.potassio = 99; return API.parametros().QUEIMADA.potassio === 2 && !API.diagnostico().erro; });
      t('testes da E5, E6a, E6b, E6c-a, E6c-b e E6d continuam passando com a regeneração ligada', function(){ const f = function(n){ return typeof window[n] === 'function' ? window[n]() : { ok:true }; }; return f('testarEcologiaCicloV375').ok === true && f('testarEcologiaNutrientesV375').ok === true && f('testarEcologiaChuvaV375').ok === true && f('testarEcologiaPisoteioV375').ok === true && f('testarEcologiaFaunaV375').ok === true && f('testarEcologiaFogoV375').ok === true; });
      limpa();
      t('nada sobra depois dos testes', function(){ return N.listarCelulas('hub').length === 0 && C.contar('hub').total === 0 && API.tocos().length === 0; });
    } finally {
      limpa(); N._base(antBase); API._fonte(antFo); API._fator(antFa); API._rng(antRng); C._rng(antCR); C._ativoDe(antA); V._ativoDe(antV); C.definirVelocidade(antVel); API._suspender(antSusp); E._agenda(antAg); E._io(antIo); E._iniciar();
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_REGENERACAO_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
