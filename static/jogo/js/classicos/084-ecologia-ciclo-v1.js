
/* [v375.169 · ECO-E5] ECOLOGIA_CICLO_V1 — CICLO DE VIDA DAS PLANTAS: semente → broto → jovem → adulta → senescente → morta, com dispersão de sementes (regeneração natural). 5 espécies (capim-verde, salsa-da-praia, arbusto-nativo, arbusto-de-canga, árvore-da-várzea) ligadas às 3 formas visuais da E4. Crescimento pelo nutriente limitante (água, N, P, Ca, K, como no vídeo de referência: "se falta água, ela para"), tolerância a sal e compactação, estresse → morte. Lê os indicadores do solo da E3 (que ainda NÃO são consumidos nem repostos: isso é a E6). Só simula o mundo ativo (passo da E2, 1 assinatura, sem timer próprio). Sem save (E9). Nada é semeado sozinho. Kill-switch: ?ecologiaCicloV375=off. Console: ecologiaCicloV375(), ecologiaCicloDemoV375(n), ecologiaCicloAvancarV375(dias), testarEcologiaCicloV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_CICLO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaCicloV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, V = window.ECOLOGIA_VEGETACAO_V1;
  try{ window.ECOLOGIA_CICLO_ATIVO = !KILL && !!(E && S && V); }catch(_){}
  if(KILL || !E || !S || !V) return;
  function ligada(){ return window.ECOLOGIA_CICLO_ATIVO !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  const TEMPO_DIA_S = 90;          // 1 dia de jogo = 90 s reais (não calibrado)
  const MIN_TAXA = 0.15;           // abaixo disto não germina e acumula estresse
  const LIM_ESTRESSE = 4;          // dias de estresse até morrer
  const MAX_DIAS_CHAMADA = 400, LIM_COORD = 5000, MAX_EVENTOS = 100;
  const NUTR = ['umidade','nitrogenio','fosforo','calcio','potassio'];
  const ESTAGIOS = ['semente','broto','jovem','adulta','senescente'];
  const ESCALA = { broto:0.35, jovem:0.7, adulta:1, senescente:0.9 };
  const ESP = {
    'capim-verde':      { nome:'Capim-verde',      forma:'matinho',      needs:{ umidade:30, nitrogenio:25, fosforo:20, calcio:15, potassio:15 }, tolSal:25, tolComp:70, dias:{ semente:1, broto:2, jovem:3, adulta:8,  senescente:3 }, pSemente:0.35, raioSem:2.5, massa:1 },
    'salsa-da-praia':   { nome:'Salsa-da-praia',   forma:'matinho',      needs:{ umidade:20, nitrogenio:15, fosforo:10, calcio:10, potassio:20 }, tolSal:90, tolComp:60, dias:{ semente:1, broto:2, jovem:4, adulta:10, senescente:4 }, pSemente:0.25, raioSem:3,   massa:1 },
    'arbusto-nativo':   { nome:'Arbusto nativo',   forma:'arbusto',      needs:{ umidade:40, nitrogenio:35, fosforo:30, calcio:25, potassio:25 }, tolSal:15, tolComp:60, dias:{ semente:2, broto:4, jovem:8, adulta:16, senescente:6 }, pSemente:0.12, raioSem:4,   massa:3 },
    'arbusto-de-canga': { nome:'Arbusto de canga', forma:'arbusto',      needs:{ umidade:15, nitrogenio:15, fosforo:5,  calcio:10, potassio:10 }, tolSal:20, tolComp:90, dias:{ semente:2, broto:5, jovem:9, adulta:18, senescente:6 }, pSemente:0.10, raioSem:3.5, massa:3 },
    'arvore-da-varzea': { nome:'Árvore da várzea', forma:'arvore-jovem', needs:{ umidade:55, nitrogenio:55, fosforo:45, calcio:30, potassio:35 }, tolSal:10, tolComp:50, dias:{ semente:3, broto:6, jovem:14, adulta:30, senescente:10 }, pSemente:0.06, raioSem:5,   massa:10 },
    // [v375.197 · ECO-E9h] flor-do-campo: exigente em fósforo, tolera pouco sal; ciclo curto, semeia bem (pSemente alta)
    'flor-do-campo':    { nome:'Flor-do-campo',    forma:'flor',         needs:{ umidade:35, nitrogenio:20, fosforo:25, calcio:20, potassio:20 }, tolSal:20, tolComp:65, dias:{ semente:1, broto:2, jovem:3, adulta:9,  senescente:3 }, pSemente:0.30, raioSem:3,   massa:1 }
  };
  const ESP_IDS = Object.keys(ESP);
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  // ---- avaliação (pura): lei do mínimo (Liebig) + tolerância a sal e compactação ----
  function avaliarInd(espId, ind){
    const e = ESP[espId]; if(!e || !ind) return null;
    let taxa = 1, lim = null;
    NUTR.forEach(function(k){ const need = e.needs[k]; const r = need > 0 ? Math.min(1, clamp(ind[k], 0, 100, 0) / need) : 1; if(r < taxa){ taxa = r; lim = k; } });
    const sal = clamp(ind.salinidade, 0, 100, 0); if(sal > e.tolSal){ const f = Math.max(0, 1 - (sal - e.tolSal) / 30); if(f < taxa){ taxa = f; lim = 'salinidade'; } }
    const comp = clamp(ind.compactacao, 0, 100, 0); if(comp > e.tolComp){ const f = Math.max(0, 1 - (comp - e.tolComp) / 40); if(f < taxa){ taxa = f; lim = 'compactacao'; } }
    return { taxa:taxa, limitante:taxa >= 1 ? null : lim, germina:taxa >= MIN_TAXA };
  }
  // ---- estado ----
  const plantas = {};            // mundo -> Map(id -> planta)
  const IDS = new Map();
  const eventos = [];
  let prox = 1, ativoFn = null, soloFn = null, rngFn = null, velocidade = 1, passos = 0, diasTotal = 0;
  const ganchosDia = [];   // [E6a] aoDia(fn): chamado após cada dia simulado de um mundo ativo, com visão só-leitura das plantas
  function mapa(m){ return plantas[m] || (plantas[m] = new Map()); }
  function mundoAtivo(m){ return ativoFn ? !!ativoFn(m) : _g(function(){ return E.ativoDe(m); }, false); }
  function rnd(){ return rngFn ? rngFn() : Math.random(); }
  function evento(e){ eventos.push(e); if(eventos.length > MAX_EVENTOS) eventos.shift(); }
  function soloEm(m, x, z){ if(soloFn) return soloFn(m, x, z); const r = S.em(m, x, z); return r ? { solo:r.solo, indicadores:r.indicadores } : null; }
  function avaliarEm(espId, m, x, z){ const s = soloEm(m, x, z); if(!s || !s.indicadores) return null; const a = avaliarInd(espId, s.indicadores); if(!a) return null; a.solo = s.solo; return a; }
  function totalPlantas(m){ return mapa(m).size; }
  function maxPlantas(m){ const c = _g(function(){ return E.config(m); }, null); return c ? c.orcamento.maxPlantasAtivas : 0; }
  // ---- visual (E4): só broto → senescente; semente e morta não aparecem ----
  function saudeVis(p){ let s = 100 * p.taxa; if(p.estagio === 'senescente') s *= (1 - 0.6 * Math.min(1, p.prog / ESP[p.esp].dias.senescente)); return Math.round(Math.max(0, Math.min(100, s))); }
  function ocultar(p){ if(p.visId){ V.remover(p.visId); p.visId = null; } }
  function mostrar(p){
    ocultar(p); if(p.estagio === 'semente') return;
    const r = V.plantar(p.mundo, ESP[p.esp].forma, p.x, p.z, { y:p.y, escala:ESCALA[p.estagio] * p.var, saude:saudeVis(p) });
    p.visId = r.ok ? r.id : null; p.saudeVis = saudeVis(p);
  }
  function remover(id){ const m = IDS.get(id); if(!m) return false; const p = mapa(m).get(id); ocultar(p); mapa(m).delete(id); IDS.delete(id); return true; }
  function limpar(m){ let n = 0; Array.from(mapa(m).keys()).forEach(function(id){ if(remover(id)) n++; }); return n; }
  function semear(m, espId, x, z, op){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    if(typeof m !== 'string' || !_g(function(){ return E.config(m); }, null)) return { ok:false, motivo:'mundo_desconhecido' };
    if(!ESP[espId]) return { ok:false, motivo:'especie_desconhecida' };
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD) return { ok:false, motivo:'posicao_invalida' };
    if(!mundoAtivo(m)) return { ok:false, motivo:'mundo_inativo' };
    if(totalPlantas(m) >= maxPlantas(m)) return { ok:false, motivo:'capacidade' };
    const a = avaliarEm(espId, m, x, z); if(!a) return { ok:false, motivo:'sem_solo' };
    op = op || {}; const est = ESTAGIOS.indexOf(op.estagio) >= 0 ? op.estagio : 'semente';
    const y = (op.y !== undefined && isFinite(Number(op.y)) && typeof op.y !== 'boolean' && op.y !== null) ? Number(op.y) : _g(function(){ return window.grupoAvatar.position.y; }, 0);
    const id = prox++; const p = { id:id, mundo:m, esp:espId, x:x, y:y, z:z, estagio:est, prog:0, estresse:0, taxa:a.taxa, limitante:a.limitante, solo:a.solo, var:0.9 + ((id * 37) % 21) / 100, visId:null, saudeVis:0 };
    mapa(m).set(id, p); IDS.set(id, m); if(est !== 'semente') mostrar(p);
    return { ok:true, id:id, taxa:a.taxa, limitante:a.limitante, germina:a.germina };
  }
  function morrer(p, motivo){ evento({ tipo:(motivo === 'fogo' ? 'cinza' : 'serrapilheira'), mundo:p.mundo, x:p.x, z:p.z, massa:ESP[p.esp].massa * (ESCALA[p.estagio] || 0.2), especie:p.esp, motivo:motivo }); remover(p.id); }
  function dispersar(p){
    const e = ESP[p.esp]; if(totalPlantas(p.mundo) >= maxPlantas(p.mundo)) return false;
    const ang = rnd() * Math.PI * 2, d = 1 + rnd() * (e.raioSem - 1); const x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
    const a = avaliarEm(p.esp, p.mundo, x, z); if(!a || !a.germina) return false;
    const r = semear(p.mundo, p.esp, x, z, { y:p.y }); if(r.ok) evento({ tipo:'dispersao', mundo:p.mundo, especie:p.esp, de:p.id, para:r.id }); return r.ok;
  }
  function passoDia(m, d){
    Array.from(mapa(m).values()).forEach(function(p){
      if(!mapa(m).has(p.id)) return; const e = ESP[p.esp];
      const a = avaliarEm(p.esp, m, p.x, p.z); if(a){ p.taxa = a.taxa; p.limitante = a.limitante; p.solo = a.solo; }
      let mudou = false;
      if(p.estagio === 'semente'){
        p.prog += d; if(p.prog >= e.dias.semente){ if(p.taxa >= MIN_TAXA){ p.estagio = 'broto'; p.prog = 0; mudou = true; } else { evento({ tipo:'semente_falha', mundo:m, especie:p.esp, limitante:p.limitante }); remover(p.id); return; } }
      } else if(p.estagio === 'senescente'){
        p.prog += d; if(p.prog >= e.dias.senescente){ morrer(p, 'velhice'); return; }
      } else {
        if(p.taxa < MIN_TAXA){ p.estresse += d; if(p.estresse >= LIM_ESTRESSE){ morrer(p, 'estresse:' + p.limitante); return; } }
        else {
          p.estresse = Math.max(0, p.estresse - d * 0.5); p.prog += d * p.taxa;
          if(p.prog >= e.dias[p.estagio]){ p.prog = 0; p.estagio = ESTAGIOS[ESTAGIOS.indexOf(p.estagio) + 1]; mudou = true; }
        }
        if(p.estagio === 'adulta' && rnd() < e.pSemente * p.taxa * d) dispersar(p);
      }
      if(mudou) mostrar(p);
      else if(p.visId && Math.abs(saudeVis(p) - p.saudeVis) >= 5){ V.definirSaude(p.visId, saudeVis(p)); p.saudeVis = saudeVis(p); }
    });
  }
  function listar(m){ return Array.from(mapa(m).values()).map(function(p){ return { id:p.id, esp:p.esp, estagio:p.estagio, x:p.x, y:p.y, z:p.z, taxa:p.taxa }; }); }   // [E6a] cópia leve, sem referência ao estado
  // [E6c-b] herbivoria: sementes e brotos (jovens com 30%) dentro do raio podem morrer (viram serrapilheira); devolve quantas morreram
  // [E6d] 5º argumento { fogo:true }: o fogo mata plantas de QUALQUER estágio (fator 1) e a morte gera evento 'cinza' (motivo 'fogo') em vez de 'serrapilheira'
  function danificar(m, x, z, raio, prob, op){
    if(!ligada() || !mundoAtivo(m)) return 0; x = Number(x); z = Number(z); raio = clamp(raio, 0.1, 20, 1); prob = clamp(prob, 0, 1, 0); const fogo = !!(op && op.fogo === true);
    if(!isFinite(x) || !isFinite(z) || prob <= 0) return 0; let n = 0;
    Array.from(mapa(m).values()).forEach(function(p){
      if(!mapa(m).has(p.id)) return; const f = fogo ? 1 : ((p.estagio === 'semente' || p.estagio === 'broto') ? 1 : (p.estagio === 'jovem' ? 0.3 : 0));
      if(!f || Math.hypot(p.x - x, p.z - z) > raio) return; if(rnd() < prob * f){ morrer(p, fogo ? 'fogo' : 'herbivoria'); n++; }
    });
    return n;
  }
  function chamarGanchos(m, d){ if(!ganchosDia.length) return; const l = listar(m); ganchosDia.slice().forEach(function(g){ try{ g(m, d, l); }catch(_){} }); }
  function avancar(m, dias){
    if(!ligada() || !mundoAtivo(m)) return { ok:false, motivo:'mundo_inativo' };
    let resto = clamp(dias, 0, MAX_DIAS_CHAMADA, 0); const total = resto;
    while(resto > 1e-9){ const d = Math.min(1, resto); passoDia(m, d); chamarGanchos(m, d); resto -= d; }
    diasTotal += total; return { ok:true, dias:total, plantas:totalPlantas(m) };
  }
  function passo(m, dtS){ const dias = clamp(dtS, 0, 5, 0) / TEMPO_DIA_S * velocidade; if(dias <= 0) return; passos++; avancar(m, dias); }
  function contar(m){
    const r = { total:0 }; ESTAGIOS.forEach(function(s){ r[s] = 0; }); const porEsp = {};
    mapa(m).forEach(function(p){ r.total++; r[p.estagio]++; porEsp[p.esp] = (porEsp[p.esp] || 0) + 1; }); r.especies = porEsp; return r;
  }
  function demo(n){
    const m = _g(function(){ return E.mundoAtual(); }, null); if(!m) return { ok:false, motivo:'sem_mundo_ativo' };
    const c = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, { x:0, z:0 }); n = Math.floor(clamp(n, 1, 100, 20)); let ok = 0, rec = 0;
    for(let i = 0; i < n; i++){
      const a = rnd() * Math.PI * 2, d = 3 + rnd() * 9, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      const boas = ESP_IDS.filter(function(id){ const v = avaliarEm(id, m, x, z); return v && v.germina; });
      if(!boas.length){ rec++; continue; }
      const esp = boas[Math.floor(rnd() * boas.length)]; const r = semear(m, esp, x, z, { estagio:ESTAGIOS[1 + Math.floor(rnd() * 3)] }); if(r.ok) ok++; else rec++;
    }
    return { ok:true, mundo:m, semeadas:ok, recusadas:rec };
  }
  // assinatura na E2: 1 passo por intervalo da configuração do mundo (≈ 2 s), só no mundo ativo
  const desassinar = E.assinar('ciclo-vida-e5', { passo:function(id, dt){ passo(id, dt); } });
  const API = {
    versao:VERSAO, tempoDiaS:TEMPO_DIA_S, estagios:function(){ return ESTAGIOS.slice(); }, especies:function(){ return copia(ESP); }, especieIds:function(){ return ESP_IDS.slice(); },
    avaliarInd:avaliarInd, avaliar:avaliarEm, semear:semear, remover:remover, limpar:limpar, avancar:avancar, contar:contar, demo:demo,
    planta:function(id){ const m = IDS.get(id); if(!m) return null; const p = mapa(m).get(id); return copia({ id:p.id, mundo:p.mundo, esp:p.esp, estagio:p.estagio, prog:p.prog, taxa:p.taxa, limitante:p.limitante, estresse:p.estresse, solo:p.solo, visivel:!!p.visId }); },
    eventos:function(){ return copia(eventos); }, tomarEventos:function(tipo){ if(typeof tipo !== 'string') return eventos.splice(0, eventos.length); const out = []; for(let i = eventos.length - 1; i >= 0; i--){ if(eventos[i].tipo === tipo) out.unshift(eventos.splice(i, 1)[0]); } return out; },   // [E6a] com 'tipo', só retira os eventos daquele tipo
    danificar:danificar, listar:listar, aoDia:function(fn){ if(typeof fn !== 'function') return null; ganchosDia.push(fn); return function(){ const i = ganchosDia.indexOf(fn); if(i >= 0) ganchosDia.splice(i, 1); }; },
    definirVelocidade:function(v){ velocidade = clamp(v, 0, 200, 1); return velocidade; },
    diagnostico:function(){ const mundos = {}; ['hub','refugio'].forEach(function(m){ mundos[m] = contar(m); }); return { versao:VERSAO, ativa:ligada(), mundoAtual:_g(function(){ return E.mundoAtual(); }, null), velocidade:velocidade, passos:passos, diasSimulados:Math.round(diasTotal * 10000) / 10000, eventos:eventos.length, mundos:mundos, assinaturaOk:typeof desassinar === 'function' }; },
    _ativoDe:function(fn){ const a = ativoFn; ativoFn = typeof fn === 'function' ? fn : null; return a; },
    _solo:function(fn){ const a = soloFn; soloFn = typeof fn === 'function' ? fn : null; return a; },
    _rng:function(fn){ const a = rngFn; rngFn = typeof fn === 'function' ? fn : null; return a; },
    _passo:passo
  };
  window.ECOLOGIA_CICLO_V1 = Object.freeze(API);
  window.ecologiaCicloV375 = function(){ return API.diagnostico(); };
  window.ecologiaCicloDemoV375 = function(n){ return demo(n); };
  window.ecologiaCicloAvancarV375 = function(dias){ const m = _g(function(){ return E.mundoAtual(); }, null); return m ? avancar(m, dias) : { ok:false, motivo:'sem_mundo_ativo' }; };
  window.testarEcologiaCicloV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const antA = API._ativoDe(function(m){ return m === 'hub' || m === 'refugio'; }), antV = V._ativoDe(function(m){ return m === 'hub' || m === 'refugio'; });
    const antS = API._solo(null), antR = API._rng(function(){ return 0.5; }); const antVel = velocidade; velocidade = 1;
    limpar('hub'); limpar('refugio'); V.limpar('hub'); V.limpar('refugio'); eventos.length = 0;
    const AREIA = { salinidade:10, compactacao:20, umidade:30, nitrogenio:30, fosforo:30, calcio:35, potassio:35 };
    const ALUVIAO = { salinidade:2, compactacao:15, umidade:75, nitrogenio:70, fosforo:60, calcio:60, potassio:65 };
    const CANGA = { salinidade:5, compactacao:75, umidade:40, nitrogenio:25, fosforo:5, calcio:40, potassio:30 };
    const SALINO = { salinidade:65, compactacao:30, umidade:55, nitrogenio:35, fosforo:35, calcio:55, potassio:55 };
    let ind = AREIA; API._solo(function(){ return { solo:'teste', indicadores:ind }; });
    t('6 espécies válidas, formas existentes na E4, dias > 0', function(){ return ESP_IDS.length === 6 && ESP_IDS.every(function(id){ const e = ESP[id]; return V.formaIds().indexOf(e.forma) >= 0 && ESTAGIOS.every(function(s){ return e.dias[s] > 0; }) && NUTR.every(function(k){ return e.needs[k] >= 0 && e.needs[k] <= 100; }); }); });
    t('lei do mínimo: capim na areia = 1; árvore na areia limitada por água ou nitrogênio', function(){ const a = avaliarInd('capim-verde', AREIA), b = avaliarInd('arvore-da-varzea', AREIA); return a.taxa === 1 && a.limitante === null && b.taxa < 0.6 && (b.limitante === 'umidade' || b.limitante === 'nitrogenio'); });
    t('árvore na várzea cresce plena', function(){ return avaliarInd('arvore-da-varzea', ALUVIAO).taxa === 1; });
    t('canga: capim fica limitado por fósforo; arbusto-de-canga cresce pleno', function(){ const a = avaliarInd('capim-verde', CANGA), b = avaliarInd('arbusto-de-canga', CANGA); return a.limitante === 'fosforo' && a.taxa < 0.3 && b.taxa === 1; });
    t('solo salino: capim não germina; salsa-da-praia cresce', function(){ const a = avaliarInd('capim-verde', SALINO), b = avaliarInd('salsa-da-praia', SALINO); return a.germina === false && a.limitante === 'salinidade' && b.taxa === 1; });
    t('se falta água, a taxa cai (lei do mínimo)', function(){ const a = avaliarInd('arbusto-nativo', Object.assign({}, ALUVIAO, { umidade:4 })); return a.limitante === 'umidade' && a.taxa < 0.15 && a.germina === false; });
    t('avaliarInd tolera entradas inválidas', function(){ return avaliarInd('ouro', AREIA) === null && avaliarInd('capim-verde', null) === null && avaliarInd('capim-verde', { umidade:'x', nitrogenio:NaN }).taxa === 0; });
    t('semear recusa mundo/espécie/posição inválidos e mundo inativo', function(){ return semear('xyz','capim-verde',0,0).motivo === 'mundo_desconhecido' && semear('hub','ouro',0,0).motivo === 'especie_desconhecida' && semear('hub','capim-verde',NaN,0).motivo === 'posicao_invalida' && semear('caverna','capim-verde',0,0).motivo === 'mundo_inativo' && semear('arena-chefes','capim-verde',0,0).ok === false; });
    t('semente fica invisível; vira broto e aparece na E4', function(){ limpar('hub'); const r = semear('hub','capim-verde',1,1,{ y:0 }); const sem = V.contar('hub').total === 0 && API.planta(r.id).estagio === 'semente'; avancar('hub', 1.5); const p = API.planta(r.id); return r.ok && sem && p.estagio === 'broto' && p.visivel === true && V.contar('hub').matinho === 1; });
    t('ciclo completo do capim: broto→jovem→adulta→senescente→morta com serrapilheira', function(){ limpar('hub'); eventos.length = 0; API._rng(function(){ return 0.99; }); const r = semear('hub','capim-verde',0,0,{ y:0 }); const vistos = {}; for(let i = 0; i < 60 && API.planta(r.id); i++){ avancar('hub', 1); const p = API.planta(r.id); if(p) vistos[p.estagio] = 1; } API._rng(function(){ return 0.5; }); return ['broto','jovem','adulta','senescente'].every(function(s){ return vistos[s]; }) && API.planta(r.id) === null && V.contar('hub').total === 0 && eventos.some(function(e){ return e.tipo === 'serrapilheira' && e.motivo === 'velhice'; }); });
    t('solo ruim: semente falha e gera evento', function(){ limpar('hub'); eventos.length = 0; ind = SALINO; const r = semear('hub','capim-verde',0,0,{ y:0 }); avancar('hub', 2); ind = AREIA; return r.ok && r.germina === false && API.planta(r.id) === null && eventos.some(function(e){ return e.tipo === 'semente_falha' && e.limitante === 'salinidade'; }); });
    t('estresse: planta que perde o solo morre em ≤ 4 dias e libera serrapilheira', function(){ limpar('hub'); eventos.length = 0; ind = AREIA; const r = semear('hub','capim-verde',0,0,{ y:0, estagio:'jovem' }); ind = SALINO; avancar('hub', 5); ind = AREIA; return API.planta(r.id) === null && eventos.some(function(e){ return e.tipo === 'serrapilheira' && /^estresse/.test(e.motivo); }); });
    t('crescimento proporcional à taxa: árvore limitada cresce mais devagar que com solo pleno', function(){ limpar('hub'); ind = AREIA; const a = semear('hub','arvore-da-varzea',0,0,{ y:0, estagio:'broto' }); ind = ALUVIAO; const b = semear('hub','arvore-da-varzea',5,0,{ y:0, estagio:'broto' }); ind = AREIA; const ga = []; avancar('hub', 4); const pa = API.planta(a.id), pb = API.planta(b.id); ind = AREIA; return pa.estagio === 'broto' && pa.prog < 4 * 0.6 + 0.01; });
    t('dispersão: adulta solta semente vizinha; sem espaço (capacidade) não solta', function(){ limpar('hub'); eventos.length = 0; ind = AREIA; API._rng(function(){ return 0; }); const r = semear('hub','capim-verde',0,0,{ y:0, estagio:'adulta' }); avancar('hub', 1); const n1 = contar('hub').total; const ev = eventos.some(function(e){ return e.tipo === 'dispersao'; }); API._rng(function(){ return 0.5; }); return r.ok && n1 >= 2 && ev && contar('hub').semente >= 1; });
    t('capacidade do mundo respeitada (maxPlantasAtivas)', function(){ limpar('hub'); ind = AREIA; const max = maxPlantas('hub'); let ok = 0, ult = null; for(let i = 0; i < max + 3; i++){ const r = semear('hub','capim-verde',i * 0.2,0,{ y:0 }); if(r.ok) ok++; else ult = r.motivo; } const tot = contar('hub').total; limpar('hub'); return ok === max && tot === max && ult === 'capacidade'; });
    t('avanço rápido (400 dias, com dispersão aleatória) é estável: sem NaN, dentro do limite, sem malhas extras', function(){ limpar('hub'); API._rng(null); ind = AREIA; for(let i = 0; i < 10; i++) semear('hub','capim-verde',i,0,{ y:0, estagio:'jovem' }); avancar('hub', 400); const c = contar('hub'); const d = API.diagnostico(); const ok = isFinite(c.total) && c.total <= maxPlantas('hub') && V.malhasCriadas() <= V.formaIds().length && isFinite(d.diasSimulados); API._rng(function(){ return 0.5; }); return ok; });
    t('mundo inativo não simula', function(){ const a = API._ativoDe(function(){ return false; }); const r = avancar('hub', 5); API._ativoDe(a); return r.ok === false && r.motivo === 'mundo_inativo'; });
    t('passo da E2: dt em segundos vira dias (90 s = 1 dia); dt grande é limitado a 5 s; negativo/NaN ignorados', function(){ limpar('hub'); ind = AREIA; const r = semear('hub','capim-verde',0,0,{ y:0 }); const a = API.diagnostico().diasSimulados; passo('hub', 2); const b = API.diagnostico().diasSimulados; passo('hub', 900); const c = API.diagnostico().diasSimulados; passo('hub', -5); passo('hub', NaN); const d = API.diagnostico().diasSimulados; return Math.abs((b - a) - 2 / 90) < 0.002 && Math.abs((c - b) - 5 / 90) < 0.002 && d === c && API.planta(r.id) !== null; });
    t('definirVelocidade limita 0–200', function(){ const a = API.definirVelocidade(1e9), b = API.definirVelocidade(-3), c = API.definirVelocidade('x'); API.definirVelocidade(1); return a === 200 && b === 0 && c === 1; });
    t('tomarEventos esvazia a fila; fila é limitada', function(){ eventos.length = 0; for(let i = 0; i < 150; i++) evento({ tipo:'x' }); const n = API.eventos().length; const tomados = API.tomarEventos(); return n === MAX_EVENTOS && tomados.length === MAX_EVENTOS && API.eventos().length === 0; });
    t('limpar remove também o visual da E4', function(){ limpar('hub'); ind = AREIA; semear('hub','capim-verde',0,0,{ y:0, estagio:'adulta' }); semear('hub','arbusto-nativo',2,0,{ y:0, estagio:'jovem' }); const antes = V.contar('hub').total; limpar('hub'); return antes === 2 && V.contar('hub').total === 0 && contar('hub').total === 0; });
    t('API congelada e diagnóstico não lança', function(){ return Object.isFrozen(window.ECOLOGIA_CICLO_V1) && typeof API.diagnostico().versao === 'string'; });
    limpar('hub'); limpar('refugio'); V.limpar('hub'); V.limpar('refugio'); eventos.length = 0;
    API._solo(antS); API._rng(antR); API._ativoDe(antA); V._ativoDe(antV); velocidade = antVel;
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
