/* [v375.161 EV9a + EV9b-1 chefes · REGRA G] MISSÕES (global ao jogador, sem malhas). Cada missão é DERIVADA do que já está salvo (descobertas de criaturas, coletas, Altar, vias de desafio, construções, nível, vitórias sobre guardiões): sem eventos, sem duplicar, idempotente; funciona em qualquer mundo. Save aditivo estadoJogador.missoesV375 = { v:1, feitas:{ <id>:true }, resgatadas:{ <id>:true } }, saneado. Recompensa em recursos entregue UMA vez via RECURSOS_V375.receber (marca antes de entregar; se a mochila estiver cheia desmarca e tenta de novo a cada ~10 s). Toast "📜 Missão concluída". A missão final depende das outras. Kill-switch: ?missoesV375=off. Não edita motor do Santuário. */
(function(){
  'use strict';
  if(window.MISSOES_V375) return;
  const IC = Object.freeze({ cristal:'💎', fibra:'🌿', cristal_raro:'💠' });
  const reId = /^[a-z0-9_]{1,24}$/;
  function cont(o, k, max){ const v = o && typeof o === 'object' ? o[k] : null; return v && typeof v === 'object' ? Math.min(Object.keys(v).length, max) : 0; }
  function nVias(e){ const f = e && e.desafiosPlataformaV375 && typeof e.desafiosPlataformaV375 === 'object' ? e.desafiosPlataformaV375.feitos : null; if(!f || typeof f !== 'object') return 0; let n = 0; Object.keys(f).slice(0, 20).forEach(function(id){ const v = f[id]; if(v && typeof v === 'object' && (v.principal === true || v.alternativo === true)) n++; }); return n; }
  function nConstr(e){ const m = e && e.construcaoV375 && typeof e.construcaoV375 === 'object' && e.construcaoV375.mundos && typeof e.construcaoV375.mundos === 'object' ? e.construcaoV375.mundos : null; if(!m) return 0; const vis = {}; Object.keys(m).slice(0, 8).forEach(function(mid){ const p = m[mid] && m[mid].pads; if(p && typeof p === 'object') Object.keys(p).slice(0, 6).forEach(function(pid){ if(typeof p[pid] === 'string') vis[p[pid]] = true; }); }); return Object.keys(vis).length; }
  function nColet(e){ const r = e && e.recursosV375 && typeof e.recursosV375 === 'object' ? e.recursosV375 : null; return r ? Math.min(Math.max(Math.floor(Number(r.colet)) || 0, 0), 100000) : 0; }
  function altar(e){ const r = e && e.recursosV375 && typeof e.recursosV375 === 'object' ? e.recursosV375 : null; return r && r.mec && r.mec.altar === true ? 1 : 0; }
  function nChefes(e){ const v = e && e.chefesV375 && typeof e.chefesV375 === 'object' ? e.chefesV375.vencidos : null; return v && typeof v === 'object' ? Math.min(Object.keys(v).length, 12) : 0; }
  function nivel(e){ const p = e && e.progressaoV375 && typeof e.progressaoV375 === 'object' ? Math.floor(Number(e.progressaoV375.nivel)) : 1; return Number.isFinite(p) && p >= 1 ? Math.min(p, 4) : 1; }
  const MIS = Object.freeze([
    { id:'m_descobrir', nome:'Olhos curiosos', desc:'Descubra 3 criaturas', alvo:3, rec:{ cristal:2 }, med:function(e){ return cont(e && e.descobertasCriaturasV375, 'itens', 7); } },
    { id:'m_coletor', nome:'Mãos à obra', desc:'Faça 10 coletas', alvo:10, rec:{ fibra:3 }, med:function(e){ return nColet(e); } },
    { id:'m_altar', nome:'Energia do Altar', desc:'Ative o Altar de Energia', alvo:1, rec:{ cristal:2 }, med:function(e){ return altar(e); } },
    { id:'m_via', nome:'Salto de fé', desc:'Conclua um desafio de plataforma', alvo:1, rec:{ cristal:2, fibra:1 }, med:function(e){ return Math.min(nVias(e), 1); } },
    { id:'m_construtor', nome:'Construtor', desc:'Construa uma estrutura', alvo:1, rec:{ cristal:2 }, med:function(e){ return Math.min(nConstr(e), 1); } },
    { id:'m_nivel3', nome:'Ascensão', desc:'Alcance o nível 3', alvo:3, rec:{ cristal_raro:1 }, med:function(e){ return nivel(e); } },
    { id:'m_chefe1', nome:'Primeira vitória', desc:'Derrote um guardião na Arena de Chefes', alvo:1, rec:{ cristal:3, fibra:2 }, med:function(e){ return Math.min(nChefes(e), 1); } },
    { id:'m_chefe3', nome:'Caçador de guardiões', desc:'Derrote 3 guardiões diferentes', alvo:3, rec:{ cristal_raro:2 }, med:function(e){ return nChefes(e); } },
    { id:'m_mestre', nome:'Mestre do Horizonte', desc:'Conclua todas as outras missões', alvo:8, rec:{ cristal_raro:1, cristal:3 }, med:function(e, d){ let n = 0; MIS.forEach(function(M){ if(M.id !== 'm_mestre' && d.feitas[M.id]) n++; }); return n; } }
  ]);
  function busca(b){ return typeof b === 'string' ? b : (typeof location !== 'undefined' ? location.search : ''); }
  function kill(b){ return /[?&]missoesV375=off(?:&|$)/.test(busca(b)); }
  /* ---- núcleo puro ---- */
  function sanear(raw){ const o = { v:1, feitas:{}, resgatadas:{} }; if(!raw || typeof raw !== 'object') return o; ['feitas', 'resgatadas'].forEach(function(k){ const s = raw[k]; if(!s || typeof s !== 'object') return; MIS.forEach(function(M){ if(Object.prototype.hasOwnProperty.call(s, M.id) && s[M.id] === true) o[k][M.id] = true; }); }); Object.keys(o.resgatadas).forEach(function(id){ if(!o.feitas[id]) delete o.resgatadas[id]; }); return o; }
  function medir(e, d){ const o = {}; MIS.forEach(function(M){ const a = Math.max(0, Math.floor(Number(M.med(e, d)) || 0)); o[M.id] = { atual:Math.min(a, M.alvo), alvo:M.alvo, ok:a >= M.alvo }; }); return o; }
  function txtRec(r){ return Object.keys(r).map(function(k){ return '+' + r[k] + ' ' + (IC[k] || k); }).join(' '); }
  /* d: estado das missões (mutado); e: estadoJogador; io = { receber(rec), salvar(d)->bool }; tentarPend: tenta de novo recompensas pendentes */
  function avancar(d, e, io, tentarPend){ const novas = []; MIS.forEach(function(M){ if(d.feitas[M.id]) return; const m = M.med(e, d); if(Math.floor(Number(m) || 0) >= M.alvo){ d.feitas[M.id] = true; novas.push(M.id); } });
    const ent = MIS.filter(function(M){ return d.feitas[M.id] && !d.resgatadas[M.id] && (novas.indexOf(M.id) >= 0 || tentarPend); });
    if(!novas.length && !ent.length) return { mudou:false, novas:[], entregues:[], pendentes:[] }; ent.forEach(function(M){ d.resgatadas[M.id] = true; });
    if(!io.salvar(d)){ novas.forEach(function(id){ delete d.feitas[id]; }); ent.forEach(function(M){ delete d.resgatadas[M.id]; }); return { mudou:false, erro:true, novas:[], entregues:[], pendentes:[] }; }
    const entregues = [], pendentes = []; ent.forEach(function(M){ let r = null; try{ r = io.receber(M.rec); }catch(_){ r = null; } if(r && r.ok){ entregues.push({ id:M.id, nome:M.nome, texto:txtRec(M.rec), add:r.add }); } else { delete d.resgatadas[M.id]; pendentes.push(M.id); } });
    if(pendentes.length) io.salvar(d); return { mudou:true, novas:novas, entregues:entregues, pendentes:pendentes }; }
  /* ---- jogo ---- */
  function ler(){ try{ return sanear(estadoJogador && estadoJogador.missoesV375); }catch(_){ return sanear(null); } }
  function toast(t){ try{ mostrarToast(t); }catch(_){} }
  function io(){ const R = window.RECURSOS_V375; return { receber:function(rec){ return R && R.receber ? R.receber(rec) : { ok:false, add:0 }; }, salvar:function(d){ try{ estadoJogador.missoesV375 = d; salvarEstado(); return true; }catch(_){ return false; } } }; }
  let quadro = 0, avisouPend = false;
  function verificar(tentarPend){ if(kill()) return null; const d = ler(), r = avancar(d, estadoJogador, io(), !!tentarPend);
    r.entregues.forEach(function(x){ toast('📜 Missão concluída: ' + x.nome + ' — ' + x.texto); });
    if(r.pendentes.length && !avisouPend){ avisouPend = true; toast('🎒 Mochila cheia: a recompensa da missão aguarda espaço.'); } if(!r.pendentes.length) avisouPend = false; return r; }
  let rafId = 0; function ciclo(){ rafId = requestAnimationFrame(ciclo); if(document.hidden) return; quadro++; if(quadro % 30 === 0){ try{ verificar(quadro % 600 === 0); }catch(_){} } }
  function lista(){ const d = ler(), m = medir(estadoJogador, d); return MIS.map(function(M){ return { id:M.id, nome:M.nome, desc:M.desc, atual:m[M.id].atual, alvo:M.alvo, estado:d.resgatadas[M.id] ? 'resgatada' : (d.feitas[M.id] ? 'pendente' : 'aberta') }; }); }
  function diagnostico(){ const d = ler(); return { kill:kill(), feitas:Object.keys(d.feitas), resgatadas:Object.keys(d.resgatadas), lista:lista() }; }
  window.MISSOES_V375 = Object.freeze({ lista:lista, diagnostico:diagnostico, verificar:verificar, _sanear:sanear, _medir:medir, _avancar:avancar, _kill:kill, _def:MIS, _rafAtivo:function(){ return rafId !== 0; }, _parar:function(){ if(rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); rafId = 0; } });
  window.missoesDiagnosticoV375 = diagnostico; window.missoesV375 = lista;
  window.testarMissoesV375 = function(){ const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, N = window.MISSOES_V375, Z = function(){ return { v:1, feitas:{}, resgatadas:{} }; };
    const lx = N._sanear({ feitas:{ m_coletor:true, falsa:true, m_altar:'sim' }, resgatadas:{ m_coletor:true, m_via:true } }); t('sanear: só missões do catálogo, só true; resgatada exige feita; lixo ignorado', Object.keys(lx.feitas).join() === 'm_coletor' && Object.keys(lx.resgatadas).join() === 'm_coletor' && N._sanear(null).v === 1 && N._sanear('a').v === 1 && N._sanear({ feitas:7 }).v === 1);
    const v = N._medir({}, Z()); t('medir: save vazio ⇒ nenhuma missão cumprida', Object.keys(v).length === 9 && Object.keys(v).every(function(k){ return !v[k].ok && v[k].atual === (k === 'm_nivel3' ? 1 : 0); }));
    const e = { descobertasCriaturasV375:{ itens:{ a:1, b:1, c:1 } }, recursosV375:{ colet:12, mec:{ altar:true } }, desafiosPlataformaV375:{ feitos:{ hub:{ alternativo:true } } }, construcaoV375:{ mundos:{ hub:{ pads:{ p_farol:'farol' } } } }, progressaoV375:{ nivel:3 }, chefesV375:{ vencidos:{ 'guardiao-florido':true, 'guardiao-dos-ventos':true, 'guardiao-das-raizes':true } } }, m = N._medir(e, Z());
    t('medir: cada fonte do save (3 criaturas, 12 coletas, altar, via, construção, nível 3, 3 chefes)', ['m_descobrir', 'm_coletor', 'm_altar', 'm_via', 'm_construtor', 'm_nivel3', 'm_chefe1', 'm_chefe3'].every(function(k){ return m[k].ok; }) && !m.m_mestre.ok && N._medir({ recursosV375:{ colet:9 } }, Z()).m_coletor.ok === false);
    t('medir: lixo/forjado não cumpre (tipos errados, coletas negativas, nível absurdo limitado)', !N._medir({ descobertasCriaturasV375:'x', recursosV375:{ colet:-5, mec:{ altar:'sim' } }, desafiosPlataformaV375:{ feitos:{ hub:{ principal:'sim' } } }, construcaoV375:5, chefesV375:{ vencidos:'x' }, progressaoV375:{ nivel:'x' } }, Z()).m_altar.ok && !N._medir({ progressaoV375:{ nivel:'x' } }, Z()).m_nivel3.ok && N._medir({ progressaoV375:{ nivel:99 } }, Z()).m_nivel3.ok);
    const mk = function(rec){ const lg = { saves:0, recebido:[] }; return { lg:lg, io:{ salvar:function(){ lg.saves++; return true; }, receber:function(r){ lg.recebido.push(r); return rec ? rec(r) : { ok:true, add:1 }; } } }; };
    const eb = JSON.parse(JSON.stringify(e)); eb.progressaoV375.nivel = 1; let d = Z(), s = mk(), r = N._avancar(d, eb, s.io, false); t('avançar: conclui as 7 missões abertas, entrega cada recompensa UMA vez e salva (final ainda não)', r.novas.length === 7 && r.entregues.length === 7 && s.lg.recebido.length === 7 && Object.keys(d.resgatadas).length === 7 && !d.feitas.m_mestre && s.lg.saves === 1);
    s = mk(); r = N._avancar(d, eb, s.io, true); t('avançar: idempotente (nada novo, nada entregue de novo, sem salvar)', !r.mudou && s.lg.recebido.length === 0 && s.lg.saves === 0);
    s = mk(); r = N._avancar(d, e, s.io, false); t('missão final: conclui junto com a última das outras e entrega cristal raro + 3 cristais', r.novas.join() === 'm_nivel3,m_mestre' && s.lg.recebido.length === 2 && s.lg.recebido[1].cristal_raro === 1 && s.lg.recebido[1].cristal === 3 && d.resgatadas.m_mestre === true);
    d = Z(); s = mk(function(){ return { ok:false, add:0 }; }); r = N._avancar(d, { recursosV375:{ mec:{ altar:true } } }, s.io, false); t('mochila cheia: feita mas NÃO resgatada (pendente); sem tentar de novo sem pedir', r.pendentes.join() === 'm_altar' && d.feitas.m_altar && !d.resgatadas.m_altar && N._avancar(d, { recursosV375:{ mec:{ altar:true } } }, s.io, false).mudou === false);
    const s2 = mk(); r = N._avancar(d, { recursosV375:{ mec:{ altar:true } } }, s2.io, true); t('pendente: ao tentar de novo com espaço, entrega 1× e resgata', r.entregues.length === 1 && d.resgatadas.m_altar === true && s2.lg.recebido.length === 1);
    d = Z(); s = mk(); s.io.salvar = function(){ return false; }; r = N._avancar(d, { recursosV375:{ mec:{ altar:true } } }, s.io, false); t('falha ao salvar: desfaz tudo e NÃO entrega recompensa', r.erro === true && !d.feitas.m_altar && s.lg.recebido.length === 0);
    d = Z(); s = mk(function(){ throw new Error('x'); }); r = N._avancar(d, { recursosV375:{ mec:{ altar:true } } }, s.io, false); t('recursos com erro: tratado como pendente, sem exceção', r.pendentes.join() === 'm_altar' && !d.resgatadas.m_altar);
    t('kill-switch', N._kill('?missoesV375=off') && !N._kill('') && !N._kill('?missoesV375=on'));
    const f = R.filter(function(x){ return !x.ok; }); return { ok:f.length === 0, total:R.length, falhas:f.map(function(x){ return x.n; }), detalhe:R }; };
  if(typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(ciclo);
})();
