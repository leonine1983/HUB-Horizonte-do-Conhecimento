
/*
 * 5.G — Equipamentos e raridade.
 *
 * Auditoria: o HUB já possuía raridade em CATALOGO_GALERIA/ITENS_CONSUMIVEIS,
 * hotbar, mochila e especialização por equipamento. Esta etapa NÃO cria uma
 * segunda mochila, segunda hotbar, segundo sistema de loot ou nova economia.
 * Apenas consolida a raridade dos itens realmente equipáveis, migra dados
 * antigos de forma defensiva e apresenta a qualidade do equipamento ativo.
 *
 * Regra de balanceamento: a raridade é metadado/progressão visual nesta etapa;
 * não altera dano, HP, preços ou custos existentes. Isso evita regressão em
 * armas já balanceadas e deixa os efeitos de raridade futuros plugáveis.
 */
(function instalarEquipamentosRaridade5G(){
  if(window.__equipamentosRaridade5G) return;
  const ORDEM=['comum','incomum','raro','epico','lendario','mitico'];
  const ROTULOS={comum:'COMUM',incomum:'INCOMUM',raro:'RARO',epico:'ÉPICO',lendario:'LENDÁRIO',mitico:'MÍTICO'};
  const estado={versao:1,ordem:ORDEM.slice(),normalizados:0,ativo:null,ts:Date.now()};
  function normalizarRaridade(v){
    const r=String(v||'comum').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
    return ORDEM.includes(r)?r:'comum';
  }
  function definirMetadado(item){
    if(!item || !item.id) return null;
    const r=normalizarRaridade(item.raridade);
    if(item.raridade!==r){ item.raridade=r; estado.normalizados++; }
    item.qualidadeEquipamento = ORDEM.indexOf(r)+1;
    return r;
  }
  function obterDef(id){
    if(!id) return null;
    if(typeof CATALOGO_GALERIA!=='undefined'){
      const c=CATALOGO_GALERIA.find(i=>i.id===id);
      if(c) return c;
    }
    if(typeof ITENS_CONSUMIVEIS!=='undefined' && ITENS_CONSUMIVEIS[id]){
      return Object.assign({id},ITENS_CONSUMIVEIS[id]);
    }
    return null;
  }
  function itemEquipavel(id){
    const d=obterDef(id);
    return !!(d && (d.tipo==='arma'||d.tipo==='ferramenta'));
  }
  function nomeRaridade(r){return ROTULOS[normalizarRaridade(r)];}
  function atualizarAtivo(){
    let id=null;
    if(typeof estadoJogador!=='undefined') id=estadoJogador.armaEquipada||estadoJogador.ferramentaEquipada||null;
    const d=obterDef(id);
    if(!d || !itemEquipavel(id)){
      estado.ativo=null;
      const hud=document.getElementById('hud-raridade-5g'); if(hud) hud.style.display='none';
      return;
    }
    const r=definirMetadado(d);
    estado.ativo={id:d.id,nome:d.nome||d.id,raridade:r,qualidade:ORDEM.indexOf(r)+1,tipo:d.tipo};
    const hud=document.getElementById('hud-raridade-5g');
    if(hud){
      hud.style.display='block';
      hud.innerHTML='<span class="rar5g-nome">'+(d.icone||'⚔️')+' '+(d.nome||d.id)+'</span><span class="rar5g-'+r+'">★ '+nomeRaridade(r)+' ★</span>';
    }
  }
  function auditarCatalogo(){
    if(typeof CATALOGO_GALERIA!=='undefined'){
      for(const item of CATALOGO_GALERIA){
        if(item && (item.tipo==='arma'||item.tipo==='ferramenta')) definirMetadado(item);
      }
    }
    if(typeof ITENS_CONSUMIVEIS!=='undefined'){
      // Consumíveis mantêm a própria raridade; somente normalizamos o campo.
      for(const id of Object.keys(ITENS_CONSUMIVEIS)){
        const d=ITENS_CONSUMIVEIS[id]; if(d && d.raridade) d.raridade=normalizarRaridade(d.raridade);
      }
    }
  }
  function inicializar(){
    auditarCatalogo();
    atualizarAtivo();
    estado.ts=Date.now();
  }
  const hud=document.createElement('div'); hud.id='hud-raridade-5g'; document.body.appendChild(hud);
  window.__equipamentosRaridade5G=estado;
  window.obterRaridadeEquipamento5G=function(id){ const d=obterDef(id); return d?normalizarRaridade(d.raridade):null; };
  window.obterQualidadeEquipamento5G=function(id){ const r=window.obterRaridadeEquipamento5G(id); return r?ORDEM.indexOf(r)+1:0; };
  window.atualizarRaridadeEquipamento5G=atualizarAtivo;
  window.diagnosticarEquipamentosRaridade5G=function(){
    return {versao:estado.versao,normalizados:estado.normalizados,ativo:estado.ativo,ordem:ORDEM.slice(),ts:estado.ts};
  };
  inicializar();
  // Atualização barata: acompanha trocas pela hotbar/equipamento sem criar
  // novo input nem modificar o loop de combate.
  let ultimoId='';
  function tick(){
    const id=(typeof estadoJogador!=='undefined')?(estadoJogador.armaEquipada||estadoJogador.ferramentaEquipada||''):'';
    if(id!==ultimoId){ ultimoId=id; atualizarAtivo(); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
