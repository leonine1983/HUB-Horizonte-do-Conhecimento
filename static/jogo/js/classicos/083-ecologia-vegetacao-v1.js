
/* [v375.168 · ECO-E4] ECOLOGIA_VEGETACAO_V1 — IDENTIDADE VISUAL DA VEGETAÇÃO (só visual): 3 formas (matinho, arbusto, árvore jovem) desenhadas com 1 InstancedMesh por forma (no máx. 3 malhas novas, criadas só no 1º plantio), variação por planta (tamanho, giro, tom) e cor pela saúde (verde → seco). Orçamento de triângulos por mundo e capacidade por forma. NÃO planta nada sozinha, NÃO tem ciclo de vida (E5), NÃO salva (E9), sem timer nem rAF. Só desenha no mundo ativo da E2; ao sair do mundo some. Kill-switch: ?ecologiaVegetacaoV375=off. Console: ecologiaVegetacaoV375(), ecologiaVegetacaoDemoV375(n), ecologiaVegetacaoLimparV375(), testarEcologiaVegetacaoV375(). Valores NÃO calibrados. */
(function(){
  'use strict';
  if(window.ECOLOGIA_VEGETACAO_V1) return;
  const VERSAO = '1.0';
  function _g(f, d){ try{ return f(); }catch(_){ return d; } }
  const KILL = /[?&]ecologiaVegetacaoV375=off/.test(_g(function(){ return location.search; }, ''));
  const E = window.ECOLOGIA_VIVA_GLOBAL_V1;
  try{ window.ECOLOGIA_VEGETACAO_ATIVA = !KILL && !!E; }catch(_){}
  if(KILL || !E) return;
  function ligada(){ return window.ECOLOGIA_VEGETACAO_ATIVA !== false && window.ECOLOGIA_VIVA_GLOBAL_ATIVA !== false; }
  // ---- catálogo visual (dados puros) ----
  const FORMAS = {
    'matinho':      { nome:'Matinho',      capacidade:300, tris:20,  escalaMin:0.8,  escalaMax:1.3, cores:['#5fa84a','#79bb55','#4e9a42'] },
    'arbusto':      { nome:'Arbusto',      capacidade:80,  tris:70,  escalaMin:0.85, escalaMax:1.25, cores:['#3f8a3c','#4f9c46','#357a38'] },
    'arvore-jovem': { nome:'Árvore jovem', capacidade:24,  tris:316, escalaMin:0.85, escalaMax:1.2,  cores:['#2f7a36','#3f8c3f','#286b30'] },
    // [v375.197 · ECO-E9h] 4ª forma: touceira de flores (baked 72 tri; sem o módulo, haste + botão simples)
    'flor':         { nome:'Flor',         capacidade:120, tris:72,  escalaMin:0.8,  escalaMax:1.3,  cores:['#ffe08a','#ff9ecf','#c9a0ff'] }
  };
  const FORMA_IDS = Object.keys(FORMAS);
  const ORC_TRI = { hub:16000, refugio:6000 };   // triângulos vivos por mundo (Refúgio: orçamento global de 60 mil triângulos / 450 malhas)
  const ORC_TRI_PAD = 4000;
  const LIM_COORD = 5000;
  // ---- aleatório determinístico (mesma planta = mesmo visual) ----
  function rnd(seed){ let s = (seed * 2654435761) >>> 0; return function(){ s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function clamp(v, a, b, d){ const n = Number(v); return (v === null || v === '' || typeof v === 'boolean' || typeof v === 'object' || !isFinite(n)) ? d : Math.max(a, Math.min(b, n)); }
  function hexRgb(h){ return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  // saúde 0–100 → multiplicador de cor (100 = cor original; 0 = amarelo-marrom seco). Puro.
  function tintePorSaude(s){ const k = clamp(s, 0, 100, 100) / 100; return [0.55 + 0.45 * k, 0.45 + 0.55 * k, 0.25 + 0.75 * k]; }
  // ---- estado ----
  const plantas = {};            // mundo -> Map(id -> registro)
  const IDS = new Map();         // id -> mundo
  let prox = 1;
  const malhas = {};             // forma -> InstancedMesh (criadas sob demanda)
  const slots = {};              // forma -> array de ids (índice = slot da instância)
  let grupo = null, desenhado = null, ativoFn = null, rebuilds = 0;
  // [E7a-3b2] mundo -> função que devolve a cena THREE onde desenhar (padrão: window.cena). Refúgio e caverna têm cena própria.
  const cenasMundo = { refugio:function(){ const R = window.REFUGIO; return (R && R.dentro && R.cena) ? R.cena : null; }, caverna:function(){ return typeof window.cenaCavernaV375 === 'function' ? window.cenaCavernaV375() : null; } };
  function cenaDe(m){ const f = cenasMundo[m]; const c = f ? _g(f, null) : null; return (c && typeof c.add === 'function') ? c : window.cena; }
  function anexar(m){ if(!grupo) return; const alvo = cenaDe(m); if(alvo && grupo.parent !== alvo) alvo.add(grupo); }
  function definirCena(m, fn){ if(typeof m !== 'string' || !E.config(m)) return false; if(typeof fn === 'function') cenasMundo[m] = fn; else delete cenasMundo[m]; if(desenhado === m) anexar(m); return true; }
  function mapa(m){ return plantas[m] || (plantas[m] = new Map()); }
  function mundoAtivo(m){ if(ativoFn) return !!ativoFn(m); return _g(function(){ return E.ativoDe(m); }, false); }
  function triVivos(m){ let n = 0; mapa(m).forEach(function(p){ n += FORMAS[p.forma].tris; }); return n; }
  function contarForma(m, f){ let n = 0; mapa(m).forEach(function(p){ if(p.forma === f) n++; }); return n; }
  function orcTri(m){ return ORC_TRI[m] || ORC_TRI_PAD; }
  // ---- geometria (fundida à mão: sem BufferGeometryUtils) ----
  function construirGeo(T, forma){
    const partes = [];
    function add(g, x, y, z, cor, sx, sy, sz){ g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); partes.push({ g:g.index ? g.toNonIndexed() : g, c:hexRgb(cor) }); }
    const cs = FORMAS[forma].cores;
    // [v375.196 · ECO-E9g] árvore jovem baked (22-trees, nogueira leve fundida); sem o módulo/THREE ou erro → desenho antigo abaixo
    if(forma === 'arvore-jovem'){ let _j = null; try{ _j = (window.ARVORES_OBJ_V1 && window.ARVORES_OBJ_V1.jovem) ? window.ARVORES_OBJ_V1.jovem(T, { esp:'nogueira', altura:2.9, corCopa:cs[0], corTronco:'#6b4a2f' }) : null; }catch(_){ _j = null; } if(_j) return { geo:_j.geo, tris:_j.tris }; }
    if(forma === 'flor'){ let _f = null; try{ _f = (window.ARVORES_OBJ_V1 && window.ARVORES_OBJ_V1.touceira) ? window.ARVORES_OBJ_V1.touceira(T) : null; }catch(_){ _f = null; } if(_f) return { geo:_f.geo, tris:_f.tris }; }
    if(forma === 'matinho'){
      for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2, r = 0.09; add(new T.ConeGeometry(0.05, 0.45 + (i % 2) * 0.15, 4, 1, true), Math.cos(a) * r, 0.24 + (i % 2) * 0.07, Math.sin(a) * r, cs[i % 3]); }
    } else if(forma === 'arbusto'){
      add(new T.CylinderGeometry(0.04, 0.06, 0.3, 5, 1, true), 0, 0.15, 0, '#6b4a2f');
      add(new T.IcosahedronGeometry(0.42, 0), 0, 0.55, 0, cs[0]); add(new T.IcosahedronGeometry(0.3, 0), 0.3, 0.45, 0.1, cs[1]); add(new T.IcosahedronGeometry(0.28, 0), -0.26, 0.42, -0.14, cs[2]);
    } else if(forma === 'flor'){
      add(new T.CylinderGeometry(0.015, 0.02, 0.35, 4, 1, true), 0, 0.175, 0, '#4c8f3a'); add(new T.IcosahedronGeometry(0.11, 0), 0, 0.4, 0, cs[0]);
    } else {
      add(new T.CylinderGeometry(0.1, 0.16, 1.4, 6, 1, true), 0, 0.7, 0, '#6b4a2f');
      add(new T.IcosahedronGeometry(0.85, 1), 0, 1.8, 0, cs[0], 1, 0.9, 1); add(new T.IcosahedronGeometry(0.55, 0), 0.35, 2.35, 0.1, cs[1]);
    }
    let n = 0; partes.forEach(function(p){ n += p.g.attributes.position.count; });
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    partes.forEach(function(p){ const a = p.g.attributes.position.array; pos.set(a, o * 3); for(let i = 0; i < p.g.attributes.position.count; i++){ col[(o + i) * 3] = p.c[0]; col[(o + i) * 3 + 1] = p.c[1]; col[(o + i) * 3 + 2] = p.c[2]; } o += p.g.attributes.position.count; p.g.dispose(); });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    return { geo:geo, tris:n / 3 };
  }
  function garantirMalhas(){
    const T = window.THREE, cena = window.cena; if(!T || !cena || typeof T.InstancedMesh !== 'function') return false;
    if(!grupo){ grupo = new T.Group(); grupo.name = 'ecologia-vegetacao-v375'; cena.add(grupo); }
    FORMA_IDS.forEach(function(f){
      if(malhas[f]) return;
      const b = construirGeo(T, f); FORMAS[f].tris = b.tris; /* [E9g] tris reais (baked pode diferir do desenho antigo) */ const mat = new T.MeshStandardMaterial({ vertexColors:true, roughness:0.95, metalness:0, flatShading:true, side:(f === 'flor' ? T.DoubleSide : T.FrontSide) });
      const m = new T.InstancedMesh(b.geo, mat, FORMAS[f].capacidade); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.name = 'ecologia-' + f;
      grupo.add(m); malhas[f] = m; slots[f] = [];
    });
    return true;
  }
  const _M = { m:null, q:null, p:null, s:null, c:null, e:null };
  function escrever(f, i, p){
    const T = window.THREE, m = malhas[f]; if(!_M.m){ _M.m = new T.Matrix4(); _M.q = new T.Quaternion(); _M.p = new T.Vector3(); _M.s = new T.Vector3(); _M.c = new T.Color(); _M.e = new T.Euler(); }
    _M.e.set(0, p.rot, 0); _M.q.setFromEuler(_M.e); _M.p.set(p.x, p.y, p.z); _M.s.set(p.escala, p.escala, p.escala); _M.m.compose(_M.p, _M.q, _M.s); m.setMatrixAt(i, _M.m);
    const t = tintePorSaude(p.saude); _M.c.setRGB(t[0] * p.tom[0], t[1] * p.tom[1], t[2] * p.tom[2]); m.setColorAt(i, _M.c);
  }
  function marcar(f){ const m = malhas[f]; if(!m) return; m.instanceMatrix.needsUpdate = true; if(m.instanceColor) m.instanceColor.needsUpdate = true; }
  function esconder(){ FORMA_IDS.forEach(function(f){ if(malhas[f]){ malhas[f].count = 0; marcar(f); } if(slots[f]) slots[f].length = 0; }); if(grupo) grupo.visible = false; desenhado = null; }
  // redesenha tudo do mundo m (mundo ativo): usado na entrada e depois de remoções grandes
  function redesenhar(m){
    if(!ligada() || !mundoAtivo(m) || !garantirMalhas()) return false;
    rebuilds++; grupo.visible = true; desenhado = m; anexar(m);
    FORMA_IDS.forEach(function(f){ slots[f].length = 0; malhas[f].count = 0; });
    mapa(m).forEach(function(p, id){ const f = p.forma; const i = slots[f].length; if(i >= FORMAS[f].capacidade) return; slots[f].push(id); p.slot = i; escrever(f, i, p); malhas[f].count = i + 1; });
    FORMA_IDS.forEach(marcar); return true;
  }
  function posY(op){ if(op && isFinite(Number(op.y)) && op.y !== null && typeof op.y !== 'boolean') return Number(op.y); return _g(function(){ return window.grupoAvatar.position.y; }, 0); }   // altura real do terreno só existe dentro do módulo do jogo: por ora usa-se y informado ou o do avatar
  function plantar(m, forma, x, z, op){
    if(!ligada()) return { ok:false, motivo:'desligada' };
    if(typeof m !== 'string' || !E.config(m)) return { ok:false, motivo:'mundo_desconhecido' };
    if(!FORMAS[forma]) return { ok:false, motivo:'forma_desconhecida' };
    x = Number(x); z = Number(z); if(!isFinite(x) || !isFinite(z) || Math.abs(x) > LIM_COORD || Math.abs(z) > LIM_COORD) return { ok:false, motivo:'posicao_invalida' };
    if(!mundoAtivo(m)) return { ok:false, motivo:'mundo_inativo' };
    if(contarForma(m, forma) >= FORMAS[forma].capacidade) return { ok:false, motivo:'capacidade' };
    if(triVivos(m) + FORMAS[forma].tris > orcTri(m)) return { ok:false, motivo:'orcamento_triangulos' };
    if(!garantirMalhas()) return { ok:false, motivo:'sem_three_ou_cena' };
    op = op || {}; const id = prox++; const r = rnd(id), F = FORMAS[forma];
    const p = { id:id, forma:forma, x:x, y:posY(op), z:z, escala:clamp(op.escala, 0.2, 3, F.escalaMin + r() * (F.escalaMax - F.escalaMin)), rot:r() * Math.PI * 2, saude:clamp(op.saude, 0, 100, 100), tom:[0.92 + r() * 0.16, 0.92 + r() * 0.16, 0.92 + r() * 0.16], slot:-1 };
    mapa(m).set(id, p); IDS.set(id, m);
    if(desenhado !== m){ redesenhar(m); } else { const i = slots[forma].length; slots[forma].push(id); p.slot = i; escrever(forma, i, p); malhas[forma].count = i + 1; marcar(forma); }
    return { ok:true, id:id };
  }
  function remover(id){
    const m = IDS.get(id); if(!m) return false; const p = mapa(m).get(id); mapa(m).delete(id); IDS.delete(id);
    if(desenhado === m && malhas[p.forma]){ const f = p.forma, arr = slots[f], ult = arr.length - 1; if(p.slot >= 0 && p.slot <= ult){ const idUlt = arr[ult]; arr[p.slot] = idUlt; arr.pop(); if(idUlt !== id){ const q = mapa(m).get(idUlt); q.slot = p.slot; escrever(f, p.slot, q); } malhas[f].count = arr.length; marcar(f); } }
    return true;
  }
  function limpar(m){ const ids = Array.from(mapa(m).keys()); ids.forEach(function(id){ IDS.delete(id); }); mapa(m).clear(); if(desenhado === m){ FORMA_IDS.forEach(function(f){ if(malhas[f]){ malhas[f].count = 0; slots[f].length = 0; marcar(f); } }); } return ids.length; }
  function definirSaude(id, v){ const m = IDS.get(id); if(!m) return false; const p = mapa(m).get(id); p.saude = clamp(v, 0, 100, p.saude); if(desenhado === m && malhas[p.forma] && p.slot >= 0){ escrever(p.forma, p.slot, p); marcar(p.forma); } return true; }
  function contar(m){ const r = { total:0 }; FORMA_IDS.forEach(function(f){ r[f] = 0; }); mapa(m).forEach(function(p){ r[p.forma]++; r.total++; }); r.triangulos = triVivos(m); r.orcamentoTriangulos = orcTri(m); return r; }
  function demo(n){
    const m = _g(function(){ return E.mundoAtual(); }, null); if(!m) return { ok:false, motivo:'sem_mundo_ativo' };
    const c = _g(function(){ return { x:window.grupoAvatar.position.x, z:window.grupoAvatar.position.z }; }, { x:0, z:0 }); n = Math.floor(clamp(n, 1, 200, 40)); let ok = 0, rec = 0; const r = rnd(Date.now() % 100000);
    for(let i = 0; i < n; i++){ const a = r() * Math.PI * 2, d = 3 + r() * 9, f = r() < 0.6 ? 'matinho' : (r() < 0.8 ? 'arbusto' : 'arvore-jovem'); const res = plantar(m, f, c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, { saude:40 + r() * 60 }); if(res.ok) ok++; else rec++; }
    return { ok:true, mundo:m, plantadas:ok, recusadas:rec };
  }
  // ---- assinatura na E2: entrar redesenha, sair esconde ----
  const desassinar = E.assinar('vegetacao-visual-e4', { aoEntrar:function(id){ redesenhar(id); }, aoSair:function(){ esconder(); } });
  const API = {
    versao:VERSAO, formas:function(){ return JSON.parse(JSON.stringify(FORMAS)); }, formaIds:function(){ return FORMA_IDS.slice(); },
    plantar:plantar, remover:remover, limpar:limpar, definirCena:definirCena, cenaDe:cenaDe, definirSaude:definirSaude, contar:contar, tintePorSaude:tintePorSaude, redesenhar:redesenhar, demo:demo,
    malhasCriadas:function(){ return Object.keys(malhas).length; },
    diagnostico:function(){ const mundos = {}; ['hub','refugio'].forEach(function(m){ mundos[m] = contar(m); }); return { versao:VERSAO, ativa:ligada(), mundoAtual:_g(function(){ return E.mundoAtual(); }, null), desenhado:desenhado, malhasCriadas:Object.keys(malhas).length, rebuilds:rebuilds, mundos:mundos, assinaturaOk:typeof desassinar === 'function' }; },
    _ativoDe:function(fn){ const ant = ativoFn; ativoFn = typeof fn === 'function' ? fn : null; return ant; }, _esconder:esconder
  };
  window.ECOLOGIA_VEGETACAO_V1 = Object.freeze(API);
  window.ecologiaVegetacaoV375 = function(){ return API.diagnostico(); };
  window.ecologiaVegetacaoDemoV375 = function(n){ return demo(n); };
  window.ecologiaVegetacaoLimparV375 = function(){ const m = _g(function(){ return E.mundoAtual(); }, null); return m ? limpar(m) : 0; };
  window.testarEcologiaVegetacaoV375 = function(){
    const R = []; function t(n, f){ let ok = false; try{ ok = !!f(); }catch(e){ ok = false; } R.push({ n:n, ok:ok }); }
    const T = window.THREE; const temCena = !!(T && window.cena);
    const ant = API._ativoDe(function(m){ return m === 'hub' || m === 'refugio'; });
    limpar('hub'); limpar('refugio');
    t('4 formas com capacidade, tris e cores válidos', function(){ return FORMA_IDS.length === 4 && FORMA_IDS.every(function(f){ const F = FORMAS[f]; return F.capacidade > 0 && F.tris > 0 && F.cores.length === 3 && F.cores.every(function(c){ return /^#[0-9a-f]{6}$/i.test(c); }); }); });
    t('tintePorSaude: 100 = cor original; 0 mais escuro/seco; fora da faixa é limitado', function(){ const a = tintePorSaude(100), b = tintePorSaude(0), c = tintePorSaude(-50), d = tintePorSaude(999), e = tintePorSaude('x'); return a.join() === '1,1,1' && b[0] < a[0] && b[2] < b[0] && c.join() === b.join() && d.join() === a.join() && e.join() === a.join(); });
    t('aleatório determinístico por id', function(){ const a = rnd(7), b = rnd(7); return a() === b() && a() === b(); });
    t('recusa mundo/forma/posição inválidos e mundo inativo', function(){ return plantar('xyz', 'matinho', 0, 0).motivo === 'mundo_desconhecido' && plantar('hub', 'ouro', 0, 0).motivo === 'forma_desconhecida' && plantar('hub', 'matinho', NaN, 0).motivo === 'posicao_invalida' && plantar('hub', 'matinho', 1e9, 0).motivo === 'posicao_invalida' && plantar('caverna', 'matinho', 0, 0).motivo === 'mundo_inativo'; });
    t('arena-chefes e não-mundos recusados', function(){ return plantar('arena-chefes', 'matinho', 0, 0).ok === false && plantar('casa', 'matinho', 0, 0).ok === false; });
    if(temCena){
      t('plantar devolve id e conta por mundo', function(){ const r = plantar('hub', 'matinho', 1, 2, { y:0 }); const c = contar('hub'); return r.ok && c.matinho === 1 && c.total === 1 && c.triangulos === FORMAS['matinho'].tris; });
      t('criou no máximo 1 malha por forma (4) e todas no grupo próprio', function(){ return API.malhasCriadas() <= FORMA_IDS.length && grupo && grupo.children.length === API.malhasCriadas(); });
      t('tris declarados == triângulos reais da geometria de cada forma', function(){ return FORMA_IDS.every(function(f){ return malhas[f] && malhas[f].geometry.attributes.position.count / 3 === FORMAS[f].tris; }); });
      t('mundos separados: refúgio não vê planta do hub', function(){ return contar('refugio').total === 0; });
      t('remover troca com a última sem quebrar slots', function(){ limpar('hub'); const a = plantar('hub','arbusto',0,0,{y:0}).id, b = plantar('hub','arbusto',1,0,{y:0}).id, c = plantar('hub','arbusto',2,0,{y:0}).id; remover(a); const ok = malhas.arbusto.count === 2 && slots.arbusto.length === 2 && mapa('hub').get(c).slot === 0 && mapa('hub').get(b).slot === 1; limpar('hub'); return ok; });
      t('capacidade por forma respeitada', function(){ limpar('hub'); let ok = 0; for(let i = 0; i < FORMAS['arvore-jovem'].capacidade + 5; i++){ if(plantar('hub','arvore-jovem',i,0,{y:0}).ok) ok++; } const r = plantar('hub','arvore-jovem',0,0,{y:0}); limpar('hub'); return ok === FORMAS['arvore-jovem'].capacidade && r.motivo === 'capacidade'; });
      t('orçamento de triângulos do Refúgio respeitado', function(){ limpar('refugio'); let ult = null; for(let i = 0; i < 400; i++){ const r = plantar('refugio','matinho',i * 0.1,0,{y:0}); if(!r.ok){ ult = r.motivo; break; } } const tri = contar('refugio').triangulos; limpar('refugio'); return tri <= orcTri('refugio') && (ult === 'capacidade' || ult === 'orcamento_triangulos'); });
      t('definirSaude muda a cor sem criar malha', function(){ limpar('hub'); const id = plantar('hub','matinho',0,0,{y:0}).id; const n = API.malhasCriadas(); const ok = definirSaude(id, 10) && mapa('hub').get(id).saude === 10 && API.malhasCriadas() === n; limpar('hub'); return ok; });
      t('esconder zera instâncias e oculta o grupo; redesenhar volta', function(){ limpar('hub'); plantar('hub','arbusto',0,0,{y:0}); esconder(); const a = malhas.arbusto.count === 0 && grupo.visible === false; redesenhar('hub'); const b = malhas.arbusto.count === 1 && grupo.visible === true; limpar('hub'); return a && b; });
    } else { t('(sem THREE/cena: testes visuais só no navegador)', function(){ return true; }); }
    t('diagnóstico não lança', function(){ return typeof API.diagnostico().versao === 'string'; });
    t('API congelada', function(){ return Object.isFrozen(window.ECOLOGIA_VEGETACAO_V1); });
    limpar('hub'); limpar('refugio'); API._ativoDe(ant);
    return { ok:R.every(function(r){ return r.ok; }), total:R.length, falhas:R.filter(function(r){ return !r.ok; }).map(function(r){ return r.n; }) };
  };
})();
