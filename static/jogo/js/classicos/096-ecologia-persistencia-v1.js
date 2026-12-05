
/* [v375.192 · ECO-E9c] ECOLOGIA_PERSISTENCIA_V1 — SAVE/MIGRAÇÃO do Hub e do Refúgio. O que guarda: plantas vivas (≤300/mundo: espécie, x, y, z, estágio) e células de nutrientes da E6a (≤400/mundo, as de maior desvio: N, P, Ca, K, matéria orgânica, compactação, serrapilheira). O que NÃO guarda (de propósito): progresso dentro do estágio e estresse (a E5 não tem setter; recalcula), umidade (relaxa em dias), tocos da E8 (derivados das árvores cortadas, linha de base na 1ª leitura), contadores de dias. Restaura na 1ª passada de cada mundo (E2, mundo ativo) só se o mundo ainda está vazio (0 plantas e 0 células). Serialização por mundo: mundo já vivido nesta sessão = estado vivo; mundo ainda não visitado = dado carregado, preservado intacto. Save {v:1, m:{hub:{p:[[esp,x,y,z,estagio]…], q:[[x,z,n,p,ca,k,mo,comp,serr]…]}, refugio:{…}}}. Versão diferente de 1 = não carrega e NUNCA sobrescreve. */
(function(){
  'use strict';
  if(window.ECOLOGIA_PERSISTENCIA_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaPersistenciaV375=off/.test(_g(function(){ return location.search; }, ''));
  try{ window.ECOLOGIA_PERSISTENCIA_ATIVA = !KILL; }catch(_){}
  if(KILL) return;
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1;
  const SAVE_CHAVE = 'ecologiaMundoV375', SAVE_VER = 1, SAVE_INT_S = 45, MUNDOS = { hub:1, refugio:1 };
  const MAX_PLANTAS = 300, MAX_CEL = 400, LIM_COORD = 5000, ESTAGIOS = ['semente', 'broto', 'jovem', 'adulta', 'senescente'], ID_OK = /^[a-z0-9][a-z0-9_-]{0,39}$/, SERR_PASSO = 50;
  let inj = null, storeFn = null, relogioFn = null;
  function novoEstado(){ return { carga:{}, vivo:{}, carregado:false, bloqueado:false, ultimoJson:null, ultimo:-1e9, acum:0, gravacoes:0, carregadas:0, restauradas:{ plantas:0, celulas:0, recusadas:0 }, erros:0 }; }
  let S = novoEstado();
  function src(n){ return inj ? inj[n] : window[n]; }
  function agoraS(){ return relogioFn ? relogioFn() : Date.now() / 1000; }
  function num(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function r3(v){ return Math.round(v * 1000) / 1000; }
  function mods(){ const C = src('ECOLOGIA_CICLO_V1'), N = src('ECOLOGIA_NUTRIENTES_V1'); return (C && N && typeof C.listar === 'function' && typeof C.semear === 'function' && typeof C.contar === 'function' && typeof N.listarCelulas === 'function' && typeof N.alterar === 'function' && typeof N.adicionarSerrapilheira === 'function') ? { C:C, N:N } : null; }
  // ---- armazenamento ----
  function storeLer(){ if(storeFn) return _g(storeFn.ler, null); return _g(function(){ return (typeof estadoJogador === 'object' && estadoJogador) ? estadoJogador[SAVE_CHAVE] : null; }, null); }
  function storeGravar(d){ if(storeFn) return !!_g(function(){ return storeFn.gravar(d); }, false); return _g(function(){ if(typeof estadoJogador !== 'object' || !estadoJogador) return false; estadoJogador[SAVE_CHAVE] = d; if(typeof salvarEstado === 'function') salvarEstado(); return true; }, false); }
  // ---- carga saneada ----
  function sanearMundo(r){
    const o = { p:[], q:[] }; if(!r || typeof r !== 'object') return o;
    (Array.isArray(r.p) ? r.p : []).slice(0, MAX_PLANTAS).forEach(function(a){
      if(!Array.isArray(a) || a.length < 5 || typeof a[0] !== 'string' || !ID_OK.test(a[0])) return; const x = Number(a[1]), z = Number(a[3]), est = Math.floor(Number(a[4]));
      if(typeof a[1] === 'boolean' || typeof a[3] === 'boolean' || !isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD || !(est >= 0 && est < ESTAGIOS.length)) return;
      const y = (a[2] === null || typeof a[2] === 'boolean' || !isFinite(Number(a[2])) || Math.abs(Number(a[2])) > LIM_COORD) ? null : Number(a[2]); o.p.push([a[0], x, y, z, est]);
    });
    (Array.isArray(r.q) ? r.q : []).slice(0, MAX_CEL).forEach(function(a){
      if(!Array.isArray(a) || a.length < 9) return; const x = Number(a[0]), z = Number(a[1]); if(typeof a[0] === 'boolean' || typeof a[1] === 'boolean' || !isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD) return;
      o.q.push([x, z, num(a[2], -100, 100, 0), num(a[3], -100, 100, 0), num(a[4], -100, 100, 0), num(a[5], -100, 100, 0), num(a[6], -100, 100, 0), num(a[7], -100, 100, 0), num(a[8], 0, 100, 0)]);
    }); return o;
  }
  function carregarDe(d){
    if(!d || typeof d !== 'object' || Array.isArray(d)) return 0;
    if(d.v !== SAVE_VER){ if(typeof d.v === 'number') S.bloqueado = true; return 0; }   // versão desconhecida: não carrega e não sobrescreve
    if(!d.m || typeof d.m !== 'object') return 0; let n = 0;
    Object.keys(MUNDOS).forEach(function(m){ if(d.m[m] && typeof d.m[m] === 'object'){ S.carga[m] = sanearMundo(d.m[m]); n++; } }); return n;
  }
  function carregarSave(){ if(S.carregado) return 0; S.carregado = true; const n = _g(function(){ return carregarDe(storeLer()); }, 0); S.carregadas += n; return n; }
  // ---- foto do estado vivo ----
  function fotoMundo(m){
    const M = mods(); if(!M) return null; const o = { p:[], q:[] };
    const pl = _g(function(){ return M.C.listar(m); }, []);
    (Array.isArray(pl) ? pl : []).forEach(function(p){ if(o.p.length >= MAX_PLANTAS || !p || typeof p.esp !== 'string' || !ID_OK.test(p.esp)) return; const est = ESTAGIOS.indexOf(p.estagio), x = Number(p.x), z = Number(p.z); if(est < 0 || !isFinite(x) || !isFinite(z)) return; o.p.push([p.esp, r3(x), (p.y !== undefined && p.y !== null && isFinite(Number(p.y)) && typeof p.y !== 'boolean') ? r3(Number(p.y)) : null, r3(z), est]); });
    const cs = _g(function(){ return M.N.listarCelulas(m); }, []), L = [];
    (Array.isArray(cs) ? cs : []).forEach(function(c){ const d = c && c.deltas; if(!d) return; const v = [num(d.nitrogenio, -100, 100, 0), num(d.fosforo, -100, 100, 0), num(d.calcio, -100, 100, 0), num(d.potassio, -100, 100, 0), num(d.materiaOrganica, -100, 100, 0), num(d.compactacao, -100, 100, 0), num(d.serr, 0, 100, 0)]; const mag = v.reduce(function(s, k){ return s + Math.abs(k); }, 0); if(mag >= 0.05 && isFinite(Number(c.x)) && isFinite(Number(c.z))) L.push({ mag:mag, a:[r3(Number(c.x)), r3(Number(c.z))].concat(v.map(r3)) }); });
    L.sort(function(a, b){ return b.mag - a.mag; }).slice(0, MAX_CEL).forEach(function(e){ o.q.push(e.a); }); return o;
  }
  function serializar(){ const out = { v:SAVE_VER, m:{} }; Object.keys(MUNDOS).forEach(function(m){ const f = S.vivo[m] ? fotoMundo(m) : null; if(f) out.m[m] = f; else if(S.carga[m]) out.m[m] = S.carga[m]; }); return out; }
  function salvar(forcar){
    if(!S.carregado || S.bloqueado) return false;   // nunca grava antes de ler; nunca sobrescreve versão desconhecida
    if(!Object.keys(S.vivo).some(function(m){ return S.vivo[m]; })) return false;   // nada vivido nesta sessão: nada a gravar
    if(!forcar && agoraS() - S.ultimo < SAVE_INT_S) return false;
    const d = serializar(), j = JSON.stringify(d); if(j === S.ultimoJson){ S.ultimo = agoraS(); return false; }
    const ok = storeGravar(d); if(ok){ S.ultimoJson = j; S.ultimo = agoraS(); S.gravacoes++; } else S.erros++; return ok;
  }
  // ---- restauração ----
  function restaurar(m){
    if(!MUNDOS[m]) return { ok:false, motivo:'mundo_fora' }; carregarSave(); if(S.vivo[m]) return { ok:true, ja:true };
    const M = mods(); if(!M) return { ok:false, motivo:'sem_modulos' };
    S.vivo[m] = true;   // a partir daqui o estado vivo deste mundo é a verdade
    const povoado = (_g(function(){ return M.C.contar(m).total; }, 0) > 0) || (_g(function(){ return M.N.listarCelulas(m).length; }, 0) > 0);
    const r = S.carga[m]; if(povoado || !r) return { ok:true, restaurado:false, motivo:povoado ? 'mundo_povoado' : 'sem_dados' };
    let pl = 0, ce = 0, rec = 0;
    r.q.forEach(function(a){
      const o = _g(function(){ return M.N.alterar(m, a[0], a[1], { nitrogenio:a[2], fosforo:a[3], calcio:a[4], potassio:a[5], materiaOrganica:a[6], compactacao:a[7] }); }, null);
      let s = a[8]; while(s > 0.001){ _g(function(){ return M.N.adicionarSerrapilheira(m, a[0], a[1], Math.min(SERR_PASSO, s)); }, 0); s -= SERR_PASSO; }
      if(o) ce++; else rec++;
    });
    r.p.forEach(function(a){ const op = { estagio:ESTAGIOS[a[4]] }; if(a[2] !== null) op.y = a[2]; const x = _g(function(){ return M.C.semear(m, a[0], a[1], a[3], op); }, null); if(x && x.ok) pl++; else rec++; });
    S.restauradas.plantas += pl; S.restauradas.celulas += ce; S.restauradas.recusadas += rec;
    return { ok:true, restaurado:true, plantas:pl, celulas:ce, recusadas:rec };
  }
  const desassinar = E && typeof E.assinar === 'function' ? E.assinar('persistencia-e9c', {
    passo:function(id, dt){ if(!MUNDOS[id]) return; if(!S.vivo[id]) restaurar(id); S.acum += (typeof dt === 'number' && isFinite(dt) && dt > 0) ? Math.min(dt, 2) : 0; if(S.acum >= 10){ S.acum = 0; salvar(false); } },
    aoSair:function(id){ if(id === undefined || MUNDOS[id]) salvar(true); }
  }) : null;
  try{ if(typeof window.addEventListener === 'function') window.addEventListener('pagehide', function(){ salvar(true); }); }catch(_){}
  function diagnostico(){ return { versao:VERSAO, ativa:true, carregado:S.carregado, bloqueado:S.bloqueado, mundosVividos:Object.keys(S.vivo).filter(function(m){ return S.vivo[m]; }), mundosNoSave:Object.keys(S.carga), carregadas:S.carregadas, restauradas:{ plantas:S.restauradas.plantas, celulas:S.restauradas.celulas, recusadas:S.restauradas.recusadas }, gravacoes:S.gravacoes, erros:S.erros, assinaturaOk:typeof desassinar === 'function', modulosOk:!!mods() }; }
  const API = { versao:VERSAO, restaurar:restaurar, salvar:salvar, serializar:serializar, carregar:carregarSave, diagnostico:diagnostico,
    _fontes:function(o){ const a = inj; inj = (o && typeof o === 'object') ? o : null; return a; }, _store:function(o){ const a = storeFn; storeFn = (o && typeof o === 'object') ? o : null; return a; },
    _relogio:function(f){ const a = relogioFn; relogioFn = typeof f === 'function' ? f : null; return a; }, _estado:function(n){ const a = S; S = n === 'novo' ? novoEstado() : (n || S); return a; }, _carregarDe:carregarDe };
  window.ECOLOGIA_PERSISTENCIA_V1 = Object.freeze(API);
  window.ecologiaPersistenciaV375 = function(){ return diagnostico(); };
  // ---- testes ----
  window.testarEcologiaPersistenciaV375 = function(){
    const res = []; function t(nome, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } res.push({ t:nome, ok:ok }); }
    let relogio = 1000, guardado = null; const gravs = [];
    const antS = API._estado('novo'), antF = API._fontes(null), antSt = API._store({ ler:function(){ return guardado; }, gravar:function(d){ guardado = JSON.parse(JSON.stringify(d)); gravs.push(1); return true; } }), antR = API._relogio(function(){ return relogio; });
    function fakes(o){ o = o || {}; const mundos = { hub:{ pl:[], ce:[] }, refugio:{ pl:[], ce:[] } }; const log = { semear:[], alterar:[], serr:[] };
      const C = { listar:function(m){ return mundos[m].pl.map(function(p){ return { id:1, esp:p[0], estagio:ESTAGIOS[p[4]], x:p[1], y:p[2], z:p[3], taxa:1 }; }); }, contar:function(m){ return { total:mundos[m].pl.length }; },
        semear:function(m, esp, x, z, op){ log.semear.push([m, esp, x, z, op]); if(o.recusa) return { ok:false, motivo:'capacidade' }; mundos[m].pl.push([esp, x, op.y === undefined ? null : op.y, z, ESTAGIOS.indexOf(op.estagio)]); return { ok:true }; } };
      const N = { listarCelulas:function(m){ return mundos[m].ce.map(function(c){ return { x:c[0], z:c[1], deltas:{ nitrogenio:c[2], fosforo:c[3], calcio:c[4], potassio:c[5], materiaOrganica:c[6], compactacao:c[7], serr:c[8], umidade:9 } }; }); },
        alterar:function(m, x, z, d){ log.alterar.push([m, x, z, d]); mundos[m].ce.push([x, z, d.nitrogenio, d.fosforo, d.calcio, d.potassio, d.materiaOrganica, d.compactacao, 0]); return { nitrogenio:d.nitrogenio }; },
        adicionarSerrapilheira:function(m, x, z, massa){ log.serr.push(massa); const c = mundos[m].ce[mundos[m].ce.length - 1]; if(c) c[8] += massa; return massa; } };
      return { mundos:mundos, log:log, f:{ ECOLOGIA_CICLO_V1:C, ECOLOGIA_NUTRIENTES_V1:N } }; }
    function zerar(){ API._estado('novo'); guardado = null; gravs.length = 0; relogio = 1000; }
    const SAVE1 = function(){ return { v:1, m:{ hub:{ p:[['capim-verde', 1, 2, 3, 3], ['arbusto-nativo', -4, null, 5, 1]], q:[[2.5, 2.5, -3, 0, 0, 0, 4, 10, 80]] } } }; };
    try{
      t('restaura plantas (com y e sem y) e células do save na 1ª passada', function(){ zerar(); guardado = SAVE1(); const k = fakes(); API._fontes(k.f); const r = restaurar('hub'); return r.restaurado && r.plantas === 2 && r.celulas === 1 && k.log.semear[0][4].y === 2 && k.log.semear[1][4].y === undefined && k.log.semear[0][4].estagio === 'adulta' && k.mundos.hub.pl.length === 2; });
      t('serrapilheira > 50 é restaurada em passos de 50 (total 80)', function(){ zerar(); guardado = SAVE1(); const k = fakes(); API._fontes(k.f); restaurar('hub'); return k.log.serr.length === 2 && k.log.serr[0] === 50 && Math.abs(k.log.serr[1] - 30) < 1e-9; });
      t('2ª chamada não duplica', function(){ zerar(); guardado = SAVE1(); const k = fakes(); API._fontes(k.f); restaurar('hub'); const r = restaurar('hub'); return r.ja === true && k.mundos.hub.pl.length === 2; });
      t('mundo já povoado não restaura (e não duplica)', function(){ zerar(); guardado = SAVE1(); const k = fakes(); k.mundos.hub.pl.push(['capim-verde', 0, 0, 0, 1]); API._fontes(k.f); const r = restaurar('hub'); return r.restaurado === false && r.motivo === 'mundo_povoado' && k.log.semear.length === 0; });
      t('mundo sem dados no save: nada a restaurar', function(){ zerar(); guardado = SAVE1(); const k = fakes(); API._fontes(k.f); const r = restaurar('refugio'); return r.restaurado === false && r.motivo === 'sem_dados'; });
      t('mundo fora de hub/refúgio é ignorado', function(){ zerar(); API._fontes(fakes().f); return restaurar('caverna').ok === false && restaurar('arena').motivo === 'mundo_fora'; });
      t('módulos ausentes: não quebra e não marca mundo como vivido', function(){ zerar(); API._fontes({}); const r = restaurar('hub'); return r.ok === false && r.motivo === 'sem_modulos' && !S.vivo.hub; });
      t('recusas (capacidade) são contadas sem derrubar', function(){ zerar(); guardado = SAVE1(); const k = fakes({ recusa:true }); API._fontes(k.f); const r = restaurar('hub'); return r.restaurado && r.plantas === 0 && r.recusadas === 2; });
      t('NÃO grava antes de ler', function(){ zerar(); guardado = SAVE1(); API._fontes(fakes().f); const r = salvar(true); return r === false && gravs.length === 0; });
      t('NÃO grava se nenhum mundo foi vivido nesta sessão', function(){ zerar(); guardado = SAVE1(); API._fontes(fakes().f); carregarSave(); return salvar(true) === false && gravs.length === 0 && guardado.m.hub.p.length === 2; });
      t('mundo não visitado preserva o dado carregado ao gravar outro', function(){ zerar(); guardado = { v:1, m:{ hub:SAVE1().m.hub, refugio:{ p:[['salsa-da-praia', 7, 1, 7, 2]], q:[] } } }; const k = fakes(); API._fontes(k.f); restaurar('hub'); salvar(true); return guardado.m.refugio.p.length === 1 && guardado.m.refugio.p[0][0] === 'salsa-da-praia' && guardado.m.hub.p.length === 2; });
      t('grava o estado vivo (plantas novas entram, y preservado)', function(){ zerar(); const k = fakes(); API._fontes(k.f); restaurar('hub'); k.mundos.hub.pl.push(['capim-verde', 10.12345, 3.5, 20, 3]); relogio += 100; const ok = salvar(false); return ok && guardado.m.hub.p.length === 1 && guardado.m.hub.p[0][1] === 10.123 && guardado.m.hub.p[0][2] === 3.5; });
      t('≤1 gravação/45 s; forçado ignora; conteúdo igual não regrava', function(){ zerar(); const k = fakes(); API._fontes(k.f); restaurar('hub'); k.mundos.hub.pl.push(['capim-verde', 1, 1, 1, 3]); relogio += 100; salvar(false); const g1 = gravs.length; k.mundos.hub.pl.push(['capim-verde', 2, 1, 1, 3]); relogio += 10; const a = salvar(false); relogio += 50; const b = salvar(false); const g3 = gravs.length; const c = salvar(true); return g1 === 1 && a === false && b === true && g3 === 2 && c === false && gravs.length === 2; });
      t('round-trip: o que grava restaura igual', function(){ zerar(); const k = fakes(); k.mundos.hub.pl.push(['arbusto-nativo', 3, 1, 4, 2]); k.mundos.hub.ce.push([2.5, 2.5, -3, 1, 0, 2, 5, 12, 20]); API._fontes(k.f); S.carregado = true; S.vivo.hub = true; salvar(true); const antes = JSON.stringify(guardado); const k2 = fakes(); API._estado('novo'); API._fontes(k2.f); restaurar('hub'); S.carregado = true; const ok = k2.mundos.hub.pl.length === 1 && k2.mundos.hub.ce.length === 1 && Math.abs(k2.mundos.hub.ce[0][8] - 20) < 1e-9 && k2.mundos.hub.ce[0][7] === 12; relogio += 100; salvar(true); return ok && JSON.stringify(guardado) === antes; });
      t('carga saneada: lixo, NaN, estágio inválido, espécie malformada, coordenadas absurdas', function(){ zerar(); guardado = { v:1, m:{ hub:{ p:[['capim-verde', 1, 1, 1, 3], ['Ruim Id', 1, 1, 1, 3], ['x', 1, 1, 1, 9], ['x', NaN, 1, 1, 1], ['x', 1e9, 1, 1, 1], 'lixo', ['x', 1, 'a', 1, 1]], q:[[1, 1, 999, -999, 0, 0, 0, 0, 500], [1, 1], 'x', [NaN, 1, 0, 0, 0, 0, 0, 0, 0]] }, refugio:5, lixo:{} } }; carregarSave(); const h = S.carga.hub; return h.p.length === 2 && h.p[1][2] === null && h.q.length === 1 && h.q[0][2] === 100 && h.q[0][3] === -100 && h.q[0][8] === 100 && !S.carga.refugio; });
      t('limites: 300 plantas e 400 células (as de maior desvio)', function(){ zerar(); const k = fakes(); for(let i = 0; i < 350; i++) k.mundos.hub.pl.push(['capim-verde', i, 0, 0, 3]); for(let i = 0; i < 450; i++) k.mundos.hub.ce.push([i, i, i % 100 === 0 ? 0 : 1 + (i % 7), 0, 0, 0, 0, 0, 0]); k.mundos.hub.ce.push([9, 9, 90, 0, 0, 0, 0, 0, 0]); API._fontes(k.f); const f = fotoMundo('hub'); return f.p.length === MAX_PLANTAS && f.q.length === MAX_CEL && f.q[0][2] === 90; });
      t('versão desconhecida: não carrega e NUNCA sobrescreve', function(){ zerar(); guardado = { v:7, m:{ hub:{ p:[['capim-verde', 1, 1, 1, 3]], q:[] } } }; const k = fakes(); API._fontes(k.f); restaurar('hub'); k.mundos.hub.pl.push(['capim-verde', 5, 0, 5, 3]); relogio += 100; const r = salvar(true); return r === false && S.bloqueado === true && guardado.v === 7 && gravs.length === 0 && k.log.semear.length === 0; });
      t('save que é lixo (string/array) não bloqueia nem quebra', function(){ zerar(); guardado = 'lixo'; carregarSave(); const a = !S.bloqueado && Object.keys(S.carga).length === 0; zerar(); guardado = [1, 2]; carregarSave(); return a && !S.bloqueado; });
      t('falha do armazenamento conta erro e tenta de novo depois', function(){ zerar(); const k = fakes(); API._fontes(k.f); restaurar('hub'); k.mundos.hub.pl.push(['capim-verde', 1, 1, 1, 3]); const ant = API._store({ ler:function(){ return null; }, gravar:function(){ throw new Error('cheio'); } }); relogio += 100; const r = salvar(false); API._store(ant); relogio += 100; const r2 = salvar(false); return r === false && S.erros === 1 && r2 === true; });
      t('fonte que lança na foto não derruba (devolve vazio)', function(){ zerar(); API._fontes({ ECOLOGIA_CICLO_V1:{ listar:function(){ throw new Error('x'); }, semear:function(){}, contar:function(){ return { total:0 }; } }, ECOLOGIA_NUTRIENTES_V1:{ listarCelulas:function(){ throw new Error('y'); }, alterar:function(){}, adicionarSerrapilheira:function(){} } }); const f = fotoMundo('hub'); return f && f.p.length === 0 && f.q.length === 0; });
      t('diagnóstico coerente e não escreve em estadoJogador (store injetado)', function(){ zerar(); guardado = SAVE1(); API._fontes(fakes().f); restaurar('hub'); const d = diagnostico(); return d.carregado && d.mundosVividos[0] === 'hub' && d.restauradas.plantas === 2 && (typeof window.estadoJogador !== 'object' || !window.estadoJogador || window.estadoJogador[SAVE_CHAVE] === undefined); });
    } finally { API._estado(antS); API._fontes(antF); API._store(antSt); API._relogio(antR); }
    const falhas = res.filter(function(r){ return !r.ok; }).map(function(r){ return r.t; }), ok = res.length - falhas.length;
    try{ console.log('testarEcologiaPersistenciaV375: ' + ok + '/' + res.length + (falhas.length ? ' FALHAS: ' + falhas.join(' | ') : '')); }catch(_){}
    return { ok:ok, total:res.length, falhas:falhas };
  };
})();
