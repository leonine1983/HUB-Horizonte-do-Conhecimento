
/* [v375.159 EV7 · REGRA G] PROGRESSÃO DO AVATAR (global ao jogador) + REGIÃO QUE EXIGE HABILIDADE. XP é DERIVADO do que o jogador já fez e está salvo (descobertas de criaturas ×5, vias de desafio concluídas ×20, Altar ×15, coletas ×1): sem eventos, sem duplicar, idempotente. Nível = máx(salvo, derivado) (nunca desce). Save aditivo estadoJogador.progressaoV375 = { v:1, nivel:n, hab:{ <id>:true } }, saneado. Habilidades aplicam bônus à Ferramenta de Alcance em qualquer mundo: N2 Alcance Ampliado (+8 u), N3 Reserva de Energia (+1), N4 Recarga Veloz (+0,3/s). REGIÃO: Cristais Raros flutuam a ~22 u da borda da ilha central (fora do alcance base de 18 u) e só podem ser coletados com Alcance Ampliado. Kill-switch: ?progressaoV375=off (sem bônus/ganho). Não edita motor do Santuário. */
(function(){
  'use strict';
  if(window.PROGRESSAO_V375) return;
  const PESOS = Object.freeze({ descoberta:5, via:20, altar:15, coleta:1 }), LIMIARES = Object.freeze([0, 15, 40, 80]);
  const HAB = Object.freeze({ alcance_longo:{ nome:'Alcance Ampliado', nivel:2, bonus:{ alcance:8 } }, energia_extra:{ nome:'Reserva de Energia', nivel:3, bonus:{ energia:1 } }, recarga_rapida:{ nome:'Recarga Veloz', nivel:4, bonus:{ regen:0.3 } } }), HAB_IDS = Object.keys(HAB);
  const CFG = Object.freeze({ distBorda:22, lateral:1.6, angulos:(function(){ const l = []; for(let g = 0; g < 360; g += 15) l.push(g); return l; })(), folga:4, sepCurso:60 });
  let rafId = 0, quadro = 0, regiao = null, regiaoTentada = false;
  function busca(b){ return typeof b === 'string' ? b : (typeof location !== 'undefined' ? location.search : ''); }
  function kill(b){ return /[?&]progressaoV375=off(?:&|$)/.test(busca(b)); }
  /* ---- núcleo puro ---- */
  function sanear(raw){ const o = { v:1, nivel:1, hab:{} }; if(!raw || typeof raw !== 'object') return o; const n = Math.floor(Number(raw.nivel)); if(Number.isFinite(n) && n >= 1) o.nivel = Math.min(n, LIMIARES.length);
    if(raw.hab && typeof raw.hab === 'object') HAB_IDS.forEach(function(id){ if(Object.prototype.hasOwnProperty.call(raw.hab, id) && raw.hab[id] === true && HAB[id].nivel <= o.nivel) o.hab[id] = true; }); return o; }
  function contarDescobertas(e){ const it = e && e.descobertasCriaturasV375 && typeof e.descobertasCriaturasV375 === 'object' ? e.descobertasCriaturasV375.itens : null; if(!it || typeof it !== 'object') return 0; return Math.min(7, Object.keys(it).length); }
  function contarVias(e){ const f = e && e.desafiosPlataformaV375 && typeof e.desafiosPlataformaV375 === 'object' ? e.desafiosPlataformaV375.feitos : null; if(!f || typeof f !== 'object') return 0; let n = 0; Object.keys(f).slice(0, 20).forEach(function(id){ const v = f[id]; if(v && typeof v === 'object'){ if(v.principal === true) n++; if(v.alternativo === true) n++; } }); return Math.min(n, 20); }
  function xpDe(e){ const r = e && e.recursosV375 && typeof e.recursosV375 === 'object' ? e.recursosV375 : null; const altar = r && r.mec && r.mec.altar === true ? 1 : 0, col = r ? Math.min(Math.max(Math.floor(Number(r.colet)) || 0, 0), 500) : 0;
    return contarDescobertas(e) * PESOS.descoberta + contarVias(e) * PESOS.via + altar * PESOS.altar + col * PESOS.coleta; }
  function nivelDe(xp){ let n = 1; for(let i = 1; i < LIMIARES.length; i++) if(xp >= LIMIARES[i]) n = i + 1; return n; }
  function habilidadesDoNivel(n){ return HAB_IDS.filter(function(id){ return HAB[id].nivel <= n; }); }
  function bonusTotal(hab){ const o = { energia:0, alcance:0, regen:0 }; HAB_IDS.forEach(function(id){ if(hab[id]){ for(const k in HAB[id].bonus) o[k] += HAB[id].bonus[k]; } }); return o; }
  function avancar(salvo, xp){ const s = sanear(salvo), n = Math.max(s.nivel, nivelDe(xp)), novas = []; const hab = {}; habilidadesDoNivel(n).forEach(function(id){ hab[id] = true; if(!s.hab[id]) novas.push(id); }); return { estado:{ v:1, nivel:n, hab:hab }, subiu:n > s.nivel, novas:novas }; }
  function proximo(xp){ const n = nivelDe(xp); return n >= LIMIARES.length ? null : { nivel:n + 1, falta:LIMIARES[n] - xp }; }
  function escolherRegiao(o, piso, evitarAng, C){ C = C || CFG; for(let i = 0; i < C.angulos.length; i++){ const a = C.angulos[i]; if(evitarAng !== null && evitarAng !== undefined){ const d = Math.abs(((a - evitarAng) % 360 + 540) % 360 - 180); if(180 - d < C.sepCurso) continue; }
      const r = a * Math.PI / 180, dx = Math.cos(r), dz = Math.sin(r), dist = o.raio + C.distBorda, cx = o.x + dx * dist, cz = o.z + dz * dist, pts = [{ x:cx - dz * C.lateral, z:cz + dx * C.lateral }, { x:cx, z:cz }, { x:cx + dz * C.lateral, z:cz - dx * C.lateral }]; let livre = true;
      for(let p = 0; p < pts.length && livre; p++) for(let k = 0; k < 9 && livre; k++){ const t = k * Math.PI / 4, rr = k === 8 ? 0 : C.folga; let v = null; try{ v = piso(pts[p].x + Math.cos(t) * rr, pts[p].z + Math.sin(t) * rr); }catch(_){ v = 1; } if(v !== null && v !== undefined) livre = false; }
      if(livre) return { ang:a, pontos:pts.map(function(q){ return { x:q.x, z:q.z, y:o.y + 1.2 }; }) }; } return null; }
  /* ---- jogo ---- */
  function ler(){ try{ return sanear(estadoJogador && estadoJogador.progressaoV375); }catch(_){ return sanear(null); } }
  function tem(id){ if(kill()) return false; return ler().hab[id] === true; }
  function nomeHab(id){ return HAB[id] ? HAB[id].nome : String(id); }
  function aplicar(){ try{ const F = window.FERRAMENTA_ALCANCE_V375; if(!F || !F.definirBonus) return; const b = kill() ? { energia:0, alcance:0, regen:0 } : bonusTotal(ler().hab); F.definirBonus('prog', b); }catch(_){} }
  function toast(t){ try{ mostrarToast(t); }catch(_){} }
  function verificar(){ if(kill()) return null; const xp = xpDe(estadoJogador), r = avancar(estadoJogador.progressaoV375, xp), atual = sanear(estadoJogador.progressaoV375);
    if(r.subiu || r.novas.length || atual.nivel !== r.estado.nivel){ try{ estadoJogador.progressaoV375 = r.estado; salvarEstado(); }catch(_){} aplicar(); if(r.subiu){ toast('⬆️ Nível ' + r.estado.nivel + (r.novas.length ? ' — habilidade: ' + r.novas.map(nomeHab).join(', ') : '')); } }
    return r; }
  function ciclo(){ rafId = requestAnimationFrame(ciclo); if(document.hidden) return; quadro++; if(quadro % 30 === 0){ try{ verificar(); }catch(_){} } }
  function diagnostico(){ const xp = xpDe(estadoJogador), s = ler(); return { kill:kill(), xp:xp, nivel:s.nivel, habilidades:Object.keys(s.hab), proximo:proximo(xp), bonus:bonusTotal(s.hab), regiao:regiao ? { ang:regiao.ang, pontos:regiao.pontos.length } : null }; }
  window.PROGRESSAO_V375 = Object.freeze({ tem:tem, nomeHabilidade:nomeHab, diagnostico:diagnostico, verificar:verificar, _sanear:sanear, _xp:xpDe, _nivel:nivelDe, _avancar:avancar, _bonus:bonusTotal, _proximo:proximo, _regiao:escolherRegiao, _kill:kill, _hab:HAB, _cfg:CFG, _pesos:PESOS, _limiares:LIMIARES });
  window.progressaoDiagnosticoV375 = diagnostico;
  window.testarProgressaoV375 = function(){ const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, N = window.PROGRESSAO_V375;
    t('xp: vazio = 0; fontes somam (2 descobertas=10, 1 via=20, altar=15, 3 coletas=3)', N._xp({}) === 0 && N._xp(null) === 0 && N._xp({ descobertasCriaturasV375:{ itens:{ pipo:{}, ventis:{} } } }) === 10 && N._xp({ desafiosPlataformaV375:{ feitos:{ hub:{ principal:true } } } }) === 20 && N._xp({ recursosV375:{ mec:{ altar:true }, colet:3 } }) === 18);
    t('xp: lixo/forjado é limitado (descobertas ≤7, vias ≤20, coletas ≤500, não-booleano ignorado)', N._xp({ descobertasCriaturasV375:{ itens:{ a:1, b:1, c:1, d:1, e:1, f:1, g:1, h:1, i:1 } } }) === 35 && N._xp({ desafiosPlataformaV375:{ feitos:{ hub:{ principal:'sim', alternativo:1 } } } }) === 0 && N._xp({ recursosV375:{ colet:1e9 } }) === 500 && N._xp({ descobertasCriaturasV375:'x', desafiosPlataformaV375:7, recursosV375:'y' }) === 0);
    t('nível pelos limiares 0/15/40/80', N._nivel(0) === 1 && N._nivel(14) === 1 && N._nivel(15) === 2 && N._nivel(40) === 3 && N._nivel(79) === 3 && N._nivel(80) === 4 && N._nivel(1e9) === 4);
    t('sanear: nível limitado, habilidades só se o nível permite, lixo ignorado', JSON.stringify(N._sanear({ nivel:99, hab:{ alcance_longo:true, falsa:true, energia_extra:'x' } })) === '{"v":1,"nivel":4,"hab":{"alcance_longo":true}}' && N._sanear({ nivel:1, hab:{ alcance_longo:true } }).hab.alcance_longo === undefined && N._sanear(null).nivel === 1 && N._sanear('a').nivel === 1);
    let r = N._avancar(null, 20); t('avançar: xp 20 → nível 2, ganha Alcance Ampliado', r.subiu && r.estado.nivel === 2 && r.novas.join() === 'alcance_longo' && r.estado.hab.alcance_longo);
    r = N._avancar(r.estado, 20); t('avançar: idempotente (sem subir nem novas)', !r.subiu && r.novas.length === 0);
    r = N._avancar({ v:1, nivel:3, hab:{ alcance_longo:true, energia_extra:true } }, 0); t('nível salvo nunca desce mesmo com xp menor', r.estado.nivel === 3 && !r.subiu);
    r = N._avancar(null, 100); t('xp alto de uma vez: nível 4 e as 3 habilidades', r.estado.nivel === 4 && r.novas.length === 3);
    const b = N._bonus({ alcance_longo:true, energia_extra:true, recarga_rapida:true }); t('bônus somados (alcance 8, energia 1, regen 0,3)', b.alcance === 8 && b.energia === 1 && Math.abs(b.regen - 0.3) < 1e-9 && N._bonus({}).alcance === 0);
    t('próximo: mostra nível e xp que faltam; nível máximo = null', N._proximo(10).nivel === 2 && N._proximo(10).falta === 5 && N._proximo(100) === null);
    const O = { x:0, z:0, y:10, raio:14 }, p = N._regiao(O, function(){ return null; }, null); t('região: livre ⇒ 3 pontos a ~36 u do centro (22 u da borda), altura = ilha + 1,2', p && p.pontos.length === 3 && Math.abs(Math.hypot(p.pontos[1].x, p.pontos[1].z) - 36) < 0.01 && p.pontos[0].y === 11.2);
    t('região: evita o ângulo do curso (≥60° de separação)', (function(q){ const d = Math.abs(((q.ang - 210) % 360 + 540) % 360 - 180); return q && 180 - d >= 60; })(N._regiao(O, function(){ return null; }, 210)));
    const q2 = N._regiao(O, function(x, z){ return z > 0 ? 5 : null; }, null); t('região: pula direções ocupadas; tudo ocupado ⇒ null; piso com erro ⇒ null', q2 && q2.pontos.every(function(a){ return a.z <= 0; }) && N._regiao(O, function(){ return 5; }, null) === null && N._regiao(O, function(){ throw new Error('x'); }, null) === null);
    t('kill-switch', N._kill('?progressaoV375=off') && !N._kill('') && !N._kill('?progressaoV375=on'));
    const f = R.filter(function(x){ return !x.ok; }); return { ok:f.length === 0, total:R.length, falhas:f.map(function(x){ return x.n; }), detalhe:R }; };
  /* Registro: loop global (sem malhas) + região dos cristais raros no Hub (Regra G: demais mundos NÃO cobertos). */
  if(typeof requestAnimationFrame === 'function'){ aplicar(); rafId = requestAnimationFrame(ciclo); }
  try{ const Rc = window.RECURSOS_V375, P = window.PLATAFORMAS_V375;
    if(Rc && Rc.adicionarPontos && typeof ILHAS_FLUTUANTES !== 'undefined'){
      Rc.adicionarPontos('hub', function(){ if(kill()) return []; if(regiao) return regiao.pontos.map(function(q){ return { tipo:'recurso', rec:'cristal_raro', x:q.x, z:q.z, y:q.y }; });
        const W = P && P._vivo ? P._vivo.hub : null; if(!W) return []; const il = ILHAS_FLUTUANTES.find(function(i){ return i.id === 'central'; }); if(!il || typeof obterAlturaIlhaFlutuante !== 'function') return [];
        const r = escolherRegiao({ x:il.centro.x, z:il.centro.z, y:il.altura + 0.7, raio:il.raio }, obterAlturaIlhaFlutuante, W.curso ? W.curso.ang : null); if(!r) return []; regiao = r; return r.pontos.map(function(q){ return { tipo:'recurso', rec:'cristal_raro', x:q.x, z:q.z, y:q.y }; }); });
    } }catch(_){}
})();
