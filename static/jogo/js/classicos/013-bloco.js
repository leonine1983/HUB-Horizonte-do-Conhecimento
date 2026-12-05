
function ajustarTopoAcoesTequePorAlturaRealDoDock(){
  try{
    const dock = document.getElementById('dock-direita');
    if(!dock) return;
    const rect = dock.getBoundingClientRect();
    const alvoPelaAlturaDoDock = rect.bottom + 24;
    const alvoMinimoAntigo = window.innerHeight * 0.3; // mantém o 0.3*vh original em telas altas
    const topoFinal = Math.max(alvoPelaAlturaDoDock, alvoMinimoAntigo);
    document.documentElement.style.setProperty('--topo-acoes-toque', topoFinal + 'px');
  }catch(erroAjusteTopoAcoesToque){
    // fallback do CSS (6 botões) continua valendo.
  }
}
document.addEventListener('DOMContentLoaded', ajustarTopoAcoesTequePorAlturaRealDoDock);
window.addEventListener('resize', ajustarTopoAcoesTequePorAlturaRealDoDock);
window.addEventListener('orientationchange', ()=>{
  setTimeout(ajustarTopoAcoesTequePorAlturaRealDoDock, 150);
});
if(document.readyState !== 'loading') ajustarTopoAcoesTequePorAlturaRealDoDock();
// orientationchange.
//
function inicializarGavetasDock(){
  const dockEsquerdaEl = document.getElementById('dock-esquerda');
  const dockDireitaEl = document.getElementById('dock-direita');
  const botaoMaisDockEsquerda = document.getElementById('botao-mais-dock-esquerda');
  const botaoMaisDockDireita = document.getElementById('botao-mais-dock-direita');
  function alternarGavetaDock(dockEl, botaoToggle){
    if(!dockEl || !botaoToggle) return;
    const abrindo = !dockEl.classList.contains('gaveta-aberta');
    dockEl.classList.toggle('gaveta-aberta', abrindo);
    botaoToggle.textContent = abrindo ? '➖' : '➕';
    botaoToggle.title = abrindo ? 'Menos opções' : 'Mais opções';
    ajustarTopoAcoesTequePorAlturaRealDoDock();
  }
  if(botaoMaisDockEsquerda) botaoMaisDockEsquerda.addEventListener('click', ()=> alternarGavetaDock(dockEsquerdaEl, botaoMaisDockEsquerda));
  if(botaoMaisDockDireita) botaoMaisDockDireita.addEventListener('click', ()=> alternarGavetaDock(dockDireitaEl, botaoMaisDockDireita));
}
if(document.readyState !== 'loading'){
  inicializarGavetasDock();
} else {
  document.addEventListener('DOMContentLoaded', inicializarGavetasDock);
}
