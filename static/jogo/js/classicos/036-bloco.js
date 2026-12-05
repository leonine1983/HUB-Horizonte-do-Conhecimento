
(function(){
  'use strict';
  const versao = 'v373.366';
  const existe = (seletor) => !!document.querySelector(seletor);
  window.obterAuditoriaPassiva373366 = function(){
    const canvas = document.querySelectorAll('canvas');
    const idsEsperados = [
      'hud',
      'controle-toque',
      'dock-direita',
      'joystick-base',
      'painel-ambiente-hud'
    ];
    const dom = idsEsperados.map((id) => ({
      item: 'elemento #' + id,
      ok: existe('#' + id)
    }));
    return {
      versao,
      documentoPronto: document.readyState === 'complete' || document.readyState === 'interactive',
      canvasEncontrados: canvas.length,
      dom,
      funcoesDiagnostico: {
        checklistAnterior: typeof window.obterChecklistValidacao373364 === 'function',
        gateAnterior: typeof window.diagnosticarGateValidacao373364 === 'function',
        clima: typeof window.diagnosticarClimaPerformance5H2 === 'function',
        performance: typeof window.diagnosticarPerformanceMobile5H === 'function'
      },
      regra: 'auditoria somente leitura; não altera gameplay, input, câmera, física, IA, chunks, clima ou salvamento'
    };
  };
})();
