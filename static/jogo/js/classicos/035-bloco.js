
(function(){
  'use strict';
  const versao = 'v373.364';
  window.obterChecklistValidacao373364 = function(){
    const itens = [];
    itens.push({item:'renderer', ok:typeof renderer!=='undefined' && !!renderer});
    itens.push({item:'cena', ok:typeof cena!=='undefined' && !!cena});
    itens.push({item:'camera', ok:typeof camera!=='undefined' && !!camera});
    itens.push({item:'estadoJogador', ok:typeof estadoJogador!=='undefined' && !!estadoJogador});
    itens.push({item:'animarInterno', ok:typeof animarInterno==='function'});
    itens.push({item:'atualizarClima', ok:typeof atualizarClima==='function'});
    itens.push({item:'diagnosticarPerformanceMobile5H', ok:typeof window.diagnosticarPerformanceMobile5H==='function'});
    itens.push({item:'diagnosticarClimaPerformance5H2', ok:typeof window.diagnosticarClimaPerformance5H2==='function'});
    itens.push({item:'salvarEstado', ok:typeof salvarEstado==='function'});
    itens.push({item:'controle de input existente', ok:(
      typeof MobileInputController==='function' ||
      typeof window.MobileInputController==='function' ||
      typeof processarInput==='function' ||
      typeof window.processarInput==='function'
    )});
    return {versao, itens, total:itens.length, aprovados:itens.filter(x=>x.ok).length};
  };
  window.diagnosticarGateValidacao373364 = function(){
    const checklist = window.obterChecklistValidacao373364();
    const clima = typeof window.diagnosticarClimaPerformance5H2==='function'
      ? window.diagnosticarClimaPerformance5H2() : null;
    const perf = typeof window.diagnosticarPerformanceMobile5H==='function'
      ? window.diagnosticarPerformanceMobile5H() : null;
    return {
      versao,
      checklist,
      clima,
      performance:perf,
      conclusao:
        checklist.aprovados===checklist.total
          ? 'pronto para validação manual/real'
          : 'há dependência interna a revisar antes da validação',
      regra:'este gate apenas diagnostica; não altera gameplay, input, câmera, física, IA, chunks, clima ou salvamento'
    };
  };
})();
