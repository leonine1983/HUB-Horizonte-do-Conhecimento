
(function () {
  'use strict';
  window.obterEncerramentoAuditoria373369 = function () {
    var checks = {
      documentoPronto: document.readyState === 'complete' || document.readyState === 'interactive',
      possuiCanvas: document.querySelectorAll('canvas').length > 0,
      possuiHud: !!document.getElementById('hud'),
      possuiControlesToque: !!document.getElementById('controle-toque'),
      possuiDockDireita: !!document.getElementById('dock-direita'),
      possuiPainelAmbiente: !!document.getElementById('painel-ambiente-hud'),
      auditoriaAnteriorDisponivel: typeof window.obterFechamentoAuditoria373368 === 'function'
    };
    var total = Object.keys(checks).length;
    var aprovados = Object.keys(checks).filter(function (key) { return checks[key]; }).length;
    return { versao: 'v373.369', tipo: 'passiva', aprovados: aprovados, total: total, checks: checks };
  };
})();
