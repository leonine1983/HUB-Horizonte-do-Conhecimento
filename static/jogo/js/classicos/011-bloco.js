
(function(){
  var T = document.getElementById('tela-carregamento'); if(!T) return;
  var C = { versao: 'v374.121', ligado: true, montado: false, estado: 'espera', marcos: [], erros: [], t0: 0, tClique: 0, tipI: 0, tipId: null, rodou: false, adiar: true };
  function $(id){ return document.getElementById(id); }
  function agora(){ return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function linha(txt, erro){ var l = $('rc-tec'); if(!l) return; var d = document.createElement('div'); d.className = 'rc-lin' + (erro ? ' rc-erro' : ''); d.textContent = txt; l.appendChild(d); l.scrollTop = l.scrollHeight; }
  function rotuloTec(){ var b = $('rc-tec-btn'); if(b) b.textContent = 'Detalhes técnicos' + (C.erros.length ? ' (' + C.erros.length + (C.erros.length === 1 ? ' aviso)' : ' avisos)') : ''); }
  function montar(){
    if(C.montado) return;
    var h = '<div class="rc-i" aria-hidden="true"><div class="ra-logo-hub"><i>H</i><i>U</i><i>B</i></div><div class="ra-logo-sub">Horizonte do Conhecimento</div></div>'
      + '<div class="rc-i rc-status" id="rc-status" role="status" aria-live="polite">Preparando…</div>'
      + '<div class="rc-i rc-barra" id="rc-barra" role="progressbar" aria-label="Carregamento do jogo" aria-valuetext="Carregando"><div class="rc-fill" id="rc-fill"></div></div>'
      + '<div class="rc-i rc-dica" id="rc-dica"></div>'
      + '<div class="rc-i rc-acoes"><button class="rc-btn" id="rc-recarregar" type="button" hidden>Recarregar</button><button class="rc-link" id="rc-tec-btn" type="button" aria-expanded="false" aria-controls="rc-tec">Detalhes técnicos</button><button class="rc-link" id="rc-copiar" type="button" hidden>Copiar detalhes</button></div>'
      + '<div class="rc-i rc-tec" id="rc-tec" hidden tabindex="0" aria-label="Detalhes técnicos do carregamento"></div>';
    T.insertAdjacentHTML('beforeend', h);
    T.classList.add('rc-novo');
    $('rc-tec-btn').addEventListener('click', function(){ var p = $('rc-tec'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', String(!p.hidden)); $('rc-copiar').hidden = p.hidden; });
    $('rc-copiar').addEventListener('click', function(){ var b = this, t = C.relatorio(); try{ navigator.clipboard.writeText(t).then(function(){ b.textContent = 'Copiado ✔'; }, function(){ b.textContent = 'Não foi possível copiar'; }); }catch(e){ b.textContent = 'Não foi possível copiar'; } });
    $('rc-recarregar').addEventListener('click', function(){ try{ location.reload(); }catch(e){} });
    C.montado = true;
  }
  function estadoUI(est, texto){
    C.estado = est; var b = $('rc-barra'), s = $('rc-status'); if(!b) return;
    b.classList.remove('rc-pronto', 'rc-falhou'); if(est === 'pronto') b.classList.add('rc-pronto'); if(est === 'falhou') b.classList.add('rc-falhou');
    b.setAttribute('aria-valuetext', est === 'pronto' ? 'Pronto' : est === 'falhou' ? 'Falhou' : 'Carregando');
    if(est === 'pronto') b.setAttribute('aria-valuenow', '100'); else b.removeAttribute('aria-valuenow');
    if(s && texto) s.textContent = texto;
  }
  function onErro(ev){ if(C.estado !== 'carregando') return; var m = (ev && ev.message) ? ev.message + (ev.lineno ? ' @' + ev.lineno : '') : String(ev && ev.reason && (ev.reason.message || ev.reason) || 'erro'); C.erros.push(m.slice(0, 300)); linha('⚠ ' + m.slice(0, 300), true); rotuloTec(); }
  window.addEventListener('error', onErro); window.addEventListener('unhandledrejection', onErro);
  C.ativo = function(){ return C.ligado && C.montado && document.getElementById('tela-carregamento') === T; };
  C.mostrar = function(){ if(!C.montado) return; C.tClique = agora(); estadoUI('preparando', 'Preparando o jogo…'); };
  C.marco = function(rotulo){ var t = agora(), d = C.t0 ? Math.round(t - C.t0) : 0; C.marcos.push({ r: String(rotulo), ms: d }); linha('+' + d + ' ms · ' + rotulo); };
  C.aoIniciar = function(dicas){
    if(!C.montado) return; C.t0 = agora(); estadoUI('carregando', 'Montando o mundo…');
    linha('Tela pintada +' + Math.round(C.t0 - (C.tClique || C.t0)) + ' ms após o toque em JOGAR');
    var el = $('rc-dica'), lista = (dicas && dicas.length) ? dicas : []; if(!el || !lista.length) return;
    C.tipI = Math.floor(Math.random() * lista.length); el.textContent = lista[C.tipI];
    if(C.tipId) clearInterval(C.tipId); C.tipId = setInterval(function(){ if(!$('rc-dica')){ clearInterval(C.tipId); return; } C.tipI = (C.tipI + 1) % lista.length; $('rc-dica').textContent = lista[C.tipI]; }, 4500);
  };
  C.concluir = function(fechar){
    if(C.estado !== 'carregando'){ fechar(); return; }
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      C.marco('Primeiro quadro desenhado'); linha('Total: ' + Math.round(agora() - C.t0) + ' ms'); estadoUI('pronto', 'Pronto');
      if(C.tipId){ clearInterval(C.tipId); C.tipId = null; }
      setTimeout(fechar, 300);
    }); });
  };
  C.falhou = function(err){
    var m = String(err && (err.stack || err.message) || err).slice(0, 600); C.erros.push(m); linha('✖ ' + m, true); rotuloTec();
    if(C.tipId){ clearInterval(C.tipId); C.tipId = null; }
    estadoUI('falhou', 'Não foi possível abrir o jogo'); var d = $('rc-dica'); if(d) d.textContent = 'Toque em Recarregar. Se repetir, copie os detalhes técnicos e mande para quem cuida do jogo.';
    var r = $('rc-recarregar'); if(r){ r.hidden = false; try{ r.focus({ preventScroll: true }); }catch(e){} }
    var p = $('rc-tec'); if(p && p.hidden){ p.hidden = false; $('rc-tec-btn').setAttribute('aria-expanded', 'true'); $('rc-copiar').hidden = false; }
  };
  C.depoisDePintar = function(fn){
    C.mostrar(); C.rodou = false;
    var roda = function(){ if(C.rodou) return; C.rodou = true; fn(); };
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(roda, document.getElementById('ra-menu') ? 350 : 0); }); });
    setTimeout(roda, 2500);   // rede de segurança (ex.: aba em segundo plano não dispara rAF)
  };
  C.relatorio = function(){
    var l = ['HUB carregamento ' + C.versao, 'estado: ' + C.estado, 'tela: ' + innerWidth + 'x' + innerHeight + ' dpr ' + (window.devicePixelRatio || 1), 'navegador: ' + String(navigator.userAgent).slice(0, 160)];
    C.marcos.forEach(function(x){ l.push('+' + x.ms + ' ms · ' + x.r); }); C.erros.forEach(function(e){ l.push('ERRO: ' + e); }); return l.join('\n');
  };
  window.RA_CARGA = C;
  window.cargaNova = function(on){ on = on !== false; C.ligado = on; T.classList.toggle('rc-novo', on && C.montado); return C.ligado; };
  window.diagnosticarCarga = function(){ var r = { versao: C.versao, ligado: C.ligado, estado: C.estado, marcos: C.marcos.length, erros: C.erros.length }; try{ console.log('[CARGA E5]', r); }catch(e){} return r; };
  window.autoTesteCarga = function(){
    var f = [], ok = function(c, m){ if(!c) f.push(m); };
    try{
      ok(C.montado && $('rc-barra') && $('rc-status') && $('rc-tec'), 'estrutura montada');
      ok(C.ativo() === true, 'ativo');
      var n = C.marcos.length, ne = C.erros.length, est = C.estado; C.marco('__teste__'); ok(C.marcos.length === n + 1, 'marco registra'); C.marcos.pop(); var l = $('rc-tec'); if(l && l.lastChild) l.removeChild(l.lastChild);
      ok(C.relatorio().indexOf('HUB carregamento') === 0, 'relatório');
      ok(window.cargaNova(false) === false && !T.classList.contains('rc-novo'), 'kill-switch desliga'); ok(C.ativo() === false, 'ativo falso desligado');
      ok(window.cargaNova(true) === true && T.classList.contains('rc-novo'), 'kill-switch religa');
      ok(C.erros.length === ne && C.estado === est, 'sem efeito colateral');
    }catch(e){ f.push('exceção: ' + e); }
    return { passou: f.length === 0, falhas: f };
  };
  montar();
})();
