
(function instalarDiaNoite4H(){
  if(window.__diaNoite4H) return;
  const estado=window.__diaNoite4H={
    tempoNoite:0,
    diaContabilizado:null,
    recompensa:2,
    meta:20,
    concluida:false
  };
  const hud=document.createElement('div'); hud.id='hud-ciclo-4h';
  hud.innerHTML='<div class="titulo" id="ciclo4h-titulo"></div><div class="sub" id="ciclo4h-sub"></div>';
  document.body.appendChild(hud); estado.hud=hud;
  const titulo=hud.querySelector('#ciclo4h-titulo'), sub=hud.querySelector('#ciclo4h-sub');
  function ehNoite(){ return typeof ehNoiteDeSpawn==='function' ? ehNoiteDeSpawn() : (typeof faseAtual==='string' && faseAtual==='noite'); }
  function diaAtual(){ return (typeof diaAtualJogo==='number' && Number.isFinite(diaAtualJogo)) ? diaAtualJogo : 0; }
  function estaAoArLivre(){
    return !(typeof dentroDeCasa!=='undefined' && dentroDeCasa) &&
           !(typeof dentroExocraft!=='undefined' && dentroExocraft) &&
           !(typeof dentroBarco!=='undefined' && dentroBarco) &&
           !(typeof nadando!=='undefined' && nadando);
  }
  function resetarSeNovoDia(){
    const d=diaAtual();
    if(estado.diaContabilizado!==d){
      estado.diaContabilizado=d;
      estado.tempoNoite=0;
      estado.concluida=false;
    }
  }
  function concluir(){
    if(estado.concluida) return;
    estado.concluida=true;
    const valor=estado.recompensa;
    if(typeof estadoJogador!=='undefined'){
      estadoJogador.estrelas=(Number(estadoJogador.estrelas)||0)+valor;
      if(typeof atualizarCreditosHUD==='function') atualizarCreditosHUD();
      if(typeof salvarEstado==='function') salvarEstado();
    }
    if(typeof mostrarToast==='function') mostrarToast('🌙 Noite explorada! +'+valor+' ⭐');
  }
  function atualizar(delta){
    resetarSeNovoDia();
    const noite=ehNoite();
    if(!noite || !estaAoArLivre()){
      if(!noite){ estado.tempoNoite=0; }
      hud.style.display='none';
      return;
    }
    hud.style.display='block';
    if(estado.concluida){
      titulo.textContent='🌙 Exploração noturna';
      sub.textContent='Concluída hoje • aproveite a noite';
      return;
    }
    estado.tempoNoite += Math.min(Number.isFinite(delta)?delta:0,.1);
    const restante=Math.max(0,estado.meta-estado.tempoNoite);
    titulo.textContent='🌙 Exploração noturna';
    sub.textContent='Fique ao ar livre por '+Math.ceil(restante)+'s • +'+estado.recompensa+' ⭐';
    if(estado.tempoNoite>=estado.meta) concluir();
  }
  estado.atualizar=atualizar;
  console.info('[ADVENTURE] [DAY/NIGHT] Fase 4.H — atividade de exploração noturna. v373.302');
})();
