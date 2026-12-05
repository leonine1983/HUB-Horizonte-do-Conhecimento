
/* [v375.174 · ECO-E6d] ECOLOGIA_FOGO_V1 — FOGO E CORTE NA ECOLOGIA (4ª parte da E6): (1) FOGO — cada fogueira acesa do Hub (a da vila, lida de `posicoesFogo`; só queima enquanto `ativo`) queima, dentro do raio da chama + 1,5 m, sementes, brotos, jovens, adultas e senescentes (qualquer estágio) e a serrapilheira da célula; o que queima vira CINZAS (potássio, cálcio e fósforo sobem; nitrogênio e umidade caem; um pouco de matéria orgânica) na célula, e a própria fogueira acesa deposita um pouco de cinza por dia no seu local; (2) CORTE — quando uma árvore do Pomar ou do mundo passa de em pé a cortada, a célula recebe os restos (galhos e folhas, como serrapilheira), um pouco de compactação (arrasto/pisadas) e perde umidade (perda de cobertura: sol direto no solo). Lê tudo por `window.fogoV375()` (1 função só-leitura adicionada ao módulo principal, logo após `window.faunaV375`; devolve {fogos:[{x,z,raio,ativo}], arvores:[{origem,id,x,z,cortada}]}); o corte é detectado por MUDANÇA de estado entre dois passos (a 1ª leitura só marca a linha de base). Age a cada passo da E2 (≈ 2 s), só no Hub e só no mundo ativo; assinatura, sem timer próprio, sem rAF, sem malhas, sem save. Usa `ECOLOGIA_CICLO_V1.danificar(…, {fogo:true})` (plantas mortas pelo fogo geram evento `cinza`, não `serrapilheira`) e `ECOLOGIA_NUTRIENTES_V1.queimarSerrapilheira`. Fogueiras virtuais (para teste no navegador) com ecologiaFogoAcenderV375(). NÃO inclui propagação do fogo (incêndio que se espalha), chuva apagando fogo, fogo de lava/vulcão, nem o machado em plantas da ecologia (o jogo não tem). Kill-switch: ?ecologiaFogoV375=off. Console: ecologiaFogoV375(), ecologiaFogoAcenderV375(x,z), ecologiaFogoApagarV375(), testarEcologiaFogoV375(). Todos os números são NÃO calibrados (parâmetros de simulação, não medidas reais). */
(function(){
  'use strict';
  if(window.ECOLOGIA_FOGO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaFogoV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1, C = window.ECOLOGIA_CICLO_V1, N = window.ECOLOGIA_NUTRIENTES_V1;
  const PRONTO = !!(E && C && N && typeof C.danificar === 'function' && typeof C.tomarEventos === 'function' && typeof N.queimarSerrapilheira === 'function' && typeof N.extensao === 'function' && N.campos().indexOf('compactacao') >= 0);
  try{ window.ECOLOGIA_FOGO_ATIVA = !KILL && PRONTO; }catch(_){}
  if(KILL || !PRONTO) return;
  function ligada(){ return window.ECOLOGIA_FOGO_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- parâmetros (NÃO calibrados) ----
  const TEMPO_DIA_S = _g(function(){ return Number(C.tempoDiaS) || 90; }, 90);
  const MUNDOS = ['hub'];                        // onde o fogo e as árvores cortáveis existem hoje
  const RAIO_CALOR_EXTRA = 1.5;                  // m além do raio da chama
  const PROB_QUEIMA_DIA = 25;                    // probabilidade de uma planta no calor morrer por dia de jogo (×dias, máx. 1)
  const K_QUEIMA_SERR = 30;                      // fração da serrapilheira queimada = 1 − exp(−K × dias)
  const CINZA = { potassio:1.0, calcio:0.8, fosforo:0.3, materiaOrganica:0.2, nitrogenio:-0.4, umidade:-0.3 };   // pontos por unidade de massa queimada
  const CINZA_BASE_DIA = 0.15;                   // massa de lenha queimada por dia por fogueira acesa (na célula do fogo)
  const RESTOS_CORTE = 4;                        // serrapilheira deixada por árvore cortada (galhos e folhas; o tronco vira madeira do jogador)
  const COMP_CORTE = 3, UMID_CORTE = -4;         // compactação somada e umidade perdida (cobertura) na célula da árvore cortada
  const RAIO_FOGO_PAD = 0.8, MAX_FOGOS = 20, MAX_VIRTUAIS = 5, MAX_ARVORES = 600, MAX_CORTES_PASSO = 50, MAX_DT = 10, MAX_LOG = 30;
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function copia(o){ return JSON.parse(JSON.stringify(o)); }
  function arred(v){ return Math.round(v * 1000) / 1000; }
  let fonteFn = null, passos = 0, queimadas = 0, cinzaTotal = 0, serrQueimada = 0, cortes = 0, replantios = 0, ignorados = 0, ultimosFogos = 0, proxV = 1;
  const arvEstado = new Map();                   // 'origem:id' -> cortada (linha de base da detecção)
  const virtuais = [];                           // fogueiras virtuais (teste no navegador)
  const log = [];
  function registrar(e){ log.push(e); if(log.length > MAX_LOG) log.shift(); }
  function fonte(){ if(fonteFn) return fonteFn; return typeof window.fogoV375 === 'function' ? window.fogoV375 : null; }
  // cinzas: sobem K/Ca/P, caem N e umidade, na célula de (x,z)
  function cinzas(m, x, z, massa){
    massa = clamp(massa, 0, 100, 0); if(massa <= 0) return 0; const d = {}; Object.keys(CINZA).forEach(function(k){ d[k] = CINZA[k] * massa; });
    N.alterar(m, x, z, d); cinzaTotal += massa; return massa;
  }
  // serrapilheira queimada nas células do círculo de calor (centro + 4 pontos), uma vez por célula
  function queimarSerr(m, x, z, raio, dias){
    const frac = 1 - Math.exp(-K_QUEIMA_SERR * dias), e = _g(function(){ return N.extensao(m); }, 0), g = N.grade || 48; if(!(e > 0)) return 0;
    const tam = e / g, vistos = {}; let total = 0;
    [[0, 0], [raio, 0], [-raio, 0], [0, raio], [0, -raio]].forEach(function(o){
      const px = x + o[0], pz = z + o[1], ix = Math.floor((px + e / 2) / tam), iz = Math.floor((pz + e / 2) / tam), k = ix + ',' + iz;
      if(vistos[k]) return; vistos[k] = 1; const q = N.queimarSerrapilheira(m, px, pz, frac); if(q > 0){ cinzas(m, px, pz, q); total += q; }
    });
    serrQueimada += total; return total;
  }
  // um fogo aceso em dt segundos reais (puro em relação ao tempo: usa dt/TEMPO_DIA_S)
  function queimar(m, f, dt){
    if(!f || typeof f !== 'object' || f.ativo === false){ return null; }
    const x = Number(f.x), z = Number(f.z); if(!isFinite(x) || !isFinite(z)){ ignorados++; return null; }
    const dias = clamp(dt, 0, MAX_DT, 0) / TEMPO_DIA_S; if(dias <= 0) return null;
    const raio = clamp(f.raio, 0.1, 5, RAIO_FOGO_PAD) + RAIO_CALOR_EXTRA;
    const mortas = C.danificar(m, x, z, raio, Math.min(1, PROB_QUEIMA_DIA * dias), { fogo:true });
    const serr = queimarSerr(m, x, z, raio, dias);
    cinzas(m, x, z, CINZA_BASE_DIA * dias);
    queimadas += mortas; return { plantas:mortas, serr:serr };
  }
  function cinzasDasPlantas(m){
    let n = 0; C.tomarEventos('cinza').forEach(function(e){ if(!e || e.mundo !== m) return; if(isFinite(Number(e.x)) && isFinite(Number(e.z))){ cinzas(m, Number(e.x), Number(e.z), clamp(e.massa, 0, 50, 0)); n++; } });
    return n;
  }
  // efeito de UMA árvore cortada na célula (sem dependência de tempo)
  function cortarEm(m, x, z){
    if(!ligada()) return null; x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z)){ ignorados++; return null; }
    const restos = N.adicionarSerrapilheira(m, x, z, RESTOS_CORTE), r = N.alterar(m, x, z, { compactacao:COMP_CORTE, umidade:UMID_CORTE }); if(!r) return null;
    cortes++; registrar({ tipo:'corte', x:arred(x), z:arred(z), restos:arred(restos) }); return { restos:restos, compactacao:r.compactacao, umidade:r.umidade };
  }
  function detectarCortes(m, arvores){
    if(!Array.isArray(arvores)) return 0; let n = 0;
    arvores.slice(0, MAX_ARVORES).forEach(function(a){
      if(!a || typeof a !== 'object' || (a.origem !== 'pomar' && a.origem !== 'mundo') || !isFinite(Number(a.id))){ ignorados++; return; }
      const k = a.origem + ':' + a.id, antes = arvEstado.get(k), agora = a.cortada === true; arvEstado.set(k, agora);
      if(antes === undefined) return;                                     // 1ª leitura: só linha de base
      if(!antes && agora){ if(n < MAX_CORTES_PASSO && cortarEm(m, a.x, a.z)) n++; }
      else if(antes && !agora){ replantios++; registrar({ tipo:'replantio', origem:a.origem, id:a.id }); }
    });
    return n;
  }
  function passo(m, dt){
    if(!ligada() || MUNDOS.indexOf(m) < 0) return null;
    const f = fonte(), L = f ? _g(f, null) : null, fogos = (L && Array.isArray(L.fogos) ? L.fogos : []).concat(virtuais);
    if(!(L && typeof L === 'object') && !virtuais.length) return null; passos++;
    let acesos = 0, mortas = 0;
    fogos.slice(0, MAX_FOGOS).forEach(function(fg){ const r = _g(function(){ return queimar(m, fg, dt); }, null); if(r){ acesos++; mortas += r.plantas; } });
    const cin = cinzasDasPlantas(m), cor = L ? _g(function(){ return detectarCortes(m, L.arvores); }, 0) : 0; ultimosFogos = acesos;
    return { fogos:acesos, plantas:mortas, cinzasDePlantas:cin, cortes:cor };
  }
  function acender(x, z, raio){
    if(!ligada()) return { ok:false, motivo:'desligada' }; x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > 5000 || Math.abs(z) > 5000) return { ok:false, motivo:'posicao_invalida' };
    if(virtuais.length >= MAX_VIRTUAIS) return { ok:false, motivo:'capacidade' }; const v = { id:proxV++, x:x, z:z, raio:clamp(raio, 0.1, 5, RAIO_FOGO_PAD), ativo:true, virtual:true }; virtuais.push(v); return { ok:true, id:v.id };
  }
  function apagar(id){ if(id === undefined){ const n = virtuais.length; virtuais.length = 0; return n; } const i = virtuais.findIndex(function(v){ return v.id === id; }); if(i < 0) return 0; virtuais.splice(i, 1); return 1; }
  const desassinar = E.assinar('fogo-e6d', { passo:function(id, dt){ passo(id, dt); } });
  const API = {
    versao:VERSAO, passo:passo, queimar:queimar, cortarEm:cortarEm, acender:acender, apagar:apagar, fogosVirtuais:function(){ return copia(virtuais); },
    parametros:function(){ return copia({ TEMPO_DIA_S:TEMPO_DIA_S, MUNDOS:MUNDOS, RAIO_CALOR_EXTRA:RAIO_CALOR_EXTRA, PROB_QUEIMA_DIA:PROB_QUEIMA_DIA, K_QUEIMA_SERR:K_QUEIMA_SERR, CINZA:CINZA, CINZA_BASE_DIA:CINZA_BASE_DIA, RESTOS_CORTE:RESTOS_CORTE, COMP_CORTE:COMP_CORTE, UMID_CORTE:UMID_CORTE }); },
    diagnostico:function(){ const f = fonte(); return { versao:VERSAO, ativa:ligada(), fonteFogo:fonteFn ? 'teste' : (f ? 'jogo' : 'indisponivel'), passos:passos, fogosAcesosNoUltimoPasso:ultimosFogos, fogosVirtuais:virtuais.length, plantasQueimadas:queimadas, cinzaTotal:arred(cinzaTotal), serrapilheiraQueimada:arred(serrQueimada), arvoresCortadas:cortes, replantios:replantios, arvoresObservadas:arvEstado.size, ignorados:ignorados, recentes:copia(log), assinaturaOk:typeof desassinar === 'function' }; },
    _fonte:function(fn){ const a = fonteFn; fonteFn = typeof fn === 'function' ? fn : null; return a; },
    _reset:function(){ arvEstado.clear(); virtuais.length = 0; log.length = 0; }
  };
  window.ECOLOGIA_FOGO_V1 = Object.freeze(API);
  window.ecologiaFogoV375 = function(){ return API.diagnostico(); };
  window.ecologiaFogoAcenderV375 = function(x, z){ if(x === undefined || z === undefined){ const p = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, { x:0, z:0 }); x = p.x + 3; z = p.z; } return acender(x, z); };
  window.ecologiaFogoApagarV375 = function(){ return apagar(); };
  // ---- suíte (Node/navegador): solo base por posição, fonte injetada, aleatório fixo; restaura tudo no fim ----
  window.testarEcologiaFogoV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const V = window.ECOLOGIA_VEGETACAO_V1;
    const BASE = function(m, x){ return { solo:x < 0 ? 'canga' : 'aluviao-varzea', indicadores:{ umidade:50, materiaOrganica:40, nitrogenio:60, fosforo:50, calcio:50, potassio:(x < -50 ? 10 : 50), salinidade:0, compactacao:30 } }; };
    const antBase = N._base(BASE), antFo = API._fonte(null), antR = C._rng(function(){ return 0; }), antA = C._ativoDe(function(){ return true; }), antV = V._ativoDe(function(){ return true; }), antVel = C.definirVelocidade(1);
    const mem = { E:{} }, antIo = E._io({ ler:function(){ return mem.E; }, salvar:function(){} }); E._parar(); const antAg = E._agenda({ ultimo:null, acum:0, pendente:null });
    const F = function(x, z, ativo, raio){ return { x:x, z:z, raio:raio === undefined ? 0.8 : raio, ativo:ativo === undefined ? true : ativo }; };
    const A = function(origem, id, x, z, cortada){ return { origem:origem, id:id, x:x, z:z, cortada:!!cortada }; };
    function limpa(){ C.limpar('hub'); V.limpar('hub'); C.limpar('refugio'); V.limpar('refugio'); N.limpar('hub'); N.limpar('refugio'); C.tomarEventos(); API._reset(); }
    function cel(x, z){ return N.celula('hub', x, z); }
    function fonteCom(f, a){ API._fonte(function(){ return { fogos:f, arvores:a }; }); }
    try{
      limpa();
      t('API congelada, versão 1.0, assinatura feita', function(){ return Object.isFrozen(window.ECOLOGIA_FOGO_V1) && API.versao === '1.0' && API.diagnostico().assinaturaOk; });
      t('E5 tem danificar com fogo e a E6a tem queimarSerrapilheira', function(){ return typeof C.danificar === 'function' && typeof N.queimarSerrapilheira === 'function' && N.campos().indexOf('compactacao') >= 0; });
      t('fonte que lança erro ou devolve lixo: sem exceção e sem efeito', function(){ API._fonte(function(){ throw new Error('x'); }); const a = passo('hub', 2); API._fonte(function(){ return 'lixo'; }); const b = passo('hub', 2); API._fonte(function(){ return { fogos:'x', arvores:5 }; }); const c = passo('hub', 2); API._fonte(null); return a === null && b === null && c && c.fogos === 0 && N.listarCelulas('hub').length === 0; });
      limpa();
      t('fogo aceso queima plantas de qualquer estágio no calor; não toca as de fora', function(){ ['semente','broto','jovem','adulta','senescente'].forEach(function(s, i){ C.semear('hub', 'capim-verde', 10 + i * 0.3, 10, { estagio:s }); }); C.semear('hub', 'capim-verde', 30, 10, { estagio:'adulta' }); C.semear('hub', 'capim-verde', 10, 14, { estagio:'adulta' }); fonteCom([F(10, 10)], []); const r = passo('hub', 9); API._fonte(null); const c = C.contar('hub'); return r.plantas === 5 && c.total === 2 && c.adulta === 2; });
      limpa();
      t('fogo apagado (ativo:false) e fogo inválido não queimam nada', function(){ C.semear('hub', 'capim-verde', 10, 10, { estagio:'adulta' }); fonteCom([F(10, 10, false), F(NaN, 0), null, 7], []); const r = passo('hub', 9); API._fonte(null); return r.fogos === 0 && C.contar('hub').total === 1; });
      limpa();
      t('planta queimada vira cinza (evento consumido), não serrapilheira: K/Ca/P sobem e N cai', function(){ C.semear('hub', 'capim-verde', 10, 10, { estagio:'adulta' }); fonteCom([F(10.5, 10)], []); passo('hub', 9); API._fonte(null); const ev = C.eventos(); const c = cel(10, 10); return ev.filter(function(e){ return e.tipo === 'cinza'; }).length === 0 && ev.filter(function(e){ return e.tipo === 'serrapilheira'; }).length === 0 && c.potassio > 0.5 && c.calcio > 0.4 && c.fosforo > 0.1 && c.nitrogenio < 0 && c.serr === 0; });
      limpa();
      t('fogo queima a serrapilheira da célula e a converte em cinzas', function(){ N.adicionarSerrapilheira('hub', 10, 10, 10); fonteCom([F(10, 10)], []); passo('hub', 9); API._fonte(null); const c = cel(10, 10), d = API.diagnostico(); return c.serr < 1 && c.serr >= 0 && c.potassio > 5 && d.serrapilheiraQueimada > 8; });
      limpa();
      t('fogueira acesa deposita cinza de base na sua célula, proporcional ao tempo', function(){ fonteCom([F(10, 10)], []); for(let i = 0; i < 45; i++) passo('hub', 2); const a = cel(10, 10).potassio; for(let i = 0; i < 45; i++) passo('hub', 2); const b = cel(10, 10).potassio; API._fonte(null); return a > 0 && b > 1.8 * a && b < 2.2 * a; });
      limpa();
      t('proporcional ao tempo: 45 passos de 2 s ≈ 10 passos de 9 s (cinza de base)', function(){ fonteCom([F(10, 10)], []); for(let i = 0; i < 45; i++) passo('hub', 2); const a = cel(10, 10).potassio; limpa(); fonteCom([F(10, 10)], []); for(let i = 0; i < 10; i++) passo('hub', 9); const b = cel(10, 10).potassio; API._fonte(null); return Math.abs(a - b) / b < 0.01; });
      limpa();
      t('realimentação: cinza reduz a limitação por potássio de uma planta vizinha', function(){ const a0 = C.avaliar('capim-verde', 'hub', -80, 0); fonteCom([F(-80, 0)], []); for(let i = 0; i < 400; i++) passo('hub', 2); API._fonte(null); const a1 = C.avaliar('capim-verde', 'hub', -80, 0); return a0.limitante === 'potassio' && a0.taxa < 1 && a1.taxa > a0.taxa; });
      limpa();
      t('corte: a 1ª leitura é só linha de base (sem efeito)', function(){ fonteCom([], [A('pomar', 0, 10, 10, true), A('mundo', 3, 20, 20, false)]); passo('hub', 2); API._fonte(null); return N.listarCelulas('hub').length === 0 && API.diagnostico().arvoresObservadas === 2; });
      limpa();
      t('corte: árvore que passa a cortada deixa restos, compacta e perde cobertura (umidade)', function(){ fonteCom([], [A('pomar', 0, 10, 10, false)]); passo('hub', 2); fonteCom([], [A('pomar', 0, 10, 10, true)]); const r = passo('hub', 2); API._fonte(null); const c = cel(10, 10); return r.cortes === 1 && c.serr === RESTOS_CORTE && c.compactacao === COMP_CORTE && c.umidade === UMID_CORTE && API.diagnostico().arvoresCortadas >= 1; });
      limpa();
      t('corte: não repete enquanto continua cortada; replantio conta e não tem efeito', function(){ const d0 = API.diagnostico(); fonteCom([], [A('mundo', 1, 10, 10, false)]); passo('hub', 2); fonteCom([], [A('mundo', 1, 10, 10, true)]); passo('hub', 2); passo('hub', 2); passo('hub', 2); const c1 = cel(10, 10).serr; fonteCom([], [A('mundo', 1, 10, 10, false)]); passo('hub', 2); API._fonte(null); const d = API.diagnostico(); return c1 === RESTOS_CORTE && cel(10, 10).serr === RESTOS_CORTE && d.arvoresCortadas - d0.arvoresCortadas === 1 && d.replantios - d0.replantios === 1; });
      limpa();
      t('corte do Pomar e do mundo com o mesmo id não se confundem; vários cortes no mesmo passo', function(){ fonteCom([], [A('pomar', 0, 10, 10, false), A('mundo', 0, 40, 40, false)]); passo('hub', 2); fonteCom([], [A('pomar', 0, 10, 10, true), A('mundo', 0, 40, 40, true)]); const r = passo('hub', 2); API._fonte(null); return r.cortes === 2 && cel(10, 10).serr > 0 && cel(40, 40).serr > 0; });
      limpa();
      t('árvores inválidas (origem, id, coordenadas) são ignoradas', function(){ fonteCom([], [A('pomar', 0, 10, 10, false), { origem:'x', id:1, x:1, z:1, cortada:false }, { origem:'pomar', id:'a', x:1, z:1 }, null, 5]); passo('hub', 2); fonteCom([], [A('pomar', 0, NaN, 10, true)]); const r = passo('hub', 2); API._fonte(null); return r.cortes === 0 && N.listarCelulas('hub').length === 0 && API.diagnostico().ignorados >= 3; });
      limpa();
      t('só no Hub: Refúgio, mundo planejado e desconhecido não recebem efeito', function(){ C.semear('refugio', 'capim-verde', 10, 10, { estagio:'adulta' }); fonteCom([F(10, 10)], []); const a = passo('refugio', 9), b = passo('caverna', 9), c = passo('xyz', 9); API._fonte(null); return a === null && b === null && c === null && C.contar('refugio').total === 1 && N.listarCelulas('refugio').length === 0; });
      limpa();
      t('dt inválido, zero ou enorme: sem NaN e sem exagero', function(){ fonteCom([F(10, 10)], []); passo('hub', 0); passo('hub', -5); passo('hub', NaN); const vazio = N.listarCelulas('hub').length; passo('hub', 1e9); API._fonte(null); const c = cel(10, 10); return vazio === 0 && c && isFinite(c.potassio) && c.potassio < 0.1; });
      limpa();
      t('integração com a agenda da E2: passo a cada 2 s só no Hub', function(){ fonteCom([F(10, 10)], []); E._tickCom('hub', 0); E._tickCom('hub', 2); E._tickCom('hub', 2); E._tickCom(null, 0); const a = cel(10, 10); limpa(); fonteCom([F(10, 10)], []); E._tickCom('refugio', 0); E._tickCom('refugio', 2); E._tickCom(null, 0); API._fonte(null); return a && a.potassio > 0 && N.listarCelulas('hub').length === 0; });
      limpa();
      t('fogueiras virtuais: acender, limite, posição inválida e apagar', function(){ const a = API.acender(10, 10), b = API.acender(NaN, 0); let ult = null; for(let i = 0; i < 6; i++) ult = API.acender(20 + i * 5, 0); const n = API.fogosVirtuais().length; C.semear('hub', 'capim-verde', 10, 10, { estagio:'adulta' }); const r = passo('hub', 9); const ap = API.apagar(a.id), ap2 = API.apagar(); return a.ok && b.ok === false && ult.ok === false && ult.motivo === 'capacidade' && n === 5 && r && r.plantas === 1 && ap === 1 && ap2 === 4 && API.fogosVirtuais().length === 0; });
      limpa();
      t('queimar() direto com prob 0 por dt 0 não faz nada; fogo e corte diretos funcionam', function(){ const a = queimar('hub', F(10, 10), 0), r = cortarEm('hub', 15, 15), s = cortarEm('hub', NaN, 0); return a === null && r && r.restos === RESTOS_CORTE && s === null; });
      limpa();
      t('100 plantas + 5 fogos + 50 cortes × 200 passos: rápido, sem NaN, células ≤ 2304, indicadores em 0–100', function(){ for(let i = 0; i < 100; i++) C.semear('hub', 'capim-verde', -110 + (i % 20) * 11, -110 + Math.floor(i / 20) * 40, { estagio:i % 2 ? 'adulta' : 'broto' }); const fg = []; for(let i = 0; i < 5; i++) fg.push(F(-110 + i * 22, -110 + i * 40)); const arv = []; for(let i = 0; i < 50; i++) arv.push(A('mundo', i, -100 + i * 4, 30, false)); const t0 = Date.now(); for(let i = 0; i < 200; i++){ for(let j = 0; j < 50; j++) arv[j].cortada = (i % 7 < 3); fonteCom(fg, arv.map(function(a){ return Object.assign({}, a); })); passo('hub', 2); } const dt = Date.now() - t0; API._fonte(null); let ok = true; for(let i = 0; i < 40; i++){ const r = N.indicadoresEm('hub', -100 + i * 5, -100 + i * 5); if(r) Object.keys(r.indicadores).forEach(function(k){ if(!(r.indicadores[k] >= 0 && r.indicadores[k] <= 100)) ok = false; }); } const d = API.diagnostico(); return dt < 4000 && ok && isFinite(d.cinzaTotal) && N.listarCelulas('hub').length <= 2304 && d.arvoresCortadas > 50; });
      limpa();
      t('parâmetros e diagnóstico: cópias, sem lançar', function(){ const p = API.parametros(); p.CINZA.potassio = 99; return API.parametros().CINZA.potassio === 1 && !API.diagnostico().erro; });
      t('testes da E5, E6a, E6b, E6c-a e E6c-b continuam passando com o fogo ligado', function(){ const a = window.testarEcologiaCicloV375(), b = window.testarEcologiaNutrientesV375(), c = typeof window.testarEcologiaChuvaV375 === 'function' ? window.testarEcologiaChuvaV375() : { ok:true }, d = typeof window.testarEcologiaPisoteioV375 === 'function' ? window.testarEcologiaPisoteioV375() : { ok:true }, e = typeof window.testarEcologiaFaunaV375 === 'function' ? window.testarEcologiaFaunaV375() : { ok:true }; return a.ok === true && b.ok === true && c.ok === true && d.ok === true && e.ok === true; });
      limpa();
      t('nenhuma célula sobra depois dos testes', function(){ return N.listarCelulas('hub').length === 0 && N.listarCelulas('refugio').length === 0 && API.fogosVirtuais().length === 0; });
    } finally {
      limpa(); N._base(antBase); API._fonte(antFo); C._rng(antR); C._ativoDe(antA); V._ativoDe(antV); C.definirVelocidade(antVel); E._agenda(antAg); E._io(antIo); E._iniciar();
    }
    const ok = R.filter(function(r){ return r.ok; }).length; try{ console.log('[ECOLOGIA_FOGO_V375] ' + ok + '/' + R.length, R.filter(function(r){ return !r.ok; })); }catch(_){}
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
