
(function(){
  let timer5D = 0;
  let ultimoAviso5D = -Infinity;
  function objetoMontariaValido5D(obj){
    return !!(obj && obj.position && Number.isFinite(obj.position.x) &&
      Number.isFinite(obj.position.y) && Number.isFinite(obj.position.z));
  }
  function limparMontariaInvalida5D(ref, mensagem){
    if(!ref || !ref.montando) return;
    ref.montando = false;
    if(ref.obj && ref.obj.position){
      // Se a referência ainda existe mas sua posição ficou inválida, não a
      // removemos: preserva o objeto e deixa o sistema normal reposicioná-lo.
      if(!Number.isFinite(ref.obj.position.x) || !Number.isFinite(ref.obj.position.y) || !Number.isFinite(ref.obj.position.z)){
        try{
          const px = grupoAvatar && grupoAvatar.position ? grupoAvatar.position.x : 0;
          const pz = grupoAvatar && grupoAvatar.position ? grupoAvatar.position.z : 0;
          const py = (typeof alturaTerreno === 'function') ? alturaTerreno(px,pz) : 0;
          ref.obj.position.set(px, py, pz);
        }catch(e){ /* guarda defensiva: não interromper o loop */ }
      }
    }
    if(typeof mostrarToast === 'function' && performance.now()-ultimoAviso5D>2500){
      ultimoAviso5D=performance.now(); mostrarToast(mensagem || 'Montaria reajustada.');
    }
  }
  function auditarMontariasECompanheiros5D(){
    try{
      const montadas = [
        {ref:montariaJogador, nome:'cavalo'},
        {ref:montariaJacareJogador, nome:'jacaré'},
        {ref:montariaDragaoJogador, nome:'dragão'}
      ].filter(x=>x.ref && x.ref.montando);
      // Invariante permanente: somente uma montaria pode estar ativa.
      if(montadas.length>1){
        // Preserva a prioridade já existente: dragão > jacaré > cavalo.
        const prioridade = {dragão:3, jacaré:2, cavalo:1};
        montadas.sort((a,b)=>prioridade[b.nome]-prioridade[a.nome]);
        for(let i=1;i<montadas.length;i++) montadas[i].ref.montando=false;
      }
      for(const item of [
        {ref:montariaJogador, nome:'cavalo'},
        {ref:montariaJacareJogador, nome:'jacaré'},
        {ref:montariaDragaoJogador, nome:'dragão'}
      ]){
        if(item.ref && item.ref.montando && !objetoMontariaValido5D(item.ref.obj)){
          item.ref.montando=false;
          if(item.nome==='dragão' && typeof voando !== 'undefined') voando=false;
          if(typeof mostrarToast==='function' && performance.now()-ultimoAviso5D>2500){
            ultimoAviso5D=performance.now(); mostrarToast('⚠️ Montaria reajustada com segurança.');
          }
        }
      }
      // O companheiro continua sendo uma entidade da fauna/IA existente.
      // Aqui apenas recuperamos referências órfãs e normalizamos comando.
      if(typeof recuperarReferenciaLoboAtivo==='function') recuperarReferenciaLoboAtivo();
      if(typeof normalizarComandoLoboAliado==='function' && typeof loboAtivo!=='undefined' && loboAtivo){
        normalizarComandoLoboAliado(loboAtivo);
      }
      if(typeof loboAtivo!=='undefined' && loboAtivo && (!loboAtivo.obj || loboAtivo.obj.parent!==cena)){
        if(typeof loboAtivo.domesticado!=='undefined') loboAtivo.domesticado=true;
        loboAtivo=null;
        if(typeof loboDomesticadoProximo!=='undefined') loboDomesticadoProximo=null;
      }
      window.__auditoriaMontariasCompanheiros5D={
        montariaAtiva: montadas.length>0 ? montadas[0].nome : null,
        totalMontariasAtivas: montadas.length,
        loboAtivoValido: !!(typeof loboAtivo!=='undefined' && loboAtivo && loboAtivo.obj && loboAtivo.obj.parent===cena),
        comandosCompanheiro: (typeof COMANDOS_LOBO_ALIADO!=='undefined') ? COMANDOS_LOBO_ALIADO.slice() : [],
        ts:Date.now()
      };
    }catch(erro){
      console.warn('[ADVENTURE][COMPANHEIRO] auditoria 5D protegida:', erro);
    }
  }
  window.auditarMontariasECompanheiros5D=auditarMontariasECompanheiros5D;
  window.atualizarMontariasCompanheiros5D=function(delta){
    timer5D -= Math.max(0, Number(delta)||0);
    if(timer5D>0) return;
    timer5D=0.5;
    auditarMontariasECompanheiros5D();
  };
})();
