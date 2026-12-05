
(function(){
  'use strict';
  const versao = 'v373.367';
  window.obterConsolidacaoAuditoria373367 = function(){
    const auditoria = typeof window.obterAuditoriaPassiva373366 === 'function'
      ? window.obterAuditoriaPassiva373366() : null;
    const gate = typeof window.diagnosticarGateValidacao373364 === 'function'
      ? window.diagnosticarGateValidacao373364() : null;
    return {
      versao,
      auditoria373366: auditoria,
      gate373364: gate,
      fontesDisponiveis: {
        auditoria373366: !!auditoria,
        gate373364: !!gate
      },
      regra: 'consolidação somente leitura; não altera gameplay, input, câmera, física, IA, chunks, clima ou salvamento',
      proximaAcao: 'executar no navegador e registrar o resultado antes de qualquer mudança funcional'
    };
  };
})();
