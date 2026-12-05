
(function(){
  'use strict';
  var RA = { versao: 'v375.46', ligado: true, construido: false, pronto: false, iniciou: false, save: { estado: 'incerto' }, erro: null, folha: null };
  window.RA_ABERTURA = RA;
  var CHAVE = (window.HUB_SAVE_GUARD && window.HUB_SAVE_GUARD.chave) || 'zonas_conhecimento_save_v2';
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function raClassificarSave(raw){
    if(raw === null || raw === undefined) return { estado: 'nao' };
    if(typeof raw !== 'string' || !raw) return { estado: 'incerto' };
    var d; try{ d = JSON.parse(raw); }catch(e){ return { estado: 'incerto' }; }
    if(!d || typeof d !== 'object' || Array.isArray(d)) return { estado: 'incerto' };
    if(!('nome' in d || 'estrelas' in d || 'versao' in d || 'inventario' in d)) return { estado: 'incerto' };
    if(!(d.jaJogou === true || d.tutorialAutoMostradoUmaVez === true || d.tutorialAtivo === false)) return { estado: 'nao', semProgresso: true };
    var mochila = 0; try{ if(Array.isArray(d.inventario)) d.inventario.forEach(function(i){ if(i && Number.isFinite(i.qtd)) mochila += i.qtd; }); }catch(e){}
    return { estado: 'sim', nome: (typeof d.nome === 'string' && d.nome.trim()) ? d.nome.trim().slice(0, 24) : 'Explorador', estrelas: Number.isFinite(d.estrelas) ? Math.floor(d.estrelas) : null, mochila: mochila };
  }
  function raLerSave(){ try{ return raClassificarSave(localStorage.getItem(CHAVE)); }catch(e){ return { estado: 'incerto' }; } }
  var $ = function(id){ return document.getElementById(id); };
  var ultimoFoco = null;
  function fmt(n){ try{ return Number(n).toLocaleString('pt-BR'); }catch(e){ return String(n); } }
  function dadoSave(){ var s = RA.save; if(s.estado !== 'sim') return ''; return '<p>Seu progresso salvo:</p><span class="ra-dado">👤 ' + esc(s.nome) + '</span>' + (s.estrelas !== null ? '<span class="ra-dado">' + fmt(s.estrelas) + ' estrelas</span>' : '') + '<span class="ra-dado">' + fmt(s.mochila) + ' itens</span>'; }
  var FOLHAS = {
    personagem: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-3.6 3.5-5.6 7-5.6s6.4 2 7 5.6"/></svg>', titulo: 'Personagem', jogar: true, corpo: function(){ return (RA.save.estado === 'sim' ? '<p>Olá, <b>' + esc(RA.save.nome) + '</b>!</p>' : '<p>Você é o explorador do HUB.</p>') + '<p>Para mudar o visual do seu avatar, entre no jogo e toque no botão <b>Avatar</b>, no menu lateral. Lá você escolhe roupas e cores.</p>'; } },
    inventario: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/></svg>', titulo: 'Inventário e Coleção', jogar: true, corpo: function(){ return dadoSave() + '<p><b>Mochila</b> (tecla <kbd>J</kbd> ou botão no jogo) guarda sementes e itens que você coleta.</p><p><b>Coleção</b> mostra tudo o que você já comprou e deixa você colocar no mundo ou equipar.</p>'; } },
    loja: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/></svg>', titulo: 'Loja do HUB', jogar: true, corpo: function(){ return (RA.save.estado === 'sim' && RA.save.estrelas !== null ? '<span class="ra-dado">' + fmt(RA.save.estrelas) + ' estrelas</span>' : '') + '<p>A Loja do HUB é uma <b>casa-cogumelo vermelha</b>, a oeste da vila.</p><p>Chegue perto da porta e toque em <b>Entrar</b>. Lá dentro, vá até uma peça e toque em <b>Ver</b> para conhecer e comprar com ⭐.</p>'; } },
    ajuda: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9"/><path d="M12 17h.01"/></svg>', titulo: 'Ajuda', jogar: false, corpo: function(){ return '<h3>No computador</h3><ul><li><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> andar</li><li><kbd>Espaço</kbd> pular · <kbd>Shift</kbd> correr · <kbd>Q</kbd> agachar</li><li><kbd>E</kbd> interagir · <kbd>J</kbd> mochila · <kbd>M</kbd> mapa</li></ul><h3>No celular</h3><ul><li>Joystick na tela para andar e botões de ação ao lado.</li><li>Toque nos botões do menu lateral para abrir mochila, coleção e avatar.</li></ul><h3>Controle e VR</h3><ul><li>Se você conectar um controle (gamepad), ele é reconhecido automaticamente.</li><li>Se o seu aparelho aceitar VR, o botão de VR aparece dentro do jogo.</li></ul><h3>Dicas</h3><ul><li>Cada portal leva a um mundo de uma competência da BNCC.</li><li>Fale com os moradores da vila para aprender segredos.</li><li>Equipe uma arma para enfrentar os NFTs malignos.</li><li>À noite eles aparecem: proteja-se com fogueiras.</li><li>Forme um esquadrão para resolver desafios em equipe.</li></ul>'; } },
    arena: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M18 6h-3.5M18 6v3.5M8.5 12.5l3 3"/><path d="M18 18L6 6M6 6h3.5M6 6v3.5M15.5 12.5l-3 3"/></svg>', titulo: 'Arena dos Chefes', jogar: false, corpo: function(){ return raArenaCorpo(); } },
    config: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>', titulo: 'Configurações', jogar: false, corpo: function(){ return ''; } },
    diag: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2-.5-.5-2z"/></svg>', titulo: 'Diagnóstico', jogar: false, corpo: function(){ return '<p>Para quem está ajudando a achar problemas: aqui aparecem erros do carregamento.</p><div id="ra-diag-destino"></div>'; } },
    nova: { icone: '<svg class="ra-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>', titulo: 'Começar nova aventura?', jogar: false, corpo: function(){ return '<p><b>Isto apaga todo o progresso salvo neste aparelho</b> (personagem, ⭐, itens, construções) <b>e também as configurações salvas</b>. Não dá para desfazer.</p>' + dadoSave() + '<label class="ra-check"><input type="checkbox" id="ra-nova-ok"><span>Entendi que vou perder o progresso salvo.</span></label><div class="ra-aviso" id="ra-nova-aviso" role="status"></div>'; } }
  };
  var ARENA_FALLBACK = [['guardiao-florido','Guardião Florido','hub'],['guardiao-dos-ventos','Guardião dos Ventos','hub'],['guardiao-das-raizes','Guardião das Raízes','hub'],['guardiao_do_recife','Guardião do Recife','oceano'],['serpente_das_correntes','Serpente das Correntes','oceano'],['colosso_coralino','Colosso Coralino','oceano'],['guardiao_abissal','Guardião Abissal','oceano'],['guardiao-do-abismo','Guardião do Abismo Cristalino','caverna'],['dragao-anciao','Dragão Ancião','ceu'],['obscuron','Obscuron','castelo']];
  var ARENA_GRUPOS = { hub: 'Vila e arredores', oceano: 'Oceano', caverna: 'Cavernas', ceu: 'Céu', castelo: 'Castelo' };
  function raArenaLista(){
    try{ if(typeof window.arenaChefesListar === 'function'){ var l = window.arenaChefesListar(); if(l && l.length) return l.map(function(c){ return { id: c.id, nome: c.nome, titulo: c.titulo || '', cat: c.categoria, pronto: c.pronto !== false }; }); } }catch(e){}
    return ARENA_FALLBACK.map(function(c){ return { id: c[0], nome: c[1], titulo: '', cat: c[2], pronto: true }; });
  }
  function raArenaCorpo(){
    var h = '<p>Escolha um chefe para enfrentar. O jogo é iniciado e você entra direto na arena, um espaço separado do mundo principal.</p><div class="ra-aviso" id="ra-arena-msg" role="status" aria-live="polite"></div>', cats = {}, ordem = [];
    raArenaLista().forEach(function(c){ if(!cats[c.cat]){ cats[c.cat] = []; ordem.push(c.cat); } cats[c.cat].push(c); });
    ordem.forEach(function(k){
      h += '<h3>' + esc(ARENA_GRUPOS[k] || k) + '</h3>';
      cats[k].forEach(function(c){ h += '<button type="button" class="ra-btn ra-boss" data-ra-boss="' + esc(c.id) + '"' + (c.pronto ? '' : ' disabled') + '><span><b>' + esc(c.nome) + '</b>' + (c.titulo ? '<small>' + esc(c.titulo) + '</small>' : '') + '</span>' + (c.pronto ? '' : '<span class="ra-tag">Em breve</span>') + '</button>'; });
    });
    return h;
  }
  function raArenaAviso(txt){
    var el = document.getElementById('ra-arena-aviso'); if(!el){ el = document.createElement('div'); el.id = 'ra-arena-aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = txt; el.hidden = false; clearTimeout(RA.arenaAvisoId); RA.arenaAvisoId = setTimeout(function(){ el.hidden = true; }, 6000);
  }
  function raArenaIr(id){
    if(RA.iniciou) return false;
    if(!RA.pronto){ var m = $('ra-arena-msg'); if(m) m.textContent = 'Aguarde o jogo terminar de carregar e escolha de novo.'; return false; }
    RA.arenaPend = id; raFecharFolha(); window.__ARENA_ORIGEM_MENU = true; window.__MUNDO_EXTERNO_MENU = { tipo: 'arena', id: id };   // [v375.93] "Sair" da arena volta ao menu inicial
    if(!raJogar()){ RA.arenaPend = null; window.__ARENA_ORIGEM_MENU = false; window.__MUNDO_EXTERNO_MENU = null; return false; }
    var t0 = Date.now(), pronto0 = 0;
    RA.arenaId = setInterval(function(){
      var pend = RA.arenaPend, fim = function(){ clearInterval(RA.arenaId); RA.arenaId = null; RA.arenaPend = null; };
      if(!pend){ fim(); return; }
      if(Date.now() - t0 > 180000){ fim(); raArenaAviso('Não foi possível abrir a Arena. Entre no jogo normalmente e tente de novo.'); return; }
      var skip = document.getElementById('intro-pular'); if(document.body.classList.contains('intro-ativa') && skip){ try{ skip.click(); }catch(e){} }
      var livre = typeof window.arenaChefesEntrar === 'function' && !document.getElementById('tela-carregamento') && !document.body.classList.contains('intro-ativa');
      if(!livre){ pronto0 = 0; return; }
      if(!pronto0){ pronto0 = Date.now(); return; }
      if(Date.now() - pronto0 < 1200) return;
      var r; try{ r = window.arenaChefesEntrar(pend); }catch(e){ r = { ok: false, motivo: 'erro' }; }
      if(r && r.ok){ fim(); return; }
      var mo = String(r && r.motivo || ''); if(mo === 'flag_off' || mo === 'chefe_pendente' || mo === 'chefe_desconhecido' || mo === 'erro'){ fim(); raArenaAviso(mo === 'flag_off' ? 'A Arena está desativada nesta versão.' : 'Este chefe ainda não está disponível na Arena.'); }
    }, 400);
    return true;
  }
  window.RA_ARENA_IR = raArenaIr;
  var REFUGIO_SUB = 'Conheça e teste os Guardiões';
  function raRefugioSub(txt){ var el = $('ra-refugio-sub'); if(!el) return; el.textContent = txt; clearTimeout(RA.refugioSubId); if(txt !== REFUGIO_SUB) RA.refugioSubId = setTimeout(function(){ el.textContent = REFUGIO_SUB; }, 3000); }
  function raRefugioIr(){
    if(RA.iniciou) return false;
    if(!RA.pronto){ raRefugioSub('Aguarde o jogo terminar de carregar…'); return false; }
    RA.refugioPend = true; window.__REFUGIO_ORIGEM_MENU = true; window.__MUNDO_EXTERNO_MENU = { tipo: 'refugio' };   // [v375.94] mundo externo: entra antes do 1º quadro, sem desenhar a vila
    if(!raJogar()){ RA.refugioPend = false; window.__REFUGIO_ORIGEM_MENU = false; window.__MUNDO_EXTERNO_MENU = null; return false; }
    var t0 = Date.now(), pronto0 = 0;
    RA.refugioId = setInterval(function(){
      var fim = function(){ clearInterval(RA.refugioId); RA.refugioId = null; RA.refugioPend = false; };
      if(!RA.refugioPend){ fim(); return; }
      if(Date.now() - t0 > 180000){ fim(); raArenaAviso('Não foi possível abrir o Refúgio. Entre no jogo normalmente e tente de novo.'); return; }
      var skip = document.getElementById('intro-pular'); if(document.body.classList.contains('intro-ativa') && skip){ try{ skip.click(); }catch(e){} }
      var livre = typeof window.refugioEntrar === 'function' && !document.getElementById('tela-carregamento') && !document.body.classList.contains('intro-ativa');
      if(!livre){ pronto0 = 0; return; }
      if(!pronto0){ pronto0 = Date.now(); return; }
      if(Date.now() - pronto0 < 1200) return;
      var r; try{ r = window.refugioEntrar(); }catch(e){ r = { ok: false, motivo: 'excecao' }; }
      if(r && r.ok){ fim(); return; }
      var mo = String(r && r.motivo || ''); if(mo === 'flag_off' || mo === 'excecao'){ fim(); raArenaAviso(mo === 'flag_off' ? 'O Refúgio está desativado nesta versão.' : 'Não foi possível abrir o Refúgio. Entre no jogo normalmente e tente de novo.'); }
    }, 400);
    return true;
  }
  window.RA_REFUGIO_IR = raRefugioIr;
  (function(){ var b = document.getElementById('ra-refugio-btn'); if(b) b.addEventListener('click', raRefugioIr); })();
  function raAbrirFolha(id){
    var f = FOLHAS[id]; if(!f || RA.folha) return false;
    ultimoFoco = document.activeElement; RA.folha = id;
    $('ra-folha-titulo').innerHTML = '<span aria-hidden="true">' + f.icone + '</span>' + esc(f.titulo);
    $('ra-folha-corpo').innerHTML = f.corpo();
    if(id === 'config'){ RA.cfgCat = RA.cfgCat || 'graf'; RA.cfgConfirmar = false; RA.cfgMsg = ''; raCfgRender(); }
    if(id === 'arena'){ $('ra-folha-corpo').onclick = function(e){ var bt = e.target.closest ? e.target.closest('[data-ra-boss]') : null; if(bt && !bt.disabled) raArenaIr(bt.getAttribute('data-ra-boss')); }; } else $('ra-folha-corpo').onclick = null;
    var ac = $('ra-folha-acoes'); ac.innerHTML = '';
    function b(cls, txt, fn, extra){ var x = document.createElement('button'); x.type = 'button'; x.className = 'ra-btn ' + cls; x.textContent = txt; x.addEventListener('click', fn); if(extra) extra(x); ac.appendChild(x); return x; }
    var voltar = b('ra-b-sec', id === 'nova' ? 'Cancelar' : 'Voltar', raFecharFolha);
    if(id === 'nova'){ var ap = b('ra-b-perigo', 'Apagar e recomeçar', raNovaConfirmada, function(x){ x.disabled = true; }); $('ra-nova-ok').addEventListener('change', function(e){ ap.disabled = !e.target.checked; }); }
    else if(f.jogar) b('ra-b-pri', 'Jogar agora', function(){ raFecharFolha(); raJogar(); });
    if(id === 'diag'){ var c = document.getElementById('console-debug-carga'); var d = $('ra-diag-destino'); if(c && d) d.appendChild(c); }
    $('ra-folha-fundo').hidden = false; $('ra-conteudo').setAttribute('aria-hidden', 'true'); try{ $('ra-conteudo').inert = true; }catch(e){}
    (id === 'nova' ? voltar : (ac.lastChild || voltar)).focus({ preventScroll: true });
    return true;
  }
  function raFecharFolha(){
    if(!RA.folha) return;
    if(RA.folha === 'diag'){ var c = document.getElementById('console-debug-carga'), s = $('ra-diag-slot'); if(c && s) s.appendChild(c); }
    RA.cfgConfirmar = false; RA.folha = null; $('ra-folha-fundo').hidden = true; $('ra-conteudo').removeAttribute('aria-hidden'); try{ $('ra-conteudo').inert = false; }catch(e){}
    try{ if(ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true }); }catch(e){}
  }
  function raNovaConfirmada(){
    var av = $('ra-nova-aviso'), ok = $('ra-nova-ok');
    if(!ok || !ok.checked) return;
    if(!window.HUB_SAVE_GUARD || typeof window.HUB_SAVE_GUARD.travar !== 'function'){ if(av) av.textContent = 'Não foi possível apagar com segurança agora. Nada foi alterado.'; return; }
    try{ window.HUB_SAVE_GUARD.travar(); localStorage.removeItem(CHAVE); try{ localStorage.removeItem(PREFS_CHAVE); }catch(_){} location.reload(); }
    catch(e){ try{ window.HUB_SAVE_GUARD.destravar(); }catch(_){} if(av) av.textContent = 'Não foi possível apagar o save. Nada foi alterado.'; RA.erro = String(e && e.message || e); }
  }
  function raJogar(){
    if(RA.iniciou || !RA.pronto) return false;
    var orig = document.getElementById('botao-iniciar-jogo'); if(!orig) return false;
    RA.iniciou = true; $('ra-jogar').disabled = true; $('ra-menu').classList.add('ra-saindo');   // para as animações antes do carregamento pesado
    try{ orig.click(); }catch(e){ RA.erro = String(e && e.message || e); RA.iniciou = false; $('ra-jogar').disabled = false; return false; }   // mesmo gesto do usuário → áudio liberado pelo fluxo original
    var m = $('ra-menu'); m.style.opacity = '0'; m.style.pointerEvents = 'none';
    setTimeout(function(){ try{ m.remove(); document.body.classList.remove('ra-ativo'); }catch(e){} }, 600);
    return true;
  }
  function raMontarRotulos(){
    RA.save = raLerSave(); var s = RA.save, r = $('ra-jogar-rotulo'), sub = $('ra-jogar-sub');
    if(s.estado === 'sim'){ r.textContent = 'Continuar aventura'; sub.textContent = s.nome + (s.estrelas !== null ? ' · ' + fmt(s.estrelas) + ' estrelas' : ''); }
    else if(s.estado === 'nao'){ r.textContent = 'Iniciar aventura'; sub.textContent = ''; }
    else { r.textContent = 'Jogar'; sub.textContent = ''; }
    $('ra-nova').hidden = !(s.estado === 'sim' && window.HUB_SAVE_GUARD && typeof window.HUB_SAVE_GUARD.travar === 'function');
  }
  function raHabilitar(){
    if(RA.pronto || window.__RA_JOGO_PRONTO !== true) return; var orig = document.getElementById('botao-iniciar-jogo'); if(!orig) return;
    RA.pronto = true; if(RA.esperaId){ clearInterval(RA.esperaId); RA.esperaId = null; } raMontarRotulos(); var j = $('ra-jogar'); j.disabled = false;
    if(!RA.folha) try{ if(window.matchMedia && window.matchMedia('(pointer:fine)').matches) j.focus({ preventScroll: true }); }catch(e){}
  }
  var PREFS_CHAVE = 'hub_ra_prefs_pendentes_v1';
  var DIF = ['facil', 'normal', 'dificil'];
  var SCHEMA = {
    'qualidadeGrafica': { t: 'enum', op: ['auto', 'ultraleve', 'simples', 'media', 'realista'], pad: 'auto' },
    'autoAjustePerformance': { t: 'bool', pad: true },
    'cfg.volumeMestre': { t: 'num', min: 0, max: 1, passo: 0.05, pad: 1 },
    'cfg.volumeSons': { t: 'num', min: 0, max: 1, passo: 0.05, pad: 1 },
    'cfg.volumeMusica': { t: 'num', min: 0, max: 1, passo: 0.05, pad: 1 },
    'cfg.volumeVozNpc': { t: 'num', min: 0, max: 1, passo: 0.05, pad: 1 },
    'cfg.permitirDomesticarLobos': { t: 'bool', pad: true },
    'cfg.raioAvisoLoboLumi': { t: 'num', min: 5, max: 20, passo: 1, pad: 10 },
    'cfg.dificuldadeGeral': { t: 'enum', op: DIF, pad: 'normal' },
    'cfg.autoSaveAtivo': { t: 'bool', pad: true },
    'cfg.autoSaveIntervaloMs': { t: 'enum', op: [10000, 15000, 30000], pad: 15000 },
    'ac.daltonismo': { t: 'enum', op: ['nenhum', 'protanopia', 'deuteranopia', 'tritanopia'], pad: 'nenhum' },
    'ac.altoContraste': { t: 'bool', pad: false },
    'ac.tamanhoFonte': { t: 'enum', op: ['p', 'm', 'g'], pad: 'm' },
    'ac.hudSimples': { t: 'bool', pad: false },
    'ac.vozVilaAtiva': { t: 'bool', pad: true },
    'ac.vozAutomaticaAoAvistar': { t: 'bool', pad: false }
  };
  var CHAVES = Object.keys(SCHEMA);
  function pTem(o, k){ return Object.prototype.hasOwnProperty.call(o, k); }
  function raPrefValidar(k, v){
    if(!pTem(SCHEMA, k)) return { ok: false };
    var sc = SCHEMA[k];
    if(sc.t === 'bool') return typeof v === 'boolean' ? { ok: true, v: v } : { ok: false };
    if(sc.t === 'enum') return sc.op.indexOf(v) >= 0 ? { ok: true, v: v } : { ok: false };
    if(typeof v !== 'number' || !isFinite(v)) return { ok: false };
    var n = Math.min(sc.max, Math.max(sc.min, v)); n = Math.round(n / sc.passo) * sc.passo; n = Math.round(n * 100) / 100;
    return { ok: true, v: Math.min(sc.max, Math.max(sc.min, n)) };
  }
  function raPrefSanitizar(o){
    var r = {}; if(!o || typeof o !== 'object' || !o.d || typeof o.d !== 'object') return r;
    Object.keys(o.d).forEach(function(k){ if(!pTem(SCHEMA, k)) return; var q = raPrefValidar(k, o.d[k]); if(q.ok) r[k] = q.v; });
    return r;
  }
  function raPrefLerPend(){ try{ var raw = localStorage.getItem(PREFS_CHAVE); return raw ? raPrefSanitizar(JSON.parse(raw)) : {}; }catch(e){ return {}; } }
  function raSaveObj(){ try{ var raw = localStorage.getItem(CHAVE); if(!raw) return null; var d = JSON.parse(raw); return (d && typeof d === 'object' && !Array.isArray(d)) ? d : null; }catch(e){ return null; } }
  function raPrefLerSave(){
    var r = {}, d = raSaveObj(); if(!d) return r;
    CHAVES.forEach(function(k){
      var v;
      if(k.indexOf('cfg.') === 0) v = d.configuracaoGlobal ? d.configuracaoGlobal[k.slice(4)] : undefined;
      else if(k.indexOf('ac.') === 0) v = d.acessibilidade ? d.acessibilidade[k.slice(3)] : undefined;
      else v = d[k];
      if(k === 'qualidadeGrafica' && v === null) v = 'auto';
      var q = raPrefValidar(k, v); if(q.ok) r[k] = q.v;
    });
    return r;
  }
  function raPrefEfetivo(){
    var sv = raPrefLerSave(), pd = raPrefLerPend(), r = {};
    CHAVES.forEach(function(k){ r[k] = pTem(pd, k) ? pd[k] : (pTem(sv, k) ? sv[k] : SCHEMA[k].pad); });
    return r;
  }
  function raPrefEscrever(pend){
    try{
      if(!Object.keys(pend).length) localStorage.removeItem(PREFS_CHAVE);
      else localStorage.setItem(PREFS_CHAVE, JSON.stringify({ v: 1, d: pend }));
      return true;
    }catch(e){ RA.erro = String(e && e.message || e); return false; }
  }
  function raPrefBase(sv, k){ return pTem(sv, k) ? sv[k] : SCHEMA[k].pad; }
  function raPrefDefinir(k, v){
    var q = raPrefValidar(k, v); if(!q.ok) return false;
    var pend = raPrefLerPend(), sv = raPrefLerSave();
    if(q.v === raPrefBase(sv, k)) delete pend[k]; else pend[k] = q.v;   // igual ao que já vale → nada pendente
    return raPrefEscrever(pend);
  }
  function raPrefRestaurar(){
    var pend = {}, sv = raPrefLerSave();
    CHAVES.forEach(function(k){ if(raPrefBase(sv, k) !== SCHEMA[k].pad) pend[k] = SCHEMA[k].pad; });
    return raPrefEscrever(pend);
  }
  function raPrefAplicarNoBoot(estado, salvar, chaveSave){
    var pend = raPrefLerPend(), ks = Object.keys(pend);
    if(!ks.length || !estado || typeof estado !== 'object') return 0;
    if(!estado.configuracaoGlobal || typeof estado.configuracaoGlobal !== 'object') estado.configuracaoGlobal = {};
    if(!estado.acessibilidade || typeof estado.acessibilidade !== 'object') estado.acessibilidade = {};
    ks.forEach(function(k){
      var v = pend[k];
      if(k.indexOf('cfg.') === 0) estado.configuracaoGlobal[k.slice(4)] = v;
      else if(k.indexOf('ac.') === 0) estado.acessibilidade[k.slice(3)] = v;
      else if(k === 'qualidadeGrafica') estado.qualidadeGrafica = (v === 'auto') ? null : v;
      else estado[k] = v;
    });
    try{
      salvar();
      var b = JSON.parse(localStorage.getItem(chaveSave));
      if(b && b.qualidadeGrafica === estado.qualidadeGrafica && b.autoAjustePerformance === estado.autoAjustePerformance &&
         JSON.stringify(b.configuracaoGlobal) === JSON.stringify(estado.configuracaoGlobal) &&
         JSON.stringify(b.acessibilidade) === JSON.stringify(estado.acessibilidade)) localStorage.removeItem(PREFS_CHAVE);
    }catch(e){ RA.erro = String(e && e.message || e); }
    return ks.length;
  }
  window.RA_PREFS = { chave: PREFS_CHAVE, schema: SCHEMA, validar: raPrefValidar, sanitizar: raPrefSanitizar, lerPendentes: raPrefLerPend, efetivo: raPrefEfetivo, definir: raPrefDefinir, restaurarPadroes: raPrefRestaurar, aplicarNoBoot: raPrefAplicarNoBoot, limpar: function(){ try{ localStorage.removeItem(PREFS_CHAVE); }catch(e){} } };
  // ---- UI da Central ----
  var CATS = [['graf', '', 'Gráficos'], ['audio', '', 'Áudio'], ['ctrl', '', 'Controles'], ['acess', '', 'Acessibilidade'], ['jogo', '', 'Jogo'], ['dados', '', 'Dados']];
  var DESC_Q = { auto: 'O jogo escolhe o melhor para o seu aparelho (recomendado).', ultraleve: 'Máximo desempenho — use se o jogo estiver travando muito.', simples: 'Sem sombras e menos distância — bom para celulares médios.', media: 'Equilíbrio entre visual e desempenho.', realista: 'Máxima distância e sombras. Só para aparelhos fortes.' };
  function idDe(k){ return 'ra-s-' + k.replace(/\./g, '-'); }
  function segHtml(k, opc, atual, rotulo, desab){
    return '<div class="ra-seg" role="group" aria-label="' + esc(rotulo) + '">' + opc.map(function(o){
      return '<button type="button" class="ra-btn" aria-pressed="' + (o[0] === atual) + '" data-cfg="' + k + '" data-val="' + esc(String(o[0])) + '"' + (desab ? ' disabled' : '') + '>' + o[1] + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function togHtml(k, rotulo, desc, atual, desab){
    return '<label class="ra-linha"><span><b>' + rotulo + '</b>' + (desc ? '<small>' + desc + '</small>' : '') + '</span><input type="checkbox" class="ra-sw" role="switch" data-cfg="' + k + '"' + (atual ? ' checked' : '') + (desab ? ' disabled' : '') + '></label>';
  }
  function fmtSld(k, v){ return k === 'cfg.raioAvisoLoboLumi' ? (v + ' m') : (Math.round(v * 100) + '%'); }
  function sldHtml(k, rotulo, v){
    var sc = SCHEMA[k], id = idDe(k);
    return '<div class="ra-linha ra-linha-v"><div class="ra-sldtopo"><label for="' + id + '">' + rotulo + '</label><output id="' + id + '-o" for="' + id + '">' + fmtSld(k, v) + '</output></div><input type="range" class="ra-sld" id="' + id + '" data-cfg="' + k + '" min="' + sc.min + '" max="' + sc.max + '" step="' + sc.passo + '" value="' + v + '"></div>';
  }
  function raCfgPainel(cat, e){
    var h = '';
    if(cat === 'graf'){
      h += '<p class="ra-cfg-nota">Escolha como o jogo desenha o mundo. Se não souber, deixe em <b>Automático</b>.</p>';
      h += segHtml('qualidadeGrafica', [['auto', 'Automático'], ['ultraleve', 'Ultra Leve'], ['simples', 'Simples'], ['media', 'Média'], ['realista', 'Realista']], e.qualidadeGrafica, 'Qualidade gráfica');
      h += '<p class="ra-cfg-nota" style="margin-top:8px">' + esc(DESC_Q[e.qualidadeGrafica] || '') + '</p>';
      h += togHtml('autoAjustePerformance', 'Ajuste automático de desempenho', 'Se o jogo travar durante a partida, o gráfico é reduzido sozinho e volta a subir quando houver folga.', e.autoAjustePerformance);
    } else if(cat === 'audio'){
      h += '<p class="ra-cfg-nota">Os sons começam quando você toca em JOGAR. O volume final é o <b>geral</b> multiplicado por cada um dos outros.</p>';
      h += sldHtml('cfg.volumeMestre', 'Volume geral', e['cfg.volumeMestre']) + sldHtml('cfg.volumeSons', 'Sons da natureza', e['cfg.volumeSons']) + sldHtml('cfg.volumeMusica', 'Música', e['cfg.volumeMusica']) + sldHtml('cfg.volumeVozNpc', 'Voz dos moradores', e['cfg.volumeVozNpc']);
    } else if(cat === 'ctrl'){
      var d = raSaveObj(), n = 0; try{ if(d && d.acessibilidade && d.acessibilidade.teclasCustom) n = Object.keys(d.acessibilidade.teclasCustom).length; }catch(_){}
      h += '<p>Os controles (teclado, celular, controle de jogo e VR) estão explicados na <b>Ajuda</b>.</p>';
      h += '<div class="ra-cfg-acoes"><button type="button" class="ra-btn ra-cfg-btn" data-cfg-acao="ajuda">Abrir a Ajuda</button></div>';
      h += '<p><b>Trocar teclas:</b> só dá para fazer dentro do jogo, em <b>Acessibilidade</b>. ' + (RA.save.estado === 'sim' ? 'Teclas trocadas no seu save: <b>' + n + '</b>.' : '') + '</p>';
      h += '<p class="ra-cfg-nota">Ajustes de câmera e do controle de toque também ficam dentro do jogo.</p>';
    } else if(cat === 'acess'){
      h += '<p class="ra-cfg-nota">Valem quando o jogo começar (este menu não muda de aparência).</p>';
      h += '<div class="ra-linha ra-linha-v"><div><b>Assistência para daltonismo</b></div>' + segHtml('ac.daltonismo', [['nenhum', 'Nenhum'], ['protanopia', 'Protanopia'], ['deuteranopia', 'Deuteranopia'], ['tritanopia', 'Tritanopia']], e['ac.daltonismo'], 'Daltonismo') + '</div>';
      h += togHtml('ac.altoContraste', 'Alto contraste', '', e['ac.altoContraste']);
      h += '<div class="ra-linha ra-linha-v"><div><b>Tamanho da fonte</b></div>' + segHtml('ac.tamanhoFonte', [['p', 'Pequena'], ['m', 'Média'], ['g', 'Grande']], e['ac.tamanhoFonte'], 'Tamanho da fonte') + '</div>';
      h += togHtml('ac.hudSimples', 'Modo Simples (8–10 anos)', 'Esconde os botões avançados e mostra sempre a próxima coisa a fazer.', e['ac.hudSimples']);
      h += togHtml('ac.vozVilaAtiva', 'Voz dos moradores', 'Lê em voz alta as falas dos moradores.', e['ac.vozVilaAtiva']);
      h += togHtml('ac.vozAutomaticaAoAvistar', 'Moradores chamam em voz alta', 'Desligado: só falam quando você conversa com eles.', e['ac.vozAutomaticaAoAvistar']);
    } else if(cat === 'jogo'){
      h += '<div class="ra-linha ra-linha-v"><div><b>Dificuldade</b><small>Afeta o dano dos lobos e o minigame dos índios.</small></div>' + segHtml('cfg.dificuldadeGeral', [['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil']], e['cfg.dificuldadeGeral'], 'Dificuldade') + '</div>';
      h += togHtml('cfg.permitirDomesticarLobos', 'Permitir domesticar lobos', '', e['cfg.permitirDomesticarLobos']);
      h += sldHtml('cfg.raioAvisoLoboLumi', 'Raio de aviso da Lumi', e['cfg.raioAvisoLoboLumi']);
    } else if(cat === 'dados'){
      var s = RA.save, pend = Object.keys(raPrefLerPend()).length, kb = null;
      try{ var bruto = localStorage.getItem(CHAVE); if(bruto) kb = Math.max(1, Math.round(bruto.length / 1024)); }catch(_){}
      h += '<div class="ra-linha ra-linha-v"><div><b>Seu progresso</b></div><div>' + (s.estado === 'sim' ? '<span class="ra-dado">' + esc(s.nome) + '</span>' + (s.estrelas !== null ? '<span class="ra-dado">' + fmt(s.estrelas) + ' estrelas</span>' : '') + (kb !== null ? '<span class="ra-dado">~' + fmt(kb) + ' KB</span>' : '') : (s.estado === 'nao' ? 'Nenhum progresso salvo neste aparelho.' : 'Não foi possível ler o save com segurança.')) + '</div></div>';
      h += togHtml('cfg.autoSaveAtivo', 'Salvamento automático', 'Guarda seu progresso sozinho enquanto você joga.', e['cfg.autoSaveAtivo']);
      h += '<div class="ra-linha ra-linha-v"><div><b>Frequência do salvamento</b></div>' + segHtml('cfg.autoSaveIntervaloMs', [[10000, '10 s'], [15000, '15 s', 'padrão'], [30000, '30 s']], e['cfg.autoSaveIntervaloMs'], 'Frequência', !e['cfg.autoSaveAtivo']) + '</div>';
      h += '<p class="ra-cfg-nota" style="margin-top:10px">' + (pend ? 'Alterações aguardando o início do jogo: <b>' + pend + '</b>.' : 'Nenhuma alteração aguardando.') + '</p>';
      if(RA.cfgConfirmar){
        h += '<p><b>Voltar todas as configurações ao padrão?</b> O progresso do jogo <b>não</b> é apagado.</p><div class="ra-cfg-acoes"><button type="button" class="ra-btn ra-cfg-btn ra-perigo" data-cfg-acao="restaurar-ok">Sim, restaurar</button><button type="button" class="ra-btn ra-cfg-btn" data-cfg-acao="restaurar-cancelar">Cancelar</button></div>';
      } else {
        h += '<div class="ra-cfg-acoes"><button type="button" class="ra-btn ra-cfg-btn" data-cfg-acao="restaurar-pedir">↩️ Restaurar configurações padrão</button></div>';
      }
      if(s.estado === 'sim' && window.HUB_SAVE_GUARD && typeof window.HUB_SAVE_GUARD.travar === 'function') h += '<div class="ra-cfg-acoes"><button type="button" class="ra-btn ra-cfg-btn" data-cfg-acao="apagar">Apagar progresso…</button></div>';
    }
    return h + '<div class="ra-aviso' + (RA.cfgMsgOk ? ' ra-cfg-ok' : '') + '" id="ra-cfg-aviso" role="status" aria-live="polite">' + esc(RA.cfgMsg || '') + '</div>';
  }
  function raCfgRender(){
    if(RA.folha !== 'config') return;
    var corpo = $('ra-folha-corpo'), st = corpo.scrollTop, a = document.activeElement, sel = null;
    if(a && corpo.contains(a)){
      if(a.hasAttribute('data-cfg-aba')) sel = '[data-cfg-aba="' + a.getAttribute('data-cfg-aba') + '"]';
      else if(a.hasAttribute('data-cfg')) sel = '[data-cfg="' + a.getAttribute('data-cfg') + '"]' + (a.hasAttribute('data-val') ? '[data-val="' + a.getAttribute('data-val') + '"]' : '');
      else if(a.hasAttribute('data-cfg-acao')) sel = '[data-cfg-acao="' + a.getAttribute('data-cfg-acao') + '"]';
    }
    var e = raPrefEfetivo();
    var abas = '<div class="ra-cfg-abas" role="tablist" aria-label="Categorias de configuração">' + CATS.map(function(c){
      return '<button type="button" class="ra-btn ra-aba" role="tab" id="ra-aba-' + c[0] + '" aria-selected="' + (c[0] === RA.cfgCat) + '" aria-controls="ra-cfg-painel" data-cfg-aba="' + c[0] + '"><span aria-hidden="true">' + c[1] + '</span> ' + c[2] + '</button>';
    }).join('') + '</div>';
    corpo.innerHTML = abas + '<div role="tabpanel" id="ra-cfg-painel" aria-labelledby="ra-aba-' + RA.cfgCat + '">' + raCfgPainel(RA.cfgCat, e) + '</div>';
    corpo.scrollTop = st;
    if(sel){ var el = corpo.querySelector(sel); if(el) try{ el.focus({ preventScroll: true }); }catch(_){} }
  }
  function raCfgAviso(txt, ok){ RA.cfgMsg = txt; RA.cfgMsgOk = !!ok; var av = $('ra-cfg-aviso'); if(av){ av.textContent = txt; av.classList.toggle('ra-cfg-ok', !!ok); } }
  function raCfgValorDe(el){
    var k = el.getAttribute('data-cfg'), sc = SCHEMA[k]; if(!sc) return undefined;
    if(el.type === 'checkbox') return el.checked;
    if(el.type === 'range') return Number(el.value);
    var v = el.getAttribute('data-val'); return (sc.t === 'enum' && typeof sc.op[0] === 'number') ? Number(v) : v;
  }
  function raCfgLigar(){
    var corpo = $('ra-folha-corpo');
    corpo.addEventListener('click', function(ev){
      if(RA.folha !== 'config') return;
      var t = ev.target.closest ? ev.target.closest('button') : null; if(!t || !corpo.contains(t)) return;
      if(t.hasAttribute('data-cfg-aba')){ RA.cfgCat = t.getAttribute('data-cfg-aba'); RA.cfgConfirmar = false; RA.cfgMsg = ''; raCfgRender(); return; }
      if(t.hasAttribute('data-cfg')){
        var ok = raPrefDefinir(t.getAttribute('data-cfg'), raCfgValorDe(t));
        RA.cfgMsg = ok ? '' : 'Não foi possível guardar esta opção neste aparelho.'; RA.cfgMsgOk = false; raCfgRender(); return;
      }
      var ac = t.getAttribute('data-cfg-acao'); if(!ac) return;
      if(ac === 'ajuda' || ac === 'apagar'){ var uf = ultimoFoco; raFecharFolha(); raAbrirFolha(ac === 'ajuda' ? 'ajuda' : 'nova'); ultimoFoco = uf; return; }
      if(ac === 'restaurar-pedir'){ RA.cfgConfirmar = true; RA.cfgMsg = ''; raCfgRender(); return; }
      if(ac === 'restaurar-cancelar'){ RA.cfgConfirmar = false; raCfgRender(); return; }
      if(ac === 'restaurar-ok'){ var r = raPrefRestaurar(); RA.cfgConfirmar = false; RA.cfgMsg = r ? 'Configurações restauradas. Valem quando o jogo começar.' : 'Não foi possível restaurar neste aparelho.'; RA.cfgMsgOk = r; raCfgRender(); }
    });
    corpo.addEventListener('input', function(ev){
      if(RA.folha !== 'config') return; var el = ev.target; if(!el || el.type !== 'range' || !el.hasAttribute('data-cfg')) return;
      var k = el.getAttribute('data-cfg'), v = raCfgValorDe(el), o = document.getElementById(el.id + '-o');
      var q = raPrefValidar(k, v); if(o && q.ok) o.textContent = fmtSld(k, q.v);
      raCfgAviso(raPrefDefinir(k, v) ? '' : 'Não foi possível guardar esta opção neste aparelho.', false);
    });
    corpo.addEventListener('change', function(ev){
      if(RA.folha !== 'config') return; var el = ev.target; if(!el || el.type !== 'checkbox' || !el.hasAttribute('data-cfg')) return;
      var ok = raPrefDefinir(el.getAttribute('data-cfg'), el.checked);
      RA.cfgMsg = ok ? '' : 'Não foi possível guardar esta opção neste aparelho.'; RA.cfgMsgOk = false; raCfgRender();
    });
  }
  function raIsolarTeclas(e){
    try{
      if(!RA.ligado || RA.iniciou) return;
      var m = document.getElementById('ra-menu'); if(!m || m.hidden || !e.target || !m.contains(e.target)) return;
      if(e.code === 'Tab' || e.code === 'Escape') return;
      e.stopPropagation();
    }catch(_){}
  }
  window.autoTesteConfiguracoes = function(){
    var f = [], ok = function(c, m){ if(!c) f.push(m); }, bak = null;
    try{ bak = localStorage.getItem(PREFS_CHAVE); }catch(e){}
    try{
      ok(raPrefValidar('cfg.volumeMestre', 1.7).v === 1 && raPrefValidar('cfg.volumeMestre', -3).v === 0, 'clamp volume');
      ok(raPrefValidar('cfg.volumeMestre', 0.123).v === 0.1, 'passo .05 → 0.1');
      ok(raPrefValidar('cfg.raioAvisoLoboLumi', 7.6).v === 8 && raPrefValidar('cfg.raioAvisoLoboLumi', 99).v === 20, 'raio');
      ok(!raPrefValidar('cfg.volumeMestre', NaN).ok && !raPrefValidar('cfg.volumeMestre', '1').ok, 'num inválido');
      ok(!raPrefValidar('cfg.dificuldadeGeral', 'insano').ok && raPrefValidar('cfg.dificuldadeGeral', 'dificil').ok, 'enum');
      ok(raPrefValidar('cfg.autoSaveIntervaloMs', 30000).ok && !raPrefValidar('cfg.autoSaveIntervaloMs', 1).ok, 'enum numérico');
      ok(!raPrefValidar('__proto__', 1).ok && !raPrefValidar('constructor', 1).ok && !raPrefValidar('lixo', true).ok, 'chave desconhecida');
      var san = raPrefSanitizar({ d: { 'cfg.volumeMestre': 2, 'lixo': 1, 'ac.altoContraste': 'sim', 'ac.hudSimples': true } });
      ok(Object.keys(san).length === 2 && san['cfg.volumeMestre'] === 1 && san['ac.hudSimples'] === true, 'sanitizar');
      ok(Object.keys(raPrefSanitizar(null)).length === 0 && Object.keys(raPrefSanitizar({ d: [] })).length === 0 && Object.keys(raPrefSanitizar('x')).length === 0, 'sanitizar formas estranhas');
      // aplicarNoBoot
      localStorage.removeItem(PREFS_CHAVE);
      localStorage.setItem(PREFS_CHAVE, JSON.stringify({ v: 1, d: { 'qualidadeGrafica': 'auto', 'cfg.volumeMestre': 0.5, 'ac.daltonismo': 'tritanopia', 'autoAjustePerformance': false, 'lixo': 1 } }));
      var est = { configuracaoGlobal: { volumeMestre: 1, dificuldadeGeral: 'normal' }, acessibilidade: { daltonismo: 'nenhum' }, qualidadeGrafica: 'media', autoAjustePerformance: true };
      var TK = 'ra_teste_chave_e3';
      var n = raPrefAplicarNoBoot(est, function(){ localStorage.setItem(TK, JSON.stringify(est)); }, TK);
      ok(n === 4 && est.qualidadeGrafica === null && est.configuracaoGlobal.volumeMestre === 0.5 && est.configuracaoGlobal.dificuldadeGeral === 'normal' && est.acessibilidade.daltonismo === 'tritanopia' && est.autoAjustePerformance === false, 'aplicarNoBoot aplica');
      ok(localStorage.getItem(PREFS_CHAVE) === null, 'pendentes apagadas após save confirmado');
      // save que falha → mantém pendentes
      localStorage.setItem(PREFS_CHAVE, JSON.stringify({ v: 1, d: { 'ac.altoContraste': true } }));
      raPrefAplicarNoBoot({ configuracaoGlobal: {}, acessibilidade: {} }, function(){ throw new Error('x'); }, TK);
      ok(localStorage.getItem(PREFS_CHAVE) !== null, 'save que falha mantém pendentes');
      localStorage.removeItem(PREFS_CHAVE); localStorage.removeItem(TK);
      ok(raPrefAplicarNoBoot({}, function(){}, TK) === 0, 'sem pendentes → 0');
    }catch(e){ f.push('exceção: ' + e.message); }
    try{ if(bak === null) localStorage.removeItem(PREFS_CHAVE); else localStorage.setItem(PREFS_CHAVE, bak); localStorage.removeItem('ra_teste_chave_e3'); }catch(e){}
    var r = { passou: f.length === 0, falhas: f }; try{ console.log('[ABERTURA E3] autoTesteConfiguracoes', r); }catch(e){} return r;
  };
  function raConstruir(){
    var m = $('ra-menu'); if(!m || RA.construido) return;
    try{
      $('ra-versao').textContent = RA.versao;
      var slot = $('ra-diag-slot'); slot.hidden = true;
      var c = document.getElementById('console-debug-carga'); if(c) slot.appendChild(c);
      m.addEventListener('click', function(e){ var t = e.target.closest ? e.target.closest('[data-ra-folha]') : null; if(t){ raAbrirFolha(t.getAttribute('data-ra-folha')); return; } if(e.target.id === 'ra-folha-fundo') raFecharFolha(); });
      $('ra-jogar').addEventListener('click', raJogar);
      raCfgLigar();
      window.addEventListener('keydown', raIsolarTeclas, true); window.addEventListener('keyup', raIsolarTeclas, true);
      document.addEventListener('keydown', function(e){
        if(!RA.ligado || !document.getElementById('ra-menu')) return;
        if(RA.folha){
          if(e.key === 'Escape'){ e.preventDefault(); raFecharFolha(); return; }
          if(e.key === 'Tab'){ var bt = $('ra-folha').querySelectorAll('button:not([disabled]),input:not([disabled]),[href]'); if(!bt.length) return; var a = bt[0], z = bt[bt.length - 1]; if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } }
        }
      });
      m.hidden = false; document.body.classList.add('ra-ativo'); RA.construido = true;
      $('ra-jogar-rotulo').textContent = 'Preparando…'; $('ra-jogar-sub').textContent = 'carregando o jogo';
      window.addEventListener('ra-jogo-pronto', raHabilitar); raHabilitar();
      var t0 = Date.now(); RA.esperaId = setInterval(function(){ raHabilitar(); if(!RA.pronto && Date.now() - t0 > 30000){ $('ra-jogar-sub').textContent = 'Está demorando… confira a internet e recarregue a página.'; } }, 250);
    }catch(e){ RA.erro = String(e && e.message || e); try{ m.hidden = true; document.body.classList.remove('ra-ativo'); }catch(_){} try{ console.warn('[ABERTURA E2] menu novo desativado por erro', e); }catch(_){} }
  }
  window.aberturaNova = function(on){
    on = on !== false; RA.ligado = on; var m = $('ra-menu'); if(!m) return false;
    if(!on){ raFecharFolha(); m.hidden = true; document.body.classList.remove('ra-ativo'); }
    else if(!RA.iniciou){ m.hidden = false; document.body.classList.add('ra-ativo'); }
    return RA.ligado;
  };
  window.diagnosticarAbertura = function(){ var r = { versao: RA.versao, ligado: RA.ligado, construido: RA.construido, pronto: RA.pronto, iniciou: RA.iniciou, save: RA.save.estado, folha: RA.folha, erro: RA.erro }; try{ console.log('[ABERTURA E2]', r); }catch(e){} return r; };
  window.autoTesteAbertura = function(){
    var f = [], ok = function(c, m){ if(!c) f.push(m); };
    try{
      ok(raClassificarSave(null).estado === 'nao', 'null → nao');
      ok(raClassificarSave('').estado === 'incerto', 'vazio → incerto');
      ok(raClassificarSave('{lixo').estado === 'incerto', 'json inválido → incerto');
      ok(raClassificarSave('[]').estado === 'incerto' && raClassificarSave('{}').estado === 'incerto' && raClassificarSave('123').estado === 'incerto', 'formas estranhas → incerto');
      var s = raClassificarSave('{"jaJogou":true,"nome":" Ana ","estrelas":123.9,"inventario":[{"id":"a","qtd":2},{"id":"b","qtd":3},null]}');
      ok(s.estado === 'sim' && s.nome === 'Ana' && s.estrelas === 123 && s.mochila === 5, 'save válido');
      ok(raClassificarSave('{"versao":2,"jaJogou":true}').nome === 'Explorador', 'nome padrão');
      ok(raClassificarSave('{"nome":"Explorador","estrelas":11000,"tutorialAtivo":true,"tutorialAutoMostradoUmaVez":false}').estado === 'nao', 'save padrão de 1ª visita → nao');
      ok(raClassificarSave('{"nome":"A","tutorialAutoMostradoUmaVez":true}').estado === 'sim' && raClassificarSave('{"nome":"A","tutorialAtivo":false}').estado === 'sim', 'sinais legados → sim');
      ok(esc('<b>"&\'') === '&lt;b&gt;&quot;&amp;&#39;', 'escape');
    }catch(e){ f.push('exceção: ' + e.message); }
    var r = { passou: f.length === 0, falhas: f }; try{ console.log('[ABERTURA E2] autoTesteAbertura', r); }catch(e){} return r;
  };
  raConstruir();
})();
