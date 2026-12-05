
/* [HUD-LIMPO.2] Tela cheia automática em paisagem (celular/tablet) + HUD calmo. Kill-switches: ?telaCheia=off · ?hudCalmo=off · ?hudLimpo=off */
(function(){
  'use strict';
  if(window.HUB_TELA_LIMPA_V1) return;
  var Q = location.search || '', DE = document.documentElement;
  var API = {};
  /* ---------- tela cheia ---------- */
  var semFS = /[?&]telaCheia=off(?:&|$)/.test(Q) || /[?&]hudLimpo=off(?:&|$)/.test(Q);
  var req = DE.requestFullscreen || DE.webkitRequestFullscreen, sai = document.exitFullscreen || document.webkitExitFullscreen;
  var toque = false; try{ toque = matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)); }catch(_){}
  var KEY = 'hub_telacheia_off_v1', tentouNestaPaisagem = false, btn = null;
  function pref(){ try{ return localStorage.getItem(KEY) === '1'; }catch(_){ return false; } }
  function setPref(v){ try{ if(v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); }catch(_){} }
  function ativo(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function paisagem(){ return innerWidth > innerHeight; }
  function entrar(){
    if(!req || ativo()) return Promise.resolve(false);
    var p; try{ p = req.call(DE, { navigationUI:'hide' }); }catch(_){ try{ p = req.call(DE); }catch(e){ return Promise.resolve(false); } }
    return Promise.resolve(p).then(function(){ try{ if(screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape').catch(function(){}); }catch(_){} }).then(function(){ return true; }, function(){ return false; });
  }
  function sair(){ try{ if(sai) sai.call(document); }catch(_){} try{ if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); }catch(_){} }
  function icone(){ if(btn){ btn.textContent = ativo() ? '⤡' : '⛶'; btn.setAttribute('aria-label', ativo() ? 'Sair da tela cheia' : 'Entrar em tela cheia'); btn.title = btn.getAttribute('aria-label'); } }
  function montarBotao(){
    if(btn || !document.body) return;
    btn = document.createElement('button'); btn.id = 'hub-telacheia-btn'; btn.type = 'button';
    btn.addEventListener('click', function(ev){ ev.stopPropagation(); if(ativo()){ setPref(true); sair(); } else { setPref(false); entrar(); } });
    ['pointerdown', 'touchstart'].forEach(function(n){ btn.addEventListener(n, function(ev){ ev.stopPropagation(); }, { passive:true }); });
    document.body.appendChild(btn); icone();
  }
  function aoGesto(){
    if(semFS || !toque || !req || tentouNestaPaisagem || pref() || ativo() || !paisagem()) return;
    tentouNestaPaisagem = true; entrar();
  }
  if(!semFS && toque && req){
    DE.classList.add('hub-telacheia-ok');
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarBotao); else montarBotao();
    ['pointerup', 'touchend', 'click'].forEach(function(n){ document.addEventListener(n, aoGesto, { capture:true, passive:true }); });
    function mudou(){ icone(); if(!ativo() && paisagem()){ } }
    document.addEventListener('fullscreenchange', mudou); document.addEventListener('webkitfullscreenchange', mudou);
    window.addEventListener('orientationchange', function(){ tentouNestaPaisagem = false; });
    window.addEventListener('resize', function(){ if(!paisagem()) tentouNestaPaisagem = false; });
  }
  API.telaCheia = { suportado:!!req, toque:toque, ativo:ativo, entrar:entrar, sair:sair, desligado:semFS, preferenciaOff:pref, _setPref:setPref };

  /* ---------- HUD calmo ---------- */
  var semCalmo = /[?&]hudCalmo=off(?:&|$)/.test(Q) || /[?&]hudLimpo=off(?:&|$)/.test(Q);
  var IDS = ['hud-objetivo-atual', 'mq-caminho', 'painel-ambiente-hud', 'pae8-botao', 'btn-expedicao-e11', 'ecologia-atalho-v375', 'hud-progressao-estrelas-4f', 'trilhas-chip'];
  var ate = 0, chave = null, agora = function(){ return Date.now(); }, apagado = false, JANELA = 8000;
  function aplicar(v){ apagado = v; IDS.forEach(function(id){ var e = document.getElementById(id); if(e) e.classList.toggle('hl-apagado', v); }); }
  function tick(){
    if(DE.getAttribute('data-hub-perfil') !== 'paisagem' || DE.getAttribute('data-hub-limpo') === 'off'){ if(apagado) aplicar(false); return; }
    var o = document.getElementById('hud-objetivo-atual'), c = o ? String(o.textContent || '').replace(/[0-9]+(?:[.,][0-9]+)?\s?(?:m|km)\b/g, '#').replace(/[\u2190-\u21FF\u2B00-\u2BFF]/g, '').trim() : '';
    if(c !== chave){ chave = c; ate = agora() + JANELA; }
    aplicar(agora() > ate);
  }
  if(!semCalmo){
    ate = agora() + JANELA + 4000;
    setInterval(tick, 500);
    document.addEventListener('pointerdown', function(ev){ var t = ev.target; if(t && t.closest){ for(var i = 0; i < IDS.length; i++){ if(t.closest('#' + IDS[i])){ ate = agora() + JANELA; if(apagado) aplicar(false); return; } } } }, true);
  }
  API.calmo = { desligado:semCalmo, apagado:function(){ return apagado; }, ids:IDS.slice(), _agora:function(f){ agora = f || function(){ return Date.now(); }; }, _tick:tick, _acender:function(){ ate = agora() + JANELA; aplicar(false); } };
  window.HUB_TELA_LIMPA_V1 = Object.freeze(API);
})();
