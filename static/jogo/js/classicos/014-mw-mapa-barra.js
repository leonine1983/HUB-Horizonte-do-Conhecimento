
//
//
// pra uma etapa 6.1b futura.
const MW_MAPA_BARRA = [
  { icone:'🏠', rotulo:'Home', acento:'#4D96FF', acao:{tipo:'home'} },
  { icone:'🗺️', rotulo:'Mapa', acento:'#2E86FF', acao:{tipo:'forward', id:'botao-mapa'} },
  { icone:'🎒', rotulo:'Mochila', acento:'#FFD93D', acao:{tipo:'submenu', titulo:'🎒 Mochila e Itens', itens:[
      {icone:'🎒', rotulo:'Mochila', id:'botao-mochila'},
      {icone:'🛠️', rotulo:'Fabricação', id:'botao-fabricacao'},
      {icone:'🐴', rotulo:'Montar', id:'botao-montar'},
      {icone:'🧭', rotulo:'Viagem Rápida', id:'botao-viagem-rapida'},
      {icone:'📅', rotulo:'Diárias', id:'botao-missoes-diarias'},
  ]}, badgeDe:'contagem-mochila' },
  { icone:'⚔️', rotulo:'Combate', acento:'#FF6B6B', acao:{tipo:'forward', id:'botao-picareta-voxel'} },
  { icone:'⭐', rotulo:'Progresso', acento:'#A66CFF', acao:{tipo:'submenu', titulo:'⭐ Progresso', itens:[
      {icone:'🌟', rotulo:'Progressão', id:'botao-progressao'},
      {icone:'🏆', rotulo:'Conquistas', id:'btn-abrir-conquistas'},
      {icone:'🥇', rotulo:'Placar Local', id:'btn-abrir-placar-local'},
      {icone:'🌐', rotulo:'Multiplayer (QR)', id:'btn-abrir-sala-compartilhada'},
  ]} },
  { icone:'📜', rotulo:'Missões', acento:'#FFC94A', acao:{tipo:'forward', id:'botao-missoes'}, badgeDe:'badge-missoes' },
  // daqui e virou atalho fixo no canto direito (ver
  { icone:'📮', rotulo:'Cartas Postais', acento:'#e8a13d', acao:{tipo:'forward', id:'btn-abrir-cartas-postais'} },
  { icone:'⚙️', rotulo:'Ajustes', acento:'#8a8f98', acao:{tipo:'submenu', titulo:'⚙️ Ajustes e Mais', itens:[
      {icone:'⚙️', rotulo:'Acessibilidade', id:'btn-abrir-acessibilidade'},
      {icone:'🎚️', rotulo:'Configuração Global', id:'btn-abrir-config-global'},
      {icone:'📖', rotulo:'Tutorial', id:'btn-abrir-tutorial'},
      {icone:'⌨️', rotulo:'Atalhos PC', id:'btn-abrir-atalhos-pc'},
      {icone:'👤', rotulo:'Perfil', id:'botao-perfil-toggle'},
      {icone:'🐞', rotulo:'Joaninhas', id:'btn-abrir-galeria-lumi'},
      {icone:'📖', rotulo:'Enciclopédia', id:'botao-enciclopedia'},
      {icone:'🧑‍🎨', rotulo:'Editor de Avatar', id:'botao-editor-avatar'},
      {icone:'🖼', rotulo:'Coleção', id:'botao-galeria'},
      {icone:'🛠️', rotulo:'Modo Editar', id:'botao-modo-editar'},
  ]} },
];
function mwForwardClick(idAlvo){
  const el = document.getElementById(idAlvo);
  if(el) el.click();
  else console.warn('[Barra unificada] elemento não encontrado pra forward-click:', idAlvo);
}
function mwTeleportarParaHome(){
  // MESMO lugar, sempre.
  const HOME_X = 0, HOME_Z = 18;
  try{
    const y = (typeof alturaTerrenoAvatar === 'function') ? alturaTerrenoAvatar(HOME_X, HOME_Z) : 0;
    grupoAvatar.position.set(HOME_X, y, HOME_Z);
    if(typeof mostrarToast === 'function') mostrarToast('🏠 Você voltou para o centro do Hub!');
  }catch(erroTeleporteHome){
    console.warn('[Barra unificada] falha ao teleportar pro Home:', erroTeleporteHome);
  }
}
function mwFecharSubmenu(){
  const overlay = document.getElementById('mw-submenu-overlay');
  if(overlay) overlay.classList.remove('aberto');
}
function mwAbrirSubmenu(config){
  const overlay = document.getElementById('mw-submenu-overlay');
  const painel = document.getElementById('mw-submenu-painel');
  if(!overlay || !painel) return;
  painel.innerHTML = '';
  const titulo = document.createElement('div');
  titulo.id = 'mw-submenu-titulo';
  titulo.textContent = config.titulo || '';
  painel.appendChild(titulo);
  config.itens.forEach(item=>{
    const btn = document.createElement('button');
    btn.className = 'mw-submenu-item';
    btn.innerHTML = `<span class="mw-submenu-icone">${item.icone}</span><span class="mw-submenu-rotulo">${item.rotulo}</span>`;
    btn.addEventListener('click', ()=>{
      mwFecharSubmenu();
      mwForwardClick(item.id);
    });
    painel.appendChild(btn);
  });
  overlay.classList.add('aberto');
}
function mwConstruirBarraUnificada(){
  const barra = document.getElementById('barra-acoes-unificada');
  if(!barra) return;
  barra.innerHTML = '';
  MW_MAPA_BARRA.forEach(slot=>{
    const btn = document.createElement('button');
    btn.className = 'mw-botao-barra';
    btn.title = slot.rotulo;
    btn.style.setProperty('--mw-botao-acento', slot.acento);
    btn.innerHTML = slot.icone;
    if(slot.badgeDe){
      const badge = document.createElement('span');
      badge.className = 'mw-badge';
      badge.id = 'mw-badge-' + slot.badgeDe;
      btn.appendChild(badge);
    }
    btn.addEventListener('click', ()=>{
      if(slot.acao.tipo === 'home') mwTeleportarParaHome();
      else if(slot.acao.tipo === 'forward') mwForwardClick(slot.acao.id);
      else if(slot.acao.tipo === 'submenu') mwAbrirSubmenu(slot.acao);
    });
    barra.appendChild(btn);
  });
}
function mwSincronizarBadges(){
  const paresBadge = [
    { origemId:'badge-missoes', destinoId:'mw-badge-badge-missoes' },
    { origemId:'contagem-mochila', destinoId:'mw-badge-contagem-mochila' },
    { origemId:'badge-album', destinoId:'mw-badge-badge-album' },
    { origemId:'contagem-mochila', destinoId:'mw-badge-mochila-canto' },
    // espelho: o atalho fixo novo do canto DIREITO
    { origemId:'badge-album', destinoId:'mw-badge-album-canto' },
  ];
  paresBadge.forEach(par=>{
    const origem = document.getElementById(par.origemId);
    const destino = document.getElementById(par.destinoId);
    if(!origem || !destino) return;
    const copiarTexto = ()=>{
      const texto = origem.textContent.trim();
      destino.textContent = texto;
      const vazio = texto === '' || texto === '0' || /^0\//.test(texto);
      destino.classList.toggle('visivel', !vazio);
    };
    copiarTexto();
    new MutationObserver(copiarTexto).observe(origem, { childList:true, characterData:true, subtree:true });
  });
}
const MW_CHAVE_BARRA_RECOLHIDA = 'mwBarraAcoesRecolhida';
function mwCriarBotaoRecolherBarra(barra){
  if(document.getElementById('mw-botao-recolher-barra')) return;
  const btn = document.createElement('button');
  btn.id = 'mw-botao-recolher-barra';
  btn.title = 'Ocultar/mostrar os botões';
  const recolhidaSalva = localStorage.getItem(MW_CHAVE_BARRA_RECOLHIDA) === '1';
  const aplicarEstado = (recolhida)=>{
    barra.classList.toggle('mw-recolhida', recolhida);
    btn.textContent = recolhida ? '▸' : '▾';
  };
  aplicarEstado(recolhidaSalva);
  btn.addEventListener('click', ()=>{
    const recolhida = !barra.classList.contains('mw-recolhida');
    aplicarEstado(recolhida);
    try{ localStorage.setItem(MW_CHAVE_BARRA_RECOLHIDA, recolhida ? '1' : '0'); }catch(erro){}
  });
  barra.appendChild(btn);
}
const MW_CHAVE_CANTO_RECOLHIDO = { esquerdo: 'hubBotoesEsquerdaOculta', direito: 'hubBotoesDireitaOculta' };
function mwCriarAlternadoresCantos(){
  if(/[?&]cantosAlternar=off/.test(location.search)) return;
  [['esquerdo', 'mw-atalho-canto-esquerdo', 'esquerda', '◀', '▶'], ['direito', 'mw-atalho-canto-direito', 'direita', '▶', '◀']].forEach(function(c){
    const lado = c[0], caixa = document.getElementById(c[1]); if(!caixa || caixa.querySelector('.mw-canto-alternar')) return;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mw-canto-alternar'; btn.id = 'mw-alternar-canto-' + lado;
    let salvo = false; try{ salvo = localStorage.getItem(MW_CHAVE_CANTO_RECOLHIDO[lado]) === '1'; }catch(_e){}
    const aplicar = function(recolhido, animar){
      caixa.classList.toggle('mw-canto-recolhido', recolhido);
      if(lado === 'direito') document.body.classList.toggle('mw-canto-dir-recolhido', recolhido);
      btn.textContent = recolhido ? c[4] : c[3];   // ◀/▶ apontam para onde os botões vão (ocultar) ou de onde voltam (exibir)
      const txt = recolhido ? 'Mostrar os botões da ' + c[2] : 'Ocultar os botões da ' + c[2];
      btn.title = txt; btn.setAttribute('aria-label', txt); btn.setAttribute('aria-expanded', recolhido ? 'false' : 'true');
      if(animar && !recolhido){ caixa.classList.add('mw-canto-abrindo'); setTimeout(function(){ caixa.classList.remove('mw-canto-abrindo'); }, 480); }
    };
    aplicar(salvo, false);
    ['pointerdown', 'touchstart', 'mousedown'].forEach(function(n){ btn.addEventListener(n, function(ev){ ev.stopPropagation(); }, { passive: true }); });
    btn.addEventListener('click', function(ev){
      try{ ev.stopPropagation(); }catch(_e){}
      const rec = !caixa.classList.contains('mw-canto-recolhido'); aplicar(rec, true);
      try{ localStorage.setItem(MW_CHAVE_CANTO_RECOLHIDO[lado], rec ? '1' : '0'); }catch(_e){}
    });
    caixa.insertBefore(btn, caixa.firstChild);
  });
}
function mwInicializarBarraUnificada(){
  mwConstruirBarraUnificada();
  mwSincronizarBadges();
  mwSincronizarFerramentaVoxel();
  mwSincronizarAtalhosCantoEsquerdo();
  mwSincronizarAtalhoDireito();
  try{ mwCriarAlternadoresCantos(); }catch(_e){ try{ console.warn('[E13.1] alternadores dos cantos desligados por erro', _e); }catch(_x){} }
  document.body.classList.add('mw-barra-ativa');
  // `body.mw-barra-oculta-por-padrao #barra-acoes-unificada`. Único jeito
  // de trazer a barra de volta: `mwAlternarDockLegado()` no console
  // existente — não tocada nesta etapa).
  document.body.classList.add('mw-barra-oculta-por-padrao');
  const barra = document.getElementById('barra-acoes-unificada');
  if(barra) mwCriarBotaoRecolherBarra(barra);
  const overlay = document.getElementById('mw-submenu-overlay');
  if(overlay) overlay.addEventListener('click', (ev)=>{ if(ev.target === overlay) mwFecharSubmenu(); });
}
// observada.
function mwSincronizarFerramentaVoxel(){
  const grupo = document.getElementById('mw-grupo-ferramenta-voxel');
  const mwMinerar = document.getElementById('mw-botao-minerar');
  const mwColocar = document.getElementById('mw-botao-colocar');
  const origMinerar = document.getElementById('botao-minerar-voxel');
  const origColocar = document.getElementById('botao-colocar-voxel');
  if(!grupo || !mwMinerar || !mwColocar || !origMinerar || !origColocar) return;
  mwMinerar.addEventListener('click', ()=> mwForwardClick('botao-minerar-voxel'));
  mwColocar.addEventListener('click', ()=> mwForwardClick('botao-colocar-voxel'));
  const sincronizarVisibilidade = ()=>{
    const visivel = origMinerar.style.display !== 'none';
    grupo.classList.toggle('visivel', visivel);
  };
  const sincronizarIconeColocar = ()=>{
    mwColocar.textContent = origColocar.textContent;
    mwColocar.title = origColocar.title;
  };
  sincronizarVisibilidade();
  sincronizarIconeColocar();
  new MutationObserver(sincronizarVisibilidade).observe(origMinerar, { attributes:true, attributeFilter:['style'] });
  new MutationObserver(sincronizarIconeColocar).observe(origColocar, { childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['title'] });
}
function mwSincronizarAtalhosCantoEsquerdo(){
  const btnLoja = document.getElementById('mw-atalho-loja');
  if(btnLoja) btnLoja.addEventListener('click', ()=>{ try{ if(typeof window.hubAvisoLojaNova === 'function') window.hubAvisoLojaNova(); }catch(e){} });
  const btnVR = document.getElementById('mw-atalho-vr');
  const origVR = document.getElementById('botao-vr');
  if(btnVR && origVR){
    btnVR.addEventListener('click', ()=> mwForwardClick('botao-vr'));
    const sincronizarVisibilidadeVR = ()=>{
      const visivel = window.getComputedStyle(origVR).display !== 'none';
      btnVR.classList.toggle('visivel', visivel);
    };
    sincronizarVisibilidadeVR();
    new MutationObserver(sincronizarVisibilidadeVR).observe(origVR, { attributes:true, attributeFilter:['style','class'] });
  }
  const btnPerspectivaCanto = document.getElementById('mw-atalho-perspectiva');
  if(btnPerspectivaCanto) btnPerspectivaCanto.addEventListener('click', ()=> mwForwardClick('botao-perspectiva'));
  const btnMochilaCanto = document.getElementById('mw-atalho-mochila');
  if(btnMochilaCanto) btnMochilaCanto.addEventListener('click', ()=> mwForwardClick('botao-mochila'));
  const btnViagemRapidaCanto = document.getElementById('mw-atalho-viagem-rapida');
  if(btnViagemRapidaCanto) btnViagemRapidaCanto.addEventListener('click', ()=> mwForwardClick('botao-viagem-rapida'));
  // original #botao-mapa também está sempre visível.
  const btnMapaCanto = document.getElementById('mw-atalho-mapa');
  if(btnMapaCanto) btnMapaCanto.addEventListener('click', ()=> mwForwardClick('botao-mapa'));
}
function mwSincronizarAtalhoDireito(){
  const btnAlbumCanto = document.getElementById('mw-atalho-album');
  if(btnAlbumCanto) btnAlbumCanto.addEventListener('click', ()=> mwForwardClick('botao-album'));
  const btnJoaninhaCanto = document.getElementById('mw-atalho-joaninha');
  if(btnJoaninhaCanto) btnJoaninhaCanto.addEventListener('click', ()=> mwForwardClick('btn-abrir-galeria-lumi'));
  // (não depende de nenhuma condição assíncrona).
  const btnEditorAvatarCanto = document.getElementById('mw-atalho-editor-avatar');
  if(btnEditorAvatarCanto) btnEditorAvatarCanto.addEventListener('click', ()=> mwForwardClick('botao-editor-avatar'));
  // sub-passo 2c.
  const btnPainelAcoes = document.getElementById('mw-atalho-painel-acoes');
  if(btnPainelAcoes) btnPainelAcoes.addEventListener('click', ()=> abrirPainelAcoes());
}
// de arquivo.
window.mwAlternarDockLegado = function(){
  document.body.classList.toggle('mw-barra-ativa');
  console.log('Barra unificada ' + (document.body.classList.contains('mw-barra-ativa') ? 'ATIVA' : 'DESATIVADA (docks antigos visíveis)'));
};
if(document.readyState !== 'loading'){
  mwInicializarBarraUnificada();
} else {
  document.addEventListener('DOMContentLoaded', mwInicializarBarraUnificada);
}
