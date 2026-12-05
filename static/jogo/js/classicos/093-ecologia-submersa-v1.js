
/* [v375.188 - ECO-E7c-5] ECOLOGIA_SUBMERSA_V1 - ECOLOGIA DAS CAVERNAS SUBMERSAS (E7c-2 logica + E7c-3 VISUAL pelas formas da E4 e SAVE ADITIVO POR CAVERNA + E7c-4 ADUBO de cardumes e criaturas pacificas, pelos `seres` de `window.submersaV375()`): liga o mundo `submersa` da E2 (de 'planejado' para 'configurado'), le a caverna atual por `window.submersaV375()` (so leitura) e simula, por caverna (id estavel `sub_X_Z`), plantas/organismos de FUNDO limitados por LUZ (tema + distancia da entrada), TEMPERATURA da agua do tema e nutrientes: ciclo semente→broto→jovem→adulta→senescente, dispersao dentro dos trechos, consumo de N/P/Ca/K, serrapilheira que decompoe. Ancora no PISO do trecho (cy-hh); bolsao de ar no piso = seco (nao semeia). O layout muda com a visita: plantas sem trecho morrem devagar. Nao cria malhas nem luzes (a E4 cria no max. 3 InstancedMesh; cena = `window.cenaSubmersaV375()`); save aditivo em estadoJogador.ecologiaSubmersaV375 (ate 8 cavernas, gravado no max. a cada 30 s). Kill-switches `?ecologiaSubmersaV375=off`, `?ecologiaSubmersaVisualV375=off`, `?ecologiaSubmersaSaveV375=off`. Parametros NAO calibrados. */
(function(){
  'use strict';
  if(window.ECOLOGIA_SUBMERSA_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaSubmersaV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && S && C && N && typeof E.registrarMundo === 'function' && typeof E.desregistrarMundo === 'function' && typeof E.assinar === 'function' && typeof N.indicadoresEm === 'function');
  try{ window.ECOLOGIA_SUBMERSA_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_SUBMERSA_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parametros (NAO calibrados) ----
  const MUNDO = 'submersa';
  const TEMPO_DIA_S = _g(function(){ return Number(C.tempoDiaS) || 90; }, 90);
  const MIN_TAXA = 0.15, LIM_ESTRESSE = 4, F_TEMP = 0.4, LUZ_TEMA = { rochosa:12, vulcanica:22, floresta:18, costeira:40, cristalina:30 }, K_DIST = 40, LUZ_PAD = 5, SECO_MARGEM = 0.3;
  const TEMP_ALIAS = { morna:'amena' };   // o jogo usa fria/morna/quente nos temas das cavernas submersas; as especies usam 'amena'
  const ESTAGIOS = ['semente','broto','jovem','adulta','senescente'];
  const NUTR = ['umidade','materiaOrganica','nitrogenio','fosforo','calcio','potassio'];
  const DELTA_CAMPOS = ['nitrogenio','fosforo','calcio','potassio','materiaOrganica'];
  const CEL = 4, K_CONSUMO = 0.006, FATOR_EST = { broto:0.25, jovem:0.5, adulta:1, senescente:0.3 }, K_DEC = 0.08, RETORNO = { materiaOrganica:2.0, nitrogenio:1.2, fosforo:0.4, calcio:0.5, potassio:0.6 }, RELAX = 0.005, SERR_MAX = 100, MAX_CEL = 600;
  const ADUBO_MO = 0.3, ADUBO_N = 0.2, MAX_SERES = 40, MAX_CAVERNAS = 12, MAX_PLANTAS_PAD = 120, COLONIA_INICIAL = 8, MAX_DT = 10, MAX_LOG = 30, MAX_DISP_TENT = 3;
  const ESP = {
    'musgo-aquatico':    { nome:'Musgo aquatico',    forma:'matinho', needs:{ umidade:50, materiaOrganica:15, nitrogenio:20, fosforo:15, calcio:10, potassio:10 }, luzMin:10, temp:['fria','amena'],          tolSal:100, tolComp:80, dias:{ semente:1, broto:3, jovem:5, adulta:12, senescente:4 }, pSemente:0.25, raioSem:4, massa:0.4 },
    'alga-de-caverna':   { nome:'Alga de caverna',   forma:'matinho', needs:{ umidade:50, materiaOrganica:15, nitrogenio:25, fosforo:20, calcio:10, potassio:15 }, luzMin:18, temp:['fria','amena','quente'], tolSal:100, tolComp:80, dias:{ semente:1, broto:3, jovem:5, adulta:10, senescente:4 }, pSemente:0.25, raioSem:5, massa:0.5 },
    'coral-de-sombra':   { nome:'Coral de sombra',   forma:'arbusto', needs:{ umidade:50, materiaOrganica:10, nitrogenio:20, fosforo:15, calcio:40, potassio:10 }, luzMin:8,  temp:['quente','amena'],        tolSal:100, tolComp:85, dias:{ semente:2, broto:5, jovem:9, adulta:22, senescente:8 }, pSemente:0.08, raioSem:4, massa:2 },
    'esponja-cristalina':{ nome:'Esponja cristalina',forma:'arbusto', needs:{ umidade:50, materiaOrganica:10, nitrogenio:15, fosforo:15, calcio:50, potassio:10 }, luzMin:0,  temp:['fria','amena','quente','termal'], tolSal:100, tolComp:90, dias:{ semente:2, broto:6, jovem:10, adulta:26, senescente:8 }, pSemente:0.06, raioSem:4, massa:2 },
    'tapete-bacteriano': { nome:'Tapete bacteriano', forma:'matinho', needs:{ umidade:50, materiaOrganica:20, nitrogenio:15, fosforo:15, calcio:15, potassio:10 }, luzMin:0,  temp:['quente','termal'],       tolSal:100, tolComp:90, dias:{ semente:1, broto:2, jovem:4, adulta:9,  senescente:3 }, pSemente:0.30, raioSem:5, massa:0.4 }
  };
  const ESP_IDS = Object.keys(ESP);
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  // ---- ativa o mundo `submersa` na E2 (re-registro 'configurado'); desativarMundo() restaura 'planejado' ----
  let mundoOk = false, estadoAntes = null;
  function configAtual(){ return _g(function(){ return E.config(MUNDO); }, null); }
  function ativarMundo(){
    const c = configAtual(); if(!c) return { ok:false, motivo:'mundo_nao_registrado' };
    if(c.estado !== 'planejado'){ mundoOk = true; return { ok:true, jaAtivo:true }; }
    estadoAntes = copia(c); const d = copia(c); d.estado = 'configurado'; d.especies = ESP_IDS.slice(); d.orcamento = { raio:40, intervaloS:2, maxPlantasAtivas:MAX_PLANTAS_PAD };
    E.desregistrarMundo(MUNDO); const r = E.registrarMundo(d);
    if(!r.ok){ E.registrarMundo(estadoAntes); mundoOk = false; return { ok:false, motivo:r.motivo || 'registro_recusado' }; }
    mundoOk = true; return { ok:true };
  }
  function desativarMundo(){ const c = configAtual(); if(!c || !estadoAntes) return false; E.desregistrarMundo(MUNDO); const r = E.registrarMundo(estadoAntes); mundoOk = false; return !!r.ok; }
  const ativ = ativarMundo(); if(!ativ.ok){ try{ window.ECOLOGIA_SUBMERSA_ATIVA = false; }catch(_){} return; }
  // ---- estado ----
  let consumidoTotal = 0, decompostoTotal = 0, aduboTotal = 0, fonteFn = null, rngFn = null, passos = 0, diasTotal = 0, mortes = 0, dispersoes = 0, semeadas = 0, proxId = 1, vistoSeq = 0, expulsos = 0;
  const cavernas = new Map();                            // id -> { id, plantas:Map, celulas:Map, semeado, dias, visto }
  const log = [];
  function registrar(e){ log.push(e); if(log.length > MAX_LOG) log.shift(); }
  // ---- visual (E7c-3): espelha as plantas vivas da caverna atual na vegetacao da E4 (sem malhas novas aqui; a E4 cria no max. 3 InstancedMesh) ----
  const KILL_VIS = /[?&]ecologiaSubmersaVisualV375=off/.test(_g(function(){ return location.search; }, ''));
  let Vv = window.ECOLOGIA_VEGETACAO_V1 || null;
  const ESC_EST = { broto:0.35, jovem:0.65, adulta:1, senescente:0.8 };
  const visMap = new Map();                           // id da planta -> { vid, estagio, saude }
  let visCv = null, visDesenhadas = 0, visRemovidas = 0, visLimpezas = 0, cenaReg = false; const visFalhas = {};
  function registrarCena(){ if(cenaReg || !Vv || typeof Vv.definirCena !== 'function') return cenaReg; cenaReg = !!_g(function(){ return Vv.definirCena(MUNDO, function(){ return typeof window.cenaSubmersaV375 === 'function' ? window.cenaSubmersaV375() : null; }); }, false); return cenaReg; }
  function visOk(){ return !KILL_VIS && !!Vv && typeof Vv.plantar === 'function' && typeof Vv.remover === 'function' && typeof Vv.limpar === 'function'; }
  function visFalha(m){ visFalhas[m] = (visFalhas[m] || 0) + 1; }
  function saudeDe(p){ const b = Math.round(Math.max(0, Math.min(1, Number(p.taxa) || 0)) * 100); return p.estagio === 'senescente' ? Math.min(b, 45) : b; }
  function visTirar(pid){ const r = visMap.get(pid); if(!r) return; visMap.delete(pid); if(_g(function(){ return Vv.remover(r.vid); }, false)) visRemovidas++; }
  function visLimparTudo(){ if(visOk()) _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visCv = null; }
  function sincronizarVisual(c, L){
    if(!visOk() || !c) return 0; L = L || ler();
    try{ registrarCena();
      if(visCv !== c.id){ _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visCv = c.id; visLimpezas++; }
      Array.from(visMap.keys()).forEach(function(pid){ if(!c.plantas.has(pid)) visTirar(pid); });
      c.plantas.forEach(function(p, pid){
        const r = visMap.get(pid);
        if(p.estagio === 'semente'){ if(r) visTirar(pid); return; }
        const sd = saudeDe(p);
        if(r && r.estagio === p.estagio){ if(Math.abs(r.saude - sd) >= 5 && typeof Vv.definirSaude === 'function' && _g(function(){ return Vv.definirSaude(r.vid, sd); }, false)) r.saude = sd; return; }
        if(r) visTirar(pid);
        const pt = L ? pontoEm(L, p.x, p.z) : null; if(!pt){ visFalha('sem_piso'); return; }
        const op = { escala:(ESC_EST[p.estagio] || 1) * (0.9 + (pid % 5) * 0.05), saude:sd, y:pt.piso };   // y = piso do trecho (coordenadas da cena da caverna)
        const res = _g(function(){ return Vv.plantar(MUNDO, ESP[p.esp].forma, p.x, p.z, op); }, null);
        if(res && res.ok){ visMap.set(pid, { vid:res.id, estagio:p.estagio, saude:sd }); visDesenhadas++; } else visFalha(res && res.motivo ? res.motivo : 'erro');
      });
    }catch(_){ visFalha('excecao'); }
    return visMap.size;
  }
  const KILL_SAVE = /[?&]ecologiaSubmersaSaveV375=off/.test(_g(function(){ return location.search; }, ''));
  const SAVE_CHAVE = 'ecologiaSubmersaV375', SAVE_INT_S = 30, SAVE_MAX_CV = 8, SAVE_MAX_CEL = 200, SAVE_VER = 1, LIM_COORD = 2000;
  let storeFn = null, relogioFn = null, saveCarregado = false, saveSujo = false, saveUltimo = -1e9, saveGravacoes = 0, saveCarregadas = 0, saveErros = 0;
  function agoraS(){ return relogioFn ? relogioFn() : Date.now() / 1000; }
  function storeLer(){ if(storeFn) return _g(storeFn.ler, null); return _g(function(){ return (typeof window.estadoJogador === 'object' && window.estadoJogador) ? window.estadoJogador[SAVE_CHAVE] : null; }, null); }
  function storeGravar(d){ if(storeFn) return !!_g(function(){ return storeFn.gravar(d); }, false); return _g(function(){ const st = window.estadoJogador; if(typeof st !== 'object' || !st) return false; st[SAVE_CHAVE] = d; return true; }, false); }   // o autosave do jogo grava o estadoJogador inteiro
  function r2(v, n){ const k = Math.pow(10, n); return Math.round(v * k) / k; }
  function serializar(){
    const lista = Array.from(cavernas.values()).filter(function(c){ return c.plantas.size || c.celulas.size || c.semeado; }).sort(function(a, b){ return b.visto - a.visto; }).slice(0, SAVE_MAX_CV), out = { v:SAVE_VER, cv:{} };
    lista.forEach(function(c){
      const p = [], q = [];
      c.plantas.forEach(function(x){ p.push([ESP_IDS.indexOf(x.esp), r2(x.x, 2), r2(x.z, 2), ESTAGIOS.indexOf(x.estagio), r2(x.prog, 3), r2(x.estresse, 2)]); });
      const cs = []; c.celulas.forEach(function(v, k){ const m = Math.abs(v.nitrogenio) + Math.abs(v.fosforo) + Math.abs(v.calcio) + Math.abs(v.potassio) + Math.abs(v.materiaOrganica) + v.serr; if(m >= 0.05) cs.push({ k:k, v:v, m:m }); });
      cs.sort(function(a, b){ return b.m - a.m; }).slice(0, SAVE_MAX_CEL).forEach(function(e){ q.push([e.k, r2(e.v.nitrogenio, 3), r2(e.v.fosforo, 3), r2(e.v.calcio, 3), r2(e.v.potassio, 3), r2(e.v.materiaOrganica, 3), r2(e.v.serr, 3)]); });
      out.cv[String(c.id)] = { d:r2(c.dias, 3), s:c.semeado ? 1 : 0, p:p, q:q };
    }); return out;
  }
  function num(v, a, b, d){ return clamp(v, a, b, d); }
  function carregarDe(d){
    let n = 0; if(!d || typeof d !== 'object' || d.v !== SAVE_VER || !d.cv || typeof d.cv !== 'object' || Array.isArray(d.cv)) return 0;
    Object.keys(d.cv).slice(0, SAVE_MAX_CV).reverse().forEach(function(id){   // do mais antigo ao mais recente: o mais recente fica com o maior `visto`
      const r = d.cv[id]; if(!/^[A-Za-z0-9:_-]{1,48}$/.test(id) || !r || typeof r !== 'object' || cavernas.has(id) || cavernas.size >= MAX_CAVERNAS) return;
      const c = cv(id, true); if(!c) return; c.dias = num(r.d, 0, 1e6, 0); c.semeado = r.s === 1;
      (Array.isArray(r.p) ? r.p : []).slice(0, MAX_PLANTAS_PAD).forEach(function(a){
        if(!Array.isArray(a) || a.length < 6) return; const ei = Math.floor(Number(a[0])), si = Math.floor(Number(a[3])); if(!(ei >= 0 && ei < ESP_IDS.length) || !(si >= 0 && si < ESTAGIOS.length)) return;
        const x = Number(a[1]), z = Number(a[2]); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD || typeof a[1] === 'boolean' || typeof a[2] === 'boolean') return;
        const pid = proxId++; c.plantas.set(pid, { id:pid, esp:ESP_IDS[ei], x:x, z:z, y:0, estagio:ESTAGIOS[si], prog:num(a[4], 0, 1000, 0), estresse:num(a[5], 0, 1000, 0), taxa:1, limitante:null });
      });
      (Array.isArray(r.q) ? r.q : []).slice(0, MAX_CEL).forEach(function(a){
        if(!Array.isArray(a) || a.length < 7 || typeof a[0] !== 'string' || !/^-?\d{1,6},-?\d{1,6}$/.test(a[0])) return;
        c.celulas.set(a[0], { nitrogenio:num(a[1], -100, 100, 0), fosforo:num(a[2], -100, 100, 0), calcio:num(a[3], -100, 100, 0), potassio:num(a[4], -100, 100, 0), materiaOrganica:num(a[5], -100, 100, 0), serr:num(a[6], 0, SERR_MAX, 0) });
      }); n++;
    }); return n;
  }
  function carregarSave(){ if(saveCarregado || KILL_SAVE) return 0; saveCarregado = true; const n = _g(function(){ return carregarDe(storeLer()); }, 0); saveCarregadas += n; return n; }
  // NUNCA grava antes de ter lido o save (pagehide/aoSair em sessao sem caverna apagaria o que existe); a escrita e limitada a 1 a cada SAVE_INT_S s, salvo `forcar`
  function salvar(forcar){
    if(KILL_SAVE || !saveCarregado || (!saveSujo && !forcar)) return false; if(!forcar && agoraS() - saveUltimo < SAVE_INT_S) return false;
    const ok = storeGravar(serializar()); if(ok){ saveSujo = false; saveUltimo = agoraS(); saveGravacoes++; } else saveErros++; return ok;
  }
  function marcarSujo(c){ if(c) c.visto = ++vistoSeq; saveSujo = true; }
  function fonte(){ if(fonteFn) return fonteFn; return typeof window.submersaV375 === 'function' ? window.submersaV375 : null; }
  function ler(){ const f = fonte(); if(!f) return null; const L = _g(f, null); return (L && typeof L === 'object') ? L : null; }
  function rnd(){ return rngFn ? rngFn() : Math.random(); }
  function maxPlantas(){ const c = configAtual(); return c && c.orcamento ? c.orcamento.maxPlantasAtivas : MAX_PLANTAS_PAD; }
  function luzSup(){ const c = configAtual(); return clamp(c && c.extras ? c.extras.luminosidade : undefined, 0, 100, LUZ_PAD); }
  function cv(id, criar){
    const k = String(id); let c = cavernas.get(k);
    if(c){ c.visto = ++vistoSeq; return c; }
    if(!criar) return null;
    if(cavernas.size >= MAX_CAVERNAS){ let kx = null, v = Infinity; cavernas.forEach(function(o, kk){ if(o.visto < v){ v = o.visto; kx = kk; } }); if(kx !== null){ cavernas.delete(kx); expulsos++; } }
    c = { id:k, plantas:new Map(), celulas:new Map(), semeado:false, dias:0, visto:++vistoSeq }; cavernas.set(k, c); return c;
  }
  // ---- geometria: ponto do piso em (x,z) a partir dos trechos e bolsoes da fonte ----
  function trechosDe(L){ return (Array.isArray(L.trechos) ? L.trechos : []).filter(function(t){ return t && [t.cx, t.cz, t.cy, t.hw, t.hl, t.hh].every(function(v){ return typeof v === 'number' && isFinite(v); }); }); }
  function pontoEm(L, x, z){
    let melhor = null; trechosDe(L).forEach(function(t){ if(Math.abs(x - t.cx) <= t.hw && Math.abs(z - t.cz) <= t.hl){ if(!melhor || t.cy - t.hh < melhor.cy - melhor.hh) melhor = t; } });
    if(!melhor) return null; const piso = melhor.cy - melhor.hh; let seco = false;
    (Array.isArray(L.bolsoes) ? L.bolsoes : []).forEach(function(b){ if(b && b.no !== null && b.no !== undefined && b.no === melhor.no && typeof b.ySuperficie === 'number' && b.ySuperficie <= piso + SECO_MARGEM) seco = true; });
    return { piso:piso, altura:2 * melhor.hh, tipo:melhor.tipo || null, seco:seco, tema:L.tema || null, temp:L.temperaturaAgua || null, entrada:L.entrada || null };
  }
  function luzEm(L, x, z){
    const base = LUZ_TEMA[L && L.tema] !== undefined ? LUZ_TEMA[L.tema] : 10, e = L && L.entrada, dh = (e && isFinite(Number(e.x)) && isFinite(Number(e.z))) ? Math.hypot(x - Number(e.x), z - Number(e.z)) : 0;
    return Math.min(100, luzSup() + base * Math.exp(-dh / K_DIST));
  }
  // ---- avaliacao: nutriente limitante, LUZ, TEMPERATURA ----
  function avaliar(espId, ind, luz, temp){
    const e = ESP[espId]; if(!e || !ind || typeof ind !== 'object') return null; temp = TEMP_ALIAS[temp] || temp;
    let taxa = 1, lim = null;
    NUTR.forEach(function(k){ const need = e.needs[k]; const r = need > 0 ? Math.min(1, clamp(ind[k], 0, 100, 0) / need) : 1; if(r < taxa){ taxa = r; lim = k; } });
    const l = clamp(luz, 0, 100, luzSup()); if(e.luzMin > 0){ const f = Math.min(1, l / e.luzMin); if(f < taxa){ taxa = f; lim = 'luminosidade'; } }
    if(temp && e.temp.indexOf(temp) < 0 && F_TEMP < taxa){ taxa = F_TEMP; lim = 'temperatura'; }
    const sal = clamp(ind.salinidade, 0, 100, 0); if(sal > e.tolSal){ const f = Math.max(0, 1 - (sal - e.tolSal) / 30); if(f < taxa){ taxa = f; lim = 'salinidade'; } }
    const comp = clamp(ind.compactacao, 0, 100, 0); if(comp > e.tolComp){ const f = Math.max(0, 1 - (comp - e.tolComp) / 40); if(f < taxa){ taxa = f; lim = 'compactacao'; } }
    return { taxa:taxa, limitante:taxa >= 1 ? null : lim, germina:taxa >= MIN_TAXA };
  }
  // ---- nutrientes proprios: celulas de CEL u por caverna, deltas sobre o substrato da E3 ----
  function chaveCel(x, z){ return Math.floor(x / CEL) + ',' + Math.floor(z / CEL); }
  function celula(c, x, z, criar){ if(!c) return null; const k = chaveCel(x, z); let q = c.celulas.get(k); if(!q && criar){ if(c.celulas.size >= MAX_CEL) return null; q = { nitrogenio:0, fosforo:0, calcio:0, potassio:0, materiaOrganica:0, serr:0 }; c.celulas.set(k, q); } return q || null; }
  function indEm(x, z, c){
    const r = _g(function(){ return N.indicadoresEm(MUNDO, x, z); }, null); if(!r || !r.indicadores) return null;
    const q = celula(c, x, z, false); if(!q) return r.indicadores; const ind = {}; Object.keys(r.indicadores).forEach(function(k){ ind[k] = r.indicadores[k]; });
    DELTA_CAMPOS.forEach(function(k){ if(q[k]) ind[k] = Math.max(0, Math.min(100, (Number(ind[k]) || 0) + q[k])); }); return ind;
  }
  function avaliarEm(espId, x, z, c, L){
    L = L || ler(); if(!L) return null; const pt = pontoEm(L, x, z); if(!pt) return null; const i = indEm(x, z, c); if(!i) return null;
    const a = avaliar(espId, i, luzEm(L, x, z), pt.temp); if(a){ a.piso = pt.piso; a.seco = pt.seco; if(pt.seco){ a.taxa = 0; a.limitante = 'seco'; a.germina = false; } } return a;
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
  // cardumes e criaturas pacificas vivas adubam (excrecao) a celula onde estao, se estiverem num trecho com agua; hostis nao
  function adubar(c, L, d){
    let n = 0; (Array.isArray(L.seres) ? L.seres : []).slice(0, MAX_SERES).forEach(function(s){
      if(!s || typeof s !== 'object' || (s.k !== 'cardume' && s.k !== 'criatura')) return; const x = Number(s.x), z = Number(s.z); if(!isFinite(x) || !isFinite(z)) return;
      const pt = pontoEm(L, x, z); if(!pt || pt.seco) return;
      const m = somar(c, x, z, 'materiaOrganica', ADUBO_MO * d), nn = somar(c, x, z, 'nitrogenio', ADUBO_N * d); aduboTotal += m + nn; n++;
    }); return n;
  }
  // ---- plantas ----
  function semearEm(c, L, espId, x, z, estagio){
    if(!ESP[espId]) return { ok:false, motivo:'especie_desconhecida' };
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z)) return { ok:false, motivo:'posicao_invalida' };
    const pt = pontoEm(L, x, z); if(!pt) return { ok:false, motivo:'fora_dos_trechos' };
    if(pt.seco) return { ok:false, motivo:'seco' };
    if(c.plantas.size >= maxPlantas()) return { ok:false, motivo:'capacidade' };
    const a = avaliarEm(espId, x, z, c, L); if(!a) return { ok:false, motivo:'sem_solo' };
    const est = ESTAGIOS.indexOf(estagio) >= 0 ? estagio : 'semente', id = proxId++;
    c.plantas.set(id, { id:id, esp:espId, x:x, z:z, y:pt.piso, estagio:est, prog:0, estresse:0, taxa:a.taxa, limitante:a.limitante }); semeadas++;
    return { ok:true, id:id, taxa:a.taxa, limitante:a.limitante, germina:a.germina, y:pt.piso };
  }
  function semear(espId, x, z, op){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    const L = ler(); if(!L || L.dentro !== true || L.id === null || L.id === undefined) return { ok:false, motivo:'fora_de_submersa' };
    carregarSave(); const c = cv(L.id, true); if(!c) return { ok:false, motivo:'capacidade_cavernas' }; const r = semearEm(c, L, espId, x, z, op && op.estagio); if(r.ok){ marcarSujo(c); sincronizarVisual(c, L); } return r;
  }
  function morrer(c, p, motivo){
    c.plantas.delete(p.id); mortes++; const massa = ESP[p.esp].massa * (p.estagio === 'broto' ? 0.35 : p.estagio === 'jovem' ? 0.7 : 1);
    const q = celula(c, p.x, p.z, true), s = q ? Math.min(SERR_MAX - q.serr, massa) : 0; if(q) q.serr += s; registrar({ tipo:'morte', esp:p.esp, motivo:motivo, serr:arred(s || 0) });
  }
  function dispersar(c, L, p){
    const e = ESP[p.esp]; if(c.plantas.size >= maxPlantas()) return false;
    for(let t = 0; t < MAX_DISP_TENT; t++){
      const ang = rnd() * Math.PI * 2, d = 1 + rnd() * Math.max(0, e.raioSem - 1), x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
      const a = avaliarEm(p.esp, x, z, c, L); if(!a || !a.germina) continue;
      const r = semearEm(c, L, p.esp, x, z, 'semente'); if(r.ok){ dispersoes++; return true; }
    }
    return false;
  }
  function passoDia(c, L, d){
    Array.from(c.plantas.values()).forEach(function(p){
      if(!c.plantas.has(p.id)) return; const e = ESP[p.esp];
      const a = avaliarEm(p.esp, p.x, p.z, c, L);
      if(a){ p.taxa = a.taxa; p.limitante = a.limitante; if(a.piso !== undefined) p.y = a.piso; } else { p.taxa = 0; p.limitante = 'sem_trecho'; }   // layout mudou entre visitas: sem trecho = sem condicoes
      if(p.estagio !== 'semente') consumir(c, p, d);
      if(p.estagio === 'semente'){
        p.prog += d; if(p.prog >= e.dias.semente){ if(p.taxa >= MIN_TAXA){ p.estagio = 'broto'; p.prog = 0; } else { c.plantas.delete(p.id); registrar({ tipo:'semente_falha', esp:p.esp, limitante:p.limitante }); } }
      } else if(p.estagio === 'senescente'){
        p.prog += d; if(p.prog >= e.dias.senescente) morrer(c, p, 'velhice');
      } else {
        if(p.taxa < MIN_TAXA){ p.estresse += d; if(p.estresse >= LIM_ESTRESSE){ morrer(c, p, 'estresse:' + p.limitante); return; } }
        else { p.estresse = Math.max(0, p.estresse - d * 0.5); p.prog += d * p.taxa; if(p.prog >= e.dias[p.estagio]){ p.prog = 0; p.estagio = ESTAGIOS[ESTAGIOS.indexOf(p.estagio) + 1]; } }
        if(p.estagio === 'adulta' && rnd() < e.pSemente * p.taxa * d) dispersar(c, L, p);
      }
    });
  }
  // ---- colonizacao inicial determinista por caverna (mesmo id = mesmas posicoes/especies); sorteia pontos nos trechos ----
  function hash(s){ s = String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function colonizar(c, L){
    if(c.semeado) return 0; const tr = trechosDe(L); if(!tr.length) return 0; c.semeado = true; const R = mulberry(hash('sub:' + c.id)); let n = 0;
    for(let i = 0; i < COLONIA_INICIAL * 8 && n < COLONIA_INICIAL; i++){
      const t = tr[Math.floor(R() * tr.length) % tr.length], x = t.cx + (R() * 2 - 1) * t.hw, z = t.cz + (R() * 2 - 1) * t.hl;
      const esp = ESP_IDS[Math.floor(R() * ESP_IDS.length) % ESP_IDS.length], estg = R() < 0.5 ? 'jovem' : 'broto';
      const a = avaliarEm(esp, x, z, c, L); if(!a || !a.germina) continue; const r2 = semearEm(c, L, esp, x, z, estg); if(r2.ok) n++;
    }
    registrar({ tipo:'colonizacao', caverna:c.id, plantas:n }); return n;
  }
  // ---- passo (chamado pela E2 a cada ~2 s, so com o mundo `submersa` ativo) ----
  function passo(m, dt){
    if(!ligada() || m !== MUNDO || !mundoOk) return null;
    const L = ler(); if(!L || L.dentro !== true || L.id === null || L.id === undefined) return null;
    carregarSave(); const c = cv(L.id, true); if(!c) return null;
    const dias = clamp(dt, 0, MAX_DT, 0) / TEMPO_DIA_S; passos++;
    const col = colonizar(c, L); if(col > 0) marcarSujo(c);
    if(dias <= 0){ sincronizarVisual(c, L); return { caverna:c.id, plantas:c.plantas.size, colonizadas:col }; }
    c.dias += dias; diasTotal += dias; const ad = adubar(c, L, dias); passoDia(c, L, dias); decompor(c, dias); sincronizarVisual(c, L); marcarSujo(c); salvar(false);
    return { caverna:c.id, plantas:c.plantas.size, colonizadas:col, adubados:ad };
  }
  function listar(id){
    const out = []; cavernas.forEach(function(c, k){ if(id !== undefined && String(id) !== k) return; c.plantas.forEach(function(p){ out.push({ caverna:k, id:p.id, esp:p.esp, estagio:p.estagio, x:arred(p.x), y:arred(p.y), z:arred(p.z), taxa:arred(p.taxa), limitante:p.limitante }); }); }); return out;
  }
  function limpar(id){ carregarSave(); const n0 = cavernas.size; let r; saveSujo = true; if(id === undefined){ cavernas.clear(); r = n0; } else r = cavernas.delete(String(id)) ? 1 : 0; if(r && (id === undefined || String(id) === visCv)) visLimparTudo(); return r; }
  E.assinar('submersa-e7c2', { passo:function(id, dt){ passo(id, dt); }, aoSair:function(id){ if(id === undefined || id === MUNDO) salvar(true); } }, { mundos:[MUNDO] });
  try{ if(typeof window.addEventListener === 'function') window.addEventListener('pagehide', function(){ salvar(true); }); }catch(_){}
  const API = {
    versao:VERSAO, passo:passo, semear:semear, avaliar:avaliar,
    luzEm:function(x, z){ const L = ler(); return L ? luzEm(L, Number(x), Number(z)) : null; },
    avaliarEm:function(e, x, z){ const L = ler(); return L ? avaliarEm(e, Number(x), Number(z), L.dentro ? cv(L.id, false) : null, L) : null; },
    indicadoresEm:function(x, z){ const L = ler(); const i = indEm(Number(x), Number(z), L && L.dentro ? cv(L.id, false) : null); return i ? copia(i) : null; },
    celulaEm:function(id, x, z){ const q = celula(cv(id, false), Number(x), Number(z), false); return q ? copia(q) : null; },
    listar:listar, limpar:limpar, serializar:serializar, carregar:carregarDe, salvar:salvar, especies:function(){ return copia(ESP); }, especieIds:function(){ return ESP_IDS.slice(); },
    parametros:function(){ return copia({ MUNDO:MUNDO, TEMPO_DIA_S:TEMPO_DIA_S, MIN_TAXA:MIN_TAXA, LIM_ESTRESSE:LIM_ESTRESSE, F_TEMP:F_TEMP, LUZ_TEMA:LUZ_TEMA, K_DIST:K_DIST, MAX_CAVERNAS:MAX_CAVERNAS, MAX_PLANTAS_PAD:MAX_PLANTAS_PAD, COLONIA_INICIAL:COLONIA_INICIAL, MAX_DT:MAX_DT, CEL:CEL, MAX_CEL:MAX_CEL, K_CONSUMO:K_CONSUMO, K_DEC:K_DEC, RETORNO:RETORNO, RELAX:RELAX, ADUBO_MO:ADUBO_MO, ADUBO_N:ADUBO_N }); },
    diagnostico:function(){
      const f = fonte(), L = ler(), por = {}; cavernas.forEach(function(c, k){ por[k] = { plantas:c.plantas.size, semeado:c.semeado, dias:arred(c.dias), celulas:c.celulas.size }; });
      return { versao:VERSAO, ativa:ligada(), mundoAtivado:mundoOk, estadoMundo:_g(function(){ return E.config(MUNDO).estado; }, null), fonteSubmersa:fonteFn ? 'teste' : (f ? 'jogo' : 'indisponivel'), dentro:!!(L && L.dentro), cavernaAtual:L && L.dentro ? String(L.id) : null, tema:L && L.dentro ? (L.tema || null) : null,
        passos:passos, diasSimulados:arred(diasTotal), semeadas:semeadas, mortes:mortes, dispersoes:dispersoes, expulsos:expulsos, save:{ ativo:!KILL_SAVE, carregado:saveCarregado, sujo:saveSujo, gravacoes:saveGravacoes, cavernasCarregadas:saveCarregadas, erros:saveErros, intervaloS:SAVE_INT_S }, visual:visOk(), visualInfo:{ caverna:visCv, desenhadasAgora:visMap.size, desenhadasTotal:visDesenhadas, removidas:visRemovidas, limpezas:visLimpezas, falhas:copia(visFalhas), kill:KILL_VIS, e4:!!Vv, cenaRegistrada:cenaReg }, luminosidadeBase:luzSup(), consumidoTotal:arred(consumidoTotal), aduboTotal:arred(aduboTotal), decompostoTotal:arred(decompostoTotal), cavernas:por, ultimos:copia(log),
        assinaturaOk:_g(function(){ return E.diagnostico().assinantes > 0; }, false) };
    },
    desativarMundo:desativarMundo, ativarMundo:ativarMundo,
    _fonte:function(fn){ const a = fonteFn; fonteFn = typeof fn === 'function' ? fn : null; return a; },
    _rng:function(fn){ const a = rngFn; rngFn = typeof fn === 'function' ? fn : null; return a; },
    _save:function(s, rel){ const a = { s:storeFn, r:relogioFn }; storeFn = s || null; relogioFn = typeof rel === 'function' ? rel : null; saveCarregado = false; saveSujo = false; saveUltimo = -1e9; return a; },
    _visual:function(v){ const a = Vv; Vv = v || null; cenaReg = false; visMap.clear(); visCv = null; return a; },
    _reset:function(){ visLimparTudo(); visDesenhadas = 0; visRemovidas = 0; visLimpezas = 0; Object.keys(visFalhas).forEach(function(k){ delete visFalhas[k]; }); saveSujo = false; saveCarregado = false; saveUltimo = -1e9; cavernas.clear(); log.length = 0; consumidoTotal = 0; decompostoTotal = 0; aduboTotal = 0; expulsos = 0; }
  };
  window.ECOLOGIA_SUBMERSA_V1 = Object.freeze(API);
  window.ecologiaSubmersaV375 = function(){ return API.diagnostico(); };
  window.ecologiaSubmersaSemearV375 = function(esp){ const p = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, null); if(!p) return { ok:false, motivo:'sem_avatar' }; return API.semear(esp || 'musgo-aquatico', p.x, p.z, { estagio:'broto' }); };
  // ---- suite (Node/navegador): nao toca no jogo real; usa fonte e rng simulados, restaura tudo no fim ----
  window.testarEcologiaSubmersaV375 = function(){
    const res = [], T = function(n, c){ res.push({ t:n, ok:!!c }); };
    const prevF = API._fonte(null), prevR = API._rng(null); let clock = 1000; const store = { d:null };
    const prevS = API._save({ ler:function(){ return store.d; }, gravar:function(d){ store.d = JSON.parse(JSON.stringify(d)); return true; } }, function(){ return clock; }), prevV = API._visual(null);
    const RS = function(){ API._reset(); store.d = null; clock += 1000; }; RS();
    const mk = function(id, tema, temp, extra){ const L = { dentro:true, id:id, tema:tema || 'rochosa', temperaturaAgua:temp || 'fria', entrada:{ x:0, y:-5, z:0 }, trechos:[{ tipo:'camara', no:1, cx:0, cy:-6, cz:0, hw:20, hh:3, hl:20 }, { tipo:'tunel', no:2, cx:40, cy:-8, cz:0, hw:15, hh:2, hl:5 }], bolsoes:[{ id:'b', no:2, ySuperficie:-10.5 }] }; if(extra) Object.keys(extra).forEach(function(k){ L[k] = extra[k]; }); return L; };
    let L = mk('sub_1_1'); const fonteL = function(){ return L; };
    const cheio = { umidade:100, materiaOrganica:100, nitrogenio:100, fosforo:100, calcio:100, potassio:100, salinidade:0, compactacao:0 };
    try{
      T('mundo configurado', API.diagnostico().estadoMundo === 'configurado' && API.diagnostico().mundoAtivado);
      API._fonte(fonteL);
      T('luz decai com a distancia da entrada', API.luzEm(0, 0) > API.luzEm(30, 0) && API.luzEm(30, 0) >= 0);
      T('tema costeiro e mais claro que rochoso', (function(){ const a = API.luzEm(0, 0); L = mk('sub_1_1', 'costeira'); const b = API.luzEm(0, 0); L = mk('sub_1_1'); return b > a; })());
      T('luz limita (luminosidade)', (function(){ const a = API.avaliar('alga-de-caverna', cheio, 5, 'amena'); return a.limitante === 'luminosidade' && a.taxa < 1 && a.germina; })());
      T('sem luz minima nao limita (esponja/tapete)', API.avaliar('esponja-cristalina', cheio, 0, 'fria').taxa === 1 && API.avaliar('tapete-bacteriano', cheio, 0, 'quente').taxa === 1);
      T('temperatura limita', (function(){ const a = API.avaliar('tapete-bacteriano', cheio, 50, 'fria'); return a.limitante === 'temperatura' && Math.abs(a.taxa - 0.4) < 1e-9; })());
      T('semear fora da caverna recusa', (function(){ API._fonte(function(){ return { dentro:false }; }); const r = API.semear('esponja-cristalina', 0, 0); API._fonte(fonteL); return !r.ok && r.motivo === 'fora_de_submersa'; })());
      T('semear recusas (especie, fora dos trechos, seco)', API.semear('x', 0, 0).motivo === 'especie_desconhecida' && API.semear('esponja-cristalina', 200, 200).motivo === 'fora_dos_trechos' && API.semear('esponja-cristalina', 40, 0).motivo === 'seco');
      const s1 = API.semear('esponja-cristalina', 3, 4, { estagio:'broto' });
      T('semear ok ancora no piso do trecho', s1.ok && s1.y === -9 && API.listar('sub_1_1')[0].y === -9);
      T('especie fora do ambiente nao germina (temperatura)', API.avaliarEm('tapete-bacteriano', 3, 4).limitante === 'temperatura');
      RS(); API._rng(function(){ return 0.9; });
      const p0 = API.passo('submersa', 1), l1 = API.listar('sub_1_1').map(function(p){ return p.esp + '@' + p.x + ',' + p.z; }).join('|');
      T('colonizacao inicial planta e so uma vez', p0.colonizadas > 0 && API.passo('submersa', 1).colonizadas === 0);
      RS(); API.passo('submersa', 1);
      T('colonizacao determinista por id', API.listar('sub_1_1').map(function(p){ return p.esp + '@' + p.x + ',' + p.z; }).join('|') === l1);
      T('estados separados por id', (function(){ L = mk('sub_9_9'); API.passo('submersa', 1); const a = API.listar('sub_9_9').length, b = API.listar('sub_1_1').length; L = mk('sub_1_1'); return a > 0 && b > 0 && Object.keys(API.diagnostico().cavernas).length === 2; })());
      T('limite de 12 cavernas (LRU)', (function(){ for(let i = 0; i < 14; i++){ L = mk('lru_' + i); API.passo('submersa', 1); } const d = API.diagnostico(); L = mk('sub_1_1'); return Object.keys(d.cavernas).length === 12 && d.expulsos >= 1; })());
      RS(); API._rng(function(){ return 0.9; });
      API.semear('esponja-cristalina', 3, 4, { estagio:'broto' }); const c0 = API.diagnostico();
      for(let i = 0; i < 80; i++) API.passo('submersa', 10);
      const pl = API.listar('sub_1_1').filter(function(p){ return p.x === 3 && p.z === 4; })[0];
      T('crescimento: broto avanca de estagio', !!pl && pl.estagio !== 'broto');
      T('consumo de nutrientes sob a planta', API.diagnostico().consumidoTotal > 0 && API.celulaEm('sub_1_1', 3, 4).calcio < 0);
      L = mk('sub_1_1', 'rochosa', 'fria', { trechos:[] });
      for(let i = 0; i < 40; i++) API.passo('submersa', 10);
      T('layout sem trecho: planta morre por estresse', API.listar('sub_1_1').filter(function(p){ return p.x === 3 && p.z === 4; }).length === 0 && API.diagnostico().mortes > 0);
      L = mk('sub_1_1');
      T('morte gera serrapilheira que decompoe e devolve nutrientes', (function(){ const q0 = API.celulaEm('sub_1_1', 3, 4); for(let i = 0; i < 60; i++) API.passo('submersa', 10); return API.diagnostico().decompostoTotal > 0 && !!q0; })());
      RS(); L = mk('sub_2_2', 'vulcanica', 'quente'); API._rng(function(){ return 0; });
      API.semear('tapete-bacteriano', 3, 4, { estagio:'adulta' }); const antes = API.listar('sub_2_2').length; API.passo('submersa', 10);
      T('dispersao de adulta (so em ponto valido)', API.listar('sub_2_2').length > antes && API.diagnostico().dispersoes > 0 && API.listar('sub_2_2').every(function(p){ return p.x < 21 && p.x > -21; }));
      T('passo ignora outro mundo e fora da caverna', API.passo('hub', 5) === null && (function(){ API._fonte(function(){ return { dentro:false }; }); const r = API.passo('submersa', 5); API._fonte(fonteL); return r === null; })());
      T('dt invalido nao quebra', (function(){ API.passo('submersa', NaN); API.passo('submersa', -5); API.passo('submersa', Infinity); return true; })());
      T('diagnostico completo', (function(){ const d = API.diagnostico(); return d.versao === '1.0' && d.fonteSubmersa === 'teste' && d.dentro === true && d.cavernaAtual === 'sub_2_2' && d.tema === 'vulcanica' && typeof d.assinaturaOk === 'boolean'; })());
      T('limpar remove', API.limpar('sub_2_2') === 1 && API.listar('sub_2_2').length === 0);
      T('desativar/ativar mundo', (function(){ const a = API.desativarMundo(); const e1 = E.config(MUNDO).estado; const b = API.ativarMundo().ok; return a && e1 === 'planejado' && b && E.config(MUNDO).estado === 'configurado'; })());
      // ---- E7c-3: visual (E4 simulada) ----
      const calls = { pl:[], rm:[], lim:0, cena:0, sau:[], cenaFn:null }; let vid = 1;
      const mock = { definirCena:function(m, f){ calls.cena++; calls.cenaFn = f; return true; }, plantar:function(m, f, x, z, o){ calls.pl.push({ m:m, f:f, x:x, z:z, o:o }); return { ok:true, id:vid++ }; }, remover:function(i){ calls.rm.push(i); return true; }, limpar:function(){ calls.lim++; return 0; }, definirSaude:function(i, sd){ calls.sau.push([i, sd]); return true; } };
      RS(); API._visual(mock); L = mk('sub_5_5'); API._rng(function(){ return 0.9; });
      API.semear('esponja-cristalina', 3, 4, { estagio:'jovem' });
      T('visual: usa a forma da E4, mundo submersa e y = piso do trecho', calls.pl.length === 1 && calls.pl[0].m === 'submersa' && calls.pl[0].f === 'arbusto' && calls.pl[0].o.y === -9 && API.diagnostico().visualInfo.desenhadasAgora === 1);
      T('visual: cena registrada via cenaSubmersaV375', calls.cena === 1 && typeof calls.cenaFn === 'function');
      T('visual: semente nao e desenhada', (function(){ const n = calls.pl.length; API.semear('musgo-aquatico', 5, 5); return calls.pl.length === n; })());
      T('visual: trocar de caverna limpa a E4', (function(){ const l0 = calls.lim; L = mk('sub_6_6'); API.passo('submersa', 1); return calls.lim > l0; })());
      RS(); API._visual(mock); L = mk('sub_7_7'); API._rng(function(){ return 0.9; }); const rm0 = calls.rm.length; API.semear('esponja-cristalina', 3, 4, { estagio:'jovem' });
      L = mk('sub_7_7', 'rochosa', 'fria', { trechos:[] }); for(let i = 0; i < 40; i++) API.passo('submersa', 10); L = mk('sub_1_1');
      T('visual: planta que morre sai da E4', calls.rm.length > rm0 && API.diagnostico().visualInfo.desenhadasAgora === 0);
      T('visual desligado (sem E4) nao desenha nem quebra', (function(){ API._visual(null); const n = calls.pl.length; RS(); API.passo('submersa', 5); return calls.pl.length === n && API.diagnostico().visual === false; })());
      // ---- E7c-3: save aditivo por caverna ----
      RS(); L = mk('sub_8_8'); API._rng(function(){ return 0.9; }); API.passo('submersa', 10);
      T('save: grava aditivo apos o passo (v1, cv)', !!store.d && store.d.v === 1 && !!store.d.cv.sub_8_8 && store.d.cv.sub_8_8.p.length > 0);
      const g0 = API.diagnostico().save.gravacoes; clock += 5; API.passo('submersa', 10);
      T('save: no maximo 1 gravacao a cada 30 s', API.diagnostico().save.gravacoes === g0); clock += 40; API.passo('submersa', 10);
      T('save: volta a gravar depois de 30 s', API.diagnostico().save.gravacoes === g0 + 1);
      T('save: round-trip preserva plantas, dias e nutrientes', (function(){ const snap = JSON.parse(JSON.stringify(API.serializar())), a = JSON.stringify(snap.cv.sub_8_8); API._reset(); const n = API.carregar(snap); const depois = JSON.stringify(API.serializar().cv.sub_8_8); return n === 1 && depois === a && API.listar('sub_8_8').length === snap.cv.sub_8_8.p.length && snap.cv.sub_8_8.q.length > 0; })());
      T('save: nunca grava antes de ler o save existente', (function(){ RS(); store.d = { v:1, cv:{ guardada:{ d:1, s:1, p:[], q:[] } } }; const antes = JSON.stringify(store.d); const r = API.salvar(true); return r === false && JSON.stringify(store.d) === antes; })());
      T('save: carrega no 1o passo e preserva as outras cavernas', (function(){ L = mk('sub_8_8'); RS(); API.passo('submersa', 10); const snap = JSON.parse(JSON.stringify(API.serializar())); RS(); store.d = snap; L = mk('sub_9_1'); API.passo('submersa', 10); clock += 100; API.passo('submersa', 10); const ids = Object.keys(store.d.cv).sort().join(','); L = mk('sub_1_1'); return API.diagnostico().save.cavernasCarregadas === 1 && ids === 'sub_8_8,sub_9_1'; })());
      T('save: recusa dados invalidos', (function(){ RS(); const lixo = { v:1, cv:{ 'a b':{ d:1, s:1, p:[], q:[] }, x1:{ d:1, s:1, p:[[99, 0, 0, 0, 0, 0], [0, 'a', 0, 0, 0, 0], [0, 1e9, 0, 0, 0, 0], [0, true, 2, 1, 0, 0], [0, 1, 2, 1, 0, 0]], q:[['bad', 1, 1, 1, 1, 1, 1], ['1,2', 1, 1, 1, 1, 1, 1]] } } }; return API.carregar(null) === 0 && API.carregar({ v:2, cv:{} }) === 0 && API.carregar([]) === 0 && API.carregar(lixo) === 1 && API.listar('x1').length === 1 && !!API.celulaEm('x1', 4, 8); })());
      T('save: no maximo 8 cavernas gravadas', (function(){ RS(); for(let i = 0; i < 10; i++){ L = mk('sv_' + i); API.passo('submersa', 10); } L = mk('sub_1_1'); return Object.keys(API.serializar().cv).length === 8; })());
      T('save: forcar grava dentro do intervalo e limpar marca sujo', (function(){ RS(); L = mk('sub_8_8'); API.passo('submersa', 10); const g = API.diagnostico().save.gravacoes; clock += 1; const a = API.salvar(true); API.limpar('sub_8_8'); return a === true && API.diagnostico().save.gravacoes === g + 1 && API.diagnostico().save.sujo === true; })());
      // ---- E7c-4: adubo por seres da caverna ----
      RS(); API._visual(null); API._rng(function(){ return 0.9; });
      L = mk('sub_4_4', 'rochosa', 'fria', { seres:[{ k:'cardume', x:3, y:-8, z:4 }, { k:'hostil', x:-10, y:-8, z:-10 }, { k:'criatura', x:40, y:-9, z:0 }, { k:'cardume', x:NaN, z:1 }, null, { k:'cardume', x:200, z:200 }] });
      const ad = API.passo('submersa', 10);
      T('adubo: so cardume/criatura em trecho com agua (hostil, seco, fora e invalido nao)', ad.adubados === 1 && API.diagnostico().aduboTotal > 0);
      T('adubo: sobe materia organica e nitrogenio na celula do cardume', (function(){ const q = API.celulaEm('sub_4_4', 3, 4); return !!q && q.materiaOrganica > 0 && q.nitrogenio > 0; })());
      T('adubo: celula do hostil nao recebe', (function(){ const q = API.celulaEm('sub_4_4', -10, -10); return !q || (q.materiaOrganica === 0 && q.nitrogenio === 0); })());
      T('adubo: fonte sem seres nao quebra', (function(){ L = mk('sub_4_5'); const r = API.passo('submersa', 10); return r.adubados === 0; })());
      T('temperatura "morna" do jogo conta como amena', API.avaliar('musgo-aquatico', cheio, 50, 'morna').taxa === 1 && API.avaliar('tapete-bacteriano', cheio, 50, 'morna').limitante === 'temperatura');
      L = mk('sub_1_1');
    }catch(e){ T('excecao: ' + (e && e.message), false); }
    finally{ API._fonte(prevF); API._rng(prevR); API._reset(); API._save(prevS.s, prevS.r); API._visual(prevV); }
    const falhas = res.filter(function(r){ return !r.ok; }).map(function(r){ return r.t; }), ok = res.length - falhas.length;
    try{ console.log('testarEcologiaSubmersaV375: ' + ok + '/' + res.length + (falhas.length ? ' FALHAS: ' + falhas.join(' | ') : '')); }catch(_){}
    return { ok:ok, total:res.length, falhas:falhas };
  };
})();
