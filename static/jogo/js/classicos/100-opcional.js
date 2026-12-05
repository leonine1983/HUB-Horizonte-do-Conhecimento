
/* [v375.210 · PLAT-M10] Painel de medição OPCIONAL, somente leitura. Liga com ?percursoDiag=1 OU com 3 toques rápidos no canto superior esquerdo da tela (20% × 12%) — útil quando o arquivo abre por content:// sem query string. Os mesmos 3 toques desligam. Sem ativar, só existe um listener de toque. */
(function(){
  'use strict';
  var painel = null, parar = false;
  function criar(){
    var av = window.grupoAvatar, P = window.__HUB_PONTE_V375, A = window.PERCURSOS_HUB_V375; if(!av || !P) return;
    var el = document.createElement('div'); painel = el; parar = false;
    el.style.cssText = 'position:fixed;left:4px;top:60px;z-index:99999;background:rgba(0,0,0,.7);color:#fff;font:11px/1.3 monospace;padding:4px 6px;border-radius:4px;pointer-events:none;white-space:pre';
    document.body.appendChild(el);
    var frames = 0, t0 = performance.now(), fps = 0, minFps = 999, ft = t0, maxFt = 0, lentos = 0, total = 0;
    var sy = null, sx = 0, sz = 0, apex = 0, em = false, ult = { apex:0, alc:0, queda:0 }, py = av.position.y, quedaIni = null, quedaMax = 0, picoY = 0;
    function f(t){
      if(parar) return;
      frames++; total++; var dt = t - ft; ft = t; if(dt > maxFt) maxFt = dt; if(dt > 100) lentos++;
      if(t - t0 >= 1000){ fps = frames * 1000 / (t - t0); if(fps < minFps) minFps = fps; frames = 0; t0 = t; }
      var y = av.position.y, vy = y - py; py = y; if(y > picoY) picoY = y;
      if(!em && vy > 0.02){ em = true; sy = y - vy; sx = av.position.x; sz = av.position.z; apex = y; }
      if(em){ if(y > apex) apex = y; if(vy <= 0 && y <= sy + 0.05){ em = false; ult = { apex:apex - sy, alc:Math.hypot(av.position.x - sx, av.position.z - sz), queda:ult.queda }; } }
      if(vy < -0.05){ if(quedaIni === null) quedaIni = y - vy; } else if(quedaIni !== null && vy >= -0.01){ var q = quedaIni - y; if(q > 0.5){ ult.queda = q; if(q > quedaMax) quedaMax = q; } quedaIni = null; }
      var dg = A && A.diagnostico ? A.diagnostico() : {}; var ms = dg.montados ? Object.keys(dg.montados) : [];
      el.textContent = 'FPS ' + fps.toFixed(0) + ' (min ' + (minFps === 999 ? '-' : minFps.toFixed(0)) + ') frame máx ' + maxFt.toFixed(0) + 'ms · >100ms: ' + lentos + '/' + total + '\n' +
        'pos ' + av.position.x.toFixed(1) + ',' + av.position.y.toFixed(1) + ',' + av.position.z.toFixed(1) + ' · pico y ' + picoY.toFixed(1) + '\n' +
        'salto: altura ' + ult.apex.toFixed(1) + ' u · alcance ' + ult.alc.toFixed(1) + ' u\n' +
        'queda: última ' + ult.queda.toFixed(1) + ' · maior ' + quedaMax.toFixed(1) + ' u\n' +
        'percursos: ' + (ms.length ? ms.join(', ') : 'nenhum') + ' · falhas ' + (dg.falhas || 0);
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function alternar(){ try{ if(painel){ parar = true; painel.remove(); painel = null; } else criar(); }catch(_){} }
  try{
    var toques = [];
    document.addEventListener('pointerdown', function(e){
      var w = window.innerWidth || 1, hh = window.innerHeight || 1;
      if(e.clientX > w * 0.2 || e.clientY > hh * 0.12) { toques.length = 0; return; }
      var n = Date.now(); toques.push(n); toques = toques.filter(function(t){ return n - t < 1200; });
      if(toques.length >= 3){ toques.length = 0; alternar(); }
    }, true);
    function esperar(k){ if(window.__RA_JOGO_PRONTO && window.grupoAvatar && window.__HUB_PONTE_V375){ if(/[?&]percursoDiag=1(?:&|$)/.test(location.search || '')) criar(); } else if(k < 600) setTimeout(function(){ esperar(k + 1); }, 500); }
    esperar(0);
  }catch(_){}
})();
