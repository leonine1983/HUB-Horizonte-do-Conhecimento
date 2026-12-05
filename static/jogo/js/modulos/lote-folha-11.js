// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-11');
//>>> TRECHO ORIGINAL 1
function krArvToqueCss(){
  if(document.getElementById('kr-arv-tq-css')) return;
  const st = document.createElement('style'); st.id = 'kr-arv-tq-css';
  st.textContent = 'html body.kr-arv-toque #controle-toque #botao-acao-toque,html body.kr-arv-toque #botao-acao-toque{visibility:hidden!important;pointer-events:none!important}@keyframes krarvpulso{0%,100%{box-shadow:0 5px 18px rgba(0,0,0,.4),0 0 0 0 rgba(168,208,141,.75)}50%{box-shadow:0 5px 18px rgba(0,0,0,.4),0 0 0 12px rgba(168,208,141,0)}}';
  document.head.appendChild(st);
}
function krArvToqueSocar(esconder){
  const a = document.getElementById('botao-acao-toque'); if(!a) return;
  if(esconder){ if(a.style.getPropertyValue('visibility') !== 'hidden'){ a.style.setProperty('visibility', 'hidden', 'important'); a.style.setProperty('pointer-events', 'none', 'important'); } }
  else if(a.style.getPropertyValue('visibility') === 'hidden'){ a.style.removeProperty('visibility'); a.style.removeProperty('pointer-events'); }
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function krArvToqueSlot(){
  const vw = window.innerWidth, vh = window.innerHeight; let r = null;
  try{ const e = document.getElementById('botao-interagir-toque'); if(e){ const b = e.getBoundingClientRect(); if(b.width > 10 && b.height > 10) r = b; } }catch(_){}
  const W = Math.max(88, r ? r.width : 0), H = Math.max(76, r ? r.height : 0);
  const right = Math.min(vw - 8, r ? r.right : vw - 16), bottom = Math.min(vh - 8, r ? r.bottom : vh - 300);
  return { left:Math.max(8, Math.round(right - W)), top:Math.max(8, Math.round(bottom - H)), w:W, h:H };
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const _krArvM0 = new THREE.Matrix4(), _krArvM1 = new THREE.Matrix4(), _krArvM2 = new THREE.Matrix4(), _krArvM3 = new THREE.Matrix4(), _krArvN0 = new THREE.Matrix3(), _krArvV0 = new THREE.Vector3();
function _krArvAcc(){ return { p:[], n:[], c:[], i:[], v:0, cor:false }; }
function _krArvAssar(acc, geo, m4, cor){   /* acrescenta a geometria (transformada por m4) ao acumulador; cor = THREE.Color opcional (senão usa o atributo de cor da geometria, se houver) */
  const pa = geo.attributes.position, na = geo.attributes.normal, ca = geo.attributes.color, ix = geo.index, base = acc.v; _krArvN0.getNormalMatrix(m4);
  for(let k = 0; k < pa.count; k++){
    _krArvV0.fromBufferAttribute(pa, k).applyMatrix4(m4); acc.p.push(_krArvV0.x, _krArvV0.y, _krArvV0.z);
    _krArvV0.fromBufferAttribute(na, k).applyMatrix3(_krArvN0).normalize(); acc.n.push(_krArvV0.x, _krArvV0.y, _krArvV0.z);
    if(cor) acc.c.push(cor.r, cor.g, cor.b); else if(ca) acc.c.push(ca.getX(k), ca.getY(k), ca.getZ(k));
  }
  if(cor || ca) acc.cor = true;
  if(ix){ for(let k = 0; k < ix.count; k++) acc.i.push(base + ix.getX(k)); } else { for(let k = 0; k < pa.count; k++) acc.i.push(base + k); }
  acc.v += pa.count;
}
function _krArvAccGeo(acc){
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(acc.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(acc.n), 3));
  if(acc.cor && acc.c.length === acc.p.length) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(acc.c), 3));
  g.setIndex(new THREE.BufferAttribute(acc.v > 65535 ? new Uint32Array(acc.i) : new Uint16Array(acc.i), 1)); return g;
}
function _krArvFundirEstaticas(G){   /* funde as peças Lambert estáticas de G (uma malha por material); móveis, besouro e marcadores com material próprio ficam como estão */
  G.updateMatrixWorld(true); const acc = {}, mat = {}, lista = [];
  G.children.forEach(function(ch){ if(ch.userData && ch.userData.movel) return; ch.traverse(function(o){ if(o.isMesh && o.material && o.material.isMeshLambertMaterial) lista.push(o); }); });
  lista.forEach(function(o){ const k = o.material.uuid; if(!acc[k]){ acc[k] = _krArvAcc(); mat[k] = o.material; } _krArvAssar(acc[k], o.geometry, o.matrixWorld, null); });
  lista.forEach(function(o){ if(o.parent) o.parent.remove(o); try{ o.geometry.dispose(); }catch(_){} });
  const ks = Object.keys(acc); ks.forEach(function(k){ const m = new THREE.Mesh(_krArvAccGeo(acc[k]), mat[k]); m.name = 'krArvEstaticas'; m.userData.estatica = true; G.add(m); });
  return ks.length;
}
function _krArvChunkDispor(M, g){ try{ M.raiz.remove(g); }catch(_){} g.traverse(function(o){ if(o.userData && o.userData.proprio){ try{ if(o.geometry) o.geometry.dispose(); }catch(_){} } }); }
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function _frames(n){ return new Promise(function(res){ let i = 0; (function f(){ if(++i >= n) res(); else requestAnimationFrame(f); })(); }); }
const METRICAS_DECISIVAS_E9 = ['hub.luzes', 'oceano.objetos', 'oceano.luzes', 'oceano.instanced', 'avatarFilhos', 'corpoFilhos'];   /* [MUNDOS-E10] geometrias/texturas/programas/hub.objetos/hub.instanced so informam: o HUB parado cresce sozinho (medido: ~+30 geometrias e ~+30 objetos a cada 2 s) */
function _difE9(a, b){
  const d = {};
  const put = function(k, x, y){ if(typeof x === 'number' && typeof y === 'number' && x !== y) d[k] = y - x; };
  put('hub.objetos', a.hub.objetos, b.hub.objetos); put('hub.luzes', a.hub.luzes, b.hub.luzes); put('hub.instanced', a.hub.instanced, b.hub.instanced);
  put('oceano.objetos', a.oceano.objetos, b.oceano.objetos); put('oceano.luzes', a.oceano.luzes, b.oceano.luzes); put('oceano.instanced', a.oceano.instanced, b.oceano.instanced);
  put('avatarFilhos', a.avatarFilhos, b.avatarFilhos); put('corpoFilhos', a.corpoFilhos, b.corpoFilhos); put('geometrias', a.geometrias, b.geometrias); put('texturas', a.texturas, b.texturas); put('programas', a.programas, b.programas);
  return d;
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const OC_TERRENO_N = 65, OC_TERRENO_PASSO = 2, OC_TERRENO_SALTO = 16;
const OC_PALETA_FUNDO = Object.freeze([[0, 0xffe58a], [10, 0xffb36b], [22, 0x34e0c0], [40, 0x2f9bff], [70, 0x9a4dff], [140, 0x5a1fb0]]);   // [prof u, cor] ASSUMIDO (calibrar no visual)
function corFundoOC(prof, out, i){   // → escreve r,g,b (0..1) em out[i..i+2]; interpola linear entre as paradas da paleta
  const P = OC_PALETA_FUNDO; let k = 0; while(k < P.length - 2 && prof > P[k + 1][0]) k++;
  const a = P[k], b = P[k + 1], t = Math.max(0, Math.min(1, (prof - a[0]) / (b[0] - a[0] || 1)));
  const ca = a[1], cb = b[1];
  out[i] = (((ca >> 16) & 255) + (((cb >> 16) & 255) - ((ca >> 16) & 255)) * t) / 255;
  out[i + 1] = (((ca >> 8) & 255) + (((cb >> 8) & 255) - ((ca >> 8) & 255)) * t) / 255;
  out[i + 2] = ((ca & 255) + ((cb & 255) - (ca & 255)) * t) / 255;
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const OC_AMB_PARADAS = Object.freeze([   // [prof u, fundo, fog, fogDens, luzAmbInt, hemiInt, sol 0..1]
  [0,   0x4fd8e6, 0x5fe0ea, 0.007, 1.05, 0.90, 1.00],
  [8,   0x2bb8d4, 0x3cc4dc, 0.010, 0.98, 0.84, 0.90],
  [20,  0x1790b0, 0x2299b8, 0.015, 0.86, 0.72, 0.62],
  [40,  0x0a3a5c, 0x0f4f78, 0.026, 0.66, 0.56, 0.25],
  [70,  0x0a1f45, 0x0d2a5a, 0.034, 0.52, 0.46, 0.06],
  [140, 0x050b24, 0x070f33, 0.045, 0.40, 0.38, 0.00]]);
const OC_AMB_SUAVIZACAO = 2.2;   // 1/s: quão rápido a cor segue a profundidade (sem "salto" ao mergulhar)
const OC_SUP_N = 25, OC_SUP_LADO = 240, OC_SUP_AMP = 0.09;   // superfície: grade 25×25 (passo 10 u), ±120 u, onda de 0,09 u
const OC_RAIOS_POR_TIER = Object.freeze({ fraco: 5, medio: 8, forte: 12 }), OC_RAIO_PERIODO = 80, OC_RAIO_COMPR = 50, OC_RAIO_PROF_MAX = 55;
const OC_PART_POR_TIER = Object.freeze({ fraco: 90, medio: 140, forte: 200 }), OC_PART_CAIXA = Object.freeze([24, 14, 24]);   // meia-caixa x,y,z em torno do avatar
function _ocMix(a, b, t){ return a + (b - a) * t; }
function _ocMixHex(a, b, t){ const r = _ocMix((a >> 16) & 255, (b >> 16) & 255, t), g = _ocMix((a >> 8) & 255, (b >> 8) & 255, t), bl = _ocMix(a & 255, b & 255, t); return ((Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl)) >>> 0; }
// PURO: cor/luz alvo para uma profundidade (u, ≥0). → { fundo, fog (hex), dens, amb, hemi, sol }
function ambientePorProfundidadeOC(prof){
  const P = OC_AMB_PARADAS, p = Math.max(0, +prof || 0); let k = 0; while(k < P.length - 2 && p > P[k + 1][0]) k++;
  const a = P[k], b = P[k + 1], t = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0] || 1)));
  return { fundo: _ocMixHex(a[1], b[1], t), fog: _ocMixHex(a[2], b[2], t), dens: _ocMix(a[3], b[3], t), amb: _ocMix(a[4], b[4], t), hemi: _ocMix(a[5], b[5], t), sol: _ocMix(a[6], b[6], t) };
}
// PURO: altura da onda (u) em (x,z) no tempo t — soma de 3 senos de comprimento 30–70 u (sem textura)
function ondaSuperficieOC(x, z, t){ return OC_SUP_AMP * (0.5 * Math.sin(x * 0.11 + t * 0.9) + 0.3 * Math.sin(z * 0.15 - t * 0.7 + 1.3) + 0.2 * Math.sin((x + z) * 0.09 + t * 1.3 + 2.1)); }
function _ocWrap(v, centro, periodo){ const h = periodo / 2; let d = (v - centro) % periodo; if(d > h) d -= periodo; else if(d < -h) d += periodo; return d; }//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const OC_FLORA_RAIO_ATIVO = 110, OC_FLORA_SALTO = 14, OC_FLORA_ESCALA_TIER = Object.freeze({ fraco: 0.5, medio: 0.75, forte: 1 });
// espécie → [arquétipo, cor, altura mín, altura máx, largura relativa]
const OC_FLORA_TIPOS = Object.freeze({
  alga_curta: ['lamina', 0x3fae5a, 0.5, 1.2, 0.5], alga_gigante: ['lamina', 0x2f8f4e, 3.5, 7, 0.8], alga_luminosa: ['lamina', 0x7dffb0, 0.8, 1.8, 0.5], planta_balanco: ['lamina', 0x59c26b, 1.5, 3, 0.6], capim_marinho: ['lamina', 0x8fd06a, 0.4, 0.9, 0.35],
  coral_ramificado: ['ramo', 0xff7a6a, 0.8, 2.2, 0.9], coral_incrustado: ['disco', 0xe08aa8, 0.15, 0.35, 1.6], coral_cerebro: ['domo', 0xf2a65a, 0.6, 1.4, 1.1], esponja: ['domo', 0xd9c04a, 0.5, 1.2, 0.8],
  coral_leque: ['leque', 0xc86ad9, 1.0, 2.2, 1.2], coral_mesa: ['leque', 0xf0c14a, 0.6, 1.4, 1.5], anemona: ['domo', 0xff7ad0, 0.4, 0.9, 0.9], concha_grande: ['domo', 0xf4e6d2, 0.5, 1.1, 1.2],
  cristal_azul: ['cristal', 0x6ad8ff, 0.8, 2.4, 0.5], cristal_verde: ['cristal', 0x6affb8, 0.8, 2.4, 0.5], tapete_bacteriano: ['disco', 0xe8d9a0, 0.05, 0.12, 2.4], rocha_incandescente: ['domo', 0xff6a2a, 0.5, 1.4, 1.0] });
const OC_FLORA_ARQUETIPOS = Object.freeze(['lamina', 'ramo', 'domo', 'leque', 'cristal', 'disco']);
function _ocGeoArquetipo(a){   // altura unitária, base em y=0
  let g;
  if(a === 'lamina'){ g = new THREE.ConeGeometry(0.22, 1, 4, 1); g.translate(0, 0.5, 0); }
  else if(a === 'ramo'){ g = new THREE.ConeGeometry(0.4, 1, 5, 1); g.translate(0, 0.5, 0); }
  else if(a === 'domo'){ g = new THREE.SphereGeometry(0.5, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2); }
  else if(a === 'leque'){ g = new THREE.CylinderGeometry(0.5, 0.18, 1, 8, 1); g.translate(0, 0.5, 0); }
  else if(a === 'cristal'){ g = new THREE.OctahedronGeometry(0.5, 0); g.translate(0, 0.5, 0); }
  else { g = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1); g.translate(0, 0.5, 0); }   // disco
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const OC_EST_MAX_PECAS = 70, OC_EST_ENTERRA = 1.5;
const OC_EST_COR = Object.freeze({ pedra: 0x8f9fa8, pedraEsc: 0x4a5663, madeira: 0x7a5230, madeiraEsc: 0x4d3320, metal: 0x6b7480, brasa: 0xff6a22, cristalAzul: 0x6ad8ff, cristalVerde: 0x6affb8, areia: 0xe9d9a4, rocha: 0x5b4f63, musgo: 0x4e8a5c, vela: 0xd9cfae, coralA: 0xff7a6a, coralB: 0xf0c14a, coralC: 0xc86ad9 });
// peça = { k:'caixa'|'cil'|'cone'|'esf', x,y,z (locais; y = BASE para caixa/cil/cone, CENTRO para esf), sx,sy,sz (escala: cil/cone sx=diâmetro), yaw,pitch,roll, cor, ancora }
function _pc(k, x, y, z, sx, sy, sz, cor, o){ o = o || {}; return { k: k, x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, yaw: o.yaw || 0, pitch: o.pitch || 0, roll: o.roll || 0, cor: cor, ancora: !!o.ancora }; }
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const OC_CORR_VIS_POR_TIER = Object.freeze({ fraco: 40, medio: 70, forte: 110 }), OC_CORR_VIS_CAIXA = Object.freeze([22, 10, 22]), OC_CORR_VIS_MARGEM = 26, OC_CORR_VIS_TOAST_CD = 10;
// PURA: comprimento (u) do risco para uma força de corrente (u/s): 0,5 → 3,2 (cresce com a força)
function comprimentoRiscoCorrenteOC(mag){ return Math.max(0, Math.min(3.2, 0.5 + 0.75 * (+mag || 0))); }
// PURA: intensidade 0..1 do risco (0 abaixo de 0,1 u/s; 1 a partir de 1,6 u/s)
function intensidadeRiscoCorrenteOC(mag){ return Math.max(0, Math.min(1, ((+mag || 0) - 0.1) / 1.5)); }
// PURA: o ponto (x,z) está a menos de raio+margem de algum volume de corrente do layout?
function pertoDeCorrenteOC(L, x, z){
  if(!L || !L.correntes) return false;
  for(let i = 0; i < L.correntes.length; i++){ const k = L.correntes[i]; if(Math.hypot(x - k.x, z - k.z) < k.raio + OC_CORR_VIS_MARGEM) return true; }
  if(L.correntesTemp) for(let i = 0; i < L.correntesTemp.length; i++){ const k = L.correntesTemp[i]; if(Math.hypot(x - k.x, z - k.z) < k.raio + OC_CORR_VIS_MARGEM) return true; }   // [OC9b-2c]
  return false;
}
// PURA: texto do aviso (ou null) para o estado/tipo da corrente total
function mensagemAvisoCorrenteOC(estado, tipo){
  if(estado !== 'forte') return null;
  return tipo === 'vertical' ? '🌀 Corrente vertical forte! Use Subir/Descer para sair dela.' : '🌀 Corrente forte! Nade contra ela ou saia do redemoinho.';
}
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const OC_MORDIDA_OXIGENIO = 0.12, OC_MORDIDA_PISO = 0.15, OC_MORDIDA_INVUL = 1.2, OC_MORDIDA_IMPACTO = 0.4, OC_MORDIDA_VEL = 4.0, OC_ALERTA_TOAST_CD = 8;
function empurraoMordidaOC(t, n, pontos){   // PURA: velocidade (vx, vy, vz) que afasta o avatar do tubarão; horizontal + leve subida
  let dx = n.x - t.x, dz = n.z - t.z; const dh = Math.hypot(dx, dz);
  if(dh < 1e-6){ dx = Math.sin(t.yaw); dz = Math.cos(t.yaw); } else { dx /= dh; dz /= dh; }
  const v = OC_MORDIDA_VEL + 0.8 * Math.max(0, (+pontos || 1) - 1);
  return { vx: dx * v, vy: 0.8, vz: dz * v };
}
function perdaOxigenioMordidaOC(valor, max, pontos){   // PURA: novo valor do ar após a mordida (nunca abaixo do piso; nunca aumenta)
  const piso = OC_MORDIDA_PISO * max, novo = valor - Math.max(1, +pontos || 1) * OC_MORDIDA_OXIGENIO * max;
  return valor <= piso ? valor : Math.max(piso, novo);
}
function flashMordidaOceanoOC(){
  try{
    let el = document.getElementById('flash-mordida-oceano-oc');
    if(!el){ el = document.createElement('div'); el.id = 'flash-mordida-oceano-oc'; el.style.cssText = 'position:fixed;inset:0;z-index:24;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(255,40,40,0) 35%,rgba(255,30,30,.75) 100%)'; document.body.appendChild(el); }
    el.style.transition = 'none'; el.style.opacity = '1'; void el.offsetWidth; el.style.transition = 'opacity .7s ease-out'; el.style.opacity = '0';
    if(navigator.vibrate) navigator.vibrate(90);
  }catch(e){}
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const OC_MAX_HOSTIS = 2, OC_HOSTIL_DIST_ENTRADA = 40;
const OC_HOSTIL_PAL = Object.freeze({ enguia: Object.freeze([0x5f7f3a, 0xc9c27a, 0x4a6530]), criatura_abissal: Object.freeze([0x2d2640, 0x6b5a8a, 0xffe680]) });
function pecasHostilOC(especie){   // PURA: peças (frente +z) no tamanho final da espécie
  const pal = OC_HOSTIL_PAL[especie]; if(!pal) return null;
  if(especie === 'enguia'){
    const P = []; for(let i = 0; i < 6; i++){ const z = 0.9 - i * 0.4, r = 0.13 - i * 0.012; P.push({ t: 'e', p: [0, 0, z], s: [r, r, 0.26], cor: pal[i % 2 ? 1 : 0] }); }
    P.push({ t: 'e', p: [0, 0.02, 1.2], s: [0.16, 0.14, 0.24], cor: pal[0] }, { t: 'k', p: [0, 0.1, 0.2], s: [0.03, 0.2, 0.8], cor: pal[2] }, { t: 'e', p: [0.07, 0.07, 1.3], s: [0.03, 0.03, 0.03], cor: 0xfff2a0 }, { t: 'e', p: [-0.07, 0.07, 1.3], s: [0.03, 0.03, 0.03], cor: 0xfff2a0 });
    return P;
  }
  return [
    { t: 'e', p: [0, 0, 0], s: [0.75, 0.65, 0.95], cor: pal[0] }, { t: 'e', p: [0, -0.2, 0.55], s: [0.6, 0.3, 0.55], cor: pal[1] },
    { t: 'k', p: [0.28, -0.32, 0.95], s: [0.07, 0.3, 0.07], cor: 0xf2f2e8 }, { t: 'k', p: [-0.28, -0.32, 0.95], s: [0.07, 0.3, 0.07], cor: 0xf2f2e8 }, { t: 'k', p: [0, -0.34, 1.05], s: [0.07, 0.3, 0.07], cor: 0xf2f2e8 },
    { t: 'y', eixo: 'z', p: [0, 0.5, 0.2], s: [0.025, 0.025, 0.9], cor: pal[1] }, { t: 'e', p: [0, 0.5, 1.15], s: [0.12, 0.12, 0.12], cor: pal[2] },
    { t: 'e', p: [0.36, 0.2, 0.8], s: [0.1, 0.1, 0.1], cor: 0xffe680 }, { t: 'e', p: [-0.36, 0.2, 0.8], s: [0.1, 0.1, 0.1], cor: 0xffe680 },
    { t: 'k', p: [0, 0.05, -0.9], s: [0.04, 0.5, 0.4], cor: pal[1] }
  ];
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
const OC_TESOURO_PECAS = Object.freeze({
  cristais: [{ t: 'k', p: [0, -0.3, 0], s: [0.28, 0.72, 0.28], cor: 0xe6f8ff }, { t: 'k', p: [0.2, -0.3, 0.06], s: [0.18, 0.46, 0.18], cor: 0xc9ecff }, { t: 'k', p: [-0.19, -0.3, -0.07], s: [0.16, 0.4, 0.16], cor: 0xd8f2ff }],
  conchas: [{ t: 'e', p: [0, -0.12, 0], s: [0.42, 0.2, 0.34], cor: 0xf4e6d2 }, { t: 'e', p: [0, -0.04, 0.02], s: [0.3, 0.14, 0.24], cor: 0xf2b6a0 }],
  fragmentos: [{ t: 'k', p: [0, 0, 0], s: [0.24, 0.36, 0.24], cor: 0xb8a0ff }, { t: 'k', p: [0, 0, 0], s: [0.24, -0.36, 0.24], cor: 0x9a82ee }],
  materiais: [{ t: 'k', p: [0, -0.3, 0], s: [0.12, 0.7, 0.12], cor: 0x7dffb0 }, { t: 'k', p: [0.14, -0.3, 0.04], s: [0.1, 0.5, 0.1], cor: 0x5fe898 }, { t: 'k', p: [-0.13, -0.3, -0.05], s: [0.1, 0.44, 0.1], cor: 0x9affc4 }],
  baus: [{ t: 'c', p: [0, -0.15, 0], s: [0.7, 0.34, 0.46], cor: 0x8a5a2b }, { t: 'c', p: [0, 0.07, 0], s: [0.72, 0.12, 0.48], cor: 0xa8742f }, { t: 'c', p: [0, 0, 0.25], s: [0.1, 0.16, 0.05], cor: 0xffd24a }],
  raros: [{ t: 'k', p: [0, 0, 0], s: [0.32, 0.42, 0.32], cor: 0xffe27a }, { t: 'k', p: [0, 0, 0], s: [0.32, -0.42, 0.32], cor: 0xf0c040 }]
});
const OC_TESOURO_TOM = Object.freeze({ azul: [0.45, 0.85, 1.0], verde: [0.45, 1.0, 0.7], neutro: [1, 1, 1] });
const OC_TESOURO_BOB = 0.12, OC_TESOURO_GIRO = 0.8, OC_TESOURO_AVISO_CD = 8;
// [OC8-2] BAÚS DE ESTRUTURA: até 3 estruturas (ruínas, naufrágios, caverna, aglomerado de cristal) guardam 1 tesouro PREMIUM (pagamento ×2 de estrelas e ×1,5 de itens, regras da CS15), escondido DENTRO do raio da estrutura.
// Posição determinística (hash da seed + índice da estrutura): precisa estar livre de peças (esfera 0,9 u, no chão e 1,2 u acima) e ser ALCANÇÁVEL: uma aproximação em linha reta feita com o MESMO `resolverMovimentoOceanoOC` do nado
// (passos de 1 u, colisores reais de estruturas e flora) tem de chegar a ≤ 1,2 u do tesouro por alguma das 8 direções — condição suficiente (o jogador pode contornar). Sem posição válida → a estrutura não guarda nada.
const OC_TESOURO_EST_MAX = 3, OC_TESOURO_EST_TENTATIVAS = 14, OC_TESOURO_EST_FOLGA = 0.9, OC_TESOURO_EST_ALCANCE = 1.2;
const OC_TESOURO_EST_TIPOS = Object.freeze({ templo: 'baus', torre: 'baus', portao: 'baus', estatua: 'baus', cidade_abandonada: 'baus', navio: 'baus', navio_enterrado: 'baus', navio_naufrago: 'baus', caverna_aberta: 'fragmentos', aglomerado_cristal: 'cristais' });
// PURA: chave de recompensa do baú de uma estrutura (ou null se o tipo não guarda). `h` 0..1 decide naufrágio raro a partir da visita 3.
function chaveTesouroEstruturaOC(tipo, visita, h){
  const b = OC_TESOURO_EST_TIPOS[tipo]; if(!b) return null;
  if((tipo === 'navio' || tipo === 'navio_enterrado' || tipo === 'navio_naufrago') && visita >= 3 && h < 0.5) return 'raros';
  if(tipo === 'caverna_aberta' && visita >= 3) return 'raros';
  return b;
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const OC_DESAFIOS = true;   // chave para desligar todos os desafios
const OC_DESAFIO_ARG_N = 5, OC_DESAFIO_ARG_RAIO = 1.9, OC_DESAFIO_ARG_PASSA = 1.7, OC_DESAFIO_ARG_TEMPO = 16, OC_DESAFIO_ARG_TENTATIVAS = 16, OC_DESAFIO_ARG_RECOMP_DIST = 3.2;
const OC_DESAFIO_ARG_ESPACO = [6.5, 8.5], OC_DESAFIO_ARG_PROF = [6, 16], OC_DESAFIO_ARG_DIST_ENTRADA = [20, 90], OC_DESAFIO_AVISO_DIST = 14;
const OC_DESAFIO_TOM = Object.freeze({ pendente: [0.35, 0.5, 0.75], proxima: [1, 0.9, 0.3], feita: [0.4, 1, 0.6] });
const OC_DESAFIO_PECAS = Object.freeze({ argola: (function(){ const a = []; for(let i = 0; i < 10; i++){ const g = i / 10 * Math.PI * 2; a.push({ t: 'e', p: [+(Math.cos(g) * OC_DESAFIO_ARG_RAIO).toFixed(3), +(Math.sin(g) * OC_DESAFIO_ARG_RAIO).toFixed(3), 0], s: [0.34, 0.34, 0.3], cor: 0xffffff }); } return a; })() });
function _ocDesafioLerp(a, b, k){ return a + (b - a) * k; }
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const OC_EV_CARENCIA = 40, OC_EV_INTERVALO_BASE = 70, OC_EV_INTERVALO_MIN = 35, OC_EV_RETRY = 12, OC_EV_FOLGA_FUNDO = 2, OC_EV_TENTATIVAS = 10;
const OC_EVENTO_CFG = Object.freeze({
  cardume_migratorio: Object.freeze({ cat: 'fauna',    zonas: ['agua_rasa', 'recife', 'media'],  regioes: null, minVisita: 1, peso: 1.0, dur: [25, 40], raio: 10, dist: [30, 60], vel: [4, 5.5] }),
  baleia_passando:    Object.freeze({ cat: 'grande',   zonas: ['media', 'profunda', 'abismo'],   regioes: null, minVisita: 2, peso: 0.5, dur: [40, 60], raio: 14, dist: [45, 80], vel: [2.5, 3.5] }),
  raios_de_luz:       Object.freeze({ cat: 'ambiente', zonas: ['agua_rasa', 'recife'],             regioes: null, minVisita: 1, peso: 0.8, dur: [20, 30], raio: 25, dist: [0, 0] }),
  brilho_biolumi:     Object.freeze({ cat: 'ambiente', zonas: ['profunda', 'abismo'],              regioes: null, minVisita: 1, peso: 0.7, dur: [30, 45], raio: 30, dist: [0, 0] }),
  chuva_de_bolhas:    Object.freeze({ cat: 'ambiente', zonas: ['agua_rasa', 'recife', 'media', 'profunda', 'abismo'], regioes: ['fonte_termal', 'area_vulcanica', 'caverna_marinha'], minVisita: 1, peso: 0.9, dur: [15, 25], raio: 12, dist: [0, 12] }),
  tremor_vulcanico:   Object.freeze({ cat: 'ambiente', zonas: ['recife', 'media', 'profunda', 'abismo'], regioes: ['area_vulcanica'], minVisita: 2, peso: 0.5, dur: [8, 14], raio: 60, dist: [0, 0] }),
  corrente_subita:    Object.freeze({ cat: 'corrente', zonas: ['recife', 'media', 'profunda'],      regioes: null, minVisita: 2, peso: 0.6, dur: [20, 30], raio: 12, dist: [10, 20] })
});
const OC_EVENTO_IDS = Object.freeze(Object.keys(OC_EVENTO_CFG));
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
const OC_EV_PERMITIDOS_B1 = Object.freeze(['cardume_migratorio', 'baleia_passando']);
const OC_EV_CARDUME_N = 24, OC_EV_FADE = 2.5;
const OC_EV_PECAS_PEIXE = Object.freeze([
  { t: 'e', p: [0, 0, 0], s: [0.16, 0.14, 0.45], cor: 0xbfe3f2 }, { t: 'e', p: [0, 0.07, 0.1], s: [0.08, 0.06, 0.25], cor: 0xeaf7fb },
  { t: 'k', eixo: 'z', p: [0, 0, -0.4], s: [0.12, 0.1, -0.28], cor: 0x6fb4d4 }
]);
const OC_EV_PECAS_BALEIA = Object.freeze([
  { t: 'e', p: [0, 0, 0], s: [1.7, 1.6, 5.5], cor: 0x4f6f8f }, { t: 'e', p: [0, -0.55, 0.6], s: [1.45, 1.1, 4.6], cor: 0xc9d6e2 }, { t: 'e', p: [0, 0.05, 4.6], s: [1.3, 1.2, 1.8], cor: 0x4f6f8f },
  { t: 'k', eixo: 'z', p: [0, 0, -4.8], s: [1.2, 0.9, -4.5], cor: 0x486885 }, { t: 'c', p: [0, 0.2, -8.9], s: [3.6, 0.16, 1.1], cor: 0x3f5b78 },
  { t: 'e', p: [1.9, -1, 2], s: [1.3, 0.15, 0.6], cor: 0x3f5b78 }, { t: 'e', p: [-1.9, -1, 2], s: [1.3, 0.15, 0.6], cor: 0x3f5b78 },
  { t: 'e', p: [0.95, 0.15, 5.6], s: [0.12, 0.12, 0.08], cor: 0x101820 }, { t: 'e', p: [-0.95, 0.15, 5.6], s: [0.12, 0.12, 0.08], cor: 0x101820 }
]);
const OC_EV_TOAST = Object.freeze({ cardume_migratorio: '🐟 Um cardume migratório está passando!', baleia_passando: '🐋 Uma baleia está passando por perto!' });
function fadeEventoOC(ev, t){ const f = Math.min((t - ev.inicio) / OC_EV_FADE, (ev.inicio + ev.duracao - t) / OC_EV_FADE); const x = Math.max(0, Math.min(1, f)); return x * x * (3 - 2 * x); }//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
const OC_EVA_TIPOS = Object.freeze(['raios_de_luz', 'brilho_biolumi', 'chuva_de_bolhas']);
const OC_EVA_RAIOS_POR_TIER = Object.freeze({ fraco: 3, medio: 5, forte: 7 }), OC_EVA_FIOS = 4, OC_EVA_RAIO_COMP = Object.freeze([10, 18]), OC_EVA_RAIO_INCL = 0.22, OC_EVA_RAIO_MIN = 3;
const OC_EVA_BRILHO_POR_TIER = Object.freeze({ fraco: 40, medio: 70, forte: 110 }), OC_EVA_BOLHAS_POR_TIER = Object.freeze({ fraco: 30, medio: 50, forte: 80 });
const OC_EVA_BOLHA_ALTURA = 24, OC_EVA_BOLHA_CICLO = Object.freeze([9, 16]), OC_EVA_BOLHA_ABAIXO = 12;
const OC_EVA_TOAST = Object.freeze({ raios_de_luz: '☀️ Raios de luz atravessam a água!', brilho_biolumi: '✨ A água começa a brilhar ao seu redor!', chuva_de_bolhas: '🫧 Bolhas sobem do fundo por aqui!' });
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
function posicaoBolhaEventoOC(col, b, t){
  const p = (((t / b.ciclo + b.fase) % 1) + 1) % 1, w = 0.12 + 0.3 * p;
  return { x: b.x + Math.sin(t * 1.7 + b.fase * 40) * w, y: col.bottom + (col.top - col.bottom) * p, z: b.z + Math.cos(t * 1.3 + b.fase * 31) * w, a: Math.max(0, Math.min(1, p / 0.08, (1 - p) / 0.12)) };
}
function _ocEvaPontos(n, tamanho){
  const pos = new Float32Array(n * 3), cor = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: tamanho, sizeAttenuation: true, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.frustumCulled = false; m.renderOrder = 4; m.visible = false; return { mesh: m, pos: pos, cor: cor, n: n };
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
const OC_CSUB_AMORT = 3, OC_CSUB_TOAST = Object.freeze({ linear: '🌀 Uma corrente súbita surgiu por perto!', vertical: '🌀 Uma corrente vertical súbita surgiu por perto!', circular: '🌀 Um redemoinho súbito surgiu por perto!' });
// PURA: evento → volume temporário (formato de `L.correntes` + `ang`, `sinal`, `mult`); mult começa em 0 (sem pop)
function volumeCorrenteSubitaOC(ev){
  if(!ev || ev.tipo !== 'corrente_subita') return null;
  const ang = +ev.angulo || 0;
  return { id: 'x' + (ev.indice | 0), tipo: (ev.corrente === 'vertical' || ev.corrente === 'circular') ? ev.corrente : 'linear', x: ev.x, y: ev.y, z: ev.z, raio: ev.raio, forca: ev.forca === 2 ? 2 : 1, ang: ang, sinal: ang < Math.PI ? 1 : -1, mult: 0, temp: true, evId: ev.id };
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function resumoCorrenteSubitaEventoOC(E){ const C = E && E.csub; return C ? { ativa: !!C.vol, tipo: C.vol ? C.vol.tipo : null, forca: C.vol ? C.vol.forca : 0, mult: C.vol ? +C.vol.mult.toFixed(3) : 0, maxMult: +C.maxMult.toFixed(3), iniciados: C.iniciados, toasts: C.toasts, quadros: C.quadros, silenciados: C.silenciados } : null; }
// ===== fim [OC9b-2c] =====
// Um miniboss por oceano (o escolhido pelo DNA em `dna.miniboss`, OC1). Este bloco só tem DADOS e LÓGICA: onde fica a arena, estado do chefe e máquina de estados com ataques TELEGRAFADOS.
// Não desenha (OC9c-2), não causa dano real (OC9c-3 liga ao oxigênio/mordida da OC7b-2), não salva derrota (OC10). Mesmo seed+visita = mesmo plano e mesma sequência de ataques.
// Regras de justiça (valores ASSUMIDOS, calibrar no teste real): vel de perseguição < nado (4 u/s); toda investida/onda tem aviso (telegrafando) e a investida trava o alvo no início (dá pra desviar de lado);
// o chefe só é golpeável quando EXAUSTO (depois de um ataque); 3 fases por vida restante (2/3 e 1/3); se o jogador foge longe da arena, o chefe recua e se cura só até o piso da fase atual.
const OC_MB_DIST_ENTRADA = 90, OC_MB_ACORDA = 1.15, OC_MB_DESISTE = 2.2, OC_MB_ALERTA = 1.2, OC_MB_INVUL = 0.6, OC_MB_ALCANCE_GOLPE = 4.2, OC_MB_CURA = 0.5, OC_MB_VEL_VERT = 2.2, OC_MB_TENTATIVAS = 24, OC_MB_DESNIVEL_MAX = 12;
const OC_MB_CFG = Object.freeze({
  guardiao_do_recife:     Object.freeze({ nome: 'Guardião do Recife',      raio: 22, profMin: 8,  hp: 6,  vel: 2.6, investida: 6.0, alcance: 3.2, onda: 5.5, dano: 1, tel: [1.5, 1.3, 1.1], exausto: [3.6, 3.0, 2.4], pausa: [2.2, 1.8, 1.4], ataques: [['investida'], ['investida', 'onda'], ['onda', 'investida', 'investida']] }),
  serpente_das_correntes: Object.freeze({ nome: 'Serpente das Correntes',  raio: 28, profMin: 12, hp: 8,  vel: 3.0, investida: 6.5, alcance: 3.4, onda: 5.5, dano: 1, tel: [1.4, 1.2, 1.0], exausto: [3.4, 2.8, 2.3], pausa: [2.0, 1.6, 1.3], ataques: [['investida'], ['investida', 'investida', 'onda'], ['investida', 'onda']] }),
  colosso_coralino:       Object.freeze({ nome: 'Colosso Coralino',        raio: 26, profMin: 10, hp: 10, vel: 1.8, investida: 5.0, alcance: 4.0, onda: 6.5, dano: 2, tel: [1.8, 1.6, 1.4], exausto: [4.0, 3.4, 2.8], pausa: [2.6, 2.2, 1.8], ataques: [['onda'], ['onda', 'investida'], ['onda', 'onda', 'investida']] }),
  guardiao_abissal:       Object.freeze({ nome: 'Guardião Abissal',        raio: 34, profMin: 14, hp: 12, vel: 2.4, investida: 6.0, alcance: 3.6, onda: 6.0, dano: 2, tel: [1.6, 1.4, 1.2], exausto: [3.6, 3.0, 2.4], pausa: [2.2, 1.8, 1.5], ataques: [['investida'], ['investida', 'onda'], ['onda', 'investida']] })
});
function _ocMbDist3(a, b){ return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z)); }
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
function faseMinibossOC(hp, hpMax){ const r = hpMax > 0 ? Math.max(0, Math.min(1, hp / hpMax)) : 0; return r <= 1 / 3 ? 3 : (r <= 2 / 3 ? 2 : 1); }
function criarMinibossOC(plano){
  const a = plano.arena, c = plano.cfg;
  return { id: plano.id, seed: plano.seed, visita: plano.visita, cfg: c, arena: a, estado: 'dormindo', t: 0, ciclo: 0, hp: c.hp, hpMax: c.hp, fase: 1, invul: 0,
    x: a.x, y: a.y, z: a.z, yaw: 0, ataque: null, alvo: null, dirX: 0, dirY: 0, dirZ: 0, restante: 0, acertou: false, exaustoDur: 0, curaAcc: 0,
    stats: { acordou: 0, ataques: 0, acertos: 0, golpes: 0, desistiu: 0 } };
}
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function _ocMbBanda(m, fundo){ const lo = -fundo + 2.5; let hi = -fundo + Math.min(9, fundo - 3); if(hi < lo + 0.5) hi = lo + 0.5; return { lo: lo, hi: hi }; }
function _ocMbMover(m, dx, dy, dz, passo, limite){   // anda `passo` na direção (dx,dy,dz) e mantém o chefe a ≤ limite do centro da arena (horizontal)
  const n = Math.sqrt(dx * dx + dy * dy + dz * dz); if(!(n > 1e-6) || !(passo > 0)) return;
  const k = Math.min(passo, n) / n; m.x += dx * k; m.y += dy * k; m.z += dz * k;
  const hx = m.x - m.arena.x, hz = m.z - m.arena.z, h = Math.hypot(hx, hz); if(h > limite){ m.x = m.arena.x + hx / h * limite; m.z = m.arena.z + hz / h * limite; }
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function resumoMinibossOC(m){ return m ? { id: m.id, estado: m.estado, fase: m.fase, hp: m.hp, hpMax: m.hpMax, x: +m.x.toFixed(1), y: +m.y.toFixed(1), z: +m.z.toFixed(1), ataque: m.ataque, ciclo: m.ciclo, stats: Object.assign({}, m.stats) } : null; }
// ===== fim [OC9c-1] =====
// Protótipo aprovado por Rogério no Three.js 3D Viewer (3-10-26): caranguejo-coral rechonchudo, estilo Mario (cores vivas, olhos grandes). Mesmo formato de peças das criaturas da OC6c-2 (`OC_CRIATURA_PECAS`):
// { t:'c'|'e'|'k'|'y', p:[x,y,z], s:[sx,sy,sz], cor, eixo?:'z' }, frente = +z, 1 unidade = 1 u do mundo. Poses: 'dormindo' (olhos fechados, baixo), 'normal' (perseguindo/alerta), 'telegrafando' (erguido, garras
// no alto, olhos vermelhos — AVISO do ataque) e 'exausto' (achatado, olhos em X, língua, estrelas — JANELA DE GOLPE). Só o Guardião do Recife tem modelo; os outros 3 chefes (OC9c-2c+) retornam null.
// Cada pose é uma geometria própria (montada 1x por função PURA); a ligação (OC9c-2c) troca qual malha fica visível conforme `m.estado`. Escala visual `esc` (padrão 1) fica separada do raio de acerto do núcleo (OC9c-1).
const OC_MB_POSES = Object.freeze(['dormindo', 'normal', 'telegrafando', 'exausto']);
const OC_MB_CORES_GR = Object.freeze({ laranja: 0xff7a2f, laranja2: 0xff9a4d, barriga: 0x2fd3c4, branco: 0xffffff, preto: 0x1b1030, rosa: 0xff5fa2, amarelo: 0xffd93d, roxo: 0xa56bff, verde: 0x4be08a, lingua: 0xff8fb8, vermelho: 0xd01c3c });
function poseVisualMinibossOC(estado){   // estado do núcleo (OC9c-1) → pose visual
  if(estado === 'dormindo' || estado === 'recuando') return 'dormindo';
  if(estado === 'telegrafando' || estado === 'atacando') return 'telegrafando';
  if(estado === 'exausto' || estado === 'derrotado') return 'exausto';
  return 'normal';   // alerta, perseguindo
}
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
function atualizarHudMinibossOC(B){   // linha de vida dentro do HUD de oxigênio (que já some ao sair do oceano); B=null esconde
  let row = null;
  try{
    const hud = document.getElementById('hud-oxigenio-oceano-oc'); if(!hud) return;
    row = hud.querySelector('.boss-oc');
    const mostrar = !!(B && B.m && B.m.estado !== 'dormindo' && B.m.estado !== 'recuando' && !(B.m.estado === 'derrotado' && !B.derrotado));
    if(!mostrar){ if(row) row.style.display = 'none'; return; }
    if(!row){ row = document.createElement('div'); row.className = 'boss-oc'; row.style.cssText = 'margin-top:6px;padding-top:5px;border-top:1px solid rgba(255,255,255,.25)'; row.innerHTML = '<div class="rb"></div><div style="height:8px;margin-top:3px;border-radius:4px;background:rgba(255,255,255,.2);overflow:hidden"><div class="bb" style="height:100%;width:100%"></div></div>'; hud.appendChild(row); }
    const m = B.m, f = Math.max(0, Math.min(1, m.hp / m.hpMax)), cansado = m.estado === 'exausto', ames = m.estado === 'telegrafando';
    row.style.display = 'block';
    row.querySelector('.rb').textContent = (m.estado === 'derrotado' ? '🏆 ' : (cansado ? '💫 ' : (ames ? '⚠️ ' : '👹 '))) + B.plano.nome + (cansado ? ' — ATAQUE AGORA!' : '');
    const b = row.querySelector('.bb'); b.style.width = (f * 100) + '%'; b.style.background = cansado ? '#ffe14f' : '#ff5a5a';
  }catch(x){}
}
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
const OC_DESC_RAIO_FAUNA = 26, OC_DESC_RAIO_ESTR_EXTRA = 14, OC_DESC_INTERVALO = 0.5, OC_DESC_MAX_ESP = 40, OC_DESC_MAX_EST = 30, OC_DESC_MAX_REG = 20;
const OC_DESC_NOMES = Object.freeze({ peixe_luminoso: 'Peixe-luminoso', cardume_colorido: 'Cardume colorido', tartaruga: 'Tartaruga', arraia: 'Arraia', polvo_pequeno: 'Polvo pequeno', cavalo_marinho: 'Cavalo-marinho', agua_viva: 'Água-viva', caranguejo: 'Caranguejo',
  peixe_cristal: 'Peixe-cristal', criatura_coral: 'Criatura de coral', enguia: 'Enguia', filtradora_gigante: 'Filtradora gigante', criatura_abissal: 'Criatura abissal', peixe_termal: 'Peixe-termal', tubarao_patrulheiro: 'Tubarão-patrulheiro',
  tubarao_cacador: 'Tubarão-caçador', tubarao_territorial: 'Tubarão-territorial', tubarao_profundo: 'Tubarão-profundo', tubarao_raro: 'Tubarão raro' });
function nomeDescobertaOC(id){ const t = OC_DESC_NOMES[id] || String(id || '').replace(/_/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); }
function _ocSvLista(a, ok, max){ const o = []; (Array.isArray(a) ? a : []).forEach(function(v){ if(typeof v === 'string' && v.length <= 40 && ok(v) && o.indexOf(v) < 0 && o.length < max) o.push(v); }); return o; }
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
const OC_MISSAO_REC = Object.freeze({ especies: 12, estruturas: 15, regioes: 12, profundidade: 15, tesouros: 12, chefe: 40 }), OC_MISSAO_BONUS = 25, OC_MISSAO_QTD = 3;
function _ocMsPl(n, um, varios){ return n + ' ' + (n === 1 ? um : varios); }
function tituloMissaoOC(tipo, meta, nomeChefe){
  if(tipo === 'especies') return 'Encontrar ' + _ocMsPl(meta, 'espécie marinha', 'espécies marinhas');
  if(tipo === 'estruturas') return 'Explorar ' + _ocMsPl(meta, 'estrutura submersa', 'estruturas submersas');
  if(tipo === 'regioes') return 'Visitar ' + _ocMsPl(meta, 'região', 'regiões') + ' do oceano';
  if(tipo === 'profundidade') return 'Chegar a ' + meta + ' u de profundidade';
  if(tipo === 'tesouros') return 'Coletar ' + _ocMsPl(meta, 'tesouro', 'tesouros');
  if(tipo === 'chefe') return 'Derrotar ' + (nomeChefe || 'o guardião da arena');
  return String(tipo);
}
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function criarEstadoMissoesOC(lista){ return { lista: (lista || []).map(function(m){ return Object.assign({ prog: 0, feita: false, paga: false }, m); }), vistos: { especies: [], estruturas: [], regioes: [] }, feitas: 0, bonus: false, bonusPago: false }; }
function _ocMsAvancar(est, m, novo, ev){   // sobe `prog` (nunca desce, nunca passa da meta) e registra o evento
  novo = Math.min(m.meta, novo); if(m.feita || novo <= m.prog) return;
  m.prog = novo; const e = { id: m.id, tipo: m.tipo, prog: m.prog, meta: m.meta, titulo: m.titulo, rec: m.rec, concluiu: false };
  if(m.prog >= m.meta){ m.feita = true; est.feitas++; e.concluiu = true; if(est.feitas >= est.lista.length && est.lista.length > 0) est.bonus = true; }
  ev.push(e);
}
function missoesDetOC(est, det){   // PURA: avista (especies/estruturas/regioes) + profundidade. → eventos [{id,tipo,prog,meta,titulo,rec,concluiu}]
  const ev = []; if(!est || !det) return ev;
  const somar = function(dest, lst){ (lst || []).forEach(function(x){ if(dest.indexOf(x) < 0) dest.push(x); }); };
  somar(est.vistos.especies, det.especies); somar(est.vistos.estruturas, det.estruturas); somar(est.vistos.regioes, det.regioes);
  est.lista.forEach(function(m){
    if(m.tipo === 'especies') _ocMsAvancar(est, m, est.vistos.especies.length, ev); else if(m.tipo === 'estruturas') _ocMsAvancar(est, m, est.vistos.estruturas.length, ev);
    else if(m.tipo === 'regioes') _ocMsAvancar(est, m, est.vistos.regioes.length, ev); else if(m.tipo === 'profundidade') _ocMsAvancar(est, m, Math.floor(+det.prof || 0), ev);
  }); return ev;
}
function missoesEventoOC(est, tipo, n){   // PURA: 'tesouros' (+n coletados) ou 'chefe' (+1)
  const ev = []; if(!est || !(n > 0)) return ev;
  est.lista.forEach(function(m){ if(m.tipo === tipo) _ocMsAvancar(est, m, m.prog + Math.floor(n), ev); }); return ev;
}
function textoProgressoMissaoOC(e){ return e.concluiu ? '✅ Missão cumprida: ' + e.titulo + ' (+' + e.rec + ' ⭐)' : '📜 ' + e.titulo + ' (' + e.prog + '/' + e.meta + ')'; }
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
const OC_GELO_FORCA = 2, OC_GELO_VEL = 22, OC_GELO_ALCANCE = 60, OC_GELO_DURACAO = 8, OC_GELO_DURACAO_CHEFE = 5, OC_ELEM_TOAST_CD = 4;
function primeiroAlvoNoSegmentoOC(alvos, x0, y0, z0, x1, y1, z1){   // PURA: alvo (esfera x,y,z,r) mais cedo no segmento → { alvo, t } ou null
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L2 = dx * dx + dy * dy + dz * dz; let melhor = null;
  for(let i = 0; i < alvos.length; i++){
    const a = alvos[i]; let t = L2 > 1e-9 ? ((a.x - x0) * dx + (a.y - y0) * dy + (a.z - z0) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(a.x - (x0 + dx * t), a.y - (y0 + dy * t), a.z - (z0 + dz * t));
    if(d <= a.r && (!melhor || t < melhor.t)) melhor = { alvo: a, t: t };
  }
  return melhor;
}
function _ocElEstado(s){
  if(!s.elemOC) s.elemOC = { bolas: [], blocos: [], lancadas: 0, apagadas: 0, congelados: 0, golpesChefe: 0, danoChefe: 0, ultToast: -99, geo: new THREE.IcosahedronGeometry(1, 1), mat: new THREE.MeshBasicMaterial({ color: 0xbdeeff, transparent: true, opacity: 0.45, depthWrite: false }) };
  return s.elemOC;
}
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
function alvosElementaisOC(s){   // esferas dos seres atingiveis pela bola de gelo (posicao atual)
  const A = [];
  if(s.tubaroes) s.tubaroes.lista.forEach(function(t){ A.push({ ref: t, k: 'tubarao', x: t.x, y: t.y, z: t.z, r: 2.8 }); });
  if(s.hostis) s.hostis.lista.forEach(function(t){ A.push({ ref: t, k: 'hostil', x: t.x, y: t.y, z: t.z, r: t.especie === 'enguia' ? 2.2 : 4.2 }); });
  if(s.criaturas) s.criaturas.lista.forEach(function(c){ A.push({ ref: c, k: 'criatura', x: c.x, y: c.y, z: c.z, r: 2.4 }); });
  if(s.cardumes) s.cardumes.lista.forEach(function(c){ A.push({ ref: c, k: 'cardume', x: c.x, y: +c.y || 0, z: c.z, r: 4.5 }); });
  const B = s.miniboss; if(B && B.m && B.m.estado !== 'derrotado' && B.G && B.G.grupo.visible) A.push({ ref: B.m, k: 'chefe', x: B.m.x, y: B.m.y, z: B.m.z, r: 9 });
  return A;
}
function _ocElCriarBloco(s, E, a, dur){
  const ref = a.ref; ref._geloT = dur; ref._geloTempo = s.tempo || 0;
  const mesh = new THREE.Mesh(E.geo, E.mat), r = a.r * 1.1; mesh.scale.setScalar(r); mesh.position.set(a.x, a.y, a.z); mesh.name = 'geloOC'; s.casca.add(mesh);
  E.blocos.push({ ref: ref, mesh: mesh, k: a.k }); E.congelados++;
}
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
const PM2_CFG = Object.freeze({
  minFrutas: 5, maxFrutas: 8, raioExaminar: 3.2, raioFechar: 6.5, distEntradaMin: 24, separacao: 12, distTesouroMin: 4, folgaTocar: 0.9, tentativas: 24,
  alturaFlutuar: 0.9, bob: 0.14, giro: 0.6, anelVitrine: Object.freeze([30, 80]),
  esconderijo: Object.freeze({ estrutura: 0.55, flora: 0.25 }),   /* o resto = aberto; "enterrada" so na PM4 (caranguejo escava) */
  etapaImplementada: 2, oferecerTodas: true,   /* true: oferece as 11 formas ja na PM2 (para testar o fluxo); false: so formas com etapa <= etapaImplementada */
  audio: Object.freeze({ descoberta: 'pm_fruta_descoberta', aceitar: 'pm_transformar' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM2_VISUAIS = Object.freeze({
  fruta:   [{ t: 'e', p: [0, 0, 0], s: [0.34, 0.38, 0.34], cor: 0xffffff }, { t: 'k', p: [0, 0.3, 0], s: [0.06, 0.16, 0.06], cor: 0xd8d8d8 }],
  concha:  [{ t: 'e', p: [0, -0.05, 0], s: [0.44, 0.2, 0.36], cor: 0xffffff }, { t: 'e', p: [0, 0.03, 0], s: [0.32, 0.14, 0.26], cor: 0xe2e2e2 }],
  semente: [{ t: 'e', p: [0, 0, 0], s: [0.2, 0.36, 0.2], cor: 0xffffff }, { t: 'k', p: [0, 0.3, 0], s: [0.2, 0.2, 0.2], cor: 0xdcdcdc }],
  ovo:     [{ t: 'e', p: [0, 0, 0], s: [0.3, 0.42, 0.3], cor: 0xffffff }, { t: 'e', p: [0.1, 0.1, 0.26], s: [0.08, 0.08, 0.05], cor: 0xd0d0d0 }, { t: 'e', p: [-0.12, -0.1, 0.24], s: [0.07, 0.07, 0.05], cor: 0xd0d0d0 }],
  perola:  [{ t: 'e', p: [0, 0.04, 0], s: [0.3, 0.3, 0.3], cor: 0xffffff }, { t: 'e', p: [0, -0.2, 0], s: [0.4, 0.12, 0.4], cor: 0xdadada }],
  cristal: [{ t: 'k', p: [0, -0.3, 0], s: [0.26, 0.8, 0.26], cor: 0xffffff }, { t: 'k', p: [0.2, -0.3, 0.05], s: [0.16, 0.5, 0.16], cor: 0xe8e8e8 }, { t: 'k', p: [-0.18, -0.3, -0.06], s: [0.14, 0.42, 0.14], cor: 0xf0f0f0 }],
  bolha:   [{ t: 'e', p: [0, 0, 0], s: [0.36, 0.36, 0.36], cor: 0xffffff }, { t: 'e', p: [0.1, 0.14, 0.2], s: [0.08, 0.08, 0.06], cor: 0xf5f5f5 }],
  estrela: [{ t: 'k', p: [0, 0, 0], s: [0.3, 0.45, 0.3], cor: 0xffffff }, { t: 'k', p: [0, 0, 0], s: [0.3, -0.45, 0.3], cor: 0xf0f0f0 }, { t: 'k', p: [0, 0, 0], s: [0.3, 0.45, 0.3], cor: 0xe8e8e8, eixo: 'z' }, { t: 'k', p: [0, 0, 0], s: [0.3, -0.45, 0.3], cor: 0xe8e8e8, eixo: 'z' }],
  alga:    [{ t: 'k', p: [0, -0.3, 0], s: [0.1, 0.7, 0.1], cor: 0xffffff }, { t: 'k', p: [0.14, -0.3, 0.03], s: [0.09, 0.55, 0.09], cor: 0xe6e6e6 }, { t: 'k', p: [-0.13, -0.3, -0.04], s: [0.09, 0.5, 0.09], cor: 0xf0f0f0 }, { t: 'e', p: [0, -0.28, 0], s: [0.16, 0.12, 0.16], cor: 0xd8d8d8 }],
  altar:   [{ t: 'c', p: [0, -0.22, 0], s: [0.6, 0.2, 0.6], cor: 0xdcdcdc }, { t: 'y', p: [0, -0.12, 0], s: [0.34, 0.3, 0.34], cor: 0xeeeeee }, { t: 'e', p: [0, 0.28, 0], s: [0.3, 0.3, 0.3], cor: 0xffffff }]
});
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function resetarTransformacaoMarinha(E){   // PURA: termina na hora, sem animacao (mudou de mundo). Mantem usos/ultimaForma. → true se havia algo
  if(!E || E.fase === 'normal') return false;
  E.fase = 'normal'; E.forma = null; E.restante = 0; E.total = 0; E.tFase = 0; E.segAnterior = null; E.avisou = false; E.ultimo = false; E.adiado = 0; return true;
}
function pm3PosicaoSegura(ctx, atual, ultima){   // PURA: → posicao para onde o jogador deve voltar ao terminar (ou null = fica onde esta). So reposiciona se o ponto atual for inseguro e houver uma amostra segura.
  return (ctx && ctx.oceano && ctx.toca && ultima) ? { x: ultima.x, y: ultima.y, z: ultima.z } : null;
}
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function pm4GarantirFormas(lista, garantidas, permitidas){   // PURA: garante as formas de `garantidas` na lista de frutas (troca frutas nao-vitrine). → n trocas
  if(!Array.isArray(lista) || !Array.isArray(garantidas)) return 0; let n = 0;
  garantidas.forEach(function(g){
    if(permitidas && permitidas.length && permitidas.indexOf(g) < 0) return;
    if(lista.some(function(f){ return f.forma === g; }) || lista.length < garantidas.length + 1) return;
    for(let i = lista.length - 1; i >= 1; i--){ const f = lista[i]; if(garantidas.indexOf(f.forma) < 0){ f.forma = g; f.garantida = true; n++; break; } }
  });
  return n;
}
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
const PM5_CFG = Object.freeze({
  garantidas: Object.freeze(['caranguejo', 'lagosta', 'tubarao', 'golfinho']),
  investida: Object.freeze({ dur: 0.8, recarga: 1.0 }),
  corrente: Object.freeze({ passivo: Object.freeze({ fraca: 0.25, media: 0.5, forte: 0.6 }), investida: 0.1 }),
  afasta: Object.freeze({ especies: Object.freeze(['enguia']), raio: 14, toastCd: 8 }),
  sonar: Object.freeze({ intervalo: 2.5, raio: 40, dur: 1.6, marcaDur: 6, maxMarcas: 16, ondaN: 24 }),
  salto: Object.freeze({ g: 16, hMin: 2.8, hMax: 8, alvoAcima: 2.2, recarga: 0.5 }),
  arco: Object.freeze({ n: 5, comp: 14, T: 1.3, H: 2.9, raioAnel: 2.4, raioVis: 1.5, pontosAnel: 10, guia: 6, raioLancar: 6, janelaY: 4.5, dist: Object.freeze([8, 16]), tentativas: 24, entradaMin: 16, separacao: 5, profMin: 3.5, bauY: -2.5, passo: 1.5, chanceRaro: 0.35 }),
  seguir: Object.freeze({ raio: 40 }),
  trilha: 16, trilhaVida: 0.8, trilhaPasso: 0.045,
  audio: Object.freeze({ investida: 'pm_investida', sonar: 'pm_sonar', salto: 'pm_salto', splash: 'pm_splash', anel: 'pm_anel', arco: 'pm_arco_completo' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM5 = { resistindo: false, investindo: false, investidas: 0, pulsos: 0, afastados: 0, saltos: 0, saltosGuiados: 0, aneis: 0, arcosFeitos: 0, seguindo: 0, cancelamentos: 0, erro: false };
const PM5S = { t: 0, recarga: 0, sonar: 0, inv: 0 };   /* tubarao: tempo de investida restante, recarga, relogio do sonar, suavizacao visual */
const PM5J = { ativo: false, t: 0, T: 0, H: 0, off: 0, p: 0, guiado: null, nref: null, recarga: 0, x0: 0, y0: 0, z0: 0, pass: [] };   /* golfinho: salto */
const PM5V = { t: 0, ultimoToast: -99 };
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function vagasTesouroPM5(arcos){ return (arcos || []).map(function(a){ return { id: 'tp_' + a.id, chave: a.premio.chave, motivo: 'pm5_arco', x: a.fim.x, y: a.fim.y, z: a.fim.z, premium: true, bloqueado: true }; }); }
function pm5GarantirFormas(lista, garantidas, permitidas){   // PURA (robusta): garante as formas na lista de frutas; tambem troca frutas REPETIDAS de formas garantidas (nunca a vitrine, indice 0). → n trocas
  if(!Array.isArray(lista) || !Array.isArray(garantidas) || lista.length < garantidas.length + 1) return 0; let n = 0;
  const cont = function(f){ return lista.filter(function(q){ return q.forma === f; }).length; };
  garantidas.forEach(function(g){
    if(permitidas && permitidas.length && permitidas.indexOf(g) < 0) return; if(cont(g) > 0) return;
    for(let i = lista.length - 1; i >= 1; i--){ const f = lista[i]; if(garantidas.indexOf(f.forma) < 0 || cont(f.forma) > 1){ f.forma = g; f.garantida = true; n++; break; } }
  });
  return n;
}
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function pm5CtxCardume(ctx, forma, fase){   // PURA → ctx novo (nunca muta o original): tubarao = predador; golfinho = nao assusta
  if(fase !== 'ativo' || !ctx || !ctx.jogador) return ctx;
  if(forma === 'tubarao') return Object.assign({}, ctx, { jogador: Object.assign({}, ctx.jogador, { vivo: false }), predadores: (ctx.predadores || []).concat([ctx.jogador]) });
  if(forma === 'golfinho') return Object.assign({}, ctx, { jogador: Object.assign({}, ctx.jogador, { vivo: false }) });
  return ctx;
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function pm6PerderAlvo(tb){   // PURA: hostil/tubarao em alerta/perseguicao/recuo esquece o alvo e volta a patrulhar (NAO mexe em retirada). → true se mudou
  if(!tb || ['alerta', 'perseguicao', 'recuo'].indexOf(tb.estado) < 0) return false;
  tb.estado = 'patrulha'; tb.timer = 0; tb.tPer = 0; tb.ataques = 0; tb.alvo = null; tb.motivoDesistencia = 'tinta'; return true;
}
function pm6CtxCego(ctx){ return (ctx && ctx.jogador) ? Object.assign({}, ctx, { jogador: Object.assign({}, ctx.jogador, { vivo: false }) }) : ctx; }//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function pm6LigarColisores(s, it, ligar){   // liga/desliga a colisao da passagem (mesmo array/total das estruturas; sem tocar em nada alem da propria entrada)
  const ref = it.colRef; if(!ref || !s || !s.colisores) return; const lst = s.colisores.estruturas, k = lst.indexOf(ref);
  if(ligar){ if(k < 0){ lst.push(ref); s.colisores.total += ref.pecas.length; } it.ligada = true; }
  else { if(k >= 0){ lst.splice(k, 1); s.colisores.total = Math.max(0, s.colisores.total - ref.pecas.length); } it.ligada = false; }
}
function _pm6Hex(h){ return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
const PM9_CFG = Object.freeze({
  baleiaCada: 8, baleiaMinFrutas: 6,
  impulso: Object.freeze({ dur: 1.3, recarga: 2.5, raioAfasta: 10, poupa: Object.freeze(['criatura_abissal']), toastCd: 8 }),
  corrente: Object.freeze({ passivo: Object.freeze({ fraca: 0.2, media: 0.35, forte: 0.5 }), impulso: 0.05 }),
  camera: Object.freeze({ dist: 5, suave: 2.5 }),
  grande: Object.freeze({ raio: 3.2, toastCd: 8, tipos: Object.freeze(['grade', 'fenda', 'toca']) }),
  planos: Object.freeze({ baleia: Object.freeze([{ tipo: 'pedregulho', dist: [5, 11] }, { tipo: 'pedregulho', dist: [8, 15] }]) }),
  tipos: Object.freeze({ pedregulho: Object.freeze({ R: 1.9, colR: 1.8, colY: 1.0, quebra: 5.5, fx: 0xc8d4ff, msg: '🐋 O impulso gigante quebrou o pedregulho!' }) }),
  entradaMin: 16, separacao: 6, distFruta: 5, distTesouro: 4, tentativas: 24, profMin: 3, alturaPremio: 0.8, chanceRaro: 0.5, fx: 12, fxDur: 0.8,
  combo: Object.freeze({ janela: 20, bonus: 1.5, bonusMax: 4.5 }),
  album: Object.freeze({ recompensaMoedas: 300, conquista: 'explorador_dos_oceanos' }),
  audio: Object.freeze({ impulso: 'pm_impulso_gigante', quebra: 'pm_pedregulho_quebra', album: 'pm_album_descoberta', combo: 'pm_combo', explorador: 'pm_explorador_oceanos' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM9_PECAS = Object.freeze({   /* raio ~1 u por unidade de escala (R); base em y=0; 'e' s=raios; 'c' s=tamanhos */
  pedregulho: [{ t: 'e', p: [0, 1.0, 0], s: [1.9, 1.4, 1.7], cor: 0x6a6a78 }, { t: 'e', p: [0.9, 0.6, 0.5], s: [1.0, 0.8, 0.9], cor: 0x7a7a88 }, { t: 'e', p: [-0.8, 0.5, -0.4], s: [0.9, 0.7, 0.8], cor: 0x5a5a68 }, { t: 'c', p: [0, 1.1, 1.62], s: [1.0, 0.1, 0.06], cor: 0x2a6aff }, { t: 'c', p: [0, 0.8, 1.66], s: [0.1, 0.5, 0.06], cor: 0x2a6aff }]
});
const PM9 = { impulsos: 0, quebrados: 0, afastados: 0, grandes: 0, combos: 0, descobertas: 0, albuns: 0, cancelamentos: 0, erro: false };
const PM9S = { imp: 0, rec: 0 };   /* baleia: tempo de impulso restante, recarga */
const PM9V = { t: 0, cam: 0, ultimoToast: -99, ultimoGrande: -99, resistindo: false, impulso: false, albumOk: false, albumMem: null, conqOk: false };
const PM9C = { ultima: null, tFim: -99, n: 0 };//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
const PM10B_CFG = Object.freeze({
  formas: Object.freeze(['peixe_lanterna', 'tubarao']), raioExaminar: 3.2, distPontoMin: 6, distTesouroMin: 2.2, margem: 1.4, tentativas: 10, maxSecretas: 2, alturaFlutuar: 0.35,
  pistas: Object.freeze({ peixe_lanterna: Object.freeze({ raio: 26, pulso: 0, janela: 0 }), tubarao: Object.freeze({ raio: 40, pulso: 2.5, janela: 0.8 }) }), escalaPista: 0.9,
  guia: Object.freeze({ dist: 3.4, bob: 0.18, some: 1.2 }),
  audio: Object.freeze({ fruta: 'pm_fruta_caverna', pista: 'pm_pista_tesouro', guia: 'pm_peixe_guia' })
});
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
const PM10C_CFG = Object.freeze({
  forma: 'lagosta', raioAcao: 2.8, raioCancelar: 4.8, tempo: 0.4, entradaMin: 16, distFruta: 4.5, distTesouro: 4, distOutros: 4.5, distAlavancaCofre: 5, tentativas: 30,
  distAlavanca: Object.freeze([6, 12]), distCofre: Object.freeze([7, 14]), anel: Object.freeze({ n: 7, raio: 1.9, colR: 0.8, colY: 1.2, folga: 3.4 }), alturaPremio: 0.7, chanceRaro: 0.35, afundar: 5,
  rotulo: '🦞 [E] Puxar', msg: '🦞 A alavanca abriu o portão de pedra!',
  politica: Object.freeze({ frutas: 'reaparece_por_visita', alavancas: 'reaparece_por_visita', baus: 'reaparece_por_visita', album: 'permanente', conquista: 'permanente' }),
  audio: Object.freeze({ puxar: 'pm_alavanca', abrir: 'pm_portao_abre' })
});
const PM10C_PECAS = Object.freeze({   /* base em y=0; 'e' s=raios; 'c' s=tamanhos (centro em p); 'k' s=[raio,altura,raio] */
  alavanca_off: [{ t: 'c', p: [0, 0.15, 0], s: [0.9, 0.3, 0.6], cor: 0x6b5a45 }, { t: 'k', p: [0, 0.3, 0], s: [0.09, 1.15, 0.09], cor: 0xb0b5bb }, { t: 'e', p: [0, 1.5, 0], s: [0.22, 0.22, 0.22], cor: 0xe04040 }],
  alavanca_on: [{ t: 'c', p: [0, 0.15, 0], s: [0.9, 0.3, 0.6], cor: 0x6b5a45 }, { t: 'k', p: [0, 0.3, 0], s: [0.09, 0.55, 0.09], cor: 0xb0b5bb }, { t: 'e', p: [0, 0.9, 0], s: [0.22, 0.22, 0.22], cor: 0x55d070 }],
  pilar: [{ t: 'k', p: [0, 0, 0], s: [0.6, 2.4, 0.6], cor: 0x7d8590 }, { t: 'e', p: [0, 2.4, 0], s: [0.66, 0.2, 0.66], cor: 0x4f9a6a }, { t: 'e', p: [0.3, 0.2, 0.2], s: [0.4, 0.3, 0.4], cor: 0x6e7680 }]
});
const PM10C = { puxadas: 0, abertos: 0, cancelamentos: 0, erro: false };
const PM10CA = { ativa: false, t: 0 };//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
const OC_MAX_TUBAROES = 3, OC_TUBARAO_DIST_ENTRADA = 70, OC_TUBARAO_MARGEM_MUNDO = 6, OC_TUBARAO_MAX_ATAQUES = 3;
const OC_TUBARAO_CFG = Object.freeze({
  tubarao_patrulheiro: Object.freeze({ comp: 3.0, vPat: 2.2, vPer: 4.6, giro: 1.6, detecta: 22, desiste: 45, tMaxPer: 14, alertaT: 1.2, ataqueR: 2.6, dano: 1, cdAtaque: 2.0, recuoT: 2.5, retiradaT: 8,  rota: 40, territorio: 0 }),
  tubarao_cacador:     Object.freeze({ comp: 3.6, vPat: 2.6, vPer: 5.8, giro: 2.0, detecta: 30, desiste: 60, tMaxPer: 18, alertaT: 0.9, ataqueR: 2.8, dano: 2, cdAtaque: 2.2, recuoT: 2.2, retiradaT: 10, rota: 60, territorio: 0 }),
  tubarao_territorial: Object.freeze({ comp: 3.4, vPat: 1.6, vPer: 5.2, giro: 2.2, detecta: 18, desiste: 40, tMaxPer: 12, alertaT: 1.5, ataqueR: 2.8, dano: 2, cdAtaque: 1.8, recuoT: 2.0, retiradaT: 12, rota: 20, territorio: 26 }),
  tubarao_profundo:    Object.freeze({ comp: 4.5, vPat: 1.5, vPer: 5.0, giro: 1.3, detecta: 26, desiste: 50, tMaxPer: 12, alertaT: 1.8, ataqueR: 3.2, dano: 2, cdAtaque: 2.8, recuoT: 3.0, retiradaT: 12, rota: 45, territorio: 0 }),
  tubarao_raro:        Object.freeze({ comp: 7.5, vPat: 2.0, vPer: 5.4, giro: 1.0, detecta: 36, desiste: 55, tMaxPer: 10, alertaT: 2.2, ataqueR: 4.5, dano: 1, cdAtaque: 3.0, recuoT: 3.5, retiradaT: 15, rota: 70, territorio: 0 }),
  // [OC7b-3] hostis reusam a mesma máquina de estados (tipo 'hostil' em OC_ESPECIES)
  enguia:              Object.freeze({ comp: 2.4, vPat: 1.2, vPer: 7.0, giro: 3.0, detecta: 8,  desiste: 20, tMaxPer: 4,  alertaT: 0.6, ataqueR: 1.6, dano: 1, cdAtaque: 1.5, recuoT: 1.5, retiradaT: 10, rota: 8,  territorio: 12 }),
  criatura_abissal:    Object.freeze({ comp: 3.0, vPat: 1.0, vPer: 3.2, giro: 1.2, detecta: 20, desiste: 25, tMaxPer: 10, alertaT: 1.6, ataqueR: 3.0, dano: 2, cdAtaque: 2.6, recuoT: 3.0, retiradaT: 12, rota: 22, territorio: 0 })
});
function _ocTbClamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
const OC_MAX_CARDUMES = 48, OC_MAX_MEMBROS_TOTAL = 960, OC_CARDUME_MIN_MEMBROS = 8, OC_CARDUME_MARGEM = 6;
const OC_CARDUME_CFG = Object.freeze({
  peixe_luminoso:   Object.freeze({ n: [14, 26], raio: 4.0, vNad: 1.6, vFuga: 5.0, giro: 1.8, susto: 9, rota: 30 }),
  cardume_colorido: Object.freeze({ n: [20, 36], raio: 5.0, vNad: 1.4, vFuga: 4.5, giro: 1.6, susto: 8, rota: 25 }),
  peixe_termal:     Object.freeze({ n: [12, 22], raio: 3.5, vNad: 1.2, vFuga: 4.0, giro: 1.5, susto: 8, rota: 18 })
});
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
const OC_MAX_CRIATURAS = 84, OC_CRIATURA_DIST_ENTRADA = 10, OC_CRIATURA_DIST_MIN = 6, OC_CRIATURA_MARGEM = 6;
const OC_CRIATURA_CFG = Object.freeze({
  tartaruga:      Object.freeze({ modo: 'cruzeiro',  amig: true,  vNad: 1.1, vFuga: 2.4, giro: 1.2, rota: 28, curioso: 14, perto: 3.5, tCur: 12, cd: 18, predSusto: 14, alt: 0,   aproxima: true }),
  arraia:         Object.freeze({ modo: 'rasante',   amig: true,  vNad: 1.3, vFuga: 3.2, giro: 1.4, rota: 24, curioso: 12, perto: 4.0, tCur: 10, cd: 18, predSusto: 16, alt: 1.6, aproxima: true }),
  cavalo_marinho: Object.freeze({ modo: 'ancorado',  amig: true,  vNad: 0.2, vFuga: 0.8, giro: 1.5, rota: 3,  curioso: 8,  perto: 0,   tCur: 10, cd: 12, predSusto: 10, alt: 1.2, aproxima: false }),
  peixe_cristal:  Object.freeze({ modo: 'cruzeiro',  amig: true,  vNad: 1.0, vFuga: 3.4, giro: 1.6, rota: 20, curioso: 16, perto: 3.0, tCur: 14, cd: 20, predSusto: 18, alt: 0,   aproxima: true }),
  polvo_pequeno:  Object.freeze({ modo: 'bentonico', amig: false, vNad: 0.5, vFuga: 1.8, giro: 1.5, rota: 8,  susto: 6,   predSusto: 12, alt: 0.4 }),
  caranguejo:     Object.freeze({ modo: 'bentonico', amig: false, vNad: 0.7, vFuga: 2.0, giro: 2.0, rota: 10, susto: 4.5, predSusto: 10, alt: 0.2 }),
  criatura_coral: Object.freeze({ modo: 'ancorado',  amig: false, vNad: 0,   vFuga: 0,   giro: 1.0, rota: 0,  susto: 5,   predSusto: 10, alt: 0 }),
  agua_viva:      Object.freeze({ modo: 'deriva',    amig: false, vNad: 0.5, vFuga: 1.5, giro: 0.8, rota: 30, contato: 1.4, predSusto: 12, alt: 0 })
});
// Afinidade com flora (grupos do layout OC2): lista = só nesses grupos; 'estrutura' = perto de estruturas (cai p/ qualquer flora); null = em qualquer ponto válido.
const OC_CRIATURA_ANCORA = Object.freeze({
  cavalo_marinho: ['alga_curta', 'alga_gigante', 'capim_marinho', 'coral_leque', 'anemona', 'planta_balanco', 'alga_luminosa'],
  criatura_coral: ['coral_ramificado', 'coral_cerebro', 'coral_mesa', 'coral_leque', 'coral_incrustado'],
  polvo_pequeno: 'estrutura', caranguejo: null
});
// Ecossistema: regiões onde a espécie é mais comum (fora delas ainda pode aparecer, com chance menor)
const OC_CRIATURA_REGIOES = Object.freeze({
  tartaruga: ['recife_colorido', 'jardins_submarinos', 'ilha_submersa', 'planicie_arenosa'], arraia: ['planicie_arenosa', 'recife_colorido', 'ilha_submersa'],
  cavalo_marinho: ['jardins_submarinos', 'floresta_algas', 'recife_colorido'], peixe_cristal: ['campo_cristais', 'caverna_marinha', 'aguas_profundas'],
  polvo_pequeno: ['regiao_corais', 'ruinas_submersas', 'naufragio', 'caverna_marinha'], caranguejo: ['planicie_arenosa', 'naufragio', 'recife_colorido', 'ilha_submersa'],
  criatura_coral: ['regiao_corais', 'recife_colorido', 'jardins_submarinos'], agua_viva: ['aguas_profundas', 'canion_submarino', 'abismo', 'area_vulcanica', 'fonte_termal']
});
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function resumirLigacaoCriaturasCS(){
  const d = window.diagnosticarLigacaoCriaturasCS();
  if(!d.dentro) return `🐟 [CS9.3e] flag=${d.flag} · fora da caverna submersa`;
  if(!d.criaturas) return `🐟 [CS9.3e] flag=${d.flag} · sem criaturas nesta visita`;
  return `🐟 [CS9.3e] flag=${d.flag} · ${d.criaturas.length} criatura(s) (${d.criaturas.map(function(c){ return c.especie + ':' + (c.viva ? c.estado : 'derrotada') + '@' + c.dist; }).join(', ')}) · visuais=${d.visuais} · guardados=${d.guardados.join(',') || '-'} · ar=${d.ar} · golpes=${d.golpes} · danos(avatar/npc)=${d.danosAvatar}/${d.danosNpc}`;
}
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function velocidadeCorrentezaSuperficieCS(pos, ponto, raio, fase){
  const dx = ponto.x - pos.x, dz = ponto.z - pos.z, d = Math.hypot(dx, dz);
  if(!fase || d > raio || d < 0.01) return { x: 0, z: 0, mag: 0 };
  const mag = fase.vel * (0.35 + 0.65 * (1 - d / raio));
  return { x: dx / d * mag, z: dz / d * mag, mag: mag };
}
function correnteLevouAoPontoCS(pos, ponto, raioCaptura){ return Math.hypot(ponto.x - pos.x, ponto.z - pos.z) <= (raioCaptura || 1.2); }
// ===== [CS12.2a] AGENDADOR DA CHUVA DE SUPERFÍCIE (puro; inerte — nada chama ainda; testável em Node) =====
// Fecha o buraco deixado pela CS12.1: `avaliarEventoCavernaChuvaCS` precisa de { intensidade, duracao } e de um `episodio`, mas nada contava a duração da chuva.
// Este agendador acompanha o clima (clima + intensidade 0..1 do crossfade), delimita EPISÓDIOS de chuva (com tolerância a falhas curtas do clima), sorteia por célula
// (determinístico por semente+célula+episódio, com trava: célula disparada fica disparada até o fim do episódio), limita eventos simultâneos e devolve a fase da correnteza.
// NÃO lê o mundo, NÃO cria visual/áudio, NÃO salva (episódio é efêmero; recarregar o jogo = chuva nova = episódio novo). Quem liga é a CS12.2b (campo de fluxo/visual/sonoro).
const CS_CHUVA_INICIO_INT = 0.15;        // intensidade mínima para contar como "chovendo" (começo do crossfade já conta duração)
const CS_CHUVA_FIM_TOLERANCIA = 20;      // s sem chuva antes de encerrar o episódio (clima que pisca não reinicia o sorteio)
const CS_CHUVA_EVENTO_DURACAO = 120;     // s para o evento ir de fraca a turbulenta depois de disparado
const CS_CHUVA_MAX_EVENTOS = 3;          // teto de eventos simultâneos por episódio (raridade + custo)
const CS_CHUVA_RAIO_CORRENTE = 12;       // u — alcance da correnteza em volta do ponto de entrada
function criarAgendadorChuvaSuperficieCS(){
  return { episodio: 0, ativa: false, duracao: 0, semChuva: 0, intensidade: 0, intensidadeMax: 0, avaliadas: {}, eventos: [] };
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
const FLAG_CHUVA_SUPERFICIE_CS12_2B = true;
// de verdade (`avaliarEntradaSubmersaCS(...).temEntrada`, a mesma regra da CS3.1); sem passagem a água some no solo (evento encerrado, nada acontece). Usa a MESMA entrada voluntária (`entrarNaSubmersaCS`: visita,
const FLAG_CHUVA_ENTRADA_INVOLUNTARIA_CS12_3 = true;
const CS_CHUVA_CAPTURA_RAIO = 1.4;        // u — dentro disto, em fase forte/turbulenta, o avatar é arrastado para dentro
const CS_CHUVA_RETENTATIVA = 1.5;         // s entre novas tentativas quando a entrada é adiada (mundo ocupado, montaria, cutscene…)
const CS_CHUVA_AMOSTRA_INTERVALO = 0.4;   // s entre amostras de célula
const CS_CHUVA_RAIO_VISUAL = 70;          // u — só desenha evento perto do avatar
const CS_CHUVA_RAIO_AVISO = 30;           // u — só avisa/toca som de evento perto do avatar
const CS_CHUVA_FIOS = 12;                 // fios de água por evento
const CS_CHUVA_PARADA_RAIO = 0.9;         // u — junto do ponto a correnteza para
const CS_CHUVA_FALHAS_MAX = 5;//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
const ALT_MARCADOR_TRILHA_SAIDA = 1.7;    // altura final (unidades de mundo) acima do piso, mesma pra caverna de teste e procedural
const RAIO_GUIA_TRILHA_SAIDA = 1.15;      // distância do guia da Parte 2 ao redor da cabeça do avatar
const _geoTriMarcadorTrilhaCav = new THREE.ConeGeometry(0.4, 0.7, 3);
const _matTriMarcadorTrilhaCav = new THREE.MeshStandardMaterial({ color: 0xffcf4a, emissive: 0xffa400, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.15, fog: false });
const _geoDiscoMarcadorTrilhaCav = new THREE.CircleGeometry(1.1, 20);
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
const ENTRADA_CAVERNA_TESTE_C1_4_X = 250;
const ENTRADA_CAVERNA_TESTE_C1_4_Z = 250;
// =====================================================================
// ENTRADA REAL DE CAVERNA (arco de pedras low-poly + areia + boca do
// túnel) — 22-9-26. Substitui o antigo marcador "2 pilares + verga" em
// TODOS os pontos de entrada de caverna do jogo (caverna de teste C1.4
// e as cavernas-tubo de criarSistemaCaverna: 3 fixas + procedurais). Geometria adaptada 1:1
// do prottype `caverna_entrada_real_mobile.html` (cena Three.js
// standalone de referência): um arco natural formado por várias pedras
// icosaédricas com leve distorção de vértice (nunca perfeitamente
// esféricas), sobre um chão de areia circular, com um pequeno recuo de
// túnel (plano de fundo escuro + teto/piso internos, todos em tons bem
// escuros — 22-9-26: ajustado pra ficar realmente escuro, não só
// "sombreado", depois que o Rogério reportou a caverna antiga com um
// visual estranho) que dá profundidade sem fechar a boca, e uma luz
// pontual bem fraca no fundo (`caveGlow`) só pra abertura não virar um
// retângulo preto chapado. Convenção de eixos
// igual ao arquivo de referência: a boca abre para +Z local (frente),
// o fundo escuro fica em -Z local — por isso `grupo.rotation.y` segue
// exatamente a mesma convenção do marcador antigo (direcaoGraus vira o
// grupo pra apontar de frente pra fora da montanha).
// Só a decoração muda: continua sendo um único THREE.Group adicionado
// a `cena` e devolvido pro chamador, que empurra pra `entidadesMundo`
// exatamente como antes (interativo/tecla E, cache do HUD etc.) — nenhuma
// mudança de comportamento de jogo, só de visual.
// =====================================================================
// [NOVO — Etapa 12, "CAVERNA 2.0"] Lista de grupos de entrada que têm
// morcegos ambiente do lado de FORA da boca (sistema à parte da fauna
// de dentro da caverna — ver C1.10 e "FAUNA DE CAVERNA" — que só existe
// enquanto dentroDeCaverna). Populada por criarEntradaCavernaReal, uma
// entrada por vez, consumida por atualizarMorcegosExternosCaverna().
const ENTRADAS_COM_MORCEGOS = [];
//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
const FATOR_ALTURA_TETO_CAVERNA = 1.8;  // teto mais alto (só eixo Y) p/ pulo, inimigos e armas
// dentro da caverna deixando a escuridão em apenas 10%"] Era 1.32
// de "escuridão"/visibilidade da caverna): fog.density = fogDens/FATOR,
// então FATOR=10 faz a neblina cair pra 10% da densidade original (só
// 10% da escuridão original restando). Como ambInt/hemiInt/luz de entrada
// e as luzCamara da C4 usam o MESMO fator (×), elas também sobem 10x —
// aumenta bastante a claridade geral, mas é um salto grande (a ajustes
// anteriores foram +10%/+20%, não 10x) e pode estourar o brilho; não deu
// pra testar visualmente aqui (sem GPU/browser neste ambiente). Se ficar
// claro/estourado demais, o valor de luz pode ser desacoplado do valor de
// neblina num próximo ajuste.
const FATOR_CLARIDADE_CAVERNA = 10;
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
const POMAR_CENTRO_X = 27, POMAR_CENTRO_Z = 6;
const POMAR_OFFSETS = [
  { dx:-5.5, dz:-3.5, escala:1.0, cor:0xdd3322, qtd:20 },
  { dx: 3.0, dz:-2.8, escala:1.1, cor:0xff8833, qtd:18 },
  { dx:-2.0, dz: 4.0, escala:0.9, cor:0xffdd44, qtd:16 },
  { dx: 4.5, dz: 3.2, escala:1.0, cor:0xbb2244, qtd:22 },
  { dx:-6.5, dz: 1.0, escala:1.2, cor:0xffaa77, qtd:15 },
  { dx: 0.5, dz:-5.5, escala:0.9, cor:0x8844aa, qtd:18 },
  { dx:-3.0, dz:-6.0, escala:1.3, cor:0x88bb33, qtd:14 },
  { dx: 6.0, dz: 0.5, escala:0.8, cor:0xff5555, qtd:13 },
  { dx:-7.0, dz:-1.5, escala:0.9, cor:0xffaa44, qtd:16 },
  { dx: 7.5, dz:-3.5, escala:0.9, cor:0xcc66aa, qtd:15, folhagem:0x4a8a5a, tronco:0x6a4a2a },
  { dx:-7.5, dz: 3.5, escala:1.0, cor:0x44aa88, qtd:17, folhagem:0x3a7a5a, tronco:0x5a3a2a },
  { dx: 2.5, dz: 6.5, escala:0.8, cor:0xdd6644, qtd:13, folhagem:0x5a7a4a, tronco:0x8a6a4a },
  { dx:-4.5, dz: 6.5, escala:1.1, cor:0x88bb44, qtd:19, folhagem:0x4a9e4a, tronco:0x7a4a2a },
  { dx: 0.5, dz: 0.5, escala:1.15, cor:0xffd94a, qtd:21, folhagem:0x6ab04c, tronco:0x8b5a2b },
];
const pomarArvores = [];
const pomarEstados = [];
const POSICOES_COLISAO_POMAR = [];
//<<< FIM DO TRECHO ORIGINAL 49
//>>> TRECHO ORIGINAL 50
const TEMPO_CORTE_ARVORE_POMAR = 0.5; // segundos do tween de queda (escala 1→0)
const TEMPO_CRESCIMENTO_ARVORE_POMAR = 1.8; // segundos do tween de replantio (escala 0→1)
const TEMPO_REPLANTIO_MIN = 90, TEMPO_REPLANTIO_VAR = 60; // replantio automático em 90-150s
// [NOVO — Fase 5.2 "Machado e Árvores Cortáveis"] Decisão do usuário: a
// árvore não cai mais num golpe só — precisa de vários toques em E (não
// segurar, como a Mineração usa G — aqui é toque repetido, um golpe por
// toque), mesmo espírito de "golpesNecessarios" do material de Mineração.
// Vale para Pomar, Árvores do Mundo E Árvores de Chunk (ver mais abaixo).
const GOLPES_NECESSARIOS_ARVORE = 3;
//<<< FIM DO TRECHO ORIGINAL 50
//>>> TRECHO ORIGINAL 51
const NUM_ARVORES_MUNDO = 70;
const arvoresMundoObjetos = [];
const arvoresMundoEstados = [];
// NOVO (pedido do usuário: "diminuir o processamento" — reverte a decisão
// da Etapa 1 de nunca otimizar por distância, ver comentário histórico
// acima): só árvores dentro deste raio do centro do mapa (onde fica a vila
// principal, ver POSICOES_CASAS_VILA/RAIO_MINIMO_TESOURO_VILA mais abaixo,
// ambos também medidos a partir do centro) são cortáveis. As demais viram
// árvores SAGRADAS — protegidas por um encantamento antigo, não podem ser
// cortadas com machado de metal comum (ver flag `sagrada` no estado de
// cada árvore e a checagem em cortarArvoreMundo). Continuam existindo,
// visíveis e com colisão normalmente; só ficam de fora da lista abaixo.
// [v138] ALTERADO — era 45; dobrado pra espalhar as árvores por uma faixa
// bem maior do mapa (pedido "espalhe pelo cenário"), continua bem dentro
// do range de sorteio de posição (20 a 165 do centro, ver laço abaixo),
// então não exige nenhuma outra mudança na geração.
const RAIO_ARVORES_CORTAVEIS_VILA = 90;
// Lista de índices (em arvoresMundoObjetos/arvoresMundoEstados) das
// árvores CORTÁVEIS apenas — populada abaixo (árvores de fundo não-
// sagradas) e em plantarArvoreMundo (árvores plantadas por Semente, que
// nunca são sagradas). atualizarArvoresMundo() passa a rodar só sobre esta
// lista em vez de percorrer arvoresMundoObjetos inteiro a cada frame — com
// RAIO_ARVORES_CORTAVEIS_VILA=45 (contra o raio total de 20 a 165 usado no
// sorteio abaixo), essa lista fica bem menor que as 420 árvores originais.
const INDICES_ARVORES_CORTAVEIS = [];
// [NOVO — pedido do usuário: "deixe elas mais espalhadas, estão muito
// densas"] Até agora o sorteio de posição (ângulo + distância radial) não
// verificava a distância entre árvores entre si — só a distância até o
// centro do mapa e até áreas livres/água. Com a área de sorteio reduzida
// a um raio de 45 (ver RAIO_ARVORES_CORTAVEIS_VILA) e ainda 210 árvores
// tentando caber nela, o resultado ficava naturalmente aglomerado.
// DISTANCIA_MINIMA_ENTRE_ARVORES rejeita qualquer posição candidata que
// caia perto demais de uma árvore já plantada (checagem simples de
// distância euclidiana contra POSICOES_COLISAO_ARVORES, que já guarda a
// posição de cada árvore existente). Isso roda só na GERAÇÃO do mundo
// (uma vez, na inicialização) — custo O(n²) no pior caso, mas nunca mais
// que ~210 árvores × ~1680 tentativas, então é barato e não afeta o FPS
// durante o jogo. Efeito colateral esperado: como o espaço fica mais
// "caro" por árvore, é normal que menos de 210 árvores cheguem a ser
// plantadas de fato antes de esgotar as tentativas — resultado aceitável
// (e até bem-vindo, reduz ainda mais a densidade/processamento).
const DISTANCIA_MINIMA_ENTRE_ARVORES = 7;
//<<< FIM DO TRECHO ORIGINAL 51
//>>> TRECHO ORIGINAL 52
const CONFIG_SEMENTE = {
  semente_comum:    { tier:'comum',    qtdFrutas:8,  fruta:'fruta_pomar',    fruitIcone:'🍎', corFantasma:0x4a7a3a, corFrutaTree:null,     tinteFolhagem:null },
  // corFrutaTree/tinteFolhagem NÃO nulos nas raras/lendárias: dão à árvore
  // nascida uma cor de fruta e uma leve mistura de folhagem características
  // (dourada/laranja para rara, roxa/magenta para lendária), pra ficar
  // visualmente óbvio no mundo qual árvore vale mais a pena cortar.
  semente_rara:     { tier:'rara',     qtdFrutas:12, fruta:'fruta_rara',     fruitIcone:'🍊', corFantasma:0xd4a34a, corFrutaTree:0xffa020, tinteFolhagem:0xd9a840 },
  semente_lendaria: { tier:'lendaria', qtdFrutas:16, fruta:'fruta_lendaria', fruitIcone:'🍇', corFantasma:0xb968e0, corFrutaTree:0xb020e0, tinteFolhagem:0xa050d0 },
};
//<<< FIM DO TRECHO ORIGINAL 52
//>>> TRECHO ORIGINAL 53
const estadoRochaGatilho = {
  fase: 'parada',
  tempoNaFase: 0,
  dirRolagemX: 0, dirRolagemZ: 0, // direção (normalizada) do jogador no instante do disparo, capturada 1x em iniciarTremorRochaGatilho
  anguloRolagem: 0
};
const DURACAO_TREMOR_ROCHA_GATILHO = 0.6; // s — aviso antes da rocha se mover, dá tempo do jogador perceber a ameaça antes de decidir recuar ou continuar
const DURACAO_ROLAGEM_ROCHA_GATILHO = 1.0; // s — duração do tween de rolagem
const DESLOCAMENTO_ROLAGEM_ROCHA_GATILHO = 2.2; // unidades que a rocha avança na direção do jogador durante a rolagem
const AMPLITUDE_TREMOR_ROCHA_GATILHO = 0.12;//<<< FIM DO TRECHO ORIGINAL 53
//>>> TRECHO ORIGINAL 54
function agruparPontosLago(pontos, raioCluster){
  const clusters = [];
  for(const p of pontos){
    let alvo = clusters.find(c => Math.hypot(c.x - p.x, c.z - p.z) < raioCluster);
    if(alvo){
      alvo.somaX += p.x; alvo.somaZ += p.z; alvo.somaY += p.y; alvo.n++;
      alvo.x = alvo.somaX/alvo.n; alvo.z = alvo.somaZ/alvo.n; alvo.y = alvo.somaY/alvo.n;
      alvo.yMin = Math.min(alvo.yMin, p.y);
    }else{
      clusters.push({ x:p.x, z:p.z, y:p.y, yMin:p.y, somaX:p.x, somaZ:p.z, somaY:p.y, n:1 });
    }
  }
  return clusters;
}
//<<< FIM DO TRECHO ORIGINAL 54
//>>> TRECHO ORIGINAL 55
const FRASES_JACARE_FOFOQUEIRO = [
  '🐊 Psiu... sabia que o Dragão Ancião tem medo de água rasa?',
  '🐊 Ouvi dizer que a Bibliotecária Ana sabe onde tem tesouro enterrado!',
  '🐊 Fofoca quente: os peixes daqui não param de fofocar sobre mim também!',
  '🐊 Por que o computador foi ao lago? Pra pegar um "byte" de água!',
  '🐊 Dizem que quem visita todos os NPCs do hub vira "melhor amigo" deles!',
  '🐊 Entre nós: essa lama aqui é ótima pra pensar em boas piadas.',
  '🐊 Já ouviu falar do Obscuron? Prefiro ficar bem longe daquela torre...',
  '🐊 Segredo: se você cavar perto d\'água, às vezes acha coisa boa!',
  '🐊 Fico de olho em tudo que rola no hub. Literalmente, só os olhos pra fora!',
];
// Variantes de cor/textura (tom de material, não geometria) — mesmo
// espírito de CORES_PEIXE, mas paleta de jacaré (verdes/acinzentados).
const CORES_JACARE = [
  { corpo:0x4a7c3f, barriga:0xcfd98a, rugosidade:0.75 },
  { corpo:0x3c6b4a, barriga:0xc7e0a8, rugosidade:0.8 },
  { corpo:0x5c6e3a, barriga:0xd9d08a, rugosidade:0.7 },
  { corpo:0x4a5c5e, barriga:0xb8d0c8, rugosidade:0.85 }, // variante acinzentada, mais rara visualmente
  // [v336] Variantes amarronzadas (pedido do usuário: "deve ter a cor
  // amarronzando") — jacaré-do-papo-amarelo/jacaré-de-pântano real tende
  // pro couro marrom-barro, não só verde. Peso maior no array (3 entradas
  // marrons contra 4 verdes/cinza) pra ficar bem mais comum sem eliminar
  // as variantes antigas.
  { corpo:0x6b4a2f, barriga:0xcaa872, rugosidade:0.82 },
  { corpo:0x7a5a35, barriga:0xd8b98a, rugosidade:0.78 },
  { corpo:0x5e4028, barriga:0xb99968, rugosidade:0.85 },
];
// =====================================================================
// [NOVO v337] RIG ARTICULADO DO JACARÉ — substitui por completo o modelo
// antigo (caixas simples deitadas) pelo boneco bípede/quadrúpede que o
// usuário colou (protótipo three.js standalone "Zé do Brejo"). Pedido
// literal: "substitui o jacaré do hub por esse do conteúdo colado com
// todos os seus métodos" — este bloco porta a MESMA construção geométrica
// e a MESMA lógica de animação por blend de modos (quad/biped) do
// protótipo, adaptadas para: (a) reaproveitar geometria COMPARTILHADA
// entre instâncias (só os materiais coloridos variam por indivíduo, mesmo
// padrão de todo o resto do arquivo — o protótipo original, sendo uma
// demo de 1 personagem só, não precisava dessa otimização); (b) usar
// `alturaTerreno`/`tempoTotal`/`grupoAvatar` do hub em vez de
// clock/OrbitControls/câmera própria do protótipo (que não existem aqui,
// já que o jacaré vive DENTRO da cena principal do jogo, não numa página
// isolada). Geometrias e materiais fixos (dentes/boca/olhos/bochecha)
// abaixo, criados 1x e reusados por todo jacaré.
// =====================================================================
const geoTorsoJacare = new THREE.CylinderGeometry(0.72, 1.02, 2.0, 4);
//<<< FIM DO TRECHO ORIGINAL 55
//>>> TRECHO ORIGINAL 56
const geoBarrigaJacare = new THREE.BoxGeometry(1.15, 1.7, 0.12);
const geoListraBarrigaJacare = new THREE.BoxGeometry(1.0, 0.035, 0.02);
const geoEspinhoJacare = (() => {
  const g = new THREE.ConeGeometry(0.16, 0.42, 4);
  g.rotateY(Math.PI/4); g.scale(0.35, 1, 1); g.rotateX(-0.5);
  return g;
})();
const geoCoxaJacare = new THREE.BoxGeometry(0.5, 0.9, 0.7);
const geoPeJacare = new THREE.BoxGeometry(0.55, 0.22, 1.0);
const geoGarraJacare = (() => {
  const g = new THREE.ConeGeometry(0.09, 0.24, 4);
  g.rotateX(Math.PI/2); g.scale(1, 0.6, 1);
  return g;
})();
// Braço em "nadadeira" — mesma forma exata (Shape extrudado em leque) do
// protótipo colado. ExtrudeGeometry já é usada em outras partes do
// arquivo (telhados, asas), então não é um padrão novo pro projeto.
const geoBracoJacare = (() => {
  const s = new THREE.Shape();
  s.moveTo(0,.26); s.lineTo(.85,.26); s.lineTo(1.25,.16); s.lineTo(.95,.08);
  s.lineTo(1.28,0); s.lineTo(.95,-.08); s.lineTo(1.25,-.18); s.lineTo(.85,-.26);
  s.lineTo(0,-.26); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth:0.09, bevelEnabled:false });
  g.rotateY(Math.PI/2); g.rotateX(-Math.PI/2); g.translate(-0.045, 0, 0);
  return g;
})();
const geoCranioJacare = new THREE.BoxGeometry(1.45, 0.95, 1.15);
const geoFocinhoGrandeJacare = new THREE.BoxGeometry(1.15, 0.5, 1.7);
const geoLinhaFocinhoJacare = new THREE.BoxGeometry(1.0, 0.02, 0.04);
const geoBocaJacareGrande = new THREE.BoxGeometry(1.0, 0.34, 1.6);
const geoMandibulaJacare = new THREE.BoxGeometry(1.05, 0.2, 1.5);
const geoDenteFrenteJacare = new THREE.ConeGeometry(0.08, 0.2, 4);
const geoDenteLadoJacare = (() => { const g = new THREE.ConeGeometry(0.09, 0.26, 4); g.rotateX(Math.PI); return g; })();
const geoOrelhaJacare = new THREE.BoxGeometry(0.14, 0.62, 0.6);
const geoOlhoBolhaJacare = (() => { const g = new THREE.CylinderGeometry(0.14, 0.14, 0.03, 24); g.rotateZ(Math.PI/2); return g; })();
const geoNarinaFlapJacare = new THREE.BoxGeometry(0.12, 0.4, 0.45);
const geoNarinaFuroJacare = (() => { const g = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24); g.rotateZ(Math.PI/2); return g; })();
const geoBochechaJacare = (() => { const g = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24); g.rotateZ(Math.PI/2); return g; })();
const geoSorrisoJacare = new THREE.BoxGeometry(0.02, 0.05, 0.55);
// 5 segmentos da cauda, cada um menor que o anterior (afunilando), igual
// ao protótipo.
const geoSegmentosCaudaJacare = [
  new THREE.BoxGeometry(0.6,0.6,0.8), new THREE.BoxGeometry(0.5,0.5,0.7),
  new THREE.BoxGeometry(0.42,0.42,0.6), new THREE.BoxGeometry(0.32,0.32,0.5),
  new THREE.BoxGeometry(0.22,0.22,0.4)
];
const matDenteJacare = new THREE.MeshStandardMaterial({ color:0xf3eee4, roughness:0.8 });
const matBocaJacare = new THREE.MeshStandardMaterial({ color:0x262626, roughness:0.6 }); // reaproveitado p/ boca, olhos, narinas e sorriso (todos "detalhes escuros")
const matBochechaJacare = new THREE.MeshStandardMaterial({ color:0xdf9f76, roughness:0.9 });
//<<< FIM DO TRECHO ORIGINAL 56
//>>> TRECHO ORIGINAL 57
const COOLDOWN_ATAQUE_VINGANCA_NPC_VILA = 1.6;
// Dano bem menor que DANO_ATAQUE_VINGANCA_JACARE (12) — decisão de valor
// ASSUMIDA (não pedida explicitamente), fácil de ajustar: um empurrão
// simbólico de civil não deve doer tanto quanto uma mordida de jacaré.
const DANO_ATAQUE_VINGANCA_NPC_VILA = 5;
// Um pouco mais rápido que o Perambular normal (VELOCIDADE_PERAMBULAR_NPC
// * 1.6, já usado em fuga_simples) — mesmo espírito de urgência da
// perseguição de invasor já usada em atualizarAldeiasAborigenes (2.4).
const VELOCIDADE_PERSEGUICAO_VINGANCA_NPC_VILA = 2.4;
// Falas dramáticas do NPC de vila (Fábrica Yora/índio de aldeia) ao
// alcançar o jogador — tom family-friendly, civil bravo mas não violento
// (educacional, mesma linha editorial de FRASES_VINGANCA_JACARE).
const FRASES_VINGANCA_NPC_VILA = [
  '😠 Ah, é você de novo! Dessa vez eu que te encontrei!',
  '💢 Não pense que eu esqueci o que você fez comigo!',
  '😤 Fugi antes, mas voltei pra dizer umas verdades!',
  '😠 Você não vai me pegar desprevenido outra vez!',
];
//<<< FIM DO TRECHO ORIGINAL 57
//>>> TRECHO ORIGINAL 58
function sortearPontoNadoJacare(lago, fator){
  const raioMax = Math.max(1.5, (lago.raioLago||6) - 1.2);
  const r = raioMax * fator * (0.55 + Math.random()*0.4);
  const ang = Math.random()*Math.PI*2;
  return { x: lago.x + Math.cos(ang)*r, z: lago.z + Math.sin(ang)*r };
}
// Ponto na BEIRA do lago mais perto da posição atual do jacaré — usado
// tanto pra entrar (nadar até lá antes de submergir de vez) quanto pra
// voltar (emergir ali antes de retomar o passeio em terra).
function pontoBeiraJacareMaisPerto(dadosJacare){
  const lago = dadosJacare.lago;
  const dx = dadosJacare.obj.position.x - lago.x, dz = dadosJacare.obj.position.z - lago.z;
  const dist = Math.hypot(dx, dz) || 1;
  const raio = (lago.raioLago||6) - 0.6;
  return { x: lago.x + (dx/dist)*raio, z: lago.z + (dz/dist)*raio };
}
// [NOVO v338] API pública opcional — dispara/encerra o mergulho manualmente
// (ex.: pra debug/teste, ou um futuro gatilho de UI). A IA autônoma chama
// o MESMO fluxo internamente em atualizarJacares (ver `tempoProximoMergulho`);
// estas funções só forçam a transição de fora, sem duplicar lógica.
function mergulharJacare(dadosJacare){
  if(!dadosJacare || !dadosJacare.lago || dadosJacare.aquatico !== 'nenhum' || dadosJacare.falando) return false;
  dadosJacare.aquatico = 'indo';
  dadosJacare.alvoAndar = pontoBeiraJacareMaisPerto(dadosJacare);
  return true;
}
function voltarPraiaJacare(dadosJacare){
  if(!dadosJacare || (dadosJacare.aquatico !== 'nadando' && dadosJacare.aquatico !== 'flutuando')) return false;
  dadosJacare.aquatico = 'voltando';
  dadosJacare.pontoMergulho = pontoBeiraJacareMaisPerto(dadosJacare);
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 58
//>>> TRECHO ORIGINAL 59
const CORES_COGUMELO = [0xff6b6b, 0xffb84d, 0xab7bff, 0x42a5f5, 0xff8fd0];
// NOVO (v280 — pedido do usuário: "criar uma forma de recuperar a vida...
// cogumelo azul"): o cogumelo da cor 0x42a5f5 (índice 3 acima) vira o
// "Cogumelo Azul" — em vez de dar moedas como os outros, cura o jogador.
// Reaproveita 100% a malha/instância/detecção de proximidade que já
// existia pros cogumelos coloridos, só o EFEITO ao coletar muda conforme
// a cor (ver pegarCogumeloPequeno).
const INDICE_COR_COGUMELO_AZUL = 3;
// NOVO (pedido do usuário: "todos os cogumelos devem ser coletáveis") ---
// guardamos x/y/z/escala de cada instância plantada, pra poder detectar
// proximidade e "esconder" (escala 0) a instância individual ao coletar,
// já que InstancedMesh não tem visibilidade por instância — a matriz é o
// único jeito barato de escondê-la sem trocar toda a técnica de render.
const COGUMELOS_PEQUENOS_INFO = [];
//<<< FIM DO TRECHO ORIGINAL 59
//>>> TRECHO ORIGINAL 60
const LIMITE_MAX_ITEM_PADRAO = 20;
const LIMITES_MAX_ITEM_INVENTARIO = {
  asinha_magica: 5,
  semente_comum: 10, semente_rara: 10, semente_lendaria: 10,
  cogumelo_gigante: 15, cogumelo_venenoso: 15,
  fruta_pomar: 15, fruta_rara: 15, fruta_lendaria: 15,
  pocao_cura_menor: 10, pocao_cura_maior: 10, amuleto_protecao: 5,
  asas_reserva: 5,
  flor_dragao: 4, // [ECO E08.1]
  // NOVO — Etapa 6/7 (Combinação de Flores): teto baixo de propósito — a
  // maior combinação usa 4 de uma vez, então guardar mais do que isso não
  // tem utilidade; força o jogador a combinar/descartar antes de acumular
  // mais (mesmo espírito dos outros itens "fortes" acima).
  flor_fogo: 4, flor_gelo: 4,
  // [NOVO — Etapa A6/10] Seção 13: "REGRA FUNDAMENTAL: o jogador só pode
  // carregar 1 estrela mágica por vez." — reaproveita o mesmo teto por-
  // item já usado acima; adicionarItemInventario já bloqueia sozinho a
  // 2ª estrela com o toast padrão de "limite máximo".
  estrela_magica: 1
};
function limiteMaxItemInventario(id){
  return LIMITES_MAX_ITEM_INVENTARIO[id] || LIMITE_MAX_ITEM_PADRAO;
}
//<<< FIM DO TRECHO ORIGINAL 60
//>>> TRECHO ORIGINAL 61
const powerupsAtivos = {
  invencibilidade: 0,
  velocidade: 0,
  atravessar_estruturas: 0,
  peso: 0,
  super_salto: 0,
  respiracao_aquatica: 0,
  // [NOVO — Etapa A6/10, "Ameaça: Planta Carnívora Universal"] Poder da
  // Estrela Mágica (seções 14-17 do PROMPT-IMPLANTACAO): chave PRÓPRIA em
  // vez de reaproveitar 'invencibilidade' — precisa do rótulo de HUD
  // exato da seção 17 ("⭐ PODER MÁGICO") e de um comportamento OFENSIVO
  // extra (derrota instantânea, seção 15) que a invencibilidade genérica
  // não tem. A camada de timer/HUD/expiração em si é 100% reaproveitada
  // (regra 24: "não criar sistemas duplicados").
  poder_estrela: 0,
};
const powerupsConfigAtivos = {
  velocidade: 1.45,
  peso: 0.65,
  super_salto: 1.55,
};
//<<< FIM DO TRECHO ORIGINAL 61
//>>> TRECHO ORIGINAL 62
const RAIO_MIN_MOEDA = 0.7;   // igual ao mínimo do cristal
const RAIO_MAX_MOEDA = 1.2;   // igual ao máximo do cristal
const ESPESSURA_MOEDA = 0.16; // fina o bastante pra "ler" como disco, grossa o bastante pra nunca sumir de perfil
// Geometria compartilhada (criada uma única vez, raio unitário — o
// tamanho real de cada moeda vem do .scale por instância, mesmo padrão
// de reuso de geometria já usado em outros pontos do arquivo, ex.
// geometriaBrilhoChao/geometriaLago). Cylinder deitado (eixo de giro Y
// já é o eixo natural do cylinder) com poucos segmentos radiais pra
// manter a silhueta poligonal "de moeda de jogo retrô" sem pesar o
// desenho.
const geometriaMoedaBase = new THREE.CylinderGeometry(1, 1, ESPESSURA_MOEDA, 20);
//<<< FIM DO TRECHO ORIGINAL 62
//>>> TRECHO ORIGINAL 63
function criarNuvem(x,y,z,escala){
  const grupo = new THREE.Group();
  const materialNuvem = new THREE.MeshStandardMaterial({ color:0xffffff, transparent:true, opacity:0.85, roughness:1 });
  const nBlocos = 5 + Math.floor(Math.random()*4);
  for(let i=0;i<nBlocos;i++){
    const geo = new THREE.SphereGeometry(1.4+Math.random()*1.2, 8, 8);
    const m = new THREE.Mesh(geo, materialNuvem);
    m.position.set((Math.random()-0.5)*4, (Math.random()-0.5)*0.8, (Math.random()-0.5)*3);
    grupo.add(m);
  }
  grupo.position.set(x,y,z);
  grupo.scale.setScalar(escala);
  grupo.userData.materialNuvem = materialNuvem;
  grupo.userData.corBase = materialNuvem.color.clone();
  return grupo;
}
const camadasNuvens = [];
//<<< FIM DO TRECHO ORIGINAL 63
//>>> TRECHO ORIGINAL 64
function gerarTexturaParticulaClima(){
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 32;
  const ctx = cv.getContext('2d');
  const grad = ctx.createRadialGradient(16,16,0,16,16,16);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,32,32);
  return new THREE.CanvasTexture(cv);
}
const texturaParticulaClima = gerarTexturaParticulaClima();
const RAIO_AREA_CLIMA = 55;   // raio (xz) da região onde chuva/neve caem ao redor do jogador
const ALTURA_AREA_CLIMA = 40;//<<< FIM DO TRECHO ORIGINAL 64
//>>> TRECHO ORIGINAL 65
const CACHE_COR_CEU_TOPO_CHUVA = new THREE.Color(0x5b6472);
const CACHE_COR_CEU_BASE_CHUVA = new THREE.Color(0x8a939c);
const CACHE_COR_CEU_TOPO_NEVE  = new THREE.Color(0x9fb4c4);
const CACHE_COR_CEU_BASE_NEVE  = new THREE.Color(0xe8eef2);
const CACHE_COR_FOG_CHUVA = new THREE.Color(0x7c8892);
const CACHE_COR_FOG_NEVE  = new THREE.Color(0xdce6ea);
// NOVO (tempestade de areia): tons terrosos, mesma paleta do bioma
// Deserto (TIPOS_BIOMA.DESERTO.cor = 0xd9b06a) — o céu/névoa "fecham" na
// cor da própria areia, reforçando a sensação de tempestade.
const CACHE_COR_CEU_TOPO_AREIA = new THREE.Color(0xcfa76a);
const CACHE_COR_CEU_BASE_AREIA = new THREE.Color(0xe8c98f);
const CACHE_COR_FOG_AREIA = new THREE.Color(0xd9b06a);
const FOG_DENSIDADE_BASE = 0.0016;//<<< FIM DO TRECHO ORIGINAL 65
//>>> TRECHO ORIGINAL 66
const NUM_MATILHAS_LOBOS = 1;
// altere NUM_MATILHAS_LOBOS por engano, a fauna fixa central nunca excede
// uma matilha. A fauna procedural por chunk continua fora do mapa fixo.
const MAX_MATILHAS_FIXAS_VILA_PRINCIPAL = 1;
const RAIO_TERRITORIO_MATILHA = 18;
// mantém variação (nem toda matilha nasce igual) sem nunca passar de 3.
// [ALTERADO — Fase 8, "Portal da Montanha guardado pelos lobos"] Rogério
// pediu 3-4 pro papel de matilha guardiã (matilha "pequena de verdade").
// Só afeta a matilha FIXA (criarMatilhaLobos() só é chamada 1x, ver
// NUM_MATILHAS_LOBOS logo abaixo) — as matilhas dinâmicas por chunk usam
// constantes próprias e separadas (ver comentário perto delas).
const LOBOS_POR_MATILHA_MIN = 3;
const LOBOS_POR_MATILHA_MAX = 4;
//<<< FIM DO TRECHO ORIGINAL 66
//>>> TRECHO ORIGINAL 67
const INTERVALO_UIVO_MATILHA_MIN = 45;
const INTERVALO_UIVO_MATILHA_MAX = 90;
// usuário: aumentar em 2x o tamanho do lobo. Mesmo padrão da Etapa 2
// (elefante): `construirModeloLobo()` continua "neutra" (só geometria
// fixa); a escala é aplicada no momento da instanciação, nos 2 pontos
// reais que criam lobo selvagem de verdade (`criarMatilhaLobos()`, a matilha fixa do mapa central, e `talvezCriarMatilhaLoboChunk()`, as
// matilhas dinâmicas por chunk) — a 3ª chamada a `construirModeloLobo`
// (`criarCarcacaLobo`) é tratada à parte, ver comentário local. Raios de
// colisão física e de acerto por arma multiplicados pelo mesmo fator nos
// respectivos pontos; raios de comportamento/IA (detecção, perseguição,
// ataque, cerco ao elefante) deixados intactos, mesma decisão de escopo
// já tomada na Etapa 2.
const FATOR_ESCALA_LOBO = 2;
// =====================================================================
// [NOVO — Renovação do Sistema de Lobos, Etapa L8/12 — "Lobo Guardião"
// =====================================================================
// Decisão de escopo (roadmap L8 do CONTROLE-ETAPAS): variação rara de
// aparência/atributos aplicada a um lobo já existente no momento em que
// ele nasce — NÃO é uma classe nova, não tem IA própria, não usa
// nenhuma máquina de estados além da que o lobo normal já usa
// (territorial/perseguir/atacar/etc., ver atualizarLobosSelvagens).
// Reaproveita 100% `construirModeloLobo`/`instalarMetodosLoboOmega` — só
// aplica escala extra, uma aura de luz dourada e HP maior por cima do
// lobo já pronto. Pode nascer em qualquer um dos 3 pontos reais de
// criação de lobo selvagem (`criarMatilhaLobos`, `talvezCriarMatilhaLoboChunk`
// e `criarLoboSolitarioEcologico`, esta última usada pelo ciclo ecológico
// da L4). Se um guardião for domesticado, o campo `guardiao` viaja junto
// com o objeto `lobo` sem nenhum código extra (domesticarLobo move o
// objeto inteiro, não reconstrói).
//
// `FLAG_LOBO_GUARDIAO_L8 = true` — reversível, mesmo padrão de
// FLAG_MATILHA_UNICA_LOBOS_L3/FLAG_ECOLOGIA_LOBOS_L4/
// FLAG_SINAIS_ECOLOGICOS_LOBOS_L7: virar `false` desliga o sorteio por
// completo (nenhum lobo novo nasce guardião; guardiões já existentes,
// se houver, continuam guardiões — a flag só afeta nascimentos futuros).
const FLAG_LOBO_GUARDIAO_L8 = true;
// "Raro": ~1 em cada 12 lobos nascidos. Com a população única da L3/L4
// (no máx. poucos lobos vivos por vez), isso ainda é um evento ocasional
// perceptível, não um evento constante.
const CHANCE_LOBO_GUARDIAO_L8 = 1/12;
// Escala aplicada POR CIMA de FATOR_ESCALA_LOBO (ex.: 2 × 1.3 = 2.6x o
// tamanho original) — visivelmente maior, sem modelo/geometria novos.
const FATOR_ESCALA_EXTRA_GUARDIAO_L8 = 1.3;
const COR_AURA_GUARDIAO_L8 = 0xffcc33; // dourado
// Guardião aguenta mais dano, mas usa exatamente a mesma estrutura de
// dano/morte (`ia.hp`/`ia.hpMax`) de qualquer lobo comum.
const FATOR_HP_GUARDIAO_L8 = 1.6;
//<<< FIM DO TRECHO ORIGINAL 67
//>>> TRECHO ORIGINAL 68
const PROB_MATILHA_LOBO_POR_CHUNK = 0.10;
const MAX_MATILHAS_LOBO_DINAMICAS = 40; // teto de segurança (mesmo espírito de MAX_JACARES_DINAMICOS) — evita crescimento sem limite num mundo grande
const matilhasLoboPorChunk = new Map(); // chave do chunk -> matilha daquele chunk (no máx. 1 por chunk, mesmo padrão de jacaresPorChunk)
// [NOVO — pedido do usuário: "reduza a quantidade de lobos por semente em
// 20%"] Constantes PRÓPRIAS para o tamanho da matilha gerada por chunk/
// semente (talvezCriarMatilhaLoboChunk, logo abaixo) — deliberadamente
// manter a mesma relação (chunk = fixa - 1) depois que a fixa caiu pra
// 2-3 (Etapa 7.1, roadmap 2.0: "tamanho de matilha, máx. 3"). Antes era
// 4-5 (quando a fixa era 5-6); agora 1-2, sempre abaixo do teto de 3 e
// sempre menor que a matilha fixa da Vila Principal, mesmo espírito de
// antes (fauna procedural mais rala que a fauna do mapa central).
const LOBOS_POR_MATILHA_CHUNK_MIN = 1;
const LOBOS_POR_MATILHA_CHUNK_MAX = 2;
// [NOVO — Etapa L3, frente "Renovação do Sistema de Lobos", 26-9-26,
// seção 1 do prompt: "APENAS 1 sistema/população de lobos ativo... não
// devem existir várias matilhas independentes simultaneamente espalhadas
// pelo mapa"] Feature-flag reversível (true = regra nova; false = volta
// ao comportamento antigo de até MAX_MATILHAS_LOBO_DINAMICAS=40 matilhas
// dinâmicas simultâneas, mantido só por segurança/rollback). Com a flag
// ligada, `talvezCriarMatilhaLoboChunk` (única origem de matilhas
// dinâmicas — a outra origem, a matilha fixa da vila, já é limitada a 1
// por MAX_MATILHAS_FIXAS_VILA_PRINCIPAL desde antes) para de criar
// QUALQUER matilha dinâmica nova enquanto já existir 1 matilha ativa no
// mundo (fixa OU dinâmica) — ou seja, no máximo 1 matilha simultânea no
// total, não 1 por chunk. `removerMatilhaLoboDoChunk` continua intocado
// (descarregar chunk ainda libera a matilha normalmente). Isso NÃO ainda
// implementa os estados ecológicos A/nenhum-lobo/B/lobo-solitário/
// C/matilha-pequena da seção 5 (isso é a L4) — é só a consolidação da
// AUTORIDADE de spawn pedida na seção 1/18/19/26.
const FLAG_MATILHA_UNICA_LOBOS_L3 = true;
//<<< FIM DO TRECHO ORIGINAL 68
//>>> TRECHO ORIGINAL 69
const RAIO_TERRITORIO_MANADA_ELEFANTE = 22; // um pouco maior que o do lobo (18) — manada de elefante ocupa mais espaço
const VELOCIDADE_ELEFANTE = 0.9; // mais lento/pesado que o lobo (1.4) — andar de elefante é mais vagaroso
const RAIO_FUGA_ELEFANTE = 6; // distância confortável do jogador — abaixo disso, ele se afasta andando
const FOME_ELEFANTE_MAX = 100;
const GANHO_FOME_ELEFANTE_POR_SEGUNDO = 100/360; // ~6 minutos pra ficar com fome máxima — mais devagar que o lobo (4 min), elefante come o dia todo mas sem pressa
const REDUCAO_FOME_ELEFANTE_PASTANDO_POR_SEGUNDO = 100/120; // "come" bem mais rápido do que fica com fome — na prática, raramente fica com fome alta se não for perturbado
const ELEFANTES_POR_MANADA_MIN = 2; // manada menor que a matilha de lobo (5-6) — elefante é maior/mais raro
const ELEFANTES_POR_MANADA_MAX = 4;
// a ter HP de verdade (mesmo padrão genérico ent.ia.hp/hpMax usado por
// TODA entidade atacável por arma no hub — ver aplicarAcertoArma), maior
// que o do lobo (45) por ser um corpo bem maior.
const HP_ELEFANTE = 90;
// usuário: aumentar em 3x o tamanho do elefante. `construirModeloElefante`
// nunca escalava o grupo retornado (só geometria fixa) — a escala é
// aplicada no momento da instanciação, em `talvezCriarManadaElefanteChunk`
// (`obj.scale.setScalar(FATOR_ESCALA_ELEFANTE)`), então afeta só o VISUAL;
// os raios de colisão física (`RAIO_COLISAO_ELEFANTE`) e de acerto por
// arma (4 números espalhados nos diferentes sistemas de combate — mesmo
// padrão já usado pelo raio do lobo em cada um deles) foram multiplicados
// pelo MESMO fator logo abaixo/nos respectivos pontos, pra a hitbox
// acompanhar o novo tamanho visual. Raios de comportamento/IA (fuga,
// detecção, cerco da matilha de lobo, segurança perto de vila) foram
// DELIBERADAMENTE deixados como estavam — são parâmetros de jogabilidade/
// distância de percepção, não de tamanho físico do corpo, e não fazem
// parte do pedido original.
const FATOR_ESCALA_ELEFANTE = 3;
// Mesmo par de arrays de `matilhasLobos`/`lobosSelvagens` — uma lista
// achatada (`elefantesNoMundo`) pra varrer todo frame sem precisar
// navegar `manada.elefantes` de cada manada toda vez.
const manadasElefantes = [];
const elefantesNoMundo = [];
//<<< FIM DO TRECHO ORIGINAL 69
//>>> TRECHO ORIGINAL 70
const MIN_LOBOS_PARA_ATACAR_ELEFANTE = 3; // matilha só engaja com pelo menos 3 lobos disponíveis (não ocupados com outra ameaça/caça) — "só em grupo"
const RAIO_DETECCAO_ELEFANTE_LOBO = 24; // bem maior que RAIO_DETECCAO_BASE_LOBO (14) — presa grande é notada de mais longe
const RAIO_CERCO_ELEFANTE_LOBO = 3.2; // distância que cada lobo mantém do elefante ao cercar (maior que RAIO_ATAQUE_LOBO, 2.6 — corpo grande)
const VELOCIDADE_CERCO_ELEFANTE_LOBO = 2.2; // aproximação cautelosa — entre a patrulha (1.4) e a perseguição de ameaça real (2.6)
const VELOCIDADE_GIRO_CERCO_ELEFANTE_LOBO = 0.35; // rad/s — velocidade com que cada lobo circula em volta do elefante durante o cerco
const TEMPO_CERCO_ELEFANTE_MIN = 7; // segundos de cerco/harassment antes do confronto se resolver
const TEMPO_CERCO_ELEFANTE_MAX = 11;
const TEMPO_COOLDOWN_ELEFANTE_POR_MATILHA = 180; // depois de um confronto, a MESMA matilha espera esse tempo antes de tentar de novo o MESMO elefante — evita loop
const TEMPO_VIDA_CARCACA_LOBO = 90; // segundos que a carcaça fica no mundo antes de sumir sozinha (decomposição), se nada a "encontrar"/"comer" antes
const RAIO_RECONHECIMENTO_CARCACA_AVATAR = 2.2;
const RAIO_CONSUMO_CARCACA_FAUNA = 1.6;
const carcacasLoboAtivas = [];//<<< FIM DO TRECHO ORIGINAL 70
//>>> TRECHO ORIGINAL 71
const VELOCIDADE_LOBO = 1.4; // entre o coelho (1.8) e o cavalo (1.1) — ritmo de patrulha
// [NOVO — Etapa L5/12, "Renovação do Sistema de Lobos"] LOD lógico por
// distância do jogador — ver comentário completo no ponto de uso, dentro
// de atualizarLobosSelvagens(). 40 = mesmo teto de RAIO_ABANDONO_
// PERSEGUICAO_LOBO (declarada mais abaixo, ≈39,6) — um lobo realmente
// perseguindo nunca cai fora do "ativo". 80 = o dobro, folga generosa
// pra cobrir o raio de território (RAIO_TERRITORIO_MATILHA=18) de uma
// matilha inteira mesmo com o jogador na borda da faixa ativa.
const RAIO_LOD_LOBO_ATIVO = 40;
const RAIO_LOD_LOBO_SUSPENSO = 80;
const INTERVALO_LOD_LOBO_THROTTLE = 0.4; // segundos entre atualizações completas na faixa 40-80un. — mesmo espírito do 0,25s já usado pela Planta Carnívora (A7)
const RAIO_DETECCAO_BASE_LOBO = 14;//<<< FIM DO TRECHO ORIGINAL 71
//>>> TRECHO ORIGINAL 72
const TEMPO_ALERTA_LOBO_MIN = 0.8;
const TEMPO_ALERTA_LOBO_MAX = 1.6; // "observar+avaliar" (MVP: um único estado) antes de decidir perseguir
// [ALTERADO — Sistema de Lobos, Etapa 13/12 "Colisão + Ferocidade", pedido
// do usuário: "adicione... ferocidade nos lobos"] Alcance de ataque um
// pouco maior (2.2→2.6) e cadência de mordida bem mais rápida
// (0.6s→0.35s) — o lobo agora "engaja de verdade" em vez de bater devagar.
// RAIO_ATAQUE_LOBO/TEMPO_ATAQUE_LOBO continuam a base; a mordida real
// (DANO_ATAQUE_LOBO) agora escala por `matilha.agressividade` (0.5-0.8, já
// existente desde a Etapa 3) dentro do case 'atacar' de
// atualizarLobosSelvagens — mesmo espírito de VELOCIDADE_PERSEGUICAO_LOBO
// logo abaixo, que já fazia esse escalonamento por matilha.
const RAIO_ATAQUE_LOBO = 2.6;
const TEMPO_ATAQUE_LOBO = 0.35; // intervalo entre "investidas" enquanto o avatar segue no alcance de ataque
const VELOCIDADE_PERSEGUICAO_LOBO = 2.6;
//<<< FIM DO TRECHO ORIGINAL 72
//>>> TRECHO ORIGINAL 73
const DANO_ATAQUE_LOBO = 9;
// [NOVO — Item 16, Configuração Global] multiplicador único de
// dificuldade geral, lido de estadoJogador.configuracaoGlobal.dificuldadeGeral.
// Usado tanto no dano real de lobo (acima) quanto no offset de
// dificuldade do minigame de índios (ver iniciarBatalhaIndio/onde
// b.dificuldade é calculado). Função (não constante) porque o jogador
// pode trocar o nível a qualquer momento no painel, sem reiniciar nada.
const MAPA_FATOR_DIFICULDADE_GERAL = { facil: 0.75, normal: 1, dificil: 1.3 };
//<<< FIM DO TRECHO ORIGINAL 73
//>>> TRECHO ORIGINAL 74
const FATOR_FEROCIDADE_LOBO_MIN = 1.0;  // matilha.agressividade mínima (0.5) → dano base ×1.0
const FATOR_FEROCIDADE_LOBO_MAX = 1.6;  // matilha.agressividade máxima (0.8) → dano base ×1.6 (até ~14.4 por mordida)
// [NOVO — Item 1, "Lobos ferozes ao levar tiro"] Estado temporário
// disparado quando o lobo leva QUALQUER dano (arma física ou status
// effect fogo/gelo) — independente da ferocidade já existente por
// agressividade de matilha (FATOR_FEROCIDADE_LOBO acima, que é
// permanente por matilha). Este é por-lobo e por-tempo: acumula com o
// fator de matilha (multiplica em cima, não substitui).
const DURACAO_ENFURECIDO_LOBO = 8; // segundos que o lobo fica enfurecido após ser atingido; renovado a cada novo golpe
const MULTIPLICADOR_VELOCIDADE_ENFURECIDO_LOBO = 1.5;
const MULTIPLICADOR_DANO_ENFURECIDO_LOBO = 1.5;
const COR_OLHO_ENFURECIDO_LOBO = 0xff0000;
// [NOVO — Item 10-13, sub-item 3: "4 estados de cor dos olhos"] Decisão
// do usuário: Normal (sem tint, textura padrão) / Alerta / Enfurecido
// (já existente acima) / Domesticado. Prioridade quando mais de um
// estado é tecnicamente verdadeiro ao mesmo tempo: enfurecido >
// domesticado > alerta > normal — ver aplicarCorOlhosLobo() e os pontos
// de chamada em atualizarLobosSelvagens()/domesticarLobo().
const COR_OLHO_ALERTA_LOBO = 0xffcc00; // âmbar — "de olho" antes de decidir perseguir/atacar
const INTENSIDADE_OLHO_ALERTA_LOBO = 0.9;
const COR_OLHO_DOMESTICADO_LOBO = 0x66ccff; // mesmo azul já usado nas estrelas de subirNivelAliado() — reaproveita a identidade visual do lobo aliado
const INTENSIDADE_OLHO_DOMESTICADO_LOBO = 0.6;
//<<< FIM DO TRECHO ORIGINAL 74
//>>> TRECHO ORIGINAL 75
const lobosDomesticados = [];
// =====================================================================
// [NOVO — Renovação do Sistema de Lobos, Etapa L10/12 — Ajuste visual do
// =====================================================================
// Decisão de escopo (roadmap L10 do CONTROLE-ETAPAS): efeito puramente
// visual e ADITIVO, aplicado por cima do modelo já pronto no exato
// momento em que um lobo é domesticado — mesmo espírito da L8
// (aplicarVariacaoLoboGuardiaoL8): NÃO mexe em `construirModeloLobo`
// (geometria base do lobo intacta) nem em `adaptarModeloLoboOmegaParaHub`,
// não cria máquina de estados nova, não afeta IA/combate/comando. O
// "conector" usado é o grupo `neckG` que `construirModeloLobo` já
// monta e expõe em `obj.userData.parts.neckG` — a coleira é só mais um
// filho desse grupo, do mesmo jeito que a aura dourada do Guardião (L8)
// é só mais um filho do grupo raiz.
//
// Geometria/material da coleira e do pingente são criados 1 ÚNICA VEZ em
// nível de módulo (não a cada domesticação) e COMPARTILHADOS entre todos
// os lobos domesticados — no three.js o mesmo objeto Geometry/Material
// pode ser referenciado por várias Mesh sem custo extra de memória/GPU,
// desde que nenhuma instância o mute (não mutamos aqui) — mesmo cuidado
// de "sem custo de performance perceptível" já seguido pelo reaproveitamento
// de cache de shell fur/material nas etapas anteriores (L7/L8).
const FLAG_VISUAL_DOMESTICADO_LOBO_L10 = true;
const COR_COLEIRA_DOMESTICADO_L10 = 0xb5432a; // vermelho-couro
const COR_PINGENTE_COLEIRA_L10 = 0xffd700; // dourado — mesmo tom da aura do Guardião (L8), reforça leitura de "aliado"
const _geoColeiraDomesticadoL10 = new THREE.TorusGeometry(0.245, 0.028, 8, 20);
const _matColeiraDomesticadoL10 = new THREE.MeshStandardMaterial({color:COR_COLEIRA_DOMESTICADO_L10, roughness:0.75, metalness:0.15});
const _geoPingenteDomesticadoL10 = new THREE.SphereGeometry(0.045, 10, 8);
const _matPingenteDomesticadoL10 = new THREE.MeshStandardMaterial({color:COR_PINGENTE_COLEIRA_L10, roughness:0.3, metalness:0.6, emissive:COR_PINGENTE_COLEIRA_L10, emissiveIntensity:0.25});
//<<< FIM DO TRECHO ORIGINAL 75
//>>> TRECHO ORIGINAL 76
const elPainelLoboAliado = document.getElementById('painel-lobo-aliado');
const elLoboAliadoNome = document.getElementById('lobo-aliado-nome');
const elBarraHpLoboAliado = document.getElementById('barra-hp-lobo-aliado');
const elValorHpLoboAliadoTexto = document.getElementById('valor-hp-lobo-aliado-texto');
const elBarraXpLoboAliado = document.getElementById('barra-xp-lobo-aliado');
const elValorXpLoboAliadoTexto = document.getElementById('valor-xp-lobo-aliado-texto');
const elLoboAliadoEstado = document.getElementById('lobo-aliado-estado');
//<<< FIM DO TRECHO ORIGINAL 76
//>>> TRECHO ORIGINAL 77
const FLAG_REENCONTRO_LOBO_ALIADO_L9 = true;
// Tempo acumulado (só enquanto comando==='guardar' E distância >
// RAIO_LOD_LOBO_SUSPENSO, ver bloco na L6 dentro de atualizarLoboAtivo)
// pra a separação contar como "longa" o bastante pra gerar o evento.
// Suposição assumida (sem número do Rogério): 3 minutos de jogo real —
// tempo que dá pra explorar uma área e voltar, sem exigir uma sessão
// inteira separado.
const TEMPO_MINIMO_SEPARACAO_REENCONTRO_L9 = 180;
// Raio de "voltou perto o bastante" pra disparar o evento — maior que
// DISTANCIA_SEGUIR_LOBO_ATIVO/DISTANCIA_CHEGADA_RETORNO_LOBO_ALIADO
// (ambos 3.2un., "perto de verdade") porque o reencontro deve disparar
// assim que o jogador estiver visivelmente perto de novo, não só quando
// já colado nele — cobre tanto "jogador manda retornar" quanto "jogador
// simplesmente visita o posto de guarda".
const RAIO_REENCONTRO_L9 = 8;
// Bônus de XP de convívio dado de uma vez no momento do reencontro, por
// cima do XP de convívio contínuo já existente (ganharXpAliado, 9c) —
// mesma função, sem sistema de XP paralelo.
const BONUS_XP_REENCONTRO_L9 = 40;
//<<< FIM DO TRECHO ORIGINAL 77
//>>> TRECHO ORIGINAL 78
const VARIANTES_INDIO_CACADOR = ['cacador','guerreiro'];
// AUMENTADO (sessão #30, pedido do usuário: "devia ter entre 5 a 10 índios
// ou mais nas aldeias e alguns caçando pelo vale" — com só 4 espalhados
// por uma área de 320x320, a chance de esbarrar em algum durante uma
// sessão normal de jogo era próxima de zero, o que na prática parecia
// "os índios não têm interação" mesmo com o código de interação certo).
const NUM_INDIOS_CACADORES = 10;
const FALAS_INDIOS_CACADORES = ['👋','😄','🌿','🏹','👀'];
const indiosCacadores = [];
// NOVO (sessão #26, pedido do usuário: "se interagir pressionando a
// tecla E, eles conversam com o personagem e perguntam sobre alguma
// caça"). Falas simples de diálogo por proximidade + tecla E, no mesmo
// espírito das falas dos NPCs de aldeia (FALAS_ABORIGENES), mas focadas
// em caça — já que estes índios especificamente vivem caçando no mundo
// aberto (ver criarIndioCacador/atualizarIndiosCacadores).
const FALAS_PERGUNTA_CACA = [
  'Você viu algum veado por perto? Ando de olho num há dias...',
  'Cuidado com pegadas frescas na trilha — pode ser uma caça boa por ali.',
  'Anda escassa a caça nesta estação. Cruzou com algum animal por aí?',
  'Se avistar um coelho ou um cervo, me avise — a aldeia agradece a carne.',
  'Fico de tocaia esperando o momento certo. Paciência é a maior arma do caçador.',
  'O vento hoje está a nosso favor — os animais não vão sentir nosso cheiro.'
];
//<<< FIM DO TRECHO ORIGINAL 78
//>>> TRECHO ORIGINAL 79
const CURIOSIDADES_INDIGENAS = [
  'Muitos povos indígenas brasileiros usam o urucum, semente de uma árvore nativa, pra fazer tinta vermelha usada em pinturas corporais e como proteção natural da pele contra o sol.',
  'O Brasil tem mais de 150 línguas indígenas faladas até hoje, cada uma com sua própria gramática e jeito de descrever o mundo.',
  'Várias aldeias organizam grandes casas comunais pra abrigar diversas famílias juntas, reforçando a vida coletiva do grupo.',
  'A técnica de trançar fibras vegetais, como as da palmeira buriti, é usada há gerações pra fazer cestos, esteiras e redes indígenas.',
  'Diversos povos indígenas têm calendários próprios, baseados no ciclo das chuvas, das fases da lua e da migração de peixes e aves.',
  'A mandioca, presente em quase toda mesa brasileira hoje, foi domesticada originalmente por povos indígenas da América do Sul.',
  'O arco e a flecha indígenas costumam ser feitos sob medida, ajustados à altura e à força de cada caçador.',
  'Muitos grupos indígenas guardam um conhecimento profundo sobre plantas medicinais da floresta, ensinado oralmente de geração em geração.',
  'A pintura corporal indígena pode indicar idade, papel social ou ocasião festiva, variando bastante de um povo para outro.',
  'Rios, cachoeiras e certas árvores costumam ser lugares sagrados pra diversos povos indígenas, ligados a histórias de origem do seu mundo.',
];
// Mensagens/emoji por tipo de item usado pra atordoar (sorteado por
// batalha em iniciarBatalha2D).
const ITENS_ATORDOAR_BATALHA2D = {
  fruta:     { emoji: '🥭', nome: 'fruta pesada',  mensagem: '🥭 Você derrubou a fruta pesada bem na hora — o índio ficou atordoado!' },
  tronco:    { emoji: '🪵', nome: 'tronco',         mensagem: '🪵 O tronco rolou e pegou o índio de surpresa — atordoado!' },
  armadilha: { emoji: '🪤', nome: 'armadilha',      mensagem: '🪤 Armadilha da floresta ativada — o índio ficou atordoado!' },
  cipo:      { emoji: '🌿', nome: 'cipó',           mensagem: '🌿 O cipó prendeu os pés do índio — atordoado por alguns segundos!' },
};
const CORES_TINTA_BATALHA2D = ['#ff5da2', '#5dc1ff', '#8dff5d', '#ffd35d'];
//<<< FIM DO TRECHO ORIGINAL 79
//>>> TRECHO ORIGINAL 80
function gerarPlataformasBatalha2D(W, H, dificuldade){
  const chao = H*0.78;
  const n = 2 + Math.min(3, dificuldade);
  const plataformas = [];
  for(let i=0;i<n;i++){
    plataformas.push({
      x: W*0.32 + Math.random()*W*0.42,
      y: chao - (70 + Math.random()*170),
      largura: 90 + Math.random()*70,
      // NOVO (v51, correção pós-teste): cada plataforma vira visualmente um
      // tronco caído ou uma pedra da floresta, em vez de uma barra lisa sem
      // identidade — usuário relatou não reconhecer nada pra "subir".
      tipo: Math.random() < 0.5 ? 'tronco' : 'pedra',
    });
  }
  return plataformas;
}
function gerarParticulasTransicaoBatalha2D(W, H){
  const tipos = ['folha','fumaca','luz'];
  const cores = { folha:'#7fd858', fumaca:'#c9a6ff', luz:'#ffe066' };
  const particulas = [];
  for(let i=0;i<44;i++){
    const ang = Math.random()*Math.PI*2;
    const vel = 120 + Math.random()*260;
    const tipo = tipos[Math.floor(Math.random()*tipos.length)];
    particulas.push({
      x: W/2, y: H/2,
      vx: Math.cos(ang)*vel, vy: Math.sin(ang)*vel,
      tamanho: 4 + Math.random()*8,
      cor: cores[tipo], tipo,
      rot: Math.random()*Math.PI*2,
    });
  }
  return particulas;
}
//<<< FIM DO TRECHO ORIGINAL 80
//>>> TRECHO ORIGINAL 81
function miraIndioB2D_E107(b){
  const ind = b.indio2d, j = b.jogador, ia = ind._ia || {}, d = b.dificuldade;
  const VEL = 260 + d*22, T = Math.max(0.1, Math.min(1.4, (ind.x - j.x)/VEL));
  let y = j.y, vy = j.vy || 0;
  if(d >= 1 && !j.noChao){ for(let t = 0; t < T; t += 0.04){ vy += 950*0.04; y += vy*0.04; if(y >= b.chao){ y = b.chao; break; } } }
  const alvo = Math.max(60, Math.min(b.chao - 6, y - (j.agachado ? 12 : 26)));
  const parado = (ia.parado || 0) > 0.5, noAr = !j.noChao;
  return { y: alvo, pDireto: Math.min(0.8, 0.2 + 0.1*d + (parado ? 0.3 : 0) + (noAr ? 0.15 : 0)) };
}
//<<< FIM DO TRECHO ORIGINAL 81
//>>> TRECHO ORIGINAL 82
const materialCalca  = new THREE.MeshStandardMaterial({ color: 0xc9b28a, roughness:0.7 });
// 0x1c1c1c (preto) para 0xe8ddc7 (bege/off-white), mesmo tratamento já
// dado a materialCabelo na Etapa C — só o valor inicial antes do estado
// salvo carregar; `estadoJogador.avatar.corSapato` continua sobrescrevendo
// via `.color.set(...)` normalmente (ver mais abaixo).
const materialSapato = new THREE.MeshStandardMaterial({ color: 0xe8ddc7, roughness:0.5 });
// (referência Vera Cruz)"] Cor inicial hardcoded atualizada para
// acompanhar o novo padrão de `corCabelo` em estadoPadrao() (castanho
// médio da referência, era um castanho quase preto). Mesmo padrão já
// usado por materialCalca/materialSapato acima: valor literal aqui só
// evita um "flash" da cor antiga no primeiro frame, antes de
// aplicarAparenciaAvatar() sincronizar com o estado salvo/padrão.
const materialCabelo = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness:0.85 });
const materialOlho   = new THREE.MeshStandardMaterial({ color: 0x141414, roughness:0.25 });
// PROPORÇÕES DO CORPO (revisão a pedido do usuário — "mais realista"):
// Antes o torso era uma única cápsula uniforme (peito e cintura com a
// mesma largura, silhueta em "pílula") e os ombros eram desproporcionais
// ao quadril (pivô do braço em ±0.33 contra pivô da perna em ±0.13, uma
// razão ombro/quadril de ~2.5x — bem acima da faixa humana real, ~1.15–1.3x
// — o que dava um efeito "cunha"/heroico exagerado). Mantemos a arquitetura
// 100% procedural (sem trocar para modelo importado): agora o torso é
// composto por duas cápsulas sobrepostas (peito mais largo em cima,
// cintura mais estreita embaixo, afunilando na altura da cintura), e os
// pivôs de ombro/quadril (usados pela animação de caminhada em
// atualizarAvatar e pelo anexo do item na mão em atualizarItemNaMao) foram
// reequilibrados para uma proporção mais próxima da humana — sem alterar
// a ALTURA total do personagem nem a posição Y de nenhum pivô, então a
// física de colisão/pulo e o encaixe do item na mão continuam corretos.
const grupoTorso = new THREE.Group();
//<<< FIM DO TRECHO ORIGINAL 82
//>>> TRECHO ORIGINAL 83
const materialArmacaoOculos = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.3 });
const materialLenteOculos = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.22 });
// PRÓPRIO da munhequeira, clonado de materialArmacaoOculos no momento da
// criação (mesma cor inicial 0x2a2a2a, visualmente idêntico a antes).
// Antes, a munhequeira (ver criarBraco mais abaixo) usava DIRETO
// materialArmacaoOculos — como esse material é uma referência ÚNICA
// compartilhada, mudar a cor da armação dos óculos também mudava a
// munhequeira junto, sem querer. Separado aqui pra permitir que o Modo
// Deus controle as duas cores de forma independente (ver
// renderizarSecaoModoDeusEditorAvatar).
const materialMunhequeira = materialArmacaoOculos.clone();
//<<< FIM DO TRECHO ORIGINAL 83

export { krArvToqueCss, krArvToqueSocar, krArvToqueSlot, _krArvM0, _krArvM1, _krArvM2, _krArvM3, _krArvN0, _krArvV0, _krArvAcc, _krArvAssar, _krArvAccGeo, _krArvFundirEstaticas, _krArvChunkDispor, _frames, METRICAS_DECISIVAS_E9, _difE9, OC_TERRENO_N, OC_TERRENO_PASSO, OC_TERRENO_SALTO, OC_PALETA_FUNDO, corFundoOC, OC_AMB_PARADAS, OC_AMB_SUAVIZACAO, OC_SUP_N, OC_SUP_LADO, OC_SUP_AMP, OC_RAIOS_POR_TIER, OC_RAIO_PERIODO, OC_RAIO_COMPR, OC_RAIO_PROF_MAX, OC_PART_POR_TIER, OC_PART_CAIXA, _ocMix, _ocMixHex, ambientePorProfundidadeOC, ondaSuperficieOC, _ocWrap, OC_FLORA_RAIO_ATIVO, OC_FLORA_SALTO, OC_FLORA_ESCALA_TIER, OC_FLORA_TIPOS, OC_FLORA_ARQUETIPOS, _ocGeoArquetipo, OC_EST_MAX_PECAS, OC_EST_ENTERRA, OC_EST_COR, _pc, OC_CORR_VIS_POR_TIER, OC_CORR_VIS_CAIXA, OC_CORR_VIS_MARGEM, OC_CORR_VIS_TOAST_CD, comprimentoRiscoCorrenteOC, intensidadeRiscoCorrenteOC, pertoDeCorrenteOC, mensagemAvisoCorrenteOC, OC_MORDIDA_OXIGENIO, OC_MORDIDA_PISO, OC_MORDIDA_INVUL, OC_MORDIDA_IMPACTO, OC_MORDIDA_VEL, OC_ALERTA_TOAST_CD, empurraoMordidaOC, perdaOxigenioMordidaOC, flashMordidaOceanoOC, OC_MAX_HOSTIS, OC_HOSTIL_DIST_ENTRADA, OC_HOSTIL_PAL, pecasHostilOC, OC_TESOURO_PECAS, OC_TESOURO_TOM, OC_TESOURO_BOB, OC_TESOURO_GIRO, OC_TESOURO_AVISO_CD, OC_TESOURO_EST_MAX, OC_TESOURO_EST_TENTATIVAS, OC_TESOURO_EST_FOLGA, OC_TESOURO_EST_ALCANCE, OC_TESOURO_EST_TIPOS, chaveTesouroEstruturaOC, OC_DESAFIOS, OC_DESAFIO_ARG_N, OC_DESAFIO_ARG_RAIO, OC_DESAFIO_ARG_PASSA, OC_DESAFIO_ARG_TEMPO, OC_DESAFIO_ARG_TENTATIVAS, OC_DESAFIO_ARG_RECOMP_DIST, OC_DESAFIO_ARG_ESPACO, OC_DESAFIO_ARG_PROF, OC_DESAFIO_ARG_DIST_ENTRADA, OC_DESAFIO_AVISO_DIST, OC_DESAFIO_TOM, OC_DESAFIO_PECAS, _ocDesafioLerp, OC_EV_CARENCIA, OC_EV_INTERVALO_BASE, OC_EV_INTERVALO_MIN, OC_EV_RETRY, OC_EV_FOLGA_FUNDO, OC_EV_TENTATIVAS, OC_EVENTO_CFG, OC_EVENTO_IDS, OC_EV_PERMITIDOS_B1, OC_EV_CARDUME_N, OC_EV_FADE, OC_EV_PECAS_PEIXE, OC_EV_PECAS_BALEIA, OC_EV_TOAST, fadeEventoOC, OC_EVA_TIPOS, OC_EVA_RAIOS_POR_TIER, OC_EVA_FIOS, OC_EVA_RAIO_COMP, OC_EVA_RAIO_INCL, OC_EVA_RAIO_MIN, OC_EVA_BRILHO_POR_TIER, OC_EVA_BOLHAS_POR_TIER, OC_EVA_BOLHA_ALTURA, OC_EVA_BOLHA_CICLO, OC_EVA_BOLHA_ABAIXO, OC_EVA_TOAST, posicaoBolhaEventoOC, _ocEvaPontos, OC_CSUB_AMORT, OC_CSUB_TOAST, volumeCorrenteSubitaOC, resumoCorrenteSubitaEventoOC, OC_MB_DIST_ENTRADA, OC_MB_ACORDA, OC_MB_DESISTE, OC_MB_ALERTA, OC_MB_INVUL, OC_MB_ALCANCE_GOLPE, OC_MB_CURA, OC_MB_VEL_VERT, OC_MB_TENTATIVAS, OC_MB_DESNIVEL_MAX, OC_MB_CFG, _ocMbDist3, faseMinibossOC, criarMinibossOC, _ocMbBanda, _ocMbMover, resumoMinibossOC, OC_MB_POSES, OC_MB_CORES_GR, poseVisualMinibossOC, atualizarHudMinibossOC, OC_DESC_RAIO_FAUNA, OC_DESC_RAIO_ESTR_EXTRA, OC_DESC_INTERVALO, OC_DESC_MAX_ESP, OC_DESC_MAX_EST, OC_DESC_MAX_REG, OC_DESC_NOMES, nomeDescobertaOC, _ocSvLista, OC_MISSAO_REC, OC_MISSAO_BONUS, OC_MISSAO_QTD, _ocMsPl, tituloMissaoOC, criarEstadoMissoesOC, _ocMsAvancar, missoesDetOC, missoesEventoOC, textoProgressoMissaoOC, OC_GELO_FORCA, OC_GELO_VEL, OC_GELO_ALCANCE, OC_GELO_DURACAO, OC_GELO_DURACAO_CHEFE, OC_ELEM_TOAST_CD, primeiroAlvoNoSegmentoOC, _ocElEstado, alvosElementaisOC, _ocElCriarBloco, PM2_CFG, PM2_VISUAIS, resetarTransformacaoMarinha, pm3PosicaoSegura, pm4GarantirFormas, PM5_CFG, PM5, PM5S, PM5J, PM5V, vagasTesouroPM5, pm5GarantirFormas, pm5CtxCardume, pm6PerderAlvo, pm6CtxCego, pm6LigarColisores, _pm6Hex, PM9_CFG, PM9_PECAS, PM9, PM9S, PM9V, PM9C, PM10B_CFG, PM10C_CFG, PM10C_PECAS, PM10C, PM10CA, OC_MAX_TUBAROES, OC_TUBARAO_DIST_ENTRADA, OC_TUBARAO_MARGEM_MUNDO, OC_TUBARAO_MAX_ATAQUES, OC_TUBARAO_CFG, _ocTbClamp, OC_MAX_CARDUMES, OC_MAX_MEMBROS_TOTAL, OC_CARDUME_MIN_MEMBROS, OC_CARDUME_MARGEM, OC_CARDUME_CFG, OC_MAX_CRIATURAS, OC_CRIATURA_DIST_ENTRADA, OC_CRIATURA_DIST_MIN, OC_CRIATURA_MARGEM, OC_CRIATURA_CFG, OC_CRIATURA_ANCORA, OC_CRIATURA_REGIOES, resumirLigacaoCriaturasCS, velocidadeCorrentezaSuperficieCS, correnteLevouAoPontoCS, CS_CHUVA_INICIO_INT, CS_CHUVA_FIM_TOLERANCIA, CS_CHUVA_EVENTO_DURACAO, CS_CHUVA_MAX_EVENTOS, CS_CHUVA_RAIO_CORRENTE, criarAgendadorChuvaSuperficieCS, FLAG_CHUVA_SUPERFICIE_CS12_2B, FLAG_CHUVA_ENTRADA_INVOLUNTARIA_CS12_3, CS_CHUVA_CAPTURA_RAIO, CS_CHUVA_RETENTATIVA, CS_CHUVA_AMOSTRA_INTERVALO, CS_CHUVA_RAIO_VISUAL, CS_CHUVA_RAIO_AVISO, CS_CHUVA_FIOS, CS_CHUVA_PARADA_RAIO, CS_CHUVA_FALHAS_MAX, ALT_MARCADOR_TRILHA_SAIDA, RAIO_GUIA_TRILHA_SAIDA, _geoTriMarcadorTrilhaCav, _matTriMarcadorTrilhaCav, _geoDiscoMarcadorTrilhaCav, ENTRADA_CAVERNA_TESTE_C1_4_X, ENTRADA_CAVERNA_TESTE_C1_4_Z, ENTRADAS_COM_MORCEGOS, FATOR_ALTURA_TETO_CAVERNA, FATOR_CLARIDADE_CAVERNA, POMAR_CENTRO_X, POMAR_CENTRO_Z, POMAR_OFFSETS, pomarArvores, pomarEstados, POSICOES_COLISAO_POMAR, TEMPO_CORTE_ARVORE_POMAR, TEMPO_CRESCIMENTO_ARVORE_POMAR, TEMPO_REPLANTIO_MIN, TEMPO_REPLANTIO_VAR, GOLPES_NECESSARIOS_ARVORE, NUM_ARVORES_MUNDO, arvoresMundoObjetos, arvoresMundoEstados, RAIO_ARVORES_CORTAVEIS_VILA, INDICES_ARVORES_CORTAVEIS, DISTANCIA_MINIMA_ENTRE_ARVORES, CONFIG_SEMENTE, estadoRochaGatilho, DURACAO_TREMOR_ROCHA_GATILHO, DURACAO_ROLAGEM_ROCHA_GATILHO, DESLOCAMENTO_ROLAGEM_ROCHA_GATILHO, AMPLITUDE_TREMOR_ROCHA_GATILHO, agruparPontosLago, FRASES_JACARE_FOFOQUEIRO, CORES_JACARE, geoTorsoJacare, geoBarrigaJacare, geoListraBarrigaJacare, geoEspinhoJacare, geoCoxaJacare, geoPeJacare, geoGarraJacare, geoBracoJacare, geoCranioJacare, geoFocinhoGrandeJacare, geoLinhaFocinhoJacare, geoBocaJacareGrande, geoMandibulaJacare, geoDenteFrenteJacare, geoDenteLadoJacare, geoOrelhaJacare, geoOlhoBolhaJacare, geoNarinaFlapJacare, geoNarinaFuroJacare, geoBochechaJacare, geoSorrisoJacare, geoSegmentosCaudaJacare, matDenteJacare, matBocaJacare, matBochechaJacare, COOLDOWN_ATAQUE_VINGANCA_NPC_VILA, DANO_ATAQUE_VINGANCA_NPC_VILA, VELOCIDADE_PERSEGUICAO_VINGANCA_NPC_VILA, FRASES_VINGANCA_NPC_VILA, sortearPontoNadoJacare, pontoBeiraJacareMaisPerto, mergulharJacare, voltarPraiaJacare, CORES_COGUMELO, INDICE_COR_COGUMELO_AZUL, COGUMELOS_PEQUENOS_INFO, LIMITE_MAX_ITEM_PADRAO, LIMITES_MAX_ITEM_INVENTARIO, limiteMaxItemInventario, powerupsAtivos, powerupsConfigAtivos, RAIO_MIN_MOEDA, RAIO_MAX_MOEDA, ESPESSURA_MOEDA, geometriaMoedaBase, criarNuvem, camadasNuvens, gerarTexturaParticulaClima, texturaParticulaClima, RAIO_AREA_CLIMA, ALTURA_AREA_CLIMA, CACHE_COR_CEU_TOPO_CHUVA, CACHE_COR_CEU_BASE_CHUVA, CACHE_COR_CEU_TOPO_NEVE, CACHE_COR_CEU_BASE_NEVE, CACHE_COR_FOG_CHUVA, CACHE_COR_FOG_NEVE, CACHE_COR_CEU_TOPO_AREIA, CACHE_COR_CEU_BASE_AREIA, CACHE_COR_FOG_AREIA, FOG_DENSIDADE_BASE, NUM_MATILHAS_LOBOS, MAX_MATILHAS_FIXAS_VILA_PRINCIPAL, RAIO_TERRITORIO_MATILHA, LOBOS_POR_MATILHA_MIN, LOBOS_POR_MATILHA_MAX, INTERVALO_UIVO_MATILHA_MIN, INTERVALO_UIVO_MATILHA_MAX, FATOR_ESCALA_LOBO, FLAG_LOBO_GUARDIAO_L8, CHANCE_LOBO_GUARDIAO_L8, FATOR_ESCALA_EXTRA_GUARDIAO_L8, COR_AURA_GUARDIAO_L8, FATOR_HP_GUARDIAO_L8, PROB_MATILHA_LOBO_POR_CHUNK, MAX_MATILHAS_LOBO_DINAMICAS, matilhasLoboPorChunk, LOBOS_POR_MATILHA_CHUNK_MIN, LOBOS_POR_MATILHA_CHUNK_MAX, FLAG_MATILHA_UNICA_LOBOS_L3, RAIO_TERRITORIO_MANADA_ELEFANTE, VELOCIDADE_ELEFANTE, RAIO_FUGA_ELEFANTE, FOME_ELEFANTE_MAX, GANHO_FOME_ELEFANTE_POR_SEGUNDO, REDUCAO_FOME_ELEFANTE_PASTANDO_POR_SEGUNDO, ELEFANTES_POR_MANADA_MIN, ELEFANTES_POR_MANADA_MAX, HP_ELEFANTE, FATOR_ESCALA_ELEFANTE, manadasElefantes, elefantesNoMundo, MIN_LOBOS_PARA_ATACAR_ELEFANTE, RAIO_DETECCAO_ELEFANTE_LOBO, RAIO_CERCO_ELEFANTE_LOBO, VELOCIDADE_CERCO_ELEFANTE_LOBO, VELOCIDADE_GIRO_CERCO_ELEFANTE_LOBO, TEMPO_CERCO_ELEFANTE_MIN, TEMPO_CERCO_ELEFANTE_MAX, TEMPO_COOLDOWN_ELEFANTE_POR_MATILHA, TEMPO_VIDA_CARCACA_LOBO, RAIO_RECONHECIMENTO_CARCACA_AVATAR, RAIO_CONSUMO_CARCACA_FAUNA, carcacasLoboAtivas, VELOCIDADE_LOBO, RAIO_LOD_LOBO_ATIVO, RAIO_LOD_LOBO_SUSPENSO, INTERVALO_LOD_LOBO_THROTTLE, RAIO_DETECCAO_BASE_LOBO, TEMPO_ALERTA_LOBO_MIN, TEMPO_ALERTA_LOBO_MAX, RAIO_ATAQUE_LOBO, TEMPO_ATAQUE_LOBO, VELOCIDADE_PERSEGUICAO_LOBO, DANO_ATAQUE_LOBO, MAPA_FATOR_DIFICULDADE_GERAL, FATOR_FEROCIDADE_LOBO_MIN, FATOR_FEROCIDADE_LOBO_MAX, DURACAO_ENFURECIDO_LOBO, MULTIPLICADOR_VELOCIDADE_ENFURECIDO_LOBO, MULTIPLICADOR_DANO_ENFURECIDO_LOBO, COR_OLHO_ENFURECIDO_LOBO, COR_OLHO_ALERTA_LOBO, INTENSIDADE_OLHO_ALERTA_LOBO, COR_OLHO_DOMESTICADO_LOBO, INTENSIDADE_OLHO_DOMESTICADO_LOBO, lobosDomesticados, FLAG_VISUAL_DOMESTICADO_LOBO_L10, COR_COLEIRA_DOMESTICADO_L10, COR_PINGENTE_COLEIRA_L10, _geoColeiraDomesticadoL10, _matColeiraDomesticadoL10, _geoPingenteDomesticadoL10, _matPingenteDomesticadoL10, elPainelLoboAliado, elLoboAliadoNome, elBarraHpLoboAliado, elValorHpLoboAliadoTexto, elBarraXpLoboAliado, elValorXpLoboAliadoTexto, elLoboAliadoEstado, FLAG_REENCONTRO_LOBO_ALIADO_L9, TEMPO_MINIMO_SEPARACAO_REENCONTRO_L9, RAIO_REENCONTRO_L9, BONUS_XP_REENCONTRO_L9, VARIANTES_INDIO_CACADOR, NUM_INDIOS_CACADORES, FALAS_INDIOS_CACADORES, indiosCacadores, FALAS_PERGUNTA_CACA, CURIOSIDADES_INDIGENAS, ITENS_ATORDOAR_BATALHA2D, CORES_TINTA_BATALHA2D, gerarPlataformasBatalha2D, gerarParticulasTransicaoBatalha2D, miraIndioB2D_E107, materialCalca, materialSapato, materialCabelo, materialOlho, grupoTorso, materialArmacaoOculos, materialLenteOculos, materialMunhequeira };
concluir('lote-folha-11', __t0);
