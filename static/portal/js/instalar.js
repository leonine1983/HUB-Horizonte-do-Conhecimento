/* Página /instalar/: detecta o aparelho, destaca o cartão certo, oferece "Instalar" quando o navegador permitir
   (Android/Windows) e copia o link. Sem dependências; nada inline (a CSP do site é script-src 'self'). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ua = navigator.userAgent || '';

  function detectar() {
    if (/OculusBrowser|Quest/i.test(ua)) return 'quest';           // o Quest também diz "Android": testar primeiro
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iphone';
    if (/Android/i.test(ua)) return 'android';
    if (/Windows/i.test(ua)) return 'windows';
    return 'computador';                                           // Mac/Linux: Chrome e Edge instalam como no Windows
  }
  var plat = detectar();
  var NOMES = { quest: 'Meta Quest', iphone: 'iPhone/iPad', android: 'Android', windows: 'Windows', computador: 'computador' };
  var alvo = plat === 'computador' ? 'windows' : plat;

  var instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var jogo = $('abrir-jogo');
  // iPhone grava a página aberta no momento (nem sempre o start_url do manifesto): se abrir instalado aqui, segue para o jogo.
  if (instalado && jogo && !/[?&]ficar=1/.test(location.search)) { location.replace(jogo.href); return; }

  var aviso = $('aviso-plataforma');
  if (aviso) { aviso.textContent = 'Detectamos: ' + NOMES[plat] + '. O passo a passo certo está em destaque abaixo.'; aviso.hidden = false; }
  var grade = $('grade-plataformas'), cartao = $('p-' + alvo);
  if (grade && cartao) { cartao.classList.add('destaque'); grade.insertBefore(cartao, grade.firstChild); }
  if (document.body) document.body.setAttribute('data-plataforma', plat);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw-horizonte.js', { scope: '/' }).catch(function () { /* sem SW, o atalho manual continua valendo */ });
  }

  var evento = null, btn = $('btn-instalar');
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); evento = e;
    if (btn) btn.hidden = false;
  });
  if (btn) btn.addEventListener('click', function () {
    if (!evento) return;
    evento.prompt();
    evento.userChoice.finally(function () { evento = null; btn.hidden = true; });
  });
  window.addEventListener('appinstalled', function () { if ($('aviso-instalado')) $('aviso-instalado').hidden = false; });

  var copiar = $('btn-copiar'), campo = $('link-instalar');
  if (copiar && campo) copiar.addEventListener('click', function () {
    function ok() { copiar.textContent = 'Copiado!'; setTimeout(function () { copiar.textContent = 'Copiar link'; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(campo.value).then(ok, function () { campo.select(); });
    else { campo.select(); try { document.execCommand('copy'); ok(); } catch (e) { /* seleção já feita */ } }
  });
})();
