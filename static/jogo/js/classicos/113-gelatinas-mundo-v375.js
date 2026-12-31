
/* [GEL-MUNDO.1] GELATINAS_MUNDO_V375 — Gelatinas pisáveis espalhadas pelo Hub (calçadas, campos e voadoras com asinhas).
   Reaproveita o jeito das Gelatinas dos percursos (pular em cima derrota; golpes/flechas também; contato machuca 1 HP) e dá BÔNUS ao serem derrotadas:
   asinhas (voo temporário pela Asinha Mágica), arma aleatória, cristal/fibra, cura e XP.
   Aditivo: usa window.__HUB_PONTE_GEL (módulo principal) + window.__HUB_PONTE_V375. Só roda no Hub, fora de casa/caverna, só perto do avatar (<= 80 u).
   Kill-switches: ?gelatinasMundo=off (tudo) · ?gelCalcada=off · ?gelCampo=off · ?gelAr=off. */
(function(){
  'use strict';
  if(window.GELATINAS_MUNDO_V375) return;
  var Q = (typeof location !== 'undefined' && location.search) || '';
  var OFF = /[?&]gelatinasMundo=off(?:&|$)/.test(Q);
  var OFF_CAL = /[?&]gelCalcada=off(?:&|$)/.test(Q), OFF_CAM = /[?&]gelCampo=off(?:&|$)/.test(Q), OFF_AR = /[?&]gelAr=off(?:&|$)/.test(Q);
  var VERSAO = 'gelMundo.1';
  var T = window.THREE || null;
  /* origens atuais dos 5 percursos de plataforma (as Gelatinas do mundo não nascem em cima deles) */
  var ORIGENS_PERCURSOS = [{ x:6, z:60 }, { x:-32, z:-75 }, { x:58, z:-53 }, { x:-58, z:66 }, { x:-88, z:7 }];
  var N_CAL_POR_RUA = 3, N_CAMPO = 28, N_AR = 16;
  var RAIO_VISAO = 80, RAIO_VISAO2 = RAIO_VISAO * RAIO_VISAO, LARG_RUA = 2.4, OFFSET_CALCADA = LARG_RUA / 2 + 0.65;
  var DIST_PRACA = 30, DIST_CASA = 25, RAIO_RESPAWN_LONGE = 45;
  var E = { montado:false, lista:[], kills:0, bonus:{}, danoCd:0, prevY:undefined, erro:null, tentativas:0, t:0, atqT:undefined, atqJanela:0, atq:null, atqId:0, desligado:OFF, ultimo:null };
  var geo = null, mat = null, pts = null, pPos = null, pCol = null, pVel = null, pVida = null, proxima = 0, vivas = 0, NP = 30;
  function G(){ return window.__HUB_PONTE_GEL || null; }
  function P(){ return window.__HUB_PONTE_V375 || null; }
  function rng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function toast(t){ try{ window.mostrarToast(t); }catch(_){} }
  function som(f0, f1, d, v, tp){ var p = P(); if(p && p.tom) try{ p.tom(f0, f1, d, v, tp); }catch(_){} }
  /* ---------- visual ---------- */
  function mats(){
    if(geo || !T) return;
    geo = { corpo:new T.SphereGeometry(0.55, 12, 10), olho:new T.SphereGeometry(0.17, 8, 6), pupila:new T.SphereGeometry(0.08, 6, 5), asa:new T.BoxGeometry(0.9, 0.04, 0.45) };
    mat = { chao:new T.MeshLambertMaterial({ color:0xe85d75, emissive:0x8a1c2e, emissiveIntensity:0.25 }), calcada:new T.MeshLambertMaterial({ color:0xf2a65a, emissive:0x8a4a1c, emissiveIntensity:0.25 }),
      campo:new T.MeshLambertMaterial({ color:0x7bd88f, emissive:0x1c6a35, emissiveIntensity:0.25 }), ar:new T.MeshLambertMaterial({ color:0x8fd3ff, emissive:0x1c4f8a, emissiveIntensity:0.3 }),
      olho:new T.MeshBasicMaterial({ color:0xffffff }), pupila:new T.MeshBasicMaterial({ color:0x202020 }), asa:new T.MeshLambertMaterial({ color:0xffffff, emissive:0xbbbbff, emissiveIntensity:0.35, transparent:true, opacity:0.9 }) };
  }
  function criarVisual(k){
    mats(); var g = new T.Group(); g.name = 'gelMundo_' + k;
    var cp = new T.Mesh(geo.corpo, mat[k]); cp.scale.set(1, 0.85, 1); cp.position.y = 0.47; g.add(cp);
    [-0.2, 0.2].forEach(function(ox){ var o1 = new T.Mesh(geo.olho, mat.olho); o1.position.set(ox, 0.6, 0.45); g.add(o1); var o2 = new T.Mesh(geo.pupila, mat.pupila); o2.position.set(ox, 0.6, 0.58); g.add(o2); });
    var asas = null;
    if(k === 'ar'){ asas = []; [-1, 1].forEach(function(s){ var p = new T.Group(); p.position.set(s * 0.5, 0.75, -0.05); var a = new T.Mesh(geo.asa, mat.asa); a.position.x = s * 0.45; p.add(a); g.add(p); asas.push(p); }); }
    g.visible = false; return { g:g, corpo:cp, asas:asas };
  }
  /* ---------- partículas (pool único de 30) ---------- */
  function criarPool(){
    if(pts || !T || !window.cena) return;
    pPos = new Float32Array(NP * 3); pCol = new Float32Array(NP * 3); pVel = new Float32Array(NP * 3); pVida = new Float32Array(NP);
    for(var i = 0; i < NP; i++) pPos[i * 3 + 1] = -999;
    var gm = new T.BufferGeometry(); gm.setAttribute('position', new T.BufferAttribute(pPos, 3)); gm.setAttribute('color', new T.BufferAttribute(pCol, 3));
    pts = new T.Points(gm, new T.PointsMaterial({ size:0.45, vertexColors:true, transparent:true, opacity:0.95, depthWrite:false })); pts.frustumCulled = false; pts.name = 'gelMundo_fx'; window.cena.add(pts);
  }
  function emitir(x, y, z, cor, n){
    if(!pts || (typeof document !== 'undefined' && document.hidden)) return; var c = new T.Color(cor);
    for(var k = 0; k < n; k++){ var i = proxima; proxima = (proxima + 1) % NP; var a = Math.random() * 6.2832, s = 1.5 + Math.random() * 3;
      pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pVel[i * 3] = Math.cos(a) * s; pVel[i * 3 + 1] = 3 + Math.random() * 4; pVel[i * 3 + 2] = Math.sin(a) * s;
      pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b; pVida[i] = 0.7 + Math.random() * 0.4; }
    vivas = NP; pts.geometry.attributes.color.needsUpdate = true;
  }
  function animarPool(dt){
    if(!pts || !vivas) return; var alguma = false;
    for(var i = 0; i < NP; i++){ if(pVida[i] <= 0) continue; pVida[i] -= dt; if(pVida[i] <= 0){ pPos[i * 3 + 1] = -999; continue; } alguma = true;
      pVel[i * 3 + 1] -= 9 * dt; pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt; }
    pts.geometry.attributes.position.needsUpdate = true; if(!alguma) vivas = 0;
  }
  /* ---------- montagem (determinística: mesma semente = mesmos pontos) ---------- */
  function longeDeTudo(x, z, casas, dPraca, dCasa, dPerc){
    if(Math.hypot(x, z) < dPraca) return false;
    for(var i = 0; i < casas.length; i++) if(Math.hypot(x - casas[i].x, z - casas[i].z) < dCasa) return false;
    for(var j = 0; j < ORIGENS_PERCURSOS.length; j++){ var o = ORIGENS_PERCURSOS[j]; if(x > o.x - 20 && x < o.x + 36 && z > o.z - 20 && z < o.z + 40) return false; }
    return true;
  }
  function novo(k, cx, cz, extra){
    var v = criarVisual(k), e = { k:k, cx:cx, cz:cz, ux:0, uz:1, amp:3, ang:Math.random() * 6.283, vel:1.0, g:v.g, corpo:v.corpo, asas:v.asas, vivo:true, morte:0, volta:0, hp:(k === 'ar' ? 2 : 1), rec:0, flash:0, atqId:-1, x:cx, y:0, z:cz, perto:false, alt:5 };
    if(extra) for(var q in extra) e[q] = extra[q];
    window.cena.add(e.g); E.lista.push(e); return e;
  }
  function montar(){
    if(!T) T = window.THREE || null; var g = G(), p = P(); if(!g || !p || !T || !window.cena || OFF) return false;
    try{
      criarPool(); var R = rng(375), casas = g.casas(), fixas = g.fixas();
      if(!OFF_CAL){
        fixas.forEach(function(h){
          var L = Math.hypot(h.x, h.z); if(L < 80) return; var ux = h.x / L, uz = h.z / L, nx = -uz, nz = ux, lado = 1;
          for(var i = 0; i < N_CAL_POR_RUA; i++){ var t = L * (0.28 + 0.4 * ((i + R() * 0.6) / N_CAL_POR_RUA)); if(t < DIST_PRACA + 8 || t > L - DIST_CASA - 8) continue;
            var cx = ux * t + nx * OFFSET_CALCADA * lado, cz = uz * t + nz * OFFSET_CALCADA * lado; lado = -lado;
            if(!longeDeTudo(cx, cz, [], 0, 0)) continue;
            novo('calcada', cx, cz, { ux:ux, uz:uz, amp:3.5, vel:0.9 + R() * 0.4 }); }
        });
      }
      function ponto(dCasa, tentativas){
        for(var n = 0; n < tentativas; n++){ var a = R() * 6.283, r = 45 + R() * 150, x = Math.cos(a) * r, z = Math.sin(a) * r;
          if(!longeDeTudo(x, z, casas, DIST_PRACA + 15, dCasa)) continue; if(g.agua(x, z)) continue;
          var h0 = p.terreno(x, z), h1 = p.terreno(x + 3, z), h2 = p.terreno(x, z + 3); if(Math.abs(h1 - h0) > 1.6 || Math.abs(h2 - h0) > 1.6) continue; return { x:x, z:z }; }
        return null;
      }
      if(!OFF_CAM){ for(var i = 0; i < N_CAMPO; i++){ var s = ponto(DIST_CASA + 10, 60); if(s) novo('campo', s.x, s.z, { amp:2.5, vel:0.8 + R() * 0.5 }); } }
      if(!OFF_AR){ for(var j = 0; j < N_AR; j++){ var s2 = ponto(DIST_CASA, 60); if(s2) novo('ar', s2.x, s2.z, { amp:3.5, vel:0.7 + R() * 0.4, alt:4.5 + R() * 1.5 }); } }
      E.montado = true; return true;
    }catch(err){ E.erro = String(err && err.message || err); E.tentativas = 9999; return false; }
  }
  /* ---------- bônus ---------- */
  function contar(k){ E.bonus[k] = (E.bonus[k] || 0) + 1; }
  function recursos(){ var r = Math.random() < 0.6 ? { cristal:1 } : { fibra:1 }; try{ var x = window.RECURSOS_V375 && window.RECURSOS_V375.receber(r); if(x && x.ok){ contar('recurso'); toast('✨ Gelatina soltou ' + (r.cristal ? '+1 Cristal' : '+1 Fibra') + '!'); return true; } }catch(_){} return false; }
  function bAsinha(){ var g = G(); var r = g && g.asinha(); if(r === 'voo'){ contar('asinha'); toast('🪽 Gelatina soltou asinhas! Voe por alguns segundos — segure pular para subir.'); return true; } if(r === 'item'){ contar('asinha'); toast('🪽 Gelatina soltou uma Asinha Mágica! Está na sua mochila.'); return true; } return false; }
  function bArma(){ var g = G(); var n = g && g.armaAleatoria(); if(n){ contar('arma'); toast('🗡️ Gelatina soltou uma arma: ' + n + '!'); return true; } return false; }
  function bVida(){ var g = G(); if(g && g.curar(4)){ contar('vida'); toast('💚 Gelatina soltou uma cura! +4 HP'); return true; } return false; }
  function bXp(){ var p = P(); try{ if(p && p.xp(5, 'Gelatina')){ contar('xp'); toast('⭐ Gelatina deu +5 XP!'); return true; } }catch(_){} return false; }
  function premio(e, forcar){
    var ordem;
    if(forcar) ordem = [forcar];
    else if(e.k === 'ar'){ ordem = ['asinha']; if(Math.random() < 0.25) ordem.push('arma'); }
    else { var r = Math.random(); ordem = [r < 0.35 ? 'recurso' : r < 0.60 ? 'vida' : r < 0.75 ? 'arma' : r < 0.90 ? 'asinha' : 'xp']; }
    var ok = false, F = { asinha:bAsinha, arma:bArma, recurso:recursos, vida:bVida, xp:bXp };
    ordem.forEach(function(k){ if(F[k] && F[k]()) ok = true; });
    if(!ok && !forcar){ ok = recursos() || bXp(); }
    E.ultimo = { k:e.k, ordem:ordem, ok:ok }; return ok;
  }
  /* ---------- laço ---------- */
  function derrotar(e, x, y, z){
    e.vivo = false; e.morte = 0.3; e.volta = 100 + Math.random() * 60; E.kills++;
    som(520, 180, 0.18, 0.2, 'square'); emitir(x, y + 0.5, z, e.k === 'ar' ? 0x8fd3ff : 0xe85d75, 12); premio(e);
  }
  function passo(dt){
    var g = G(), p = P(), av = window.grupoAvatar; if(!g || !p || !av || OFF) return;
    if(!E.montado){ if(E.tentativas >= 9999) return; E.tentativas++; if(E.tentativas % 20 !== 1) return; var ok = false; try{ ok = p.noHub() && !g.ocupado(); }catch(_){} if(!ok) return; if(!montar()) return; }
    var noHub = false, ocupado = true; try{ noHub = p.noHub(); ocupado = g.ocupado(); }catch(_){}
    E.t += dt; animarPool(dt);
    if(!E.ccT || E.t - E.ccT > 3){ /* casas surgem aos poucos (chunks): revalida todas as Gelatinas contra as casas atuais */
      E.ccT = E.t; var cs = []; try{ cs = g.casas(); }catch(_){}
      E.lista.forEach(function(e2){ if(!e2.vivo && e2.volta > 1e11) return; for(var q = 0; q < cs.length; q++){ if(Math.hypot(e2.cx - cs[q].x, e2.cz - cs[q].z) < DIST_CASA){ e2.vivo = false; e2.morte = 0; e2.volta = 1e12; e2.g.visible = false; break; } } });
    }
    if(!noHub || ocupado){ limparTiros(); E.lista.forEach(function(e){ if(e.g.visible) e.g.visible = false; e.perto = false; }); E.prevY = av.position.y; return; }
    var caindo = (E.prevY !== undefined) && (E.prevY - av.position.y > 0.01); E.prevY = av.position.y;
    if(typeof p.ataque === 'function'){ var a0 = null; try{ a0 = p.ataque(); }catch(_){} if(a0){ if(E.atqT === undefined) E.atqT = a0.t; else if(a0.t !== E.atqT){ E.atqT = a0.t; E.atq = a0; E.atqJanela = 0.35; E.atqId++; alertar(av.position.x, av.position.z); } } }
    var atq = null; if(E.atqJanela > 0){ E.atqJanela -= dt; atq = E.atq; }
    if(E.danoCd > 0) E.danoCd -= dt;
    moverTiros(dt, p, av);
    var ax = av.position.x, az = av.position.z;
    for(var i = 0; i < E.lista.length; i++){ var e = E.lista[i];
      var dx0 = e.x - ax, dz0 = e.z - az, d2 = dx0 * dx0 + dz0 * dz0, perto = d2 <= RAIO_VISAO2;
      if(!e.vivo){
        if(e.morte > 0){ e.morte -= dt; var kk = Math.max(0, e.morte / 0.3); e.g.scale.set(1 + (1 - kk) * 0.6, Math.max(0.05, kk), 1 + (1 - kk) * 0.6); if(e.morte <= 0) e.g.visible = false; }
        else if(Math.sqrt(d2) > RAIO_RESPAWN_LONGE){ e.volta -= dt; if(e.volta <= 0){ e.x = e.cx; e.z = e.cz; e.modo = false; e.alerta = 0; e.bote = 0; e.pausa = 0; e.h = undefined; e.vivo = true; e.hp = (e.k === 'ar' ? 2 : 1); e.g.scale.set(1, 1, 1); e.g.visible = perto; } }
        continue;
      }
      if(e.perto !== perto){ e.perto = perto; e.g.visible = perto; } if(!perto) continue;
      e.ang += dt * e.vel / Math.max(0.5, e.amp) * (e.k === 'calcada' ? 1.6 : 1);
      var x, z, y, ter;
      if(e.k === 'calcada'){ var s = Math.sin(e.ang) * e.amp; x = e.cx + e.ux * s; z = e.cz + e.uz * s; e.g.rotation.y = Math.atan2(e.ux * Math.cos(e.ang), e.uz * Math.cos(e.ang)); }
      else { x = e.cx + Math.cos(e.ang) * e.amp; z = e.cz + Math.sin(e.ang) * e.amp; e.g.rotation.y = -e.ang; }
      ter = p.terreno(x, z);
      if(e.k === 'ar'){ y = ter + e.alt + Math.sin(E.t * 2 + i) * 0.5; if(e.asas){ var fl = Math.sin(E.t * 14 + i) * 0.6; e.asas[0].rotation.z = fl; e.asas[1].rotation.z = -fl; } }
      else y = ter + Math.abs(Math.sin(e.ang * 3)) * 0.12;
      var br = brava(e, x, z, dt, g, p, av, i); if(br){ x = br.x; y = br.y; z = br.z; }
      e.x = x; e.y = y; e.z = z; e.g.position.set(x, y, z);
      if(e.flash > 0) e.flash -= dt; if(e.rec > 0) e.rec -= dt;
      var dx = ax - x, dz = az - z, dist2 = dx * dx + dz * dz, golpe = false;
      if(atq && atq.alcance > 0 && e.atqId !== E.atqId){ var dist = Math.sqrt(dist2), ddy = y - av.position.y;
        if(dist <= atq.alcance + 1.0 && ddy > -1.5 && ddy < 2.2 && (dist < 0.9 || (-dx * atq.dx - dz * atq.dz) / dist >= 0.3)){ e.atqId = E.atqId; golpe = true; } }
      if(!golpe && e.rec <= 0 && typeof p.flecha === 'function'){ try{ if(p.flecha(x, y + 0.5, z, 1.2)) golpe = true; }catch(_){} }
      if(golpe){ alertar(e.x, e.z); e.hp -= 1; e.rec = 0.25; e.flash = 0.2; som(380, 240, 0.1, 0.18, 'square'); emitir(x, y + 0.5, z, 0xffc4cf, 6); e.g.scale.set(1.25, 0.75, 1.25);
        if(e.hp <= 0){ derrotar(e, x, y, z); continue; } }
      else if(e.g.scale.x !== 1 && e.rec <= 0 && !(e.bote > 0) && !e.aviso) e.g.scale.set(1, 1, 1);
      var raio = (e.k === 'ar' ? 1.2 : 0.9); if(dist2 > raio * raio) continue;
      var dy = av.position.y - y; if(dy < -0.3 || dy > 1.7) continue;
      if(caindo && dy >= 0.55){ derrotar(e, x, y, z); try{ if(p.impulso) p.impulso(16); }catch(_){} }
      else if(dy < 0.9 && E.danoCd <= 0){ E.danoCd = 1.4; try{ p.danoJogador(1, 'Gelatina'); }catch(_){} }
    }
  }
  /* [ajuste modular] Gelatinas bravas: reagem quando ameaçadas. ?gelatinasBravas=off desliga. */
  var MANSA = /[?&]gelatinasBravas=off(?:&|$)/.test(Q), TIROS = [], gTiro = null;
  function alertar(x, z){ if(MANSA) return; E.lista.forEach(function(o){ if(o.vivo && Math.hypot(o.x - x, o.z - z) < 12) o.alerta = 6; }); }
  function limparTiros(){ TIROS.forEach(function(t){ window.cena.remove(t.m); }); TIROS.length = 0; }
  function atirar(e, av){
    if(TIROS.length >= 6) return; if(!gTiro) gTiro = new T.SphereGeometry(0.24, 8, 6);
    var m = new T.Mesh(gTiro, mat.ar); m.name = 'gelTiro'; m.position.set(e.x, e.y + 0.4, e.z); window.cena.add(m);
    var dx = av.position.x - e.x, dy = av.position.y + 0.9 - (e.y + 0.4), dz = av.position.z - e.z, d = Math.hypot(dx, dy, dz) || 1;
    TIROS.push({ m:m, vx:dx / d * 9, vy:dy / d * 9, vz:dz / d * 9, vida:2.5 });
  }
  function moverTiros(dt, p, av){
    for(var i = TIROS.length - 1; i >= 0; i--){ var t = TIROS[i], q = t.m.position; q.x += t.vx * dt; q.y += t.vy * dt; q.z += t.vz * dt; t.vida -= dt;
      var acertou = Math.hypot(q.x - av.position.x, q.z - av.position.z) < 0.7 && Math.abs(q.y - av.position.y - 0.9) < 1.1;
      if(acertou && E.danoCd <= 0){ E.danoCd = 1.4; try{ p.danoJogador(1, 'Gelatina'); }catch(_){} }
      if(acertou || t.vida <= 0 || q.y < p.terreno(q.x, q.z)){ window.cena.remove(t.m); TIROS.splice(i, 1); } }
  }
  /* devolve a posição de quem está bravo ou voltando para casa; null = passeio normal */
  function brava(e, px, pz, dt, g, p, av, i){
    if(MANSA) return null;
    var ar = e.k === 'ar', ax = av.position.x, az = av.position.z, d = Math.hypot(ax - e.x, az - e.z);
    if(d < (ar ? 12 : 7)) e.alerta = Math.max(e.alerta || 0, 4);
    if(e.alerta > 0) e.alerta -= dt;
    var bravo = e.alerta > 0 && d < (ar ? 24 : 18) && Math.hypot(ax - e.cx, az - e.cz) < (ar ? 26 : 18) && Math.hypot(ax, az) >= DIST_PRACA;
    e.aviso = false;
    if(!bravo && !e.modo) return null;
    e.modo = true;
    var x = e.x, z = e.z, y, mx = bravo ? ax : px, mz = bravo ? az : pz, dx = mx - x, dz = mz - z, L = Math.hypot(dx, dz), andou = false;
    if(e.bote > 0){ /* 0,45 s encolhida (aviso) e 0,5 s de salto */
      e.bote -= dt;
      if(e.bote > 0.5) e.g.scale.set(1.3, 0.65, 1.3);
      else { var f = 1 - Math.max(0, e.bote) / 0.5; x = e.bx0 + (e.bx1 - e.bx0) * f; z = e.bz0 + (e.bz1 - e.bz0) * f; e.g.scale.set(0.85, 1.25, 0.85); }
      if(e.bote <= 0){ e.g.scale.set(1, 1, 1); e.pausa = 1.5; }
    }
    else if(e.pausa > 0) e.pausa -= dt;
    else if(!ar && bravo && L < 3.5){ e.bote = 0.95; e.bx0 = x; e.bz0 = z; e.bx1 = mx; e.bz1 = mz; }
    else if(L > 0.01 && !(ar && bravo && L < 6)){
      var v = Math.min(L, (ar ? 4 : 3.2) * dt), nx = x + dx / L * v, nz = z + dz / L * v;
      if(ar || !bravo || (!g.agua(nx, nz) && Math.hypot(nx - e.cx, nz - e.cz) < 14)){ x = nx; z = nz; andou = true; } }
    if(ar){
      var alvoAlt = bravo ? 2.6 : e.alt; if(e.h === undefined) e.h = e.alt; e.h += (alvoAlt - e.h) * Math.min(1, dt * 2);
      y = p.terreno(x, z) + e.h + Math.sin(E.t * 2 + i) * 0.4;
      if(bravo && d < 14){ if(e.tiro === undefined) e.tiro = 0.9; e.tiro -= dt;
        if(e.tiro < 0.45){ e.aviso = true; e.g.scale.set(1.25, 1.25, 1.25); }
        if(e.tiro <= 0){ e.tiro = 2.5; e.aviso = false; e.g.scale.set(1, 1, 1); atirar(e, av); } }
    } else y = p.terreno(x, z) + (e.bote > 0 && e.bote <= 0.5 ? Math.sin((1 - e.bote / 0.5) * Math.PI) * 0.9 : andou ? Math.abs(Math.sin(E.t * 9 + i)) * 0.18 : 0);
    if(L > 0.05) e.g.rotation.y = Math.atan2(dx, dz);
    if(!bravo && Math.hypot(px - x, pz - z) < 0.3 && (!ar || Math.abs(e.h - e.alt) < 0.3)){ e.modo = false; e.h = undefined; }
    return { x:x, y:y, z:z };
  }
  var ultimo = 0, rodando = false;
  function laco(t){
    requestAnimationFrame(laco);
    if(typeof document !== 'undefined' && document.hidden) return; var dt = Math.min(0.1, Math.max(0, (t - ultimo) / 1000)); ultimo = t; if(dt <= 0) return;
    try{ passo(dt); }catch(err){ E.erro = String(err && err.message || err); }
  }
  if(!OFF){ rodando = true; requestAnimationFrame(laco); }
  function contagem(){ var c = { calcada:0, campo:0, ar:0 }; E.lista.forEach(function(e){ c[e.k]++; }); return c; }
  window.GELATINAS_MUNDO_V375 = Object.freeze({
    versao:VERSAO, desligado:OFF,
    diagnostico:function(){ return { versao:VERSAO, desligado:OFF, montado:E.montado, total:E.lista.length, por:contagem(), kills:E.kills, bonus:Object.assign({}, E.bonus), erro:E.erro, ultimo:E.ultimo, rodando:rodando }; },
    lista:function(){ return E.lista.map(function(e){ return { k:e.k, x:e.x, y:e.y, z:e.z, cx:e.cx, cz:e.cz, vivo:e.vivo, visivel:e.g.visible }; }); },
    _passo:function(dt){ passo(dt); }, _montar:function(){ return E.montado || montar(); }, _premio:function(k, forcar){ return premio({ k:k }, forcar); },
    _entidade:function(i){ return E.lista[i]; }, _restante:function(){ return E.lista.filter(function(e){ return e.vivo; }).length; }
  });
  /* ---------- teste embutido ---------- */
  window.testarGelatinasMundoV375 = function(){
    var R = [], M = window.GELATINAS_MUNDO_V375, g = G(), p = P(), av = window.grupoAvatar;
    function t(n, ok, det){ R.push({ nome:n, ok:!!ok, det:det === undefined ? '' : String(det) }); }
    var salvo = {}; try{ for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); salvo[k] = localStorage.getItem(k); } }catch(_){}
    try{
      if(OFF){ t('kill-switch: módulo desligado e sem Gelatinas', M.desligado === true && E.lista.length === 0 && !E.montado, JSON.stringify(M.diagnostico())); return R; }
      t('montou', M._montar() === true && E.montado, E.erro);
      M._passo(4); var c = contagem(); t('calçadas >= 20', c.calcada >= 20, c.calcada); t('campos >= 20', c.campo >= 20, c.campo); t('voadoras >= 10', c.ar >= 10, c.ar);
      var casas = g.casas(), mp = 1e9, mc = 1e9; E.lista.filter(function(e){ return e.vivo || e.volta < 1e11; }).forEach(function(e){ mp = Math.min(mp, Math.hypot(e.cx, e.cz)); casas.forEach(function(h){ mc = Math.min(mc, Math.hypot(e.cx - h.x, e.cz - h.z)); }); });
      t('nenhuma a < 30 da praça', mp >= 30, mp.toFixed(1)); t('nenhuma a < 25 de casa', mc >= 25, mc.toFixed(1));
      var sobre = E.lista.some(function(e){ return ORIGENS_PERCURSOS.some(function(o){ return e.cx > o.x - 20 && e.cx < o.x + 36 && e.cz > o.z - 20 && e.cz < o.z + 40; }); });
      t('nenhuma sobre os percursos', !sobre);
      var pc = ORIGENS_PERCURSOS.every(function(o){ var b = { x0:o.x - 16, x1:o.x + 34, z0:o.z - 14, z1:o.z + 30 }; var dp = Math.hypot(Math.max(b.x0, 0, -b.x1), Math.max(b.z0, 0, -b.z1)); var dc = 1e9; g.fixas().forEach(function(h){ dc = Math.min(dc, Math.hypot(Math.max(b.x0 - h.x, 0, h.x - b.x1), Math.max(b.z0 - h.z, 0, h.z - b.z1))); }); return dp >= 40 && dc >= 40; });
      t('percursos a >= 40 da praça e das casas', pc);
      var cal = E.lista.filter(function(e){ return e.k === 'calcada'; }), perpOk = cal.every(function(e){ var L = Math.hypot(e.ux, e.uz); var off = Math.abs(-e.uz * e.cx + e.ux * e.cz); return L > 0.99 && Math.abs(off - OFFSET_CALCADA) < 0.05; });
      t('calçadas posicionadas na faixa da calçada', perpOk);
      var ox = av.position.x, oy = av.position.y, oz = av.position.z, estadoPulo = null;
      function perto(e){ av.position.set(e.cx, 0, e.cz + 3); p.terreno(e.cx, e.cz); }
      function pisar(e){ var y = e.y; av.position.set(e.x, y + 1.2, e.z); E.prevY = y + 1.6; M._passo(0.016); av.position.set(e.x, y + 1.0, e.z); M._passo(0.016); }
      var ec = E.lista.filter(function(e){ return e.k === 'campo'; })[0], antes = E.kills;
      perto(ec); M._passo(0.016); t('Gelatina de campo visível perto do avatar', ec.g.visible === true);
      var bAntes = JSON.stringify(E.bonus); pisar(ec); t('pisão derrota a Gelatina de campo', ec.vivo === false && E.kills === antes + 1, ec.vivo);
      t('derrota deu bônus', E.ultimo && E.ultimo.ok === true && JSON.stringify(E.bonus) !== bAntes, JSON.stringify(E.ultimo));
      av.position.set(ox, oy, oz);
      var ea = E.lista.filter(function(e){ return e.k === 'ar'; })[0]; perto(ea); M._passo(0.016);
      var ba = E.bonus.asinha || 0; pisar(ea); t('pisão na voadora (2 golpes não necessários)', ea.vivo === false); t('voadora solta asinhas', (E.bonus.asinha || 0) === ba + 1, JSON.stringify(E.bonus));
      av.position.set(ox, oy, oz);
      var vida = window.estadoJogador && window.estadoJogador.vida; var ok2 = g.armaAleatoria(); t('arma aleatória entra no inventário (ou mochila cheia)', ok2 === null ? (window.estadoJogador.inventario.length >= 1) : typeof ok2 === 'string', ok2);
      var antesRec = (window.RECURSOS_V375 ? 1 : 0); t('bônus recurso aceito', M._premio('campo', 'recurso') === true || !window.RECURSOS_V375);
      var el = E.lista.filter(function(e){ return e.k === 'campo' && e.vivo; })[1]; var hpAntes = window.estadoJogador.vida; E.danoCd = 0; perto(el); M._passo(0.016); E.prevY = el.y + 3; av.position.set(el.x, el.y + 0.1, el.z); M._passo(0.001);
      t('contato lateral machuca (cooldown)', window.estadoJogador.vida <= hpAntes && E.danoCd > 0, hpAntes + '->' + window.estadoJogador.vida);
      av.position.set(ox, oy, oz);
      ec.volta = 0.01; av.position.set(ec.cx + 80, oy, ec.cz + 80); M._passo(0.4); M._passo(0.05); t('renasce depois de um tempo quando o avatar está longe', ec.vivo === true);
      av.position.set(ox, oy, oz);
      t('sem erros internos', !E.erro, E.erro);
    }catch(err){ t('exceção no teste', false, err && err.message); }
    finally{ try{ localStorage.clear(); for(var k in salvo) localStorage.setItem(k, salvo[k]); }catch(_){} }
    return R;
  };
})();
