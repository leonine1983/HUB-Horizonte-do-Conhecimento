
/* [v375.153 EV2b + v375.155 EV3 · REGRA G] NÚCLEO DE CRIATURAS POR MUNDO. Reutiliza SEM EDITAR o motor do Santuário (Passo/Pose/_sc-helpers/tabelas); malhas próprias por mundo, liberadas ao sair. Kill-switch: ?criaturasMundoV375=off (global) | off:<mundo> | on:<mundo> (mundos opt-in). Não grava save. */
(function(){
  'use strict';
  if(window.CRIATURAS_MUNDO_V375) return;
  const REG = Object.create(null), VIVO = Object.create(null), NOMES = ['cil', 'cx', 'cap', 'cri'];
  const GEO = { cil:function(){ return new THREE.CylinderGeometry(1, 1, 1, 24); }, cx:function(){ return new THREE.BoxGeometry(1, 1, 1); }, cap:function(){ return new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); }, cri:function(){ return new THREE.OctahedronGeometry(1); } };
  let rafId = 0, tPrev = 0, quadro = 0; const OBS_REFUGIO = Object.create(null);
  /* [EV3] CATÁLOGO GLOBAL DE DESCOBERTAS: do jogador, vale em qualquer mundo. Save aditivo estadoJogador.descobertasCriaturasV375 = { v:1, itens:{ <esp>:{ mundos:[...] } } }. Só grava quando surge descoberta nova (espécie ou mundo novo). Kill-switch: ?descobertasV375=off. */
  const CAT_IDS = ['cascolume', 'ventis', 'pipo', 'lumibolha', 'trombito', 'dracofolha', 'cristalga'], RAIO_DESC = 6, vistosGlobal = Object.create(null);
  function catAtivo(b){ return !/[?&]descobertasV375=off(?:&|$)/.test(busca(b)); }
  function catSanear(raw){ const o = { v:1, itens:{} }; if(!raw || typeof raw !== 'object' || !raw.itens || typeof raw.itens !== 'object') return o;
    CAT_IDS.forEach(function(id){ const it = Object.prototype.hasOwnProperty.call(raw.itens, id) ? raw.itens[id] : null; if(!it || typeof it !== 'object') return;
      const m = Array.isArray(it.mundos) ? it.mundos.filter(function(x, i, a){ return typeof x === 'string' && /^[a-z0-9_-]{1,24}$/.test(x) && a.indexOf(x) === i; }).slice(0, 8) : []; o.itens[id] = { mundos:m.length ? m : ['hub'] }; });
    return o; }
  function catLer(){ try{ return catSanear(estadoJogador && estadoJogador.descobertasCriaturasV375); }catch(_){ return catSanear(null); } }
  function catRegistrar(cat, esp, mundo){ if(CAT_IDS.indexOf(esp) < 0 || typeof mundo !== 'string') return { ok:false, nova:false, mundoNovo:false };
    const it = cat.itens[esp]; if(!it){ cat.itens[esp] = { mundos:[mundo] }; return { ok:true, nova:true, mundoNovo:true }; }
    if(it.mundos.indexOf(mundo) < 0 && it.mundos.length < 8){ it.mundos.push(mundo); return { ok:true, nova:false, mundoNovo:true }; } return { ok:true, nova:false, mundoNovo:false }; }
  function descobrir(esp, mundo){
    if(!catAtivo()) return null; const k = esp + '@' + mundo; if(vistosGlobal[k]) return null; vistosGlobal[k] = 1;
    const cat = catLer(), r = catRegistrar(cat, esp, mundo); if(!r.ok || (!r.nova && !r.mundoNovo)) return r;
    try{ estadoJogador.descobertasCriaturasV375 = cat; salvarEstado(); }catch(_){}
    if(r.nova){ try{ const E = SANTUARIO_ESPECIES_V375[esp]; mostrarToast('Descoberta: ' + E.nome + ' (' + Object.keys(cat.itens).length + '/' + CAT_IDS.length + ')'); }catch(_){} }
    return r; }
  function varrer(cache, lista, ax, az, cb){ let n = 0; for(let i = 0; i < lista.length; i++){ const c = lista[i]; if(!c || cache[c.esp]) continue; if(Math.hypot(ax - c.x, az - c.z) <= RAIO_DESC){ cache[c.esp] = 1; n++; cb(c.esp); } } return n; }
  function catalogo(){ const cat = catLer(); return CAT_IDS.map(function(id){ const E = SANTUARIO_ESPECIES_V375[id], it = cat.itens[id]; return { id:id, nome:E.nome, papel:E.papel, descoberta:!!it, mundos:it ? it.mundos.slice() : [] }; }); }
  function busca(b){ if(typeof b === 'string') return b; try{ return location.search || ''; }catch(_){ return ''; } }
  function killGlobal(b){ return /[?&]criaturasMundoV375=off(?:&|$)/.test(busca(b)); }
  function killMundo(id, b){ return new RegExp('[?&]criaturasMundoV375=off:' + id + '(?:&|$)').test(busca(b)); }
  function optIn(id, b){ return new RegExp('[?&]criaturasMundoV375=on:' + id + '(?:&|$)').test(busca(b)); }
  function habilitado(def, b){ if(killGlobal(b) || killMundo(def.id, b)) return false; return def.padraoLigado !== false || optIn(def.id, b); }
  function nova(p, n){
    const E = SANTUARIO_ESPECIES_V375[p.esp]; if(!E || E.status !== 'implementada' || !_SC_PARTES[p.esp] || p.esp === 'camaleonix') return null;
    const s = p.seed !== undefined ? p.seed : (n * 0.6180339) % 1, pr = p.pr || E.pr;
    const c = { id:p.esp + n, esp:p.esp, superficie:p.superficie || 'mundo', hx:p.x, hz:p.z, x:p.x, z:p.z, y0:p.y, y:p.y, ry:s * 6.28, seed:s, pr:pr, mg:(E.mg !== undefined ? E.mg : 0.6), estado:E.inicial || 'descanso', rs:(E.rs || 0), cd:0, imp:null, golpeou:false, golpes:0, esquivas:0, acertos:0, pul:0, cam:0, camW:-1, t:0, tEst:0, cont:0, ret:0, fora:0, h:0, sq:0, wp:0, ang:s * 6.28, rd:0, giro:0, sx0:p.x, sz0:p.z, tx:p.x, tz:p.z, dist:0, acc:0, ativa:false, slots:[] };
    if(E.altIni){ c.h = E.altIni; c.y = c.y0 + c.h; } return c;
  }
  function construir(def){
    const cena = def.cena(); if(!cena) return null;
    const pontos = def.pontos() || [], max = def.max || 6, cs = [], listas = { cil:[], cx:[], cap:[], cri:[] }, o6 = new Float64Array(6);
    for(let n = 0; n < pontos.length && cs.length < max; n++){
      const c = nova(pontos[n], n); if(!c) continue; const cy = Math.cos(c.ry), sy = Math.sin(c.ry);
      for(let k = 0; k < _SC_PARTES[c.esp].length; k++){ const prim = santuarioCriaturaPoseV375(c, k, o6), L = listas[prim];
        L.push({ x:c.x + o6[0] * cy + o6[2] * sy, y:c.y + o6[1], z:c.z - o6[0] * sy + o6[2] * cy, ry:c.ry, sx:o6[3], sy:o6[4], sz:o6[5], cor:_SC_PARTES[c.esp][k][3] }); c.slots.push({ prim:prim, g:L.length - 1 }); }
      cs.push(c);
    }
    const grp = new THREE.Group(); grp.name = 'criaturas-' + def.id; const malhas = {}, geos = [], mats = [], ey = new THREE.Euler(), qt = new THREE.Quaternion(), vt = new THREE.Vector3(), st = new THREE.Vector3(), mt = new THREE.Matrix4(), cc = new THREE.Color();
    NOMES.forEach(function(p){ const L = listas[p], geo = GEO[p](), mat = new THREE.MeshLambertMaterial(p === 'cri' ? { color:0xffffff, flatShading:true, emissive:0x1a3a4a } : { color:0xffffff }); geos.push(geo); mats.push(mat);
      const m = new THREE.InstancedMesh(geo, mat, Math.max(1, L.length)); m.count = L.length;
      L.forEach(function(it, k){ ey.set(0, it.ry || 0, 0); qt.setFromEuler(ey); vt.set(it.x, it.y, it.z); st.set(it.sx, it.sy, it.sz); mt.compose(vt, qt, st); m.setMatrixAt(k, mt); m.setColorAt(k, cc.set(it.cor)); });
      m.instanceMatrix.needsUpdate = true; if(m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; m.name = 'criaturas-' + def.id + '-' + p; grp.add(m); malhas[p] = m; });
    cena.add(grp);
    return { id:def.id, cena:cena, grp:grp, malhas:malhas, geos:geos, mats:mats, criaturas:cs, tmp:new Float64Array(6), frame:0, ativas:0, erros:0, falhou:false, descartado:false };
  }
  function tick(W, dt, ax, az, ay, cfg){
    if(!W || W.descartado || W.falhou) return 0; dt = Math.min(Math.max(dt, 0), 0.05); W.frame++; const rA = (cfg && cfg.raioAtiva) || 40, rL = (cfg && cfg.raioLonge) || 20, sujo = { cil:false, cx:false, cap:false, cri:false }; let n = 0;
    for(let i = 0; i < W.criaturas.length; i++){
      const c = W.criaturas[i], d = Math.hypot(ax - c.x, az - c.z); c.acc += dt; c.ativa = d <= rA; if(!c.ativa) continue; if(d > rL && (W.frame + i) % 3) continue;
      santuarioCriaturaPassoV375(c, c.acc, ax, az, ay); c.acc = 0; n++; c.imp = null;
      const cy = Math.cos(c.ry), sy = Math.sin(c.ry);
      for(let k = 0; k < c.slots.length; k++){ const sl = c.slots[k], prim = santuarioCriaturaPoseV375(c, k, W.tmp), o = W.tmp, a = W.malhas[prim].instanceMatrix.array, b = sl.g * 16;
        a[b] = cy * o[3]; a[b + 1] = 0; a[b + 2] = -sy * o[3]; a[b + 3] = 0; a[b + 4] = 0; a[b + 5] = o[4]; a[b + 6] = 0; a[b + 7] = 0; a[b + 8] = sy * o[5]; a[b + 9] = 0; a[b + 10] = cy * o[5]; a[b + 11] = 0;
        a[b + 12] = c.x + o[0] * cy + o[2] * sy; a[b + 13] = c.y + o[1]; a[b + 14] = c.z - o[0] * sy + o[2] * cy; a[b + 15] = 1; sujo[prim] = true; }
    }
    for(const k in sujo) if(sujo[k]) W.malhas[k].instanceMatrix.needsUpdate = true; W.ativas = n; return n;
  }
  function descartarW(W){
    if(!W || W.descartado) return; W.descartado = true;
    try{ if(W.grp && W.cena) W.cena.remove(W.grp); (W.geos || []).forEach(function(g){ g.dispose(); }); (W.mats || []).forEach(function(m){ m.dispose(); }); for(const k in (W.malhas || {})) if(W.malhas[k].dispose) W.malhas[k].dispose(); }catch(_){}
    W.criaturas = []; W.ativas = 0;
  }
  function ciclo(t){
    rafId = requestAnimationFrame(ciclo); if(document.hidden){ tPrev = t; return; }
    const dt = Math.min(Math.max((t - tPrev) / 1000, 0), 0.05); tPrev = t; let pos; try{ pos = grupoAvatar.position; }catch(_){ return; }
    quadro++; if(quadro % 10 === 0){ try{ if(window.REFUGIO && window.REFUGIO.dentro && typeof santuarioCriaturasEstadoV375 === 'function'){ varrer(OBS_REFUGIO, santuarioCriaturasEstadoV375(), pos.x, pos.z, function(e){ descobrir(e, 'refugio'); }); } }catch(_){} }
    for(const id in REG){ const def = REG[id]; let lig = false; try{ lig = habilitado(def) && !!def.ativo(); }catch(_){ lig = false; } const W = VIVO[id];
      try{
        if(lig && !W){ VIVO[id] = construir(def) || { id:id, falhou:true, criaturas:[], descartado:false }; }
        else if(!lig && W){ descartarW(W); delete VIVO[id]; }
        else if(lig && W){ tick(W, dt, pos.x, pos.z, pos.y, def); if(!W.desc) W.desc = {}; varrer(W.desc, W.criaturas, pos.x, pos.z, function(e){ descobrir(e, id); }); }
      }catch(e){ if(W){ W.erros++; if(W.erros >= 3){ W.falhou = true; descartarW(W); } } else VIVO[id] = { id:id, falhou:true, criaturas:[], descartado:true }; }
    }
  }
  function registrar(def){ if(!def || !def.id || typeof def.ativo !== 'function' || typeof def.cena !== 'function' || typeof def.pontos !== 'function') return false; REG[def.id] = def; if(!rafId){ tPrev = performance.now(); rafId = requestAnimationFrame(ciclo); } return true; }
  function diagnostico(){ const o = {}; for(const id in REG){ const W = VIVO[id], d = REG[id]; o[id] = { habilitado:habilitado(d), padraoLigado:d.padraoLigado !== false, ligado:!!W && !W.falhou, falhou:!!(W && W.falhou), criaturas:W ? W.criaturas.length : 0, ativas:W ? W.ativas : 0, estados:W ? W.criaturas.map(function(c){ return c.esp + ':' + c.estado; }) : [] }; } const cat = catLer(); return { kill:killGlobal(), descobertas:{ ativo:catAtivo(), total:Object.keys(cat.itens).length, de:CAT_IDS.length, itens:Object.keys(cat.itens) }, mundos:o }; }
  window.CRIATURAS_MUNDO_V375 = Object.freeze({ registrar:registrar, diagnostico:diagnostico, _vivo:function(id){ return VIVO[id] || null; }, _construir:construir, _tick:tick, _descartarW:descartarW, _habilitado:habilitado, _kill:killGlobal, _killMundo:killMundo, _descobrir:descobrir, _cat:{ sanear:catSanear, registrar:catRegistrar, varrer:varrer, ids:CAT_IDS, raio:RAIO_DESC, ativo:catAtivo }, catalogo:catalogo });
  window.catalogoCriaturasV375 = catalogo;
  window.criaturasMundoDiagnosticoV375 = diagnostico;
  window.testarCriaturasMundoV375 = function(){
    const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, N = window.CRIATURAS_MUNDO_V375;
    t('kill-switch global', N._kill('?criaturasMundoV375=off') && !N._kill('?criaturasMundoV375=off:hub') && !N._kill(''));
    t('kill-switch por mundo', N._killMundo('hub', '?x=1&criaturasMundoV375=off:hub') && !N._killMundo('caverna', '?criaturasMundoV375=off:hub'));
    t('mundo opt-in só liga com on:<mundo>', !N._habilitado({ id:'c', padraoLigado:false }, '') && N._habilitado({ id:'c', padraoLigado:false }, '?criaturasMundoV375=on:c') && !N._habilitado({ id:'c', padraoLigado:false }, '?criaturasMundoV375=on:c&criaturasMundoV375=off'));
    const cena = new THREE.Group(), def = { id:'teste', max:3, cena:function(){ return cena; }, pontos:function(){ return [{ esp:'lumibolha', x:10, z:10, y:5 }, { esp:'orun', x:0, z:0, y:0 }, { esp:'camaleonix', x:1, z:1, y:0 }, { esp:'pipo', x:20, z:20, y:5 }]; } };
    const W = N._construir(def);
    t('constrói só espécies implementadas (ignora planejada e camaleonix)', W && W.criaturas.length === 2 && W.criaturas[0].esp === 'lumibolha');
    t('4 malhas próprias no grupo do mundo, nomeadas', W && cena.children.length === 1 && W.grp.children.length === 4 && W.grp.children[0].name === 'criaturas-teste-cil');
    t('a cena do Santuário não é tocada (sem malhas santuario-regioes-*)', !W.grp.children.some(function(m){ return /^santuario-/.test(m.name); }));
    t('longe (>40 u): nenhuma criatura atualiza', N._tick(W, 0.016, 9999, 9999) === 0 && W.criaturas[0].ativa === false);
    let viu = false, fin = true; for(let i = 0; i < 40; i++){ N._tick(W, 0.05, 14, 10); if(W.criaturas[0].estado === 'curiosa') viu = true; const a = W.malhas.cri.instanceMatrix.array; fin = fin && Number.isFinite(a[12] + a[13] + a[14]); }
    t('perto: lumibolha reage (curiosa) e matrizes seguem finitas', viu && fin);
    N._descartarW(W);
    t('descartar remove o grupo da cena e zera criaturas', W.descartado && cena.children.length === 0 && W.criaturas.length === 0);
    t('tick após descartar é seguro (0)', N._tick(W, 0.016, 10, 10) === 0);
    const C = N._cat, lixo = C.sanear({ itens:{ lumibolha:{ mundos:['hub', 'hub', 'x y', 5] }, orun:{ mundos:['hub'] }, '__proto__':{ mundos:['hub'] }, pipo:null, ventis:'zzz' } });
    t('[EV3] sanear: só espécies do catálogo, mundos válidos e sem duplicata', JSON.stringify(Object.keys(lixo.itens)) === '["lumibolha"]' && lixo.itens.lumibolha.mundos.length === 1 && C.sanear(null).v === 1 && C.sanear(7).v === 1 && Object.keys(C.sanear('x').itens).length === 0);
    const cg = C.sanear(null), r1 = C.registrar(cg, 'pipo', 'hub'), r2 = C.registrar(cg, 'pipo', 'hub'), r3 = C.registrar(cg, 'pipo', 'refugio'), r4 = C.registrar(cg, 'orun', 'hub');
    t('[EV3] registrar: nova, repetida (idempotente), mesmo bicho em outro mundo, espécie fora do catálogo', r1.nova && !r2.nova && !r2.mundoNovo && !r3.nova && r3.mundoNovo && !r4.ok && cg.itens.pipo.mundos.join() === 'hub,refugio');
    const got = [], cache = {}, lst = [{ esp:'pipo', x:10, z:0 }, { esp:'ventis', x:50, z:0 }];
    t('[EV3] varrer: só dentro de ' + C.raio + ' u e uma vez por espécie', C.varrer(cache, lst, 0, 0, function(e){ got.push(e); }) === 0 && C.varrer(cache, lst, 5, 0, function(e){ got.push(e); }) === 1 && C.varrer(cache, lst, 5, 0, function(e){ got.push(e); }) === 0 && got.join() === 'pipo');
    t('[EV3] kill-switch das descobertas', C.ativo('') && !C.ativo('?descobertasV375=off'));
    t('[EV3] catálogo expõe as 7 espécies com nome/papel', N.catalogo().length === 7 && N.catalogo().every(function(x){ return x.nome && x.papel && typeof x.descoberta === 'boolean'; }));
    const f = R.filter(function(x){ return !x.ok; }); return { ok:f.length === 0, total:R.length, falhas:f.map(function(x){ return x.n; }), detalhe:R };
  };
  /* Registro padrão (Regra G): Hub (ligado) e Cavernas (opt-in: ?criaturasMundoV375=on:caverna, pendente de validação no aparelho). */
  if(typeof ILHAS_FLUTUANTES !== 'undefined' && typeof estaNoHub === 'function'){
    registrar({ id:'hub', max:4, raioAtiva:40, raioLonge:20,
      ativo:function(){ return estaNoHub() && (!window.MUNDOS_V375 || window.MUNDOS_V375.hubJogavel()) && !dentroDeCasa && !(typeof dentroDeSubmersa !== 'undefined' && dentroDeSubmersa) && !(window.REFUGIO && window.REFUGIO.dentro) && !(typeof ARENA_CHEFES !== 'undefined' && ARENA_CHEFES && ARENA_CHEFES.dentro); },
      cena:function(){ return cena; },
      pontos:function(){ const il = ILHAS_FLUTUANTES.find(function(i){ return i.id === 'central'; }); return il ? [{ esp:'lumibolha', x:il.centro.x + 4, z:il.centro.z + 3, y:il.altura }, { esp:'pipo', x:il.centro.x - 5, z:il.centro.z + 3, y:il.altura }, { esp:'ventis', x:il.centro.x, z:il.centro.z - 6, y:il.altura }] : []; } });
    registrar({ id:'caverna', padraoLigado:false, max:2, raioAtiva:40, raioLonge:20,
      ativo:function(){ return typeof estaNaCaverna === 'function' && estaNaCaverna() && !!dentroDeCaverna; },
      cena:function(){ return cenaCavernaInterior; },
      pontos:function(){ const p = grupoAvatar.position; return [{ esp:'lumibolha', x:p.x + 4, z:p.z, y:p.y }]; } });
  }
})();
