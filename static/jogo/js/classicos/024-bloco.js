
(function instalarExploracaoFisica4E(){
  if(window.__mundoSombrio4EFisico) return;
  if(!window.__mundoSombrio4E) return;
  const base=window.__mundoSombrio4E;
  const estado=window.__mundoSombrio4EFisico={pontos:new Map(),proximo:null};
  const tiposAtivos=new Set(['caverna','mina','templo','rio','lava','portal']);
  const R=4.8;
  function terreno(x,z){return typeof alturaTerrenoAvatar==='function'?alturaTerrenoAvatar(x,z):0;}
  function limparGrupo(g){if(!g)return; cena.remove(g); g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();});}
  function criarEstrutura(d){
    if(!tiposAtivos.has(d.t.id)||d.fisico) return;
    const g=new THREE.Group(); const mat=new THREE.MeshStandardMaterial({color:d.t.cor,roughness:.78,metalness:.12});
    const y=terreno(d.x,d.z)+.03;
    if(d.t.id==='caverna'){
      const arco=new THREE.Mesh(new THREE.TorusGeometry(2.15,.34,8,16,Math.PI),mat); arco.rotation.z=Math.PI; arco.position.y=2.0; g.add(arco);
      const luz=new THREE.PointLight(0x6e45a8,1.1,9); luz.position.y=2.2; g.add(luz);
    }else if(d.t.id==='mina'){
      for(let i=-1;i<=1;i+=2){const p=new THREE.Mesh(new THREE.BoxGeometry(.28,3.0,.28),mat);p.position.set(i*1.45,1.5,0);g.add(p);}
      const v=new THREE.Mesh(new THREE.BoxGeometry(3.2,.25,.25),mat);v.position.y=2.8;g.add(v);
    }else if(d.t.id==='templo'){
      for(let i=-1;i<=1;i+=2){const c=new THREE.Mesh(new THREE.CylinderGeometry(.42,.52,2.6,8),mat);c.position.set(i*1.7,1.3,0);g.add(c);}
      const lintel=new THREE.Mesh(new THREE.BoxGeometry(4.1,.42,.5),mat);lintel.position.y=2.65;g.add(lintel);
    }else if(d.t.id==='rio'){
      const b=new THREE.Mesh(new THREE.BoxGeometry(3.8,.12,1.0),new THREE.MeshStandardMaterial({color:0x162d58,roughness:.35,metalness:.05}));b.position.y=.08;g.add(b);
      const a=new THREE.Mesh(new THREE.BoxGeometry(4.4,.18,.55),mat);a.position.y=.18;g.add(a);
    }else if(d.t.id==='lava'){
      const l=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.3,.16,12),new THREE.MeshStandardMaterial({color:0xff4d18,emissive:0xff2a08,emissiveIntensity:1.3,roughness:.5}));l.position.y=.16;g.add(l);
      const luz=new THREE.PointLight(0xff3b16,1.4,8);luz.position.y=1.1;g.add(luz);
    }else if(d.t.id==='portal'){
      const r=new THREE.Mesh(new THREE.TorusGeometry(1.35,.18,10,24),new THREE.MeshStandardMaterial({color:0x8c52ff,emissive:0x5d1dff,emissiveIntensity:.9}));r.position.y=1.35;r.rotation.x=Math.PI/2;g.add(r);
      const c=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),new THREE.MeshStandardMaterial({color:0x3b146e,emissive:0x5d1dff,emissiveIntensity:.8}));c.position.y=1.35;g.add(c);
    }
    g.position.set(d.x,y,d.z);cena.add(g);d.fisico=g;
  }
  function criarPontosFisicos(){
    for(const d of base.ativos.values()) if(tiposAtivos.has(d.t.id)){criarEstrutura(d);estado.pontos.set(d.id,d);}
  }
  function progresso(d){
    const dist=grupoAvatar.position.distanceTo(new THREE.Vector3(d.x,grupoAvatar.position.y,d.z));
    if(d.t.id==='caverna') return dist<R;
    if(d.t.id==='mina') return dist<R;
    if(d.t.id==='templo') return dist<R;
    if(d.t.id==='rio') return dist<R;
    if(d.t.id==='lava') return dist<R;
    if(d.t.id==='portal') return dist<R;
    return false;
  }
  function iniciar(d){
    if(!d||d.fisicoAtivo)return false;
    d.fisicoAtivo=true; d.etapaFisica=0; d.ultimoDano=0; d.ultimoAvanco=0;
    const ang=Math.atan2(d.x,d.z); const px=Math.cos(ang), pz=-Math.sin(ang);
    const lateral={caverna:3.2,mina:2.5,templo:3.4,rio:4.2,lava:4.0,portal:2.4}[d.t.id]||3;
    d.alvosFisicos=[
      {x:d.x-px*lateral,z:d.z-pz*lateral},
      {x:d.x,z:d.z},
      {x:d.x+px*lateral,z:d.z+pz*lateral}
    ];
    if(typeof mostrarToast==='function'){
      const msg={caverna:'Entre na caverna e alcance o fundo.',mina:'Atravesse a entrada da mina.',templo:'Ative o primeiro selo do templo.',rio:'Atravesse o Rio Negro.',lava:'Atravesse a veia de lava com cuidado.',portal:'Estabilize o Portal Sombrio.'}[d.t.id];
      mostrarToast(d.t.icone+' '+msg);
    }
    return true;
  }
  function concluir(d){
    d.fisicoAtivo=false;
    if(d.fisico){limparGrupo(d.fisico);d.fisico=null;}
    if(typeof base.__descobrir==='function') base.__descobrir(d);
    else if(typeof mostrarToast==='function') mostrarToast(d.t.icone+' área sombria superada!');
  }
  function atualizar(){
    criarPontosFisicos();
    let melhor=null,md=Infinity;
    for(const d of estado.pontos.values()){
      if(!d.fisico||base.descobertos.has(d.id)) continue;
      const dist=grupoAvatar.position.distanceTo(new THREE.Vector3(d.x,grupoAvatar.position.y,d.z));
      if(dist<md){md=dist;melhor=d;}
      if(d.fisicoAtivo){
        if(!d.fisico && typeof criarEstrutura==='function'){ try{ criarEstrutura(d); }catch(e){} }
        d.ultimoAvanco=(d.ultimoAvanco||0)-0.016;
        const alvo=d.alvosFisicos?.[d.etapaFisica];
        const distAlvo=alvo?Math.hypot(grupoAvatar.position.x-alvo.x,grupoAvatar.position.z-alvo.z):Infinity;
        if(d.t.id==='lava' && dist<R){
          d.ultimoDano=(d.ultimoDano||0)-.016;
          if(d.ultimoDano<=0 && typeof aplicarDanoJogador==='function'){aplicarDanoJogador(2,'lava sombria');d.ultimoDano=.8;}
        }
        if(distAlvo<2.2 && d.ultimoAvanco<=0){
          d.etapaFisica++;
          d.ultimoAvanco=.7;
          if(typeof mostrarToast==='function' && d.etapaFisica<3){
            const rotulos={caverna:'profundidade',mina:'galeria',templo:'selo',rio:'margem',lava:'travessia',portal:'âncora'};
            mostrarToast(d.t.icone+' '+(rotulos[d.t.id]||'etapa')+' '+(d.etapaFisica)+'/3');
          }
          if(d.etapaFisica>=3) concluir(d);
        }
      }
    }
    estado.proximo=(melhor&&md<3.4)?melhor:null;
  }
  estado.atualizar=atualizar;
  estado.iniciar=iniciar;
  estado.proximo=null;
  /* Integração: o sistema base expõe a função de descoberta somente aqui,
     por wrapper, sem substituir sua persistência original. */
  if(!base.__descobrir){
    const original=base.ativar;
    /* descoberta física entrega recompensa pelo mesmo ponto base; para não
       duplicar recompensa, a ativação é encaminhada ao descobrir original
       apenas após a sequência física terminar. */
    const estadoDesc=base.descobertos;
    base.__descobrir=function(d){
      estadoDesc.add(d.id);
      if(typeof estadoJogador!=='undefined'){
        estadoJogador.mundoSombrio4EDescobertos=[...estadoDesc];
        const r=d.t.recompensa||1;estadoJogador.estrelas=(estadoJogador.estrelas||0)+r;
      }
      if(typeof atualizarCreditosHUD==='function') atualizarCreditosHUD();
      if(typeof salvarEstado==='function') salvarEstado();
      if(typeof mostrarToast==='function') mostrarToast(d.t.icone+' '+d.t.nome+' superado! +'+(d.t.recompensa||1)+' ⭐');
      if(typeof base.ativos==='object'){}
      if(d.fisico){limparGrupo(d.fisico);d.fisico=null;}
      if(base.ativos&&typeof base.ativos.delete==='function') base.ativos.delete(d.id);
      base.proximo=null;
    };
  }
  function prepararDesafioVisual(d){
    if(!d||!d.fisico||d._desafioVisual295) return;
    d._desafioVisual295=true;
    if(d.t.id==='templo'){
      d._selos295=[];
      for(let i=0;i<3;i++){
        const selo=new THREE.Mesh(
          new THREE.CylinderGeometry(.32,.38,.12,8),
          new THREE.MeshStandardMaterial({color:0x8f6cff,emissive:0x32136e,emissiveIntensity:.35,roughness:.6})
        );
        selo.rotation.x=Math.PI/2;
        selo.position.set(d.x+(i-1)*1.25,terreno(d.x,d.z)+.18,d.z+1.15);
        cena.add(selo); d._selos295.push(selo);
      }
    }
  }
  const concluirFisicoOriginal=concluir;
  concluir=function(d){
    if(d&&d._selos295){d._selos295.forEach(o=>{cena.remove(o);if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});d._selos295=null;}
    concluirFisicoOriginal(d);
    if(d&&d.t.id==='portal'){
      /* Usa os portais fixos do Hub como destino; não cria outro pipeline. */
      const destinos=(typeof COORDS_PORTAIS!=='undefined'&&Array.isArray(COORDS_PORTAIS))?COORDS_PORTAIS:null;
      if(destinos&&destinos.length&&typeof grupoAvatar!=='undefined'){
        let alvo=destinos[0],melhor=Infinity;
        for(const p of destinos){const dd=Math.hypot(p.x-d.x,p.z-d.z);if(dd<melhor){melhor=dd;alvo=p;}}
        grupoAvatar.position.x=alvo.x; grupoAvatar.position.z=alvo.z;
        if(typeof alturaTerrenoAvatar==='function') grupoAvatar.position.y=alturaTerrenoAvatar(alvo.x,alvo.z)+1.2;
        if(typeof mostrarToast==='function') mostrarToast('🌀 Portal Sombrio estabilizado — travessia concluída.');
      }
    }
  };
  const iniciarFisicoOriginal=iniciar;
  iniciar=function(d){const ok=iniciarFisicoOriginal(d);if(ok)prepararDesafioVisual(d);return ok;};
  const antigoAtivar=base.ativar;
  base.ativar=function(){
    const d=estado.proximo;
    if(d && d.fisicoAtivo) return true;
    if(d) return iniciar(d);
    return antigoAtivar();
  };
  const antigoAtualizar=base.atualizar;
  base.atualizar=function(){antigoAtualizar();atualizar();};
  console.info('[ADVENTURE] [WORLD EVENT] v373.296 — exploração física sombria robusta instalada.');
})();
