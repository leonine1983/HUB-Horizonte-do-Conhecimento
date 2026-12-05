/* [v375.161 EV9b-1 · REGRA G] REGISTRO DE VITÓRIAS SOBRE CHEFES (observador externo, global ao jogador, sem malhas). A Arena de Chefes é isolada por desenho (sem save/recompensa; varredura proíbe salvarEstado nas funções dela) e NÃO é editada: este módulo só LÊ window.ARENA_CHEFES a cada ~0,25 s e, quando a luta atual termina em vitória (estadoLuta 'vitoria', núcleo 'derrotado', ≥1 golpe/fogo contado), grava UMA vez por guardião. Sem recompensa direta (anti-farm): quem premia é a missão (1ª vitória / 3 guardiões). Save aditivo estadoJogador.chefesV375 = { v:1, vencidos:{ <id>:true } } (≤12, ids ^[a-z0-9_-]{1,40}$). Toast "🏆 Primeira vitória". Kill-switch: ?chefesV375=off. */
(function(){
  'use strict';
  if(window.CHEFES_V375) return;
  const reId = /^[a-z0-9_-]{1,40}$/;
  function busca(b){ return typeof b === 'string' ? b : (typeof location !== 'undefined' ? location.search : ''); }
  function kill(b){ return /[?&]chefesV375=off(?:&|$)/.test(busca(b)); }
  function sanear(raw){ const o = { v:1, vencidos:{} }; if(!raw || typeof raw !== 'object' || !raw.vencidos || typeof raw.vencidos !== 'object') return o; let n = 0; Object.keys(raw.vencidos).forEach(function(id){ if(n < 12 && reId.test(id) && raw.vencidos[id] === true){ o.vencidos[id] = true; n++; } }); return o; }
  function vitoriaDe(A){ const s = A && A.dentro === true ? A.sessao : null; if(!s || s.estadoLuta !== 'vitoria' || !s.chefe || typeof s.chefe.id !== 'string' || !reId.test(s.chefe.id)) return null; if(!s.m || s.m.estado !== 'derrotado') return null; const st = s.st; if(!st || (Number(st.golpes) || 0) + (Number(st.golpesFogo) || 0) < 1) return null; return s.chefe.id; }
  function registrar(d, id){ if(!reId.test(String(id)) || d.vencidos[id]) return false; if(Object.keys(d.vencidos).length >= 12) return false; d.vencidos[id] = true; return true; }
  function ler(){ try{ return sanear(estadoJogador && estadoJogador.chefesV375); }catch(_){ return sanear(null); } }
  function nomeDe(A){ try{ return A.sessao.chefe.nome || A.sessao.chefe.id; }catch(_){ return ''; } }
  function verificar(A){ if(kill()) return null; A = A || window.ARENA_CHEFES; const id = vitoriaDe(A); if(!id) return null; const d = ler(); if(!registrar(d, id)) return null;
    try{ estadoJogador.chefesV375 = d; salvarEstado(); }catch(_){ return null; } try{ mostrarToast('🏆 Primeira vitória: ' + nomeDe(A) + '!'); }catch(_){} return id; }
  let quadro = 0, rafId = 0; function ciclo(){ rafId = requestAnimationFrame(ciclo); if(document.hidden) return; quadro++; if(quadro % 15 === 0){ try{ verificar(); }catch(_){} } }
  function diagnostico(){ const d = ler(); return { kill:kill(), vencidos:Object.keys(d.vencidos), arenaDentro:!!(window.ARENA_CHEFES && window.ARENA_CHEFES.dentro) }; }
  window.CHEFES_V375 = Object.freeze({ verificar:verificar, diagnostico:diagnostico, _sanear:sanear, _vitoria:vitoriaDe, _registrar:registrar, _kill:kill, _rafAtivo:function(){ return rafId !== 0; }, _parar:function(){ if(rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); rafId = 0; } });
  window.chefesDiagnosticoV375 = diagnostico;
  window.testarChefesV375 = function(){ const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, N = window.CHEFES_V375;
    const A = function(o){ const s = Object.assign({ estadoLuta:'vitoria', chefe:{ id:'guardiao-florido', nome:'Guardião Florido' }, m:{ estado:'derrotado' }, st:{ golpes:2, golpesFogo:0 } }, o || {}); return { dentro:true, sessao:s }; };
    t('vitória: só com luta em "vitoria", núcleo derrotado e ≥1 golpe/fogo', N._vitoria(A()) === 'guardiao-florido' && N._vitoria(A({ estadoLuta:'lutando' })) === null && N._vitoria(A({ m:{ estado:'exausto' } })) === null && N._vitoria(A({ st:{ golpes:0, golpesFogo:0 } })) === null && N._vitoria(A({ st:{ golpes:0, golpesFogo:1 } })) === 'guardiao-florido');
    t('vitória: fora da arena, sem sessão, id inválido ou lixo ⇒ null', N._vitoria({ dentro:false, sessao:A().sessao }) === null && N._vitoria(null) === null && N._vitoria({ dentro:true, sessao:null }) === null && N._vitoria(A({ chefe:{ id:'Ruim Id!' } })) === null && N._vitoria(A({ chefe:null })) === null && N._vitoria(A({ m:null })) === null && N._vitoria(A({ st:null })) === null && N._vitoria('x') === null);
    const lx = N._sanear({ vencidos:{ 'guardiao-florido':true, 'Ruim!':true, a:'sim', b:1, guardiao_do_recife:true } }); t('sanear: só ids válidos com true; lixo ignorado', Object.keys(lx.vencidos).join() === 'guardiao-florido,guardiao_do_recife' && N._sanear(null).v === 1 && N._sanear('a').v === 1 && N._sanear({ vencidos:5 }).v === 1);
    const big = {}; for(let i = 0; i < 20; i++) big['c' + i] = true; t('sanear: teto de 12', Object.keys(N._sanear({ vencidos:big }).vencidos).length === 12);
    const d = N._sanear(null); t('registrar: 1ª vez grava, repetida não (sem farm), inválido recusa, teto 12', N._registrar(d, 'guardiao-florido') === true && N._registrar(d, 'guardiao-florido') === false && N._registrar(d, 'X y') === false && (function(){ const e = N._sanear({ vencidos:big }); return N._registrar(e, 'novo') === false; })());
    t('kill-switch', N._kill('?chefesV375=off') && !N._kill('') && !N._kill('?chefesV375=on'));
    const f = R.filter(function(x){ return !x.ok; }); return { ok:f.length === 0, total:R.length, falhas:f.map(function(x){ return x.n; }), detalhe:R }; };
  if(typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(ciclo);
})();
