
(function(){
  'use strict';
  /* [MOCHILA-V2] Interface nova da Mochila. Só apresentação: toda a lógica de inventário/hotbar/fabricação/salvamento continua nas funções originais, acessadas por window.__HUB_PONTE_MOCHILA. */
  if(window.MOCHILA_V2) return;
  var Q = location.search || '';
  var DESLIGADA = /[?&]mochilaV2=off(?:&|$)/.test(Q);
  var V2 = { versao:'mochilaV2.1', etapa:8, desligada:DESLIGADA };
  function P(){ return window.__HUB_PONTE_MOCHILA || null; }
  V2.ponte = P;
  V2.ativo = function(){ return !DESLIGADA && !!P() && V2.etapa >= 2 && !!V2.render; };

  /* ---------- Etapa 2: casca visual, 6 abas, lista + detalhe ---------- */
  var ABAS = [['avatar','👤','Avatar'],['equip','🛡️','Equipamentos'],['itens','🎒','Itens'],['cons','🧪','Consumíveis'],['comb','🛠️','Combinar'],['colec','📚','Coleção']];
  var RAR = { comum:['Comum','#8a9a9e'], incomum:['Incomum','#2fae5f'], raro:['Raro','#2f7fe0'], epico:['Épico','#8a4fe0'], lendario:['Lendário','#d99a10'], lendaria:['Lendário','#d99a10'], rara:['Raro','#2f7fe0'] };
  V2.aba = 'itens'; V2.sel = null;
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function humanizar(id){ return String(id).replace(/^recurso_/, '').replace(/_/g, ' ').replace(/^./, function(c){ return c.toUpperCase(); }); }
  function rar(r){ return RAR[r] || RAR.comum; }
  function css(){
    if(document.getElementById('mochila-v2-css')) return;
    var st = document.createElement('style'); st.id = 'mochila-v2-css';
    st.textContent = ''
    + '#painel-mochila.mv2-on{z-index:2147482000!important;background:rgba(16,70,78,.55)!important;align-items:center;justify-content:center;padding:max(6px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}'
    + '.mv2{--tq:#1fb5a8;--tq2:#128f86;--vd:#4cbf6b;--cr:#fff8e8;--cr2:#f3ead2;--ou:#e3b13c;--tx:#1d3b3f;display:flex;flex-direction:column;width:min(900px,100%);max-height:min(100%,560px);height:100%;box-sizing:border-box;background:linear-gradient(160deg,#fffdf6,#e9f8f3);color:var(--tx);border:3px solid var(--ou);border-radius:22px;box-shadow:0 10px 40px rgba(8,50,56,.45);font-family:var(--fonte-mw-corpo,system-ui,sans-serif);overflow:hidden;animation:mv2-in .18s ease-out}'
    + '@keyframes mv2-in{from{transform:scale(.96);opacity:0}to{transform:none;opacity:1}}'
    + '.mv2 *{box-sizing:border-box}.mv2 button{font-family:inherit;cursor:pointer;touch-action:manipulation}'
    + '.mv2-top{display:flex;align-items:center;gap:10px;padding:8px 12px 4px}'
    + '.mv2-tit{font:400 20px var(--fonte-mw-destaque,inherit);color:var(--tq2);flex:1;white-space:nowrap}'
    + '.mv2-cap{font-weight:800;font-size:13px;background:var(--cr);border:2px solid var(--ou);border-radius:999px;padding:4px 12px}'
    + '.mv2-x{width:44px;height:44px;border-radius:50%;border:0;background:#ffe3df;color:#c0392b;font-size:22px;font-weight:900}'
    + '.mv2-abas{display:flex;gap:6px;padding:4px 10px 6px;overflow-x:auto;scrollbar-width:none}.mv2-abas::-webkit-scrollbar{display:none}'
    + '.mv2-aba{flex:1 0 auto;min-width:64px;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;border:2px solid transparent;border-radius:14px;background:var(--cr2);color:var(--tx);font-weight:800;font-size:11px;line-height:1.1;padding:3px 8px}'
    + '.mv2-aba b{font-size:20px;line-height:1.1}.mv2-aba.on{background:linear-gradient(180deg,var(--tq),var(--tq2));color:#fff;border-color:var(--ou);box-shadow:0 3px 0 var(--ou);transform:translateY(-1px)}'
    + '.mv2-corpo{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:10px;padding:4px 12px 10px}'
    + '.mv2-lista{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 2px}'
    + '.mv2-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:9px}'
    + '.mv2-c{position:relative;aspect-ratio:1/1;min-height:70px;border-radius:16px;border:3px solid var(--rc,#8a9a9e);background:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;padding:0;color:inherit;transition:transform .12s}'
    + '.mv2-c:active{transform:scale(.94)}.mv2-c.sel{background:#e3fbf6;box-shadow:0 0 0 3px var(--tq),0 4px 10px rgba(18,143,134,.35)}'
    + '.mv2-q{position:absolute;right:4px;bottom:2px;font:800 11px system-ui;background:var(--tx);color:#fff;border-radius:8px;padding:1px 6px}'
    + '.mv2-det{min-height:0;overflow-y:auto;overscroll-behavior:contain;background:var(--cr);border:2px solid var(--cr2);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px}'
    + '.mv2-det .gi{font-size:54px;text-align:center;line-height:1.1}.mv2-det h3{margin:0;font:400 18px var(--fonte-mw-destaque,inherit);text-align:center}'
    + '.mv2-chip{align-self:center;font-size:11px;font-weight:800;color:#fff;border-radius:999px;padding:2px 10px;background:var(--rc,#8a9a9e)}'
    + '.mv2-det p{margin:0;font-size:13px;line-height:1.35}.mv2-vazio{text-align:center;opacity:.75;font-size:14px;padding:22px 8px}'
    + '.mv2-btn{min-height:46px;border:0;border-radius:14px;font-weight:800;font-size:14px;padding:8px 12px;background:var(--cr2);color:var(--tx)}'
    + '.mv2-btn.pri{background:linear-gradient(180deg,#59d37a,#2fae5f);color:#fff;box-shadow:0 3px 0 #1f8a49}.mv2-btn.ouro{background:linear-gradient(180deg,#ffd76a,#e3b13c);box-shadow:0 3px 0 #b88a1f}'
    + '.mv2-rod{display:flex;align-items:center;gap:8px;margin-top:8px}.mv2-rod .mv2-btn{flex:0 0 auto}'
    + '.mv2-barra{flex:1;height:12px;border-radius:8px;background:var(--cr2);overflow:hidden}.mv2-barra i{display:block;height:100%;background:linear-gradient(90deg,var(--vd),var(--tq))}'
    + '.mv2-aviso{margin:0 12px 4px;padding:6px 10px;border-radius:12px;background:#efe6ff;border:2px solid #7C4DFF;font-weight:800;font-size:12px;text-align:center}'
    + '.mv2-sw{width:44px;height:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #cfd8d6}.mv2-ok{position:absolute;left:4px;top:3px;font:900 12px system-ui;background:var(--vd);color:#fff;border-radius:8px;padding:0 5px}'
    + '.mv2-gt{font:400 15px var(--fonte-mw-destaque,inherit);color:var(--tq2);margin:8px 2px 5px}.mv2-av{display:grid;grid-template-columns:minmax(150px,230px) 1fr;gap:12px;align-items:start}.mv2-foto{background:radial-gradient(circle at 50% 40%,#fff,#d9f4ee);border:3px solid var(--ou);border-radius:20px;display:flex;align-items:center;justify-content:center;min-height:200px;padding:6px}.mv2-foto img{max-width:100%;max-height:260px;image-rendering:auto}'
    + '.mv2-eqs h4{margin:2px 0 6px;font:400 14px var(--fonte-mw-destaque,inherit);color:var(--tq2)}.mv2-eqs{display:flex;flex-direction:column;gap:7px}.mv2-slot{display:flex;align-items:center;gap:10px;min-height:48px;border:2px solid var(--cr2);border-radius:14px;background:#fff;padding:6px 10px;text-align:left;color:inherit;font-weight:800}.mv2-slot b{font-size:24px}.mv2-slot small{display:block;font-weight:600;opacity:.65}.mv2-hb{display:flex;gap:6px}.mv2-hbs{width:44px;height:44px;border-radius:12px;background:#fff;border:2px solid var(--cr2);display:flex;align-items:center;justify-content:center;font-size:22px}.mv2-hbs.on{border-color:var(--tq);box-shadow:0 0 0 2px var(--tq)}'
    + '.mv2-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}.mv2-chip2{min-height:38px;border:2px solid var(--cr2);border-radius:999px;background:#fff;padding:4px 12px;font-weight:800;font-size:12px;color:inherit}.mv2-chip2.on{background:var(--tq);color:#fff;border-color:var(--ou)}'
    + '.mv2-ings{display:flex;flex-direction:column;gap:4px;font-size:13px}.mv2-ing{display:flex;justify-content:space-between;background:#fff;border:2px solid #f3c7c2;border-radius:10px;padding:4px 9px}.mv2-ing.ok{border-color:#bfe8cb}.mv2-ing b{font-size:13px}.mv2-btn:disabled{cursor:not-allowed}'
    + '.mv2-bar{display:flex;gap:6px;margin:0 0 8px;flex-wrap:wrap;align-items:center}.mv2-busca{flex:1 1 110px;min-width:90px;min-height:38px;border:2px solid var(--cr2);border-radius:999px;padding:4px 12px;font:600 13px inherit;background:#fff;color:var(--tx)}.mv2-busca:focus{outline:2px solid var(--tq)}'
    + '.mv2-fv{position:absolute;right:4px;top:2px;font-size:14px;line-height:1}'
    + '.mv2-c.ut{box-shadow:0 0 0 3px #ffe08a,0 0 12px rgba(227,177,60,.75)}.mv2-ctx{margin:0 12px 2px;font-size:11px;font-weight:800;color:var(--tq2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mv2-ctxd{font-size:12px;font-weight:700;background:#fff3d6;border-radius:10px;padding:5px 8px}'
    + '@media (max-width:640px){.mv2-corpo{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}.mv2-det{max-height:42%}}'
    + '@media (max-height:420px){.mv2-foto{min-height:150px}.mv2-foto img{max-height:190px}.mv2-av{grid-template-columns:minmax(130px,190px) 1fr}.mv2{border-radius:16px}.mv2-top{padding:4px 10px 0}.mv2-tit{font-size:17px}.mv2-x{width:40px;height:40px}.mv2-aba{min-height:44px}.mv2-aba b{font-size:17px}.mv2-corpo{grid-template-columns:minmax(0,1fr) 230px;padding:2px 10px 8px}.mv2-c{min-height:62px;font-size:30px}.mv2-det .gi{font-size:40px}}'
    + '@media (prefers-reduced-motion:reduce){.mv2{animation:none}.mv2-c{transition:none}}';
    document.head.appendChild(st);
  }
  function nomeDe(id){
    var p = P(), d = p.defs()[id]; if(d && d.nome) return d.nome;
    var r = p.receitas().filter(function(x){ return x.id === id; })[0]; if(r) return r.nome;
    var b = p.blocos()[id]; if(b && b.nome) return b.nome;
    var c = p.catalogo().filter(function(x){ return x.id === id; })[0]; if(c) return c.nome;
    return humanizar(id);
  }
  function infoInv(it){
    var p = P(), d = p.defs()[it.id], c = p.catalogo().filter(function(x){ return x.id === it.id; })[0], r0 = p.receitas().filter(function(x){ return x.id === it.id; })[0];
    return { tipo:'inv', id:it.id, icone:it.icone, nome:nomeDe(it.id), desc:(d && (d.descricao || d.lore)) || (r0 && r0.descricao) || (c && c.descricao) || 'Um item guardado na mochila.', rar:(d && d.raridade) || (c && c.raridade) || 'comum', qtd:it.qtd, limite:p.limite(it.id), def:d };
  }
  function infoCat(c){ return { tipo:'cat', id:c.id, icone:c.icone || (c.tipo === 'roupa' ? '👕' : c.tipo === 'pele' ? '🧑' : '🎩'), nome:c.nome, desc:c.descricao || '', rar:c.raridade || 'comum', cat:c, cor:(c.tipo === 'roupa' || c.tipo === 'pele') ? c.valor : null }; }
  var lista = function(aba){
    var p = P(), e = p.estado(), out = [];
    if(aba === 'itens' || aba === 'cons' || aba === 'colec'){
      e.inventario.forEach(function(it){
        var d = p.defs()[it.id], t = d ? (d.efeito === 'colecionavel' ? 'colec' : 'cons') : 'itens';
        if(t === aba) out.push(infoInv(it));
      });
    }
    if(aba === 'equip' || aba === 'colec'){
      (e.itensComprados || []).forEach(function(id){
        var c = p.catalogo().filter(function(x){ return x.id === id; })[0]; if(!c) return;
        var eq = (c.tipo === 'arma' || c.tipo === 'ferramenta' || c.tipo === 'roupa' || c.tipo === 'pele' || c.tipo === 'acessorio');
        if((aba === 'equip' && eq) || (aba === 'colec' && !eq && c.tipo !== 'semente')) out.push(infoCat(c));
      });
    }
    return out;
  };
  function selecionado(itens){
    for(var i = 0; i < itens.length; i++) if(itens[i].id === V2.sel) return itens[i];
    return null;
  }
  function htmlDetalhe(it){
    if(!it) return '<div class="mv2-vazio">👆 Toque em um item para ver os detalhes.</div>';
    var R = rar(it.rar), h = '<div style="--rc:' + R[1] + ';display:contents"><div class="gi">' + esc(it.icone) + '</div><h3>' + esc(it.nome) + '</h3><span class="mv2-chip" style="--rc:' + R[1] + '">' + R[0] + '</span><p>' + esc(it.desc) + '</p>';
    if(it.tipo === 'inv') h += '<p><b>Quantidade:</b> ' + it.qtd + ' / ' + it.limite + '</p>';
    h += '<div data-acoes></div></div>';
    return h;
  }
  var VAZIO = { itens:'🎒 Nenhum material ainda.<br>Colete madeira, pedras e flores pelo mundo! 🌳', cons:'🧪 Nenhum consumível.<br>Fabrique poções na aba Combinar ou abra baús! 🛠️', colec:'📚 Sua coleção está vazia.<br>Descubra tesouros escondidos para completá-la! ✨', comb:'🛠️ Ainda não dá para fabricar nada.<br>Junte mais materiais e volte aqui!' };
  function htmlCards(itens){
    if(!itens.length) return '<div class="mv2-vazio">' + (VAZIO[V2.aba] || 'Nada por aqui ainda.<br>Explore o mundo para encontrar novidades! 🌳') + '</div>';
    return '<div class="mv2-grade">' + itens.map(function(it){
      var R = rar(it.rar);
      return '<button type="button" class="mv2-c' + (it.id === V2.sel ? ' sel' : '') + '" data-v2="sel" data-id="' + esc(it.id) + '" style="--rc:' + R[1] + '" aria-label="' + esc(it.nome) + '">' + (it.cor ? '<span class="mv2-sw" style="background:' + esc(it.cor) + '"></span>' : esc(it.icone)) + (it.tipo === 'inv' ? '<span class="mv2-q">' + it.qtd + '</span>' : it.tipo === 'rec' ? (it.lock ? '<span class="mv2-ok" style="background:#8a9a9e">🔒</span>' : it.unico ? '<span class="mv2-ok">✔</span>' : it.pode ? '<span class="mv2-ok">✔</span>' : '') : (equipado(it) ? '<span class="mv2-ok">✔</span>' : '')) + (meta().fav.indexOf(it.id) !== -1 ? '<span class="mv2-fv">⭐</span>' : '') + (meta().bloq.indexOf(it.id) !== -1 ? '<span class="mv2-fv" style="top:auto;bottom:2px;right:auto;left:4px">🔒</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function htmlAbaEspecial(aba){
    if(aba === 'avatar') return htmlAvatar();
    if(aba === 'comb') return '<div class="mv2-vazio">🛠️ Combinar materiais<br><br><button class="mv2-btn pri" data-v2="fab" type="button">Abrir a bancada de fabricação</button></div>';
    return '';
  }
  V2.render = function(painel){
    var p = P(); if(!p) throw new Error('sem ponte');
    css(); painel.classList.add('mv2-on');
    if(!painel.__mv2){ painel.__mv2 = 1; painel.addEventListener('click', aoClicar); painel.addEventListener('input', aoDigitar); }
    var e = p.estado(), cap = p.cap(), n = e.inventario.length, especial = (V2.aba === 'avatar');
    var itens = especial ? [] : organizar(lista(V2.aba)), s = selecionado(itens); if(V2.aba !== 'avatar' && V2.aba !== 'comb') recentes();
    if(!s && itens.length && V2.sel !== null){ V2.sel = null; }
    var h = '<div class="mv2" role="dialog" aria-label="Mochila"><div class="mv2-top"><div class="mv2-tit">🎒 Mochila</div><div class="mv2-cap">' + n + '/' + cap + '</div><button type="button" class="mv2-x" data-v2="fechar" aria-label="Fechar">✕</button></div>';
    h += '<div class="mv2-abas" role="tablist">' + ABAS.map(function(a){ return '<button type="button" role="tab" class="mv2-aba' + (a[0] === V2.aba ? ' on' : '') + '" data-v2="aba" data-aba="' + a[0] + '" aria-selected="' + (a[0] === V2.aba) + '"><b>' + a[1] + '</b>' + a[2] + '</button>'; }).join('') + '</div>';
    if(V2.desfazer && Date.now() < V2.desfazer.exp) h += '<div class="mv2-aviso" style="background:#fff3d6;border-color:#e3b13c">🗑️ ' + esc(V2.desfazer.icone) + ' descartado ' + (V2.desfazer.qtd > 1 ? '(' + V2.desfazer.qtd + 'x) ' : '') + '<button type="button" class="mv2-btn ouro" style="min-height:36px;padding:2px 12px;margin-left:8px" data-v2="desfazer">↩️ Desfazer</button></div>';
    if(p.hotbar.alvo() !== null) h += '<div class="mv2-aviso">🎯 Escolha um item para o slot ' + (p.hotbar.alvo() + 1) + ' da hotbar</div>';
    h += '<div class="mv2-corpo">';
    if(especial) h += '<div class="mv2-lista" style="grid-column:1/-1">' + htmlAbaEspecial(V2.aba) + '</div>';
    else {
      h += '<div class="mv2-lista">' + barra() + '<div class="mv2-itens">' + corpoLista(itens) + '</div>';
      if(V2.aba === 'itens' || V2.aba === 'cons'){
        var max = (e.mochilaNivel || 0) >= p.maxNivel;
        h += '<div class="mv2-rod"><div class="mv2-barra" title="Espaço usado"><i style="width:' + Math.min(100, Math.round(100 * n / cap)) + '%"></i></div>' + (max ? '<span style="font-weight:800;font-size:12px">Nível máximo</span>' : '<button type="button" class="mv2-btn ouro" data-v2="evoluir">⬆️ Evoluir · ' + p.custoUp() + '🪙</button>') + '</div>';
      }
      h += '</div><div class="mv2-det">' + (itens.length || s ? htmlDetalhe(s) : '<div class="mv2-vazio">✨ Os detalhes aparecem aqui quando você tiver algo nesta aba.</div>') + '</div>';
    }
    h += '</div></div>';
    painel.innerHTML = h;
    if(s && V2.acoes) V2.acoes(painel.querySelector('[data-acoes]'), s);
    p.escala && p.escala();
  };
  function aoClicar(ev){
    var painel = ev.currentTarget, P0 = P(), t = ev.target;
    if(t === painel){ P0.fechar(); return; }
    var b = t.closest && t.closest('[data-v2]'); if(!b || !painel.contains(b)) return;
    var a = b.getAttribute('data-v2');
    if(a === 'fechar') P0.fechar();
    else if(a === 'aba'){ V2.conf = null; V2.aba = b.getAttribute('data-aba'); V2.sel = null; P0.render(); }
    else if(a === 'sel'){ V2.conf = null; V2.sel = b.getAttribute('data-id'); if(!V2.escolherSlot || !V2.escolherSlot(V2.sel)) P0.render(); }
    else if(a === 'evoluir'){ P0.evoluir(); }
    else if(a === 'fab'){ P0.fechar(); P0.fab(); }
    else if(V2.acao) V2.acao(a, b, ev);
  }
  V2.etapa = 9;

  /* ---------- Etapa 3: painel inteligente de ações (itens e consumíveis) ---------- */
  var ROT = { voo:'Voar', planar:'Usar as asas', cura:'Beber', plantar:'Plantar', tocha:'Acender / guardar', colocar_explosivo:'Posicionar', colocar_runa_protecao:'Posicionar', chamar_barco:'Chamar o barco', escudo_temporario:'Ativar escudo', xp_bonus:'Usar', ruim:'Arriscar', bom:'Usar' };
  V2.conf = null; V2.trava = 0; var tConf = 0;
  function destrutivo(d){ return !!(d && /^(recomecar|reiniciar)/.test(d.efeito || '')); }
  function ehIngrediente(id){ return P().receitas().some(function(r){ return r.ingredientes.some(function(i){ return i.id === id; }); }); }
  function btn(a, rot, cls, id){ return '<button type="button" class="mv2-btn ' + (cls || '') + '" data-v2="' + a + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + rot + '</button>'; }
  V2.acoes = function(box, s){
    if(!box || s.tipo !== 'inv') return;
    var p = P(), d = s.def, h = '';
    var bloco = p.blocos()[s.id];
    if(d && d.efeito === 'colecionavel'){
      h += btn('usar', '📖 Examinar', 'pri');
    } else if(d){
      var conf = (V2.conf === 'usar:' + s.id), r = ROT[d.efeito] || 'Usar';
      if(d.efeito === 'flor_combinavel') h += btn('combinar', '🛠️ Combinar flores', 'pri') + btn('usar', '✨ ' + r);
      else h += destrutivo(d) ? btn('usar', conf ? '⚠️ Confirmar: ' + r : '🔄 ' + r, conf ? 'pri' : '') : btn('usar', '✨ ' + r, 'pri');
      var fix = p.estado().hotbar.indexOf(s.id) !== -1;
      h += btn('pin', fix ? '📌 Tirar da hotbar' : '📌 Fixar na hotbar', fix ? 'ouro' : '');
    } else if(bloco){
      var on = p.blocoPreferido() === s.id;
      h += btn('bloco', on ? '✅ Bloco selecionado (tirar)' : '🧱 Usar como bloco', on ? 'ouro' : 'pri');
    }
    if(!(d && d.efeito === 'colecionavel') && ehIngrediente(s.id)) h += btn('combinar', '🛠️ Combinar', d ? '' : 'pri');
    if(d && d.naoDescartavel) h += '<div class="mv2-vazio" style="padding:6px">🔒 Item de missão: não pode ser descartado.</div>';
    else { var cd = (V2.conf === 'desc:' + s.id); h += btn('descartar', cd ? '⚠️ Toque de novo: jogar fora ' + s.qtd + 'x' : '🗑️ Descartar', cd ? 'pri" style="background:#e0483f;box-shadow:0 3px 0 #a52d27' : ''); }
    box.style.cssText = 'display:flex;flex-direction:column;gap:7px;margin-top:4px';
    box.innerHTML = h;
  };
  function agendarLimpeza(){ clearTimeout(tConf); tConf = setTimeout(function(){ if(V2.conf){ V2.conf = null; var p = P(); if(p && p.hotbar.aberto()) p.render(); } }, 4000); }
  V2.escolherSlot = function(id){
    var p = P(), alvo = p.hotbar.alvo(); if(alvo === null) return false;
    var def = p.defs()[id], cat = p.catalogo().filter(function(x){ return x.id === id; })[0];
    var ok = (def && def.efeito !== 'colecionavel') || (cat && (cat.tipo === 'arma' || cat.tipo === 'ferramenta'));
    if(!ok) return false;
    p.hotbar.noSlot(id, alvo); p.fechar(); return true;
  };
  V2.acao = function(a, b){
    var p = P(), id = V2.sel, agora = Date.now();
    if(agora < V2.trava) return; V2.trava = agora + 350;
    var inv = p.estado().inventario.filter(function(i){ return i.id === id; })[0];
    if(!inv && a !== 'combinar') { p.render(); return; }
    var d = p.defs()[id];
    if(a === 'usar'){
      if(destrutivo(d) && V2.conf !== 'usar:' + id){ V2.conf = 'usar:' + id; agendarLimpeza(); p.render(); return; }
      V2.conf = null; p.consumir(id);
      if(p.hotbar.aberto()) p.render();
    } else if(a === 'pin'){ p.hotbar.pin(id); p.render(); }
    else if(a === 'bloco'){ var on = p.blocoPreferido() === id; p.blocoPreferido(on ? null : id); p.toast(on ? '🧱 Seleção limpa — voltou ao automático' : '🧱 ' + nomeDe(id) + ' selecionado para colocar'); p.render(); }
    else if(a === 'combinar'){ V2.aba = 'comb'; V2.preselecao = id; p.render(); }
    else if(a === 'descartar'){
      if(V2.conf !== 'desc:' + id){ V2.conf = 'desc:' + id; agendarLimpeza(); p.render(); return; }
      V2.conf = null; var antes = p.estado().inventario.length; p.descartar(id);
      if(p.estado().inventario.length < antes) V2.sel = null;
      p.render();
    }
  };

  /* ---------- Etapa 4: avatar real + equipamentos ---------- */
  var CAMPO = { roupa:'corRoupa', pele:'corPele', acessorio:'acessorio' };
  var GRUPOS = [['arma','⚔️ Armas'],['ferramenta','🛠️ Ferramentas'],['roupa','👕 Roupas'],['pele','🧑 Peles'],['acessorio','🎩 Acessórios']];
  V2.fotos = {}; V2.fotosN = 0;
  function equipado(it){
    if(!it || it.tipo !== 'cat') return false; var e = P().estado(), c = it.cat, av = e.avatar || {};
    if(c.tipo === 'arma' || c.tipo === 'ferramenta') return e.hotbar.indexOf(c.id) !== -1;
    return CAMPO[c.tipo] ? av[CAMPO[c.tipo]] === c.valor : false;
  }
  function foto(chave, gerar){
    if(V2.fotos[chave] !== undefined) return V2.fotos[chave];
    var u = null; try{ u = gerar(); }catch(x){ u = null; }
    if(V2.fotosN > 14){ V2.fotos = {}; V2.fotosN = 0; }
    V2.fotos[chave] = u; V2.fotosN++; return u;
  }
  function fotoAtual(){ var av = P().estado().avatar || {}; return foto('a|' + av.corRoupa + '|' + av.corPele + '|' + av.acessorio + '|' + av.estiloCalca + '|' + av.corCalca, function(){ return P().snapshot(220, 280); }); }
  function nomeEquip(tipo){
    var p = P(), av = p.estado().avatar || {}, v = av[CAMPO[tipo]];
    var c = p.catalogo().filter(function(x){ return x.tipo === tipo && x.valor === v; })[0];
    return c ? c.nome : (v === undefined ? '—' : 'Personalizado');
  }
  function iconeSlot(id){
    if(!id) return ''; var p = P(), c = p.catalogo().filter(function(x){ return x.id === id; })[0]; if(c) return c.icone || '🎒';
    var i = p.estado().inventario.filter(function(x){ return x.id === id; })[0]; return i ? i.icone : '❔';
  }
  function htmlAvatar(){
    var p = P(), e = p.estado(), u = fotoAtual();
    var h = '<div class="mv2-av"><div class="mv2-foto">' + (u ? '<img alt="Seu avatar" src="' + u + '">' : '<div style="font-size:90px">🧍</div>') + '</div><div class="mv2-eqs">';
    h += '<h4>Em uso agora</h4>';
    [['roupa','👕','Roupa'],['pele','🧑','Pele'],['acessorio','🎩','Acessório']].forEach(function(t){ h += '<button type="button" class="mv2-slot" data-v2="irEquip" data-tipo="' + t[0] + '"><b>' + t[1] + '</b><span><small>' + t[2] + '</small>' + esc(nomeEquip(t[0])) + '</span></button>'; });
    h += '<h4>Hotbar</h4><div class="mv2-hb">' + e.hotbar.map(function(id, i){ return '<span class="mv2-hbs' + (i === e.hotbarSelecionado ? ' on' : '') + '">' + esc(iconeSlot(id)) + '</span>'; }).join('') + '</div>';
    h += '<button type="button" class="mv2-btn pri" data-v2="irEquip" data-tipo="roupa">🛡️ Trocar equipamentos</button></div></div>';
    return h;
  }
  function htmlGrupos(itens){
    if(!itens.length) return '<div class="mv2-vazio">Você ainda não tem equipamentos.<br>Compre na Galeria! 🛍️</div>';
    return GRUPOS.map(function(g){
      var l = itens.filter(function(i){ return i.cat.tipo === g[0]; }); if(!l.length) return '';
      return '<div class="mv2-gt">' + g[1] + '</div>' + htmlCards(l);
    }).join('');
  }
  var _htmlCards = htmlCards;
  var _acoes = V2.acoes;
  V2.acoes = function(box, s){
    if(!box) return;
    if(s.tipo === 'inv') return _acoes(box, s);
    var p = P(), c = s.cat, eq = equipado(s), h = '';
    var img = box.parentNode.querySelector('.gi');
    if(img && (CAMPO[c.tipo])){
      var u = foto('p|' + c.tipo + '|' + c.valor + '|' + JSON.stringify((p.estado().avatar || {}).corRoupa + (p.estado().avatar || {}).corPele + (p.estado().avatar || {}).acessorio), function(){ return p.previa(CAMPO[c.tipo], c.valor, 160, 200); });
      if(u) img.innerHTML = '<img alt="Pré-visualização" src="' + u + '" style="height:110px;width:auto">';
    }
    var stats = ''; if(c.danoBase !== undefined) stats += '<p><b>Dano:</b> ' + esc(c.danoBase) + '</p>'; if(Array.isArray(c.eficazContra) && c.eficazContra.length) stats += '<p><b>Eficaz contra:</b> ' + esc(c.eficazContra.join(', ')) + '</p>';
    if(stats) box.insertAdjacentHTML('beforebegin', stats);
    if(eq) h += '<div class="mv2-vazio" style="padding:6px">✅ ' + ((c.tipo === 'arma' || c.tipo === 'ferramenta') ? 'Já está na sua hotbar.' : 'Em uso no avatar.') + '</div>';
    else h += btn('equipar', (c.tipo === 'arma' || c.tipo === 'ferramenta') ? '⚔️ Equipar na hotbar' : '✨ Equipar', 'pri');
    box.style.cssText = 'display:flex;flex-direction:column;gap:7px;margin-top:4px'; box.innerHTML = h;
  };
  var _acao = V2.acao;
  V2.acao = function(a, b, ev){
    var p = P();
    if(a === 'irEquip'){ V2.aba = 'equip'; V2.sel = null; p.render(); return; }
    if(a === 'equipar'){
      var agora = Date.now(); if(agora < V2.trava) return; V2.trava = agora + 350;
      var c = p.catalogo().filter(function(x){ return x.id === V2.sel; })[0];
      if(!c || !p.possuiItem(c.id)){ p.render(); return; }
      p.equipar(c); p.render(); return;
    }
    return _acao(a, b, ev);
  };
  V2.etapa = 9;

  /* ---------- Etapa 5: Combinar (receitas e fabricação existentes) ---------- */
  V2.filtroComb = 'todas'; V2.preselecao = null; V2.icones = {};
  function qtdInv(id){ var i = P().estado().inventario.filter(function(x){ return x.id === id; })[0]; return i ? i.qtd : 0; }
  function iconeDe(id){
    var i = P().estado().inventario.filter(function(x){ return x.id === id; })[0]; if(i){ V2.icones[id] = i.icone; return i.icone; }
    return V2.icones[id] || (P().receitas().filter(function(r){ return r.id === id; })[0] || {}).icone || '▫️';
  }
  function bloqueada(r){ var e = P().estado(); return !!(r.requerManual && !e.manualDragaoEncontrado); }
  function jaTem(r){ return !!(r.unico && P().possuiItem(r.id)); }
  function motivoSemEspaco(r){
    if(r.unico) return '';
    var p = P(), inv = p.estado().inventario, rend = r.rendimento || 1, ex = inv.filter(function(x){ return x.id === r.id; })[0];
    var livres = inv.filter(function(x){ var ing = r.ingredientes.filter(function(g){ return g.id === x.id; })[0]; return !(ing && x.qtd - ing.qtd <= 0); }).length;
    if(ex) return (ex.qtd + rend > p.limite(r.id)) ? 'Você já tem o máximo deste item (' + p.limite(r.id) + ').' : '';
    return livres >= p.cap() ? 'Mochila cheia: libere um espaço antes de fabricar.' : '';
  }
  function infoRec(r){ var p = P(); return { tipo:'rec', id:r.id, icone:r.icone || '🛠️', nome:r.nome, desc:r.descricao || '', rar:'comum', rec:r, pode:p.temMateriais(r), lock:bloqueada(r), unico:jaTem(r) }; }
  function listaComb(){
    var p = P(), todas = p.receitas().map(infoRec), pre = V2.preselecao;
    if(pre) todas = todas.filter(function(i){ return i.rec.ingredientes.some(function(g){ return g.id === pre; }); });
    else if(V2.filtroComb === 'posso') todas = todas.filter(function(i){ return i.pode && !i.lock && !i.unico; });
    return todas.sort(function(a, b){ return (b.pode - a.pode) || 0; });
  }
  function chipsComb(){
    var pre = V2.preselecao, h = '<div class="mv2-chips">';
    if(pre) return h + '<span class="mv2-chip2 on">Receitas com ' + esc(iconeDe(pre)) + ' ' + esc(nomeDe(pre)) + '</span><button type="button" class="mv2-chip2" data-v2="limparPre">✕ Ver todas</button></div>';
    return h + ['todas|Todas', 'posso|✔ Posso fabricar'].map(function(c){ var k = c.split('|'); return '<button type="button" class="mv2-chip2' + (V2.filtroComb === k[0] ? ' on' : '') + '" data-v2="filtroComb" data-f="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
  }
  var _lista = lista; lista = function(aba){ return aba === 'comb' ? listaComb() : _lista(aba); };
  var _acoes5 = V2.acoes;
  V2.acoes = function(box, s){
    if(!box) return;
    if(s.tipo !== 'rec') return _acoes5(box, s);
    var r = s.rec, p = P(), h = '<div class="mv2-ings"><b>Materiais</b>' + r.ingredientes.map(function(g){ var t = qtdInv(g.id), ok = t >= g.qtd; return '<div class="mv2-ing' + (ok ? ' ok' : '') + '"><span>' + esc(iconeDe(g.id)) + ' ' + esc(nomeDe(g.id)) + '</span><b>' + t + '/' + g.qtd + '</b></div>'; }).join('') + '</div>';
    h += '<p><b>Resultado:</b> ' + esc(s.icone) + ' ' + esc(s.nome) + ((r.rendimento || 1) > 1 ? ' ×' + r.rendimento : '') + '</p>';
    var motivo = s.lock ? '🔒 Procure o Manual Secreto para liberar esta receita.' : s.unico ? '✅ Você já possui este item único.' : (!s.pode ? 'Faltam materiais.' : motivoSemEspaco(r));
    box.insertAdjacentHTML('beforebegin', h);
    box.style.cssText = 'display:flex;flex-direction:column;gap:7px;margin-top:4px';
    box.innerHTML = (motivo ? '<div class="mv2-vazio" style="padding:6px">' + motivo + '</div>' : '') + '<button type="button" class="mv2-btn pri" data-v2="fabricar"' + (motivo ? ' disabled style="opacity:.45"' : '') + '>🛠️ Fabricar</button>';
  };
  var _acao5 = V2.acao;
  V2.acao = function(a, b, ev){
    var p = P();
    if(a === 'limparPre'){ V2.preselecao = null; V2.sel = null; p.render(); return; }
    if(a === 'filtroComb'){ V2.filtroComb = b.getAttribute('data-f'); V2.sel = null; p.render(); return; }
    if(a === 'fabricar'){
      var agora = Date.now(); if(agora < V2.trava) return; V2.trava = agora + 600;
      var r = p.receitas().filter(function(x){ return x.id === V2.sel; })[0];
      if(!r || bloqueada(r) || jaTem(r) || !p.temMateriais(r) || motivoSemEspaco(r)){ p.render(); return; }
      var antes = qtdInv(r.id); p.fabricar(r.id); p.render(); return;
    }
    return _acao5(a, b, ev);
  };
  V2.etapa = 9;

  /* ---------- Etapa 6: organização (busca, filtro, ordem, agrupar, favoritos, recentes, bloqueio, desfazer) ---------- */
  var ORD = [['recente','🕘 Recentes'],['az','🔤 A–Z'],['qtd','🔢 Quantidade'],['rar','💎 Raridade']];
  var FIL = [['todos','⭐ Todos'],['fav','⭐ Favoritos'],['rec','🕘 Novos'],['bloq','🔒 Bloqueados']];
  var ORDR = { comum:0, incomum:1, rara:2, raro:2, epico:3, lendario:4, lendaria:4 };
  V2.busca = ''; V2.filtro = 'todos'; V2.desfazer = null; var tDes = 0;
  function meta(){
    var e = P().estado(), m = e.mochilaV2; if(!m || typeof m !== 'object') m = e.mochilaV2 = {};
    ['fav', 'bloq', 'rec'].forEach(function(k){ if(!Array.isArray(m[k])) m[k] = []; m[k] = m[k].filter(function(x){ return typeof x === 'string'; }); });
    if(!m.qtd || typeof m.qtd !== 'object') m.qtd = {};
    if(!m.pref || typeof m.pref !== 'object') m.pref = {};
    if(!ORD.some(function(o){ return o[0] === m.pref.ord; })) m.pref.ord = 'recente';
    m.pref.agr = !!m.pref.agr; return m;
  }
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function recentes(){
    var p = P(), m = meta(), inv = p.estado().inventario, mudou = false, base = Object.keys(m.qtd).length > 0 || m.rec.length > 0;
    var novo = {};
    inv.forEach(function(it){
      novo[it.id] = it.qtd;
      if(base && (m.qtd[it.id] === undefined || it.qtd > m.qtd[it.id])){ m.rec = [it.id].concat(m.rec.filter(function(x){ return x !== it.id; })).slice(0, 15); mudou = true; }
    });
    var a = JSON.stringify(m.qtd), b = JSON.stringify(novo); if(a !== b){ m.qtd = novo; mudou = true; }
    if(mudou) p.salvar();
  }
  function grupoDe(it){
    var d = it.def, ef = d ? d.efeito : '';
    if(it.tipo !== 'inv') return '📦 Outros';
    if(!d) return P().blocos()[it.id] ? '🧱 Blocos' : '🪵 Materiais';
    if(ef === 'cura') return '❤️ Cura';
    if(/explosivo|runa/.test(ef)) return '💣 Explosivos e runas';
    if(ef === 'plantar' || ef === 'flor_combinavel' || ef === 'flor_dragao') return '🌱 Plantas';
    if(/voo|planar|velocidade|super_salto|respiracao|chamar_barco/.test(ef)) return '🪽 Movimento';
    if(ef === 'colecionavel') return '📚 Colecionáveis';
    return '✨ Efeitos';
  }
  function organizar(itens){
    var m = meta(), q = norm(V2.busca), f = V2.filtro, out = itens.filter(function(it){
      if(q && norm(it.nome).indexOf(q) === -1) return false;
      if(f === 'fav') return m.fav.indexOf(it.id) !== -1;
      if(f === 'rec') return m.rec.indexOf(it.id) !== -1;
      if(f === 'bloq') return m.bloq.indexOf(it.id) !== -1;
      return true;
    });
    var o = m.pref.ord;
    out.sort(function(a, b){
      var fa = m.fav.indexOf(a.id) !== -1 ? 0 : 1, fb = m.fav.indexOf(b.id) !== -1 ? 0 : 1; if(fa !== fb) return fa - fb;
      if(o === 'qtd' && a.tipo === 'inv' && b.tipo === 'inv' && b.qtd !== a.qtd) return b.qtd - a.qtd;
      if(o === 'rar'){ var d = (ORDR[b.rar] || 0) - (ORDR[a.rar] || 0); if(d) return d; }
      if(o === 'recente'){ var ra = m.rec.indexOf(a.id), rb = m.rec.indexOf(b.id); ra = ra < 0 ? 99 : ra; rb = rb < 0 ? 99 : rb; if(ra !== rb) return ra - rb; }
      return String(a.nome).localeCompare(String(b.nome), 'pt-BR');
    });
    return out;
  }
  function barra(){
    if(V2.aba === 'comb') return chipsComb();
    var m = meta(), od = ORD.filter(function(o){ return o[0] === m.pref.ord; })[0], fl = FIL.filter(function(o){ return o[0] === V2.filtro; })[0];
    return '<div class="mv2-bar"><input type="search" class="mv2-busca" placeholder="🔍 Buscar" aria-label="Buscar por nome" value="' + esc(V2.busca) + '" maxlength="30"><button type="button" class="mv2-chip2' + (V2.filtro !== 'todos' ? ' on' : '') + '" data-v2="ciclaFiltro">' + fl[1] + '</button><button type="button" class="mv2-chip2" data-v2="ciclaOrd">' + od[1] + '</button><button type="button" class="mv2-chip2' + (m.pref.agr ? ' on' : '') + '" data-v2="agrupar" aria-pressed="' + m.pref.agr + '">▦ Agrupar</button></div>';
  }
  function corpoLista(itens){
    var r = corpoLista0(itens);
    if(V2.aba === 'colec' && itens.length && !(V2.busca || V2.filtro !== 'todos')) r = '<div class="mv2-gt">📚 ' + itens.length + (itens.length === 1 ? ' tesouro' : ' tesouros') + ' na coleção</div>' + r;
    return r;
  }
  function corpoLista0(itens){
    if(V2.aba === 'comb') return htmlCards(itens);
    if(!itens.length && (V2.busca || V2.filtro !== 'todos')) return '<div class="mv2-vazio">Nada encontrado com esse filtro. 🔎</div>';
    if(V2.aba === 'equip') return htmlGrupos(itens);
    if(meta().pref.agr){
      var g = {}, ordem = []; itens.forEach(function(it){ var k = grupoDe(it); if(!g[k]){ g[k] = []; ordem.push(k); } g[k].push(it); });
      return ordem.sort().map(function(k){ return '<div class="mv2-gt">' + k + '</div>' + htmlCards(g[k]); }).join('');
    }
    return htmlCards(itens);
  }
  function aoDigitar(ev){
    var t = ev.target; if(!t.classList || !t.classList.contains('mv2-busca')) return;
    V2.busca = t.value; var painel = ev.currentTarget, box = painel.querySelector('.mv2-itens'); if(!box) return;
    box.innerHTML = corpoLista(organizar(lista(V2.aba)));
  }
  var _acoes6 = V2.acoes;
  V2.acoes = function(box, s){
    _acoes6(box, s); if(!box || s.tipo === 'rec') return;
    var m = meta(), fav = m.fav.indexOf(s.id) !== -1, bl = m.bloq.indexOf(s.id) !== -1, d = s.def, podeBloq = s.tipo === 'inv' && !(d && d.naoDescartavel);
    var extra = '<div style="display:flex;gap:6px"><button type="button" class="mv2-btn' + (fav ? ' ouro' : '') + '" style="flex:1" data-v2="fav">' + (fav ? '⭐ Favorito' : '☆ Favoritar') + '</button>' + (podeBloq ? '<button type="button" class="mv2-btn' + (bl ? ' ouro' : '') + '" style="flex:1" data-v2="bloq">' + (bl ? '🔒 Bloqueado' : '🔓 Bloquear') + '</button>' : '') + '</div>';
    var dd = box.querySelector('[data-v2=descartar]');
    if(dd){ if(bl){ dd.disabled = true; dd.style.opacity = '.5'; dd.textContent = '🔒 Desbloqueie para descartar'; } box.insertBefore(document.createRange().createContextualFragment(extra), dd); }
    else box.insertAdjacentHTML('beforeend', extra);
  };
  var _acao6 = V2.acao;
  V2.acao = function(a, b, ev){
    var p = P(), m = meta();
    if(a === 'ciclaFiltro'){ var i = FIL.map(function(x){ return x[0]; }).indexOf(V2.filtro); V2.filtro = FIL[(i + 1) % FIL.length][0]; p.render(); return; }
    if(a === 'ciclaOrd'){ var j = ORD.map(function(x){ return x[0]; }).indexOf(m.pref.ord); m.pref.ord = ORD[(j + 1) % ORD.length][0]; p.salvar(); p.render(); return; }
    if(a === 'agrupar'){ m.pref.agr = !m.pref.agr; p.salvar(); p.render(); return; }
    if(a === 'fav' || a === 'bloq'){
      var k = a === 'fav' ? 'fav' : 'bloq', id = V2.sel, ix = m[k].indexOf(id);
      if(ix === -1) m[k].push(id); else m[k].splice(ix, 1);
      p.salvar(); p.render(); return;
    }
    if(a === 'desfazer'){
      var dsf = V2.desfazer; if(!dsf || Date.now() > dsf.exp){ V2.desfazer = null; p.render(); return; }
      var inv = p.estado().inventario, ex = inv.filter(function(x){ return x.id === dsf.id; })[0], lim = p.limite(dsf.id);
      if(ex) ex.qtd = Math.min(lim, ex.qtd + dsf.qtd);
      else { if(inv.length >= p.cap()){ p.toast('🎒 Sem espaço para desfazer: libere um espaço primeiro.'); return; } inv.push({ id:dsf.id, icone:dsf.icone, qtd:Math.min(dsf.qtd, lim) }); }
      V2.desfazer = null; p.atualizar(); p.salvar(); p.toast('↩️ ' + dsf.icone + ' voltou para a mochila.'); p.render(); return;
    }
    if(a === 'descartar'){
      if(m.bloq.indexOf(V2.sel) !== -1){ p.toast('🔒 Item bloqueado: desbloqueie para descartar.'); return; }
      var it = p.estado().inventario.filter(function(x){ return x.id === V2.sel; })[0], cp = it ? { id:it.id, icone:it.icone, qtd:it.qtd } : null;
      var r = _acao6(a, b, ev);
      if(cp && !p.estado().inventario.some(function(x){ return x.id === cp.id; })){ cp.exp = Date.now() + 20000; V2.desfazer = cp; clearTimeout(tDes); tDes = setTimeout(function(){ V2.desfazer = null; if(p.hotbar.aberto()) p.render(); }, 20500); p.render(); }
      return r;
    }
    return _acao6(a, b, ev);
  };
  V2.etapa = 9;

  /* ---------- Etapa 7: contexto por mundo (só recomendação visual; nunca troca/consome/altera nada) ---------- */
  var MUNDOS = { hub:['🏡','Hub'], arena:['⚔️','Arena'], refugio:['🌿','Refúgio'], caverna:['🕳️','Caverna'], submersa:['🌊','Caverna submersa'], oceano:['🐚','Oceano'], outro:['🧭','Mundo especial'] };
  var REGRAS = {
    hub:{ ef:['voo','planar','velocidade','super_salto','xp_bonus'], tp:[], why:'ajuda a explorar o mundo' },
    arena:{ ef:['cura','escudo_temporario','buff_ataque_temporario'], tp:['arma'], why:'ajuda nas batalhas' },
    refugio:{ ef:['plantar','flor_combinavel','flor_dragao','cura'], tp:[], why:'ajuda a cuidar do refúgio' },
    caverna:{ ef:['tocha','colocar_explosivo','cura'], tp:['ferramenta'], why:'ajuda a explorar no escuro' },
    submersa:{ ef:['respiracao_aquatica','tocha','cura'], tp:[], why:'ajuda debaixo d’água' },
    oceano:{ ef:['respiracao_aquatica','chamar_barco','velocidade'], tp:[], why:'ajuda no mar' }
  };
  V2.mundoTeste = null;
  function mundoAgora(){ var m = V2.mundoTeste || (P().mundo ? P().mundo() : 'hub'); return MUNDOS[m] ? m : 'hub'; }
  function util(it){
    var r = REGRAS[mundoAgora()]; if(!r) return '';
    if(it.tipo === 'inv' && it.def && r.ef.indexOf(it.def.efeito) !== -1) return r.why;
    if(it.tipo === 'cat' && it.cat && r.tp.indexOf(it.cat.tipo) !== -1) return r.why;
    return '';
  }
  V2.util = util; V2.mundoAgora = mundoAgora;
  FIL.push(['util', '✨ Úteis aqui']);
  var _organizar = organizar;
  organizar = function(itens){
    if(V2.filtro !== 'util') return _organizar(itens);
    var f = V2.filtro; V2.filtro = 'todos'; var out = _organizar(itens); V2.filtro = f;
    return out.filter(function(it){ return !!util(it); });
  };
  var _htmlCards7 = htmlCards;
  htmlCards = function(itens){
    var h = _htmlCards7(itens);
    if(!REGRAS[mundoAgora()]) return h;
    // marca os cartões úteis (apenas classe visual)
    return h.replace(/<button type="button" class="mv2-c([^"]*)" data-v2="sel" data-id="([^"]*)"/g, function(m, c, id){
      var it = itens.filter(function(x){ return esc(x.id) === id; })[0];
      return it && util(it) ? '<button type="button" class="mv2-c' + c + ' ut" data-v2="sel" data-id="' + id + '"' : m;
    });
  };
  var _acoes7 = V2.acoes;
  V2.acoes = function(box, s){
    _acoes7(box, s); if(!box || s.tipo === 'rec') return; var u = util(s);
    if(u) box.insertAdjacentHTML('beforebegin', '<div class="mv2-ctxd">✨ Sugestão para ' + MUNDOS[mundoAgora()][1] + ': ' + esc(u) + '.</div>');
  };
  var _render7 = V2.render;
  V2.render = function(painel){
    _render7(painel);
    var m = mundoAgora(), M = MUNDOS[m], tabs = painel.querySelector('.mv2-abas'); if(!tabs) return;
    if(V2.aba === 'avatar' || V2.aba === 'comb') return;
    var n = 0; try{ n = painel.querySelectorAll('.mv2-c.ut').length; }catch(_){}
    var d = document.createElement('div'); d.className = 'mv2-ctx';
    d.textContent = '📍 ' + M[0] + ' ' + M[1] + (REGRAS[m] ? ' · itens com brilho dourado ✨ ajudam aqui (sugestão)' : '');
    tabs.insertAdjacentElement('afterend', d);
  };
  /* ---------- Etapa 8: acessibilidade, teclado, foco, robustez e desempenho ---------- */
  function chaveFoco(el){
    if(!el || !el.getAttribute) return null; var a = el.getAttribute('data-v2'); if(!a) return null;
    var sel = '[data-v2="' + a + '"]'; ['data-id', 'data-aba', 'data-f', 'data-tipo'].forEach(function(k){ var v = el.getAttribute(k); if(v !== null) sel += '[' + k + '="' + v.replace(/"/g, '') + '"]'; }); return sel;
  }
  var _render8 = V2.render;
  V2.render = function(painel){
    var foco = painel.contains(document.activeElement) && document.activeElement !== painel ? chaveFoco(document.activeElement) : null, primeira = !painel.querySelector('.mv2');
    var rolagem = (painel.querySelector('.mv2-lista') || {}).scrollTop || 0;
    try{ _render8(painel); }catch(e){ painel.classList.remove('mv2-on'); throw e; }
    var lista0 = painel.querySelector('.mv2-lista'); if(lista0 && rolagem && !primeira) lista0.scrollTop = rolagem;
    var alvo = null;
    try{ alvo = foco ? painel.querySelector(foco) : null; }catch(_){ alvo = null; }
    if(!alvo && primeira) alvo = painel.querySelector('.mv2-aba.on');
    if(alvo && alvo.focus) try{ alvo.focus({ preventScroll:true }); }catch(_){}
    var d = painel.querySelector('.mv2'); if(d){ d.setAttribute('aria-modal', 'true'); var cp = painel.querySelector('.mv2-corpo'); if(cp) cp.setAttribute('role', 'tabpanel'); }
  };
  document.addEventListener('keydown', function(ev){
    var p = P(); if(!p || !p.hotbar.aberto()) return; var painel = document.getElementById('painel-mochila'); if(!painel || !painel.querySelector('.mv2')) return;
    if(ev.key === 'Escape'){ var ae = document.activeElement; if(ae && ae.classList && ae.classList.contains('mv2-busca') && V2.busca){ V2.busca = ''; ae.value = ''; ae.dispatchEvent(new Event('input', { bubbles:true })); } else p.fechar(); ev.preventDefault(); ev.stopPropagation(); return; }
    var t = document.activeElement; if(t && t.classList && t.classList.contains('mv2-aba') && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')){
      var ids = ABAS.map(function(a){ return a[0]; }), i = ids.indexOf(V2.aba), n = (i + (ev.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length;
      V2.aba = ids[n]; V2.sel = null; V2.conf = null; p.render(); var nv = painel.querySelector('.mv2-aba.on'); if(nv) nv.focus({ preventScroll:true }); ev.preventDefault();
    }
  }, true);
  (function(){
    var st = document.createElement('style'); st.id = 'mochila-v2-css8';
    st.textContent = '.mv2 button:focus-visible,.mv2 input:focus-visible{outline:3px solid #ff9d2e;outline-offset:2px}.mv2-aba,.mv2-chip2,.mv2-btn{-webkit-tap-highlight-color:transparent}.mv2-lista,.mv2-det{-webkit-overflow-scrolling:touch}@media (forced-colors:active){.mv2-c.sel,.mv2-aba.on{outline:3px solid Highlight}}';
    document.head.appendChild(st);
  })();
  V2.etapa = 9;
  window.MOCHILA_V2 = V2;
  window.testarMochilaV2 = function(){
    var r = [], p = P();
    function ok(n, c, d){ r.push({ n:n, ok:!!c, d:d||'' }); }
    ok('ponte existe', !!p);
    if(p){
      ['estado','cap','limite','defs','catalogo','receitas','temMateriais','fabricar','consumir','descartar','add','salvar','toast','equipar','hotbar','fechar','evoluir','custoUp','maxNivel','render','fab','possuiItem'].forEach(function(k){ ok('ponte.'+k, p[k] !== undefined); });
      ok('estado.inventario é array', Array.isArray(p.estado().inventario));
      ok('capacidade >= 12', p.cap() >= 12);
      ok('catálogo tem armas', p.catalogo().some(function(i){ return i.tipo === 'arma'; }));
      ok('receitas existem', p.receitas().length > 0);
    }
    if(V2.render){
      var pn = document.createElement('div'); pn.id = 'painel-mochila-teste';
      try{ V2.render(pn); ok('render sem erro', pn.querySelectorAll('.mv2-aba').length === 6, pn.querySelectorAll('.mv2-aba').length + ' abas'); }catch(x){ ok('render sem erro', false, String(x)); }
      ok('uma aba em destaque', pn.querySelectorAll('.mv2-aba.on').length === 1);
      ok('botão fechar ≥44px (css)', /\.mv2-x\{width:44px;height:44px/.test((document.getElementById('mochila-v2-css')||{}).textContent || ''));
      var ant = V2.aba; ['avatar','equip','itens','cons','comb','colec'].forEach(function(a){ V2.aba = a; try{ var q = document.createElement('div'); V2.render(q); ok('aba ' + a, !!q.querySelector('.mv2')); }catch(x){ ok('aba ' + a, false, String(x)); } }); V2.aba = ant;
    }
    var f = r.filter(function(x){ return !x.ok; });
    return { total:r.length, falhas:f, ok:f.length === 0, resultados:r };
  };
})();
