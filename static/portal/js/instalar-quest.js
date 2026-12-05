/* Página /quest/: registra o service worker, oferece "Instalar" quando o navegador permitir e copia o link. Sem dependências. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ua = navigator.userAgent || '';
  var noQuest = /OculusBrowser|Quest/i.test(ua);
  var instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  if ($('aviso-quest')) $('aviso-quest').hidden = !noQuest;
  if ($('aviso-pc')) $('aviso-pc').hidden = noQuest;
  if ($('aviso-instalado')) $('aviso-instalado').hidden = !instalado;

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw-horizonte.js', { scope: '/' }).catch(function () { /* sem SW o atalho por favorito continua valendo */ });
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

  var copiar = $('btn-copiar'), campo = $('link-quest');
  if (copiar && campo) copiar.addEventListener('click', function () {
    function ok() { copiar.textContent = 'Copiado!'; setTimeout(function () { copiar.textContent = 'Copiar link'; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(campo.value).then(ok, function () { campo.select(); });
    else { campo.select(); try { document.execCommand('copy'); ok(); } catch (e) { /* seleção já feita */ } }
  });
})();
