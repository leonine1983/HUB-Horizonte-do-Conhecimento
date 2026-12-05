/* [v375.162 EV9b-2 · REGRA G] ACONTECIMENTOS (eventos temporários no mundo), agnóstico de mundo. Cada mundo registra { id, cena(), area(){x,z,y,raio}, piso(x,z), evitar() }. 1º acontecimento: CHUVA DE CRISTAIS — ciclo ESPERA (120 s na 1ª vez, depois 300 s) → AVISO (10 s, toast) → ATIVO (60 s): até 8 cristais caem, 1 a cada ~7 s, em pontos livres do piso (longe de recursos, altar, construções, caminho do curso e do centro); coletados com a Ferramenta de Alcance (R) → RECURSOS_V375.receber({cristal:1}). Cristais da chuva NÃO bloqueiam nada (sem colisão, ignoram linha de visão) e somem ao fim do evento. NÃO contam como coleta (não dão XP nem avançam missão: anti-farm). O relógio só corre com o mundo ativo e a aba visível; sair do mundo durante aviso/ativo reinicia a espera cheia (sem atalho para repetir). Save aditivo estadoJogador.acontecimentosV375 = { v:1, chuvas:n, cristais:n } (só estatística). Kill-switch: ?acontecimentosV375=off (global) | off:<mundo> | on:<mundo> (opt-in). Console: acontecimentosDiagnosticoV375(), acontecimentosIniciarV375('hub') (força o aviso em 1 s, para teste). Não edita motor do Santuário. */
(function(){
  'use strict';
  if(window.ACONTECIMENTOS_V375) return;
  const CFG = Object.freeze({ espera1:120, espera:300, aviso:10, duracao:60, maxCristais:8, intervalo:7, queda:1.6, altQueda:11, margemBorda:3, rEvitar:2.2, minEntre:3.5, tentativas:30, altNo:0.7, maxContagem:100000 });
  const REG = Object.create(null), VIVO = Object.create(null), EST = Object.create(null); let rafId = 0, tPrev = 0, semente = 0;
  function busca(b){ return typeof b === 'string' ? b : (typeof location !== 'undefined' ? location.search : ''); }
  function killGlobal(b){ return /[?&]acontecimentosV375=off(?:&|$)/.test(busca(b)); }
  function killMundo(id, b){ return new RegExp('[?&]acontecimentosV375=off:' + id + '(?:&|$)').test(busca(b)); }
  function habilitado(d, b){ if(killGlobal(b) || killMundo(d.id, b)) return false; return d.padraoLigado !== false || new RegExp('[?&]acontecimentosV375=on:' + d.id + '(?:&|$)').test(busca(b)); }
  /* ---- núcleo puro ---- */
  function cont(v){ const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, CFG.maxContagem) : 0; }
  function sanear(raw){ const o = { v:1, chuvas:0, cristais:0 }; if(!raw || typeof raw !== 'object') return o; o.chuvas = cont(raw.chuvas); o.cristais = cont(raw.cristais); return o; }
  function novo(C){ C = C || CFG; return { fase:'espera', t:C.espera1, prox:0, gerados:0 }; }
  function pausar(s, C){ C = C || CFG; if(s.fase !== 'espera'){ s.fase = 'espera'; s.t = C.espera; s.prox = 0; s.gerados = 0; } return s; }
  function forcar(s){ if(s.fase !== 'espera') return false; s.t = Math.min(s.t, 1); return true; }
  /* avança o relógio; dt limitado a [0,1] s. Retorna { ev:[…'aviso'|'inicio'|'fim'], gerar:n } */
  function avancar(s, dt, C){ C = C || CFG; const ev = []; let gerar = 0; dt = Math.min(Math.max(Number(dt) || 0, 0), 1); s.t -= dt;
    if(s.fase === 'espera' && s.t <= 0){ s.fase = 'aviso'; s.t = C.aviso + s.t; ev.push('aviso'); }
    if(s.fase === 'aviso' && s.t <= 0){ s.fase = 'ativo'; s.t = C.duracao + s.t; s.prox = 0; s.gerados = 0; ev.push('inicio'); }
    if(s.fase === 'ativo'){ if(s.t <= 0 && ev.indexOf('inicio') < 0){ s.fase = 'espera'; s.t = C.espera; s.prox = 0; s.gerados = 0; ev.push('fim'); }
      else { s.prox -= dt; while(s.prox <= 0 && s.gerados + gerar < C.maxCristais){ gerar++; s.prox += C.intervalo; } s.gerados += gerar; } }
    return { ev:ev, gerar:gerar }; }
  function prng(seed){ let a = (seed >>> 0) || 1; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pisoOk(piso, x, z){ let h = null; try{ h = piso(x, z); }catch(_){ h = null; } return (h !== null && h !== undefined && Number.isFinite(h)) ? h : null; }
  /* até n pontos livres: dentro do disco (raio − margem), com piso sob o ponto e em volta (r 0,8), fora dos círculos de 'evitar' [{x,z,r}] */
  function planejar(o, n, evitar, piso, rnd, C){ C = C || CFG; const out = []; if(!o || !(o.raio > C.margemBorda) || typeof piso !== 'function' || typeof rnd !== 'function') return out; const rmax = o.raio - C.margemBorda, ev = Array.isArray(evitar) ? evitar : [];
    for(let tent = 0; out.length < n && tent < C.tentativas * Math.max(1, n); tent++){ const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * rmax, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r, h = pisoOk(piso, x, z); if(h === null) continue;
      let ok = true; for(let k = 0; k < 4 && ok; k++){ const t = k * Math.PI / 2; if(pisoOk(piso, x + Math.cos(t) * 0.8, z + Math.sin(t) * 0.8) === null) ok = false; } if(!ok) continue;
      for(let i = 0; i < ev.length && ok; i++){ const e = ev[i]; if(e && Number.isFinite(e.x) && Number.isFinite(e.z) && Math.hypot(x - e.x, z - e.z) < (Number(e.r) || 0) + C.rEvitar) ok = false; } if(!ok) continue;
      for(let i = 0; i < out.length && ok; i++) if(Math.hypot(x - out[i].x, z - out[i].z) < C.minEntre) ok = false; if(!ok) continue;
      out.push({ x:x, z:z, y:h }); }
    return out; }
  /* ---- jogo ---- */
  function ler(){ try{ return sanear(estadoJogador && estadoJogador.acontecimentosV375); }catch(_){ return sanear(null); } }
  function gravar(d){ try{ estadoJogador.acontecimentosV375 = d; salvarEstado(); return true; }catch(_){ return false; } }
  function toast(t){ try{ mostrarToast(t); }catch(_){} }
  function estDe(id){ return EST[id] || (EST[id] = novo()); }
  function construir(def){ const cena = def.cena(); if(!cena) return null; const grp = new THREE.Group(); grp.name = 'acontecimentos-' + def.id; const geo = new THREE.OctahedronGeometry(0.4), mat = new THREE.MeshLambertMaterial({ color:0xffd166, emissive:0xffa000, emissiveIntensity:0.55 }); cena.add(grp); return { id:def.id, cena:cena, grp:grp, geo:geo, mat:mat, nos:[], descartado:false }; }
  function limparNos(W){ if(!W) return; W.nos.forEach(function(n){ try{ W.grp.remove(n.m); }catch(_){} }); W.nos.length = 0; }
  function descartar(W){ if(!W || W.descartado) return; W.descartado = true; limparNos(W); try{ W.cena.remove(W.grp); }catch(_){} try{ W.geo.dispose(); }catch(_){} try{ W.mat.dispose(); }catch(_){} }
  function gerarNo(def, W){ let ev = []; try{ ev = def.evitar() || []; }catch(_){ ev = []; } ev = ev.concat(W.nos.map(function(n){ return { x:n.x, z:n.z, r:0 }; })); const o = def.area(); if(!semente) semente = (Date.now() ^ 0x5bd1e995) >>> 0; semente = (semente + 0x9E3779B9) >>> 0; const p = planejar(o, 1, ev, def.piso, prng(semente), CFG); if(!p.length) return false;
    const q = p[0], m = new THREE.Mesh(W.geo, W.mat); m.userData.ignorarLinhaVisaoV375 = true; m.position.set(q.x, q.y + CFG.altNo + CFG.altQueda, q.z); W.grp.add(m); W.nos.push({ x:q.x, y:q.y + CFG.altNo, z:q.z, t:0, m:m, pousou:false }); return true; }
  function coletar(W, no){ const R = window.RECURSOS_V375; if(!R || !R.receber) return ''; if(W.descartado || W.nos.indexOf(no) < 0) return 'Já coletado.'; const r = R.receber({ cristal:1 }); if(!r || !r.ok) return '🎒 Cristal de Luz: mochila cheia.';
    W.nos.splice(W.nos.indexOf(no), 1); try{ W.grp.remove(no.m); }catch(_){} const d = ler(); d.cristais = cont(d.cristais + 1); gravar(d); return '💎 +1 Cristal de Luz (chuva)'; }
  function alvosDe(id){ return function(){ const W = VIVO[id]; if(!W || W.descartado) return []; const o = []; W.nos.forEach(function(no, i){ if(!no.pousou) return; o.push({ id:id + ':chuva:' + i, tipo:'recurso', x:no.x, y:no.y, z:no.z, raio:0.5, rotulo:'Cristal da Chuva', usar:function(){ return coletar(W, no); } }); }); return o; }; }
  function animar(W, dt){ for(let i = 0; i < W.nos.length; i++){ const n = W.nos[i]; n.t += dt; const k = Math.min(1, n.t / CFG.queda), e = 1 - Math.pow(1 - k, 3); if(k >= 1) n.pousou = true; n.m.position.y = n.y + CFG.altQueda * (1 - e) + (n.pousou ? 0.12 * Math.sin(n.t * 2) : 0); n.m.rotation.y += dt * 1.5; } }
  function passo(def, W, dt){ const s = estDe(def.id), r = avancar(s, dt, CFG);
    r.ev.forEach(function(e){ if(e === 'aviso') toast('🌠 Chuva de Cristais em ' + CFG.aviso + ' s — prepare a Ferramenta de Alcance (R)!'); else if(e === 'inicio'){ toast('🌠 Chuva de Cristais! Mire os cristais dourados e aperte R (' + CFG.duracao + ' s).'); const d = ler(); d.chuvas = cont(d.chuvas + 1); gravar(d); } else if(e === 'fim'){ limparNos(W); toast('🌠 A chuva de cristais passou.'); } });
    for(let i = 0; i < r.gerar; i++) gerarNo(def, W); if(W.nos.length) animar(W, Math.min(Math.max(dt, 0), 1)); }
  function ciclo(t){ rafId = requestAnimationFrame(ciclo); if(document.hidden){ tPrev = t; return; } const dt = Math.min(Math.max((t - tPrev) / 1000, 0), 1); tPrev = t; const F = window.FERRAMENTA_ALCANCE_V375;
    for(const id in REG){ const def = REG[id]; let lig = false; try{ lig = habilitado(def) && F.ativoDe(id); }catch(_){ lig = false; } const W = VIVO[id];
      try{ if(lig && !W) VIVO[id] = construir(def) || { id:id, descartado:true, nos:[] }; else if(!lig && W){ descartar(W); delete VIVO[id]; pausar(estDe(id)); } else if(lig && W && !W.descartado) passo(def, W, dt); }catch(_){ if(W) descartar(W); VIVO[id] = { id:id, descartado:true, nos:[] }; pausar(estDe(id)); } } }
  function registrar(def){ if(!def || !def.id || !reIdOk(def.id) || typeof def.cena !== 'function' || typeof def.area !== 'function' || typeof def.piso !== 'function' || typeof def.evitar !== 'function') return false; const F = window.FERRAMENTA_ALCANCE_V375; if(!F || !F.adicionarAlvos || !F.adicionarAlvos(def.id, alvosDe(def.id))) return false; REG[def.id] = def; estDe(def.id);
    if(!rafId && typeof requestAnimationFrame === 'function'){ tPrev = (typeof performance !== 'undefined' ? performance.now() : 0); rafId = requestAnimationFrame(ciclo); } return true; }
  function reIdOk(id){ return /^[a-z0-9_-]{1,32}$/.test(String(id)); }
  function iniciar(id){ id = id || 'hub'; const W = VIVO[id]; if(!REG[id] || !W || W.descartado) return false; return forcar(estDe(id)); }
  function diagnostico(){ const o = {}; for(const id in REG){ const W = VIVO[id], s = estDe(id); o[id] = { habilitado:habilitado(REG[id]), ligado:!!W && !W.descartado, fase:s.fase, restante:+s.t.toFixed(1), gerados:s.gerados, cristais:W ? W.nos.length : 0, pousados:W ? W.nos.filter(function(n){ return n.pousou; }).length : 0 }; } return { kill:killGlobal(), estatisticas:ler(), cfg:CFG, mundos:o }; }
  window.ACONTECIMENTOS_V375 = Object.freeze({ registrar:registrar, iniciar:iniciar, diagnostico:diagnostico, _sanear:sanear, _novo:novo, _avancar:avancar, _pausar:pausar, _forcar:forcar, _planejar:planejar, _prng:prng, _construir:construir, _descartar:descartar, _limpar:limparNos, _coletar:coletar, _alvos:alvosDe, _gerarNo:gerarNo, _animar:animar, _kill:killGlobal, _killMundo:killMundo, _habilitado:habilitado, _cfg:CFG, _vivo:VIVO, _est:EST });
  window.acontecimentosDiagnosticoV375 = diagnostico; window.acontecimentosIniciarV375 = iniciar;
  window.testarAcontecimentosV375 = function(){ const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, N = window.ACONTECIMENTOS_V375, C = N._cfg;
    const lx = N._sanear({ chuvas:3.9, cristais:'x', extra:1 }), z = N._sanear('abc'); t('sanear: inteiros ≥0, lixo ⇒ 0, teto 100000, só os 2 campos', lx.chuvas === 3 && lx.cristais === 0 && !('extra' in lx) && z.v === 1 && z.chuvas === 0 && N._sanear(null).v === 1 && N._sanear({ chuvas:1e12 }).chuvas === 100000 && N._sanear({ chuvas:-4 }).chuvas === 0);
    let s = N._novo(), ev = [], gerou = 0, tt = 0; const seq = [];
    for(let i = 0; i < 2000 && seq.indexOf('fim') < 0; i++){ const r = N._avancar(s, 0.5, C); tt += 0.5; r.ev.forEach(function(e){ seq.push(e); if(e === 'aviso') ev.aviso = tt; if(e === 'inicio') ev.inicio = tt; if(e === 'fim') ev.fim = tt; }); gerou += r.gerar; }
    t('ciclo: espera 120 s → aviso → +10 s início → +60 s fim; ordem aviso, inicio, fim', seq.join() === 'aviso,inicio,fim' && Math.abs(ev.aviso - 120) <= 0.5 && Math.abs(ev.inicio - ev.aviso - 10) <= 0.5 && Math.abs(ev.fim - ev.inicio - 60) <= 0.5);
    t('geração: exatamente 8 cristais por chuva (teto), o 1º já no início', gerou === 8 && s.fase === 'espera');
    t('após o fim: nova espera de 300 s (não 120)', s.fase === 'espera' && Math.abs(s.t - 300) <= 0.5);
    s = N._novo(); N._avancar(s, 1, C); const t0 = s.t; N._avancar(s, 1e9, C); t('dt: limitado a 1 s (aba escondida/pico não pula fase); NaN/negativo ⇒ 0', Math.abs((t0 - s.t) - 1) < 1e-9 && (function(){ const a = N._novo(), b = a.t; N._avancar(a, NaN, C); N._avancar(a, -5, C); return a.t === b; })());
    s = N._novo(); N._forcar(s); let r = N._avancar(s, 1, C); t('forçar: encurta a espera para 1 s (com toast de aviso de 10 s antes da chuva); só funciona em espera', r.ev.join() === 'aviso' && s.fase === 'aviso' && N._forcar(s) === false && (function(){ const a = N._novo(); a.t = 0.4; N._forcar(a); return a.t === 0.4; })());
    s = N._novo(); s.t = 77; N._pausar(s, C); const keep = s.t; s.fase = 'ativo'; s.t = 30; s.gerados = 4; N._pausar(s, C); t('pausar: em espera mantém o relógio; em aviso/ativo reinicia a espera cheia (sem atalho)', keep === 77 && s.fase === 'espera' && s.t === 300 && s.gerados === 0);
    const O = { x:0, z:0, y:10, raio:20 }, livre = function(){ return 10; }, rnd = N._prng(7), pts = N._planejar(O, 8, [{ x:0, z:0, r:3 }], livre, rnd, C);
    t('planejar: 8 pontos dentro do disco (raio−margem), fora do círculo evitado, ≥3,5 u entre si', pts.length === 8 && pts.every(function(p){ return Math.hypot(p.x, p.z) <= O.raio - C.margemBorda + 1e-9 && Math.hypot(p.x, p.z) >= 3 + C.rEvitar && p.y === 10; }) && pts.every(function(p, i){ return pts.every(function(q, j){ return i === j || Math.hypot(p.x - q.x, p.z - q.z) >= C.minEntre; }); }));
    t('planejar: determinístico com a mesma semente; sementes diferentes ⇒ resultado diferente', JSON.stringify(N._planejar(O, 3, [], livre, N._prng(7), C)) === JSON.stringify(N._planejar(O, 3, [], livre, N._prng(7), C)) && JSON.stringify(N._planejar(O, 3, [], livre, N._prng(7), C)) !== JSON.stringify(N._planejar(O, 3, [], livre, N._prng(8), C)));
    const meio = N._planejar(O, 6, [], function(x){ return x > 0 ? 10 : null; }, N._prng(3), C); t('planejar: só onde há piso (e piso em volta); piso com erro/tudo vazio/área inválida ⇒ []', meio.length > 0 && meio.every(function(p){ return p.x > 0.8; }) && N._planejar(O, 3, [], function(){ throw new Error('x'); }, N._prng(1), C).length === 0 && N._planejar(O, 3, [], function(){ return null; }, N._prng(1), C).length === 0 && N._planejar({ x:0, z:0, y:0, raio:2 }, 3, [], livre, N._prng(1), C).length === 0 && N._planejar(null, 3, [], livre, N._prng(1), C).length === 0);
    t('planejar: tudo ocupado por \"evitar\" ⇒ [] (sem erro, sem laço infinito)', N._planejar(O, 3, [{ x:0, z:0, r:100 }], livre, N._prng(1), C).length === 0 && N._planejar(O, 3, [null, { x:NaN, z:0, r:5 }, 7], livre, N._prng(1), C).length === 3);
    t('kill-switch global/por mundo/opt-in', N._kill('?acontecimentosV375=off') && !N._kill('') && N._killMundo('hub', '?acontecimentosV375=off:hub') && !N._killMundo('caverna', '?acontecimentosV375=off:hub') && !N._habilitado({ id:'c', padraoLigado:false }, '') && N._habilitado({ id:'c', padraoLigado:false }, '?acontecimentosV375=on:c') && !N._habilitado({ id:'hub' }, '?acontecimentosV375=off'));
    if(typeof THREE !== 'undefined'){ const cena = new THREE.Group(), W = N._construir({ id:'teste', cena:function(){ return cena; } }); t('construir: grupo \"acontecimentos-teste\" vazio na cena', W && cena.children.length === 1 && W.grp.name === 'acontecimentos-teste' && W.nos.length === 0);
      const def = { id:'teste', area:function(){ return O; }, piso:livre, evitar:function(){ return []; } }; N._gerarNo(def, W); N._gerarNo(def, W); t('gerarNo: cria cristais sem colisão que ignoram linha de visão, começam no alto e ainda não pousados', W.nos.length === 2 && W.grp.children.length === 2 && W.nos.every(function(n){ return n.m.userData.ignorarLinhaVisaoV375 === true && n.pousou === false && n.m.position.y > n.y + C.altQueda - 0.01; }));
      N._animar(W, C.queda + 0.1); t('animar: após o tempo de queda os cristais pousam na altura-alvo (±0,12 de flutuação)', W.nos.every(function(n){ return n.pousou && Math.abs(n.m.position.y - n.y) <= 0.13; }));
      N._limpar(W); t('limpar: remove todos os cristais do grupo (fim do evento)', W.nos.length === 0 && W.grp.children.length === 0 && cena.children.length === 1);
      N._descartar(W); t('descartar: remove o grupo da cena, idempotente', W.descartado && cena.children.length === 0 && (N._descartar(W), true)); }
    const f = R.filter(function(x){ return !x.ok; }); return { ok:f.length === 0, total:R.length, falhas:f.map(function(x){ return x.n; }), detalhe:R }; };
  /* Registro padrão (Regra G): Hub (ligado), ilha central. Cavernas/Refúgio/Arena/Submersos/Interiores: NÃO cobertos (pendência). */
  if(window.FERRAMENTA_ALCANCE_V375 && typeof ILHAS_FLUTUANTES !== 'undefined'){
    const ilha = function(){ return ILHAS_FLUTUANTES.find(function(i){ return i.id === 'central'; }); };
    registrar({ id:'hub', cena:function(){ return cena; }, area:function(){ const il = ilha(); return il ? { x:il.centro.x, z:il.centro.z, y:il.altura, raio:il.raio } : null; }, piso:function(x, z){ return typeof obterAlturaIlhaFlutuante === 'function' ? obterAlturaIlhaFlutuante(x, z) : null; },
      evitar:function(){ const il = ilha(), o = []; if(!il) return o; const c = il.centro; o.push({ x:c.x, z:c.z, r:3 });
        try{ const Rr = window.RECURSOS_V375, Wr = Rr && Rr._vivo ? Rr._vivo.hub : null; if(Wr && Wr.nos) Wr.nos.forEach(function(n){ o.push({ x:n.x, z:n.z, r:1.2 }); }); }catch(_){}
        try{ const K = window.CONSTRUCAO_V375, dg = K ? K.diagnostico() : null, ps = dg && dg.mundos && dg.mundos.hub ? dg.mundos.hub.pads : []; (ps || []).forEach(function(p){ o.push({ x:p.x, z:p.z, r:2.2 }); }); }catch(_){}
        try{ const P = window.PLATAFORMAS_V375, Wp = P && P._vivo ? P._vivo.hub : null; if(Wp && Wp.curso){ const a = Wp.curso.ang * Math.PI / 180; [0.4, 0.6, 0.8, 1].forEach(function(f){ o.push({ x:c.x + Math.cos(a) * il.raio * f, z:c.z + Math.sin(a) * il.raio * f, r:2.5 }); }); } }catch(_){}
        return o; } });
  }
})();
