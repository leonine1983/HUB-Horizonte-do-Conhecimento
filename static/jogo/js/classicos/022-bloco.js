
(function compactarProgressao4F(){
  if(/[?&]progCompacto=off/.test(location.search)) return;
  const el=document.getElementById('hud-progressao-estrelas-4f'); if(!el) return;
  el.classList.add('compacto'); el.setAttribute('role','button'); el.setAttribute('aria-expanded','false'); el.setAttribute('aria-label','Progresso: toque para ver detalhes');
  const lab=el.querySelector('.linha span'); if(lab) lab.textContent='\u2b50 Progress\u00e3o';
  const ab=document.createElement('button'); ab.type='button'; ab.className='pg-abrir'; ab.textContent='Abrir painel completo \u203a'; el.appendChild(ab);
  let tm=0;
  const fechar=()=>{ clearTimeout(tm); el.classList.remove('aberto'); el.setAttribute('aria-expanded','false'); };
  const abrir=()=>{ el.classList.add('aberto'); el.setAttribute('aria-expanded','true'); clearTimeout(tm); tm=setTimeout(fechar,7000); };
  el.addEventListener('click',function(e){
    if(ab.contains(e.target)){ e.stopPropagation(); fechar(); const b=document.getElementById('botao-progressao'); if(b) b.click(); return; } // abre o painel completo já existente
    if(el.classList.contains('aberto')) fechar(); else abrir();
  });
  document.addEventListener('pointerdown',function(e){ if(el.classList.contains('aberto') && !el.contains(e.target)) fechar(); },true);
  window.progressaoCompactaHub=function(v){ const on=(v!==false); el.classList.toggle('compacto',on); if(!on) fechar(); return { ligado:on }; };
})();
