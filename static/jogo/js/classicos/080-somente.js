
/* [v375.164 · EV10b] v375DiagnosticoGeral() — SOMENTE LEITURA: resume os módulos V375 (existe, kill-switch, mundo atual, loops cancelável/ativo, tamanho do save por chave). Não escreve estado/save, sem timers/listeners. Kill-switch: ?diagnosticoV375=off. */
(function(){
  'use strict';
  if(window.v375DiagnosticoGeral) return;
  try{ if(/[?&]diagnosticoV375=off/.test(location.search)) return; }catch(_){}
  const MODS = [['criaturasMundoV375','CRIATURAS_MUNDO_V375'],['ferramentaAlcanceV375','FERRAMENTA_ALCANCE_V375'],['recursosV375','RECURSOS_V375'],['plataformasV375','PLATAFORMAS_V375'],['progressaoV375','PROGRESSAO_V375'],['construcaoV375','CONSTRUCAO_V375'],['chefesV375','CHEFES_V375'],['missoesV375','MISSOES_V375'],['acontecimentosV375','ACONTECIMENTOS_V375'],['mundosV375','MUNDOS_V375']];
  const SAVE = ['descobertasCriaturasV375','recursosV375','desafiosPlataformaV375','progressaoV375','construcaoV375','chefesV375','missoesV375','acontecimentosV375'];
  function _g(f){ try{ return f(); }catch(_){ return undefined; } }
  function tam(v){ const s = _g(function(){ return JSON.stringify(v); }); return typeof s === 'string' ? s.length : 0; }
  function diag(){
    const q = _g(function(){ return location.search; }) || '', o = { modulos:{}, save:{}, loops:{ cancelaveis:0, semControle:[] }, avisos:[] };
    MODS.forEach(function(p){
      const M = window[p[1]], r = { existe:!!M, killSwitch:new RegExp('[?&]' + p[0] + '=off').test(q), loop:null };
      if(M){
        if(typeof M._rafAtivo === 'function'){ r.loop = !!_g(function(){ return M._rafAtivo(); }); r.parar = typeof M._parar === 'function'; }
        const d = typeof M.diagnostico === 'function' ? _g(function(){ return M.diagnostico(); }) : undefined; r.diagnosticoOk = d !== undefined;
      } else o.avisos.push('ausente:' + p[1]);
      o.modulos[p[1]] = r; if(r.loop === null && M) o.loops.semControle.push(p[1]); else if(r.loop !== null) o.loops.cancelaveis++;
    });
    const E = _g(function(){ return estadoJogador; });
    if(E && typeof E === 'object'){ let tot = 0; SAVE.forEach(function(k){ const n = (E[k] === undefined) ? 0 : tam(E[k]); o.save[k] = n; tot += n; }); o.save._totalV375 = tot; o.save._estadoJogador = tam(E); }
    else o.avisos.push('estadoJogador_ilegivel');
    o.save._localStorage = _g(function(){ const s = localStorage.getItem('zonas_conhecimento_save_v2'); return s ? s.length : 0; }) || 0;
    o.mundo = _g(function(){ return window.MUNDOS_V375 ? window.MUNDOS_V375.atual() : null; }) || null;
    o.cenaFilhos = _g(function(){ return cena.children.length; }); if(o.cenaFilhos === undefined) o.cenaFilhos = null;
    return o;
  }
  window.v375DiagnosticoGeral = diag;
  window.testarDiagnosticoGeralV375 = function(){
    const R = [], t = function(n, ok){ R.push({ n:n, ok:!!ok }); }, bak = {};
    MODS.forEach(function(p){ bak[p[1]] = window[p[1]]; });
    try{
      MODS.forEach(function(p){ delete window[p[1]]; });
      let d = diag(); t('sem módulos: não lança, lista avisos', d.avisos.length >= MODS.length && Object.keys(d.modulos).length === MODS.length && d.loops.cancelaveis === 0);
      window.CHEFES_V375 = { diagnostico:function(){ return { a:1 }; }, _rafAtivo:function(){ return true; }, _parar:function(){} };
      window.MISSOES_V375 = { diagnostico:function(){ throw new Error('x'); }, _rafAtivo:function(){ return false; } };
      window.RECURSOS_V375 = { diagnostico:function(){ return {}; } };
      d = diag();
      t('loop cancelável detectado (ativo/inativo)', d.modulos.CHEFES_V375.loop === true && d.modulos.CHEFES_V375.parar === true && d.modulos.MISSOES_V375.loop === false && d.loops.cancelaveis === 2);
      t('módulo sem controle de loop listado', d.loops.semControle.indexOf('RECURSOS_V375') >= 0 && d.loops.semControle.indexOf('CHEFES_V375') < 0);
      t('diagnostico() que lança vira diagnosticoOk=false, sem exceção', d.modulos.MISSOES_V375.diagnosticoOk === false && d.modulos.CHEFES_V375.diagnosticoOk === true);
      t('resultado é só leitura (JSON puro)', (function(){ try{ return typeof JSON.stringify(d) === 'string'; }catch(_){ return false; } })());
      t('tam() saneia valores não serializáveis', tam(undefined) === 0 && tam({ a:1 }) === 7 && (function(){ const c = {}; c.c = c; return tam(c) === 0; })());
    } finally { MODS.forEach(function(p){ if(bak[p[1]] === undefined) delete window[p[1]]; else window[p[1]] = bak[p[1]]; }); }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[DIAG-GERAL V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:ok, total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
