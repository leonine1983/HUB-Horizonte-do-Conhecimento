
(function instalarEventosDinamicos4G(){
  if(window.__eventosDinamicos4G) return;
  const estado=window.__eventosDinamicos4G={proximoEm:35+Math.random()*25,ativo:null,contador:0};
  const hud=document.createElement('div'); hud.id='hud-eventos-dinamicos-4g';
  hud.innerHTML='<div class="titulo" id="evento4g-titulo"></div><div class="sub" id="evento4g-sub"></div>';
  document.body.appendChild(hud); estado.hud=hud;
  const titulo=hud.querySelector('#evento4g-titulo'), sub=hud.querySelector('#evento4g-sub');
  // Recursos compartilhados: custo visual constante, mesmo com vários impactos.
  // o parsing do HTML — ou seja, ANTES do <script type="module"> principal,
  // que é adiado automaticamente pelo navegador (mesmo comportamento de
  // `defer`) e só executa depois que o documento inteiro termina de ser
  // parseado. Instanciar `new THREE.X(...)` aqui, direto no topo da IIFE,
  // rodava antes de `window.THREE = THREE` (setado dentro do módulo),
  // causando "Uncaught ReferenceError: THREE is not defined" assim que a
  // página carregava. A correção adia a criação real dessas geometrias/
  // materiais para a primeira vez que são efetivamente usadas (dentro de
  // `criarProximoMeteoro`), momento em que o módulo principal já rodou e
  // `window.THREE` já existe.
  let geoAviso, matAviso, geoMeteoro, matMeteoro, geoImpacto, matImpacto;
  function garantirRecursosVisuais4G(){
    if(geoAviso) return;
    geoAviso=new THREE.RingGeometry(2.5,3.1,24);
    matAviso=new THREE.MeshBasicMaterial({color:0xff8a3d,transparent:true,opacity:.72,side:THREE.DoubleSide});
    geoMeteoro=new THREE.SphereGeometry(.65,8,6);
    matMeteoro=new THREE.MeshBasicMaterial({color:0x5b3828});
    geoImpacto=new THREE.RingGeometry(.7,2.4,20);
    matImpacto=new THREE.MeshBasicMaterial({color:0xffc04d,transparent:true,opacity:.55,side:THREE.DoubleSide});
  }
  function limparObjeto(o){
    if(!o) return;
    try{ if(o.parent) o.parent.remove(o); }catch(e){}
    // As geometrias/materiais do evento são compartilhados e NÃO devem ser
    // descartados aqui. Só removemos os Object3D temporários.
  }
  function limparFenomeno(f){
    if(!f) return;
    limparObjeto(f.aviso); limparObjeto(f.meteoro); limparObjeto(f.impacto);
    f.aviso=f.meteoro=f.impacto=null;
  }
  function pertoDeZonaFixa(x,z){
    try{
      if(typeof COORDS_PORTAIS==='object' && COORDS_PORTAIS){
        for(const k of Object.keys(COORDS_PORTAIS)){
          const p=COORDS_PORTAIS[k]; if(p && Number.isFinite(p.x)&&Number.isFinite(p.z) && Math.hypot(x-p.x,z-p.z)<28) return true;
        }
      }
    }catch(e){}
    return false;
  }
  function pontoSeguro(){
    const px=grupoAvatar?.position?.x||0, pz=grupoAvatar?.position?.z||0;
    for(let tentativa=0;tentativa<10;tentativa++){
      const a=Math.random()*Math.PI*2, r=38+Math.random()*34;
      const x=px+Math.cos(a)*r, z=pz+Math.sin(a)*r;
      if(!pertoDeZonaFixa(x,z)) return {x,z};
    }
    const a=Math.random()*Math.PI*2; return {x:px+Math.cos(a)*42,z:pz+Math.sin(a)*42};
  }
  function escolherTipo(){
    const noite=(typeof faseAtual==='string' && faseAtual==='noite');
    const clima=(typeof climaAlvo==='string'?climaAlvo:'sol');
    // Fenômeno raro: não substitui os eventos de combate já existentes.
    if(Math.random()<0.18) return {id:'meteoros',nome:'Queda de Meteoros',icone:'☄️',qtd:3,recompensa:5,sub:'Avisos aparecem antes de cada impacto. Mova-se!'};
    if(noite) return {id:'cacada',nome:'Caçada Noturna',icone:'🌙',qtd:3,recompensa:4,sub:'Derrote os malignos antes que desapareçam.'};
    if(clima==='chuva') return {id:'surto_chuva',nome:'Surto na Chuva',icone:'🌧️',qtd:3,recompensa:4,sub:'A tempestade atraiu malignos.'};
    if(clima==='areia') return {id:'surto_areia',nome:'Surto de Areia',icone:'🌪️',qtd:4,recompensa:5,sub:'Algo se move sob a tempestade.'};
    return {id:'surto_dia',nome:'Surto Diurno',icone:'☀️',qtd:3,recompensa:4,sub:'Malignos surgiram além da aldeia.'};
  }
  function iniciarMeteoros(tipo){
    const centro=pontoSeguro();
    estado.ativo={tipo,restante:28,centro,fenomenos:[],indice:-1,proximoImpacto:0,impactos:0};
    hud.style.display='block'; titulo.textContent=tipo.icone+' '+tipo.nome; sub.textContent=tipo.sub;
    criarProximoMeteoro();
    if(typeof mostrarToast==='function') mostrarToast('☄️ Queda de Meteoros! Afaste-se dos círculos de impacto.');
    return true;
  }
  function criarProximoMeteoro(){
    garantirRecursosVisuais4G();
    const a=estado.ativo; if(!a || a.impactos>=a.tipo.qtd) return;
    const px=grupoAvatar?.position?.x||a.centro.x, pz=grupoAvatar?.position?.z||a.centro.z;
    const ang=Math.random()*Math.PI*2, r=16+Math.random()*26;
    const x=px+Math.cos(ang)*r, z=pz+Math.sin(ang)*r;
    const y=typeof alturaTerreno==='function'?alturaTerreno(x,z):0;
    const aviso=new THREE.Mesh(geoAviso,matAviso); aviso.rotation.x=-Math.PI/2; aviso.position.set(x,y+.035,z); cena.add(aviso);
    a.fenomenos.push({x,z,y,aviso,meteoro:null,impacto:null,estado:'aviso',timer:2.1});
    a.indice=a.fenomenos.length-1; a.proximoImpacto=2.1;
  }
  function impactoMeteoro(f){
    if(!f || f.estado==='impacto') return;
    limparObjeto(f.aviso); f.aviso=null;
    const meteoro=new THREE.Mesh(geoMeteoro,matMeteoro); meteoro.position.set(f.x,f.y+16,f.z); cena.add(meteoro); f.meteoro=meteoro; f.estado='queda'; f.timer=.72;
  }
  function concluirMeteoros(){
    const a=estado.ativo; if(!a) return;
    a.fenomenos.forEach(limparFenomeno);
    estado.ativo=null; estado.proximoEm=90+Math.random()*90; hud.style.display='none';
    if(typeof estadoJogador!=='undefined'){
      estadoJogador.estrelas=(Number(estadoJogador.estrelas)||0)+a.tipo.recompensa;
      if(typeof atualizarCreditosHUD==='function') atualizarCreditosHUD();
      if(typeof salvarEstado==='function') salvarEstado();
    }
    if(typeof mostrarToast==='function') mostrarToast(`🏆 ${a.tipo.nome} concluída! +${a.tipo.recompensa} ⭐`);
  }
  function atualizarMeteoros(delta){
    const a=estado.ativo; if(!a) return;
    const d=Math.min(Number.isFinite(delta)?delta:0,.1); a.restante-=d;
    const f=a.fenomenos[a.indice];
    if(f){
      f.timer-=d;
      if(f.estado==='aviso'){
        f.aviso.scale.setScalar(1+Math.sin(performance.now()*.012)*.08);
        if(f.timer<=0) impactoMeteoro(f);
      }else if(f.estado==='queda'){
        const t=Math.max(0,Math.min(1,1+f.timer/.72));
        f.meteoro.position.y=f.y+16*t;
        if(f.timer<=0){
          f.estado='impacto'; limparObjeto(f.meteoro); f.meteoro=null;
          const impacto=new THREE.Mesh(geoImpacto,matImpacto); impacto.rotation.x=-Math.PI/2; impacto.position.set(f.x,f.y+.04,f.z); cena.add(impacto); f.impacto=impacto;
          const dist=Math.hypot((grupoAvatar?.position?.x||0)-f.x,(grupoAvatar?.position?.z||0)-f.z);
          if(dist<5 && typeof aplicarDanoJogador==='function') aplicarDanoJogador(4,'impacto de meteoro');
          a.impactos++; a.proximoImpacto=1.0;
        }
      }else if(f.estado==='impacto'){
        f.timer-=d;
        if(f.impacto) f.impacto.scale.setScalar(1+Math.max(0,f.timer)*.25);
        if(f.timer<=0){ limparFenomeno(f); a.indice=-1; if(a.impactos<a.tipo.qtd) criarProximoMeteoro(); }
      }
    }
    sub.textContent=`${a.tipo.sub} • ${a.impactos}/${a.tipo.qtd} impactos`;
    if(a.impactos>=a.tipo.qtd && a.indice===-1) concluirMeteoros();
    else if(a.restante<=0) concluirMeteoros();
  }
  function iniciar(){
    if(estado.ativo || typeof grupoAvatar==='undefined' || !grupoAvatar?.position) return false;
    const tipo=escolherTipo();
    if(tipo.id==='meteoros') return iniciarMeteoros(tipo);
    if(typeof spawnMaligno!=='function') return false;
    const centro=pontoSeguro(), entidades=[];
    for(let i=0;i<tipo.qtd;i++){
      const a=(Math.PI*2*i/tipo.qtd)+Math.random()*.5, r=5+Math.random()*8;
      let subtipo='zumbi';
      if(tipo.id==='cacada') subtipo=(i===0?'sombra':'zumbi');
      else if(tipo.id==='surto_areia') subtipo=(i===0?'verme':'zumbi');
      else if(tipo.id==='surto_chuva') subtipo=(i===0?'sombra':'zumbi');
      try{
        const ent=spawnMaligno({x:centro.x+Math.cos(a)*r,z:centro.z+Math.sin(a)*r,
          y:(typeof alturaTerreno==='function'?alturaTerreno(centro.x,centro.z):0),subtipo,procedural:true,
          biomaProcedural:'evento_dinamico_4g',ecologiaProcedural:'evento_dinamico',ecologiaMultiplicador:1.15});
        if(ent) entidades.push(ent);
      }catch(e){ console.warn('[4.G] Falha isolada ao criar maligno:',e); }
    }
    if(!entidades.length) return false;
    estado.contador++; estado.ativo={tipo,entidades,restante:65,centro};
    hud.style.display='block'; titulo.textContent=tipo.icone+' '+tipo.nome; sub.textContent=tipo.sub;
    if(typeof mostrarToast==='function') mostrarToast(`${tipo.icone} ${tipo.nome}!`);
    return true;
  }
  function concluirCombate(recompensa){
    const a=estado.ativo; if(!a) return;
    if(recompensa>0){ estadoJogador.estrelas=(Number(estadoJogador.estrelas)||0)+recompensa; if(typeof atualizarCreditosHUD==='function') atualizarCreditosHUD(); if(typeof salvarEstado==='function') salvarEstado(); if(typeof mostrarToast==='function') mostrarToast(`🏆 Evento concluído! +${recompensa} ⭐`); }
    estado.ativo=null; estado.proximoEm=80+Math.random()*80; hud.style.display='none';
  }
  function atualizar(delta){
    const d=Number.isFinite(delta)?Math.min(delta,.1):0;
    if(estado.ativo){
      if(estado.ativo.tipo.id==='meteoros'){ atualizarMeteoros(d); return; }
      const vivos=estado.ativo.entidades.filter(e=>e && Array.isArray(malignosAtivos) && malignosAtivos.includes(e)).length;
      estado.ativo.restante-=d; sub.textContent=`${estado.ativo.tipo.sub} • ${vivos} restantes`;
      if(vivos===0){concluirCombate(estado.ativo.tipo.recompensa); return;}
      if(estado.ativo.restante<=0){ if(typeof mostrarToast==='function') mostrarToast('⏳ Evento encerrado. Os malignos restantes continuam no mundo.'); estado.ativo=null; estado.proximoEm=55+Math.random()*70; hud.style.display='none'; }
      return;
    }
    estado.proximoEm-=d; if(estado.proximoEm>0) return;
    if(typeof batalha2DAtiva!=='undefined' && batalha2DAtiva || typeof dentroDeCasa!=='undefined' && dentroDeCasa || typeof dentroExocraft!=='undefined' && dentroExocraft || typeof dentroBarco!=='undefined' && dentroBarco || (Array.isArray(malignosAtivos)&&malignosAtivos.length>=9)){ estado.proximoEm=18; return; }
    if(!iniciar()) estado.proximoEm=25;
  }
  estado.iniciar=iniciar; estado.atualizar=atualizar;
  console.info('[ADVENTURE] [WORLD EVENT] Fase 4.G refinada — eventos de combate + fenômeno ambiental. v373.301');
})();
