
/* [v375.191 · ECO-E9b] ECOLOGIA_CADERNO_V1 — CADERNO DA NATUREZA. A cada ~4 s de simulação (assinatura `passo` da E2, só no mundo ativo) olha as plantas vivas (exceto sementes) do mundo atual e o solo sob o avatar (Hub/Refúgio) e anota o que é novo: espécie ou solo "descoberto" + contagem de vezes visto. Mundos: hub/refugio (E5), caverna (E7a), oceano (E7b), submersa (E7c). Save aditivo `estadoJogador.ecologiaCadernoV375` = { v:1, esp:{id:n}, solo:{id:n}, ordem:["esp:id",…] } (ids bem formados, ≤200 no total; nunca grava antes de ler; achado novo grava em ≤1/30 s; contagens só no aoSair/pagehide). Não cria malhas nem altera módulos; o painel é DOM. */
(function(){
  'use strict';
  if(window.ECOLOGIA_CADERNO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaCadernoV375=off/.test(_g(function(){ return location.search; }, ''));
  const KILL_SAVE = /[?&]ecologiaCadernoSaveV375=off/.test(_g(function(){ return location.search; }, ''));
  try{ window.ECOLOGIA_CADERNO_ATIVO = !KILL; }catch(_){}
  if(KILL) return;
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1;
  const SAVE_CHAVE = 'ecologiaCadernoV375', SAVE_INT_S = 30, SAVE_VER = 1, MAX_ID = 200, MAX_VEZES = 9999, OBS_S = 4, AVISO_MS = 3500;
  const ID_OK = /^[a-z0-9][a-z0-9_-]{0,39}$/, ID_PAINEL = 'ecologia-caderno-v375', ID_AVISO = 'ecologia-caderno-aviso-v375';
  // grupos de espécies: [título, módulo com listar()/especies()]
  const GRUPOS = [['Hub e Refúgio', 'ECOLOGIA_CICLO_V1'], ['Cavernas', 'ECOLOGIA_CAVERNA_V1'], ['Oceano', 'ECOLOGIA_OCEANO_V1'], ['Cavernas submersas', 'ECOLOGIA_SUBMERSA_V1']];
  // mundo da E2 → grupo, e (se precisar) o gancho que dá o id do lugar atual
  const MUNDOS = { hub:{ g:0 }, refugio:{ g:0 }, caverna:{ g:1, hook:'cavernaV375' }, oceano:{ g:2, hook:'oceanoV375' }, submersa:{ g:3, hook:'submersaV375' } };
  let inj = null, storeFn = null, relogioFn = null, avisosOn = true, timerAviso = null;   // injeções de teste
  function novoEstado(){ return { reg:{ esp:{}, solo:{}, ordem:[] }, carregado:false, sujo:false, sujoLeve:false, ultimo:-1e9, gravacoes:0, carregadas:0, erros:0, acum:0, observacoes:0 }; }
  let S = novoEstado();
  function src(nome){ return inj ? inj[nome] : window[nome]; }
  function agoraS(){ return relogioFn ? relogioFn() : Date.now() / 1000; }
  const tem = function(o, k){ return Object.prototype.hasOwnProperty.call(o, k); };
  // ---- catálogo (nomes) ----
  function catalogo(){
    const esp = {}, solo = {};
    GRUPOS.forEach(function(gr, gi){ const M = src(gr[1]); const e = (M && typeof M.especies === 'function') ? _g(function(){ return M.especies(); }, null) : null; if(e && typeof e === 'object') Object.keys(e).forEach(function(id){ if(ID_OK.test(id)) esp[id] = { nome:String((e[id] && e[id].nome) || id).slice(0, 40), g:gi }; }); });
    const SO = src('ECOLOGIA_SOLOS_V1'); const c = (SO && typeof SO.catalogo === 'function') ? _g(function(){ return SO.catalogo(); }, null) : null;
    if(c && typeof c === 'object') Object.keys(c).forEach(function(id){ if(ID_OK.test(id)) solo[id] = { nome:String((c[id] && c[id].nome) || id).slice(0, 40) }; });
    return { esp:esp, solo:solo };
  }
  // ---- save aditivo ----
  function storeLer(){ if(storeFn) return _g(storeFn.ler, null); return _g(function(){ return (typeof estadoJogador === 'object' && estadoJogador) ? estadoJogador[SAVE_CHAVE] : null; }, null); }
  function storeGravar(d){ if(storeFn) return !!_g(function(){ return storeFn.gravar(d); }, false); return _g(function(){ if(typeof estadoJogador !== 'object' || !estadoJogador) return false; estadoJogador[SAVE_CHAVE] = d; if(typeof salvarEstado === 'function') salvarEstado(); return true; }, false); }
  function serializar(){ const o = { v:SAVE_VER, esp:{}, solo:{}, ordem:S.reg.ordem.slice(-MAX_ID) }; Object.keys(S.reg.esp).forEach(function(k){ o.esp[k] = S.reg.esp[k]; }); Object.keys(S.reg.solo).forEach(function(k){ o.solo[k] = S.reg.solo[k]; }); return o; }
  function total(){ return Object.keys(S.reg.esp).length + Object.keys(S.reg.solo).length; }
  function carregarDe(d){
    if(!d || typeof d !== 'object' || d.v !== SAVE_VER) return 0; let n = 0;
    ['esp', 'solo'].forEach(function(t){
      const o = d[t]; if(!o || typeof o !== 'object' || Array.isArray(o)) return;
      Object.keys(o).slice(0, MAX_ID).forEach(function(id){ const v = o[id]; if(!ID_OK.test(id) || typeof v !== 'number' || !isFinite(v) || total() >= MAX_ID) return; S.reg[t][id] = Math.max(1, Math.min(MAX_VEZES, Math.floor(v))); n++; });
    });
    (Array.isArray(d.ordem) ? d.ordem : []).slice(-MAX_ID).forEach(function(s){ if(typeof s !== 'string') return; const m = /^(esp|solo):(.+)$/.exec(s); if(m && tem(S.reg[m[1]], m[2]) && S.reg.ordem.indexOf(s) < 0) S.reg.ordem.push(s); });
    return n;
  }
  function carregarSave(){ if(S.carregado || KILL_SAVE) return 0; S.carregado = true; const n = _g(function(){ return carregarDe(storeLer()); }, 0); S.carregadas += n; return n; }
  function salvar(forcar){
    if(KILL_SAVE || !S.carregado) return false;   // nunca grava antes de ler
    if(!S.sujo && !(forcar && S.sujoLeve)) return false;
    if(!forcar && agoraS() - S.ultimo < SAVE_INT_S) return false;
    const ok = storeGravar(serializar()); if(ok){ S.sujo = S.sujoLeve = false; S.ultimo = agoraS(); S.gravacoes++; } else S.erros++; return ok;
  }
  // ---- registro ----
  function registrar(tipo, id){
    if((tipo !== 'esp' && tipo !== 'solo') || typeof id !== 'string' || !ID_OK.test(id)) return false;
    carregarSave(); const t = S.reg[tipo];
    if(tem(t, id)){ if(t[id] < MAX_VEZES){ t[id]++; S.sujoLeve = true; } return false; }
    if(total() >= MAX_ID) return false;
    t[id] = 1; S.reg.ordem.push(tipo + ':' + id); if(S.reg.ordem.length > MAX_ID) S.reg.ordem.shift(); S.sujo = true;
    _g(function(){ aviso(tipo, id); }, 0); if(aberto()) _g(desenhar, 0); return true;
  }
  function vistas(m){
    const cfg = MUNDOS[m]; if(!cfg) return []; const M = src(GRUPOS[cfg.g][1]); if(!M || typeof M.listar !== 'function') return [];
    let alvo = m; if(cfg.hook){ const h = src(cfg.hook), L = typeof h === 'function' ? _g(h, null) : null; if(!L || !L.dentro || L.id === null || L.id === undefined) return []; alvo = L.id; }
    const l = _g(function(){ return M.listar(alvo); }, null); if(!Array.isArray(l)) return [];
    const v = {}; l.forEach(function(p){ if(p && typeof p.esp === 'string' && p.estagio !== 'semente' && ID_OK.test(p.esp)) v[p.esp] = 1; }); return Object.keys(v);
  }
  function observar(m){
    const cfg = MUNDOS[m]; if(!cfg) return 0; let n = 0; S.observacoes++;
    vistas(m).forEach(function(id){ if(registrar('esp', id)) n++; });
    if(cfg.g === 0){ const SO = src('ECOLOGIA_SOLOS_V1'), a = (SO && typeof SO.aqui === 'function') ? _g(function(){ return SO.aqui(); }, null) : null; if(a && typeof a.solo === 'string' && registrar('solo', a.solo)) n++; }
    salvar(false); return n;
  }
  // ---- aviso curto e painel (DOM) ----
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function tirarAviso(){ if(timerAviso){ clearTimeout(timerAviso); timerAviso = null; } const el = typeof document !== 'undefined' ? document.getElementById(ID_AVISO) : null; if(el && el.parentNode) el.parentNode.removeChild(el); }
  function aviso(tipo, id){
    if(!avisosOn || typeof document === 'undefined' || !document.body) return false; const c = catalogo(), it = (tipo === 'esp' ? c.esp : c.solo)[id]; tirarAviso();
    const el = document.createElement('div'); el.id = ID_AVISO; el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top,0px));z-index:99988;background:rgba(12,40,28,.92);color:#e8f5ee;font:13px/1.3 system-ui,sans-serif;padding:6px 12px;border-radius:14px;border:1px solid #3a7;pointer-events:none;max-width:80vw;text-align:center';
    el.textContent = '📖 Caderno: ' + (tipo === 'esp' ? 'nova planta — ' : 'novo solo — ') + (it ? it.nome : id); document.body.appendChild(el); timerAviso = setTimeout(tirarAviso, AVISO_MS); return true;
  }
  function aberto(){ return typeof document !== 'undefined' && !!document.getElementById(ID_PAINEL); }
  function resumo(){
    const c = catalogo(), idsE = Object.keys(c.esp), idsS = Object.keys(c.solo);
    const grupos = GRUPOS.map(function(gr, gi){ const ids = idsE.filter(function(id){ return c.esp[id].g === gi; }); return { titulo:gr[0], itens:ids.map(function(id){ return { id:id, nome:c.esp[id].nome, vezes:tem(S.reg.esp, id) ? S.reg.esp[id] : 0 }; }) }; });
    grupos.push({ titulo:'Solos', itens:idsS.map(function(id){ return { id:id, nome:c.solo[id].nome, vezes:tem(S.reg.solo, id) ? S.reg.solo[id] : 0 }; }) });
    return grupos;
  }
  function html(grupos){
    let h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>📖 Caderno da Natureza</b><button data-a="fechar">Fechar</button></div>';
    grupos.forEach(function(g){
      if(!g.itens.length) return; const ok = g.itens.filter(function(i){ return i.vezes > 0; }).length;
      h += '<div style="margin:6px 0 2px;font-weight:bold">' + esc(g.titulo) + ' <span style="opacity:.7;font-weight:normal">' + ok + '/' + g.itens.length + '</span></div>';
      g.itens.forEach(function(i){ h += '<div style="padding:1px 0;' + (i.vezes ? '' : 'opacity:.5') + '">' + (i.vezes ? '✔ ' + esc(i.nome) + ' <span style="opacity:.6">×' + i.vezes + '</span>' : '? ??? <span style="opacity:.7">(ainda não observada)</span>') + '</div>'; });
    });
    return h;
  }
  function desenhar(){ const el = document.getElementById(ID_PAINEL); if(!el) return false; carregarSave(); el.innerHTML = html(resumo()); return true; }
  function fechar(){ const el = typeof document !== 'undefined' ? document.getElementById(ID_PAINEL) : null; if(el && el.parentNode) el.parentNode.removeChild(el); return true; }
  function abrir(){
    if(typeof document === 'undefined' || !document.body) return false; if(aberto()) return true;
    const el = document.createElement('div'); el.id = ID_PAINEL;
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:62vh;overflow:auto;z-index:99989;background:rgba(12,18,16,.95);color:#e8f5ee;font:13px/1.4 system-ui,sans-serif;padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));border-top:2px solid #3a7;box-sizing:border-box';
    el.addEventListener('click', function(ev){ if(ev.target && ev.target.getAttribute && ev.target.getAttribute('data-a') === 'fechar') fechar(); });
    document.body.appendChild(el); desenhar(); return true;
  }
  function diagnostico(){ const c = catalogo(); return { versao:VERSAO, ativa:true, mundoAtual:_g(function(){ return E.mundoAtual(); }, null), carregado:S.carregado, especies:{ descobertas:Object.keys(S.reg.esp).length, total:Object.keys(c.esp).length }, solos:{ descobertas:Object.keys(S.reg.solo).length, total:Object.keys(c.solo).length }, observacoes:S.observacoes, gravacoes:S.gravacoes, erros:S.erros, saveLigado:!KILL_SAVE, assinaturaOk:typeof desassinar === 'function' }; }
  const desassinar = E && typeof E.assinar === 'function' ? E.assinar('caderno-e9b', {
    passo:function(id, dt){ S.acum += (typeof dt === 'number' && isFinite(dt) && dt > 0) ? Math.min(dt, 2) : 0; if(S.acum < OBS_S) return; S.acum = 0; observar(id); },
    aoSair:function(){ salvar(true); }
  }) : null;
  try{ if(typeof window.addEventListener === 'function') window.addEventListener('pagehide', function(){ salvar(true); }); }catch(_){}
  const API = { versao:VERSAO, registrar:registrar, observar:observar, resumo:resumo, diagnostico:diagnostico, abrir:abrir, fechar:fechar, aberto:aberto, salvar:salvar, serializar:serializar, carregar:carregarSave,
    avisos:function(v){ avisosOn = !!v; return avisosOn; },
    _fontes:function(o){ const a = inj; inj = (o && typeof o === 'object') ? o : null; return a; }, _store:function(o){ const a = storeFn; storeFn = (o && typeof o === 'object') ? o : null; return a; },
    _relogio:function(f){ const a = relogioFn; relogioFn = typeof f === 'function' ? f : null; return a; }, _estado:function(n){ const a = S; S = n === 'novo' ? novoEstado() : (n || S); return a; }, _carregarDe:carregarDe };
  window.ECOLOGIA_CADERNO_V1 = Object.freeze(API);
  window.ecologiaCadernoV375 = function(modo){
    if(modo === 'abrir') return abrir(); if(modo === 'fechar'){ fechar(); return false; }
    if(modo === 'json') return JSON.stringify({ diagnostico:diagnostico(), grupos:resumo() }, null, 1);
    return diagnostico();
  };
  // ---- testes ----
  window.testarEcologiaCadernoV375 = function(){
    const res = []; function t(nome, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } res.push({ t:nome, ok:ok }); }
    let relogio = 1000, guardado = null; const gravs = [];
    const antS = API._estado('novo'), antF = API._fontes(null), antSt = API._store({ ler:function(){ return guardado; }, gravar:function(d){ guardado = JSON.parse(JSON.stringify(d)); gravs.push(1); return true; } }), antR = API._relogio(function(){ return relogio; }), antAv = avisosOn;
    function fontes(extra){ const f = { ECOLOGIA_CICLO_V1:{ especies:function(){ return { 'capim-verde':{ nome:'Capim-verde' }, 'arbusto-nativo':{ nome:'Arbusto nativo' } }; }, listar:function(m){ return m === 'hub' ? [{ esp:'capim-verde', estagio:'adulta' }, { esp:'arbusto-nativo', estagio:'semente' }] : [{ esp:'capim-verde', estagio:'broto' }]; } },
      ECOLOGIA_CAVERNA_V1:{ especies:function(){ return { 'musgo-de-caverna':{ nome:'Musgo de caverna' } }; }, listar:function(id){ return id === 'cav1' ? [{ esp:'musgo-de-caverna', estagio:'jovem' }] : []; } },
      ECOLOGIA_SOLOS_V1:{ catalogo:function(){ return { canga:{ nome:'Canga' }, aluviao:{ nome:'Aluvião' } }; }, aqui:function(){ return { solo:'canga' }; } },
      cavernaV375:function(){ return { dentro:true, id:'cav1' }; } }; Object.keys(extra || {}).forEach(function(k){ f[k] = extra[k]; }); return f; }
    function zerar(){ API._estado('novo'); guardado = null; gravs.length = 0; relogio = 1000; }
    try{
      API._fontes(fontes()); avisosOn = false;
      t('hub: descobre espécie viva e ignora semente', function(){ zerar(); const n = observar('hub'); return n === 2 && tem(S.reg.esp, 'capim-verde') && !tem(S.reg.esp, 'arbusto-nativo'); });
      t('hub: registra o solo sob o avatar', function(){ return tem(S.reg.solo, 'canga'); });
      t('repetir não duplica, soma vezes', function(){ const n = observar('hub'); return n === 0 && S.reg.esp['capim-verde'] === 2 && S.reg.ordem.length === 2; });
      t('refúgio usa o mesmo grupo; mundo desconhecido = 0', function(){ zerar(); return observar('refugio') === 2 && observar('arena') === 0; });
      t('caverna: só dentro, com o id do gancho; sem solo', function(){ zerar(); const a = observar('caverna'); const ok = a === 1 && tem(S.reg.esp, 'musgo-de-caverna') && !tem(S.reg.solo, 'canga'); API._fontes(fontes({ cavernaV375:function(){ return { dentro:false, id:null }; } })); zerar(); const b = observar('caverna'); API._fontes(fontes()); return ok && b === 0; });
      t('ids inválidos e __proto__ são recusados', function(){ zerar(); return !registrar('esp', '__proto__') && !registrar('esp', 'A B') && !registrar('solo', '') && !registrar('x', 'ok') && !registrar('esp', 5) && total() === 0; });
      t('nome do catálogo vem dos módulos', function(){ const g = resumo(); const h = g.filter(function(x){ return x.titulo === 'Hub e Refúgio'; })[0]; return h && h.itens.some(function(i){ return i.nome === 'Capim-verde'; }) && g[g.length - 1].titulo === 'Solos'; });
      t('fonte que lança não quebra a observação', function(){ zerar(); API._fontes(fontes({ ECOLOGIA_CICLO_V1:{ especies:function(){ throw new Error('x'); }, listar:function(){ throw new Error('y'); } } })); const n = observar('hub'); API._fontes(fontes()); return n === 1 && tem(S.reg.solo, 'canga'); });
      t('sem módulo/sem E2: nada quebra', function(){ zerar(); API._fontes({}); const n = observar('hub'), c = Object.keys(catalogo().esp).length; API._fontes(fontes()); return n === 0 && c === 0; });
      t('NÃO grava antes de ler (forçar sem carga)', function(){ zerar(); guardado = { v:1, esp:{ 'capim-verde':3 }, solo:{}, ordem:['esp:capim-verde'] }; S.sujo = S.sujoLeve = true; const r = salvar(true); return r === false && gravs.length === 0 && guardado.esp['capim-verde'] === 3; });
      t('carga do save é saneada', function(){ zerar(); guardado = { v:1, esp:{ 'capim-verde':3, '__proto__':9, 'Ruim Id':2, 'texto':'x', 'nan':NaN, 'grande':99999999 }, solo:[1, 2], ordem:['esp:capim-verde', 'esp:inexistente', 5, 'solo:x'] }; carregarSave(); return S.reg.esp['capim-verde'] === 3 && S.reg.esp.grande === MAX_VEZES && !tem(S.reg.esp, 'Ruim Id') && !tem(S.reg.esp, 'texto') && !tem(S.reg.esp, 'nan') && Object.keys(S.reg.solo).length === 0 && S.reg.ordem.length === 1; });
      t('save com versão errada ou lixo não carrega', function(){ zerar(); guardado = { v:99, esp:{ 'capim-verde':1 } }; carregarSave(); const a = total(); zerar(); guardado = 'lixo'; carregarSave(); return a === 0 && total() === 0; });
      t('achado novo grava; ≤1 gravação/30 s; depois de 30 s grava de novo', function(){ zerar(); observar('hub'); const g1 = gravs.length; relogio += 5; registrar('esp', 'musgo-de-caverna'); salvar(false); const g2 = gravs.length; relogio += 31; salvar(false); const g3 = gravs.length; return g1 === 1 && g2 === 1 && g3 === 2; });
      t('contagem pura só grava forçado (aoSair/pagehide)', function(){ zerar(); observar('hub'); relogio += 40; const g = gravs.length; observar('hub'); relogio += 40; salvar(false); const sem = gravs.length; const f = salvar(true); return sem === g && f === true && gravs.length === g + 1 && guardado.esp['capim-verde'] === 2; });
      t('round-trip: o que grava volta igual', function(){ zerar(); observar('hub'); salvar(true); const e1 = JSON.stringify(serializar()); API._estado('novo'); carregarSave(); return JSON.stringify(serializar()) === e1 && total() === 2; });
      t('limite de ' + MAX_ID + ' registros', function(){ zerar(); carregarSave(); for(let i = 0; i < MAX_ID + 30; i++) registrar('esp', 'e' + i); return total() === MAX_ID && S.reg.ordem.length <= MAX_ID; });
      t('falha do armazenamento conta erro e mantém sujo', function(){ zerar(); const ant = API._store({ ler:function(){ return null; }, gravar:function(){ throw new Error('cheio'); } }); observar('hub'); relogio += 40; const r = salvar(false); const ok = r === false && S.erros >= 1 && S.sujo === true; API._store(ant); return ok; });
      t('diagnóstico coerente', function(){ zerar(); observar('hub'); const d = diagnostico(); return d.especies.descobertas === 1 && d.especies.total === 3 && d.solos.descobertas === 1 && d.solos.total === 2 && d.carregado === true; });
      t('não escreve em estadoJogador (store injetado)', function(){ return typeof window.estadoJogador !== 'object' || !window.estadoJogador || window.estadoJogador[SAVE_CHAVE] === undefined; });
      if(typeof document !== 'undefined' && document.body){
        t('painel: abre, mostra descobertas e "???" , fecha, não duplica', function(){ zerar(); observar('hub'); abrir(); abrir(); const n = document.querySelectorAll('#' + ID_PAINEL).length, tx = document.getElementById(ID_PAINEL).textContent; fechar(); return n === 1 && tx.indexOf('Capim-verde') >= 0 && tx.indexOf('???') >= 0 && tx.indexOf('1/2') >= 0 && !aberto(); });
        t('painel: botão Fechar remove', function(){ abrir(); document.getElementById(ID_PAINEL).querySelector('[data-a="fechar"]').click(); return !aberto(); });
        t('painel escapa HTML', function(){ return html([{ titulo:'<b>', itens:[{ id:'x', nome:'<i>&', vezes:1 }] }]).indexOf('<i>') < 0; });
        t('aviso aparece e some; avisos(false) desliga', function(){ avisosOn = true; zerar(); registrar('esp', 'capim-verde'); const a = !!document.getElementById(ID_AVISO); tirarAviso(); const b = !document.getElementById(ID_AVISO); avisosOn = false; registrar('esp', 'musgo-de-caverna'); const c = !document.getElementById(ID_AVISO); return a && b && c; });
        t('console: abrir/fechar/json', function(){ const a = window.ecologiaCadernoV375('abrir'); const j = JSON.parse(window.ecologiaCadernoV375('json')); window.ecologiaCadernoV375('fechar'); return a === true && Array.isArray(j.grupos) && !aberto(); });
      }
    } finally { tirarAviso(); fechar(); API._estado(antS); API._fontes(antF); API._store(antSt); API._relogio(antR); avisosOn = antAv; }
    const falhas = res.filter(function(r){ return !r.ok; }).map(function(r){ return r.t; }), ok = res.length - falhas.length;
    try{ console.log('testarEcologiaCadernoV375: ' + ok + '/' + res.length + (falhas.length ? ' FALHAS: ' + falhas.join(' | ') : '')); }catch(_){}
    return { ok:ok, total:res.length, falhas:falhas };
  };
})();
