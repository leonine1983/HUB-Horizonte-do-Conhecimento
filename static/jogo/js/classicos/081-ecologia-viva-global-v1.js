
/* [v375.166 · ECO-E2] ECOLOGIA_VIVA_GLOBAL_V1 — ARQUITETURA GLOBAL (só infraestrutura): gerenciador central, configuração por mundo (hub, refugio = 'configurado'; caverna, submersa, oceano = 'planejado'; arena-chefes isolada = recusada), assinatura de subsistemas (aoEntrar/aoSair/passo, erro isolado), save aditivo saneado em estadoJogador.ecologiaVivaV375 (só visitas por mundo), kill-switch global ?ecologiaV375=off e por mundo ?ecologiaV375=off:hub,refugio, flag ECOLOGIA_VIVA_GLOBAL_ATIVA. NÃO há solos, plantas, ciclos, clima nem malhas ainda (E3+). Não altera nenhum sistema original. Console: ecologiaDiagnosticoV375(), ECOLOGIA_VIVA_GLOBAL_V1.registroOficial(), testarEcologiaV375(). */
(function(){
  'use strict';
  if(window.ECOLOGIA_VIVA_GLOBAL_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  try{ window.ECOLOGIA_VIVA_GLOBAL_VERSION = VERSAO; }catch(_){}
  const ID_RE = /^[a-z][a-z0-9-]{1,30}$/;
  const NAO_MUNDO = ['transicao','casa','dinamica','exocraft'];
  const ISOLADOS = ['arena-chefes'];
  const AMBIENTES = ['terrestre','aquatico','subterraneo','aquatico-subterraneo'];
  const ESTADOS = ['planejado','configurado','parcial','implementado'];
  const SOLOS_TERRESTRES = ['areia-quartzosa','argila-planicie','aluviao-varzea','canga','solo-salino'];
  const SUBSTRATOS = ['areia-marinha','lodo-aquatico','sedimento-submerso','rocha','cascalho','substrato-caverna','deposito-mineral','superficie-organica'];
  const TODOS_SOLOS = SOLOS_TERRESTRES.concat(SUBSTRATOS);
  const IND = ['umidade','materiaOrganica','nitrogenio','fosforo','calcio','potassio','salinidade','compactacao'];
  const IND_PAD = { umidade:50, materiaOrganica:40, nitrogenio:50, fosforo:50, calcio:50, potassio:50, salinidade:0, compactacao:30 };
  const IND_EXTRA = ['luminosidade','temperatura','profundidade','oxigenacao','nutrientesDissolvidos','pressao'];
  const FREQ = ['nenhuma','rara','media','alta'];
  // ---- kill-switch (puro) ----
  function parseKill(q){
    const r = { global:false, mundos:[] }; q = String(q || ''); const re = /[?&]ecologiaV375=([^&#]*)/g; let m;
    while((m = re.exec(q))){
      const v = m[1];
      if(v === 'off') r.global = true;
      else if(v.indexOf('off:') === 0) v.slice(4).split(',').forEach(function(id){ if(ID_RE.test(id) && r.mundos.indexOf(id) < 0) r.mundos.push(id); });
    }
    return r;
  }
  const KILL = parseKill(_g(function(){ return location.search; }, ''));
  try{ window.ECOLOGIA_VIVA_GLOBAL_ATIVA = !KILL.global; }catch(_){}
  if(KILL.global) return;
  function ligada(){ return window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- normalização (pura) ----
  function ind(v, pad){ const n = Number(v); if(v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) return pad; return Math.max(0, Math.min(100, n)); }
  function lim(v, mn, mx, pad){ const n = Number(v); if(v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) return pad; return Math.max(mn, Math.min(mx, n)); }
  function pick(v, lista, pad){ return lista.indexOf(v) >= 0 ? v : pad; }
  function congelar(o){ if(o && typeof o === 'object'){ Object.keys(o).forEach(function(k){ congelar(o[k]); }); Object.freeze(o); } return o; }
  function clonar(o){ return JSON.parse(JSON.stringify(o)); }
  function sanitizarConfig(def){
    if(!def || typeof def !== 'object') return { ok:false, motivo:'def_invalida' };
    if(typeof def.id !== 'string' || !ID_RE.test(def.id)) return { ok:false, motivo:'id_invalido' };
    if(NAO_MUNDO.indexOf(def.id) >= 0) return { ok:false, motivo:'nao_e_mundo' };
    if(ISOLADOS.indexOf(def.id) >= 0) return { ok:false, motivo:'mundo_isolado' };
    if(AMBIENTES.indexOf(def.ambiente) < 0) return { ok:false, motivo:'ambiente_invalido' };
    const av = [];
    if(def.estado !== undefined && ESTADOS.indexOf(def.estado) < 0) av.push('estado_invalido->planejado');
    const solos = []; (Array.isArray(def.solos) ? def.solos : []).slice(0, 12).forEach(function(s){ if(TODOS_SOLOS.indexOf(s) >= 0){ if(solos.indexOf(s) < 0) solos.push(s); } else av.push('solo_desconhecido:' + String(s).slice(0, 30)); });
    const esp = []; (Array.isArray(def.especies) ? def.especies : []).slice(0, 40).forEach(function(s){ if(typeof s === 'string' && /^[a-z][a-z0-9-]{1,40}$/.test(s) && esp.indexOf(s) < 0) esp.push(s); });
    const ib = (def.indicadoresBase && typeof def.indicadoresBase === 'object') ? def.indicadoresBase : {}, base = {};
    IND.forEach(function(k){ base[k] = ind(ib[k], IND_PAD[k]); });
    const ex = (def.extras && typeof def.extras === 'object') ? def.extras : {}, extras = {};
    IND_EXTRA.forEach(function(k){ if(ex[k] !== undefined) extras[k] = ind(ex[k], 50); });
    const ag = (def.agua && typeof def.agua === 'object') ? def.agua : {}, o = (def.orcamento && typeof def.orcamento === 'object') ? def.orcamento : {};
    const cfg = {
      id:def.id, nome:(typeof def.nome === 'string' && def.nome) ? def.nome.slice(0, 60) : def.id, ambiente:def.ambiente, estado:pick(def.estado, ESTADOS, 'planejado'),
      solos:solos, especies:esp, indicadoresBase:base, extras:extras, agua:{ chuva:pick(ag.chuva, FREQ, 'nenhuma'), inundacao:pick(ag.inundacao, FREQ, 'nenhuma') },
      crescimento:lim(def.crescimento, 0, 3, 1), regeneracao:lim(def.regeneracao, 0, 3, 1),
      orcamento:{ raio:lim(o.raio, 5, 200, 40), intervaloS:lim(o.intervaloS, 0.5, 30, 2), maxPlantasAtivas:Math.floor(lim(o.maxPlantasAtivas, 0, 2000, 300)) }
    };
    return { ok:true, config:congelar(cfg), avisos:av };
  }
  // ---- registro de mundos ----
  const REG = new Map();
  function registrarMundo(def){
    const s = sanitizarConfig(def); if(!s.ok) return { ok:false, motivo:s.motivo };
    if(REG.has(s.config.id)) return { ok:false, motivo:'ja_registrado' };
    const av = s.avisos.slice(); const M = window.MUNDOS_V375;
    if(M && typeof M.ids === 'function' && _g(function(){ return M.ids().indexOf(s.config.id) < 0; }, false)) av.push('id_fora_do_MUNDOS_V375');
    REG.set(s.config.id, s.config); return { ok:true, id:s.config.id, avisos:av };
  }
  function desregistrarMundo(id){ return REG.delete(id); }
  function config(id){ const c = REG.get(id); return c ? clonar(c) : null; }
  function mundos(){ return Array.from(REG.keys()); }
  function atual(){ const M = window.MUNDOS_V375; return M && typeof M.atual === 'function' ? _g(function(){ return M.atual(); }, null) : null; }
  function ativoParaId(id){ const c = id ? REG.get(id) : null; return ligada() && !!c && c.estado !== 'planejado' && KILL.mundos.indexOf(id) < 0; }
  function ativoDe(id){ return ativoParaId(id) && atual() === id; }
  // ---- save aditivo (saneado) ----
  const io = { ler:function(){ return (typeof estadoJogador !== 'undefined') ? estadoJogador : null; }, salvar:function(){ if(typeof salvarEstado === 'function') salvarEstado(); } };
  let ioAtual = io;
  function sanearSave(d){
    const out = { v:1, mundos:{} };
    if(d && typeof d === 'object' && !Array.isArray(d) && d.mundos && typeof d.mundos === 'object' && !Array.isArray(d.mundos)){
      Object.keys(d.mundos).slice(0, 20).forEach(function(id){ const x = d.mundos[id]; if(ID_RE.test(id) && x && typeof x === 'object') out.mundos[id] = { visitas:Math.max(0, Math.min(1e9, Math.floor(Number(x.visitas) || 0))) }; });
    }
    return out;
  }
  function estadoSalvo(){ const E = _g(function(){ return ioAtual.ler(); }, null); return sanearSave(E && typeof E === 'object' ? E.ecologiaVivaV375 : null); }
  function registrarVisita(id){
    const E = _g(function(){ return ioAtual.ler(); }, null); if(!E || typeof E !== 'object') return false;
    const d = sanearSave(E.ecologiaVivaV375); if(!d.mundos[id]) d.mundos[id] = { visitas:0 };
    d.mundos[id].visitas = Math.min(1e9, d.mundos[id].visitas + 1); E.ecologiaVivaV375 = d;
    try{ ioAtual.salvar(); }catch(_){ stats.errosSave++; }
    return true;
  }
  // ---- assinantes + agenda ----
  const stats = { erros:0, errosSave:0, trocas:0, passos:0 };
  const SUBS = [];
  function assinar(nome, h, opts){
    if(typeof nome !== 'string' || !nome || !h || typeof h !== 'object') return null;
    const s = { nome:nome, h:h, erros:0, ativo:true, mundos:(opts && Array.isArray(opts.mundos)) ? opts.mundos.slice() : null };
    SUBS.push(s); return function remover(){ const i = SUBS.indexOf(s); if(i >= 0) SUBS.splice(i, 1); };
  }
  function chamar(evt, id, dt){
    const c = REG.get(id);
    SUBS.slice().forEach(function(s){
      if(!s.ativo || (s.mundos && s.mundos.indexOf(id) < 0) || typeof s.h[evt] !== 'function') return;
      try{ s.h[evt](id, evt === 'passo' ? dt : clonar(c), c ? clonar(c) : null); }catch(_){ s.erros++; stats.erros++; if(s.erros >= 5) s.ativo = false; }
    });
  }
  let ultimo = null, acum = 0, pendente = null;
  function tickCom(id, dt){
    dt = (isFinite(dt) && dt > 0) ? Math.min(dt, 2) : 0;
    if(pendente && registrarVisita(pendente)) pendente = null;
    const novo = ativoParaId(id) ? id : null;
    if(novo !== ultimo){
      if(ultimo) chamar('aoSair', ultimo, 0);
      ultimo = novo; acum = 0; stats.trocas++;
      if(ultimo){ if(!registrarVisita(ultimo)) pendente = ultimo; chamar('aoEntrar', ultimo, 0); }
    }
    if(ultimo){
      acum += dt; const iv = REG.get(ultimo).orcamento.intervaloS;
      if(acum >= iv){ const d = acum; acum = 0; stats.passos++; chamar('passo', ultimo, d); }
    }
  }
  let timer = null, t0 = 0;
  function iniciar(){
    if(timer || typeof setInterval !== 'function') return false; t0 = Date.now();
    timer = setInterval(function(){
      if(_g(function(){ return document.hidden; }, false)){ t0 = Date.now(); return; }
      const n = Date.now(), dt = (n - t0) / 1000; t0 = n;
      try{ tickCom(atual(), dt); }catch(_){ stats.erros++; }
    }, 1000);
    if(timer && typeof timer.unref === 'function') timer.unref();
    return true;
  }
  function parar(){ if(timer){ clearInterval(timer); timer = null; } if(ultimo){ const u = ultimo; ultimo = null; acum = 0; chamar('aoSair', u, 0); } }
  // ---- registro oficial / diagnóstico ----
  function registroOficial(){
    return clonar({
      titulo:'REGISTRO OFICIAL — ECOLOGIA VIVA GLOBAL V1', versao:VERSAO,
      IMPLEMENTADO:['Gerenciador central e registro de configuração por mundo (validação, recusa de mundo isolado e de não-mundos)','Kill-switch global e por mundo; flag ECOLOGIA_VIVA_GLOBAL_ATIVA','Persistência aditiva saneada (visitas por mundo) em estadoJogador.ecologiaVivaV375','Assinatura de subsistemas (aoEntrar/aoSair/passo) com isolamento de erro','Normalização de indicadores 0–100 e orçamento por mundo'],
      'PARCIALMENTE IMPLEMENTADO':['Configuração dos mundos: só hub e refugio como "configurado"; valores iniciais NÃO calibrados'],
      PLANEJADO:['B. Catálogo de solos e substratos (E3)','Visual de camadas/corte do solo (E3)','Vegetação: modelos e variações (E4)','A. Ciclo de vida das plantas (E5)','D/E/F. Clima, água, animais, nutrientes, serrapilheira, decomposição (E6)','H. Aquático, cavernas, cavernas submersas (E7)','G. Regeneração (E8)','Interface de observação e Caderno da Natureza (E9)','Testes globais, desempenho e homologação (E10)'],
      secoes:{ A:'Ciclos biológicos — planejado (E5)', B:'Solos e substratos — planejado (E3)', C:'Recursos ambientais — planejado (E6)', D:'Interações — planejado (E6)', E:'Regras de crescimento — planejado (E5)', F:'Decomposição — planejado (E6)', G:'Regeneração — planejado (E8)', H:'Diferenças entre mundos — parcial (config E2)', I:'Parâmetros de simulação — parcial (indicadores e orçamento)', J:'Estado de implementação — esta lista' }
    });
  }
  function diagnostico(){
    const m = {}; REG.forEach(function(c, id){ m[id] = { estado:c.estado, ambiente:c.ambiente, ativo:ativoParaId(id) && atual() === id, desligadoPorUrl:KILL.mundos.indexOf(id) >= 0 }; });
    return { versao:VERSAO, ligada:ligada(), mundoAtual:atual(), mundoAtivo:ultimo, mundos:m, assinantes:SUBS.length, assinantesDesligados:SUBS.filter(function(s){ return !s.ativo; }).map(function(s){ return s.nome; }), timer:!!timer, stats:clonar(stats), salvo:estadoSalvo() };
  }
  window.ecologiaDiagnosticoV375 = function(){ try{ return diagnostico(); }catch(e){ return { erro:String(e && e.message || e) }; } };
  const API = {
    versao:VERSAO, ligada:ligada, definirAtiva:function(b){ try{ window.ECOLOGIA_VIVA_GLOBAL_ATIVA = !!b; }catch(_){} return ligada(); },
    registrarMundo:registrarMundo, desregistrarMundo:desregistrarMundo, mundos:mundos, config:config, mundoAtual:atual, ativoDe:ativoDe,
    assinar:assinar, estadoSalvo:estadoSalvo, registroOficial:registroOficial, diagnostico:diagnostico,
    normalizarIndicador:function(v, pad){ return ind(v, typeof pad === 'number' ? pad : 0); }, sanitizarConfig:function(d){ const s = sanitizarConfig(d); return s.ok ? { ok:true, config:clonar(s.config), avisos:s.avisos } : s; },
    indicadores:function(){ return IND.slice(); }, solosConhecidos:function(){ return TODOS_SOLOS.slice(); }, parseKill:parseKill,
    _rafAtivo:function(){ return !!timer; }, _parar:parar, _iniciar:iniciar, _tickCom:tickCom,
    _io:function(novo){ const ant = ioAtual; ioAtual = novo || io; return ant; },
    _agenda:function(n){ const ant = { ultimo:ultimo, acum:acum, pendente:pendente }; if(n){ ultimo = n.ultimo; acum = n.acum; pendente = n.pendente; } return ant; }
  };
  // ---- mundos iniciais (valores NÃO calibrados; ver registroOficial) ----
  registrarMundo({ id:'hub', nome:'HUB', ambiente:'terrestre', estado:'configurado', solos:SOLOS_TERRESTRES,
    indicadoresBase:{ umidade:55, materiaOrganica:40, nitrogenio:50, fosforo:45, calcio:50, potassio:50, salinidade:5, compactacao:35 }, extras:{ luminosidade:90, temperatura:60 },
    agua:{ chuva:'media', inundacao:'rara' }, orcamento:{ raio:45, intervaloS:2, maxPlantasAtivas:300 } });
  registrarMundo({ id:'refugio', nome:'Santuário (Refúgio)', ambiente:'terrestre', estado:'configurado', solos:['aluviao-varzea','argila-planicie','canga'],
    indicadoresBase:{ umidade:65, materiaOrganica:55, nitrogenio:55, fosforo:40, calcio:50, potassio:50, salinidade:0, compactacao:30 }, extras:{ luminosidade:80, temperatura:55 },
    agua:{ chuva:'media', inundacao:'rara' }, orcamento:{ raio:40, intervaloS:2, maxPlantasAtivas:250 } });
  registrarMundo({ id:'caverna', nome:'Cavernas', ambiente:'subterraneo', estado:'planejado', solos:['substrato-caverna','rocha','deposito-mineral','superficie-organica'],
    indicadoresBase:{ umidade:75, materiaOrganica:30, nitrogenio:35, fosforo:35, calcio:60, potassio:35, salinidade:0, compactacao:55 }, extras:{ luminosidade:8, temperatura:40 }, agua:{ chuva:'nenhuma', inundacao:'rara' } });
  registrarMundo({ id:'submersa', nome:'Cavernas Submersas', ambiente:'aquatico-subterraneo', estado:'planejado', solos:['sedimento-submerso','rocha','cascalho'],
    indicadoresBase:{ umidade:100, materiaOrganica:25, nitrogenio:30, fosforo:30, calcio:55, potassio:30, salinidade:20, compactacao:50 }, extras:{ luminosidade:5, oxigenacao:40, profundidade:60 }, agua:{ chuva:'nenhuma', inundacao:'nenhuma' } });
  registrarMundo({ id:'oceano', nome:'Oceano', ambiente:'aquatico', estado:'planejado', solos:['areia-marinha','lodo-aquatico','rocha','cascalho'],
    indicadoresBase:{ umidade:100, materiaOrganica:35, nitrogenio:40, fosforo:35, calcio:50, potassio:45, salinidade:85, compactacao:25 }, extras:{ luminosidade:60, oxigenacao:70, profundidade:30, nutrientesDissolvidos:45 }, agua:{ chuva:'media', inundacao:'nenhuma' } });
  window.ECOLOGIA_VIVA_GLOBAL_V1 = Object.freeze(API);
  iniciar();
  // ---- suíte ----
  window.testarEcologiaV375 = function(){
    const R = [], E = window.ECOLOGIA_VIVA_GLOBAL_V1;
    function t(n, c){ let ok = false; try{ ok = !!c; }catch(_){ ok = false; } R.push({ n:n, ok:ok }); }
    const mem = { E:{}, saves:0 }, ioT = { ler:function(){ return mem.E; }, salvar:function(){ mem.saves++; } };
    const antIo = E._io(ioT), antAg = E._agenda({ ultimo:null, acum:0, pendente:null }), antAtiva = E.ligada();
    try{
      t('versão 1.0 e constante global', E.versao === '1.0' && window.ECOLOGIA_VIVA_GLOBAL_VERSION === '1.0');
      t('módulo congelado', Object.isFrozen(E));
      t('mundos iniciais registrados (hub, refugio, caverna, submersa, oceano)', ['hub','refugio','caverna','submersa','oceano'].every(function(k){ return E.mundos().indexOf(k) >= 0; }));
      t('arena-chefes recusada (isolada)', E.registrarMundo({ id:'arena-chefes', ambiente:'terrestre' }).motivo === 'mundo_isolado' && E.mundos().indexOf('arena-chefes') < 0);
      t('casa/dinamica/exocraft/transicao recusados (não são mundos)', ['casa','dinamica','exocraft','transicao'].every(function(k){ return E.registrarMundo({ id:k, ambiente:'terrestre' }).motivo === 'nao_e_mundo'; }));
      t('id inválido, def inválida, ambiente inválido', E.registrarMundo({ id:'X Y', ambiente:'terrestre' }).motivo === 'id_invalido' && E.registrarMundo(null).motivo === 'def_invalida' && E.registrarMundo({ id:'novo-mundo', ambiente:'lua' }).motivo === 'ambiente_invalido');
      t('registro duplicado recusado', E.registrarMundo({ id:'hub', ambiente:'terrestre' }).motivo === 'ja_registrado');
      t('normalizarIndicador: limites, NaN, tipos errados', E.normalizarIndicador(150) === 100 && E.normalizarIndicador(-5) === 0 && E.normalizarIndicador('abc', 42) === 42 && E.normalizarIndicador(null, 7) === 7 && E.normalizarIndicador({}, 9) === 9 && E.normalizarIndicador(NaN, 3) === 3 && E.normalizarIndicador(55.5) === 55.5);
      t('sanitizar: indicadores/fatores/orçamento limitados e solo desconhecido removido com aviso', (function(){ const s = E.sanitizarConfig({ id:'teste-a', ambiente:'terrestre', solos:['canga','ouro'], indicadoresBase:{ umidade:999, fosforo:-3 }, crescimento:9, regeneracao:'x', orcamento:{ raio:1, intervaloS:99, maxPlantasAtivas:1e9 } }); return s.ok && s.config.indicadoresBase.umidade === 100 && s.config.indicadoresBase.fosforo === 0 && s.config.crescimento === 3 && s.config.regeneracao === 1 && s.config.orcamento.raio === 5 && s.config.orcamento.intervaloS === 30 && s.config.orcamento.maxPlantasAtivas === 2000 && s.config.solos.length === 1 && s.avisos.some(function(a){ return a.indexOf('solo_desconhecido') === 0; }); })());
      t('estado inválido vira planejado (com aviso)', (function(){ const s = E.sanitizarConfig({ id:'teste-b', ambiente:'aquatico', estado:'pronto' }); return s.ok && s.config.estado === 'planejado' && s.avisos.indexOf('estado_invalido->planejado') >= 0; })());
      t('config() devolve cópia', (function(){ const c = E.config('hub'); c.indicadoresBase.umidade = 1; c.solos.length = 0; return E.config('hub').indicadoresBase.umidade === 55 && E.config('hub').solos.length === 5; })());
      t('mundo novo exige só cadastro e funciona (registrar → ativo no tick → remover)', (function(){ const r = E.registrarMundo({ id:'mundo-teste', ambiente:'terrestre', estado:'configurado' }); let ent = 0; const rm = E.assinar('x', { aoEntrar:function(){ ent++; } }); E._tickCom('mundo-teste', 0); const ok = r.ok && ent === 1; rm(); E._tickCom(null, 0); return ok && E.desregistrarMundo('mundo-teste') && E.mundos().indexOf('mundo-teste') < 0; })());
      t('mundo planejado fica inerte (sem assinantes chamados)', (function(){ E.registrarMundo({ id:'plano-teste', nome:'Plano de teste', ambiente:'aquatico-subterraneo', estado:'planejado', solos:['sedimento-submerso','rocha','cascalho'], indicadoresBase:{ umidade:100, materiaOrganica:25, nitrogenio:30, fosforo:30, calcio:55, potassio:30, salinidade:20, compactacao:50 }, extras:{ luminosidade:5, oxigenacao:40, profundidade:60 }, agua:{ chuva:'nenhuma', inundacao:'nenhuma' } }); let n = 0; const rm = E.assinar('y', { aoEntrar:function(){ n++; }, passo:function(){ n++; } }); E._tickCom('plano-teste', 5); rm(); const r = (n === 0 && !E.ativoDe('plano-teste')); E.desregistrarMundo('plano-teste'); return r; })());
      t('ativoDe: só quando o mundo atual é o id e o estado não é planejado', (function(){ const a = E.mundoAtual(); return E.ativoDe('hub') === (a === 'hub') && E.ativoDe('refugio') === (a === 'refugio') && E.ativoDe('caverna') === false && E.ativoDe('inexistente') === false; })());
      t('assinante: aoEntrar, passo (respeita intervalo, dt limitado) e aoSair', (function(){ E.registrarMundo({ id:'plano-teste', nome:'Plano de teste', ambiente:'aquatico-subterraneo', estado:'planejado', solos:['sedimento-submerso','rocha','cascalho'], indicadoresBase:{ umidade:100, materiaOrganica:25, nitrogenio:30, fosforo:30, calcio:55, potassio:30, salinidade:20, compactacao:50 }, extras:{ luminosidade:5, oxigenacao:40, profundidade:60 }, agua:{ chuva:'nenhuma', inundacao:'nenhuma' } }); const ev = []; const rm = E.assinar('z', { aoEntrar:function(id){ ev.push('E:' + id); }, passo:function(id, dt){ ev.push('P:' + dt.toFixed(1)); }, aoSair:function(id){ ev.push('S:' + id); } }); E._tickCom('hub', 0); E._tickCom('hub', 1); E._tickCom('hub', 1.5); E._tickCom('refugio', 0); E._tickCom('plano-teste', 0); rm(); E._tickCom(null, 0); E.desregistrarMundo('plano-teste'); return ev.join('|') === 'E:hub|P:2.5|S:hub|E:refugio|S:refugio'; })());
      t('dt enorme é limitado a 2 s por quadro', (function(){ const ev = []; const rm = E.assinar('d', { passo:function(id, dt){ ev.push(dt); } }); E._tickCom('hub', 0); E._tickCom('hub', 9999); rm(); E._tickCom(null, 0); return ev.length === 1 && ev[0] === 2; })());
      t('assinante restrito a mundos só recebe os seus', (function(){ const ev = []; const rm = E.assinar('r', { aoEntrar:function(id){ ev.push(id); } }, { mundos:['refugio'] }); E._tickCom('hub', 0); E._tickCom('refugio', 0); E._tickCom(null, 0); rm(); return ev.join(',') === 'refugio'; })());
      t('erro de assinante é isolado e ele é desligado após 5 erros; outros seguem', (function(){ let ok = 0; const rm1 = E.assinar('ruim', { passo:function(){ throw new Error('x'); } }), rm2 = E.assinar('bom', { passo:function(){ ok++; } }); E._tickCom('hub', 0); for(let i = 0; i < 8; i++) E._tickCom('hub', 2); const d = E.diagnostico(); rm1(); rm2(); E._tickCom(null, 0); return ok === 8 && d.assinantesDesligados.indexOf('ruim') >= 0 && d.stats.erros >= 5; })());
      t('assinar com argumentos inválidos devolve null', E.assinar('', {}) === null && E.assinar('a', null) === null && E.assinar(5, {}) === null);
      t('flag ECOLOGIA_VIVA_GLOBAL_ATIVA=false interrompe (aoSair) e impede passos', (function(){ const ev = []; const rm = E.assinar('f', { aoEntrar:function(){ ev.push('E'); }, passo:function(){ ev.push('P'); }, aoSair:function(){ ev.push('S'); } }); E._tickCom('hub', 0); E.definirAtiva(false); E._tickCom('hub', 5); E._tickCom('hub', 5); E.definirAtiva(true); E._tickCom('hub', 0); rm(); E._tickCom(null, 0); return ev.join('') === 'ESE'; })());
      t('kill-switch por URL (parse puro): global, por mundo, lixo', (function(){ const a = E.parseKill('?ecologiaV375=off'), b = E.parseKill('?x=1&ecologiaV375=off:hub,refugio'), c = E.parseKill('?ecologiaV375=on:hub'), d = E.parseKill(undefined), e = E.parseKill('?ecologiaV375=off:HUB,a b'); return a.global && !b.global && b.mundos.join() === 'hub,refugio' && !c.global && c.mundos.length === 0 && !d.global && e.mundos.length === 0; })());
      t('save: visita gravada por mundo ao entrar (aditivo, salva)', (function(){ mem.E = {}; mem.saves = 0; E._tickCom('hub', 0); E._tickCom('refugio', 0); E._tickCom('hub', 0); E._tickCom(null, 0); const s = E.estadoSalvo(); return s.mundos.hub.visitas === 2 && s.mundos.refugio.visitas === 1 && mem.saves === 3 && mem.E.ecologiaVivaV375.v === 1; })());
      t('save corrompido é saneado e não impede carregar', (function(){ const lixos = ['lixo', 7, null, [], { mundos:'x' }, { mundos:{ 'A B':{ visitas:5 }, hub:{ visitas:'nan' }, refugio:{ visitas:-4 } } }]; return lixos.every(function(l){ mem.E = { ecologiaVivaV375:l }; const s = E.estadoSalvo(); return s.v === 1 && Object.keys(s.mundos).every(function(k){ return s.mundos[k].visitas >= 0; }); }) && (function(){ mem.E = { ecologiaVivaV375:'lixo' }; E._tickCom('hub', 0); E._tickCom(null, 0); return mem.E.ecologiaVivaV375.mundos.hub.visitas === 1; })(); })());
      t('save antigo sem a chave funciona', (function(){ mem.E = { outro:1 }; return E.estadoSalvo().v === 1 && mem.E.ecologiaVivaV375 === undefined; })());
      t('falha de salvarEstado não propaga', (function(){ const antes = E._io({ ler:function(){ return mem.E; }, salvar:function(){ throw new Error('cheio'); } }); mem.E = {}; let ok = true; try{ E._tickCom('hub', 0); E._tickCom(null, 0); }catch(_){ ok = false; } E._io(antes); return ok && E.estadoSalvo().mundos.hub.visitas === 1; })());
      t('sem estadoJogador ainda: visita fica pendente e é gravada depois', (function(){ mem.E = null; E._tickCom('hub', 0); mem.E = {}; E._tickCom('hub', 0); E._tickCom(null, 0); return E.estadoSalvo().mundos.hub && E.estadoSalvo().mundos.hub.visitas === 1; })());
      t('registroOficial separa estados e não declara mecânica de ecologia como implementada', (function(){ const r = E.registroOficial(); return r.versao === '1.0' && Array.isArray(r.IMPLEMENTADO) && Array.isArray(r.PLANEJADO) && Array.isArray(r['PARCIALMENTE IMPLEMENTADO']) && !r.IMPLEMENTADO.join(' ').match(/solo|planta|ciclo de vida|clima|regenera/i); })());
      t('diagnóstico não lança e traz os 5 mundos', (function(){ const d = window.ecologiaDiagnosticoV375(); return !d.erro && d.versao === '1.0' && Object.keys(d.mundos).length >= 5 && d.mundos.hub.estado === 'configurado' && (d.mundos.submersa.estado === 'planejado' || d.mundos.submersa.estado === 'configurado'); })());
      t('_parar idempotente e _rafAtivo coerente; religa', (function(){ E._parar(); E._parar(); const a = E._rafAtivo(); const r = E._iniciar(); const b = E._rafAtivo(); E._parar(); return a === false && (r === false || b === true); })());
    } finally {
      E._parar(); E._io(antIo); E._agenda(antAg); E.definirAtiva(antAtiva); E._iniciar();
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:ok, total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
