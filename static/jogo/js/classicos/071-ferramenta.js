
/* [v375.156 EV4 + v375.157 EV5 gancho + v375.159 EV7 bônus · REGRA G] FERRAMENTA DE ALCANCE (à distância), agnóstica de mundo: alcance, cone de mira, linha de visão, energia (do jogador, vale em todos os mundos, não persiste) e feedback. Cada mundo se registra com suas regras. Gatilho: tecla R (ou botão opt-in ?ferramentaAlcanceBtnV375=on). Interage/escaneia criaturas do núcleo. Kill-switch: ?ferramentaAlcanceV375=off (global) | off:<mundo> | on:<mundo> (mundos opt-in). Não grava save; não edita motor de criaturas nem do Santuário. */
(function(){
  'use strict';
  if(window.FERRAMENTA_ALCANCE_V375) return;
  const REG = Object.create(null), EN = { atual:5, max:5, t:0 }, MOTIVOS = { recarga:'⏳ Ferramenta recarregando…', sem_energia:'⚡ Sem energia — aguarde recarregar.', sem_alvo:'🔭 Nada à vista — mire em uma criatura.', longe:'📏 Muito longe — aproxime-se.', sem_linha:'🧱 Algo bloqueia a linha de visão.', fora:'🚫 A ferramenta não funciona aqui.' };
  const EXTRA = Object.create(null), BON = Object.create(null); let linhaAtual = null, linhaTimer = 0, ultimoUso = -1e9, btn = null;
  function busca(b){ return typeof b === 'string' ? b : (typeof location !== 'undefined' ? location.search : ''); }
  function killGlobal(b){ return /[?&]ferramentaAlcanceV375=off(?:&|$)/.test(busca(b)); }
  function killMundo(id, b){ return new RegExp('[?&]ferramentaAlcanceV375=off:' + id + '(?:&|$)').test(busca(b)); }
  function habilitado(d, b){ if(killGlobal(b) || killMundo(d.id, b)) return false; return d.padraoLigado !== false || new RegExp('[?&]ferramentaAlcanceV375=on:' + d.id + '(?:&|$)').test(busca(b)); }
  function somaBonus(k){ let s = 0; for(const q in BON) s += BON[q][k] || 0; return s; }
  function definirBonus(fonte, b){ if(typeof fonte !== 'string' || !/^[a-z0-9_]{1,16}$/.test(fonte)) return false; const o = {}; ['energia', 'alcance', 'regen'].forEach(function(k){ const v = Number(b && b[k]); o[k] = Number.isFinite(v) ? Math.max(-5, Math.min(20, v)) : 0; }); BON[fonte] = o; EN.max = Math.max(1, 5 + somaBonus('energia')); if(EN.atual > EN.max) EN.atual = EN.max; return true; }
  /* ---- núcleo puro (testável em Node) ---- */
  function regen(e, dt, max, taxa){ e = Number.isFinite(e) ? e : 0; if(!(dt > 0) || !(taxa > 0)) return Math.min(Math.max(e, 0), max); return Math.min(max, Math.max(0, e) + dt * taxa); }
  function escolherAlvo(o, dir, alvos, alcance, cosCone){
    let melhor = null, dMelhor = Infinity, visivel = null, dVis = Infinity; const hl = Math.hypot(dir.x, dir.z) || 1, dx = dir.x / hl, dz = dir.z / hl;
    for(let i = 0; i < alvos.length; i++){ const a = alvos[i]; if(!a || !Number.isFinite(a.x) || !Number.isFinite(a.z)) continue;
      const vx = a.x - o.x, vz = a.z - o.z, vy = (Number.isFinite(a.y) ? a.y : o.y) - o.y, dh = Math.hypot(vx, vz), d = Math.hypot(dh, vy) - (a.raio || 0);
      if(dh > 0.01 && (vx * dx + vz * dz) / dh < cosCone) continue; if(d < dVis){ dVis = d; visivel = a; }
      if(d <= alcance && d < dMelhor){ dMelhor = d; melhor = a; } }
    return { alvo:melhor, d:melhor ? Math.max(dMelhor, 0) : (visivel ? Math.max(dVis, 0) : -1), visivel:visivel };
  }
  function avaliar(d, st, o, dir, alvos, linhaLivre, agora){
    const cd = d.recarga !== undefined ? d.recarga : 0.6, custo = d.custo !== undefined ? d.custo : 1;
    if(agora - st.ultimo < cd) return { ok:false, motivo:'recarga' };
    if(st.energia < custo) return { ok:false, motivo:'sem_energia' };
    const r = escolherAlvo(o, dir, alvos, d.alcance || 18, Math.cos((d.cone || 35) * Math.PI / 180));
    if(!r.visivel) return { ok:false, motivo:'sem_alvo' };
    if(!r.alvo) return { ok:false, motivo:'longe', alvo:r.visivel };
    if(typeof linhaLivre === 'function' && !linhaLivre(o, r.alvo)) return { ok:false, motivo:'sem_linha', alvo:r.alvo };
    return { ok:true, alvo:r.alvo, d:r.d, custo:custo };
  }
  /* ---- linha de visão: um raio único por uso (não por quadro); ignora avatar, criaturas, invisíveis, transparentes e linhas ---- */
  function linhaLivreRay(raiz, ignorar){ return function(o, a){
    try{ const alvoY = Number.isFinite(a.y) ? a.y + 0.8 : o.y; const O = new THREE.Vector3(o.x, o.y + 1.2, o.z), D = new THREE.Vector3(a.x - o.x, alvoY - O.y, a.z - o.z), dist = D.length(); if(dist < 1.2) return true; D.divideScalar(dist);
      const R = new THREE.Raycaster(O, D, 0.1, dist - 0.8), hits = R.intersectObject(raiz, true);
      for(let i = 0; i < hits.length; i++){ const ob = hits[i].object; if(!ob || ob.visible === false || ob.isLine || ob.isPoints || ob.isSprite) continue; if(/^criaturas-/.test(ob.name || '') || (ob.userData && ob.userData.ignorarLinhaVisaoV375)) continue;
        let p = ob, skip = false; while(p){ if(ignorar && ignorar(p)){ skip = true; break; } if(p.visible === false){ skip = true; break; } p = p.parent; } if(skip) continue;
        const m = Array.isArray(ob.material) ? ob.material[0] : ob.material; if(m && (m.transparent && m.opacity < 0.9)) continue; return false; }
      return true; }catch(_){ return true; } }; }
  /* ---- feedback ---- */
  function mostrarLinha(cena, o, a){ try{ if(!cena) return; limparLinha(); const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(o.x, o.y + 1.2, o.z), new THREE.Vector3(a.x, (Number.isFinite(a.y) ? a.y : o.y) + 0.8, a.z)]), m = new THREE.LineBasicMaterial({ color:0x66e0ff }), l = new THREE.Line(g, m); l.name = 'ferramenta-alcance-linha'; l.userData.ignorarLinhaVisaoV375 = true; cena.add(l); linhaAtual = { l:l, g:g, m:m, cena:cena }; clearTimeout(linhaTimer); linhaTimer = setTimeout(limparLinha, 350); }catch(_){} }
  function limparLinha(){ if(!linhaAtual) return; try{ linhaAtual.cena.remove(linhaAtual.l); linhaAtual.g.dispose(); linhaAtual.m.dispose(); }catch(_){} linhaAtual = null; }
  function toast(t){ try{ mostrarToast(t); }catch(_){} }
  function mundoAtivo(b){ for(const id in REG){ const d = REG[id]; try{ if(habilitado(d, b) && d.ativo()) return d; }catch(_){} } return null; }
  function energiaTxt(){ return '⚡ ' + Math.floor(EN.atual) + '/' + EN.max; }
  function usar(){
    const d = mundoAtivo(); if(!d){ return { ok:false, motivo:'fora' }; }
    let o, dir; try{ const p = grupoAvatar.position, ry = grupoAvatar.rotation.y; o = { x:p.x, y:p.y, z:p.z }; dir = { x:Math.sin(ry), z:Math.cos(ry) }; }catch(_){ return { ok:false, motivo:'fora' }; }
    const agora = performance.now() / 1000, st = { ultimo:ultimoUso, energia:EN.atual }; let alvos = []; try{ alvos = d.alvos() || []; }catch(_){} try{ const ex = EXTRA[d.id]; if(ex) for(let i = 0; i < ex.length; i++){ const l = ex[i](); if(Array.isArray(l)) alvos = alvos.concat(l); } }catch(_){}
    const res = avaliar(Object.assign({}, d, { alcance:(d.alcance || 18) + somaBonus('alcance') }), st, o, dir, alvos, d.obstaculos ? linhaLivreRay(d.obstaculos(), function(p){ return p === grupoAvatar; }) : null, agora);
    if(!res.ok){ toast(MOTIVOS[res.motivo] + (res.motivo === 'sem_energia' ? ' ' + energiaTxt() : '')); return res; }
    ultimoUso = agora; EN.atual -= res.custo; const a = res.alvo; let msg = ''; try{ msg = a.usar ? a.usar() : ''; }catch(_){}
    toast((msg || ('🔭 ' + (a.rotulo || 'Alvo'))) + '  ' + energiaTxt()); mostrarLinha(d.cena ? d.cena() : null, o, a); return { ok:true, motivo:'ok', alvo:a, mundo:d.id };
  }
  /* ---- loop de energia + botão opt-in ---- */
  let rafId = 0, tPrev = 0;
  function ciclo(t){ rafId = requestAnimationFrame(ciclo); if(document.hidden){ tPrev = t; return; } const dt = Math.min(Math.max((t - tPrev) / 1000, 0), 0.1); tPrev = t;
    if(EN.atual < EN.max) EN.atual = regen(EN.atual, dt, EN.max, Math.max(0.1, 0.5 + somaBonus('regen')));
    if(btn){ let on = false; try{ on = !!mundoAtivo(); }catch(_){} btn.style.display = on ? 'flex' : 'none'; } }
  function criarBotao(){ if(btn || !/[?&]ferramentaAlcanceBtnV375=on(?:&|$)/.test(busca()) || typeof document === 'undefined') return; btn = document.createElement('button'); btn.id = 'ferramenta-alcance-btn-v375'; btn.textContent = '🔭'; btn.setAttribute('aria-label', 'Ferramenta de Alcance');
    btn.style.cssText = 'position:fixed;right:10px;bottom:38%;width:48px;height:48px;border-radius:24px;border:2px solid #66e0ff;background:rgba(10,20,40,.7);color:#fff;font-size:22px;z-index:60;display:none;align-items:center;justify-content:center;touch-action:manipulation'; btn.addEventListener('click', function(e){ e.preventDefault(); usar(); }); document.body.appendChild(btn); }
  function onKey(e){ if(e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return; if(killGlobal() || !mundoAtivo()) return; usar(); }
  function registrar(def){ if(!def || !def.id || typeof def.ativo !== 'function' || typeof def.alvos !== 'function') return false; REG[def.id] = def; if(!rafId && typeof requestAnimationFrame === 'function'){ tPrev = performance.now(); rafId = requestAnimationFrame(ciclo); window.addEventListener('keydown', onKey); criarBotao(); } return true; }
  function diagnostico(){ const o = {}; for(const id in REG){ const d = REG[id]; let at = false; try{ at = !!d.ativo(); }catch(_){} o[id] = { habilitado:habilitado(d), padraoLigado:d.padraoLigado !== false, ativo:at, alcance:d.alcance, cone:d.cone, custo:d.custo, linhaDeVisao:!!d.obstaculos }; } return { kill:killGlobal(), energia:{ atual:+EN.atual.toFixed(2), max:EN.max }, mundos:o }; }
  function adicionarAlvos(id, fn){ if(typeof fn !== 'function' || !REG[id]) return false; (EXTRA[id] = EXTRA[id] || []).push(fn); return true; }
  function ativoDe(id){ try{ const d = REG[id]; return !!d && habilitado(d) && !!d.ativo(); }catch(_){ return false; } }
  window.FERRAMENTA_ALCANCE_V375 = Object.freeze({ definirBonus:definirBonus, bonus:function(k){ return somaBonus(k); }, adicionarAlvos:adicionarAlvos, ativoDe:ativoDe, mundos:function(){ return Object.keys(REG); }, registrar:registrar, usar:usar, diagnostico:diagnostico, _avaliar:avaliar, _escolher:escolherAlvo, _regen:regen, _linha:linhaLivreRay, _kill:killGlobal, _killMundo:killMundo, _habilitado:habilitado, _en:EN, _motivos:MOTIVOS });
  window.ferramentaAlcanceDiagnosticoV375 = diagnostico;
  window.testarFerramentaAlcanceV375 = function(){ const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, N = window.FERRAMENTA_ALCANCE_V375, D = { id:'t', alcance:10, cone:35, custo:1, recarga:0.5 }, o = { x:0, y:0, z:0 }, f = { x:0, z:1 }, S = function(e, u){ return { energia:e, ultimo:u === undefined ? -99 : u }; }, L = function(){ return true; };
    t('kill-switch global/por mundo', N._kill('?ferramentaAlcanceV375=off') && !N._kill('?ferramentaAlcanceV375=off:hub') && N._killMundo('hub', '?ferramentaAlcanceV375=off:hub') && !N._killMundo('caverna', '?ferramentaAlcanceV375=off:hub') && !N._kill(''));
    t('mundo opt-in só liga com on:<mundo>', !N._habilitado({ id:'c', padraoLigado:false }, '') && N._habilitado({ id:'c', padraoLigado:false }, '?ferramentaAlcanceV375=on:c') && !N._habilitado({ id:'c', padraoLigado:false }, '?ferramentaAlcanceV375=on:c&ferramentaAlcanceV375=off'));
    t('alvo à frente dentro do alcance: ok e consome custo', (function(r){ return r.ok && r.custo === 1 && r.alvo.id === 'a'; })(N._avaliar(D, S(3), o, f, [{ id:'a', x:0, z:6, y:0 }], L, 0)));
    t('além do alcance: recusa "longe"', N._avaliar(D, S(3), o, f, [{ x:0, z:25, y:0 }], L, 0).motivo === 'longe');
    t('atrás/fora do cone: "sem_alvo"', N._avaliar(D, S(3), o, f, [{ x:0, z:-5, y:0 }, { x:9, z:1, y:0 }], L, 0).motivo === 'sem_alvo');
    t('linha de visão bloqueada: "sem_linha"', N._avaliar(D, S(3), o, f, [{ x:0, z:5, y:0 }], function(){ return false; }, 0).motivo === 'sem_linha');
    t('sem energia: recusa antes de qualquer coisa', N._avaliar(D, S(0.5), o, f, [{ x:0, z:5, y:0 }], L, 0).motivo === 'sem_energia');
    t('recarga (cooldown) recusa e depois libera', N._avaliar(D, S(3, 0), o, f, [{ x:0, z:5, y:0 }], L, 0.2).motivo === 'recarga' && N._avaliar(D, S(3, 0), o, f, [{ x:0, z:5, y:0 }], L, 0.6).ok);
    t('escolhe o alvo mais próximo; ignora lixo/NaN', (function(r){ return r.ok && r.alvo.id === 'perto'; })(N._avaliar(D, S(3), o, f, [{ id:'longe', x:0, z:9, y:0 }, null, { x:NaN, z:1 }, { id:'perto', x:1, z:3, y:0 }], L, 0)));
    t('regen: sobe, respeita teto e entradas inválidas', N._regen(1, 2, 5, 0.5) === 2 && N._regen(4.9, 10, 5, 0.5) === 5 && N._regen(NaN, 1, 5, 0.5) === 0.5 && N._regen(2, -1, 5, 0.5) === 2);
    t('[EV7] bônus: aplica energia/alcance/regen por fonte, soma fontes, rejeita fonte inválida e lixo', N.definirBonus('a', { energia:2, alcance:8 }) && N.definirBonus('b', { energia:1, regen:'x' }) && N._en.max === 8 && N.bonus('alcance') === 8 && N.bonus('regen') === 0 && !N.definirBonus('A b', {}) && N.definirBonus('a', {}) && N.definirBonus('b', {}) && N._en.max === 5);
    const cena = new THREE.Group(), parede = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.5), new THREE.MeshBasicMaterial()), vidro = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.5), new THREE.MeshBasicMaterial({ transparent:true, opacity:0.3 })), fx = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.5), new THREE.MeshBasicMaterial()); parede.position.set(0, 1, 3); fx.name = 'criaturas-x-cil'; fx.position.set(0, 1, 2); vidro.position.set(0, 1, 4); cena.add(fx); cena.add(vidro); cena.updateMatrixWorld(true);
    const ll = N._linha(cena, null); t('LoS: só criatura/transparente no caminho → livre', ll(o, { x:0, z:8, y:0 }) === true);
    cena.add(parede); cena.updateMatrixWorld(true); t('LoS: parede sólida bloqueia; alvo antes da parede está livre', ll(o, { x:0, z:8, y:0 }) === false && ll(o, { x:0, z:1.2, y:0 }) === true);
    const fim = R.filter(function(x){ return !x.ok; }); return { ok:fim.length === 0, total:R.length, falhas:fim.map(function(x){ return x.n; }), detalhe:R }; };
  /* Registro padrão (Regra G): Hub (ligado), Cavernas e Refúgio (opt-in). Arena, Submersos e Interiores: NÃO cobertos (pendência). */
  function alvosCriaturas(id){ return function(){ try{ const W = window.CRIATURAS_MUNDO_V375._vivo(id), E = SANTUARIO_ESPECIES_V375; return W && !W.falhou ? W.criaturas.map(function(c){ const e = E[c.esp]; return { id:c.id, tipo:'criatura', x:c.x, y:c.y, z:c.z, raio:0.8, rotulo:e.nome, usar:function(){ return '🔎 ' + e.nome + ' — ' + e.papel + ' (' + c.estado + ')'; } }; }) : []; }catch(_){ return []; } }; }
  if(typeof estaNoHub === 'function' && window.CRIATURAS_MUNDO_V375 && window.CRIATURAS_MUNDO_V375._vivo){
    registrar({ id:'hub', alcance:18, cone:35, custo:1, recarga:0.6, ativo:function(){ return estaNoHub() && (!window.MUNDOS_V375 || window.MUNDOS_V375.hubJogavel()) && !dentroDeCasa && !(typeof dentroDeSubmersa !== 'undefined' && dentroDeSubmersa) && !(window.REFUGIO && window.REFUGIO.dentro) && !(typeof ARENA_CHEFES !== 'undefined' && ARENA_CHEFES && ARENA_CHEFES.dentro); }, cena:function(){ return cena; }, obstaculos:function(){ return cena; }, alvos:alvosCriaturas('hub') });
    registrar({ id:'caverna', padraoLigado:false, alcance:12, cone:35, custo:1, recarga:0.6, ativo:function(){ return typeof estaNaCaverna === 'function' && estaNaCaverna() && !!dentroDeCaverna; }, cena:function(){ return cenaCavernaInterior; }, obstaculos:function(){ return cenaCavernaInterior; }, alvos:alvosCriaturas('caverna') });
    registrar({ id:'refugio', padraoLigado:false, alcance:14, cone:35, custo:1, recarga:0.6, ativo:function(){ return !!(window.REFUGIO && window.REFUGIO.dentro); }, cena:function(){ return null; }, alvos:function(){ try{ const E = SANTUARIO_ESPECIES_V375, y = grupoAvatar.position.y; return santuarioCriaturasEstadoV375().map(function(c){ const e = E[c.esp]; return { id:c.id, tipo:'criatura', x:c.x, y:y, z:c.z, raio:0.8, rotulo:e.nome, usar:function(){ return '🔎 ' + e.nome + ' — ' + e.papel + ' (' + c.estado + ')'; } }; }); }catch(_){ return []; } } });
  }
})();
