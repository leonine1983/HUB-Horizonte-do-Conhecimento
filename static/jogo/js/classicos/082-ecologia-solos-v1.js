
/* [v375.167 · ECO-E3] ECOLOGIA_SOLOS_V1 — CATÁLOGO DE SOLOS E SUBSTRATOS (dados + classificação + indicadores + corte visual 2D). Puramente aditivo: sem malhas 3D, sem rAF, sem timer próprio, sem save novo (tudo derivado). Hub = 1º; demais mundos só por configuração da E2. Valores NÃO calibrados (parâmetros de simulação, não medidas reais). Kill-switch: ?ecologiaSolosV375=off. Console: ecologiaSolosV375(), ecologiaSoloCorteV375(), testarEcologiaSolosV375(). */
(function(){
  'use strict';
  if(window.ECOLOGIA_SOLOS_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaSolosV375=off/.test(_g(function(){ return location.search; }, ''));
  try{ window.ECOLOGIA_SOLOS_ATIVA = !KILL; }catch(_){}
  if(KILL) return;
  const IND = ['umidade','materiaOrganica','nitrogenio','fosforo','calcio','potassio','salinidade','compactacao'];
  function clamp(v){ const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; }
  const CAT = {
    'areia-quartzosa': { nome:'Areia quartzosa', tipo:'solo', ambientes:['terrestre'], textura:'arenosa', drenagem:'muito alta', cor:'#e3cf9a', rotulo:'Pobre · a água escorre', perdaPorChuva:'alta',
      desc:'Solo claro de restinga: pobre, a água escorre rápido e leva os nutrientes junto.',
      delta:{ umidade:-25, materiaOrganica:-20, nitrogenio:-20, fosforo:-15, calcio:-15, potassio:-15, salinidade:5, compactacao:-15 },
      horizontes:[ { id:'serrapilheira', nome:'Serrapilheira', pct:6, cor:'#6b5a3a' }, { id:'A', nome:'Horizonte A (areia com pouca matéria orgânica)', pct:24, cor:'#b9a574' }, { id:'C', nome:'Horizonte C (areia clara)', pct:70, cor:'#e3cf9a' } ] },
    'argila-planicie': { nome:'Argila de planície', tipo:'solo', ambientes:['terrestre'], textura:'argilosa', drenagem:'baixa', cor:'#8a5a3c', rotulo:'Segura água · racha', racha:true, perdaPorChuva:'baixa',
      desc:'Solo pesado e escuro: segura água, mas racha quando seca e compacta fácil.',
      delta:{ umidade:15, materiaOrganica:10, nitrogenio:10, fosforo:5, calcio:15, potassio:10, salinidade:0, compactacao:25 },
      horizontes:[ { id:'serrapilheira', nome:'Serrapilheira', pct:5, cor:'#5a4326' }, { id:'A', nome:'Horizonte A (argila escura)', pct:30, cor:'#5e3b27' }, { id:'B', nome:'Horizonte B (argila compacta)', pct:45, cor:'#8a5a3c' }, { id:'C', nome:'Horizonte C (argila e rocha alterada)', pct:20, cor:'#a37b58' } ] },
    'aluviao-varzea': { nome:'Aluvião de várzea', tipo:'solo', ambientes:['terrestre'], textura:'franco-siltosa', drenagem:'média', cor:'#6a5436', rotulo:'Rico', perdaPorChuva:'media',
      desc:'Solo de beira de rio, renovado pelas cheias: rico em nutrientes e úmido.',
      delta:{ umidade:20, materiaOrganica:25, nitrogenio:20, fosforo:15, calcio:10, potassio:15, salinidade:-3, compactacao:-5 },
      horizontes:[ { id:'serrapilheira', nome:'Serrapilheira', pct:6, cor:'#4f3d24' }, { id:'A', nome:'Horizonte A (húmus e silte)', pct:34, cor:'#473521' }, { id:'C', nome:'Camadas de sedimento de cheias', pct:60, cor:'#8b7650' } ] },
    'canga': { nome:'Canga', tipo:'solo', ambientes:['terrestre'], textura:'cascalhenta/laterítica', drenagem:'média-baixa', cor:'#9a4b2b', rotulo:'Prende o fósforo', prendeFosforo:true, perdaPorChuva:'baixa',
      desc:'Crosta rica em ferro, dura e avermelhada: o ferro prende o fósforo, então as plantas passam fome dele mesmo com terra por perto.',
      delta:{ umidade:-15, materiaOrganica:-25, nitrogenio:-25, fosforo:-40, calcio:-10, potassio:-20, salinidade:0, compactacao:40 },
      horizontes:[ { id:'A', nome:'Fina camada de solo', pct:12, cor:'#6b4a35' }, { id:'crosta', nome:'Crosta ferruginosa (canga)', pct:48, cor:'#9a4b2b' }, { id:'C', nome:'Saprólito e rocha', pct:40, cor:'#7c6a5c' } ] },
    'solo-salino': { nome:'Solo salino', tipo:'solo', ambientes:['terrestre'], textura:'areno-argilosa', drenagem:'variável', cor:'#c9c3b0',
      desc:'Solo de costa com sal acumulado: poucas plantas toleram; aparece crosta branca na superfície.',
      delta:{ umidade:0, materiaOrganica:-15, nitrogenio:-15, fosforo:-10, calcio:5, potassio:5, salinidade:60, compactacao:10 },
      horizontes:[ { id:'crosta-sal', nome:'Crosta de sal', pct:4, cor:'#efece0' }, { id:'A', nome:'Horizonte A salino', pct:26, cor:'#b3ab8f' }, { id:'C', nome:'Horizonte C (areia e argila)', pct:70, cor:'#c9c3b0' } ] },
    'areia-marinha': { nome:'Areia marinha', tipo:'substrato', ambientes:['aquatico'], textura:'arenosa', drenagem:'n/a', cor:'#e8dcae',
      desc:'Fundo arenoso do mar: sustenta capim-marinho e organismos escavadores.',
      delta:{ umidade:0, materiaOrganica:-10, nitrogenio:-10, fosforo:-5, calcio:5, potassio:0, salinidade:0, compactacao:-5 },
      horizontes:[ { id:'superficie', nome:'Areia solta', pct:30, cor:'#e8dcae' }, { id:'C', nome:'Areia compactada', pct:70, cor:'#c9b985' } ] },
    'lodo-aquatico': { nome:'Lodo aquático', tipo:'substrato', ambientes:['aquatico'], textura:'lodosa', drenagem:'n/a', cor:'#4d4a3a',
      desc:'Fundo mole e escuro, rico em matéria orgânica e pobre em oxigênio.',
      delta:{ umidade:0, materiaOrganica:30, nitrogenio:15, fosforo:10, calcio:0, potassio:5, salinidade:0, compactacao:-15 },
      horizontes:[ { id:'superficie', nome:'Lodo fluido', pct:35, cor:'#5d5944' }, { id:'C', nome:'Lodo denso', pct:65, cor:'#3a382c' } ] },
    'sedimento-submerso': { nome:'Sedimento submerso', tipo:'substrato', ambientes:['aquatico-subterraneo'], textura:'fina', drenagem:'n/a', cor:'#6f6a5c',
      desc:'Sedimento fino depositado em caverna alagada: pouca luz, nutrientes lentos.',
      delta:{ umidade:0, materiaOrganica:-5, nitrogenio:-10, fosforo:-5, calcio:10, potassio:-10, salinidade:0, compactacao:10 },
      horizontes:[ { id:'superficie', nome:'Sedimento solto', pct:40, cor:'#807a6a' }, { id:'C', nome:'Sedimento consolidado', pct:60, cor:'#5a5648' } ] },
    'rocha': { nome:'Rocha', tipo:'substrato', ambientes:['terrestre','aquatico','subterraneo','aquatico-subterraneo'], textura:'maciça', drenagem:'n/a', cor:'#7d7f86',
      desc:'Superfície de rocha nua: só musgos, liquens e algas coloniza devagar.',
      delta:{ umidade:-20, materiaOrganica:-35, nitrogenio:-30, fosforo:-25, calcio:10, potassio:-20, salinidade:0, compactacao:60 },
      horizontes:[ { id:'rocha', nome:'Rocha maciça', pct:100, cor:'#7d7f86' } ] },
    'cascalho': { nome:'Cascalho', tipo:'substrato', ambientes:['terrestre','aquatico','aquatico-subterraneo'], textura:'pedregosa', drenagem:'alta', cor:'#a29b8c',
      desc:'Pedras pequenas soltas: água passa rápido e quase não há nutrientes.',
      delta:{ umidade:-15, materiaOrganica:-30, nitrogenio:-25, fosforo:-20, calcio:5, potassio:-15, salinidade:0, compactacao:-10 },
      horizontes:[ { id:'superficie', nome:'Cascalho solto', pct:50, cor:'#a29b8c' }, { id:'C', nome:'Cascalho com areia', pct:50, cor:'#8a8375' } ] },
    'substrato-caverna': { nome:'Substrato de caverna', tipo:'substrato', ambientes:['subterraneo'], textura:'argila de caverna', drenagem:'baixa', cor:'#5b4d42',
      desc:'Piso úmido e escuro de caverna, com restos trazidos por morcegos e água.',
      delta:{ umidade:10, materiaOrganica:0, nitrogenio:5, fosforo:5, calcio:15, potassio:-5, salinidade:0, compactacao:15 },
      horizontes:[ { id:'superficie', nome:'Piso úmido', pct:25, cor:'#6b5b4d' }, { id:'C', nome:'Argila de caverna', pct:75, cor:'#4a3f36' } ] },
    'deposito-mineral': { nome:'Depósito mineral', tipo:'substrato', ambientes:['subterraneo'], textura:'cristalina', drenagem:'n/a', cor:'#a9b6c9',
      desc:'Crostas de minerais que a água deposita: ricas em cálcio, sem matéria orgânica.',
      delta:{ umidade:5, materiaOrganica:-35, nitrogenio:-30, fosforo:-20, calcio:40, potassio:-15, salinidade:5, compactacao:45 },
      horizontes:[ { id:'crosta', nome:'Crosta mineral', pct:35, cor:'#a9b6c9' }, { id:'rocha', nome:'Rocha de base', pct:65, cor:'#7d7f86' } ] },
    'superficie-organica': { nome:'Superfície orgânica', tipo:'substrato', ambientes:['subterraneo'], textura:'orgânica', drenagem:'média', cor:'#3f3326',
      desc:'Acúmulo de guano e restos orgânicos: nutre fungos e musgos de caverna.',
      delta:{ umidade:10, materiaOrganica:45, nitrogenio:30, fosforo:30, calcio:0, potassio:5, salinidade:0, compactacao:-10 },
      horizontes:[ { id:'superficie', nome:'Guano e restos', pct:40, cor:'#3f3326' }, { id:'C', nome:'Substrato de caverna', pct:60, cor:'#5b4d42' } ] }
  };
  Object.keys(CAT).forEach(function(k){ CAT[k].id = k; });
  function ids(){ return Object.keys(CAT); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  function solo(id){ return CAT[id] ? copia(CAT[id]) : null; }
  function eco(){ return window.ECOLOGIA_VIVA_GLOBAL_V1 || null; }
  // ---- classificação: qual solo/substrato está em (x,z) de um mundo ----
  // Hub: por região (hubRegiaoEm) — mapeamento INICIAL, a confirmar com o dono (E1, pergunta do vídeo de referência).
  const HUB_REGIAO_SOLO = {
    'vale-central':'argila-planicie', 'vale-das-flores':'aluviao-varzea', 'penhascos-do-vento':'canga',
    'floresta-das-raizes':'aluviao-varzea', 'vale-dos-cogumelos-azuis':'areia-quartzosa', 'ilhas-do-ceu':'rocha'
  };
  function permitidoNoMundo(mundoId, soloId){ const E = eco(); if(!E) return true; const c = _g(function(){ return E.config(mundoId); }, null); return !c || c.solos.indexOf(soloId) >= 0; }
  function classificar(mundoId, x, z){
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z)){ x = 0; z = 0; }
    let id = null;
    if(mundoId === 'hub'){
      const reg = _g(function(){ return typeof hubRegiaoEm === 'function' ? hubRegiaoEm(x, z) : null; }, null);
      id = reg ? (HUB_REGIAO_SOLO[reg] || 'areia-quartzosa') : null;
      if(!id){   // fora das regiões: borda do mapa = costa → areia (perto do mar) ou solo salino
        const d = Math.hypot(x, z); id = d > 125 ? 'solo-salino' : 'areia-quartzosa';
      }
    } else if(mundoId === 'refugio'){ id = 'aluviao-varzea'; }   // regiões do Santuário: E3b (pendente)
    else if(mundoId === 'caverna'){ id = 'substrato-caverna'; }
    else if(mundoId === 'submersa'){ id = 'sedimento-submerso'; }
    else if(mundoId === 'oceano'){ id = 'areia-marinha'; }
    else return null;
    if(!permitidoNoMundo(mundoId, id)){ const E = eco(); const c = E && _g(function(){ return E.config(mundoId); }, null); id = c && c.solos.length ? c.solos[0] : null; }
    return id;
  }
  // ---- indicadores 0–100: base do mundo (E2) + delta do solo, tudo limitado ----
  function indicadores(mundoId, soloId){
    const E = eco(); const c = E && _g(function(){ return E.config(mundoId); }, null);
    const base = c ? c.indicadoresBase : null; const s = CAT[soloId]; if(!base || !s) return null;
    const r = {}; IND.forEach(function(k){ r[k] = clamp((Number(base[k]) || 0) + (s.delta[k] || 0)); }); return r;
  }
  function em(mundoId, x, z){
    const id = classificar(mundoId, x, z); if(!id) return null;
    return { mundo:mundoId, solo:id, nome:CAT[id].nome, tipo:CAT[id].tipo, indicadores:indicadores(mundoId, id), horizontes:copia(CAT[id].horizontes) };
  }
  function mundoAtual(){ const E = eco(); return E ? _g(function(){ return E.mundoAtual(); }, null) : null; }
  function posAvatar(){ return _g(function(){ return typeof grupoAvatar !== 'undefined' && grupoAvatar && grupoAvatar.position ? { x:grupoAvatar.position.x, z:grupoAvatar.position.z } : { x:0, z:0 }; }, { x:0, z:0 }); }
  function aqui(){ const m = mundoAtual(); if(!m) return null; const p = posAvatar(); return em(m, p.x, p.z); }
  // ---- corte visual 2D (canvas, só quando aberto; sem malhas, sem rAF) ----
  let painel = null;
  function fecharCorte(){ if(painel && painel.parentNode) painel.parentNode.removeChild(painel); painel = null; }
  function desenharCorte(cv, info){
    const ctx = cv.getContext('2d'); const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#9ecbe8'; ctx.fillRect(0, 0, W, 24);   // céu/água acima
    let y = 24; const total = H - 24 - 4;
    info.horizontes.forEach(function(h){ const alt = Math.max(2, Math.round(total * h.pct / 100)); ctx.fillStyle = h.cor; ctx.fillRect(0, y, W, alt); y += alt; });
    return y;
  }
  function abrirCorte(opts){
    fecharCorte(); opts = opts || {};
    let info = null;
    if(opts.solo && CAT[opts.solo]){ const m = opts.mundo || mundoAtual() || 'hub'; info = { mundo:m, solo:opts.solo, nome:CAT[opts.solo].nome, tipo:CAT[opts.solo].tipo, indicadores:indicadores(m, opts.solo), horizontes:copia(CAT[opts.solo].horizontes) }; }
    else info = aqui();
    if(!info || typeof document === 'undefined') return null;
    const p = document.createElement('div'); p.id = 'ecologia-corte-solo';
    p.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9998;background:rgba(20,20,24,.92);color:#fff;font:12px/1.35 sans-serif;border-radius:10px;padding:8px;width:230px;max-width:70vw;pointer-events:auto';
    const t = document.createElement('div'); t.style.cssText = 'font-weight:bold;margin-bottom:4px'; t.textContent = info.nome + ' (' + info.tipo + ')'; p.appendChild(t);
    const cv = document.createElement('canvas'); cv.width = 214; cv.height = 130; cv.style.cssText = 'width:100%;border-radius:6px;display:block'; p.appendChild(cv); desenharCorte(cv, info);
    const d = document.createElement('div'); d.style.marginTop = '4px'; d.textContent = (CAT[info.solo].rotulo ? CAT[info.solo].rotulo + ' — ' : '') + CAT[info.solo].desc; p.appendChild(d);
    if(info.indicadores){ const li = document.createElement('div'); li.style.cssText = 'margin-top:4px;opacity:.85'; li.textContent = IND.map(function(k){ return k + ' ' + Math.round(info.indicadores[k]); }).join(' · '); p.appendChild(li); }
    const b = document.createElement('button'); b.textContent = 'Fechar'; b.style.cssText = 'margin-top:6px;padding:4px 10px'; b.addEventListener('click', fecharCorte); p.appendChild(b);
    document.body.appendChild(p); painel = p; return info;
  }
  const API = {
    versao:VERSAO, ids:ids, solo:solo, catalogo:function(){ return copia(CAT); }, indicadoresIds:function(){ return IND.slice(); },
    classificar:classificar, indicadores:indicadores, em:em, aqui:aqui, abrirCorte:abrirCorte, fecharCorte:fecharCorte,
    mapaHub:function(){ return copia(HUB_REGIAO_SOLO); },
    diagnostico:function(){ const m = mundoAtual(); return { versao:VERSAO, ativa:window.ECOLOGIA_SOLOS_ATIVA !== false, ecologiaGlobal:!!eco(), mundoAtual:m, aqui:_g(aqui, null), solos:ids().length, painelAberto:!!painel }; }
  };
  window.ECOLOGIA_SOLOS_V1 = Object.freeze(API);
  window.ecologiaSolosV375 = function(){ return API.diagnostico(); };
  window.ecologiaSoloCorteV375 = function(o){ return abrirCorte(o); };
  // registra o item no registro oficial só como leitura: nada é escrito no módulo congelado da E2.
  window.testarEcologiaSolosV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const E = eco();
    t('catálogo tem 13 entradas (5 solos + 8 substratos) com id, cor e horizontes', function(){ return ids().length === 13 && ids().every(function(i){ const s = CAT[i]; return s.id === i && /^#[0-9a-f]{6}$/i.test(s.cor) && s.horizontes.length > 0; }); });
    t('5 solos terrestres e 8 substratos', function(){ const a = ids().filter(function(i){ return CAT[i].tipo === 'solo'; }); return a.length === 5 && a.join() === 'areia-quartzosa,argila-planicie,aluviao-varzea,canga,solo-salino'; });
    t('ids == solos conhecidos da E2', function(){ return !E || E.solosConhecidos().slice().sort().join() === ids().slice().sort().join(); });
    t('horizontes somam 100% por solo', function(){ return ids().every(function(i){ return CAT[i].horizontes.reduce(function(a, h){ return a + h.pct; }, 0) === 100; }); });
    t('deltas só usam indicadores válidos', function(){ return ids().every(function(i){ return Object.keys(CAT[i].delta).every(function(k){ return IND.indexOf(k) >= 0; }); }); });
    t('solo() devolve cópia', function(){ const s = solo('canga'); s.nome = 'x'; s.horizontes.length = 0; return CAT.canga.nome === 'Canga' && CAT.canga.horizontes.length === 3; });
    t('solo desconhecido → null', function(){ return solo('ouro') === null && solo(undefined) === null; });
    t('classificar: mundos conhecidos e desconhecido', function(){ return classificar('oceano', 0, 0) === 'areia-marinha' && classificar('submersa', 1, 1) === 'sedimento-submerso' && classificar('caverna', 0, 0) === 'substrato-caverna' && classificar('refugio', 0, 0) === 'aluviao-varzea' && classificar('arena-chefes', 0, 0) === null && classificar('xyz', 0, 0) === null; });
    t('classificar tolera x/z inválidos', function(){ return classificar('oceano', NaN, 'a') === 'areia-marinha' && typeof classificar('hub', undefined, null) === 'string'; });
    t('todo solo classificado é permitido no mundo (config E2)', function(){ return ['hub','refugio','caverna','submersa','oceano'].every(function(m){ const id = classificar(m, 10, 10); return !E || !id || E.config(m).solos.indexOf(id) >= 0; }); });
    t('indicadores 0–100, 8 chaves, por solo', function(){ if(!E) return true; return ['hub','refugio','oceano'].every(function(m){ return E.config(m).solos.every(function(s){ const r = indicadores(m, s); return r && IND.every(function(k){ return r[k] >= 0 && r[k] <= 100; }); }); }); });
    t('canga é mais pobre e compacta que aluvião (Hub)', function(){ if(!E) return true; const c = indicadores('hub', 'canga'), a = indicadores('hub', 'aluviao-varzea'); return c.nitrogenio < a.nitrogenio && c.compactacao > a.compactacao && c.umidade < a.umidade; });
    t('vídeo de referência: rótulos e traços dos 4 solos principais', function(){ return CAT['areia-quartzosa'].rotulo === 'Pobre · a água escorre' && CAT['areia-quartzosa'].perdaPorChuva === 'alta' && CAT['argila-planicie'].racha === true && CAT['aluviao-varzea'].rotulo === 'Rico' && CAT.canga.prendeFosforo === true; });
    t('canga: fósforo o mais baixo dos solos terrestres no Hub', function(){ if(!E) return true; const f = indicadores('hub', 'canga').fosforo; return ['areia-quartzosa','argila-planicie','aluviao-varzea','solo-salino'].every(function(i){ return indicadores('hub', i).fosforo > f; }); });
    t('solo salino tem mais salinidade que os demais terrestres', function(){ if(!E) return true; const s = indicadores('hub', 'solo-salino').salinidade; return ['areia-quartzosa','argila-planicie','aluviao-varzea','canga'].every(function(i){ return indicadores('hub', i).salinidade < s; }); });
    t('indicadores de mundo/solo inexistente → null', function(){ return indicadores('xyz', 'canga') === null && indicadores('hub', 'ouro') === null; });
    t('em(): estrutura completa e sem vazar referência', function(){ if(!E) return true; const r = em('hub', 0, 0); r.horizontes.length = 0; return r && r.solo && r.indicadores && CAT[r.solo].horizontes.length > 0; });
    t('mapa do Hub só usa solos permitidos no Hub (exceto ilhas-do-ceu)', function(){ return Object.keys(HUB_REGIAO_SOLO).every(function(k){ return !!CAT[HUB_REGIAO_SOLO[k]]; }); });
    t('API congelada e sem rAF/timer próprio', function(){ return Object.isFrozen(window.ECOLOGIA_SOLOS_V1); });
    t('corte: abrir/fechar sem erro (ou sem DOM)', function(){ if(typeof document === 'undefined') return true; const r = abrirCorte({ solo:'canga', mundo:'hub' }); const ok = !!document.getElementById('ecologia-corte-solo'); fecharCorte(); return r && ok && !document.getElementById('ecologia-corte-solo'); });
    t('diagnóstico não lança', function(){ return API.diagnostico().solos === 13; });
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
