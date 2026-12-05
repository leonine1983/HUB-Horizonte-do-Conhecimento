
window.obterFechamentoAuditoria373368 = function () {
  var ids = [
    'canvas', 'hud', 'controle-toque', 'dock-direita',
    'joystick-base', 'painel-ambiente-hud'
  ];
  var encontrados = {};
  ids.forEach(function (id) {
    encontrados[id] = !!document.getElementById(id);
  });
  return {
    versao: 'v373.368',
    pronto: document.readyState === 'complete' || document.readyState === 'interactive',
    canvas: document.querySelectorAll('canvas').length,
    elementos: encontrados,
    auditoriaAnterior: typeof window.obterConsolidacaoAuditoria373367 === 'function',
    observacao: 'Leitura passiva; nenhum estado do jogo foi modificado.'
  };
};
