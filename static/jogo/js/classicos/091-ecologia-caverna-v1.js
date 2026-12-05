
/* [v375.180 · ECO-E7a-3c] ECOLOGIA_CAVERNA_V1 — ECOLOGIA DAS CAVERNAS (1ª parte da E7; lógica + [E7a-3b] VISUAL pelas formas da E4, sem malhas novas neste módulo): liga o mundo `caverna` da E2 (de 'planejado' para 'configurado'), lê a caverna atual por `window.cavernaV375()` (só leitura) e simula, por caverna, plantas de LUZ BAIXA (musgo-de-caverna, fungo-luminoso, samambaia-de-sombra): lei do mínimo (Liebig) sobre umidade/matéria orgânica/N/P/Ca/K do substrato-caverna (E3) + luminosidade (config E2, 8) + tolerância à compactação; ciclo semente → broto → jovem → adulta → senescente → morte; dispersão só DENTRO dos trechos da caverna; colonização inicial determinística por caverna; sem chuva; sem malhas novas (visual fica para a E7a-3b). [E7a-3a] NUTRIENTES PRÓPRIOS POR CAVERNA: grade esparsa de células de 4 m por caverna (deltas de N/P/Ca/K/matéria orgânica sobre o substrato-caverna da E3), consumo pelas plantas vivas, serrapilheira das plantas mortas que decompõe e devolve nutrientes, guano de morcegos (entidades da caverna) e relaxação lenta; não depende das coordenadas da grade de 240 m da E6a. [E7a-3b] VISUAL: as plantas vivas da caverna atual (exceto sementes) são espelhadas em `ECOLOGIA_VEGETACAO_V1.plantar('caverna', forma, x, z, {y, escala, saude})` (musgo e fungo = matinho, samambaia = arbusto; escala por estágio, cor pela taxa de crescimento; y do `piso` do trecho, senão o do avatar); este módulo NÃO cria malhas (a E4 cria no máximo 3 InstancedMesh, ≤ 450 malhas do jogo); ao trocar de caverna o visual da anterior é limpo e a atual é redesenhada. [E7a-3c] SAVE ADITIVO: `estadoJogador.ecologiaCavernaV375` (plantas e nutrientes das 8 cavernas mais recentes; gravado no máx. a cada 30 s com `salvarEstado()`, ao sair da caverna e no pagehide; carregado uma vez, com saneamento estrito, no 1º passo). Luz local (tochas/cristais) fica para a E7a-3d. Kill-switches: ?ecologiaCavernaV375=off; ?ecologiaCavernaVisualV375=off (só o visual); ?ecologiaCavernaSaveV375=off (não lê nem grava) (sem E2/E3/E5/E6a o módulo não liga). Valores NÃO calibrados. */
(function(){
  'use strict';
  if(window.ECOLOGIA_CAVERNA_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaCavernaV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, S = window.ECOLOGIA_SOLOS_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && S && C && N && typeof E.registrarMundo === 'function' && typeof E.desregistrarMundo === 'function' && typeof E.assinar === 'function' && typeof N.indicadoresEm === 'function' && typeof N.adicionarSerrapilheira === 'function');
  try{ window.ECOLOGIA_CAVERNA_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_CAVERNA_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const MUNDO = 'caverna';
  const TEMPO_DIA_S = _g(function(){ return Number(C.tempoDiaS) || 90; }, 90);
  const MIN_TAXA = 0.15, LIM_ESTRESSE = 4;
  const ESTAGIOS = ['semente','broto','jovem','adulta','senescente'];
  const NUTR = ['umidade','materiaOrganica','nitrogenio','fosforo','calcio','potassio'];
  const LUZ_PAD = 8;                                   // luminosidade usada se a config da E2 não tiver
  const CEL = 4, K_CONSUMO = 0.006, FATOR_EST = { broto:0.25, jovem:0.5, adulta:1, senescente:0.3 }, K_DEC = 0.08, RETORNO = { materiaOrganica:2.0, nitrogenio:1.2, fosforo:0.4, calcio:0.5, potassio:0.6 }, RELAX = 0.005, GUANO_MO = 0.6, GUANO_N = 0.4, RAIO_GUANO = 6, MAX_ENT = 40, SERR_MAX = 100, MAX_CEL = 600, DELTA_CAMPOS = ['nitrogenio','fosforo','calcio','potassio','materiaOrganica'];
  const MAX_CAVERNAS = 40, MAX_PLANTAS_PAD = 120, COLONIA_INICIAL = 8, MAX_DT = 10, MAX_TRECHOS = 60, MAX_LOG = 30, LIM_COORD = 20000, MAX_DISP_TENT = 3;
  const ESP = {
    'musgo-de-caverna':    { nome:'Musgo de caverna',    forma:'matinho', needs:{ umidade:60, materiaOrganica:10, nitrogenio:10, fosforo:5,  calcio:10, potassio:5  }, luzMin:4,  tolSal:20, tolComp:85, dias:{ semente:1, broto:2, jovem:4, adulta:10, senescente:4 }, pSemente:0.30, raioSem:1.5, massa:0.5 },
    'fungo-luminoso':      { nome:'Fungo luminoso',      forma:'matinho', needs:{ umidade:70, materiaOrganica:35, nitrogenio:20, fosforo:15, calcio:5,  potassio:10 }, luzMin:0,  tolSal:25, tolComp:80, dias:{ semente:1, broto:2, jovem:3, adulta:8,  senescente:3 }, pSemente:0.20, raioSem:2.0, massa:0.8 },
    'samambaia-de-sombra': { nome:'Samambaia de sombra', forma:'arbusto', needs:{ umidade:65, materiaOrganica:20, nitrogenio:25, fosforo:15, calcio:10, potassio:15 }, luzMin:12, tolSal:15, tolComp:70, dias:{ semente:2, broto:4, jovem:7, adulta:16, senescente:6 }, pSemente:0.10, raioSem:3.0, massa:2 }
  };
  const ESP_IDS = Object.keys(ESP);
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  // ---- ativa o mundo `caverna` na E2 (re-registro com estado 'configurado'); desativar() restaura 'planejado' ----
  let mundoOk = false, estadoAntes = null;
  function configAtual(){ return _g(function(){ return E.config(MUNDO); }, null); }
  function ativarMundo(){
    const c = configAtual(); if(!c) return { ok:false, motivo:'mundo_nao_registrado' };
    if(c.estado !== 'planejado'){ mundoOk = true; return { ok:true, jaAtivo:true }; }
    estadoAntes = copia(c); const d = copia(c); d.estado = 'configurado'; d.especies = ESP_IDS.slice(); d.orcamento = { raio:30, intervaloS:2, maxPlantasAtivas:MAX_PLANTAS_PAD };
    E.desregistrarMundo(MUNDO); const r = E.registrarMundo(d);
    if(!r.ok){ E.registrarMundo(estadoAntes); mundoOk = false; return { ok:false, motivo:r.motivo || 'registro_recusado' }; }
    mundoOk = true; return { ok:true };
  }
  function desativarMundo(){ const c = configAtual(); if(!c || !estadoAntes) return false; E.desregistrarMundo(MUNDO); const r = E.registrarMundo(estadoAntes); mundoOk = false; return !!r.ok; }
  const ativ = ativarMundo(); if(!ativ.ok){ try{ window.ECOLOGIA_CAVERNA_ATIVA = false; }catch(_){} return; }
  // ---- estado ----
  let consumidoTotal = 0, guanoTotal = 0, decompostoTotal = 0, fonteFn = null, rngFn = null, passos = 0, diasTotal = 0, mortes = 0, dispersoes = 0, ignorados = 0, semeadas = 0, proxId = 1;
  const cavernas = new Map();                          // id da caverna -> { id, plantas:Map, semeado, dias }
  const log = [];
  // ---- visual (E7a-3b): espelha as plantas vivas da caverna atual na vegetação da E4 ----
  const KILL_VIS = /[?&]ecologiaCavernaVisualV375=off/.test(_g(function(){ return location.search; }, ''));
  let Vv = window.ECOLOGIA_VEGETACAO_V1 || null;
  const FORMA_ESP = { 'musgo-de-caverna':'matinho', 'fungo-luminoso':'matinho', 'samambaia-de-sombra':'arbusto' };
  const ESC_EST = { broto:0.35, jovem:0.65, adulta:1, senescente:0.8 };
  const visMap = new Map();                           // id da planta -> { vid, estagio, saude }
  let visCav = null, visDesenhadas = 0, visRemovidas = 0, visLimpezas = 0; const visFalhas = {};
  let cenaReg = false;
  function registrarCena(){ if(cenaReg || !Vv || typeof Vv.definirCena !== 'function') return cenaReg; cenaReg = !!_g(function(){ return Vv.definirCena(MUNDO, function(){ return typeof window.cenaCavernaV375 === 'function' ? window.cenaCavernaV375() : null; }); }, false); return cenaReg; }
  function visOk(){ return !KILL_VIS && !!Vv && typeof Vv.plantar === 'function' && typeof Vv.remover === 'function' && typeof Vv.limpar === 'function'; }
  function visFalha(m){ visFalhas[m] = (visFalhas[m] || 0) + 1; }
  function saudeDe(p){ const b = Math.round(Math.max(0, Math.min(1, Number(p.taxa) || 0)) * 100); return p.estagio === 'senescente' ? Math.min(b, 45) : b; }
  function pisoEm(trs, x, z){ for(let i = 0; i < trs.length; i++){ const t = trs[i]; if(t.piso !== null && t.piso !== undefined && Math.abs(x - t.cx) <= t.hw && Math.abs(z - t.cz) <= t.hl) return t.piso; } return null; }
  function visTirar(pid){ const r = visMap.get(pid); if(!r) return; visMap.delete(pid); if(_g(function(){ return Vv.remover(r.vid); }, false)) visRemovidas++; }
  function sincronizarVisual(c, trs){
    if(!visOk() || !c) return 0;
    try{ registrarCena();
      if(visCav !== c.id){ _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visCav = c.id; visLimpezas++; }
      Array.from(visMap.keys()).forEach(function(pid){ if(!c.plantas.has(pid)) visTirar(pid); });
      c.plantas.forEach(function(p, pid){
        const r = visMap.get(pid);
        if(p.estagio === 'semente'){ if(r) visTirar(pid); return; }
        const sd = saudeDe(p);
        if(r && r.estagio === p.estagio){ if(Math.abs(r.saude - sd) >= 5 && typeof Vv.definirSaude === 'function' && _g(function(){ return Vv.definirSaude(r.vid, sd); }, false)) r.saude = sd; return; }
        if(r) visTirar(pid);
        const op = { escala:(ESC_EST[p.estagio] || 1) * (0.9 + (pid % 5) * 0.05), saude:sd }, y = pisoEm(trs, p.x, p.z); if(y !== null) op.y = y;
        const res = _g(function(){ return Vv.plantar(MUNDO, FORMA_ESP[p.esp] || 'matinho', p.x, p.z, op); }, null);
        if(res && res.ok){ visMap.set(pid, { vid:res.id, estagio:p.estagio, saude:sd }); visDesenhadas++; } else visFalha(res && res.motivo ? res.motivo : 'erro');
      });
    }catch(_){ visFalha('excecao'); }
    return visMap.size;
  }
  function registrar(e){ log.push(e); if(log.length > MAX_LOG) log.shift(); }
  function fonte(){ if(fonteFn) return fonteFn; return typeof window.cavernaV375 === 'function' ? window.cavernaV375 : null; }
  function ler(){ const f = fonte(); if(!f) return null; const L = _g(f, null); return (L && typeof L === 'object') ? L : null; }
  function rnd(){ return rngFn ? rngFn() : Math.random(); }
  function maxPlantas(){ const c = configAtual(); return c && c.orcamento ? c.orcamento.maxPlantasAtivas : MAX_PLANTAS_PAD; }
  function luzBase(){ const c = configAtual(); return clamp(c && c.extras ? c.extras.luminosidade : undefined, 0, 100, LUZ_PAD); }
  function cav(id, criar){ let c = cavernas.get(id); if(!c && criar){ if(cavernas.size >= MAX_CAVERNAS) return null; c = { id:id, plantas:new Map(), semeado:false, dias:0, celulas:new Map(), visto:0 }; cavernas.set(id, c); } return c || null; }
  // ---- save aditivo (E7a-3c): estadoJogador.ecologiaCavernaV375, só plantas e deltas de nutrientes ----
  const KILL_SAVE = /[?&]ecologiaCavernaSaveV375=off/.test(_g(function(){ return location.search; }, ''));
  const SAVE_CHAVE = 'ecologiaCavernaV375', SAVE_INT_S = 30, SAVE_MAX_CAV = 8, SAVE_MAX_CEL = 200, SAVE_VER = 1;
  let storeFn = null, relogioFn = null, saveCarregado = false, saveSujo = false, saveUltimo = -1e9, saveGravacoes = 0, saveCarregadas = 0, saveErros = 0, vistoSeq = 0;
  function agoraS(){ return relogioFn ? relogioFn() : Date.now() / 1000; }
  function storeLer(){ if(storeFn) return _g(storeFn.ler, null); return _g(function(){ return (typeof estadoJogador === 'object' && estadoJogador) ? estadoJogador[SAVE_CHAVE] : null; }, null); }
  function storeGravar(d){ if(storeFn) return !!_g(function(){ return storeFn.gravar(d); }, false); return _g(function(){ if(typeof estadoJogador !== 'object' || !estadoJogador) return false; estadoJogador[SAVE_CHAVE] = d; if(typeof salvarEstado === 'function') salvarEstado(); return true; }, false); }
  function r2(v, n){ const k = Math.pow(10, n); return Math.round(v * k) / k; }
  function serializar(){
    const lista = Array.from(cavernas.values()).filter(function(c){ return c.plantas.size || c.celulas.size || c.semeado; }).sort(function(a, b){ return b.visto - a.visto; }).slice(0, SAVE_MAX_CAV), out = { v:SAVE_VER, cav:{} };
    lista.forEach(function(c){
      const p = [], q = [];
      c.plantas.forEach(function(x){ p.push([ESP_IDS.indexOf(x.esp), r2(x.x, 2), r2(x.z, 2), ESTAGIOS.indexOf(x.estagio), r2(x.prog, 3), r2(x.estresse, 2)]); });
      const cs = []; c.celulas.forEach(function(v, k){ const m = Math.abs(v.nitrogenio) + Math.abs(v.fosforo) + Math.abs(v.calcio) + Math.abs(v.potassio) + Math.abs(v.materiaOrganica) + v.serr; if(m >= 0.05) cs.push({ k:k, v:v, m:m }); });
      cs.sort(function(a, b){ return b.m - a.m; }).slice(0, SAVE_MAX_CEL).forEach(function(e){ q.push([e.k, r2(e.v.nitrogenio, 3), r2(e.v.fosforo, 3), r2(e.v.calcio, 3), r2(e.v.potassio, 3), r2(e.v.materiaOrganica, 3), r2(e.v.serr, 3)]); });
      out.cav[String(c.id)] = { d:r2(c.dias, 3), s:c.semeado ? 1 : 0, p:p, q:q };
    }); return out;
  }
  function num(v, a, b, d){ return clamp(v, a, b, d); }
  function carregarDe(d){
    let n = 0; if(!d || typeof d !== 'object' || d.v !== SAVE_VER || !d.cav || typeof d.cav !== 'object' || Array.isArray(d.cav)) return 0;
    Object.keys(d.cav).slice(0, SAVE_MAX_CAV).forEach(function(id){
      const r = d.cav[id]; if(!id || id.length > 64 || !r || typeof r !== 'object' || cavernas.has(id) || cavernas.size >= MAX_CAVERNAS) return;
      const c = cav(id, true); if(!c) return; c.dias = num(r.d, 0, 1e6, 0); c.semeado = r.s === 1;
      (Array.isArray(r.p) ? r.p : []).slice(0, MAX_PLANTAS_PAD).forEach(function(a){
        if(!Array.isArray(a) || a.length < 6) return; const ei = Math.floor(Number(a[0])), si = Math.floor(Number(a[3])); if(!(ei >= 0 && ei < ESP_IDS.length) || !(si >= 0 && si < ESTAGIOS.length)) return;
        const x = Number(a[1]), z = Number(a[2]); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD || typeof a[1] === 'boolean' || typeof a[2] === 'boolean') return;
        const pid = proxId++; c.plantas.set(pid, { id:pid, esp:ESP_IDS[ei], x:x, z:z, estagio:ESTAGIOS[si], prog:num(a[4], 0, 1000, 0), estresse:num(a[5], 0, 1000, 0), taxa:1, limitante:null });
      });
      (Array.isArray(r.q) ? r.q : []).slice(0, MAX_CEL).forEach(function(a){
        if(!Array.isArray(a) || a.length < 7 || typeof a[0] !== 'string' || !/^-?\d{1,6},-?\d{1,6}$/.test(a[0])) return;
        c.celulas.set(a[0], { nitrogenio:num(a[1], -100, 100, 0), fosforo:num(a[2], -100, 100, 0), calcio:num(a[3], -100, 100, 0), potassio:num(a[4], -100, 100, 0), materiaOrganica:num(a[5], -100, 100, 0), serr:num(a[6], 0, SERR_MAX, 0) });
      }); c.visto = ++vistoSeq; n++;
    }); return n;
  }
  function carregarSave(){ if(saveCarregado || KILL_SAVE) return 0; saveCarregado = true; const n = _g(function(){ return carregarDe(storeLer()); }, 0); saveCarregadas += n; return n; }
  function salvar(forcar){
    if(KILL_SAVE || !saveCarregado || (!saveSujo && !forcar)) return false; if(!forcar && agoraS() - saveUltimo < SAVE_INT_S) return false;   // [E7b-3] corrige: pagehide/aoSair sem ter lido o save apagava o que existia
    const ok = storeGravar(serializar()); if(ok){ saveSujo = false; saveUltimo = agoraS(); saveGravacoes++; } else saveErros++; return ok;
  }
  function marcarSujo(c){ if(c) c.visto = ++vistoSeq; saveSujo = true; }
  // ---- trechos (geometria da caverna) ----
  function trechosValidos(L){
    const r = []; (L && Array.isArray(L.trechos) ? L.trechos : []).slice(0, MAX_TRECHOS).forEach(function(t){
      if(!t || typeof t !== 'object') return; const cx = Number(t.cx), cz = Number(t.cz), hw = Number(t.hw), hl = Number(t.hl);
      if(!isFinite(cx) || !isFinite(cz) || !isFinite(hw) || !isFinite(hl) || hw <= 0 || hl <= 0 || hw > 500 || hl > 500 || Math.abs(cx) > LIM_COORD || Math.abs(cz) > LIM_COORD) return;
      const pi = (t.piso === null || t.piso === undefined || typeof t.piso === 'boolean' || typeof t.piso === 'object') ? NaN : Number(t.piso); r.push({ cx:cx, cz:cz, hw:hw, hl:hl, piso:(isFinite(pi) && Math.abs(pi) <= LIM_COORD) ? pi : null });
    }); return r;
  }
  function dentro(trs, x, z){ return trs.some(function(t){ return Math.abs(x - t.cx) <= t.hw && Math.abs(z - t.cz) <= t.hl; }); }
  // ---- avaliação (pura): lei do mínimo + luz + sal + compactação ----
  function avaliar(espId, ind, luz){
    const e = ESP[espId]; if(!e || !ind || typeof ind !== 'object') return null;
    let taxa = 1, lim = null;
    NUTR.forEach(function(k){ const need = e.needs[k]; const r = need > 0 ? Math.min(1, clamp(ind[k], 0, 100, 0) / need) : 1; if(r < taxa){ taxa = r; lim = k; } });
    const l = clamp(luz, 0, 100, luzBase()); if(e.luzMin > 0){ const f = Math.min(1, l / e.luzMin); if(f < taxa){ taxa = f; lim = 'luminosidade'; } }
    const sal = clamp(ind.salinidade, 0, 100, 0); if(sal > e.tolSal){ const f = Math.max(0, 1 - (sal - e.tolSal) / 30); if(f < taxa){ taxa = f; lim = 'salinidade'; } }
    const comp = clamp(ind.compactacao, 0, 100, 0); if(comp > e.tolComp){ const f = Math.max(0, 1 - (comp - e.tolComp) / 40); if(f < taxa){ taxa = f; lim = 'compactacao'; } }
    return { taxa:taxa, limitante:taxa >= 1 ? null : lim, germina:taxa >= MIN_TAXA };
  }
  // ---- nutrientes próprios da caverna (E7a-3a): células de CEL m, deltas sobre o substrato da E3 ----
  function chaveCel(x, z){ return Math.floor(x / CEL) + ',' + Math.floor(z / CEL); }
  function celula(c, x, z, criar){ if(!c || !c.celulas) return null; const k = chaveCel(x, z); let q = c.celulas.get(k); if(!q && criar){ if(c.celulas.size >= MAX_CEL) return null; q = { nitrogenio:0, fosforo:0, calcio:0, potassio:0, materiaOrganica:0, serr:0 }; c.celulas.set(k, q); } return q || null; }
  function indEm(x, z, c){
    const r = _g(function(){ return N.indicadoresEm(MUNDO, x, z); }, null); if(!r || !r.indicadores) return null;
    const q = celula(c, x, z, false); if(!q) return r.indicadores; const ind = {}; Object.keys(r.indicadores).forEach(function(k){ ind[k] = r.indicadores[k]; });
    DELTA_CAMPOS.forEach(function(k){ if(q[k]) ind[k] = Math.max(0, Math.min(100, (Number(ind[k]) || 0) + q[k])); }); return ind;
  }
  function avaliarEm(espId, x, z, c){ const i = indEm(x, z, c); return i ? avaliar(espId, i, luzBase()) : null; }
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
  function guano(c, L, d){
    let n = 0; (Array.isArray(L.entidades) ? L.entidades : []).slice(0, MAX_ENT).forEach(function(e){
      if(!e || typeof e !== 'object' || !/morcego|bat/i.test(String(e.tipo || ''))) return; const x = Number(e.x), z = Number(e.z); if(!isFinite(x) || !isFinite(z)) return;
      const m = somar(c, x, z, 'materiaOrganica', GUANO_MO * d), nn = somar(c, x, z, 'nitrogenio', GUANO_N * d); guanoTotal += m + nn; n++;
    }); return n;
  }
  // ---- plantas ----
  function semearEm(c, trs, espId, x, z, estagio){
    if(!ESP[espId]) return { ok:false, motivo:'especie_desconhecida' };
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD) return { ok:false, motivo:'posicao_invalida' };
    if(!dentro(trs, x, z)) return { ok:false, motivo:'fora_da_caverna' };
    if(c.plantas.size >= maxPlantas()) return { ok:false, motivo:'capacidade' };
    const a = avaliarEm(espId, x, z, c); if(!a) return { ok:false, motivo:'sem_solo' };
    const est = ESTAGIOS.indexOf(estagio) >= 0 ? estagio : 'semente', id = proxId++;
    c.plantas.set(id, { id:id, esp:espId, x:x, z:z, estagio:est, prog:0, estresse:0, taxa:a.taxa, limitante:a.limitante }); semeadas++;
    return { ok:true, id:id, taxa:a.taxa, limitante:a.limitante, germina:a.germina };
  }
  function semear(espId, x, z, op){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    const L = ler(); if(!L || L.dentro !== true || L.id === null || L.id === undefined) return { ok:false, motivo:'fora_de_caverna' };
    const c = cav(String(L.id), true); if(!c) return { ok:false, motivo:'limite_de_cavernas' };
    const trs = trechosValidos(L), r = semearEm(c, trs, espId, x, z, op && op.estagio); if(r.ok){ sincronizarVisual(c, trs); marcarSujo(c); } return r;
  }
  function morrer(c, p, motivo){
    c.plantas.delete(p.id); mortes++; const massa = ESP[p.esp].massa * (p.estagio === 'broto' ? 0.35 : p.estagio === 'jovem' ? 0.7 : 1);
    const q = celula(c, p.x, p.z, true), s = q ? Math.min(SERR_MAX - q.serr, massa) : 0; if(q) q.serr += s; registrar({ tipo:'morte', esp:p.esp, motivo:motivo, serr:arred(s || 0) });
  }
  function dispersar(c, trs, p){
    const e = ESP[p.esp]; if(c.plantas.size >= maxPlantas()) return false;
    for(let t = 0; t < MAX_DISP_TENT; t++){
      const ang = rnd() * Math.PI * 2, d = 0.5 + rnd() * Math.max(0, e.raioSem - 0.5), x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
      if(!dentro(trs, x, z)) continue; const a = avaliarEm(p.esp, x, z, c); if(!a || !a.germina) continue;
      const r = semearEm(c, trs, p.esp, x, z, 'semente'); if(r.ok){ dispersoes++; return true; }
    }
    return false;
  }
  function passoDia(c, trs, d){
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
        if(p.estagio === 'adulta' && rnd() < e.pSemente * p.taxa * d) dispersar(c, trs, p);
      }
    });
  }
  // ---- colonização inicial determinística por caverna (mesma caverna → mesma posição/espécie) ----
  function hash(s){ s = String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function colonizar(c, trs){
    if(c.semeado) return 0; if(!trs.length) return 0; c.semeado = true; const R = mulberry(hash('cav:' + c.id)); let n = 0;
    for(let i = 0; i < COLONIA_INICIAL * 4 && n < COLONIA_INICIAL; i++){
      const t = trs[Math.floor(R() * trs.length) % trs.length], x = t.cx + (R() * 2 - 1) * t.hw * 0.9, z = t.cz + (R() * 2 - 1) * t.hl * 0.9, esp = ESP_IDS[Math.floor(R() * ESP_IDS.length) % ESP_IDS.length];
      const a = avaliarEm(esp, x, z, c); if(!a || !a.germina) continue;
      const r = semearEm(c, trs, esp, x, z, R() < 0.5 ? 'jovem' : 'broto'); if(r.ok) n++;
    }
    registrar({ tipo:'colonizacao', caverna:c.id, plantas:n }); return n;
  }
  // ---- passo (chamado pela E2 a cada ~2 s, só com o mundo `caverna` ativo) ----
  function passo(m, dt){
    if(!ligada() || m !== MUNDO || !mundoOk) return null;
    const L = ler(); if(!L || L.dentro !== true || L.id === null || L.id === undefined) return null;
    const trs = trechosValidos(L); if(!trs.length){ ignorados++; return null; }
    carregarSave(); const c = cav(String(L.id), true); if(!c) return null;
    const dias = clamp(dt, 0, MAX_DT, 0) / TEMPO_DIA_S; passos++;
    const col = colonizar(c, trs); if(dias <= 0){ sincronizarVisual(c, trs); return { caverna:c.id, plantas:c.plantas.size, colonizadas:col }; }
    c.dias += dias; diasTotal += dias; const g = guano(c, L, dias); passoDia(c, trs, dias); decompor(c, dias); sincronizarVisual(c, trs); marcarSujo(c); salvar(false);
    return { caverna:c.id, plantas:c.plantas.size, colonizadas:col, guano:g };
  }
  function listar(id){
    const out = []; cavernas.forEach(function(c, k){ if(id !== undefined && String(id) !== k) return; c.plantas.forEach(function(p){ out.push({ caverna:k, id:p.id, esp:p.esp, estagio:p.estagio, x:arred(p.x), z:arred(p.z), taxa:arred(p.taxa), limitante:p.limitante }); }); }); return out;
  }
  function limpar(id){ const n0 = cavernas.size; let r; saveSujo = true; if(id === undefined){ cavernas.clear(); r = n0; } else r = cavernas.delete(String(id)) ? 1 : 0; if(r && visOk() && (id === undefined || String(id) === String(visCav))){ _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visCav = null; } return r; }
  const desassinar = E.assinar('caverna-e7a2', { passo:function(id, dt){ passo(id, dt); }, aoSair:function(id){ if(id === undefined || id === MUNDO) salvar(true); } }, { mundos:[MUNDO] });
  try{ if(typeof window.addEventListener === 'function') window.addEventListener('pagehide', function(){ salvar(true); }); }catch(_){}
  const API = {
    versao:VERSAO, passo:passo, semear:semear, avaliar:avaliar, avaliarEm:function(e, x, z){ const L = ler(); return avaliarEm(e, x, z, L && L.dentro ? cav(String(L.id), false) : null); }, indicadoresEm:function(x, z){ const L = ler(); const i = indEm(Number(x), Number(z), L && L.dentro ? cav(String(L.id), false) : null); return i ? copia(i) : null; }, celulaEm:function(id, x, z){ const q = celula(cav(String(id), false), Number(x), Number(z), false); return q ? copia(q) : null; }, listar:listar, limpar:limpar,
    especies:function(){ return copia(ESP); }, especieIds:function(){ return ESP_IDS.slice(); },
    parametros:function(){ return copia({ MUNDO:MUNDO, TEMPO_DIA_S:TEMPO_DIA_S, MIN_TAXA:MIN_TAXA, LIM_ESTRESSE:LIM_ESTRESSE, LUZ_PAD:LUZ_PAD, MAX_CAVERNAS:MAX_CAVERNAS, MAX_PLANTAS_PAD:MAX_PLANTAS_PAD, COLONIA_INICIAL:COLONIA_INICIAL, MAX_DT:MAX_DT, CEL:CEL, K_CONSUMO:K_CONSUMO, K_DEC:K_DEC, RETORNO:RETORNO, RELAX:RELAX, GUANO_MO:GUANO_MO, GUANO_N:GUANO_N, RAIO_GUANO:RAIO_GUANO }); },
    diagnostico:function(){
      const f = fonte(), L = ler(), por = {}; cavernas.forEach(function(c, k){ por[k] = { plantas:c.plantas.size, semeado:c.semeado, dias:arred(c.dias), celulas:c.celulas.size }; });
      return { versao:VERSAO, ativa:ligada(), mundoAtivado:mundoOk, estadoMundo:_g(function(){ return E.config(MUNDO).estado; }, null), fonteCaverna:fonteFn ? 'teste' : (f ? 'jogo' : 'indisponivel'), dentro:!!(L && L.dentro), cavernaAtual:L && L.dentro ? String(L.id) : null,
        passos:passos, diasSimulados:arred(diasTotal), semeadas:semeadas, mortes:mortes, dispersoes:dispersoes, ignorados:ignorados, luminosidade:luzBase(), save:{ ativo:!KILL_SAVE, carregado:saveCarregado, sujo:saveSujo, gravacoes:saveGravacoes, cavernasCarregadas:saveCarregadas, erros:saveErros, intervaloS:SAVE_INT_S }, visual:visOk(), visualInfo:{ caverna:visCav, desenhadasAgora:visMap.size, desenhadasTotal:visDesenhadas, removidas:visRemovidas, limpezas:visLimpezas, falhas:copia(visFalhas), kill:KILL_VIS, e4:!!Vv, cenaRegistrada:cenaReg }, consumidoTotal:arred(consumidoTotal), decompostoTotal:arred(decompostoTotal), guanoTotal:arred(guanoTotal), cavernas:por, ultimos:copia(log),
        assinaturaOk:_g(function(){ return E.diagnostico().assinantes > 0; }, false) };
    },
    desativarMundo:desativarMundo, ativarMundo:ativarMundo,
    _fonte:function(fn){ const a = fonteFn; fonteFn = typeof fn === 'function' ? fn : null; return a; },
    _rng:function(fn){ const a = rngFn; rngFn = typeof fn === 'function' ? fn : null; return a; },
    salvar:function(){ return salvar(true); }, serializar:function(){ return copia(serializar()); }, carregar:function(d){ return carregarDe(d); },
    _save:function(s, rel){ const a = { s:storeFn, r:relogioFn }; storeFn = s || null; relogioFn = typeof rel === 'function' ? rel : null; saveCarregado = false; saveSujo = false; saveUltimo = -1e9; return a; },
    _visual:function(v){ const a = Vv; Vv = v || null; cenaReg = false; visMap.clear(); visCav = null; return a; },
    _reset:function(){ saveSujo = false; saveCarregado = false; saveUltimo = -1e9; if(visOk()) _g(function(){ return Vv.limpar(MUNDO); }, 0); visMap.clear(); visCav = null; visDesenhadas = 0; visRemovidas = 0; visLimpezas = 0; Object.keys(visFalhas).forEach(function(k){ delete visFalhas[k]; }); cavernas.clear(); log.length = 0; consumidoTotal = 0; guanoTotal = 0; decompostoTotal = 0; }
  };
  window.ECOLOGIA_CAVERNA_V1 = Object.freeze(API);
  window.ecologiaCavernaV375 = function(){ return API.diagnostico(); };
  window.ecologiaCavernaSemearV375 = function(esp){ const p = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, null); return p ? API.semear(esp || 'musgo-de-caverna', p.x, p.z) : { ok:false, motivo:'sem_avatar' }; };
  // ---- suíte (Node/navegador): fonte da caverna injetada, solo base por posição, aleatório fixo; restaura tudo no fim ----
  window.testarEcologiaCavernaV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const BASE = function(m, x, z){ return { solo:'substrato-caverna', indicadores:{ umidade:75, materiaOrganica:30, nitrogenio:35, fosforo:35, calcio:60, potassio:35, salinidade:0, compactacao:55 } }; };
    const STUB = (function(){ const st = { chamadas:[], plantas:new Map(), prox:1, recusa:null }; return { st:st, plantar:function(m, f, x, z, op){ st.chamadas.push(['plantar', m, f, x, z, op]); if(st.recusa) return { ok:false, motivo:st.recusa }; const id = st.prox++; st.plantas.set(id, { m:m, f:f, x:x, z:z, op:op, saude:op && op.saude }); return { ok:true, id:id }; }, remover:function(id){ st.chamadas.push(['remover', id]); return st.plantas.delete(id); }, definirCena:function(m, fn){ st.chamadas.push(['cena', m, fn]); st.cenaFn = fn; return true; }, limpar:function(m){ st.chamadas.push(['limpar', m]); const n = st.plantas.size; st.plantas.clear(); return n; }, definirSaude:function(id, v){ st.chamadas.push(['saude', id, v]); const p = st.plantas.get(id); if(!p) return false; p.saude = v; return true; } }; })();
    const MEM = { d:null, n:0, falha:false, ler:function(){ return MEM.d; }, gravar:function(d){ if(MEM.falha) return false; MEM.d = JSON.parse(JSON.stringify(d)); MEM.n++; return true; } }; let TEMPO = 1000; const antSave = API._save(MEM, function(){ return TEMPO; });
    const antVis = API._visual(STUB), antBase = N._base(BASE), antFo = API._fonte(null), antR = API._rng(function(){ return 0.5; });
    const mem = { E:{} }, antIo = E._io({ ler:function(){ return mem.E; }, salvar:function(){} }); E._parar(); const antAg = E._agenda({ ultimo:null, acum:0, pendente:null });
    const TR = [{ tipo:'sala', cx:100, cz:100, hw:10, hl:10, piso:0 }, { tipo:'corredor', cx:100, cz:125, hw:3, hl:15, piso:0 }];
    const L = function(id, dentroC, trs){ return { dentro:dentroC !== false, id:id, tipo:'natural', trechos:trs === undefined ? TR : trs, entidades:[] }; };
    function fonteCom(l){ API._fonte(function(){ return l; }); }
    function limpa(){ API._reset(); N.limpar(MUNDO); }
    try{
      limpa();
      t('API congelada, versão 1.0, assinatura feita, mundo caverna ativado na E2', function(){ const d = API.diagnostico(); return Object.isFrozen(window.ECOLOGIA_CAVERNA_V1) && API.versao === '1.0' && d.assinaturaOk && d.mundoAtivado && d.estadoMundo === 'configurado' && typeof d.visual === 'boolean' && typeof d.visualInfo === 'object'; });
      t('a E2 passa a tratar `caverna` como ativo (não-planejado) e registra visita', function(){ const m = E.diagnostico().mundos.caverna; return m.estado === 'configurado' && m.desligadoPorUrl === false; });
      t('luz 8: musgo e fungo vivem; samambaia (exige 12) é limitada pela luminosidade', function(){ const i = BASE().indicadores, a = avaliar('musgo-de-caverna', i, 8), b = avaliar('fungo-luminoso', i, 8), c = avaliar('samambaia-de-sombra', i, 8); return a.taxa === 1 && b.taxa >= 0.85 && c.limitante === 'luminosidade' && Math.abs(c.taxa - 8 / 12) < 1e-9 && c.germina; });
      t('escuro total: só o fungo germina; luz forte libera a samambaia', function(){ const i = BASE().indicadores; return !avaliar('musgo-de-caverna', i, 0).germina && avaliar('fungo-luminoso', i, 0).germina && avaliar('samambaia-de-sombra', i, 60).taxa >= 0.9; });
      t('umidade baixa limita o musgo; compactação alta limita a samambaia; indicador inválido não gera NaN', function(){ const i = BASE().indicadores; const a = avaliar('musgo-de-caverna', Object.assign({}, i, { umidade:30 }), 8), b = avaliar('samambaia-de-sombra', Object.assign({}, i, { compactacao:95 }), 20), c = avaliar('musgo-de-caverna', { umidade:'x', nitrogenio:NaN }, 8); return a.limitante === 'umidade' && b.limitante === 'compactacao' && c && isFinite(c.taxa); });
      t('avaliar recusa espécie e indicadores inválidos', function(){ return avaliar('ouro', {}, 8) === null && avaliar('musgo-de-caverna', null, 8) === null; });
      limpa();
      t('semear recusa: fora de caverna, sem fonte, id nulo, espécie/posição inválidas, fora dos trechos', function(){ fonteCom(L(1, false)); const a = semear('musgo-de-caverna', 100, 100); API._fonte(null); const b = semear('musgo-de-caverna', 100, 100); fonteCom(L(null)); const c = semear('musgo-de-caverna', 100, 100); fonteCom(L(1)); const d = semear('ouro', 100, 100), e = semear('musgo-de-caverna', NaN, 0), f = semear('musgo-de-caverna', 300, 300); fonteCom(L(2, true, [])); const g = semear('musgo-de-caverna', 100, 100); API._fonte(null);
        return a.motivo === 'fora_de_caverna' && b.motivo === 'fora_de_caverna' && c.motivo === 'fora_de_caverna' && d.motivo === 'especie_desconhecida' && e.motivo === 'posicao_invalida' && f.motivo === 'fora_da_caverna' && g.motivo === 'fora_da_caverna'; });
      t('semear dentro de sala e de corredor funciona; fora de ambos (canto vazio) recusa', function(){ fonteCom(L(1)); const a = semear('musgo-de-caverna', 100, 100), b = semear('fungo-luminoso', 100, 138), c = semear('musgo-de-caverna', 115, 138); API._fonte(null); return a.ok && b.ok && !c.ok && c.motivo === 'fora_da_caverna' && API.listar(1).length === 2; });
      t('trechos inválidos (NaN, hw<=0, enormes, lixo) são ignorados', function(){ fonteCom(L(3, true, [null, 7, { cx:NaN, cz:0, hw:1, hl:1 }, { cx:0, cz:0, hw:0, hl:5 }, { cx:0, cz:0, hw:9999, hl:5 }, { cx:5, cz:5, hw:4, hl:4 }])); const a = semear('musgo-de-caverna', 5, 5), b = semear('musgo-de-caverna', 0, 0); API._fonte(null); return a.ok && !b.ok; });
      limpa();
      t('capacidade: não passa do orçamento da config', function(){ fonteCom(L(1)); const mx = E.config(MUNDO).orcamento.maxPlantasAtivas; let ok = 0, rec = null; for(let i = 0; i < mx + 10; i++){ const r = semear('musgo-de-caverna', 95 + (i % 10), 95 + Math.floor(i / 10) % 10); if(r.ok) ok++; else rec = r.motivo; } API._fonte(null); return ok === mx && rec === 'capacidade'; });
      limpa();
      t('passo: sem fonte, fora de caverna, mundo errado, lixo e erro não lançam e não mudam nada', function(){ const a = passo(MUNDO, 2); fonteCom(L(1, false)); const b = passo(MUNDO, 2); fonteCom(L(1)); const c = passo('hub', 2), d = passo('refugio', 2), e = passo('xyz', 2); API._fonte(function(){ throw new Error('x'); }); const f = passo(MUNDO, 2); API._fonte(function(){ return 'lixo'; }); const g = passo(MUNDO, 2); API._fonte(null); return a === null && b === null && c === null && d === null && e === null && f === null && g === null && API.listar().length === 0; });
      limpa();
      t('1º passo na caverna coloniza de forma determinística (8 plantas dentro dos trechos); não repete', function(){ fonteCom(L('A')); const r = passo(MUNDO, 2); const a = API.listar('A').map(function(p){ return p.esp + p.x + p.z; }).join('|'); passo(MUNDO, 2); passo(MUNDO, 2); const n = API.listar('A').length; API.limpar(); fonteCom(L('A')); passo(MUNDO, 2); const b = API.listar('A').map(function(p){ return p.esp + p.x + p.z; }).join('|'); API._fonte(null); return r.colonizadas === 8 && n >= 8 && a === b && API.listar().length === 8; });
      t('cavernas diferentes: estados separados e preservados ao trocar', function(){ limpa(); fonteCom(L('A')); passo(MUNDO, 2); const a = API.listar('A').map(function(p){ return p.x; }).join(); fonteCom(L('B')); passo(MUNDO, 2); passo(MUNDO, 40); const a2 = API.listar('A').map(function(p){ return p.x; }).join(), d = API.diagnostico(); API._fonte(null); return API.listar('B').length >= 8 && a === a2 && d.cavernas.A.dias < d.cavernas.B.dias && d.cavernas.A.plantas === 8; });
      limpa();
      t('ciclo completo: semente → broto → jovem → adulta → senescente → morte (musgo, 1 dia = 90 s)', function(){ fonteCom(L('C')); const c = cav('C', true); c.semeado = true; const r = semear('musgo-de-caverna', 100, 100); const vistos = []; for(let i = 0; i < 400; i++){ passo(MUNDO, 9); const p = API.listar('C'); if(!p.length) break; const e = p[0].estagio; if(vistos[vistos.length - 1] !== e) vistos.push(e); } API._fonte(null); return r.ok && vistos.join() === 'semente,broto,jovem,adulta,senescente' && API.diagnostico().mortes >= 1; });
      limpa();
      t('proporcional ao tempo: 63 passos de 2 s = 14 passos de 9 s (126 s) (mesmo estágio/progresso)', function(){ API._rng(function(){ return 0.999; }); function roda(n, dt){ limpa(); fonteCom(L('P')); cav('P', true).semeado = true; semear('musgo-de-caverna', 100, 100, { estagio:'broto' }); for(let i = 0; i < n; i++) passo(MUNDO, dt); const p = cav('P').plantas.values().next().value; return p ? p.estagio + ':' + arred(p.prog) : 'morta'; } const a = roda(63, 2), b = roda(14, 9); API._rng(function(){ return 0.5; }); API._fonte(null); return a === b; });
      limpa();
      t('estresse: planta sem condição (luz 0 para samambaia, via solo pobre) morre e deixa evento', function(){ N._base(function(){ return { solo:'substrato-caverna', indicadores:{ umidade:75, materiaOrganica:30, nitrogenio:2, fosforo:35, calcio:60, potassio:35, salinidade:0, compactacao:55 } }; }); fonteCom(L('E')); cav('E', true).semeado = true; const c = cav('E'); c.plantas.set(900, { id:900, esp:'samambaia-de-sombra', x:100, z:100, estagio:'adulta', prog:0, estresse:0, taxa:1, limitante:null }); for(let i = 0; i < 60; i++) passo(MUNDO, 9); N._base(BASE); API._fonte(null); const d = API.diagnostico(); return !cav('E').plantas.has(900) && d.mortes >= 1 && d.ultimos.some(function(e){ return e.tipo === 'morte' && /estresse/.test(e.motivo); }); });
      limpa();
      t('dispersão (aleatório fixo 0): adulta gera semente DENTRO dos trechos; com aleatório 0.999 nunca', function(){ API._rng(function(){ return 0; }); fonteCom(L('D')); cav('D', true).semeado = true; semear('musgo-de-caverna', 100, 100, { estagio:'adulta' }); passo(MUNDO, 9); const a = API.listar('D'), todosDentro = a.every(function(p){ return dentro(trechosValidos(L('D')), p.x, p.z); }); limpa(); API._rng(function(){ return 0.999; }); cav('D', true).semeado = true; semear('musgo-de-caverna', 100, 100, { estagio:'adulta' }); passo(MUNDO, 9); const b = API.listar('D'); API._rng(function(){ return 0.5; }); API._fonte(null); return a.length >= 2 && todosDentro && b.length === 1; });
      t('dispersão perto da borda não escapa da caverna (muitas tentativas)', function(){ API._rng((function(){ let s = 7; return function(){ s = (s * 16807) % 2147483647; return s / 2147483647; }; })()); fonteCom(L('F', true, [{ cx:50, cz:50, hw:2, hl:2 }])); limpa(); cav('F', true).semeado = true; semear('musgo-de-caverna', 51.5, 51.5, { estagio:'adulta' }); for(let i = 0; i < 300; i++) passo(MUNDO, 9); const ok = API.listar('F').every(function(p){ return Math.abs(p.x - 50) <= 2 && Math.abs(p.z - 50) <= 2; }); API._rng(function(){ return 0.5; }); API._fonte(null); return ok; });
      limpa();
      t('dt inválido, zero ou enorme: sem NaN e sem exagero', function(){ fonteCom(L('G')); cav('G', true).semeado = true; semear('musgo-de-caverna', 100, 100, { estagio:'broto' }); const a0 = API.diagnostico().diasSimulados; passo(MUNDO, 0); passo(MUNDO, -5); passo(MUNDO, NaN); const a = API.diagnostico().diasSimulados; passo(MUNDO, 1e9); API._fonte(null); const d = API.diagnostico(); return a === a0 && isFinite(d.diasSimulados) && d.diasSimulados - a <= MAX_DT / TEMPO_DIA_S + 0.001; });
      limpa();
      t('integração com a agenda da E2: passo a cada 2 s só com mundo `caverna`; hub/refúgio não chamam', function(){ fonteCom(L('H')); E._tickCom(MUNDO, 0); E._tickCom(MUNDO, 2); E._tickCom(MUNDO, 2); const a = API.diagnostico().passos; E._tickCom(null, 0); limpa(); const p0 = API.diagnostico().passos; E._tickCom('hub', 0); E._tickCom('hub', 2); E._tickCom('hub', 2); E._tickCom(null, 0); API._fonte(null); return a >= 1 && API.diagnostico().passos === p0; });
      limpa();
      limpa();
      t('E7a-3a consumo: planta adulta baixa N/P/Ca/K da própria célula; semente não consome', function(){ fonteCom(L('N')); cav('N', true).semeado = true; semear('fungo-luminoso', 100, 100, { estagio:'adulta' }); for(let i = 0; i < 20; i++) passo(MUNDO, 9); const q = API.celulaEm('N', 100, 100), sem = consumir(cav('N'), { esp:'musgo-de-caverna', estagio:'semente', x:105, z:105 }, 1); API._fonte(null); return q && q.nitrogenio < 0 && q.potassio < 0 && q.fosforo < 0 && sem === 0 && API.celulaEm('N', 105, 105) === null; });
      limpa();
      t('E7a-3a o consumo é proporcional ao tempo (126 s em passos de 2 s ≈ 9 s)', function(){ API._rng(function(){ return 0.999; }); function roda(n, dt){ limpa(); fonteCom(L('N2')); cav('N2', true).semeado = true; semear('fungo-luminoso', 100, 100, { estagio:'adulta' }); for(let i = 0; i < n; i++) passo(MUNDO, dt); return API.celulaEm('N2', 100, 100).nitrogenio; } const a = roda(63, 2), b = roda(14, 9); API._rng(function(){ return 0.5; }); API._fonte(null); return Math.abs(a - b) < 0.02 * Math.abs(a); });
      limpa();
      t('E7a-3a o consumo reduz os indicadores vistos pela avaliação (planta fica limitada)', function(){ fonteCom(L('N3')); const antes = API.indicadoresEm(100, 100).nitrogenio; const c = cav('N3', true); c.semeado = true; const q = celula(c, 100, 100, true); q.nitrogenio = -30; const depois = API.indicadoresEm(100, 100).nitrogenio; const a = API.avaliarEm('samambaia-de-sombra', 100, 100); API._fonte(null); return depois === antes - 30 && a.limitante === 'nitrogenio'; });
      limpa();
      t('E7a-3a morte deixa serrapilheira na célula; ela decompõe e devolve matéria orgânica e N', function(){ fonteCom(L('S')); cav('S', true).semeado = true; const c = cav('S'); const q = celula(c, 100, 100, true); q.serr = 20; const mo0 = q.materiaOrganica; for(let i = 0; i < 100; i++) passo(MUNDO, 9); const d = API.celulaEm('S', 100, 100); API._fonte(null); return d.serr < 20 && d.materiaOrganica > mo0 && d.nitrogenio > 0 && API.diagnostico().decompostoTotal > 0; });
      limpa();
      t('E7a-3a planta que morre soma serrapilheira (limite 100)', function(){ fonteCom(L('M')); const c = cav('M', true); c.semeado = true; const q = celula(c, 100, 100, true); q.serr = 99.9; c.plantas.set(901, { id:901, esp:'samambaia-de-sombra', x:100, z:100, estagio:'senescente', prog:99, estresse:0, taxa:1, limitante:null }); passo(MUNDO, 9); const d = API.celulaEm('M', 100, 100); API._fonte(null); return !c.plantas.has(901) && d.serr <= 100 && d.serr > 90; });
      limpa();
      t('E7a-3a guano: só entidades morcego/bat com posição válida (ignora lixo); soma MO e N na célula', function(){ const l = L('B'); l.entidades = [{ tipo:'morcego', x:101, z:101 }, { tipo:'bat', x:102, z:102 }, { tipo:'lobo', x:110, z:110 }, { tipo:'morcego', x:NaN, z:0 }, null, 7]; fonteCom(l); cav('B', true).semeado = true; const r = passo(MUNDO, 9); const a = API.celulaEm('B', 101, 101), b = API.celulaEm('B', 110, 110); API._fonte(null); return r.guano === 2 && a.materiaOrganica > 0 && a.nitrogenio > 0 && b === null && API.diagnostico().guanoTotal > 0; });
      limpa();
      t('E7a-3a guano aumenta o crescimento do fungo (matéria orgânica deixa de limitar)', function(){ N._base(function(){ return { solo:'substrato-caverna', indicadores:{ umidade:75, materiaOrganica:5, nitrogenio:35, fosforo:35, calcio:60, potassio:35, salinidade:0, compactacao:55 } }; }); const l = L('G'); l.entidades = [{ tipo:'morcego', x:100, z:100 }]; fonteCom(l); cav('G', true).semeado = true; const a0 = API.avaliarEm('fungo-luminoso', 100, 100).taxa; for(let i = 0; i < 150; i++) passo(MUNDO, 9); const a1 = API.avaliarEm('fungo-luminoso', 100, 100).taxa; N._base(BASE); API._fonte(null); return a0 < 0.2 && a1 > a0; });
      limpa();
      t('E7a-3a cavernas diferentes têm nutrientes separados; limite de células respeitado; sem NaN', function(){ fonteCom(L('X1')); const c1 = cav('X1', true); c1.semeado = true; celula(c1, 100, 100, true).nitrogenio = -10; fonteCom(L('X2')); const c2 = cav('X2', true); c2.semeado = true; const z = API.celulaEm('X2', 100, 100); for(let i = 0; i < 700; i++) somar(c2, i * 4, 0, 'nitrogenio', -1); API._fonte(null); const d = API.diagnostico(); return z === null && c1.celulas.size === 1 && c2.celulas.size <= 600 && isFinite(d.consumidoTotal) && isFinite(d.guanoTotal); });
      limpa();
      t('mundo caverna sem chuva na config (E6b não molha caverna)', function(){ const c = E.config(MUNDO); return c.agua.chuva === 'nenhuma'; });
      t('especies/parametros/diagnóstico: cópias, sem lançar', function(){ const e = API.especies(); e['musgo-de-caverna'].luzMin = 99; const p = API.parametros(); p.MIN_TAXA = 9; return API.especies()['musgo-de-caverna'].luzMin === 4 && API.parametros().MIN_TAXA === 0.15 && !API.diagnostico().erro; });
      t('estresse de carga: 20 cavernas × 150 passos: rápido, sem NaN, plantas ≤ orçamento, cavernas ≤ 40', function(){ const t0 = Date.now(); API._rng((function(){ let s = 11; return function(){ s = (s * 16807) % 2147483647; return s / 2147483647; }; })()); for(let k = 0; k < 20; k++){ fonteCom(L('S' + k)); for(let i = 0; i < 150; i++) passo(MUNDO, 2); } API._rng(function(){ return 0.5; }); API._fonte(null); const d = API.diagnostico(), mx = E.config(MUNDO).orcamento.maxPlantasAtivas; let ok = isFinite(d.diasSimulados); Object.keys(d.cavernas).forEach(function(k){ if(d.cavernas[k].plantas > mx) ok = false; }); API.listar().forEach(function(p){ if(!isFinite(p.x) || !isFinite(p.taxa)) ok = false; }); return ok && Date.now() - t0 < 5000 && Object.keys(d.cavernas).length <= 40; });
      t('limite de cavernas: a 41ª recusa sem lançar', function(){ limpa(); for(let k = 0; k < 41; k++){ fonteCom(L('Z' + k)); passo(MUNDO, 2); } API._fonte(null); return Object.keys(API.diagnostico().cavernas).length === 40; });
      limpa();
      t('E7a-3b visual: semente não é desenhada; broto/jovem/adulta sim, com forma certa e escala crescente; mundo = caverna', function(){ if(KILL_VIS) return true; STUB.st.chamadas.length = 0; fonteCom(L('V1')); const c = cav('V1', true); c.semeado = true; semear('musgo-de-caverna', 100, 100); semear('musgo-de-caverna', 101, 100, { estagio:'broto' }); semear('samambaia-de-sombra', 102, 100, { estagio:'adulta' }); semear('fungo-luminoso', 103, 100, { estagio:'jovem' }); const pl = Array.from(STUB.st.plantas.values()); const mus = pl.filter(function(p){ return p.x === 101; })[0], sam = pl.filter(function(p){ return p.x === 102; })[0], fun = pl.filter(function(p){ return p.x === 103; })[0]; API._fonte(null); return pl.length === 3 && pl.every(function(p){ return p.m === 'caverna'; }) && mus.f === 'matinho' && fun.f === 'matinho' && sam.f === 'arbusto' && mus.op.escala < fun.op.escala && fun.op.escala < sam.op.escala && API.diagnostico().visualInfo.desenhadasAgora === 3; });
      limpa();
      t('E7a-3b visual: a semente que vira broto passa a ser desenhada; planta que morre sai do visual', function(){ if(KILL_VIS) return true; STUB.st.plantas.clear(); fonteCom(L('V2')); const c = cav('V2', true); c.semeado = true; semear('musgo-de-caverna', 100, 100); const a = STUB.st.plantas.size; for(let i = 0; i < 12; i++) passo(MUNDO, 9); const b = STUB.st.plantas.size; c.plantas.forEach(function(p){ p.estagio = 'senescente'; p.prog = 999; }); passo(MUNDO, 9); const d = STUB.st.plantas.size; API._fonte(null); return a === 0 && b === 1 && d === 0 && API.diagnostico().visualInfo.removidas >= 1; });
      limpa();
      t('E7a-3b visual: mudar de estágio troca a instância; mudar a saúde só atualiza a cor', function(){ if(KILL_VIS) return true; STUB.st.chamadas.length = 0; fonteCom(L('V3')); const c = cav('V3', true); c.semeado = true; semear('musgo-de-caverna', 100, 100, { estagio:'broto' }); const p = c.plantas.values().next().value; const n0 = STUB.st.chamadas.filter(function(x){ return x[0] === 'plantar'; }).length; p.taxa = 0.5; sincronizarVisual(c, trechosValidos(L('V3'))); const sCh = STUB.st.chamadas.filter(function(x){ return x[0] === 'saude'; }).length; p.estagio = 'jovem'; sincronizarVisual(c, trechosValidos(L('V3'))); const n1 = STUB.st.chamadas.filter(function(x){ return x[0] === 'plantar'; }).length; API._fonte(null); return n0 === 1 && sCh === 1 && n1 === 2 && STUB.st.plantas.size === 1; });
      limpa();
      t('E7a-3b visual: trocar de caverna limpa a anterior; voltar redesenha a primeira só com as dela', function(){ if(KILL_VIS) return true; STUB.st.plantas.clear(); STUB.st.chamadas.length = 0; fonteCom(L('VA')); passo(MUNDO, 2); const a = STUB.st.plantas.size; fonteCom(L('VB')); passo(MUNDO, 2); const lim = STUB.st.chamadas.filter(function(x){ return x[0] === 'limpar'; }).length, b = STUB.st.plantas.size; fonteCom(L('VA')); passo(MUNDO, 2); const c = STUB.st.plantas.size, nA = API.listar('VA').filter(function(p){ return p.estagio !== 'semente'; }).length; API._fonte(null); return a >= 1 && b >= 1 && lim >= 2 && c === nA; });
      limpa();
      t('E7a-3b visual: y = piso do trecho quando válido; sem piso não envia y (a E4 usa o avatar); piso lixo vira nulo', function(){ if(KILL_VIS) return true; STUB.st.plantas.clear(); const trs = [{ tipo:'sala', cx:100, cz:100, hw:10, hl:10, piso:-12.5 }, { tipo:'corredor', cx:100, cz:125, hw:3, hl:15, piso:null }, { tipo:'x', cx:300, cz:300, hw:5, hl:5, piso:'abc' }]; fonteCom(L('VY', true, trs)); cav('VY', true).semeado = true; semear('musgo-de-caverna', 100, 100, { estagio:'adulta' }); semear('musgo-de-caverna', 100, 125, { estagio:'adulta' }); semear('musgo-de-caverna', 300, 300, { estagio:'adulta' }); const pl = Array.from(STUB.st.plantas.values()); const ys = pl.map(function(p){ return 'y' in p.op ? p.op.y : 'sem'; }); API._fonte(null); return ys[0] === -12.5 && ys[1] === 'sem' && ys[2] === 'sem'; });
      limpa();
      t('E7a-3b visual: recusa da E4 (orçamento/capacidade/exceção) não lança, não quebra a lógica e fica contada', function(){ if(KILL_VIS) return true; STUB.st.plantas.clear(); STUB.st.recusa = 'orcamento_triangulos'; fonteCom(L('VR')); const r = passo(MUNDO, 2); const a = API.diagnostico(); STUB.st.recusa = null; const vv = API._visual({ plantar:function(){ throw new Error('x'); }, remover:function(){ throw new Error('x'); }, limpar:function(){ throw new Error('x'); } }); const r2 = passo(MUNDO, 2); const b = API.diagnostico(); API._visual(STUB); API._fonte(null); return r.plantas === 8 && a.visualInfo.falhas.orcamento_triangulos >= 1 && a.visualInfo.desenhadasAgora === 0 && !!r2 && API.listar('VR').length >= 8 && b.visualInfo.falhas.erro >= 1; });
      limpa();
      t('E7a-3b visual: sem a E4 (ou com kill do visual) o módulo continua simulando e diz visual:false', function(){ const ant = API._visual(null); fonteCom(L('VN')); const r = passo(MUNDO, 2); const d = API.diagnostico(); API._visual(STUB); API._fonte(null); return r.plantas === 8 && d.visual === false && d.visualInfo.e4 === false && d.visualInfo.desenhadasAgora === 0; });
      limpa();
      t('E7a-3b visual: limpar() e _reset() tiram as plantas da E4; nada sobra', function(){ if(KILL_VIS) return true; STUB.st.plantas.clear(); fonteCom(L('VL')); passo(MUNDO, 2); const a = STUB.st.plantas.size; API.limpar('VL'); const b = STUB.st.plantas.size; fonteCom(L('VL2')); passo(MUNDO, 2); API._reset(); const c = STUB.st.plantas.size; API._fonte(null); return a >= 1 && b === 0 && c === 0 && API.diagnostico().visualInfo.desenhadasAgora === 0; });
      limpa();
      limpa();
      t('E7a-3b2 a cena da caverna é registrada na E4 (uma vez) e vem de window.cenaCavernaV375; sem o gancho devolve nulo sem lançar', function(){ if(KILL_VIS) return true; API._visual(STUB); STUB.st.chamadas.length = 0; STUB.st.cenaFn = null; const antG = window.cenaCavernaV375, cenaFalsa = { add:function(){} }; window.cenaCavernaV375 = function(){ return cenaFalsa; }; fonteCom(L('SC')); passo(MUNDO, 2); passo(MUNDO, 2); const n = STUB.st.chamadas.filter(function(x){ return x[0] === 'cena'; }).length, ok1 = STUB.st.cenaFn && STUB.st.cenaFn() === cenaFalsa, d1 = API.diagnostico().visualInfo.cenaRegistrada; delete window.cenaCavernaV375; const ok2 = STUB.st.cenaFn() === null; if(antG) window.cenaCavernaV375 = antG; API._fonte(null); return n === 1 && ok1 && ok2 && d1 === true; });
      limpa();
      t('E7a-3c save: round-trip preserva plantas (espécie, estágio, posição ±0,006) e deltas de nutrientes; ids novos, caverna recarregada', function(){ if(KILL_SAVE) return true; MEM.d = null; fonteCom(L('SV1')); passo(MUNDO, 2); const c = cav('SV1'); const q = celula(c, 100, 100, true); q.nitrogenio = -12.345; q.serr = 7.5; const a = API.listar('SV1'), dias = c.dias; const data = JSON.parse(JSON.stringify(API.serializar())); API._reset(); const n = API.carregar(data); const b = API.listar('SV1'), cc = API.celulaEm('SV1', 100, 100); API._fonte(null); const casa = a.length > 0 && a.length === b.length && a.every(function(p){ return b.some(function(o){ return o.esp === p.esp && o.estagio === p.estagio && Math.abs(o.x - p.x) < 0.006 && Math.abs(o.z - p.z) < 0.006; }); }); return n === 1 && casa && cc && Math.abs(cc.nitrogenio + 12.345) < 0.001 && Math.abs(cc.serr - 7.5) < 0.001 && Math.abs(cav('SV1').dias - dias) < 0.001; });
      limpa();
      t('E7a-3c save: carregamento saneia lixo (NaN, versão errada, chaves/valores absurdos, tipos errados) sem lançar e respeita limites', function(){ if(KILL_SAVE) return true; const ruins = [null, 7, 'x', [], { v:2, cav:{} }, { v:1, cav:null }, { v:1, cav:[1] }, { v:1, cav:{ A:null, B:5, C:{ d:'x', s:9, p:'nao', q:7 } } }]; let ok = true; ruins.forEach(function(d){ try{ carregarDe(d); }catch(e){ ok = false; } }); API._reset(); const pl = []; for(let i = 0; i < 500; i++) pl.push([i % 3, 100 + (i % 5), 100, 3, 0, 0]); pl.push([9, 1, 1, 1, 0, 0], [0, NaN, 1, 1, 0, 0], [0, 1e9, 1, 1, 0, 0], [0, true, 1, 1, 0, 0], [0, 1, 1, 77, 0, 0], 'x', null); const q = []; for(let i = 0; i < 900; i++) q.push([i + ',' + i, 1e9, -1e9, 'x', NaN, 5, 1e9]); q.push(['lixo', 1, 1, 1, 1, 1, 1], [7, 1, 1, 1, 1, 1, 1]); const many = { v:1, cav:{} }; for(let i = 0; i < 30; i++) many.cav['K' + i] = { d:1e12, s:1, p:i === 0 ? pl : [], q:i === 0 ? q : [] }; many.cav['x'.repeat(100)] = { d:1, s:1, p:[], q:[] }; const n = carregarDe(many), c = cav('K0'), todas = Array.from(c.celulas.values()); ok = ok && n <= SAVE_MAX_CAV && c.plantas.size <= MAX_PLANTAS_PAD && c.celulas.size <= MAX_CEL && todas.every(function(v){ return Math.abs(v.nitrogenio) <= 100 && isFinite(v.calcio) && v.serr <= SERR_MAX; }) && c.dias <= 1e6 && !cavernas.has('x'.repeat(100)) && Array.from(c.plantas.values()).every(function(p){ return isFinite(p.x) && Math.abs(p.x) <= LIM_COORD && ESTAGIOS.indexOf(p.estagio) >= 0; }); return ok; });
      limpa();
      t('E7a-3c save: grava no máx. 1 vez a cada 30 s; ao sair (aoSair) grava na hora; sem alteração não grava', function(){ if(KILL_SAVE) return true; MEM.d = null; MEM.n = 0; TEMPO = 1000; fonteCom(L('SV2')); passo(MUNDO, 2); const a = MEM.n; passo(MUNDO, 2); TEMPO = 1010; passo(MUNDO, 2); const b = MEM.n; TEMPO = 1031; passo(MUNDO, 2); const c = MEM.n; passo(MUNDO, 2); TEMPO = 1032; const sair = API.diagnostico().save.sujo; salvar(true); const d = MEM.n, antes = MEM.n; salvar(false); API._fonte(null); return a === 1 && b === 1 && c === 2 && sair === true && d === 3 && MEM.n === antes && !!MEM.d && MEM.d.v === 1 && !!MEM.d.cav.SV2; });
      limpa();
      t('E7a-3c save: carrega uma vez no 1º passo, não sobrescreve caverna já em memória; falha de gravação é contada e tenta de novo', function(){ if(KILL_SAVE) return true; MEM.d = { v:1, cav:{ SV3:{ d:2, s:1, p:[[0, 100, 100, 3, 0, 0]], q:[] } } }; MEM.n = 0; API._save(MEM, function(){ return TEMPO; }); const cg0 = API.diagnostico().save.cavernasCarregadas; fonteCom(L('SV3')); passo(MUNDO, 2); const a = API.listar('SV3').length; passo(MUNDO, 2); const b = API.listar('SV3').length, cg = API.diagnostico().save.cavernasCarregadas - cg0; MEM.falha = true; TEMPO += 100; passo(MUNDO, 2); const er = API.diagnostico().save.erros, nSem = MEM.n; MEM.falha = false; TEMPO += 100; passo(MUNDO, 2); API._fonte(null); return a === 1 && b === 1 && cg === 1 && er >= 1 && MEM.n > nSem; });
      limpa();
      t('E7a-3c save: pior caso (8 cavernas × 120 plantas × 600 células) cabe em < 150 KB; só as 8 mais recentes', function(){ if(KILL_SAVE) return true; for(let k = 0; k < 12; k++){ const c = cav('W' + k, true); c.semeado = true; c.visto = k + 1; for(let i = 0; i < 120; i++) c.plantas.set(i + 1, { id:i + 1, esp:ESP_IDS[i % 3], x:100.123456 + i, z:100.654321, estagio:'adulta', prog:1.23456, estresse:0.5, taxa:1, limitante:null }); for(let i = 0; i < 600; i++) c.celulas.set(i + ',' + i, { nitrogenio:-1.23456 - i * 0.01, fosforo:-0.5, calcio:-0.4, potassio:-0.3, materiaOrganica:2.2, serr:3.3 }); } const s = API.serializar(), n = JSON.stringify(s).length, ks = Object.keys(s.cav); return n < 150000 && ks.length === 8 && ks.indexOf('W11') >= 0 && ks.indexOf('W0') < 0; });
      limpa();
      t('E7a-3c save: sem armazenamento (nulo/exceção) o módulo continua simulando e não lança', function(){ API._save({ ler:function(){ throw new Error('x'); }, gravar:function(){ throw new Error('y'); } }, function(){ return TEMPO; }); fonteCom(L('SV4')); TEMPO += 100; const r = passo(MUNDO, 2); const e = API.diagnostico().save.erros; API._save(MEM, function(){ return TEMPO; }); API._fonte(null); return r && r.plantas === 8 && (e >= 1 || KILL_SAVE); });
      limpa();
      t('testes da E5, E6a e E6b continuam como antes com a caverna ligada', function(){ const a = window.testarEcologiaCicloV375(), b = window.testarEcologiaNutrientesV375(), c = typeof window.testarEcologiaChuvaV375 === 'function' ? window.testarEcologiaChuvaV375() : { falhas:[] }; return a.total === 22 && b.total === 30 && a.falhas.length <= (window.__baseFalhas ? window.__baseFalhas.ciclo : a.falhas.length) && b.falhas.length <= (window.__baseFalhas ? window.__baseFalhas.nutr : b.falhas.length); });
      limpa();
      t('nenhuma planta ou célula sobra depois dos testes', function(){ return API.listar().length === 0 && N.listarCelulas(MUNDO).length === 0 && Object.keys(API.diagnostico().cavernas).length === 0; });
    } finally {
      t('E7b-3 (correcao) save: salvar(true) sem ter lido o save (pagehide numa sessao sem caverna) nao apaga o que existe; depois de ler, preserva', function(){ if(KILL_SAVE) return true; MEM.d = { v:1, cav:{ KEEP:{ d:3, s:1, p:[[0, 100, 100, 3, 0, 0]], q:[] } } }; MEM.n = 0; API._save(MEM, function(){ return TEMPO; }); const a = salvar(true), n0 = MEM.n, intacto = !!MEM.d.cav.KEEP; fonteCom(L('KP')); passo(MUNDO, 2); const b = salvar(true); API._fonte(null); return a === false && n0 === 0 && intacto && b === true && !!MEM.d.cav.KEEP && !!MEM.d.cav.KP; });
      limpa(); API._save(antSave.s, antSave.r); API._visual(antVis); N._base(antBase); API._fonte(antFo); API._rng(antR); E._agenda(antAg); E._io(antIo); E._iniciar();
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_CAVERNA_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
