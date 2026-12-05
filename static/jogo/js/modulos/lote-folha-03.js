// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-03');
//>>> TRECHO ORIGINAL 1
const PM4_CFG = Object.freeze({
  garantidas: Object.freeze(['caranguejo', 'lagosta']),
  raioAcao: 2.8, raioCancelar: 4.8, entradaMin: 16, separacao: 5, distFruta: 4.5, distTesouro: 4, tentativas: 24, alturaPremio: 0.7, chanceRaro: 0.35,
  planos: Object.freeze({
    caranguejo: Object.freeze([{ tipo: 'monte', dist: [5, 10] }, { tipo: 'monte', dist: [8, 15] }, { tipo: 'coral_duro', dist: [6, 12] }]),
    lagosta: Object.freeze([{ tipo: 'rocha_pequena', dist: [5, 11] }, { tipo: 'variavel', dist: [7, 14] }])
  }),
  variavel: Object.freeze(['alga_grossa', 'bau_trancado']),
  tipos: Object.freeze({
    monte:         Object.freeze({ formas: Object.freeze(['caranguejo']), rotulo: '⛏️ [E] Escavar', tempo: 0.9, golpes: 1, R: 0.9, solido: false, colR: 0, colY: 0, cor: 0xffffff, fx: 0xe8d49a, msg: '⛏️ Você achou um tesouro enterrado!' }),
    coral_duro:    Object.freeze({ formas: Object.freeze(['caranguejo']), rotulo: '🦀 [E] Quebrar', tempo: 0.45, golpes: 2, R: 1.3, solido: true, colR: 1.0, colY: 0.8, cor: 0xffffff, fx: 0xd070b0, msg: '🦀 O coral duro quebrou!' }),
    rocha_pequena: Object.freeze({ formas: Object.freeze(['lagosta']), rotulo: '🦞 [E] Golpear', tempo: 0.4, golpes: 2, R: 1.1, solido: true, colR: 0.85, colY: 0.6, cor: 0xffffff, fx: 0x8a929b, msg: '🦞 A rocha se partiu!' }),
    alga_grossa:   Object.freeze({ formas: Object.freeze(['lagosta']), rotulo: '🦞 [E] Cortar', tempo: 0.4, golpes: 1, R: 1.3, solido: true, colR: 0.95, colY: 1.0, cor: 0xffffff, fx: 0x3f8f4a, msg: '🦞 A alga grossa foi cortada!' }),
    bau_trancado:  Object.freeze({ formas: Object.freeze(['lagosta']), rotulo: '🦞 [E] Golpear', tempo: 0.4, golpes: 1, R: 0.9, solido: true, colR: 0.8, colY: 0.45, cor: 0xffffff, fx: 0xc9a227, msg: '🦞 O baú trancado abriu!' })
  }),
  corrente: Object.freeze({ fraca: 0.15, media: 0.5, forte: 1 }),   /* fator que SOBRA da corrente para o caranguejo (limites de mag: 1,2 e 2,8 = os estados do jogo) */
  brilhos: 2, fx: 12, fxDur: 0.8, ladoVel: 8,
  audio: Object.freeze({ escavar: 'pm_escavar', golpe: 'pm_golpe_pinca', quebrar: 'pm_quebrar', tesouro: 'pm_tesouro_enterrado' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM4_PECAS = Object.freeze({   /* raio ~1 u por unidade de escala; base em y=0 (chao); 'e' s = raios, 'c' s = lados, 'k'/'y' s=[raio,altura,raio] */
  monte: [{ t: 'e', p: [0, 0, 0], s: [1, 0.38, 1], cor: 0xe6d29a }, { t: 'e', p: [0.55, 0, 0.3], s: [0.3, 0.16, 0.3], cor: 0xd4bd80 }, { t: 'e', p: [-0.5, 0, -0.35], s: [0.25, 0.13, 0.25], cor: 0xd4bd80 }, { t: 'e', p: [0, 0.24, 0], s: [0.35, 0.12, 0.35], cor: 0xf3e2b0 }],
  coral_duro: [{ t: 'e', p: [0, 0.1, 0], s: [1, 0.5, 1], cor: 0xa95a9a }, { t: 'k', p: [0.3, 0.1, 0.1], s: [0.38, 1.6, 0.38], cor: 0xd070b0 }, { t: 'k', p: [-0.35, 0.1, -0.15], s: [0.32, 1.25, 0.32], cor: 0xc062a2 }, { t: 'k', p: [0, 0.1, -0.4], s: [0.3, 1.0, 0.3], cor: 0xe08ac0 },
    { t: 'e', p: [0.3, 1.7, 0.1], s: [0.14, 0.14, 0.14], cor: 0xffffff }, { t: 'e', p: [-0.35, 1.35, -0.15], s: [0.12, 0.12, 0.12], cor: 0xffffff }],
  rocha_pequena: [{ t: 'e', p: [0, 0.4, 0], s: [1, 0.75, 0.9], cor: 0x7d8590 }, { t: 'e', p: [0.6, 0.2, 0.3], s: [0.5, 0.4, 0.5], cor: 0x6e7680 }, { t: 'e', p: [-0.5, 0.25, -0.3], s: [0.45, 0.35, 0.5], cor: 0x8a929b }, { t: 'e', p: [0.1, 0.9, 0.1], s: [0.35, 0.18, 0.3], cor: 0x4f9a6a }],
  alga_grossa: [{ t: 'e', p: [0, 0.05, 0], s: [0.6, 0.18, 0.6], cor: 0x2f6f3a }, { t: 'k', p: [0, 0, 0], s: [0.3, 2.1, 0.3], cor: 0x3f8f4a }, { t: 'k', p: [0.4, 0, 0.1], s: [0.26, 1.7, 0.26], cor: 0x4aa056 }, { t: 'k', p: [-0.4, 0, -0.1], s: [0.26, 1.8, 0.26], cor: 0x37803f }, { t: 'k', p: [0.05, 0, -0.42], s: [0.24, 1.5, 0.24], cor: 0x4aa056 }],
  bau_trancado: [{ t: 'c', p: [0, 0.4, 0], s: [1.5, 0.8, 1.0], cor: 0x8a5a2b }, { t: 'c', p: [0, 0.88, 0], s: [1.56, 0.2, 1.06], cor: 0x6e451f }, { t: 'c', p: [0, 0.45, 0], s: [0.26, 0.9, 1.08], cor: 0xc9a227 }, { t: 'c', p: [0.55, 0.45, 0], s: [0.16, 0.9, 1.08], cor: 0xb8901f }, { t: 'c', p: [-0.55, 0.45, 0], s: [0.16, 0.9, 1.08], cor: 0xb8901f }]
});
const PM4 = { resistindo: false, itens: 0, golpes: 0, aberturas: 0, cancelamentos: 0, erro: false };
const PM4A = { ativa: false, alvo: null, tipo: null, t: 0, dur: 0 };   /* acao em andamento (so uma) */
const PM4V = { lado: 0, t: 0 };
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const PM6_CFG = Object.freeze({
  garantidas: Object.freeze(['caranguejo', 'lagosta', 'tubarao', 'golfinho', 'polvo', 'lula']),
  nuvem: Object.freeze({
    polvo: Object.freeze({ R: 4.5, dur: 5.5, recarga: 4, puffs: 14, cores: Object.freeze([0xb04aff, 0xff4ad8, 0x4ab0ff]) }),
    lula:  Object.freeze({ R: 3.2, dur: 3.5, recarga: 0, puffs: 10, cores: Object.freeze([0xff4a9a, 0xff9a4a, 0xb04aff]) }),
    max: 3, cresce: 0.5, some: 1.0, opacidade: 0.5, avisoCd: 8
  }),
  jato: Object.freeze({ dur: 0.7, recarga: 1.0 }),
  passagem: Object.freeze({ raioLiga: 6, raioSolta: 3.8, raioEntrar: 1.3, dyEntrar: 1.8, entradaMin: 16, separacao: 6, distFruta: 4.5, distTesouro: 4, folga: 3.0, profMin: 3.5, declive: 1.0, tentativas: 24, alturaPremio: 0.7, chanceRaro: 0.35 }),
  plano: Object.freeze({ polvo: Object.freeze([Object.freeze({ tipo: 'grade', dist: Object.freeze([6, 12]) }), Object.freeze({ tipo: 'fenda', dist: Object.freeze([8, 15]) })]) }),
  tipos: Object.freeze({
    grade: Object.freeze({ formas: Object.freeze(['polvo']), ringR: 1.6, nCol: 8, colR: 0.7, camadas: Object.freeze([0.55, 1.7]), capY: 2.8, capR: 1.5, msg: '🐙 Você se espremeu pela grade!' }),
    fenda: Object.freeze({ formas: Object.freeze(['polvo']), ringR: 1.6, nCol: 8, colR: 0.7, camadas: Object.freeze([0.55, 1.7]), capY: 2.8, capR: 1.5, msg: '🐙 Você entrou pela fenda estreita!' })
  }),
  trilhaPasso: 0.045,
  audio: Object.freeze({ tinta: 'pm_tinta', jato: 'pm_jato_lula', espremer: 'pm_espremer', perdeu: 'pm_perdeu_alvo' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM6_MAXPUFFS = 14;
const PM6_PECAS = (function(){   /* base em y=0; 'y' s=[raio, altura, raio]; 'e' s=raios; as barras ficam em 16 angulos (as 8 colunas de colisao coincidem com as barras pares) */
  const grade = [], fenda = [];
  for(let k = 0; k < 16; k++){ const a = k / 16 * 6.2832; grade.push({ t: 'y', p: [+(Math.cos(a) * 1.6).toFixed(3), 0, +(Math.sin(a) * 1.6).toFixed(3)], s: [0.14, 2.6, 0.14], cor: k % 2 ? 0x6f7f8f : 0x7d8da0 }); }
  grade.push({ t: 'e', p: [0, 0.06, 0], s: [1.95, 0.16, 1.95], cor: 0x55606b }, { t: 'e', p: [0, 2.5, 0], s: [1.85, 0.34, 1.85], cor: 0x7a8ba0 }, { t: 'e', p: [0, 2.78, 0], s: [0.5, 0.25, 0.5], cor: 0x9fb0b8 },
    { t: 'e', p: [1.74, 0.9, 0.3], s: [0.17, 0.14, 0.17], cor: 0x9a6a3a }, { t: 'e', p: [-1.3, 1.6, 1.1], s: [0.15, 0.13, 0.15], cor: 0x9a6a3a }, { t: 'e', p: [0.4, 0.3, -1.75], s: [0.18, 0.15, 0.18], cor: 0x4f9a6a });
  for(let k = 0; k < 8; k++){ const a = k / 8 * 6.2832, x = +(Math.cos(a) * 1.6).toFixed(3), z = +(Math.sin(a) * 1.6).toFixed(3);
    fenda.push({ t: 'e', p: [x, 0.8, z], s: [0.85, 0.9, 0.85], cor: k % 2 ? 0x6e7680 : 0x7d8590 }, { t: 'e', p: [x, 1.8, z], s: [0.8, 0.6, 0.8], cor: k % 2 ? 0x58626b : 0x6e7680 }); }
  fenda.push({ t: 'e', p: [0, 2.35, 0], s: [1.9, 0.75, 1.9], cor: 0x7d8590 }, { t: 'e', p: [0.5, 3.0, 0.2], s: [0.6, 0.3, 0.55], cor: 0x4f9a6a }, { t: 'e', p: [0, 1.1, 1.82], s: [0.13, 0.75, 0.2], cor: 0x10141c });
  return Object.freeze({ grade: grade, fenda: fenda });
})();
const PM6 = { nuvens: 0, jatos: 0, perderam: 0, entradas: 0, desligadas: 0, religadas: 0, cancelamentos: 0, erro: false };
const PM6S = { t: 0, recarga: 0 };   /* jato restante, recarga (polvo: tinta; lula: jato) */
const PM6V = { t: 0, pulso: 0, inv: 0, sq: 0, dentro: false, ultimoToast: -99, seq: 0 };
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const PM7_CFG = Object.freeze({
  nucleo: Object.freeze(['caranguejo', 'lagosta', 'tubarao', 'golfinho']),
  rotativas: Object.freeze(['polvo', 'lula', 'tartaruga', 'caracol']),
  giro: Object.freeze({ dur: 0.9, golpeEm: 0.4, recarga: 1.0, raio: 3.4, rolar: 0.5, dests: Object.freeze([3.8, 3.2, 2.7]), offs: Object.freeze([0, 0.6, -0.6, 1.2, -1.2]), colFolga: 0.2 }),
  caracol: Object.freeze({ fatorVel: 0.55, fatorDano: 0.5, raioAcao: 2.8, raioCancelar: 4.8, raioRevela: 14, tempo: 1.2, avisoCd: 8 }),
  corrente: Object.freeze({ tartaruga: Object.freeze({ fraca: 0.3, media: 0.5, forte: 0.7 }), giro: 0.3, caracol: Object.freeze({ fraca: 0.25, media: 0.45, forte: 0.6 }) }),
  planos: Object.freeze({
    tartaruga: Object.freeze([{ tipo: 'casco_fragil', dist: [5, 11] }, { tipo: 'pedra', dist: [7, 14] }, { tipo: 'tampa', dist: [8, 15] }]),
    caracol: Object.freeze([{ tipo: 'toca', dist: [6, 12] }, { tipo: 'sedimento', dist: [5, 11] }, { tipo: 'sedimento', dist: [8, 15] }])
  }),
  entradaMin: 16, separacao: 5, distFruta: 4.5, distTesouro: 4, tentativas: 24, profMin: 2.5, alturaPremio: 0.7, chanceRaro: 0.35,
  tipos: Object.freeze({
    casco_fragil: Object.freeze({ formas: Object.freeze(['tartaruga']), R: 1.3, solido: true, colR: 1.0, colY: 0.75, fx: 0xe8bfae, msg: '🐢 O casco quebrou a parede frágil!' }),
    pedra:        Object.freeze({ formas: Object.freeze(['tartaruga']), R: 1.1, solido: true, colR: 1.0, colY: 0.9,  fx: 0x8a929b, msg: '🐢 A pedra rolou e liberou o baú!' }),
    tampa:        Object.freeze({ formas: Object.freeze(['tartaruga']), R: 1.2, solido: false, colR: 0, colY: 0.2,   fx: 0x5fe8c8, msg: '🐢 A placa rúnica acendeu!' }),
    toca:         Object.freeze({ formas: Object.freeze(['caracol']),   R: 1,   solido: false, plano: true, colR: 0, colY: 1.3, fx: 0xe6d29a, msg: '🐚 Você entrou na toca pequena!' }),
    sedimento:    Object.freeze({ formas: Object.freeze(['caracol']),   R: 0.9, solido: false, colR: 0, colY: 0.2,   fx: 0xcfe6d8, msg: '🐚 Você achou algo no fundo!', rotulo: '🐚 [E] Recolher' })
  }),
  toca: Object.freeze({ ringR: 1.5, nCol: 8, colR: 0.7, camadas: Object.freeze([0.5, 1.5]), capY: 2.4, capR: 1.4, declive: 1.0, folga: 3.0, profMin: 3.5 }),
  brilhos: 2, fx: 12, fxDur: 0.8,
  audio: Object.freeze({ giro: 'pm_giro_casco', quebrar: 'pm_casco_quebra', placa: 'pm_placa_runica', pedra: 'pm_pedra_rola', toca: 'pm_toca', recolher: 'pm_recolher_fundo', defesa: 'pm_casco_firme' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM7_PECAS = (function(){   /* raio ~1 u por unidade de escala (R); base em y=0; 'e' s=raios; 'c' s=tamanhos (centro em p); 'k'/'y' s=[raio, altura, raio] */
  const toca = [];
  for(let k = 0; k < 8; k++){ const a = k / 8 * 6.2832, x = +(Math.cos(a) * 1.5).toFixed(3), z = +(Math.sin(a) * 1.5).toFixed(3);
    toca.push({ t: 'e', p: [x, 0.7, z], s: [0.8, 0.8, 0.8], cor: k % 2 ? 0xd8bf86 : 0xe6d29a }, { t: 'e', p: [x, 1.6, z], s: [0.72, 0.55, 0.72], cor: k % 2 ? 0xc2a870 : 0xd8bf86 }); }
  toca.push({ t: 'e', p: [0, 2.15, 0], s: [1.8, 0.7, 1.8], cor: 0xe6d29a }, { t: 'e', p: [0.2, 2.75, 0.1], s: [0.55, 0.45, 0.5], cor: 0xffd24a }, { t: 'e', p: [0, 1.0, 1.72], s: [0.12, 0.7, 0.2], cor: 0x10141c });
  return Object.freeze({
    casco_fragil: [{ t: 'e', p: [0, 0.55, 0], s: [1.15, 0.6, 0.9], cor: 0xf2d6c8 }, { t: 'e', p: [0.55, 1.0, 0.1], s: [0.65, 0.5, 0.6], cor: 0xe8bfae }, { t: 'e', p: [-0.5, 1.05, -0.15], s: [0.6, 0.45, 0.55], cor: 0xf6e2d6 }, { t: 'e', p: [0, 1.5, 0], s: [0.5, 0.35, 0.45], cor: 0xe8bfae },
      { t: 'c', p: [0.1, 0.9, 0.78], s: [0.1, 0.9, 0.06], cor: 0x7a4a3a }, { t: 'c', p: [-0.35, 1.05, 0.7], s: [0.07, 0.6, 0.06], cor: 0x7a4a3a }, { t: 'k', p: [0.3, 1.7, 0.1], s: [0.14, 0.5, 0.14], cor: 0xffffff }],
    pedra: [{ t: 'e', p: [0, 0.95, 0], s: [1.05, 0.95, 1.0], cor: 0x8a929b }, { t: 'e', p: [0.3, 1.7, 0.2], s: [0.5, 0.2, 0.45], cor: 0x4f9a6a }, { t: 'e', p: [-0.2, 1.0, 0.95], s: [0.18, 0.18, 0.1], cor: 0xffd24a }, { t: 'e', p: [0.4, 0.7, 0.9], s: [0.14, 0.14, 0.1], cor: 0xffd24a },
      { t: 'c', p: [0, 0.05, -1.8], s: [0.5, 0.06, 1.6], cor: 0x6a5f4a }, { t: 'c', p: [0.7, 0.05, -1.5], s: [0.3, 0.06, 1.2], cor: 0x6a5f4a }],
    tampa: [{ t: 'y', p: [0, 0, 0], s: [1.0, 0.22, 1.0], cor: 0x2f6f6a }, { t: 'y', p: [0, 0.22, 0], s: [0.78, 0.08, 0.78], cor: 0x3f8f86 }, { t: 'e', p: [0, 0.34, 0], s: [0.22, 0.08, 0.22], cor: 0x5fe8c8 }, { t: 'c', p: [0, 0.3, 0], s: [0.14, 0.05, 1.1], cor: 0x5fe8c8 }, { t: 'c', p: [0, 0.3, 0], s: [1.1, 0.05, 0.14], cor: 0x5fe8c8 }],
    sedimento: [{ t: 'e', p: [0, 0.05, 0], s: [1, 0.2, 1], cor: 0xcfe6d8 }, { t: 'e', p: [0.4, 0.12, 0.2], s: [0.2, 0.14, 0.2], cor: 0xffd24a }, { t: 'e', p: [-0.35, 0.1, -0.3], s: [0.16, 0.12, 0.16], cor: 0xe0a82a }, { t: 'e', p: [0, 0.2, 0], s: [0.3, 0.08, 0.3], cor: 0xeaf6ef }],
    toca: toca
  });
})();
const PM7 = { resistindo: false, girando: false, giros: 0, aberturas: 0, empurroes: 0, recolhidos: 0, entradas: 0, defendidas: 0, cancelamentos: 0, erro: false };
const PM7S = { giro: 0, recarga: 0, aplicou: false };   /* tartaruga: tempo de giro restante, recarga, golpe ja aplicado neste giro */
const PM7A = { ativa: false, alvo: null, t: 0, dur: 0 };   /* caracol: recolher em andamento (so uma) */
const PM7V = { t: 0, slow: 0, dentro: false, ultimoToast: -99 };
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const PM8_CFG = Object.freeze({
  nucleo: Object.freeze(['caranguejo', 'lagosta', 'tubarao', 'golfinho']),
  rotativas: Object.freeze(['polvo', 'lula', 'tartaruga', 'caracol', 'peixe_lanterna', 'agua_viva']),
  luz: Object.freeze({ raioPassivo: 3.5, raio: 11, dur: 5, recarga: 2, fade: 0.35, nivelPassivo: 0.3, fogFator: 0.5, ambPiso: 0.95, hemiPiso: 0.8, cores: Object.freeze([0x5fe8ff, 0xff7ad8, 0xffe14a, 0x8aff8a]), ciclo: 1.1, haloOp: 0.1, luzinhas: 6, seguirRaio: 30, rondaR: 3.2, suave: 6 }),
  pulso: Object.freeze({ raio: 4.5, dur: 0.6, golpeEm: 0.15, recarga: 2.5, janela: 6, cargas: 2, nFx: 16, fxDur: 0.7 }),
  flutua: Object.freeze({ amp: 0.2, freq: 1.3 }),
  planos: Object.freeze({
    peixe_lanterna: Object.freeze([{ tipo: 'simbolo', dist: [5, 11] }, { tipo: 'sombra', dist: [7, 14] }, { tipo: 'simbolo', dist: [8, 15] }]),
    agua_viva: Object.freeze([{ tipo: 'cristal', dist: [5, 11] }, { tipo: 'porta', dist: [7, 14] }, { tipo: 'circuito', dist: [8, 15] }])
  }),
  entradaMin: 16, separacao: 5, distFruta: 4.5, distTesouro: 4, tentativas: 24, profMin: 2.5, alturaPremio: 0.7, chanceRaro: 0.35,
  tipos: Object.freeze({
    simbolo:  Object.freeze({ formas: Object.freeze(['peixe_lanterna']), R: 1.0, solido: false, colR: 0, colY: 0.2, luz: true, luzTempo: 1.0, fx: 0x5fe8ff, msg: '🐠 A luz revelou um símbolo oculto!' }),
    sombra:   Object.freeze({ formas: Object.freeze(['peixe_lanterna']), R: 1.0, solido: false, colR: 0, colY: 0.9, luz: true, luzTempo: 0.8, fx: 0xb8c8ff, msg: '🐠 A luz mostrou uma criatura invisível — ela fugiu e deixou um baú!' }),
    cristal:  Object.freeze({ formas: Object.freeze(['agua_viva']),      R: 0.95, solido: false, colR: 0, colY: 0.8, luz: false, fx: 0xff7ad8, msg: '🪼 O cristal acendeu!' }),
    porta:    Object.freeze({ formas: Object.freeze(['agua_viva']),      R: 1.3, solido: true,  colR: 1.0, colY: 0.9, luz: false, fx: 0xffe14a, msg: '🪼 A porta elétrica abriu!' }),
    circuito: Object.freeze({ formas: Object.freeze(['agua_viva']),      R: 1.1, solido: false, colR: 0, colY: 0.3, luz: false, fx: 0x8aa0ff, msg: '🪼 O circuito completou!' })
  }),
  brilhos: 2, fx: 12, fxDur: 0.8,
  audio: Object.freeze({ luz: 'pm_luz_lanterna', revela: 'pm_revelar', cardume: 'pm_cardume_atrai', pulso: 'pm_pulso_eletrico', cristal: 'pm_cristal', porta: 'pm_porta_eletrica', circuito: 'pm_circuito' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM8_PECAS = (function(){   /* raio ~1 u por unidade de escala (R); base em y=0; 'e' s=raios; 'c' s=tamanhos (centro em p); 'k'/'y' s=[raio, altura, raio] */
  return Object.freeze({
    simbolo: [{ t: 'y', p: [0, 0, 0], s: [1.0, 0.12, 1.0], cor: 0x2a3a6a }, { t: 'c', p: [0, 0.16, 0], s: [0.14, 0.06, 1.5], cor: 0x5fe8ff }, { t: 'c', p: [0, 0.16, 0], s: [1.5, 0.06, 0.14], cor: 0x5fe8ff }, { t: 'c', p: [0.5, 0.17, 0.5], s: [0.55, 0.05, 0.12], cor: 0xff7ad8 }, { t: 'e', p: [0, 0.22, 0], s: [0.26, 0.1, 0.26], cor: 0xffffff }],
    sombra: [{ t: 'e', p: [0, 0.9, 0], s: [0.75, 0.42, 0.34], cor: 0xb8c8ff }, { t: 'e', p: [0.78, 0.9, 0], s: [0.3, 0.4, 0.08], cor: 0xd4defc }, { t: 'e', p: [0, 1.35, 0], s: [0.25, 0.22, 0.06], cor: 0xd4defc }, { t: 'e', p: [-0.5, 1.0, 0.27], s: [0.1, 0.1, 0.06], cor: 0x10141c }, { t: 'e', p: [-0.5, 1.0, -0.27], s: [0.1, 0.1, 0.06], cor: 0x10141c }],
    cristal: [{ t: 'e', p: [0, 0.2, 0], s: [0.8, 0.25, 0.8], cor: 0x4a4a6a }, { t: 'k', p: [0, 0.2, 0], s: [0.28, 1.6, 0.28], cor: 0xff7ad8 }, { t: 'k', p: [0.45, 0.2, 0.1], s: [0.2, 1.0, 0.2], cor: 0xc08aff }, { t: 'k', p: [-0.4, 0.2, -0.1], s: [0.2, 1.2, 0.2], cor: 0xff9ae6 }],
    porta: [{ t: 'e', p: [0, 0.9, 0], s: [1.15, 0.95, 1.05], cor: 0x3a3a5a }, { t: 'c', p: [0, 0.9, 0], s: [0.1, 1.9, 1.7], cor: 0xffe14a }, { t: 'c', p: [0, 1.0, 0], s: [0.12, 0.1, 2.0], cor: 0xffe14a }, { t: 'e', p: [0, 1.0, 0.95], s: [0.16, 0.16, 0.16], cor: 0xff7ad8 }, { t: 'e', p: [0, 1.0, -0.95], s: [0.16, 0.16, 0.16], cor: 0xff7ad8 }],
    circuito: [{ t: 'y', p: [0, 0, 0], s: [1.15, 0.15, 1.15], cor: 0x2a2f4a }, { t: 'c', p: [0, 0.2, 0], s: [1.1, 0.05, 0.08], cor: 0x8aa0ff }, { t: 'e', p: [0.55, 0.38, 0], s: [0.28, 0.28, 0.28], cor: 0xff7ad8 }, { t: 'e', p: [-0.55, 0.38, 0], s: [0.28, 0.28, 0.28], cor: 0xff7ad8 }]
  });
})();
const PM8 = { luzes: 0, revelados: 0, abertos: 0, pulsos: 0, cargas: 0, descargas: 0, atraidos: 0, cancelamentos: 0, erro: false };
const PM8S = { luz: 0, recLuz: 0, pulso: 0, recPulso: 0, aplicou: false };   /* luz: tempo restante da luz forte; pulso: tempo restante do pulso */
const PM8V = { t: 0, k: 0, raio: 0, alterado: false, ultimoToast: -99 };
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function corCopaRedonda(){
  const r = Math.random();
  if(r < 0.32) return new THREE.Color().setHSL(0.01 + Math.random()*0.07, 0.72, 0.42 + Math.random()*0.12); // momiji vermelho/laranja
  if(r < 0.56) return new THREE.Color().setHSL(0.90 + Math.random()*0.06, 0.55, 0.74 + Math.random()*0.10); // sakura rosa
  if(r < 0.80) return new THREE.Color().setHSL(0.13 + Math.random()*0.03, 0.75, 0.55 + Math.random()*0.10); // ginkgo amarelo
  return new THREE.Color().setHSL(0.30 + Math.random()*0.06, 0.45, 0.28 + Math.random()*0.12); // verde arredondado (variedade de silhueta)
}
// Colisão com árvores do mundo — populada mais abaixo (bloco "ÁRVORES DO
// MUNDO"), mas declarada aqui (array vazio) porque OBSTACULOS_ESTATICOS
// (mais abaixo, seção de rochas) precisa dela já preenchida por CONCAT no
// momento em que roda — a população acontece antes daquele ponto do
// arquivo, só a declaração ficou aqui por clareza histórica.
const POSICOES_COLISAO_ARVORES = [];
// IMPORTANTE: `dummy` (THREE.Object3D reutilizável) é compartilhado por
// VÁRIOS sistemas de InstancedMesh mais abaixo (rochas, touceiras, flores,
// cogumelos pequenos) — preservado aqui mesmo após a remoção do antigo
// InstancedMesh de árvores, que também o usava.
const dummy = new THREE.Object3D();
// =====================================================================
// ESTAÇÕES DO ANO (NOVO — base para o Pomar/corte de árvores das
// próximas etapas; ver CHECKPOINT-v125.md). Progressão AUTOMÁTICA e
// ADITIVA: reaproveita `diaAtualJogo`, contador que o ciclo dia/noite já
// incrementa a cada volta completa (ver CICLO DIA/NOITE acima) — não foi
// preciso criar nenhum relógio novo. A cada DIAS_POR_ESTACAO dias de
// jogo, a estação avança sozinha (primavera → verão → outono → inverno →
// primavera...), tingindo as árvores instanciadas já existentes (copas
// cone e redondas) e preparando o terreno para as árvores frutíferas
// interativas da Etapa 2.
// =====================================================================
const ESTACOES_DO_ANO = ['primavera','verao','outono','inverno'];
// AJUSTADO (v277, pedido do usuário: "reduzir o tempo... das estações"):
// era 4 dias por estação (1 "ano" = 16 dias de jogo). Reduzido pela
// metade — agora 1 "ano" completo = 8 dias de jogo. Combinado com o
// ciclo dia/noite também mais rápido (VELOCIDADE_CICLO, acima), as
// estações mudam bem mais depressa em tempo real de jogo.
const DIAS_POR_ESTACAO = 2; // 1 "ano" completo = 8 dias de jogo
const NOMES_ESTACAO = {
  primavera: 'Primavera 🌸',
  verao: 'Verão ☀️',
  outono: 'Outono 🍂',
  inverno: 'Inverno ❄️',
};
// Paleta por estação: cor de copa (usada em lerp sobre a cor-base de cada
// árvore) e cor de tronco (aplicada a todas, já que o tronco é um único
// InstancedMesh/material compartilhado). Valores adaptados da referência
// de árvores frutíferas (deepseek_html_20260719_b8d418.html), mantendo a
// mistura com a cor-base para preservar a variedade "estilo Japão" já
// existente (sessão #56) em vez de substituir tudo por uma cor só.
const PALETA_ESTACAO_ARVORES = {
  primavera: { copa: new THREE.Color(0x5aae5a), tronco: 0x8b5a2b, mistura: 0.35 },
  verao:     { copa: new THREE.Color(0x3a8c3a), tronco: 0x7a4a2a, mistura: 0.30 },
  outono:    { copa: new THREE.Color(0xcc8844), tronco: 0x6a4a2a, mistura: 0.55 },
  inverno:   { copa: new THREE.Color(0x93a39c), tronco: 0x6a4a2a, mistura: 0.55 },
};
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const MODOS_JACARE = {
  quad:   { B:1.35, Hp:-1.10, off:-0.55, speed:1.6,  legAmp:0.50, armAmp:0.50, freq:7 },
  biped:  { B:0.08, Hp:-0.05, off:0,     speed:1.15, legAmp:0.60, armAmp:0.25, freq:5 },
  // Usado enquanto está parado conversando com o avatar (ver `falando`) —
  // postura ereta e parada, braço livre pro aceno de "gesture".
  parado: { B:0.08, Hp:-0.05, off:0,     speed:0,    legAmp:0.15, armAmp:0.10, freq:3 },
  // [NOVO v338] Nadando (submergindo/nadando/voltando do modo mergulho) —
  // corpo quase horizontal (B alto, como quad), pernas/braços viram
  // "remadas" (legAmp/armAmp altos, freq moderada), off bem negativo
  // porque a posição Y final não vem de alturaTerreno+off aqui (ver
  // profundidade aquática em atualizarJacares) — mantido só por
  // consistência de formato do objeto de blend.
  nadando: { B:1.30, Hp:-0.30, off:-1.0, speed:1.05, legAmp:0.55, armAmp:0.6, freq:4.2 }, // speed replicado de MERGULHO_JACARE.velNadar (definida mais abaixo, mantido em sincronia manualmente)
  // Flutuando parado na zona funda — quase sem remada, só um balanço leve.
  flutuando: { B:1.5, Hp:-0.5, off:-1.15, speed:0.1, legAmp:0.12, armAmp:0.12, freq:1.1 },
};
// [NOVO v338] Config centralizada da marcha procedural "natural" — pedido
// do usuário: "movimentos naturais como os de um humano... concentre os
// ajustes num objeto config". Tudo aqui é MULTIPLICADOR/amplitude aditiva
// aplicada em cima do blend já existente de MODOS_JACARE (nunca substitui
// B/Hp/off/speed/legAmp/armAmp/freq — só adiciona camadas de movimento
// secundário). Ajustar qualquer valor aqui afeta igualmente os modos quad
// e biped, e (com peso reduzido) o modo parado/gesto.
//   freqExtra     — Hz adicional somado à freq do modo (mais passadas/seg)
//   kneeAmp       — flexão do joelho (rad) na fase de balanço da perna
//   footLift      — elevação do pé (m, em escala de mundo) pra não deslizar
//   elbowBend     — "follow-through" do cotovelo/nadadeira (rad), com atraso de fase
//   elbowLag      — atraso de fase do cotovelo em relação ao ombro (rad)
//   hipSway       — rotação lateral extra do quadril por passada (rad)
//   shoulderTwist — contra-rotação sutil do tronco (torque quadril x ombro, rad)
//   bob           — multiplicador do bob vertical (absorção de impacto)
//   leanPorSpeed  — inclinação do tronco pra frente, proporcional à velocidade (rad por m/s)
//   headStabDamp  — constante de amortecimento do nivelamento/look-at da cabeça
//   blinkMin/Max  — intervalo (s) entre piscadas aleatórias
//   respirarAmp   — amplitude da respiração idle (peito/cabeça) quando parado
const WALK_JACARE = {
  freqExtra: 0,
  kneeAmp: 0.62,
  footLift: 0.16,
  elbowBend: 0.30,
  elbowLag: 0.55,
  hipSway: 0.06,
  shoulderTwist: 0.05,
  bob: 1.0,
  leanPorSpeed: 0.09,
  headStabDamp: 5,
  blinkMin: 2.5,
  blinkMax: 6.5,
  respirarAmp: 0.018,
};
// [NOVO v338] Config do tempo de leitura do balão de fala — pedido do
// usuário: "o balão NUNCA pode sumir antes de dar tempo de ler". Usado só
// pelo Jacaré (ver falarComJacare) — não altera o comportamento padrão de
// mostrarBalaoFala() pra outros NPCs/Lumi, que continuam com sua duração
// própria já calibrada em cada chamador.
//   cpsLeitura — caracteres por segundo assumidos de leitura
//   folga      — segundos extras somados depois da "boca parar" de falar
//   min/max    — piso e teto (s) pro tempo visível, não importa o texto
const DIALOGO_JACARE = { cpsLeitura: 12.5, folga: 2.5, min: 6, max: 25 };
// Calcula quanto tempo (ms) o balão deve ficar visível pra dar tempo de
// ler o texto — clamp(MIN,MAX, caracteres/CPS) + FOLGA, exatamente como
// pedido. `tempoFalaMs` (duração do gesto/boca mexendo) some com o balão
// visível OU antes, nunca depois — por isso a folga é somada por cima do
// tempo de leitura puro, não do tempo de fala.
function calcularTempoVisivelBalao(texto){
  const segundosLeitura = (texto ? texto.length : 0) / DIALOGO_JACARE.cpsLeitura;
  const clampado = Math.min(DIALOGO_JACARE.max, Math.max(DIALOGO_JACARE.min, segundosLeitura));
  return (clampado + DIALOGO_JACARE.folga) * 1000;
}
const jacares = [];
// [ALTERADO v334] MAX_JACARES 10→18 e CHANCE_JACARE_POR_LAGO 0.45→0.65 —
// pedido do usuário ("não encontrei nenhum jacaré... aumentar a
// quantidade no jogo"). Com 45% por lago e um número de lagos naturalmente
// limitado, era fácil o sorteio não colocar nenhum perto de onde o
// jogador passou a explorar primeiro. Ainda fica com alguma raridade (nem
// todo lago ganha um), só que bem mais provável de cruzar com um cedo.
// [v337] Mantido em 18 apesar do rig novo ser bem mais pesado (~40 meshes
// por instância contra ~6 antes) — ainda não dá pra saber se o celular do
// Rogério aguenta 18 rigs desse tamanho de uma vez (RAIO_CULLING_ENTIDADES
// já esconde os que ficam longe da câmera, o que ajuda). Se o FPS cair
// muito no teste de campo, o primeiro ajuste a tentar é reduzir este
// número antes de mexer em geometria.
const MAX_JACARES = 18;
const CHANCE_JACARE_POR_LAGO = 0.65; // nem todo lago ganha um — ainda especial, mas bem mais provável que antes
// [NOVO v340 — pedido do usuário: "criar % de chance deles aparecerem em
// cada lago, rio, água... e redistribuir de maneira que, à medida que o
// avatar explorar novos terrenos, novas áreas, eles apareçam ou não"]
// O jogo não tem um sistema de "rio" próprio — as fontes de água que
// existem de fato são: Lagos do mapa fixo (acima, sem mudança — o mapa
// fixo nunca descarrega, então "dinâmico" não se aplica ali), Pântano
// (bioma procedural, hábitat natural de jacaré — chance bem mais alta) e a
// costa Praia/Oceano (bioma procedural, água salgada — mais rara, mas
// incluída a pedido do usuário). Pântano e Praia/Oceano usam o MESMO
// padrão "efêmero" do Verme da Areia (ver talvezCriarTerritorioVermeAreia
// acima): o território nasce quando o chunk é carregado e some quando é
// descarregado — é isso que faz o jacaré "aparecer ou não" conforme o
// jogador explora terreno novo.
const PROB_JACARE_PANTANO_POR_CHUNK = 0.35; // pântano = hábitat natural, bem provável
const PROB_JACARE_PRAIA_POR_CHUNK = 0.12;   // costa salgada = mais raro
// Teto PRÓPRIO da população dinâmica, separado de MAX_JACARES (que só vale
// pra distribuição fixa da vila+lagos, decidida uma vez no carregamento) —
// evita que explorar muito pântano/costa acumule jacarés sem limite.
const MAX_JACARES_DINAMICOS = 10;
const jacaresPorChunk = new Map(); // chave do chunk -> `ent` do jacaré daquele chunk (no máx. 1 por chunk)
const JACARE_HP_MAX = 14;//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function sortearNovoAlvoAndarJacare(j){
  const ang = Math.random()*Math.PI*2;
  const r = Math.sqrt(Math.random()) * j.raioArea;
  j.alvoAndar.x = j.ancora.x + Math.cos(ang)*r;
  j.alvoAndar.z = j.ancora.z + Math.sin(ang)*r;
  j.tempoProximoAlvo = 10 + Math.random()*8; // teto de segurança: mesmo se nunca "chegar" (preso em algo), troca de alvo sozinho
}
function lerpAnguloJacare(a, b, k){
  let d = (b-a) % (Math.PI*2);
  if(d > Math.PI) d -= Math.PI*2;
  if(d < -Math.PI) d += Math.PI*2;
  return a + d*k;
}
// =====================================================================
// [NOVO v338] MODO MERGULHO — "o jacaré... nada pra mais adentro do
// oceano/lago". Pedido do usuário. Só se aplica a jacarés nascidos perto
// de um lago de verdade (`dadosJacare.lago` != null, ver criarJacareEm);
// o Jacaré fixo da vila nunca entra neste modo (sem água por perto).
//
// Reaproveita o mesmo sistema de água já usado pelos peixes: não existe
// "malha de lago" própria — o `malhaOceano` é um plano ÚNICO cobrindo o
// mapa inteiro em NIVEL_OCEANO; um "lago" é só uma depressão de terreno
// abaixo desse nível (ver LAGOS/agruparPontosLago). Por isso "nadar" aqui
// significa: mover o grupo pra uma altura fixa perto de NIVEL_OCEANO (em
// vez de alturaTerreno(x,z), que ficaria embaixo d'água), com profundidade
// controlada por `profundidadeAtual` (0=terra, 1=nadando/flutuando).
//
// NOTA HONESTA (documentada também no checkpoint): a peça do pedido
// original sobre "controls.target acompanha o jacaré" foi OMITIDA de
// propósito — `controls` é a câmera do AVATAR do jogador, não do Jacaré
// (que é uma criatura autônoma/NPC, não um personagem jogável neste hub).
// Mexer no alvo da câmera do jogador toda vez que um jacaré em algum canto
// do mapa decide mergulhar sequestraria a câmera dele sem motivo — isso
// quebraria o jogo, o oposto do pedido ("não quebre nada"). Mesma lógica
// pros botões/teclas ➕/M/4 de controle manual do mergulho: não existem
// porque o Jacaré não é controlado pelo jogador nesta versão do hub — o
// mergulho é 100% autônomo (ver `tempoProximoMergulho`), do mesmo jeito
// que o passeio quad/biped já era.
// =====================================================================
const MERGULHO_JACARE = {
  // Intervalo (s) entre um mergulho e o próximo, sorteado por indivíduo.
  intervaloMin: 25, intervaloMax: 60,
  // Quanto tempo (s) fica nadando/flutuando longe da margem antes de voltar.
  duracaoMin: 10, duracaoMax: 22,
  // Velocidades de nado (mundo/s, antes de FATOR_ESCALA_MUNDO).
  velNadar: 1.05,
  // Tempo (s) pra afundar/emergir na borda (rampa de profundidadeAtual).
  tempoTransicao: 1.3,
};
const geoParticulaAguaJacare = new THREE.SphereGeometry(0.15, 5, 5);
const matParticulaSplashJacare = new THREE.MeshBasicMaterial({ color:0xdff2ff, transparent:true, opacity:0.85 });
const matParticulaBolhaJacare = new THREE.MeshBasicMaterial({ color:0xeaffff, transparent:true, opacity:0.6 });
const POOL_PARTICULAS_AGUA_JACARE = [];
const MAX_PARTICULAS_AGUA_JACARE = 40;
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const CORES_FLOR = [0xff6f9e, 0xffd23f, 0xa06cf5, 0xff8c42, 0xffffff, 0xff4d6d];
const dummyRecurso = new THREE.Object3D();
// CORREÇÃO (sessão #37, BUG REAL CONFIRMADO): as 12 casas da vila (ver
// construirVila) ficam em posições fixas conhecidas, todas dentro do
// raio 8-150 onde os recursos coletáveis também podem nascer (ver
// chamadas de criarRecursoMundo logo abaixo). Como nada impedia um
// recurso de nascer bem perto (ou até colado) numa casa, e a prioridade
// de interação de `tentarInteragir()`/`atualizarPromptInteracaoGeral()`
// sempre coloca objetos (inclusive casas) ACIMA de recursos coletáveis
// na cadeia de decisão, um jogador tentando coletar um recurso nascido
// perto demais de uma casa acabava, na prática, entrando (e saindo) da
// casa sem conseguir nunca coletar o recurso — o toque no botão sempre
// resolvia pra "Entrar em Casa da Vila", nunca pra "Pegar Madeira/Pedra/
// Flor". Esta lista é declarada aqui (e não só dentro de construirVila)
// justamente pra poder ser consultada por criarRecursoMundo, que roda
// ANTES de construirVila() no fluxo de inicialização — construirVila()
// abaixo passou a reusar esta mesma constante, em vez de ter sua própria
// cópia local, pra nunca ficarem dessincronizadas.
// CORREÇÃO (sessão #43): as 8 casas "de borda" (as 4 dos cantos ficam como
// estavam) tinham distância mínima de ~8,94m até a casa de canto mais
// próxima — abaixo do mínimo de 10m combinado. Afastadas de 20→22 no eixo
// longo (mantendo o eixo curto em 8), a distância mínima real entre
// quaisquer duas casas passa a ser ~10,77m (canto x borda), verificado via
// harness Node isolado somando todas as C(12,2)=66 distâncias par a par.
// entre vizinhos, EXCETO os 4 cardeais puros (0°, 90°, 180°, 270°), que
// ficavam vazios entre pares de casas diagonais (ex.: entre (-22,-8) e
// (-8,-22) sobra um vão a oeste-sudoeste sem casa nenhuma). Preenchemos 3
// desses 4 vãos (norte, sul, leste — oeste fica de fora, reserva pra uma
// futura casa nº16) pros 3 NPCs de lore que ainda não tinham moradia
// (vova_clara, guarda1, guarda2 — ver MAPA_DONOS_CASA_VILA_CENTRAL).
// Raio escolhido (14, não 20+): resolvendo dist((0,r),(8,±22)) ≥ 10,77
// (mesmo mínimo já validado pras 12 originais) dá r ≤ 14,79 OU r ≥ 29,21
// — a segunda opção jogaria a casa pra fora de qualquer zona conhecida do
// mundo sem verificação prévia contra POIs distantes (Regra Fixa: mapear
// antes de posicionar), então ficamos no lado de dentro. Distância real
// mínima às 12 casas originais: 11,3m (folga de 0,53m sobre o mínimo).
// Distância ao NPC de profissão mais próximo do centro (~6m, ex. (0,8)
// pra (0,14)) é menor que o mínimo das 12 originais (~8,25m), mas houses
// não bloqueiam NPCs (só colisão do JOGADOR usa item.solido) — sem risco
// funcional, só nota de proximidade visual documentada aqui.
// NOVO (Etapa 4/9 — "distância maior entre elas"): as 15 posições abaixo
// são as coordenadas ORIGINAIS (pré-Etapa 4), preservadas como
// referência; a lista realmente usada é POSICOES_CASAS_VILA, gerada logo
// abaixo multiplicando cada uma por FATOR_ESPACAMENTO_CASAS_VILA. Motivo
// do fator: a casa agora tem o dobro do tamanho (FATOR_ESCALA_CASA=2,
// ver construirModeloMundo), então a folga real entre elas (borda a
// borda) cairia pela metade se as posições continuassem as mesmas. Conta
// usada pra escolher 1.4: distância mínima original entre casas vizinhas
// era ~11,3 (ex. (-8,-22)↔(0,-14), ver nota histórica abaixo), com
// meia-largura antiga ~2 de cada lado → folga borda-a-borda de ~7,3.
// Com a casa 2x maior (meia-largura ~4), pra manter a MESMA folga de
// ~7,3 a nova distância mínima entre centros precisaria ser ~15,3 —
// 11,3 * 1,4 ≈ 15,8, cobre com uma pequena margem extra. Aplicado por
// multiplicação direta de x/z (mantém o mesmo desenho/simetria do
// anel de casas ao redor da fogueira central, só "empurrando" tudo
// pra fora na mesma proporção).
// NOVO (sessão de 7/9/26 — pedido do Rogério: "aumentar a distância
// entre as casas da vila principal em 4 vezes a distância atual"):
// FATOR_ESPACAMENTO_CASAS_VILA multiplicado por 4 (1.4 → 5.6). Como
// POSICOES_CASAS_VILA é usada tanto pelas ruas (criarTrechoRuaCalcada,
// calculadas ao vivo por Math.hypot a partir das posições reais) quanto
// pela exclusão de recursos perto de casa (pertoDemaisDeCasa) e pela
// atribuição de dono por índice (MAPA_DONOS_CASA_VILA_CENTRAL, que só
// depende da ORDEM do array, não das coordenadas), o aumento de
// distância se propaga sozinho pra tudo isso sem precisar tocar em mais
// nada — ruas ficam mais compridas automaticamente, ligações entre
// casas vizinhas continuam corretas (recalculadas por distância real a
// cada carga do mundo).
// ATENÇÃO (RESOLVIDO na sessão seguinte, ver muralhaPos mais abaixo em
// construirVila): `muralhaPos` (postes da cerca/muralha da vila) usava
// coordenadas FIXAS, independentes deste fator — o Rogério confirmou
// que queria a muralha acompanhando; agora ela também é multiplicada
// por FATOR_ESPACAMENTO_CASAS_VILA. A praça central pavimentada (raio
// fixo 6) continua pequena perto da nova distância das casas — não foi
// pedida e segue sem alteração.
// NOVO (Etapa E2 da frente "Espaçamento Mínimo de 100 Unidades",
// 8/9/26): fator subiu de 5.6 para 9.3 — o par de casas mais próximo
// (distância original ~10,77) passa a ficar a ~100,2 de distância,
// cumprindo a exigência de 100 unidades mínimas entre QUALQUER
// casa/instituição do hub. Efeito colateral aceito conscientemente
// (decisão do Rogério): o raio externo do anel de casas ultrapassa
// LIMITE_MAPA_FIXO=200 — as casas mais externas passam a cair em
// terreno procedural (sem os elementos decorativos/autorais do mapa
// fixo). Muralha e praça seguem o mesmo fator automaticamente (sem
// longas sem flutuar.
const FATOR_ESPACAMENTO_CASAS_VILA = 9.3;
const POSICOES_CASAS_VILA_ORIGINAL = [
  { x: -12, z: -12 }, { x: 12, z: -12 }, { x: -12, z: 12 }, { x: 12, z: 12 },
  { x: -22, z: -8 }, { x: 22, z: -8 }, { x: -22, z: 8 }, { x: 22, z: 8 },
  { x: -8, z: -22 }, { x: 8, z: -22 }, { x: -8, z: 22 }, { x: 8, z: 22 },
  { x: 0, z: 14 }, { x: 0, z: -14 }, { x: 14, z: 0 }
];
const POSICOES_CASAS_VILA = POSICOES_CASAS_VILA_ORIGINAL.map(p => ({
  x: p.x * FATOR_ESPACAMENTO_CASAS_VILA,
  z: p.z * FATOR_ESPACAMENTO_CASAS_VILA
}));
/* [v375.232 · LOJA-x2] Fachada da Loja do HUB com K× o tamanho anterior (padrão 2; ?lojaK=1 volta ao original; faixa 1–3). Tudo em unidades de mundo escala junto. */
const HUB_LOJA_K = (function(){ try{ const m = /[?&]lojaK=([0-9.]+)/.exec(location.search); const v = m ? parseFloat(m[1]) : 2; return (v >= 1 && v <= 3) ? v : 2; }catch(e){ return 2; } })();
const HUB_LOJA_CFG = Object.freeze({
  seed: 7421, escala: 1.3 * HUB_LOJA_K, raioPegada: 4.7 * HUB_LOJA_K, raioLimpeza: 8.5 * HUB_LOJA_K, raioExclusaoRecursos: 12, distPorta: 6.4 * HUB_LOJA_K, variacaoMax: 1.1 * HUB_LOJA_K, distMinPraca: 16, margemRua: 0.8, distMinEntidade: 11, orcamentoTris: 9000,
  candidatos: Object.freeze([[-28, -1], [-29, -1], [-27, -1], [-30, -2], [-31, -2], [-26, 0], [-32, -2], [-34, -4]].map(function(c){ return Object.freeze(c); })),
  arco: Object.freeze({ raios: Object.freeze([26, 28, 30, 32, 34, 36, 38]), de: 160, ate: 200, passo: 5 }),
  // cogumelos de jardim no referencial da casa (+z = porta), em unidades de mundo: [x, z, raio, altura, inclinação]
  jardim: Object.freeze([Object.freeze([3.8 * HUB_LOJA_K, 4.4 * HUB_LOJA_K, 0.65 * HUB_LOJA_K, 0.85 * HUB_LOJA_K, 0.06]), Object.freeze([-3.9 * HUB_LOJA_K, 4.1 * HUB_LOJA_K, 0.55 * HUB_LOJA_K, 0.7 * HUB_LOJA_K, -0.07])]),
  cores: Object.freeze({ pedestal: 0x9C8B6E, base: 0xB8A27A, paredeTex: '#F2DDAE', pescoco: 0xE9B949, chapeuTopo: 0xF2573F, chapeuBase: 0xB62E1E, aro: 0x8E2A1B, lamelaTex: '#EBD7B5', saia: 0xE8D2AC, madeira: 0x9A7A58, porta: 0x1F9E8F, frisoPorta: 0x167A6E, ouro: 0xFFC83D, degrau: 0xB9AE98 })
});
const HUB_LOJA_EST = { ligado: true, construida: false, motivo: null, tentativas: 0, grupo: null, pivo: null, vidro: null, estrela: null, x: null, z: null, y: null, rotY: null, portaX: null, portaZ: null, origem: null, variacao: null, lote: null, tris: 0, rejeitados: [] };
// Raio de exclusão medido do CENTRO de cada casa: cobre a meia-largura
// da casa (~2, ~4 pós-Etapa 4 com FATOR_ESCALA_CASA=2) +
// RAIO_INTERACAO_OBJETO (3.5, medido da borda) + RAIO_INTERACAO_RECURSO
// (2.2) + uma margem de segurança — garante que os dois raios de
// interação nunca se sobrepõem de verdade. ATUALIZADO (Etapa 4/9 —
// "Casas: escala 2x"): 8 → 10, mesma lógica de antes só com a
// meia-largura nova (~4 em vez de ~2, +2 no total).
const RAIO_EXCLUSAO_RECURSO_PERTO_CASA = 10;
function pertoDemaisDeCasa(x, z){
  if(Math.hypot(x - HUB_LOJA_CFG.candidatos[0][0], z - HUB_LOJA_CFG.candidatos[0][1]) < HUB_LOJA_CFG.raioExclusaoRecursos) return true;
  return POSICOES_CASAS_VILA.some(c => Math.hypot(x-c.x, z-c.z) < RAIO_EXCLUSAO_RECURSO_PERTO_CASA);
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const texturaAura = (function(){
  const tam = 128;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  const grad = ctx.createRadialGradient(tam/2,tam/2,0,tam/2,tam/2,tam/2);
  grad.addColorStop(0, 'rgba(255,230,150,0.55)');
  grad.addColorStop(0.5, 'rgba(255,210,110,0.22)');
  grad.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,tam,tam);
  return new THREE.CanvasTexture(cv);
})();
// [NOVO v362 — pedido do usuário: "continua parecendo cilindro de luz"]
// Gradiente vertical (branco no meio, preto nas pontas) usado como
// `alphaMap` do tubo da auréola elemental (fogo/gelo, ver
// "AURÉOLA ELEMENTAR TEMPORÁRIA" mais abaixo). O tubo tinha bordas duras
// no topo/base (começava/terminava de repente perto dos pés/acima da
// cabeça) — isso, somado ao material de dupla face visto de raspão
// (duas camadas de parede translúcida somadas na silhueta), é o que lia
// como "cilindro de luz" de verdade. `alphaMap` multiplica a opacidade
// por pixel sem precisar de ShaderMaterial novo — simétrico, então não
// importa a orientação de flipY da textura.
const texturaGradienteAuraElemental = (function(){
  const larg = 8, alt = 128;
  const cv = document.createElement('canvas');
  cv.width = larg; cv.height = alt;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, alt);
  grad.addColorStop(0.00, 'rgba(255,255,255,0)');
  grad.addColorStop(0.24, 'rgba(255,255,255,1)');
  grad.addColorStop(0.76, 'rgba(255,255,255,1)');
  grad.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,larg,alt);
  return new THREE.CanvasTexture(cv);
})();
// =====================================================================
// COGUMELOS GIGANTES (colhíveis) — cortados com E, viram item no
// inventário e podem ser consumidos depois. Os dourados/marrons são bons
// (recompensa ao comer); os roxos brilhantes são venenosos (perigo real
// ao consumir, para dar peso à escolha educativa "nem tudo que reluz é
// seguro"). Diferente das flores/rochas (InstancedMesh), cada cogumelo
// gigante precisa ser removido/reaparecer individualmente, então usamos
// Meshes normais, como os cristais coletáveis.
// NOVO (v323 — item (a) do pedido pendente "Itens, Combate e Correções de
// Interface", ver CHECKPOINT v322 seção 8): cada entrada de
// ITENS_CONSUMIVEIS ganhou 3 campos novos, só leitura (nenhum código
// existente é afetado, pois nenhuma função antiga lia esses campos antes):
//   - descricao: texto curto pra exibir na Mochila/tooltip (item 4 do
//     pedido pendente).
//   - raridade: uma de 'comum' | 'incomum' | 'raro' | 'epico' | 'lendario'
//     — usada futuramente pra cor/borda do ícone na Mochila e pra decidir
//     frequência de spawn dos itens coletáveis do mundo.
//   - tempoUso: segundos que o consumo leva a se completar (0 = instantâneo,
//     como todos os itens de hoje). Itens futuros (Flor de Fogo/Gelo, Asas)
//     poderão usar um valor > 0 pra exigir uma animação de uso antes de
//     aplicar o efeito — a lógica de "esperar tempoUso segundos" ainda NÃO
//     existe em consumirItemInventario (fica para quando os itens 2-13
//     forem implementados); por ora este campo é só o dado, sem
//     comportamento novo ainda.
const ITENS_CONSUMIVEIS = {
  cogumelo_gigante:  { nome:'Cogumelo Gigante',   efeito:'bom', descricao:'Um cogumelo enorme e brilhante. Traz sorte ao ser consumido.', raridade:'comum', tempoUso:0 },
  cogumelo_venenoso: { nome:'Cogumelo Venenoso',  efeito:'ruim', descricao:'Cheiro estranho... melhor não comer, mas alguns arriscam.', raridade:'comum', tempoUso:0 },
  // NOVO (sessão #21): Asinha Mágica — pedido do usuário para que o voo só
  // ocorra ao USAR uma asinha guardada (antes, tocar nas asas mágicas no
  // mundo já dava voo instantâneo — ver atualizarAsasMagicas). Efeito
  // próprio ('voo') tratado à parte em consumirItemInventario, nunca cai no
  // ramo 'bom'/'ruim' de recompensa/penalidade aleatória.
  asinha_magica: { nome:'Asinha Mágica', efeito:'voo', descricao:'Uma asinha encantada. Concede alguns segundos de voo livre.', raridade:'raro', tempoUso:0 },
  // NOVO (Sistema de Nuvens/Queda — pedido do usuário, itens 3-4 do pedido
  // pendente): Asas de Reserva — efeito próprio 'planar', tratado à parte
  // em consumirItemInventario (mesmo espírito de 'voo'/'cura'/'plantar').
  // Só pode ser ativado enquanto o jogador está fisicamente sobre a Camada
  // de Nuvens dos Dragões (ver usarAsasReserva/jogadorNasNuvensDragaoAgora,
  // seção NUVENS SÓLIDAS DOS DRAGÕES) — fora dali o item não é consumido.
  asas_reserva: { nome:'Asas de Reserva', efeito:'planar', descricao:'Funciona sobre as Nuvens dos Dragões e durante qualquer queda — evita um pouso perigoso.', raridade:'incomum', tempoUso:0 },
  // mochila; o efeito usa os mesmos dispatchers de consumo e os mesmos
  // pipelines de movimento/dano/física existentes. Não há sistema paralelo.
  powerup_invencibilidade: { nome:'Estrela da Invencibilidade', efeito:'invencibilidade', duracaoPowerup:12, descricao:'Torna você imune a dano por 12 segundos.', raridade:'epico', tempoUso:0 },
  powerup_velocidade: { nome:'Raio de Velocidade', efeito:'velocidade', duracaoPowerup:15, multiplicadorPowerup:1.45, descricao:'Aumenta sua velocidade de movimento por 15 segundos.', raridade:'raro', tempoUso:0 },
  powerup_atravessar: { nome:'Fase Fantasma', efeito:'atravessar_estruturas', duracaoPowerup:8, descricao:'Permite atravessar estruturas sólidas por 8 segundos.', raridade:'epico', tempoUso:0 },
  powerup_peso: { nome:'Peso de Pedra', efeito:'peso', duracaoPowerup:12, multiplicadorPowerup:0.65, descricao:'Deixa o avatar mais pesado: mais estabilidade e salto menor.', raridade:'incomum', tempoUso:0 },
  powerup_super_salto: { nome:'Super Salto', efeito:'super_salto', duracaoPowerup:12, multiplicadorPowerup:1.55, descricao:'Aumenta o impulso vertical dos próximos saltos por 12 segundos.', raridade:'raro', tempoUso:0 },
  powerup_respiracao: { nome:'Fôlego Aquático', efeito:'respiracao_aquatica', duracaoPowerup:30, descricao:'Impede o consumo de oxigênio debaixo d’água por 30 segundos.', raridade:'raro', tempoUso:0 },
  // [NOVO — Etapa A6/10, "Ameaça: Planta Carnívora Universal", seção 18]
  // Item real do inventário, mesmo formato dos power-ups acima. Duração
  // EXATA de 10s (seção 16) e efeito próprio 'poder_estrela' (imunidade +
  // derrota instantânea — ver poderEstrelaAtivo/ehVulneravelPoderEstrela).
  // Limite de quantidade = 1 vem de LIMITES_MAX_ITEM_INVENTARIO (seção
  // 13), não daqui. Única fonte no mundo: a Flor Mágica (ver
  // nascerEstrelaMagicaDaFlor).
  estrela_magica: { nome:'Estrela Mágica', efeito:'poder_estrela', duracaoPowerup:10, descricao:'Produzida pela Flor Mágica. Concede 10s de imunidade e derrota instantânea de inimigos pequenos.', raridade:'lendario', tempoUso:0 },
  // NOVO (Etapa 3/5 do Pomar): fruta colhida ao cortar uma árvore
  // frutífera com fruto visível no momento do corte — mesmo efeito 'bom'
  // do cogumelo gigante (pequeno ganho de moedas ao consumir).
  fruta_pomar: { nome:'Fruta do Pomar', efeito:'bom', descricao:'Fruta fresca colhida de uma árvore do pomar. Vale algumas moedas.', raridade:'comum', tempoUso:0 },
  // NOVO (Etapa 2 — Sistema de Semente): frutas mais valiosas, colhidas ao
  // cortar árvores nascidas de Semente Rara/Lendária (ver
  // CONFIG_SEMENTE/plantarArvoreMundo). Mesmo efeito 'bom' da fruta_pomar,
  // mas com faixa de ganho maior (ver GANHO_CONSUMIVEL_BOM, logo abaixo).
  fruta_rara: { nome:'Fruta Rara', efeito:'bom', descricao:'Fruta de uma árvore nascida de Semente Rara. Vale mais moedas.', raridade:'raro', tempoUso:0 },
  fruta_lendaria: { nome:'Fruta Lendária', efeito:'bom', descricao:'Fruta raríssima de uma árvore lendária. Vale muitas moedas.', raridade:'lendario', tempoUso:0 },
  // NOVO (Etapa 2 — Sistema de Semente): as 3 Sementes compradas na
  // Galeria (categoria 'plantio') ficam no inventário como qualquer outro
  // item empilhável, mas com efeito PRÓPRIO 'plantar' — tocar no slot no
  // inventário não consome/dá recompensa na hora (diferente de
  // fruta/cogumelo), abre o Modo Construção pra escolher onde plantar (ver
  // iniciarModoPlantio, mais abaixo na seção Galeria/Modo Construção).
  semente_comum: { nome:'Semente Comum', efeito:'plantar', descricao:'Plante para cultivar uma árvore comum.', raridade:'comum', tempoUso:0 },
  semente_rara: { nome:'Semente Rara', efeito:'plantar', descricao:'Plante para cultivar uma árvore de frutos mais valiosos.', raridade:'raro', tempoUso:0 },
  semente_lendaria: { nome:'Semente Lendária', efeito:'plantar', descricao:'Plante para cultivar uma árvore lendária, rara de se ver.', raridade:'lendario', tempoUso:0 },
  // NOVO — Etapa 6/7 (Combinação de Flores de Fogo/Gelo). Pedido do
  // usuário: agora, além da auréola instantânea de 60s ao encostar na
  // flor (comportamento ANTIGO, intocado — ver coletarFlor), a flor
  // TAMBÉM vai pra mochila como item empilhável. Efeito PRÓPRIO
  // 'flor_combinavel' (nunca cai no ramo bom/ruim/cura/etc. de
  // consumirItemInventario): tocar no slot abre um modal pra escolher
  // combinar 2, 3 ou 4 flores do mesmo tipo de uma vez, trocando duração
  // por poder na Bola de Fogo/Gelo (ver abrirModalCombinarFlor/
  // confirmarCombinarFlor, seção MOCHILA).
  flor_fogo: { nome:'Flor de Fogo', efeito:'flor_combinavel', descricao:'Guarde para combinar 2, 3 ou 4 de uma vez e potencializar a Bola de Fogo.', raridade:'incomum', tempoUso:0 },
  flor_gelo: { nome:'Flor de Gelo', efeito:'flor_combinavel', descricao:'Guarde para combinar 2, 3 ou 4 de uma vez e potencializar a Bola de Gelo.', raridade:'incomum', tempoUso:0 },
  // [ECO E08.1] Flor do Dragão: solta por dragão afugentado. Tocar ativa 3 disparos TELEGUIADOS (60 s) contra dragões, com dano extra.
  flor_dragao: { nome:'Flor do Dragão', efeito:'flor_dragao', descricao:'Rara flor deixada por dragões. Ative: os próximos 3 disparos de fogo/gelo perseguem o dragão à frente (60 s).', raridade:'lendario', tempoUso:0 },
  // mochila, podendo ser fixados num slot da hotbar — mesmo padrão exato
  // da Semente (efeito 'plantar'): comprar via `comprarSemente` (ver
  // catálogo, `tipoColocacao:'consumivel'`) empilha na mochila; tocar no
  // slot (na mochila OU na hotbar, ver usarItemSlotHotbarSelecionado) usa
  // 1 unidade e abre o Modo Construção pra escolher onde colocar (efeito
  // próprio 'colocar_explosivo', tratado em consumirItemInventario
  // reaproveitando iniciarModoPlantio — 100% genérica apesar do nome).
  // Nome/descrição/raridade espelham o catálogo (CATALOGO_GALERIA) só
  // pra exibição consistente na mochila/hotbar.
  expl_barril_vermelho: { nome:'Barril Vermelho', efeito:'colocar_explosivo', descricao:'Barril de metal pintado de vermelho. Toque para posicionar.', raridade:'comum', tempoUso:0 },
  expl_dinamite:        { nome:'Dinamite',         efeito:'colocar_explosivo', descricao:'Feixe de 3 bastões com pavio. Toque para posicionar.', raridade:'comum', tempoUso:0 },
  expl_granada_ananas:  { nome:'Granada Ananás',   efeito:'colocar_explosivo', descricao:'Corpo serrilhado, pino de segurança. Toque para posicionar.', raridade:'raro', tempoUso:0 },
  expl_caixa_tnt:       { nome:'Caixa TNT',         efeito:'colocar_explosivo', descricao:'Caixote de madeira com símbolo TNT. Toque para posicionar.', raridade:'raro', tempoUso:0 },
  expl_mina_terrestre:  { nome:'Mina Terrestre',   efeito:'colocar_explosivo', descricao:'Disco baixo, quase enterrado. Toque para posicionar.', raridade:'comum', tempoUso:0 },
  expl_c4:              { nome:'C4',                efeito:'colocar_explosivo', descricao:'Bloco plástico cinza com detonador. Toque para posicionar.', raridade:'epico', tempoUso:0 },
  expl_bomba_relogio:   { nome:'Bomba-Relógio',    efeito:'colocar_explosivo', descricao:'Esfera preta com mostrador analógico. Toque para posicionar.', raridade:'epico', tempoUso:0 },
  expl_foguete_rpg:     { nome:'Foguete RPG',      efeito:'colocar_explosivo', descricao:'Ogiva com aletas traseiras. Toque para posicionar.', raridade:'epico', tempoUso:0 },
  expl_barril_quimico:  { nome:'Barril Químico',   efeito:'colocar_explosivo', descricao:'Barril amarelo com símbolo de risco. Toque para posicionar.', raridade:'comum', tempoUso:0 },
  expl_molotov:         { nome:'Molotov',           efeito:'colocar_explosivo', descricao:'Garrafa de vidro com pavio de pano. Toque para posicionar.', raridade:'comum', tempoUso:0 },
};
// NOVO (Etapa 2 — Sistema de Semente): faixa de ganho de moedas ao
// consumir cada fruta (efeito 'bom'), variando por tier — quanto mais
// rara a Semente que originou a árvore, mais vale a fruta colhida dela
// (pedido explícito do usuário: "cada fruto obtido possui valor monetário
// diferente, um mais valorizado do que o outro"). cogumelo_gigante mantém
// a faixa antiga (15-34) por trás do fallback default, sem mudança de
// comportamento pra ele.
const GANHO_CONSUMIVEL_BOM = {
  fruta_pomar: [15, 35],
  fruta_rara: [35, 60],
  fruta_lendaria: [70, 120],
};
// aumentar a vida do avatar". Antes, o efeito 'bom' (fruta_pomar,
// fruta_rara, fruta_lendaria, cogumelo_gigante) só dava moedas. Mantido o
// ganho de moedas (mudança aditiva, nada removido) e ACRESCENTADA cura de
// vida, usando a função já existente curarJogador (mesma reaproveitada
// pelo Cogumelo Azul/poções de cura). Faixas proporcionais à raridade de
// cada item (ver ITENS_CONSUMIVEIS acima para o campo `raridade`).
const GANHO_CURA_CONSUMIVEL_BOM = {
  cogumelo_gigante: [10, 20],
  fruta_pomar: [10, 20],
  fruta_rara: [20, 35],
  fruta_lendaria: [40, 65],
};
// NOVO — Etapa 11 (Sistema de Presentes ao Jacaré). O roteiro original
// citava Coelhos capturados + Frutas coletadas como itens presenteáveis;
// o jogo atual não tem sistema de CAPTURA de coelho (coelho é só fauna
// selvagem que foge, subtipo 'coelho' em FAUNA_ESPECIES — nunca vira item
// de mochila), então esta etapa usa só as 3 frutas já existentes no
// inventário (fruta_pomar/fruta_rara/fruta_lendaria — ver
// ITENS_CONSUMIVEIS acima), com ganho de confiança proporcional à
// raridade (mesmo espírito de GANHO_CONSUMIVEL_BOM/GANHO_CURA_CONSUMIVEL_BOM
// logo acima). Decisão de escopo documentada no checkpoint desta versão.
const GANHO_CONFIANCA_JACARE = { fruta_pomar: 1, fruta_rara: 2, fruta_lendaria: 3 };
const LIMIAR_CONFIANCA_JACARE_AMIGO = 3;
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function createShellFurMaterial(baseTex, furColor, layer, totalLayers=16){
  const h = layer / totalLayers;
  return new THREE.ShaderMaterial({
    uniforms:{
      baseTex:{value:baseTex},
      furColor:{value:new THREE.Color(furColor)},
      layer:{value:h},
      time:{value:0},
      wind:{value:new THREE.Vector2(0,0)},
      rage:{value:0}, // intensidade de fúria
      breath:{value:0} // respiração
    },
    vertexShader:`
      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      uniform float layer;
      uniform float time;
      uniform vec2 wind;
      uniform float breath;
      void main(){
        vUv = uv;
        vHeight = layer;
        // respiração expande o pelo
        float breathScale = 1.0 + breath*0.03*layer;
        vec3 pos = position*breathScale + normal * layer * 0.32;
        // vento em 2 frequências
        float windF = sin(time*0.9 + position.y*2.2)*0.022 + sin(time*2.3 + position.x*4.0)*0.012;
        pos.x += windF*layer + wind.x*layer*0.12;
        pos.z += cos(time*0.7 + position.x*1.8)*0.018*layer + wind.y*layer*0.12;
        vWorldPos = (modelMatrix * vec4(pos,1.0)).xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
      }
    `,
    fragmentShader:`
      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      uniform sampler2D baseTex;
      uniform vec3 furColor;
      uniform float rage;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
        vec2 u=f*f*(3.0-2.0*f);
        return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;
      }
      void main(){
        vec4 base = texture2D(baseTex, vUv);
        float n = noise(vUv*28.0);
        float density = 1.0 - vHeight*0.12;
        float furMask = step(0.10, n) * step(hash(vUv*40.0), density);
        float tip = smoothstep(0.0, 1.0, vHeight);
        float alpha = furMask * (1.0 - tip*0.55) * density;
        if(alpha < 0.12) discard;
        // self-shadowing simulado
        float selfShadow = 1.0 - tip*0.4 - (1.0-density)*0.3;
        vec3 col = mix(base.rgb, furColor, 0.4 + tip*0.3);
        col *= selfShadow;
        // glow de fúria nas pontas
        vec3 rageGlow = vec3(1.0,0.3,0.1) * rage * tip * 0.6;
        col += rageGlow;
        // escurece ponta do pelo (o mais próxima da pele)
        col *= 1.0 - tip*0.2;
        gl_FragColor = vec4(col, alpha*0.92);
      }
    `,
    transparent:true,
    depthWrite:false,
    side:THREE.DoubleSide
  });
}
function makeBaseTexture(base,dark,light){
  const s=512; const c=document.createElement('canvas'); c.width=c.height=s; const x=c.getContext('2d');
  // base com gradiente
  const g = x.createLinearGradient(0,0,s,s);
  g.addColorStop(0, base); g.addColorStop(0.5, dark); g.addColorStop(1, base);
  x.fillStyle = g; x.fillRect(0,0,s,s);
  // padrões de pelo simulando raízes
  for(let i=0;i<2000;i++){
    const px=Math.random()*s, py=Math.random()*s;
    const size = Math.random()*4+1;
    x.fillStyle = Math.random()>0.5 ? dark+'33' : light+'28';
    x.beginPath();
    x.ellipse(px,py, size, size*2.5, Math.random()*Math.PI, 0, Math.PI*2);
    x.fill();
  }
  // listras sutis
  for(let i=0;i<30;i++){
    x.strokeStyle = light+'18';
    x.lineWidth = Math.random()*3+1;
    x.beginPath();
    const y1 = Math.random()*s;
    x.moveTo(0,y1);
    x.quadraticCurveTo(s/2,y1+Math.random()*80-40, s, y1+Math.random()*60-30);
    x.stroke();
  }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(2,1.5); t.anisotropy=16; return t;
}
const VARIANTES_LOBO=[
  {id:'cinzento', base:'#8d867a', dark:'#4a443c', light:'#d8d1c0', fur:'#5c564e', eyes:0xff3300},
  {id:'negro', base:'#1c1c1c', dark:'#060606', light:'#3a3a3a', fur:'#0a0a0a', eyes:0xff0033},
  {id:'avermelhado', base:'#7e1c0a', dark:'#2a0805', light:'#c44a2a', fur:'#3a120a', eyes:0xffaa00},
  {id:'artico', base:'#e8f0f2', dark:'#b0c0c8', light:'#ffffff', fur:'#9ab0b8', eyes:0x66bbff},
  {id:'prata', base:'#c8ccd4', dark:'#6a707a', light:'#f0f4fa', fur:'#8a9098', eyes:0xbb77ff},
  {id:'branco', base:'#e8e2d4', dark:'#b8b0a0', light:'#fffdf4', fur:'#d8d0c0', eyes:0x66bbff},
];
function construirModeloLobo(variante){
  const v=VARIANTES_LOBO.find(x=>x.id===variante)||VARIANTES_LOBO[0];
  const baseTex=makeBaseTexture(v.base,v.dark,v.light);
  const matSkin=new THREE.MeshStandardMaterial({map:baseTex, roughness:0.88, metalness:0.02});
  const matDark=new THREE.MeshStandardMaterial({map:baseTex, color:new THREE.Color(v.dark), roughness:0.9});
  const matMuscle=new THREE.MeshStandardMaterial({color:0x6a1a1a, roughness:0.95}); // músculos visíveis
  const group=new THREE.Group();
  // CORPO BASE - anatomia aprimorada
  const bodyParts=[];
  const chest=new THREE.Mesh(new THREE.SphereGeometry(0.46,22,16), matSkin);
  chest.scale.set(0.95,0.88,1.22); chest.position.set(0,0.88,0.44); chest.castShadow=true;
  group.add(chest); bodyParts.push(chest);
  // Músculos peitorais visíveis
  const pecL=new THREE.Mesh(new THREE.SphereGeometry(0.18,12,8), matMuscle);
  pecL.scale.set(1,0.8,1.3); pecL.position.set(-0.22,0.82,0.52); group.add(pecL);
  const pecR=pecL.clone(); pecR.position.x=0.22; group.add(pecR);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.34,0.62,10,18), matSkin);
  torso.rotation.z=Math.PI/2; torso.position.set(0,0.86,0.02); torso.castShadow=true;
  group.add(torso); bodyParts.push(torso);
  const hips=new THREE.Mesh(new THREE.SphereGeometry(0.36,20,14), matSkin);
  hips.scale.set(1.08,0.88,1.02); hips.position.set(0,0.9,-0.50); hips.castShadow=true;
  group.add(hips); bodyParts.push(hips);
  // Costelas sutis
  for(let i=0;i<4;i++){
    const rib=new THREE.Mesh(new THREE.TorusGeometry(0.28,0.025,6,16,Math.PI), matMuscle);
    rib.position.set(0, 0.84+i*0.06, 0.12);
    rib.rotation.set(Math.PI/2,0,0);
    group.add(rib);
  }
  // SHELL FUR - 16 camadas em cada parte do corpo
  const shellLayers=[];
  bodyParts.forEach(mesh=>{
    for(let l=1;l<=16;l++){
      const mat=createShellFurMaterial(baseTex, v.fur, l, 16);
      const shell=mesh.clone(); shell.material=mat;
      shell.castShadow=false; shell.receiveShadow=false;
      shell.scale.setScalar(1.001);
      group.add(shell);
      shellLayers.push(mat);
    }
  });
  // PESCOÇO muscul muscul muscular
  const neckG=new THREE.Group(); neckG.position.set(0,0.96,0.64); group.add(neckG);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.38,0.58,18), matSkin);
  neck.rotation.x=Math.PI/2.4; neck.position.set(0,0.08,0.16); neck.castShadow=true;
  neckG.add(neck);
  // Juba mais densa com 14 camadas
  for(let l=1;l<=14;l++){
    const m=createShellFurMaterial(baseTex, v.dark, l, 14);
    const s=neck.clone(); s.material=m; s.scale.setScalar(1.03); neckG.add(s); shellLayers.push(m);
  }
  // CABEÇA - anatomia premium
  const head=new THREE.Group(); head.position.set(0,0.36,0.44); neckG.add(head);
  const skull=new THREE.Mesh(new THREE.SphereGeometry(0.32,24,18), matSkin);
  skull.scale.set(0.94,0.84,1.15); skull.castShadow=true; head.add(skull);
  // Focinho
  const muzzle=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.46,12,14), new THREE.MeshStandardMaterial({color:v.dark, roughness:0.92}));
  muzzle.rotation.x=Math.PI/2; muzzle.position.set(0,-0.06,0.62); muzzle.castShadow=true; head.add(muzzle);
  // Nariz úmido brilh
  const noseMat = new THREE.MeshStandardMaterial({color:0x050505, roughness:0.15, metalness:0.3, emissive:0x110000, emissiveIntensity:0.2});
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.068,14,12), noseMat);
  nose.position.set(0,0.012,0.92); nose.scale.set(1.6,0.95,0.85); head.add(nose);
  // Queixo
  const jawG=new THREE.Group(); jawG.position.set(0,-0.15,0.50); head.add(jawG);
  const jaw=new THREE.Mesh(new THREE.CapsuleGeometry(0.095,0.40,8,12), new THREE.MeshStandardMaterial({color:v.light, roughness:0.85}));
  jaw.rotation.x=Math.PI/2; jaw.position.set(0,0,0.13); jawG.add(jaw);
  // Presas afiadas
  const fangGeo=new THREE.ConeGeometry(0.026,0.20,8);
  const fangMat = new THREE.MeshStandardMaterial({color:0xfff8d0, roughness:0.3, metalness:0.2});
  [[-0.10,0.02,0.66],[0.10,0.02,0.66]].forEach(p=>{
    const f=new THREE.Mesh(fangGeo, fangMat);
    f.position.set(p[0],p[1],p[2]); f.rotation.x=Math.PI; head.add(f);
  });
  [[-0.09,-0.02,0.33],[0.09,-0.02,0.33]].forEach(p=>{
    const f=new THREE.Mesh(fangGeo, fangMat);
    f.position.set(p[0],p[1],p[2]); jawG.add(f);
  });
  // Dentes menores
  const smallFangGeo=new THREE.ConeGeometry(0.016,0.12,6);
  for(let i=0;i<4;i++){
    const f=new THREE.Mesh(smallFangGeo, fangMat);
    f.position.set(-0.06+i*0.04, -0.04, 0.55); jawG.add(f);
    const f2=f.clone(); f2.position.y=0.06; head.add(f2);
  }
  // OLHOS com emissive dinâmico
  const eyeMat=new THREE.MeshStandardMaterial({color:v.eyes, emissive:v.eyes, emissiveIntensity:0.6, roughness:0.1, metalness:0.4});
  const eyeL=new THREE.Mesh(new THREE.SphereGeometry(0.09,14,12), eyeMat); eyeL.scale.z=0.5; eyeL.position.set(-0.19,0.06,0.24); head.add(eyeL);
  const eyeR=eyeL.clone(); eyeR.position.x=0.19; head.add(eyeR);
  // Pupilas
  const pupilGeo = new THREE.CircleGeometry(0.04, 12);
  const pupilMat = new THREE.MeshBasicMaterial({color:0x000000});
  const pupilL = new THREE.Mesh(pupilGeo, pupilMat); pupilL.position.set(-0.19,0.06,0.285); pupilL.scale.z=0.6; head.add(pupilL);
  const pupilR = pupilL.clone(); pupilR.position.x=0.19; head.add(pupilR);
  // Orelhas com mais detalhe
  const earGeo=new THREE.ConeGeometry(0.14,0.40,6);
  const earL=new THREE.Mesh(earGeo, matDark); earL.position.set(-0.19,0.33,-0.08); earL.rotation.z=0.2; head.add(earL);
  const earR=new THREE.Mesh(earGeo, matDark); earR.position.set(0.19,0.33,-0.08); earR.rotation.z=-0.2; head.add(earR);
  // Interior rosa das orelhas
  const innerEarMat = new THREE.MeshStandardMaterial({color:0xc06666, roughness:0.7});
  const innerL=new THREE.Mesh(new THREE.ConeGeometry(0.08,0.28,5), innerEarMat);
  innerL.position.set(-0.19,0.32,-0.07); innerL.rotation.z=0.2; head.add(innerL);
  const innerR=innerL.clone(); innerR.position.x=0.19; innerR.rotation.z=-0.2; head.add(innerR);
  // PERNAS - mais musculosas
  function leg(x,z,hind){
    const g=new THREE.Group(); g.position.set(x,0.74,z);
    const up=new THREE.Mesh(new THREE.CapsuleGeometry(0.13,0.36,10,12), matSkin);
    up.position.y=-0.18; up.rotation.x=hind?-0.38:0.28; up.castShadow=true; g.add(up);
    // Músculo da coxa
    const musc=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8), matMuscle);
    musc.position.set(0,-0.22, hind?-0.04:0.04); g.add(musc);
    const j=new THREE.Group(); j.position.set(0,-0.38, hind?-0.08:0.06); g.add(j);
    const low=new THREE.Mesh(new THREE.CapsuleGeometry(0.092,0.38,10,12), matDark);
    low.position.y=-0.2; low.rotation.x=hind?0.58:-0.28; low.castShadow=true; j.add(low);
    const paw=new THREE.Mesh(new THREE.CapsuleGeometry(0.11,0.14,8,10), matDark);
    paw.rotation.x=Math.PI/2; paw.position.set(0,-0.44,0.06); j.add(paw);
    // Garras
    for(let i=-1;i<=1;i++){
      const claw=new THREE.Mesh(new THREE.ConeGeometry(0.018,0.09,5), new THREE.MeshStandardMaterial({color:0x1a1a1a}));
      claw.position.set(i*0.04,-0.44,0.18); claw.rotation.x=-Math.PI/2.5; paw.add(claw);
    }
    g.userData={up,j,hind}; return g;
  }
  const legs=[leg(-0.24,0.42,false), leg(0.24,0.42,false), leg(-0.22,-0.46,true), leg(0.22,-0.46,true)];
  legs.forEach(l=>group.add(l));
  // RABO - mais segmentos e expressivo
  const tailRoot=new THREE.Group(); tailRoot.position.set(0,0.94,-0.60); group.add(tailRoot);
  let par=tailRoot; const tailSegs=[];
  for(let i=0;i<7;i++){
    const sg=new THREE.Group(); sg.position.z=-0.22; par.add(sg);
    const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.18-i*0.024,0.22,10,12), i%2?matDark:matSkin);
    b.rotation.x=Math.PI/2; b.position.z=-0.1; b.castShadow=true; sg.add(b);
    // Shell fur no rabo
    for(let l=1;l<=10;l++){
      const m=createShellFurMaterial(baseTex, v.fur, l, 10);
      const s=b.clone(); s.material=m; s.scale.setScalar(1.01); sg.add(s);
      shellLayers.push(m);
    }
    par=sg; tailSegs.push(sg);
  }
  group.userData.parts={head,jawG,neckG,chest,legs,tailRoot,tailSegs,shellLayers,earL,earR,eyeL,eyeR,eyeMat,pupilL,pupilR,nose};
  group.userData.variant=v;
  group.userData.state='idle';
  group.userData.rage=0;
  group.userData.breath=0;
  group.userData.hp=100;
  return group;
}
// =====================================================================
// =====================================================================
function adaptarModeloLoboOmegaParaHub(obj){
  if(!obj || !obj.userData || !obj.userData.parts) return obj;
  const p=obj.userData.parts;
  const legs=p.legs||[];
  const mapLeg=(l)=>{
    if(!l) return null;
    l.userData.superior=l.userData.up||l.userData.superior||null;
    l.userData.inferiorGrupo=l.userData.j||l.userData.inferiorGrupo||null;
    return l;
  };
  const olhoEsq=new THREE.Group(), olhoDir=new THREE.Group();
  olhoEsq.userData.malhaOlho=p.eyeL||null;
  olhoDir.userData.malhaOlho=p.eyeR||null;
  obj.userData.partes={
    torso:p.chest||p.torso||null,
    peito:p.chest||null,
    cabecaGrupo:p.head||null,
    focinhoGrupo:p.head||null,
    mandibulaGrupo:p.jawG||null,
    lingua:null,
    olhoEsq, olhoDir,
    pernas:{DE:mapLeg(legs[0]),DD:mapLeg(legs[1]),TE:mapLeg(legs[2]),TD:mapLeg(legs[3])},
    caudaRaiz:p.tailRoot||null,
    segmentosCauda:p.tailSegs||[]
  };
  obj.userData._faseAndar=Math.random()*Math.PI*2;
  obj.userData.modeloOmega=true;
  obj.userData._escalaBaseOmega=obj.userData._escalaBaseOmega||1;
  return obj;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const FLAG_ECOLOGIA_LOBOS_L4 = true;
const DURACAO_MIN_ESTADO_ECOLOGIA_LOBOS = 120; // segundos mínimos em cada estado antes de poder trocar
const DURACAO_VAR_ESTADO_ECOLOGIA_LOBOS = 90; // variação aleatória somada ao mínimo (120-210s por estado)
const RAIO_SEGURO_TRANSICAO_ECOLOGIA_LOBOS = 60; // jogador precisa estar a pelo menos esta distância do slot pra a troca executar
// Mesmo espírito da lista `disponiveis` já usada em iniciarConfrontoElefante
// (lobo.estado === 'territorial' || 'alerta' = livre) — aqui invertido:
// estes são os estados "ocupados" que adiam a transição.
const ESTADOS_LOBO_INSEGUROS_PARA_TRANSICAO_L4 = ['atacar', 'perseguindo', 'cercando_elefante', 'recuando'];
// =====================================================================
// ECOLÓGICOS DE MATILHA DISTANTE (uivo/pegadas) — ver
// CONTROLE-ETAPAS-RENOVACAO-LOBOS.md. Objetivo: no estado A (nenhum lobo
// ativo no slot único), o território não fica simplesmente "morto" — o
// jogador ainda percebe sinais indiretos de que a matilha existe, só não
// está à vista no momento (mesmo espírito narrativo do estado B/C, sem
// pagar o custo nem a presença visual de uma entidade real).
// `FLAG_SINAIS_ECOLOGICOS_LOBOS_L7 = true` — reversível, mesmo padrão de
// FLAG_MATILHA_UNICA_LOBOS_L3/FLAG_ECOLOGIA_LOBOS_L4: virar `false`
// desliga o ciclo por completo (estado A volta a ficar "silencioso",
// comportamento idêntico ao da L4 sozinha).
// =====================================================================
const FLAG_SINAIS_ECOLOGICOS_LOBOS_L7 = true;
const INTERVALO_SINAL_ECOLOGICO_LOBOS_MIN = 50; // segundos mínimos entre sinais ambiente (uivo/pegada) no estado A
const INTERVALO_SINAL_ECOLOGICO_LOBOS_MAX = 100;
const RAIO_OUVIR_UIVO_DISTANTE_L7 = 130; // só mostra o toast do uivo distante se o jogador estiver dentro deste raio do último território conhecido
const RAIO_PEGADAS_DISTANTE_L7 = 45; // pegadas só nascem espalhadas dentro deste raio do último território conhecido
const MAX_PEGADAS_ATIVAS_L7 = 6; // teto de decalques simultâneos — a mais antiga some quando uma nova nasce acima do teto
const ecologiaLobos = {
  estado: 'C', // começa em C — mesmo estado que a matilha guardiã já ocupa antes de ser liberada
  matilhaAtual: null, // referência à matilha do slot único administrada por este ciclo (null enquanto a guardiã ainda está ativa e intocável, ou no estado A)
  tempoNoEstado: 0,
  proximaTroca: DURACAO_MIN_ESTADO_ECOLOGIA_LOBOS + Math.random()*DURACAO_VAR_ESTADO_ECOLOGIA_LOBOS,
  // [NOVO — L7] última posição (x,z) conhecida de uma matilha/lobo real
  // do slot único — âncora dos sinais ambiente enquanto o estado é 'A'.
  // Fica `null` só no caso raríssimo de um save novo já nascer com o
  // portal liberado antes de qualquer matilha real ter existido.
  ultimoCentroConhecido: null,
  proximoSinalL7: INTERVALO_SINAL_ECOLOGICO_LOBOS_MIN + Math.random()*(INTERVALO_SINAL_ECOLOGICO_LOBOS_MAX-INTERVALO_SINAL_ECOLOGICO_LOBOS_MIN),
  pegadasAtivasL7: [], // grupos/meshes de decalque de pegada ativos agora no mundo (só existem durante o estado A)
};
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function criarModeloPlantaCarnivora(){
  const mat = (color, roughness=.72, emissive=0x000000, intensity=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, emissive, emissiveIntensity: intensity });
  const leafMat      = mat(0x315f2d, .78);
  const leafLightMat = mat(0x638f38, .72);
  const leafDarkMat  = mat(0x173d27, .82);
  const veinMat      = mat(0x9bb94f, .55);
  const lipOuterMat  = mat(0x9b2348, .58);
  const lipInnerMat  = mat(0xd34b63, .52);
  const mouthMat     = mat(0x18050a, .38, 0x280009, .22);
  const wetMatBase   = new THREE.MeshStandardMaterial({ color:0xa92f48, roughness:.18, metalness:0, transparent:true, opacity:.82 });
  const toothMat     = mat(0xe8d4a9, .42);
  const rootMat      = mat(0x553622, .9);
  const grupoPlanta = new THREE.Group();
  function mesh(geometry, material, parent=grupoPlanta) {
    const m = new THREE.Mesh(geometry, material); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function organicStem(parent, radius, height, material) {
    const g = new THREE.CylinderGeometry(radius*.72, radius, height, 18, 10, false);
    const s = mesh(g, material, parent);
    const p = g.attributes.position;
    for (let i=0; i<p.count; i++) {
      const y = p.getY(i);
      const f = Math.sin(y*3.1)*.045 + Math.sin(y*7.3)*.018;
      p.setX(i, p.getX(i) + f);
      p.setZ(i, p.getZ(i) + Math.cos(y*2.7)*.025);
    }
    g.computeVertexNormals();
    return s;
  }
  function createVein(parent, points, radius=.018, material=veinMat) {
    const curve = new THREE.CatmullRomCurve3(points);
    return mesh(new THREE.TubeGeometry(curve, 18, radius, 6, false), material, parent);
  }
  function createNaturalLeaf(parent, {
    length=1.6, width=.55, thickness=.08, angle=0,
    lift=.2, material=leafMat, seed=1
  }={}) {
    const group = new THREE.Group();
    parent.add(group);
    group.rotation.y = angle;
    const shape = new THREE.Shape();
    const n = 18;
    for (let i=0;i<=n;i++) {
      const u = i/n;
      const x = (u-.5)*length;
      const w = Math.sin(u*Math.PI) * width * (.78 + .22*Math.sin((u*5+seed)*2.1));
      shape.lineTo(x, w);
    }
    for (let i=n;i>=0;i--) {
      const u=i/n;
      const x=(u-.5)*length;
      const w=Math.sin(u*Math.PI)*width*(.78+.22*Math.sin((u*5+seed)*2.1));
      shape.lineTo(x,-w);
    }
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: thickness, bevelEnabled:true, bevelSegments:2,
      steps:1, bevelSize:.025, bevelThickness:.025
    });
    geom.center();
    const folha = mesh(geom, material, group);
    folha.rotation.z = lift;
    const pos = geom.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i);
      const y=pos.getY(i);
      const nx=x/Math.max(.001,length*.5);
      const ny=y/Math.max(.001,width);
      pos.setZ(i, pos.getZ(i) + .18*(nx*nx) + .055*(1-Math.min(1,Math.abs(ny))));
    }
    geom.computeVertexNormals();
    createVein(group, [
      new THREE.Vector3(-length*.45,0,.10),
      new THREE.Vector3(-length*.05,0,.17),
      new THREE.Vector3(length*.43,0,.12)
    ], .018, veinMat);
    return {group, leaf:folha};
  }
  function jawPlate(parent, scale, pos, rot, material) {
    const g=new THREE.SphereGeometry(1,48,24);
    const m=mesh(g,material,parent);
    m.scale.set(...scale);
    m.position.set(...pos);
    m.rotation.set(...rot);
    return m;
  }
  function addNaturalTeeth(parent, y, z, flip=false) {
    const count=11;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*.285;
      const h=.36+Math.random()*.20;
      const r=.075+Math.random()*.035;
      const t=mesh(new THREE.ConeGeometry(r,h,10),toothMat,parent);
      t.position.set(x,y,z);
      t.rotation.x=flip?Math.PI:0;
      t.rotation.z=(Math.random()-.5)*.12 + (x*.035)*(flip?-1:1);
    }
  }
  function trapLeaf(parent,side) {
    const item=createNaturalLeaf(parent,{
      length:2.75,width:.92,thickness:.085,
      angle:side<0?-.10:.10,lift:.16,
      material:side<0?leafLightMat:leafMat,seed:side
    });
    item.group.position.set(side*1.12,.46,.14);
    item.group.rotation.z=side*.30;
    item.group.userData.baseRotation=item.group.rotation.clone();
    for(let j=-2;j<=2;j++){
      createVein(item.group,[
        new THREE.Vector3(j*.18,0,.10),
        new THREE.Vector3(j*.32,.16,.13),
        new THREE.Vector3(j*.58,.28,.10)
      ],.012,veinMat);
    }
    return {blade:item.group,vein:null};
  }
  // Raízes visíveis junto ao solo.
  const roots = new THREE.Group();
  grupoPlanta.add(roots);
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9 + Math.random()*.18;
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(0,.12,0),
      new THREE.Vector3(Math.cos(a)*.35,.04,Math.sin(a)*.35),
      new THREE.Vector3(Math.cos(a)*(.9+Math.random()*.5),-.02,Math.sin(a)*(.9+Math.random()*.5))
    ]);
    mesh(new THREE.TubeGeometry(curve,12,.035+Math.random()*.025,7,false),rootMat,roots);
  }
  const base = new THREE.Group();
  grupoPlanta.add(base);
  // Roseta de folhas naturais.
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9;
    const L=.95+Math.random()*.65;
    const W=.25+Math.random()*.17;
    const item=createNaturalLeaf(base,{
      length:L*1.55,width:W*1.75,thickness:.075,
      angle:a,lift:.10+(Math.random()-.5)*.12,
      material:i%3===0?leafLightMat:(i%3===1?leafMat:leafDarkMat),seed:i
    });
    item.group.position.y=.18+Math.random()*.08;
    item.group.position.x=Math.cos(a)*.35;
    item.group.position.z=Math.sin(a)*.35;
  }
  // Caule irregular, com folhas laterais.
  const stem = new THREE.Group();
  stem.position.set(0,.18,0);
  grupoPlanta.add(stem);
  const stemBody=organicStem(stem,.31,2.35,leafMat);
  stemBody.position.y=1.17;
  stemBody.rotation.z=-.07;
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const item=createNaturalLeaf(stem,{
      length:1.05+Math.random()*.48,width:.28+Math.random()*.12,
      angle:a,lift:.18,material:i%2?leafDarkMat:leafLightMat,seed:i+20
    });
    item.group.position.set(Math.cos(a)*.25,.65+i*.28,Math.sin(a)*.25);
  }
  // Pescoço orgânico.
  const neck = new THREE.Group();
  neck.position.set(0,2.38,0);
  grupoPlanta.add(neck);
  const neckBody=organicStem(neck,.39,.9,leafMat);
  neckBody.position.y=.43;
  neckBody.rotation.z=-.06;
  // Cabeça/mandíbulas.
  const head = new THREE.Group();
  head.position.set(.02,3.18,.04);
  head.rotation.z=-.06;
  grupoPlanta.add(head);
  const upper = new THREE.Group();
  const lower = new THREE.Group();
  head.add(upper,lower);
  upper.position.y=.25;
  lower.position.y=-.20;
  jawPlate(upper,[1.58,.58,1.02],[0,.62,0],[0,0,0],lipOuterMat);
  jawPlate(upper,[1.38,.39,.93],[0,.39,.14],[0,0,0],lipInnerMat);
  jawPlate(lower,[1.54,.54,1.00],[0,.03,.02],[0,0,0],lipOuterMat);
  jawPlate(lower,[1.33,.36,.88],[0,.20,.12],[0,0,0],lipInnerMat);
  jawPlate(head,[1.30,.54,.84],[0,.14,.19],[0,0,0],mouthMat);
  jawPlate(head,[1.12,.17,.70],[0,.36,.44],[0,0,0],wetMatBase);
  const tongue=jawPlate(lower,[.72,.13,.46],[0,-.13,.46],[-.13,0,0],wetMatBase);
  for(let i=0;i<7;i++){
    const x=(i-3)*.32;
    createVein(upper,[
      new THREE.Vector3(x*.25,.42,.91),
      new THREE.Vector3(x*.65,.54,1.0),
      new THREE.Vector3(x,.66,.96)
    ],.012,veinMat);
  }
  addNaturalTeeth(upper,.23,.79,false);
  addNaturalTeeth(lower,.12,.76,true);
  // Duas folhas-trampa grandes que funcionam como "mandíbulas" secundárias.
  const trapLeft=new THREE.Group();
  const trapRight=new THREE.Group();
  trapLeft.position.set(-.48,1.05,.10);
  trapRight.position.set(.48,1.05,.10);
  grupoPlanta.add(trapLeft,trapRight);
  trapLeaf(trapLeft,-1);
  trapLeaf(trapRight,1);
  // Espinhos irregulares nas bordas das folhas-trampa.
  for(let i=0;i<8;i++){
    const u=(i+1)/9;
    const x=-.82+u*1.64;
    const toothL=mesh(new THREE.ConeGeometry(.065,.25+Math.random()*.14,8),toothMat,trapLeft);
    toothL.position.set(x-1.12,.68,.78);
    toothL.rotation.x=Math.PI;
    toothL.rotation.z=-.18+(Math.random()-.5)*.15;
    const toothR=mesh(new THREE.ConeGeometry(.065,.25+Math.random()*.14,8),toothMat,trapRight);
    toothR.position.set(-x+1.12,.68,.78);
    toothR.rotation.x=Math.PI;
    toothR.rotation.z=.18+(Math.random()-.5)*.15;
  }
  // Pivôs devolvidos para as próximas etapas (a máquina de estados/dano/
  // animação por frame vem em A1-A4 — nada disso existe ainda aqui).
  return {
    grupo: grupoPlanta,
    roots, base, stem, stemBody, neck, neckBody,
    head, upper, lower, tongue,
    trapLeft, trapRight
  };
}
// =====================================================================
// [NOVO — Frente "Ameaça: Planta Carnívora Universal", Etapa A1/10]
// =====================================================================
// Sementes no céu + queda + impacto. Primeira etapa em que
// criarModeloPlantaCarnivora() (A0.2) é de fato chamada e adicionada à
// cena. Mesma filosofia efêmera por chunk já usada por lobo/elefante
// (talvezCriarMatilhaLoboChunk/talvezCriarManadaElefanteChunk): a
// semente nasce quando o chunk é construído e some se o chunk for
// descarregado antes de germinar.
//
// Decisão de arquitetura (A0.1, confirmada nesta etapa): a planta
// adulta vive em array PRÓPRIO `plantasCarnivoras` (não
// `entidadesMundo`), mesmo padrão de `lobosSelvagens`/`elefantesNoMundo`.
// Comportamento predatório/dano ficam para A3/A4 — aqui a planta só
// nasce (semente cai, impacta, germina, cresce de escala .001 até 1) e
// fica parada (idle vivo real vem na Etapa A2).
const plantasCarnivoras = []; // plantas adultas (já germinadas) — array próprio, decisão A0.1
const sementesPlantaCarnivoraAtivas = []; // sementes em queda/germinação (ainda não é planta adulta)
const sementePlantaCarnivoraPorChunk = new Map(); // chave do chunk -> semente daquele chunk (1 por chunk, mesmo espírito de manadasElefantePorChunk)
const PROB_SEMENTE_PLANTA_CARNIVORA_POR_CHUNK = 0.06;//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const MAX_SEMENTES_PLANTA_CARNIVORA_DINAMICAS = 20; // teto de segurança, mesmo espírito de MAX_MANADAS_ELEFANTE_DINAMICAS
const ALTURA_QUEDA_SEMENTE_PLANTA_CARNIVORA = 38; // altura no céu de onde a semente começa a cair
const VELOCIDADE_QUEDA_SEMENTE_PLANTA_CARNIVORA = 9; // m/s — queda simples em linha reta, sem arco balístico
const ESCALA_INICIAL_PLANTA_CARNIVORA = 0.001; // escala da semente recém-germinada (pedido do Rogério)
const ESCALA_ADULTA_PLANTA_CARNIVORA = 1; // escala final do grupo devolvido por criarModeloPlantaCarnivora
// [NOVO — Etapa A8 (pedido do Rogério, 20-9-26: "Reduza o tempo... Ela deve
// atacar qualquer ser vivo no jogo. Adora índios")] Três ajustes de
// comportamento, cada um controlado por UMA constante para ajuste fácil no
// playtest:
//  (1) FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA multiplica as 5 durações do ciclo
//      de ataque copiadas 1:1 do protótipo (alerta .9s + bote .42s + captura
//      .7s + alimentação 2.4s + retorno .8s = 5,22s por mordida). Com 0.45 o
//      ciclo cai para ~2,35s. 1 = protótipo original.
//  (2) Alvos: agora QUALQUER ser vivo do jogo (ver
//      encontrarAlvoPertoDaPlantaCarnivora) — antes eram só jogador, índios,
//      lobo e elefante. Continuam de fora chefes, dragões, vermes da areia e
//      malignos digitais (matá-los pelo pipeline genérico pagaria moedas/XP ao
//      jogador, e chefes/grandes já são excluídos do poder da estrela).
//  (3) "Adora índios": índios (de aldeia e caçadores) são detectados de mais
//      longe, são PREFERIDOS a outros alvos (distância efetiva ×0.4) e levam
//      mais dano por mordida.
const FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA = 0.45;
const MULT_RAIO_DETECCAO_INDIO_PLANTA_CARNIVORA = 1.5; // 4.8 -> 7.2 un. para índios
const PESO_PREFERENCIA_INDIO_PLANTA_CARNIVORA = 0.4;   // 1 = sem preferência
const MULT_DANO_INDIO_PLANTA_CARNIVORA = 1.5;          // 1 = sem bônus
// [NOVO — Etapa A2/10] `CONFIG` do protótipo original
// (carnivorous_plant_realistic_v3_folhas_grandes.html), portado 1:1 —
// nesta etapa só `growthSpeed`/`size`/`detectionRadius` são usados de
// verdade; os demais campos (dano, ataque, captura) ficam reservados
// pras Etapas A3 (comportamento predatório)/A4 (combate e fraqueza de
// fogo), já trazidos pra cá agora que o Rogério reenviou o protótipo,
// pra não precisar caçar os números de novo depois.
const CONFIG_PLANTA_CARNIVORA = {
  maxHP: 100, size: ESCALA_ADULTA_PLANTA_CARNIVORA, growthSpeed: 1.25,
  detectionRadius: 4.8, attackRange: 3.2, attackSpeed: 7, attackCooldown: 4.5,
  damageNPC: 24, damageAnimal: 30, damageLarge: 18, damagePlayer: 35,
  fireMultiplier: 3.5, captureDuration: 1.8, feedingTime: 2.4 * FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA, corpseTime: 5,
};
// Duração da fase CRESCIMENTO_RÁPIDO do protótipo original, mesma
// fórmula (3.8/growthSpeed) — substitui o modelo linear provisório da
// Etapa A1 (não existiam números reais até o Rogério reenviar o
// protótipo nesta sessão).
const DURACAO_CRESCIMENTO_PLANTA_CARNIVORA = 3.8 / CONFIG_PLANTA_CARNIVORA.growthSpeed;
// [NOVO — Frente "Ameaça: Planta Carnívora Universal", Etapa A3/10 —
// Comportamento predatório] Durações/distância do bote, retirados 1:1 do
// protótipo (`carnivorous_plant_realistic_v3_folhas_grandes.html`,
// reenviado pelo Rogério junto do PROMPT-IMPLANTACAO-PLANTA-CARNIVORA-E-
// MUNDO.md nesta sessão): ALERTA dura .9s antes do bote (`stateTime>.9`),
// o bote (ATACANDO) dura .42s, a captura (CAPTURANDO) mais .7s antes de
// ALIMENTANDO (que usa CONFIG.feedingTime, já existente), e o retorno
// (RETORNANDO_AO_ESTADO_NORMAL) .8s — os mesmos 4 números do `animate()`
// original.
const DURACAO_ALERTA_ANTES_ATAQUE_PLANTA_CARNIVORA = 0.9 * FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA; // [ATUALIZADO A8] protótipo: 0.9
const DURACAO_LUNGE_ATAQUE_PLANTA_CARNIVORA = 0.42 * FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA; // [ATUALIZADO A8] protótipo: 0.42
const DURACAO_CAPTURA_PLANTA_CARNIVORA = 0.7 * FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA; // [ATUALIZADO A8] protótipo: 0.7
const DURACAO_RETORNO_PLANTA_CARNIVORA = 0.8 * FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA; // [ATUALIZADO A8] protótipo: 0.8
const DIST_LUNGE_ATAQUE_PLANTA_CARNIVORA = 0.58; // mesmo `attackZ` do protótipo
// [NOVO — pedido do usuário: "seria melhor se ela perseguisse as vítimas
// por uma pequena área... ela não ficaria fixa, ela se move também"]
// Até aqui a planta tinha raiz 100% fixa (planta.x/z nunca mudava depois
// da germinação) — o "bote" era só um offset temporário desfeito em
// RETORNANDO. Agora ela pode ANDAR (perseguir de verdade) dentro de uma
// pequena área ao redor do ponto de germinação, guardado separadamente em
// planta.xBase/zBase (ver inicializarVidaPlantaCarnivora) — planta.x/z
// passam a ser a raiz ATUAL (móvel), não mais o ponto fixo de origem.
// Raio pequeno de propósito (pedido do usuário: "pequena área"), pra ela
// continuar claramente uma planta enraizada numa moita, não um monstro
// que sai caçando pelo mapa inteiro.
const RAIO_PERSEGUICAO_PLANTA_CARNIVORA = 5.5;
const VELOCIDADE_PERSEGUICAO_PLANTA_CARNIVORA = 1.6; // unidades/s — mais lenta que o bote (é uma "rastejada", não uma investida)
// [NOVO — Combo "flor de gelo -> bola de fogo -> congela -> devora",
// Sub-etapa 1/4: interação de alimentar a planta] Mesmo padrão já usado e
// testado em produção por alimentarElefanteComFruta/RAIO_OFERECER_FRUTA_
// oferta + busca throttled 1x por frame + prompt de interação (tecla E /
// toque). Só a INTERAÇÃO (consumir a flor, "carregar" a planta) é desta
// etapa; o disparo da bola de fogo e o congelamento do jogador ficam para
// as Sub-etapas 2 e 3 (ver CONTINUACAO-planta-combo-flor-gelo-devora.md).
const RAIO_OFERECER_FLOR_GELO_PLANTA_CARNIVORA = 6; // un. — planta é fixa (só anda dentro de RAIO_PERSEGUICAO_PLANTA_CARNIVORA=5.5), raio de oferta um pouco maior pra não exigir ficar exatamente em cima da moita
const INTERVALO_BUSCA_FLOR_GELO_PLANTA_CARNIVORA = 0.2;//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const VELOCIDADE_PROJETIL_FOGO_PLANTA_CARNIVORA = 20;   // un./s — mesmo valor de VELOCIDADE_PROJETIL_FLOR_NPC
const DURACAO_MAX_PROJETIL_FOGO_PLANTA_CARNIVORA = 2.5; // s — teto de voo, mesmo valor de DURACAO_MAX_PROJETIL_FLOR_NPC
const RAIO_IMPACTO_PROJETIL_FOGO_PLANTA_CARNIVORA = 1.3; // un., mesmo valor de RAIO_IMPACTO_PROJETIL_FLOR_NPC
// [NOVO — Etapa A4] Duração da Fase 1 (Colapso) do PROMPT-IMPLANTACAO,
// seção 10 — "depois de alguns segundos" começaria a Fase 2
// (transformação), mas como a A5 ainda não existe, a planta simplesmente
// termina a animação de colapso e fica parada nesse estado final.
const DURACAO_COLAPSO_PLANTA_CARNIVORA = 2.5;
// [NOVO — Etapa A5/10, "Transformação mágica"] Fase 2 (seção 10.2) e Fase 3
// (seção 10.3) do PROMPT-IMPLANTACAO: depois do Colapso (A4), a planta não
// fica parada pra sempre — ela se transforma numa flor mágica. Duração da
// transformação em si (luz crescente + pétalas abrindo + cor mudando) e o
// ritmo de produção da Estrela Mágica (seção 11) uma vez virada flor.
const DURACAO_TRANSFORMACAO_FLOR_MAGICA_PLANTA_CARNIVORA = 4.0;
const INTERVALO_PRODUCAO_ESTRELA_FLOR_MAGICA = 28; // "a flor pode produzir uma estrela de tempos em tempos" (seção 11)
const DURACAO_NASCIMENTO_ESTRELA_FLOR_MAGICA = 1.6; // brilho -> partícula -> estrela nasce -> cresce -> desprende
// Modelo simples da semente em queda — propositalmente não é o modelo
// completo da planta (que só aparece no impacto/germinação). Isolado
// nesta função por segurança de nome, mesmo espírito de
// criarModeloPlantaCarnivora().
function criarModeloSementePlantaCarnivora(){
  const matCasca = new THREE.MeshStandardMaterial({ color:0x5c4326, roughness:.85, metalness:0 });
  const matListra = new THREE.MeshStandardMaterial({ color:0x2e2013, roughness:.9, metalness:0 });
  const grupo = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), matCasca);
  corpo.scale.set(1, 1.4, 1);
  grupo.add(corpo);
  const listra = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .3, 4, 6), matListra);
  listra.position.y = .02;
  grupo.add(listra);
  return grupo;
}
// =====================================================================
// [NOVO — Fase 13 do Roadmap 2.0 (item 8): "plantas carnívoras em
// buracos/crateras"] Maior incidência em DEPRESSÕES do terreno; nunca sobre
// ruas/casas/áreas ocupadas; vale para todo chunk futuro (roda dentro de
// talvezCriarSementePlantaCarnivoraChunk, que já é chamada por chunk).
// Como funciona: em vez de 1 posição sorteada, cada chunk elegível sorteia
// NUM_CANDIDATOS_POSICAO_PLANTA_CARNIVORA posições (mesmo hash determinístico
// de antes, sais novos), descarta as ocupadas, mede a PROFUNDIDADE da depressão
// de cada uma (média da altura de 16 pontos em 2 anéis, r=5 e r=12, menos a
// altura do centro: >0 = bacia/cratera) e fica com a mais funda. A chance de o
// chunk ter planta é PROB_SEMENTE_PLANTA_CARNIVORA_POR_CHUNK × fator, com fator
// de MULT_PROB_TERRENO_PLANO (chão plano/elevação) até MULT_PROB_DEPRESSAO_MAX
// (depressão de PROFUNDIDADE_DEPRESSAO_MAX un. ou mais). Todos os números são
// chutes de partida, para ajustar no playtest.
// =====================================================================
const NUM_CANDIDATOS_POSICAO_PLANTA_CARNIVORA = 6;
const PROFUNDIDADE_DEPRESSAO_MAX_PLANTA_CARNIVORA = 2.5;
const MULT_PROB_TERRENO_PLANO_PLANTA_CARNIVORA = 0.5;
const MULT_PROB_DEPRESSAO_MAX_PLANTA_CARNIVORA = 3.5;
const FOLGA_OBSTACULO_PLANTA_CARNIVORA = 1.6;   // árvore/rocha: raio + folga
const FOLGA_OCA_PLANTA_CARNIVORA = 3.5;         // oca de aldeia: raio + folga
const DIST_MIN_CONSTRUCAO_JOGADOR_PLANTA_CARNIVORA = 8;
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function iniciarTransformacaoFlorMagica(planta){
  planta.modelo.grupo.traverse(obj=>{
    if(obj.isMesh && obj.material && obj.material.color && obj.material._corFlorOriginal === undefined){
      obj.material._corFlorOriginal = obj.material.color.clone();
      obj.material._emissivoFlorOriginal = obj.material.emissive ? obj.material.emissive.clone() : new THREE.Color(0,0,0);
      obj.material._emissivoFlorOriginalIntensidade = obj.material.emissiveIntensity || 0;
    }
  });
  planta._acumTransformFx = 0;
}
// Paleta-alvo da flor mágica (seção 10.3 e 22: "bela, rara, mágica,
// luminosa e preciosa" — o oposto do verde/vermelho ameaçador da planta
// viva). Pétalas (folhas-trampa + roseta da base) viram rosa-mágico
// luminoso; o "miolo" (cabeça/boca, já fechada desde o Colapso) vira
// dourado-claro, como o centro de uma flor de verdade.
const COR_ALVO_PETALA_FLOR_MAGICA = new THREE.Color(0xffb3e6);
const COR_ALVO_MIOLO_FLOR_MAGICA = new THREE.Color(0xfff0b8);
const COR_ALVO_EMISSIVO_FLOR_MAGICA = new THREE.Color(0xffe08a);
// Reaplicada a cada frame de 'transformando' (com `prog` 0→1, seção 10.2)
// e também travada em prog=1 durante 'flor_magica' (Fase 3, seção 10.3) —
// assim os dois estados compartilham exatamente a mesma aparência final,
// sem duplicar código de cor/pose.
function aplicarAparenciaFlorMagica(modelo, prog){
  modelo.grupo.traverse(obj=>{
    if(!(obj.isMesh && obj.material && obj.material._corFlorOriginal !== undefined)) return;
    const ehPetala = obj.parent === modelo.trapLeft || obj.parent === modelo.trapRight
      || (obj.parent && obj.parent.parent === modelo.trapLeft) || (obj.parent && obj.parent.parent === modelo.trapRight)
      || (obj.parent && obj.parent.parent === modelo.base);
    const alvoCor = ehPetala ? COR_ALVO_PETALA_FLOR_MAGICA : COR_ALVO_MIOLO_FLOR_MAGICA;
    obj.material.color.copy(obj.material._corFlorOriginal).lerp(alvoCor, prog);
    if(obj.material.emissive){
      obj.material.emissive.copy(obj.material._emissivoFlorOriginal).lerp(COR_ALVO_EMISSIVO_FLOR_MAGICA, prog*0.85);
      obj.material.emissiveIntensity = obj.material._emissivoFlorOriginalIntensidade*(1-prog) + prog*0.55;
    }
  });
  // Pétalas grandes (folhas-trampa) abrem bem além da abertura de ataque
  // (.92 rad em combate) — quase na horizontal, como uma flor desabrochada
  // por completo (seção 10.3: "abertura da flor deve ser gradual e
  // elegante").
  modelo.trapLeft.rotation.z  = -.24 + prog*1.55;
  modelo.trapRight.rotation.z =  .24 - prog*1.55;
  modelo.trapLeft.rotation.x  =  prog*0.10;
  modelo.trapRight.rotation.x = -prog*0.10;
  // Roseta de folhas da base também desabrocha, se erguendo/afastando do
  // caule — reforça a leitura de "pétalas grandes" (seção 3) na base da
  // flor, não só no topo.
  modelo.base.children.forEach(folha=>{ folha.rotation.z = -prog*0.6; });
  // A boca (já fechada desde o Colapso — bite=1) encolhe até virar o
  // miolo compacto da flor; a estrutura monstruosa "desaparece" nesse
  // encolhimento (seção 10.2), sem precisar remover meshes da cena.
  modelo.head.scale.setScalar(1 - prog*0.42);
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function aplicarCorOlhosLobo(lobo, cor, intensidade){
  const partes = lobo.obj.userData.partes;
  if(!partes) return;
  [partes.olhoEsq, partes.olhoDir].forEach(olhoGrupo=>{
    const malha = olhoGrupo && olhoGrupo.userData.malhaOlho;
    if(malha && malha.material){
      malha.material.emissive = new THREE.Color(cor);
      malha.material.emissiveIntensity = intensidade;
    }
  });
}
// [NOVO — Etapa 8/12, Sistema de Lobos] Domesticação — decisões do
// usuário: QUALQUER lobo de qualquer matilha pode ganhar confiança
// (sem restrição por agressividade); confiança é ganha por APROXIMAÇÃO
// PASSIVA (avatar desarmado, dentro de um raio pequeno, por tempo) —
// não por item/presente. Sugestão adotada em vez do padrão de presente
// já usado pelo Jacaré (Etapa 11 dele): o lobo é carnívoro selvagem, e
// não existe item "carne" no jogo (criar um exigiria um sistema novo de
// loot de caça, fora do escopo desta etapa — ver checkpoint da Etapa
// 7). Ao atingir 100, sai de `matilha.lobos`/`lobosSelvagens` e vira
// companheiro solo (`lobosDomesticados`) — comportamento de aliado de
// verdade (seguir, lutar junto) fica pra Etapa 9/12. UI de progresso
// (barra/emoji) fica pra Etapa 11/12 — aqui só a mecânica.
const RAIO_CONFIANCA_LOBO = 5.5; // bem menor que RAIO_DETECCAO_BASE_LOBO — precisa se aproximar de propósito, maior que RAIO_ATAQUE_LOBO (2.2) pra nunca coincidir com uma mordida
const GANHO_CONFIANCA_LOBO_POR_SEGUNDO = 6; // ~100/6 ≈ 17s parado e desarmado perto de um único lobo
const LIMIAR_CONFIANCA_LOBO_DOMESTICADO = 100;
// =====================================================================
// =====================================================================
// Pedido do usuário: "crie você uma ecologia empolgante que agrade
// crianças, jovens e adultos". Decisão de escopo do assistente: cadeia
// alimentar viva entre lobos selvagens e a fauna comum já existente
// (coelho/gato — ver FAUNA_ESPECIES), com 4 peças que se conectam:
// (1) fome do lobo → caça de verdade; (2) fauna foge do lobo caçando,
// não só do avatar/índio; (3) reprodução da fauna repõe (e pode até
// CRESCER) a população, fechando o ciclo predador-presa em vez de só
// esvaziar o mapa; (4) uivo noturno atmosférico, sem efeito mecânico,
// pro "empolgante" chegar também em quem só está passeando/observando.
// Mesmo padrão não-violento de toda morte no hub (a presa "foge ferida
// e some", nunca uma animação de morte) — a caça reaproveita
// matarAnimalSelvagemPorArma() tal-e-qual, sem duplicar lógica.
const FOME_LOBO_MAX = 100;
const GANHO_FOME_LOBO_POR_SEGUNDO = 100/240; // ~4 minutos pra ficar com fome máxima, partindo de 0
const LIMIAR_FOME_LOBO_CACA = 55; // só entra em modo caça acima disso — lobo saciado ignora a fauna por perto
const RAIO_DETECCAO_CACA_LOBO = 10; // menor que RAIO_DETECCAO_BASE_LOBO (14-21) — caça é local, não estende o território de ameaça ao jogador/índio
const RAIO_CAPTURA_CACA_LOBO = 1.8; // um pouco menor que RAIO_ATAQUE_LOBO (2.2) — a presa é mais ágil que um humano/índio
const VELOCIDADE_CACA_LOBO = 2.0; // entre a patrulha (VELOCIDADE_LOBO, 1.4) e a perseguição de ameaça real (VELOCIDADE_PERSEGUICAO_LOBO, 2.3)
const ESPECIES_CACAVEIS_LOBO = ['coelho', 'gato']; // cavalo fica fora — não foge (foge:false) e é a única espécie domesticável do jogo (índice em cache, ver comentário de FAUNA_ESPECIES sobre cavaloSelvagemProximo)
const CURA_MATILHA_POR_CACA = 8; // curado em cada lobo da matilha dentro do raio de "banquete" abaixo — reaproveita ia.hp/hpMax já existentes desde a Etapa 3, sem sistema novo
const RAIO_BANQUETE_MATILHA = 12; // mesmo espírito comunitário do XP de convívio do lobo aliado (Etapa 9c), aplicado aqui à matilha selvagem
// Reprodução da fauna comum: complementa o respawn 1-a-1 já existente
// (TEMPO_RESPAWN_FAUNA, pós-morte por arma/caça) — aqui a população pode
// CRESCER organicamente até um teto por espécie, fechando o ciclo com a
// predação em vez de deixar o mapa só encolher com os lobos caçando.
const FAUNA_REPRODUZIVEL = { coelho: 14, gato: 10 }; // subtipo -> população máxima da espécie
const TEMPO_CICLO_REPRODUCAO_FAUNA = 22; // segundos entre checagens — população não precisa ser exata frame a frame
const RAIO_NASCIMENTO_FILHOTE_FAUNA = 4;
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const FREQ_CICLO_PASSADA_LOBO = 2.6; // passos/seg por unidade de velocidade — calibrar em teste real
const AMPLITUDE_COXA_PASSADA_LOBO = 0.5;
const AMPLITUDE_CANELA_PASSADA_LOBO = 0.35;
const LIMIAR_VELOCIDADE_PATAS_LOBO_PARADO = 0.05; // abaixo disso, relaxa as pernas em vez de continuar o ciclo
// [NOVO — Etapa 7.2, Fase 7 Lobos] "Movimentação corporal": até aqui só as
// pernas animavam (Item 22a) — pescoço/cabeça ficavam travados. Reaproveita
// os campos `breath`/`rage` já declarados em construirModeloLobo() desde
// sempre mas nunca lidos por nenhuma função (achado ao investigar a 7.2).
const AMPLITUDE_BOB_PESCOCO_LOBO = 0.035; // sobe/desce leve a cada passo, sincronizado com a mesma fase das pernas
const FREQ_RESPIRACAO_LOBO_PARADO = 1.4; // ciclos/seg — respiração parado, mais lenta que o andar
const AMPLITUDE_RESPIRACAO_LOBO_PARADO = 0.018;
function animarPatasLobo(loboObj, delta, velocidadeAtual){
  const partes = loboObj.userData && loboObj.userData.partes;
  if(!partes || !partes.pernas) return; // defensivo — carcaça/objeto sem pernas nunca deveria chegar aqui
  const pernas = partes.pernas;
  const suaviza = Math.min(1, delta*8);
  // [NOVO — Etapa 7.2] pescoço/cabeça: usa o grupo original (não a versão
  // "Omega" traduzida em partes, que não expõe neckG) — mesmo objeto,
  // acessado por outro caminho. Guarda a posição Y de repouso na primeira
  // chamada pra sempre oscilar em torno dela, nunca deriva com o tempo.
  const neckG = loboObj.userData.parts && loboObj.userData.parts.neckG;
  if(neckG && neckG.userData._posYRepouso === undefined){
    neckG.userData._posYRepouso = neckG.position.y;
  }
  if(!(velocidadeAtual > LIMIAR_VELOCIDADE_PATAS_LOBO_PARADO)){
    // Parado (ou velocidade inválida/NaN pontual) — relaxa as 4 pernas de
    // volta à pose de descanso, mesmo cuidado de `animarModeloIndio` pro
    // estado 'parado': não continuar "andando no lugar".
    [pernas.DE, pernas.DD, pernas.TE, pernas.TD].forEach(perna=>{
      perna.rotation.x += (0 - perna.rotation.x) * suaviza;
      perna.userData.inferiorGrupo.rotation.x += (0 - perna.userData.inferiorGrupo.rotation.x) * suaviza;
    });
    // [NOVO — Etapa 7.2] Respiração parado: reaproveita o campo `breath`
    // já existente em group.userData desde a criação do modelo (nunca lido
    // até aqui) como timer próprio, independente da fase de passada.
    if(neckG){
      loboObj.userData.breath = (loboObj.userData.breath||0) + delta;
      const alvoRespiro = neckG.userData._posYRepouso + Math.sin(loboObj.userData.breath * FREQ_RESPIRACAO_LOBO_PARADO * Math.PI*2) * AMPLITUDE_RESPIRACAO_LOBO_PARADO;
      neckG.position.y += (alvoRespiro - neckG.position.y) * suaviza;
    }
    return;
  }
  loboObj.userData._faseAndar = (loboObj.userData._faseAndar||0) + delta * velocidadeAtual * FREQ_CICLO_PASSADA_LOBO;
  const fase = loboObj.userData._faseAndar;
  const s1 = Math.sin(fase);
  const s2 = Math.sin(fase + Math.PI);
  pernas.DE.rotation.x = s1 * AMPLITUDE_COXA_PASSADA_LOBO;
  pernas.TD.rotation.x = s1 * AMPLITUDE_COXA_PASSADA_LOBO;
  pernas.DD.rotation.x = s2 * AMPLITUDE_COXA_PASSADA_LOBO;
  pernas.TE.rotation.x = s2 * AMPLITUDE_COXA_PASSADA_LOBO;
  // Canela flexiona na fase de "recolher" a pata (seno negativo da coxa
  // = pata subindo/indo pra trás), dando efeito de dobrar o joelho no
  // meio da passada em vez de perna rígida girando só no quadril.
  pernas.DE.userData.inferiorGrupo.rotation.x = Math.max(0, -s1) * AMPLITUDE_CANELA_PASSADA_LOBO;
  pernas.TD.userData.inferiorGrupo.rotation.x = Math.max(0, -s1) * AMPLITUDE_CANELA_PASSADA_LOBO;
  pernas.DD.userData.inferiorGrupo.rotation.x = Math.max(0, -s2) * AMPLITUDE_CANELA_PASSADA_LOBO;
  pernas.TE.userData.inferiorGrupo.rotation.x = Math.max(0, -s2) * AMPLITUDE_CANELA_PASSADA_LOBO;
  // [NOVO — Etapa 7.2] Bob de pescoço/cabeça: 2 subidas por ciclo completo
  // de passada (cada perna que toca o chão gera 1 bob), abs(seno) em vez
  // de seno puro pra nunca "afundar" abaixo do repouso, só subir.
  if(neckG){
    neckG.position.y = neckG.userData._posYRepouso + Math.abs(Math.sin(fase)) * AMPLITUDE_BOB_PESCOCO_LOBO;
  }
}
// `node --check` OK. Diff 100% aditivo. Ver CHECKPOINT-v373_036-item22a-patas-lobo.md.
// =====================================================================
// =====================================================================
// =====================================================================
// Pedido do usuário: o lobo selvagem rosna quando está prestes a atacar
// — o avatar (22b) OU qualquer outra ameaça, ex. confronto com elefante
// (22c, generalização). Diferente do resto do projeto (sons sintetizados
// por osciladores Web Audio — ver `tocarSomMordidaVermeAreia` e outras
// funções `tocarSom*`), este é o primeiro som do hub a usar um ÁUDIO
// GRAVADO de verdade, entregue pelo usuário como data URL completo
// (`data:audio/mpeg;base64,...`, preservado em
// `ativo-audio-rosnadoLobo-dataurl.txt`/`ativo-audio-uivoLobo-dataurl.txt`
// nos checkpoints anteriores) — reproduzido via `new Audio(dataUrl)`,
// sem precisar hospedar arquivo separado nem recriar o som por síntese.
//
// Cooldown POR LOBO (`lobo._cooldownRosnado`, campo novo no objeto do
// lobo, mesmo padrão de `lobo.cooldownAtaque`) evita repetir o rosnado a
// cada frame enquanto o mesmo lobo permanece atacando — só rosna de novo
// depois de `TEMPO_COOLDOWN_ROSNADO_LOBO` segundos.
const TEMPO_COOLDOWN_ROSNADO_LOBO = 6; // segundos — calibrar em teste real
// [NOVO — Vibração ao rugido/ataque de lobo direcionado ao jogador, e a
// qualquer impacto sofrido pelo avatar] Pedido do usuário: vibrar o celular
// nesses dois casos. Usa a Vibration API do navegador (`navigator.vibrate`)
// — suportada em Chrome/Android; Safari/iOS não suporta essa API, por isso
// a checagem `typeof navigator.vibrate === 'function'` evita erro nesses
// aparelhos (falha silenciosa, mesmo padrão de robustez já usado em áudio
// bloqueado por autoplay, ver tocarSomRosnadoLobo logo abaixo). Aceita tanto
// um número (ms) quanto um padrão (array de ms vibra/pausa/vibra...).
function vibrarCelular(duracaoOuPadraoMs){
  try{
    if(typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'){
      navigator.vibrate(duracaoOuPadraoMs);
    }
  }catch(e){}
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
const AUDIO_DATAURL_UIVO_LOBO = "/static/jogo/audio/uivo-lobo.mp3";
// `node --check` OK. Diff 100% aditivo. Ver CHECKPOINT-v373_038-item22d-uivo-lua-cheia.md.
// =====================================================================
const AUDIO_DATAURL_ROSNADO_LOBO = "/static/jogo/audio/rosnado-lobo.mp3";
// `node --check` OK. Diff 100% aditivo. Ver CHECKPOINT-v373_037-item22b22c-rosnado-lobo.md.
// =====================================================================
// =====================================================================
// [NOVO — Etapa 28.8] GENERALIZAÇÃO DA VINGANÇA — LOBOS
// =====================================================================
// Segundo ser generalizado a partir da camada universal da 28.1. O lobo
// NUNCA foge de verdade hoje (sobrevive a um golpe e fica 'enfurecido' —
// ataca mais forte/rápido, nunca corre) — só existia uma transição de
// DESISTÊNCIA da perseguição ('perseguindo' -> 'recuando' -> 'retornando',
// já existente desde o Sistema de Lobos, disparada quando a ameaça foge
// pra longe demais da matilha). Decisão de arquitetura ASSUMIDA nesta
// etapa (consultada com o usuário antes de escrever qualquer código, mesmo
// espírito da 28.6): em vez de inventar uma fuga nova do zero, o gatilho de
// rancor do lobo é essa MESMA desistência ('recuando'), mas só quando o
// lobo tinha sido atingido durante aquela perseguição específica
// (`lobo._foiFeridoNestaCacada`, setado em enfurecerLobo, consumido e
// zerado no único ponto de entrada em 'recuando' — ver
// atualizarLobosSelvagens). Do ponto de vista do jogador o efeito é o
// mesmo do jacaré/NPC de vila: "eu apanhei, o bicho foi embora, e algum
// tempo depois ele volta puto".
//
// Diferença de arquitetura vs. jacaré/NPC de vila: como o lobo já tem uma
// máquina de estados PRÓPRIA rica (territorial/alerta/perseguindo/atacar/
// recuando/retornando, tudo dentro de atualizarLobosSelvagens, acoplada à
// matilha — raioDeteccao, matilha.loboAtacando, sistema de confiança/
// domesticação), reaproveitar esses estados pra uma perseguição de
// vingança de LONGO alcance seria arriscado: a própria lógica de abandono
// (RAIO_ABANDONO_PERSEGUICAO_LOBO) cancelaria a vingança assim que o
// jogador estivesse longe da matilha — exatamente o caso comum depois do
// intervalo de espera do rancor. Por isso, mesmo padrão do NPC de vila
// (28.7): um único choke point (`lobo._emVinganca`, checado bem no topo do
// forEach de atualizarLobosSelvagens) desliga TODA a máquina de estados
// normal deste indivíduo enquanto durar a vingança, e a função própria
// abaixo cuida do movimento/ataque, sem os limites de território da
// matilha. Os helpers de baixo nível do lobo (encararAlvoLobo,
// animarPatasLobo, tocarSomRosnadoLobo) SÃO reaproveitados — só a máquina
// de estados de alto nível é substituída.
// =====================================================================
// Mesma distância de confronto do jacaré/NPC de vila (28.4/28.7), na
// escala NATIVA do sistema de lobos (RAIO_ATAQUE_LOBO/RAIO_TERRITORIO_
// MATILHA não multiplicam FATOR_ESCALA_MUNDO — convenção própria e mais
// antiga deste subsistema; mantida aqui por consistência com o resto do
// código do lobo, em vez de importar a convenção do jacaré).
const DIST_CONFRONTO_VINGANCA_LOBO = 4;
// Pausa dramática do rosnado antes do combate — substitui a "fala" do
// jacaré/NPC de vila (lobo não fala). Duração fixa, decisão de valor
// ASSUMIDA, fácil de ajustar.
const DURACAO_RUGIDO_VINGANCA_LOBO = 1.6;
//<<< FIM DO TRECHO ORIGINAL 18

export { PM4_CFG, PM4_PECAS, PM4, PM4A, PM4V, PM6_CFG, PM6_MAXPUFFS, PM6_PECAS, PM6, PM6S, PM6V, PM7_CFG, PM7_PECAS, PM7, PM7S, PM7A, PM7V, PM8_CFG, PM8_PECAS, PM8, PM8S, PM8V, corCopaRedonda, POSICOES_COLISAO_ARVORES, dummy, ESTACOES_DO_ANO, DIAS_POR_ESTACAO, NOMES_ESTACAO, PALETA_ESTACAO_ARVORES, MODOS_JACARE, WALK_JACARE, DIALOGO_JACARE, calcularTempoVisivelBalao, jacares, MAX_JACARES, CHANCE_JACARE_POR_LAGO, PROB_JACARE_PANTANO_POR_CHUNK, PROB_JACARE_PRAIA_POR_CHUNK, MAX_JACARES_DINAMICOS, jacaresPorChunk, JACARE_HP_MAX, sortearNovoAlvoAndarJacare, lerpAnguloJacare, MERGULHO_JACARE, geoParticulaAguaJacare, matParticulaSplashJacare, matParticulaBolhaJacare, POOL_PARTICULAS_AGUA_JACARE, MAX_PARTICULAS_AGUA_JACARE, CORES_FLOR, dummyRecurso, FATOR_ESPACAMENTO_CASAS_VILA, POSICOES_CASAS_VILA_ORIGINAL, POSICOES_CASAS_VILA, HUB_LOJA_K, HUB_LOJA_CFG, HUB_LOJA_EST, RAIO_EXCLUSAO_RECURSO_PERTO_CASA, pertoDemaisDeCasa, texturaAura, texturaGradienteAuraElemental, ITENS_CONSUMIVEIS, GANHO_CONSUMIVEL_BOM, GANHO_CURA_CONSUMIVEL_BOM, GANHO_CONFIANCA_JACARE, LIMIAR_CONFIANCA_JACARE_AMIGO, createShellFurMaterial, makeBaseTexture, VARIANTES_LOBO, construirModeloLobo, adaptarModeloLoboOmegaParaHub, FLAG_ECOLOGIA_LOBOS_L4, DURACAO_MIN_ESTADO_ECOLOGIA_LOBOS, DURACAO_VAR_ESTADO_ECOLOGIA_LOBOS, RAIO_SEGURO_TRANSICAO_ECOLOGIA_LOBOS, ESTADOS_LOBO_INSEGUROS_PARA_TRANSICAO_L4, FLAG_SINAIS_ECOLOGICOS_LOBOS_L7, INTERVALO_SINAL_ECOLOGICO_LOBOS_MIN, INTERVALO_SINAL_ECOLOGICO_LOBOS_MAX, RAIO_OUVIR_UIVO_DISTANTE_L7, RAIO_PEGADAS_DISTANTE_L7, MAX_PEGADAS_ATIVAS_L7, ecologiaLobos, criarModeloPlantaCarnivora, plantasCarnivoras, sementesPlantaCarnivoraAtivas, sementePlantaCarnivoraPorChunk, PROB_SEMENTE_PLANTA_CARNIVORA_POR_CHUNK, MAX_SEMENTES_PLANTA_CARNIVORA_DINAMICAS, ALTURA_QUEDA_SEMENTE_PLANTA_CARNIVORA, VELOCIDADE_QUEDA_SEMENTE_PLANTA_CARNIVORA, ESCALA_INICIAL_PLANTA_CARNIVORA, ESCALA_ADULTA_PLANTA_CARNIVORA, FATOR_TEMPO_ATAQUE_PLANTA_CARNIVORA, MULT_RAIO_DETECCAO_INDIO_PLANTA_CARNIVORA, PESO_PREFERENCIA_INDIO_PLANTA_CARNIVORA, MULT_DANO_INDIO_PLANTA_CARNIVORA, CONFIG_PLANTA_CARNIVORA, DURACAO_CRESCIMENTO_PLANTA_CARNIVORA, DURACAO_ALERTA_ANTES_ATAQUE_PLANTA_CARNIVORA, DURACAO_LUNGE_ATAQUE_PLANTA_CARNIVORA, DURACAO_CAPTURA_PLANTA_CARNIVORA, DURACAO_RETORNO_PLANTA_CARNIVORA, DIST_LUNGE_ATAQUE_PLANTA_CARNIVORA, RAIO_PERSEGUICAO_PLANTA_CARNIVORA, VELOCIDADE_PERSEGUICAO_PLANTA_CARNIVORA, RAIO_OFERECER_FLOR_GELO_PLANTA_CARNIVORA, INTERVALO_BUSCA_FLOR_GELO_PLANTA_CARNIVORA, VELOCIDADE_PROJETIL_FOGO_PLANTA_CARNIVORA, DURACAO_MAX_PROJETIL_FOGO_PLANTA_CARNIVORA, RAIO_IMPACTO_PROJETIL_FOGO_PLANTA_CARNIVORA, DURACAO_COLAPSO_PLANTA_CARNIVORA, DURACAO_TRANSFORMACAO_FLOR_MAGICA_PLANTA_CARNIVORA, INTERVALO_PRODUCAO_ESTRELA_FLOR_MAGICA, DURACAO_NASCIMENTO_ESTRELA_FLOR_MAGICA, criarModeloSementePlantaCarnivora, NUM_CANDIDATOS_POSICAO_PLANTA_CARNIVORA, PROFUNDIDADE_DEPRESSAO_MAX_PLANTA_CARNIVORA, MULT_PROB_TERRENO_PLANO_PLANTA_CARNIVORA, MULT_PROB_DEPRESSAO_MAX_PLANTA_CARNIVORA, FOLGA_OBSTACULO_PLANTA_CARNIVORA, FOLGA_OCA_PLANTA_CARNIVORA, DIST_MIN_CONSTRUCAO_JOGADOR_PLANTA_CARNIVORA, iniciarTransformacaoFlorMagica, COR_ALVO_PETALA_FLOR_MAGICA, COR_ALVO_MIOLO_FLOR_MAGICA, COR_ALVO_EMISSIVO_FLOR_MAGICA, aplicarAparenciaFlorMagica, aplicarCorOlhosLobo, RAIO_CONFIANCA_LOBO, GANHO_CONFIANCA_LOBO_POR_SEGUNDO, LIMIAR_CONFIANCA_LOBO_DOMESTICADO, FOME_LOBO_MAX, GANHO_FOME_LOBO_POR_SEGUNDO, LIMIAR_FOME_LOBO_CACA, RAIO_DETECCAO_CACA_LOBO, RAIO_CAPTURA_CACA_LOBO, VELOCIDADE_CACA_LOBO, ESPECIES_CACAVEIS_LOBO, CURA_MATILHA_POR_CACA, RAIO_BANQUETE_MATILHA, FAUNA_REPRODUZIVEL, TEMPO_CICLO_REPRODUCAO_FAUNA, RAIO_NASCIMENTO_FILHOTE_FAUNA, FREQ_CICLO_PASSADA_LOBO, AMPLITUDE_COXA_PASSADA_LOBO, AMPLITUDE_CANELA_PASSADA_LOBO, LIMIAR_VELOCIDADE_PATAS_LOBO_PARADO, AMPLITUDE_BOB_PESCOCO_LOBO, FREQ_RESPIRACAO_LOBO_PARADO, AMPLITUDE_RESPIRACAO_LOBO_PARADO, animarPatasLobo, TEMPO_COOLDOWN_ROSNADO_LOBO, vibrarCelular, AUDIO_DATAURL_UIVO_LOBO, AUDIO_DATAURL_ROSNADO_LOBO, DIST_CONFRONTO_VINGANCA_LOBO, DURACAO_RUGIDO_VINGANCA_LOBO };
concluir('lote-folha-03', __t0);
