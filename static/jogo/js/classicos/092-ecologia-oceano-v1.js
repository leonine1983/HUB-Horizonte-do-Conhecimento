
/* [v375.183 - ECO-E7b-3] ECOLOGIA_OCEANO_V1 - ECOLOGIA DO OCEANO (E7b-2 logica + E7b-3 VISUAL pelas formas da E4 e SAVE ADITIVO POR CELULA; o estado e por CELULA e e herdado entre visitas, pois a `visita` sobe a cada mergulho): liga o mundo `oceano` da E2 (de 'planejado' para 'configurado'), le o oceano atual por `window.oceanoV375()` e `window.oceanoPontoV375(x,z)` (so leitura) e simula, por oceano (id = celula#visita), plantas BENTICAS limitadas por LUZ (decai com a profundidade), TEMPERATURA da regiao e nutrientes: ciclo semente→broto→jovem→adulta→senescente, dispersao, consumo de N/P/Ca/K, serrapilheira que decompoe, adubo de cardumes/criaturas. Nao cria malhas nem luzes (a E4 cria no max. 3 InstancedMesh); save aditivo em estadoJogador.ecologiaOceanoV375 (ate 8 celulas, gravado no max. a cada 30 s). Kill-switches `?ecologiaOceanoV375=off`, `?ecologiaOceanoVisualV375=off`, `?ecologiaOceanoSaveV375=off`. Parametros NAO calibrados. */
(function(){
  'use strict';
  if(window.ECOLOGIA_OCEANO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaOceanoV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && S && C && N && typeof E.registrarMundo === 'function' && typeof E.desregistrarMundo === 'function' && typeof E.assinar === 'function' && typeof N.indicadoresEm === 'function');
  try{ window.ECOLOGIA_OCEANO_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_OCEANO_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parametros (NAO calibrados) ----
  const MUNDO = 'oceano';
  const TEMPO_DIA_S = _g(function(){ return Number(C.tempoDiaS) || 90; }, 90);
  const MIN_TAXA = 0.15, LIM_ESTRESSE = 4, PROF_MIN = 2, K_LUZ = 18, LUZ_PAD = 60, F_TEMP = 0.4;
  const ESTAGIOS = ['semente','broto','jovem','adulta','senescente'];
  const NUTR = ['umidade','materiaOrganica','nitrogenio','fosforo','calcio','potassio'];
  const DELTA_CAMPOS = ['nitrogenio','fosforo','calcio','potassio','materiaOrganica'];
  const CEL = 8, K_CONSUMO = 0.006, FATOR_EST = { broto:0.25, jovem:0.5, adulta:1, senescente:0.3 }, K_DEC = 0.08, RETORNO = { materiaOrganica:2.0, nitrogenio:1.2, fosforo:0.4, calcio:0.5, potassio:0.6 }, RELAX = 0.005, ADUBO_MO = 0.3, ADUBO_N = 0.2, MAX_SERES = 40, SERR_MAX = 100, MAX_CEL = 600;
  const MAX_OCEANOS = 12, MAX_PLANTAS_PAD = 150, COLONIA_INICIAL = 12, MAX_DT = 10, MAX_LOG = 30, LIM_COORD = 318, MAX_DISP_TENT = 3;
  const TEMP_REGIAO = { recife_colorido:'quente', jardins_submarinos:'quente', floresta_algas:'amena', planicie_arenosa:'amena', regiao_corais:'quente', campo_cristais:'amena', ruinas_submersas:'amena', naufragio:'amena', caverna_marinha:'amena', canion_submarino:'fria', aguas_profundas:'fria', fonte_termal:'termal', area_vulcanica:'termal', abismo:'fria', ilha_submersa:'quente' };
  const ESP = {
    'capim-marinho':        { nome:'Capim-marinho',        forma:'matinho', needs:{ umidade:50, materiaOrganica:20, nitrogenio:30, fosforo:20, calcio:15, potassio:15 }, luzMin:30, temp:['quente','amena'],          tolSal:100, tolComp:80, dias:{ semente:1, broto:2, jovem:4, adulta:10, senescente:4 }, pSemente:0.30, raioSem:6,  massa:0.5 },
    'alga-verde':           { nome:'Alga verde',           forma:'matinho', needs:{ umidade:50, materiaOrganica:10, nitrogenio:25, fosforo:20, calcio:10, potassio:20 }, luzMin:20, temp:['quente','amena'],          tolSal:100, tolComp:80, dias:{ semente:1, broto:2, jovem:3, adulta:8,  senescente:3 }, pSemente:0.25, raioSem:8,  massa:0.4 },
    'coral-ramificado':     { nome:'Coral ramificado',     forma:'arbusto', needs:{ umidade:50, materiaOrganica:10, nitrogenio:20, fosforo:15, calcio:45, potassio:10 }, luzMin:25, temp:['quente'],                  tolSal:100, tolComp:80, dias:{ semente:2, broto:5, jovem:9, adulta:24, senescente:8 }, pSemente:0.08, raioSem:5,  massa:2 },
    'alga-kelp':            { nome:'Alga kelp',            forma:'arbusto', needs:{ umidade:50, materiaOrganica:25, nitrogenio:35, fosforo:25, calcio:15, potassio:25 }, luzMin:10, temp:['amena','fria'],            tolSal:100, tolComp:80, dias:{ semente:2, broto:4, jovem:7, adulta:16, senescente:6 }, pSemente:0.12, raioSem:6,  massa:1.5 },
    'alga-de-profundidade': { nome:'Alga de profundidade', forma:'matinho', needs:{ umidade:50, materiaOrganica:15, nitrogenio:20, fosforo:15, calcio:10, potassio:10 }, luzMin:2,  temp:['fria','amena','termal'],   tolSal:100, tolComp:80, dias:{ semente:2, broto:4, jovem:6, adulta:14, senescente:5 }, pSemente:0.15, raioSem:7,  massa:0.6 }
  };
  const ESP_IDS = Object.keys(ESP);
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  // ---- ativa o mundo `oceano` na E2 (re-registro 'configurado'); desativar() restaura 'planejado' ----
  let mundoOk = false, estadoAntes = null;
  function configAtual(){ return _g(function(){ return E.config(MUNDO); }, null); }
  function ativarMundo(){
    const c = configAtual(); if(!c) return { ok:false, motivo:'mundo_nao_registrado' };
    if(c.estado !== 'planejado'){ mundoOk = true; return { ok:true, jaAtivo:true }; }
    estadoAntes = copia(c); const d = copia(c); d.estado = 'configurado'; d.especies = ESP_IDS.slice(); d.orcamento = { raio:60, intervaloS:2, maxPlantasAtivas:MAX_PLANTAS_PAD };
    E.desregistrarMundo(MUNDO); const r = E.registrarMundo(d);
    if(!r.ok){ E.registrarMundo(estadoAntes); mundoOk = false; return { ok:false, motivo:r.motivo || 'registro_recusado' }; }
    mundoOk = true; return { ok:true };
  }
  function desativarMundo(){ const c = configAtual(); if(!c || !estadoAntes) return false; E.desregistrarMundo(MUNDO); const r = E.registrarMundo(estadoAntes); mundoOk = false; return !!r.ok; }
  const ativ = ativarMundo(); if(!ativ.ok){ try{ window.ECOLOGIA_OCEANO_ATIVA = false; }catch(_){} return; }
  // ---- estado ----
  let consumidoTotal = 0, aduboTotal = 0, decompostoTotal = 0, fonteFn = null, pontoFn = null, rngFn = null, passos = 0, diasTotal = 0, mortes = 0, dispersoes = 0, ignorados = 0, semeadas = 0, proxId = 1, vistoSeq = 0, expulsos = 0;
  const oceanos = new Map();                            // id -> { id, plantas:Map, celulas:Map, semeado, dias, visto }
  const log = [];
  function registrar(e){ log.push(e); if(log.length > MAX_LOG) log.shift(); }
  // ---- visual (E7b-3): espelha as plantas vivas do oceano atual na vegetacao da E4 (sem malhas novas aqui; a E4 cria no max. 3 InstancedMesh) ----
  const KILL_VIS = /[?&]ecologiaOceanoVisualV375=off/.test(_g(function(){ return location.search; }, ''));
  let Vv = window.ECOLOGIA_VEGETACAO_V1 || null;
  const ESC_EST = { broto:0.35, jovem:0.65, adulta:1, senescente:0.8 };
  const visMap = new Map();                           // id da planta -> { vid, estagio, saude }
  let visOc = null, visDesenhadas = 0, visRemovidas = 0, visLimpezas = 0, cenaReg = false; const visFalhas = {};
  function registrarCena(){ if(cenaReg || !Vv || typeof Vv.definirCena !== 'function') return cenaReg; cenaReg = !!_g(function(){ return Vv.definirCena(MUNDO, function(){ return typeof window.cenaOceanoV375 === 'function' ? window.cenaOceanoV375() : null; }); }, false); return cenaReg; }
  function visOk(){ return !KILL_VIS && !!Vv && typeof Vv.plantar === 'function' && typeof Vv.remover === 'function' && typeof Vv.limpar === 'function'; }
  function visFalha(m){ visFalhas[m] = (visFalhas[m] || 0) + 1; }
  function saudeDe(p){ const b = Math.round(Math.max(0, Math.min(1, Number(p.taxa) || 0)) * 100); return p.estagio === 'senescente' ? Math.min(b, 45) : b; }
  function visTirar(pid){ const r = visMap.get(pid); if(!r) return; visMap.delete(pid); if(_g(function(){ return Vv.remover(r.vid); }, false)) visRemovidas++; }
  function visLimparTudo(){ if(visOk()) _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visOc = null; }
  function sincronizarVisual(c){
    if(!visOk() || !c) return 0;
    try{ registrarCena();
      if(visOc !== c.id){ _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visOc = c.id; visLimpezas++; }
      Array.from(visMap.keys()).forEach(function(pid){ if(!c.plantas.has(pid)) visTirar(pid); });
      c.plantas.forEach(function(p, pid){
        const r = visMap.get(pid);
        if(p.estagio === 'semente'){ if(r) visTirar(pid); return; }
        const sd = saudeDe(p);
        if(r && r.estagio === p.estagio){ if(Math.abs(r.saude - sd) >= 5 && typeof Vv.definirSaude === 'function' && _g(function(){ return Vv.definirSaude(r.vid, sd); }, false)) r.saude = sd; return; }
        if(r) visTirar(pid);
        const pt = ponto(p.x, p.z); if(!pt){ visFalha('sem_fundo'); return; }
        const op = { escala:(ESC_EST[p.estagio] || 1) * (0.9 + (pid % 5) * 0.05), saude:sd, y:-pt.prof };   // y = fundo (superficie em y = 0)
        const res = _g(function(){ return Vv.plantar(MUNDO, ESP[p.esp].forma, p.x, p.z, op); }, null);
        if(res && res.ok){ visMap.set(pid, { vid:res.id, estagio:p.estagio, saude:sd }); visDesenhadas++; } else visFalha(res && res.motivo ? res.motivo : 'erro');
      });
    }catch(_){ visFalha('excecao'); }
    return visMap.size;
  }
  // ---- save aditivo (E7b-3): estadoJogador.ecologiaOceanoV375, por CELULA; so plantas e deltas de nutrientes ----
  const KILL_SAVE = /[?&]ecologiaOceanoSaveV375=off/.test(_g(function(){ return location.search; }, ''));
  const SAVE_CHAVE = 'ecologiaOceanoV375', SAVE_INT_S = 30, SAVE_MAX_OC = 8, SAVE_MAX_CEL = 200, SAVE_VER = 1;
  let storeFn = null, relogioFn = null, saveCarregado = false, saveSujo = false, saveUltimo = -1e9, saveGravacoes = 0, saveCarregadas = 0, saveErros = 0;
  function agoraS(){ return relogioFn ? relogioFn() : Date.now() / 1000; }
  function storeLer(){ if(storeFn) return _g(storeFn.ler, null); return _g(function(){ return (typeof window.estadoJogador === 'object' && window.estadoJogador) ? window.estadoJogador[SAVE_CHAVE] : null; }, null); }
  function storeGravar(d){ if(storeFn) return !!_g(function(){ return storeFn.gravar(d); }, false); return _g(function(){ const st = window.estadoJogador; if(typeof st !== 'object' || !st) return false; st[SAVE_CHAVE] = d; return true; }, false); }   // o autosave do jogo (15 s, pagehide, visibilitychange) grava o estadoJogador inteiro
  function r2(v, n){ const k = Math.pow(10, n); return Math.round(v * k) / k; }
  function serializar(){
    const lista = Array.from(oceanos.values()).filter(function(c){ return c.plantas.size || c.celulas.size || c.semeado; }).sort(function(a, b){ return b.visto - a.visto; }).slice(0, SAVE_MAX_OC), out = { v:SAVE_VER, oc:{} };
    lista.forEach(function(c){
      const p = [], q = [];
      c.plantas.forEach(function(x){ p.push([ESP_IDS.indexOf(x.esp), r2(x.x, 2), r2(x.z, 2), ESTAGIOS.indexOf(x.estagio), r2(x.prog, 3), r2(x.estresse, 2)]); });
      const cs = []; c.celulas.forEach(function(v, k){ const m = Math.abs(v.nitrogenio) + Math.abs(v.fosforo) + Math.abs(v.calcio) + Math.abs(v.potassio) + Math.abs(v.materiaOrganica) + v.serr; if(m >= 0.05) cs.push({ k:k, v:v, m:m }); });
      cs.sort(function(a, b){ return b.m - a.m; }).slice(0, SAVE_MAX_CEL).forEach(function(e){ q.push([e.k, r2(e.v.nitrogenio, 3), r2(e.v.fosforo, 3), r2(e.v.calcio, 3), r2(e.v.potassio, 3), r2(e.v.materiaOrganica, 3), r2(e.v.serr, 3)]); });
      out.oc[String(c.id)] = { d:r2(c.dias, 3), s:c.semeado ? 1 : 0, p:p, q:q };
    }); return out;
  }
  function num(v, a, b, d){ return clamp(v, a, b, d); }
  function carregarDe(d){
    let n = 0; if(!d || typeof d !== 'object' || d.v !== SAVE_VER || !d.oc || typeof d.oc !== 'object' || Array.isArray(d.oc)) return 0;
    Object.keys(d.oc).slice(0, SAVE_MAX_OC).reverse().forEach(function(id){   // do mais antigo ao mais recente: o mais recente fica com o maior `visto`
      const r = d.oc[id]; if(!/^[A-Za-z0-9:_-]{1,48}$/.test(id) || !r || typeof r !== 'object' || oceanos.has(id) || oceanos.size >= MAX_OCEANOS) return;
      const c = oc(id, true); if(!c) return; c.dias = num(r.d, 0, 1e6, 0); c.semeado = r.s === 1;
      (Array.isArray(r.p) ? r.p : []).slice(0, MAX_PLANTAS_PAD).forEach(function(a){
        if(!Array.isArray(a) || a.length < 6) return; const ei = Math.floor(Number(a[0])), si = Math.floor(Number(a[3])); if(!(ei >= 0 && ei < ESP_IDS.length) || !(si >= 0 && si < ESTAGIOS.length)) return;
        const x = Number(a[1]), z = Number(a[2]); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD || typeof a[1] === 'boolean' || typeof a[2] === 'boolean') return;
        const pid = proxId++; c.plantas.set(pid, { id:pid, esp:ESP_IDS[ei], x:x, z:z, estagio:ESTAGIOS[si], prog:num(a[4], 0, 1000, 0), estresse:num(a[5], 0, 1000, 0), taxa:1, limitante:null });
      });
      (Array.isArray(r.q) ? r.q : []).slice(0, MAX_CEL).forEach(function(a){
        if(!Array.isArray(a) || a.length < 7 || typeof a[0] !== 'string' || !/^-?\d{1,6},-?\d{1,6}$/.test(a[0])) return;
        c.celulas.set(a[0], { nitrogenio:num(a[1], -100, 100, 0), fosforo:num(a[2], -100, 100, 0), calcio:num(a[3], -100, 100, 0), potassio:num(a[4], -100, 100, 0), materiaOrganica:num(a[5], -100, 100, 0), serr:num(a[6], 0, SERR_MAX, 0) });
      }); n++;
    }); return n;
  }
  function carregarSave(){ if(saveCarregado || KILL_SAVE) return 0; saveCarregado = true; const n = _g(function(){ return carregarDe(storeLer()); }, 0); saveCarregadas += n; return n; }
  // NUNCA grava antes de ter lido o save (pagehide/aoSair em sessao sem oceano apagaria o que existe); a escrita e limitada a 1 a cada SAVE_INT_S s, salvo `forcar`
  function salvar(forcar){
    if(KILL_SAVE || !saveCarregado || (!saveSujo && !forcar)) return false; if(!forcar && agoraS() - saveUltimo < SAVE_INT_S) return false;
    const ok = storeGravar(serializar()); if(ok){ saveSujo = false; saveUltimo = agoraS(); saveGravacoes++; } else saveErros++; return ok;
  }
  function marcarSujo(c){ if(c) c.visto = ++vistoSeq; saveSujo = true; }
  function fonte(){ if(fonteFn) return fonteFn; return typeof window.oceanoV375 === 'function' ? window.oceanoV375 : null; }
  function ler(){ const f = fonte(); if(!f) return null; const L = _g(f, null); return (L && typeof L === 'object') ? L : null; }
  function ponto(x, z){ const f = pontoFn || (typeof window.oceanoPontoV375 === 'function' ? window.oceanoPontoV375 : null); if(!f) return null; const p = _g(function(){ return f(x, z); }, null); if(!p || typeof p !== 'object' || !isFinite(Number(p.prof))) return null; return { prof:Number(p.prof), zona:p.zona || null, regiao:p.regiao || null, dentroMundo:p.dentroMundo !== false }; }
  function rnd(){ return rngFn ? rngFn() : Math.random(); }
  function maxPlantas(){ const c = configAtual(); return c && c.orcamento ? c.orcamento.maxPlantasAtivas : MAX_PLANTAS_PAD; }
  function luzSup(){ const c = configAtual(); return clamp(c && c.extras ? c.extras.luminosidade : undefined, 0, 100, LUZ_PAD); }
  function luzEm(prof){ const p = clamp(prof, 0, 1000, 0); return luzSup() * Math.exp(-p / K_LUZ); }
  function celulaDe(id){ return String(id).replace(/#[^#]*$/, ''); }
  function oc(id, criar){
    const k = celulaDe(id); let c = oceanos.get(k);
    if(c){ c.visto = ++vistoSeq; return c; }
    if(!criar) return null;
    if(oceanos.size >= MAX_OCEANOS){ let kx = null, v = Infinity; oceanos.forEach(function(o, kk){ if(o.visto < v){ v = o.visto; kx = kk; } }); if(kx !== null){ oceanos.delete(kx); expulsos++; } }
    c = { id:k, plantas:new Map(), celulas:new Map(), semeado:false, dias:0, visto:++vistoSeq }; oceanos.set(k, c); return c;
  }
  // ---- avaliacao: nutriente limitante, LUZ da profundidade, TEMPERATURA da regiao ----
  function avaliar(espId, ind, luz, temp){
    const e = ESP[espId]; if(!e || !ind || typeof ind !== 'object') return null;
    let taxa = 1, lim = null;
    NUTR.forEach(function(k){ const need = e.needs[k]; const r = need > 0 ? Math.min(1, clamp(ind[k], 0, 100, 0) / need) : 1; if(r < taxa){ taxa = r; lim = k; } });
    const l = clamp(luz, 0, 100, luzSup()); if(e.luzMin > 0){ const f = Math.min(1, l / e.luzMin); if(f < taxa){ taxa = f; lim = 'luminosidade'; } }
    if(temp && e.temp.indexOf(temp) < 0 && F_TEMP < taxa){ taxa = F_TEMP; lim = 'temperatura'; }
    const sal = clamp(ind.salinidade, 0, 100, 0); if(sal > e.tolSal){ const f = Math.max(0, 1 - (sal - e.tolSal) / 30); if(f < taxa){ taxa = f; lim = 'salinidade'; } }
    const comp = clamp(ind.compactacao, 0, 100, 0); if(comp > e.tolComp){ const f = Math.max(0, 1 - (comp - e.tolComp) / 40); if(f < taxa){ taxa = f; lim = 'compactacao'; } }
    return { taxa:taxa, limitante:taxa >= 1 ? null : lim, germina:taxa >= MIN_TAXA };
  }
  // ---- nutrientes proprios do oceano: celulas de CEL u, deltas sobre o substrato da E3 ----
  function chaveCel(x, z){ return Math.floor(x / CEL) + ',' + Math.floor(z / CEL); }
  function celula(c, x, z, criar){ if(!c) return null; const k = chaveCel(x, z); let q = c.celulas.get(k); if(!q && criar){ if(c.celulas.size >= MAX_CEL) return null; q = { nitrogenio:0, fosforo:0, calcio:0, potassio:0, materiaOrganica:0, serr:0 }; c.celulas.set(k, q); } return q || null; }
  function indEm(x, z, c){
    const r = _g(function(){ return N.indicadoresEm(MUNDO, x, z); }, null); if(!r || !r.indicadores) return null;
    const q = celula(c, x, z, false); if(!q) return r.indicadores; const ind = {}; Object.keys(r.indicadores).forEach(function(k){ ind[k] = r.indicadores[k]; });
    DELTA_CAMPOS.forEach(function(k){ if(q[k]) ind[k] = Math.max(0, Math.min(100, (Number(ind[k]) || 0) + q[k])); }); return ind;
  }
  function avaliarEm(espId, x, z, c){
    const pt = ponto(x, z); if(!pt) return null; const i = indEm(x, z, c); if(!i) return null;
    const a = avaliar(espId, i, luzEm(pt.prof), TEMP_REGIAO[pt.regiao] || null); if(a){ a.prof = pt.prof; a.regiao = pt.regiao; } return a;
  }
  function somar(c, x, z, campo, v){ const q = celula(c, x, z, true); if(!q || !isFinite(v) || v === 0) return 0; const base = _g(function(){ return N.indicadoresEm(MUNDO, x, z).indicadores[campo]; }, 50), b = clamp(base, 0, 100, 50), a = q[campo]; q[campo] = Math.max(-b, Math.min(100 - b, a + v)); return q[campo] - a; }
  function consumir(c, p, d){
    const e = ESP[p.esp], f = (FATOR_EST[p.estagio] || 0) * e.massa * d * K_CONSUMO; if(f <= 0) return 0; let tot = 0;
    ['nitrogenio','fosforo','calcio','potassio'].forEach(function(k){ const r = somar(c, p.x, p.z, k, -e.needs[k] * f); tot += -r; }); consumidoTotal += tot; return tot;
  }
  function decompor(c, d){
    c.celulas.forEach(function(q, k){
      if(q.serr > 0){ const dec = q.serr * (1 - Math.exp(-K_DEC * d)); q.serr -= dec; if(q.serr < 0.01) q.serr = 0; decompostoTotal += dec; const xy = k.split(','), x = (Number(xy[0]) + 0.5) * CEL, z = (Number(xy[1]) + 0.5) * CEL; Object.keys(RETORNO).forEach(function(n){ somar(c, x, z, n, RETORNO[n] * dec); }); }
      const fr = 1 - Math.exp(-RELAX * d); DELTA_CAMPOS.forEach(function(n){ if(q[n]) q[n] -= q[n] * fr; });
    });
  }
  // cardumes e criaturas vivas adubam (excrecao) a celula onde estao; tubaroes/hostis nao
  function adubar(c, L, d){
    let n = 0; (Array.isArray(L.seres) ? L.seres : []).slice(0, MAX_SERES).forEach(function(s){
      if(!s || typeof s !== 'object' || (s.k !== 'cardume' && s.k !== 'criatura')) return; const x = Number(s.x), z = Number(s.z); if(!isFinite(x) || !isFinite(z)) return;
      const m = somar(c, x, z, 'materiaOrganica', ADUBO_MO * d), nn = somar(c, x, z, 'nitrogenio', ADUBO_N * d); aduboTotal += m + nn; n++;
    }); return n;
  }
  // ---- plantas ----
  function semearEm(c, espId, x, z, estagio){
    if(!ESP[espId]) return { ok:false, motivo:'especie_desconhecida' };
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD) return { ok:false, motivo:'posicao_invalida' };
    const pt = ponto(x, z); if(!pt) return { ok:false, motivo:'sem_ponto' };
    if(pt.dentroMundo === false) return { ok:false, motivo:'fora_do_mundo' };
    if(pt.prof < PROF_MIN) return { ok:false, motivo:'fora_da_agua' };
    if(c.plantas.size >= maxPlantas()) return { ok:false, motivo:'capacidade' };
    const a = avaliarEm(espId, x, z, c); if(!a) return { ok:false, motivo:'sem_solo' };
    const est = ESTAGIOS.indexOf(estagio) >= 0 ? estagio : 'semente', id = proxId++;
    c.plantas.set(id, { id:id, esp:espId, x:x, z:z, estagio:est, prog:0, estresse:0, taxa:a.taxa, limitante:a.limitante }); semeadas++;
    return { ok:true, id:id, taxa:a.taxa, limitante:a.limitante, germina:a.germina };
  }
  function semear(espId, x, z, op){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    const L = ler(); if(!L || L.dentro !== true || L.id === null || L.id === undefined) return { ok:false, motivo:'fora_de_oceano' };
    carregarSave(); const c = oc(String(L.id), true); if(!c) return { ok:false, motivo:'capacidade_oceanos' }; const r = semearEm(c, espId, x, z, op && op.estagio); if(r.ok){ marcarSujo(c); sincronizarVisual(c); } return r;
  }
  function morrer(c, p, motivo){
    c.plantas.delete(p.id); mortes++; const massa = ESP[p.esp].massa * (p.estagio === 'broto' ? 0.35 : p.estagio === 'jovem' ? 0.7 : 1);
    const q = celula(c, p.x, p.z, true), s = q ? Math.min(SERR_MAX - q.serr, massa) : 0; if(q) q.serr += s; registrar({ tipo:'morte', esp:p.esp, motivo:motivo, serr:arred(s || 0) });
  }
  function dispersar(c, p){
    const e = ESP[p.esp]; if(c.plantas.size >= maxPlantas()) return false;
    for(let t = 0; t < MAX_DISP_TENT; t++){
      const ang = rnd() * Math.PI * 2, d = 1 + rnd() * Math.max(0, e.raioSem - 1), x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
      const a = avaliarEm(p.esp, x, z, c); if(!a || !a.germina) continue;
      const r = semearEm(c, p.esp, x, z, 'semente'); if(r.ok){ dispersoes++; return true; }
    }
    return false;
  }
  function passoDia(c, d){
    Array.from(c.plantas.values()).forEach(function(p){
      if(!c.plantas.has(p.id)) return; const e = ESP[p.esp];
      const a = avaliarEm(p.esp, p.x, p.z, c); if(a){ p.taxa = a.taxa; p.limitante = a.limitante; }
      if(p.estagio !== 'semente') consumir(c, p, d);
      if(p.estagio === 'semente'){
        p.prog += d; if(p.prog >= e.dias.semente){ if(p.taxa >= MIN_TAXA){ p.estagio = 'broto'; p.prog = 0; } else { c.plantas.delete(p.id); registrar({ tipo:'semente_falha', esp:p.esp, limitante:p.limitante }); } }
      } else if(p.estagio === 'senescente'){
        p.prog += d; if(p.prog >= e.dias.senescente) morrer(c, p, 'velhice');
      } else {
        if(p.taxa < MIN_TAXA){ p.estresse += d; if(p.estresse >= LIM_ESTRESSE){ morrer(c, p, 'estresse:' + p.limitante); return; } }
        else { p.estresse = Math.max(0, p.estresse - d * 0.5); p.prog += d * p.taxa; if(p.prog >= e.dias[p.estagio]){ p.prog = 0; p.estagio = ESTAGIOS[ESTAGIOS.indexOf(p.estagio) + 1]; } }
        if(p.estagio === 'adulta' && rnd() < e.pSemente * p.taxa * d) dispersar(c, p);
      }
    });
  }
  // ---- colonizacao inicial determinista por oceano (mesmo id = mesmas posicoes/especies); usa os grupos de flora do layout como manchas ----
  function hash(s){ s = String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function colonizar(c, L){
    if(c.semeado) return 0; c.semeado = true; const R = mulberry(hash('oc:' + c.id)), gr = (Array.isArray(L.grupos) ? L.grupos : []).filter(function(g){ return g && isFinite(Number(g.x)) && isFinite(Number(g.z)); }); let n = 0;
    for(let i = 0; i < COLONIA_INICIAL * 6 && n < COLONIA_INICIAL; i++){
      let x, z; if(gr.length){ const g = gr[Math.floor(R() * gr.length) % gr.length], r = clamp(g.raio, 1, 40, 5); x = Number(g.x) + (R() * 2 - 1) * r; z = Number(g.z) + (R() * 2 - 1) * r; } else { x = (R() * 2 - 1) * 280; z = (R() * 2 - 1) * 280; }
      const esp = ESP_IDS[Math.floor(R() * ESP_IDS.length) % ESP_IDS.length], estg = R() < 0.5 ? 'jovem' : 'broto';
      const a = avaliarEm(esp, x, z, c); if(!a || !a.germina) continue; const r2 = semearEm(c, esp, x, z, estg); if(r2.ok) n++;
    }
    registrar({ tipo:'colonizacao', oceano:c.id, plantas:n }); return n;
  }
  // ---- passo (chamado pela E2 a cada ~2 s, so com o mundo `oceano` ativo) ----
  function passo(m, dt){
    if(!ligada() || m !== MUNDO || !mundoOk) return null;
    const L = ler(); if(!L || L.dentro !== true || L.id === null || L.id === undefined) return null;
    if(!pontoFn && typeof window.oceanoPontoV375 !== 'function'){ ignorados++; return null; }
    carregarSave(); const c = oc(String(L.id), true); if(!c) return null;
    const dias = clamp(dt, 0, MAX_DT, 0) / TEMPO_DIA_S; passos++;
    const col = colonizar(c, L); if(col > 0) marcarSujo(c);
    if(dias <= 0){ sincronizarVisual(c); return { oceano:String(L.id), celula:c.id, plantas:c.plantas.size, colonizadas:col }; }
    c.dias += dias; diasTotal += dias; const ad = adubar(c, L, dias); passoDia(c, dias); decompor(c, dias); sincronizarVisual(c); marcarSujo(c); salvar(false);
    return { oceano:String(L.id), celula:c.id, plantas:c.plantas.size, colonizadas:col, adubados:ad };
  }
  function listar(id){
    const out = []; oceanos.forEach(function(c, k){ if(id !== undefined && celulaDe(id) !== k) return; c.plantas.forEach(function(p){ out.push({ oceano:k, id:p.id, esp:p.esp, estagio:p.estagio, x:arred(p.x), z:arred(p.z), taxa:arred(p.taxa), limitante:p.limitante }); }); }); return out;
  }
  function limpar(id){ carregarSave(); const n0 = oceanos.size; let r; saveSujo = true; if(id === undefined){ oceanos.clear(); r = n0; } else r = oceanos.delete(celulaDe(id)) ? 1 : 0; if(r && (id === undefined || celulaDe(id) === visOc)) visLimparTudo(); return r; }
  E.assinar('oceano-e7b2', { passo:function(id, dt){ passo(id, dt); }, aoSair:function(id){ if(id === undefined || id === MUNDO) salvar(true); } }, { mundos:[MUNDO] });
  try{ if(typeof window.addEventListener === 'function') window.addEventListener('pagehide', function(){ salvar(true); }); }catch(_){}
  const API = {
    versao:VERSAO, passo:passo, semear:semear, avaliar:avaliar, luzEm:luzEm,
    avaliarEm:function(e, x, z){ const L = ler(); return avaliarEm(e, Number(x), Number(z), L && L.dentro ? oc(String(L.id), false) : null); },
    indicadoresEm:function(x, z){ const L = ler(); const i = indEm(Number(x), Number(z), L && L.dentro ? oc(String(L.id), false) : null); return i ? copia(i) : null; },
    celulaEm:function(id, x, z){ const q = celula(oc(String(id), false), Number(x), Number(z), false); return q ? copia(q) : null; },
    listar:listar, limpar:limpar, serializar:serializar, carregar:carregarDe, salvar:salvar, especies:function(){ return copia(ESP); }, especieIds:function(){ return ESP_IDS.slice(); },
    parametros:function(){ return copia({ MUNDO:MUNDO, TEMPO_DIA_S:TEMPO_DIA_S, MIN_TAXA:MIN_TAXA, LIM_ESTRESSE:LIM_ESTRESSE, PROF_MIN:PROF_MIN, K_LUZ:K_LUZ, F_TEMP:F_TEMP, MAX_OCEANOS:MAX_OCEANOS, MAX_PLANTAS_PAD:MAX_PLANTAS_PAD, COLONIA_INICIAL:COLONIA_INICIAL, MAX_DT:MAX_DT, CEL:CEL, MAX_CEL:MAX_CEL, K_CONSUMO:K_CONSUMO, K_DEC:K_DEC, RETORNO:RETORNO, RELAX:RELAX, ADUBO_MO:ADUBO_MO, ADUBO_N:ADUBO_N }); },
    diagnostico:function(){
      const f = fonte(), L = ler(), por = {}; oceanos.forEach(function(c, k){ por[k] = { plantas:c.plantas.size, semeado:c.semeado, dias:arred(c.dias), celulas:c.celulas.size }; });
      return { versao:VERSAO, ativa:ligada(), mundoAtivado:mundoOk, estadoMundo:_g(function(){ return E.config(MUNDO).estado; }, null), fonteOceano:fonteFn ? 'teste' : (f ? 'jogo' : 'indisponivel'), pontoDisponivel:!!(pontoFn || typeof window.oceanoPontoV375 === 'function'), dentro:!!(L && L.dentro), oceanoAtual:L && L.dentro ? String(L.id) : null,
        passos:passos, diasSimulados:arred(diasTotal), semeadas:semeadas, mortes:mortes, dispersoes:dispersoes, ignorados:ignorados, expulsos:expulsos, save:{ ativo:!KILL_SAVE, carregado:saveCarregado, sujo:saveSujo, gravacoes:saveGravacoes, oceanosCarregados:saveCarregadas, erros:saveErros, intervaloS:SAVE_INT_S }, visual:visOk(), visualInfo:{ oceano:visOc, desenhadasAgora:visMap.size, desenhadasTotal:visDesenhadas, removidas:visRemovidas, limpezas:visLimpezas, falhas:copia(visFalhas), kill:KILL_VIS, e4:!!Vv, cenaRegistrada:cenaReg }, luminosidadeSuperficie:luzSup(), consumidoTotal:arred(consumidoTotal), decompostoTotal:arred(decompostoTotal), aduboTotal:arred(aduboTotal), oceanos:por, ultimos:copia(log),
        assinaturaOk:_g(function(){ return E.diagnostico().assinantes > 0; }, false) };
    },
    desativarMundo:desativarMundo, ativarMundo:ativarMundo,
    _fonte:function(fn){ const a = fonteFn; fonteFn = typeof fn === 'function' ? fn : null; return a; },
    _ponto:function(fn){ const a = pontoFn; pontoFn = typeof fn === 'function' ? fn : null; return a; },
    _rng:function(fn){ const a = rngFn; rngFn = typeof fn === 'function' ? fn : null; return a; },
    _save:function(s, rel){ const a = { s:storeFn, r:relogioFn }; storeFn = s || null; relogioFn = typeof rel === 'function' ? rel : null; saveCarregado = false; saveSujo = false; saveUltimo = -1e9; return a; },
    _visual:function(v){ const a = Vv; Vv = v || null; cenaReg = false; visMap.clear(); visOc = null; return a; },
    _reset:function(){ visLimparTudo(); visDesenhadas = 0; visRemovidas = 0; visLimpezas = 0; Object.keys(visFalhas).forEach(function(k){ delete visFalhas[k]; }); saveSujo = false; saveCarregado = false; saveUltimo = -1e9; oceanos.clear(); log.length = 0; consumidoTotal = 0; aduboTotal = 0; decompostoTotal = 0; expulsos = 0; }
  };
  window.ECOLOGIA_OCEANO_V1 = Object.freeze(API);
  window.ecologiaOceanoV375 = function(){ return API.diagnostico(); };
  window.ecologiaOceanoSemearV375 = function(esp){ const p = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, null); if(!p) return { ok:false, motivo:'sem_avatar' }; return API.semear(esp || 'alga-verde', p.x, p.z, { estagio:'broto' }); };
  // ---- suite (Node/navegador): nao toca no jogo real; usa fonte e ponto simulados ----
  window.testarEcologiaOceanoV375 = function(){
    const R = [], MS = MUNDO;
    function t(nome, f){ let ok = false, err = null; try{ ok = !!f(); }catch(e){ err = String(e && e.message || e); } R.push({ nome:nome, ok:ok, erro:err }); }
    let seres = [], grupos = [{ id:'g0', flora:'alga', regiao:'recife_colorido', x:20, z:20, y:-10, raio:15, qtd:10 }, { id:'g1', flora:'alga', regiao:'floresta_algas', x:-60, z:40, y:-30, raio:20, qtd:10 }];
    let idAtual = 'c1#1', regiaoPt = 'recife_colorido', profPt = 10;
    function fonteCom(){ API._fonte(function(){ return { dentro:true, id:idAtual, grupos:grupos, seres:seres }; }); API._ponto(function(x, z){ return { prof:profPt + (Math.abs(x) > 200 ? 5 : 0), zona:'recife', regiao:regiaoPt, dentroMundo:Math.abs(x) <= 320 && Math.abs(z) <= 320 }; }); }
    function limpa(){ API._reset(); N.limpar(MS); API._fonte(null); API._ponto(null); API._rng(null); seres = []; idAtual = 'c1#1'; regiaoPt = 'recife_colorido'; profPt = 10; MEM.d = null; MEM.n = 0; MEM.falha = false; TEMPO = 1000; API._save(MEM, function(){ return TEMPO; }); API._visual(STUB); STUB.st.plantas.clear(); STUB.st.chamadas.length = 0; STUB.st.recusa = null; }
    function avanca(n, dt){ for(let i = 0; i < n; i++) API.passo(MS, dt || 9); }
    const STUB = (function(){ const st = { chamadas:[], plantas:new Map(), prox:1, recusa:null }; return { st:st, plantar:function(m, f, x, z, op){ st.chamadas.push(['plantar', m, f, x, z, op]); if(st.recusa) return { ok:false, motivo:st.recusa }; const id = st.prox++; st.plantas.set(id, { m:m, f:f, x:x, z:z, op:op, saude:op && op.saude }); return { ok:true, id:id }; }, remover:function(id){ st.chamadas.push(['remover', id]); return st.plantas.delete(id); }, definirCena:function(m, fn){ st.chamadas.push(['cena', m, fn]); st.cenaFn = fn; return true; }, limpar:function(m){ st.chamadas.push(['limpar', m]); const n = st.plantas.size; st.plantas.clear(); return n; }, definirSaude:function(id, v){ st.chamadas.push(['saude', id, v]); const p = st.plantas.get(id); if(!p) return false; p.saude = v; return true; } }; })();
    const MEM = { d:null, n:0, falha:false, ler:function(){ return MEM.d; }, gravar:function(d){ if(MEM.falha) return false; MEM.d = JSON.parse(JSON.stringify(d)); MEM.n++; return true; } }; let TEMPO = 1000; const antSave = API._save(MEM, function(){ return TEMPO; }), antVis = API._visual(STUB);
    limpa();
    t('mundo oceano configurado na E2 com as 5 especies', function(){ const c = E.config(MS); return c && c.estado === 'configurado' && c.especies.length === 5; });
    t('luz decai com a profundidade', function(){ return API.luzEm(0) > API.luzEm(10) && API.luzEm(10) > API.luzEm(40) && API.luzEm(70) < 3; });
    t('avaliar: coral raso e quente prospera; fundo profundo limita por luminosidade', function(){ const i = { umidade:100, materiaOrganica:35, nitrogenio:40, fosforo:35, calcio:50, potassio:45, salinidade:85, compactacao:25 }; const a = API.avaliar('coral-ramificado', i, API.luzEm(5), 'quente'), b = API.avaliar('coral-ramificado', i, API.luzEm(50), 'quente'); return a.taxa === 1 && !b.germina && b.limitante === 'luminosidade'; });
    t('temperatura incompativel limita (kelp em agua quente)', function(){ const i = { umidade:100, materiaOrganica:35, nitrogenio:40, fosforo:35, calcio:50, potassio:45, salinidade:85, compactacao:25 }; const a = API.avaliar('alga-kelp', i, 30, 'quente'), b = API.avaliar('alga-kelp', i, 30, 'fria'); return a.limitante === 'temperatura' && a.taxa <= 0.4 + 1e-9 && b.taxa === 1; });
    t('especie desconhecida e indicadores invalidos: null', function(){ return API.avaliar('xyz', {}, 10, null) === null && API.avaliar('alga-verde', null, 10, null) === null; });
    t('semear fora do oceano / mundo desligado recusa', function(){ API._fonte(function(){ return { dentro:false, id:null }; }); const a = API.semear('alga-verde', 0, 0); API._fonte(function(){ return null; }); const b = API.semear('alga-verde', 0, 0); API._fonte(null); return a.motivo === 'fora_de_oceano' && b.motivo === 'fora_de_oceano'; });
    t('semear: especie, posicao, raso, fora do mundo e sem ponto', function(){ fonteCom(); const a = API.semear('xyz', 0, 0), b = API.semear('alga-verde', NaN, 0), c2 = (profPt = 1, API.semear('alga-verde', 0, 0)), d = (profPt = 10, API.semear('alga-verde', 319, 0)); API._ponto(null); const e2 = API.semear('alga-verde', 0, 0); limpa(); return a.motivo === 'especie_desconhecida' && b.motivo === 'posicao_invalida' && c2.motivo === 'fora_da_agua' && d.motivo === 'posicao_invalida' && e2.motivo === 'sem_ponto'; });
    t('semear ok no recife e listar', function(){ fonteCom(); const r = API.semear('alga-verde', 5, 5, { estagio:'adulta' }); const l = API.listar('c1#1'); limpa(); return r.ok === true && l.length === 1 && l[0].estagio === 'adulta'; });
    t('passo so no mundo oceano e so dentro do oceano', function(){ fonteCom(); const a = API.passo('hub', 9), b = API.passo(MS, 9); API._fonte(function(){ return { dentro:false }; }); const c2 = API.passo(MS, 9); limpa(); return a === null && b && b.oceano === 'c1#1' && c2 === null; });
    t('colonizacao inicial: ate 12 plantas, deterministica pelo id, so uma vez', function(){ fonteCom(); const a = API.passo(MS, 0); const l1 = JSON.stringify(API.listar('c1#1').map(function(p){ return [p.esp, p.x, p.z]; })); const n1 = API.listar('c1#1').length; API.passo(MS, 0); const n2 = API.listar('c1#1').length; limpa(); fonteCom(); API.passo(MS, 0); const l2 = JSON.stringify(API.listar('c1#1').map(function(p){ return [p.esp, p.x, p.z]; })); limpa(); return a.colonizadas > 0 && n1 <= 12 && n1 === n2 && l1 === l2; });
    t('celulas diferentes tem estados separados', function(){ fonteCom(); API.passo(MS, 0); idAtual = 'c2#1'; API.passo(MS, 0); const d = API.diagnostico(); limpa(); return Object.keys(d.oceanos).length === 2; });
    t('E7b-3 visitas diferentes da MESMA celula compartilham o estado (a visita sobe a cada mergulho): plantas preservadas, sem nova colonizacao', function(){ fonteCom(); API.passo(MS, 0); const l1 = JSON.stringify(API.listar('c1#1').map(function(p){ return [p.esp, p.x, p.z]; })); idAtual = 'c1#2'; const r = API.passo(MS, 0); const d = API.diagnostico(), l2 = JSON.stringify(API.listar('c1#2').map(function(p){ return [p.esp, p.x, p.z]; })); limpa(); return Object.keys(d.oceanos).length === 1 && r.colonizadas === 0 && l1 === l2 && l1.length > 2; });
    t('crescimento: broto vira adulta com dias; taxa em [0,1]', function(){ fonteCom(); API.semear('alga-verde', 5, 5, { estagio:'broto' }); API._rng(function(){ return 0.99; }); avanca(100, 10); const p = API.listar('c1#1').filter(function(q){ return q.x === 5; })[0]; limpa(); return p && (p.estagio === 'adulta' || p.estagio === 'senescente') && p.taxa >= 0 && p.taxa <= 1; });
    t('consumo: nutrientes ficam abaixo da base sob a planta adulta', function(){ fonteCom(); API.semear('coral-ramificado', 5, 5, { estagio:'adulta' }); API._rng(function(){ return 0.99; }); avanca(10, 10); const q = API.celulaEm('c1#1', 5, 5); limpa(); return q && q.calcio < 0 && q.nitrogenio < 0; });
    t('morte por falta de luz (fundo profundo) gera serrapilheira', function(){ fonteCom(); profPt = 60; const r = API.semear('capim-marinho', 5, 5, { estagio:'jovem' }); API._rng(function(){ return 0.99; }); avanca(60, 10); const n = API.listar('c1#1').filter(function(q){ return q.x === 5 && q.z === 5; }).length, d = API.diagnostico(), q0 = API.celulaEm('c1#1', 5, 5); limpa(); return r.ok && n === 0 && d.mortes >= 1 && q0 !== null; });
    t('serrapilheira decompoe e devolve materia organica', function(){ fonteCom(); API.semear('alga-verde', 5, 5, { estagio:'senescente' }); API._rng(function(){ return 0.99; }); avanca(60, 10); const d = API.diagnostico(); const q = API.celulaEm('c1#1', 5, 5); limpa(); return d.mortes >= 1 && d.decompostoTotal > 0 && q !== null; });
    t('cardumes e criaturas adubam; tubarao nao', function(){ fonteCom(); seres = [{ k:'cardume', x:5, y:-5, z:5 }, { k:'tubarao', x:50, y:-5, z:50 }]; API.passo(MS, 0); API.passo(MS, 9); const a = API.celulaEm('c1#1', 5, 5), b = API.celulaEm('c1#1', 50, 50); const d = API.diagnostico(); limpa(); return a && a.materiaOrganica > 0 && a.nitrogenio > 0 && !b && d.aduboTotal > 0; });
    t('dispersao: adulta (rng baixo) gera semente perto, na agua', function(){ fonteCom(); API.semear('capim-marinho', 5, 5, { estagio:'adulta' }); API._rng(function(){ return 0.0001; }); avanca(3, 10); const d = API.diagnostico(); const l = API.listar('c1#1'); limpa(); return d.dispersoes >= 1 && l.length >= 2; });
    t('LRU: 13 oceanos -> mantem 12 e expulsa o menos recente', function(){ fonteCom(); for(let i = 1; i <= 13; i++){ idAtual = 'c' + i + '#1'; API.passo(MS, 0); } const d = API.diagnostico(); limpa(); return Object.keys(d.oceanos).length === 12 && d.oceanos['c1'] === undefined && d.oceanos['c13'] !== undefined && d.expulsos === 1; });
    t('capacidade: respeita maxPlantasAtivas da E2', function(){ fonteCom(); const mx = E.config(MS).orcamento.maxPlantasAtivas; let ok = 0, rec = 0; for(let i = 0; i < mx + 5; i++){ const r = API.semear('alga-verde', (i % 60) - 30, Math.floor(i / 60) * 3, { estagio:'broto' }); if(r.ok) ok++; else if(r.motivo === 'capacidade') rec++; } limpa(); return ok === mx && rec === 5; });
    t('regiao fria + especie quente: semente nao germina (rec. por taxa)', function(){ fonteCom(); regiaoPt = 'canion_submarino'; const a = API.avaliarEm('coral-ramificado', 5, 5); limpa(); return a && a.limitante === 'temperatura' && a.taxa <= 0.4 + 1e-9; });
    t('limpar(id) e limpar() removem; _reset zera', function(){ fonteCom(); API.passo(MS, 0); const a = API.limpar('c1#1'), b = API.limpar('xyz'); API.passo(MS, 0); const c2 = API.limpar(); limpa(); return a === 1 && b === 0 && c2 === 1 && Object.keys(API.diagnostico().oceanos).length === 0; });
    t('dt invalido/negativo nao quebra nem avanca dias', function(){ fonteCom(); API.passo(MS, 0); const d0 = API.diagnostico().diasSimulados; API.passo(MS, -5); API.passo(MS, NaN); API.passo(MS, 'x'); const d1 = API.diagnostico().diasSimulados; limpa(); return d0 === d1; });
    t('diagnostico e parametros coerentes; assinatura na E2', function(){ const d = API.diagnostico(), p = API.parametros(); return d.ativa === true && d.mundoAtivado === true && d.estadoMundo === 'configurado' && d.assinaturaOk === true && p.MAX_OCEANOS === 12 && p.CEL === 8; });
    t('desativarMundo restaura planejado e ativarMundo volta', function(){ const a = API.desativarMundo(), e1 = E.config(MS).estado, b = API.ativarMundo(), e2 = E.config(MS).estado; return a === true && e1 === 'planejado' && b.ok === true && e2 === 'configurado'; });
    // ---- E7b-3: visual (E4 simulada) ----
    t('E7b-3 gancho cenaOceanoV375: a cena do oceano e registrada na E4 uma so vez e vem de window.cenaOceanoV375; sem o gancho devolve nulo sem lancar', function(){ if(KILL_VIS) return true; STUB.st.chamadas.length = 0; STUB.st.cenaFn = null; const antG = window.cenaOceanoV375, cenaFalsa = { add:function(){} }; window.cenaOceanoV375 = function(){ return cenaFalsa; }; fonteCom(); API.passo(MS, 2); API.passo(MS, 2); const n = STUB.st.chamadas.filter(function(x){ return x[0] === 'cena'; }).length, ok1 = STUB.st.cenaFn && STUB.st.cenaFn() === cenaFalsa, d1 = API.diagnostico().visualInfo.cenaRegistrada; delete window.cenaOceanoV375; const ok2 = STUB.st.cenaFn() === null; if(antG) window.cenaOceanoV375 = antG; limpa(); return n === 1 && ok1 && ok2 && d1 === true; });
    t('E7b-3 visual: semente nao e desenhada; broto/jovem/adulta sim, com forma certa (algas = matinho, coral/kelp = arbusto), escala crescente, mundo oceano e y = -profundidade', function(){ if(KILL_VIS) return true; idAtual = 'v1#1'; fonteCom(); const c = oc('v1#1', true); c.semeado = true; semear('alga-verde', 5, 5); semear('capim-marinho', 6, 5, { estagio:'broto' }); semear('coral-ramificado', 7, 5, { estagio:'adulta' }); semear('alga-kelp', 8, 5, { estagio:'jovem' }); const pl = Array.from(STUB.st.plantas.values()); const por = function(x){ return pl.filter(function(p){ return p.x === x; })[0]; }; const cap = por(6), cor = por(7), kel = por(8); const r = pl.length === 3 && pl.every(function(p){ return p.m === 'oceano' && p.op.y === -10; }) && cap.f === 'matinho' && cor.f === 'arbusto' && kel.f === 'arbusto' && cap.op.escala < kel.op.escala && kel.op.escala < cor.op.escala && API.diagnostico().visualInfo.desenhadasAgora === 3; limpa(); return r; });
    t('E7b-3 visual: a semente que vira broto passa a ser desenhada; planta que morre sai do visual', function(){ if(KILL_VIS) return true; fonteCom(); const c = oc('c1#1', true); c.semeado = true; semear('alga-verde', 5, 5); const a = STUB.st.plantas.size; API._rng(function(){ return 0.99; }); for(let i = 0; i < 12; i++) API.passo(MS, 9); const b = STUB.st.plantas.size; c.plantas.forEach(function(p){ p.estagio = 'senescente'; p.prog = 999; }); API.passo(MS, 9); const d = STUB.st.plantas.size, rem = API.diagnostico().visualInfo.removidas; limpa(); return a === 0 && b === 1 && d === 0 && rem >= 1; });
    t('E7b-3 visual: mudar de estagio troca a instancia; mudar a saude so atualiza a cor', function(){ if(KILL_VIS) return true; fonteCom(); const c = oc('c1#1', true); c.semeado = true; semear('alga-verde', 5, 5, { estagio:'broto' }); const p = c.plantas.values().next().value; p.taxa = 1; sincronizarVisual(c); STUB.st.chamadas.length = 0; p.taxa = 0.5; sincronizarVisual(c); const sCh = STUB.st.chamadas.filter(function(x){ return x[0] === 'saude'; }).length, plA = STUB.st.chamadas.filter(function(x){ return x[0] === 'plantar'; }).length; p.estagio = 'jovem'; sincronizarVisual(c); const plB = STUB.st.chamadas.filter(function(x){ return x[0] === 'plantar'; }).length, remB = STUB.st.chamadas.filter(function(x){ return x[0] === 'remover'; }).length, sz = STUB.st.plantas.size; limpa(); return sCh === 1 && plA === 0 && plB === 1 && remB === 1 && sz === 1; });
    t('E7b-3 visual: trocar de celula limpa a anterior; voltar (outra visita) redesenha so as dela', function(){ if(KILL_VIS) return true; fonteCom(); idAtual = 'A#1'; API.passo(MS, 2); const a = STUB.st.plantas.size; idAtual = 'B#1'; API.passo(MS, 2); const lim = STUB.st.chamadas.filter(function(x){ return x[0] === 'limpar'; }).length, b = STUB.st.plantas.size; idAtual = 'A#2'; API.passo(MS, 2); const c2 = STUB.st.plantas.size, nA = API.listar('A').filter(function(p){ return p.estagio !== 'semente'; }).length; limpa(); return a >= 1 && b >= 1 && lim >= 2 && c2 === nA; });
    t('E7b-3 visual: y = -profundidade do fundo no ponto (mais fundo = mais baixo); sem ponto de fundo a planta nao e desenhada e fica contada', function(){ if(KILL_VIS) return true; idAtual = 'Y#1'; fonteCom(); const c = oc('Y#1', true); c.semeado = true; semear('alga-verde', 5, 5, { estagio:'adulta' }); semear('alga-verde', 250, 5, { estagio:'adulta' }); const ys = Array.from(STUB.st.plantas.values()).sort(function(p, q){ return p.x - q.x; }).map(function(p){ return p.op.y; }); API._ponto(function(){ return null; }); c.plantas.set(901, { id:901, esp:'alga-verde', x:9, z:9, estagio:'adulta', prog:0, estresse:0, taxa:1, limitante:null }); sincronizarVisual(c); const n = STUB.st.plantas.size, f = API.diagnostico().visualInfo.falhas.sem_fundo; limpa(); return ys.length === 2 && ys[0] === -10 && ys[1] === -15 && n === 2 && f >= 1; });
    t('E7b-3 visual: recusa da E4 (orcamento) e excecao nao lancam, nao quebram a logica e ficam contadas', function(){ if(KILL_VIS) return true; fonteCom(); STUB.st.recusa = 'orcamento_triangulos'; const r = API.passo(MS, 2); const a = API.diagnostico(); STUB.st.recusa = null; API._visual({ plantar:function(){ throw new Error('x'); }, remover:function(){ throw new Error('x'); }, limpar:function(){ throw new Error('x'); } }); const r2 = API.passo(MS, 2); const b = API.diagnostico(); limpa(); return r.plantas >= 1 && a.visualInfo.falhas.orcamento_triangulos >= 1 && a.visualInfo.desenhadasAgora === 0 && !!r2 && b.visualInfo.falhas.erro >= 1; });
    t('E7b-3 visual: sem a E4 (ou com kill do visual) o modulo continua simulando e diz visual:false', function(){ API._visual(null); fonteCom(); const r = API.passo(MS, 2); const d = API.diagnostico(); limpa(); return r.plantas >= 1 && d.visual === false && d.visualInfo.e4 === false && d.visualInfo.desenhadasAgora === 0; });
    t('E7b-3 visual: limpar() e _reset() tiram as plantas da E4; nada sobra', function(){ if(KILL_VIS) return true; fonteCom(); API.passo(MS, 2); const a = STUB.st.plantas.size; API.limpar('c1#1'); const b = STUB.st.plantas.size; idAtual = 'c2#1'; API.passo(MS, 2); API._reset(); const c2 = STUB.st.plantas.size; limpa(); return a >= 1 && b === 0 && c2 === 0 && API.diagnostico().visualInfo.desenhadasAgora === 0; });
    // ---- E7b-3: save aditivo por celula (armazenamento simulado) ----
    t('E7b-3 save: round-trip preserva plantas (especie, estagio, posicao +-0,006), deltas de nutrientes e dias', function(){ if(KILL_SAVE) return true; fonteCom(); API.passo(MS, 2); const c = oc('c1#1'); const q = celula(c, 100, 100, true); q.nitrogenio = -12.345; q.serr = 7.5; const a = API.listar('c1'), dias = c.dias; const data = JSON.parse(JSON.stringify(API.serializar())); API._reset(); const n = API.carregar(data); const b = API.listar('c1'), cc = API.celulaEm('c1', 100, 100); const casa = a.length > 0 && a.length === b.length && a.every(function(p){ return b.some(function(o){ return o.esp === p.esp && o.estagio === p.estagio && Math.abs(o.x - p.x) < 0.006 && Math.abs(o.z - p.z) < 0.006; }); }); const dd = oc('c1').dias; limpa(); return n === 1 && casa && cc && Math.abs(cc.nitrogenio + 12.345) < 0.001 && Math.abs(cc.serr - 7.5) < 0.001 && Math.abs(dd - dias) < 0.001; });
    t('E7b-3 save: carregamento saneia lixo (NaN, versao errada, chaves/valores absurdos, tipos errados) sem lancar e respeita limites', function(){ if(KILL_SAVE) return true; const ruins = [null, 7, 'x', [], { v:2, oc:{} }, { v:1, oc:null }, { v:1, oc:[1] }, { v:1, oc:{ A:null, B:5, C:{ d:'x', s:9, p:'nao', q:7 } } }]; let ok = true; ruins.forEach(function(d){ try{ carregarDe(d); }catch(e){ ok = false; } }); API._reset(); const pl = []; for(let i = 0; i < 500; i++) pl.push([i % 5, 100 + (i % 5), 100, 3, 0, 0]); pl.push([9, 1, 1, 1, 0, 0], [0, NaN, 1, 1, 0, 0], [0, 1e9, 1, 1, 0, 0], [0, true, 1, 1, 0, 0], [0, 1, 1, 77, 0, 0], 'x', null); const q = []; for(let i = 0; i < 900; i++) q.push([i + ',' + i, 1e9, -1e9, 'x', NaN, 5, 1e9]); q.push(['lixo', 1, 1, 1, 1, 1, 1], [7, 1, 1, 1, 1, 1, 1]); const many = { v:1, oc:{} }; many.oc['x'.repeat(100)] = { d:1, s:1, p:[], q:[] }; many.oc['mau#1'] = { d:1, s:1, p:[], q:[] }; for(let i = 0; i < 30; i++) many.oc['K' + i] = { d:1e12, s:1, p:i === 0 ? pl : [], q:i === 0 ? q : [] }; const n = carregarDe(many), c = oceanos.get('K0'); ok = ok && !!c && n <= SAVE_MAX_OC; if(c){ const todas = Array.from(c.celulas.values()); ok = ok && c.plantas.size <= MAX_PLANTAS_PAD && c.celulas.size <= MAX_CEL && todas.every(function(v){ return Math.abs(v.nitrogenio) <= 100 && isFinite(v.calcio) && v.serr <= SERR_MAX; }) && c.dias <= 1e6 && Array.from(c.plantas.values()).every(function(p){ return isFinite(p.x) && Math.abs(p.x) <= LIM_COORD && ESTAGIOS.indexOf(p.estagio) >= 0; }); } ok = ok && !oceanos.has('x'.repeat(100)) && !oceanos.has('mau#1'); limpa(); return ok; });
    t('E7b-3 save: grava no max. 1 vez a cada 30 s; ao sair (aoSair) grava na hora; sem alteracao nao grava', function(){ if(KILL_SAVE) return true; MEM.d = null; MEM.n = 0; TEMPO = 1000; idAtual = 'sv2#1'; fonteCom(); API.passo(MS, 2); const a = MEM.n; API.passo(MS, 2); TEMPO = 1010; API.passo(MS, 2); const b = MEM.n; TEMPO = 1031; API.passo(MS, 2); const c = MEM.n; API.passo(MS, 2); TEMPO = 1032; const sujo = API.diagnostico().save.sujo; API.salvar(true); const d = MEM.n, antes = MEM.n; API.salvar(false); const r = a === 1 && b === 1 && c === 2 && sujo === true && d === 3 && MEM.n === antes && !!MEM.d && MEM.d.v === 1 && !!MEM.d.oc.sv2; limpa(); return r; });
    t('E7b-3 save: carrega uma vez no 1o passo (qualquer visita da celula usa o registro salvo); falha de gravacao e contada e tenta de novo', function(){ if(KILL_SAVE) return true; MEM.d = { v:1, oc:{ sv3:{ d:2, s:1, p:[[0, 100, 100, 3, 0, 0]], q:[] } } }; MEM.n = 0; API._save(MEM, function(){ return TEMPO; }); API._rng(function(){ return 0.99; }); const cg0 = API.diagnostico().save.oceanosCarregados; idAtual = 'sv3#7'; fonteCom(); API.passo(MS, 2); const a = API.listar('sv3').length; API.passo(MS, 2); const b = API.listar('sv3').length, cg = API.diagnostico().save.oceanosCarregados - cg0; MEM.falha = true; TEMPO += 100; API.passo(MS, 2); const er = API.diagnostico().save.erros, nSem = MEM.n; MEM.falha = false; TEMPO += 100; API.passo(MS, 2); const ok2 = MEM.n > nSem; limpa(); return a === 1 && b === 1 && cg === 1 && er >= 1 && ok2; });
    t('E7b-3 save: uma visita nova da MESMA celula herda o estado salvo (plantas e dias), sem recolonizar', function(){ if(KILL_SAVE) return true; MEM.d = { v:1, oc:{ cx:{ d:5, s:1, p:[[2, 50, 50, 3, 0, 0], [3, 60, 50, 2, 0, 0]], q:[] } } }; API._save(MEM, function(){ return TEMPO; }); API._rng(function(){ return 0.99; }); idAtual = 'cx#42'; fonteCom(); const r = API.passo(MS, 2); const n = API.listar('cx').length, dias = API.diagnostico().oceanos.cx.dias; limpa(); return r.colonizadas === 0 && n === 2 && dias >= 5; });
    t('E7b-3 save (correcao): salvar(true) sem ter lido o save (pagehide numa sessao sem oceano) NAO apaga o que existe; depois de ler, preserva', function(){ if(KILL_SAVE) return true; MEM.d = { v:1, oc:{ keep:{ d:3, s:1, p:[[0, 100, 100, 3, 0, 0]], q:[] } } }; MEM.n = 0; API._save(MEM, function(){ return TEMPO; }); const a = API.salvar(true), n0 = MEM.n, intacto = !!MEM.d.oc.keep; fonteCom(); API._rng(function(){ return 0.99; }); API.passo(MS, 2); const b = API.salvar(true); const ok = a === false && n0 === 0 && intacto && b === true && !!MEM.d.oc.keep && !!MEM.d.oc.c1; limpa(); return ok; });
    t('E7b-3 save: pior caso (8 celulas x 150 plantas x 600 celulas de nutrientes) cabe em < 150 KB; so as 8 mais recentes', function(){ if(KILL_SAVE) return true; for(let k = 0; k < 12; k++){ const c = oc('W' + k, true); c.semeado = true; c.visto = k + 1; for(let i = 0; i < 150; i++) c.plantas.set(i + 1, { id:i + 1, esp:ESP_IDS[i % 5], x:100.123456 + i, z:100.654321, estagio:'adulta', prog:1.23456, estresse:0.5, taxa:1, limitante:null }); for(let i = 0; i < 600; i++) c.celulas.set(i + ',' + i, { nitrogenio:-1.23456 - i * 0.01, fosforo:-0.5, calcio:-0.4, potassio:-0.3, materiaOrganica:2.2, serr:3.3 }); } const s = API.serializar(), n = JSON.stringify(s).length, ks = Object.keys(s.oc); limpa(); return n < 150000 && ks.length === 8 && ks.indexOf('W11') >= 0 && ks.indexOf('W0') < 0; });
    t('E7b-3 save: sem armazenamento (excecao) o modulo continua simulando e nao lanca', function(){ API._save({ ler:function(){ throw new Error('x'); }, gravar:function(){ throw new Error('y'); } }, function(){ return TEMPO; }); fonteCom(); TEMPO += 100; const r = API.passo(MS, 2); const e = API.diagnostico().save.erros; limpa(); return r && r.plantas >= 1 && (e >= 1 || KILL_SAVE); });
    limpa(); API._save(antSave.s, antSave.r); API._visual(antVis);
    const ok = R.filter(function(r){ return r.ok; }).length; return { ok:ok, total:R.length, falhas:R.filter(function(r){ return !r.ok; }), resultados:R };
  };
})();
