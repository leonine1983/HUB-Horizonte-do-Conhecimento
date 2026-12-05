
(function(){
  window.diagnosticarClimaPerformance5H2 = function(){
    return {
      versao:'v373.363',
      mobile:!!ehDispositivoTouch,
      renderMs:typeof _msRender5H==='number'?_msRender5H:null,
      throttle30Hz:!!ehDispositivoTouch && typeof _msRender5H==='number' && _msRender5H>33.3,
      regra:'somente partículas visuais do clima; gameplay permanece por frame'
    };
  };
})();
