// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
import { KR_LETRAS_REINO, KR_LETRAS_CHUNK, KR_LETRAS_NUCLEO, KR_FONTE_GLIFOS, KR_LETRAS_PIX, KR_ARV_NARR, lutaMinibossAtivaOC, montarMalhaCriaturaOC, pecasSerpenteOC, pecasColossoOC, pecasAbissalOC, PM_CFG, PM3_CFG, PM3, PM_IDS } from './lote-folha-02.js';
import { suave, OC_CELULA, OC_ESPECIES, COORDS_PORTAIS } from './lote-folha-01.js';
import { KR_criarFluxoChunks, KR_ARV_NIVEIS, KR_ARV_Q, KR_ARV_REGIOES, _krArvSm, _krArvRioZ, KR_ARV_ABISMO_Y, _krArvRng, KR_ARV_CEL, KR_ARV_GUARD, NIVEL_OCEANO, _ocHash2, _csClamp01 } from './lote-folha-10.js';
import { OC_EST_COR, _pc, OC_EST_MAX_PECAS, OC_EST_ENTERRA, OC_FLORA_TIPOS, OC_TUBARAO_CFG, OC_EV_CARENCIA, OC_EVA_FIOS, posicaoBolhaEventoOC, OC_MB_CORES_GR, OC_MB_POSES, resumoMinibossOC, nomeDescobertaOC, PM2_CFG, PM5_CFG, PM9_CFG, PM10B_CFG, PM10C_CFG, OC_CARDUME_CFG, _ocTbClamp, OC_CRIATURA_CFG, CS_CHUVA_INICIO_INT, CS_CHUVA_FIM_TOLERANCIA, pomarArvores, pomarEstados, arvoresMundoObjetos, arvoresMundoEstados, geoTorsoJacare, geoBarrigaJacare, geoListraBarrigaJacare, matBocaJacare, geoEspinhoJacare, geoCoxaJacare, geoPeJacare, geoGarraJacare, matDenteJacare, geoBracoJacare, geoCranioJacare, geoFocinhoGrandeJacare, geoLinhaFocinhoJacare, geoBocaJacareGrande, geoMandibulaJacare, geoDenteFrenteJacare, geoDenteLadoJacare, geoOrelhaJacare, geoOlhoBolhaJacare, geoNarinaFlapJacare, geoNarinaFuroJacare, geoBochechaJacare, matBochechaJacare, geoSorrisoJacare, geoSegmentosCaudaJacare } from './lote-folha-11.js';
import { PM4_CFG, PM6_CFG, PM6V, PM6S, PM7_CFG, PM7S, PM7V, PM7A, PM8_CFG, PM8V, PM8S, PALETA_ESTACAO_ARVORES, POOL_PARTICULAS_AGUA_JACARE } from './lote-folha-03.js';
import { obterTexturaGlowRadial } from './lote-folha-14.js';
import { estaSobreRua397 } from './lote-folha-07.js';
const __t0 = marcar('lote-folha-17');
//>>> TRECHO ORIGINAL 1
function KR_criarLetras(D){
  const ID = KR_LETRAS_REINO, T = KR_LETRAS_CHUNK, CEL = 16, VOG = 'AEIOU', CON = 'BCDFGHJKLMNPQRSTVWXYZ', DIG = '0123456789', SIM = '+-×÷=?!<>(){}', TODAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const suave = function(a, b, t){ t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const livres = [{ x:KR_LETRAS_NUCLEO.spawn.x, z:KR_LETRAS_NUCLEO.spawn.z, r:10 }, { x:KR_LETRAS_NUCLEO.portalSaida.x, z:KR_LETRAS_NUCLEO.portalSaida.z, r:10 }, { x:KR_LETRAS_NUCLEO.fonte.x, z:KR_LETRAS_NUCLEO.fonte.z, r:KR_LETRAS_NUCLEO.fonte.raioLivre }]
    .concat(KR_LETRAS_NUCLEO.construcoes.map(function(c){ return { x:c.x, z:c.z, r:c.raioLivre }; }));
  function altura(x, z){ const d = Math.hypot(x, z), f = suave(60, 110, d); if(f <= 0) return 0; return (D.ruido(ID, x, z, 48, 'relevo') * 2 - 1) * 3 * f; }
  function nucleo(){
    const pedestais = []; for(let i = 0; i < 26; i++){ const a = i * Math.PI * 2 / 26; pedestais.push({ glifo:TODAS[i], x:Math.cos(a) * KR_LETRAS_NUCLEO.fonte.raioAnel, z:Math.sin(a) * KR_LETRAS_NUCLEO.fonte.raioAnel, rotY:-a + Math.PI / 2 }); }
    return { spawn:KR_LETRAS_NUCLEO.spawn, portalSaida:KR_LETRAS_NUCLEO.portalSaida, fonte:Object.assign({}, KR_LETRAS_NUCLEO.fonte, { pedestais:pedestais }), construcoes:KR_LETRAS_NUCLEO.construcoes.slice() };
  }
  const pick = function(s, r){ return s[Math.min(s.length - 1, Math.floor(r() * s.length))]; };
  function chunk(cx, cz){   // elementos do chunk: grade 4×4 com jitter → sem sobreposição; ids estáveis; independe da ordem de geração
    const r = D.rngChunk(ID, cx, cz, 'letras'), x0 = cx * T, z0 = cz * T, L = [], n = T / CEL;
    for(let j = 0; j < n; j++) for(let i = 0; i < n; i++){
      const idx = j * n + i, tem = r(), px = x0 + (i + 0.2 + r() * 0.6) * CEL, pz = z0 + (j + 0.2 + r() * 0.6) * CEL, cat = r(), g1 = r(), e1 = r(), e2 = r(), cor = r(), f = r(), pr = r(), pv = r(), pf = r();
      if(tem > 0.55) continue; if(livres.some(function(l){ return Math.hypot(px - l.x, pz - l.z) < l.r; })) continue;
      let tipo, glifo, esc;
      if(cat < 0.35){ tipo = 'planta'; glifo = pick(VOG, function(){ return g1; }); esc = 1.4 + e1 * 1.2; }
      else if(cat < 0.55){ tipo = 'numero'; glifo = pick(DIG, function(){ return g1; }); esc = 0.8 + e1 * 0.6; }
      else if(cat < 0.70){ tipo = 'simbolo'; glifo = pick(SIM, function(){ return g1; }); esc = 1.0 + e1 * 0.6; }
      else if(cat < 0.90){ tipo = 'criatura'; glifo = pick(CON, function(){ return g1; }); esc = 0.9 + e1 * 0.4; }
      else { tipo = 'ambiente'; glifo = pick(TODAS, function(){ return g1; }); esc = 0.5 + e1 * 0.4; }
      const el = { id:cx + ',' + cz + ':' + idx, tipo:tipo, glifo:glifo, x:px, z:pz, y:altura(px, pz), escala:esc, rot:e2 * Math.PI * 2, cor:Math.min(5, Math.floor(cor * 6)), fase:f * Math.PI * 2 };
      if(tipo === 'criatura') el.patrulha = { raio:3 + pr * 5, vel:0.2 + pv * 0.4, fase:pf * Math.PI * 2 };
      L.push(el);
    }
    return { cx:cx, cz:cz, elementos:L };
  }
  return { altura:altura, nucleo:nucleo, chunk:chunk, tamanhoChunk:T,
    chunkDe:function(x, z){ return { cx:Math.floor(x / T), cz:Math.floor(z / T) }; },
    posicaoCriatura:function(el, t){ const p = el.patrulha; if(!p) return { x:el.x, z:el.z }; const a = p.fase + t * p.vel; return { x:el.x + Math.cos(a) * p.raio, z:el.z + Math.sin(a) * p.raio }; } };
}
// Streaming progressivo: constrói os mais próximos primeiro, com ORÇAMENTO por chamada, e só descarta fora do anel com histerese (raio+1).
function KR_testarLetrasPuro(D, fabricaMotor){
  const R = [], ok = function(nome, cond, det){ R.push({ nome:nome, ok:!!cond, det:det }); };
  const F = KR_FONTE_GLIFOS, chaves = Object.keys(F);
  ok('fonte: 26 letras + 10 dígitos + 13 símbolos, todas 7 linhas × 5 colunas, nenhuma vazia, todas distintas', chaves.length === 49 && chaves.every(function(k){ return F[k].length === 7 && F[k].every(function(l){ return l.length === 5 && /^[#.]+$/.test(l); }) && F[k].join('').indexOf('#') >= 0; }) && new Set(chaves.map(function(k){ return F[k].join(''); })).size === 49 && 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').every(function(c){ return !!F[c]; }), chaves.length);
  ok('fonte: formas conferidas (A simétrica, I com serifa, + e = com a forma esperada)', F.A[3] === '#####' && F.I[0] === '#####' && F.I[6] === '#####' && F['+'][3] === '#####' && F['+'].filter(function(l){ return l[2] === '#'; }).length === 5 && F['='][2] === '#####' && F['='][4] === '#####' && F['-'].filter(function(l){ return l.indexOf('#') >= 0; }).length === 1);
  const gen = function(sementeGlobal){ const M = fabricaMotor(sementeGlobal); return KR_criarLetras({ rngChunk:function(id, cx, cz, s){ return M.rngChunk(id, cx, cz, s); }, ruido:function(id, x, z, c, s){ return M.ruido(id, x, z, c, s); } }); };
  const G = gen(12345), G2 = gen(12345), G3 = gen(999);
  ok('chunk determinístico (mesma semente) e independente da ordem de geração', JSON.stringify(G.chunk(3, -2)) === JSON.stringify((function(){ G2.chunk(9, 9); G2.chunk(-1, 0); return G2.chunk(3, -2); })()));
  ok('semente do jogador diferente → chunk diferente; núcleo IGUAL (permanente)', JSON.stringify(G.chunk(3, -2)) !== JSON.stringify(G3.chunk(3, -2)) && JSON.stringify(G.nucleo()) === JSON.stringify(G3.nucleo()) && JSON.stringify(G.nucleo()) === JSON.stringify(G2.nucleo()));
  let tot = 0, n = 0; const cats = {}, ids = new Set(); let dentro = true, unico = true, glifosOk = true;
  const catGl = { planta:'AEIOU', numero:'0123456789', simbolo:'+-×÷=?!<>(){}', criatura:'BCDFGHJKLMNPQRSTVWXYZ', ambiente:'ABCDEFGHIJKLMNOPQRSTUVWXYZ' };
  for(let cz = -5; cz <= 5; cz++) for(let cx = -5; cx <= 5; cx++){ const c = G.chunk(cx, cz); n++; tot += c.elementos.length; c.elementos.forEach(function(e){ cats[e.tipo] = (cats[e.tipo] || 0) + 1; if(ids.has(e.id)) unico = false; ids.add(e.id); if(!(e.x >= cx * 64 && e.x < (cx + 1) * 64 && e.z >= cz * 64 && e.z < (cz + 1) * 64)) dentro = false; if(catGl[e.tipo].indexOf(e.glifo) < 0 || !F[e.glifo]) glifosOk = false; }); }
  ok('densidade média por chunk entre 6 e 11; 5 categorias presentes; ids únicos; dentro do chunk; glifos coerentes com a categoria', tot / n >= 6 && tot / n <= 11 && Object.keys(cats).length === 5 && unico && dentro && glifosOk, (tot / n).toFixed(2) + ' ' + JSON.stringify(cats));
  const N = G.nucleo(); let invade = 0; for(let cz = -2; cz <= 2; cz++) for(let cx = -2; cx <= 2; cx++) G.chunk(cx, cz).elementos.forEach(function(e){ [{ x:N.spawn.x, z:N.spawn.z, r:10 }, { x:N.portalSaida.x, z:N.portalSaida.z, r:10 }, { x:0, z:0, r:20 }].concat(N.construcoes.map(function(c){ return { x:c.x, z:c.z, r:c.raioLivre }; })).forEach(function(l){ if(Math.hypot(e.x - l.x, e.z - l.z) < l.r) invade++; }); });
  ok('elementos aleatórios nunca invadem o núcleo (spawn, portal, fonte, 5 construções)', invade === 0 && N.construcoes.length === 5 && N.fonte.pedestais.length === 26 && N.fonte.pedestais.every(function(p, i){ return p.glifo === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]; }));
  ok('relevo: plano no núcleo, contínuo e limitado a ±3', G.altura(0, 0) === 0 && G.altura(30, 20) === 0 && (function(){ let m = 0, sal = 0; for(let i = 0; i < 400; i++){ const x = 55 + i * 0.5; const h = G.altura(x, 20), h2 = G.altura(x + 0.1, 20); m = Math.max(m, Math.abs(h)); sal = Math.max(sal, Math.abs(h2 - h)); } return m <= 3 && sal < 0.35; })());
  const cr = (function(){ for(let cx = 0; cx < 8; cx++){ const e = G.chunk(cx, 0).elementos.find(function(x){ return x.tipo === 'criatura'; }); if(e) return e; } return null; })();
  ok('criatura patrulha em círculo ao redor da âncora, sem sair do raio', !!cr && (function(){ for(let t = 0; t < 200; t += 3.7){ const p = G.posicaoCriatura(cr, t); if(Math.hypot(p.x - cr.x, p.z - cr.z) > cr.patrulha.raio + 1e-6) return false; } return true; })() && G.posicaoCriatura({ x:1, z:2 }, 5).x === 1);
  // fluxo
  const mkF = function(raio, orc){ const log = { c:[], d:[] }; const F2 = KR_criarFluxoChunks({ raio:raio, orcamento:orc, orcamentoDescarte:2, tamanho:64, construir:function(cx, cz){ log.c.push(cx + ',' + cz); return { cx:cx, cz:cz }; }, descartar:function(o, cx, cz){ log.d.push(cx + ',' + cz); } }); return { F:F2, log:log }; };
  { const w = mkF(2, 1); const a = w.F.atualizar(0, 0), b = w.F.atualizar(0, 0); ok('fluxo: constrói mais próximo primeiro e respeita o orçamento por chamada', a.construidos === 1 && w.log.c[0] === '0,0' && b.construidos === 1 && w.log.c.length === 2 && !a.completo); }
  { const w = mkF(2, 4); let ult; for(let i = 0; i < 10; i++) ult = w.F.atualizar(0, 0); ok('fluxo: converge para o anel completo (13 chunks) sem repetir construção', ult.completo && w.F.ativos() === 13 && new Set(w.log.c).size === w.log.c.length); }
  { const w = mkF(2, 20); for(let i = 0; i < 3; i++) w.F.atualizar(0, 0); const antes = w.F.ativos(); w.F.atualizar(70, 0); ok('fluxo: histerese — andar 1 chunk não descarta o que ainda está no raio+1', w.log.d.length === 0 && w.F.ativos() > antes); }
  { const w = mkF(2, 20); let maxAtivos = 0; for(let passo = 0; passo < 400; passo++){ w.F.atualizar(passo * 8, passo * 3); maxAtivos = Math.max(maxAtivos, w.F.ativos()); } ok('fluxo: viagem longa não vaza — ativos limitados a ~(raio+1) e todo descarte casa com uma construção', maxAtivos <= 30 && w.log.d.every(function(k){ return w.log.c.indexOf(k) >= 0; }) && w.log.c.length - w.log.d.length === w.F.ativos(), maxAtivos); }
  { const w = mkF(1, 1); const r = w.F.carregarIniciais(0, 0), n0 = w.F.ativos(), r2 = w.F.carregarIniciais(0, 0); ok('fluxo: carregarIniciais constrói o anel todo de uma vez, é idempotente; descartarTudo zera', r.ok && r.n === 5 && n0 === 5 && r2.n === 5 && w.log.c.length === 5 && w.F.descartarTudo() === 5 && w.F.ativos() === 0 && w.log.d.length === 5); }
  return R;
}
/* KR-E7A-PURO-FIM */
// ---- Construtores THREE (testados com o Three.js 0.185 real em node; sem GL) ----
const _krLetrasCache = { geo:new Map(), matObj:null, matChao:null };
function KR_geometriaGlifo(glifo){   // 1 geometria COMPARTILHADA por glifo: blocos 1×1×1 mesclados, só faces visíveis; base em y=0, centrada em x/z
  const c = _krLetrasCache.geo.get(glifo); if(c) return c; const f = KR_FONTE_GLIFOS[glifo]; if(!f) throw new Error('[KR-E7A] glifo inexistente: ' + glifo);
  const P = [], N = [], I = [], on = function(i, j){ return j >= 0 && j < 7 && i >= 0 && i < 5 && f[j][i] === '#'; };
  const face = function(nx, ny, nz, v){ const b = P.length / 3; v.forEach(function(p){ P.push(p[0], p[1], p[2]); N.push(nx, ny, nz); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  for(let j = 0; j < 7; j++) for(let i = 0; i < 5; i++){ if(!on(i, j)) continue; const x0 = i - 2.5, x1 = x0 + 1, y1 = 7 - j, y0 = y1 - 1, z0 = -0.5, z1 = 0.5;
    if(!on(i + 1, j)) face(1, 0, 0, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); if(!on(i - 1, j)) face(-1, 0, 0, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    if(!on(i, j - 1)) face(0, 1, 0, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]); if(!on(i, j + 1)) face(0, -1, 0, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
    face(0, 0, 1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); face(0, 0, -1, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox();
  g.userData.krCompartilhado = true; g.userData.glifo = glifo; _krLetrasCache.geo.set(glifo, g); return g;
}
const KR_PALETA_LETRAS = [[0xff8fab, 0xffb3c6, 0xff5d8f, 0xffc2d1, 0xfb6f92, 0xffe5ec], [0x8ecae6, 0x219ebc, 0x90e0ef, 0x48cae4, 0x00b4d8, 0xcaf0f8], [0xffd166, 0xf9c74f, 0xf8961e, 0xffe066, 0xffb703, 0xfff3b0], [0x95d5b2, 0x74c69d, 0x52b788, 0xb7e4c7, 0x40916c, 0xd8f3dc], [0xc77dff, 0x9d4edd, 0xe0aaff, 0x7b2cbf, 0xb388eb, 0xd7b8ff]];
const KR_CAT_COR = { planta:3, numero:1, simbolo:2, criatura:0, ambiente:4 };
function KR_materiaisLetras(){
  if(!_krLetrasCache.matObj){ _krLetrasCache.matObj = new THREE.MeshLambertMaterial({ color:0xffffff }); _krLetrasCache.matObj.userData.krCompartilhado = true; _krLetrasCache.matChao = new THREE.MeshLambertMaterial({ vertexColors:true }); _krLetrasCache.matChao.userData.krCompartilhado = true; }
  return _krLetrasCache;
}
function KR_construirChunkLetras(G, cx, cz){
  const T = G.tamanhoChunk, dados = G.chunk(cx, cz), M = KR_materiaisLetras(), grupo = new THREE.Group(); grupo.name = 'krLetrasChunk_' + cx + '_' + cz; grupo.userData.krChunk = { cx:cx, cz:cz, dados:dados, criaturas:[] };
  const SEG = 16, ch = new THREE.PlaneGeometry(T, T, SEG, SEG); ch.rotateX(-Math.PI / 2); const pos = ch.attributes.position, cor = new Float32Array(pos.count * 3), cA = new THREE.Color(0xfdf6e3), cB = new THREE.Color(0xe8f1d4), tmp = new THREE.Color();
  for(let v = 0; v < pos.count; v++){ const wx = cx * T + T / 2 + pos.getX(v), wz = cz * T + T / 2 + pos.getZ(v); pos.setY(v, G.altura(wx, wz)); const q = (Math.floor(wx / 8) + Math.floor(wz / 8)) & 1; tmp.copy(q ? cA : cB); cor[v * 3] = tmp.r; cor[v * 3 + 1] = tmp.g; cor[v * 3 + 2] = tmp.b; }   // "caderno quadriculado"
  ch.setAttribute('color', new THREE.BufferAttribute(cor, 3)); ch.computeVertexNormals(); const chao = new THREE.Mesh(ch, M.matChao); chao.position.set(cx * T + T / 2, 0, cz * T + T / 2); chao.name = 'chao'; grupo.add(chao);
  const porGlifo = new Map(); dados.elementos.forEach(function(e){ const k = (e.tipo === 'criatura' ? 'c:' : 's:') + e.glifo; if(!porGlifo.has(k)) porGlifo.set(k, []); porGlifo.get(k).push(e); });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), eixoY = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  porGlifo.forEach(function(L, k){
    const din = k[0] === 'c', im = new THREE.InstancedMesh(KR_geometriaGlifo(k.slice(2)), M.matObj, L.length); im.name = 'glifo_' + k; im.frustumCulled = false; if(din) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    L.forEach(function(e, i){ q.setFromAxisAngle(eixoY, e.rot); const k2 = KR_LETRAS_PIX * e.escala; s.set(k2, k2, k2); p.set(e.x, e.y, e.z); m4.compose(p, q, s); im.setMatrixAt(i, m4); col.setHex(KR_PALETA_LETRAS[KR_CAT_COR[e.tipo]][e.cor]); im.setColorAt(i, col); });
    im.instanceMatrix.needsUpdate = true; if(im.instanceColor) im.instanceColor.needsUpdate = true; im.userData.krElementos = L; grupo.add(im); if(din) grupo.userData.krChunk.criaturas.push(im);
  });
  return grupo;
}
function KR_animarCriaturasChunk(G, grupo, t){   // só criaturas (matriz dinâmica); chamar apenas para chunks próximos
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), eixoY = new THREE.Vector3(0, 1, 0); let n = 0;
  grupo.userData.krChunk.criaturas.forEach(function(im){ im.userData.krElementos.forEach(function(e, i){ const a = G.posicaoCriatura(e, t), k2 = KR_LETRAS_PIX * e.escala, ang = e.patrulha.fase + t * e.patrulha.vel + Math.PI / 2; q.setFromAxisAngle(eixoY, -ang); s.set(k2, k2 * (1 + 0.06 * Math.sin(t * 3 + e.fase)), k2); p.set(a.x, G.altura(a.x, a.z), a.z); m4.compose(p, q, s); im.setMatrixAt(i, m4); n++; }); im.instanceMatrix.needsUpdate = true; });
  return n;
}
function KR_construirFonteAlfabeto(G){   // 26 pedestais A–Z em anel + construções-âncora do núcleo (permanentes)
  const N = G.nucleo(), M = KR_materiaisLetras(), g = new THREE.Group(); g.name = 'krLetrasNucleo'; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), eY = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const porGlifo = new Map(); N.fonte.pedestais.forEach(function(e){ porGlifo.set(e.glifo, (porGlifo.get(e.glifo) || []).concat([{ x:e.x, z:e.z, rot:e.rotY, esc:1.6, cor:0xffe45c }])); }); N.construcoes.forEach(function(c, i){ porGlifo.set(c.glifo, (porGlifo.get(c.glifo) || []).concat([{ x:c.x, z:c.z, rot:Math.atan2(-c.x, -c.z), esc:c.escala * 3, cor:[0xff8fab, 0x8ecae6, 0xc77dff, 0xffd166, 0x95d5b2][i % 5] }])); });
  porGlifo.forEach(function(L, gl){ const im = new THREE.InstancedMesh(KR_geometriaGlifo(gl), M.matObj, L.length); im.name = 'nucleo_' + gl; im.frustumCulled = false; L.forEach(function(e, i){ q.setFromAxisAngle(eY, e.rot); const k = KR_LETRAS_PIX * e.esc; s.set(k, k, k); p.set(e.x, G.altura(e.x, e.z), e.z); m4.compose(p, q, s); im.setMatrixAt(i, m4); col.setHex(e.cor); im.setColorAt(i, col); }); im.instanceMatrix.needsUpdate = true; if(im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im); });
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function krArvQualDefinir(n){ const P = KR_ARV_NIVEIS[n] || KR_ARV_NIVEIS.medio; Object.assign(KR_ARV_Q, P, { nivel:(KR_ARV_NIVEIS[n] ? n : 'medio') }); return KR_ARV_Q.nivel; }
function _krArvBase(x, z){
  let m = 1; for(let i = 0; i < KR_ARV_REGIOES.length; i++){ const R = KR_ARV_REGIOES[i]; m = Math.min(m, _krArvSm((Math.hypot(x - R.x, z - R.z) - R.r * 0.7) / (R.r * 0.5))); }
  const longe = 1 - _krArvSm((Math.hypot(x, z) - 250) / 30);
  const sx = _krArvSm((x + 100) / 10) * _krArvSm((150 - x) / 10), dd = Math.abs(z - _krArvRioZ(x)), t = _krArvSm((9.5 - dd) / 3) * sx, fr = 1 - sx * (1 - _krArvSm((dd - 9) / 10));
  let y = m * longe * fr * Math.max(0, 1.6 + 1.1 * Math.sin(x * 0.021 + 0.7) * Math.cos(z * 0.017) + 0.5 * Math.sin(x * 0.07 + z * 0.05));
  return y + (KR_ARV_ABISMO_Y - y) * t;
}
const KR_ARV_ESTRUTURAS = (function(){
  const L = [], c = KR_ARV_REGIOES[1], o = KR_ARV_REGIOES[4];
  [0.65, 1.3, 1.95, 2.6].forEach(function(h, i){ L.push({ t:'caixa', x:c.x - 17 + i * 5, z:c.z + 14, hx:2.5, hz:3, y:h, solido:true, mat:'raiz' }); });
  L.push({ t:'caixa', x:c.x + 11, z:c.z + 14, hx:11, hz:1.8, y:2.6, mat:'raiz' }, { t:'disco', x:c.x + 30, z:c.z + 14, r:6, y:2.6, mat:'copa' });
  L.push({ t:'caixa', x:c.x - 13.5, z:c.z - 22, hx:8.5, hz:1.5, y:4, solido:true, mat:'raiz' }, { t:'caixa', x:c.x + 13.5, z:c.z - 22, hx:8.5, hz:1.5, y:4, solido:true, mat:'raiz' });
  L.push({ t:'caixa', x:c.x - 14, z:c.z + 22, hx:8, hz:1.5, y:4, solido:true, mat:'raiz' }, { t:'caixa', x:c.x + 14, z:c.z + 22, hx:8, hz:1.5, y:4, solido:true, mat:'raiz' });
  L.push({ t:'caixa', x:c.x + 22, z:c.z - 12, hx:1.5, hz:9, y:4, solido:true, mat:'raiz' }, { t:'caixa', x:c.x + 22, z:c.z + 4, hx:1.5, hz:5, y:4, solido:true, mat:'raiz' }, { t:'caixa', x:c.x - 22, z:c.z, hx:1.5, hz:22, y:4, solido:true, mat:'raiz' });
  L.push({ t:'tronco', x:80, z:-90, r:5, h:60, torre:true }, { t:'tronco', x:120, z:-90, r:5, h:60, torre:true }, { t:'tronco', x:100, z:-130, r:5, h:60, torre:true }, { t:'tronco', x:65, z:-130, r:3, h:60, torre:true });
  L.push({ t:'disco', x:80, z:-90, r:11, y:10, mat:'copa' }, { t:'disco', x:120, z:-90, r:11, y:10, mat:'copa' }, { t:'disco', x:100, z:-130, r:11, y:18, mat:'copa' }, { t:'disco', x:65, z:-130, r:8, y:18, mat:'copa' });
  L.push({ t:'rampa', x0:80, z0:-45, y0:0, x1:80, z1:-80, y1:10, w:4.5, mat:'madeira' }, { t:'rampa', x0:120, z0:-99, y0:10, x1:104, z1:-121, y1:18, w:4.5, mat:'madeira' }, { t:'rampa', x0:63, z0:-123, y0:18, x1:40, z1:-95, y1:0, w:4.5, mat:'madeira' });
  L.push({ t:'caixa', x:100, z:-90, hx:10, hz:1.7, y:10, mat:'madeira' }, { t:'caixa', x:80, z:-130, hx:10, hz:1.7, y:18, mat:'madeira' });
  [-30, 95].forEach(function(bx){ L.push({ t:'caixa', x:bx, z:_krArvRioZ(bx), hx:2.2, hz:14, y:0.15, mat:'madeira' }); });
  L.push({ t:'tronco', x:o.x, z:o.z, r:14, h:90, ancestral:true });
  [0.6, 1.2, 1.8, 2.4].forEach(function(h, i){ L.push({ t:'caixa', x:0, z:-186 - i * 3.2, hx:3, hz:1.6, y:h, solido:true, mat:'raiz' }); });
  L.push({ t:'disco', x:0, z:-210, r:19, y:2.4, mat:'copa' }, { t:'disco', x:0, z:-210, r:22, y:24, mat:'copa' });
  L.push({ t:'movel', f:'disco', x:c.x + 30, z:c.z + 4, r:4.5, y:4.6, eixo:'y', amp:2, per:8, fase:0, mat:'raiz' }, { t:'disco', x:c.x + 30, z:c.z - 6, r:5.5, y:6.6, mat:'copa' });
  L.push({ t:'movel', f:'caixa', x:45, z:_krArvRioZ(45), hx:3, hz:3, y:0.1, eixo:'z', amp:7.5, per:12, fase:0, mat:'madeira' });
  KR_ARV_REGIOES.forEach(function(R){ L.push({ t:'tronco', x:R.mx, z:R.mz, r:0.9, h:5, marco:R.id, cor:R.cor }); });
  return L;
})();
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function krArvMovelPos(S, t){ const o = S.amp * Math.sin(2 * Math.PI * t / S.per + S.fase); return { x:S.x + (S.eixo === 'x' ? o : 0), z:S.z + (S.eixo === 'z' ? o : 0), y:S.y + (S.eixo === 'y' ? o : 0) }; }
const KR_ARV_ESCALAVEIS = [
  { id:'tronco-ancestral', tipo:'escalada', x:0, z:-196, base:2.4, topo:24, saida:{ x:0, z:-192 }, alcance:1.4 },
  { id:'cipo-mirante', tipo:'cipo', x:65, z:-119, base:0, topo:18, saida:{ x:65, z:-125 }, alcance:1.3 }
];
function krArvBesouroPos(t){ const c = KR_ARV_REGIOES[1]; return { x:c.x + 14 * Math.sin(t * 0.18), z:c.z - 8, dir:(Math.cos(t * 0.18) >= 0 ? 1 : -1) }; }
const KR_ARV_EXCLUSOES = (function(){ const L = []; KR_ARV_REGIOES.forEach(function(R){ L.push({ x:R.x, z:R.z, r:R.r * 0.85 }); }); [[-30, _krArvRioZ(-30), 24], [95, _krArvRioZ(95), 24], [80, -60, 24], [42, -100, 16], [45, 152, 22]].forEach(function(e){ L.push({ x:e[0], z:e[1], r:e[2] }); }); return L; })();
function krArvArvoresCelula(cx, cz){
  const rnd = _krArvRng(Math.imul(cx + 97, 73856093) ^ Math.imul(cz + 131, 19349663)), n = 1 + Math.floor(rnd() * 3), L = [];
  for(let i = 0; i < n; i++){
    const x = (cx + 0.1 + rnd() * 0.8) * KR_ARV_CEL, z = (cz + 0.1 + rnd() * 0.8) * KR_ARV_CEL, r = 2.5 + rnd() * 3, h = 26 + rnd() * 26, cr = 10 + rnd() * 8, cor = rnd(), tom = rnd();
    let ok = Math.hypot(x, z) < 285 && Math.abs(z - _krArvRioZ(x)) > 16 || (Math.hypot(x, z) < 285 && (x < -115 || x > 160));
    for(let k = 0; ok && k < KR_ARV_EXCLUSOES.length; k++){ const E = KR_ARV_EXCLUSOES[k]; if(Math.hypot(x - E.x, z - E.z) < E.r + r) ok = false; }
    if(ok) L.push({ x:x, z:z, r:r, h:h, cr:cr, cor:cor, tom:tom });
  }
  return L;
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function krArvNarrVazio(){ return { v:1, abertura:false, falou:false, plantados:{}, trilha:0, cinzas:false, habitat:false, fim:false }; }
function krArvNarrSanear(o){
  const e = krArvNarrVazio(); if(!o || typeof o !== 'object') return e;
  e.abertura = o.abertura === true; e.falou = o.falou === true; e.cinzas = o.cinzas === true; e.habitat = o.habitat === true; e.fim = o.fim === true;
  const t = +o.trilha; e.trilha = (isFinite(t) && t >= 0) ? Math.min(KR_ARV_NARR.trilha.length, Math.floor(t)) : 0;
  if(o.plantados && typeof o.plantados === 'object') KR_ARV_NARR.canteiros.forEach(function(c){ if(o.plantados[c.id] === c.certa) e.plantados[c.id] = c.certa; });
  return e;
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function krArvNarrProgresso(n){
  const pl = Object.keys(n.plantados).length, plOk = pl >= KR_ARV_NARR.canteiros.length, trOk = n.trilha >= KR_ARV_NARR.trilha.length;
  return { plantar:pl, plantarTotal:KR_ARV_NARR.canteiros.length, plantarOk:plOk, trilha:n.trilha, trilhaTotal:KR_ARV_NARR.trilha.length, trilhaOk:trOk, cinzas:!!n.cinzas, habitat:!!n.habitat, tudo:(plOk && trOk && !!n.cinzas && !!n.habitat) };
}
function krArvNarrObjetivo(n){
  const p = krArvNarrProgresso(n);
  if(!n.falou) return '🎯 Fale com Dona Jatobá, na Clareira Ancestral';
  if(!p.plantarOk) return '🎯 Plante as 3 sementes nos canteiros da Clareira (' + p.plantar + '/' + p.plantarTotal + ')';
  if(!p.trilhaOk) return '🎯 Abra a trilha nas Raízes Fechadas (' + p.trilha + '/' + p.trilhaTotal + ')';
  if(!p.cinzas) return '🎯 Converse com Cinza nas Copas e Pontes';
  if(!p.habitat) return '🎯 Converse com Musgo no Rio Seco';
  if(!n.fim) return '🎯 Volte e fale com Dona Jatobá';
  return '🎯 Siga até o Coração da Árvore';
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function krArvGuardVazio(){ return { v:1, rodada:0, causa:false, cadeia:0, livre:false, coletado:false }; }
function krArvGuardSanear(o){
  const e = krArvGuardVazio(); if(!o || typeof o !== 'object') return e;
  const r = +o.rodada, c = +o.cadeia;
  e.rodada = (isFinite(r) && r >= 0) ? Math.min(KR_ARV_GUARD.rodadas.length, Math.floor(r)) : 0;
  e.cadeia = (isFinite(c) && c >= 0) ? Math.min(KR_ARV_GUARD.cadeia.length, Math.floor(c)) : 0;
  e.causa = o.causa === true; e.livre = o.livre === true; e.coletado = o.coletado === true;
  if(e.livre){ e.rodada = KR_ARV_GUARD.rodadas.length; e.causa = true; e.cadeia = KR_ARV_GUARD.cadeia.length; }
  if(e.cadeia > 0 && !e.causa){ e.cadeia = 0; }
  if(e.causa && e.rodada < KR_ARV_GUARD.rodadas.length){ e.causa = false; e.cadeia = 0; }
  if(e.coletado && !e.livre) e.coletado = false;
  return e;
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const OC_ILHAS = true;
const OC_ILHAS_N = 4, OC_ILHA_FUND_U = 1.55;
function _ocSS(a){ a = a < 0 ? 0 : (a > 1 ? 1 : a); return a * a * (3 - 2 * a); }
function _ocIlhaRt(I, th){ return I.R * (1 + 0.16 * Math.sin(3 * th + I.f1) + 0.09 * Math.sin(5 * th + I.f2)); }
function _ocIlhaAltura(I, x, z){   // u acima de y=0 (já com NIVEL_OCEANO); -Infinity fora da ilha
  const dx = x - I.x, dz = z - I.z, d2 = dx * dx + dz * dz; if(d2 > I.rMax2) return -Infinity;
  const u = Math.sqrt(d2) / _ocIlhaRt(I, Math.atan2(dz, dx)); if(u >= OC_ILHA_FUND_U) return -Infinity;
  let h;
  if(u <= 0.4) h = I.H; else if(u <= 1) h = I.H * _ocSS((1 - u) / 0.6); else h = -12 * Math.pow((u - 1) / (OC_ILHA_FUND_U - 1), 1.5);
  if(u < 1) h += 0.35 * Math.sin(x * 0.3 + I.f1) * Math.cos(z * 0.27 + I.f2) * _ocSS((1 - u) / 0.4);   // relevo suave no topo (zero na praia)
  return NIVEL_OCEANO + h;
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function partesEstruturaOC(tipo, raio, seed){
  const h = function(a, b){ return _ocHash2(seed >>> 0, a, b); }, P = [], C = OC_EST_COR, R = raio || 8;
  const TAU = 6.2831853;
  if(tipo === 'templo'){
    P.push(_pc('caixa', 0, 0, 0, R * 1.5, 0.9, R * 1.5, C.pedra, { ancora: true }));
    for(let i = 0; i < 8; i++){ const a = i / 8 * TAU, q = h(i, 1), alt = q < 0.3 ? 2 + q * 8 : 5.5; P.push(_pc('cil', Math.cos(a) * R * 0.5, 0.9, Math.sin(a) * R * 0.5, 1.1, alt, 1.1, C.pedra)); if(q >= 0.3 && h(i, 2) < 0.7) P.push(_pc('caixa', Math.cos(a) * R * 0.5, 0.9 + alt, Math.sin(a) * R * 0.5, 1.7, 0.45, 1.7, C.pedraEsc, { yaw: a })); }
    P.push(_pc('caixa', 0, 0.9, 0, R * 0.35, 1.2, R * 0.35, C.pedraEsc));
  } else if(tipo === 'torre'){
    P.push(_pc('cil', 0, 0, 0, R * 0.55, 9 + h(1, 1) * 4, R * 0.55, C.pedra, { ancora: true })); P.push(_pc('cil', 0, 0, 0, R * 0.8, 1.6, R * 0.8, C.pedraEsc, { ancora: true }));
    P.push(_pc('cone', 0.3, 9 + h(1, 1) * 4 - 0.2, 0, R * 0.7, 2.2, R * 0.7, C.pedraEsc, { roll: 0.25 }));
  } else if(tipo === 'portao'){
    const alt = 6 + h(2, 1) * 2, w = R * 0.6;
    P.push(_pc('caixa', -w, 0, 0, 1.3, alt, 1.3, C.pedra, { ancora: true })); P.push(_pc('caixa', w, 0, 0, 1.3, alt - h(2, 2) * 2.5, 1.3, C.pedra, { ancora: true })); P.push(_pc('caixa', 0, alt - 0.3, 0, w * 2 + 1.6, 0.8, 1.5, C.pedraEsc, { roll: 0.06 }));
    P.push(_pc('caixa', 0, 0, 0, w * 2 + 3, 0.5, 3, C.pedraEsc, { ancora: true }));
  } else if(tipo === 'estatua'){
    P.push(_pc('caixa', 0, 0, 0, 2.2, 1.2, 2.2, C.pedraEsc, { ancora: true })); P.push(_pc('cil', 0, 1.2, 0, 1.1, 2.6, 1.1, C.pedra)); P.push(_pc('esf', 0, 4.3, 0, 1, 1, 1, C.pedra)); P.push(_pc('caixa', 0, 3.2, 0, 2.2, 0.35, 0.5, C.pedra, { yaw: h(3, 1) * TAU }));
  } else if(tipo === 'cidade_abandonada'){
    const n = 11 + Math.floor(h(4, 1) * 4);
    for(let i = 0; i < n; i++){ const a = h(i, 5) * TAU, d = Math.sqrt(h(i, 6)) * R * 0.85, w = 3 + h(i, 7) * 4, alt = 2 + h(i, 8) * 6; P.push(_pc('caixa', Math.cos(a) * d, 0, Math.sin(a) * d, w, alt, w * (0.8 + h(i, 9) * 0.5), h(i, 10) < 0.5 ? C.pedra : C.pedraEsc, { ancora: true, yaw: h(i, 11) * TAU, roll: (h(i, 12) - 0.5) * 0.12 })); }
    for(let i = 0; i < 4; i++){ const a = h(i, 13) * TAU, d = h(i, 14) * R * 0.7; P.push(_pc('cil', Math.cos(a) * d, 0, Math.sin(a) * d, 0.9, 3 + h(i, 15) * 3, 0.9, C.pedra, { ancora: true })); }
  } else if(tipo === 'navio' || tipo === 'navio_enterrado'){
    const ent = tipo === 'navio_enterrado', ps = ent ? 0.38 : 0.04, rl = ent ? 0.12 : 0.3;
    P.push(_pc('caixa', 0, 0.6, 0, 4.6, 2.4, 17, C.madeira, { pitch: ps, roll: rl })); P.push(_pc('cone', 0, 0.6, 9.6, 3.2, 3.2, 3.2, C.madeira, { pitch: ps + 1.5708, roll: rl }));
    P.push(_pc('caixa', 0, 3.0, -3.2, 3.6, 1.8, 5, C.madeiraEsc, { pitch: ps, roll: rl })); P.push(_pc('cil', 0, 3.0, 2.2, 0.35, 9, 0.35, C.madeiraEsc, { pitch: ps, roll: rl })); P.push(_pc('cil', 0.4, 3.0, -1.2, 0.3, 4.5, 0.3, C.madeiraEsc, { pitch: ps + 0.5, roll: rl + 0.9 }));
    P.push(_pc('caixa', 0, 3.0, 5.2, 2.6, 0.5, 2.0, C.metal, { pitch: ps, roll: rl }));
  } else if(tipo === 'navio_naufrago'){
    // `S` = peca presa ao casco (gira a posicao pela adernagem/caturro); `_pc` direto = objeto solto na areia.
    const hl = 0.3, tr = -0.05, ch = Math.cos(hl), sh = Math.sin(hl), ct = Math.cos(tr), st = Math.sin(tr);
    const S = function(k, x, y, z, sx, sy, sz, cor, o){
      o = o || {}; const x1 = x * ch - y * sh, y1 = x * sh + y * ch, y2 = y1 * ct - z * st, z2 = y1 * st + z * ct, alongZ = Math.abs(o.pitch || 0) > 1;
      P.push(_pc(k, x1, y2, z2, sx, sy, sz, cor, { yaw: o.yaw || 0, pitch: (o.pitch || 0) + tr, roll: (o.roll || 0) + (alongZ ? 0 : hl), ancora: !!o.ancora }));
    };
    S('caixa', 0, 0, 0, 1.4, 1.6, 29, C.madeiraEsc, { ancora: true });                      // quilha
    S('caixa', 0, 0.9, -0.5, 6.4, 2.2, 26.5, C.madeira, { ancora: true });                  // casco inferior
    S('caixa', 0, 3.0, -0.8, 8.8, 2.2, 25, C.madeira, { ancora: true });                    // casco medio
    S('caixa', 4.2, 5.2, -1.4, 0.7, 2.5, 22, C.madeira);                                    // murada de boreste
    S('caixa', -4.2, 5.2, -7.2, 0.7, 2.2, 10, C.madeiraEsc);                                // murada de bombordo (so a popa)
    S('caixa', 0, 5.2, -13.2, 8.6, 2.6, 0.9, C.madeiraEsc);                                 // espelho de popa
    S('cone', 0, 3.0, 12.2, 5.4, 4.6, 5.4, C.madeira, { pitch: 1.5708 });                   // proa quebrada
    S('caixa', 0, 5.2, -9.6, 7.8, 3.0, 6, C.madeiraEsc);                                    // castelo de popa
    S('caixa', 0, 5.1, 2.5, 7.8, 0.3, 14, C.madeiraEsc);                                    // conves
    S('caixa', 0, 0.3, -14.4, 0.7, 4.4, 2.4, C.madeiraEsc, { ancora: true });               // leme
    [-1.5, 1.4, 4.3, 7.2, 10.1].forEach(function(z){ S('caixa', -4.2, 5.2, z, 0.4, 3.0, 0.4, C.madeiraEsc, { roll: 0.18 }); });   // costelas expostas
    S('cil', 0, 5.2, 3.2, 1.0, 11.5, 1.0, C.madeiraEsc, { roll: -0.07 });                  // mastro grande (partido)
    S('cil', 0, 5.2, 9.2, 0.8, 5.0, 0.8, C.madeiraEsc, { roll: 0.09 });                     // toco do mastro de proa
    S('cil', 0, 8.2, -8.8, 0.7, 10.0, 0.7, C.madeiraEsc, { roll: 0.32, pitch: 0.12 });      // mastro de popa inclinado
    S('cil', 4.3, 5.4, 0.5, 0.85, 15, 0.85, C.madeiraEsc, { roll: -2.3 });                  // mastro caido rumo ao fundo
    S('caixa', 0, 12.4, 3.2, 8.4, 0.35, 0.35, C.madeiraEsc, { roll: 0.12 });                // verga alta
    S('caixa', 0, 7.2, 3.35, 7.2, 5.0, 0.12, C.vela, { roll: 0.06, pitch: 0.05 });          // vela rasgada
    S('caixa', 0, 6.4, 9.35, 5.0, 3.0, 0.12, C.vela, { roll: -0.1, yaw: 0.15 });            // vela do toco
    S('caixa', 1.5, 5.4, -2.5, 5.5, 0.15, 5.0, C.vela, { roll: 0.2 });                      // vela caida no conves
    S('cil', 3.6, 5.8, -2, 0.9, 2.6, 0.9, C.metal, { roll: -1.5708 }); S('cil', 3.6, 5.8, 4, 0.9, 2.6, 0.9, C.metal, { roll: -1.5708 });      // canhoes de boreste
    S('cil', -3.6, 5.8, 0, 0.9, 2.6, 0.9, C.metal, { roll: 1.5708 }); S('cil', -3.6, 5.8, 6, 0.9, 2.6, 0.9, C.metal, { roll: 1.5708 });      // canhoes de bombordo
    S('esf', 2.4, 5.6, 6.2, 0.7, 0.7, 0.7, C.pedraEsc); S('esf', 1.6, 5.6, 6.9, 0.7, 0.7, 0.7, C.pedraEsc); S('esf', 2.9, 5.6, 7.3, 0.7, 0.7, 0.7, C.pedraEsc);   // balas
    S('cone', 4.2, 7.6, 3.0, 0.6, 1.3, 0.6, C.coralA); S('cone', 4.2, 7.6, -5.0, 0.7, 1.5, 0.7, C.coralC); S('esf', 4.2, 7.4, 8.0, 1.0, 0.7, 1.0, C.coralB);   // corais na murada
    P.push(_pc('cil', 8.2, 0, 4.0, 1.5, 1.7, 1.5, C.madeira, { ancora: true })); P.push(_pc('cil', 9.4, 0, 6.2, 1.5, 1.7, 1.5, C.madeiraEsc, { ancora: true, roll: 1.4 })); P.push(_pc('cil', 7.4, 0, -4.5, 1.4, 1.6, 1.4, C.madeira, { ancora: true }));   // barris
    P.push(_pc('caixa', 8.0, 0, -1.0, 1.6, 1.4, 1.6, C.madeiraEsc, { ancora: true, yaw: 0.5 })); P.push(_pc('caixa', 6.8, 0, 8.4, 1.5, 1.2, 1.5, C.madeira, { ancora: true, yaw: 1.1 }));   // caixotes
    P.push(_pc('cil', -7.5, 0, 14.5, 0.38, 3.4, 0.38, C.metal, { ancora: true, roll: 0.3 })); P.push(_pc('caixa', -8.4, 3.1, 14.5, 2.6, 0.32, 0.32, C.metal, { roll: 0.3 }));   // ancora: haste + travessa
    P.push(_pc('cone', -8.3, 0, 14.5, 0.9, 1.4, 0.9, C.metal, { ancora: true, roll: 1.0 })); P.push(_pc('cone', -6.7, 0, 14.5, 0.9, 1.4, 0.9, C.metal, { ancora: true, roll: -1.0 }));   // ancora: unhas
    P.push(_pc('cone', 6.0, 0, 9.5, 0.9, 2.0, 0.9, C.coralA, { ancora: true })); P.push(_pc('cone', -6.8, 0, -3.8, 1.0, 1.8, 1.0, C.coralC, { ancora: true }));   // corais na areia
    P.push(_pc('esf', -6.2, 0.4, 5.8, 1.6, 1.0, 1.6, C.coralB)); P.push(_pc('esf', 7.4, 0.5, -9.6, 1.4, 0.9, 1.4, C.coralA));
    P.push(_pc('caixa', -9.5, 0.1, -9.0, 0.5, 0.3, 5.0, C.madeiraEsc, { ancora: true, yaw: 0.6 })); P.push(_pc('caixa', 9.0, 0.1, -12, 0.5, 0.3, 4.2, C.madeira, { ancora: true, yaw: -0.4 })); P.push(_pc('caixa', -8.8, 0.1, 6.5, 0.5, 0.3, 3.6, C.madeiraEsc, { ancora: true, yaw: 1.2 }));   // tabuas soltas
  } else if(tipo === 'caverna_aberta'){
    P.push(_pc('esf', -R * 0.42, 3.2, 0, R * 0.5, 7.5, R * 0.55, C.rocha)); P.push(_pc('esf', R * 0.42, 3.2, 0, R * 0.5, 7.5, R * 0.55, C.rocha)); P.push(_pc('esf', 0, 7.2, 0, R * 1.15, 3.8, R * 0.6, C.rocha)); P.push(_pc('esf', 0, 2.0, -R * 0.3, R * 0.9, 3.5, R * 0.3, C.pedraEsc));   // fundo escuro dentro do arco
  } else if(tipo === 'ponte_natural'){
    const w = R * 0.55, alt = 8 + h(5, 1) * 3;
    P.push(_pc('caixa', -w, 0, 0, 4.5, alt, 5, C.rocha, { ancora: true })); P.push(_pc('caixa', w, 0, 0, 4.5, alt, 5, C.rocha, { ancora: true })); P.push(_pc('caixa', 0, alt - 1.4, 0, w * 2 + 4.5, 2.2, 4.4, C.rocha, { roll: 0.04 })); P.push(_pc('esf', 0, alt + 0.3, 0, w * 1.2, 2.4, 3.8, C.pedraEsc));
  } else if(tipo === 'tunel'){
    for(let i = 0; i < 5; i++){ const z = (i - 2) * R * 0.38; P.push(_pc('caixa', -3.4, 0, z, 2, 5.5, 3, C.rocha, { ancora: true })); P.push(_pc('caixa', 3.4, 0, z, 2, 5.5, 3, C.rocha, { ancora: true })); P.push(_pc('caixa', 0, 5.0, z, 8.6, 1.8, 3.2, C.pedraEsc)); }
  } else if(tipo === 'parede'){
    P.push(_pc('caixa', 0, 0, 0, R * 1.9, 9 + h(6, 1) * 3, 3.4, C.rocha, { ancora: true }));
    for(let i = 0; i < 5; i++) P.push(_pc('esf', (h(i, 20) - 0.5) * R * 1.7, 3 + h(i, 21) * 6, (h(i, 22) - 0.5) * 3, 3.4 + h(i, 23) * 2, 3 + h(i, 24) * 2, 3, C.pedraEsc));
  } else if(tipo === 'chamine_termal'){
    P.push(_pc('cone', 0, 0, 0, 3.4, 6.5, 3.4, C.pedraEsc, { ancora: true })); P.push(_pc('cil', 0, 6.3, 0, 1.0, 0.5, 1.0, C.brasa)); P.push(_pc('esf', 0, 7.0, 0, 1.2, 1.2, 1.2, C.brasa));
  } else if(tipo === 'fenda'){
    P.push(_pc('caixa', -2.6, 0, 0, 2.2, 1.2, R * 1.6, C.pedraEsc, { ancora: true })); P.push(_pc('caixa', 2.6, 0, 0, 2.2, 1.2, R * 1.6, C.pedraEsc, { ancora: true })); P.push(_pc('caixa', 0, -0.4, 0, 3, 0.3, R * 1.5, C.brasa));
  } else if(tipo === 'aglomerado_cristal'){
    const n = 9;
    for(let i = 0; i < n; i++){ const a = h(i, 30) * TAU, d = Math.sqrt(h(i, 31)) * R * 0.6, alt = 2 + h(i, 32) * 4.5; P.push(_pc('cone', Math.cos(a) * d, 0, Math.sin(a) * d, 0.9 + h(i, 33) * 0.8, alt, 0.9 + h(i, 33) * 0.8, h(i, 34) < 0.6 ? C.cristalAzul : C.cristalVerde, { ancora: true, pitch: (h(i, 35) - 0.5) * 0.7, roll: (h(i, 36) - 0.5) * 0.7 })); }
  } else if(tipo === 'topo_de_ilha'){
    P.push(_pc('esf', 0, 0.5, 0, R * 1.5, 7, R * 1.5, C.rocha)); P.push(_pc('esf', 0, 3.5, 0, R * 0.9, 3.2, R * 0.9, C.areia));
    for(let i = 0; i < 4; i++){ const a = h(i, 40) * TAU, d = R * (0.2 + h(i, 41) * 0.5); P.push(_pc('cone', Math.cos(a) * d, 4.5, Math.sin(a) * d, 1.6, 2.5 + h(i, 42) * 2, 1.6, C.musgo)); }
  } else { P.push(_pc('esf', 0, 1.5, 0, R * 0.5, 3, R * 0.5, C.rocha)); }   // tipo desconhecido: pedra genérica (nunca vazio)
  return P.slice(0, OC_EST_MAX_PECAS);
}
function _ocMul3(A, B){ const r = []; for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) r.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return r; }   // linha-major
function _ocRy(a){ const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function _ocRx(a){ const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function _ocRz(a){ const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
// PURO: matriz 4×4 (coluna-major, 16 números em `out[o..]`) de uma peça de uma estrutura (posição/rotação do mundo = e.x, e.y, e.z, e.rot)
function matrizPecaEstruturaOC(e, p, out, o){
  const Rs = _ocRy(e.rot || 0), Rl = _ocMul3(_ocMul3(_ocRy(p.yaw), _ocRx(p.pitch)), _ocRz(p.roll)), M = _ocMul3(Rs, Rl);
  const sy = p.sy + (p.ancora ? OC_EST_ENTERRA : 0), by = p.ancora ? p.y - OC_EST_ENTERRA : p.y, sc = [p.sx, sy, p.sz];
  const lx = p.x, ly = by, lz = p.z;   // local (já com a base afundada)
  const wx = e.x + Rs[0] * lx + Rs[1] * ly + Rs[2] * lz, wy = e.y + Rs[3] * lx + Rs[4] * ly + Rs[5] * lz, wz = e.z + Rs[6] * lx + Rs[7] * ly + Rs[8] * lz;
  for(let col = 0; col < 3; col++) for(let row = 0; row < 3; row++) out[o + col * 4 + row] = M[row * 3 + col] * sc[col];
  out[o + 3] = 0; out[o + 7] = 0; out[o + 11] = 0; out[o + 12] = wx; out[o + 13] = wy; out[o + 14] = wz; out[o + 15] = 1;
}
function _ocGeoPrimitiva(k){
  let g;
  if(k === 'caixa'){ g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); }
  else if(k === 'cil'){ g = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1); g.translate(0, 0.5, 0); }
  else if(k === 'cone'){ g = new THREE.ConeGeometry(0.5, 1, 8, 1); g.translate(0, 0.5, 0); }
  else { g = new THREE.SphereGeometry(0.5, 10, 7); }
  return g;
}
const OC_EST_PRIMITIVAS = Object.freeze(['caixa', 'cil', 'cone', 'esf']);
function criarEstruturasOceanoOC(s){
  const L = s.layout, pecas = {}, tot = { total: 0 }; OC_EST_PRIMITIVAS.forEach(function(k){ pecas[k] = []; });
  (L.estruturas || []).forEach(function(e, i){
    const seed = ((L.seed >>> 0) ^ Math.imul(i + 7, 2246822519)) >>> 0;
    partesEstruturaOC(e.tipo, e.raio, seed).forEach(function(p){ pecas[p.k].push({ e: e, p: p }); tot.total++; });
  });
  const E = { malhas: {}, total: tot.total, grupo: new THREE.Group() }; E.grupo.name = 'estruturasOceanoOC';
  OC_EST_PRIMITIVAS.forEach(function(k){
    const lst = pecas[k]; if(!lst.length) return;
    const m = new THREE.InstancedMesh(_ocGeoPrimitiva(k), new THREE.MeshLambertMaterial({ color: 0xffffff }), lst.length);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(lst.length * 3), 3);
    const arr = m.instanceMatrix.array, col = m.instanceColor.array;
    lst.forEach(function(it, q){
      matrizPecaEstruturaOC(it.e, it.p, arr, q * 16);
      const br = 0.88 + 0.24 * _ocHash2(((L.seed >>> 0) ^ 0x51ed) >>> 0, q, k.length), c = it.p.cor;
      col[q * 3] = Math.min(1, ((c >> 16) & 255) / 255 * br); col[q * 3 + 1] = Math.min(1, ((c >> 8) & 255) / 255 * br); col[q * 3 + 2] = Math.min(1, (c & 255) / 255 * br);
    });
    m.count = lst.length; m.frustumCulled = false; m.name = 'estruturas_' + k; E.grupo.add(m); E.malhas[k] = m;
  });
  s.casca.add(E.grupo); return E;
}
function atualizarEstruturasOceanoOC(s){   // estático: cria na 1ª chamada; depois não faz nada (custo 0 por quadro)
  if(!s || !s.layout || !s.casca || s.estruturas) return false;
  s.estruturas = criarEstruturasOceanoOC(s); return true;
}
// ===== fim [OC4d] =====
// Cada peça visual da OC4d (mesma matriz `matrizPecaEstruturaOC`) vira um COLISOR PURO (sem THREE): caixa orientada, cilindro, cone (cilindro afunilado) ou elipsoide.
// O avatar é uma esfera de raio `OC_RAIO_NADO`. O movimento é varrido em sub-passos ≤ 0,25 u (peças finas de 0,3–0,5 u não são atravessadas) e a esfera é empurrada
// para fora de cada peça; depois re-aplica fundo/teto/limite do mundo. A velocidade perde só a componente contra a superfície (o resto desliza).
// Dois níveis de descarte rápido (esfera da estrutura → esfera da peça). Colisor = visual (mesma matriz), então "o que se vê é o que se toca".
// SEM colisão com a flora (OC3b-3b, pendente: algas/corais são macios; avatar atravessa). Cavernas/túneis/pontes colidem peça a peça (os vãos entre peças ficam livres).
const OC_COL_PASSO_MAX = 0.25, OC_COL_ITER = 3, OC_COL_FOLGA = 0.02, OC_COL_TOL = 0.05;   // TOL = sobreposição tolerada ao validar uma posição
function construirColisoresOceanoOC(L){
  const out = { estruturas: [], total: 0 }; if(!L || !L.estruturas) return out;
  const m = new Array(16).fill(0);
  L.estruturas.forEach(function(e, i){
    const seed = ((L.seed >>> 0) ^ Math.imul(i + 7, 2246822519)) >>> 0, pcs = [];
    partesEstruturaOC(e.tipo, e.raio, seed).forEach(function(p){
      matrizPecaEstruturaOC(e, p, m, 0);
      const sx = Math.hypot(m[0], m[1], m[2]), sy = Math.hypot(m[4], m[5], m[6]), sz = Math.hypot(m[8], m[9], m[10]);
      if(!(sx > 1e-6 && sy > 1e-6 && sz > 1e-6) || !isFinite(m[12] + m[13] + m[14])) return;
      const a = [m[0] / sx, m[1] / sx, m[2] / sx, m[4] / sy, m[5] / sy, m[6] / sy, m[8] / sz, m[9] / sz, m[10] / sz], esf = p.k === 'esf';
      const c = { k: p.k, ox: m[12], oy: m[13], oz: m[14], a: a, sx: sx, sy: sy, sz: sz };
      if(esf){ c.cx = c.ox; c.cy = c.oy; c.cz = c.oz; c.rad = 0.5 * Math.max(sx, sy, sz); }
      else { c.cx = c.ox + a[3] * sy * 0.5; c.cy = c.oy + a[4] * sy * 0.5; c.cz = c.oz + a[5] * sy * 0.5; c.rad = 0.5 * Math.hypot(sx, sy, sz); }
      pcs.push(c);
    });
    if(!pcs.length) return;
    let rad = 0; pcs.forEach(function(c){ rad = Math.max(rad, Math.hypot(c.cx - e.x, c.cy - e.y, c.cz - e.z) + c.rad); });
    out.estruturas.push({ cx: e.x, cy: e.y, cz: e.z, rad: rad, pecas: pcs }); out.total += pcs.length;
  });
  return out;
}
// PURO: esfera (px,py,pz,r) contra UMA peça. → null (sem contato) ou { x, y, z } = vetor de saída no mundo (já inclui a folga).
function empurrarEsferaPecaOC(c, px, py, pz, r){
  const dx = px - c.ox, dy = py - c.oy, dz = pz - c.oz, a = c.a;
  const ux = dx * a[0] + dy * a[1] + dz * a[2], uy = dx * a[3] + dy * a[4] + dz * a[5], uz = dx * a[6] + dy * a[7] + dz * a[8];
  let nx = 0, ny = 0, nz = 0, pen = 0;
  if(c.k === 'caixa'){
    const hx = c.sx / 2, hz = c.sz / 2, H = c.sy;
    const ex = ux - Math.max(-hx, Math.min(hx, ux)), ey = uy - Math.max(0, Math.min(H, uy)), ez = uz - Math.max(-hz, Math.min(hz, uz)), d2 = ex * ex + ey * ey + ez * ez;
    if(d2 >= r * r) return null;
    if(d2 > 1e-12){ const d = Math.sqrt(d2); nx = ex / d; ny = ey / d; nz = ez / d; pen = r - d; }
    else {   // centro dentro: sai pela face mais próxima
      const fx = hx - Math.abs(ux), fy = Math.min(uy, H - uy), fz = hz - Math.abs(uz);
      if(fx <= fy && fx <= fz){ nx = ux < 0 ? -1 : 1; pen = fx + r; } else if(fy <= fz){ ny = uy < H * 0.5 ? -1 : 1; pen = fy + r; } else { nz = uz < 0 ? -1 : 1; pen = fz + r; }
    }
  } else if(c.k === 'cil' || c.k === 'cone'){
    const rho0 = (c.sx + c.sz) / 4, H = c.sy, qy = Math.max(0, Math.min(H, uy)), rho = c.k === 'cone' ? rho0 * (1 - qy / H) : rho0;
    const rd = Math.hypot(ux, uz), rx = rd > 1e-9 ? ux / rd : 1, rz = rd > 1e-9 ? uz / rd : 0, qr = Math.min(rd, rho);
    const ex = ux - rx * qr, ey = uy - qy, ez = uz - rz * qr, d2 = ex * ex + ey * ey + ez * ez;
    if(d2 >= r * r) return null;
    if(d2 > 1e-12){ const d = Math.sqrt(d2); nx = ex / d; ny = ey / d; nz = ez / d; pen = r - d; }
    else {
      const fr = rho - rd, fy = Math.min(uy, H - uy);
      if(fr <= fy){ nx = rx; nz = rz; pen = fr + r; } else { ny = uy < H * 0.5 ? -1 : 1; pen = fy + r; }
    }
  } else {   // elipsoide centrado na origem da peça; distância de 1ª ordem (f - 1) / |∇f|
    const A = c.sx / 2, B = c.sy / 2, C = c.sz / 2, wx = ux / A, wy = uy / B, wz = uz / C, d = Math.hypot(wx, wy, wz);
    if(d < 1e-9){ ny = 1; pen = r + Math.min(A, B, C); }
    else {
      const gx = ux / (A * A) / d, gy = uy / (B * B) / d, gz = uz / (C * C) / d, g = Math.hypot(gx, gy, gz), dist = (d - 1) / g;
      if(dist >= r) return null;
      nx = gx / g; ny = gy / g; nz = gz / g; pen = r - dist;
    }
  }
  pen += OC_COL_FOLGA;
  return { x: pen * (nx * a[0] + ny * a[3] + nz * a[6]), y: pen * (nx * a[1] + ny * a[4] + nz * a[7]), z: pen * (nx * a[2] + ny * a[5] + nz * a[8]) };
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const OC_FLORA_COLISAO = true, OC_FLORA_COL_FOLGA_GRUPO = 2.5;
const OC_FLORA_ARQ_SOLIDOS = Object.freeze({ ramo: true, domo: true, leque: true, cristal: true });
function floraSolidaOC(especie){ const tp = OC_FLORA_TIPOS[especie]; return !!(tp && OC_FLORA_ARQ_SOLIDOS[tp[0]] && especie !== 'anemona'); }
// PURA: instância da flora ({t,x,y,z,rot,h,w}) → peça colisora (formato da OC3b-3a) ou null (macia)
function pecaFloraOC(i){
  if(!i || !floraSolidaOC(i.t)) return null;
  const ar = OC_FLORA_TIPOS[i.t][0], c = Math.cos(i.rot), sn = Math.sin(i.rot), w = i.w, h = i.h;
  if(!(w > 1e-6 && h > 1e-6) || !isFinite(i.x + i.y + i.z)) return null;
  const p = { k: 'esf', ox: i.x, oy: i.y, oz: i.z, a: [c, 0, -sn, 0, 1, 0, sn, 0, c], sx: w, sy: h, sz: w };
  if(ar === 'ramo'){ p.k = 'cone'; p.sx = p.sz = 0.8 * w; }
  else if(ar === 'leque'){ p.k = 'cil'; p.sx = p.sz = 0.8 * w; }
  else if(ar === 'cristal'){ p.oy = i.y + 0.5 * h; p.sx = p.sz = 0.8 * w; p.sy = 0.9 * h; }
  // domo: elipsoide (0,5w × 0,5h × 0,5w) centrado na base (metade enterrada)
  if(p.k === 'esf'){ p.cx = p.ox; p.cy = p.oy; p.cz = p.oz; p.rad = 0.5 * Math.max(p.sx, p.sy, p.sz); }
  else { p.cx = p.ox; p.cy = p.oy + 0.5 * p.sy; p.cz = p.oz; p.rad = 0.5 * Math.hypot(p.sx, p.sy, p.sz); }
  return p;
}
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const OC_CORRENTE_VEL = Object.freeze([0, 0.8, 2.0, 3.6]), OC_CORRENTE_MAX = 3.8, OC_CORRENTE_MEIA_ALTURA = 14, OC_CORRENTE_VERT_FATOR = 0.8;
function _ocSuave(t){ t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
function correnteDoVolumeOC(L, k, x, y, z, t){
  const dx = x - k.x, dz = z - k.z, r = Math.hypot(dx, dz), R = k.raio, dy = Math.abs(y - k.y), H = OC_CORRENTE_MEIA_ALTURA;
  if(!(r < R) || !(dy < H)) return { x: 0, y: 0, z: 0 };
  const idn = parseInt(String(k.id).slice(1), 10) || 0, sd = L.seed >>> 0, fase = _ocHash2(sd, idn, 93) * 6.2831853;
  const F = (OC_CORRENTE_VEL[Math.max(0, Math.min(3, k.forca | 0))] || 0) * _ocSuave((1 - r / R) / 0.35) * _ocSuave((1 - dy / H) / 0.35) * (1 + 0.12 * Math.sin(0.7 * (+t || 0) + fase)) * (k.mult === undefined ? 1 : k.mult);   // [OC9b-2c] k.mult: só volumes temporários (fade do evento)
  if(k.tipo === 'vertical') return { x: 0, y: (k.sinal || (_ocHash2(sd, idn, 92) < 0.5 ? -1 : 1)) * F * OC_CORRENTE_VERT_FATOR, z: 0 };
  if(k.tipo === 'circular'){ const sg = k.sinal || (_ocHash2(sd, idn, 92) < 0.5 ? -1 : 1), s = sg * F * Math.min(1, r / (0.3 * R)) / (r || 1); return { x: dz * s, y: 0, z: -dx * s }; }
  const ang = (k.ang !== undefined ? k.ang : _ocHash2(sd, idn, 91) * 6.2831853); return { x: Math.sin(ang) * F, y: 0, z: Math.cos(ang) * F };   // linear
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const OC_TUBARAO_PAL = Object.freeze({   // [dorso, ventre, nadadeiras]
  tubarao_patrulheiro: Object.freeze([0x7f93a8, 0xdfe6ee, 0x6a7d92]), tubarao_cacador: Object.freeze([0x56677f, 0xc9d2de, 0x44546b]),
  tubarao_territorial: Object.freeze([0x8a8f7a, 0xe3e1cf, 0x767b66]), tubarao_profundo: Object.freeze([0x3a4766, 0x8d9ab8, 0x2e3a56]), tubarao_raro: Object.freeze([0xcfd8e8, 0xffffff, 0xb4c0d6])
});
function pecasTubaraoOC(especie){   // PURA: peças do tubarão (frente +z), escaladas para o `comp` da variante (modelo-base com 3 u)
  const c = OC_TUBARAO_CFG[especie], pal = OC_TUBARAO_PAL[especie]; if(!c || !pal) return null; const f = c.comp / 3;
  const B = [
    { t: 'e', p: [0, 0, 0], s: [0.38, 0.4, 1.5], q: 0 }, { t: 'e', p: [0, -0.13, 0.1], s: [0.3, 0.26, 1.3], q: 1 },
    { t: 'k', p: [0, 0.3, 0.05], s: [0.06, 0.6, 0.4], q: 2 }, { t: 'k', p: [0, 0.05, -1.35], s: [0.045, 0.62, 0.26], q: 2 }, { t: 'k', p: [0, -0.02, -1.35], s: [0.045, -0.42, 0.2], q: 2 },
    { t: 'e', p: [0.5, -0.22, 0.4], s: [0.5, 0.04, 0.2], q: 2 }, { t: 'e', p: [-0.5, -0.22, 0.4], s: [0.5, 0.04, 0.2], q: 2 },
    { t: 'k', p: [0, 0.02, -0.9], s: [0.04, 0.2, 0.15], q: 2 }
  ];
  return B.map(function(b){ return { t: b.t, p: [b.p[0] * f, b.p[1] * f, b.p[2] * f], s: [b.s[0] * f, b.s[1] * f, b.s[2] * f], cor: pal[b.q] }; });
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function _ocEvEntre(r, a, b){ return a + (b - a) * r(); }
function _ocEvMax(visita){ return visita >= 4 ? 2 : 1; }
function criarAgendadorEventosOC(dna, L, visita){
  const v = Math.max(1, visita | 0 || 1), peso = dna && dna.eventosPeso > 0 ? dna.eventosPeso : 0.5;
  return { versao: 1, seed: (L && L.seed ? L.seed : (dna ? dna.seed : 0)) >>> 0, visita: v, peso: peso, t: 0, proximo: OC_EV_CARENCIA, indice: 0, max: _ocEvMax(v), ativos: [], emitidos: 0, ignorados: 0, ultimoFim: {}, historico: [], permitidos: null };   // [OC9b-1] permitidos: null = todos
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function eventosOcupadoOC(s){
  if(!s) return false; if(s.invulMordida > 0) return true;
  const D = s.desafios; if(D && D.estado && !D.estado.concluido && (D.estado.proxima > 0 || D.estado.tInicio >= 0)) return true;
  const per = function(G){ return !!G && G.lista.some(function(a){ return a.estado === 'alerta' || a.estado === 'perseguicao'; }); };
  return per(s.tubaroes) || per(s.hostis) || lutaMinibossAtivaOC(s);   // [OC9c-3]
}
function _ocEvMalha(pecas, n, cor){
  const mal = montarMalhaCriaturaOC(pecas), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(mal.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(mal.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(mal.cor, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  for(let i = 0; i < n; i++){ const b = cor ? cor(i) : 1; m.instanceColor.array[i * 3] = b; m.instanceColor.array[i * 3 + 1] = b; m.instanceColor.array[i * 3 + 2] = b; }
  m.count = n; m.frustumCulled = false; m.visible = false; return { m: m, tris: mal.tris };
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
function _ocEvaPreencher(tp, V, d, I, t){   // 1 quadro: escreve posições/cores do tipo `tp`; devolve nº de elementos desenhados
  let cnt = 0;
  if(tp === 'raios_de_luz'){
    V.pos.fill(0); V.cor.fill(0);
    for(let k = 0; k < d.length; k++){
      const f = d[k], b = I * (0.65 + 0.35 * Math.sin(t * 0.9 + f.fase)), sw = Math.sin(t * 0.3 + f.fase) * 0.8, sw2 = Math.cos(t * 0.27 + f.fase) * 0.8;
      for(let j = 0; j < OC_EVA_FIOS; j++){
        const ph = j / OC_EVA_FIOS * Math.PI * 2, ox = Math.cos(ph) * f.larg * 0.5, oz = Math.sin(ph) * f.larg * 0.5, q = (k * OC_EVA_FIOS + j) * 6;
        V.pos[q] = f.x0 + ox; V.pos[q + 1] = f.y0; V.pos[q + 2] = f.z0 + oz; V.pos[q + 3] = f.x1 + ox * 2.4 + sw; V.pos[q + 4] = f.y1; V.pos[q + 5] = f.z1 + oz * 2.4 + sw2;
        V.cor[q] = 0.55 * b; V.cor[q + 1] = 0.85 * b; V.cor[q + 2] = 0.95 * b;   // topo claro → base apagada (cor 0)
        cnt++;
      }
    }
    V.mesh.geometry.attributes.position.needsUpdate = true; V.mesh.geometry.attributes.color.needsUpdate = true; return cnt;
  }
  if(tp === 'brilho_biolumi'){
    for(let i = 0; i < d.length; i++){
      const p = d[i], pu = 0.5 + 0.5 * Math.sin(t * p.vel + p.fase), b = I * pu * pu, q = i * 3;
      V.pos[q] = p.x + Math.sin(t * p.vel * 0.5 + p.fase) * p.amp; V.pos[q + 1] = p.y + Math.sin(t * p.vel * 0.4 + p.fase * 1.7) * p.amp * 0.6; V.pos[q + 2] = p.z + Math.cos(t * p.vel * 0.5 + p.fase) * p.amp;
      V.cor[q] = 0.25 * b; V.cor[q + 1] = 0.9 * b; V.cor[q + 2] = 0.8 * b; cnt++;
    }
  } else {
    for(let i = 0; i < d.bolhas.length; i++){
      const p = posicaoBolhaEventoOC(d, d.bolhas[i], t), b = I * p.a, q = i * 3;
      V.pos[q] = p.x; V.pos[q + 1] = p.y; V.pos[q + 2] = p.z; V.cor[q] = 0.7 * b; V.cor[q + 1] = 0.9 * b; V.cor[q + 2] = b; cnt++;
    }
  }
  V.mesh.geometry.setDrawRange(0, cnt); V.mesh.geometry.attributes.position.needsUpdate = true; V.mesh.geometry.attributes.color.needsUpdate = true; return cnt;
}
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function pecasMinibossOC(id, pose){   // PURA → lista de peças | null (chefe sem modelo ainda)
  if(id === 'serpente_das_correntes') return pecasSerpenteOC(pose);   // [OC9c-2d1]
  if(id === 'colosso_coralino') return pecasColossoOC(pose);   // [OC9c-2d2]
  if(id === 'guardiao_abissal') return pecasAbissalOC(pose);   // [OC9c-2d3]
  if(id !== 'guardiao_do_recife') return null;
  const C = OC_MB_CORES_GR, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto';
  const by = dorm ? -0.35 : tel ? 0.45 : ex ? -0.55 : 0, sq = ex ? 0.8 : 1, esc = dorm ? 0.75 : tel ? 1.2 : 1;
  P.push({ t: 'e', p: [0, by, 0], s: [2.8, 1.55 * sq, 2.3], cor: C.laranja });
  P.push({ t: 'e', p: [0, by + 0.55 * sq, -0.15], s: [2.4, 1.1 * sq, 1.9], cor: C.laranja2 });
  P.push({ t: 'e', p: [0, by - 0.95 * sq, 0.1], s: [2.3, 0.5, 1.9], cor: C.barriga });
  P.push({ t: 'e', p: [-1.55, by - 0.1, 1.75], s: [0.42, 0.26, 0.1], cor: C.rosa });
  P.push({ t: 'e', p: [1.55, by - 0.1, 1.75], s: [0.42, 0.26, 0.1], cor: C.rosa });
  const eyeY = by + 1.55 * sq + (tel ? 0.35 : 0) + (dorm ? -0.3 : 0), hasteH = dorm ? 0.35 : 0.85;
  [-1, 1].forEach(function(s){
    P.push({ t: 'y', p: [s * 0.95, by + 1.0 * sq, 1.15], s: [0.28, hasteH, 0.28], cor: C.laranja2 });
    if(dorm){
      P.push({ t: 'e', p: [s * 0.95, eyeY, 1.35], s: [0.62, 0.18, 0.55], cor: C.laranja2 });
      P.push({ t: 'e', p: [s * 0.95, eyeY + 0.02, 1.62], s: [0.38, 0.05, 0.12], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: [s * 0.95, eyeY, 1.35], s: [0.58, 0.58, 0.58], cor: C.branco });
      P.push({ t: 'c', p: [s * 0.95, eyeY, 1.9], s: [0.5, 0.1, 0.08], cor: C.preto });
      P.push({ t: 'c', p: [s * 0.95, eyeY, 1.9], s: [0.1, 0.5, 0.08], cor: C.preto });
    } else {
      const g = tel ? 1.15 : 1;
      P.push({ t: 'e', p: [s * 0.95, eyeY, 1.35], s: [0.68, 0.68, 0.68], cor: C.branco });
      P.push({ t: 'e', p: [s * 0.95, eyeY + 0.02, 1.92], s: [0.34 * g, 0.38 * g, 0.2], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: [s * 0.95 + 0.1, eyeY + 0.14, 2.08], s: [0.1, 0.1, 0.06], cor: C.branco });
      if(tel) P.push({ t: 'c', p: [s * 0.95, eyeY + 0.78, 1.6], s: [0.95, 0.14, 0.2], cor: C.preto });
    }
  });
  if(tel){ P.push({ t: 'e', p: [0, by - 0.45, 2.05], s: [0.75, 0.42, 0.18], cor: C.preto }); P.push({ t: 'e', p: [0, by - 0.58, 2.12], s: [0.45, 0.2, 0.1], cor: C.lingua }); }
  else if(ex){ P.push({ t: 'e', p: [0, by - 0.4, 2.0], s: [0.5, 0.2, 0.16], cor: C.preto }); P.push({ t: 'e', p: [0.12, by - 0.78, 2.05], s: [0.28, 0.4, 0.12], cor: C.lingua }); }
  else if(dorm){ P.push({ t: 'e', p: [0, by - 0.4, 2.0], s: [0.4, 0.1, 0.14], cor: C.preto }); }
  else { P.push({ t: 'e', p: [0, by - 0.4, 2.03], s: [0.55, 0.2, 0.16], cor: C.preto }); }
  [-1, 1].forEach(function(s){
    const cy = dorm ? by - 0.45 : tel ? by + 1.65 : ex ? by - 0.5 : by + 0.15, cx = s * (tel ? 3.9 : ex ? 4.1 : 3.3), cz = tel ? 1.9 : ex ? 0.8 : 1.7;
    P.push({ t: 'e', p: [s * 2.6, (by + cy) / 2, 1.0], s: [0.85, 0.5, 0.55], cor: C.laranja2 });
    P.push({ t: 'e', p: [cx, cy, cz], s: [0.95 * (tel ? 1.15 : 1), 0.8, 0.95], cor: C.rosa });
    P.push({ t: 'k', eixo: 'z', p: [cx - 0.28 * s, cy + 0.12, cz + 0.55], s: [0.34, 0.34, 1.1], cor: C.amarelo });
    P.push({ t: 'k', eixo: 'z', p: [cx + 0.28 * s, cy - 0.1, cz + 0.55], s: [0.34, 0.34, 1.1], cor: C.amarelo });
  });
  [-1, 1].forEach(function(s){ for(let i = 0; i < 3; i++){ const z = -0.6 + i * 0.85; P.push({ t: 'e', p: [s * 2.75, by - 0.85 * sq, z], s: [0.95, 0.2, 0.22], cor: C.laranja }); P.push({ t: 'e', p: [s * 3.55, by - 1.05 * sq, z], s: [0.28, 0.18, 0.18], cor: C.rosa }); } });
  const coroa = [[-1.1, -0.5, 0.8, C.rosa], [0, -0.9, 1.2, C.amarelo], [1.1, -0.4, 0.9, C.roxo], [-0.5, 0.3, 1.0, C.verde], [0.6, 0.2, 1.15, C.rosa], [0, -1.5, 0.7, C.amarelo], [-1.4, -1.2, 0.6, C.verde], [1.5, -1.1, 0.65, C.roxo]];
  coroa.forEach(function(c){ const y0 = by + 1.0 * sq + (tel ? 0.1 : 0); P.push({ t: 'k', p: [c[0], y0, c[1]], s: [0.34, c[2] * esc, 0.34], cor: c[3] }); P.push({ t: 'e', p: [c[0], by + 1.0 * sq + c[2] * esc, c[1]], s: [0.2, 0.2, 0.2], cor: C.amarelo }); });
  if(ex) [[-1.3, 2.6, 0.4], [0, 3.1, 0.2], [1.3, 2.6, 0.4]].forEach(function(q){ P.push({ t: 'k', p: [q[0], by + q[1] * 0.8, q[2]], s: [0.3, 0.55, 0.3], cor: C.amarelo }); });
  return P;
}
// PURA: 4 geometrias (uma por pose) → { dormindo:{pos,nor,cor,tris}, normal:…, telegrafando:…, exausto:… } | null
function montarGeometriasMinibossOC(id){
  if(!pecasMinibossOC(id, 'normal')) return null;
  const out = {}; OC_MB_POSES.forEach(function(p){ out[p] = montarMalhaCriaturaOC(pecasMinibossOC(id, p)); }); return out;
}
// THREE (só quando alguém chamar — OC9c-2c): Group com 1 Mesh por pose (só a ativa fica visível). → { grupo, malhas:{pose:Mesh}, pose, tris, esc }
function criarMalhaMinibossOC(id, esc){
  const geos = montarGeometriasMinibossOC(id); if(!geos) return null;
  const G = { grupo: new THREE.Group(), malhas: {}, pose: 'dormindo', tris: 0, esc: esc > 0 ? esc : 1 }; G.grupo.name = 'minibossOceanoOC';
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
  OC_MB_POSES.forEach(function(p){
    const mal = geos[p], g = new THREE.BufferGeometry(); G.tris = Math.max(G.tris, mal.tris);
    g.setAttribute('position', new THREE.BufferAttribute(mal.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(mal.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(mal.cor, 3));
    const me = new THREE.Mesh(g, mat); me.frustumCulled = false; me.visible = (p === 'dormindo'); G.malhas[p] = me; G.grupo.add(me);
  });
  G.grupo.scale.set(G.esc, G.esc, G.esc); return G;
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function resumoMinibossVisualOC(s){
  const B = s && s.miniboss; if(!B) return null;
  if(!B.m) return { ativo: false, motivo: B.motivo, forcado: B.forcado };
  const A = B.plano.arena, n = s.nadador; return { ativo: true, id: B.plano.id, forcado: B.forcado, arena: { x: A.x, y: A.y, z: A.z, raio: A.raio, fundo: A.fundo, regiao: A.regiao }, distanciaH: n ? +Math.hypot(n.x - A.x, n.z - A.z).toFixed(1) : null,
    visivel: B.G.grupo.visible, pose: B.G.pose, nucleo: resumoMinibossOC(B.m), triangulos: B.tris, quadros: B.quadros, ativosQuadros: B.ativos, eventos: Object.assign({}, B.eventos), luta: B.luta ? Object.assign({}, B.luta, { motivos: Object.assign({}, B.luta.motivos) }) : null, danoIgnorado: B.danoIgnorado, acertosIgnorados: B.acertosIgnorados, toasts: B.toasts, resets: B.resets, estados: Object.assign({}, B.estados) };
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const OC_SAVE_VERSAO = 1, OC_SAVE_MAX_CELULAS = 120, OC_SAVE_MAX_VISITA = 99, OC_SAVE_MAX_CONT = 99999, OC_SAVE_MAX_CHEFES = 8;
function chaveCelulaOC(x, z){ return Math.floor((+x || 0) / OC_CELULA) + ':' + Math.floor((+z || 0) / OC_CELULA); }
function _ocSvInt(v, max){ v = Math.floor(+v); return (v >= 0 && isFinite(v)) ? Math.min(v, max) : 0; }
function _ocSvPodar(sv){   // mantém as OC_SAVE_MAX_CELULAS mais recentes (maior `ult`)
  const ks = Object.keys(sv.celulas); if(ks.length <= OC_SAVE_MAX_CELULAS) return sv;
  ks.sort(function(a, b){ return sv.celulas[b].ult - sv.celulas[a].ult || (a < b ? -1 : 1); });
  for(let i = OC_SAVE_MAX_CELULAS; i < ks.length; i++) delete sv.celulas[ks[i]];
  return sv;
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function textoDescobertaOC(nv, c, dna){   // PURA → texto do toast ('' se nada novo)
  const itens = nv.especies.map(nomeDescobertaOC).concat(nv.estruturas.map(nomeDescobertaOC), nv.regioes.map(nomeDescobertaOC)); if(!itens.length) return '';
  let t = '📖 Descoberta: ' + itens[0] + (itens.length > 1 ? ' (+' + (itens.length - 1) + ')' : '');
  if(nv.especies.length && dna && Array.isArray(dna.fauna) && dna.fauna.length && c && c.desc){ const vistas = dna.fauna.filter(function(id){ return c.desc.esp.indexOf(id) >= 0; }).length; t += ' · ' + vistas + '/' + dna.fauna.length + ' espécies deste trecho'; }
  return t;
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function adiarFimTransformacaoMarinha(E, seg){   // PURA: protecao contextual (etapa 3) — soma ate PM_CFG.toleranciaMax s no total. → segundos realmente somados
  if(!E || E.fase !== 'ativo') return 0;
  const add = Math.max(0, Math.min(+seg || 0, PM_CFG.toleranciaMax - E.adiado)); E.adiado += add; E.restante += add; return add;
}
function cancelarTransformacaoMarinha(E){   // PURA: sai da forma pelo caminho normal de retorno (mesmo ponto, sem teletransporte). → true se havia algo a cancelar
  if(!E || E.fase === 'normal' || E.fase === 'retornando') return false;
  E.fase = 'retornando'; E.tFase = 0; E.restante = 0; return true;
}
function passoTransformacaoMarinha(E, dtBruto){   // PURA → eventos [{tipo:'transformou'|'segundo'|'aviso'|'ultimo_segundo'|'fim'|'voltou', ...}]
  const ev = []; if(!E || E.fase === 'normal') return ev;
  const dt = Math.max(0, Math.min(0.25, +dtBruto || 0)); if(!(dt > 0)) return ev;
  if(E.fase === 'transformando'){
    E.tFase += dt;
    if(E.tFase >= PM_CFG.cinematicaEntrada){ E.fase = 'ativo'; E.tFase = 0; ev.push({ tipo: 'transformou', forma: E.forma, duracao: E.total }); }
    return ev;
  }
  if(E.fase === 'ativo'){
    E.restante = Math.max(0, E.restante - dt);
    const seg = Math.ceil(E.restante - 1e-9);
    if(seg !== E.segAnterior && seg > 0){ E.segAnterior = seg; ev.push({ tipo: 'segundo', valor: seg, forma: E.forma }); }
    if(!E.avisou && E.restante <= PM_CFG.avisoFim && E.total > PM_CFG.avisoFim){ E.avisou = true; ev.push({ tipo: 'aviso', forma: E.forma }); }
    if(!E.ultimo && E.restante <= 1 && E.restante > 0){ E.ultimo = true; ev.push({ tipo: 'ultimo_segundo', forma: E.forma }); }
    if(E.restante <= 0){ E.fase = 'retornando'; E.tFase = 0; ev.push({ tipo: 'fim', forma: E.forma }); }
    return ev;
  }
  E.tFase += dt;   // retornando
  if(E.tFase >= PM_CFG.cinematicaRetorno){ const f = E.forma; E.fase = 'normal'; E.forma = null; E.restante = 0; E.total = 0; E.tFase = 0; ev.push({ tipo: 'voltou', forma: f }); }
  return ev;
}
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
function escolherFormaMarinhaPM(rng, permitidas, usadas){
  let pool = permitidas.filter(function(id){ return !(usadas && usadas[id]); }); if(!pool.length) pool = permitidas.slice(); if(!pool.length) return null;
  const grupos = {}; pool.forEach(function(id){ const r = PM_CFG.formas[id].raridade; (grupos[r] = grupos[r] || []).push(id); });
  const ks = ['comum', 'incomum', 'rara', 'muito_rara'].filter(function(k){ return grupos[k]; }), pesos = ks.map(function(k){ return PM_CFG.raridadePeso[k]; });
  let r = rng() * pesos.reduce(function(a, b){ return a + b; }, 0), k = ks[ks.length - 1];
  for(let i = 0; i < ks.length; i++){ if(r < pesos[i]){ k = ks[i]; break; } r -= pesos[i]; }
  const g = grupos[k]; return g[Math.min(g.length - 1, Math.floor(rng() * g.length))];
}
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function frutaProximaPM(lista, j, raio){   // PURA: fruta disponivel mais proxima dentro do raio (3D) | null
  let b = null, bd = (raio > 0 ? raio : PM2_CFG.raioExaminar); if(!lista || !j) return null;
  for(let i = 0; i < lista.length; i++){ const f = lista[i]; if(f.coletado) continue; const d = Math.hypot(f.x - j.x, f.y - j.y, f.z - j.z); if(d <= bd){ bd = d; b = f; } }
  return b;
}
function criarOfertaFrutaPM(){ return { aberta: false, itemId: null, forma: null, aceitas: 0, recusadas: 0 }; }
function examinarFrutaMarinhaPM(O, E, lista, j, raio){   // PURA: tecla E / toque no chip. Nunca oferece transformacao se ja transformado.
  if(O.aberta) return { ok: false, motivo: 'oferta_aberta' };
  if(!E || E.fase !== 'normal') return { ok: false, motivo: 'ja_transformado' };
  const f = frutaProximaPM(lista, j, raio); if(!f) return { ok: false, motivo: 'sem_fruta' };
  O.aberta = true; O.itemId = f.id; O.forma = f.forma; return { ok: true, item: f };
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function pm3FaseVisual(E){   // PURA → { animalEsc 0..1(+overshoot), avatarVisivel, anel: -1 | 0..1 }
  const ease = function(x){ x = Math.max(0, Math.min(1, x)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  if(!E || E.fase === 'normal') return { animalEsc: 0, avatarVisivel: true, anel: -1 };
  if(E.fase === 'transformando'){ const p = Math.max(0, Math.min(1, E.tFase / PM_CFG.cinematicaEntrada)); return { animalEsc: p < PM3_CFG.animalAparecePartir ? 0 : ease((p - PM3_CFG.animalAparecePartir) / (1 - PM3_CFG.animalAparecePartir)), avatarVisivel: p < PM3_CFG.avatarSomeEm, anel: p }; }
  if(E.fase === 'ativo') return { animalEsc: 1, avatarVisivel: false, anel: -1 };
  const p = Math.max(0, Math.min(1, E.tFase / PM_CFG.cinematicaRetorno)); return { animalEsc: p < PM3_CFG.avatarVoltaEm ? 1 - p / PM3_CFG.avatarVoltaEm : 0, avatarVisivel: p >= PM3_CFG.avatarVoltaEm, anel: p };
}
function pm3TextoHud(E, flash){   // PURA → { texto, alerta } | null
  if(flash > 0 && E && E.forma && PM_CFG.formas[E.forma]) return { texto: 'PUF! ' + PM_CFG.formas[E.forma].emoji, alerta: false };
  if(!E || E.fase === 'normal' || !E.forma || !PM_CFG.formas[E.forma]) return null; const f = PM_CFG.formas[E.forma];
  if(E.fase === 'transformando') return { texto: f.emoji + ' ' + f.nome.toUpperCase() + '!', alerta: false };
  if(E.fase === 'ativo'){ const seg = Math.max(1, Math.ceil(E.restante - 1e-9)); return { texto: f.emoji + ' ' + f.nome.toUpperCase() + ' ' + seg, alerta: E.restante <= PM_CFG.avisoFim && E.total > PM_CFG.avisoFim }; }
  return null;
}
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
function _pm3Anel(){
  if(PM3.anel) return PM3.anel;
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }), PM3_CFG.aneis);
  m.count = PM3_CFG.aneis; m.frustumCulled = false; m.name = 'anel_pm'; PM3.anel = m; return m;
}
function _pm3Hud(){
  if(PM3.hud) return PM3.hud; const el = document.createElement('div'); el.id = 'pm-hud';
  el.style.cssText = 'position:fixed;left:50%;top:11%;transform:translateX(-50%);z-index:99997;padding:6px 16px;border-radius:18px;background:rgba(0,30,55,.82);color:#fff;font:800 16px system-ui,sans-serif;display:none;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.45);white-space:nowrap';
  document.body.appendChild(el); PM3.hud = el; return el;
}
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function pm4FatorCorrente(forma, mag){ if(forma !== 'caranguejo' || !(mag > 0)) return 1; return mag < 1.2 ? PM4_CFG.corrente.fraca : (mag < 2.8 ? PM4_CFG.corrente.media : PM4_CFG.corrente.forte); }
function pm4AplicarResistencia(c, forma){   // PURA → copia da corrente com a forca reduzida (nunca muta a original)
  if(!c) return c; const k = pm4FatorCorrente(forma, c.mag); if(k >= 1) return c; const mag = c.mag * k;
  return Object.assign({}, c, { x: c.x * k, y: c.y * k, z: c.z * k, mag: mag, estado: mag < 0.15 ? 'nenhuma' : (mag < 1.2 ? 'fraca' : (mag < 2.8 ? 'media' : 'forte')), aviso: c.aviso * k, perdeControle: false, resistida: true });
}
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
function vagasTesouroPM4(itens){ return (itens || []).map(function(i){ return { id: 'tp_' + i.id, chave: i.premio.chave, motivo: 'pm4_' + i.tipo, x: i.x, y: +(i.y + PM4_CFG.alturaPremio).toFixed(1), z: i.z, premium: true, bloqueado: true }; }); }
function pm4AlvoAcao(itens, j, forma, raio){   // PURA: alvo mais proximo que a forma sabe usar (3D) | null
  let b = null, bd = raio > 0 ? raio : PM4_CFG.raioAcao; if(!itens || !j || !forma) return null;
  for(let i = 0; i < itens.length; i++){ const it = itens[i]; if(it.aberto || PM4_CFG.tipos[it.tipo].formas.indexOf(forma) < 0) continue; const d = Math.hypot(it.x - j.x, it.y + 0.5 - j.y, it.z - j.z); if(d <= bd){ bd = d; b = it; } }
  return b;
}
function pm4LimparAcao(A){ A.ativa = false; A.alvo = null; A.tipo = null; A.t = 0; A.dur = 0; }
function pm4IniciarAcao(A, it){ if(!A || !it || A.ativa || it.aberto) return { ok: false, motivo: A && A.ativa ? 'ocupado' : 'sem_alvo' }; A.ativa = true; A.alvo = it.id; A.tipo = it.tipo; A.t = 0; A.dur = PM4_CFG.tipos[it.tipo].tempo; return { ok: true }; }
function pm4PassoAcao(A, it, j, dt, raioCancelar){   // PURA → 'nada' | 'golpe' | 'abriu' | 'cancelou'
  if(!A || !A.ativa) return 'nada';
  if(!it || it.aberto || !j || Math.hypot(it.x - j.x, it.y + 0.5 - j.y, it.z - j.z) > (raioCancelar || PM4_CFG.raioCancelar)){ pm4LimparAcao(A); return 'cancelou'; }
  A.t += Math.max(0, Math.min(0.25, +dt || 0)); if(A.t < A.dur) return 'nada';
  pm4LimparAcao(A); it.restante = Math.max(0, it.restante - 1); if(it.restante <= 0){ it.aberto = true; return 'abriu'; } return 'golpe';
}
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function pm5FatorCorrente(forma, mag, investindo){ if(forma !== 'tubarao' || !(mag > 0)) return 1; if(investindo) return PM5_CFG.corrente.investida; return mag < 1.2 ? PM5_CFG.corrente.passivo.fraca : (mag < 2.8 ? PM5_CFG.corrente.passivo.media : PM5_CFG.corrente.passivo.forte); }
function pm5EscalarCorrente(c, k){   // PURA → copia da corrente com a forca ×k (nunca muta a original)
  if(!c || !(k < 1)) return c; const mag = c.mag * k;
  return Object.assign({}, c, { x: c.x * k, y: c.y * k, z: c.z * k, mag: mag, estado: mag < 0.15 ? 'nenhuma' : (mag < 1.2 ? 'fraca' : (mag < 2.8 ? 'media' : 'forte')), aviso: c.aviso * k, perdeControle: false, resistida: true });
}
function pm5AlturaSalto(yBase, nivel){ const S = PM5_CFG.salto, alvo = (+nivel || 0) + S.alvoAcima; return Math.max(S.hMin, Math.min(S.hMax, alvo - yBase)); }
function pm5DuracaoSalto(H){ return Math.sqrt(8 * Math.max(0.1, H) / PM5_CFG.salto.g); }
function pm5OffsetSalto(p, H){ const q = Math.max(0, Math.min(1, +p || 0)); return 4 * H * q * (1 - q); }
function pm5DOffsetSalto(p, H, T){ const q = Math.max(0, Math.min(1, +p || 0)); return T > 0 ? 4 * H * (1 - 2 * q) / T : 0; }   /* velocidade vertical do salto (u/s) */
function pm5PosArco(arco, p, y0){ const A = PM5_CFG.arco, q = Math.max(0, Math.min(1, +p || 0)), D = A.comp * q; return { x: arco.x + Math.sin(arco.yaw) * D, y: y0 + 4 * A.H * q * (1 - q), z: arco.z + Math.cos(arco.yaw) * D }; }
function pm5AneisArco(arco, y0){ const A = PM5_CFG.arco, out = []; for(let i = 0; i < A.n; i++) out.push(pm5PosArco(arco, (i + 1) / (A.n + 1), y0)); return out; }
function pm5ArcoProximo(arcos, j, y0){   // PURA: arco ainda nao feito cujo ponto de lancamento esta ao alcance (horizontal ≤ raioLancar e perto da superficie) | null
  const A = PM5_CFG.arco; let b = null, bd = A.raioLancar; if(!arcos || !j) return null;
  for(let i = 0; i < arcos.length; i++){ const a = arcos[i]; if(a.feito) continue; const d = Math.hypot(a.x - j.x, a.z - j.z); if(d <= bd && j.y >= y0 - A.janelaY && j.y <= y0 + 1.5){ bd = d; b = a; } }
  return b;
}
function pm5CriarSalto(){ return { ativo: false, t: 0, T: 0, H: 0, off: 0, p: 0, guiado: null, nref: null, recarga: 0, x0: 0, y0: 0, z0: 0, pass: [] }; }
function pm5IniciarSalto(J, n, nivel, arco){   // PURA → { ok, guiado?, motivo? }
  if(!J || !n) return { ok: false, motivo: 'sem_nadador' }; if(J.ativo) return { ok: false, motivo: 'ocupado' }; if(J.recarga > 0) return { ok: false, motivo: 'recarga' };
  J.ativo = true; J.t = 0; J.p = 0; J.off = 0; J.guiado = arco || null; J.nref = n; J.x0 = n.x; J.y0 = n.y; J.z0 = n.z; J.pass = [];
  if(arco){ J.H = PM5_CFG.arco.H; J.T = PM5_CFG.arco.T; for(let i = 0; i < PM5_CFG.arco.n; i++) J.pass.push(false); } else { J.H = pm5AlturaSalto(n.y, nivel); J.T = pm5DuracaoSalto(J.H); }
  return { ok: true, guiado: !!arco };
}
function pm5PassoSalto(J, dt){   // PURA → 'nada' | 'fim'
  if(!J || !J.ativo) return 'nada'; J.t += Math.max(0, Math.min(0.25, +dt || 0)); const p = J.t / J.T;
  if(p >= 1){ J.ativo = false; J.off = 0; J.p = 1; J.recarga = PM5_CFG.salto.recarga; return 'fim'; }
  J.p = p; J.off = J.guiado ? 0 : pm5OffsetSalto(p, J.H); return 'nada';
}
function pm5CancelarSalto(J){ if(!J) return false; const era = J.ativo; J.ativo = false; J.off = 0; J.guiado = null; J.nref = null; J.p = 0; J.t = 0; return era; }
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function pm5AlvosSonar(estadoTesouros, frutas, j, raio){   // PURA → [{x,y,z,tipo,d}] (mais perto primeiro, ≤ maxMarcas): tesouros nao coletados (inclusive bloqueados) e frutas
  const out = [], R = raio > 0 ? raio : PM5_CFG.sonar.raio; if(!j) return out;
  ((estadoTesouros && estadoTesouros.itens) || []).forEach(function(it){ if(it.coletado || !it.pos) return; const d = Math.hypot(it.pos.x - j.x, it.pos.y - j.y, it.pos.z - j.z); if(d <= R) out.push({ x: it.pos.x, y: it.pos.y, z: it.pos.z, tipo: 'tesouro', d: d }); });
  (frutas || []).forEach(function(f){ if(f.coletado) return; const y = typeof f.y === 'number' ? f.y : j.y, d = Math.hypot(f.x - j.x, y - j.y, f.z - j.z); if(d <= R) out.push({ x: f.x, y: y, z: f.z, tipo: 'fruta', d: d }); });
  out.sort(function(a, b){ return a.d - b.d; }); return out.slice(0, PM5_CFG.sonar.maxMarcas);
}
function pm5DeveAfastar(forma, fase, especie, estado, d3){ return forma === 'tubarao' && fase === 'ativo' && PM5_CFG.afasta.especies.indexOf(especie) >= 0 && estado !== 'retirada' && d3 <= PM5_CFG.afasta.raio; }
function pm5AlvoSeguir(c, j, yaw){   // PURA → alvo ao lado/atras do golfinho | null se o cardume esta longe
  if(!c || !j || Math.hypot(j.x - c.x, j.z - c.z) > PM5_CFG.seguir.raio) return null; const lado = (c.seed & 1) ? 1 : -1;
  return { x: j.x - Math.sin(yaw) * 3 + Math.cos(yaw) * 2.5 * lado, z: j.z - Math.cos(yaw) * 3 - Math.sin(yaw) * 2.5 * lado, y: Math.min(-2, j.y) };
}
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
function pm6RaioNuvem(nv, t){   // raio efetivo no instante t: cresce (0,5 s), pleno, some linearmente no ultimo 1 s; 0 fora da vida
  if(!nv) return 0; const N = PM6_CFG.nuvem, a = t - nv.t0; if(!(a >= 0) || a >= nv.dur) return 0;
  const g = Math.min(1, a / N.cresce), e = g * g * (3 - 2 * g), s = Math.min(1, (nv.dur - a) / N.some); return nv.R * e * s;
}
function pm6NuvemPara(nuvens, p, t){   // PURA → nuvem ativa que contem o ponto (3D) | null
  if(!nuvens || !p) return null;
  for(let i = 0; i < nuvens.length; i++){ const nv = nuvens[i], r = pm6RaioNuvem(nv, t); if(r > 0 && Math.hypot(p.x - nv.x, p.y - nv.y, p.z - nv.z) <= r) return nv; }
  return null;
}
function pm6SoltarNuvem(lista, x, y, z, tipo, t){   // PURA (muta a lista): → nuvem criada | null; descarta a mais antiga acima do limite
  const N = PM6_CFG.nuvem[tipo]; if(!N || !Array.isArray(lista)) return null;
  const nv = { id: ++PM6V.seq, x: x, y: y, z: z, R: N.R, dur: N.dur, t0: t, tipo: tipo }; lista.push(nv); while(lista.length > PM6_CFG.nuvem.max) lista.shift(); return nv;
}
   // PURA: copia (nunca muta o original)
function pm6EsferasPassagem(it){   // PURA → [{cx,cy,cz,rad}]: 2 aneis de 8 colunas + tampa; angulo = a − yaw (mesma convencao da matriz de instancia → o que se ve e o que se toca)
  const T = PM6_CFG.tipos[it.tipo], out = [];
  T.camadas.forEach(function(h){ for(let k = 0; k < T.nCol; k++){ const a = k / T.nCol * 6.2832 - it.yaw; out.push({ cx: +(it.x + Math.cos(a) * T.ringR).toFixed(3), cy: +(it.y + h).toFixed(3), cz: +(it.z + Math.sin(a) * T.ringR).toFixed(3), rad: T.colR }); } });
  out.push({ cx: it.x, cy: +(it.y + T.capY).toFixed(3), cz: it.z, rad: T.capR }); return out;
}
function pm6DecidirPassagem(it, polvoAtivo, j){   // PURA → 'desligar' | 'religar' | 'nada'  (nunca religa com o jogador a ≤ raioSolta: nao prende nem empurra)
  if(!it || !j) return 'nada'; const PS = PM6_CFG.passagem, d = Math.hypot(it.x - j.x, it.y + 1.3 - j.y, it.z - j.z);
  if(it.ligada) return (polvoAtivo && d <= PS.raioLiga) ? 'desligar' : 'nada';
  return (d > PS.raioSolta && !(polvoAtivo && d <= PS.raioLiga)) ? 'religar' : 'nada';
}
function pm6DentroDaPassagem(it, j){ const PS = PM6_CFG.passagem; return !!(it && j) && Math.hypot(it.x - j.x, it.z - j.z) <= PS.raioEntrar && Math.abs(j.y - (it.y + 0.9)) <= PS.dyEntrar; }
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
function atualizarAnimalPM6(E, dt){   // roda DEPOIS de PM3/PM4/PM5 (o animal e reposicionado todo quadro): so soma escala/rotacao
  const a = PM3.animal; if(!a || E.fase !== 'ativo' || !a.visible) return;
  if(E.forma === 'polvo'){ PM6V.sq += ((PM6V.dentro ? 1 : 0) - PM6V.sq) * Math.min(1, dt * 8); a.scale.x *= 1 - 0.35 * PM6V.sq; a.scale.y *= 1 + 0.1 * PM6V.sq; if(PM6V.pulso > 0) a.scale.multiplyScalar(1 + 0.25 * Math.sin(PM6V.pulso * 3.1416)); }
  else if(E.forma === 'lula'){ PM6V.inv += ((PM6S.t > 0 ? 1 : 0) - PM6V.inv) * Math.min(1, dt * 12); a.scale.z *= 1 + 0.2 * PM6V.inv; a.rotation.z += Math.sin(PM6V.t * 28) * 0.1 * PM6V.inv; }
}
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function pm7ListaGarantidas(visita, vagas){   // PURA: nucleo fixo + rotativas deslocadas por visita, truncada as vagas (nunca a vitrine). → [formas]
  const v = Math.max(1, visita | 0 || 1), R = PM7_CFG.rotativas, off = (v - 1) % R.length, rot = []; for(let i = 0; i < R.length; i++) rot.push(R[(off + i) % R.length]);
  return PM7_CFG.nucleo.concat(rot).slice(0, Math.max(0, Math.min(PM7_CFG.nucleo.length + R.length, vagas | 0)));
}
function pm7FatorCorrente(forma, mag, girando){ if(!(mag > 0)) return 1; if(forma === 'tartaruga' && girando) return PM7_CFG.corrente.giro; const T = PM7_CFG.corrente[forma]; if(!T || forma === 'giro') return 1; return mag < 1.2 ? T.fraca : (mag < 2.8 ? T.media : T.forte); }
function pm7EscalarEntrada(e, f){ if(!e) return e; return Object.assign({}, e, { avanco: (+e.avanco || 0) * f, vertical: (+e.vertical || 0) * f, acelerar: false }); }   // PURA: copia (nunca muta a original)
function pm7EvDefesa(ev, fator){ return (ev && ev.dano > 0) ? Object.assign({}, ev, { dano: ev.dano * fator }) : ev; }   // PURA: copia com o dano reduzido (nunca zera)
function pm7EsferasToca(it){   // PURA → [{cx,cy,cz,rad}]: 2 aneis de 8 colunas + tampa; angulo = a − yaw (mesma convencao da matriz de instancia → o que se ve e o que se toca)
  const T = PM7_CFG.toca, out = [];
  T.camadas.forEach(function(h){ for(let k = 0; k < T.nCol; k++){ const a = k / T.nCol * 6.2832 - it.yaw; out.push({ cx: +(it.x + Math.cos(a) * T.ringR).toFixed(3), cy: +(it.y + h).toFixed(3), cz: +(it.z + Math.sin(a) * T.ringR).toFixed(3), rad: T.colR }); } });
  out.push({ cx: it.x, cy: +(it.y + T.capY).toFixed(3), cz: it.z, rad: T.capR }); return out;
}
function pm7AlvosGiro(itens, j, raio){   // PURA → itens da tartaruga ao alcance do giro (3D), fechados e parados
  const out = []; if(!itens || !j) return out; const R = raio > 0 ? raio : PM7_CFG.giro.raio;
  itens.forEach(function(it){ if(it.aberto || it.mov || PM7_CFG.tipos[it.tipo].formas.indexOf('tartaruga') < 0) return; if(Math.hypot(it.x - j.x, it.y + 0.6 - j.y, it.z - j.z) <= R) out.push(it); });
  return out;
}
function pm7AlvoRecolher(itens, j, raio){   // PURA: sedimento fechado mais proximo (3D) | null
  let b = null, bd = raio > 0 ? raio : PM7_CFG.caracol.raioAcao; if(!itens || !j) return null;
  itens.forEach(function(it){ if(it.aberto || it.tipo !== 'sedimento') return; const d = Math.hypot(it.x - j.x, it.y + 0.4 - j.y, it.z - j.z); if(d <= bd){ bd = d; b = it; } });
  return b;
}
function pm7DestinoPedra(it, j, livre){   // PURA: tenta rolar a pedra para longe de quem gira (direcao j→pedra), com desvios; livre(x,z) → y | null. → {x,y,z} | null
  if(!it || !j || typeof livre !== 'function') return null; const G = PM7_CFG.giro, base = Math.hypot(it.x - j.x, it.z - j.z) > 1e-6 ? Math.atan2(it.z - j.z, it.x - j.x) : 0;
  for(let o = 0; o < G.offs.length; o++) for(let d = 0; d < G.dests.length; d++){
    const x = +(it.x + Math.cos(base + G.offs[o]) * G.dests[d]).toFixed(1), z = +(it.z + Math.sin(base + G.offs[o]) * G.dests[d]).toFixed(1), y = livre(x, z); if(y !== null && y !== undefined) return { x: x, y: y, z: z };
  }
  return null;
}
function pm7LimparAcao(A){ A.ativa = false; A.alvo = null; A.t = 0; A.dur = 0; }
function pm7IniciarRecolher(A, it){ if(!A || !it || A.ativa || it.aberto) return { ok: false, motivo: A && A.ativa ? 'ocupado' : 'sem_alvo' }; A.ativa = true; A.alvo = it.id; A.t = 0; A.dur = PM7_CFG.caracol.tempo; return { ok: true }; }
function pm7PassoRecolher(A, it, j, dt){   // PURA → 'nada' | 'abriu' | 'cancelou'
  if(!A || !A.ativa) return 'nada';
  if(!it || it.aberto || !j || Math.hypot(it.x - j.x, it.y + 0.4 - j.y, it.z - j.z) > PM7_CFG.caracol.raioCancelar){ pm7LimparAcao(A); return 'cancelou'; }
  A.t += Math.max(0, Math.min(0.25, +dt || 0)); if(A.t < A.dur) return 'nada'; pm7LimparAcao(A); it.aberto = true; return 'abriu';
}
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function atualizarAnimalPM7(E, dt){   // roda DEPOIS do desenho da PM3 (e das PM4–PM6): so soma rotacao/escala
  const a = PM3.animal; if(!a || E.fase !== 'ativo' || !a.visible) return;
  if(E.forma === 'tartaruga' && PM7S.giro > 0){ const p = Math.min(1, Math.max(0, (PM7_CFG.giro.dur - PM7S.giro) / PM7_CFG.giro.dur)), e = p * p * (3 - 2 * p); a.rotation.y += e * 12.566; a.scale.multiplyScalar(1 + 0.12 * Math.sin(p * 3.1416)); }
  else if(E.forma === 'caracol'){
    PM7V.slow += ((PM7A.ativa ? 1 : 0) - PM7V.slow) * Math.min(1, dt * 8); a.rotation.z += Math.sin(PM7V.t * 4) * 0.05;
    if(PM7V.slow > 0.01){ const w = Math.sin(Math.min(1, PM7A.dur > 0 ? PM7A.t / PM7A.dur : 0) * 3.1416); a.rotation.x += 0.4 * w * PM7V.slow; a.position.y -= 0.1 * w * PM7V.slow; }
  }
}
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
function pm8ListaGarantidas(visita, vagas){   // PURA: nucleo fixo + 6 rotativas deslocadas por visita, truncada as vagas (nunca a vitrine). → [formas]
  const v = Math.max(1, visita | 0 || 1), R = PM8_CFG.rotativas, off = (v - 1) % R.length, rot = []; for(let i = 0; i < R.length; i++) rot.push(R[(off + i) % R.length]);
  return PM8_CFG.nucleo.concat(rot).slice(0, Math.max(0, Math.min(PM8_CFG.nucleo.length + R.length, vagas | 0)));
}
function pm8CorLuz(t){   // PURA → [r,g,b] 0..1: percorre as cores da luz com mistura suave
  const C = PM8_CFG.luz, n = C.cores.length, x = Math.max(0, +t || 0) / C.ciclo, i = Math.floor(x) % n, f = x - Math.floor(x), e = f * f * (3 - 2 * f), a = C.cores[i], b = C.cores[(i + 1) % n];
  const ch = function(h, s){ return ((h >> s) & 255) / 255; }; return [ch(a, 16) + (ch(b, 16) - ch(a, 16)) * e, ch(a, 8) + (ch(b, 8) - ch(a, 8)) * e, ch(a, 0) + (ch(b, 0) - ch(a, 0)) * e];
}
function pm8NivelLuz(luzRest, ativa){   // PURA → { k, raio }: 0 se a forma nao esta ativa; passivo discreto; luz forte com fade-in/out
  const C = PM8_CFG.luz; if(!ativa) return { k: 0, raio: 0 }; if(!(luzRest > 0)) return { k: C.nivelPassivo, raio: C.raioPassivo };
  const f = Math.max(0, Math.min(1, Math.min((C.dur - luzRest) / C.fade, luzRest / C.fade))), k = C.nivelPassivo + (1 - C.nivelPassivo) * f;
  return { k: k, raio: C.raioPassivo + (C.raio - C.raioPassivo) * f };
}
function pm8AmbienteLuz(base, k){   // PURA → { dens, amb, hemi }: neblina menor e PISO de luz (nunca preto absoluto); k=0 devolve o perfil base
  const C = PM8_CFG.luz, kk = Math.max(0, Math.min(1, +k || 0)); return { dens: base.dens * (1 - C.fogFator * kk), amb: base.amb + Math.max(0, C.ambPiso - base.amb) * kk, hemi: base.hemi + Math.max(0, C.hemiPiso - base.hemi) * kk };
}
function pm8Iluminados(itens, j, raio){   // PURA → itens de luz (simbolo/sombra) fechados ao alcance (3D)
  const out = []; if(!itens || !j || !(raio > 0)) return out;
  itens.forEach(function(it){ const T = PM8_CFG.tipos[it.tipo]; if(it.aberto || !T || !T.luz) return; if(Math.hypot(it.x - j.x, it.y + 0.5 - j.y, it.z - j.z) <= raio) out.push(it); });
  return out;
}
function pm8PassoLuz(it, dt, aceso){   // PURA (muta o item) → true no quadro em que o tempo de luz se completa
  const T = PM8_CFG.tipos[it.tipo], d = Math.max(0, Math.min(0.25, +dt || 0)); if(!T || !T.luz || it.aberto) return false;
  if(aceso){ it.lum = (it.lum || 0) + d; if(it.lum >= T.luzTempo){ it.lum = T.luzTempo; return true; } } else it.lum = Math.max(0, (it.lum || 0) - d * 0.5);
  return false;
}
function pm8AlvosPulso(itens, j, raio){   // PURA → itens eletricos (cristal/porta/circuito) fechados ao alcance (3D)
  const out = []; if(!itens || !j) return out; const R = raio > 0 ? raio : PM8_CFG.pulso.raio;
  itens.forEach(function(it){ const T = PM8_CFG.tipos[it.tipo]; if(it.aberto || !T || T.luz) return; if(Math.hypot(it.x - j.x, it.y + 0.6 - j.y, it.z - j.z) <= R) out.push(it); });
  return out;
}
function pm8Carregar(it, t){   // PURA (muta o item) → true se completou: cristal/porta = 1 pulso; circuito = `cargas` pulsos dentro da janela
  if(!it || it.aberto) return false; if(it.tipo !== 'circuito') return true;
  it.carga = ((t - it.tCarga) <= PM8_CFG.pulso.janela ? (it.carga || 0) : 0) + 1; it.tCarga = t; return it.carga >= PM8_CFG.pulso.cargas;
}
function pm8Descarregar(it, t){   // PURA (muta o item) → true se o circuito perdeu a carga (demorou mais que a janela)
  if(!it || it.aberto || it.tipo !== 'circuito' || !(it.carga > 0)) return false; if(t - it.tCarga > PM8_CFG.pulso.janela){ it.carga = 0; return true; } return false;
}
function pm8FlutuarEntrada(e, t){   // PURA: copia com uma oscilacao suave no comando vertical SO quando o jogador nao o usa (nunca muta a original)
  if(!e) return e; const v = +e.vertical || 0; if(Math.abs(v) > 0.05) return e; return Object.assign({}, e, { vertical: PM8_CFG.flutua.amp * Math.sin((+t || 0) * PM8_CFG.flutua.freq) });
}
function pm8AlvoAtrair(c, j, seed){   // PURA → ponto de ronda em volta do jogador | null se o cardume esta longe
  if(!c || !j || Math.hypot(j.x - c.x, j.z - c.z) > PM8_CFG.luz.seguirRaio) return null; const a = (((c.seed | 0) % 628) + 628) % 628 / 100, R = PM8_CFG.luz.rondaR;
  return { x: j.x + Math.cos(a) * R, z: j.z + Math.sin(a) * R, y: Math.min(-2, j.y) };
}
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function atualizarAnimalPM8(E, dt){   // roda DEPOIS do desenho da PM3 (e das PM4–PM7): so soma rotacao/escala
  const a = PM3.animal; if(!a || E.fase !== 'ativo' || !a.visible) return;
  if(E.forma === 'peixe_lanterna'){ a.scale.multiplyScalar(1 + 0.05 * Math.sin(PM8V.t * 3) + (PM8S.luz > 0 ? 0.12 : 0)); a.rotation.z += Math.sin(PM8V.t * 2) * 0.05; }
  else if(E.forma === 'agua_viva'){
    const p = PM8S.pulso > 0 ? Math.min(1, Math.max(0, (PM8_CFG.pulso.dur - PM8S.pulso) / PM8_CFG.pulso.dur)) : 0;
    a.scale.y *= 1 + 0.12 * Math.sin(PM8V.t * 3.2) + 0.2 * Math.sin(p * 3.1416); a.scale.x *= 1 - 0.06 * Math.sin(PM8V.t * 3.2) + 0.15 * Math.sin(p * 3.1416); a.scale.z = a.scale.x; a.rotation.z += Math.sin(PM8V.t * 1.5) * 0.06;
  }
}
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function pm9FatorCorrente(mag, impulso){   // PURA → fator ×k da corrente para a baleia
  if(!(mag > 0)) return 1; if(impulso) return PM9_CFG.corrente.impulso; const P = PM9_CFG.corrente.passivo; return mag < 1.2 ? P.fraca : (mag < 2.8 ? P.media : P.forte);
}
function pm9DeveAfastar(forma, fase, impulsoAtivo, especie, estado, d3){   // PURA → true: forca "retirada" (criatura abissal e quem ja foge ficam de fora)
  return forma === 'baleia' && fase === 'ativo' && !!impulsoAtivo && !!especie && PM9_CFG.impulso.poupa.indexOf(especie) < 0 && estado !== 'retirada' && d3 <= PM9_CFG.impulso.raioAfasta;
}
function pm9AlvoCamera(forma, fase){ return (forma === 'baleia' && fase === 'ativo') ? 1 : 0; }   // PURA → 0..1 (alvo do afastamento da camera)
function pm9AlvosQuebra(itens, j, raio){   // PURA → pedregulhos fechados ao alcance (3D)
  const out = []; if(!itens || !j) return out; const R = raio > 0 ? raio : PM9_CFG.tipos.pedregulho.quebra;
  itens.forEach(function(it){ if(it.aberto || !PM9_CFG.tipos[it.tipo]) return; if(Math.hypot(it.x - j.x, it.y + 1 - j.y, it.z - j.z) <= R) out.push(it); });
  return out;
}
function pm9PassagemGrande(passagens, j){   // PURA → true se a baleia esta perto de uma passagem pequena fechada (grade/fenda/toca ligadas)
  if(!passagens || !j) return false;
  return passagens.some(function(it){ return !!it.ligada && PM9_CFG.grande.tipos.indexOf(it.tipo) >= 0 && Math.hypot(it.x - j.x, it.y + 1 - j.y, it.z - j.z) <= PM9_CFG.grande.raio; });
}
function pm9AvaliarCombo(C, id, t){   // PURA (nao muta) → { n, bonus }: outra forma ate `janela` s depois do fim da anterior = mais um elo
  const K = PM9_CFG.combo; if(!C || !C.ultima || C.ultima === id || !(t >= C.tFim) || (t - C.tFim) > K.janela) return { n: 0, bonus: 0 };
  const n = (C.n | 0) + 1; return { n: n, bonus: Math.min(K.bonusMax, K.bonus * n) };
}
function _pm9Int(v, max){ v = Math.floor(+v); return (v >= 0 && isFinite(v)) ? Math.min(v, max) : 0; }
function pm9NormalizarAlbum(raw){   // PURA. Qualquer lixo vira um album valido (nunca lanca): so formas conhecidas, contadores inteiros e limitados
  const out = { v: 1, seq: 0, formas: {}, combos: 0, melhorCombo: 0 }; if(!raw || typeof raw !== 'object') return out;
  const fm = (raw.formas && typeof raw.formas === 'object') ? raw.formas : {};
  Object.keys(fm).forEach(function(id){ if(!PM_CFG.formas[id]) return; const f = fm[id]; if(!f || typeof f !== 'object') return; const q = _pm9Int(f.seq, 1e9); out.formas[id] = { n: Math.max(1, _pm9Int(f.n, 99999)), seq: q }; if(q > out.seq) out.seq = q; });
  out.seq = Math.max(out.seq, _pm9Int(raw.seq, 1e9)); out.combos = _pm9Int(raw.combos, 99999); out.melhorCombo = _pm9Int(raw.melhorCombo, 99); return out;
}
function pm9ContarAlbum(alb){ return (alb && alb.formas && typeof alb.formas === 'object') ? Object.keys(alb.formas).filter(function(id){ return !!PM_CFG.formas[id]; }).length : 0; }
function pm9AlbumCompleto(alb){ return pm9ContarAlbum(alb) >= PM_IDS.length; }
function pm9RegistrarUso(alb, id){   // PURA (muta o album) → { nova, total }
  if(!alb || !alb.formas || !PM_CFG.formas[id]) return { nova: false, total: pm9ContarAlbum(alb) };
  const f = alb.formas[id], nova = !f; if(nova) alb.formas[id] = { n: 1, seq: ++alb.seq }; else f.n = Math.min(99999, f.n + 1);
  return { nova: nova, total: pm9ContarAlbum(alb) };
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function pm10bPistas(itens, J, forma, t){
  const c = PM10B_CFG.pistas[forma], out = []; if(!c || !Array.isArray(itens) || !J) return out;
  let k = 1;
  if(c.pulso > 0){ const ph = (((+t || 0) % c.pulso) + c.pulso) % c.pulso; if(ph >= c.janela) return out; k = 1 - ph / c.janela; } else k = 0.5 + 0.5 * Math.sin((+t || 0) * 4);
  for(let i = 0; i < itens.length; i++){ const it = itens[i]; if(it && !it.coletado && it.pos && Math.hypot(it.pos.x - J.x, it.pos.y - J.y, it.pos.z - J.z) <= c.raio) out.push({ id: it.id, k: k }); }
  return out;
}
// PURA: tesouro nao coletado mais proximo (3D) | null
function pm10bAlvoGuia(itens, J){
  let best = null, bd = Infinity; if(!Array.isArray(itens) || !J) return null;
  for(let i = 0; i < itens.length; i++){ const it = itens[i]; if(!it || it.coletado || !it.pos) continue; const d = Math.hypot(it.pos.x - J.x, it.pos.y - J.y, it.pos.z - J.z); if(d < bd){ bd = d; best = it; } }
  return best;
}
// PURA: onde fica o peixe-guia (ate dist u a frente, em direcao ao alvo, so em agua livre) → { x, y, z, yaw, pitch } | null (perto demais / sem agua)
function pm10bPosGuia(J, alvo, t, ambiente){
  if(!J || !alvo || !alvo.pos) return null; const dx = alvo.pos.x - J.x, dy = alvo.pos.y - J.y, dz = alvo.pos.z - J.z, d = Math.hypot(dx, dy, dz), G = PM10B_CFG.guia;
  if(!(d >= G.some)) return null;
  let L = Math.min(G.dist, d - 0.6);
  for(let i = 0; i < 3; i++){
    const f = L / d, p = { x: J.x + dx * f, y: J.y + dy * f + Math.sin((+t || 0) * 3) * G.bob, z: J.z + dz * f };
    if(!ambiente || ambiente(p) === 'agua') return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(dx, dz), pitch: -Math.asin(Math.max(-1, Math.min(1, dy / d))) };
    L *= 0.6;
  }
  return null;
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function vagaTesouroPM10c(c){ return c ? [{ id: 'tp_' + c.id, chave: c.premio.chave, motivo: 'pm10c_alavanca', x: c.cofre.x, y: +(c.cofre.y + PM10C_CFG.alturaPremio).toFixed(1), z: c.cofre.z, premium: true, bloqueado: true }] : []; }
function pm10cAlvo(c, j, forma, raio){   // PURA: a alavanca, se a forma certa estiver ativa, ainda nao puxada e dentro do raio (3D) | null
  if(!c || !j || forma !== PM10C_CFG.forma || c.puxada) return null; const d = Math.hypot(c.alavanca.x - j.x, c.alavanca.y + 0.6 - j.y, c.alavanca.z - j.z); return d <= (raio > 0 ? raio : PM10C_CFG.raioAcao) ? c : null;
}
function pm10cPasso(A, c, j, dt, forma){   // PURA → 'nada' | 'abriu' | 'cancelou'
  if(!A || !A.ativa) return 'nada';
  if(!c || c.puxada || forma !== PM10C_CFG.forma || !j || Math.hypot(c.alavanca.x - j.x, c.alavanca.y + 0.6 - j.y, c.alavanca.z - j.z) > PM10C_CFG.raioCancelar){ A.ativa = false; A.t = 0; return 'cancelou'; }
  A.t += Math.max(0, Math.min(0.25, +dt || 0)); if(A.t < PM10C_CFG.tempo) return 'nada'; A.ativa = false; A.t = 0; c.puxada = true; c.aberto = true; return 'abriu';
}
function pm10cEvitar(s){   // posicoes ocupadas pelo conteudo das PM4–PM9 (varre arrays com {x,z} dentro de s.pmN) — defensivo
  const out = []; for(let k = 4; k <= 9; k++){ const P = s['pm' + k]; if(!P || typeof P !== 'object') continue; Object.keys(P).forEach(function(nm){ const a = P[nm]; if(Array.isArray(a)) a.forEach(function(e){ if(e && typeof e.x === 'number' && typeof e.z === 'number') out.push({ x: e.x, z: e.z }); }); }); }
  return out;
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
function criarTubaraoOC(especie, x, y, z, seed, id){
  const S = OC_ESPECIES[especie]; if(!S || (S.tipo !== 'tubarao' && S.tipo !== 'hostil') || !OC_TUBARAO_CFG[especie]) return null;   // [OC7b-3] aceita hostis
  return { id: id || ('tb_' + especie), especie: especie, seed: seed >>> 0, x: +x || 0, y: +y || -5, z: +z || 0, yaw: _ocHash2(seed >>> 0, 77, 5) * Math.PI * 2, vel: 0, estado: 'patrulha', timer: 0, tPer: 0, cdAtaque: 0, ataques: 0, nWp: 0, alvo: null, homeX: +x || 0, homeZ: +z || 0, motivoDesistencia: null };
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function criarCardumeOC(especie, x, y, z, seed, n, id){
  const S = OC_ESPECIES[especie], k = OC_CARDUME_CFG[especie]; if(!S || S.tipo !== 'cardume' || !k) return null;
  const s = seed >>> 0, q = _ocTbClamp(n | 0 || k.n[0], 1, 64);
  return { id: id || ('cd_' + especie), especie: especie, seed: s, n: q, x: +x || 0, y: Math.min(-2, +y || -5), z: +z || 0, yaw: _ocHash2(s, 99, 5) * Math.PI * 2, vel: 0, estado: 'nadando', timer: 0, esp: 1, nWp: 0, alvo: null, homeX: +x || 0, homeZ: +z || 0, origemSusto: null };
}
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
function _ocCrYAlvoFixo(k, fundo){ return Math.min(-2, -fundo + Math.max(k.alt, 0.1)); }   // ≥ 0,1 u acima do chão (alt 0 = "assentada" sem enterrar)
function criarCriaturaOC(especie, x, y, z, seed, id){
  const S = OC_ESPECIES[especie], k = OC_CRIATURA_CFG[especie]; if(!S || !k || (S.tipo !== 'amigavel' && S.tipo !== 'neutra')) return null;
  const s = seed >>> 0;
  return { id: id || ('cr_' + especie), especie: especie, tipo: S.tipo, seed: s, x: +x || 0, y: Math.min(-2, +y || -5), z: +z || 0, yaw: _ocHash2(s, 99, 5) * Math.PI * 2, vel: 0, estado: 'calmo', oculto: false,
    timer: 0, tCur: 0, cd: 0, orb: 0, fase: _ocHash2(s, 98, 6) * Math.PI * 2, nWp: 0, alvo: null, homeX: +x || 0, homeZ: +z || 0 };
}
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
const CS_CORRENTEZA_FASES = [ { ate: 0.30, estado: 'fraca', vel: 1.2, aviso: 0.25 }, { ate: 0.60, estado: 'media', vel: 2.6, aviso: 0.5 },
  { ate: 0.85, estado: 'forte', vel: 4.6, aviso: 0.8 }, { ate: 1.01, estado: 'turbulenta', vel: 6.4, aviso: 1 } ];
function faseCorrentezaChuvaCS(progresso, intensidade){
  const p = _csClamp01(progresso || 0); let f = CS_CORRENTEZA_FASES[CS_CORRENTEZA_FASES.length - 1];
  for(let i = 0; i < CS_CORRENTEZA_FASES.length; i++){ if(p < CS_CORRENTEZA_FASES[i].ate){ f = CS_CORRENTEZA_FASES[i]; break; } }
  const esc = 0.8 + 0.4 * _csClamp01(intensidade == null ? 1 : intensidade);
  return { estado: f.estado, vel: f.vel * esc, aviso: f.aviso, perdeControle: f.estado === 'forte' || f.estado === 'turbulenta', turbulencia: f.estado === 'turbulenta' ? 1 : 0 };
}
// Velocidade (x,z) da corrente na posição pos, apontando para o ponto de entrada; some fora do raio. v_final = v_jogador + isto.
// 1x por frame (delta em s; teto 0,5 — aba em 2º plano não dá salto). Retorna 'inicio' | 'fim' | null (transição neste frame).
function atualizarAgendadorChuvaSuperficieCS(ag, delta, clima, intensidade){
  const d = Math.min(Math.max(+delta || 0, 0), 0.5), it = +intensidade;
  const inten = (clima === 'chuva' && isFinite(it)) ? _csClamp01(it) : 0;
  let transicao = null; ag.intensidade = inten;
  if(inten >= CS_CHUVA_INICIO_INT){
    if(!ag.ativa){ ag.ativa = true; ag.episodio++; ag.duracao = 0; ag.intensidadeMax = 0; ag.avaliadas = {}; ag.eventos = []; transicao = 'inicio'; }
    ag.semChuva = 0; ag.duracao += d; if(inten > ag.intensidadeMax) ag.intensidadeMax = inten;
  } else if(ag.ativa){
    ag.semChuva += d;
    if(ag.semChuva >= CS_CHUVA_FIM_TOLERANCIA){ ag.ativa = false; ag.duracao = 0; ag.semChuva = 0; ag.avaliadas = {}; ag.eventos = []; transicao = 'fim'; }
  }
  return transicao;
}
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
const RAIO_AVANCO_NO_TRILHA = 4.5; // distância (unidades reais da caverna) pra considerar que o avatar "chegou" no nó e avançar pro próximo
const NUM_PARTICULAS_NO_TRILHA = 5;
function criarParticulasNoTrilha(){
  const g = new THREE.Group();
  const mapaGlow = obterTexturaGlowRadial('rgba(255,250,220,0.95)', 'rgba(255,200,60,0.35)');
  for(let i = 0; i < NUM_PARTICULAS_NO_TRILHA; i++){
    // Material PRÓPRIO por partícula (não compartilhado): cada uma
    // anima sua opacity num ponto diferente do ciclo (ver
    // atualizarParticulasNoTrilha) — um material único faria todas
    // piscarem sincronizadas, perdendo o efeito de "fonte" contínua.
    const mat = new THREE.SpriteMaterial({ map: mapaGlow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    const s = new THREE.Sprite(mat);
    s.scale.setScalar(0.4 + Math.random() * 0.25);
    s.userData.fase = (i / NUM_PARTICULAS_NO_TRILHA) * Math.PI * 2 + Math.random() * 0.4; // espaçadas no ciclo, cada uma "nasce" em um momento diferente
    g.add(s);
  }
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
function pertoDeAreaLivre(x,z){
  // Etapa 1.2: a rua também é uma área reservada de circulação. Isso
  // reaproveita esta porta de exclusão para os geradores que já a usam.
  if(estaSobreRua397(x,z,0,0.35)) return true;
  if(Math.hypot(x,z) < 19) return true;
  return COORDS_PORTAIS.some(p=> Math.hypot(x-p.x, z-p.z) < 17);
}
// NOVO (Etapa 1/N do pedido "árvores cortáveis + semente + fruta por
// estação", ver CHECKPOINT-v129.md): as antigas 420 árvores de fundo eram
// só decoração via InstancedMesh (meshTroncos/meshCopas/meshCopasRedondas,
// REMOVIDO nesta sessão). O usuário relatou não achar nenhuma árvore perto
// pra cortar (elas só existiam no Pomar, em 27,6) e pediu, por decisão
// EXPLÍCITA (pergunta de esclarecimento respondida nesta sessão): TODAS as
// árvores de fundo do mundo inteiro devem virar objetos individuais e
// cortáveis, sempre — sem otimização de distância/LOD, custo assumido
// conscientemente.
// ATUALIZADO (sessão pós-v131 — pedido do usuário: "diminuir o
// processamento"): a decisão acima de NUNCA otimizar por distância foi
// REVERTIDA. Agora só as árvores dentro de RAIO_ARVORES_CORTAVEIS_VILA
// (perto da vila principal, centro do mapa) são cortáveis; as demais viram
// árvores SAGRADAS — continuam existindo/visíveis/com colisão (nada foi
// removido da cena), mas ficam de fora do laço de detecção de proximidade
// em atualizarArvoresMundo(), que por isso passa a rodar sobre uma lista
// bem menor (INDICES_ARVORES_CORTAVEIS) em vez das 420(+) árvores inteiras
// a cada frame. Ver bloco "ÁRVORES DO MUNDO" mais abaixo para o flag
// `sagrada` e a lista de índices. A geração de fato (reaproveitando
// criarArvoreFrutifera,
// a mesma função do Pomar) foi movida pra depois da seção do Pomar, mais
// abaixo, porque depende de consts (CORES_FOLHAGEM_POMAR etc.) e da própria
// função que só existem a partir dali — ver bloco "ÁRVORES DO MUNDO".
// ATUALIZADO NOVAMENTE (sessão seguinte — pedido do usuário: "remova todas
// as árvores que não são cortáveis"): o parágrafo acima (árvores sagradas
// continuam existindo na cena) foi REVERTIDO de novo. Agora as árvores
// fora de RAIO_ARVORES_CORTAVEIS_VILA nem chegam a ser criadas — a posição
// sorteada é descartada antes de instanciar a árvore (ver o `continue`
// logo após a checagem de oceano, no bloco "ÁRVORES DO MUNDO"). O campo
// `sagrada` e INDICES_ARVORES_CORTAVEIS continuam existindo no código
// (agora `sagrada` é sempre false), preservados por segurança/histórico e
// caso uma sessão futura precise reverter de novo.
// geoCopaRedonda e corCopaRedonda() abaixo continuam existindo (não são
// mais usados pelas 420 árvores de fundo, mas ainda são usados pela
// vegetação de chunk do mundo infinito e pelas árvores de ilha flutuante —
// ver criarVegetacaoChunk/criarArvoreIlha).
const geoCopaRedonda = new THREE.SphereGeometry(1.2, 9, 7);
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function aplicarEstacaoPomar(estacao){
  const paleta = PALETA_ESTACAO_ARVORES[estacao];
  if(!paleta) return;
  pomarArvores.forEach((arv, idx)=>{
    if(pomarEstados[idx].cortada) return;
    const folhagemMisturada = new THREE.Color(arv.corFolhagem).lerp(paleta.copa, paleta.mistura*0.9);
    arv.matFolhagem.color.copy(folhagemMisturada);
    arv.subMeshesArv.forEach(m=> m.material.color.lerp(paleta.copa, 0.12));
    // Frutas e folhas soltas ficam mais escassas no outono/inverno, igual
    // ao arquivo de referência (applySeason) — reforça visualmente a
    // passagem das estações sem precisar recriar geometria nenhuma.
    const fracaoVisivelFruta = (estacao === 'inverno') ? 0.34 : (estacao === 'outono' ? 0.5 : 1);
    const fracaoVisivelFolha = (estacao === 'inverno') ? 0.5 : (estacao === 'outono' ? 0.5 : 1);
    arv.fruitMeshesArv.forEach((f,i)=> f.visible = (i % Math.round(1/fracaoVisivelFruta || 1)) === 0);
    arv.leafMeshesArv.forEach((f,i)=> f.visible = (i % Math.round(1/fracaoVisivelFolha || 1)) === 0);
    arv.matTroncoArv.color.setHex(estacao === 'primavera' || estacao === 'verao' ? arv.corTronco : paleta.tronco);
  });
}
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function aplicarEstacaoArvoresMundo(estacao){
  const paleta = PALETA_ESTACAO_ARVORES[estacao];
  if(!paleta) return;
  arvoresMundoObjetos.forEach((arv, idx)=>{
    if(arvoresMundoEstados[idx].cortada) return;
    const folhagemMisturada = new THREE.Color(arv.corFolhagem).lerp(paleta.copa, paleta.mistura*0.9);
    arv.matFolhagem.color.copy(folhagemMisturada);
    arv.subMeshesArv.forEach(m=> m.material.color.lerp(paleta.copa, 0.12));
    const fracaoVisivelFruta = (estacao === 'inverno') ? 0.34 : (estacao === 'outono' ? 0.5 : 1);
    const fracaoVisivelFolha = (estacao === 'inverno') ? 0.5 : (estacao === 'outono' ? 0.5 : 1);
    arv.fruitMeshesArv.forEach((f,i)=> f.visible = (i % Math.round(1/fracaoVisivelFruta || 1)) === 0);
    arv.leafMeshesArv.forEach((f,i)=> f.visible = (i % Math.round(1/fracaoVisivelFolha || 1)) === 0);
    arv.matTroncoArv.color.setHex(estacao === 'primavera' || estacao === 'verao' ? arv.corTronco : paleta.tronco);
  });
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
function construirRigJacare(matCorpo, matBarriga){
  const grupo = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 1.7, 0);
  grupo.add(bodyPivot);
  const torso = new THREE.Mesh(geoTorsoJacare, matCorpo);
  torso.scale.set(1, 1, 0.62);
  bodyPivot.add(torso);
  const belly = new THREE.Mesh(geoBarrigaJacare, matBarriga);
  belly.position.set(0, 0, 0.6);
  bodyPivot.add(belly);
  for(let i=0;i<5;i++){
    const l = new THREE.Mesh(geoListraBarrigaJacare, matBocaJacare);
    l.position.set(0, -0.65 + i*0.32, 0.67);
    bodyPivot.add(l);
  }
  [[0,.8,-.4],[0,.4,-.52],[0,-.05,-.6]].forEach(p=>{
    const s = new THREE.Mesh(geoEspinhoJacare, matCorpo);
    s.position.set(...p);
    bodyPivot.add(s);
  });
  const nk1 = new THREE.Mesh(geoEspinhoJacare, matCorpo); nk1.position.set(0,1.15,-.35); bodyPivot.add(nk1);
  const nk2 = new THREE.Mesh(geoEspinhoJacare, matCorpo); nk2.position.set(0,.85,-.5); bodyPivot.add(nk2);
  // [ALTERADO v338] Perna ganhou um pivô de JOELHO de verdade — pedido do
  // usuário ("movimentos naturais como os de um humano... novos pivôs de
  // JOELHO e COTOVELO"). Antes, a coxa (th) e o pé+garras eram todos filhos
  // diretos do pivô de quadril (piv), então giravam sempre como um bloco
  // rígido só (sem dobra intermediária) — por isso a passada parecia
  // "reta"/deslizando. Agora o PÉ+GARRAS passam a ser filhos de um novo
  // grupo `knee` (pivô do joelho), posicionado onde a coxa termina; a coxa
  // continua exatamente onde estava, presa direto no quadril. Os deslocamentos
  // locais do pé/garras dentro de `knee` foram recalculados (posição antiga
  // MENOS a posição do joelho) para que, com rotation.x=0 no joelho, a pose
  // de repouso fique PIXEL-A-PIXEL idêntica à de antes — só existe diferença
  // visual quando `knee.rotation.x` é animado (ver WALK_JACARE/atualizarJacares).
  function legSide(sinal){
    const piv = new THREE.Group();
    piv.position.set(sinal*0.55, -0.75, 0.05);
    bodyPivot.add(piv);
    const th = new THREE.Mesh(geoCoxaJacare, matCorpo); th.position.set(0,-0.25,0); piv.add(th);
    const knee = new THREE.Group(); knee.position.set(0, -0.60, 0.14); piv.add(knee); // ~onde a coxa termina
    knee.userData.baseY = knee.position.y; // guardado pra footLift somar em cima sem perder a posição de repouso
    const ft = new THREE.Mesh(geoPeJacare, matCorpo); ft.position.set(0,-0.24,0.16); knee.add(ft); // -0.84,0.3 menos a posição do joelho
    for(const cx of [-0.16, 0, 0.16]){
      const cl = new THREE.Mesh(geoGarraJacare, matDenteJacare);
      cl.position.set(cx, -0.25, 0.64); // -0.85,0.78 menos a posição do joelho
      knee.add(cl);
    }
    return { piv, knee };
  }
  const pernaL = legSide(-1), pernaR = legSide(1);
  const legL = pernaL.piv, legR = pernaR.piv;
  const kneeL = pernaL.knee, kneeR = pernaR.knee;
  // [ALTERADO v338] Braço ganhou pivô de COTOVELO — mesma lógica de não
  // alterar a pose de repouso: o mesh do braço (nadadeira) é reparentado do
  // ombro (armR/armL) direto para um novo grupo `elbow` filho DELE, mas
  // criado na origem (0,0,0) do ombro — ou seja, com rotation.x=0 no
  // cotovelo, a nadadeira fica exatamente onde estava antes. A rotação do
  // cotovelo entra como "follow-through"/atraso de fase sobre o balanço do
  // braço (a nadadeira é uma peça só, sem separação real de antebraço —
  // ver comentário em WALK_JACARE), dando uma sensação de chicote/atraso
  // natural no movimento em vez de um braço rígido.
  const armR = new THREE.Group(); armR.position.set(0.74, 0.7, 0.2); bodyPivot.add(armR);
  const armL = new THREE.Group(); armL.position.set(-0.74, 0.7, 0.2); bodyPivot.add(armL);
  const elbowR = new THREE.Group(); armR.add(elbowR);
  const elbowL = new THREE.Group(); armL.add(elbowL);
  elbowR.add(new THREE.Mesh(geoBracoJacare, matCorpo));
  elbowL.add(new THREE.Mesh(geoBracoJacare, matCorpo));
  const headPivot = new THREE.Group(); headPivot.position.set(0, 1.0, 0.05); bodyPivot.add(headPivot);
  const skull = new THREE.Mesh(geoCranioJacare, matCorpo); skull.position.set(0,.35,.15); headPivot.add(skull);
  const snout = new THREE.Mesh(geoFocinhoGrandeJacare, matCorpo); snout.position.set(0,.32,1.45); headPivot.add(snout);
  for(const z of [1.05,1.45,1.85]){
    const l = new THREE.Mesh(geoLinhaFocinhoJacare, matBocaJacare); l.position.set(0,.58,z); headPivot.add(l);
  }
  const mouth = new THREE.Mesh(geoBocaJacareGrande, matBocaJacare); mouth.position.set(0,.02,1.3); headPivot.add(mouth);
  const jawPivot = new THREE.Group(); jawPivot.position.set(0,-.02,.55); headPivot.add(jawPivot);
  const jaw = new THREE.Mesh(geoMandibulaJacare, matCorpo); jaw.position.set(0,-.12,.7); jawPivot.add(jaw);
  for(const s of [-1,1]){
    const tt = new THREE.Mesh(geoDenteFrenteJacare, matDenteJacare); tt.position.set(s*.45,-.02,1.35); jawPivot.add(tt);
  }
  for(const s of [-1,1]) for(let i=0;i<5;i++){
    const tt = new THREE.Mesh(geoDenteLadoJacare, matDenteJacare); tt.position.set(s*.58,.05,.95+i*.27); headPivot.add(tt);
  }
  // [NOVO v338] Olhos guardados num array (`olhos`) — antes eram só uma
  // variável local `e` sobrescrita a cada volta do loop, descartada depois.
  // Precisamos das referências agora pra animar a piscada (blink) em
  // atualizarJacares, escalando olho.scale.y momentaneamente pra 0.
  const olhos = [];
  for(const s of [-1,1]){
    const fin = new THREE.Mesh(geoOrelhaJacare, matCorpo); fin.position.set(s*.38,1.05,.45); headPivot.add(fin);
    const e = new THREE.Mesh(geoOlhoBolhaJacare, matBocaJacare); e.position.set(s*.46,1.08,.45); headPivot.add(e); olhos.push(e);
    const nf = new THREE.Mesh(geoNarinaFlapJacare, matCorpo); nf.position.set(s*.4,.66,2.12); headPivot.add(nf);
    const n = new THREE.Mesh(geoNarinaFuroJacare, matBocaJacare); n.position.set(s*.47,.7,2.12); headPivot.add(n);
    const ck = new THREE.Mesh(geoBochechaJacare, matBochechaJacare); ck.position.set(s*.74,.25,.5); headPivot.add(ck);
    const sm = new THREE.Mesh(geoSorrisoJacare, matBocaJacare); sm.position.set(s*.73,.16,.85); sm.rotation.x=.35; headPivot.add(sm);
  }
  const tailPivot = new THREE.Group(); tailPivot.position.set(0,-.7,-.45); bodyPivot.add(tailPivot);
  {
    let parent = tailPivot, prev = 0;
    geoSegmentosCaudaJacare.forEach((geo, i) => {
      const g = new THREE.Group(); g.position.z = -prev; g.rotation.x = .12 + i*.09;
      const b = new THREE.Mesh(geo, matCorpo); b.position.z = -geo.parameters.depth/2; g.add(b);
      const sp = new THREE.Mesh(geoEspinhoJacare, matCorpo);
      sp.scale.setScalar(1 - i*0.12);
      sp.position.set(0, geo.parameters.height/2 + .1, -geo.parameters.depth*.5);
      g.add(sp);
      parent.add(g); parent = g; prev = geo.parameters.depth;
    });
  }
  return { grupo, bodyPivot, headPivot, jawPivot, legL, legR, armL, armR, tailPivot,
    // [NOVO v338] Pivôs/refs adicionais pro rig de marcha natural + piscada.
    kneeL, kneeR, elbowL, elbowR, olhos };
}
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
function atualizarParticulasAguaJacare(delta){
  for(const p of POOL_PARTICULAS_AGUA_JACARE){
    if(!p.visible) continue;
    p.userData.vida -= delta;
    if(p.userData.vida<=0){ p.visible=false; continue; }
    if(p.userData.gravidade) p.userData.vel.y -= delta*9;
    p.position.addScaledVector(p.userData.vel, delta);
    p.material.opacity = Math.max(0, p.material.opacity - delta*0.5);
  }
}
// Anel de onda expandindo na superfície (splash visual extra, some sozinho)
const geoAnelSplashJacare = new THREE.RingGeometry(0.3, 0.5, 24);
const aneisSplashAtivos = [];
//<<< FIM DO TRECHO ORIGINAL 46

export { KR_criarLetras, KR_testarLetrasPuro, _krLetrasCache, KR_geometriaGlifo, KR_PALETA_LETRAS, KR_CAT_COR, KR_materiaisLetras, KR_construirChunkLetras, KR_animarCriaturasChunk, KR_construirFonteAlfabeto, krArvQualDefinir, _krArvBase, KR_ARV_ESTRUTURAS, krArvMovelPos, KR_ARV_ESCALAVEIS, krArvBesouroPos, KR_ARV_EXCLUSOES, krArvArvoresCelula, krArvNarrVazio, krArvNarrSanear, krArvNarrProgresso, krArvNarrObjetivo, krArvGuardVazio, krArvGuardSanear, OC_ILHAS, OC_ILHAS_N, OC_ILHA_FUND_U, _ocSS, _ocIlhaRt, _ocIlhaAltura, partesEstruturaOC, _ocMul3, _ocRy, _ocRx, _ocRz, matrizPecaEstruturaOC, _ocGeoPrimitiva, OC_EST_PRIMITIVAS, criarEstruturasOceanoOC, atualizarEstruturasOceanoOC, OC_COL_PASSO_MAX, OC_COL_ITER, OC_COL_FOLGA, OC_COL_TOL, construirColisoresOceanoOC, empurrarEsferaPecaOC, OC_FLORA_COLISAO, OC_FLORA_COL_FOLGA_GRUPO, OC_FLORA_ARQ_SOLIDOS, floraSolidaOC, pecaFloraOC, OC_CORRENTE_VEL, OC_CORRENTE_MAX, OC_CORRENTE_MEIA_ALTURA, OC_CORRENTE_VERT_FATOR, _ocSuave, correnteDoVolumeOC, OC_TUBARAO_PAL, pecasTubaraoOC, _ocEvEntre, _ocEvMax, criarAgendadorEventosOC, eventosOcupadoOC, _ocEvMalha, _ocEvaPreencher, pecasMinibossOC, montarGeometriasMinibossOC, criarMalhaMinibossOC, resumoMinibossVisualOC, OC_SAVE_VERSAO, OC_SAVE_MAX_CELULAS, OC_SAVE_MAX_VISITA, OC_SAVE_MAX_CONT, OC_SAVE_MAX_CHEFES, chaveCelulaOC, _ocSvInt, _ocSvPodar, textoDescobertaOC, adiarFimTransformacaoMarinha, cancelarTransformacaoMarinha, passoTransformacaoMarinha, escolherFormaMarinhaPM, frutaProximaPM, criarOfertaFrutaPM, examinarFrutaMarinhaPM, pm3FaseVisual, pm3TextoHud, _pm3Anel, _pm3Hud, pm4FatorCorrente, pm4AplicarResistencia, vagasTesouroPM4, pm4AlvoAcao, pm4LimparAcao, pm4IniciarAcao, pm4PassoAcao, pm5FatorCorrente, pm5EscalarCorrente, pm5AlturaSalto, pm5DuracaoSalto, pm5OffsetSalto, pm5DOffsetSalto, pm5PosArco, pm5AneisArco, pm5ArcoProximo, pm5CriarSalto, pm5IniciarSalto, pm5PassoSalto, pm5CancelarSalto, pm5AlvosSonar, pm5DeveAfastar, pm5AlvoSeguir, pm6RaioNuvem, pm6NuvemPara, pm6SoltarNuvem, pm6EsferasPassagem, pm6DecidirPassagem, pm6DentroDaPassagem, atualizarAnimalPM6, pm7ListaGarantidas, pm7FatorCorrente, pm7EscalarEntrada, pm7EvDefesa, pm7EsferasToca, pm7AlvosGiro, pm7AlvoRecolher, pm7DestinoPedra, pm7LimparAcao, pm7IniciarRecolher, pm7PassoRecolher, atualizarAnimalPM7, pm8ListaGarantidas, pm8CorLuz, pm8NivelLuz, pm8AmbienteLuz, pm8Iluminados, pm8PassoLuz, pm8AlvosPulso, pm8Carregar, pm8Descarregar, pm8FlutuarEntrada, pm8AlvoAtrair, atualizarAnimalPM8, pm9FatorCorrente, pm9DeveAfastar, pm9AlvoCamera, pm9AlvosQuebra, pm9PassagemGrande, pm9AvaliarCombo, _pm9Int, pm9NormalizarAlbum, pm9ContarAlbum, pm9AlbumCompleto, pm9RegistrarUso, pm10bPistas, pm10bAlvoGuia, pm10bPosGuia, vagaTesouroPM10c, pm10cAlvo, pm10cPasso, pm10cEvitar, criarTubaraoOC, criarCardumeOC, _ocCrYAlvoFixo, criarCriaturaOC, CS_CORRENTEZA_FASES, faseCorrentezaChuvaCS, atualizarAgendadorChuvaSuperficieCS, RAIO_AVANCO_NO_TRILHA, NUM_PARTICULAS_NO_TRILHA, criarParticulasNoTrilha, pertoDeAreaLivre, geoCopaRedonda, aplicarEstacaoPomar, aplicarEstacaoArvoresMundo, construirRigJacare, atualizarParticulasAguaJacare, geoAnelSplashJacare, aneisSplashAtivos };
concluir('lote-folha-17', __t0);
