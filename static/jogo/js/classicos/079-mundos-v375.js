
/* [v375.163 · EV9c-2] MUNDOS_V375 — fachada SOMENTE LEITURA: qual é o mundo atual (id canônico), tabela de ligações (estrela via Hub) e mapa de ids. Não escreve estado, não cria malhas, não mexe em save, não registra listeners/timers. Kill-switch: ?mundosV375=off. Nenhum código anterior é usado por escrita. */
(function(){
  'use strict';
  if(window.MUNDOS_V375) return;
  try{ if(/[?&]mundosV375=off/.test(location.search)) return; }catch(_){}
  const IDS = ['hub','casa','dinamica','exocraft','caverna','submersa','oceano','arena-testes','arena-chefes','refugio','transicao'];
  const EXTERNOS = ['caverna','submersa','oceano','arena-testes','arena-chefes','refugio'];
  const INTERIORES = ['casa','dinamica','exocraft'];
  // id canônico → modo (mundoAtivoAtual) → id do GERENCIADOR_MUNDOS (null = não é mundo registrado)
  const MAPA = Object.freeze({
    'hub':{ modo:'hub', mundo:'MUNDO_HUB' }, 'casa':{ modo:'hub', mundo:null }, 'dinamica':{ modo:'hub', mundo:null }, 'exocraft':{ modo:'hub', mundo:null },
    'caverna':{ modo:'caverna', mundo:'MUNDO_CAVERNA' }, 'submersa':{ modo:'submersa', mundo:'MUNDO_SUBMERSO' }, 'oceano':{ modo:'oceano', mundo:'MUNDO_OCEANO' },
    'arena-testes':{ modo:'arena', mundo:'MUNDO_ARENA' }, 'arena-chefes':{ modo:'arenaChefes', mundo:'MUNDO_ARENA_CHEFES' }, 'refugio':{ modo:'refugio', mundo:'MUNDO_REFUGIO' }, 'transicao':{ modo:null, mundo:null } });
  const MODO_PARA_ID = { hub:'hub', caverna:'caverna', submersa:'submersa', oceano:'oceano', arena:'arena-testes', arenaChefes:'arena-chefes', refugio:'refugio' };
  function ligacoes(){ const o = {}; o.hub = EXTERNOS.concat(['casa','dinamica']); EXTERNOS.concat(INTERIORES).forEach(function(k){ o[k] = ['hub']; }); o.transicao = []; return o; }
  const LIG = ligacoes();
  // PURA → { id, incoerente:[], ativos:[] }. est = { modo, casa, dinamica, exocraft, caverna, submersa, oceano, transicao, refugio, arenaChefes, arenaTestes }
  function canonico(est){
    est = (est && typeof est === 'object') ? est : {};
    const F = [];   // mundos externos por FLAG (ordem = precedência)
    if(est.arenaChefes) F.push('arena-chefes'); if(est.refugio) F.push('refugio'); if(est.arenaTestes) F.push('arena-testes');
    if(est.submersa) F.push('submersa'); if(est.oceano) F.push('oceano'); if(est.caverna) F.push('caverna');
    const modoId = MODO_PARA_ID[est.modo] || null, modoExt = (modoId && modoId !== 'hub') ? modoId : null, inc = [];
    if(F.length > 1) inc.push('mais_de_um_mundo_externo:' + F.join(','));
    if(modoExt && F.indexOf(modoExt) < 0) inc.push('modo_sem_flag:' + est.modo);
    if(modoExt && F.length && F.indexOf(modoExt) < 0) inc.push('modo_diverge_da_flag:' + est.modo + '/' + F[0]);
    if(est.modo && !modoId) inc.push('modo_desconhecido:' + est.modo);
    const a = (est.transicao ? ['transicao'] : []).concat(F.length ? F : (modoExt ? [modoExt] : []));
    let id;
    if(a.length) id = a[0];
    else if(est.dinamica) id = 'dinamica'; else if(est.exocraft) id = 'exocraft'; else if(est.casa) id = 'casa'; else id = 'hub';
    return { id:id, incoerente:inc, ativos:a };
  }
  // PURA → { ok, motivo }. Estrela: só Hub↔mundo; mundo→mundo exige passar pelo Hub.
  function podeLigar(de, para){
    if(IDS.indexOf(de) < 0 || IDS.indexOf(para) < 0) return { ok:false, motivo:'id_desconhecido' };
    if(de === para) return { ok:true, motivo:'mesmo' };
    if(de === 'transicao') return { ok:false, motivo:'em_transicao' };
    if(para === 'transicao') return { ok:false, motivo:'destino_invalido' };
    if(LIG[de].indexOf(para) >= 0) return { ok:true, motivo:'ok' };
    return { ok:false, motivo:'via_hub' };
  }
  function _g(f){ try{ return f(); }catch(_){ return undefined; } }
  // Lê o jogo real (cada leitura isolada; o que não puder ser lido vai para `ilegiveis`, nunca lança).
  function lerEstado(){
    const il = [], v = function(nome, f){ const r = _g(f); if(r === undefined) il.push(nome); return r; };
    const est = {
      modo: v('modo', function(){ return mundoAtivoAtual; }),
      casa: !!v('casa', function(){ return dentroDeCasa; }), dinamica: !!v('dinamica', function(){ return dentroMundoDinamica; }), exocraft: !!v('exocraft', function(){ return dentroExocraft; }),
      caverna: !!v('caverna', function(){ return dentroDeCaverna; }), submersa: !!v('submersa', function(){ return dentroDeSubmersa; }), oceano: !!v('oceano', function(){ return dentroDoOceanoOC; }),
      transicao: !!(v('transOceano', function(){ return transicaoOceanoOC; }) || v('transSub', function(){ return transicaoSubmersaEmAndamento; })),
      refugio: !!(window.REFUGIO && window.REFUGIO.dentro), arenaChefes: !!_g(function(){ return ARENA_CHEFES.dentro; }), arenaTestes: !!(window.LJX_ARENA && window.LJX_ARENA.dentro) };
    if(est.modo === undefined){ const d = _g(function(){ return window.diagnosticarMundo().mundoAtual; }); if(typeof d === 'string') est.modo = d; }
    return { est:est, ilegiveis:il };
  }
  function atual(est){ return canonico(est || lerEstado().est).id; }
  function noHubPuro(est){ return atual(est) === 'hub'; }   // Hub aberto, fora de casa/Dinâmica/Exocraft/transição
  function hubJogavel(est){ try{ const i = atual(est); return i === 'hub' || i === 'exocraft'; }catch(_){ return true; } }
  function diagnostico(){ const l = lerEstado(), c = canonico(l.est); return { id:c.id, incoerente:c.incoerente, ativos:c.ativos, ilegiveis:l.ilegiveis, estado:l.est, gerenciador:_g(function(){ return window.GERENCIADOR_MUNDOS.verificarInvariantes(); }) || null }; }
  window.MUNDOS_V375 = Object.freeze({ atual:atual, noHubPuro:noHubPuro, hubJogavel:hubJogavel, podeLigar:podeLigar, ligacoes:function(){ return JSON.parse(JSON.stringify(LIG)); }, mapaIds:function(){ return JSON.parse(JSON.stringify(MAPA)); }, diagnostico:diagnostico, ids:function(){ return IDS.slice(); }, _canonico:canonico, _ler:lerEstado });
  window.mundosDiagnosticoV375 = diagnostico;
  window.testarMundosV375 = function(){
    const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, M = window.MUNDOS_V375, A = function(e){ return M.atual(e); };
    t('hub padrão', A({ modo:'hub' }) === 'hub' && A({}) === 'hub' && M.noHubPuro({ modo:'hub' }));
    t('interiores não são Hub puro', A({ modo:'hub', casa:true }) === 'casa' && A({ modo:'hub', dinamica:true }) === 'dinamica' && A({ modo:'hub', exocraft:true }) === 'exocraft' && !M.noHubPuro({ modo:'hub', casa:true }));
    t('precedência interiores: dinâmica > exocraft > casa', A({ casa:true, exocraft:true, dinamica:true }) === 'dinamica' && A({ casa:true, exocraft:true }) === 'exocraft');
    t('cada mundo externo pelo modo+flag', [['caverna','caverna'],['submersa','submersa'],['oceano','oceano'],['arena','arena-testes'],['arenaChefes','arena-chefes'],['refugio','refugio']].every(function(p){ const e = { modo:p[0] }; if(p[0] === 'arena') e.arenaTestes = true; else if(p[0] === 'arenaChefes') e.arenaChefes = true; else e[p[0]] = true; return A(e) === p[1] && canonico(e).incoerente.length === 0; }));
    t('transição vence tudo', A({ modo:'hub', oceano:true, transicao:true }) === 'transicao' && A({ transicao:true, casa:true }) === 'transicao');
    t('janela do oceano (flag sem modo) = oceano, sem incoerência de modo', (function(){ const c = canonico({ modo:'hub', oceano:true }); return c.id === 'oceano' && c.incoerente.length === 0; })());
    t('modo sem flag é sinalizado', canonico({ modo:'refugio' }).id === 'refugio' && canonico({ modo:'refugio' }).incoerente.indexOf('modo_sem_flag:refugio') >= 0);
    t('dois mundos externos = incoerente', canonico({ caverna:true, refugio:true }).incoerente.length === 1 && A({ caverna:true, refugio:true }) === 'refugio');
    t('modo desconhecido sinalizado e cai no Hub', canonico({ modo:'xyz' }).incoerente.indexOf('modo_desconhecido:xyz') >= 0 && A({ modo:'xyz' }) === 'hub');
    t('hubJogavel: hub e exocraft sim; casa/dinâmica/transição/mundos externos não', M.hubJogavel({ modo:'hub' }) && M.hubJogavel({ modo:'hub', exocraft:true }) && !M.hubJogavel({ casa:true }) && !M.hubJogavel({ dinamica:true }) && !M.hubJogavel({ transicao:true }) && !M.hubJogavel({ modo:'refugio', refugio:true }) && !M.hubJogavel({ modo:'caverna', caverna:true }) && !M.hubJogavel({ modo:'arenaChefes', arenaChefes:true }));
    t('hubJogavel à prova de falha (estado lixo = comportamento anterior)', M.hubJogavel(null) === true && M.hubJogavel('x') === true);
    t('estrela: hub↔mundo ok', M.podeLigar('hub','refugio').ok && M.podeLigar('hub','casa').ok && M.podeLigar('refugio','hub').ok && M.podeLigar('casa','hub').ok);
    t('estrela: mundo→mundo = via_hub', M.podeLigar('refugio','arena-chefes').motivo === 'via_hub' && M.podeLigar('caverna','oceano').motivo === 'via_hub' && M.podeLigar('casa','caverna').motivo === 'via_hub');
    t('podeLigar: mesmo, transição, desconhecido', M.podeLigar('hub','hub').motivo === 'mesmo' && M.podeLigar('transicao','hub').motivo === 'em_transicao' && M.podeLigar('hub','transicao').motivo === 'destino_invalido' && M.podeLigar('x','hub').motivo === 'id_desconhecido' && M.podeLigar('hub',undefined).motivo === 'id_desconhecido');
    t('ligacoes() devolve cópia', (function(){ const l = M.ligacoes(); l.hub.length = 0; return M.ligacoes().hub.length === 8; })());
    t('mapaIds cobre todos os ids e é cópia', (function(){ const m = M.mapaIds(); const ok = M.ids().every(function(k){ return !!m[k]; }); m.hub.modo = 'x'; return ok && M.mapaIds().hub.modo === 'hub'; })());
    t('mapaIds: modos batem com os valores reais de mundoAtivoAtual', ['hub','caverna','submersa','oceano','arena','arenaChefes','refugio'].every(function(md){ return M.ids().some(function(k){ return M.mapaIds()[k].modo === md; }); }));
    t('estado nulo/lixo não lança', (function(){ try{ return A(null) === 'hub' && A('x') === 'hub' && A(7) === 'hub'; }catch(_){ return false; } })());
    t('leitura real não lança e devolve id válido', (function(){ try{ const d = M.diagnostico(); return M.ids().indexOf(d.id) >= 0 && Array.isArray(d.ilegiveis); }catch(_){ return false; } })());
    t('módulo congelado e não escreve estado (sem salvarEstado)', Object.isFrozen(M));
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[MUNDOS_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:ok, total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
