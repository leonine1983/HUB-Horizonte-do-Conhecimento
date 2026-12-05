
/* [v375.190 · ECO-E9a] ECOLOGIA_OBSERVACAO_V1 — PAINEL DE OBSERVAÇÃO (só leitura). coletar() chama cada diagnóstico existente dentro de try/catch (módulo ausente/erro = seção "indisponível", nunca quebra) e achata só valores simples (≤ 16 por seção, 2 casas decimais). O painel é uma folha inferior (DOM) com seções recolhíveis; não cria malhas, não escreve em estadoJogador, não altera nenhum módulo. Kill-switch: ?ecologiaObservacaoV375=off. */
(function(){
  'use strict';
  if(window.ECOLOGIA_OBSERVACAO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaObservacaoV375=off/.test(_g(function(){ return location.search; }, ''));
  try{ window.ECOLOGIA_OBSERVACAO_ATIVA = !KILL; }catch(_){}
  if(KILL) return;
  const ID_PAINEL = 'ecologia-observacao-v375', MAX_ITENS = 16, INTERVALO_MS = 1500;
  // seções: [titulo, funcaoDeConsole, soDentroDe (opcional)]
  const SECOES = [
    ['Gerenciador (E2)', 'ecologiaDiagnosticoV375'], ['Solo (E3)', 'ecologiaSolosV375'], ['Aqui: solo e nutrientes (E6a)', 'ecologiaNutrientesAquiV375'],
    ['Plantas (E5)', 'ecologiaCicloV375'], ['Vegetação visual (E4)', 'ecologiaVegetacaoV375'], ['Nutrientes (E6a)', 'ecologiaNutrientesV375'],
    ['Chuva (E6b)', 'ecologiaChuvaV375'], ['Pisoteio (E6c-a)', 'ecologiaPisoteioV375'], ['Fauna (E6c-b)', 'ecologiaFaunaV375'],
    ['Fogo e corte (E6d)', 'ecologiaFogoV375'], ['Regeneração (E8)', 'ecologiaRegeneracaoV375'],
    ['Caverna (E7a)', 'ecologiaCavernaV375'], ['Oceano (E7b)', 'ecologiaOceanoV375'], ['Caverna submersa (E7c)', 'ecologiaSubmersaV375']
  ];
  let fontes = null;   // teste: { nomeDaFuncao: fn }
  function chamar(nome){ const f = fontes ? fontes[nome] : window[nome]; if(typeof f !== 'function') return { ok:false, motivo:'ausente' }; try{ return { ok:true, v:f() }; }catch(e){ return { ok:false, motivo:'erro: ' + String(e && e.message || e).slice(0, 60) }; } }
  function fmt(v){
    if(typeof v === 'number') return isFinite(v) ? String(Math.round(v * 100) / 100) : '—';
    if(typeof v === 'boolean') return v ? 'sim' : 'não';
    if(v === null || v === undefined) return '—';
    const s = String(v); return s.length > 40 ? s.slice(0, 39) + '…' : s;
  }
  // achata só valores simples (profundidade ≤ 3), ignora chaves "_x" e listas longas
  function achatar(o, pre, prof, out){
    if(out.length >= MAX_ITENS || o === null || typeof o !== 'object') return out;
    const ks = Object.keys(o);
    for(let i = 0; i < ks.length && out.length < MAX_ITENS; i++){
      const k = ks[i]; if(k.charAt(0) === '_') continue; const v = o[k], nome = pre ? pre + '.' + k : k;
      if(v === null || typeof v !== 'object'){ if(typeof v !== 'function') out.push([nome, fmt(v)]); }
      else if(Array.isArray(v)){ out.push([nome, v.length + ' item(ns)']); }
      else if(prof < 3){ achatar(v, nome, prof + 1, out); }
    }
    return out;
  }
  function coletar(){
    const snap = { versao:VERSAO, hora:new Date().toISOString(), mundo:null, secoes:[] };
    const d = chamar('ecologiaDiagnosticoV375'); if(d.ok && d.v && typeof d.v === 'object') snap.mundo = d.v.mundoAtual !== undefined ? d.v.mundoAtual : (d.v.mundo !== undefined ? d.v.mundo : null);
    SECOES.forEach(function(s){
      const r = chamar(s[1]);
      if(!r.ok){ snap.secoes.push({ titulo:s[0], fonte:s[1], ok:false, motivo:r.motivo, itens:[] }); return; }
      const itens = (r.v && typeof r.v === 'object') ? achatar(r.v, '', 0, []) : [['valor', fmt(r.v)]];
      snap.secoes.push({ titulo:s[0], fonte:s[1], ok:true, motivo:null, itens:itens });
    });
    return snap;
  }
  // ---- painel (DOM) ----
  let timer = null, abertas = {}, statusMsg = '';
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function html(snap){
    let h = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><b>🌿 Observação · mundo: ' + esc(snap.mundo === null ? 'nenhum' : snap.mundo) + '</b><span><button data-a="copiar" style="margin-right:6px">Copiar JSON</button><button data-a="fechar">Fechar</button></span></div>';
    if(statusMsg) h += '<div style="color:#9fe;margin-bottom:6px">' + esc(statusMsg) + '</div>';
    snap.secoes.forEach(function(s, i){
      h += '<details data-t="' + i + '"' + (abertas[s.titulo] ? ' open' : '') + ' style="margin:3px 0"><summary style="cursor:pointer">' + esc(s.titulo) + (s.ok ? '' : ' <i style="opacity:.6">(' + esc(s.motivo) + ')</i>') + '</summary>';
      if(s.ok) h += '<table style="width:100%;border-collapse:collapse;font-size:11px">' + s.itens.map(function(p){ return '<tr><td style="opacity:.7;padding:1px 6px 1px 0;word-break:break-all">' + esc(p[0]) + '</td><td style="text-align:right">' + esc(p[1]) + '</td></tr>'; }).join('') + '</table>';
      h += '</details>';
    });
    return h;
  }
  function desenhar(){
    const el = document.getElementById(ID_PAINEL); if(!el) return null;
    const snap = coletar(); el.querySelector('[data-corpo]').innerHTML = html(snap); return snap;
  }
  function copiar(){
    const txt = JSON.stringify(coletar(), null, 1);
    const ok = function(){ statusMsg = 'JSON copiado.'; desenhar(); }, falha = function(){ statusMsg = 'Não foi possível copiar (use ecologiaObservarV375("json")).'; desenhar(); };
    try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(ok, falha); return; } }catch(_){}
    falha();
  }
  function fechar(){
    if(timer){ clearInterval(timer); timer = null; }
    const el = typeof document !== 'undefined' ? document.getElementById(ID_PAINEL) : null; if(el && el.parentNode) el.parentNode.removeChild(el);
    statusMsg = ''; return true;
  }
  function aberto(){ return typeof document !== 'undefined' && !!document.getElementById(ID_PAINEL); }
  function abrir(){
    if(typeof document === 'undefined' || !document.body) return false; if(aberto()) return true;
    const el = document.createElement('div'); el.id = ID_PAINEL;
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:62vh;overflow:auto;z-index:99990;background:rgba(12,18,16,.94);color:#e8f5ee;font:12px/1.35 system-ui,sans-serif;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));border-top:2px solid #3a7;box-sizing:border-box';
    el.innerHTML = '<div data-corpo></div>';
    el.addEventListener('click', function(ev){ const a = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-a'); if(a === 'fechar') fechar(); else if(a === 'copiar') copiar(); });
    el.addEventListener('toggle', function(ev){ const d = ev.target; if(d && d.tagName === 'DETAILS'){ const t = d.querySelector('summary'); if(t){ const nome = t.firstChild ? t.firstChild.textContent : ''; if(d.open) abertas[nome] = true; else delete abertas[nome]; } } }, true);
    document.body.appendChild(el); desenhar();
    timer = setInterval(function(){ if(!aberto()){ fechar(); return; } if(document.hidden) return; if(el.querySelector('summary:active')) return; desenhar(); }, INTERVALO_MS);
    return true;
  }
  window.ecologiaObservarV375 = function(modo){
    if(modo === 'json') return JSON.stringify(coletar(), null, 1);
    if(modo === 'dados') return coletar();
    if(modo === 'fechar'){ fechar(); return false; }
    if(aberto()){ fechar(); return false; } return abrir();
  };
  const API = { versao:VERSAO, coletar:coletar, achatar:function(o){ return achatar(o, '', 0, []); }, abrir:abrir, fechar:fechar, aberto:aberto, secoes:function(){ return SECOES.map(function(s){ return s.slice(); }); },
    _fontes:function(o){ const a = fontes; fontes = (o && typeof o === 'object') ? o : null; return a; } };
  window.ECOLOGIA_OBSERVACAO_V1 = Object.freeze(API);
  // ---- testes ----
  window.testarEcologiaObservacaoV375 = function(){
    const res = []; function t(nome, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } res.push({ t:nome, ok:ok }); }
    const ant = API._fontes({
      ecologiaDiagnosticoV375: function(){ return { mundoAtual:'hub', ativa:true }; },
      ecologiaCicloV375: function(){ return { passos:3, mundos:{ hub:{ total:4, semente:1 } }, lista:[1,2,3], _x:1, f:function(){}, nulo:null }; },
      ecologiaFogoV375: function(){ throw new Error('boom'); }
    });
    try{
      const s = coletar();
      t('snapshot tem versão, hora e mundo', function(){ return s.versao === VERSAO && typeof s.hora === 'string' && s.mundo === 'hub'; });
      t('uma seção por fonte registrada', function(){ return s.secoes.length === SECOES.length; });
      t('fonte ausente → indisponível sem quebrar', function(){ const x = s.secoes.filter(function(q){ return q.fonte === 'ecologiaChuvaV375'; })[0]; return x && x.ok === false && x.motivo === 'ausente'; });
      t('fonte que lança → erro isolado', function(){ const x = s.secoes.filter(function(q){ return q.fonte === 'ecologiaFogoV375'; })[0]; return x && x.ok === false && /^erro/.test(x.motivo); });
      t('achata aninhado, lista vira contagem, ignora _x, função e nulo vira —', function(){ const x = s.secoes.filter(function(q){ return q.fonte === 'ecologiaCicloV375'; })[0], m = {}; x.itens.forEach(function(p){ m[p[0]] = p[1]; }); return m.passos === '3' && m['mundos.hub.total'] === '4' && m.lista === '3 item(ns)' && m._x === undefined && m.f === undefined && m.nulo === '—'; });
      t('limite de itens por seção', function(){ const o = {}; for(let i = 0; i < 40; i++) o['k' + i] = i; return API.achatar(o).length === MAX_ITENS; });
      t('números: 2 casas, NaN/Infinity → —, texto longo cortado', function(){ const m = {}; API.achatar({ a:1.23456, b:NaN, c:Infinity, d:new Array(80).join('x') }).forEach(function(p){ m[p[0]] = p[1]; }); return m.a === '1.23' && m.b === '—' && m.c === '—' && m.d.length === 40; });
      t('snapshot é JSON serializável', function(){ return JSON.parse(JSON.stringify(s)).secoes.length === s.secoes.length; });
      t('html escapa conteúdo', function(){ const h = html({ mundo:'<b>', secoes:[{ titulo:'<i>', ok:true, motivo:null, itens:[['<x>', '&']] }] }); return h.indexOf('<x>') < 0 && h.indexOf('&lt;x&gt;') >= 0 && h.indexOf('&amp;') >= 0; });
      t('sem DOM: abrir devolve false sem quebrar', function(){ return typeof document !== 'undefined' ? true : (abrir() === false && aberto() === false); });
      if(typeof document !== 'undefined' && document.body){
        t('abrir cria o painel e fechar remove', function(){ const a = abrir(), b = aberto(); fechar(); return a === true && b === true && aberto() === false; });
        t('abrir duas vezes não duplica', function(){ abrir(); abrir(); const n = document.querySelectorAll('#' + ID_PAINEL).length; fechar(); return n === 1; });
        t('painel mostra mundo e seções', function(){ abrir(); const tx = document.getElementById(ID_PAINEL).textContent; fechar(); return tx.indexOf('hub') >= 0 && tx.indexOf('Plantas (E5)') >= 0; });
        t('botão Fechar remove o painel e para o timer', function(){ abrir(); document.getElementById(ID_PAINEL).querySelector('[data-a="fechar"]').click(); return aberto() === false && timer === null; });
        t('ecologiaObservarV375 alterna abre/fecha', function(){ const a = window.ecologiaObservarV375(), b = window.ecologiaObservarV375(); return a === true && b === false && !aberto(); });
      }
      t('não escreve em estadoJogador', function(){ return typeof window.estadoJogador !== 'object' || !window.estadoJogador || window.estadoJogador.ecologiaObservacaoV375 === undefined; });
    } finally { fechar(); API._fontes(ant); }
    const falhas = res.filter(function(r){ return !r.ok; }).map(function(r){ return r.t; }), ok = res.length - falhas.length;
    try{ console.log('testarEcologiaObservacaoV375: ' + ok + '/' + res.length + (falhas.length ? ' FALHAS: ' + falhas.join(' | ') : '')); }catch(_){}
    return { ok:ok, total:res.length, falhas:falhas };
  };
})();
