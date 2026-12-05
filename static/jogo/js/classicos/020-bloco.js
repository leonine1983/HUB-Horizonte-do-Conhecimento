
(function instalarEstrelas4F(){
  if(window.__estrelas4F) return;
  const estado=window.__estrelas4F={ultimoMarco:0,ultimoTotal:-1,visivel:false};
  const el=document.createElement('div'); el.id='hud-progressao-estrelas-4f';
  el.innerHTML='<div class="linha"><span>⭐ Progressão</span><span id="estrelas4f-total" class="estrela4f">0</span></div><div id="estrelas4f-rota">Exploração livre</div>';
  document.body.appendChild(el); estado.el=el;
  const ids=['estrelas4f-total','estrelas4f-rota'];
  const q=id=>el.querySelector('#'+id);
  function arr(nome){try{const st=window.estadoJogador;return st&&Array.isArray(st[nome])?st[nome]:[]}catch(e){return [];}}
  function contarChefes(){
    let n=0;
    try{const st=window.estadoJogador;n+=(st&&Array.isArray(st.chefesDerrotados)?st.chefesDerrotados.length:0);}catch(e){}
    try{const st=window.estadoJogador;n+=(st&&Array.isArray(st.chefesConcluidos)?st.chefesConcluidos.length:0);}catch(e){}
    return n;
  }
  function progresso(){
    const d=arr('dungeonsConcluidas').length, c=arr('desafios4cConcluidos').length;
    const s=arr('segredos4DDescobertos').length, e=arr('mundoSombrio4EDescobertos').length;
    const b=contarChefes();
    const caminhos=[
      {nome:'Chefes',n:b,alvo:3}, {nome:'Dungeons',n:d,alvo:3},
      {nome:'Desafios',n:c,alvo:3}, {nome:'Segredos',n:s,alvo:12},
      {nome:'Mundo Sombrio',n:e,alvo:12}
    ];
    caminhos.sort((a,b)=>{const pa=a.n/a.alvo,pb=b.n/b.alvo;return pb-pa;});
    const ativo=caminhos[0], total=Number(window.estadoJogador?.estrelas)||0;
    return {total,caminhos,ativo};
  }
  function atualizar(){
    const pr=progresso(); q('estrelas4f-total').textContent=String(pr.total);
    const a=pr.ativo;
    q('estrelas4f-rota').textContent=`${a.nome}: ${Math.min(a.n,a.alvo)}/${a.alvo} • próximo marco ${marco(pr.total)}⭐`;
    const novo=marco(pr.total);
    if(estado.ultimoTotal>=0 && novo>estado.ultimoMarco && typeof mostrarToast==='function'){
      estado.ultimoMarco=novo; mostrarToast(`⭐ Marco de progressão alcançado: ${novo} estrelas!`);
      if(typeof salvarEstado==='function') salvarEstado();
    }else if(estado.ultimoTotal<0){estado.ultimoMarco=novo;}
    estado.ultimoTotal=pr.total;
    estado.visivel=true; el.style.display='block';
  }
  function marco(total){
    const marcos=[10,25,50,100,200,350,500,750,1000];
    for(let i=marcos.length-1;i>=0;i--) if(total>=marcos[i]) return marcos[i];
    return marcos[0];
  }
  let t=0;
  function animar(delta){t+=(delta||0); if(t>.8){t=0;atualizar();}}
  estado.atualizar=atualizar; estado.animar=animar; estado.progresso=progresso;
  atualizar();
  console.info('[ADVENTURE] [WORLD EVENT] [POWERUP] Fase 4.F instalada — progressão não linear por estrelas. v373.299');
})();
