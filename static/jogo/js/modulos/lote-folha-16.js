// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
import { TAMANHO_TEXTURA_ROSTO, HUB_REGIOES_CFG, _hubBaixaFreq, EXPANSAO_HUB_E4, MACICOS_E4, _ruidoAnelE2, swLerp, chunksVoxelAtivos, NIVEL_OCEANO, _csClamp01, CS_FATOR_SOLO_POCA, CS_ENTRADA_COND_MAX, PERFIS_TEMA_SUBMERSA_CS, _csTemEspecie, _csEscolhaPonderada, ESTADOS_NADO_CS, _csDifAngulo, CS_CORRENTE_TIPOS, CS_CORRENTE_MAX, CS_NAV_TOL_FINAL, CS_NAV_TOL_INTERMEDIARIO, _csDistNos, _csDijkstra, _csBolsaoEstadoEm, CS_BOLSAO_AVISO, CS_BOLSAO_ROTA_FATOR, CS_BOLSAO_FOLGA_CHEGADA, _csBolqueadoEmItem, bloquearBolsaoNpcCS, liberarBolsaoNpcCS, CS_CARDUME_MARGEM_TUNEL, CS_CRIATURAS_ESCALA, _csClamp01Seg, CS_AGUA_VIVA_TRANSICAO_S, _csSuaveCS, faseCicloCaranguejoCS, CS_CARANGUEJO_BLINDADO_MIN, CS_CARANGUEJO_VULNERAVEL_MIN, brilhoCristalCaranguejoCS, pontoFracoCaranguejoCS, poseGarraCaranguejoCS, posePernaCaranguejoCS, _csGCor3, CS_ENGOLIDOR_BOLHAS_BARRIGA, CS_ENGOLIDOR_BOLHAS, CS_SERPENTE_SEGMENTOS, _csFracCS, CS_SERPENTE_ESPACO, CS_SERPENTE_ESCALA, pontoNaRotaSerpenteCS, CS_GUARDIAO_TRANSICAO, CS_GUARDIAO_COR_NUCLEO, CS_GUARDIAO_COR_CORPO, CS_GUARDIAO_FASES, CS_GUARDIAO_ONDAS, CS_GUARDIAO_SETAS, CS_GUARDIAO_BOLHAS, _csArred, CS_EVENTO_CORRENTE_RAMPA, CS_CORRENTE_VEL, _csChaveAresta, CS_CHUVA_CAVERNA, logCS, CS_CARANGUEJO_PONTO_FRACO_TRAS, CS_CARANGUEJO_ESCALA, CS_IA_CFG94, liberarBolsaoCS, CS_IA_CFG95, _csvAdd, CS_PAL, _csvSeg, OC_MUNDO_TAM, _ocRuido } from './lote-folha-10.js';
import { TAMANHO_MAPA, suave, COORDS_PORTAIS, TEMPO_DESCANSO_MIN_VERME, TEMPO_DESCANSO_MAX_VERME, chaveChunkVoxel, TIPOS_BLOCO_VOXEL, CS_OBJETIVOS, CS_MIN_TUNEL, _csGParte, _csGEsfera, _csGLeque, _csGJuntar, _csOlhoRealEngCS, OC_REGIOES, OC_GEOLOGIAS, OC_ESPECIES, OC_ZONAS, KR_criarTransicao } from './lote-folha-01.js';
const __t0 = marcar('lote-folha-16');
//>>> TRECHO ORIGINAL 1
const NOMES_FASES_LUA = ['Nova','Crescente','Quarto Crescente','Gibosa','Cheia','Minguante'];
const ILUMINACAO_POR_FASE = [0.04, 0.32, 0.5, 0.75, 0.98, 0.5];
const DIAS_POR_FASE = 2;
function gerarTexturaSombraFase(fracaoIluminada, crescente){
  const tam = TAMANHO_TEXTURA_ROSTO;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  const r = tam/2;
  ctx.save();
  ctx.beginPath(); ctx.arc(r,r,r*0.94,0,Math.PI*2); ctx.clip();
  ctx.fillStyle = 'rgba(8,10,24,0.8)';
  ctx.fillRect(0,0,tam,tam);
  ctx.globalCompositeOperation = 'destination-out';
  const deslocamento = r * 2 * (1 - fracaoIluminada) * (crescente ? 1 : -1);
  ctx.beginPath();
  ctx.ellipse(r + deslocamento, r, r*0.98, r*0.98, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
  return new THREE.CanvasTexture(cv);
}
const TEXTURAS_FASE_LUA = NOMES_FASES_LUA.map((_,i)=>{
  const crescente = i <= 4; // 0..4 crescendo até Cheia, 5 (Minguante) decrescendo
  return gerarTexturaSombraFase(ILUMINACAO_POR_FASE[i], crescente);
});
// troca de geometria 3D de SistemaLua (`setFase`). `TEXTURAS_FASE_LUA`/
// `ILUMINACAO_POR_FASE`/`obterFaseLuaAtual()` continuam ativos (ainda
// usados por `atualizarCeuVivo` para decidir a fase 3D — ver abaixo) —
// só o sprite de sombra em si saiu de cena.
const materialSombraLua = new THREE.SpriteMaterial({ map: TEXTURAS_FASE_LUA[4], transparent:true, depthWrite:false, opacity:0 });
const spriteSombraLua = new THREE.Sprite(materialSombraLua);
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const HUB_RELEVO = (function(){
  const R = {
    versao: 'HR2a', permitido: false, campos: [],
    // máscara de segurança (0 = não mexer): protege a costura com o terreno por chunk (borda), o spawn central e os 4 portais
    mascara(x, z){
      const lim = TAMANHO_MAPA / 2;
      let m = suave(26, 60, Math.min(lim - Math.abs(x), lim - Math.abs(z)));   // 0 até 26 u da borda (a costura de chunk blenda 24 u), 1 a partir de 60 u
      m = Math.min(m, suave(24, 44, Math.sqrt(x * x + z * z)));                // centro/spawn intocado até 24 u
      for(const p of COORDS_PORTAIS){ m = Math.min(m, suave(20, 34, Math.hypot(x - p.x, z - p.z))); } // portais (achatados até 20 u)
      return m;
    },
    registrarCampo(nome, fn){ if(typeof fn !== 'function') return false; R.campos.push({ nome: String(nome), fn: fn }); return true; },
    delta(x, z, h){ let s = 0; for(let i = 0; i < R.campos.length; i++){ const v = R.campos[i].fn(x, z, h); if(v === v && isFinite(v)) s += v; } return s * R.mascara(x, z); }
  };
  try{ R.permitido = !!(window.HUB_RECON && window.HUB_RECON.novoHubPermitido()); }catch(e){ R.permitido = false; }
  try{ if(window.HUB_RECON){ window.HUB_RECON.relevo = R; window.HUB_RECON.registrarModulo('HUB-NEW-WORLD', { parte: 'gancho de relevo (HR2a)', identidade: true }); } }catch(e){}
  return R;
})();
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function _hubRelevoRegioes(x, z){
  let d = 0;
  // 🌸 Vale das Flores (leste): vale suave (eixo leste-oeste) que sobe para os lados + ondulações
  { const w = 1 - suave(30, 65, Math.hypot(x - 95, z - 45)); if(w > 0){ const dz = z - 45; d += w * (Math.min(3.2, 0.002 * dz * dz) + 1.1 * (0.5 + 0.5 * Math.sin(x * 0.07 + z * 0.05))); } }
  // 🌬️ Penhascos do Vento (nordeste): duas mesas (platôs) com rampas de 7 u
  { const M = HUB_REGIOES_CFG.mesas; for(let i = 0; i < M.length; i++){ const r = Math.hypot(x - M[i].centro[0], z - M[i].centro[1]); if(r < M[i].raio) d += M[i].altura * (1 - suave(M[i].raio - M[i].rampa, M[i].raio, r)); } }
  // 🌳 Floresta das Raízes (oeste do centro): montículos irregulares (raízes/ondulações)
  { const w = 1 - suave(25, 55, Math.hypot(x + 45, z - 45)); if(w > 0){ d += w * 2.4 * Math.max(0, Math.sin(x * 0.11 + 1.0) * Math.sin(z * 0.10 + 0.5)); } }
  // 🍄 Vale dos Cogumelos Azuis (sul): bacia com borda de 3,4 u e uma abertura voltada para o centro
  { const dx = x - 10, dz = z - 112, r = Math.hypot(dx, dz); if(r > 30 && r < 64){ const cosT = (-dz) / r; d += suave(30, 44, r) * (1 - suave(50, 64, r)) * 3.4 * (1 - suave(0.78, 0.95, cosT)); } }
  return d;
}
function _hubPesoCaminho(x, z){
  const C = HUB_REGIOES_CFG.caminho; let wp = 0;
  for(const cm of HUB_REGIOES_CFG.caminhos){
    const len = Math.hypot(cm.alvo[0], cm.alvo[1]), ux = cm.alvo[0] / len, uz = cm.alvo[1] / len;
    const u = x * ux + z * uz; if(u < C.inicio[0] || u > len) continue;
    const lat = -x * uz + z * ux, dist = Math.abs(lat - C.ondulacao * Math.sin(u * 0.05 + cm.fase));
    const aw = suave(C.inicio[0], C.inicio[1], u) * (1 - suave(len - 8, len, u));
    wp = Math.max(wp, aw * (1 - suave(C.largura, C.borda, dist)));
  }
  return wp;
}
function hubCampoRegioes(x, z, h){
  const r2 = x * x + z * z; if(r2 < 576) return 0;                       // centro (spawn): a máscara já zera, evita custo
  const J = HUB_REGIOES_CFG.raioJanela, r = Math.sqrt(r2); if(r >= J[1]) return 0;
  const terra = suave(0.2, 1.6, h); if(terra <= 0) return 0;              // lagos e praias legados intactos
  const rwin = 1 - suave(J[0], J[1], r);
  const dReg = _hubRelevoRegioes(x, z) * rwin;
  const wp = _hubPesoCaminho(x, z) * rwin;
  let delta = dReg;
  if(wp > 0){ const alvo = Math.max(HUB_REGIOES_CFG.caminho.alvoMin, _hubBaixaFreq(x, z) + dReg); delta = dReg * (1 - wp) + (alvo - h) * wp; }   // caminho = relevo regional sem as ondulações curtas
  return delta * terra;
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function reliefeAnelE4(x, z){
  if(!EXPANSAO_HUB_E4.ligado) return 0;
  const r2 = x * x + z * z; if(r2 < 240 * 240) return 0;
  let add = 0;
  for(let i = 0; i < MACICOS_E4.length; i++){
    const m = MACICOS_E4[i], dx = x - m.cx, dz = z - m.cz, d2 = dx * dx + dz * dz, R2 = m.R * m.R;
    if(d2 >= R2) continue;
    const q = 1 - d2 / R2;
    let forma = q * Math.sqrt(q);   // q^1.5: base larga, topo arredondado
    const rug = 1 - Math.abs(_ruidoAnelE2(x * 1.0, z * 1.0, m.semente));   // cristas
    forma *= 0.86 + 0.28 * rug;
    const along = dx * m.ux + dz * m.uz, perp = -dx * m.uz + dz * m.ux + Math.sin(along * 0.07 + m.semente) * 4;
    const corte = Math.exp(-(perp * perp) / (2 * 8.5 * 8.5));   // desfiladeiro ~ 10 u de piso
    add += m.H * forma * (1 - 0.97 * corte);
  }
  if(add === 0) return 0;
  return add * suave(240, 254, Math.sqrt(r2));
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function swHash(n){ const s = Math.sin(n)*43758.5453; return s-Math.floor(s); }
function swNoise(n){ const i=Math.floor(n), f=n-i; return swLerp(swHash(i), swHash(i+1), f*f*(3-2*f)); }
function construirTemplateVermeAreia(){
  const SEGMENTOS_TUBO = 90, SEGMENTOS_RADIAIS = 14;
  const pontosCurva = [];
  for(let i=0;i<=12;i++){
    const t = i/12;
    pontosCurva.push(new THREE.Vector3(Math.sin(t*Math.PI*2.3)*1.4, 0, t*22-11));
  }
  const curva = new THREE.CatmullRomCurve3(pontosCurva);
  const frames = curva.computeFrenetFrames(SEGMENTOS_TUBO, false);
  function raioCorpo(t){
    // mais grosso no meio, afinando pras duas pontas — cabeça um pouco
    // mais larga que a cauda, assimetria proposital pra parecer mais vivo
    const perfil = Math.sin(Math.min(t*3.6,1)*Math.PI*0.5) * Math.sin(Math.min((1-t)*2.2,1)*Math.PI*0.5);
    return 0.35 + perfil*1.55 + swNoise(t*18)*0.06;
  }
  const positions=[], normals=[], uvs=[], indices=[];
  for(let i=0;i<=SEGMENTOS_TUBO;i++){
    const t = i/SEGMENTOS_TUBO;
    const centro = curva.getPointAt(t);
    const normal = frames.normals[i], binormal = frames.binormals[i];
    const r = raioCorpo(t);
    for(let j=0;j<=SEGMENTOS_RADIAIS;j++){
      const ang = j/SEGMENTOS_RADIAIS*Math.PI*2;
      const enrugado = 1 + swNoise(ang*2.5 + t*40)*0.05; // anéis de textura, sem normal map
      const nx = Math.cos(ang)*enrugado, ny = Math.sin(ang)*enrugado;
      const vertice = new THREE.Vector3().addScaledVector(normal, nx*r).addScaledVector(binormal, ny*r).add(centro);
      positions.push(vertice.x, vertice.y, vertice.z);
      const normalVertice = new THREE.Vector3().addScaledVector(normal, nx).addScaledVector(binormal, ny).normalize();
      normals.push(normalVertice.x, normalVertice.y, normalVertice.z);
      uvs.push(t*6, j/SEGMENTOS_RADIAIS);
    }
  }
  for(let i=0;i<SEGMENTOS_TUBO;i++){
    for(let j=0;j<SEGMENTOS_RADIAIS;j++){
      const a=i*(SEGMENTOS_RADIAIS+1)+j, b=a+SEGMENTOS_RADIAIS+1, c=a+1, d=b+1;
      indices.push(a,b,c, b,d,c);
    }
  }
  // NOVO (v257, achado ao investigar "dá pra ver o interior dele"): o tubo
  // do corpo era ABERTO nas duas pontas (boca em t=0, cauda em t=1) — só o
  // "casco" lateral (anéis conectados) era construído acima, sem nenhuma
  // face fechando as extremidades. Em ângulos onde a abertura fica visível
  // (verme erguido/inclinado na pose de ameaça), dava pra enxergar através
  // do buraco pro vazio "oco" dentro do corpo. Fecha as duas pontas com um
  // leque de triângulos ligando um vértice central (o próprio ponto da
  // curva em t=0/t=1) ao anel de borda já construído acima — mesmo raio,
  // mesma malha, só adiciona a "tampa". Winding invertido entre as duas
  // pontas de propósito (mesma técnica de tampar as duas bases de um
  // cilindro): cada tampa precisa ficar de frente pra FORA do corpo, e as
  // pontas apontam em direções opostas.
  function adicionarTampaVerme(t, idxAnel){
    const centro = curva.getPointAt(t);
    const tangente = frames.tangents[idxAnel];
    const sinalNormal = (t===0) ? -1 : 1; // tampa da boca aponta pra trás, da cauda pra frente
    const idxCentro = positions.length/3;
    positions.push(centro.x, centro.y, centro.z);
    normals.push(tangente.x*sinalNormal, tangente.y*sinalNormal, tangente.z*sinalNormal);
    uvs.push(0.5, 0.5);
    const baseAnel = idxAnel*(SEGMENTOS_RADIAIS+1);
    for(let j=0;j<SEGMENTOS_RADIAIS;j++){
      const a = baseAnel+j, b = baseAnel+j+1;
      if(t===0) indices.push(idxCentro, b, a);
      else indices.push(idxCentro, a, b);
    }
  }
  adicionarTampaVerme(0, 0);
  adicionarTampaVerme(1, SEGMENTOS_TUBO);
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  bodyGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals,3));
  bodyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs,2));
  bodyGeo.setIndex(indices);
  // AJUSTE (v244): pedido do usuário — "verme deve parecer uma minhoca
  // gigante": trocamos o bege de verme-da-areia por um rosa-acastanhado
  // úmido, mais próximo de minhoca de verdade (a cor antiga fica só como
  // comentário de referência, caso precise reverter).
  const skinMat = new THREE.MeshStandardMaterial({ color:0xB5695A, roughness:0.75, metalness:0.05 });
  const bodyMesh = new THREE.Mesh(bodyGeo, skinMat);
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  // Verrugas/placas rochosas (tema do loot "Escama Rochosa") — instanciadas
  // (InstancedMesh), mesma geometria/material pra todas as unidades.
  const geoVerruga = new THREE.DodecahedronGeometry(0.22, 0);
  const matVerruga = new THREE.MeshStandardMaterial({ color:0x7a4638, roughness:1 }); // AJUSTE v244: tom terroso mais próximo do rosa-acastanhado da minhoca
  const NUM_VERRUGAS = 40;
  const wartMesh = new THREE.InstancedMesh(geoVerruga, matVerruga, NUM_VERRUGAS);
  const mtx = new THREE.Matrix4();
  for(let i=0;i<NUM_VERRUGAS;i++){
    const t = 0.08 + (i/NUM_VERRUGAS)*0.84 + swNoise(i*3.1)*0.02;
    const idxFrame = Math.min(SEGMENTOS_TUBO, Math.round(t*SEGMENTOS_TUBO));
    const centro = curva.getPointAt(t);
    const normal = frames.normals[idxFrame], binormal = frames.binormals[idxFrame];
    const ang = swNoise(i*7.7)*Math.PI*2;
    const r = raioCorpo(t)*0.98;
    const pos = new THREE.Vector3().addScaledVector(normal, Math.cos(ang)*r).addScaledVector(binormal, Math.sin(ang)*r).add(centro);
    mtx.compose(pos, new THREE.Quaternion(), new THREE.Vector3(0.8+swNoise(i)*0.6, 0.8+swNoise(i+50)*0.6, 0.8+swNoise(i+99)*0.6));
    wartMesh.setMatrixAt(i, mtx);
  }
  wartMesh.instanceMatrix.needsUpdate = true;
  // NOVO (v244): anéis de segmentação — a marca visual mais característica
  // de uma minhoca de verdade (corpo dividido em segmentos por sulcos/anéis
  // transversais). Um torus fino, mais escuro que a pele, encaixado ao
  // redor do tubo em vários pontos ao longo da curva (raio de cada anel
  // segue raioCorpo(t) local, então acompanha o afinamento pras pontas).
  // Puramente aditivo — não mexe em bodyMesh/wartMesh, só soma um 3º
  // InstancedMesh ao grupo.
  const NUM_ANEIS_SEGMENTO = 26;
  const geoAnelSegmento = new THREE.TorusGeometry(1, 0.045, 6, 16);
  const matAnelSegmento = new THREE.MeshStandardMaterial({ color:0x5c2f26, roughness:0.9 });
  const ringMesh = new THREE.InstancedMesh(geoAnelSegmento, matAnelSegmento, NUM_ANEIS_SEGMENTO);
  const mtxAnel = new THREE.Matrix4();
  const quatAnel = new THREE.Quaternion();
  const eixoZ = new THREE.Vector3(0,0,1);
  for(let i=0;i<NUM_ANEIS_SEGMENTO;i++){
    // de 0.06 a 0.9 (evita empilhar em cima da boca em t=0 e da cauda fina em t=1)
    const t = 0.06 + (i/(NUM_ANEIS_SEGMENTO-1))*0.84;
    const idxFrame = Math.min(SEGMENTOS_TUBO, Math.round(t*SEGMENTOS_TUBO));
    const centro = curva.getPointAt(t);
    const tangente = frames.tangents[idxFrame];
    const r = raioCorpo(t)*1.03; // levemente por fora da pele, pra não fazer z-fighting
    quatAnel.setFromUnitVectors(eixoZ, tangente);
    mtxAnel.compose(centro, quatAnel, new THREE.Vector3(r, r, r));
    ringMesh.setMatrixAt(i, mtxAnel);
  }
  ringMesh.instanceMatrix.needsUpdate = true;
  // Boca (cabeça = t=0 da curva): anéis de dentes + garganta escura, num
  // grupo à parte (nome fixo pra achar depois de cada clone via
  // getObjectByName) pra poder abrir/mostrar só nos estados de ataque.
  const mouthGroup = new THREE.Group();
  mouthGroup.name = 'vermeBoca';
  const pontoCabeca = curva.getPointAt(0);
  const tangCabeca = curva.getTangentAt(0);
  mouthGroup.position.copy(pontoCabeca);
  mouthGroup.lookAt(pontoCabeca.clone().sub(tangCabeca));
  const geoGarganta = new THREE.CylinderGeometry(0.9,0.9,1.2,14,1,true);
  const matGarganta = new THREE.MeshStandardMaterial({ color:0x2b0f0f, side:THREE.BackSide, roughness:1 });
  const garganta = new THREE.Mesh(geoGarganta, matGarganta);
  garganta.rotation.x = Math.PI/2;
  garganta.position.z = 0.4;
  mouthGroup.add(garganta);
  // AJUSTE (v244): "dentes afiados" — mais finos na base (0.09→0.065),
  // mais compridos (0.4→0.5) e com leve variação de tamanho por dente
  // (swNoise) pra parecerem presas irregulares de verdade, não um anel
  // uniforme de cones. Cor mais branca/contrastante (marfim) pra ficarem
  // mais visíveis contra a garganta escura.
  // [CORREÇÃO v251] Antes, cada dente era um THREE.Mesh individual — 30
  // dentes = 30 draw calls por verme (3 anéis × 10 dentes), mesmo
  // compartilhando geometria/material (isso NÃO reduz draw calls no
  // WebGL, só InstancedMesh reduz). Inconsistente com verrugas/anéis do
  // mesmo verme, que já eram InstancedMesh desde o início — corrigido
  // aqui pra usar o mesmo padrão, cortando 30 draw calls por verme pra 1
  // só. Puramente visual/estrutural: cada dente mantém exatamente a mesma
  // posição/rotação/escala de antes, só reorganizado em uma matriz de
  // instância em vez de 30 objetos separados.
  const geoDente = new THREE.ConeGeometry(0.065, 0.5, 5);
  const matDente = new THREE.MeshStandardMaterial({ color:0xf2ede0, roughness:0.45 });
  const ANEIS_DENTES = 3, DENTES_POR_ANEL = 10;
  const NUM_DENTES = ANEIS_DENTES * DENTES_POR_ANEL;
  const dentesMesh = new THREE.InstancedMesh(geoDente, matDente, NUM_DENTES);
  const dummyDente = new THREE.Object3D();
  let idxDente = 0;
  for(let anel=0; anel<ANEIS_DENTES; anel++){
    const raioAnel = 0.55 + anel*0.22;
    for(let i=0;i<DENTES_POR_ANEL;i++){
      const ang = (i/DENTES_POR_ANEL)*Math.PI*2 + anel*0.3;
      dummyDente.position.set(Math.cos(ang)*raioAnel, Math.sin(ang)*raioAnel, 0.15-anel*0.12);
      dummyDente.lookAt(dummyDente.position.clone().multiplyScalar(2));
      dummyDente.rotateX(Math.PI/2); // MESMA chamada que o dente.rotateX(Math.PI/2) de antes — rotação de eixo local via quaternion, não Euler manual (evita divergir do resultado original)
      const variacao = 0.75 + swNoise(anel*13+i*4.2)*0.5; // presas de tamanho levemente irregular
      dummyDente.scale.setScalar(variacao);
      dummyDente.updateMatrix();
      dentesMesh.setMatrixAt(idxDente++, dummyDente.matrix);
    }
  }
  dentesMesh.instanceMatrix.needsUpdate = true;
  mouthGroup.add(dentesMesh);
  mouthGroup.visible = false; // só aparece durante emergir/atacar
  const grupo = new THREE.Group();
  grupo.add(bodyMesh, wartMesh, ringMesh, mouthGroup);
  return { grupo };
}
const TEMPLATE_VERME_AREIA = construirTemplateVermeAreia();
// --- Partículas de areia (object pool — mesmo padrão já usado em
// atualizarParticulasFogoDragao, só que com reaproveitamento explícito de
// instância em vez de criar/descartar Mesh a cada explosão) -----------
const POOL_PARTICULAS_AREIA = [];
const MAX_PARTICULAS_AREIA_POOL = 60;
const geoParticulaAreia = new THREE.SphereGeometry(0.18, 5, 5);
const matParticulaAreia = new THREE.MeshBasicMaterial({ color:0xD9C08C, transparent:true, opacity:0.85 });
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function alvoDentroTerritorio(verme){
  if(!verme.alvo) return false;
  const d = Math.hypot(verme.alvo.obj.position.x-verme.origem.x, verme.alvo.obj.position.z-verme.origem.z);
  return d <= verme.raioPatrulha;
}
function entrarEstadoVerme(verme, novoEstado){ verme.estado = novoEstado; verme.timerEstado = 0; }
function mudarParaDormindoVerme(verme){
  entrarEstadoVerme(verme, 'dormindo');
  verme.alvo = null;
  verme.tempoDescanso = TEMPO_DESCANSO_MIN_VERME + Math.random()*(TEMPO_DESCANSO_MAX_VERME-TEMPO_DESCANSO_MIN_VERME);
  verme.grupo.visible = false;
  verme.grupo.rotation.x = 0; // NOVO (v241): trava de segurança — garante corpo sempre plano ao voltar a se mover enterrado
  if(verme.mouthGroup) verme.mouthGroup.visible = false;
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function descarregarChunkVoxel(cx, cy, cz){
  // [ATUALIZADO v303 — Fase 3] Descarregar continua sempre seguro, mas
  // agora pelo motivo oposto ao comentário original da Fase 1: qualquer
  // bloco que o jogador minerou já foi gravado em
  // estadoJogador.mundoVoxelModificado NO MOMENTO da mineração (ver
  // registrarModificacaoVoxel, seção FASE 3 abaixo), não quando o chunk é
  // descartado. gerarChunkVoxel reaplica esse overlay toda vez que o
  // chunk precisa ser recriado do zero — então descartar o chunk da
  // memória aqui nunca perde nenhuma modificação do jogador.
  chunksVoxelAtivos.delete(chaveChunkVoxel(cx,cy,cz));
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const gruposMalhaRealVoxelPorChunk = new Map(); // chave "cx,cy,cz" -> THREE.Group
// ALTERADO (v316): Água agora participa da malha real (visível, minerável,
// colocável — ver TIPOS_BLOCO_VOXEL.AGUA_VOXEL) mesmo com solido:false.
// Este helper decide "faz parte da malha renderizada/raycastável e conta
// como vizinho opaco para occlusion culling" — um conceito ligeiramente
// diferente de "bloqueia o avatar" (que usa def.solido bruto diretamente,
// ver obterAlturaPocoVoxelReal e a checagem de colisão, não este helper).
// Por isso dá pra abrir uma exceção só para a Água aqui sem o avatar
// passar a "pisar" nela — continua nadando/atravessando normalmente.
// Lava fica de fora de propósito (fase futura, ver comentário original).
function defVoxelEhSolida(def){
  if(def.id === TIPOS_BLOCO_VOXEL.AGUA_VOXEL.id) return true;
  return def.solido !== false;
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const PONTOS_LAGO_DETECTADOS = [];
// CORRIGIDO nesta sessão: o usuário testou o v9 e não viu NENHUM peixe nos
// lagos/rio. Causa raiz encontrada (não visível por leitura estática na
// sessão anterior): a praça central (raio 0-24 do centro) e a área ao
// redor de cada portal (raio 0-20) são deliberadamente "achatadas" para
// altura ~0 por `alturaTerrenoBase` (ver `achatamento`) — e h=0 é MENOR
// que NIVEL_OCEANO=0.1215. Ou seja, a praça/hub e a área dos portais eram
// registradas como "lago" (milhares de pontos dessa varredura densa, já
// que é uma área grande e totalmente abaixo do limiar), formando os
// primeiros clusters processados e consumindo sozinhos o teto MAX_PEIXES
// antes que qualquer lago de verdade (longe do centro) recebesse 1 peixe
// sequer. Esta função filtra esses falsos positivos antes de registrar.
function estaEmAreaDeSpawnOuPortal(x, z){
  if(Math.hypot(x, z) < 24) return true;
  return COORDS_PORTAIS.some(p => Math.hypot(x-p.x, z-p.z) < 20);
}
function registrarPontoLago(x, z, y){
  if(estaEmAreaDeSpawnOuPortal(x, z)) return;
  PONTOS_LAGO_DETECTADOS.push({ x, z, y });
}
// NOVO nesta sessão — pedido do usuário: "deixe parte do terreno amortizado
// na cor do barro, pois nem tudo está coberto por vegetação". Ruído de
// baixa frequência independente do ruído de altura (para não ficar
// coincidindo sempre com vales/montanhas), usado para pintar manchas de
// barro/terra exposta espalhadas pela grama. `suave(0.55,0.95,...)` recorta
// só as "cristas" do ruído em manchas, em vez de cobrir metade do mapa.
function ruidoBarro(x,z){
  return Math.sin(x*0.045 + 3.1)*Math.cos(z*0.038 - 1.4)*0.5 + 0.5
       + Math.sin(x*0.017 - z*0.021 + 7.0)*0.15;
}
const corBarro = new THREE.Color(0x8a6a45);//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function calcularProbabilidadeGeologicaCS(s){
  const nivelOceano = (typeof NIVEL_OCEANO === 'number') ? NIVEL_OCEANO : 0.06;
  if(!s || s.naAgua || !(s.altitude > nivelOceano + 0.3)){
    return { pocaProb:0, cavidadeCond:0, entradaProb:0, fatores:{ motivo:'sem_terra_seca' } };
  }
  const fUmid  = _csClamp01(((s.umidade || 0) + 0.2) / 0.9);
  const fDepr  = _csClamp01((s.depressao || 0) / 2.5);
  const fAgua  = _csClamp01(s.aguaProxima || 0);
  const fSolo  = (CS_FATOR_SOLO_POCA[s.solo] !== undefined) ? CS_FATOR_SOLO_POCA[s.solo] : 0.5;
  const fRocha = _csClamp01(s.rocha || 0);
  const fMont  = _csClamp01(s.montanha || 0);
  const fInc   = _csClamp01(1 - Math.abs((s.inclinacao || 0) - 0.3) / 0.5); // fissura pede inclinação moderada
  const fAlt   = _csClamp01((s.altitude - 0.3) / 1.0) * (1 - 0.5 * _csClamp01((s.altitude - 25) / 25));
  const pocaProb = _csClamp01((0.15 + 0.85 * (0.45*fUmid + 0.25*fDepr + 0.20*fAgua + 0.10*fSolo)) * fAlt);
  const cavidadeCond = _csClamp01(0.05 + 0.95 * (0.30*fRocha + 0.20*fMont + 0.20*fInc + 0.15*fDepr + 0.15*fAgua));
  const entradaProb = pocaProb * cavidadeCond * CS_ENTRADA_COND_MAX;
  return { pocaProb, cavidadeCond, entradaProb, fatores:{ fUmid, fDepr, fAgua, fSolo, fRocha, fMont, fInc, fAlt } };
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function pontuarEntradaNaturalCS(s){
  s = s || {};
  const fUmid = _csClamp01(((s.umidade || 0) + 0.2) / 0.9);
  const fDepr = _csClamp01((s.depressao || 0) / 2.5);
  const fAgua = _csClamp01(s.aguaProxima || 0);
  const fMont = _csClamp01(s.montanha || 0);
  const fRoch = _csClamp01(s.rocha || 0);
  const inc   = Math.max(0, s.inclinacao || 0);
  const suave = _csClamp01(1 - inc / 0.6);                       // bacia pede terreno pouco inclinado
  const fInc  = _csClamp01(1 - Math.abs(inc - 0.3) / 0.5);       // nascente/fissura: inclinação moderada
  const fEnc  = _csClamp01((inc - 0.2) / 0.5);                   // encosta/parede para fraturar
  return {
    depressao:       _csClamp01(0.55 * fDepr + 0.25 * suave + 0.20 * fUmid),
    nascente:        _csClamp01(0.35 * fMont + 0.30 * fUmid + 0.20 * fAgua + 0.15 * fInc),
    rocha_fraturada: _csClamp01(0.50 * fRoch + 0.30 * fEnc + 0.20 * fMont)
  };
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function calcularPesosTemaSubmersaCS(g, r){
  g = g || {}; r = r || {};
  const rocha = _csClamp01(g.rocha || 0), mont = _csClamp01(g.montanha || 0), agua = _csClamp01(g.aguaProxima || 0);
  const umid = _csClamp01(((g.umidade || 0) + 0.1) / 0.7);
  const soloVerde = (g.solo === 'terra' || g.solo === 'argila') ? 1 : 0.3;
  return {
    rochosa:    0.15 + 0.85 * (0.5 * rocha + 0.5 * mont) + 0.3 * _csClamp01(r.gelo || 0),
    vulcanica:  3 * _csClamp01(r.vulcanica || 0),
    floresta:   0.10 + 0.90 * umid * soloVerde * (1 - 0.7 * mont),
    costeira:   0.05 + (g.solo === 'areia' ? 0.6 : 0) + 0.9 * agua * (g.classe === 'costeira' ? 1 : 0.4),
    cristalina: 0.04 + 0.12 * rocha + 3 * _csClamp01(r.cristalina || 0)
  };
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function escolherObjetivoSubmersaCS(dna, visita, rng, opts){
  const v = Math.max(1, visita | 0), o = opts || {};
  const P = PERFIS_TEMA_SUBMERSA_CS[dna && dna.tema] || null;
  const corr = P ? P.correnteBase : 0.2;
  const pesosPor = {
    encontrar_saida:        1.0 * (v <= 1 ? 2.0 : 1),
    resgatar_npc:           0.8,
    recuperar_tesouro:      1.0 + ((dna && dna.recompensas && dna.recompensas.pesos && dna.recompensas.pesos.baus) || 0),
    encontrar_objeto:       0.7,
    resolver_desafio:       0.8,
    ativar_mecanismo:       0.7 * (v >= 2 ? 1.2 : 0.6),
    sobreviver_correnteza:  0.6 * (1 + corr * 2) * (v >= 2 ? 1 : 0.3),
    encontrar_sala_secreta: 0.5 * (v >= 5 ? 3 : 0), // [CS13c] perfil.areasSecretas (visita ≥5); antes 0,3/1 em todas as visitas (caía justo na v5+)
    enfrentar_guardiao:     _csTemEspecie(dna, 'guardiao_abismo') ? 0.6 * (v >= 5 ? 3 : (v >= 3 ? 0.8 : 0.1)) : 0,
    missao_hibrida:         0.4 * (v >= 3 ? 1.5 : 0.3)
  };
  const ant = o.objetivoAnterior;
  if(ant && pesosPor[ant] !== undefined) pesosPor[ant] *= 0.3; // evita repetir o mesmo objetivo em sequência
  const tipo = _csEscolhaPonderada(CS_OBJETIVOS, CS_OBJETIVOS.map(k => pesosPor[k]), rng);
  let secundario = null;
  if(tipo === 'missao_hibrida'){
    const cand = ['resgatar_npc', 'recuperar_tesouro', 'ativar_mecanismo', 'encontrar_objeto', 'sobreviver_correnteza'];
    secundario = [cand[Math.floor(rng() * cand.length)], cand[Math.floor(rng() * cand.length)]];
    if(secundario[0] === secundario[1]) secundario = [secundario[0]];
  }
  return { tipo, secundarios: secundario || [] };
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
function _csDimensoesCamara(L, papel, rng){
  const maxXZ = (L.stepXZ - CS_MIN_TUNEL) / 2, maxY = (L.stepY - CS_MIN_TUNEL) / 2;
  const esc = { entrada: 0.85, principal: 1.2, profundo: 1.1, guardiao: 1.6, ramo: 0.7, secreta: 0.75, saida_secundaria: 0.8 }[papel] || 1;
  const f = (a, b) => a + (b - a) * rng();
  const hw = Math.min(maxXZ, Math.max(3.4, f(L.hMin, L.hMax) * esc)), hl = Math.min(maxXZ, Math.max(3.4, f(L.hMin, L.hMax) * esc));
  const hh = Math.min(maxY, Math.max(3.2, f(L.hhMin, L.hhMax) * (papel === 'guardiao' ? 1.3 : (esc > 1 ? 1.1 : 1))));
  return { hw, hh, hl };
}
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function escolherEstadoNadoCS(n, e, o){
  const E = ESTADOS_NADO_CS, c = n.cfg, hor = Math.hypot(n.vx, n.vz);
  if(n.tImpacto > 0) return E.HIT;
  if(n.tDash > 0) return E.DASH;
  if(n.tEmergir > 0) return E.EMERGE;
  if(o && o.oxigenioBaixo) return E.LOW_OXYGEN;
  if(n.vy > 0.6 && n.vy >= hor * 0.6) return E.UP;
  if(n.vy < -0.6 && -n.vy >= hor * 0.6) return E.DOWN;
  if(hor > c.velMax * 1.15) return E.FAST;
  if(hor > 0.3) return E.FORWARD;
  if(Math.abs((e && e.giro) || 0) > 0.05 || (e && typeof e.yawAlvo === 'number' && Math.abs(_csDifAngulo(n.yaw, e.yawAlvo)) > 0.05)) return E.TURN;
  return E.IDLE;
}
// Ponte com a animação EXISTENTE (`animarMembrosAvatar(..., nadando, ..., afogando)` + `impulsoNadoTimer`):
// os nomes de animação atuais são preservados; a CS5.2 só consome este mapa. `cansado` ainda não tem animação própria.
function mapearAnimacaoNadoCS(estado){
  const E = ESTADOS_NADO_CS;
  return {
    nadando: true,
    impulsionando: estado === E.DASH || estado === E.FAST || estado === E.UP || estado === E.EMERGE || estado === E.HIT,
    cansado: estado === E.LOW_OXYGEN,
    parado: estado === E.IDLE
  };
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function validarCorrentesSubmersaCS(dados){
  const erros = [];
  if(!dados || !Array.isArray(dados.correntes)) return { ok: false, erros: ['sem_correntes'] };
  const ids = {};
  dados.correntes.forEach(function(v){
    if(ids[v.id]) erros.push('id_duplicado:' + v.id); ids[v.id] = true;
    if(CS_CORRENTE_TIPOS.indexOf(v.tipo) < 0) erros.push('tipo_invalido:' + v.id);
    if(!(v.forca > 0) || v.forca > CS_CORRENTE_MAX) erros.push('forca_fora_da_faixa:' + v.id);
    if(!(v.hw > 0 && v.hh > 0 && v.hl > 0)) erros.push('caixa_invalida:' + v.id);
    if(!dados.trechos.some(t => Math.abs(t.cx - v.cx) <= t.hw + v.hw && Math.abs(t.cy - v.cy) <= t.hh + v.hh && Math.abs(t.cz - v.cz) <= t.hl + v.hl)) erros.push('fora_da_caverna:' + v.id);
    if(v.perfil === 'rampa'){ const m = Math.hypot(v.dir.x, v.dir.y, v.dir.z); if(Math.abs(m - 1) > 1e-6) erros.push('dir_nao_unitaria:' + v.id); }
  });
  return { ok: erros.length === 0, erros: erros };
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
function criarSeguidorRotaCS(waypoints){ return { wp: waypoints || [], i: 0, chegou: !waypoints || !waypoints.length, preso: false, tSemProgresso: 0, melhorDist: Infinity }; }
function avancarSeguidorCS(s, n, delta){
  const d = Math.min(Math.max(delta || 0, 0), 0.5), PARADO = { avanco: 0, vertical: 0, yawAlvo: n.yaw, acelerar: false };
  if(s.chegou) return PARADO;
  if(!s.ini) s.ini = { x: n.x, y: n.y, z: n.z };
  let alvo = s.wp[s.i];
  for(;;){
    const ultimo = s.i === s.wp.length - 1, tol = ultimo ? CS_NAV_TOL_FINAL : CS_NAV_TOL_INTERMEDIARIO;
    if(Math.hypot(alvo.x - n.x, alvo.y - n.y, alvo.z - n.z) <= tol){
      if(ultimo){ s.chegou = true; return PARADO; }
      s.ini = { x: alvo.x, y: alvo.y, z: alvo.z }; s.i++; s.melhorDist = Infinity; s.tSemProgresso = 0; alvo = s.wp[s.i];
    } else break;
  }
  const dist = Math.hypot(alvo.x - n.x, alvo.y - n.y, alvo.z - n.z);
  if(dist < s.melhorDist - 0.05){ s.melhorDist = dist; s.tSemProgresso = 0; } else { s.tSemProgresso += d; if(s.tSemProgresso > 4) s.preso = true; }
  // "Cenoura" na reta ini→alvo (2,5 u à frente da projeção): o nadador segue a LINHA validada (linhaLivreSubmersaCS), não a
  // reta direta até o alvo — senão, com nado horizontal (5 u/s) mais rápido que o vertical (3,2 u/s), ele desvia para a rocha.
  const vx = alvo.x - s.ini.x, vy = alvo.y - s.ini.y, vz = alvo.z - s.ini.z, L2 = vx * vx + vy * vy + vz * vz, L = Math.sqrt(L2) || 1;
  const t = L2 > 1e-9 ? Math.max(0, Math.min(1, ((n.x - s.ini.x) * vx + (n.y - s.ini.y) * vy + (n.z - s.ini.z) * vz) / L2)) : 1;
  const tc = Math.min(1, t + 2.5 / L);
  const cx = s.ini.x + vx * tc - n.x, cy = s.ini.y + vy * tc - n.y, cz = s.ini.z + vz * tc - n.z;
  const hor = Math.hypot(cx, cz), m = Math.hypot(cx, cy, cz) || 1, ux = hor / m, uy = cy / m;
  const yawAlvo = hor > 0.15 ? Math.atan2(cx, cz) : n.yaw, alinh = hor > 0.15 ? Math.max(0, Math.cos(_csDifAngulo(n.yaw, yawAlvo))) : 1;
  // Comandos proporcionais à direção da cenoura, respeitando a razão velMax/velVertical (direção preservada sem corrente).
  const razao = n.cfg.velMax / n.cfg.velVertical;
  let a = ux, vert = uy * razao;
  const mx = Math.max(a, Math.abs(vert), 1e-6); a /= mx; vert /= mx; // o eixo dominante vai a 100%
  const avanco = hor > 0.15 ? a * alinh : 0;
  return { avanco: avanco, vertical: Math.max(-1, Math.min(1, vert)), yawAlvo: yawAlvo, acelerar: dist > 12 || s.tSemProgresso > 0.8 };
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function _csBolsoesDescoberto(dados, nosAr, cfg){
  if(!dados || !dados.grafo || !Array.isArray(dados.grafo.nos) || !nosAr.length) return 1e6;
  const g = _csDistNos(dados), dAr = _csDijkstra(g, nosAr); let pont = 0;
  Object.keys(g.nos).forEach(function(k){ if(!(dAr[k] <= cfg.alcance)) pont++; });
  const set = {}; nosAr.forEach(function(id){ set[id] = true; });
  const trilha = dados.grafo.nos.filter(function(n){ return n.principal; }).sort(function(a, b){ return a.ordem - b.ordem; });
  let sem = 0;
  for(let k = 1; k < trilha.length; k++){
    const p = trilha[k - 1], n = trilha[k]; sem += Math.hypot(n.cx - p.cx, n.cy - p.cy, n.cz - p.cz) / cfg.vel;
    if(sem > cfg.tMax){ pont += 1000; break; }
    if(set[n.id]) sem = 0;
  }
  return pont;
}
// Medidas com os bolsões dos nós `nosAr`: pior distância nó→ar e pior tempo de trilha principal entre dois refis.
function _csBolsoesMedidas(dados, nosAr, cfg){
  const r = { dist: Infinity, trilha: Infinity };
  if(!dados || !dados.grafo || !Array.isArray(dados.grafo.nos) || !nosAr.length) return r;
  const g = _csDistNos(dados), dAr = _csDijkstra(g, nosAr); let pd = 0;
  Object.keys(g.nos).forEach(function(k){ pd = Math.max(pd, dAr[k]); });
  const set = {}; nosAr.forEach(function(id){ set[id] = true; });
  const trilha = dados.grafo.nos.filter(function(n){ return n.principal; }).sort(function(a, b){ return a.ordem - b.ordem; });
  let sem = 0, pt = 0;
  for(let k = 1; k < trilha.length; k++){
    const p = trilha[k - 1], n = trilha[k]; sem += Math.hypot(n.cx - p.cx, n.cy - p.cy, n.cz - p.cz) / cfg.vel; pt = Math.max(pt, sem);
    if(set[n.id]) sem = 0;
  }
  r.dist = pd; r.trilha = pt; return r;
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function bolsaoDisponivelCS(estado, id, t){
  const it = estado && estado.itens && estado.itens[id];
  return it ? _csBolsaoEstadoEm(it, +t || 0) : { disponivel: false, motivo: 'inexistente', bloqueio: null, ciclo: false, segAte: Infinity };
}
// `dados` com SÓ os bolsões disponíveis em t (a água continua; o ar some). Devolve o próprio `dados` se todos estão disponíveis.
// O resultado é reaproveitado enquanto o conjunto não muda (sem alocação por frame).
function dadosComBolsoesAtivosCS(dados, estado, t){
  if(!dados || !estado || !Array.isArray(dados.bolsoes)) return dados;
  const tt = +t || 0; let sig = '', todos = true;
  estado.ordem.forEach(function(id){ if(_csBolsaoEstadoEm(estado.itens[id], tt).disponivel) sig += id + ','; else todos = false; });
  if(estado.cache && estado.cache.base === dados && estado.cache.sig === sig) return estado.cache.dados;
  const ok = {}; sig.split(',').forEach(function(x){ if(x) ok[x] = true; });
  const view = todos ? dados : Object.assign({}, dados, { bolsoes: dados.bolsoes.filter(function(b){ return !estado.itens[b.id] || ok[b.id]; }) });
  estado.cache = { base: dados, sig: sig, dados: view };
  return view;
}
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
function atualizarBolsoesCS(estado, t){
  const tt = +t || 0, ev = []; let mudou = false;
  estado.ordem.forEach(function(id){
    const it = estado.itens[id], e = _csBolsaoEstadoEm(it, tt), base = { id: it.id, no: it.no, bolsao: it.tipo };
    const bloq = e.motivo === 'bloqueado';
    if(it._ini){
      if(bloq !== it._bloq) ev.push(Object.assign({ tipo: bloq ? 'bloqueado' : 'liberado', motivo: e.bloqueio }, base));
      if(it.dinamico && e.ciclo !== it._ciclo) ev.push(Object.assign({ tipo: e.ciclo ? 'abriu' : 'fechou' }, base));
      if(e.disponivel !== it._disp) mudou = true;
    }
    if(it.dinamico){
      if(e.ciclo && e.segAte <= CS_BOLSAO_AVISO && !it._avF){ it._avF = true; ev.push(Object.assign({ tipo: 'aviso_fechar', segundos: +e.segAte.toFixed(2) }, base)); }
      if(!e.ciclo && e.segAte <= CS_BOLSAO_AVISO && !it._avA){ it._avA = true; ev.push(Object.assign({ tipo: 'aviso_abrir', segundos: +e.segAte.toFixed(2) }, base)); }
      if(e.ciclo && e.segAte > CS_BOLSAO_AVISO) it._avA = false;
      if(!e.ciclo && e.segAte > CS_BOLSAO_AVISO) it._avF = false;
    }
    it._ini = true; it._disp = e.disponivel; it._bloq = bloq; it._ciclo = e.ciclo;
    if(it.bloqueios.length) it.bloqueios = it.bloqueios.filter(function(b){ return b.ate > tt; });
  });
  if(mudou) estado.mudancas++;
  return { eventos: ev, mudou: mudou };
}
// O NPC só PLANEJA bolsão em que chega com ar disponível (e ainda 3 s depois): bloqueado/fechado/fechando = "bloqueado" p/ ele.
// Só mexe nos bloqueios que ELE mesmo criou (bloqueios de criaturas via bloquearBolsaoNpcCS continuam valendo).
function sincronizarBloqueiosNpcCS(estado, npc, t){
  const tt = +t || 0, mine = npc._bolsoesSync || (npc._bolsoesSync = {}), n = npc.nadador;
  estado.ordem.forEach(function(id){
    const it = estado.itens[id], dist = Math.hypot(it.pos.x - n.x, it.pos.y - n.y, it.pos.z - n.z), eta = dist * CS_BOLSAO_ROTA_FATOR / n.cfg.velMax;
    const planejavel = _csBolsaoEstadoEm(it, tt + eta).disponivel && (!it.dinamico || _csBolsaoEstadoEm(it, tt + eta + CS_BOLSAO_FOLGA_CHEGADA).disponivel) && !_csBolqueadoEmItem(it, tt);
    if(!planejavel && !mine[it.no]){ mine[it.no] = true; bloquearBolsaoNpcCS(npc, it.no); }
    else if(planejavel && mine[it.no]){ delete mine[it.no]; liberarBolsaoNpcCS(npc, it.no); }
  });
}
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function cardumePorIdCS(estado, id){ return estado.cardumes.find(function(c){ return c.id === id; }) || null; }
// Espalhamento atual do grupo: encolhe em túnel (a maior extensão lateral é ~1,2 × esp), volta ao nominal em câmara.
function espalhamentoAlvoCardumeCS(c, trecho){
  if(!trecho) return c.espNom * 0.5;
  if(trecho.tipo !== 'tunel') return c.espNom;
  const s = [trecho.hw, trecho.hh, trecho.hl].sort(function(a, b){ return a - b; })[0];
  return Math.max(0.25, Math.min(c.espNom, (s - CS_CARDUME_MARGEM_TUNEL) / 1.2));
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function _csPiranhaGeoCorpo(){
  const L = [];
  L.push(_csGParte(_csGEsfera(1, 12, 9), 0xffe0a8, 0xff4a38, [0, 0, 0], [0, 0, 0], [0.425, 0.4, 0.6]));   // barriga creme → dorso coral-vermelho
  [-1, 1].forEach(function(s){
    [[0.05, 0.0, 0.2], [0.035, -0.05, -0.02], [0.05, 0.1, -0.2]].forEach(function(p){                       // manchas amarelas nos flancos
      const xs = 0.425 * Math.sqrt(Math.max(0.05, 1 - (p[1] / 0.4) * (p[1] / 0.4) - (p[2] / 0.6) * (p[2] / 0.6)));
      L.push(_csGParte(_csGEsfera(p[0], 6, 4), 0xffd43b, 0xffd43b, [s * (xs - 0.005), p[1], p[2]], [0, 0, 0], [0.35, 1, 1]));
    });
    L.push(_csGParte(_csGEsfera(0.15, 10, 8), 0xffffff, 0xffffff, [s * 0.24, 0.2, 0.37]));                    // olho: esclera
    L.push(_csGParte(_csGEsfera(0.085, 8, 6), 0x101018, 0x101018, [s * 0.21, 0.19, 0.475]));                  // pupila (olhar bravo, levemente p/ dentro)
    L.push(_csGParte(_csGEsfera(0.026, 5, 4), 0xffffff, 0xffffff, [s * 0.21 + 0.028, 0.232, 0.542]));         // brilhos
    L.push(_csGParte(_csGEsfera(0.013, 5, 4), 0xffffff, 0xffffff, [s * 0.21 - 0.025, 0.17, 0.55]));
    L.push(_csGParte(new THREE.BoxGeometry(0.22, 0.05, 0.06), 0x4a0d1e, 0x4a0d1e, [s * 0.23, 0.315, 0.49], [-0.45, -s * 0.25, s * 0.5]));   // sobrancelha brava
    L.push(_csGParte(_csGEsfera(0.06, 6, 4), 0xff3fa4, 0xff3fa4, [s * 0.37, -0.1, 0.3], [0, 0, 0], [0.5, 1, 1]));                            // bochecha rosa
  });
  L.push(_csGParte(_csGEsfera(1, 10, 7), 0x4a0d1e, 0x4a0d1e, [0, -0.12, 0.54], [0, 0, 0], [0.3, 0.15, 0.09]));   // cavidade da boca
  L.push(_csGParte(_csGEsfera(1, 8, 6), 0xff3fa4, 0xff3fa4, [0, -0.15, 0.56], [0, 0, 0], [0.12, 0.05, 0.08]));    // língua
  for(let i = -3; i <= 3; i++){                                                                                 // dentes de cima (cones apontando p/ baixo)
    const x = i * 0.075, e = (i % 2 === 0) ? 1.15 : 0.9;
    L.push(_csGParte(new THREE.ConeGeometry(0.036, 0.085, 6), 0xffffff, 0xffffff, [x, -0.075, 0.585 - x * x * 1.6], [Math.PI, 0, 0], [e, e, e]));
  }
  // barbatana dorsal em ondas (leque a partir da raiz)
  const dor = [[0, 0], [0.1, 0.37], [0.2, 0.45], [0.34, 0.38], [0.45, 0.4], [0.52, 0.08], [0.52, -0.15]].map(function(p){ return [0, 0.3 + p[1], 0.05 - p[0]]; });
  const td = []; for(let i = 1; i < dor.length - 1; i++) td.push([0, i, i + 1]);
  L.push(_csGLeque(dor, td, 0xff3fa4, 0xffd43b, dor[0]));
  // coroa de coral (3 galhos com pontas redondas e um galhinho cada)
  [{ x: 0, z: 0.05, rx: 0.5, rz: 0, h: 0.3, cor: 0xff3fa4 }, { x: -0.13, z: -0.04, rx: 0.1, rz: 0.55, h: 0.26, cor: 0xffd43b }, { x: 0.13, z: -0.04, rx: 0.1, rz: -0.55, h: 0.26, cor: 0x35e0e8 }].forEach(function(b){
    const pos = [b.x, 0.34, 0.2 + b.z], rot = [b.rx, 0, b.rz];
    const cil = new THREE.CylinderGeometry(0.028, 0.055, b.h, 7); cil.translate(0, b.h / 2, 0); L.push(_csGParte(cil, b.cor, b.cor, pos, rot));
    const pt = _csGEsfera(0.062, 7, 5); pt.translate(0, b.h, 0); L.push(_csGParte(pt, b.cor, b.cor, pos, rot));
    const gal = new THREE.CylinderGeometry(0.018, 0.03, 0.12, 6); gal.translate(0, 0.06, 0); gal.rotateZ(0.8); gal.translate(0, b.h * 0.5, 0); L.push(_csGParte(gal, b.cor, b.cor, pos, rot));
    const gp = _csGEsfera(0.04, 6, 4); gp.translate(-Math.sin(0.8) * 0.12, Math.cos(0.8) * 0.12 + b.h * 0.5, 0); L.push(_csGParte(gp, b.cor, b.cor, pos, rot));
  });
  return _csGJuntar(L);
}
function _csPiranhaGeoMandibula(){   // coordenadas relativas ao pivô (0,-0.12,0.38)
  const L = [];
  L.push(_csGParte(_csGEsfera(1, 10, 7), 0xffeab0, 0xff6a3d, [0, -0.03, 0.15], [0, 0, 0], [0.3, 0.09, 0.2]));
  for(let i = -2; i <= 2; i++){ const x = i * 0.09, e = (i % 2 === 0) ? 0.9 : 1.1;
    L.push(_csGParte(new THREE.ConeGeometry(0.036, 0.085, 6), 0xffffff, 0xffffff, [x, 0.07, 0.27 - x * x * 1.8], [0, 0, 0], [e, e, e])); }
  return _csGJuntar(L);
}
function _csPiranhaGeoPeitoral(s){   // coordenadas relativas ao pivô (s*0,36 ; -0,1 ; 0,08); a nadadeira fica no plano XZ
  const pts = [[0, 0], [0.3, 0.33], [0.6, 0.4], [0.85, 0.18], [0.65, -0.02], [0.5, -0.22], [0.38, -0.2], [0.1, -0.15]].map(function(p){ return [s * p[0], 0, -p[1]]; });
  const tr = []; for(let i = 1; i < pts.length - 1; i++) tr.push([0, i, i + 1]);
  return _csGLeque(pts, tr, 0xff3fa4, 0xffd43b, [0, 0, 0]);
}
function _csPiranhaGeoCauda(){       // relativo ao pivô (0,0,-0,55); cauda bifurcada no plano YZ
  const ring = [[0, 0.06], [0.3, 0.5], [0.62, 0.62], [0.52, 0.2], [0.42, 0], [0.52, -0.2], [0.62, -0.62], [0.3, -0.5], [0, -0.06]];
  const pts = [[0, 0, 0]].concat(ring.map(function(p){ return [0, p[1], -p[0]]; }));
  const tr = []; for(let i = 1; i < pts.length - 1; i++) tr.push([0, i, i + 1]);
  return _csGLeque(pts, tr, 0xff8a2b, 0xff3fa4, [0, 0, 0]);
}
function criarModeloPiranhaCS(){
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x303030, emissiveIntensity: 0.5 });
  const raiz = new THREE.Group(), criatura = new THREE.Group(); raiz.add(criatura);
  const corpo = new THREE.Mesh(_csPiranhaGeoCorpo(), mat); criatura.add(corpo);
  const mandibula = new THREE.Mesh(_csPiranhaGeoMandibula(), mat); mandibula.position.set(0, -0.12, 0.38); criatura.add(mandibula);
  const cauda = new THREE.Mesh(_csPiranhaGeoCauda(), mat); cauda.position.set(0, 0, -0.55); criatura.add(cauda);
  const peitorais = [-1, 1].map(function(s){ const m = new THREE.Mesh(_csPiranhaGeoPeitoral(s), mat); m.position.set(s * 0.36, -0.1, 0.08); criatura.add(m); return { mesh: m, s: s }; });
  raiz.scale.setScalar(CS_CRIATURAS_ESCALA.piranha_coral);
  return { tipo: 'piranha_coral', raiz: raiz, criatura: criatura, corpo: corpo, mandibula: mandibula, cauda: cauda, peitorais: peitorais, materiais: [mat] };
}
      // segundos para ir de inofensiva a perigosa (e vice-versa)
function avancarPerigoAguaVivaCS(atual, alvo01, delta){
  atual = _csClamp01Seg(atual); alvo01 = alvo01 ? 1 : 0; delta = isFinite(delta) && delta > 0 ? delta : 0;
  const passo = delta / CS_AGUA_VIVA_TRANSICAO_S;
  return alvo01 > atual ? Math.min(alvo01, atual + passo) : Math.max(alvo01, atual - passo);
}
function perigoCicloDemoAguaVivaCS(f){   // ciclo de demonstração do protótipo (12 s: 0–6 inofensiva, 6–12 perigosa)
  f = isFinite(f) ? (((f % 12) + 12) % 12) : 0;
  const a = (f - 5.2) / 1.2, b = (f - 11.2) / 0.8;
  return _csSuaveCS(a) * (1 - _csSuaveCS(b));
}
function poseAguaVivaCS(t, perigo){
  t = isFinite(t) ? t : 0; perigo = _csClamp01Seg(perigo);
  const freq = 2.0 + perigo * 1.4, ph = (t * freq) % 1, contr = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0;
  const pz = 0.5 + 0.5 * Math.sin(t * 6);
  return { perigo: perigo, freq: freq, contr: contr, pz: pz,
    sinoEsc: [1 - 0.13 * contr, 0.85 + 0.12 * contr, 1 - 0.13 * contr], mioloEsc: [1 - 0.1 * contr, 0.7 + 0.08 * contr, 1 - 0.1 * contr],
    x: Math.sin(t * 0.35) * 0.35, y: 0.18 * Math.sin(t * freq * Math.PI * 2 - 1.2) + Math.sin(t * 0.5) * 0.12, rotY: Math.sin(t * 0.25) * 0.5,
    emissivoSino: 0.3 + 0.25 * contr + 0.5 * perigo, mioloInt: 0.7 + 0.5 * contr + 0.3 * perigo, mioloPerigo: perigo > 0.5,
    zonaOp: perigo * (0.10 + 0.07 * pz), anelOp: perigo * (0.5 + 0.4 * pz), zonaEsc: 1 + 0.04 * Math.sin(t * 3) + 0.08 * perigo * contr,
    rostoEsc: 1 + 0.08 * perigo, sorrisoY: 1 - 1.6 * perigo };   // sorrisoY < 0 = sorriso vira carranca (como no protótipo aprovado)
}
function angulosTentaculoAguaVivaCS(t, ph, k, contr){
  return { z: Math.sin(t * 3.2 - k * 0.8 + ph) * (0.12 + k * 0.05) + contr * 0.15, x: Math.cos(t * 2.6 - k * 0.7 + ph) * (0.1 + k * 0.04) };
}
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
function _csFaixaCS(x, a, b){ return _csSuaveCS((x - a) / (b - a)); }
// Pose no instante `f` do ciclo (0..12 s) e relógio `t` (animação). Valores em unidades do modelo (antes da escala).
function poseCaranguejoCS(f, t){
  f = isFinite(f) ? (((f % 12) + 12) % 12) : 0; t = isFinite(t) ? t : 0;
  const esconder = _csFaixaCS(f, 5.5, 6.3) * (1 - _csFaixaCS(f, 8.8, 9.8));
  const alerta = _csFaixaCS(f, 4.5, 5.0) * (1 - _csFaixaCS(f, 5.5, 6.0));
  const exposto = _csFaixaCS(f, 9.3, 9.9) * (1 - _csFaixaCS(f, 11.4, 12.0));
  const cansado = exposto > 0.1;
  const vel = (1 - esconder) * (1 - alerta) * (cansado ? 0.35 : 1);     // fator 0..1 (× 0,5 u/s do modelo); 0 = parado
  const andando = vel > 0.02, cadencia = cansado ? 5 : 9, fase = t * cadencia;
  return { f: f, fase: faseCicloCaranguejoCS(f).fase, esconder: esconder, alerta: alerta, exposto: exposto, cansado: cansado,
    blindado: esconder >= CS_CARANGUEJO_BLINDADO_MIN, vulneravel: exposto >= CS_CARANGUEJO_VULNERAVEL_MIN,
    vel: vel, velModelo: vel * 0.5, andando: andando, passo: fase,
    corpoEsc: [0.58 * (1 + 0.08 * esconder), 0.34 * (1 - 0.3 * esconder), 0.46 * (1 + 0.08 * esconder)],
    y: -0.1 * esconder + (andando ? Math.abs(Math.sin(fase)) * 0.015 : 0), rolar: andando ? Math.sin(fase) * 0.03 : 0,
    aroEsc: [1.12 * (1 + 0.08 * esconder), 0.9 * (1 + 0.08 * esconder), 1], aroY: 0.34 - 0.03 * esconder,
    cristaisEsc: 1 + 0.3 * esconder, cristaisY: 0.62 - 0.1 * esconder,
    hasteEsc: 1 - 0.85 * esconder, topoY: 0.22 * (1 - 0.85 * esconder), olhoRotZ: 0.12 + alerta * 0.1, olhoRotY: Math.sin(t * 0.9) * 0.4 * (1 - esconder), olhoEsc: 1 + 0.15 * alerta,
    sorrisoY: 1 - 1.8 * alerta - 0.4 * esconder,                         // < 0 = sorriso vira preocupação no alerta (como no protótipo)
    haloOp: 0.9 * exposto };
}
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function aplicarPoseCaranguejoCS(m, pose, t){
  if(!m || !pose) return false;
  m.crab.position.y = pose.y; m.crab.rotation.z = pose.rolar;
  m.corpo.scale.set(pose.corpoEsc[0], pose.corpoEsc[1], pose.corpoEsc[2]);
  m.aro.scale.set(pose.aroEsc[0], pose.aroEsc[1], pose.aroEsc[2]); m.aro.position.y = pose.aroY;
  m.cristais.scale.setScalar(pose.cristaisEsc); m.cristais.position.y = pose.cristaisY;
  m.matsCristal.forEach(function(mc, i){ mc.emissiveIntensity = brilhoCristalCaranguejoCS(pose, i, t); });
  m.fracos.forEach(function(p, i){ const r = pontoFracoCaranguejoCS(pose, i, t); p.scale.setScalar(r.escala); p.material.emissiveIntensity = r.brilho; p.rotation.y = t * 2; });
  m.halo.material.opacity = pose.haloOp; m.halo.rotation.x = t * 1.5; m.halo.rotation.y = t * 2.1;
  m.olhos.forEach(function(o){ o.haste.scale.y = pose.hasteEsc; o.topo.position.y = pose.topoY; o.g.rotation.z = -o.s * pose.olhoRotZ; o.g.rotation.y = pose.olhoRotY; o.g.scale.setScalar(pose.olhoEsc); });
  m.sorriso.scale.y = pose.sorrisoY;
  m.garras.forEach(function(g){ const r = poseGarraCaranguejoCS(pose, g.s, t); g.braco.rotation.y = r.bracoY; g.braco.rotation.x = r.bracoX; g.dedoPivo.rotation.y = r.dedoY; g.mao.rotation.z = r.maoZ; });
  m.pernas.forEach(function(p){ const r = posePernaCaranguejoCS(pose, p.s, p.ph, t); p.quadril.rotation.z = r.quadrilZ; p.quadril.rotation.y = r.quadrilY; p.joelho.rotation.z = r.joelhoZ; p.quadril.scale.setScalar(r.esc); });
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
function criarModeloEngolidorCS(){
  const mats = [], geos = [], cache = {};
  const G = function(g){ geos.push(g); return g; }, M = function(m){ mats.push(m); return m; };
  const matV = M(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x303030, emissiveIntensity: 0.5 }));
  const C = function(hex){ return cache[hex] || (cache[hex] = M(new THREE.MeshLambertMaterial({ color: hex, emissive: 0x303030, emissiveIntensity: 0.35 }))); };
  const Esf = function(r, w, h){ return G(new THREE.SphereGeometry(r, w, h)); };
  const raiz = new THREE.Group(), flut = new THREE.Group(), corpoG = new THREE.Group(); raiz.add(flut); flut.add(corpoG);
  const corpo = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 14, 10).toNonIndexed(), 0xffe066, 0xd35bff, 0x7d4dff, 0.45)), matV); corpo.scale.set(1, 0.9, 1.2); corpoG.add(corpo);
  [[0, .97, .15, .2], [.45, .85, -.25, .16], [-.5, .82, -.2, .17], [.2, .8, -.55, .14], [-.25, .78, -.6, .15], [.75, .5, -.4, .15], [-.78, .45, -.35, .14]].forEach(function(s){
    const d = new THREE.Vector3(s[0], s[1], s[2]).normalize(), m = new THREE.Mesh(Esf(s[3], 8, 6), C(0xff9a3c));
    m.position.set(d.x, d.y * 0.9, d.z * 1.2); m.scale.set(1, 1, 0.4); m.lookAt(m.position.clone().multiplyScalar(2)); corpoG.add(m);
  });
  [[0, .86, .55, .13], [0, .93, 0, .16], [0, .86, -.55, .13]].forEach(function(s){ const m = new THREE.Mesh(Esf(s[3], 8, 6), C(0xff7bd0)); m.position.set(s[0], s[1], s[2]); corpoG.add(m); });
  const olhos = [_csOlhoRealEngCS(G, M, C, Esf, 1), _csOlhoRealEngCS(G, M, C, Esf, -1)];
  olhos.forEach(function(o){ corpoG.add(o.g); });
  const bochechas = [];
  [1, -1].forEach(function(s){ const m = new THREE.Mesh(Esf(0.14, 8, 6), C(0xff6f9f)); m.position.set(s * 0.64, -0.06, 0.84); m.rotation.y = s * 0.7; m.scale.set(1, 0.7, 0.4); corpoG.add(m); bochechas.push(m); });
  const bocaG = new THREE.Group(); bocaG.position.set(0, -0.1, 1.15); corpoG.add(bocaG);
  bocaG.add(new THREE.Mesh(G(new THREE.TorusGeometry(0.42, 0.13, 6, 14)), C(0xff6f91)));
  const dentro = new THREE.Mesh(Esf(0.4, 10, 8), C(0x3a0f4a)); dentro.scale.set(1, 1, 0.5); dentro.position.z = -0.05; bocaG.add(dentro);
  const lingua = new THREE.Mesh(Esf(0.22, 8, 6), C(0xff7b9c)); lingua.scale.set(1, 0.5, 0.8); lingua.position.set(0, -0.2, -0.04); bocaG.add(lingua);
  const nads = [];
  [1, -1].forEach(function(s){
    const piv = new THREE.Group(); piv.position.set(s * 0.95, -0.2, 0.1);
    const f = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 10, 8).toNonIndexed(), 0xff8a3c, 0xffb347, 0xffe066, 0.5)), matV);
    f.scale.set(0.07, 0.3, 0.42); f.position.set(s * 0.07, -0.1, -0.25); piv.add(f); corpoG.add(piv); nads.push({ piv: piv, s: s });
  });
  const caudaP = new THREE.Group(); caudaP.position.set(0, 0, -1.1); corpoG.add(caudaP);
  const haste = new THREE.Mesh(Esf(0.3, 8, 6), C(0xa04bff)); haste.scale.set(0.7, 0.7, 1.3); haste.position.z = -0.2; caudaP.add(haste);
  const barb = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 10, 8).toNonIndexed(), 0xff8a3c, 0xffa070, 0xff7bd0, 0.5)), matV); barb.scale.set(0.06, 0.6, 0.5); barb.position.z = -0.7; caudaP.add(barb);
  const barrigaG = new THREE.Group(); barrigaG.position.set(0, -0.55, 0.25); corpoG.add(barrigaG);
  const barriga = new THREE.Mesh(Esf(0.78, 10, 8), M(new THREE.MeshLambertMaterial({ color: 0xfff3a8, emissive: 0x806f20, emissiveIntensity: 0.4, transparent: true, opacity: 0.5, depthWrite: false }))); barriga.scale.set(0.95, 0.7, 1.0); barrigaG.add(barriga);
  const matBolha = M(new THREE.MeshLambertMaterial({ color: 0xc9f7ff, emissive: 0x4a8fa0, emissiveIntensity: 0.6, transparent: true, opacity: 0.6, depthWrite: false }));
  const geoBolha = G(new THREE.SphereGeometry(1, 6, 4)), dentroB = [];
  for(let i = 0; i < CS_ENGOLIDOR_BOLHAS_BARRIGA; i++){
    const a = i * 2.399, rr = 0.15 + (i % 3) * 0.17, m = new THREE.Mesh(geoBolha, matBolha);
    m.position.set(Math.cos(a) * rr * 1.1, Math.sin(a * 1.3) * 0.17, Math.sin(a) * rr * 1.2); barrigaG.add(m); dentroB.push({ m: m, s: 0.1 + (i % 4) * 0.025, ph: i });
  }
  const bolhas = [];
  for(let i = 0; i < CS_ENGOLIDOR_BOLHAS; i++){ const m = new THREE.Mesh(geoBolha, matBolha); m.visible = false; flut.add(m); bolhas.push(m); }
  return { tipo: 'engolidor_bolhas', raiz: raiz, flut: flut, corpoG: corpoG, corpo: corpo, olhos: olhos, bochechas: bochechas, bocaG: bocaG, dentro: dentro, lingua: lingua,
    nads: nads, caudaP: caudaP, barrigaG: barrigaG, dentroB: dentroB, bolhas: bolhas, geometrias: geos, materiais: mats };
}
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function raioSegmentoSerpenteCS(i){ const f = Math.min(1, Math.max(0, i / (CS_SERPENTE_SEGMENTOS - 1))); return 0.34 * (1 - 0.62 * f * f) + 0.06; }
function brilhoSegmentoSerpenteCS(pose, i, t){
  const b = 0.35 + 0.65 * pose.pulso * (0.5 + 0.5 * Math.sin(t * 8 - i * 0.7));
  return { brilho: b, escala: raioSegmentoSerpenteCS(i) * (0.28 + 0.22 * pose.pulso * b), r: 0.5 + 0.5 * b, g: 0.99, b: 1 };
}
function anelSerpenteCS(pose, j, t){   // anel j (0..11) preso ao segmento 1+j: expande e some; só aparece no pulso
  const idx = Math.min(CS_SERPENTE_SEGMENTOS - 1, 1 + j), p = _csFracCS(t * 1.2 + j * 0.17);
  return { seg: idx, escala: raioSegmentoSerpenteCS(idx) * 1.8 + 0.9 * p * (1 + pose.pulso), op: pose.pulso * (1 - p) * 0.6, vis: pose.pulso > 0.03 };
}
const _csSerpOlhoCalma = new THREE.Color(0xffb800), _csSerpOlhoFuria = new THREE.Color(0xff1408), _csSerpCorOlho = new THREE.Color();
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function amostrarCorpoSerpenteCS(rota, distCabeca, out, espaco){
  if(!rota || !out) return false;
  const N = CS_SERPENTE_SEGMENTOS, gap = (isFinite(espaco) && espaco > 0) ? espaco : CS_SERPENTE_ESPACO * CS_SERPENTE_ESCALA, e = Math.min(0.15, gap * 0.3), A = [0, 0, 0], B = [0, 0, 0], P = [0, 0, 0];
  for(let i = 0; i < N; i++){
    const d = (isFinite(distCabeca) ? distCabeca : 0) - i * gap, k = pontoNaRotaSerpenteCS(rota, d, P, 0);
    pontoNaRotaSerpenteCS(rota, d + e, B, 0); pontoNaRotaSerpenteCS(rota, d - e, A, 0);
    let tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2], l = Math.hypot(tx, ty, tz);
    if(!(l > 1e-6)){ const a = rota.pts[k], b = rota.pts[(k + 1) % rota.pts.length]; tx = b.x - a.x; ty = b.y - a.y; tz = b.z - a.z; l = Math.hypot(tx, ty, tz); }
    if(!(l > 1e-6)){ tx = 0; ty = 0; tz = 1; l = 1; }
    out[i * 6] = P[0]; out[i * 6 + 1] = P[1]; out[i * 6 + 2] = P[2]; out[i * 6 + 3] = tx / l; out[i * 6 + 4] = ty / l; out[i * 6 + 5] = tz / l;
  }
  return true;
}
const _csSerpMat = new THREE.Matrix4(), _csSerpDir = new THREE.Vector3(), _csSerpUp = new THREE.Vector3(), _csSerpZero = new THREE.Vector3();
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
function pesosFaseGuardiaoCS(fase, tNaFase, faseAnterior){
  const w = [0, 0, 0, 0], fi = Math.min(4, Math.max(1, Math.round(isFinite(fase) ? fase : 1))) - 1;
  const k = _csSuaveCS((isFinite(tNaFase) ? tNaFase : CS_GUARDIAO_TRANSICAO) / CS_GUARDIAO_TRANSICAO);
  w[fi] = k;
  const fa = Math.round(isFinite(faseAnterior) ? faseAnterior : 0) - 1;
  if(fa >= 0 && fa < 4 && fa !== fi) w[fa] = 1 - k;
  return w;
}
function _csGuarNorm(pesos){
  const w = [0, 0, 0, 0]; let s = 0;
  for(let i = 0; i < 4; i++){ const v = (pesos && isFinite(pesos[i])) ? _csClamp01Seg(pesos[i]) : 0; w[i] = v; s += v; }
  if(s <= 1e-6) w[0] = 1; else if(s > 1) for(let i = 0; i < 4; i++) w[i] /= s;
  return w;
}
function poseGuardiaoCS(pesos, t){
  t = isFinite(t) ? t : 0; const w = _csGuarNorm(pesos), w0 = w[0], w1 = w[1], w2 = w[2], w3 = w[3];
  let dom = 0; for(let i = 1; i < 4; i++) if(w[i] > w[dom]) dom = i;
  const cn = [0, 0, 0], cc = [0, 0, 0];
  for(let i = 0; i < 4; i++) for(let c = 0; c < 3; c++) cn[c] += CS_GUARDIAO_COR_NUCLEO[i][c] * w[i];
  for(let c = 0; c < 3; c++) cc[c] = CS_GUARDIAO_COR_CORPO[0][c] + (CS_GUARDIAO_COR_CORPO[1][c] - CS_GUARDIAO_COR_CORPO[0][c]) * w3;
  return { w: w, t: t, fase: dom + 1, nome: CS_GUARDIAO_FASES[dom],
    ondasAtivas: w0 >= 0.5, correnteAtiva: w1 >= 0.5, bloqueiaBolsoes: w2 >= 0.5, passagemAberta: w3 >= 0.5,
    ondasOn: w0, setasOn: w1, fecha: w2, abre: w3,
    bobY: Math.sin(t * 0.8) * 0.18, rotY: Math.sin(t * 0.35) * (0.18 + 0.32 * w1),
    recolhe: w3 * 0.65, espinhoR: 1.75 - 0.25 * w2, espinhoEsc: 0.8 - 0.4 * w3,
    nucleoEsc: (1 + (Math.sin(t * 3) * (1 - w3) + Math.sin(t * 6) * w3) * 0.12) * (1 + 0.5 * w3), nucleoBrilho: 1.2 + Math.sin(t * 3) * 0.4 + 1.6 * w3, nucleoCor: cn,
    cascaX: 0.26 + 0.7 * w3, pupX: Math.sin(t * 0.7) * 0.07, sobrancelha: -0.35 * (1 - 0.9 * w3) + 0.25 * w3,
    bolhaOp: 0.6 * w2, feixeOp: 0.32 * w3 * (0.75 + 0.25 * Math.sin(t * 5)), corpoCor: cc };
}
// Braço `s` (+1 direito / −1 esquerdo): rotações z/x do pivô do ombro (mistura das 4 fases).
function bracoGuardiaoCS(pose, s, t){
  t = isFinite(t) ? t : 0; const w = pose.w, ph = Math.sin(t * 1.1 + (s > 0 ? 0 : Math.PI));
  const rz = w[0] * (0.3 + ph * 0.25) * s + w[1] * (0.9 + Math.sin(t * 2.2) * 0.25) * s + w[2] * 1.2 * s + w[3] * (0.25 + 0.7) * s;
  const rx = w[0] * ph * 0.2 + w[1] * Math.cos(t * 2.2) * 0.4 + w[2] * -0.5;
  return { rz: rz, rx: rx };
}
// Onda `i` (0..2): anel que se expande do guardião (fase 1). `esc` = RAIO em unid. do modelo (× escala no jogo) — é o que a CS9.5c usa para empurrar/ferir no anel.
function ondaGuardiaoCS(pose, t, i){
  t = isFinite(t) ? t : 0; const k = _csFracCS(t * 0.28 + i / CS_GUARDIAO_ONDAS), on = pose.ondasOn;
  return { vis: on > 0.01, esc: 1.6 + k * 5.5, op: 0.65 * (1 - k) * on, k: k, y: -0.2 };
}
// Seta de corrente `i` (0..7): órbita em volta do guardião (fase 2); só VISUAL — a corrente de verdade é o volume móvel da CS5.4 (CS9.5c).
function setaGuardiaoCS(pose, t, i){
  t = isFinite(t) ? t : 0; const ang = i / CS_GUARDIAO_SETAS * Math.PI * 2 + t * 0.9, R = 4.2 + Math.sin(t * 1.3 + i) * 0.25, on = pose.setasOn;
  return { vis: on > 0.01, op: 0.85 * on, x: Math.sin(ang) * R, y: Math.sin(i * 1.7 + t) * 0.6 - 0.2, z: Math.cos(ang) * R * 0.6, dx: Math.cos(ang), dy: 0, dz: -Math.sin(ang) * 0.6 };
}
// Bolha sugada `i` (0..9) rumo ao peito (fase 3).
function bolhaGuardiaoCS(pose, t, i){
  t = isFinite(t) ? t : 0; const k = _csFracCS(t * 0.35 + i / CS_GUARDIAO_BOLHAS), ang = i * 2.399, R = (1 - k) * 4.2 + 0.3, on = pose.fecha;
  return { vis: on > 0.01, x: Math.sin(ang) * R, y: (1 - k) * 1.2 * Math.sin(ang * 1.3) - 0.35 * k, z: 1.5 + Math.cos(ang) * R * 0.8 * (1 - k), s: Math.max(0.001, 1 - k * 0.7) };
}
function criarModeloGuardiaoCS(){
  const mats = [], geos = [];
  const G = function(g){ geos.push(g); return g; }, M = function(m){ mats.push(m); return m; };
  const L = function(o){ o.flatShading = true; return M(new THREE.MeshLambertMaterial(o)); };
  const mCorpo = L({ color: 0x4a62d8 }), mClaro = L({ color: 0x7fa6ff }), mCasca = L({ color: 0x2c3a9a });
  const mCristal = L({ color: 0x9be8ff, emissive: 0x2aa9d6, emissiveIntensity: 0.9 });
  const mNucleo = L({ color: 0xffffff, emissive: 0xff4fd8, emissiveIntensity: 1.6 });
  const mBranco = M(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x303030, emissiveIntensity: 0.35 }));
  const mPupila = M(new THREE.MeshLambertMaterial({ color: 0x0b1030 }));
  const mBolha = M(new THREE.MeshLambertMaterial({ color: 0xcff6ff, emissive: 0x4a8fa0, emissiveIntensity: 0.6, transparent: true, opacity: 0, depthWrite: false }));
  const mSeta = M(new THREE.MeshBasicMaterial({ color: 0x66d9ff, transparent: true, opacity: 0, depthWrite: false }));
  const mFeixe = M(new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  const P = [[0, -1], [0.18, -0.78], [0.3, -0.5], [0.32, -0.2], [0.32, 0.2], [0.3, 0.5], [0.18, 0.78], [0, 1]].map(function(p){ return new THREE.Vector2(p[0], p[1]); });
  const gCristal8 = G(new THREE.LatheGeometry(P, 8)), gCristal6 = G(new THREE.LatheGeometry(P, 6));   // prisma facetado com ponta nas duas pontas
  const gCorpo = G(new THREE.IcosahedronGeometry(1.5, 4)), gBarriga = G(new THREE.IcosahedronGeometry(1.2, 3)), gOlho = G(new THREE.SphereGeometry(0.34, 32, 20)), gPup = G(new THREE.SphereGeometry(0.17, 20, 14));
  const gSobr = G(new THREE.CapsuleGeometry(0.06, 0.5, 6, 12)), gNucleo = G(new THREE.IcosahedronGeometry(0.42, 3)), gCasca = G(new THREE.CapsuleGeometry(0.2, 0.7, 8, 16));
  const gBraco = G(new THREE.CapsuleGeometry(0.34, 1.0, 12, 24)), gPunho = G(new THREE.IcosahedronGeometry(0.5, 3)), gDedo = G(new THREE.CapsuleGeometry(0.08, 0.28, 4, 10));
  const gOnda = G(new THREE.TorusGeometry(1, 0.05, 12, 96)), gSeta = G(new THREE.ConeGeometry(0.16, 0.5, 12)), gBolha = G(new THREE.SphereGeometry(0.16, 14, 10)), gFeixe = G(new THREE.ConeGeometry(1.6, 7, 40, 1, true));
  const raiz = new THREE.Group(), flut = new THREE.Group(); raiz.add(flut);
  const corpo = new THREE.Mesh(gCorpo, mCorpo); corpo.scale.set(1.15, 1.0, 1.0); flut.add(corpo);
  const barriga = new THREE.Mesh(gBarriga, mClaro); barriga.position.set(0, -0.35, 0.55); barriga.scale.set(1.0, 0.8, 0.8); flut.add(barriga);
  const olhos = [];
  [1, -1].forEach(function(s){
    const g = new THREE.Group(); g.position.set(0.62 * s, 0.55, 1.28);
    const pup = new THREE.Mesh(gPup, mPupila); pup.position.z = 0.24;
    const sg = new THREE.Group(); const sob = new THREE.Mesh(gSobr, mCasca); sob.rotation.z = Math.PI / 2; sob.position.set(0, 0.36, 0.12); sg.add(sob);
    g.add(new THREE.Mesh(gOlho, mBranco), pup, sg); flut.add(g); olhos.push({ g: g, pup: pup, sobr: sg, s: s });
  });
  const coroa = [];
  for(let i = 0; i < 7; i++){ const c = new THREE.Mesh(gCristal8, mCristal); flut.add(c); coroa.push({ m: c, a: (i - 3) * 0.38, h: 0.85 + (i === 3 ? 0.4 : (i % 2 ? 0 : 0.15)), k: i === 3 ? 1.25 : 1 }); }
  const espinhos = [];
  for(let i = 0; i < 12; i++){ const c = new THREE.Mesh(i % 2 ? gCristal8 : gCristal6, mCristal); flut.add(c); espinhos.push({ m: c, a: i / 12 * Math.PI * 2 }); }
  const nucleo = new THREE.Mesh(gNucleo, mNucleo); nucleo.position.set(0, -0.35, 1.45); flut.add(nucleo);
  const cascaE = new THREE.Mesh(gCasca, mCasca), cascaD = new THREE.Mesh(gCasca, mCasca); flut.add(cascaE, cascaD);
  const bracos = [];
  [1, -1].forEach(function(s){
    const piv = new THREE.Group(); piv.position.set(1.65 * s, -0.1, 0.1);
    const seg = new THREE.Mesh(gBraco, mCorpo); seg.position.y = -0.7; const punho = new THREE.Mesh(gPunho, mClaro); punho.position.y = -1.45; piv.add(seg, punho);
    for(let d = -1; d <= 1; d++){ const dd = new THREE.Mesh(gDedo, mClaro); dd.position.set(d * 0.22, -1.88, 0.15); dd.rotation.z = d * 0.25; piv.add(dd); }
    const pc = new THREE.Mesh(gCristal8, mCristal); pc.position.set(0, -2.15, 0.25); pc.scale.setScalar(0.7); pc.rotation.z = Math.PI; piv.add(pc);
    flut.add(piv); bracos.push({ piv: piv, s: s });
  });
  const pendentes = [];
  for(let i = 0; i < 5; i++){ const c = new THREE.Mesh(gCristal8, mCristal); c.position.set((i - 2) * 0.5, -1.6 - (i % 2) * 0.15, 0); c.scale.set(0.8, 1.1, 0.8); c.rotation.z = Math.PI; flut.add(c); pendentes.push(c); }
  const ondas = [];
  for(let i = 0; i < CS_GUARDIAO_ONDAS; i++){ const mat = M(new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0, depthWrite: false })); const r = new THREE.Mesh(gOnda, mat); r.rotation.x = Math.PI / 2; r.visible = false; flut.add(r); ondas.push({ m: r, mat: mat }); }
  const setas = [];
  for(let i = 0; i < CS_GUARDIAO_SETAS; i++){ const s = new THREE.Mesh(gSeta, mSeta); s.visible = false; flut.add(s); setas.push(s); }
  const bolhas = [];
  for(let i = 0; i < CS_GUARDIAO_BOLHAS; i++){ const b = new THREE.Mesh(gBolha, mBolha); b.visible = false; flut.add(b); bolhas.push(b); }
  const feixe = new THREE.Mesh(gFeixe, mFeixe); feixe.rotation.x = -Math.PI / 2; feixe.position.set(0, -0.35, 5.0); feixe.visible = false; flut.add(feixe);
  return { tipo: 'guardiao_abismo', raiz: raiz, flut: flut, corpo: corpo, olhos: olhos, coroa: coroa, espinhos: espinhos, nucleo: nucleo, cascaE: cascaE, cascaD: cascaD,
    bracos: bracos, pendentes: pendentes, ondas: ondas, setas: setas, bolhas: bolhas, feixe: feixe,
    matCorpo: mCorpo, matNucleo: mNucleo, matBolha: mBolha, matSeta: mSeta, matFeixe: mFeixe, geometrias: geos, materiais: mats };
}
const _csGuarUp = new THREE.Vector3(0, 1, 0), _csGuarDir = new THREE.Vector3();
function aplicarPoseGuardiaoCS(m, p, t){
  if(!m || !p) return false; t = isFinite(t) ? t : 0;
  m.flut.position.y = p.bobY; m.flut.rotation.y = p.rotY;
  m.coroa.forEach(function(c){ const lev = 1 - p.recolhe; c.m.position.set(Math.sin(c.a * 2.3) * 0.95, 1.3 + (c.h - 0.85) * 0.6 * lev - p.recolhe * 0.5, Math.cos(c.a) * 0.25 + 0.3); c.m.rotation.z = -Math.sin(c.a * 2.3) * 0.5 * lev; c.m.scale.set(0.8, 0.9 * c.k * (1 - p.recolhe * 0.55), 0.8); });
  m.espinhos.forEach(function(c){ const R = p.espinhoR; c.m.position.set(Math.sin(c.a) * R * 1.1, Math.cos(c.a) * R * 0.95, -0.2); c.m.rotation.z = -c.a; c.m.scale.set(0.7, p.espinhoEsc, 0.7); });
  m.nucleo.rotation.set(t * 0.7, t * 1.2, 0); m.nucleo.scale.setScalar(p.nucleoEsc);
  m.matNucleo.emissiveIntensity = p.nucleoBrilho; m.matNucleo.emissive.setRGB(p.nucleoCor[0], p.nucleoCor[1], p.nucleoCor[2]);
  m.matCorpo.color.setRGB(p.corpoCor[0], p.corpoCor[1], p.corpoCor[2]);
  m.cascaE.position.set(-p.cascaX, -0.35, 1.5); m.cascaD.position.set(p.cascaX, -0.35, 1.5);
  m.olhos.forEach(function(o){ o.pup.position.x = p.pupX; o.sobr.rotation.z = p.sobrancelha * o.s; });
  m.bracos.forEach(function(b){ const r = bracoGuardiaoCS(p, b.s, t); b.piv.rotation.z = r.rz; b.piv.rotation.x = r.rx; });
  m.pendentes.forEach(function(c, i){ c.rotation.y = t * 0.5 + i; });
  m.ondas.forEach(function(o, i){ const r = ondaGuardiaoCS(p, t, i); o.m.visible = r.vis; if(r.vis){ o.m.scale.setScalar(r.esc); o.m.position.y = r.y; o.mat.opacity = Math.max(0, r.op); } });
  m.setas.forEach(function(s, i){ const r = setaGuardiaoCS(p, t, i); s.visible = r.vis; if(r.vis){ s.position.set(r.x, r.y, r.z); _csGuarDir.set(r.dx, r.dy, r.dz).normalize(); s.quaternion.setFromUnitVectors(_csGuarUp, _csGuarDir); } });
  m.matSeta.opacity = p.setasOn * 0.85;
  m.bolhas.forEach(function(b, i){ const r = bolhaGuardiaoCS(p, t, i); b.visible = r.vis; if(r.vis){ b.position.set(r.x, r.y, r.z); b.scale.setScalar(r.s); } });
  m.matBolha.opacity = p.bolhaOp;
  m.matFeixe.opacity = Math.max(0, p.feixeOp); m.feixe.visible = p.abre > 0.01;
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
const CS_PROG_FRACAO_BOLSOES = Object.freeze([1, 1, 1, 1, 0.8, 0.7]);   // ASSUMIDO: fração dos bolsões mantida por visita (índice = visita, teto na 5)
const CS_PROG_PAPEIS_PROTEGIDOS = Object.freeze(['entrada', 'saida', 'saida_secundaria', 'ramo', 'secreta', 'profundo', 'guardiao']);
const CS_PROG_TIPOS_PROTEGIDOS = Object.freeze(['camara_seguranca']);
const CS_PROG_MAX_EVENTOS = Object.freeze([0, 0, 1, 2, 2, 3]);           // ASSUMIDO: eventos emergentes por visita (usados na CS13b; prompt 49: "não exagerar")
function perfilProgressaoCS(dna, visita){
  const v = Math.max(1, visita | 0 || 1), k = Math.min(v, 5);
  const dif = (dna && typeof dna.dificuldadeBase === 'number') ? dna.dificuldadeBase : 0.3;
  return {
    visita: v,
    fracaoBolsoes: CS_PROG_FRACAO_BOLSOES[k],                 // oxigênio: quanto do ar é mantido
    correntes: v >= 4 ? 'fortes' : (v >= 2 ? 'presentes' : 'fracas'),   // navegação (já produzido por CS5.4)
    labirintos: v >= 3,                                       // geometria (módulo `labirinto`, já sorteável)
    areasSecretas: v >= 5,                                    // geometria/objetivo (sala secreta, CS4.3)
    guardiao: v >= 5,                                         // inimigos (CS9.6)
    raros: v >= 5,                                            // recompensas (CS15)
    maxEventosEmergentes: CS_PROG_MAX_EVENTOS[k],
    oxigenioApertado: v >= 4,
    indiceDificuldade: _csArred(_csClamp01(dif * 0.5 + 0.1 * Math.min(v, 6)), 2)   // 0..1, SEM HP/dano: só para HUD/diagnóstico
  };
}
function _csCopiaDadosProgCS(d){
  const c = Object.assign({}, d);
  c.bolsoes = d.bolsoes.slice();
  c.grafo = Object.assign({}, d.grafo, { nos: d.grafo.nos.map(function(n){ return Object.assign({}, n); }) });
  return c;
}
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function _csEvRange(ev, r){ return r[0] + (r[1] - r[0]) * ev.rng(); }
function _csEvAtivosDuracao(ev, t){ ev.ameacas = ev.ameacas.filter(function(a){ return a.ate > t; }); ev.correntes = ev.correntes.filter(function(c){ return c.ate + CS_EVENTO_CORRENTE_RAMPA > t; });
  if(ev.ativo && ev.ativo.ate <= t){ ev.ultimoNo = ev.ativo.no || ev.ultimoNo; ev.ativo.fim = true; ev.ativo = null; } }
// Ameaças de eventos VIGENTES em t, no formato de `ctx.ameacas` da CS9.1b ([{id,x,y,z,raio}]).
function ameacasEventosCS(ev, t){ return (ev && ev.ameacas ? ev.ameacas : []).filter(function(a){ return a.ate > t; }).map(function(a){ return { id: a.id, x: a.x, y: a.y, z: a.z, raio: a.raio }; }); }
function _csFatorEventoCorrenteCS(c, t){
  if(t >= c.ate) return c.alvo + (1 - c.alvo) * _csClamp01((t - c.ate) / CS_EVENTO_CORRENTE_RAMPA);   // volta a 1
  return 1 + (c.alvo - 1) * _csClamp01((t - c.desde) / CS_EVENTO_CORRENTE_RAMPA);                      // vai ao alvo
}
// `dados` com as correntes ajustadas pelo evento em t (o próprio `dados` se não há evento de corrente). Cache pelo fator: sem alocação por frame parado.
function dadosComEventosCS(dados, ev, t){
  if(!dados || !ev || !ev.correntes.length || !Array.isArray(dados.correntes)) return dados;
  const fat = {}; ev.correntes.forEach(function(c){ const f = _csFatorEventoCorrenteCS(c, t); if(Math.abs(f - 1) > 0.001) fat[c.id] = f; });
  const chave = JSON.stringify(fat, function(k, x){ return typeof x === 'number' ? Math.round(x * 100) / 100 : x; });
  if(chave === '{}') return dados;
  if(ev.cacheView && ev.cacheView.chave === chave && ev.cacheView.base === dados) return ev.cacheView.dados;
  const v = Object.assign({}, dados);
  v.correntes = dados.correntes.map(function(c){ return fat[c.id] ? Object.assign({}, c, { forca: Math.min(CS_CORRENTE_VEL.forte, c.forca * fat[c.id]) }) : c; });
  ev.cacheView = { chave: chave, base: dados, dados: v };
  return v;
}
function arestaReveladaEventoCS(ev, a, b){ return !!(ev && ev.passagens && ev.passagens[_csChaveAresta(a, b)]); }
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function avaliarEventoCavernaChuva(est, ctx){
  const c = ctx || {}, t = +c.t || 0, C = CS_CHUVA_CAVERNA;
  const nula = { ativa: false, nivel: 0, fatorCorrente: 1, turbidez: 0, goteira: 0, evento: null };
  if(!est) return nula;
  const chove = (c.clima === 'chuva') && est.escala > 0, inten = _csClamp01(c.intensidade == null ? 1 : +c.intensidade) * est.escala;
  let evento = null;
  if(chove && !est.chovendo){ est.chovendo = true; est.desde = t; est.fim = null; est.ciclos++; est.mudancas++; evento = 'comecou'; }
  else if(!chove && est.chovendo){ est.chovendo = false; est.fim = t; est.mudancas++; evento = 'escoando'; }
  const dt = (est.tUlt == null) ? 0 : Math.max(0, Math.min(1, t - est.tUlt));   // dt limitado: pausa/aba oculta não dá salto
  est.tUlt = t;
  const alvo = (chove && t >= est.desde + est.atraso) ? inten : 0, antes = est.nivel;
  const taxa = (alvo > est.nivel) ? (1 / C.rampaEntrada) : (1 / C.rampaSaida);     // fração do máximo por segundo
  if(alvo > est.nivel) est.nivel = Math.min(alvo, est.nivel + taxa * dt); else est.nivel = Math.max(alvo, est.nivel - taxa * dt);
  if(antes <= 0 && est.nivel > 0 && !evento) evento = 'infiltrou';
  if(antes > 0 && est.nivel <= 0 && !est.chovendo && !evento) evento = 'acabou';
  const n = est.nivel;
  if(evento) logCS('chuva', evento, est.visita, 't', Math.round(t));
  return { ativa: n > 0.001, nivel: n, fatorCorrente: 1 + (C.fatorCorrenteMax - 1) * n, turbidez: C.turbidezMax * n, goteira: C.goteiraMax * Math.max(n, est.chovendo ? 0.25 * inten : 0), evento: evento };
}
// `dados` com as correntes de TÚNEL (origem.aresta) reforçadas pela chuva (o próprio `dados` se não há efeito). Empilha sobre `dadosComEventosCS(...)`: a base do cache é a
// visão anterior, que já é cacheada — sem alocação por frame parado. Teto CS_CORRENTE_VEL.forte; redemoinhos/verticais (sem origem.aresta) ficam intactos.
function dadosComChuvaCS(dados, est, t){
  if(!dados || !est || est.nivel <= 0.001 || !Array.isArray(dados.correntes)) return dados;
  const f = 1 + (CS_CHUVA_CAVERNA.fatorCorrenteMax - 1) * est.nivel, chave = Math.round(f * 100);
  if(est.cacheView && est.cacheView.chave === chave && est.cacheView.base === dados) return est.cacheView.dados;
  const v = Object.assign({}, dados);
  v.correntes = dados.correntes.map(function(c){ return (c.origem && c.origem.aresta) ? Object.assign({}, c, { forca: Math.min(CS_CORRENTE_VEL.forte, c.forca * f) }) : c; });
  est.cacheView = { chave: chave, base: dados, dados: v };
  return v;
}
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
function idsTesourosGuardadosCS(est){ return (est && Array.isArray(est.criaturas) ? est.criaturas : []).filter(function(c){ return c.viva && c.especie === 'caranguejo_cristal' && c.tesouroId; }).map(function(c){ return c.tesouroId; }); }
// Posição MUNDIAL do ponto fraco traseiro do caranguejo (os 2 dos pulsos se movem com as garras: usar a posição do mesh).
function posicaoPontoFracoTrasCaranguejoCS(c){
  const p = CS_CARANGUEJO_PONTO_FRACO_TRAS, e = CS_CARANGUEJO_ESCALA, s = Math.sin(c.yaw), co = Math.cos(c.yaw);
  return { x: c.x + (p[0] * co + p[2] * s) * e, y: c.y + p[1] * e, z: c.z + (-p[0] * s + p[2] * co) * e };
}
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function _csIaEngLiberar(c, ctx, out){   // solta o ar do bolsão (idempotente); chamado na decisão de soltar, não só quando a animação chega lá
  if(!c.tentou) return;
  const B = ctx && ctx.bolsoes, cfg = CS_IA_CFG94.engolidor_bolhas;
  if(c.bloqueando && !B){ c.liberarPendente = true; return; }   // o bloqueio era real mas esta chamada não tem o estado dos bolsões: solta no próximo quadro que tiver
  let rem = 0; if(B && c.bloqueando) rem = liberarBolsaoCS(B, c.bolsaoId, cfg.motivo);
  if(c.bloqueando) out.acoesBolsao.push({ acao: 'liberar', id: c.bolsaoId, ok: true, removidos: rem, criatura: c.id });
  c.bloqueando = false; c.tentou = false; c.liberarPendente = false;
}
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function _csIaGuarLiberar(c, ctx, out){   // solta o ar (idempotente). Bloqueio REAL sem `ctx.bolsoes` nesta chamada fica pendente para o próximo quadro que tiver.
  if(!c.bloqueios.length) { c.liberarPendente = false; return; }
  const B = ctx && ctx.bolsoes;
  c.bloqueios.slice().forEach(function(b){
    if(b.real && !B){ c.liberarPendente = true; return; }
    const rem = (b.real && B) ? liberarBolsaoCS(B, b.id, 'guardiao') : 0;
    out.acoesBolsao.push({ acao: 'liberar', id: b.id, ok: true, removidos: rem, criatura: c.id });
    c.bloqueios = c.bloqueios.filter(function(x){ return x !== b; });
  });
  if(!c.bloqueios.length) c.liberarPendente = false;
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function _csIaFrameGuardiaoCS(est, c, ctx, out){
  if(!c || c.especie !== 'guardiao_abismo') return;
  const cfg = CS_IA_CFG95.guardiao_abismo;
  if(c.estado === 'luta' && c.fase <= 3){ out.ameacas.push({ id: c.id, x: c.x, y: c.y, z: c.z, raio: cfg.raioAmeaca }); if(c.alvo === 'npc'){ out.npcAmeacado = true; out.emPerseguicaoAoNpc++; } }
  if(Math.abs(c.forca) > 0.02){ const v = c.vol; v.forca = c.forca; v.sinal = c.sinal; out.correntes.push(v); }
  out.guardiao = { id: c.id, estado: c.estado, fase: c.fase, exposto: !!(c.exposto && c.expostoK >= 0.5), expostoK: c.expostoK, acertos: c.acertos, golpesTotal: c.golpesTotal, vida: c.vida,
    passagemAberta: c.passagemAberta, vencido: c.vencido, bloqueios: c.bloqueios.map(function(b){ return b.id; }), forca: c.forca };
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function _csvCogumelo(A, x, y, z, R, rng, cor){
  const Hs = R * (0.9 + rng() * 0.9);
  _csvAdd(A, 'haste', x, y + Hs / 2, z, R * 0.38, Hs, R * 0.38, 0, 0, 0, CS_PAL.haste, rng, 0.07);
  _csvAdd(A, 'cil', x, y + R * 0.09, z, R * 0.55, R * 0.18, R * 0.55, 0, 0, 0, CS_PAL.hasteBase, rng, 0.06);
  _csvAdd(A, 'cil', x, y + Hs, z, R * 0.97, R * 0.06, R * 0.97, 0, 0, 0, CS_PAL.lamela, null);
  _csvAdd(A, 'chapeu', x, y + Hs, z, R, R * 0.58, R, 0, 0, 0, cor, rng, 0.1);
  const ns = 4 + Math.floor(R * 1.6);
  for(let i = 0; i < ns; i++){
    const th = rng() * 6.2832, ph = 0.2 + rng() * 0.95, sr = R * 0.14 * (0.7 + rng() * 0.7), s = Math.sin(ph);
    _csvAdd(A, 'pedra', x + s * Math.cos(th) * R * 1.01, y + Hs + Math.cos(ph) * R * 0.58 * 1.01, z + s * Math.sin(th) * R * 1.01, sr, sr * 0.7, sr, 0, th, 0, CS_PAL.bolinha, null);
  }
  return Hs + R * 0.58;
}
function _csvCoralRamo(A, x, y, z, h, rng, cor){
  const tx = x + (rng() - 0.5) * 0.4 * h, tz = z + (rng() - 0.5) * 0.4 * h, ty = y + h * 0.5, nb = 3 + Math.floor(rng() * 3);
  _csvSeg(A, 'galho', x, y, z, tx, ty, tz, h * 0.09, cor, rng);
  for(let b = 0; b < nb; b++){
    const ang = (b / nb) * 6.2832 + rng(), tilt = 0.5 + rng() * 0.5, len = h * (0.45 + rng() * 0.25), ex = tx + Math.sin(tilt) * Math.cos(ang) * len, ey = ty + Math.cos(tilt) * len, ez = tz + Math.sin(tilt) * Math.sin(ang) * len;
    _csvSeg(A, 'galho', tx, ty, tz, ex, ey, ez, h * 0.065, cor, rng);
    _csvAdd(A, 'pedra', ex, ey, ez, h * 0.07, h * 0.07, h * 0.07, 0, rng() * 6, 0, cor, rng, 0.15);
  }
}
function _csvCoralPratos(A, x, y, z, R, rng){
  const n = 3 + Math.floor(rng() * 2);
  _csvAdd(A, 'haste', x, y + R * 0.4, z, R * 0.25, R * 0.8, R * 0.25, 0, 0, 0, 0x7a4a2a, rng, 0.08);
  for(let i = 0; i < n; i++){ const r = R * (1 - i * 0.17); _csvAdd(A, 'disco', x + (rng() - 0.5) * R * 0.15, y + R * 0.2 + i * R * 0.3, z + (rng() - 0.5) * R * 0.15, r, R * 0.22, r, 0, rng() * 6, 0, CS_PAL.prato[i % 3], rng, 0.1); }
}
function _csvEsfera(A, x, y, z, r, rng){ _csvAdd(A, 'esfera', x, y + r * 0.7, z, r, r * 0.9, r, 0, rng() * 6, 0, CS_PAL.esfera[Math.floor(rng() * CS_PAL.esfera.length)], rng, 0.2); }
function _csvAlga(A, x, y, z, h, rng){
  const n = 4 + Math.floor(rng() * 3), cor = CS_PAL.alga[Math.floor(rng() * CS_PAL.alga.length)];
  for(let i = 0; i < n; i++){ const hh = h * (0.6 + rng() * 0.6); _csvAdd(A, 'cone', x + (rng() - 0.5) * h * 0.5, y + hh / 2, z + (rng() - 0.5) * h * 0.5, h * 0.12, hh, h * 0.12, (rng() - 0.5) * 0.3, rng() * 6, (rng() - 0.5) * 0.3, cor, rng, 0.1); }
}
function _csvPedras(A, x, y, z, r, rng){
  const n = 1 + Math.floor(rng() * 3);
  for(let i = 0; i < n; i++){ const rr = r * (0.5 + rng() * 0.7); _csvAdd(A, 'pedra', x + (rng() - 0.5) * r * 1.6, y + rr * 0.3, z + (rng() - 0.5) * r * 1.6, rr * 1.1, rr * 0.6, rr, 0, rng() * 6, 0, CS_PAL.pedra[Math.floor(rng() * 4)], rng, 0.1); }
}
function _csvArvoreCoral(A, x, y, z, s, rng){
  const H = 7 * s;
  _csvAdd(A, 'haste', x, y + H / 2, z, 0.9 * s, H, 0.9 * s, 0, 0, 0, CS_PAL.tronco[0], rng, 0.08);
  const nc = 4 + Math.floor(rng() * 2);
  for(let i = 0; i < nc; i++){
    const a = (i / nc) * 6.2832 + rng(), d = i === 0 ? 0 : 2.4 * s, r = (3.4 + rng() * 1.2) * s;
    _csvAdd(A, 'esfera', x + Math.cos(a) * d, y + H + 1.2 * s + (i === 0 ? 1.4 * s : rng() * 1.2 * s), z + Math.sin(a) * d, r, r * 0.9, r, 0, rng() * 6, 0, CS_PAL.copa[Math.floor(rng() * 4)], rng, 0.2);
  }
  return H + 7 * s;
}
function _csvRuina(A, x, y, z, nx, ny, ang, rng){
  const bw = 1.7, bh = 0.9, bd = 1.4, ca = Math.cos(ang), sa = Math.sin(ang);
  for(let r = 0; r < ny; r++) for(let c = 0; c < nx; c++){
    if(r >= ny - 1 && rng() < 0.4) continue;   // topo "em ruína"
    const lx = c * bw + ((r & 1) ? bw / 2 : 0) - nx * bw / 2;
    _csvAdd(A, 'caixa', x + lx * ca, y + r * bh + bh / 2, z - lx * sa, bw * 0.96, bh * 0.92, bd, 0, ang, 0, CS_PAL.pedra[Math.floor(rng() * 4)], rng, 0.12);
  }
  return ny * bh;
}
function _csvIlhaFlutuante(A, x, y, z, R, rng){   // y = topo da plataforma; a ponta de pedra aponta para baixo
  _csvAdd(A, 'cone', x, y - R * 0.9, z, R, R * 1.8, R, Math.PI, rng() * 6, 0, CS_PAL.pedra[1], rng, 0.14);
  _csvAdd(A, 'disco', x, y - 0.15, z, R * 1.02, 0.35, R * 1.02, 0, 0, 0, CS_PAL.ilha, rng, 0.08);
  _csvCogumelo(A, x + R * 0.2, y, z - R * 0.1, Math.max(0.8, R * 0.32), rng, CS_PAL.chapeu[Math.floor(rng() * 3)]);
  _csvCoralRamo(A, x - R * 0.45, y, z + R * 0.3, R * 0.9, rng, CS_PAL.coral[Math.floor(rng() * CS_PAL.coral.length)]);
}
function _csvDistSeg(px, pz, ax, az, bx, bz){
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if(l2 < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)); return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
function validarOceanDNA(d){   // → { ok, erros:[] }
  const er = []; if(!d || typeof d !== 'object') return { ok: false, erros: ['dna_invalido'] };
  if(d.versao !== 1) er.push('versao'); if(typeof d.seed !== 'number') er.push('seed');
  if(!OC_REGIOES[d.regiao]) er.push('regiao'); if(!Array.isArray(d.regioes) || d.regioes.indexOf(d.regiao) !== 0 || d.regioes.some(function(r){ return !OC_REGIOES[r]; })) er.push('regioes');
  if(!(d.profundidadeMax >= 12 && d.profundidadeMax <= 140)) er.push('profundidade'); if(OC_GEOLOGIAS.indexOf(d.geologia) < 0) er.push('geologia');
  if(!Array.isArray(d.fauna) || d.fauna.some(function(f){ return !OC_ESPECIES[f]; })) er.push('fauna'); if(!d.fauna || !d.fauna.some(function(f){ return OC_ESPECIES[f] && OC_ESPECIES[f].tipo === 'cardume'; })) er.push('sem_cardume');
  (d.fauna || []).forEach(function(f){ const s = OC_ESPECIES[f]; if(s && s.tipo === 'tubarao' && !s.zonas.some(function(z){ return OC_ZONAS.findIndex(function(zz){ return zz.id === z; }) <= OC_ZONAS.findIndex(function(zz){ return zz.id === d.zonaMax; }); })) er.push('tubarao_fora_da_profundidade'); });
  if(!Array.isArray(d.correntes)) er.push('correntes'); if(!d.tesouros || typeof d.tesouros.baus !== 'number') er.push('tesouros');
  return { ok: er.length === 0, erros: er };
}
// ===== fim [OC1] =====
// Gera, a partir do `OceanDNA` (OC1) + visita, os DADOS do mundo: manchas de região (centros), relevo do fundo (função pura `profundidadeNoPontoOC`), ponto de entrada, estruturas, grupos de flora (p/ instancing futuro),
// vagas de tesouro e volumes de corrente. NÃO desenha nada (OC4), NÃO cria criaturas (OC6/OC7), NÃO salva (OC10). Sem THREE/DOM/Math.random. Mesmo DNA+visita = mesmo layout; visita nova muda posições dentro da MESMA identidade
// (mesmas regiões/centros-base; deslocamento pequeno dos centros e novas posições de estruturas/tesouros). Unidades: u; y negativo = abaixo do nível do mar. Valores ASSUMIDOS (calibrar).
function _ocZonaPorId(id){ for(let i = 0; i < OC_ZONAS.length; i++) if(OC_ZONAS[i].id === id) return OC_ZONAS[i]; return OC_ZONAS[0]; }
function dentroDoMundoOC(x, z, margem){ const h = OC_MUNDO_TAM / 2 - (+margem || 0); return Math.abs(x) <= h && Math.abs(z) <= h; }
// região mais próxima (distância/peso) — o "peso" amplia a mancha primária
function _ocRegiaoMaisProxima(L, x, z){
  let m1 = null, m2 = null;
  for(let i = 0; i < L.centros.length; i++){ const c = L.centros[i], d = Math.hypot(x - c.x, z - c.z) / c.peso; if(!m1 || d < m1.d){ m2 = m1; m1 = { c: c, d: d }; } else if(!m2 || d < m2.d) m2 = { c: c, d: d }; }
  return { a: m1, b: m2 };
}
function regiaoNoPontoOC(L, x, z){ const r = _ocRegiaoMaisProxima(L, x, z); return r.a ? r.a.c.regiao : null; }
// fundo (u abaixo do nível do mar, ≥ 4): mistura suave entre as 2 manchas mais próximas + ruído de 2 oitavas
function profundidadeNoPontoOC(L, x, z){
  const r = _ocRegiaoMaisProxima(L, x, z); if(!r.a) return 10;
  let sw = 0, sb = 0, sa = 0;
  for(let i = 0; i < L.centros.length; i++){ const c = L.centros[i], d = Math.hypot(x - c.x, z - c.z) / c.peso, u = Math.max(0, Math.min(1, 1 - (d - r.a.d) / 40)), w = u * u * (3 - 2 * u); sw += w; sb += c.base * w; sa += c.amp * w; }
  let base = sb / sw, amp = sa / sw;
  const n = 0.65 * _ocRuido(L.seedRelevo, x, z, 48) + 0.35 * _ocRuido(L.seedRelevo + 1, x, z, 19);
  let p = base + (n - 0.5) * 2 * amp;
  if(L.entrada){ const de = Math.hypot(x - L.entrada.x, z - L.entrada.z); if(de < 24){ let tt = 1 - de / 24; tt = tt * tt * (3 - 2 * tt); p = p + (Math.max(p, 8) - p) * tt; } }   // chão seguro (≥ 8 u) ao redor da entrada, com transição suave
  return 2 * Math.max(4, Math.min(L.profMax + 10, p));
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function KR_criarFronteira(D){
  const cfgs = new Map(), TIPOS = ['montanhas', 'mar', 'penhasco', 'nuvens', 'gelo', 'dunas'];
  const ID_OK = /^[A-Z][A-Z0-9_]{2,40}$/, suave = function(a, b, t){ t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  function cfg(id){ const c = cfgs.get(id); if(!c) throw new Error('[KR-E5] fronteira não definida: ' + id); return c; }
  function definir(id, o, opt){
    if(typeof id !== 'string' || !ID_OK.test(id)) throw new Error('[KR-E5] id inválido: ' + id);
    if(cfgs.has(id) && !(opt && opt.substituir)) throw new Error('[KR-E5] fronteira já definida: ' + id);
    o = o || {}; const raio = o.raio == null ? 480 : +o.raio, margem = o.margem == null ? 0.2 : +o.margem, tipo = o.tipo || 'montanhas', centro = o.centro || { x:0, z:0 };
    if(!(raio >= 100 && raio <= 5000)) throw new Error('[KR-E5] raio fora de 100..5000');
    if(!(margem >= 0.05 && margem <= 0.5)) throw new Error('[KR-E5] margem fora de 0.05..0.5');
    if(TIPOS.indexOf(tipo) < 0) throw new Error('[KR-E5] tipo inválido: ' + tipo);
    if(!(isFinite(+centro.x) && isFinite(+centro.z))) throw new Error('[KR-E5] centro inválido');
    if(D.raioMinimo){ const m = D.raioMinimo(id); if(m != null && raio < m) throw new Error('[KR-E5] raio menor que a área de chunks do reino (' + m + ')'); }
    const c = Object.freeze({ id:id, raio:raio, margem:margem, raioSuave:raio * (1 - margem), tipo:tipo, centro:Object.freeze({ x:+centro.x, z:+centro.z }) });
    cfgs.set(id, c); return c;
  }
  function distancia(id, x, z){ const c = cfg(id); return Math.hypot(x - c.centro.x, z - c.centro.z); }
  function dentro(id, x, z){ return distancia(id, x, z) <= cfg(id).raio; }
  // Parede suave: até raioSuave nada muda; além dele a distância é comprimida assintoticamente e NUNCA ultrapassa o raio — satura nele (sem teletransporte, sem "bater" numa parede dura).
  function limitar(id, x, z){
    const c = cfg(id), dx = x - c.centro.x, dz = z - c.centro.z, d = Math.hypot(dx, dz);
    if(!(d > c.raioSuave)) return { x:x, z:z, d:d, tocou:false, fator:1 };
    const faixa = c.raio - c.raioSuave, dn = c.raioSuave + faixa * (1 - Math.exp(-(d - c.raioSuave) / faixa)), k = dn / d;
    return { x:c.centro.x + dx * k, z:c.centro.z + dz * k, d:dn, tocou:true, fator:k };
  }
  function densidadeNevoa(id, x, z){ const c = cfg(id); return suave(c.raioSuave, c.raio, distancia(id, x, z)); }
  // Barreiras naturais determinísticas (anel de montanhas/rochas): mesma entrada → mesmas posições; escalas e giros variam por rng do reino.
  function barreiras(id, n){
    const c = cfg(id); n = n | 0; if(!(n >= 8 && n <= 400)) throw new Error('[KR-E5] n fora de 8..400');
    const rng = D.rng(id, 'fronteira'), L = [];
    for(let i = 0; i < n; i++){
      const a = (i + (rng() - 0.5) * 0.6) * (Math.PI * 2 / n), r = c.raio * (1.0 + rng() * 0.08), esc = 0.8 + rng() * 0.8, rot = rng() * Math.PI * 2;
      L.push({ x:c.centro.x + Math.cos(a) * r, z:c.centro.z + Math.sin(a) * r, escala:esc, rot:rot, tipo:c.tipo });
    }
    return L;
  }
  return { definir:definir, config:function(id){ return cfg(id); }, listar:function(){ return Array.from(cfgs.keys()); }, distancia:distancia, dentro:dentro, limitar:limitar, densidadeNevoa:densidadeNevoa, barreiras:barreiras,
    diagnostico:function(){ return { versao:'KR-E05', fronteiras:Array.from(cfgs.values()).map(function(c){ return { id:c.id, raio:c.raio, tipo:c.tipo }; }) }; } };
}
async function KR_testarFronteiraTransicao(){
  const R = [], ok = function(nome, cond, det){ R.push({ nome:nome, ok:!!cond, det:det }); };
  const rngf = function(id, sal){ let s = 7; for(let i = 0; i < (id + sal).length; i++) s = (s * 31 + (id + sal).charCodeAt(i)) >>> 0; return function(){ s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const F = KR_criarFronteira({ rng:rngf, raioMinimo:function(id){ return id === 'REINO_MIN' ? 300 : null; } });
  const c = F.definir('REINO_A', { raio:500, margem:0.2, tipo:'gelo' });
  const falhou = function(f){ try{ f(); return false; }catch(_){ return true; } };
  ok('validação rejeita raio/margem/tipo/id/duplicado/raio mínimo', falhou(function(){ F.definir('REINO_B', { raio:50 }); }) && falhou(function(){ F.definir('REINO_B', { margem:0.9 }); }) && falhou(function(){ F.definir('REINO_B', { tipo:'lava' }); }) && falhou(function(){ F.definir('x'); }) && falhou(function(){ F.definir('REINO_A'); }) && falhou(function(){ F.definir('REINO_MIN', { raio:200 }); }) && falhou(function(){ F.config('NAO_EXISTE'); }));
  ok('config congelada', (function(){ try{ c.raio = 1; c.centro.x = 9; }catch(_){} return c.raio === 500 && c.centro.x === 0; })());
  const p1 = F.limitar('REINO_A', 100, 0), p2 = F.limitar('REINO_A', 5000, 0), p3 = F.limitar('REINO_A', -3000, 4000);
  ok('limitar: interior intacto; exterior nunca passa do raio', !p1.tocou && p1.x === 100 && p2.tocou && p2.d <= 500 && Math.hypot(p2.x, 0) <= 500 && Math.hypot(p3.x, p3.z) <= 500 && p3.x < 0 && p3.z > 0);
  let mono = true, ant = -1; for(let d = 0; d <= 3000; d += 25){ const q = F.limitar('REINO_A', d, 0); if(q.d < ant - 1e-9) mono = false; ant = q.d; }
  ok('limitar é contínuo/monótono (sem salto na borda da margem)', mono && Math.abs(F.limitar('REINO_A', 400.001, 0).d - 400) < 0.01);
  ok('limitar com centro deslocado e na origem exata', (function(){ F.definir('REINO_C', { raio:300, centro:{ x:1000, z:-500 } }); const q = F.limitar('REINO_C', 1000, -500); const w = F.limitar('REINO_C', 5000, -500); return q.x === 1000 && q.z === -500 && w.x > 1000 && w.x <= 1300; })());
  ok('densidadeNevoa: 0 no interior, 1 na borda, crescente', F.densidadeNevoa('REINO_A', 0, 0) === 0 && F.densidadeNevoa('REINO_A', 399, 0) === 0 && F.densidadeNevoa('REINO_A', 500, 0) === 1 && F.densidadeNevoa('REINO_A', 450, 0) > 0 && F.densidadeNevoa('REINO_A', 480, 0) > F.densidadeNevoa('REINO_A', 450, 0));
  const b1 = F.barreiras('REINO_A', 48), b2 = F.barreiras('REINO_A', 48);
  ok('barreiras determinísticas, no anel e dentro de n', JSON.stringify(b1) === JSON.stringify(b2) && b1.length === 48 && b1.every(function(b){ const d = Math.hypot(b.x, b.z); return d >= 499.9 && d <= 540.1 && b.escala >= 0.8 && b.escala <= 1.6; }) && falhou(function(){ F.barreiras('REINO_A', 3); }));
  // ---- transição (mundos/funções falsos) ----
  const mkT = function(o){ o = o || {}; const log = []; let atual = 'MUNDO_HUB', cobertura = [], gravs = 0; const tmo = [];
    const D = { agora:function(){ return Date.now(); }, setTimeout:function(f, ms){ return setTimeout(f, Math.min(ms, 60)); }, clearTimeout:function(h){ clearTimeout(h); }, hubId:'MUNDO_HUB',
      reinoConhecido:function(id){ return id === 'REINO_A'; },
      salvar:function(){ log.push('salvar'); return o.salvar || { ok:true }; },
      ciclo:{ ir:async function(id){ log.push('ir:' + id); if(o.irFalha) return { ok:false, motivo:'falha_entrada' }; if(o.irPendura) return new Promise(function(){}); atual = id; return { ok:true, motivo:'ok' }; }, recuperar:async function(){ log.push('recuperar'); atual = 'MUNDO_HUB'; return { ok:true, noHub:true }; } },
      chunksIniciais:function(id, x, z){ log.push('chunks'); return [{ cx:0, cz:0 }, { cx:1, cz:0 }]; },
      posicionar:function(id, sp){ log.push('posicionar'); return o.posFalha ? false : true; },
      mundoAtualId:function(){ return o.mundoErrado ? 'MUNDO_HUB' : atual; },
      cobertura:function(on){ cobertura.push(on); }, registrarEntrada:function(id){ log.push('registrar'); if(o.regErro) throw new Error('x'); } };
    const T = KR_criarTransicao(D); if(o.carr) T.definirCarregador('REINO_A', o.carr); return { T:T, log:log, cobertura:cobertura, atual:function(){ return atual; } }; };
  { const w = mkT({ carr:{ carregar:async function(l){ w.log.push('carregar:' + l.length); return { ok:true }; } } }); const r = await w.T.ir('REINO_A'); ok('caminho feliz: ordem salvar→trocar→chunks→posicionar→registrar; cobertura liga/desliga', r.ok && w.log.join(',') === 'salvar,ir:REINO_A,chunks,carregar:2,posicionar,registrar' && w.cobertura.join() === 'true,false' && w.atual() === 'REINO_A' && w.T.estado() === 'ocioso'); }
  { const w = mkT(); const r = await w.T.ir('REINO_X'); ok('reino desconhecido: nada muda e nem salva', !r.ok && r.motivo === 'reino_desconhecido' && w.log.length === 0 && w.atual() === 'MUNDO_HUB'); }
  { const w = mkT({ salvar:{ ok:false, motivo:'travado' } }); const r = await w.T.ir('REINO_A'); ok('save travado (HUB_SAVE_GUARD): não viaja', !r.ok && r.motivo === 'save_travado' && w.log.join() === 'salvar' && w.cobertura.length === 0); }
  { const w = mkT({ salvar:{ ok:false, motivo:'gravacao' } }); const r = await w.T.ir('REINO_A'); ok('falha ao salvar: aborta antes de trocar de mundo', !r.ok && r.fase === 'salvar' && w.log.join() === 'salvar' && w.atual() === 'MUNDO_HUB'); }
  { const w = mkT({ irFalha:true }); const r = await w.T.ir('REINO_A'); ok('falha na troca: reporta fase e libera a trava', !r.ok && r.fase === 'trocar' && w.T.estado() === 'ocioso' && w.cobertura.join() === 'true,false'); }
  { const w = mkT({ carr:{ carregar:async function(){ throw new Error('boom'); } } }); const r = await w.T.ir('REINO_A'); ok('exceção nos chunks: recupera (volta ao Hub)', !r.ok && r.fase === 'chunks' && w.log.indexOf('recuperar') >= 0 && w.atual() === 'MUNDO_HUB' && r.recuperacao.ok); }
  { const w = mkT({ carr:{ carregar:async function(){ return { ok:false }; } } }); const r = await w.T.ir('REINO_A'); ok('chunks recusados: recupera', !r.ok && r.motivo === 'chunks_recusados' && w.atual() === 'MUNDO_HUB'); }
  { const w = mkT({ posFalha:true }); const r = await w.T.ir('REINO_A'); ok('posicionar recusado: recupera', !r.ok && r.fase === 'posicionar' && w.atual() === 'MUNDO_HUB'); }
  { const w = mkT({ mundoErrado:true }); const r = await w.T.ir('REINO_A'); ok('verificação final falha: recupera', !r.ok && r.fase === 'verificar' && w.log.indexOf('recuperar') >= 0); }
  { const w = mkT({ irPendura:true }); const r = await w.T.ir('REINO_A', { timeoutMs:20 }); ok('troca que pendura: timeout, recupera e libera a trava', !r.ok && r.fase === 'trocar' && /timeout/.test(r.motivo) && w.T.estado() === 'ocioso'); }
  { const w = mkT({ carr:{ carregar:async function(){ await new Promise(function(r){ setTimeout(r, 30); }); return { ok:true }; } } }); const p1 = w.T.ir('REINO_A'), p2 = await w.T.ir('REINO_A'); const r1 = await p1; ok('concorrência: segunda chamada recusada', p2.motivo === 'transicao_em_andamento' && r1.ok); }
  { const w = mkT({ regErro:true }); const r = await w.T.ir('REINO_A'); ok('falha ao registrar entrada não é fatal', r.ok); }
  { const w = mkT(); await w.T.ir('REINO_A'); const r = await w.T.voltar(); ok('voltar: salvar → ir Hub, sem chunks', r.ok && w.atual() === 'MUNDO_HUB' && w.log.slice(-2).join() === 'salvar,ir:MUNDO_HUB'); }
  { const w = mkT({ carr:{ spawn:function(){ return { x:12, z:-7 }; }, carregar:async function(l){ return { ok:true }; }, posicionar:function(sp){ w.log.push('pos:' + sp.x + ',' + sp.z); return true; } } }); const r = await w.T.ir('REINO_A'); ok('carregador do reino define spawn e posicionamento próprios', r.ok && w.log.indexOf('pos:12,-7') >= 0 && w.log.indexOf('posicionar') < 0); }
  return R;
}
//<<< FIM DO TRECHO ORIGINAL 38

export { NOMES_FASES_LUA, ILUMINACAO_POR_FASE, DIAS_POR_FASE, gerarTexturaSombraFase, TEXTURAS_FASE_LUA, materialSombraLua, spriteSombraLua, HUB_RELEVO, _hubRelevoRegioes, _hubPesoCaminho, hubCampoRegioes, reliefeAnelE4, swHash, swNoise, construirTemplateVermeAreia, TEMPLATE_VERME_AREIA, POOL_PARTICULAS_AREIA, MAX_PARTICULAS_AREIA_POOL, geoParticulaAreia, matParticulaAreia, alvoDentroTerritorio, entrarEstadoVerme, mudarParaDormindoVerme, descarregarChunkVoxel, gruposMalhaRealVoxelPorChunk, defVoxelEhSolida, PONTOS_LAGO_DETECTADOS, estaEmAreaDeSpawnOuPortal, registrarPontoLago, ruidoBarro, corBarro, calcularProbabilidadeGeologicaCS, pontuarEntradaNaturalCS, calcularPesosTemaSubmersaCS, escolherObjetivoSubmersaCS, _csDimensoesCamara, escolherEstadoNadoCS, mapearAnimacaoNadoCS, validarCorrentesSubmersaCS, criarSeguidorRotaCS, avancarSeguidorCS, _csBolsoesDescoberto, _csBolsoesMedidas, bolsaoDisponivelCS, dadosComBolsoesAtivosCS, atualizarBolsoesCS, sincronizarBloqueiosNpcCS, cardumePorIdCS, espalhamentoAlvoCardumeCS, _csPiranhaGeoCorpo, _csPiranhaGeoMandibula, _csPiranhaGeoPeitoral, _csPiranhaGeoCauda, criarModeloPiranhaCS, avancarPerigoAguaVivaCS, perigoCicloDemoAguaVivaCS, poseAguaVivaCS, angulosTentaculoAguaVivaCS, _csFaixaCS, poseCaranguejoCS, aplicarPoseCaranguejoCS, criarModeloEngolidorCS, raioSegmentoSerpenteCS, brilhoSegmentoSerpenteCS, anelSerpenteCS, _csSerpOlhoCalma, _csSerpOlhoFuria, _csSerpCorOlho, amostrarCorpoSerpenteCS, _csSerpMat, _csSerpDir, _csSerpUp, _csSerpZero, pesosFaseGuardiaoCS, _csGuarNorm, poseGuardiaoCS, bracoGuardiaoCS, ondaGuardiaoCS, setaGuardiaoCS, bolhaGuardiaoCS, criarModeloGuardiaoCS, _csGuarUp, _csGuarDir, aplicarPoseGuardiaoCS, CS_PROG_FRACAO_BOLSOES, CS_PROG_PAPEIS_PROTEGIDOS, CS_PROG_TIPOS_PROTEGIDOS, CS_PROG_MAX_EVENTOS, perfilProgressaoCS, _csCopiaDadosProgCS, _csEvRange, _csEvAtivosDuracao, ameacasEventosCS, _csFatorEventoCorrenteCS, dadosComEventosCS, arestaReveladaEventoCS, avaliarEventoCavernaChuva, dadosComChuvaCS, idsTesourosGuardadosCS, posicaoPontoFracoTrasCaranguejoCS, _csIaEngLiberar, _csIaGuarLiberar, _csIaFrameGuardiaoCS, _csvCogumelo, _csvCoralRamo, _csvCoralPratos, _csvEsfera, _csvAlga, _csvPedras, _csvArvoreCoral, _csvRuina, _csvIlhaFlutuante, _csvDistSeg, validarOceanDNA, _ocZonaPorId, dentroDoMundoOC, _ocRegiaoMaisProxima, regiaoNoPontoOC, profundidadeNoPontoOC, KR_criarFronteira, KR_testarFronteiraTransicao };
concluir('lote-folha-16', __t0);
