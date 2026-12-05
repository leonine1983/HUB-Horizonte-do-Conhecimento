// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
import { mapearAnimacaoNadoCS, angulosTentaculoAguaVivaCS, _csFaixaCS, _csSerpDir, _csSerpUp, _csSerpMat, _csSerpZero, brilhoSegmentoSerpenteCS, _csSerpCorOlho, _csSerpOlhoCalma, _csSerpOlhoFuria, anelSerpenteCS, _csIaEngLiberar, _csIaGuarLiberar, poseGuardiaoCS, pesosFaseGuardiaoCS, dentroDoMundoOC, profundidadeNoPontoOC, regiaoNoPontoOC, _ocZonaPorId, calcularProbabilidadeGeologicaCS } from './lote-folha-16.js';
import { faseCicloEngolidorCS, CS_ENGOLIDOR_BOCA, _csFracCS, CS_ENGOLIDOR_BOLHAS_BARRIGA, faseCicloSerpenteCS, CS_SERPENTE_VEL, CS_SERPENTE_ESCALA, FLAG_IA_ESPECIAIS_CS9_4E, CS_ENG94_F_CHEIO, _csClamp01Seg, CS_GUARDIAO_ESCALA, OC_ENTRADA_LIVRE, OC_MAX_ESTRUTURAS, OC_MAX_GRUPOS_FLORA, OC_MAX_TESOUROS, KR_ARV_CEL, KR_ARV_GRADE, _krArvRng, KR_ARV_Q, KR_ARV_GUARD, _ocHash2, NIVEL_OCEANO, OC_MUNDO_TAM, _csClamp01 } from './lote-folha-10.js';
import { _krArvBase, krArvArvoresCelula, krArvNarrProgresso, krArvGuardVazio, _ocEvEntre, _ocSvInt, pm3TextoHud, _pm3Hud, pm5DOffsetSalto, faseCorrentezaChuvaCS } from './lote-folha-17.js';
import { _krArvAcc, _krArvAssar, _krArvM0, _krArvAccGeo, OC_TERRENO_N, OC_TERRENO_PASSO, corFundoOC, OC_TERRENO_SALTO, OC_FLORA_TIPOS, OC_EVENTO_IDS, OC_EVENTO_CFG, OC_EV_TENTATIVAS, OC_EV_FOLGA_FUNDO, fadeEventoOC, OC_EVA_RAIO_COMP, OC_EVA_RAIO_MIN, OC_EVA_RAIO_INCL, OC_EVA_BOLHA_ABAIXO, OC_EVA_BOLHA_ALTURA, OC_EVA_BOLHA_CICLO, OC_MB_DIST_ENTRADA, _ocSvLista, OC_DESC_MAX_ESP, OC_DESC_MAX_EST, OC_DESC_MAX_REG, OC_DESC_RAIO_FAUNA, OC_DESC_RAIO_ESTR_EXTRA, PM2_CFG, PM5_CFG, PM5V, PM5S, PM5J, PM9_CFG, PM10C_CFG, OC_TUBARAO_CFG, OC_TUBARAO_MARGEM_MUNDO, _ocTbClamp, OC_MAX_TUBAROES, OC_TUBARAO_DIST_ENTRADA, OC_MAX_CARDUMES, OC_CARDUME_CFG, OC_CARDUME_MARGEM, OC_MAX_MEMBROS_TOTAL, CS_CHUVA_EVENTO_DURACAO, velocidadeCorrentezaSuperficieCS, CS_CHUVA_RAIO_CORRENTE } from './lote-folha-11.js';
import { zonaDeProfundidadeOC, OC_ZONAS, OC_ESPECIES, OC_REGIOES } from './lote-folha-01.js';
import { PM_CFG, PM3 } from './lote-folha-02.js';
import { PM4_CFG, PM6_CFG, PM7_CFG, PM8_CFG } from './lote-folha-03.js';
import { RAIO_NUVEM_CASTELO, ESCALA_CASTELO, HUB_SERP3_EST, HUB_IN_EST, HUB_IN_CFG, HUB_CINE_EST, hubInSnapshot, hubInBorda, HUB_CINE_CFG } from './lote-folha-12.js';
import { matNuvemCastelo, hubChefeMontarMalha, HUB_TRIBO_EST, hubSerpPontos3, hubSerpMontar3, hubSerpCabeca, hubCinePular, hubTdLocal, hubCvQuebrar, hubCvRng, hubCvEscolherSlotLivre, hubCvTituloNovo, hubCvSincNotas } from './lote-folha-18.js';
import { HUB_GVENTOS_POSES, hubChefePecasGVentos, hubChefePoseVisual, HUB_GRAIZES_POSES, hubChefePecasGRaizes, HUB_TRIBO_CONF_EST, HUB_TRIBO_CONF_CFG } from './lote-folha-04.js';
import { HUB_SERP_EST, HUB_SERP_CFG, hubSerpCurva, hubSerpQuadros, hubSerpMundo } from './lote-folha-05.js';
import { hubLeoCaminho, HUB_LEO_ACOES, HUB_CV, HUB_CV_EST, hubCvMapaTex, hubCvNotaTex, HUB_CV_PAPEL } from './lote-folha-13.js';
import { COMBATE_V375, CV375_TRANS, transicionarCombateV375, santuarioTerrenoCriarV375, SANTUARIO_CRIATURAS_CFG_V375, ARENA_CHEFES } from './lote-folha-08.js';
import { _cv375EncerrarGolpe, _arVivo, _ecosSup, _ecosTom, santuarioAereoV375, santuarioCriaturaPassoV375, santuarioCriaturaPoseV375, santuarioCriaturaAtingirV375, guardioesAtivoV375, ecosSeguirAtivoV375 } from './lote-folha-19.js';
import { ARCO_EN_CFG, _ecosOlhos, _ecosBochecha, _ecosOlhoUm, _ecosBoca } from './lote-folha-14.js';
const __t0 = marcar('lote-folha-20');
//>>> TRECHO ORIGINAL 1
const CS_NPC_TOM_RESP = { NORMAL: null, ATENCAO: '#ffe066', BAIXO: '#ff9f43', CRITICO: '#ff5d5d', FALHA: '#9aa5b1' };
function animacaoNpcSubmersoCS(npc){
  const n = npc.nadador, ox = npc.oxigenio, e = ox.estado;
  return {
    swim: mapearAnimacaoNadoCS(n.estado), estadoResp: e, estadoMissao: npc.estadoMissao, modo: npc.modo,
    velAnim: { NORMAL: 1, ATENCAO: 0.9, BAIXO: 0.7, CRITICO: 0.5, FALHA: 0 }[e],
    tremor: e === 'CRITICO' ? (ox.emJanela ? 1 : 0.6) : (e === 'BAIXO' ? 0.2 : 0),
    tom: CS_NPC_TOM_RESP[e], pedeAjuda: !ox.falhou && (ox.emJanela || e === 'CRITICO'),
    inconsciente: ox.falhou, respirando: npc.modo === 'respirar',
    bolhasPorSeg: e === 'FALHA' ? 0 : (e === 'CRITICO' ? 5 : (e === 'BAIXO' ? 3 : 1.5))
  };
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const _csCorAguaVivaCalma = { r: 1, g: 0.373, b: 0.769 }, _csCorAguaVivaPerigo = { r: 1, g: 0.18, b: 0.388 };
function aplicarPoseAguaVivaCS(m, pose, t){
  if(!m || !pose) return false;
  m.flutua.position.set(pose.x, pose.y, 0); m.flutua.rotation.y = pose.rotY;
  m.sino.scale.set(pose.sinoEsc[0], pose.sinoEsc[1], pose.sinoEsc[2]); m.miolo.scale.set(pose.mioloEsc[0], pose.mioloEsc[1], pose.mioloEsc[2]);
  const a = _csCorAguaVivaCalma, b = _csCorAguaVivaPerigo, p = pose.perigo;
  m.sino.material.emissive.setRGB(a.r + (b.r - a.r) * p, a.g + (b.g - a.g) * p, a.b + (b.b - a.b) * p); m.sino.material.emissiveIntensity = pose.emissivoSino;
  m.miolo.material.color.set(pose.mioloPerigo ? 0xff7a2e : 0xffe14a); m.miolo.material.emissive.set(pose.mioloPerigo ? 0xff7a2e : 0xffe14a); m.miolo.material.emissiveIntensity = pose.mioloInt;
  m.zona.material.opacity = pose.zonaOp; m.anel.material.opacity = pose.anelOp; m.zona.scale.setScalar(pose.zonaEsc); m.anel.scale.setScalar(pose.zonaEsc);
  m.zona.visible = m.anel.visible = pose.perigo > 0.001;
  m.rosto.scale.setScalar(pose.rostoEsc); m.sorriso.scale.y = pose.sorrisoY;
  m.tentaculos.forEach(function(te){ te.segs.forEach(function(sg, k){ const an = angulosTentaculoAguaVivaCS(t, te.ph, k, pose.contr); sg.rotation.z = an.z; sg.rotation.x = an.x; }); });
  m.pintas.material.opacity = 0.65 + 0.35 * Math.sin(t * 4);
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function poseEngolidorCS(f, t){
  f = isFinite(f) ? (((f % 10) + 10) % 10) : 0; t = isFinite(t) ? t : 0;
  const suc = _csFaixaCS(f, 2.5, 2.95) * (1 - _csFaixaCS(f, 5.23, 5.5));
  const rel = _csFaixaCS(f, 7.5, 7.8) * (1 - _csFaixaCS(f, 9.2, 9.5));
  const enc = _csFaixaCS(f, 2.8, 5.35) * (1 - _csFaixaCS(f, 7.7, 9.4));
  const cheio = _csFaixaCS(f, 5.3, 5.7) * (1 - _csFaixaCS(f, 7.4, 7.8));
  const fechada = _csFaixaCS(f, 5.3, 5.7) * (1 - _csFaixaCS(f, 9.3, 9.9));
  const solta = _csFaixaCS(f, 7.5, 7.8) * (1 - _csFaixaCS(f, 7.8, 9.5));
  const hic = (f >= 5.5 && f < 7.5) ? Math.pow(Math.max(0, Math.sin((f - 5.5) / 2 * Math.PI * 3)), 6) * 0.07 : 0;
  const boca = 0.8 - 0.25 * fechada + 0.75 * suc + 0.95 * rel;
  return { f: f, fase: faseCicloEngolidorCS(f).fase, suc: suc, rel: rel, enc: enc, cheio: cheio, boca: boca,
    puff: -0.5 * suc + cheio + 0.5 * solta, olhoY: 1 - 0.28 * cheio + 0.1 * rel, pupE: 1 + 0.25 * suc - 0.1 * rel,
    bloqueiaAr: enc >= 0.35 && f < 7.8, liberando: rel > 0.02, aspirando: suc > 0.02,
    bobY: Math.sin(t * 1.6) * 0.08, shakeX: Math.sin(t * 45) * 0.03 * rel, rotZ: Math.sin(t * 1.1) * 0.03 + Math.sin(t * 6) * 0.04 * cheio,
    corpoEsc: [1 + 0.12 * enc + hic, 1 + 0.06 * enc + hic, 1 + 0.04 * enc], bocaZ: 1.15 + 0.1 * suc + 0.05 * rel };
}
function nadadeiraEngolidorCS(s, t){ return s * (0.35 + Math.sin(t * 5 + s) * 0.3); }
function caudaEngolidorCS(t){ return Math.sin(t * 3) * 0.35; }
// Bolha externa `i` (0..17) em coordenadas do modelo: sugada para a boca (aspira) ou solta pela boca (solta). `vis:false` = escondida.
function bolhaEngolidorCS(pose, t, i){
  t = isFinite(t) ? t : 0;
  const a = i * 2.399, r = 0.3 + ((i * 37) % 10) / 10 * 0.6, d = 2 + ((i * 53) % 10) / 10 * 2.2, s0 = 0.09 + ((i * 29) % 10) / 10 * 0.1, o = (i * 0.618) % 1;
  const B = CS_ENGOLIDOR_BOCA;
  if(pose.suc > 0.02){
    const p = _csFracCS(t * 0.45 + o), e = Math.pow(1 - p, 1.6), ang = a + t * 0.8 * p;
    return { vis: true, x: B[0] + Math.cos(ang) * r * d * e * 0.6, y: B[1] + Math.sin(ang) * r * d * e * 0.6, z: B[2] + d * e,
      s: Math.max(0.001, s0 * (0.4 + 0.6 * e) * pose.suc * _csFaixaCS(p, 0, 0.1) * (1 - _csFaixaCS(p, 0.9, 1))) };
  }
  if(pose.rel > 0.02){
    const q = _csFracCS(t * 0.6 + o);
    return { vis: true, x: B[0] + Math.sin(a) * 0.5 * q, y: B[1] + q * q * 1.2 + Math.cos(a) * 0.2 * q, z: B[2] + q * 2.4,
      s: Math.max(0.001, s0 * (0.6 + 0.8 * Math.sin(Math.PI * q)) * pose.rel) };
  }
  return { vis: false, x: 0, y: 0, z: 0, s: 0.001 };
}
function aplicarPoseEngolidorCS(m, p, t){
  if(!m || !p) return false; t = isFinite(t) ? t : 0;
  m.flut.position.set(p.shakeX, p.bobY, 0); m.flut.rotation.z = p.rotZ;
  m.corpoG.scale.set(p.corpoEsc[0], p.corpoEsc[1], p.corpoEsc[2]);
  m.bocaG.scale.set(p.boca, p.boca, 1); m.bocaG.position.z = p.bocaZ; m.dentro.visible = p.boca > 0.62; m.lingua.visible = p.boca > 0.7;
  m.bochechas.forEach(function(b){ b.scale.set(1 + 0.6 * p.puff, 0.7 * (1 + 0.6 * p.puff), 0.4); });
  const _bt = _csFracCS(t / 4.3), _pis = _bt < 0.05 ? Math.sin(_bt / 0.05 * Math.PI) : 0;
  m.olhos.forEach(function(o){
    const sq = (1 - p.olhoY) * 2.2 + _pis * 1.35;
    o.lid.rotation.x = -0.5 + sq; o.lidBot.rotation.x = -(0.25 + sq * 0.25);
    o.pup.scale.set(p.pupE * (1 - 0.2 * _pis), p.pupE * (1 - 0.2 * _pis), 1);
    o.bola.rotation.y = Math.sin(t * 0.7 + o.s) * 0.18; o.bola.rotation.x = Math.sin(t * 0.5) * 0.1 - 0.05 * p.suc;
  });
  m.nads.forEach(function(n){ n.piv.rotation.z = nadadeiraEngolidorCS(n.s, t); });
  m.caudaP.rotation.y = caudaEngolidorCS(t);
  m.barrigaG.scale.setScalar(Math.max(0.001, p.enc));
  m.dentroB.forEach(function(b, i){ b.m.scale.setScalar(Math.max(0.001, b.s * _csFaixaCS(p.enc * CS_ENGOLIDOR_BOLHAS_BARRIGA - i, 0, 1) * (1 + Math.sin(t * 4 + b.ph) * 0.08))); });
  m.bolhas.forEach(function(b, i){ const r = bolhaEngolidorCS(p, t, i); b.visible = r.vis; if(r.vis){ b.position.set(r.x, r.y, r.z); b.scale.setScalar(r.s); } });
  return true;
}
// ---- SERPENTE DE CORRENTE: corpo segmentado que segue uma ROTA (lista de pontos do grafo); o PULSO cria a corrente que empurra ----
// `pulso` 0..1 (contínuo); `correnteAtiva` = pulso >= 0,5 (a IA da CS9.4e liga o volume de corrente da CS5.4 enquanto isso for verdade; força proporcional a `pulso`).
function poseSerpenteCS(f, t){
  f = isFinite(f) ? (((f % 9) + 9) % 9) : 0; t = isFinite(t) ? t : 0;
  const pulso = _csFaixaCS(f, 5.0, 5.8) * (1 - _csFaixaCS(f, 8.0, 8.8));
  return { f: f, t: t, fase: faseCicloSerpenteCS(f).fase, pulso: pulso, correnteAtiva: pulso >= 0.5,
    vel: CS_SERPENTE_VEL.rota - (CS_SERPENTE_VEL.rota - CS_SERPENTE_VEL.pulso) * pulso, olhoY: 1 + 0.1 * pulso, pupE: 1 + 0.2 * pulso };
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function aplicarCorpoSerpenteCS(m, corpo, pose, t, escala){
  if(!m || !corpo || !pose) return false; t = isFinite(t) ? t : 0; const esc = (isFinite(escala) && escala > 0) ? escala : CS_SERPENTE_ESCALA;
  m.segs.forEach(function(s, i){
    const o = i * 6; _csSerpDir.set(corpo[o + 3], corpo[o + 4], corpo[o + 5]);
    _csSerpUp.set(0, Math.abs(_csSerpDir.y) > 0.99 ? 0 : 1, Math.abs(_csSerpDir.y) > 0.99 ? 1 : 0);
    _csSerpMat.lookAt(_csSerpDir, _csSerpZero, _csSerpUp); s.g.quaternion.setFromRotationMatrix(_csSerpMat);
    s.g.position.set(corpo[o], corpo[o + 1] + Math.sin(t * 3 - i * 0.6) * 0.07 * (1 + pose.pulso) * esc, corpo[o + 2]); s.g.scale.setScalar(esc);
    if(s.glow){ const b = brilhoSegmentoSerpenteCS(pose, i, t); s.glow.scale.setScalar(b.escala); s.glowMat.color.setRGB(1, 0.25 + 0.5 * b.brilho, 0.1 + 0.2 * b.brilho); }
  });
  _csSerpCorOlho.copy(_csSerpOlhoCalma).lerp(_csSerpOlhoFuria, pose.pulso);
  m.olhos.forEach(function(o){ o.mat.color.copy(_csSerpCorOlho); o.pup.scale.set(0.16 - 0.06 * pose.pulso, 0.95, 0.3); });
  if(m.mand){
    m.mand.rotation.x = 0.12 + 0.1 * Math.max(0, Math.sin(t * 2.2)) + 0.75 * pose.pulso; m.lingua.position.z = 0.8 + Math.sin(t * 9) * 0.12; m.matBoca.emissiveIntensity = 0.9 + 1.2 * pose.pulso;
    m.capuz.forEach(function(c){ c.piv.rotation.z = c.s * (0.15 + 1.1 * pose.pulso); });
  }
  m.aneis.forEach(function(a){
    const r = anelSerpenteCS(pose, a.j, t), s = m.segs[r.seg]; a.m.visible = r.vis; if(!r.vis) return;
    a.m.position.copy(s.g.position); a.m.quaternion.copy(s.g.quaternion); a.m.scale.setScalar(r.escala * esc); a.mat.opacity = Math.max(0, r.op);
  });
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function golpearEngolidorCS(c, golpe, ctx){
  const r = { resultado: 'ignorado', dano: 0, vida: 0, eventos: [], acoesBolsao: [] };
  if(!FLAG_IA_ESPECIAIS_CS9_4E || !c || c.especie !== 'engolidor_bolhas' || (c.estado !== 'ciclo' && c.estado !== 'segura')) return r;
  c.golpeado = true; c.rapido = true; r.resultado = 'afugentado';
  _csIaEngLiberar(c, ctx || {}, r);
  c.estado = c.f >= CS_ENG94_F_CHEIO ? 'soltando' : 'desiste';
  r.eventos.push({ tipo: 'afugentada', id: c.id, especie: c.especie });
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function _csIaGuarMudarFase(c, nova, ctx, out){
  const ant = c.fase; if(nova === ant || nova < 1 || nova > 4) return;
  c.faseAnt = ant; c.fase = nova; c.tFase = 0; c.acertos = 0; c.fCiclo = 0; c.cicloN++; c.exposto = false;
  if(nova === 2) c.sinal = (c.cicloN % 2) ? -1 : 1;
  _csIaGuarLiberar(c, ctx || {}, out);
  out.eventos.push({ tipo: 'guardiao_fase', id: c.id, especie: c.especie, fase: nova, de: ant });
  if(nova === 4){ c.passagemAberta = true; out.eventos.push({ tipo: 'guardiao_passagem', id: c.id, especie: c.especie, passagem: c.passagem }); }
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function poseVisualGuardiaoCS(c){
  if(!c || c.especie !== 'guardiao_abismo') return null;
  const pose = poseGuardiaoCS(pesosFaseGuardiaoCS(c.fase, c.tFase, c.faseAnt), c.t), k = _csClamp01Seg(c.expostoK), m = 1 - Math.max(k, _csClamp01Seg(c.atenua));
  pose.ondasOn *= m; pose.setasOn *= m; pose.fecha *= m; pose.bolhaOp *= m;
  pose.ondasAtivas = pose.ondasOn >= 0.5; pose.correnteAtiva = pose.setasOn >= 0.5; pose.bloqueiaBolsoes = pose.fecha >= 0.5;
  pose.cascaX = Math.max(pose.cascaX, 0.26 + 0.5 * k); pose.nucleoBrilho += 1.6 * k;
  pose.expostoK = k; pose.exposto = !!(c.exposto && k >= 0.5);
  return { tipo: c.especie, pose: pose, t: c.t, escala: CS_GUARDIAO_ESCALA, yaw: c.yaw };
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function validarLayoutOceanoOC(L){   // → { ok, erros:[] }
  const er = []; if(!L || !L.entrada || !Array.isArray(L.centros) || !L.centros.length) return { ok: false, erros: ['layout_vazio'] };
  if(!dentroDoMundoOC(L.entrada.x, L.entrada.z, 10)) er.push('entrada_fora');
  if(!(L.entrada.fundo >= 8) || !(L.entrada.y <= -2) || !(-L.entrada.y <= L.entrada.fundo - 4.99)) er.push('entrada_insegura');
  L.estruturas.forEach(function(s, i){
    if(!dentroDoMundoOC(s.x, s.z, s.raio)) er.push('estrutura_fora:' + s.id); if(Math.hypot(s.x - L.entrada.x, s.z - L.entrada.z) < OC_ENTRADA_LIVRE) er.push('estrutura_na_entrada:' + s.id);
    if(!(s.y < 0) || Math.abs(s.y + profundidadeNoPontoOC(L, s.x, s.z)) > 1.5) er.push('estrutura_fora_do_fundo:' + s.id);
    for(let j = i + 1; j < L.estruturas.length; j++){ const o = L.estruturas[j]; if(Math.hypot(s.x - o.x, s.z - o.z) < s.raio + o.raio) er.push('estruturas_sobrepostas:' + s.id + ',' + o.id); }
  });
  L.tesouros.forEach(function(t){ if(!dentroDoMundoOC(t.x, t.z, 4) || !(t.y < 0) || t.y < -(2 * (L.profMax + 10))) er.push('tesouro_invalido:' + t.id); });
  L.grupos.forEach(function(g){ if(!dentroDoMundoOC(g.x, g.z, 0) || !(g.y < 0)) er.push('grupo_invalido:' + g.id); });
  L.correntes.forEach(function(k){ if(Math.hypot(k.x - L.entrada.x, k.z - L.entrada.z) < OC_ENTRADA_LIVRE + k.raio) er.push('corrente_na_entrada:' + k.id); });
  if(L.estruturas.length > OC_MAX_ESTRUTURAS || L.grupos.length > OC_MAX_GRUPOS_FLORA || L.tesouros.length > OC_MAX_TESOUROS) er.push('limite_excedido');
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
function _krArvMateriais(){
  const L = function(c, o){ return new THREE.MeshLambertMaterial(Object.assign({ color:c }, o || {})); };
  return { terra:L(0xffffff, { vertexColors:true }), tronco:L(0xffffff), copa:L(0xffffff), madeira:L(0x8a5a33), raiz:L(0x7a4a2a), copaPlat:L(0x5f9a45), cipo:L(0x2f7a35), besouro:L(0x2e5f7a), ancestral:L(0x6b4a2c), torre:L(0x6b4a2c) };
}
function _krArvConstruirChunk(M, cx, cz){
  const g = new THREE.Group(); g.name = 'krArvChunk_' + cx + '_' + cz; const x0 = cx * KR_ARV_CEL, z0 = cz * KR_ARV_CEL, N = KR_ARV_GRADE, st = KR_ARV_CEL / N, W = N + 1;
  const pos = new Float32Array(W * W * 3), col = new Float32Array(W * W * 3), idx = [], rn = _krArvRng(cx * 977 + cz * 131 + 5);
  for(let j = 0; j < W; j++) for(let i = 0; i < W; i++){
    const x = x0 + i * st, z = z0 + j * st, y = _krArvBase(x, z), k = (j * W + i) * 3, v = rn() * 0.08;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    if(y < -4){ col[k] = 0.56 + v; col[k + 1] = 0.45 + v; col[k + 2] = 0.3; } else { col[k] = 0.27 + v + y * 0.02; col[k + 1] = 0.52 + v - y * 0.015; col[k + 2] = 0.2 + v * 0.5; }
  }
  for(let j = 0; j < N; j++) for(let i = 0; i < N; i++){ const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const A = krArvArvoresCelula(cx, cz), acc = _krArvAcc(); _krArvAssar(acc, geo, _krArvM0, null); geo.dispose();
  if(A.length){
    const D = new THREE.Object3D(), cc = new THREE.Color(), Q = KR_ARV_Q;
    A.forEach(function(a){
      const by = _krArvBase(a.x, a.z);
      D.position.set(a.x, by + a.h / 2, a.z); D.rotation.set(0, 0, 0); D.scale.set(a.r, a.h, a.r); D.updateMatrix(); _krArvAssar(acc, M.geoTronco, D.matrix, cc.setRGB(0.36 + a.tom * 0.1, 0.25 + a.tom * 0.06, 0.15));
      D.position.set(a.x, by + a.h, a.z); D.scale.set(a.cr, a.cr * 0.55, a.cr); D.updateMatrix(); _krArvAssar(acc, M.geoCopa, D.matrix, cc.setRGB(0.12 + a.cor * 0.12, 0.45 + a.tom * 0.2, 0.16 + a.cor * 0.1));
      if(Q.copas > 1){ D.position.set(a.x + a.cr * 0.5, by + a.h - 6, a.z - a.cr * 0.3); D.scale.set(a.cr * 0.7, a.cr * 0.4, a.cr * 0.7); D.updateMatrix(); _krArvAssar(acc, M.geoCopa, D.matrix, cc.setRGB(0.1 + a.cor * 0.1, 0.4 + a.tom * 0.15, 0.14)); }
    });
  }
  const terra = new THREE.Mesh(_krArvAccGeo(acc), M.mat.terra); terra.userData.proprio = true; g.add(terra);
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function krArvNarrSpecBroto(s){
  const n = s.narr, p = krArvNarrProgresso(n);
  if(p.trilhaOk) return { nome:'Broto', ic:'🌱', linhas:['A trilha acordou! Olha como as raízes brilham. Você é muito esperto!'] };
  return { nome:'Broto', ic:'🌱', linhas:['Oi! Eu sou o Broto. As raízes só acordam quando alguém descobre o padrão.', 'Tem três pedras com raízes aqui perto. Examine uma de cada vez, em ordem. Se errar, tudo bem: é só tentar de novo!\nRaízes acordadas: ' + p.trilha + '/' + p.trilhaTotal] };
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function krArvGuardPodeEnfrentar(s){
  const n = s && s.narr; if(!n) return false;
  return !!(n.fim || krArvNarrProgresso(n).tudo);
}
function krArvGuardFase(s){
  const g = s && s.guard; if(!g) return 'sem_sessao';
  if(g.coletado) return 'concluido'; if(g.livre) return 'livre';
  if(!krArvGuardPodeEnfrentar(s)) return 'bloqueado';
  if(g.rodada < KR_ARV_GUARD.rodadas.length) return 'padrao'; if(!g.causa) return 'causa'; if(g.cadeia < KR_ARV_GUARD.cadeia.length) return 'cadeia'; return 'libertar';
}
function krArvGuardProgresso(s){
  const g = s && s.guard || krArvGuardVazio();
  return { fase:krArvGuardFase(s), rodada:g.rodada, rodadas:KR_ARV_GUARD.rodadas.length, causa:g.causa, cadeia:g.cadeia, cadeias:KR_ARV_GUARD.cadeia.length, livre:g.livre, coletado:g.coletado };
}
function krArvGuardObjetivo(s){
  const f = krArvGuardFase(s), g = s && s.guard || krArvGuardVazio();
  if(f === 'bloqueado') return '🎯 Ajude a floresta antes de enfrentar o Coração';
  if(f === 'padrao') return '🎯 No Coração da Árvore, observe os pulsos do Guardião e repita (' + g.rodada + '/' + KR_ARV_GUARD.rodadas.length + ')';
  if(f === 'causa') return '🎯 Descubra a causa do mal do Guardião';
  if(f === 'cadeia') return '🎯 Restaure o ciclo da vida (' + g.cadeia + '/' + KR_ARV_GUARD.cadeia.length + ')';
  if(f === 'libertar') return '🎯 Liberte o Guardião';
  if(f === 'livre') return '🎯 Receba o Fragmento da Vida';
  return '🎯 O Fragmento da Vida é seu: o Fragmento do Ritmo pulsa no mar';
}
function krArvGuardPadrao(s, rodada){
  const R = KR_ARV_GUARD.rodadas[rodada]; return R ? R.slice() : null;
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function preencherTerrenoOC(L, cx, cz, pos, cor, j0, j1){
  const N = OC_TERRENO_N, h = (N - 1) / 2; let minY = Infinity, maxY = -Infinity;
  for(let j = (j0 | 0); j < (typeof j1 === 'number' ? j1 : N); j++) for(let i = 0; i < N; i++){
    const k = (j * N + i) * 3, x = cx + (i - h) * OC_TERRENO_PASSO, z = cz + (j - h) * OC_TERRENO_PASSO, p = profundidadeNoPontoOC(L, x, z);
    pos[k] = x; pos[k + 1] = -p; pos[k + 2] = z; corFundoOC(p, cor, k);
    if(-p < minY) minY = -p; if(-p > maxY) maxY = -p;
  }
  return { minY: minY, maxY: maxY };
}
function _ocIndicesTerreno(){   // triângulos (a,c,b) e (b,c,d): normal +Y
  const N = OC_TERRENO_N, idx = new Uint16Array((N - 1) * (N - 1) * 6); let t = 0;
  for(let j = 0; j < N - 1; j++) for(let i = 0; i < N - 1; i++){ const a = j * N + i, b = a + 1, c = a + N, d = c + 1; idx[t++] = a; idx[t++] = c; idx[t++] = b; idx[t++] = b; idx[t++] = c; idx[t++] = d; }
  return idx;
}
function criarTerrenoOceanoOC(L, cx, cz){
  const N = OC_TERRENO_N, pos = new Float32Array(N * N * 3), cor = new Float32Array(N * N * 3), g = new THREE.BufferGeometry();
  const r = preencherTerrenoOC(L, cx, cz, pos, cor);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.setIndex(new THREE.BufferAttribute(_ocIndicesTerreno(), 1));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.frustumCulled = false; m.name = 'terrenoOceanoOC';   // janela sempre ao redor da câmera: sem culling (bounding box mudaria a cada recentro)
  return { mesh: m, cx: cx, cz: cz, rebuilds: 0, minY: r.minY, maxY: r.maxY };
}
// Recentro INCREMENTAL (medido: reamostrar a janela inteira custa ~50 ms no Node = engasgo; mobile pior): ao se afastar ≥ SALTO do centro, calcula a nova
// janela em buffers de rascunho, algumas linhas por quadro (orçamento ~1,5 ms/quadro, mín. 1 linha) e só no fim troca (copia + normais). A janela antiga
// continua visível durante o cálculo (margem de 48 u). A 1ª janela (entrada) é síncrona. Devolve true quando houve criação ou troca neste quadro.
const OC_TERRENO_ORCAMENTO_MS = 1.5;
function _ocAgora(){ try{ return performance.now(); }catch(e){ return Date.now(); } }
function atualizarTerrenoOceanoOC(s, x, z){
  if(!s || !s.layout || !s.casca) return false;
  const sn = function(v){ return Math.round(v / OC_TERRENO_SALTO) * OC_TERRENO_SALTO; };
  if(!s.terreno){ s.terreno = criarTerrenoOceanoOC(s.layout, sn(x), sn(z)); s.casca.add(s.terreno.mesh); return true; }
  const t = s.terreno, N = OC_TERRENO_N;
  if(!t.pend){
    if(Math.abs(x - t.cx) < OC_TERRENO_SALTO && Math.abs(z - t.cz) < OC_TERRENO_SALTO) return false;
    t.pend = { cx: sn(x), cz: sn(z), j: 0, pos: t.scrPos || (t.scrPos = new Float32Array(N * N * 3)), cor: t.scrCor || (t.scrCor = new Float32Array(N * N * 3)), minY: Infinity, maxY: -Infinity };
  }
  const q = t.pend, ini = _ocAgora();
  do{
    const r = preencherTerrenoOC(s.layout, q.cx, q.cz, q.pos, q.cor, q.j, q.j + 1); q.j++;
    if(r.minY < q.minY) q.minY = r.minY; if(r.maxY > q.maxY) q.maxY = r.maxY;
  }while(q.j < N && _ocAgora() - ini < OC_TERRENO_ORCAMENTO_MS);
  if(q.j < N) return false;
  const geo = t.mesh.geometry; geo.attributes.position.array.set(q.pos); geo.attributes.color.array.set(q.cor);
  geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  t.cx = q.cx; t.cz = q.cz; t.minY = q.minY; t.maxY = q.maxY; t.rebuilds++; t.pend = null; return true;
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function instanciasGrupoFloraOC(L, g, idx, escala){
  const tp = OC_FLORA_TIPOS[g.flora]; if(!tp) return [];
  const n = Math.max(1, Math.round(g.qtd * (escala || 1))), seed = ((L.seed >>> 0) ^ Math.imul(idx + 1, 2654435761)) >>> 0, out = [];
  for(let k = 0; k < n; k++){
    const a = _ocHash2(seed, k, 1) * 6.2831853, d = Math.sqrt(_ocHash2(seed, k, 2)) * g.raio, x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d;
    if(!dentroDoMundoOC(x, z, 1)) continue;
    const y = -profundidadeNoPontoOC(L, x, z), h = tp[2] + (tp[3] - tp[2]) * _ocHash2(seed, k, 3);
    out.push({ t: g.flora, x: x, y: y - 0.04, z: z, rot: _ocHash2(seed, k, 4) * 6.2831853, h: h, w: h * tp[4] * (0.8 + 0.4 * _ocHash2(seed, k, 5)) * (g.flora === 'tapete_bacteriano' || g.flora === 'coral_incrustado' ? 1 / Math.max(h, 0.05) * 0.5 : 1), br: 0.8 + 0.4 * _ocHash2(seed, k, 6) });
  }
  return out;
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
function candidatosEventoOC(ag, L, jogador){
  const prof = Math.max(0, -(+jogador.y || 0)), zona = zonaDeProfundidadeOC(prof), reg = regiaoNoPontoOC(L, jogador.x, jogador.z), out = [];
  for(let i = 0; i < OC_EVENTO_IDS.length; i++){
    const id = OC_EVENTO_IDS[i], c = OC_EVENTO_CFG[id];
    if(ag.permitidos && ag.permitidos.indexOf(id) < 0) continue;   // [OC9b-1]
    if(ag.visita < c.minVisita || c.zonas.indexOf(zona) < 0 || (c.regioes && c.regioes.indexOf(reg) < 0)) continue;
    if(ag.ativos.some(function(e){ return e.tipo === id; })) continue;
    if(ag.ultimoFim[id] !== undefined && ag.t < ag.ultimoFim[id] + 2 * c.dur[1]) continue;
    out.push({ tipo: id, peso: c.peso });
  }
  return out;
}
function posicaoEventoOC(ev, t){   // PURA: posição do evento no tempo t (absoluto). Estacionário = centro.
  if(!ev.traj) return { x: ev.x, y: ev.y, z: ev.z };
  const k = Math.max(0, Math.min(ev.duracao, t - ev.inicio)) * ev.traj.vel; return { x: ev.traj.x0 + ev.traj.dx * k, y: ev.y, z: ev.traj.z0 + ev.traj.dz * k };
}
// monta um evento do tipo `tipo` perto do jogador; null se não achou lugar válido em OC_EV_TENTATIVAS
function criarEventoOC(ag, tipo, L, jogador, rng){
  const c = OC_EVENTO_CFG[tipo]; if(!c) return null; const dur = Math.round(_ocEvEntre(rng, c.dur[0], c.dur[1]));
  const viaja = c.cat === 'fauna' || c.cat === 'grande', zi0 = Math.max(0, OC_ZONAS.findIndex(function(z){ return z.id === c.zonas[0]; }));
  const profMin = Math.max(OC_ZONAS[zi0].min, 1.5), profMaxZ = _ocZonaPorId(c.zonas[c.zonas.length - 1]).max;
  for(let tt = 0; tt < OC_EV_TENTATIVAS; tt++){
    const ang = rng() * Math.PI * 2, dist = _ocEvEntre(rng, c.dist[0], c.dist[1]), x = jogador.x + Math.cos(ang) * dist, z = jogador.z + Math.sin(ang) * dist, ev = { id: 'ev' + ag.indice, tipo: tipo, cat: c.cat, indice: ag.indice, inicio: ag.t, duracao: dur, raio: c.raio, x: x, z: z, y: 0, intensidade: +(0.5 + 0.5 * rng()).toFixed(3) };
    if(!dentroDoMundoOC(x, z, c.raio)) continue;
    if(L.entrada && c.cat !== 'ambiente' && Math.hypot(x - L.entrada.x, z - L.entrada.z) < OC_ENTRADA_LIVRE + c.raio) continue;   // fauna/corrente fora da zona segura
    const fundo = profundidadeNoPontoOC(L, x, z); let dMax = Math.min(profMaxZ, fundo - OC_EV_FOLGA_FUNDO - c.raio * (viaja ? 0.15 : 0));
    if(dMax < profMin) continue;
    const prof = c.dist[1] === 0 && c.cat === 'ambiente' ? Math.max(profMin, Math.min(dMax, Math.max(0, -jogador.y))) : _ocEvEntre(rng, profMin, dMax); ev.y = -prof;
    if(viaja){   // trajetória reta cruzando a vizinhança do jogador, perpendicular à linha de visão (±25°), a velocidade constante
      const sentido = rng() < 0.5 ? 1 : -1, base = ang + sentido * Math.PI / 2 + (rng() - 0.5) * 0.87, vel = _ocEvEntre(rng, c.vel[0], c.vel[1]), dx = Math.cos(base), dz = Math.sin(base);
      ev.traj = { x0: x, z0: z, dx: dx, dz: dz, vel: +vel.toFixed(3) };
      let ok = true; for(let k = 0; k <= 6 && ok; k++){ const p = posicaoEventoOC(Object.assign({}, ev, { inicio: 0 }), dur * k / 6); if(!dentroDoMundoOC(p.x, p.z, c.raio) || profundidadeNoPontoOC(L, p.x, p.z) < prof + OC_EV_FOLGA_FUNDO + c.raio * 0.15) ok = false; }
      if(!ok) continue;
    }
    if(c.cat === 'corrente'){ ev.forca = rng() < 0.7 ? 1 : 2; ev.corrente = ['linear', 'vertical', 'circular'][Math.floor(rng() * 3)]; ev.angulo = +(rng() * Math.PI * 2).toFixed(3); }
    return ev;
  }
  return null;
}
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function intensidadeEventoAmbientalOC(ev, t){ return fadeEventoOC(ev, t) * (ev.intensidade > 0 ? ev.intensidade : 0.5); }   // PURA: 0..1 (fade × intensidade do evento)
function _ocEvaH(ev, L, i, k){ return _ocHash2((L.seed ^ (ev.indice * 1277) ^ 0x9b2a) >>> 0, i, k); }
// PURA: feixes estáticos do evento → [{x0,y0,z0,x1,y1,z1,larg,fase}]; topo na superfície, base inclinada na direção do "sol" (fixa por evento), nunca mais fundo que o chão (−0,4); feixe < 3 u é descartado
function raiosDeLuzEventoOC(ev, L, n){
  const out = [], ys = NIVEL_OCEANO - 0.15, sol = _ocEvaH(ev, L, 0, 50) * Math.PI * 2, sx = Math.cos(sol), sz = Math.sin(sol);
  for(let i = 0; i < n; i++){
    const a = _ocEvaH(ev, L, i + 1, 51) * Math.PI * 2, r = Math.sqrt(_ocEvaH(ev, L, i + 1, 52)) * ev.raio * 0.85, x0 = ev.x + Math.cos(a) * r, z0 = ev.z + Math.sin(a) * r;
    let len = OC_EVA_RAIO_COMP[0] + (OC_EVA_RAIO_COMP[1] - OC_EVA_RAIO_COMP[0]) * _ocEvaH(ev, L, i + 1, 53);
    const f0 = profundidadeNoPontoOC(L, x0, z0); len = Math.min(len, f0 - 0.4);
    for(let it = 0; it < 4 && len >= OC_EVA_RAIO_MIN; it++){ const f1 = profundidadeNoPontoOC(L, x0 + sx * len * OC_EVA_RAIO_INCL, z0 + sz * len * OC_EVA_RAIO_INCL); if(len <= f1 - 0.4) break; len = Math.min(len, f1 - 0.4); }   // reencurta até a base (que anda com `len`) ficar acima do chão
    if(!(len >= OC_EVA_RAIO_MIN) || len > profundidadeNoPontoOC(L, x0 + sx * len * OC_EVA_RAIO_INCL, z0 + sz * len * OC_EVA_RAIO_INCL) - 0.4) continue;
    out.push({ x0: x0, y0: ys, z0: z0, x1: x0 + sx * len * OC_EVA_RAIO_INCL, y1: ys - len, z1: z0 + sz * len * OC_EVA_RAIO_INCL, larg: 0.35 + 0.35 * _ocEvaH(ev, L, i + 1, 54), fase: _ocEvaH(ev, L, i + 1, 55) * Math.PI * 2 });
  }
  return out;
}
// PURA: pontos estáticos do brilho → [{x,y,z,fase,vel,amp}]; dentro do raio do evento, y entre −(fundo−0,6) e −1,2, em torno da profundidade do evento (±6)
function brilhoPontosEventoOC(ev, L, n){
  const out = [];
  for(let i = 0; i < n; i++){
    const a = _ocEvaH(ev, L, i, 61) * Math.PI * 2, r = ev.raio * (0.15 + 0.85 * Math.sqrt(_ocEvaH(ev, L, i, 62))), x = ev.x + Math.cos(a) * r, z = ev.z + Math.sin(a) * r;
    const yMin = -(profundidadeNoPontoOC(L, x, z) - 0.6), yMax = -1.2; if(!(yMin < yMax)) continue;
    const y = Math.max(yMin, Math.min(yMax, ev.y + (_ocEvaH(ev, L, i, 63) * 2 - 1) * 6));
    out.push({ x: x, y: y, z: z, fase: _ocEvaH(ev, L, i, 64) * Math.PI * 2, vel: 0.6 + 1.2 * _ocEvaH(ev, L, i, 65), amp: 0.2 + 0.4 * _ocEvaH(ev, L, i, 66) });
  }
  return out;
}
// PURA: coluna de bolhas → { bottom, top, bolhas:[{x,z,ciclo,fase}] }; base = chão sob o centro (ou 12 u abaixo da profundidade do evento, o que for mais raso), topo = +24 u ou a superfície; altura < 3 → sem bolhas
function bolhasColunaEventoOC(ev, L, n){
  const bottom = Math.max(-(profundidadeNoPontoOC(L, ev.x, ev.z) - 0.2), ev.y - OC_EVA_BOLHA_ABAIXO), top = Math.min(NIVEL_OCEANO - 0.3, bottom + OC_EVA_BOLHA_ALTURA), bolhas = [];
  if(!(top - bottom >= 3)) return { bottom: bottom, top: top, bolhas: bolhas };
  for(let i = 0; i < n; i++){
    const a = _ocEvaH(ev, L, i, 71) * Math.PI * 2, r = Math.sqrt(_ocEvaH(ev, L, i, 72)) * ev.raio * 0.45;
    bolhas.push({ x: ev.x + Math.cos(a) * r, z: ev.z + Math.sin(a) * r, ciclo: OC_EVA_BOLHA_CICLO[0] + (OC_EVA_BOLHA_CICLO[1] - OC_EVA_BOLHA_CICLO[0]) * _ocEvaH(ev, L, i, 73), fase: _ocEvaH(ev, L, i, 74) });
  }
  return { bottom: bottom, top: top, bolhas: bolhas };
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function validarMinibossOC(p, L){   // → { ok, erros:[] }
  const er = []; if(!p || !p.arena || !L || !L.entrada) return { ok: false, erros: ['plano_vazio'] };
  const a = p.arena, c = p.cfg;
  if(!dentroDoMundoOC(a.x, a.z, c.raio)) er.push('arena_fora');
  if(Math.hypot(a.x - L.entrada.x, a.z - L.entrada.z) < OC_MB_DIST_ENTRADA) er.push('arena_perto_da_entrada');
  if(!(a.fundo >= c.profMin)) er.push('arena_rasa');
  L.estruturas.forEach(function(s){ if(Math.hypot(s.x - a.x, s.z - a.z) < s.raio + c.raio * 0.6) er.push('arena_sobre_estrutura:' + s.id); });
  if(!(c.hp > 0) || !(c.vel < 4) || !(c.tel[0] > 0)) er.push('cfg_injusta');
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
function _ocSvDesc(d){   // PURA: normaliza o campo `desc` de uma célula (qualquer lixo → vazio válido)
  d = (d && typeof d === 'object') ? d : {};
  return { esp: _ocSvLista(d.esp, function(v){ return !!OC_ESPECIES[v]; }, OC_DESC_MAX_ESP), est: _ocSvLista(d.est, function(v){ return /^[a-z_]+$/.test(v); }, OC_DESC_MAX_EST),
    reg: _ocSvLista(d.reg, function(v){ return !!OC_REGIOES[v]; }, OC_DESC_MAX_REG), prof: _ocSvInt(d.prof, 140) };
}
function detectarDescobertasOC(L, listas, p){   // PURA → { especies:[ids], estruturas:[tipos], regioes:[ids], prof } do que está ao alcance de `p`={x,y,z}
  const out = { especies: [], estruturas: [], regioes: [], prof: 0 }; if(!L || !p || !isFinite(p.x) || !isFinite(p.y) || !isFinite(p.z)) return out;
  const R2 = OC_DESC_RAIO_FAUNA * OC_DESC_RAIO_FAUNA;
  (listas || []).forEach(function(lst){ (lst || []).forEach(function(e){
    if(!e || !OC_ESPECIES[e.especie] || out.especies.indexOf(e.especie) >= 0) return;
    const dx = e.x - p.x, dy = e.y - p.y, dz = e.z - p.z; if(dx * dx + dy * dy + dz * dz <= R2) out.especies.push(e.especie);
  }); });
  (L.estruturas || []).forEach(function(e){ const r = (+e.raio || 0) + OC_DESC_RAIO_ESTR_EXTRA, dx = e.x - p.x, dz = e.z - p.z; if(typeof e.tipo === 'string' && out.estruturas.indexOf(e.tipo) < 0 && dx * dx + dz * dz <= r * r) out.estruturas.push(e.tipo); });
  const rg = regiaoNoPontoOC(L, p.x, p.z); if(rg && OC_REGIOES[rg]) out.regioes.push(rg);
  out.prof = Math.max(0, Math.min(140, Math.round(-p.y))); return out;
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function validarFrutasMarinhasOC(L, lista){   // PURA → { ok, erros[] }
  const er = []; if(!Array.isArray(lista) || !lista.length) return { ok: false, erros: ['sem_frutas'] };
  lista.forEach(function(f, i){
    if(!PM_CFG.formas[f.forma]) er.push(f.id + ':forma_invalida'); if(!dentroDoMundoOC(f.x, f.z, 4)) er.push(f.id + ':fora'); if(!(f.y < 0)) er.push(f.id + ':fora_da_agua');
    if(Math.hypot(f.x - L.entrada.x, f.z - L.entrada.z) < PM2_CFG.distEntradaMin - 0.5) er.push(f.id + ':na_entrada');
    for(let j = i + 1; j < lista.length; j++) if(Math.hypot(f.x - lista[j].x, f.z - lista[j].z) < PM2_CFG.separacao - 0.5) er.push(f.id + ',' + lista[j].id + ':juntas');
  });
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function _pm3AtualizarHud(E, dt){
  PM3.flash = Math.max(0, PM3.flash - dt); const h = pm3TextoHud(E, PM3.flash);
  if(!h){ if(PM3.hud && PM3.hud.style.display !== 'none') PM3.hud.style.display = 'none'; PM3.hudTxt = ''; return; }
  const el = _pm3Hud(); if(PM3.hudTxt !== h.texto){ el.textContent = h.texto; PM3.hudTxt = h.texto; }
  el.style.background = h.alerta ? 'rgba(210,100,10,.92)' : 'rgba(0,30,55,.82)'; el.style.transform = 'translateX(-50%) scale(' + (h.alerta ? (1 + 0.06 * Math.sin(PM3.t * 10)) : 1).toFixed(3) + ')'; if(el.style.display === 'none') el.style.display = 'block';
}
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
function validarConteudoPM4(L, itens){   // PURA → { ok, erros[] }
  const er = []; if(!Array.isArray(itens)) return { ok: false, erros: ['sem_lista'] };
  itens.forEach(function(it, i){
    if(!PM4_CFG.tipos[it.tipo]) er.push(it.id + ':tipo_invalido'); if(!dentroDoMundoOC(it.x, it.z, 6)) er.push(it.id + ':fora'); if(!(it.y < 0)) er.push(it.id + ':fora_da_agua');
    if(Math.hypot(it.x - L.entrada.x, it.z - L.entrada.z) < PM4_CFG.entradaMin - 0.5) er.push(it.id + ':na_entrada');
    for(let j = i + 1; j < itens.length; j++) if(Math.hypot(it.x - itens[j].x, it.z - itens[j].z) < PM4_CFG.separacao - 0.5) er.push(it.id + ',' + itens[j].id + ':juntos');
  });
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function validarArcosPM5(L, arcos){   // PURA → { ok, erros[] }
  const er = [], A = PM5_CFG.arco; if(!Array.isArray(arcos)) return { ok: false, erros: ['sem_lista'] };
  arcos.forEach(function(a, i){
    if(!dentroDoMundoOC(a.x, a.z, 6) || !dentroDoMundoOC(a.fim.x, a.fim.z, 6)) er.push(a.id + ':fora');
    if(Math.hypot(a.x - L.entrada.x, a.z - L.entrada.z) < A.entradaMin - 0.5) er.push(a.id + ':na_entrada');
    if(!(a.fim.y < 0)) er.push(a.id + ':bau_fora_da_agua'); if(!(profundidadeNoPontoOC(L, a.x, a.z) >= A.profMin - 0.01)) er.push(a.id + ':marcador_raso');
    for(let j = i + 1; j < arcos.length; j++) if(Math.hypot(a.x - arcos[j].x, a.z - arcos[j].z) < A.separacao - 0.5) er.push(a.id + ',' + arcos[j].id + ':juntos');
  });
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function atualizarAnimalPM5(E, dt){   // roda DEPOIS de PM3/PM4 (o animal e reposicionado todo quadro): so soma rotacao/escala
  const a = PM3.animal; if(!a || E.fase !== 'ativo' || !a.visible) return;
  if(E.forma === 'tubarao'){ PM5V.inv += ((PM5S.t > 0 ? 1 : 0) - PM5V.inv) * Math.min(1, dt * 12); a.scale.z *= 1 + 0.15 * PM5V.inv; a.rotation.z += Math.sin(PM5V.t * 30) * 0.12 * PM5V.inv; }
  else if(E.forma === 'golfinho' && PM5J.ativo && PM5J.T > 0){ const v = pm5DOffsetSalto(PM5J.p, PM5J.H, PM5J.T); a.rotation.x += -Math.max(-0.9, Math.min(0.9, v * 0.12)); a.rotation.z += Math.sin(PM5J.p * 6.2832) * 0.4; }
}
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
function validarConteudoPM6(L, itens){   // PURA → { ok, erros[] }
  const er = [], PS = PM6_CFG.passagem; if(!Array.isArray(itens)) return { ok: false, erros: ['sem_lista'] };
  itens.forEach(function(it, i){
    if(!PM6_CFG.tipos[it.tipo]) er.push(it.id + ':tipo_invalido'); if(!dentroDoMundoOC(it.x, it.z, 6)) er.push(it.id + ':fora'); if(!(it.y < -(PS.profMin - 0.01))) er.push(it.id + ':raso');
    if(Math.hypot(it.x - L.entrada.x, it.z - L.entrada.z) < PS.entradaMin - 0.5) er.push(it.id + ':na_entrada');
    for(let j = i + 1; j < itens.length; j++) if(Math.hypot(it.x - itens[j].x, it.z - itens[j].z) < PS.separacao - 0.5) er.push(it.id + ',' + itens[j].id + ':juntos');
  });
  return { ok: er.length === 0, erros: er };
}
function vagasTesouroPM6(itens){ return (itens || []).map(function(i){ return { id: 'tp_' + i.id, chave: i.premio.chave, motivo: 'pm6_' + i.tipo, x: i.x, y: +(i.y + PM6_CFG.passagem.alturaPremio).toFixed(1), z: i.z, premium: true, bloqueado: true }; }); }
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function validarConteudoPM7(L, itens){   // PURA → { ok, erros[] }
  const er = []; if(!Array.isArray(itens)) return { ok: false, erros: ['sem_lista'] };
  itens.forEach(function(it, i){
    if(!PM7_CFG.tipos[it.tipo]) er.push(it.id + ':tipo_invalido'); if(!dentroDoMundoOC(it.x0, it.z0, 6)) er.push(it.id + ':fora'); if(!(it.y0 < 0)) er.push(it.id + ':fora_da_agua');
    if(Math.hypot(it.x0 - L.entrada.x, it.z0 - L.entrada.z) < PM7_CFG.entradaMin - 0.5) er.push(it.id + ':na_entrada');
    for(let j = i + 1; j < itens.length; j++) if(Math.hypot(it.x0 - itens[j].x0, it.z0 - itens[j].z0) < PM7_CFG.separacao - 0.5) er.push(it.id + ',' + itens[j].id + ':juntos');
  });
  return { ok: er.length === 0, erros: er };
}
function vagasTesouroPM7(itens){ return (itens || []).map(function(i){ return { id: 'tp_' + i.id, chave: i.premio.chave, motivo: 'pm7_' + i.tipo, x: i.x0, y: +(i.y0 + PM7_CFG.alturaPremio).toFixed(1), z: i.z0, premium: true, bloqueado: true }; }); }
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
function validarConteudoPM8(L, itens){   // PURA → { ok, erros[] }
  const er = []; if(!Array.isArray(itens)) return { ok: false, erros: ['sem_lista'] };
  itens.forEach(function(it, i){
    if(!PM8_CFG.tipos[it.tipo]) er.push(it.id + ':tipo_invalido'); if(!dentroDoMundoOC(it.x0, it.z0, 6)) er.push(it.id + ':fora'); if(!(it.y0 < 0)) er.push(it.id + ':fora_da_agua');
    if(Math.hypot(it.x0 - L.entrada.x, it.z0 - L.entrada.z) < PM8_CFG.entradaMin - 0.5) er.push(it.id + ':na_entrada');
    for(let j = i + 1; j < itens.length; j++) if(Math.hypot(it.x0 - itens[j].x0, it.z0 - itens[j].z0) < PM8_CFG.separacao - 0.5) er.push(it.id + ',' + itens[j].id + ':juntos');
  });
  return { ok: er.length === 0, erros: er };
}
function vagasTesouroPM8(itens){ return (itens || []).map(function(i){ return { id: 'tp_' + i.id, chave: i.premio.chave, motivo: 'pm8_' + i.tipo, x: i.x0, y: +(i.y0 + PM8_CFG.alturaPremio).toFixed(1), z: i.z0, premium: true, bloqueado: true }; }); }
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function validarConteudoPM9(L, itens){   // PURA → { ok, erros[] }
  const er = []; if(!Array.isArray(itens)) return { ok: false, erros: ['sem_lista'] };
  itens.forEach(function(it, i){
    if(!PM9_CFG.tipos[it.tipo]) er.push(it.id + ':tipo_invalido'); if(!dentroDoMundoOC(it.x0, it.z0, 6)) er.push(it.id + ':fora'); if(!(it.y0 < 0)) er.push(it.id + ':fora_da_agua');
    if(Math.hypot(it.x0 - L.entrada.x, it.z0 - L.entrada.z) < PM9_CFG.entradaMin - 0.5) er.push(it.id + ':na_entrada');
    for(let j = i + 1; j < itens.length; j++) if(Math.hypot(it.x0 - itens[j].x0, it.z0 - itens[j].z0) < PM9_CFG.separacao - 0.5) er.push(it.id + ',' + itens[j].id + ':juntos');
  });
  return { ok: er.length === 0, erros: er };
}
function vagasTesouroPM9(itens){ return (itens || []).map(function(i){ return { id: 'tp_' + i.id, chave: i.premio.chave, motivo: 'pm9_' + i.tipo, x: i.x0, y: +(i.y0 + PM9_CFG.alturaPremio).toFixed(1), z: i.z0, premium: true, bloqueado: true }; }); }
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function validarConteudoPM10c(L, c){   // PURA → { ok, erros[] }
  const er = []; if(!c) return { ok: false, erros: ['sem_conteudo'] };
  [c.alavanca, c.cofre].concat(c.pilares).forEach(function(p, i){ if(!dentroDoMundoOC(p.x, p.z, 6)) er.push(i + ':fora'); if(!(p.y < 0)) er.push(i + ':fora_da_agua'); if(Math.hypot(p.x - L.entrada.x, p.z - L.entrada.z) < PM10C_CFG.entradaMin - 0.5) er.push(i + ':na_entrada'); });
  if(c.pilares.length !== PM10C_CFG.anel.n) er.push('anel_incompleto'); if(Math.hypot(c.alavanca.x - c.cofre.x, c.alavanca.z - c.cofre.z) < PM10C_CFG.distAlavancaCofre - 0.5) er.push('alavanca_perto_do_cofre');
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
function _ocTbFaixaProf(especie, fundo){   // faixa de profundidade (u abaixo do mar) válida: zonas da espécie ∩ acima do chão
  const S = OC_ESPECIES[especie]; let zmin = Infinity, zmax = 0;
  S.zonas.forEach(function(id){ const z = _ocZonaPorId(id); if(z.min < zmin) zmin = z.min; if(z.max > zmax) zmax = z.max; });
  const pmax = Math.max(2.5, Math.min(zmax, fundo - 1.5)), pmin = Math.min(pmax, Math.max(2, zmin));
  return { pmin: pmin, pmax: pmax, noZona: (fundo - 1.5) >= Math.max(2, zmin) };
}
function _ocTbPisoAdiante(t, ctx){ return Math.min(ctx.fundoEm(t.x, t.z), ctx.fundoEm(t.x + Math.sin(t.yaw) * 4, t.z + Math.cos(t.yaw) * 4)); }   // fundo mais raso entre aqui e 4 u à frente
function _ocTbNovoAlvo(t, ctx){
  const c = OC_TUBARAO_CFG[t.especie], raio = c.territorio > 0 ? c.territorio * 0.8 : c.rota, h = OC_MUNDO_TAM / 2 - OC_TUBARAO_MARGEM_MUNDO - 4;
  t.nWp++; let melhor = null;
  for(let k = 0; k < 6; k++){   // prefere um ponto onde o fundo comporta a zona da espécie (determinístico: contador, não Math.random)
    const a = _ocHash2(t.seed, t.nWp * 8 + k, 1) * Math.PI * 2, d = (0.3 + 0.7 * _ocHash2(t.seed, t.nWp * 8 + k, 2)) * raio;
    const x = _ocTbClamp(t.homeX + Math.cos(a) * d, -h, h), z = _ocTbClamp(t.homeZ + Math.sin(a) * d, -h, h), f = _ocTbFaixaProf(t.especie, ctx.fundoEm(x, z));
    const y = -(f.pmin + _ocHash2(t.seed, t.nWp * 8 + k, 3) * (f.pmax - f.pmin));
    melhor = { x: x, z: z, y: y }; if(f.noZona) break;
  }
  t.alvo = melhor;
}
function _ocTbMover(t, c, dt, alvo, vel, giro, ctx){
  const dx = alvo.x - t.x, dz = alvo.z - t.z, dy = alvo.y - t.y;
  if(Math.hypot(dx, dz) > 0.05){ let df = Math.atan2(dx, dz) - t.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); t.yaw += _ocTbClamp(df, -giro * dt, giro * dt); }
  t.vel += (vel - t.vel) * Math.min(1, 3 * dt);
  const h = OC_MUNDO_TAM / 2 - OC_TUBARAO_MARGEM_MUNDO;
  t.x = _ocTbClamp(t.x + Math.sin(t.yaw) * t.vel * dt, -h, h); t.z = _ocTbClamp(t.z + Math.cos(t.yaw) * t.vel * dt, -h, h);
  const yAdiante = -(_ocTbPisoAdiante(t, ctx) - 2.5);   // olha 4 u à frente: sobe antes do paredão do relevo em vez de ser empurrado de uma vez
  t.y += _ocTbClamp(Math.max(alvo.y, yAdiante) - t.y, -1.5, 3) * dt;
  t.y = _ocTbClamp(t.y, -(ctx.fundoEm(t.x, t.z) - 1.2), -1.5);   // nunca atravessa o chão nem sai da água
}
function _ocTbPontoDeFuga(t, j, ctx){   // ponto ~30 u afastado do jogador (ou o ninho, sem jogador)
  const h = OC_MUNDO_TAM / 2 - OC_TUBARAO_MARGEM_MUNDO - 4;
  if(!j) return { x: t.homeX, z: t.homeZ, y: t.y };
  let dx = t.x - j.x, dz = t.z - j.z; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n;
  const x = _ocTbClamp(t.x + dx * 30, -h, h), z = _ocTbClamp(t.z + dz * 30, -h, h), f = _ocTbFaixaProf(t.especie, ctx.fundoEm(x, z));
  return { x: x, z: z, y: -_ocTbClamp(-t.y, f.pmin, f.pmax) };
}
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
function validarTubaroesOC(lista, L){   // → { ok, erros:[] }
  const er = [], ids = {}; if(!Array.isArray(lista)) return { ok: false, erros: ['lista'] };
  if(lista.length > OC_MAX_TUBAROES) er.push('limite_excedido');
  lista.forEach(function(t){
    if(!t || !OC_TUBARAO_CFG[t.especie]) { er.push('especie'); return; }
    if(ids[t.id]) er.push('id_duplicado:' + t.id); ids[t.id] = 1;
    if(!dentroDoMundoOC(t.x, t.z, OC_TUBARAO_MARGEM_MUNDO)) er.push('fora_do_mundo:' + t.id);
    if(!(t.y <= -1.5) || t.y < -(profundidadeNoPontoOC(L, t.x, t.z) - 1.2) - 1e-6) er.push('altura_invalida:' + t.id);
    if(L.entrada && Math.hypot(t.x - L.entrada.x, t.z - L.entrada.z) < OC_TUBARAO_DIST_ENTRADA) er.push('perto_da_entrada:' + t.id);
    if(!isFinite(t.x + t.y + t.z + t.yaw)) er.push('nan:' + t.id);
  });
  return { ok: er.length === 0, erros: er };
}
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function validarCardumesOC(lista, L){   // → { ok, erros:[] }
  const er = [], ids = {}; if(!Array.isArray(lista)) return { ok: false, erros: ['lista'] }; let total = 0;
  if(lista.length > OC_MAX_CARDUMES) er.push('limite_cardumes');
  lista.forEach(function(c){
    if(!c || !OC_CARDUME_CFG[c.especie]){ er.push('especie'); return; }
    if(ids[c.id]) er.push('id_duplicado:' + c.id); ids[c.id] = 1; total += c.n;
    if(!dentroDoMundoOC(c.x, c.z, OC_CARDUME_MARGEM)) er.push('fora_do_mundo:' + c.id);
    if(!(c.y <= -2) || c.y < -(profundidadeNoPontoOC(L, c.x, c.z) - 1.5) - 1e-6) er.push('altura_invalida:' + c.id);
    if(!isFinite(c.x + c.y + c.z + c.yaw) || !(c.n >= 1)) er.push('nan:' + c.id);
  });
  if(total > OC_MAX_MEMBROS_TOTAL) er.push('limite_membros');
  return { ok: er.length === 0, erros: er };
}
// ===== fim [OC6a] =====
// Sem THREE/DOM/save/áudio/Math.random. 1 estado por criatura (custo O(1)); ctx = { jogador:{x,y,z,vivo?,rapido?}|null, predadores:[{x,y,z}], fundoEm(x,z) }.
// Amigáveis (tartaruga, arraia, cavalo-marinho, peixe-cristal): CURIOSAS — chegam perto do mergulhador, orbitam e se desinteressam (tempo + recarga; nunca "grudam").
// Neutras (polvo, caranguejo, criatura-coral, água-viva): não atacam; polvo/caranguejo se ESCONDEM, a criatura-coral se RECOLHE, a água-viva só deriva (evento 'contato' leve p/ a OC7b ligar ao efeito).
// Predador (tubarões da OC7a) assusta TODAS (amigáveis fogem, bentônicas se escondem). Números = ASSUMIDOS (calibrar no teste real). Gigante/hostis/miniboss ficam p/ OC7b/OC9.
// modo: cruzeiro (nada livre na faixa de profundidade) · rasante (nada rente ao chão) · bentonico (anda no chão, evita encosta íngreme) · ancorado (preso a um ponto, raio curto) · deriva (flutua devagar na coluna d'água)
function _ocCrFaixaZona(id){ const S = OC_ESPECIES[id]; let zmin = Infinity, zmax = 0; S.zonas.forEach(function(z){ const q = _ocZonaPorId(z); if(q.min < zmin) zmin = q.min; if(q.max > zmax) zmax = q.max; }); return { zmin: zmin, zmax: zmax }; }
function _ocCrChao(k){ return k.modo === 'bentonico' || k.modo === 'ancorado'; }//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function resumoEcossistemaOC(lista, L){   // → { total, porEspecie:{}, porRegiao:{}, porZona:{} } (diagnóstico/calibração)
  const r = { total: 0, porEspecie: {}, porRegiao: {}, porZona: {} }; (lista || []).forEach(function(c){
    r.total++; r.porEspecie[c.especie] = (r.porEspecie[c.especie] || 0) + 1;
    const rg = L ? regiaoNoPontoOC(L, c.x, c.z) : null; if(rg) r.porRegiao[rg] = (r.porRegiao[rg] || 0) + 1;
    const z = zonaDeProfundidadeOC(-c.y); r.porZona[z] = (r.porZona[z] || 0) + 1;
  }); return r;
}
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
const CS_CHUVA_INT_MIN = 0.55, CS_CHUVA_DUR_MIN = 45, CS_CHUVA_PROB_BASE = 0.03;
const CS_FATOR_SOLO_ESCOA = { argila: 1, terra: 0.7, rocha: 0.4, areia: 0.3, neve: 0.1 };
// sinais = saída de `coletarSinaisGeologicosCS`; chuva = { intensidade 0..1, duracao (s) }. Retorna { elegivel, prob, motivo?, fatores }.
function avaliarEventoCavernaChuvaCS(sinais, chuva){
  const nivelOceano = (typeof NIVEL_OCEANO === 'number') ? NIVEL_OCEANO : 0.06, ch = chuva || {}, inten = ch.intensidade || 0, dur = ch.duracao || 0;
  if(!sinais || sinais.naAgua || !(sinais.altitude > nivelOceano + 0.3)) return { elegivel: false, prob: 0, motivo: 'sem_terra_seca' };
  if(inten < CS_CHUVA_INT_MIN) return { elegivel: false, prob: 0, motivo: 'chuva_fraca' };
  if(dur < CS_CHUVA_DUR_MIN) return { elegivel: false, prob: 0, motivo: 'chuva_curta' };
  const geo = calcularProbabilidadeGeologicaCS(sinais);
  const fInt = _csClamp01((inten - CS_CHUVA_INT_MIN) / (1 - CS_CHUVA_INT_MIN)), fDur = _csClamp01((dur - CS_CHUVA_DUR_MIN) / 180);
  const fEscoa = _csClamp01(1 - Math.abs((sinais.inclinacao || 0) - 0.25) / 0.3);          // água escoa com inclinação moderada
  const fSolo = (CS_FATOR_SOLO_ESCOA[sinais.solo] !== undefined) ? CS_FATOR_SOLO_ESCOA[sinais.solo] : 0.5;
  const fDepr = _csClamp01((sinais.depressao || 0) / 2.5), fCav = _csClamp01(geo.cavidadeCond), fAgua = _csClamp01(sinais.aguaProxima || 0), fMont = _csClamp01(sinais.montanha || 0);
  const prob = _csClamp01(CS_CHUVA_PROB_BASE * (0.25 + 0.75 * fInt) * (0.25 + 0.75 * fDur) * (0.3 + 0.7 * fEscoa) * fSolo * (0.4 + 0.6 * fDepr) * (0.3 + 0.7 * fCav) * (0.6 + 0.4 * fAgua) * (0.8 + 0.2 * fMont));
  return { elegivel: prob > 0, prob: prob, fatores: { fInt: fInt, fDur: fDur, fEscoa: fEscoa, fSolo: fSolo, fDepr: fDepr, fCav: fCav, fAgua: fAgua, fMont: fMont } };
}
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function faseEventoChuvaCS(ag, ev){
  const prog = _csClamp01((ag.duracao - ev.inicio) / CS_CHUVA_EVENTO_DURACAO);
  const f = faseCorrentezaChuvaCS(prog, ag.intensidadeMax);
  f.progresso = prog; return f;
}
// v_corrente (x,z) somada de todos os eventos ativos no ponto pos; v_final = v_jogador + isto. Some fora do raio (vetor zero).
function correnteSuperficieTotalCS(ag, pos){
  let x = 0, z = 0, mag = 0, fase = null;
  if(!ag || !ag.ativa || !pos) return { x: 0, z: 0, mag: 0, fase: null };
  for(const ev of ag.eventos){
    const f = faseEventoChuvaCS(ag, ev), v = velocidadeCorrentezaSuperficieCS(pos, ev, CS_CHUVA_RAIO_CORRENTE, f);
    x += v.x; z += v.z; if(v.mag > mag){ mag = v.mag; fase = f; }
  }
  return { x: x, z: z, mag: mag, fase: fase };
}
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
const geoPuffNuvemCastelo = new THREE.SphereGeometry(1, 12, 10);
function criarNuvemImensaEscura(){
  const grupo = new THREE.Group();
  const numPuffs = 48;
  for(let i=0; i<numPuffs; i++){
    const ang = Math.random()*Math.PI*2;
    const dist = Math.sqrt(Math.random()) * RAIO_NUVEM_CASTELO * 1.2;
    const puff = new THREE.Mesh(geoPuffNuvemCastelo, matNuvemCastelo);
    const escalaPuff = (7 + Math.random()*9) * ESCALA_CASTELO;
    puff.scale.set(escalaPuff, escalaPuff*0.5, escalaPuff);
    puff.position.set(Math.cos(ang)*dist, (Math.random()-0.5)*1.5, Math.sin(ang)*dist);
    puff.receiveShadow = true;
    grupo.add(puff);
  }
  return grupo;
}
const nuvemImensaCastelo = criarNuvemImensaEscura();
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function hubChefeGeometriasGVentos(){ const o = {}; HUB_GVENTOS_POSES.forEach(function(p){ o[p] = hubChefeMontarMalha(hubChefePecasGVentos(p)); }); return o; }   // PURA: 6 geometrias (uma por pose)
function hubChefeCriarMalhaGVentos(esc){   // THREE (só quando alguém chamar — HR7f-3): Group com 1 Mesh por pose (só a ativa visível). → { grupo, malhas:{pose:Mesh}, pose, tris, esc } | null
  const geos = hubChefeGeometriasGVentos(); if(!geos.normal) return null;
  const G = { grupo: new THREE.Group(), malhas: {}, pose: 'dormindo', tris: 0, esc: esc > 0 ? esc : 1 }; G.grupo.name = 'guardiaoDosVentos';
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
  HUB_GVENTOS_POSES.forEach(function(p){
    const mal = geos[p], g = new THREE.BufferGeometry(); G.tris = Math.max(G.tris, mal.tris);
    g.setAttribute('position', new THREE.BufferAttribute(mal.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(mal.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(mal.cor, 3));
    const me = new THREE.Mesh(g, mat); me.frustumCulled = false; me.visible = (p === 'dormindo'); G.malhas[p] = me; G.grupo.add(me);
  });
  G.grupo.scale.set(G.esc, G.esc, G.esc); return G;
}
function hubChefeAplicarPoseGVentos(G, m){   // posição, rumo e pose visível a partir do núcleo da HR7d. Barato: sem alocação.
  if(!G || !m) return; const p = hubChefePoseVisual(m.estado, m.fase);
  if(p !== G.pose){ if(G.malhas[G.pose]) G.malhas[G.pose].visible = false; if(G.malhas[p]) G.malhas[p].visible = true; G.pose = p; }
  G.grupo.position.set(m.x, m.y, m.z); G.grupo.rotation.y = m.yaw;
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function hubChefeGeometriasGRaizes(){ const o = {}; HUB_GRAIZES_POSES.forEach(function(p){ o[p] = hubChefeMontarMalha(hubChefePecasGRaizes(p)); }); return o; }   // PURA: 6 geometrias (uma por pose)
function hubChefeCriarMalhaGRaizes(esc){   // THREE (só quando alguém chamar — HR7g-3): Group com 1 Mesh por pose (só a ativa visível). → { grupo, malhas:{pose:Mesh}, pose, tris, esc } | null
  const geos = hubChefeGeometriasGRaizes(); if(!geos.normal) return null;
  const G = { grupo: new THREE.Group(), malhas: {}, pose: 'dormindo', tris: 0, esc: esc > 0 ? esc : 1 }; G.grupo.name = 'guardiaoDasRaizes';
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
  HUB_GRAIZES_POSES.forEach(function(p){
    const mal = geos[p], g = new THREE.BufferGeometry(); G.tris = Math.max(G.tris, mal.tris);
    g.setAttribute('position', new THREE.BufferAttribute(mal.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(mal.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(mal.cor, 3));
    const me = new THREE.Mesh(g, mat); me.frustumCulled = false; me.visible = (p === 'dormindo'); G.malhas[p] = me; G.grupo.add(me);
  });
  G.grupo.scale.set(G.esc, G.esc, G.esc); return G;
}
function hubChefeAplicarPoseGRaizes(G, m){   // posição, rumo e pose visível a partir do núcleo da HR7d. Barato: sem alocação.
  if(!G || !m) return; const p = hubChefePoseVisual(m.estado, m.fase);
  if(p !== G.pose){ if(G.malhas[G.pose]) G.malhas[G.pose].visible = false; if(G.malhas[p]) G.malhas[p].visible = true; G.pose = p; }
  G.grupo.position.set(m.x, m.y, m.z); G.grupo.rotation.y = m.yaw;
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
function hubTriboCoracaoCriar(){   // 💙 sobre o Ancião: 4 corações (azuis = nível); cosmético, falha sem consequência
  const S = HUB_TRIBO_CONF_EST, E = HUB_TRIBO_EST; if(S.coracao || S.coracaoFalhou) return;
  try{
    const an = E.moradores.find(function(m){ return m.id === 'anciao'; }); if(!an || !an.npc || !an.npc.raiz){ return; }
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const tex = new THREE.CanvasTexture(cv), mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }), sp = new THREE.Sprite(mat);
    sp.scale.set(1.5, 0.375, 1); sp.position.set(0, HUB_TRIBO_CONF_CFG.alturaCoracao, 0); sp.renderOrder = 998; an.npc.raiz.add(sp); S.coracao = { sprite: sp, canvas: cv, tex: tex }; S.coracaoNivel = 0;
  }catch(e){ S.coracaoFalhou = true; }
}
function hubTriboCoracaoDesenhar(nivel){
  const S = HUB_TRIBO_CONF_EST, K = S.coracao; if(!K || S.coracaoNivel === nivel) return; S.coracaoNivel = nivel;
  try{ const g = K.canvas.getContext('2d'); g.clearRect(0, 0, 256, 64); g.font = '44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for(let i = 0; i < 4; i++) g.fillText(i < nivel ? '💙' : '🤍', 32 + i * 64, 34); K.tex.needsUpdate = true; }catch(e){}
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function hubSerpAtualizar3(t){   // THREE: recalcula o tubo e a cabeça conforme os valores suaves dos estados
  const E = HUB_SERP_EST, K = HUB_SERP_CFG, S = HUB_SERP3_EST, V = S.v, P = S.partes; if(!E.grupo || !P) return; const t0 = (typeof performance === 'object' && performance.now) ? performance.now() : 0;
  const c = hubSerpCurva(hubSerpPontos3(t, V, S.golpe, S.recuo, S.dir), 12), F = hubSerpQuadros(c, K.nt); hubSerpMontar3(F, c.L, E.buf, E.cores, K.nt, K.nr, V.cap, V.rai, E.warn);
  const g = E.corpo.geometry; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.color.needsUpdate = true;
  const f = F[K.nt], H = hubSerpCabeca(f, S.alvoL, .8 * Math.max(V.cur, V.ale), Math.sin(t * 10) * .07 * V.ale * (1 - S.golpe)), m = E.cabeca.matrix;
  m.makeBasis(new THREE.Vector3(H.X[0], H.X[1], H.X[2]), new THREE.Vector3(H.Y[0], H.Y[1], H.Y[2]), new THREE.Vector3(H.Z[0], H.Z[1], H.Z[2])); m.setPosition(H.pos[0], H.pos[1], H.pos[2]); E.cabeca.matrixWorldNeedsUpdate = true;
  const pisca = (Math.sin(t * .9) > .985) ? .1 : 1, ey = Math.max(.08, pisca * (1 - V.son) * (1 - V.fel * .7) * (1 - V.rai * .3)); P.olhos.scale.set(1 + V.fel * .1, ey, 1); P.mOlho.color.setRGB(1, 1 - V.rai * .45, 1 - V.rai * .5);
  const ab = Math.min(1, V.ale * .3 + S.golpe + S.recuo * .5); P.mandibula.position.set(0, -.30 - ab * .22, .22 + ab * .05); P.mandibula.rotation.x = ab * .5; P.interior.scale.set(1, .1 + ab * 1.6, 1.1);
  P.bravo.visible = V.rai > .35; P.sorriso.visible = V.rai < .4; P.sorriso.scale.setScalar(1 + V.fel * .6);
  P.aviso.visible = S.recuo > .2; if(P.aviso.visible){ P.aviso.position.set(H.pos[0], H.pos[1] + 1.1, H.pos[2]); P.aviso.rotation.y = t * 5; }
  const fa = P.faiscas, bo = P.bolhas, t4 = P.t4; fa.visible = V.fel > .5; bo.visible = V.son > .6;
  if(fa.visible){ for(let j = 0; j < 6; j++){ const a = t * 2.2 + j * 1.05; t4.position.set(H.pos[0] + Math.cos(a) * 1.1, H.pos[1] + .9 + Math.sin(a * 1.7) * .4, H.pos[2] + Math.sin(a) * 1.1); t4.scale.set(1, 1, 1); t4.rotation.set(0, t * 3, 0); t4.updateMatrix(); fa.setMatrixAt(j, t4.matrix); } fa.instanceMatrix.needsUpdate = true; }
  if(bo.visible){ for(let j = 0; j < 3; j++){ const ph = (t * .5 + j * .33) % 1; t4.position.set(H.pos[0] + .4 + j * .3, H.pos[1] + .9 + ph * 1.4, H.pos[2]); t4.scale.setScalar(1 - ph * .6); t4.rotation.set(0, 0, 0); t4.updateMatrix(); bo.setMatrixAt(j, t4.matrix); } bo.instanceMatrix.needsUpdate = true; }
  E.malhas++; E.msMalha = t0 ? (performance.now() - t0) : 0;
}
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
function hubSerpCabecaMundo(){   // posição da ponta da cabeça no mundo {x,y,z}, a partir do mesmo cálculo visual do corpo
  const E = HUB_SERP_EST, S = HUB_SERP3_EST, K = HUB_SERP_CFG, P = hubSerpPontos3(E.vt || 0, S.v, S.golpe, S.recuo, S.dir), h = P[P.length - 1], w = hubSerpMundo(E.pos.x, E.pos.z, E.pos.yaw, K.escala, h[0], h[2]); const m = P[P.length - 4], wm = hubSerpMundo(E.pos.x, E.pos.z, E.pos.yaw, K.escala, m[0], m[2]); return { x: w[0], y: E.pos.y + h[1] * K.escala, z: w[1], ax: wm[0], az: wm[1] };
}
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
function hubInBotao(on){
  const E = HUB_IN_EST; if(typeof document === 'undefined') return;
  if(!on){ if(E.botao){ try{ E.botao.remove(); }catch(e){} E.botao = null; } return; }
  if(E.botao) return; const b = document.createElement('button'); b.id = 'hub-cine-pular'; b.type = 'button'; b.textContent = HUB_IN_CFG.botao.texto; b.setAttribute('aria-label', 'Pular cinemática');
  b.style.cssText = 'position:fixed;z-index:59;right:calc(12px + env(safe-area-inset-right,0px));top:calc(1vh + env(safe-area-inset-top,0px));min-height:' + HUB_IN_CFG.botao.altura + 'px;min-width:' + HUB_IN_CFG.botao.altura + 'px;padding:0 16px;border:1px solid #fff8;border-radius:22px;background:#000a;color:#fff;font:600 15px system-ui,sans-serif;pointer-events:auto;touch-action:manipulation;display:none;';
  const pular = function(ev){ try{ if(ev && ev.stopPropagation) ev.stopPropagation(); }catch(e){} if(hubCinePular()) HUB_IN_EST.puladasBotao++; };
  b.addEventListener('pointerdown', pular); b.addEventListener('click', pular); document.body.appendChild(b); E.botao = b;
}
function hubInCine(){   // por frame, só faz algo se há cena ativa (ou botão/estado para limpar)
  const E = HUB_IN_EST, A = (typeof HUB_CINE_EST === 'object') ? HUB_CINE_EST.atual : null;
  if(!A){ if(E.prev) E.prev = null; if(E.botao) hubInBotao(false); return; }
  if(!E.prev){ E.prev = hubInSnapshot(); }
  else { const agora = hubInSnapshot(); if(hubInBorda(E.prev, agora) && hubCinePular()) E.puladasPad++; E.prev = agora; }
  hubInBotao(true); if(E.botao){ const ver = !A.pulando && A.t >= HUB_CINE_CFG.guardaPular; E.botao.style.display = ver ? 'block' : 'none'; }
}
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
function ch6SerpVisualAtordoada(t){
  const E = HUB_SERP_EST, S3 = HUB_SERP3_EST, P = S3.partes; if(!E.grupo || !P || !P.olhos || !P.faiscas) return;
  P.olhos.scale.set(1, 0.2, 1);   // olhos tontos (quase fechados)
  const pts = hubSerpPontos3(E.vt || t || 0, S3.v, 0, 0, S3.dir), h = pts[pts.length - 1], fa = P.faiscas, t4 = P.t4, tt = (E.vt || t || 0);
  fa.visible = true;
  for(let j = 0; j < 6; j++){ const a = tt * 3 + j * 1.05; t4.position.set(h[0] + Math.cos(a) * 0.9, h[1] + 0.8, h[2] + Math.sin(a) * 0.9); t4.scale.set(1, 1, 1); t4.rotation.set(0, tt * 3, 0); t4.updateMatrix(); fa.setMatrixAt(j, t4.matrix); }
  fa.instanceMatrix.needsUpdate = true;
}
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
function hubLeoIr(b, destLocal, destDentro){
  const cur = hubTdLocal(b.casa.obj, b.ent.obj.position.x, b.ent.obj.position.z);
  b.rota = hubLeoCaminho(cur, b.dentro, destLocal, destDentro); b.estado = 'mover';
}
function hubLeoIniciar(b, acao, ctx){
  const A = HUB_LEO_ACOES[acao]; if(!A) return;
  b.acao = acao; let est = A.est;
  if(acao === 'pipoca'){ const g = b.patio && b.patio.userData.partes.gal; est = g ? [g.position.x - 0.3, g.position.z - 1.2] : [1, 6.4]; }
  hubLeoIr(b, { x: est[0], z: est[1] }, A.dentro);
  if(acao === 'dormir') b.estado = 'mover';
}
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function hubCvBalao(texto){   // sprite 2–3 linhas
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const x = cv.getContext('2d'), L = hubCvQuebrar(texto, 26);
  x.fillStyle = 'rgba(8,14,20,0.85)'; if(x.roundRect){ x.beginPath(); x.roundRect(6, 6, 500, 148, 22); x.fill(); } else x.fillRect(6, 6, 500, 148);
  x.fillStyle = '#fff6d6'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const h = 40, y0 = 80 - (L.length - 1) * h / 2; L.forEach(function(l, i){ x.fillText(l, 256, y0 + i * h); });
  const tex = new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); sp.scale.set(4.2, 1.31, 1); sp.position.y = 3.6; sp.userData.tex = tex; return sp;
}
function hubCvDescartarBalao(a){ try{ if(a.balao){ if(a.balao.parent) a.balao.parent.remove(a.balao); if(a.balao.userData.tex) a.balao.userData.tex.dispose(); if(a.balao.material) a.balao.material.dispose(); } }catch(_){} a.balao = null; }
function hubCvDizer(a, texto){ try{ hubCvDescartarBalao(a); if(!a.mi) return; a.balao = hubCvBalao(texto); a.mi.add(a.balao); a.balaoT = HUB_CV.balaoSeg; }catch(_){} }
// ---------- sala: móveis, mapa, quadro de recados ----------
function hubCvMontarSala(grupo, lado){
  const V = HUB_CV_EST, m = lado / 2, mad = new THREE.MeshLambertMaterial({ color: 0x7A5230 }), clara = new THREE.MeshLambertMaterial({ color: 0xB98A55 }), escura = new THREE.MeshLambertMaterial({ color: 0x4A3322 });
  const pedra = new THREE.MeshLambertMaterial({ color: 0x8A8578 }), ouro = new THREE.MeshLambertMaterial({ color: 0xF2B84B, emissive: 0xF2B84B, emissiveIntensity: 0.25 }), azul = new THREE.MeshLambertMaterial({ color: 0x2E6FB7 });
  const verm = new THREE.MeshLambertMaterial({ color: 0x8C2F39 }), couro = new THREE.MeshLambertMaterial({ color: 0x8A4B2A }), verde = new THREE.MeshLambertMaterial({ color: 0x3E8E4A }), vela = new THREE.MeshLambertMaterial({ color: 0xFFE7A0, emissive: 0xFFC850, emissiveIntensity: 1.1 });
  const I = { grupo: grupo, lado: lado, atores: {}, notasMesh: [], fogo: null, geoNota: new THREE.PlaneGeometry(0.8, 1.0), geoPino: new THREE.SphereGeometry(0.06, 8, 6), matPino: new THREE.MeshLambertMaterial({ color: 0xC0392B }), matsNota: [], texNota: null, extras: [] };
  const col = grupo.userData.caColisores || (grupo.userData.caColisores = []);
  const box = function(w, h, d, mat, x, y, z, ry){ const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); if(ry) o.rotation.y = ry; grupo.add(o); return o; };
  const cil = function(r1, r2, h, mat, x, y, z, seg){ const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 12), mat); o.position.set(x, y, z); grupo.add(o); return o; };
  const cx = function(cxx, czz, hx, hz){ col.push({ cx: cxx, cz: czz, hx: hx, hz: hz }); };
  const cr = function(cxx, czz, r){ col.push({ cx: cxx, cz: czz, r: r }); };
  // tapetes
  box(9, 0.03, 5.6, verm, 7.5, 0.02, -2); box(8.4, 0.04, 5, new THREE.MeshLambertMaterial({ color: 0xB8893C }), 7.5, 0.025, -2); box(5.2, 0.03, 11, azul, -m + 4.3, 0.02, 0);
  // mesa de reunião (6 cadeiras)
  box(6.6, 0.16, 2.0, clara, 7.5, 1.35, -2); [[-3, -0.8], [3, -0.8], [-3, 0.8], [3, 0.8]].forEach(function(p){ box(0.28, 1.3, 0.28, mad, 7.5 + p[0], 0.65, -2 + p[1]); });
  [-1, 1].forEach(function(s){ [-2.2, 0, 2.2].forEach(function(dx){ const zc = -2 + s * 1.75, xc = 7.5 + dx; box(1.0, 0.14, 1.0, couro, xc, 0.85, zc); box(1.0, 1.1, 0.12, couro, xc, 1.45, zc + s * 0.5); [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(function(q){ box(0.1, 0.8, 0.1, mad, xc + q[0], 0.4, zc + q[1]); }); }); });
  cx(7.5, -2, 3.8, 2.7);
  [[-2, 0.3], [0.5, -0.2], [2.4, 0.2]].forEach(function(p, i){ const f = box(0.8, 0.02, 0.6, new THREE.MeshLambertMaterial({ color: 0xF3E2B0 }), 7.5 + p[0], 1.45, -2 + p[1], i * 0.5); }); cil(0.09, 0.09, 0.3, vela, 7.5, 1.6, -2, 8); cil(0.14, 0.2, 0.3, escura, 7.5 + 1.2, 1.6, -2.2, 8);
  // estantes de livros (fundo e parede direita) — livros em 1 InstancedMesh
  const estantes = [[-11.5, -m + 0.55, 0], [-7.8, -m + 0.55, 0], [7.8, -m + 0.55, 0], [11.5, -m + 0.55, 0], [m - 0.55, 6.5, -Math.PI / 2], [m - 0.55, 10.5, -Math.PI / 2]];
  const nLivros = estantes.length * 4 * 8, livros = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), nLivros), dm = new THREE.Object3D(), cores = [0xA33B3B, 0x2E6FB7, 0x3E8E4A, 0xD9A21E, 0x7B4BB5, 0x2A9D9D, 0xC9955B], rg = hubCvRng; let li = 0;
  estantes.forEach(function(e){
    const g = new THREE.Group(); g.position.set(e[0], 0, e[1]); g.rotation.y = e[2]; grupo.add(g);
    const bx = function(w, h, d, mat, x, y, z){ const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); g.add(o); };
    bx(3.2, 0.12, 0.9, mad, 0, 0.06, 0); bx(0.14, 4.2, 0.9, mad, -1.55, 2.1, 0); bx(0.14, 4.2, 0.9, mad, 1.55, 2.1, 0); bx(3.2, 4.2, 0.08, escura, 0, 2.1, -0.4); bx(3.3, 0.14, 1.0, mad, 0, 4.25, 0);
    for(let n = 0; n < 4; n++){
      const y = 0.15 + n * 1.0; bx(3.0, 0.08, 0.86, mad, 0, y + 0.85 - 0.04 + 0.04, 0);
      let x0 = -1.38; for(let k = 0; k < 8 && li < nLivros; k++){ const w = 0.12 + rg() * 0.12, h = 0.55 + rg() * 0.28; x0 += w / 2; const wp = new THREE.Vector3(x0, y + 0.06 + h / 2, 0.03).applyEuler(new THREE.Euler(0, e[2], 0)); dm.position.set(e[0] + wp.x, wp.y, e[1] + wp.z); dm.rotation.set(0, e[2], 0); dm.scale.set(w, h, 0.6); dm.updateMatrix(); livros.setMatrixAt(li, dm.matrix); livros.setColorAt(li, new THREE.Color(cores[Math.floor(rg() * cores.length)])); li++; x0 += w / 2 + 0.03; }
    }
    if(e[2] === 0) cx(e[0], e[1], 1.65, 0.55); else cx(e[0], e[1], 0.55, 1.65);
  });
  livros.count = li; livros.instanceMatrix.needsUpdate = true; if(livros.instanceColor) livros.instanceColor.needsUpdate = true; grupo.add(livros);
  // lareira + poltronas (parede direita, ao fundo)
  const fz = -10.5, fx = m - 0.9; box(1.8, 4.2, 4.2, pedra, fx, 2.1, fz); box(0.2, 2.0, 2.6, new THREE.MeshLambertMaterial({ color: 0x1a1410 }), fx - 0.88, 1.1, fz); box(2.2, 0.25, 4.6, mad, fx - 0.1, 3.6, fz);
  const fogo = new THREE.Group(); fogo.position.set(fx - 1.05, 0.15, fz); const mf = new THREE.MeshBasicMaterial({ color: 0xFF7A1A, transparent: true, opacity: 0.92, side: THREE.DoubleSide }), mf2 = new THREE.MeshBasicMaterial({ color: 0xFFD04A, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  [0, Math.PI / 2].forEach(function(r){ const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 6), mf); f.position.y = 0.7; f.rotation.y = r; fogo.add(f); const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 6), mf2); f2.position.y = 0.45; f2.rotation.y = r; fogo.add(f2); }); grupo.add(fogo); I.fogo = fogo; cx(fx, fz, 1.0, 2.3);
  [-1, 1].forEach(function(s){ const px = m - 4.6, pz = fz + s * 3.8; box(1.7, 0.5, 1.7, azul, px, 0.55, pz); box(0.35, 1.5, 1.7, azul, px + 0.75, 1.1, pz); box(1.7, 0.7, 0.3, azul, px, 1.0, pz - s * 0.7); box(1.7, 0.7, 0.3, azul, px, 1.0, pz + s * 0.7); cx(px, pz, 0.95, 0.95); });
  // mapa na parede direita
  const mapa = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.1), new THREE.MeshBasicMaterial({ map: hubCvMapaTex() })); mapa.position.set(m - 0.12, 3.6, -2); mapa.rotation.y = -Math.PI / 2; grupo.add(mapa); box(0.08, 3.4, 5.4, mad, m - 0.03, 3.6, -2);
  // mesa do escriba (canto esquerdo ao fundo)
  box(3.4, 0.14, 1.4, clara, -10.5, 1.3, -11.8); [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]].forEach(function(p){ box(0.22, 1.25, 0.22, mad, -10.5 + p[0], 0.62, -11.8 + p[1]); }); box(1.0, 0.14, 1.0, couro, -10.5, 0.85, -10.5); box(1.0, 1.0, 0.12, couro, -10.5, 1.4, -10.0); cil(0.09, 0.09, 0.3, vela, -9.6, 1.5, -11.8, 8); box(0.7, 0.02, 0.5, new THREE.MeshLambertMaterial({ color: 0xF3E2B0 }), -11.2, 1.39, -11.7); cx(-10.5, -11.8, 1.8, 0.8);
  // barris e caixotes (cantos da frente)
  [[-13.8, 13.8], [-12.4, 14.3], [-13.4, 12.4]].forEach(function(p){ cil(0.55, 0.5, 1.3, couro, p[0], 0.65, p[1], 14); cil(0.56, 0.56, 0.08, ouro, p[0], 0.9, p[1], 14); }); cr(-13.2, 13.5, 1.5);
  box(1.3, 1.3, 1.3, clara, 13.6, 0.65, 13.8); box(1.1, 1.1, 1.1, mad, 13.6, 1.85, 13.8, 0.4); box(1.2, 1.2, 1.2, mad, 12.2, 0.6, 14.3); cx(13, 14, 1.4, 1.4);
  // segundo banco (frente esquerda) e plantas nos cantos do fundo
  box(3.0, 0.14, 0.7, clara, -9.5, 0.62, 11); [-1, 1].forEach(function(s){ box(0.14, 0.62, 0.6, mad, -9.5 + s * 1.35, 0.31, 11); }); cx(-9.5, 11, 1.5, 0.4);
  [[-14.6, -14.6], [14.6, -14.6]].forEach(function(p){ cil(0.5, 0.38, 0.7, couro, p[0], 0.35, p[1], 12); const f = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), verde); f.position.set(p[0], 1.4, p[1]); grupo.add(f); cr(p[0], p[1], 0.7); });
  // lustres (sem PointLight: velas emissivas) e bandeiras
  [[0, 6], [0, -4], [7.5, -2]].forEach(function(p){ const y = grupo.userData.alturaSala || 7; cil(0.03, 0.03, 1.3, escura, p[0], y - 0.65, p[1], 6); const ar = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 6, 20), ouro); ar.rotation.x = Math.PI / 2; ar.position.set(p[0], y - 1.5, p[1]); grupo.add(ar); for(let k = 0; k < 6; k++){ const an = k / 6 * Math.PI * 2; const v = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), vela); v.position.set(p[0] + Math.cos(an) * 1.2, y - 1.3, p[1] + Math.sin(an) * 1.2); grupo.add(v); } });
  [[-5.5, -m + 0.07, 0], [5.5, -m + 0.07, 0], [-m + 0.07, 10.5, Math.PI / 2], [-m + 0.07, -10.5, Math.PI / 2], [m - 0.07, 10, -Math.PI / 2], [m - 0.07, 3, -Math.PI / 2]].forEach(function(b){ const g = new THREE.Group(); g.position.set(b[0], 4.4, b[1]); g.rotation.y = b[2]; grupo.add(g); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.2), azul); g.add(f); const e = new THREE.Mesh(new THREE.CircleGeometry(0.38, 5), ouro); e.position.z = 0.02; g.add(e); const bar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.1), mad); bar.position.set(0, 1.62, 0.04); g.add(bar); });
  // quadro de recados dos moradores (faixas laterais do quadro de aventuras)
  I.texNota = hubCvNotaTex(); I.matsNota = HUB_CV_PAPEL.map(function(c){ return new THREE.MeshLambertMaterial({ color: c, map: I.texNota, side: THREE.DoubleSide }); });
  if(!V.notas.length || V.notas.length < HUB_CV.slots){ V.notas = []; for(let i = 0; i < HUB_CV.slots; i++) V.notas.push(null); const usados = []; for(let k = 0; k < HUB_CV.notasIniciais; k++){ const s = hubCvEscolherSlotLivre(V.notas, hubCvRng); if(s < 0) break; V.notas[s] = { titulo: hubCvTituloNovo(V.notas, hubCvRng), cor: Math.floor(hubCvRng() * 5), giro: (hubCvRng() - 0.5) * 0.16, autor: 'moradores' }; } }
  hubCvSincNotas(I);
  return I;
}
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function interromperPorDanoV375(){
  const C = COMBATE_V375;
  if(!C.ativo) return false;
  if(C.golpe) _cv375EncerrarGolpe(C.golpe, true);
  if(C.estado === 'dano') return true;
  if(CV375_TRANS[C.estado].indexOf('dano') < 0){ C.estado = 'ocioso'; C.tEstado = 0; }
  return transicionarCombateV375('dano', 'dano_sofrido');
}
function interromperGolpeV375(motivo){
  const C = COMBATE_V375;
  if(!C.golpe) return false;
  _cv375EncerrarGolpe(C.golpe, true);
  if(C.estado !== 'ocioso'){
    if(CV375_TRANS[C.estado].indexOf('ocioso') < 0){ C.estado = 'ocioso'; C.tEstado = 0; }
    else transicionarCombateV375('ocioso', motivo || 'interrompido');
  }
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
function escolherAlvoAssistidoArcoE5(origem, dir, alvos){
  const A = ARCO_EN_CFG.assist; if(!A.ativo || !alvos) return null;
  const cone = A.coneGraus * Math.PI / 180; let melhor = null, melhorS = Infinity;
  for(let i = 0; i < alvos.length; i++){
    const a = alvos[i]; if(!a || !a.pos || !_arVivo(a.ref)) continue;
    const miraY = Math.min(1.0, a.raio * 0.8), tx = a.pos.x - origem.x, ty = a.pos.y + miraY - origem.y, tz = a.pos.z - origem.z, dist = Math.hypot(tx, ty, tz);
    if(dist < 1 || dist > A.alcance + a.raio) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (dir.x * tx + dir.y * ty + dir.z * tz) / dist)));
    if(ang - Math.atan2(a.raio, dist) > cone) continue;
    const sc = ang + dist * 0.002;
    if(sc < melhorS){ melhorS = sc; melhor = { ref: a.ref, pos: a.pos, miraY: miraY }; }
  }
  return melhor;
}
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
function _ecosMordisco(c){
  const B = '#5f93ec'; c.principal = B;
  const mB = c.mat(B, { rug:0.4 }), mBel = c.mat('#e2ecff', { rug:0.5 }), mDk = c.mat('#3f68c0', { rug:0.5 }), mEsc = c.mat('#8db8ff', { rug:0.3, em:'#4a7cd8', emI:0.15 }), mEsc2 = c.mat('#6fa0f5', { rug:0.35 });
  const mSp = c.mat('#9be0ff', { rug:0.3, em:'#4aa8ff', emI:0.55 }), mIn = c.mat('#3a0f1f', { rug:0.4 }), mTg = c.mat('#ff6f93', { rug:0.5 }), mT = c.mat('#fffbe8', { rug:0.3 }), mMe = c.mat('#9aa3b2', { rug:0.3, met:0.6 }), mMe2 = c.mat('#6d7587', { rug:0.35, met:0.6 });
  const mBrw = c.mat('#1f3a7a', { rug:0.5 }), mBa = c.mat('#e8334a', { rug:0.5 }), mW = c.mat('#ffffff', { rug:0.2 }), mBab = c.mat('#9fe6ff', { rug:0.15, op:0.85 });
  const CY = 0.52, RX = 0.58, RY = 0.5, RZ = 0.52, S = function(x, y){ return _ecosSup(0, CY, 0, RX, RY, RZ, x, y); };
  c.p('esf', mB, [0, CY, 0], [RX, RY, RZ], null, 'corpo_mordisco');
  c.p('esf', mBel, [0, 0.36, 0.28], [0.4, 0.3, 0.3], null, 'barriga');
  /* ESCAMAS: 4 fileiras escalonadas nas costas e laterais (fora da frente), alinhadas à normal do elipsoide. Versão simples: metade. */
  const o = new THREE.Object3D(), simples = c.t === 's';
  [58, 35, 12, -12].forEach(function(eDeg, ri){
    const e = eDeg * Math.PI / 180, step = (30 + ri * 2) * (simples ? 1.8 : 1), ini = 105 + (ri % 2) * 15;
    for(let ph = ini, n = 0; ph <= 260; ph += step, n++){
      const f = ph * Math.PI / 180, x = RX * Math.cos(e) * Math.sin(f) * 1.015, y = CY + RY * Math.sin(e) * 1.015, z = RZ * Math.cos(e) * Math.cos(f) * 1.015;
      const nx = x / (RX * RX), ny = (y - CY) / (RY * RY), nz = z / (RZ * RZ), nl = Math.hypot(nx, ny, nz) || 1;
      o.position.set(x, y, z); o.lookAt(x + nx / nl, y + ny / nl, z + nz / nl);
      c.p('esfm', (ri + n) % 2 ? mEsc : mEsc2, [x, y, z], [0.13, 0.095, 0.03], [o.rotation.x, o.rotation.y, o.rotation.z], 'escama');
    }
  });
  /* cristais nas costas + cauda escamosa */
  for(let i = 0; i < 5; i++){ const a = 0.35 + i * 0.4; c.p('cone', mSp, [0, CY + 0.52 * Math.cos(a), -0.54 * Math.sin(a) - 0.02], [0.08, 0.22 - i * 0.015, 0.08], [-a, 0, 0], 'espinho'); }
  c.p('esf', mB, [0, 0.3, -0.56], [0.13, 0.13, 0.22], null, 'cauda'); c.p('esfm', mEsc, [0, 0.36, -0.62], [0.09, 0.05, 0.03], [-0.5, 0, 0], 'escama_cauda'); c.p('cone', mSp, [0, 0.36, -0.78], [0.08, 0.2, 0.08], [-Math.PI / 2 - 0.3, 0, 0], 'cauda_ponta');
  /* BOCÃO: interior, língua, dentes em cima e embaixo (2 presas), babadinho */
  const mo = 0.24, MY = 0.4, MZ = 0.42, MX = 0.38;
  c.p('esf', mIn, [0, MY, MZ], [MX, mo, 0.2], null, 'bocao'); c.p('esfm', mTg, [0, MY - mo * 0.55, MZ + 0.08], [MX * 0.55, mo * 0.4, 0.1], null, 'lingua'); c.boca = true;
  for(let i = 0; i < 7; i++){ const x = -0.29 + i * (0.58 / 6), z = MZ + 0.2 * Math.sqrt(Math.max(0, 1 - (x / MX) * (x / MX))) - 0.02, big = (i === 1 || i === 5);
    c.p('cone', mT, [x, MY + mo * 0.82, z], [0.045, 0.1 * (big ? 1.3 : 1), 0.045], [Math.PI, 0, 0], 'dente_cima'); if(i > 0 && i < 6) c.p('cone', mT, [x, MY - mo * 0.82, z], [0.04, 0.08, 0.04], null, 'dente_baixo'); }
  c.p('esfm', mBab, [0.3, 0.22, 0.58], [0.04, 0.07, 0.04], null, 'baba'); c.p('cone', mBab, [0.3, 0.3, 0.58], [0.03, 0.06, 0.03], null, 'baba_topo');
  /* babador xadrez */
  c.p('caixa', mBa, [0, 0.15, 0.47], [0.24, 0.24, 0.03], [0.15, 0, Math.PI / 4], 'babador'); c.p('caixa', mW, [0, 0.15, 0.49], [0.1, 0.1, 0.02], [0.15, 0, Math.PI / 4], 'babador_xadrez');
  /* olhos grandes e saltados no topo (inclinados para a frente) */
  const er = 0.19, ex = 0.2, ey = 0.84;
  _ecosOlhos(c, ex, ey, S(ex, ey) - 0.3 * er, er, '#ffb61e', 0.2); c.olhos.forEach(function(g){ g.rotation.x = -0.35; });
  [-1, 1].forEach(function(l){
    const by = ey + er * 1.35;
    c.p('caixa', mBrw, [ex * l, by, S(ex, by) + 0.05], [0.16, 0.045, 0.03], [-0.35, l * 0.2, l * -0.18], 'sobrancelha');
    _ecosBochecha(c, '#ff9ab8', 0.46 * l, 0.5, S(0.46, 0.5) - 0.02, 0.08, 0.9 * l);
    c.p('esf', mDk, [0.28 * l, 0.1, 0.16], [0.17, 0.12, 0.21], null, 'pe');
    [0.2, 0.28, 0.36].forEach(function(dx, k){ c.p('esfm', mT, [dx * l, 0.07, k === 1 ? 0.36 : 0.34], 0.035, null, 'dedo'); });
  });
  /* braços: direito ergue o TROFÉU (pedaço de armadilha), esquerdo bate na barriga; escamas nos braços */
  const arm = function(l, phi){ const sx = 0.54 * l, sy = 0.46; c.p('esfm', mB, [sx + Math.cos(phi) * 0.14, sy + Math.sin(phi) * 0.14, 0.05], [0.1, 0.17, 0.1], [0, 0, phi - Math.PI / 2], 'braco'); c.p('esfm', mEsc, [sx + Math.cos(phi) * 0.08, sy + Math.sin(phi) * 0.08, 0.13], [0.07, 0.05, 0.02], [0, 0, phi - Math.PI / 2], 'escama_braco'); return [sx + Math.cos(phi) * 0.28, sy + Math.sin(phi) * 0.28]; };
  const hR = arm(1, 1.3); arm(-1, Math.PI + 1.0);
  c.p('esfm', mB, [hR[0], hR[1], 0.06], 0.1, null, 'mao'); c.p('arco', mMe, [hR[0] + 0.02, hR[1] + 0.12, 0.06], 0.14, [0, 0.3, 0.3], 'trofeu_mandibula'); c.p('arco', mMe2, [hR[0] + 0.02, hR[1] + 0.1, 0.06], 0.12, [0, 0.3, Math.PI + 0.3], 'trofeu_mandibula2'); c.p('cone', mMe, [hR[0] + 0.14, hR[1] + 0.06, 0.06], [0.03, 0.08, 0.03], [0, 0, -1.2], 'trofeu_dente');
  /* pedaço de armadilha preso na lateral da cabeça */
  c.p('toro', mMe2, [-0.5, 0.82, 0.18], 0.1, [0.3, 0.6, 0], 'pedaco_armadilha'); c.p('cone', mMe, [-0.42, 0.92, 0.12], [0.03, 0.09, 0.03], [0, 0, 0.8], 'pedaco_armadilha_dente');
  c.acess = 4;
}
/* ---- 4. RUBI — a ladina escarlate (v375_107 → v375_108: capa em cone [sem o tipo tronco, cache ≤7 geometrias] e detalhes mínimos só fora da versão Simples; redesenho F7 aprovado na prévia, 2 rodadas): capuz vermelho com borda branca e ORELHAS REDONDAS grandes, rabo de raposa de ponta branca, cachecol ao vento, capa-sino com barra/faixa/botões brancos, pernas e braços grossos com punhos brancos, 2 adagas GRANDES (uma erguida), sobrancelha direita arqueada, pálpebras de quem está de boa e sorriso de canto com dentinho. Expressão no jogo = alegre. ---- */
function _ecosRubi(c){
  const R = '#d7263d', K = '#ffe0c2'; c.principal = R; const S = c.t === 's';
  const mR = c.mat(R, { rug:0.45 }), mD = c.mat('#8f1527', { rug:0.5 }), mK = c.mat(K, { rug:0.5 }), mK2 = c.mat('#f0c5a0', { rug:0.5 }), mO = c.mat('#f2b84b', { rug:0.3, met:0.6 }), mE = c.mat('#2a1b2e', { rug:0.5 }), mS = c.mat('#cfd6e6', { rug:0.25, met:0.7 }), mC = c.mat('#5b3a29', { rug:0.6 }), mW = c.mat('#ffffff', { rug:0.5 }), mP = c.mat('#ff8fa3', { rug:0.6 });
  /* pernas e botas grandes (fora do tronco), biqueira branca */
  [-1, 1].forEach(function(l){ c.p('cil', mE, [0.2 * l, 0.19, 0.02], [0.15, 0.2, 0.15], null, 'perna'); c.p('esfm', mD, [0.2 * l, 0.1, 0.1], [0.19, 0.12, 0.26], null, 'bota'); if(!S) c.p('esfm', mW, [0.2 * l, 0.1, 0.3], [0.13, 0.08, 0.09], null, 'bota_biqueira'); });
  const b = c.g('tronco_alto', [0, 0.28, 0]);
  c.em(b, function(){
    c.p('cone', mR, [0, 0.77, 0], [0.5, 1.5, 0.42], null, 'capa');
    c.p('toro', mW, [0, 0.03, 0], [0.5, 0.42, 0.22], [Math.PI / 2, 0, 0], 'capa_barra');
    c.p('caixa', mW, [0, 0.42, 0.346], [0.06, 0.55, 0.02], [-0.2, 0, 0], 'capa_faixa');
    if(!S) [[0.62, 0.306], [0.3, 0.37]].forEach(function(q){ c.p('esfm', mW, [0, q[0], q[1]], 0.035, null, 'capa_botao'); });
    c.p('toro', mC, [0, 0.2, 0], [0.46, 0.4, 0.3], [Math.PI / 2, 0, 0], 'cinto'); if(!S) c.p('caixa', mO, [0, 0.2, 0.4], [0.11, 0.09, 0.03], null, 'fivela');
    c.p('toro', mD, [0, 0.7, 0.02], [0.33, 0.28, 0.55], [Math.PI / 2, 0, 0], 'cachecol');
    /* rabo de raposa de ponta branca */
    const rabo = c.g('rabo', [0, 0.3, -0.3]);
    c.em(rabo, function(){ c.p('esfm', mR, [0, 0.05, -0.12], 0.13, null, 'rabo'); c.p('esfm', mR, [0, 0.15, -0.28], 0.16, null, 'rabo'); c.p('esfm', mW, [0, 0.3, -0.42], 0.15, null, 'rabo_ponta'); });
    /* ponta do cachecol ao vento, com listras brancas */
    const cp = c.g('cachecol_ponta', [-0.2, 0.8, -0.28], [0.5, 0, 0]);
    c.em(cp, function(){ c.p('caixa', mD, [0, -0.26, 0], [0.17, 0.52, 0.035], null, 'cachecol_ponta'); if(!S) c.p('caixa', mW, [0, -0.38, 0.003], [0.172, 0.06, 0.036], null, 'cachecol_listra'); if(!S) c.p('caixa', mW, [0, -0.2, 0.003], [0.172, 0.04, 0.036], null, 'cachecol_listra'); });
    /* cabeça: capuz, rosto, borda branca, orelhas REDONDAS grandes */
    const h = c.g('cabeca', [0, 1.22, 0], [0, 0, 0.07]);
    c.em(h, function(){
      const RX = 0.6, RY = 0.54, RZ = 0.54, sup = function(x, y){ return _ecosSup(0, 0, 0, RX, RY, RZ, x, y); };
      c.p('esf', mR, [0, 0.06, -0.1], [0.68, 0.62, 0.62], null, 'capuz');
      c.p('esf', mK, [0, 0, 0], [RX, RY, RZ], null, 'rosto');
      c.p('toro', mW, [0, 0.01, 0.18], [0.62, 0.56, 0.2], null, 'capuz_borda');
      if(!S) c.p('esfm', mR, [0, 0.62, -0.4], 0.12, null, 'capuz_ponta');
      [-1, 1].forEach(function(l){ const e = c.g('orelha', [0.44 * l, 0.5, -0.05], [0, 0, -0.35 * l]); c.em(e, function(){ c.p('esf', mR, [0, 0, 0], [0.24, 0.26, 0.1], null, 'orelha_externa'); c.p('esfm', mP, [0, 0, 0.05], [0.15, 0.17, 0.06], null, 'orelha_interna'); }); });
      /* olhos amarelo-âmbar (2 completos) + pálpebras de quem está de boa; sobrancelha direita arqueada */
      const er = 0.18, ex = 0.2, ey = 0.06, ez = sup(ex, ey) - 0.3 * er;
      _ecosOlhoUm(c, -1, ex, ey, ez, er, '#ffb02e', 0.1); _ecosOlhoUm(c, 1, ex, ey, ez, er, '#ffb02e', 0.1);
      if(!S) [[-1, 0.05], [1, 0.3]].forEach(function(q){ c.p('caixa', mK2, [ex * q[0], ey + 0.1, 0.545], [0.2, 0.08, 0.05], [0, 0, -q[1] * 0.9], 'palpebra'); });
      c.p('caixa', mE, [-ex, 0.33, 0.42], [0.2, 0.045, 0.04], [0, 0, 0.05], 'sobrancelha'); c.p('caixa', mE, [ex, 0.37, 0.42], [0.2, 0.045, 0.04], [0, 0, 0.3], 'sobrancelha');
      [-1, 1].forEach(function(l){ _ecosBochecha(c, '#ff8fa3', 0.34 * l, -0.1, sup(0.34, -0.1) - 0.02, 0.09, 0.6 * l); });
      c.p('esfm', c.mat('#b04050', { rug:0.5 }), [0, -0.05, 0.545], [0.035, 0.03, 0.03], null, 'nariz');
      /* sorriso de canto com dentinho */
      c.p('arco', mE, [0.03, -0.19, 0.5], [0.12, 0.09, 0.12], [0, 0, Math.PI + 0.2], 'boca'); c.boca = true;
      if(!S) c.p('cone', mW, [0.12, -0.22, 0.5], [0.022, 0.05, 0.02], [0, 0, Math.PI], 'dentinho');
    });
    /* braços grossos, punhos brancos, mãos grandes */
    const braco = function(a, d, r){ const va = new THREE.Vector3(a[0], a[1], a[2]), vd = new THREE.Vector3(d[0], d[1], d[2]), len = va.distanceTo(vd), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vd.clone().sub(va).normalize()), e = new THREE.Euler().setFromQuaternion(q);
      c.p('cil', mR, [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, (a[2] + d[2]) / 2], [r, len, r], [e.x, e.y, e.z], 'braco');
      c.p('esfm', mW, [a[0] + (d[0] - a[0]) * 0.82, a[1] + (d[1] - a[1]) * 0.82, a[2] + (d[2] - a[2]) * 0.82], [0.155, 0.12, 0.155], null, 'punho'); c.p('esfm', mK, d, 0.13, null, 'mao'); };
    braco([0.38, 0.7, 0], [0.7, 1.1, 0.1], 0.13); braco([-0.38, 0.7, 0], [-0.62, 0.5, 0.16], 0.13);
    /* adagas GRANDES: uma erguida na mão direita, outra na cintura */
    const adaga = function(pos, rot, esc){ const g = c.g('adaga', pos, rot, esc);
      c.em(g, function(){ c.p('caixa', mS, [0, 0.24, 0], [0.07, 0.38, 0.018], null, 'adaga_lamina'); c.p('cone', mS, [0, 0.47, 0], [0.04, 0.11, 0.01], null, 'adaga_ponta'); if(!S) c.p('caixa', mW, [0, 0.2, 0.012], [0.02, 0.3, 0.004], null, 'adaga_brilho');
        c.p('caixa', mO, [0, 0.04, 0], [0.18, 0.035, 0.05], null, 'adaga_guarda'); c.p('cil', mE, [0, -0.05, 0], [0.025, 0.1, 0.025], null, 'adaga_cabo'); if(!S) c.p('esfm', mO, [0, -0.11, 0], 0.04, null, 'adaga_pomo'); }); };
    adaga([0.7, 1.18, 0.1], [0, 0, -0.25], 1.7); adaga([-0.42, 0.4, 0.02], [0.2, 0, 0.7], 1.3);
  });
  c.acess = 5;
}
/* ---- 5. TINTA — a artista das profundezas (v375_109, redesenho F8 aprovado na prévia): cabeça-cúpula grande de olhos enormes, boina turquesa torta, nadadeirinhas de lula, manchas de tinta, tentáculos grossos de ponta turquesa, pincel erguido na mão direita e paleta de tintas na esquerda. Expressão no jogo = alegre. ---- */
function _ecosTinta(c){
  const B = '#e9fbff'; c.principal = B;
  const S = c.t === 's', DY = 1.9;
  const mB = c.mat(B, { rug:0.4 }), mT = c.mat('#1ec8c8', { rug:0.35 }), mD = c.mat('#0f8f9a', { rug:0.45 }), mW = c.mat('#7a5230', { rug:0.6 }), mS = c.mat('#c4ced6', { rug:0.3 });
  const zs = function(x, y){ return _ecosSup(0, DY, 0, 1, 1.08, 0.95, x, y); };
  c.p('esf', mB, [0, DY, 0], [1, 1.08, 0.95], null, 'cupula');
  /* manchas de tinta na cúpula (só na versão completa) */
  if(!S) [[15, 60, 0.14], [165, 55, 0.11], [-35, 75, 0.13], [205, 70, 0.1]].forEach(function(d){
    const t = d[0] * Math.PI / 180, p = d[1] * Math.PI / 180, x = Math.sin(p) * Math.cos(t), y = DY + Math.cos(p) * 1.08, z = Math.sin(p) * Math.sin(t) * 0.95;
    const m = c.p('esfm', mT, [x, y, z], [d[2], d[2], d[2] * 0.25], null, 'mancha'); m.lookAt(new THREE.Vector3(x + x, y + (y - DY) / 1.1664, z + z / 0.9025));
  });
  /* olhos ENORMES, sobrancelhas, bochechas e boca aberta */
  _ecosOlhos(c, 0.4, 1.86, zs(0.4, 1.86) - 0.02, 0.31, '#0b6e8f', 0.3);
  [-1, 1].forEach(function(l){
    c.p('caixa', mD, [0.42 * l, 2.34, zs(0.42, 2.34) + 0.02], [0.27, 0.07, 0.05], [0, l * 0.35, -l * 0.12], 'sobrancelha');
    _ecosBochecha(c, '#ff9db1', 0.63 * l, 1.52, zs(0.63, 1.52) - 0.01, 0.17, 0.7 * l);
    c.p('esfm', mT, [0.98 * l, 2.5, 0], [0.3, 0.17, 0.07], [0, 0, l * 0.6], 'nadadeira');
  });
  _ecosBoca(c, 'aberta', 0, 1.38, zs(0, 1.38) - 0.02, 0.2);
  /* boina torta */
  c.p('esf', mD, [0.1, 2.9, 0], [1, 0.26, 0.9], [0, 0, -0.22], 'beret');
  if(!S){ c.p('cil', mD, [0.12, 3.12, 0], [0.03, 0.07, 0.03], [0, 0, -0.22], 'beret_pino'); c.p('esfm', mT, [0.48, 2.92, 0.5], 0.07, null, 'beret_gota'); }
  /* tentáculos: correntes de esferas (base branca, ponta turquesa) */
  const nS = S ? 4 : 6, r0 = S ? 0.36 : 0.3;
  const tent = function(pts){
    const cv = new THREE.CatmullRomCurve3(pts.map(function(p){ return new THREE.Vector3(p[0], p[1], p[2]); }));
    for(let i = 0; i < nS; i++){ const u = i / (nS - 1), q = cv.getPoint(u); c.p('esfm', u < 0.45 ? mB : mT, [q.x, q.y, q.z], r0 * (1 - 0.38 * u), null, 'tentaculo'); }
  };
  [-5, 185, 250, 290].forEach(function(deg){
    const a = deg * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), cd = (Math.round(deg / 5) % 2 === 0) ? 1 : -1;
    tent([[co * 0.55, 0.95, si * 0.55], [co * 0.95, 0.6, si * 0.95], [co * 1.4, 0.22, si * 1.4], [co * 1.65 - si * 0.35 * cd, 0.48, si * 1.65 + co * 0.35 * cd]]);
  });
  tent([[0.35, 0.95, 0.42], [1, 1.15, 0.5], [1.55, 1.75, 0.55], [1.7, 2.45, 0.5]]);       /* direita: ergue o pincel */
  tent([[-0.35, 0.95, 0.42], [-0.95, 0.7, 0.65], [-1.35, 0.95, 0.95], [-1.25, 1.35, 1.1]]); /* esquerda: segura a paleta */
  /* pincel erguido (mão direita) */
  const bg = c.g('pincel', [1.7, 2.3, 0.5]); bg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.25, 1, 0).normalize());
  c.em(bg, function(){
    c.p('cil', mW, [0, 0.3, 0], [0.055, 1.2, 0.055], null, 'pincel_cabo'); c.p('cone', mT, [0, 1.1, 0], [0.1, 0.34, 0.1], null, 'pincel_ponta');
    if(!S){ c.p('cil', mS, [0, 0.86, 0], [0.075, 0.24, 0.075], null, 'pincel_virola'); c.p('esfm', mT, [0, 1.28, 0], 0.07, null, 'pincel_gota'); }
  });
  /* paleta de tintas (mão esquerda), virada para a frente */
  const pg = c.g('paleta', [-1.25, 1.5, 1.2], [Math.PI / 2 - 0.25, 0, -0.3]);
  c.em(pg, function(){
    c.p('cil', mW, [0, 0, 0], [0.42, 0.05, 0.34], null, 'paleta_disco');
    if(!S) [['#ff9db1', -0.22, 0.05], ['#1ec8c8', -0.05, 0.14], ['#ffd23f', 0.14, 0.1], ['#ffffff', 0.26, -0.03]].forEach(function(d){ c.p('cil', c.mat(d[0], { rug:0.4 }), [d[1], 0.035, d[2]], [0.06, 0.02, 0.06], null, 'paleta_tinta'); });
  });
  c.acess = 3;
}
/* ---- 6. GLUB — o guardião das bolhas (v375_110, redesenho F9 aprovado na prévia): peixinho-bebê violeta fofo, olhos enormes, crista de gotinhas, pés palmados, cauda em leque, capacete-bolha, varinha de bolhas na mão, colar de concha. Expressão no jogo = ALEGRE (acenando com a esquerda, varinha erguida na direita). Bravo/Assustado/Exausto NÃO entram no jogo. ---- */
function _ecosGlub(c){
  const B = '#9b6cf2', S = c.t === 's'; c.principal = B; c.flut = 0.15;
  const mB = c.mat(B, { rug:0.3 }), mD = c.mat(_ecosTom(B, -0.38), { rug:0.4 }), mL = c.mat(_ecosTom(B, 0.62), { rug:0.4 }), mT = c.mat('#35d6e6', { rug:0.3, em:'#19c3dc', emI:0.45 });
  const mWood = c.mat('#e0a56a', { rug:0.5 }), mGold = c.mat('#ffd36a', { rug:0.25, met:0.5 }), mVid = c.mat('#e3d6ff', { rug:0.05, op:0.15 }), mFilm = c.mat('#e6d4ff', { rug:0.05, op:0.28 });
  const V = function(a){ return new THREE.Vector3(a[0], a[1], a[2]); };
  /* membro cilíndrico entre dois pontos (geometria 'cil' compartilhada, só posição/escala/rotação por malha) */
  const limb = function(a, b, r, m, nome){
    const d = V(b).sub(V(a)), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q);
    return c.p('cil', m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r, L, r], [e.x, e.y, e.z], nome);
  };
  const CY = 0.6, RX = 0.6, RY = 0.56, RZ = 0.52;
  c.p('esf', mB, [0, CY, 0], [RX, RY, RZ], null, 'corpo_glub'); c.p('esf', mL, [0, CY - 0.12, 0.14], [0.42, 0.34, 0.38], null, 'barriga');
  /* olhos grandes (contrato ECOS: _ecosOlhos) + anel turquesa na íris (só completa) */
  const ex = 0.27, ey = 0.68, er = 0.25;
  _ecosOlhos(c, ex, ey, _ecosSup(0, CY, 0, RX, RY, RZ, ex, ey) - 0.3 * er, er, '#2d1a8e', 0.2);
  if(!S) c.olhos.forEach(function(g){ c.em(g, function(){ c.p('esfm', c.mat('#2ec8e0', { rug:0.15, em:'#1ab0cc', emI:0.4 }), [0, -0.1, 0.5], [0.54, 0.54, 0.12], null, 'iris_anel'); }); });
  const bz = _ecosSup(0, CY, 0, RX, RY, RZ, 0, 0.43) - 0.02;
  _ecosBoca(c, 'aberta', 0, 0.45, bz, 0.2, [0.1, 0, 0]);
  if(!S){
    [-1, 1].forEach(function(l){
      const by = ey + er * 1.38 + 0.04;
      c.p('caixa', mD, [ex * l * 1.02, by, _ecosSup(0, CY, 0, RX, RY, RZ, ex, by)], [0.17, 0.05, 0.04], [0, l * 0.2, l < 0 ? -0.3 : 0.3], 'sobrancelha');
      _ecosBochecha(c, '#ff9fc4', 0.43 * l, 0.45, _ecosSup(0, CY, 0, RX, RY, RZ, 0.43 * l, 0.45) - 0.02, 0.12, 0.85 * l);
    });
  }
  /* crista de gotinhas arredondadas (sem pontas) */
  const cy0 = CY + RY + 0.06;
  if(S) c.p('esfm', mB, [0, cy0, -0.06], [0.065, 0.2, 0.06], [-0.15, 0, 0], 'crista');
  else [[0, 0.2, 0], [-0.13, 0.15, 0.5], [0.13, 0.15, -0.5]].forEach(function(f, i){
    c.p('esfm', i ? mD : mB, [f[2] * 0.3, cy0, -0.06], [0.065, f[1], 0.06], [-0.15, 0, f[2] * 0.7], 'crista');
    c.p('esfm', mT, [f[2] * 0.3, cy0 + f[1] * 0.9, -0.06], [0.045, 0.05, 0.045], null, 'crista_ponta');
  });
  /* pernas curtinhas + pés palmados */
  [-1, 1].forEach(function(l){
    if(!S) limb([0.2 * l, 0.3, 0.04], [0.23 * l, 0.1, 0.18], 0.1, mB, 'perna');
    c.p('esfm', mD, [0.24 * l, 0.055, 0.28], [0.17, 0.07, 0.23], null, 'pe');
    if(!S) [-0.5, 0.5].forEach(function(d){ c.p('esfm', mD, [0.24 * l + d * 0.17, 0.045, 0.47], [0.05, 0.035, 0.065], null, 'dedo'); });
  });
  /* cauda redondinha em leque */
  c.p('esfm', mB, [0, 0.36, -0.48], [0.2, 0.2, 0.22], null, 'cauda_base');
  if(S) c.p('esfm', mD, [0, 0.52, -0.92], [0.13, 0.06, 0.3], [-0.82, 0, 0], 'cauda');
  else {
    c.p('esfm', mB, [0, 0.35, -0.7], 0.14, null, 'cauda_meio');
    [[0, 0], [-0.3, 0.6], [0.3, -0.6]].forEach(function(f){ c.p('esfm', f[1] ? mD : mB, [f[0] * 0.35, 0.52, -0.91], [0.13, 0.06, 0.3], [-0.82, 0, f[1]], 'cauda'); });
    c.p('esfm', mT, [0, 0.69, -1.05], [0.08, 0.04, 0.13], [-0.82, 0, 0], 'cauda_ponta');
  }
  /* braço esquerdo: acenando */
  const shL = [-0.5, 0.66, 0.08], elL = [-0.82, 0.72, 0.14], haL = [-0.88, 1.02, 0.22];
  limb(shL, S ? haL : elL, 0.085, mB, 'braco_e');
  if(!S){ limb(elL, haL, 0.075, mB, 'antebraco_e'); c.p('esfm', mB, shL, 0.095, null, 'ombro_e'); c.p('esfm', mB, elL, 0.088, null, 'cotovelo_e'); c.p('esfm', mB, haL, 0.1, null, 'mao_e'); }
  /* braço direito segurando a varinha de bolhas (mão fechada em volta do cabo) */
  const shR = [0.5, 0.66, 0.08], elR = [0.8, 0.7, 0.18], haR = [0.86, 1.0, 0.3];
  limb(shR, S ? haR : elR, 0.085, mB, 'braco_d');
  if(!S){ limb(elR, haR, 0.075, mB, 'antebraco_d'); c.p('esfm', mB, shR, 0.095, null, 'ombro_d'); c.p('esfm', mB, elR, 0.088, null, 'cotovelo_d'); c.p('esfm', mB, haR, 0.1, null, 'mao_d'); }
  const w = c.g('varinha', haR, [0, 0, -0.1]);
  c.em(w, function(){
    c.p('cil', mWood, [0, 0.14, 0], [0.03, 0.92, 0.03], null, 'varinha_cabo');
    c.p('toro', mGold, [0, 0.76, 0], [0.17, 0.17, 0.17], null, 'varinha_anel');
    if(!S){
      [0.4, 1.3, 2.3, 3.2].forEach(function(a, i){ c.p('esfm', mB, [Math.cos(a) * 0.065, 0.02 - i * 0.035, Math.sin(a) * 0.065], 0.045, null, 'dedo_mao'); });
      c.p('esfm', mGold, [0, -0.32, 0], 0.055, null, 'varinha_pomo'); c.p('esfm', mFilm, [0, 0.76, 0], [0.16, 0.16, 0.02], null, 'bolha_varinha');
    }
  });
  /* capacete-bolha */
  c.p('esf', mVid, [0, CY, 0], [0.86, 0.84, 0.8], null, 'bolha_capacete');
  if(!S){
    c.p('toro', c.mat('#b9b0d6', { rug:0.25, met:0.6 }), [0, 0.08, 0], [0.66, 0.66, 0.2], [Math.PI / 2, 0, 0], 'gola');
    c.p('esfm', c.mat('#ffffff', { basico:true, op:0.85 }), [-0.42, 1.12, 0.42], [0.15, 0.06, 0.03], [0, 0.1, 0.5], 'reflexo'); c.p('esfm', c.mat('#ffffff', { basico:true, op:0.7 }), [-0.58, 0.94, 0.44], [0.045, 0.045, 0.03], null, 'reflexo2');
    /* colar de concha */
    c.p('toro', c.mat('#ffe8cf', { rug:0.4 }), [0, 0.3, 0.03], [0.46, 0.46, 0.2], [Math.PI / 2 + 0.1, 0, 0], 'colar');
    c.p('esfm', c.mat('#ffb98a', { rug:0.35 }), [0, 0.24, _ecosSup(0, CY, 0, RX, RY, RZ, 0, 0.24) + 0.02], [0.11, 0.095, 0.055], null, 'concha');
  }
  c.acess = S ? 2 : 3;
}
/* ---- 7. TROVÃO — o pequeno colosso (v375_111, redesenho F10 aprovado na prévia, 3 rodadas): golem de pedra gordinho, orelhas e nariz grandes, bumbum redondo, olhos grandes, óculos escuros na testa, ombreira de armadura, musgo, rachaduras brilhantes e uma tábua da ponte erguida. Expressão no jogo = ALEGRE. ---- */
/* ---- 8. FAÍSCA — a fera do vulcão (v375_112, redesenho F11 aprovado na prévia, 4 rodadas): filhote roliço, cabeçona redonda, olhos enormes, TOPETE DE CHAMAS gigante, costeletas de chama, chifrinhos laterais, focinho largo com BOCÃO realista (lábios, interior, dentinhos, língua com sulco), patinhas com garrinhas e rabo grosso em chamas. Expressão no jogo = ALEGRE (sobrancelha direita arqueada, cabeça levemente inclinada). Brava/Assustada/Exausta e evoluções NÃO entram no jogo. ---- */
function _ecosFaisca(c){
  const B = '#ff5a4a', S = c.t === 's'; c.principal = B;
  const mB = c.mat(B, { rug:0.5 }), mV = c.mat('#ffd9a0', { rug:0.5 }), mH = c.mat('#5a2a30', { rug:0.5 }), mD = c.mat(_ecosTom(B, -0.25), { rug:0.5 });
  const mF = c.mat('#ffb31a', { rug:0.3, em:'#ff7a00', emI:0.8 }), mA = c.mat('#ff8a00', { rug:0.3, em:'#ff5a00', emI:0.9 }), mI = c.mat('#fff1a8', { rug:0.3, em:'#ffd54a', emI:1.0 });
  const mO = c.mat('#5a0d18', { rug:0.7 }), mLip = c.mat('#d9473d', { rug:0.4 }), mT = c.mat('#ff6f8e', { rug:0.35 }), mTe = c.mat('#fffaf0', { rug:0.25 }), mG = c.mat('#c84268', { rug:0.4 }), mW = c.mat('#ffffff', { basico:true });
  /* corpo e barriga */
  c.p('esf', mB, [0, 0.7, -0.1], [0.8, 0.66, 0.92], null, 'corpo_faisca');
  c.p('esf', mV, [0, 0.6, 0.12], [0.56, 0.46, 0.66], null, 'barriga');
  /* 4 patinhas gordinhas (completa: pé e garrinhas) */
  [[-1, 0.5], [1, 0.5], [-1, -0.55], [1, -0.55]].forEach(function(q){
    const l = q[0], z = q[1];
    c.p('esf', mB, [0.48 * l, 0.28, z], [0.3, 0.32, 0.32], null, 'pata');
    if(!S && z > 0){
      c.p('esfm', mD, [0.48 * l, 0.1, z + 0.12], [0.32, 0.13, 0.38], null, 'pe');
      [-1, 0, 1].forEach(function(k){ c.p('esfm', mW, [0.48 * l + k * 0.1, 0.09, z + 0.46], [0.055, 0.055, 0.07], null, 'garra'); });
    }
  });
  /* espinhos de chama nas costas */
  for(let i = 0; i < (S ? 3 : 4); i++){
    const z = 0.2 - i * 0.3, y = 0.7 + 0.66 * Math.sqrt(Math.max(0, 1 - (z / 0.92) * (z / 0.92))) - 0.04, h = 0.34 - i * 0.04;
    c.p('cone', mF, [0, y + h / 2 - 0.04, z - 0.1], [0.14, h, 0.14], [-0.2 - i * 0.12, 0, 0], 'espinho');
  }
  /* rabo grosso com chama grande */
  [[0.55, -0.9, 0.2], [0.63, -1.12, 0.17], [0.78, -1.3, 0.14]].forEach(function(r){ c.p('esf', mB, [0, r[0], r[1]], r[2], null, 'rabo'); });
  c.p('cone', mA, [0, 1.26, -1.34], [0.26, 0.65, 0.26], [-0.2, 0, 0], 'chama_rabo');
  if(!S) c.p('cone', mI, [0, 1.18, -1.34], [0.15, 0.42, 0.15], [-0.2, 0, 0], 'chama_rabo_interna');
  /* cabeçona (grupo inclinado) */
  const hg = c.g('cabeca_g', [0, 1.3, 0.55], [0, 0, -0.06]);
  c.em(hg, function(){
    c.p('esf', mB, [0, 0, 0], [0.92, 0.8, 0.8], null, 'cabeca');
    c.p('esf', mV, [0, -0.22, 0.5], [0.5, 0.36, 0.38], null, 'focinho');
    if(!S){ c.p('esfm', mH, [0, -0.01, 0.84], [0.1, 0.065, 0.05], null, 'nariz'); }
    /* chifrinhos laterais */
    [-1, 1].forEach(function(l){
      c.p('cone', mH, [0.54 * l, 0.68, -0.05], [0.14, 0.42, 0.14], [-0.1, 0, -0.45 * l], 'chifre');
      if(!S) c.p('esfm', mH, [0.66 * l, 0.9, -0.08], 0.07, null, 'ponta_chifre');
    });
    /* TOPETE DE CHAMAS gigante: [x, z, altura, largura, tiltX, tiltZ, cor] */
    const crest = [[0, 0, 1.25, 0.28, -0.35, 0, mA], [-0.25, 0, 0.98, 0.23, -0.3, 0.28, mF], [0.25, 0, 0.98, 0.23, -0.3, -0.28, mF],
      [-0.48, -0.08, 0.7, 0.19, -0.2, 0.55, mA], [0.48, -0.08, 0.7, 0.19, -0.2, -0.55, mA],
      [0, 0.32, 0.6, 0.21, 0.95, 0, mF], [-0.2, -0.28, 0.85, 0.21, -0.7, 0.2, mA], [0.2, -0.28, 0.85, 0.21, -0.7, -0.2, mA]];
    crest.forEach(function(q, i){
      if(S && i > 3 && i !== 5) return;
      const h = q[2];
      c.p('cone', q[6], [q[0], 0.62 + h / 2 - 0.05, 0.05 + q[1]], [q[3], h, q[3]], [q[4], 0, q[5]], 'topete');
      if(!S) c.p('cone', mI, [q[0], 0.62 + h * 0.35, 0.05 + q[1] + (q[4] > 0 ? 0.04 : 0.02)], [q[3] * 0.55, h * 0.65, q[3] * 0.55], [q[4], 0, q[5]], 'topete_interno');
    });
    /* costeletas de chama */
    if(!S) [-1, 1].forEach(function(l){
      c.p('cone', mF, [0.86 * l, -0.05, 0.1], [0.1, 0.42, 0.1], [0, 0, -l * 1.15], 'costeleta');
      c.p('cone', mI, [0.84 * l, -0.04, 0.12], [0.05, 0.26, 0.05], [0, 0, -l * 1.15], 'costeleta_interna');
    });
    /* olhos enormes, sobrancelhas (a direita arqueada) e bochechas rosadas */
    _ecosOlhos(c, 0.34, 0.16, 0.55, 0.29, '#ffc21a');
    if(!S){
      c.p('caixa', mH, [-0.34, 0.54, 0.59], [0.32, 0.07, 0.05], [0, 0, -0.08], 'sobrancelha');
      c.p('caixa', mH, [0.34, 0.61, 0.59], [0.32, 0.07, 0.05], [0, 0, -0.3], 'sobrancelha');
    }
    _ecosBochecha(c, '#ff8fa0', 0.62, -0.14, 0.4, 0.17, 0.5); _ecosBochecha(c, '#ff8fa0', -0.62, -0.14, 0.4, 0.17, -0.5);
    /* BOCÃO: pivô na altura do canto, inclinado para acompanhar a curva do focinho */
    const bg = c.g('boca_g', [0, -0.3, 0.8], [0.3, 0, 0]);
    c.em(bg, function(){
      c.p('esfm', mO, [0, -0.085, 0], [0.36, 0.14, 0.05], null, 'boca');
      c.p('esfm', mT, [0, -0.13, 0.012], [0.19, 0.055, 0.04], null, 'lingua');
      c.p('arco', mLip, [0, 0.11, 0.01], [0.38, 0.28, 0.14], [0, 0, Math.PI], 'labio_baixo');
      c.p('arco', mLip, [0, 0.11, 0.015], [0.38, 0.11, 0.14], [0, 0, Math.PI], 'labio_cima');
      if(!S){
        c.p('caixa', mG, [0, -0.1, 0.045], [0.012, 0.004, 0.09], null, 'sulco_lingua');
        [-0.2, -0.13, -0.065, 0.065, 0.13, 0.2].forEach(function(x){ c.p('esfm', mTe, [x, 0.11 * (x / 0.38) * (x / 0.38) - 0.03, 0.03], [0.043, 0.05, 0.02], null, 'dente'); });
        c.p('cone', mTe, [-0.29, 0.11 * 0.58 - 0.055, 0.03], [0.028, 0.1, 0.028], [Math.PI, 0, 0], 'presa');
      }
    });
  });
  c.boca = true; c.acess = S ? 3 : 4;
}
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
function testarSantuarioSaltoV375(){
  const R = [], t = function(n, c, info){ R.push({ nome:n, ok:!!c, info:info }); }, A = santuarioAereoV375;
  const T = santuarioTerrenoCriarV375({ superficies:[{ id:'chao', tipo:'disco', x:0, z:0, r:6, y:0 }, { id:'plat', tipo:'disco', x:10, z:0, r:3, y:1.2 }] });
  t('decolagem (subindo, pés no chão) não pousa no mesmo quadro', (function(){ const r = A(T, { lancY:0, chaoY:0 }, 0, 0, 0, 20); return !r.pousar && !r.rebase && r.y === 0; })());
  t('descendo até o nível do lançamento sobre chão → pousa em y=0', (function(){ const r = A(T, { lancY:0, chaoY:0 }, 1, 0, 0, -5); return r.pousar && r.y === 0 && r.lancY === 0; })());
  t('no meio do arco sobre o chão: segue o arco', (function(){ const r = A(T, { lancY:0, chaoY:0 }, 1, 0, 1.5, 3); return !r.pousar && !r.rebase && r.y === 1.5; })());
  t('descendo sobre plataforma mais alta: acima não pousa; ao tocar (y=1,2) pousa e lancY=1,2', (function(){ const a = A(T, { lancY:0, chaoY:0 }, 10, 0, 1.4, -4), b = A(T, { lancY:0, chaoY:0 }, 10, 0, 1.2, -4); return !a.pousar && b.pousar && b.y === 1.2 && b.lancY === 1.2 && b.chaoY === 1.2; })());
  t('subindo e passando rente à plataforma (≤ passoMax acima dos pés) pousa em cima (degrau)', (function(){ const r = A(T, { lancY:0, chaoY:0 }, 10, 0, 0.8, 6); return r.pousar && r.y === 1.2; })());
  t('subindo bem abaixo da plataforma (> passoMax) atravessa por baixo sem pousar', (function(){ const r = A(T, { lancY:0, chaoY:0 }, 10, 0, 0.3, 6); return !r.pousar && r.y === 0.3; })());
  t('saltando da plataforma sobre chão mais baixo: REBASE (lancY=0, extra = pés − 0) e depois pousa', (function(){ const a = A(T, { lancY:1.2, chaoY:1.2 }, 1, 0, 0.6, -2); const b = A(T, { lancY:a.lancY, chaoY:a.chaoY }, 1, 0, 0, -6); return a.rebase && Math.abs(a.extra - 1.8) < 1e-9 && a.lancY === 0 && b.pousar && b.y === 0; })());
  t('sobre o vazio: segue o arco sem pousar nem rebase', (function(){ const r = A(T, { lancY:0, chaoY:0 }, 30, 0, 0.5, -3); return !r.pousar && !r.rebase && r.y === 0.5; })());
  t('entradas inválidas / sem terreno não geram NaN', (function(){ const a = A(null, { lancY:1, chaoY:1 }, 0, 0, 0.5, 1), b = A(T, null, NaN, NaN, NaN, NaN); return a.y === 1.5 && Number.isFinite(b.y); })());
  const f = R.filter(function(x){ return !x.ok; }); return { total:R.length, ok:R.length - f.length, falhas:f, resultados:R };
}
//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
function santuarioCriaturasTickV375(R, dt, ax, az, ay){
  if(!R || R.descartado) return 0; const C = SANTUARIO_CRIATURAS_CFG_V375; dt = Math.min(Math.max(dt, 0), 0.05); R.frame++; const sujo = { cil:false, cx:false, cap:false, cri:false }, sujoC = { cil:false, cx:false, cap:false, cri:false }; let n = 0;
  for(let i = 0; i < R.criaturas.length; i++){
    const c = R.criaturas[i], d = Math.hypot(ax - c.x, az - c.z); c.acc += dt; c.ativa = d <= C.raioAtiva; if(!c.ativa) continue; if(d > C.raioLonge && (R.frame + i) % 3) continue;
    santuarioCriaturaPassoV375(c, c.acc, ax, az, ay); c.acc = 0; n++; if(c.imp){ R.imp = c.imp; c.imp = null; }
    const cy = Math.cos(c.ry), sy = Math.sin(c.ry);
    for(let k = 0; k < c.slots.length; k++){ const sl = c.slots[k], prim = santuarioCriaturaPoseV375(c, k, R.tmp), o = R.tmp, a = R.malhas[prim].instanceMatrix.array, b = sl.g * 16;
      a[b] = cy * o[3]; a[b + 1] = 0; a[b + 2] = -sy * o[3]; a[b + 3] = 0; a[b + 4] = 0; a[b + 5] = o[4]; a[b + 6] = 0; a[b + 7] = 0; a[b + 8] = sy * o[5]; a[b + 9] = 0; a[b + 10] = cy * o[5]; a[b + 11] = 0;
      a[b + 12] = c.x + o[0] * cy + o[2] * sy; a[b + 13] = c.y + o[1]; a[b + 14] = c.z - o[0] * sy + o[2] * cy; a[b + 15] = 1; sujo[prim] = true;
      if(sl.rgb && Math.abs(c.cam - c.camW) > 0.004){ const ca = R.malhas[prim].instanceColor, w = c.cam; if(ca){ const q = sl.g * 3; ca.array[q] = sl.cam[0] + (sl.rgb[0] - sl.cam[0]) * w; ca.array[q + 1] = sl.cam[1] + (sl.rgb[1] - sl.cam[1]) * w; ca.array[q + 2] = sl.cam[2] + (sl.rgb[2] - sl.cam[2]) * w; sujoC[prim] = true; } } }
    if(c.esp === 'camaleonix') c.camW = c.cam;
  }
  for(const k in sujo) if(sujo[k]) R.malhas[k].instanceMatrix.needsUpdate = true; for(const k in sujoC) if(sujoC[k] && R.malhas[k].instanceColor) R.malhas[k].instanceColor.needsUpdate = true; R.ativas = n; return n;
}
/* [6] Colisão: círculos vivos das criaturas sólidas (Trombito, Cristalga). */
function santuarioCriaturasColisoesV375(R){ const o = []; if(!R || R.descartado) return o; for(let i = 0; i < R.criaturas.length; i++){ const c = R.criaturas[i]; if(c.rs > 0 && Number.isFinite(c.x + c.z)) o.push({ x:c.x, z:c.z, r:c.rs }); } return o; }
/* [6] Impacto pendente no jogador (consome): { x, z, forca } ou null. */
function santuarioCriaturasImpactoV375(R){ if(!R || R.descartado || !R.imp) return null; const i = R.imp; R.imp = null; return i; }
/* [6] Ataque do jogador em cone: acerta as criaturas dentro do alcance/ângulo. Devolve [{ id, esp, ok, motivo }]. */
function santuarioCriaturasAtingirV375(R, x, z, ang, alcance, meio){
  const out = []; if(!R || R.descartado || ![x, z, ang, alcance, meio].every(Number.isFinite)) return out;
  R.criaturas.forEach(function(c){ const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), r = c.rs || 0.8; if(d - r > alcance) return; let df = Math.atan2(dx, dz) - ang; df = Math.atan2(Math.sin(df), Math.cos(df)); if(d > r && Math.abs(df) > meio + Math.asin(Math.min(1, r / d))) return; const q = santuarioCriaturaAtingirV375(c, x, z); out.push({ id:c.id, esp:c.esp, ok:q.ok, motivo:q.motivo }); });
  return out;
}
/* [6b] SOCO DO JOGADOR NO REFÚGIO → API de acerto das criaturas. Ponte chamada por executarSoco (módulo). ?santuarioSoco=off = como na 6a. */
const SANTUARIO_SOCO_CFG_V375 = Object.freeze({ meio:0.8, meioPesado:0.95, folga:0.4, avisoMs:2000 });
const _SANT_SOCO = { avisoT:-1e9, golpes:0, acertos:0, avisos:0, erros:0 };
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
const GUARDIOES_COMBATE_CFG_V375 = Object.freeze({ versao:1, tetoLuta:0.3, primeiraEspera:3, intervaloDecisao:0.25, invulEscudo:0.8, efeitoDur:0.6, msgDur:1.6, falhasMax:5 });
const _GC_V375 = { recarga:0, escudo:0, danoUsado:0, usos:0, acum:0, efeitos:[], escudoMalha:null, falhas:0, desligado:false, ultimoMotivo:'', ultimaHab:null, quadros:0 };
function guardioesCombateAtivoV375(busca){
  try{
    if(busca === undefined) busca = location.search;
    if(!guardioesAtivoV375(busca) || !ecosSeguirAtivoV375(busca)) return false;
    const v = (new URLSearchParams(busca).get('guardioesCombate') || '').toLowerCase(); return !(v === 'off' || v === '0' || v === 'false');
  }catch(e){ return true; }
}
/* PURA → { usar, motivo }. h = entrada da tabela; e = situação da luta (ver _guardioesCombateSituacao). Nunca lança. */
function guardioesCombateDecidirV375(h, e){
  const num = function(v){ return typeof v === 'number' && isFinite(v); };
  if(!h || !e || typeof h !== 'object' || typeof e !== 'object') return { usar:false, motivo:'sem-dados' };
  if(e.luta !== 'lutando') return { usar:false, motivo:'fora-da-luta' };
  if(!(num(e.vida) && e.vida > 0)) return { usar:false, motivo:'jogador-caido' };
  if(num(e.recarga) && e.recarga > 0) return { usar:false, motivo:'recarga' };
  const st = e.chefeEstado;
  if(h.tipo === 'cura'){
    if(!num(e.vidaMax) || !(e.vidaMax > 0)) return { usar:false, motivo:'sem-dados' };
    return e.vida <= e.vidaMax * h.limiar ? { usar:true, motivo:'ok' } : { usar:false, motivo:'vida-alta' };
  }
  if(!st || st === 'dormindo' || st === 'derrotado') return { usar:false, motivo:'chefe-inativo' };
  if(h.tipo === 'escudo'){
    if(num(e.escudo) && e.escudo > 0) return { usar:false, motivo:'ja-ativo' };
    return (st === 'alerta' || st === 'perseguindo' || st === 'telegrafando' || st === 'atacando') ? { usar:true, motivo:'ok' } : { usar:false, motivo:'sem-ameaca' };
  }
  if(!num(e.distBorda) || !(e.distBorda <= h.alcance)) return { usar:false, motivo:'longe' };
  if(h.tipo === 'retardo') return (st === 'alerta' || st === 'perseguindo') ? { usar:true, motivo:'ok' } : { usar:false, motivo:'sem-ameaca' };
  if(h.tipo === 'dano'){
    if(st !== 'exausto') return { usar:false, motivo:'nao-vulneravel' };
    if(e.protegido || e.esmagado) return { usar:false, motivo:'protegido' };
    if(!num(e.hp) || !num(e.hpMax) || !(e.hpMax > 0)) return { usar:false, motivo:'sem-dados' };
    if(e.hp - h.valor < 1) return { usar:false, motivo:'golpe-final-e-do-jogador' };
    const teto = Math.max(1, Math.floor(e.hpMax * GUARDIOES_COMBATE_CFG_V375.tetoLuta));
    if((num(e.danoUsado) ? e.danoUsado : 0) + h.valor > teto) return { usar:false, motivo:'teto-da-luta', teto:teto };
    return { usar:true, motivo:'ok' };
  }
  return { usar:false, motivo:'tipo-invalido' };
}
function _gcEfeitoAnel(x, y, z, cor, raioMax){
  const c = ARENA_CHEFES.cena; if(!c) return;
  const geo = new THREE.RingGeometry(0.35, 0.5, 32), mat = new THREE.MeshBasicMaterial({ color:cor, transparent:true, opacity:0.85, side:THREE.DoubleSide, depthWrite:false });
  const mesh = new THREE.Mesh(geo, mat); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y + 0.08, z); c.add(mesh);
  _GC_V375.efeitos.push({ mesh:mesh, t:0, raioMax:raioMax || 3 });
}
function _gcEfeitoRemover(e){ try{ if(e.mesh.parent) e.mesh.parent.remove(e.mesh); e.mesh.geometry.dispose(); e.mesh.material.dispose(); }catch(_){} }
function _gcEfeitosPasso(delta){
  const L = _GC_V375.efeitos, dur = GUARDIOES_COMBATE_CFG_V375.efeitoDur;
  for(let i = L.length - 1; i >= 0; i--){
    const e = L[i]; e.t += delta; const k = Math.min(1, e.t / dur);
    e.mesh.scale.setScalar(1 + k * (e.raioMax / 0.5 - 1)); e.mesh.material.opacity = 0.85 * (1 - k);
    if(k >= 1){ _gcEfeitoRemover(e); L.splice(i, 1); }
  }
}
function _gcEscudoMalhaRemover(){ const m = _GC_V375.escudoMalha; _GC_V375.escudoMalha = null; if(!m) return; try{ if(m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); }catch(_){} }
//<<< FIM DO TRECHO ORIGINAL 49

export { CS_NPC_TOM_RESP, animacaoNpcSubmersoCS, _csCorAguaVivaCalma, _csCorAguaVivaPerigo, aplicarPoseAguaVivaCS, poseEngolidorCS, nadadeiraEngolidorCS, caudaEngolidorCS, bolhaEngolidorCS, aplicarPoseEngolidorCS, poseSerpenteCS, aplicarCorpoSerpenteCS, golpearEngolidorCS, _csIaGuarMudarFase, poseVisualGuardiaoCS, validarLayoutOceanoOC, _krArvMateriais, _krArvConstruirChunk, krArvNarrSpecBroto, krArvGuardPodeEnfrentar, krArvGuardFase, krArvGuardProgresso, krArvGuardObjetivo, krArvGuardPadrao, preencherTerrenoOC, _ocIndicesTerreno, criarTerrenoOceanoOC, OC_TERRENO_ORCAMENTO_MS, _ocAgora, atualizarTerrenoOceanoOC, instanciasGrupoFloraOC, candidatosEventoOC, posicaoEventoOC, criarEventoOC, intensidadeEventoAmbientalOC, _ocEvaH, raiosDeLuzEventoOC, brilhoPontosEventoOC, bolhasColunaEventoOC, validarMinibossOC, _ocSvDesc, detectarDescobertasOC, validarFrutasMarinhasOC, _pm3AtualizarHud, validarConteudoPM4, validarArcosPM5, atualizarAnimalPM5, validarConteudoPM6, vagasTesouroPM6, validarConteudoPM7, vagasTesouroPM7, validarConteudoPM8, vagasTesouroPM8, validarConteudoPM9, vagasTesouroPM9, validarConteudoPM10c, _ocTbFaixaProf, _ocTbPisoAdiante, _ocTbNovoAlvo, _ocTbMover, _ocTbPontoDeFuga, validarTubaroesOC, validarCardumesOC, _ocCrFaixaZona, _ocCrChao, resumoEcossistemaOC, CS_CHUVA_INT_MIN, CS_CHUVA_DUR_MIN, CS_CHUVA_PROB_BASE, CS_FATOR_SOLO_ESCOA, avaliarEventoCavernaChuvaCS, faseEventoChuvaCS, correnteSuperficieTotalCS, geoPuffNuvemCastelo, criarNuvemImensaEscura, nuvemImensaCastelo, hubChefeGeometriasGVentos, hubChefeCriarMalhaGVentos, hubChefeAplicarPoseGVentos, hubChefeGeometriasGRaizes, hubChefeCriarMalhaGRaizes, hubChefeAplicarPoseGRaizes, hubTriboCoracaoCriar, hubTriboCoracaoDesenhar, hubSerpAtualizar3, hubSerpCabecaMundo, hubInBotao, hubInCine, ch6SerpVisualAtordoada, hubLeoIr, hubLeoIniciar, hubCvBalao, hubCvDescartarBalao, hubCvDizer, hubCvMontarSala, interromperPorDanoV375, interromperGolpeV375, escolherAlvoAssistidoArcoE5, _ecosMordisco, _ecosRubi, _ecosTinta, _ecosGlub, _ecosFaisca, testarSantuarioSaltoV375, santuarioCriaturasTickV375, santuarioCriaturasColisoesV375, santuarioCriaturasImpactoV375, santuarioCriaturasAtingirV375, SANTUARIO_SOCO_CFG_V375, _SANT_SOCO, GUARDIOES_COMBATE_CFG_V375, _GC_V375, guardioesCombateAtivoV375, guardioesCombateDecidirV375, _gcEfeitoAnel, _gcEfeitoRemover, _gcEfeitosPasso, _gcEscudoMalhaRemover };
concluir('lote-folha-20', __t0);
