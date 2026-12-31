
(function instalarMundoSombrio4E(){
  if(window.__mundoSombrio4E) return;
  const estado4e = window.__mundoSombrio4E = {
    ativos:new Map(), descobertos:new Set(), proximo:null, ultimoToast:0
  };
  const chaveEstado='mundoSombrio4EDescobertos';
  try{
    estadoJogador[chaveEstado] = Array.isArray(estadoJogador[chaveEstado]) ? estadoJogador[chaveEstado] : [];
    estado4e.descobertos = new Set(estadoJogador[chaveEstado]);
  }catch(e){}
  const TIPOS=[
    {id:'caverna',nome:'Caverna Sombria',icone:'🕳️',cor:0x33264f,recompensa:1},
    {id:'rio',nome:'Rio Negro',icone:'🌊',cor:0x263c68,recompensa:1},
    {id:'cristal',nome:'Veio de Cristais',icone:'💎',cor:0x8c5cff,recompensa:2},
    {id:'cidade',nome:'Cidade Abandonada',icone:'🏚️',cor:0x5d5666,recompensa:2},
    {id:'mina',nome:'Mina Esquecida',icone:'⛏️',cor:0x65503c,recompensa:2},
    {id:'templo',nome:'Templo Velado',icone:'🏛️',cor:0x55426e,recompensa:3},
    {id:'lava',nome:'Veia de Lava',icone:'🌋',cor:0x8c2f22,recompensa:2},
    {id:'criatura',nome:'Criatura Rara',icone:'👁️',cor:0x7b5aa8,recompensa:3},
    {id:'monstro',nome:'Monstro Sombrio',icone:'👹',cor:0x4b294f,recompensa:3},
    {id:'chefe',nome:'Santuário do Chefe',icone:'☠️',cor:0x3b233f,recompensa:5},
    {id:'tesouro',nome:'Tesouro Velado',icone:'🧰',cor:0xa07a2c,recompensa:4},
    {id:'portal',nome:'Portal Sombrio',icone:'🌀',cor:0x7040b8,recompensa:3}
  ];
  function hash2(a,b){let n=(a*374761393+b*668265263)|0;n=(n^(n>>>13))*1274126177|0;return ((n^(n>>>16))>>>0)/4294967296;}
  function gerarDef(ix,iz){
    const h=hash2(ix,iz);
    if(h>0.20) return null; // ~20% das células recebem um ponto, procedural
    const t=TIPOS[Math.floor(hash2(ix+17,iz-31)*TIPOS.length)];
    const ox=(hash2(ix+101,iz+7)-.5)*18;
    const oz=(hash2(ix-41,iz+53)-.5)*18;
    const x=ix*48+ox, z=iz*48+oz;
    return {id:`4e_${t.id}_${ix}_${iz}`,ix,iz,x,z,t};
  }
  function criarVisual(d){
    const g=new THREE.Group();
    const m=new THREE.MeshStandardMaterial({color:d.t.cor,roughness:.82,metalness:.08,emissive:d.t.cor,emissiveIntensity:.12});
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.35,.22,8),m); base.position.y=.12; g.add(base);
    if(d.t.id==='rio'){
      const a=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,4.2),new THREE.MeshStandardMaterial({color:0x182c52,roughness:.45,metalness:.05})); a.position.y=.16; g.add(a);
    }else if(d.t.id==='cristal'){
      for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.34+.12*i,0),m);c.position.set((i-1)*.48,.55,(i%2-.5)*.42);c.rotation.z=.2*i;g.add(c);}
    }else if(d.t.id==='lava'){
      const l=new THREE.Mesh(new THREE.CylinderGeometry(.75,.95,.12,10),new THREE.MeshStandardMaterial({color:0xff5a24,emissive:0xff3210,emissiveIntensity:1.2,roughness:.5}));l.position.y=.25;g.add(l);
    }else if(d.t.id==='cidade'||d.t.id==='mina'||d.t.id==='templo'){
      for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.55,.8+.25*(i%2),.55),m);b.position.set((i-1)*.7,.5,((i%2)-.5)*.65);g.add(b);}
    }else if(d.t.id==='portal'||d.t.id==='chefe'){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.78,.12,8,16),m);ring.position.y=.85;ring.rotation.x=Math.PI/2;g.add(ring);
      const core=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),m);core.position.y=.85;g.add(core);
    }else{
      const p=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),m);p.position.y=.62;g.add(p);
    }
    g.position.set(d.x, (typeof alturaTerrenoAvatar==='function'?alturaTerrenoAvatar(d.x,d.z):0)+.02, d.z);
    cena.add(g); d.mesh=g; estado4e.ativos.set(d.id,d); return d; // [ajuste modular] sem isto, cada quadro criava tudo de novo
  }
  function remover(d){ /* [ajuste modular] leva junto a estrutura, a luz e os selos do ponto */ if(d?.fisico){cena.remove(d.fisico);d.fisico.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();});d.fisico=null;} if(d?._selos295){d._selos295.forEach(o=>{cena.remove(o);o.geometry.dispose();o.material.dispose();});d._selos295=null;} window.__mundoSombrio4EFisico?.pontos.delete(d?.id);if(d?.mesh){cena.remove(d.mesh);d.mesh.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();});}estado4e.ativos.delete(d.id);}
  function atualizarStreaming(){
    if(!grupoAvatar?.position) return;
    const cx=Math.floor(grupoAvatar.position.x/48), cz=Math.floor(grupoAvatar.position.z/48);
    const desejados=new Map();
    for(let iz=cz-3;iz<=cz+3;iz++) for(let ix=cx-3;ix<=cx+3;ix++){
      const d=gerarDef(ix,iz); if(d && !estado4e.descobertos.has(d.id)) desejados.set(d.id,d);
    }
    for(const d of desejados.values()) if(!estado4e.ativos.has(d.id)) criarVisual(d);
    for(const [id,d] of estado4e.ativos) if(!desejados.has(id)) remover(d);
  }
  function iniciarEncontro(d){
    if(!d || d.encontroAtivo) return false;
    d.encontroAtivo=true;
    // Combate real reaproveitando o mesmo pipeline de malignos, armas, HP,
    // IA, dano, recompensa e remoção. O Mundo Sombrio apenas fornece o
    // gatilho/contexto; não cria um segundo sistema de combate.
    if(d.t.id==='monstro' || d.t.id==='criatura' || d.t.id==='chefe'){
      const subtipo = d.t.id==='chefe' ? 'cavaleiro_sombrio' : (d.t.id==='criatura' ? 'sombra' : 'zumbi');
      const ent = (typeof spawnMaligno==='function') ? spawnMaligno({
        x:d.x, z:d.z, y:(typeof alturaTerreno==='function'?alturaTerreno(d.x,d.z):0),
        subtipo, procedural:true, biomaProcedural:'mundo_sombrio',
        ecologiaProcedural:'mundo_sombrio', ecologiaMultiplicador:1
      }) : null;
      if(ent){
        ent.ia.hp = Math.round((ent.ia.hp||30) * (d.t.id==='chefe' ? 4 : d.t.id==='criatura' ? 1.8 : 2.2));
        ent.ia.hpMax = ent.ia.hp;
        ent.ia.perfilMundoSombrio = d.t.id;
        ent.item.nome = d.t.id==='chefe' ? 'Guardião do Mundo Sombrio' : (d.t.id==='criatura' ? 'Criatura Rara Sombria' : 'Monstro Sombrio');
        if(ent.ia.sprite?.userData?.atualizarTexto) ent.ia.sprite.userData.atualizarTexto('👹 '+ent.item.nome);
        d.entidadeCombate=ent;
        if(typeof mostrarToast==='function') mostrarToast(`${d.t.icone} ${ent.item.nome} apareceu!`);
        return true;
      }
    }
    // Pontos de exploração continuam sendo descobertas simples.
    descobrir(d);
    return true;
  }
  function descobrir(d){
    if(estado4e.descobertos.has(d.id)) return;
    estado4e.descobertos.add(d.id); estadoJogador[chaveEstado]=[...estado4e.descobertos];
    const r=d.t.recompensa||1; estadoJogador.estrelas=(estadoJogador.estrelas||0)+r;
    if(typeof atualizarCreditosHUD==='function') atualizarCreditosHUD();
    if(typeof explodirEstrelas==='function' && d.mesh) explodirEstrelas(d.mesh.position.clone(),d.t.cor);
    if(typeof salvarEstado==='function') salvarEstado();
    if(typeof mostrarToast==='function') mostrarToast(`${d.t.icone} ${d.t.nome} descoberto! +${r} ⭐`);
    remover(d); estado4e.proximo=null;
  }
  const atualizar = atualizarStreaming;
  estado4e.atualizar=atualizar;
  estado4e.animar=(delta)=>{for(const d of estado4e.ativos.values()) if(d.mesh){d.mesh.position.y=(typeof alturaTerrenoAvatar==='function'?alturaTerrenoAvatar(d.x,d.z):d.mesh.position.y)+.02;d.mesh.children.forEach((o,i)=>{if(o.type==='Mesh'&&i>0)o.rotation.y+=(delta||0)*(.25+i*.03);});}};
  estado4e.ativar=()=>{if(!estado4e.proximo)return false;return iniciarEncontro(estado4e.proximo);};
  estado4e.tipos=TIPOS;
  console.info('[ADVENTURE] [WORLD EVENT] Fase 4.E instalada — Mundo Sombrio procedural. v373.299');
})();
