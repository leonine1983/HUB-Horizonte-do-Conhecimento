// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
import { lerpAnguloJacare, ecologiaLobos, MAX_PEGADAS_ATIVAS_L7, CONFIG_PLANTA_CARNIVORA, aplicarCorOlhosLobo, POSICOES_CASAS_VILA, texturaAura } from './lote-folha-03.js';
import { powerupsAtivos, powerupsConfigAtivos, VELOCIDADE_ELEFANTE, COR_OLHO_ALERTA_LOBO, INTENSIDADE_OLHO_ALERTA_LOBO, VELOCIDADE_LOBO, materialCalca, materialSapato } from './lote-folha-11.js';
import { QUADRIL_X_BASE, DEFINICAO_ZONAS, LIMIAR_ATIVACAO_LINHAS_VENTO_VOO, grupoLinhasVentoVoo, OPACIDADE_MAX_LINHAS_VENTO_VOO, linhasVentoVoo, VELOCIDADE_LINHAS_VENTO_VOO, novaPosicaoLinhaVentoVoo, HUB_AGULHAS_CFG, _hubCorHex, _hubMisturar, HUB_VENTOS_CFG, HUB_CORRENTES_CFG, HUB_FLORIDO_CFG, HUB_GVENTOS_CFG, HUB_GRAIZES_CFG, HUB_TRIBO_CFG, HUB_TRIBO_COM_CFG, HUB_WONDER_EST, HUB_WONDER_VAR_EST, HUB_WONDER_CFG, hubWonderCrescimento, hubWonderVarSalto, HUB_SERP_BAIXO, HUB_CINE_EST, HUB_CINE_CFG, hubCinePeso, HUB_PERF_CFG, hubPerfOrcamento, HUB_SAVE_CFG, HUB_SAVE_PERIGO, hubSavePlano, hubSaveNum, hubSaveObj, hubSaveInt, hubSaveCopiaNomeadas, hubSaveBytes, HUB_TVR_EST, HUB_TVR_CFG, hubTvrLinhas, SistemaRastroMissao, DISTANCIA_PROXIMA_MARCADOR_FIM_RASTRO_MISSAO, DISTANCIA_DISTANTE_MARCADOR_FIM_RASTRO_MISSAO, INTENSIDADE_MINIMA_PROXIMIDADE_MARCADOR_FIM_RASTRO_MISSAO, geoBau4LCaixa, matBau4LMadeira, geoBau4LTampa, matBau4LOuro, geoBau4LFaixa, matBau4LFerro, geoBau4LFecho, matBau4LArmadilha, matBau4LFecho, matBau4LFeixeNuvem } from './lote-folha-12.js';
import { TUTORIAL_JAULA_TAMANHO, estadoLuzCastelo11, fontesLuzCastelo11, LUZES_CASTELO_MAX_11, matChamaCastelo, HUB_FLORIDO_POSES, hubChefePecasFlorido, hubChefePoseVisual, hubChefeArenaMedir, hubCcMat, hubCcChapeu, HUB_TRIBO_REA_EST, hubTriboNivel, hubCcTextura, hubCcArco } from './lote-folha-04.js';
import { COORDS_PORTAIS } from './lote-folha-01.js';
import { HUB_REGIOES_CFG, cenaCavernaInterior, NIVEL_OCEANO } from './lote-folha-10.js';
import { _ocPecaTris } from './lote-folha-02.js';
import { HUB_TRIBO_GES_EST, _hsEase, HUB_SERP_FIXOS, HUB_SERP_ALTO, hubSerpRaio, _hsNorm, _hsSub, _hsCruz, HUB_SERP_EST, HUB_SERP4_EST, HUB_SERP_CFG, hubSerpCirculos, HUB_SERP4_CFG, ALCANCE_TRAS_RASTRO_MISSAO, ALCANCE_FRENTE_RASTRO_MISSAO, obterCaminhoDecimadoParaRastro, MAX_PARTICULAS_RASTRO_MISSAO, TAMANHO_MIN_RASTRO_MISSAO, TAMANHO_MAX_RASTRO_MISSAO, BRILHO_MIN_RASTRO_MISSAO, BRILHO_MAX_RASTRO_MISSAO, VELOCIDADE_MIN_PULSACAO_RASTRO_MISSAO, VELOCIDADE_MAX_PULSACAO_RASTRO_MISSAO } from './lote-folha-05.js';
import { CATEGORIAS_GALERIA, HUB_TD } from './lote-folha-06.js';
import { ljxRetsZona, LJX_SETORES, HUB_CA_CFG, hubLojaEstrela, HUB_CV, HUB_CV_TITULOS, hubCvSlotPos, HUB_CV_EST, HUB_CA_EST, hubCaParaMundo, hubCvCaminho, hubCvPontoEm, hubMqFaseAtiva, HUB_MQ4_LUMI, hubMq4Prio, hubMq4NomeTobias, hubMq4Enfileirar, HUB_MQ5_DESCOBERTA, HUB_MQ5_DICAS, VIDA_PEDREGULHO_VIVO, VIDA_MINHOCA_MAGMA, COR_CHAO_INSTAVEL_ESTAVEL, RAIO_CHAO_INSTAVEL_CE10, DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_MIN, DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_VAR, COR_ROCHA_CE10_BASE, DURACAO_PRESA_ROCHA_CE10_MIN, DURACAO_PRESA_ROCHA_CE10_VAR, COR_LAVA_CE10_FRIA, RAIO_LAVA_ASCENDENTE_CE10, ALTURA_MAX_LAVA_ASCENDENTE_CE10, ESCALA_LAVA_CE10_BAIXO, DURACAO_BAIXO_LAVA_CE10_MIN, DURACAO_BAIXO_LAVA_CE10_VAR, npcsComFlorReal, hashEstavelIdNpc, CHANCE_NPC_COMECA_COM_FLOR, estatFlorNpc, reservasFlorNpc, emFlorNpc } from './lote-folha-13.js';
import { matPosteIluminacaoHaste397, matPosteIluminacaoLampada397 } from './lote-folha-07.js';
const __t0 = marcar('lote-folha-18');
//>>> TRECHO ORIGINAL 1
const _vecMundoJacare = new THREE.Vector3();
// Move `j` em linha reta (heading amortecido) rumo a (tx,tz), usando a
// velocidade já blendada em `j.cur.speed` — mesma matemática exata do
// bloco de movimento original (só extraída pra função pra ser reaproveitada
// pelos 4 estados que andam/nadam: passeio normal, indo pra beira, nadando
// e voltando). Devolve `true` quando já está "perto o bastante" do alvo.
function moverJacareRumoA(j, tx, tz, delta){
  const dx = tx - j.obj.position.x, dz = tz - j.obj.position.z;
  const dist = Math.hypot(dx, dz);
  if(dist > 0.05){
    const headingAlvo = Math.atan2(dx, dz);
    j.heading = lerpAnguloJacare(j.heading, headingAlvo, Math.min(1, delta*1.6));
  }
  j.obj.position.x += Math.sin(j.heading) * j.cur.speed * delta;
  j.obj.position.z += Math.cos(j.heading) * j.cur.speed * delta;
  return dist < 1.0;
}
// Animação + IA do Jacaré, chamada 1x por frame (mesmo ponto do loop
// principal que já chamava a versão antiga). Faz, por indivíduo, nesta
// ordem: (1) fala automática por proximidade; (2) gatilho autônomo do
// modo mergulho; (3) alvo de blend de pose pro estado atual (quad/biped/
// parado/nadando/flutuando); (4) IA de movimento (passeio em terra OU
// as 5 sub-fases do mergulho: indo/submergindo/nadando/flutuando/
// voltando/emergindo); (5) pose do rig — marcha procedural "natural"
// (joelho/cotovelo/quadril/ombro/lean/bob/piscada/respiração), tudo
// centralizado em WALK_JACARE (ver comentário no objeto de config).
// =====================================================================
// FASE 18.5 — JACARÉ PRESO NO GELO (depende da 18.3 — água congelada)
// =====================================================================
// Evento único por Inverno (sorteado, não garantido — ver
// PROB_JACARE_PRESO_GELO_AO_CONGELAR): um jacaré de LAGO DE VERDADE (só
// os com `j.lago` preenchido — pântano/praia sintéticos ficam de fora,
// mesmo critério já usado pra elegibilidade de amizade/montaria) fica
// visivelmente preso no meio do gelo, pedindo socorro. O jogador precisa
// acender a Tocha de Fogo já existente (`tochaAcesaTimer`/`RAIO_TOCHA`,
// ver seção Errantes) e ficar por perto — reaproveita o MESMO item e
// raio já implementados, em vez de criar uma mecânica de resgate nova.
// Isso "amolece" o gelo local o suficiente pra ele escapar; um "buraco"
// visual marca o local até re-congelar sozinho (nunca fica
// permanentemente descongelado, conforme pedido no roadmap), ou até o
// Inverno acabar de verdade (aí o degelo geral resolve tudo).
const PROB_JACARE_PRESO_GELO_AO_CONGELAR = 0.6; // nem todo Inverno tem o evento — dá variedade
const DURACAO_DEGELO_JACARE_PRESO = 4; // segundos de tocha acesa + perto (contínuos, com tolerância — ver abaixo) pra libertar
const DURACAO_BURACO_GELO_ABERTO = 45; // segundos até o buraco re-congelar sozinho, se o Inverno continuar
const FRASES_JACARE_PRESO_GELO = [
  '🐊 Socorro! Estou preso no gelo!',
  '🐊 Alguém me ajude, por favor!',
  '🐊 Está tão frio aqui embaixo...',
];
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function powerupAtivo(tipo){ return !!(powerupsAtivos[tipo] > 0); }
function multiplicadorVelocidadePowerup(){
  let m = 1;
  if(powerupAtivo('velocidade')) m *= powerupsConfigAtivos.velocidade || 1;
  if(powerupAtivo('peso')) m *= 0.78;
  return m;
}
function multiplicadorPuloPowerup(){
  let m = 1;
  if(powerupAtivo('super_salto')) m *= powerupsConfigAtivos.super_salto || 1;
  if(powerupAtivo('peso')) m *= powerupsConfigAtivos.peso || 1;
  return m;
}
function atravessarEstruturasPowerupAtivo(){ return powerupAtivo('atravessar_estruturas'); }
function respiracaoAquaticaPowerupAtiva(){ return powerupAtivo('respiracao_aquatica'); }
function invencibilidadePowerupAtiva(){ return powerupAtivo('invencibilidade'); }
// [NOVO — Etapa A6/10] Poder da Estrela Mágica (seção 14: imunidade +
// seção 15: derrota instantânea). A imunidade é plugada em
// aplicarDanoJogador (ver `|| poderEstrelaAtivo()` logo abaixo, mesmo
// ponto de entrada único de dano ao jogador); a derrota instantânea é
// plugada em aplicarAcertoArma via ehVulneravelPoderEstrela().
function poderEstrelaAtivo(){ return powerupAtivo('poder_estrela'); }
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function resumirSinaisEcologicosL7(){
  const c = ecologiaLobos.ultimoCentroConhecido;
  const ativo = ecologiaLobos.estado === 'A';
  return `Sinais Ecológicos (L7): estado do slot=${ecologiaLobos.estado} | sinais ${ativo ? 'ATIVOS' : 'inertes (só atuam no estado A)'} | último território conhecido=${c ? `(${c.x.toFixed(1)}, ${c.z.toFixed(1)})` : 'nenhum ainda'} | próximo sinal em ${ativo ? ecologiaLobos.proximoSinalL7.toFixed(0)+'s' : '—'} | pegadas ativas=${ecologiaLobos.pegadasAtivasL7.length}/${MAX_PEGADAS_ATIVAS_L7}`;
}
// `node --check` OK. Diff 100% aditivo — não altera atualizarEcologiaLobos
// além da captura de `ultimoCentroConhecido`/chamada de `limparPegadas
// EcologiaLobosL7` (ambas antes de decidir o próximo estado). Nenhum
// PointLight novo, nenhuma colisão nova, nenhum THREE.Sprite (pegada é
// só um MeshBasicMaterial escuro, sem brilho — rastro de terra, não
// marcador mágico). Ver CHECKPOINT-v373_573-lobos-L7-sinais-ecologicos.md.
// =====================================================================
// =====================================================================
// [NOVO — "Elefante", Item 15/17, pedido do usuário: "implante esse
// =====================================================================
// Geometria extraída/adaptada do protótipo React standalone
// source_1788051524128.html (componente `Ek()`, "Elefante Low-Poly") —
// 100% Three.js puro (nada de .glb/.gltf), mesma filosofia de
// construirModeloLobo/criarModeloJacareGrande. Todas as medidas e
// posições relativas são as MESMAS do protótipo original — só foram
// removidos os recursos de "vitrine" que não fazem sentido pra um bicho
// de mundo aberto visto de longe: pupila que rastreia a câmera, troca
// ao vivo entre 8 texturas de material, auto-rotate contínuo, pálpebra/
// rugas da tromba animadas quadro a quadro. A pose da tromba, que no
// protótipo era controlada por um slider (0=enrolada, 1=esticada), foi
// congelada numa pose de repouso (levemente curvada pra baixo/frente,
// como um elefante andando devagar).
const VARIANTES_ELEFANTE = [
  { id:'savana',    nome:'Elefante de Savana',   corPele:'#8B7355', corPresa:'#FFF8E7' },
  { id:'floresta2', nome:'Elefante da Floresta',  corPele:'#5f5346', corPresa:'#f0e8d0' }, // mais escuro/acinzentado — nome com "2" pra não colidir com TIPOS_BIOMA.FLORESTA
  { id:'claro',     nome:'Elefante Claro',        corPele:'#a89478', corPresa:'#FFF8E7' },
];
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function patrulharElefante(elefante, delta){
  const p = elefante.obj.position;
  const manada = elefante.manada;
  elefante.timerDecisao -= delta;
  if(elefante.timerDecisao <= 0 || !elefante.alvo || p.distanceTo(elefante.alvo) < 0.8){
    elefante.timerDecisao = 5 + Math.random()*6;
    const ang = Math.random()*Math.PI*2;
    const dist = 2 + Math.random()*6;
    let candX = elefante.origem.x + Math.cos(ang)*dist;
    let candZ = elefante.origem.z + Math.sin(ang)*dist;
    if(manada.centro.distanceTo(new THREE.Vector3(candX,0,candZ)) > manada.raio){
      const dirCentro = new THREE.Vector3().subVectors(manada.centro, elefante.origem);
      if(dirCentro.length() > 0.01) dirCentro.normalize();
      candX = elefante.origem.x + dirCentro.x*dist;
      candZ = elefante.origem.z + dirCentro.z*dist;
    }
    elefante.alvo = new THREE.Vector3(candX, 0, candZ);
  }
  let dir = null;
  if(elefante.alvo){
    dir = new THREE.Vector3().subVectors(elefante.alvo, p);
    dir.y = 0;
    if(dir.length() > 0.2) dir.normalize(); else dir = null;
  }
  if(dir){
    p.x += dir.x * VELOCIDADE_ELEFANTE * delta;
    p.z += dir.z * VELOCIDADE_ELEFANTE * delta;
    const anguloAlvo = Math.atan2(dir.x, dir.z);
    let diff = anguloAlvo - elefante.obj.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    elefante.obj.rotation.y += diff * Math.min(1, delta*3); // giro mais pesado/lento que o do lobo (5)
  }
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function inicializarVidaPlantaCarnivora(planta){
  planta.estadoVivo = 'buscando'; // 'buscando' (idle) <-> 'alerta' -> 'atacando' -> 'capturando' -> 'alimentando' -> 'retornando' -> 'buscando' (Etapa A3) | 'colapsando' (Etapa A4, terminal)
  planta.alvo = null;
  planta.tempoEstadoVivo = 0; // [NOVO — Etapa A3] cronômetro do estado atual (substitui o `stateTime` do protótipo)
  planta.danoAplicadoAtaque = false; // [NOVO — Etapa A3] garante 1 golpe por sequência de ataque (zerado ao entrar em ATACANDO)
  planta.faseTempo = Math.random() * 1000; // desfasa o balanço entre plantas (protótipo só tinha 1 instância)
  planta.trapOpen = 0;
  planta.biteTarget = 0;
  planta.bite = 0;
  planta.swayZ = 0; // deslocamento local de "respiração" (ver nota em atualizarPlantasCarnivorasVivas — nunca aplicado direto sobre a posição no MUNDO)
  planta.headBaseY = planta.modelo.head.position.y; // capturado na hora, em vez de repetir o "3.12" do protótipo (que na prática já divergia do 3.18 real de criação — ver checkpoint)
  // [NOVO — perseguição móvel, ver RAIO_PERSEGUICAO_PLANTA_CARNIVORA acima]
  // Âncora FIXA do ponto de germinação — nunca muda depois disso.
  // planta.x/z continuam existindo (todo o resto do arquivo já lê/escreve
  // neles), mas agora representam a raiz ATUAL, que pode se afastar de
  // xBase/zBase durante 'perseguindo' e sempre volta pra cá em
  // 'retornando' (mesmo padrão de antes, só que o ponto de retorno agora
  // é xBase/zBase em vez do imutável x/z original).
  planta.xBase = planta.x;
  planta.zBase = planta.z;
  // [NOVO — Etapa A4, "Combate/fraqueza a fogo"] Formato compatível com o
  // pipeline de dano/morte GENÉRICO do jogo (aplicarAcertoArma espera
  // ent.ia.hp/ent.item/ent.obj/ent.uid em qualquer alvo, mesmo formato já
  // usado por malignos/fauna/NPCs) — sem isso a planta não poderia ser
  // ferida por nenhuma arma comum (regra 4 do PROMPT-IMPLANTACAO: "qualquer
  // arma pode causar dano"). `item.subtipo` não entra em nenhum
  // `eficazContra` de arma existente, então toda arma aplica seu dano-base
  // normal — só a bola de fogo tem tratamento especial (fireMultiplier),
  // ver aplicarDanoElementalPlantaCarnivora, fora deste pipeline genérico.
  planta.ia = { hp: CONFIG_PLANTA_CARNIVORA.maxHP, hpMax: CONFIG_PLANTA_CARNIVORA.maxHP, sprite: null };
  planta.item = { id: 'planta_carnivora', tipo: 'planta', subtipo: 'planta_carnivora', nome: 'Planta Carnívora' };
  planta.uid = 'planta_carnivora_' + Math.random().toString(36).slice(2);
  // [NOVO — Combo flor de gelo, Sub-etapa 1/4] true depois que o jogador
  // alimenta a planta com 1 Flor de Gelo (ver alimentarPlantaComFlorGelo).
  // Ainda não faz nada sozinho — o disparo da bola de fogo "carregada"
  // (Sub-etapa 2) é que vai ler/consumir esta flag.
  planta.florGeloCarregada = false;
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function acalmarLoboEnfurecido(lobo){
  lobo.enfurecido = false;
  // [ALTERADO — Item 10-13, sub-item 3] Antes desta etapa sempre zerava
  // pra 0x000000; agora, se o lobo ainda estiver em pleno
  // alerta/perseguição/ataque quando o timer enfurecido expirar, devolve
  // pro âmbar de alerta em vez de apagar o glow por completo — evita o
  // olho "piscar" pra normal por 1 frame no meio de uma perseguição.
  const aindaEmAlerta = (lobo.estado === 'alerta' || lobo.estado === 'perseguindo' || lobo.estado === 'atacar');
  aplicarCorOlhosLobo(lobo, aindaEmAlerta ? COR_OLHO_ALERTA_LOBO : 0x000000, aindaEmAlerta ? INTENSIDADE_OLHO_ALERTA_LOBO : 0);
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function patrulharLobo(lobo, delta){
  const p = lobo.obj.position;
  const matilha = lobo.matilha;
  lobo.timerDecisao -= delta;
  if(lobo.timerDecisao <= 0 || !lobo.alvo || p.distanceTo(lobo.alvo) < 0.6){
    lobo.timerDecisao = 3 + Math.random()*4;
    const ang = Math.random()*Math.PI*2;
    const dist = 2 + Math.random()*5;
    let candX = lobo.origem.x + Math.cos(ang)*dist;
    let candZ = lobo.origem.z + Math.sin(ang)*dist;
    if(matilha.centro.distanceTo(new THREE.Vector3(candX,0,candZ)) > matilha.raio){
      const dirCentro = new THREE.Vector3().subVectors(matilha.centro, lobo.origem);
      if(dirCentro.length() > 0.01) dirCentro.normalize();
      candX = lobo.origem.x + dirCentro.x*dist;
      candZ = lobo.origem.z + dirCentro.z*dist;
    }
    lobo.alvo = new THREE.Vector3(candX, 0, candZ);
  }
  let dir = null;
  if(lobo.alvo){
    dir = new THREE.Vector3().subVectors(lobo.alvo, p);
    dir.y = 0;
    if(dir.length() > 0.15) dir.normalize(); else dir = null;
  }
  if(dir){
    p.x += dir.x * VELOCIDADE_LOBO * delta;
    p.z += dir.z * VELOCIDADE_LOBO * delta;
    const anguloAlvo = Math.atan2(dir.x, dir.z);
    let diff = anguloAlvo - lobo.obj.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    lobo.obj.rotation.y += diff * Math.min(1, delta*5);
  }
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function criarPerna(lado){
  const quadril = new THREE.Group(); // pivô do QUADRIL — mesmo papel que `pivo` tinha antes
  quadril.position.set(lado*QUADRIL_X_BASE, 0.86, 0);
  // Cruz)"] Coxa mais grossa e mais curta (mesmo método das Etapas B/C/D:
  // só constantes de geometria, nenhum pivô novo nem renomeado). Antes:
  // raio 0.093/comprimento 0.16, quadril→joelho=-0.23. Agora: raio 0.12/
  // comprimento 0.12, quadril→joelho=-0.18 (leitura infantil, coxa grossa
  // e curta como na referência).
  // Coxa: quadril(y=0) até joelho(y=-0.18).
  const coxa = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.12, 4, 8), materialCalca);
  coxa.position.y = -0.09;
  coxa.castShadow = true;
  quadril.add(coxa);
  const joelho = new THREE.Group(); // pivô do JOELHO
  joelho.position.y = -0.18;
  quadril.add(joelho);
  // mesma proporção da coxa acima. Antes: raio 0.075/comprimento 0.16,
  // joelho→tornozelo=-0.23. Agora: raio 0.10/comprimento 0.12,
  // joelho→tornozelo=-0.18 — soma 0.18+0.18=0.36 (era 0.23+0.23=0.46,
  // mesma redução proporcional (~-22%) já aplicada ao braço na Etapa D).
  // IMPORTANTE: essa mudança de alcance é a razão do recálculo do
  // OFFSET_PES_AVATAR acima (0.355→0.455) — ver comentário lá.
  const canela = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.12, 4, 8), materialCalca);
  canela.position.y = -0.09;
  canela.castShadow = true;
  joelho.add(canela);
  const tornozelo = new THREE.Group(); // pivô do TORNOZELO
  tornozelo.position.y = -0.18;
  joelho.add(tornozelo);
  const pe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.24), materialSapato);
  pe.position.set(0, 0, 0.05); // mesmo offset Z que já existia, agora relativo ao tornozelo
  pe.castShadow = true;
  tornozelo.add(pe);
  quadril.joelho = joelho;
  quadril.tornozelo = tornozelo;
  quadril.pe = pe;
  // [NOVO — Etapa 7/10, 24-8-26] Referências extras (mesmo padrão de
  // `.joelho`/`.tornozelo`/`.pe` acima, e mesmo padrão de
  // `ombro.bracoSup`/`.antebraco` da Etapa 6/10) pra permitir escalar a
  // coxa e a canela a partir de aplicarPernasAvatar(), sem precisar
  // mudar a assinatura de retorno da função.
  quadril.coxa = coxa;
  quadril.canela = canela;
  return quadril;
}
const pernaEsquerda = criarPerna(-1);
const pernaDireita = criarPerna(1);
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const VERSOES_LUMI = {
  inicial: {
    nome: 'Joaninha Inicial',
    emoji: '🔴',
    corCorpo: 0xE3342B,
    descricaoDesbloqueio: 'Disponível desde o início.',
    desbloqueada: () => true,
  },
  sabia: {
    nome: 'Joaninha Sábia',
    emoji: '🔵',
    corCorpo: 0x4A90E2,
    descricaoDesbloqueio: 'Chegue ao nível 5 e acerte 10 perguntas do Quiz BNCC.',
    desbloqueada: (e) => e.nivel >= 5 && (e.quizzesCorretos||0) >= 10,
  },
  protetora: {
    nome: 'Joaninha Protetora',
    emoji: '🟢',
    corCorpo: 0x2ECC71,
    descricaoDesbloqueio: 'Complete as 4 missões de segurança digital (derrote o Sussurrador, o Verme, a Sombra e o Enxame).',
    desbloqueada: (e) => ['derrotar_sussurrador','derrotar_verme','derrotar_sombra','derrotar_enxame']
      .every(id => e.missoes && e.missoes[id] && e.missoes[id].concluida),
  },
  dourada: {
    nome: 'Joaninha Dourada',
    emoji: '🟡',
    corCorpo: 0xFFD700,
    descricaoDesbloqueio: 'Tenha 100.000 ⭐ depositadas no banco.',
    desbloqueada: (e) => (e.saldoBancoEstrelas||0) >= 100000,
  },
  arcoiris: {
    nome: 'Joaninha Arco-Íris',
    emoji: '🌈',
    corCorpo: 0xFFFFFF, // ignorado — cor ciclada a cada frame, ver aplicarVisualVersaoLumi
    descricaoDesbloqueio: 'Visite todas as zonas do mapa.',
    desbloqueada: (e) => (e.zonasVisitadas||[]).length >= DEFINICAO_ZONAS.length,
  },
  sombria: {
    nome: 'Joaninha Sombria',
    emoji: '🟣',
    corCorpo: 0x9B59B6,
    descricaoDesbloqueio: 'Derrote 50 NFTs malignos no total.',
    // TROCADO na v233 (a pedido do Rogério): usava errantesDerrotados.total
    // (Errantes, sistema separado dos malignos) — agora usa o contador
    // vitalício malignosDerrotadosTotal, novo nesta versão (ver
    // estadoPadrao() e removerMaligno()), que soma qualquer subtipo de NFT
    // maligno derrotado, dentro ou fora de invasão.
    desbloqueada: (e) => (e.malignosDerrotadosTotal||0) >= 50,
  },
  lendaria: {
    nome: 'Joaninha Lendária',
    emoji: '⚪',
    corCorpo: 0xFFFFFF,
    descricaoDesbloqueio: 'Chegue ao nível 10 com as outras 6 versões já desbloqueadas.',
    desbloqueada: (e) => e.nivel >= 10 && ['sabia','protetora','dourada','arcoiris','sombria']
      .every(v => (e.versoesLumiDesbloqueadas||[]).includes(v)),
  },
};
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function criarJaulaTutorial(){
  const grupo = new THREE.Group();
  grupo.name = 'jaulaTutorial';
  const matBarra = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.8 });
  const geoBarra = new THREE.BoxGeometry(0.12, TUTORIAL_JAULA_TAMANHO, 0.12);
  const meio = TUTORIAL_JAULA_TAMANHO / 2;
  // 4 cantos + 1 barra central em cada uma das 4 paredes — EXCETO a parede
  // da frente (+z, "saída"), que fica sem barra central de propósito: é
  // essa barra que a Etapa 1c/Step 2 (pular) vai quebrar pra abrir passagem.
  const posicoesBarras = [
    [-meio, -meio], [meio, -meio], [-meio, meio], [meio, meio], // 4 cantos
    [0, -meio], [-meio, 0], [meio, 0], // barra central: trás + 2 laterais
    [0, meio] // barra central da FRENTE — é a "barraSaidaJaulaTutorial"
  ];
  posicoesBarras.forEach(([x, z], i) => {
    const barra = new THREE.Mesh(geoBarra, matBarra);
    barra.position.set(x, meio, z);
    barra.name = (i === posicoesBarras.length - 1) ? 'barraSaidaJaulaTutorial' : 'barraJaulaTutorial';
    barra.castShadow = true;
    grupo.add(barra);
  });
  // Teto de ripas, só decorativo (sem colisão própria — o jogador não tem
  // como tentar subir nesta fase inicial do jogo, picareta ainda nem foi
  // equipada, ver Etapa 1d).
  const teto = new THREE.Mesh(new THREE.BoxGeometry(TUTORIAL_JAULA_TAMANHO + 0.2, 0.1, TUTORIAL_JAULA_TAMANHO + 0.2), matBarra);
  teto.position.set(0, TUTORIAL_JAULA_TAMANHO, 0);
  grupo.add(teto);
  return grupo;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function atualizarLinhasVentoVoo(delta, intensidade){
  const ativo = intensidade > LIMIAR_ATIVACAO_LINHAS_VENTO_VOO;
  grupoLinhasVentoVoo.visible = ativo;
  if(!ativo) return;
  const opacidadeAlvo = THREE.MathUtils.clamp(
    (intensidade - LIMIAR_ATIVACAO_LINHAS_VENTO_VOO) / (1 - LIMIAR_ATIVACAO_LINHAS_VENTO_VOO), 0, 1
  ) * OPACIDADE_MAX_LINHAS_VENTO_VOO;
  for(const l of linhasVentoVoo){
    l.mesh.position.z += VELOCIDADE_LINHAS_VENTO_VOO * delta;
    if(l.mesh.position.z > -0.4) novaPosicaoLinhaVentoVoo(l);
    l.mesh.material.opacity = opacidadeAlvo;
  }
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function resumirIluminacaoCastelo11(){
  const E = estadoLuzCastelo11;
  const acesas = E.slots ? E.slots.filter(s => s.fonte).length : 0;
  const det = E.slots ? E.slots.map((s, i) => `#${i}:${s.fonte ? (s.fonte.interior ? 'interior' : 'exterior') + '@' + s.nivel.toFixed(2) : 'apagada'}`).join(' ') : 'pool ainda não criado';
  return `castelo luz: ${E.noiteAnterior ? 'noite' : 'dia'} · fontes=${fontesLuzCastelo11.length} · PointLights acesas=${acesas}/${LUZES_CASTELO_MAX_11} · emissivo chama=${matChamaCastelo.emissiveIntensity.toFixed(1)} · ${det}`;
}
const matCaboTochaCastelo = new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.85 });
const matNuvemCastelo = new THREE.MeshStandardMaterial({ color: 0xf2f4fb, roughness: 1, transparent: true, opacity: 0.96 });
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function hubAgulhasPosicoes(hLegado, hNovo){   // PURA: posições determinísticas (busca em espiral) das agulhas
  const C = HUB_AGULHAS_CFG, out = [];
  const livre = (x, z, Rb) => {
    if(Math.abs(x) > C.limite || Math.abs(z) > C.limite) return false;
    if(!(hLegado(x, z) >= 2.5)) return false;
    for(let k = 0; k < 8; k++){ const a = k * Math.PI / 4; if(!(hLegado(x + Math.cos(a) * (Rb + 2.5), z + Math.sin(a) * (Rb + 2.5)) >= 1.8)) return false; }
    for(const q of COORDS_PORTAIS) if(Math.hypot(x - q.x, z - q.z) < C.distPortal) return false;
    for(const g of HUB_REGIOES_CFG.regioes) if(!g.foraDoMapaFixo && g.id !== 'vale-central' && Math.hypot(x - g.centro[0], z - g.centro[1]) < g.raio * 1.15 + C.distRegiaoExtra + Rb) return false;
    for(const o of out) if(Math.hypot(x - o.x, z - o.z) < C.separacao) return false;
    return true;
  };
  C.angulos.forEach((deg, k) => {
    const Rb = C.raios[k], H = C.alturas[k], ax = Math.cos(deg * Math.PI / 180) * C.raioAncora, az = Math.sin(deg * Math.PI / 180) * C.raioAncora;
    let p = livre(ax, az, Rb) ? [ax, az] : null;
    for(let r = 4; !p && r <= C.buscaMax; r += 4){ const n = Math.max(8, Math.round(r * 0.9)); for(let j = 0; j < n && !p; j++){ const a = j / n * Math.PI * 2, x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r; if(livre(x, z, Rb)) p = [x, z]; } }
    if(!p) return;
    let yb = hNovo(p[0], p[1]); for(let q = 0; q < 8; q++){ const a = q * Math.PI / 4; yb = Math.min(yb, hNovo(p[0] + Math.cos(a) * Rb, p[1] + Math.sin(a) * Rb)); }
    out.push({ id: 'agulha-' + (k + 1), x: p[0], z: p[1], raio: Rb, altura: H, yBase: yb });
  });
  return out;
}
function hubAgulhasGerarDados(lista){   // PURA: torres cônicas com degraus (anéis ímpares avançam), cor por estrato, neve no topo
  const C = HUB_AGULHAS_CFG, G = C.giros, A = C.aneis, pos = [], col = [], idx = [];
  const cA = _hubCorHex(C.corA), cB = _hubCorHex(C.corB), cG = _hubCorHex(C.corBase), cN = _hubCorHex(C.corNeve);
  lista.forEach((s, si) => {
    const off = pos.length / 3, rings = [{ r: s.raio * 1.1, y: s.yBase - 2.5, t: -1, i: 0 }, { r: s.raio, y: s.yBase, t: 0, i: 0 }];
    for(let i = 1; i <= A; i++){ const t = i / A; rings.push({ r: s.raio * Math.pow(1 - t, 0.8), y: s.yBase + s.altura * t, t: t, i: i }); }
    rings.forEach(R => {
      for(let g = 0; g <= G; g++){
        const th = (g % G) / G * Math.PI * 2;
        const n = (R.t > 0 && R.t < 1) ? Math.sin(3 * th + si * 1.9 + R.t * 4) * 0.5 + Math.sin(7 * th - si + R.t * 9) * 0.3 : 0;
        const rr = R.r * (1 + 0.12 * n) * ((R.i % 2 === 1) ? 1.07 : 1);
        pos.push(s.x + Math.cos(th) * rr, R.y, s.z + Math.sin(th) * rr);
        let m = (R.i % 2 === 1) ? cA : cB;
        m = _hubMisturar(cG, m, Math.min(1, Math.max(0, R.t * 6)));      // pé em tom de mata
        m = _hubMisturar(m, cN, Math.min(1, Math.max(0, (R.t - 0.86) / 0.1)));   // topo com neve
        const v = 0.92 + 0.08 * Math.sin(th * 13 + R.t * 11);
        col.push(m[0] * v, m[1] * v, m[2] * v);
      }
    });
    for(let a = 0; a < rings.length - 1; a++) for(let g = 0; g < G; g++){
      const i0 = off + a * (G + 1) + g, i1 = i0 + 1, i2 = off + (a + 1) * (G + 1) + g, i3 = i2 + 1;
      idx.push(i0, i2, i1, i1, i2, i3);
    }
  });
  return { posicoes: new Float32Array(pos), cores: new Float32Array(col), indices: idx };
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
function hubVentosPlantasPosicoes(achar, regiaoEm, pontos, inclinacao){   // PURA: [{x,z}] (achar({x,z}) -> {x,z} | null; inclinacao(x,z) -> u por u)
  const P = HUB_VENTOS_CFG.plantas, c = HUB_REGIOES_CFG.regioes.filter(r => r.id === HUB_VENTOS_CFG.regiao)[0].centro, M = HUB_REGIOES_CFG.mesas, out = [];
  for(let i = 0; i < P.angulos.length && out.length < P.max; i++){
    const a = P.angulos[i] * Math.PI / 180, p = achar({ x: c[0] + Math.cos(a) * P.raioAncora, z: c[1] + Math.sin(a) * P.raioAncora }); if(!p) continue;
    if(regiaoEm(p.x, p.z) !== HUB_VENTOS_CFG.regiao) continue;
    if(inclinacao(p.x, p.z) > P.inclinacaoMax) continue;
    if(M.some(m => Math.hypot(p.x - m.centro[0], p.z - m.centro[1]) < m.raio + P.folgaMesa)) continue;
    if(pontos.some(q => Math.hypot(q.x - p.x, q.z - p.z) < P.distMinTrilha)) continue;
    if(out.some(q => Math.hypot(q.x - p.x, q.z - p.z) < P.distMinEntre)) continue;
    out.push({ x: p.x, z: p.z });
  }
  return out;
}
function hubVentosEstadoInicial(){ const o = {}; HUB_VENTOS_CFG.microaventuras.forEach(d => { o[d.id] = { progresso: 0, concluida: false, visitados: [], tempo: 0 }; }); return o; }
function hubVentosEvento(sv, def, ev){   // PURA (muta sv): true se ESTE evento concluiu a microaventura
  const s = sv[def.id]; if(!s || s.concluida) return false; let mudou = false;
  if(def.id === 'ventos-chegada' && ev.tipo === 'regiao' && ev.regiao === HUB_VENTOS_CFG.regiao){ s.progresso = 1; mudou = true; }
  else if(def.id === 'ventos-trilha' && ev.tipo === 'farol' && Number.isInteger(ev.idx) && ev.idx >= 0 && s.visitados.indexOf(ev.idx) < 0){ s.visitados.push(ev.idx); s.progresso = s.visitados.length; mudou = true; }
  else if(def.id === 'ventos-resistir' && ev.tipo === 'topo' && Number.isFinite(ev.dt) && ev.dt > 0 && ev.dt < 5){ s.tempo = (s.tempo || 0) + ev.dt; const p = Math.min(def.meta, Math.floor(s.tempo)); if(p !== s.progresso){ s.progresso = p; } mudou = true; }
  if(mudou && s.progresso >= def.meta){ s.concluida = true; return true; }
  return false;
}
const HUB_VENTOS = { ativo: false, pontos: [], plantasPosicoes: [], plantas: [], malha: null, sv: null, acumulador: 0, concluidasNaSessao: 0, avisouTopo: false };
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function hubCorrentesCaminho(id){ const c = HUB_REGIOES_CFG.caminhos.filter(x => x.id === id)[0]; return c || null; }
function hubCorrentesPontos(id, alturaLegado){   // PURA: [{x,z}] dos nós sobre a linha central do caminho da HR2b (u de inicio[1], onde o caminho já está pleno, até len-margemFim), sem nós na água (legado < yMin)
  const cm = hubCorrentesCaminho(id), C = HUB_REGIOES_CFG.caminho, K = HUB_CORRENTES_CFG, out = []; if(!cm) return out;
  const len = Math.hypot(cm.alvo[0], cm.alvo[1]), ux = cm.alvo[0] / len, uz = cm.alvo[1] / len;
  for(let u = C.inicio[1]; u <= len - K.margemFim; u += K.espaco){
    const lat = C.ondulacao * Math.sin(u * 0.05 + cm.fase), x = u * ux - lat * uz, z = u * uz + lat * ux;
    if(alturaLegado(x, z) >= K.yMin) out.push({ x: x, z: z });
  }
  return out;
}
function hubCorrentesEstadoInicial(){ const o = {}; HUB_CORRENTES_CFG.correntes.forEach(c => { o[c.id] = { anunciada: false }; }); return o; }
function hubCorrentesAvaliar(sv, dominada){   // PURA (muta sv): devolve ids recém-ANUNCIADOS (desperta e ainda não anunciada)
  const novos = []; HUB_CORRENTES_CFG.correntes.forEach(c => { if(dominada(c.regiao) === true && !sv[c.id].anunciada){ sv[c.id].anunciada = true; novos.push(c.id); } }); return novos;
}
const HUB_CORRENTES = { ativo: false, nos: {}, malhas: {}, desperta: {}, sv: null, acumulador: 0, dicas: {}, anunciosNaSessao: 0 };
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function _hubChefeTrisPeca(pc){   // PURA → triângulos [[a,b,c],…] da peça, com rotação (Z→Y→X) em torno do CENTRO e translação para `p`. Usa `_ocPecaTris` (Oceano) só para LER.
  const t0 = _ocPecaTris({ t: pc.t, p: [0, 0, 0], s: pc.s, cor: pc.cor }), rot = pc.rot || [0, 0, 0], cx = Math.cos(rot[0]), sx = Math.sin(rot[0]), cy = Math.cos(rot[1]), sy = Math.sin(rot[1]), cz = Math.cos(rot[2]), sz = Math.sin(rot[2]);
  const dy = (pc.t === 'y' || pc.t === 'k') ? -0.5 * pc.s[1] : 0;   // cone/cilindro do Oceano têm a BASE na origem; aqui p é o centro
  const T = function(v){ let x = v[0], y = v[1] + dy, z = v[2], x1 = x * cz - y * sz, y1 = x * sz + y * cz; x = x1; y = y1; x1 = x * cy + z * sy; const z1 = -x * sy + z * cy; x = x1; z = z1; const y2 = y * cx - z * sx, z2 = y * sx + z * cx; return [pc.p[0] + x, pc.p[1] + y2, pc.p[2] + z2]; };
  return t0.map(function(t){ return [T(t[0]), T(t[1]), T(t[2])]; });
}
function hubChefeMontarMalha(pecas){   // PURA: lista de peças → { pos, nor, cor (Float32Array, 3 floats/vértice), tris } | null. Triângulos orientados para fora do centro da peça (peças convexas).
  if(!Array.isArray(pecas) || typeof _ocPecaTris !== 'function') return null;
  const todos = [];
  pecas.forEach(function(pc){
    const tris = _hubChefeTrisPeca(pc); let cx = 0, cy = 0, cz = 0, n = 0; tris.forEach(function(t){ t.forEach(function(v){ cx += v[0]; cy += v[1]; cz += v[2]; n++; }); }); if(!n) return; cx /= n; cy /= n; cz /= n;
    const r = ((pc.cor >> 16) & 255) / 255, g = ((pc.cor >> 8) & 255) / 255, b = (pc.cor & 255) / 255;
    tris.forEach(function(t){
      let a = t[0], bb = t[1], c = t[2]; const ux = bb[0] - a[0], uy = bb[1] - a[1], uz = bb[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if(L < 1e-9) return;
      const mx = (a[0] + bb[0] + c[0]) / 3 - cx, my = (a[1] + bb[1] + c[1]) / 3 - cy, mz = (a[2] + bb[2] + c[2]) / 3 - cz;
      if(nx * mx + ny * my + nz * mz < 0){ const tmp = bb; bb = c; c = tmp; nx = -nx; ny = -ny; nz = -nz; }
      todos.push({ v: [a, bb, c], n: [nx / L, ny / L, nz / L], c: [r, g, b] });
    });
  });
  const pos = new Float32Array(todos.length * 9), nor = new Float32Array(todos.length * 9), cor = new Float32Array(todos.length * 9);
  todos.forEach(function(q, i){ for(let k = 0; k < 3; k++){ const o = i * 9 + k * 3; pos[o] = q.v[k][0]; pos[o + 1] = q.v[k][1]; pos[o + 2] = q.v[k][2]; nor[o] = q.n[0]; nor[o + 1] = q.n[1]; nor[o + 2] = q.n[2]; cor[o] = q.c[0]; cor[o + 1] = q.c[1]; cor[o + 2] = q.c[2]; } });
  return { pos: pos, nor: nor, cor: cor, tris: todos.length };
}
function hubChefeGeometriasFlorido(){ const o = {}; HUB_FLORIDO_POSES.forEach(function(p){ o[p] = hubChefeMontarMalha(hubChefePecasFlorido(p)); }); return o; }   // PURA: 6 geometrias (uma por pose)
// THREE (só quando alguém chamar — HR7e-3): Group com 1 Mesh por pose (só a ativa visível). → { grupo, malhas:{pose:Mesh}, pose, tris, esc } | null
function hubChefeCriarMalhaFlorido(esc){
  const geos = hubChefeGeometriasFlorido(); if(!geos.normal) return null;
  const G = { grupo: new THREE.Group(), malhas: {}, pose: 'dormindo', tris: 0, esc: esc > 0 ? esc : 1 }; G.grupo.name = 'guardiaoFlorido';
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
  HUB_FLORIDO_POSES.forEach(function(p){
    const mal = geos[p], g = new THREE.BufferGeometry(); G.tris = Math.max(G.tris, mal.tris);
    g.setAttribute('position', new THREE.BufferAttribute(mal.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(mal.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(mal.cor, 3));
    const me = new THREE.Mesh(g, mat); me.frustumCulled = false; me.visible = (p === 'dormindo'); G.malhas[p] = me; G.grupo.add(me);
  });
  G.grupo.scale.set(G.esc, G.esc, G.esc); return G;
}
function hubChefeAplicarPoseFlorido(G, m){   // posição, rumo e pose visível a partir do núcleo da HR7d. Barato: sem alocação.
  if(!G || !m) return; const p = hubChefePoseVisual(m.estado, m.fase);
  if(p !== G.pose){ if(G.malhas[G.pose]) G.malhas[G.pose].visible = false; if(G.malhas[p]) G.malhas[p].visible = true; G.pose = p; }
  G.grupo.position.set(m.x, m.y, m.z); G.grupo.rotation.y = m.yaw;
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
function hubFloridoPlanejarArena(alturaEm, regiaoEm, ocupados, C, obstaculosEm){   // PURA → arena {ok,x,z,y,raio,desnivel,folga,anel} | null. Vence o anel mais interno; no mesmo anel, a maior folga (menor distância às ocupadas).
  C = C || HUB_FLORIDO_CFG; let melhor = null;
  for(let r = C.aneis.de; r <= C.aneis.ate; r += C.aneis.passo) for(let k = 0; k < C.aneis.angulos; k++){
    const a = k / C.aneis.angulos * Math.PI * 2, x = C.centro[0] + Math.cos(a) * r, z = C.centro[1] + Math.sin(a) * r;
    if(regiaoEm(x, z) !== C.regiao) continue;
    let folga = 1e9; for(const o of ocupados) folga = Math.min(folga, Math.hypot(o.x - x, o.z - z)); if(folga < C.distMinOcupados) continue;
    if(typeof obstaculosEm === 'function' && obstaculosEm(x, z, C.raioArena) > C.obstaculosMax) continue;
    const A = hubChefeArenaMedir({ x: x, z: z }, C.raioArena, alturaEm); if(!A.ok) continue;
    if(!melhor || r < melhor.anel - 1e-9 || (Math.abs(r - melhor.anel) < 1e-9 && folga > melhor.folga + 1e-9)){ A.folga = +folga.toFixed(1); A.anel = r; melhor = A; }
  }
  return melhor;
}
const HUB_FLORIDO_EST = { ativo: false, ligado: true, ia: false, arena: null, motivo: null, nucleo: null, malha: null, visivel: false, registrado: false, planejada: false, danoIgnorado: 0, eventos: { acordou: 0, ataque: 0, desistiu: 0 } };
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function hubGVentosPlanejarArena(alturaEm, regiaoEm, ocupados, C, obstaculosEm){   // PURA → arena {ok,x,z,y,raio,desnivel,folga,anel} | null. Vence o anel mais interno; no mesmo anel, a maior folga (menor distância às ocupadas).
  C = C || HUB_GVENTOS_CFG; let melhor = null;
  for(let r = C.aneis.de; r <= C.aneis.ate; r += C.aneis.passo) for(let k = 0; k < C.aneis.angulos; k++){
    const a = k / C.aneis.angulos * Math.PI * 2, x = C.centro[0] + Math.cos(a) * r, z = C.centro[1] + Math.sin(a) * r;
    if(regiaoEm(x, z) !== C.regiao) continue;
    let folga = 1e9; for(const o of ocupados) folga = Math.min(folga, Math.hypot(o.x - x, o.z - z)); if(folga < C.distMinOcupados) continue;
    if(typeof obstaculosEm === 'function' && obstaculosEm(x, z, C.raioArena) > C.obstaculosMax) continue;
    const A = hubChefeArenaMedir({ x: x, z: z }, C.raioArena, alturaEm); if(!A.ok) continue;
    if(!melhor || r < melhor.anel - 1e-9 || (Math.abs(r - melhor.anel) < 1e-9 && folga > melhor.folga + 1e-9)){ A.folga = +folga.toFixed(1); A.anel = r; melhor = A; }
  }
  return melhor;
}
const HUB_GVENTOS_EST = { ativo: false, ligado: true, ia: false, arena: null, motivo: null, nucleo: null, malha: null, visivel: false, registrado: false, planejada: false, danoIgnorado: 0, eventos: { acordou: 0, ataque: 0, desistiu: 0 } };
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function hubGRaizesPlanejarArena(alturaEm, regiaoEm, ocupados, C, obstaculosEm){   // PURA → arena {ok,x,z,y,raio,desnivel,folga,anel} | null. Vence o anel mais interno; no mesmo anel, a maior folga (menor distância às ocupadas).
  C = C || HUB_GRAIZES_CFG; let melhor = null;
  for(let r = C.aneis.de; r <= C.aneis.ate; r += C.aneis.passo) for(let k = 0; k < C.aneis.angulos; k++){
    const a = k / C.aneis.angulos * Math.PI * 2, x = C.centro[0] + Math.cos(a) * r, z = C.centro[1] + Math.sin(a) * r;
    if(regiaoEm(x, z) !== C.regiao) continue;
    let folga = 1e9; for(const o of ocupados) folga = Math.min(folga, Math.hypot(o.x - x, o.z - z)); if(folga < C.distMinOcupados) continue;
    if(typeof obstaculosEm === 'function' && obstaculosEm(x, z, C.raioArena) > C.obstaculosMax) continue;
    const A = hubChefeArenaMedir({ x: x, z: z }, C.raioArena, alturaEm); if(!A.ok) continue;
    if(!melhor || r < melhor.anel - 1e-9 || (Math.abs(r - melhor.anel) < 1e-9 && folga > melhor.folga + 1e-9)){ A.folga = +folga.toFixed(1); A.anel = r; melhor = A; }
  }
  return melhor;
}
function hubGRaizesPlanejarEscada(alturaEm, regiaoEm, ocupados, C, obstaculosEm){   // PURA → arena {…, tentativa} | null: 1ª tentativa da escada que achar arena (raio/folga/obstáculos cada vez mais folgados)
  C = C || HUB_GRAIZES_CFG; const T = C.tentativas || [{ raio: C.raioArena, dm: C.distMinOcupados, obs: C.obstaculosMax }];
  for(let i = 0; i < T.length; i++){ const c2 = Object.assign({}, C, { raioArena: T[i].raio, distMinOcupados: T[i].dm, obstaculosMax: T[i].obs }), A = hubGRaizesPlanejarArena(alturaEm, regiaoEm, ocupados, c2, obstaculosEm); if(A){ A.tentativa = i + 1; return A; } }
  return null;
}
const HUB_GRAIZES_EST = { ativo: false, ligado: true, ia: false, arena: null, motivo: null, nucleo: null, malha: null, visivel: false, registrado: false, planejada: false, danoIgnorado: 0, eventos: { acordou: 0, ataque: 0, desistiu: 0 } };
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
function hubTriboCasaDoVale(C){   // casa(s) da vila DENTRO do raio da região (só LÊ) → [{x,z}]
  C = C || HUB_TRIBO_CFG; const out = [];
  try{ const R = HUB_REGIOES_CFG.regioes.find(function(r){ return r.id === C.regiao; }); if(R) POSICOES_CASAS_VILA.forEach(function(c){ if(Math.hypot(c.x - R.centro[0], c.z - R.centro[1]) <= R.raio) out.push({ x: c.x, z: c.z }); }); }catch(e){}
  return out;
}
function hubTriboPlanejarClareira(alturaEm, regiaoEm, casas, marcos, C, obstaculosEm, casasDoVale){   // PURA → clareira {ok,x,z,y,raio,desnivel,folga,anel,tentativa} | null
  C = C || HUB_TRIBO_CFG; casasDoVale = casasDoVale || []; marcos = marcos || [];
  let dirX = 0, dirZ = 0; if(casasDoVale.length){ let sx = 0, sz = 0; casasDoVale.forEach(function(h){ sx += h.x; sz += h.z; }); sx /= casasDoVale.length; sz /= casasDoVale.length; const dx = C.centro[0] - sx, dz = C.centro[1] - sz, n = Math.hypot(dx, dz); if(n > 1e-6){ dirX = dx / n; dirZ = dz / n; } }
  for(let i = 0; i < C.tentativas.length; i++){
    const T = C.tentativas[i]; let melhor = null;
    for(let r = C.aneis.de; r <= C.aneis.ate; r += C.aneis.passo) for(let k = 0; k < C.aneis.angulos; k++){
      const a = k / C.aneis.angulos * Math.PI * 2, x = C.centro[0] + Math.cos(a) * r, z = C.centro[1] + Math.sin(a) * r;
      if(regiaoEm(x, z) !== C.regiao) continue;
      if(T.lado && (dirX !== 0 || dirZ !== 0) && ((x - C.centro[0]) * dirX + (z - C.centro[1]) * dirZ) < 0) continue;   // metade da bacia oposta à casa
      let folga = 1e9; for(const h of casas) folga = Math.min(folga, Math.hypot(h.x - x, h.z - z)); if(folga < T.dmCasa + T.raio) continue;
      let mc = 1e9; for(const m of marcos) mc = Math.min(mc, Math.hypot(m.x - x, m.z - z)); if(mc < C.distMinMarco + T.raio * 0.5) continue;
      if(typeof obstaculosEm === 'function' && obstaculosEm(x, z, T.raio) > T.obs) continue;
      const A = hubChefeArenaMedir({ x: x, z: z }, T.raio, alturaEm, { desnivelMax: T.desnivel }); if(!A.ok) continue;
      if(!melhor || r < melhor.anel - 1e-9 || (Math.abs(r - melhor.anel) < 1e-9 && folga > melhor.folga + 1e-9)){ A.folga = +folga.toFixed(1); A.anel = r; melhor = A; }
    }
    if(melhor){ melhor.tentativa = i + 1; return melhor; }
  }
  return null;
}
const HUB_TRIBO_EST = { ativo: false, ligado: true, clareira: null, motivo: null, planejada: false, grupo: null, visivel: false, avisou: false, cabanas: 0, moradores: [], tris: 0, desenhos: 0 };
function hubTriboCasas(){ try{ return POSICOES_CASAS_VILA.map(function(c){ return { x: c.x, z: c.z }; }); }catch(e){ return []; } }
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function hubCcHabitante(def, rng){   // HABITANTE do arquivo (corpo bolinha, olhos, bochechas, braços/pernas de cápsula, chapéu-cogumelo). Contrato de NPC da Tribo: { raiz, corpo, P:{cabeca, bracoD:{ombro}, bracoE:{ombro}} }
  const raiz = new THREE.Group(), corpo = new THREE.Group(); raiz.add(corpo);
  const mPele = hubCcMat(0xF5E8D6), body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), mPele); body.scale.set(1, 1.15, 0.92); body.position.y = 0.62; corpo.add(body);
  const mOlho = new THREE.MeshLambertMaterial({ color: 0x2B2B33 }), mBrilho = new THREE.MeshBasicMaterial({ color: 0xFFFFFF }), mBoch = hubCcMat(0xF6A8B5), geoO = new THREE.SphereGeometry(0.095, 10, 8), geoB = new THREE.SphereGeometry(0.033, 6, 4), geoC = new THREE.SphereGeometry(0.075, 8, 6);
  for(const w of [-1, 1]){
    const o = new THREE.Mesh(geoO, mOlho); o.position.set(w * 0.17, 0.74, 0.37); corpo.add(o);
    const b = new THREE.Mesh(geoB, mBrilho); b.position.set(w * 0.17 + 0.032, 0.775, 0.45); corpo.add(b);
    const c = new THREE.Mesh(geoC, mBoch); c.scale.set(1, 0.7, 0.5); c.position.set(w * 0.3, 0.58, 0.33); corpo.add(c);
  }
  const boca = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), hubCcMat(0x9A6A5F)); boca.scale.set(1.3, 0.55, 0.5); boca.position.set(0, 0.585, 0.415); corpo.add(boca);
  const geoBraco = new THREE.CapsuleGeometry(0.07, 0.26, 3, 8), geoPerna = new THREE.CapsuleGeometry(0.085, 0.2, 3, 8);
  const membro = function(geo, w, x, y, yMesh){ const p = new THREE.Group(); p.position.set(w * x, y, 0); const m = new THREE.Mesh(geo, mPele); m.position.y = yMesh; p.add(m); corpo.add(p); return p; };
  const armL = membro(geoBraco, -1, 0.44, 0.74, -0.17), armR = membro(geoBraco, 1, 0.44, 0.74, -0.17), legL = membro(geoPerna, -1, 0.18, 0.32, -0.13), legR = membro(geoPerna, 1, 0.18, 0.32, -0.13);
  const hat = hubCcChapeu(0.62, 0.58, 6, def.cores[0], def.cores[1], rng, { w: 20, h: 10, m: 8, mh: 5 }); hat.position.y = 1; corpo.add(hat);
  // plaquinha de nome (sprite 288x80, 1 por habitante)
  let placa = null;
  try{
    const cv = document.createElement('canvas'); cv.width = 288; cv.height = 80; const c = cv.getContext('2d');
    c.beginPath(); c.moveTo(40, 6); c.arcTo(282, 6, 282, 74, 34); c.arcTo(282, 74, 6, 74, 34); c.arcTo(6, 74, 6, 6, 34); c.arcTo(6, 6, 282, 6, 34); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.88)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(47,79,143,0.35)'; c.stroke();
    c.font = "700 36px 'Baloo 2', 'Nunito', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2f4f8f'; c.fillText(def.nome, 144, 43);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; placa = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); placa.scale.set(1.5, 0.42, 1); placa.position.y = 1.85; raiz.add(placa);
  }catch(e){ placa = null; }
  return { raiz: raiz, corpo: corpo, P: { cabeca: hat, bracoD: { ombro: armR }, bracoE: { ombro: armL } }, body: body, armL: armL, armR: armR, legL: legL, legR: legR, hat: hat, placa: placa, nome: def.nome, fase: rng() * Math.PI * 2 };
}
function hubCcContarTris(grupo){ let t = 0; grupo.traverse(function(o){ const geo = o.geometry; if(!geo || !geo.attributes || !geo.attributes.position) return; const n = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3; t += n * (o.isInstancedMesh ? o.count : 1); }); return Math.round(t); }
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function hubCcEmGesto(){   // true quando névoa/festa/gestos podem estar (ou ir) escrevendo em corpo/braços/cabeça
  try{
    const G = (typeof HUB_TRIBO_GES_EST === 'object') ? HUB_TRIBO_GES_EST : null, R = (typeof HUB_TRIBO_REA_EST === 'object') ? HUB_TRIBO_REA_EST : null;
    if(!G || !G.ativo || !G.ligado || !R) return false;
    if(G.modo !== 'neutro' || G.festaRestante > 0 || R.estadoAnterior === 'nevoa' || R.festas > G.festasVistas) return true;
    for(const k in G.pesoMedo){ if(G.pesoMedo[k] > 0 || G.pesoFesta[k] > 0) return true; }
  }catch(e){}
  return false;
}
function hubCcPoseNeutra(n){ n.legL.rotation.x = 0; n.legR.rotation.x = 0; n.armL.rotation.x = 0; n.armR.rotation.x = 0; }
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
function hubTriboComPreco(item, conf, C){   // PURA → preço inteiro ≥ 1 (família tem desconto)
  C = C || HUB_TRIBO_COM_CFG; if(!item) return 0; const nivel = hubTriboNivel(conf);
  return Math.max(1, Math.round(item.preco * (nivel >= C.nivelDesconto ? 1 - C.desconto : 1)));
}
function hubTriboComPasso(item, ctx, C){   // PURA → { ok, motivo, preco, nivel }
  C = C || HUB_TRIBO_COM_CFG; ctx = ctx || {}; if(!item) return { ok: false, motivo: 'item_invalido', preco: 0, nivel: 0 };
  const conf = Math.max(0, Math.min(100, +ctx.conf || 0)), nivel = hubTriboNivel(conf), preco = hubTriboComPreco(item, conf, C), r = function(ok, motivo){ return { ok: ok, motivo: motivo, preco: preco, nivel: nivel }; };
  if(ctx.armado) return r(false, 'armado');
  if(nivel < C.nivelMin) return r(false, 'confianca_baixa');
  if(item.cura > 0 && !((+ctx.vida || 0) < (+ctx.vidaMax || 0))) return r(false, 'vida_cheia');
  if(item.id === 'estrela-magica' && !ctx.mochilaOk) return r(false, 'mochila_cheia');
  if((Math.floor(+ctx.estrelas) || 0) < preco) return r(false, 'sem_estrelas');
  return r(true, null);
}
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function hubWonderQuadro(dt){   // visual POR FRAME (o tick do gerenciador roda a cada 0,5 s e ficaria "travado"): relógio visual próprio, reinicia a cada fase/toque; a lógica (tempos, fim, ⭐) segue no tick da 2a
  const E = HUB_WONDER_EST, V = HUB_WONDER_VAR_EST, C = HUB_WONDER_CFG; if(E.fase !== 'espera' && E.fase !== 'efeito'){ V.faseVista = E.fase; return; }
  if(E.fase !== V.faseVista || E.toques !== V.toquesVistos){ V.faseVista = E.fase; V.toquesVistos = E.toques; V.vt = 0; } V.vt += dt; const t = V.vt;
  if(E.fase === 'espera' && E.flor && E.flor.userData && E.flor.userData.cab){ E.flor.userData.cab.rotation.y += dt * 1.2; E.flor.userData.cab.position.y = 1.2 + Math.sin(t * 2.5) * 0.12; E.flor.scale.setScalar(1.5 * (1 + Math.sin(t * 4) * 0.04)); return; }
  if(E.fase !== 'efeito') return;
  E.brotos.forEach(function(b){ const u = b.g && b.g.userData; if(!u || !u.cab) return; const k = hubWonderCrescimento(t, b.atraso, C.crescerS), fim = Math.max(0, Math.min(1, (C.efeitoS - t) / 1.5));
    b.g.scale.set(1, Math.max(0.001, k * b.alt * fim), 1); u.cab.rotation.z = Math.sin(t * 3 + b.fase) * 0.25 * k;
    if(!u.regiao){ u.cab.position.y = 1.05 + Math.sin(t * 4 + b.fase) * 0.04; return; }
    if(u.regiao === 'penhascos-do-vento') u.cab.rotation.y = t * 6 + b.fase;
    else if(u.regiao === 'floresta-das-raizes'){ const s = 1.2 + Math.sin(t * 4 + b.fase) * 0.18 * k; u.cab.scale.set(s, s, s); }
    else if(u.regiao === 'vale-dos-cogumelos-azuis') b.g.position.y = u.y0 + hubWonderVarSalto(t, b.fase, k, 0.35); });
}
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
function hubSerpFaseBote(ph){ return { recuo: _hsEase(0, .3, ph) * (1 - _hsEase(.3, .36, ph)), golpe: _hsEase(.3, .4, ph) * (1 - _hsEase(.5, .9, ph)) }; }   // PURA: 0–.54 s aviso+recuo, golpe rápido, retorno
function hubSerpLocal(px, pz, yaw, esc, wx, wz){ const dx = wx - px, dz = wz - pz, c = Math.cos(yaw), s = Math.sin(yaw); return [(dx * c - dz * s) / esc, (dx * s + dz * c) / esc]; }   // PURA: mundo → local do grupo (inverso de rotation.y)
function hubSerpPontos3(t, V, golpe, recuo, dir){   // PURA: espiral fixa + pescoço (baixo↔alto) com balanço, inclinação para o alvo, alerta, recuo/golpe e pulinho
  const out = HUB_SERP_FIXOS.map(function(p){ return p.slice(); }), n = HUB_SERP_ALTO.length;
  for(let i = 0; i < n; i++){
    const w = Math.pow(i / (n - 1), 2), A = HUB_SERP_ALTO[i], B = HUB_SERP_BAIXO[i], h = V.altura;
    const p = [B[0] + (A[0] - B[0]) * h, B[1] + (A[1] - B[1]) * h, B[2] + (A[2] - B[2]) * h];
    p[2] += Math.sin(t * 1.3) * .22 * w * h; p[0] += Math.sin(t * .9) * .12 * w * h;
    const k = (1.5 * V.cur + .8 * V.ale + 3.6 * golpe - 1.4 * recuo) * w; p[0] += dir[0] * k; p[2] += dir[2] * k;
    p[2] += Math.sin(t * 5) * .22 * w * V.ale * (1 - golpe); p[1] += (.35 * V.ale + .5 * recuo - 1.2 * golpe) * w;
    p[1] += Math.abs(Math.sin(t * 7)) * .45 * w * V.fel + Math.sin(t * 1.6) * .015 * V.son; out.push(p);
  }
  return out;
}
function hubSerpMontar3(F, L, buf, cores, nt, nr, capuz, raiva, warn){   // PURA: como a hubSerpMontar + capuz de naja (alarga o pescoço) e cor de raiva (laranja)
  for(let i = 0; i <= nt; i++){
    const f = F[i], s = (i / nt) * L, r = hubSerpRaio(s, L), cor = (Math.floor(s / 0.45) % 2) ? cores.A : cores.B, h = capuz * Math.exp(-Math.pow((L - s - 1.5) / 0.9, 2)), mez = Math.min(1, raiva * .3 + h * .85);
    for(let j = 0; j < nr; j++){
      const a = (j / nr) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), vs = sn < -0.3 ? 0.85 : 1, k = (i * nr + j) * 3, cs = c * r * (1 + h * 1.7), bs = sn * r * vs * (1 + h * .12);
      buf.pos[k] = f.p[0] + f.side[0] * cs + f.b[0] * bs; buf.pos[k + 1] = f.p[1] + f.side[1] * cs + f.b[1] * bs; buf.pos[k + 2] = f.p[2] + f.side[2] * cs + f.b[2] * bs;
      buf.nor[k] = f.side[0] * c + f.b[0] * sn; buf.nor[k + 1] = f.side[1] * c + f.b[1] * sn; buf.nor[k + 2] = f.side[2] * c + f.b[2] * sn;
      const cc = sn < -0.45 ? cores.barriga : cor; buf.col[k] = cc[0] + (warn[0] - cc[0]) * mez; buf.col[k + 1] = cc[1] + (warn[1] - cc[1]) * mez; buf.col[k + 2] = cc[2] + (warn[2] - cc[2]) * mez;
    }
  }
  return (nt + 1) * nr;
}
function hubSerpCabeca(f, alvoL, w, giro){   // PURA: base da cabeça (X,Y,Z,pos) — frente = tangente, aos poucos virada para o alvo; 'cima' do mundo; giro = balanço de lado (rad)
  let fw = f.tan.slice(); const pos = [f.p[0] + f.tan[0] * .12, f.p[1] + f.tan[1] * .12, f.p[2] + f.tan[2] * .12];
  if(alvoL && w > 0){ const d = _hsNorm(_hsSub(alvoL, pos)); fw = _hsNorm([fw[0] + (d[0] - fw[0]) * w, fw[1] + (d[1] - fw[1]) * w, fw[2] + (d[2] - fw[2]) * w]); }
  let X0 = _hsCruz([0, 1, 0], fw); if(Math.hypot(X0[0], X0[1], X0[2]) < 1e-6) X0 = _hsCruz(f.b, fw); X0 = _hsNorm(X0); const Y0 = _hsCruz(fw, X0), c = Math.cos(giro || 0), s = Math.sin(giro || 0);
  return { X: [X0[0] * c + Y0[0] * s, X0[1] * c + Y0[1] * s, X0[2] * c + Y0[2] * s], Y: [Y0[0] * c - X0[0] * s, Y0[1] * c - X0[1] * s, Y0[2] * c - X0[2] * s], Z: fw, pos: pos };
}
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function hubSerpDrawCalls(){ const E = HUB_SERP_EST; if(!E.grupo) return 0; let n = 0; E.grupo.traverse(function(o){ if(o.isMesh && o.visible) n++; }); return n; }
// ===== fim [HUB-SERPENT, HR9b-3a] =====
// Diagnóstico (somente leitura) que decidiu o desenho: a vida do jogador é HP numérico (`estadoJogador.vida/vidaMax`, 10 corações = vidaMax/10 cada) e o ponto ÚNICO de dano é `aplicarDanoJogador(qtd, origem)` (já cuida de bloqueio, parry, talentos, invulnerabilidade pós-hit, flash, vibração, morte) — os chefes HR já o usam; aqui também: NENHUMA economia paralela. A colisão do jogador com obstáculos circulares passa por `colidirComObstaculosEstaticos(x,z)` (1 chamada por frame no movimento) — embrulhada por cima, sem tocar nas listas do jogo. O jogo não tem knockback do jogador: empurrãozinho próprio de ~0,25 s, sempre passando pela mesma colisão (não atravessa nada).
// DANO: 1 coração (vidaMax/10, mín. 1 HP) SÓ no pico do golpe (S.golpe > 0,6), jogador dentro do alcance da cabeça (2 u, vertical ≤ 2,6 u), UMA vez por golpe, só se o recuo/"!" já apareceu naquele ciclo (nunca sem o aviso), janela de invulnerabilidade ≥ 1,5 s depois de um hit que realmente tirou vida e knockback leve (1,2 u em 0,25 s). Se o jogador bloquear/aparar, quem decide é `aplicarDanoJogador`. Sem save próprio (o save de vida é o do jogo).
   // PURA: 1 coração = vidaMax/10 (mín. 1 HP)
function hubSerpCirculosAtuais(){   // círculos do corpo no mundo (cache por posição); vazio se a serpente não existe / está oculta
  const E = HUB_SERP_EST, T = HUB_SERP4_EST; if(!E.grupo || !E.visivel || !E.pos) return [];
  const chave = E.pos.x + '|' + E.pos.z + '|' + E.pos.yaw + '|' + HUB_SERP_CFG.escala; if(chave !== T.chave){ T.chave = chave; T.circulos = hubSerpCirculos(HUB_SERP_FIXOS.concat([HUB_SERP_ALTO[0]]), E.pos, E.pos.yaw, HUB_SERP_CFG.escala, HUB_SERP4_CFG); } return T.circulos;
}
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function hubCineBarras(on, legenda){
  const E = HUB_CINE_EST; if(typeof document === 'undefined') return; if(!on){ if(E.barras){ try{ E.barras.el.remove(); }catch(e){} E.barras = null; } return; }
  if(E.barras) return; const el = document.createElement('div'); el.id = 'hub-cine-barras'; el.style.cssText = 'position:fixed;inset:0;z-index:58;pointer-events:none;touch-action:none;';
  const topo = document.createElement('div'), baixo = document.createElement('div'), B = 'position:absolute;left:0;right:0;background:#000;height:' + HUB_CINE_CFG.barra + 'vh;'; topo.style.cssText = B + 'top:0;'; baixo.style.cssText = B + 'bottom:0;display:flex;align-items:center;justify-content:center;color:#fff;font:600 clamp(13px,3.6vw,20px) system-ui,sans-serif;text-align:center;padding:0 12px;';
  baixo.textContent = legenda || ''; el.appendChild(topo); el.appendChild(baixo); document.body.appendChild(el); E.barras = { el: el };
}
function hubCinePular(){ const A = HUB_CINE_EST.atual; if(!A || A.pulando || A.t < HUB_CINE_CFG.guardaPular) return false; A.pulando = true; A.tPulo = Math.min(A.t, A.dur); A.wPulo = hubCinePeso(A.tPulo, A.dur, HUB_CINE_CFG.mistura); A.saida = 0; HUB_CINE_EST.puladas++; return true; }   // congela a pose da cena e só desvanece o peso (sem salto de câmera)
function hubCineTecla(e){ if(e && (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space')) hubCinePular(); }
function hubCineEscutar(on){ const E = HUB_CINE_EST; if(typeof window === 'undefined' || !window.addEventListener) return; if(on && !E.escutando){ window.addEventListener('keydown', hubCineTecla); window.addEventListener('pointerdown', hubCinePular); E.escutando = true; } if(!on && E.escutando){ window.removeEventListener('keydown', hubCineTecla); window.removeEventListener('pointerdown', hubCinePular); E.escutando = false; } }
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
const HUB_PERF2_CFG = Object.freeze({ intervalo: 1.5, hzBaseAtiva: 30, hzBaseParada: 12, fracaoFiltro: 0.8, tolDt: 0.4 });
const HUB_PERF2_EST = { aplicado: false, ligado: true, forcado: null, perfil: null, plano: null, acum: 0, aplicacoes: 0, erros: 0, wonderDesl: false, nosOcultos: {},
  serp: { instalada: false, ativa: null, parada: null, ultimo: -1, ultimoCall: -1, passadas: 0, puladas: 0 } };
function hubPerfPlano(nome){   // pura: plano concreto a partir do orçamento (nome inválido => perfil padrão)
  const P = HUB_PERF_CFG.perfis, ok = (typeof nome === 'string' && Object.prototype.hasOwnProperty.call(P, nome)), n = ok ? nome : HUB_PERF_CFG.padrao, o = hubPerfOrcamento(n);
  return { perfil: n, feixes: o.feixes !== false, agulhas: o.agulhas !== false, wonder: o.wonderQuadro !== false, passoNos: Math.max(1, Math.floor(o.correntesPassoNos) || 1), hzAtiva: +o.serpenteHzAtiva > 0 ? +o.serpenteHzAtiva : 0, hzParada: +o.serpenteHzParada > 0 ? +o.serpenteHzParada : 0 };
}
function hubPerfNoVisivel(i, n, passo){ return !(passo > 1) || i === 0 || i === n - 1 || i % passo === 0; }   // pura: sempre mantém 1º e último nó
function hubPerfDeveRodar(vt, ultimo, hzAlvo, dtPrev){   // pura: filtro de taxa; sempre roda se dado inválido/reset (vt <= ultimo)
  if(typeof vt !== 'number' || !isFinite(vt) || !(hzAlvo > 0) || !(ultimo >= 0) || vt <= ultimo) return true;
  const tol = HUB_PERF2_CFG.tolDt * ((dtPrev > 0 && dtPrev < 1) ? dtPrev : 0); return (vt - ultimo) >= 1 / hzAlvo - tol;
}
function hubPerfPlanoFiltraSerp(P){ return !!P && ((P.hzAtiva > 0 && P.hzAtiva < HUB_PERF2_CFG.fracaoFiltro * HUB_PERF2_CFG.hzBaseAtiva) || (P.hzParada > 0 && P.hzParada < HUB_PERF2_CFG.fracaoFiltro * HUB_PERF2_CFG.hzBaseParada)); }
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
function hubSaveMapa(mapa, rel, caminho, fn){   // saneia mapa id->entrada EM LUGAR: ids longos/perigosos/excedentes e entradas inválidas saem; fn(entrada,id) corrige e devolve true se válida
  let n = 0;
  Object.keys(mapa).forEach(id => {
    const mau = id.length > HUB_SAVE_CFG.maxId || HUB_SAVE_PERIGO.indexOf(id) >= 0 || n >= HUB_SAVE_CFG.maxEntradas;
    if(mau || !fn(mapa[id], id)){ delete mapa[id]; rel.removidos++; rel.detalhes.push(caminho + '.' + id.slice(0, 16) + ': removido'); } else n++;
  });
}
function hubSaveFix(o, k, v, rel){ if(o[k] !== v){ if(o[k] !== undefined) rel.corrigidos++; o[k] = v; } }   // atribui e CONTA como correção só se havia um valor diferente
function hubSaveBool(o, k, rel){ hubSaveFix(o, k, o[k] === true, rel); }
function hubSavePrimitivos(o, rel, caminho, poupar){   // remove campos que não são primitivos (exceto os poupados) e limita nº de chaves
  let n = 0; Object.keys(o).forEach(k => { const v = o[k], t = typeof v; const ok = (v === null || t === 'string' || t === 'number' || t === 'boolean') && !(t === 'number' && !Number.isFinite(v)) && !(t === 'string' && v.length > 200) && HUB_SAVE_PERIGO.indexOf(k) < 0 && n < HUB_SAVE_CFG.tipoMax;
    if(poupar && poupar.indexOf(k) >= 0){ return; } if(!ok){ delete o[k]; rel.removidos++; rel.detalhes.push(caminho + '.' + k.slice(0, 16) + ': campo inválido removido'); } else n++; });
}
function hubSaveMicro(s, rel, id){   // {progresso, concluida, visitados?, meta?}
  if(!hubSavePlano(s)) return false;
  hubSaveFix(s, 'progresso', hubSaveNum(s.progresso, 0, HUB_SAVE_CFG.numMax, 0), rel); if(s.meta !== undefined) hubSaveFix(s, 'meta', hubSaveNum(s.meta, 0, HUB_SAVE_CFG.numMax, 0), rel); hubSaveBool(s, 'concluida', rel);
  if(Object.prototype.hasOwnProperty.call(s, 'visitados')){ if(!Array.isArray(s.visitados)){ s.visitados = []; rel.corrigidos++; } else { const l = s.visitados.filter(x => (typeof x === 'number' && Number.isFinite(x)) || (typeof x === 'string' && x.length <= 32)); if(l.length !== s.visitados.length || l.length > HUB_SAVE_CFG.maxLista){ s.visitados.length = 0; l.slice(0, HUB_SAVE_CFG.maxLista).forEach(x => s.visitados.push(x)); rel.corrigidos++; } } }
  hubSavePrimitivos(s, rel, 'microaventuras.' + String(id).slice(0, 16), ['visitados']); return true;
}
function hubSaveSanearChave(h, k, rel){
  const C = HUB_SAVE_CFG, o = hubSaveObj(h, k, rel, k); if(!o) return;
  if(k === 'microaventuras') hubSaveMapa(o, rel, k, (s, id) => hubSaveMicro(s, rel, id));
  else if(k === 'progressao'){
    hubSaveBool(o, 'explorador', rel); let r = o.regioes; if(Object.prototype.hasOwnProperty.call(o, 'regioes')){ r = hubSaveObj(o, 'regioes', rel, 'progressao.regioes'); if(r) hubSaveMapa(r, rel, 'progressao.regioes', e => { if(!hubSavePlano(e)) return false; hubSaveBool(e, 'visitada', rel); hubSaveBool(e, 'dominada', rel); hubSavePrimitivos(e, rel, 'progressao.regioes', null); return true; }); }
    hubSavePrimitivos(o, rel, 'progressao', ['regioes']);
  }
  else if(k === 'correntes') hubSaveMapa(o, rel, k, e => { if(!hubSavePlano(e)) return false; hubSaveBool(e, 'anunciada', rel); hubSavePrimitivos(e, rel, 'correntes', null); return true; });
  else if(k === 'chefes') hubSaveMapa(o, rel, k, e => { if(!hubSavePlano(e)) return false; ['derrotado', 'recompensado', 'estrelaMagica'].forEach(b => hubSaveBool(e, b, rel)); hubSaveFix(e, 'estrelas', hubSaveInt(e.estrelas, 0, C.estrelasMax, 0), rel); hubSavePrimitivos(e, rel, 'chefes', null); return true; });
  else if(k === 'tribo'){
    hubSaveFix(o, 'confianca', hubSaveNum(o.confianca, 0, 100, 0), rel);
    if(Object.prototype.hasOwnProperty.call(o, 'cogumelosColetados') || Object.prototype.hasOwnProperty.call(o, 'cogumelosEntregues')){ const col = hubSaveInt(o.cogumelosColetados, 0, 9999, 0); hubSaveFix(o, 'cogumelosColetados', col, rel); hubSaveFix(o, 'cogumelosEntregues', Math.min(col, hubSaveInt(o.cogumelosEntregues, 0, 9999, 0)), rel); }
    if(Object.prototype.hasOwnProperty.call(o, 'celebrou')) hubSaveBool(o, 'celebrou', rel);
    const cm = hubSaveObj(o, 'comercio', rel, 'tribo.comercio');
    if(cm){ const cp = hubSaveObj(cm, 'compras', rel, 'tribo.comercio.compras'); if(cp) hubSaveMapa(cp, rel, 'tribo.comercio.compras', (n, id) => { if(typeof n !== 'number' || !Number.isFinite(n)) return false; hubSaveFix(cp, id, hubSaveInt(n, 0, 999, 0), rel); return true; }); if(Object.prototype.hasOwnProperty.call(cm, 'gasto')) hubSaveFix(cm, 'gasto', hubSaveInt(cm.gasto, 0, C.numMax, 0), rel); hubSavePrimitivos(cm, rel, 'tribo.comercio', ['compras']); }
    hubSavePrimitivos(o, rel, 'tribo', ['comercio']);
  }
  else if(k === 'eventos'){ const v = hubSaveObj(o, 'vistos', rel, 'eventos.vistos'); if(v) hubSaveMapa(v, rel, 'eventos.vistos', (n, id) => { if(typeof n !== 'number' || !Number.isFinite(n)) return false; hubSaveFix(v, id, hubSaveInt(n, 0, C.numMax, 0), rel); return true; }); hubSavePrimitivos(o, rel, 'eventos', ['vistos']); }
  else if(k === 'cinematicas'){ const v = hubSaveObj(o, 'vistas', rel, 'cinematicas.vistas'); if(v) hubSaveMapa(v, rel, 'cinematicas.vistas', (b, id) => { if(b === true) return true; if(b === false || b === 0 || b === null) { v[id] = false; return true; } if(b === 1){ v[id] = true; rel.corrigidos++; return true; } return false; }); hubSavePrimitivos(o, rel, 'cinematicas', ['vistas']); }
  else if(k === 'final'){ hubSaveBool(o, 'concluido', rel); hubSaveBool(o, 'recompensado', rel); hubSaveFix(o, 'estrelas', hubSaveInt(o.estrelas, 0, C.estrelasMax, 0), rel); hubSavePrimitivos(o, rel, 'final', null); }
}
function hubSaveSanear(est){   // saneia est.hubRecon EM LUGAR (est = estadoJogador ou cópia). → relatório { corrigidos, removidos, desconhecidas, bytes, grande, detalhes }
  const rel = { corrigidos: 0, removidos: 0, desconhecidas: 0, bytes: 0, grande: false, detalhes: [] }, C = HUB_SAVE_CFG;
  if(!est || typeof est !== 'object') return rel;
  if(!Object.prototype.hasOwnProperty.call(est, 'hubRecon') || est.hubRecon === undefined) return rel;   // save antigo/novo: nada a sanear (os getters criam)
  if(!hubSavePlano(est.hubRecon)){
    if(Array.isArray(est.hubRecon)){ est.hubRecon = hubSaveCopiaNomeadas(est.hubRecon); rel.corrigidos++; rel.detalhes.push('hubRecon: array -> objeto'); }
    else { est.hubRecon = {}; rel.corrigidos++; rel.detalhes.push('hubRecon: tipo inválido -> {}'); }
  }
  const h = est.hubRecon;
  Object.keys(h).forEach(k => { if(HUB_SAVE_PERIGO.indexOf(k) >= 0){ delete h[k]; rel.removidos++; rel.detalhes.push('hubRecon.' + k + ': chave perigosa removida'); } });
  C.chavesConhecidas.forEach(k => { try{ hubSaveSanearChave(h, k, rel); }catch(e){ delete h[k]; rel.removidos++; rel.detalhes.push(k + ': erro ao sanear, removida'); } });
  let nd = 0;
  Object.keys(h).forEach(k => { if(C.chavesConhecidas.indexOf(k) >= 0) return; if(nd >= C.maxChavesDesconhecidas || hubSaveBytes(h[k]) > C.maxBytesDesconhecida){ delete h[k]; rel.removidos++; rel.detalhes.push('hubRecon.' + k.slice(0, 16) + ': chave desconhecida grande removida'); } else { nd++; rel.desconhecidas++; } });
  rel.bytes = hubSaveBytes(h);
  if(rel.bytes > C.maxBytesTotal){ rel.grande = true; Object.keys(h).forEach(k => { if(C.chavesConhecidas.indexOf(k) < 0){ delete h[k]; rel.removidos++; rel.detalhes.push('hubRecon.' + k.slice(0, 16) + ': removida (save grande)'); } }); rel.bytes = hubSaveBytes(h); }
  if(rel.detalhes.length > 40) rel.detalhes.length = 40;
  return rel;
}
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function hubTvrDesenhar(texto){
  const E = HUB_TVR_EST, C = HUB_TVR_CFG; const g = E.canvas && E.canvas.getContext ? E.canvas.getContext('2d') : null; if(!g) return;
  g.clearRect(0, 0, C.canvasW, C.canvasH); g.fillStyle = 'rgba(10,14,30,0.82)'; g.beginPath(); if(g.roundRect) g.roundRect(4, 4, C.canvasW - 8, C.canvasH - 8, 28); else g.rect(4, 4, C.canvasW - 8, C.canvasH - 8); g.fill();
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lin = hubTvrLinhas(texto, 30), tam = lin.length > 1 ? 32 : 40; g.font = C.fonte + ' ' + tam + 'px system-ui,sans-serif';
  lin.forEach(function(l, i){ g.fillText(l, C.canvasW / 2, C.canvasH / 2 + (i - (lin.length - 1) / 2) * (tam + 6)); }); E.tex.needsUpdate = true;
}
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function hubTvrRemover(){ const E = HUB_TVR_EST; try{ if(E.malha){ if(E.malha.parent) E.malha.parent.remove(E.malha); if(E.malha.geometry) E.malha.geometry.dispose(); if(E.malha.material) E.malha.material.dispose(); } if(E.tex) E.tex.dispose(); }catch(e){} E.malha = null; E.canvas = null; E.tex = null; E.texto = ''; E.restante = 0; }
function hubTvrErro(e){ const E = HUB_TVR_EST; E.ligado = false; E.erro = String(e && e.message || e); try{ hubTvrRemover(); }catch(_){} try{ console.warn('[HUB-CINEMATICS] toast VR desativado por erro', e); }catch(_){} }
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
function atualizarLimiteDesenhoRastroMissao(indiceJogador){
  const pontos = SistemaRastroMissao.pontos;
  if(!pontos || !pontos.geometry || !pontos.geometry.attributes.position) return;
  const total = pontos.geometry.attributes.position.count;
  if(total === 0) return;
  if(indiceJogador === null || indiceJogador === undefined || indiceJogador < 0){
    pontos.geometry.setDrawRange(0, total);
    return;
  }
  const denom = total > 1 ? (total - 1) : 1;
  const inicioFracao = Math.max(0, indiceJogador - ALCANCE_TRAS_RASTRO_MISSAO);
  const fimFracao = Math.min(1, indiceJogador + ALCANCE_FRENTE_RASTRO_MISSAO);
  let inicioIndice = Math.floor(inicioFracao * denom);
  let fimIndice = Math.ceil(fimFracao * denom);
  inicioIndice = Math.min(Math.max(inicioIndice, 0), total - 1);
  fimIndice = Math.min(Math.max(fimIndice, inicioIndice), total - 1);
  pontos.geometry.setDrawRange(inicioIndice, (fimIndice - inicioIndice) + 1);
}
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function reconstruirGeometriaRastroMissao(){
  const pontos = SistemaRastroMissao.pontos;
  const caminhoCompleto = SistemaRastroMissao.caminho;
  if(!pontos) return; // criarRastroMissao() ainda não rodou — nunca trava (regra 0 do projeto), só não desenha nada
  if(!SistemaRastroMissao.ativo || !caminhoCompleto || caminhoCompleto.length === 0){
    pontos.visible = false;
    return;
  }
  // NOVO (R7.2): decima só pra fins de GEOMETRIA/GPU — SistemaRastroMissao.caminho
  // (caminhoCompleto) continua intacto e é o que obterIndiceMaisProximoNoCaminho()
  // (R7.1) usa pra achar a posição do jogador, então decimar aqui não piora
  // a precisão de "onde o jogador está no caminho".
  const caminho = obterCaminhoDecimadoParaRastro(caminhoCompleto, MAX_PARTICULAS_RASTRO_MISSAO);
  const posicoes = new Float32Array(caminho.length * 3);
  // NOVO (R4.1): tamanho/brilho individuais por partícula, sorteados
  // dentro da faixa a cada reconstrução — dá a sensação de "poeira
  // mágica" com partículas desiguais em vez do rastro uniforme de R3.1.
  const tamanhos = new Float32Array(caminho.length);
  const brilhos = new Float32Array(caminho.length);
  // NOVO (R4.2): fase/velocidade individuais por partícula — alimentam
  // a pulsação de brilho no tempo (ver uTempo/vertexShader acima).
  const fases = new Float32Array(caminho.length);
  const velocidades = new Float32Array(caminho.length);
  // NOVO (R5.1): posição relativa de cada partícula ao longo do
  // caminho (0 = origem, 1 = destino) — alimenta a onda viajante (ver
  // aIndiceNoCaminho/vertexShader acima). Com só 1 ponto no caminho,
  // não existe "ao longo de", então fica fixo em 0 (evita divisão por
  // zero em caminho.length-1).
  const indicesNoCaminho = new Float32Array(caminho.length);
  const denominadorIndice = caminho.length > 1 ? (caminho.length - 1) : 1;
  for(let i=0;i<caminho.length;i++){
    posicoes[i*3] = caminho[i].x;
    posicoes[i*3+1] = caminho[i].y;
    posicoes[i*3+2] = caminho[i].z;
    tamanhos[i] = TAMANHO_MIN_RASTRO_MISSAO + Math.random()*(TAMANHO_MAX_RASTRO_MISSAO - TAMANHO_MIN_RASTRO_MISSAO);
    brilhos[i] = BRILHO_MIN_RASTRO_MISSAO + Math.random()*(BRILHO_MAX_RASTRO_MISSAO - BRILHO_MIN_RASTRO_MISSAO);
    fases[i] = Math.random()*Math.PI*2;
    velocidades[i] = VELOCIDADE_MIN_PULSACAO_RASTRO_MISSAO + Math.random()*(VELOCIDADE_MAX_PULSACAO_RASTRO_MISSAO - VELOCIDADE_MIN_PULSACAO_RASTRO_MISSAO);
    indicesNoCaminho[i] = caminho.length > 1 ? (i / denominadorIndice) : 0;
  }
  pontos.geometry.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
  pontos.geometry.setAttribute('aTamanho', new THREE.BufferAttribute(tamanhos, 1));
  pontos.geometry.setAttribute('aBrilho', new THREE.BufferAttribute(brilhos, 1));
  pontos.geometry.setAttribute('aFase', new THREE.BufferAttribute(fases, 1));
  pontos.geometry.setAttribute('aVelocidade', new THREE.BufferAttribute(velocidades, 1));
  pontos.geometry.setAttribute('aIndiceNoCaminho', new THREE.BufferAttribute(indicesNoCaminho, 1));
  pontos.geometry.attributes.position.needsUpdate = true;
  pontos.geometry.computeBoundingSphere();
  // NOVO (R7.2): reseta o intervalo de desenho pra "tudo visível" a cada
  // reconstrução — evita herdar um recorte estreito de uma missão
  // anterior com caminho de tamanho diferente. atualizarUniformesRastroMissao()
  // estreita esse intervalo depois, quadro a quadro (ver
  // atualizarLimiteDesenhoRastroMissao(), acima).
  pontos.geometry.setDrawRange(0, caminho.length);
  pontos.visible = true;
}
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function calcularIntensidadeProximidadeMarcadorFim(distancia){
  if(!Number.isFinite(distancia)) return 1.0;
  const perto = DISTANCIA_PROXIMA_MARCADOR_FIM_RASTRO_MISSAO;
  const longe = DISTANCIA_DISTANTE_MARCADOR_FIM_RASTRO_MISSAO;
  const minimo = INTENSIDADE_MINIMA_PROXIMIDADE_MARCADOR_FIM_RASTRO_MISSAO;
  if(distancia <= perto) return 1.0;
  if(distancia >= longe) return minimo;
  const t = (distancia - perto) / (longe - perto); // 0 (perto) .. 1 (longe)
  return 1.0 - t * (1.0 - minimo);
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function criarModeloBau4L(tipo){
  const g=new THREE.Group();
  const base=new THREE.Mesh(geoBau4LCaixa, matBau4LMadeira);
  base.position.y=0.42; base.castShadow=base.receiveShadow=true; g.add(base);
  const pivo=new THREE.Group();
  pivo.position.set(0,0.78,-0.52);
  const tampa=new THREE.Mesh(geoBau4LTampa, (tipo==='lendario'||tipo==='nuvem')?matBau4LOuro:matBau4LMadeira);
  tampa.position.set(0,0,0.56); tampa.castShadow=tampa.receiveShadow=true; pivo.add(tampa);
  g.add(pivo);
  const faixa=new THREE.Mesh(geoBau4LFaixa, (tipo==='lendario'||tipo==='nuvem')?matBau4LOuro:matBau4LFerro);
  faixa.position.set(0,0.43,0); faixa.castShadow=true; g.add(faixa);
  const fecho=new THREE.Mesh(geoBau4LFecho, tipo==='armadilha'||tipo==='mimico'?matBau4LArmadilha:matBau4LFecho);
  fecho.position.set(0,0.65,0.59); g.add(fecho);
  if(tipo==='falso'){
    const x=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,0.12),matBau4LArmadilha);
    x.position.set(0,0.84,0.58); g.add(x);
  }
  if(tipo==='nuvem'){
    // [NOVO — Fase 24] feixe de luz dourado, alto o bastante pra aparecer acima das nuvens-puff.
    const feixe=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.9,16,12,1,true), matBau4LFeixeNuvem);
    feixe.position.y=8; g.add(feixe);
  }
  g.userData.pivoTampa=pivo;
  g.userData.tipoBau4L=tipo;
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function hubLojaTexVao(){   // glimpse do interior: gradiente quente + 2 prateleiras com caixinhas coloridas
  return hubCcTextura(128, function(c, n){
    const gr = c.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, '#FFE9B8'); gr.addColorStop(1, '#E9A04A'); c.fillStyle = gr; c.fillRect(0, 0, n, n);
    c.fillStyle = '#8A5A34'; c.fillRect(0, n * 0.34, n, 6); c.fillRect(0, n * 0.64, n, 6);
    const cores = ['#F2573F', '#2F9E8F', '#FFC83D', '#5B8DEF', '#B05CE0'];
    for(let f = 0; f < 2; f++){ const y = f === 0 ? n * 0.34 : n * 0.64; for(let i = 0; i < 5; i++){ const w = 14 + (i * 7 % 6), h = 16 + (i * 11 % 10); c.fillStyle = cores[(i + f * 2) % 5]; c.fillRect(8 + i * 24, y - h, w, h); } }
    c.fillStyle = 'rgba(80,40,10,0.35)'; c.fillRect(0, n * 0.9, n, n * 0.1);
  }, 1, 1);
}
function hubLojaPlaca(){   // placa "LOJA DO HUB" em poste (unidades de mundo; +z = frente). Sem luzes; 1 textura de canvas 256×128.
  const g = new THREE.Group(); g.name = 'HUB-LOJA-PLACA';
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#F6E6BE'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#8E2A1B'; x.lineWidth = 8; x.strokeRect(5, 5, 246, 118);
  x.fillStyle = '#FFC83D'; x.strokeStyle = '#B8860B'; x.lineWidth = 3; x.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 24; const px = 50 + Math.cos(a) * r, py = 64 + Math.sin(a) * r; if(i === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#8E2A1B'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = 'bold 50px Nunito, Arial, sans-serif'; x.fillText('LOJA', 88, 46); x.fillStyle = '#4A3322'; x.font = 'bold 34px Nunito, Arial, sans-serif'; x.fillText('do HUB', 88, 92);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mad = hubCcMat(0x9A7A58), poste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.6, 8), mad); poste.position.y = 1.0; g.add(poste);
  const placa = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 0.1), mad); placa.position.y = 2.15; g.add(placa);
  const mTex = new THREE.MeshLambertMaterial({ map: tex });
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.85), mTex); f1.position.set(0, 2.15, 0.055); g.add(f1);
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.85), mTex); f2.position.set(0, 2.15, -0.055); f2.rotation.y = Math.PI; g.add(f2);
  const tampa = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 8), hubCcMat(0xB62E1E)); tampa.position.y = 2.5 + 0.1; g.add(tampa);
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
function ljxMapaTextura(defs){   // desenha o mapa (canvas 640×760) a partir das definições reais das zonas
  const W = 640, H = 760, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const tit = {}; try{ CATEGORIAS_GALERIA.forEach(function(k){ tit[k.id] = k.titulo; }); }catch(_){}
  c.fillStyle = '#f3e3c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#6b4428'; c.fillRect(0, 0, W, 52);
  c.fillStyle = '#ffe9b0'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🗺️ MAPA DA LOJA', W / 2, 27);
  const ox = 30, oy = 66, S = 580 / 34, X = function(x){ return ox + (x + 17) * S; }, Z = function(z){ return oy + (z + 17) * S; };
  c.fillStyle = '#e8d2a8'; c.fillRect(ox, oy, 580, 580); c.strokeStyle = '#6b4428'; c.lineWidth = 5; c.strokeRect(ox, oy, 580, 580);
  c.fillStyle = '#b3282d'; c.fillRect(X(-1.3), Z(-11.4), 2.6 * S, (17 + 11.4) * S);   // passadeira
  const fit = function(txt, max, px){ let s = px; c.font = 'bold ' + s + 'px sans-serif'; while(s > 9 && c.measureText(txt).width > max){ s--; c.font = 'bold ' + s + 'px sans-serif'; } };
  defs.forEach(function(d){
    ljxRetsZona(d).forEach(function(r){
      const x = X(r.x0), z = Z(r.z0), w = (r.x1 - r.x0) * S, h = (r.z1 - r.z0) * S;
      c.globalAlpha = 0.85; c.fillStyle = '#' + ('000000' + d.cor.toString(16)).slice(-6); c.fillRect(x, z, w, h); c.globalAlpha = 1; c.strokeStyle = '#fff3d0'; c.lineWidth = 2; c.strokeRect(x, z, w, h);
      c.save(); c.translate(x + w / 2, z + h / 2); if(r.v) c.rotate(-Math.PI / 2); fit(String(tit[d.id] || d.id), (r.v ? h : w) - 8, 15); c.fillStyle = '#fff'; c.fillText(String(tit[d.id] || d.id), 0, 0); c.restore();
    });
  });
  c.fillStyle = '#6b4428'; c.fillRect(X(-2.95), Z(-13.15), 5.9 * S, 4.3 * S); c.fillStyle = '#ffe9b0'; c.font = 'bold 15px sans-serif'; c.fillText('🍄 Balcão', X(0), Z(-12.7));
  c.fillStyle = '#f2b632'; c.fillRect(X(4.0), Z(12.15), 2.8 * S, 0.5 * S);   // o próprio mapa
  c.fillStyle = '#3a2a1a'; c.font = 'bold 16px sans-serif'; c.fillText('▲ FUNDO', W / 2, oy + 17); c.fillText('▼ ENTRADA', W / 2, oy + 580 - 12);
  let y = 664; LJX_SETORES.forEach(function(s){
    const nomes = s.zonas.map(function(z){ return String(tit[z] || z); }).join(' · ');
    fit(s.titulo + ':  ' + nomes, 580, 15); c.textAlign = 'left'; c.fillStyle = '#4a3320'; c.fillText(s.titulo + ':  ' + nomes, ox, y); y += 19; c.textAlign = 'center';
  });
  return cv;
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function ljxTobiasFalaPara(c){   // PURA → string. c = { n, estrelas, setorTitulo, setorTotal, setorTem, maisBarato:{nome,preco}|null }
  const k = c.n % 4;
  if(k === 0) return 'Oi! Eu sou o ' + LJX_GUIA.nome + ', o guia da loja. São 5 setores: ' + LJX_SETORES.map(function(s){ return s.titulo; }).join(', ') + '. O Mapa da Loja mostra onde fica cada um!';
  if(k === 1) return c.setorTitulo ? 'Você está em ' + c.setorTitulo + ': já tem ' + c.setorTem + ' de ' + c.setorTotal + ' itens daqui. Toque em Ver para conhecer cada peça.' : 'Passeie pelas estantes e toque em Ver para conhecer cada peça. Cada setor tem seu tapete e sua placa!';
  if(k === 2){
    if(!c.maisBarato) return 'Uau, você já tem tudo que dá para comprar aqui! Volte quando chegarem novidades.';
    const f = c.maisBarato.preco - Math.floor(c.estrelas || 0);
    return f <= 0 ? 'Você tem ⭐ ' + Math.floor(c.estrelas) + ' e já dá para levar ' + c.maisBarato.nome + ' (⭐ ' + c.maisBarato.preco + ')!' : 'Faltam ⭐ ' + f + ' para ' + c.maisBarato.nome + ', o mais em conta que você ainda não tem. Explore o mundo e junte estrelas!';
  }
  return 'Dica: o Mapa da Loja mostra os 5 setores e as estantes. Se não achar uma peça, procure pelo setor dela!';
}
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
function hubCaModelo(rng){   // fachada em referencial próprio (origem no chão, +z = porta) → { grupo, pivo, marca }. Sem luzes, sem sombras.
  const K = HUB_CA_CFG.cores, M = hubCcMat, g = new THREE.Group(), mMad = M(K.poste);
  const ped = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.9, 6.6), M(K.pedra)); ped.position.y = -0.3; g.add(ped);
  const texP = hubCcTextura(256, function(c, n){ c.fillStyle = K.madeiraTex; c.fillRect(0, 0, n, n); for(let i = 0; i < 8; i++){ c.fillStyle = K.veio; c.fillRect(i * n / 8, 0, 3, n); } for(let i = 0; i < 10; i++){ c.fillStyle = 'rgba(90,55,30,0.35)'; c.beginPath(); c.arc(rng() * n, rng() * n, 3 + rng() * 4, 0, Math.PI * 2); c.fill(); } }, 2, 1);
  const paredes = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 5), new THREE.MeshLambertMaterial({ map: texP })); paredes.position.y = 1.5; g.add(paredes);
  for(const sx of [-1, 1]) for(const sz of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.35), mMad); p.position.set(sx * 3, 1.6, sz * 2.5); g.add(p); }   // quatro vigas de canto
  const forma = new THREE.Shape(); forma.moveTo(-3.7, 0); forma.lineTo(3.7, 0); forma.lineTo(0, 2.4); forma.closePath();
  const telhado = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 6.4, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: K.telhado })); telhado.position.set(0, 3.0, -3.2); g.add(telhado);   // duas águas, frontão voltado para +z
  const cum = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 6.6), M(K.cumeeira)); cum.position.set(0, 5.4, 0); g.add(cum);
  const matOuro = new THREE.MeshLambertMaterial({ color: K.ouro, emissive: K.ouro, emissiveIntensity: 0.35 });
  const estrela = new THREE.Mesh(hubLojaEstrela(0.55, 0.24, 0.1), matOuro); estrela.position.set(0, 4.2, 3.2); g.add(estrela);   // emblema ★ no frontão (a moeda do jogo)
  const pg = new THREE.Group(); pg.name = 'HUB-CA-PORTA-GRUPO'; pg.position.set(0, 0.15, 2.5); g.add(pg);
  const ext = function(f, d){ return new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 10 }); };
  const bat = new THREE.Mesh(ext(hubCcArco(1.6, 1.77), 0.12), M(K.batente)); bat.position.set(0, 0, 0.02); pg.add(bat);
  const vao = new THREE.Mesh(new THREE.ShapeGeometry(hubCcArco(1.35, 1.5), 10), new THREE.MeshBasicMaterial({ color: K.vao })); vao.position.set(0, 0.02, 0.1); vao.name = 'HUB-CA-VAO'; pg.add(vao);
  const pivo = new THREE.Group(); pivo.position.set(-0.675, 0.02, 0.16); pivo.name = 'HUB-CA-PORTA-PIVO'; pg.add(pivo);   // a E2b anima este pivô (rotation.y)
  const folha = new THREE.Mesh(ext(hubCcArco(1.35, 1.5), 0.14), M(K.porta)); folha.position.set(0.675, 0, 0); pivo.add(folha);
  const mac = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), matOuro); mac.position.set(1.08, 0.73, 0.22); pivo.add(mac);
  for(const sx of [-1, 1]){ const mold = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.12), mMad); mold.position.set(sx * 1.95, 1.7, 2.53); g.add(mold); const vid = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.05), new THREE.MeshLambertMaterial({ color: K.vidro, emissive: K.vidro, emissiveIntensity: 0.5 })); vid.position.set(sx * 1.95, 1.7, 2.6); g.add(vid); }
  for(const d of [[2.2, 0.3, 3.0], [2.5, 0.15, 3.7]]){ const s = new THREE.Mesh(new THREE.BoxGeometry(d[0], d[1] + 0.5, 0.7), M(K.degrau)); s.position.set(0, (d[1] - 0.5) / 2, d[2]); g.add(s); }   // degraus afundam 0,5 (sem frestas no declive)
  const marca = new THREE.Group(); marca.name = 'HUB-CA-MARCA'; const mm = new THREE.MeshLambertMaterial({ color: 0xFFD24A, emissive: 0xFFB800, emissiveIntensity: 0.55 });
  const hasteM = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.95, 10), mm); hasteM.position.y = 0.62; marca.add(hasteM);
  const pontoM = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mm); marca.add(pontoM);
  marca.position.set(0, 6.4, 1.6); g.add(marca);
  return { grupo: g, pivo: pivo, marca: marca };
}
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
function hubCaPlaca(){   // placa "CENTRAL de Aventuras" em poste (unidades de mundo; +z = frente). Sem luzes; 1 textura de canvas 256×128.
  const g = new THREE.Group(); g.name = 'HUB-CA-PLACA';
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#EAF2FF'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#1E4F8F'; x.lineWidth = 8; x.strokeRect(5, 5, 246, 118);
  x.fillStyle = '#FFC83D'; x.strokeStyle = '#B8860B'; x.lineWidth = 3; x.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 24; const px = 50 + Math.cos(a) * r, py = 64 + Math.sin(a) * r; if(i === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#1E4F8F'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = 'bold 40px Nunito, Arial, sans-serif'; x.fillText('CENTRAL', 84, 44); x.fillStyle = '#4A3322'; x.font = 'bold 28px Nunito, Arial, sans-serif'; x.fillText('de Aventuras', 84, 90);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mad = hubCcMat(0x7A5230), poste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.6, 8), mad); poste.position.y = 1.0; g.add(poste);
  const placa = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 0.1), mad); placa.position.y = 2.15; g.add(placa);
  const mTex = new THREE.MeshLambertMaterial({ map: tex });
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.85), mTex); f1.position.set(0, 2.15, 0.055); g.add(f1);
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.85), mTex); f2.position.set(0, 2.15, -0.055); f2.rotation.y = Math.PI; g.add(f2);
  const tampa = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 8), hubCcMat(0x2E6FB7)); tampa.position.y = 2.6; g.add(tampa);
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
function hubTdMundo(casaObj, lx, lz, dentro){ const S = HUB_TD.S, a = casaObj.rotation.y, cs = Math.cos(a), sn = Math.sin(a), x = lx * S, z = lz * S; return { x: casaObj.position.x + x * cs + z * sn, z: casaObj.position.z - x * sn + z * cs, y: casaObj.position.y + (dentro ? 0.24 * S : 0) }; }
function hubTdLocal(casaObj, wx, wz){ const S = HUB_TD.S, a = casaObj.rotation.y, cs = Math.cos(a), sn = Math.sin(a), dx = wx - casaObj.position.x, dz = wz - casaObj.position.z; return { x: (dx * cs - dz * sn) / S, z: (dx * sn + dz * cs) / S }; }
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
function hubCvEscolherSlotLivre(notas, rng){ const livres = []; for(let i = 0; i < HUB_CV.slots; i++) if(!notas[i]) livres.push(i); return livres.length ? livres[Math.floor(rng() * livres.length)] : -1; }
function hubCvEscolherSlotCheio(notas, rng){ const c = []; for(let i = 0; i < HUB_CV.slots; i++) if(notas[i]) c.push(i); return c.length ? c[Math.floor(rng() * c.length)] : -1; }
function hubCvTituloNovo(notas, rng){ const usados = {}; notas.forEach(function(n){ if(n) usados[n.titulo] = 1; }); const livres = HUB_CV_TITULOS.filter(function(t){ return !usados[t]; }); const lista = livres.length ? livres : HUB_CV_TITULOS; return lista[Math.floor(rng() * lista.length)]; }
function hubCvQuebrar(t, max){ const p = String(t).split(' '), l = []; let c = ''; p.forEach(function(w){ if((c + ' ' + w).trim().length > max){ if(c) l.push(c); c = w; } else c = (c + ' ' + w).trim(); }); if(c) l.push(c); return l.slice(0, 3); }
function hubCvRng(){ return Math.random(); }
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function hubCvNotaMesh(I, slot, nota){
  const p = hubCvSlotPos(slot, I.lado), g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = Math.PI / 2; g.rotation.z = (nota.giro || 0);
  const papel = new THREE.Mesh(I.geoNota, I.matsNota[nota.cor % I.matsNota.length]); g.add(papel);
  const pino = new THREE.Mesh(I.geoPino, I.matPino); pino.position.set(0, 0.42, 0.03); g.add(pino);
  I.grupo.add(g); return g;
}
function hubCvSincNotas(I){ for(let i = 0; i < HUB_CV.slots; i++){ const n = HUB_CV_EST.notas[i]; if(n && !I.notasMesh[i]) I.notasMesh[i] = hubCvNotaMesh(I, i, n); if(!n && I.notasMesh[i]){ I.grupo.remove(I.notasMesh[i]); I.notasMesh[i] = null; } } }
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function hubCvCaminhoExterior(inverter){   // rua → porta (ou o inverso) → { cam, porta } | null
  const E = HUB_CA_EST, C = HUB_CA_CFG; if(!E.construida || !E.grupo) return null;
  const portaM = hubCaParaMundo({ x: E.x, z: E.z }, E.rotY, 0, 2.9 * C.escala);
  let pts = [];
  if(E.caminho && E.caminho.length === 3){
    const P0 = E.caminho[0], P1 = E.caminho[1], P2 = E.caminho[2], dx = P2.x - P0.x, dz = P2.z - P0.z, dd = Math.hypot(dx, dz) || 1;
    pts.push({ x: P2.x + dx / dd * HUB_CV.extSpawnExtra, z: P2.z + dz / dd * HUB_CV.extSpawnExtra });
    for(let i = 0; i <= 12; i++){ const t = 1 - i / 12, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; pts.push({ x: a * P0.x + b * P1.x + c * P2.x, z: a * P0.z + b * P1.z + c * P2.z }); }
  } else { const d = 26; pts.push({ x: E.x + Math.sin(E.rotY) * d, z: E.z + Math.cos(E.rotY) * d }); pts.push({ x: E.portaX, z: E.portaZ }); }
  pts.push({ x: portaM.x, z: portaM.z });
  if(inverter) pts = pts.slice().reverse();
  return hubCvCaminho(pts);
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
function hubCvDistPorta(){   // menor distância dos NPCs que estão do lado de fora ao pátio da porta (abre a porta para eles)
  const V = HUB_CV_EST, E = HUB_CA_EST; let d = Infinity; if(!V.ligado || !V.npcs) return d;
  V.atores.forEach(function(a){ if(a.loc === 'fora'){ const q = Math.hypot(a.x - E.portaX, a.z - E.portaZ); if(q < d) d = q; } }); return d;
}
function hubCvAvancar(a, cam, vel, dt){ a.dist += vel * dt; const p = hubCvPontoEm(cam, a.dist); a.x = p.x; a.z = p.z; a.ang = p.ang; a.andando = a.dist < cam.total; return a.dist >= cam.total; }
function hubCvGirar(a, alvo, dt){ let d = alvo - a.angVis; while(d > Math.PI) d -= Math.PI * 2; while(d < -Math.PI) d += Math.PI * 2; a.angVis += d * Math.min(1, dt * 8); }
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
function hubMq3CalcPos(o, noHub, altFn, anterior, mk){   // PURA: → Vector3-like do destino da campanha ou null (reaproveita a MESMA instância enquanto x/z não mudam)
  if(!noHub || !hubMqFaseAtiva(o) || !o.destino) return null;
  const x = +o.destino.x, z = +o.destino.z; if(!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const y = altFn(x, z), yy = Number.isFinite(y) ? y : 0;
  if(anterior && anterior.x === x && anterior.z === z){ anterior.y = yy; return anterior; }
  return mk(x, yy, z);
}
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
function hubMq4FalasDoObjetivo(o, tobiasOn, lumiOn, nomeTobias){   // PURA → lista de itens de fala para este objetivo (pode ser vazia)
  const r = [];
  if(!o || !o.chave) return r;
  const ativo = hubMqFaseAtiva(o) || (o.fase === 'aguardando' && !!o.instrucao);
  if(!ativo) return r;
  if(lumiOn !== false && HUB_MQ4_LUMI[o.chave]) r.push({ id: 'lumi:' + o.chave, quem: 'lumi', texto: HUB_MQ4_LUMI[o.chave], prio: hubMq4Prio(o), objChave: o.chave });
  if(tobiasOn !== false && o.fase === 'chefe') r.push({ id: 'tobias:chefe', quem: 'tobias', texto: '🛒 ' + (nomeTobias || 'Tobias') + ': Na minha loja tem equipamentos que ajudam na luta!', prio: 1, objChave: o.chave });
  return r;
}
function hubMq4Observar(E, o, agora){   // PURA (muta E): detecta objetivo NOVO e enfileira suas falas; 1ª leitura de um save em andamento = linha de base (sem fala)
  if(!o || !o.chave) return 0;
  const ativo = hubMqFaseAtiva(o) || (o.fase === 'aguardando' && !!o.instrucao);
  if(!ativo || o.chave === E.ultimaChave) return 0;
  E.ultimaChave = o.chave;
  if(!E.baseOk){ E.baseOk = true; if(o.fase !== 'inicio') return 0; }
  let n = 0; hubMq4FalasDoObjetivo(o, E.tobias, E.lumi, hubMq4NomeTobias()).forEach(function(it){ if(hubMq4Enfileirar(E, it, agora)) n++; });
  return n;
}
//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
function hubMq5Novas(S, visitadas){   // PURA (muta S): 1ª leitura = linha de base (→ []); depois → ids recém-visitados
  const atual = Array.isArray(visitadas) ? visitadas : [];
  if(!S.vistas){ S.vistas = {}; atual.forEach(function(id){ S.vistas[id] = true; }); S.baseOk = true; return []; }
  const novas = []; atual.forEach(function(id){ if(!S.vistas[id]){ S.vistas[id] = true; novas.push(id); } });
  return novas;
}
function hubMq5ItensDescoberta(novas){   // PURA → itens de fala
  const r = []; (novas || []).forEach(function(id){ if(HUB_MQ5_DESCOBERTA[id]) r.push({ id: 'mq5:desc:' + id, quem: 'lumi', texto: HUB_MQ5_DESCOBERTA[id], prio: 1 }); });
  return r;
}
function hubMq5ItensCombate(o, dist, dicasJogo, distMax){   // PURA: o = objetivo; dist = metros até a arena; dicasJogo = { janela:bool, gelo:bool } já mostradas pelo jogo → itens de fala
  if(!o || o.fase !== 'chefe' || !o.destino || o.destino.tipo !== 'arena' || !Number.isFinite(dist) || dist > distMax) return [];
  const r = [], dj = dicasJogo || {};
  if(!dj.janela) r.push(Object.assign({ quem: 'lumi', objChave: o.chave }, HUB_MQ5_DICAS.janela));
  if(!dj.gelo) r.push(Object.assign({ quem: 'lumi', objChave: o.chave }, HUB_MQ5_DICAS.fogo));
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
function criarPedregulhoVivoCavernaInterior(pontoChao, pontosChaoDisponiveis){
  const obj = new THREE.Group();
  const matCorpo = new THREE.MeshStandardMaterial({ color: 0x5a5148, roughness: 0.95, flatShading: true });
  const matRacha = new THREE.MeshStandardMaterial({ color: 0xff5522, emissive: 0xff3300, emissiveIntensity: 0.15, roughness: 0.4 });
  // Corpo: Icosahedron de baixo detalhe com vértices deformados por
  // seno — silhueta irregular de rocha real, sem custo de malha densa.
  const geoCorpo = new THREE.IcosahedronGeometry(0.55, 1);
  const posAttr = geoCorpo.attributes.position;
  for(let i=0;i<posAttr.count;i++){
    const x = posAttr.getX(i), y = posAttr.getY(i), z = posAttr.getZ(i);
    const n = 0.85 + Math.abs(Math.sin(x*3 + y*2 + z*4))*0.3;
    posAttr.setXYZ(i, x*n, y*n*0.8, z*n);
  }
  geoCorpo.computeVertexNormals();
  const corpo = new THREE.Mesh(geoCorpo, matCorpo);
  corpo.position.y = 0.5;
  obj.add(corpo);
  // Rachaduras emissivas (sinal visual de estado — fracas dormindo,
  // pulsando forte atordoado).
  const geoRacha = new THREE.OctahedronGeometry(0.07, 0);
  const rachaduras = [];
  [[0.3,0.65,0.35],[-0.25,0.55,0.4],[0.1,0.85,-0.3],[-0.35,0.3,-0.25]].forEach(p=>{
    const r = new THREE.Mesh(geoRacha, matRacha);
    r.position.set(p[0], p[1], p[2]);
    r.scale.set(1, 0.4, 1);
    obj.add(r);
    rachaduras.push(r);
  });
  // "Pernas" de pedra menor nos 4 cantos — sugerem sustentação sem rig.
  const geoPerna = new THREE.DodecahedronGeometry(0.18, 0);
  [[0.3,0.25],[-0.3,0.25],[0.3,-0.25],[-0.3,-0.25]].forEach(p=>{
    const perna = new THREE.Mesh(geoPerna, matCorpo);
    perna.position.set(p[0], 0.18, p[1]);
    obj.add(perna);
  });
  obj.position.set(pontoChao.x, pontoChao.y, pontoChao.z);
  obj.rotation.y = Math.random()*Math.PI*2;
  obj.userData.rachadurasPedregulho = rachaduras;
  cenaCavernaInterior.add(obj);
  return {
    obj, tipo: 'pedregulho_vivo', hp: VIDA_PEDREGULHO_VIVO, hpMax: VIDA_PEDREGULHO_VIVO,
    pontoChao, pontosChaoDisponiveis, estado: 'dormente', timerEstado: 0, tempoPerseguindo: 0,
    cooldownAtaque: 0, faseRacha: Math.random()*Math.PI*2,
    _acertouNestaInvestida: false, _proximaAtualizacaoLOD: 0, _obstaculoRef: null
  };
}
//<<< FIM DO TRECHO ORIGINAL 49
//>>> TRECHO ORIGINAL 50
function criarMinhocaMagmaCavernaInterior(pontoChao){
  const obj = new THREE.Group();
  const matCorpo = new THREE.MeshStandardMaterial({ color: 0x2a1f1a, roughness: 0.85 });
  const matGreta = new THREE.MeshStandardMaterial({ color: 0x552211, emissive: 0xff5511, emissiveIntensity: 0.6, roughness: 0.4 });
  const matBoca = new THREE.MeshStandardMaterial({ color: 0x220a05, emissive: 0xff8822, emissiveIntensity: 1.0 });
  // Corpo anelídeo: segmentos esféricos afunilando (mesmo espírito da
  // cauda em segmentos já usada na Salamandra/Lagarto), com gretas
  // emissivas (TorusGeometry barata) entre cada par — o "canal de
  // comunicação" visual de estado desta criatura.
  const NUM_SEGMENTOS_MINHOCA = 6;
  const gretas = [];
  let escala = 0.30, yAcum = 0;
  for(let i=0;i<NUM_SEGMENTOS_MINHOCA;i++){
    const seg = new THREE.Mesh(new THREE.SphereGeometry(escala,7,5), matCorpo);
    seg.scale.set(1,0.95,1);
    seg.position.y = yAcum;
    obj.add(seg);
    if(i>0){
      const greta = new THREE.Mesh(new THREE.TorusGeometry(escala*0.98,0.02,4,8), matGreta);
      greta.rotation.x = Math.PI/2;
      greta.position.y = yAcum - escala*0.75;
      obj.add(greta);
      gretas.push(greta);
    }
    yAcum += escala*1.4;
    escala *= 0.82;
  }
  const boca = new THREE.Mesh(new THREE.SphereGeometry(escala*1.25,7,5), matBoca);
  boca.scale.set(1,0.6,1);
  boca.position.y = yAcum;
  obj.add(boca);
  obj.position.set(pontoChao.x, pontoChao.y, pontoChao.z);
  obj.rotation.y = Math.random()*Math.PI*2;
  obj.scale.setScalar(0.02); // nasce 'escondida' — praticamente some no chão até a 1ª emersão
  obj.userData.gretasMinhoca = gretas;
  obj.userData.bocaMinhoca = boca;
  cenaCavernaInterior.add(obj);
  return {
    obj, tipo: 'minhoca_magma', hp: VIDA_MINHOCA_MAGMA, hpMax: VIDA_MINHOCA_MAGMA,
    pontoChao, estado: 'escondida', timerEstado: 1 + Math.random()*2,
    faseGreta: Math.random()*Math.PI*2, _aplicouDanoAreaNesteCiclo: false,
    _proximaAtualizacaoLOD: 0, _obstaculoRef: null
  };
}
//<<< FIM DO TRECHO ORIGINAL 50
//>>> TRECHO ORIGINAL 51
const HP_CRISTAL_ATIVACAO_CE10 = 12;                // baixo de propósito — é puzzle/exploração, não combate longo
const RECOMPENSA_ESTRELAS_CRISTAL_ATIVACAO_CE10 = 15;
const ID_DESAFIO_CRISTAL_ATIVACAO_CE10 = 'cristal_ativacao_ramo1'; // chave em estadoCaverna.desafiosConcluidos
function criarCristalAtivacaoCavernaInterior(pos, barreira, indiceCaverna){
  const matBase = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.9, metalness: 0.05 });
  const matCristal = new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xffb347, emissiveIntensity: 1.6, roughness: 0.3 });
  const obj = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.22, 6), matBase);
  base.position.y = 0.11;
  obj.add(base);
  const nucleo = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), matCristal);
  nucleo.position.y = 0.6;
  obj.add(nucleo);
  obj.position.copy(pos);
  cenaCavernaInterior.add(obj);
  return {
    obj, tipo: 'cristal_ativacao_ce10', hp: HP_CRISTAL_ATIVACAO_CE10, hpMax: HP_CRISTAL_ATIVACAO_CE10,
    faseGiro: Math.random()*Math.PI*2, barreiraRef: barreira, indiceCaverna
  };
}
// Só rotação/pulso visual (canal de comunicação "isto é interativo",
// mesma convenção das gretas/núcleos emissivos das criaturas anteriores)
// — sem IA, sem ataque ao jogador: é um obstáculo passivo, não uma
// criatura de combate.
function atualizarCristalAtivacaoCE10(animal, delta){
  animal.faseGiro += delta * 1.2;
  animal.obj.rotation.y = animal.faseGiro;
  const nucleo = animal.obj.children[1];
  if(nucleo) nucleo.material.emissiveIntensity = 1.4 + Math.sin(animal.faseGiro*3) * 0.3;
}
//<<< FIM DO TRECHO ORIGINAL 51
//>>> TRECHO ORIGINAL 52
function criarChaoInstavelCavernaInterior(pos, indiceCaverna){
  const matPlaca = new THREE.MeshStandardMaterial({ color: COR_CHAO_INSTAVEL_ESTAVEL, roughness: 0.95, metalness: 0.0 });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(RAIO_CHAO_INSTAVEL_CE10, RAIO_CHAO_INSTAVEL_CE10 * 1.05, 0.12, 10), matPlaca);
  disco.position.copy(pos);
  cenaCavernaInterior.add(disco);
  return {
    obj: disco, tipo: 'chao_instavel_ce10', estado: 'estavel',
    timerEstado: DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_MIN + Math.random() * DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_VAR,
    posBase: pos.clone(), _aplicouDanoNesteCiclo: false, indiceCaverna
  };
}
//<<< FIM DO TRECHO ORIGINAL 52
//>>> TRECHO ORIGINAL 53
function criarRochaCaindoCavernaInterior(posTeto, posChao, indiceCaverna){
  const mat = new THREE.MeshStandardMaterial({ color: COR_ROCHA_CE10_BASE, emissive: 0x000000, roughness: 0.9, metalness: 0.05 });
  const obj = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), mat);
  obj.position.copy(posTeto);
  cenaCavernaInterior.add(obj);
  return {
    obj, tipo: 'rocha_caindo_ce10', estado: 'presa',
    timerEstado: DURACAO_PRESA_ROCHA_CE10_MIN + Math.random() * DURACAO_PRESA_ROCHA_CE10_VAR,
    posTeto: posTeto.clone(), posChao: posChao.clone(),
    _obstaculoNoChaoRef: null, indiceCaverna
  };
}
//<<< FIM DO TRECHO ORIGINAL 53
//>>> TRECHO ORIGINAL 54
const HP_ENTULHO_PONTE_CE10 = 10;
const NUM_ENTULHOS_PONTE_CE10 = 3;
const RECOMPENSA_ESTRELAS_PONTE_CE10 = 20;
const ID_DESAFIO_PONTE_QUEBRADA_CE10 = 'ponte_quebrada_corredor1'; // chave em estadoCaverna.desafiosConcluidos
function criarEntulhoPonteCavernaInterior(pos, barreira, indiceCaverna){
  const mat = new THREE.MeshStandardMaterial({ color: 0x4a3c2a, roughness: 0.92, metalness: 0.03 });
  const obj = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), mat);
  obj.position.copy(pos);
  obj.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
  cenaCavernaInterior.add(obj);
  return {
    obj, tipo: 'entulho_ponte_ce10', hp: HP_ENTULHO_PONTE_CE10, hpMax: HP_ENTULHO_PONTE_CE10,
    faseGiro: Math.random() * Math.PI * 2, barreiraRef: barreira, indiceCaverna
  };
}
// Só rotação lenta (canal "isto é interativo/destrutível", mesmo
// espírito do Cristal) — sem IA, sem ataque ao jogador.
function atualizarEntulhoPonteCE10(animal, delta){
  animal.faseGiro += delta * 0.5;
  animal.obj.rotation.y = animal.faseGiro;
}
//<<< FIM DO TRECHO ORIGINAL 54
//>>> TRECHO ORIGINAL 55
const RAIO_INTERACAO_SEGREDO_CE10 = 1.6;
const RECOMPENSA_ESTRELAS_SEGREDO_CE10 = 15;
const ID_DESAFIO_CAMINHO_SECRETO_CE10 = 'caminho_secreto_entrada'; // chave em estadoCaverna.desafiosConcluidos
function criarSegredoEntradaCavernaInterior(pos, indiceCaverna){
  const grupo = new THREE.Group();
  const matRachadura = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.95, metalness: 0.0, emissive: 0x000000 });
  const parede = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.25), matRachadura);
  grupo.add(parede);
  const matBrilho = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffaa33, emissiveIntensity: 0.6, roughness: 0.4 });
  const brilho = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), matBrilho);
  brilho.position.set(0, 0, 0.15);
  brilho.visible = false; // só some a mostra depois de revelado
  grupo.add(brilho);
  grupo.position.copy(pos);
  cenaCavernaInterior.add(grupo);
  return {
    obj: grupo, tipo: 'segredo_entrada_ce10', estado: 'oculto',
    matRachadura, brilho, posBase: pos.clone(), _dicaMostrada: false, indiceCaverna
  };
}
//<<< FIM DO TRECHO ORIGINAL 55
//>>> TRECHO ORIGINAL 56
function criarLavaAscendenteCavernaInterior(pos, indiceCaverna){
  const mat = new THREE.MeshStandardMaterial({
    color: COR_LAVA_CE10_FRIA, emissive: 0x000000, emissiveIntensity: 0,
    roughness: 0.7, metalness: 0.0
  });
  const geo = new THREE.CylinderGeometry(RAIO_LAVA_ASCENDENTE_CE10, RAIO_LAVA_ASCENDENTE_CE10 * 0.92, ALTURA_MAX_LAVA_ASCENDENTE_CE10, 12);
  const poca = new THREE.Mesh(geo, mat);
  poca.scale.y = ESCALA_LAVA_CE10_BAIXO;
  poca.position.set(pos.x, pos.y + (ALTURA_MAX_LAVA_ASCENDENTE_CE10 * ESCALA_LAVA_CE10_BAIXO) / 2, pos.z);
  cenaCavernaInterior.add(poca);
  return {
    obj: poca, tipo: 'lava_ascendente_ce10', estado: 'baixo',
    timerEstado: DURACAO_BAIXO_LAVA_CE10_MIN + Math.random() * DURACAO_BAIXO_LAVA_CE10_VAR,
    posBase: pos.clone(), _timerDanoLava: 0, indiceCaverna
  };
}
//<<< FIM DO TRECHO ORIGINAL 56
//>>> TRECHO ORIGINAL 57
const RAIO_COLETA_POOL_RECOMPENSA_CE11 = 1.3;
const RECOMPENSA_MIN_POOL_CE11 = 4;
const RECOMPENSA_VAR_POOL_CE11 = 5; // 4-8 estrelas por pool
const CORES_POOL_RECOMPENSA_CE11 = [0xffd54f, 0xb9f2ff, 0xffd54f]; // dourado/diamante/dourado — mesma paleta das coletáveis do mundo aberto
function criarPoolRecompensaCavernaInterior(pos, indiceCaverna){
  const grupo = new THREE.Group();
  const nucleos = [];
  const offsets = [
    { x: 0.22, y: 0.05, z: 0.0 },
    { x: -0.18, y: 0.12, z: 0.16 },
    { x: 0.0, y: -0.02, z: -0.2 }
  ];
  offsets.forEach((o, i) => {
    const cor = CORES_POOL_RECOMPENSA_CE11[i % CORES_POOL_RECOMPENSA_CE11.length];
    const mat = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.5 });
    const nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), mat);
    nucleo.position.set(o.x, o.y, o.z);
    grupo.add(nucleo);
    nucleos.push(nucleo);
  });
  grupo.position.copy(pos);
  cenaCavernaInterior.add(grupo);
  return {
    obj: grupo, tipo: 'pool_recompensa_ce11', nucleos,
    posBase: pos.clone(), fase: Math.random() * Math.PI * 2, indiceCaverna
  };
}
//<<< FIM DO TRECHO ORIGINAL 57
//>>> TRECHO ORIGINAL 58
function alturaBalaoFlorNpc(ent){
  return ent.item && ent.item.altura ? ent.item.altura*1.9 + 0.6 : 1.9;
}
function removerIndicadorFlorNpc(ent){
  const ia = ent && ent.ia;
  const s = ia && ia._indicadorFlorNpc;
  if(s){
    if(s.parent) s.parent.remove(s);
    if(s.material) s.material.dispose();
    ia._indicadorFlorNpc = null;
  }
}
function equiparFlorNpc(ent, tipo){
  const ia = ent.ia;
  ia._florNpc = tipo;
  npcsComFlorReal.add(ent);
  removerIndicadorFlorNpc(ent);
  const cor = tipo === 'fogo' ? 0xff7a3d : 0x8fe1ff;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaAura, color: cor, transparent:true, depthWrite:false,
    blending:THREE.AdditiveBlending, opacity:0.85
  }));
  spr.scale.setScalar(0.32);
  spr.position.set(0.3, 1.0, 0.15);
  ent.obj.add(spr);
  ia._indicadorFlorNpc = spr;
}
function largarFlorNpc(ent){
  if(ent.ia) ent.ia._florNpc = null;
  removerIndicadorFlorNpc(ent);
  npcsComFlorReal.delete(ent);
}
// Sorteio único (por instância) de quem já começa com uma flor.
function garantirInventarioFlorNpc(ent){
  const ia = ent.ia;
  if(ia._florNpcInicializado) return;
  ia._florNpcInicializado = true;
  const id = ent.uid || (ent.item && ent.item.id) || '';
  if(hashEstavelIdNpc(id + '_f14inicio') < CHANCE_NPC_COMECA_COM_FLOR*100){
    equiparFlorNpc(ent, hashEstavelIdNpc(id + '_f14tipo') < 50 ? 'fogo' : 'gelo');
    estatFlorNpc.inicial++;
  }
}
function encerrarEstadoFlorNpc(ent, manterSprite){
  const ia = ent && ent.ia;
  if(ia){
    const m = ia._florNpcEstado;
    if(m && m.indice !== undefined && reservasFlorNpc.get(m.indice) === ent) reservasFlorNpc.delete(m.indice);
    if(ia._reacaoCombate === 'buscar_flor' || ia._reacaoCombate === 'defesa_flor') ia._reacaoCombate = null;
    ia._florNpcEstado = null;
    if(!manterSprite && ia.sprite && ent.item) ia.sprite.userData.atualizarTexto(ent.item.nome);
  }
  emFlorNpc.delete(ent);
}
//<<< FIM DO TRECHO ORIGINAL 58
//>>> TRECHO ORIGINAL 59
function sincronizarNPCFamiliaNoBarcoFase26(npc, barco, indice){
  if(!npc || !barco || !npc.obj) return;
  const lateral = indice === 0 ? -0.55 : 0.55;
  const frente = indice === 0 ? 0.25 : -0.25;
  const ang = barco.anguloY;
  npc.obj.position.set(
    barco.obj.position.x + Math.cos(ang)*lateral + Math.sin(ang)*frente,
    NIVEL_OCEANO + 0.18,
    barco.obj.position.z - Math.sin(ang)*lateral + Math.cos(ang)*frente
  );
  npc.obj.rotation.y = ang;
}
function animarPescaFamiliaFase26(npc, tempo){
  if(!npc?.ia) return;
  const balanco = Math.sin(tempo*4.2 + (npc.ia._familiaIndice || 0))*0.22;
  if(npc.ia.pivoBracoEsq) npc.ia.pivoBracoEsq.rotation.z = -0.18 - balanco;
  if(npc.ia.pivoBracoDir) npc.ia.pivoBracoDir.rotation.z = 0.18 + balanco;
}
//<<< FIM DO TRECHO ORIGINAL 59
//>>> TRECHO ORIGINAL 60
const ESPACAMENTO_POSTE_ILUMINACAO_397 = (typeof location !== 'undefined' && /[?&]postes=cheio\b/.test(location.search)) ? 28 : 56;
function criarPosteIluminacaoRua397(x, y, z, angulo, lado){
  const grupo = new THREE.Group();
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 6), matPosteIluminacaoHaste397);
  haste.position.y = 1.6;
  haste.castShadow = true;
  grupo.add(haste);
  // Braço curvo simplificado (2 segmentos retos) projetando a lâmpada
  // pra cima da calçada, igual a um poste de rua real.
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 6), matPosteIluminacaoHaste397);
  braco.position.set(0, 3.15, 0.33);
  braco.rotation.x = Math.PI / 2.3;
  grupo.add(braco);
  const lampada = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), matPosteIluminacaoLampada397);
  lampada.position.set(0, 3.35, 0.62);
  grupo.add(lampada);
  // Base alargada só decorativa, mesma técnica de "pé" já usada nos
  // postes da muralha (CylinderGeometry curta e larga).
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.15, 6), matPosteIluminacaoHaste397);
  base.position.y = 0.075;
  grupo.add(base);
  // Offset PRA FORA da calçada (largura/2 já é aplicada por quem chama,
  // este x/z recebido já é o ponto final fora da circulação) — só gira o
  // poste pra ficar de frente/lado coerente com a rua, e empurra o braço
  // pro lado da rua (lado=1 ou -1) fazendo a lâmpada pender sobre a
  // calçada, nunca sobre a pista.
  grupo.rotation.y = angulo + (lado > 0 ? Math.PI / 2 : -Math.PI / 2);
  grupo.position.set(x, y, z);
  return grupo;
}
//<<< FIM DO TRECHO ORIGINAL 60

export { _vecMundoJacare, moverJacareRumoA, PROB_JACARE_PRESO_GELO_AO_CONGELAR, DURACAO_DEGELO_JACARE_PRESO, DURACAO_BURACO_GELO_ABERTO, FRASES_JACARE_PRESO_GELO, powerupAtivo, multiplicadorVelocidadePowerup, multiplicadorPuloPowerup, atravessarEstruturasPowerupAtivo, respiracaoAquaticaPowerupAtiva, invencibilidadePowerupAtiva, poderEstrelaAtivo, resumirSinaisEcologicosL7, VARIANTES_ELEFANTE, patrulharElefante, inicializarVidaPlantaCarnivora, acalmarLoboEnfurecido, patrulharLobo, criarPerna, pernaEsquerda, pernaDireita, VERSOES_LUMI, criarJaulaTutorial, atualizarLinhasVentoVoo, resumirIluminacaoCastelo11, matCaboTochaCastelo, matNuvemCastelo, hubAgulhasPosicoes, hubAgulhasGerarDados, hubVentosPlantasPosicoes, hubVentosEstadoInicial, hubVentosEvento, HUB_VENTOS, hubCorrentesCaminho, hubCorrentesPontos, hubCorrentesEstadoInicial, hubCorrentesAvaliar, HUB_CORRENTES, _hubChefeTrisPeca, hubChefeMontarMalha, hubChefeGeometriasFlorido, hubChefeCriarMalhaFlorido, hubChefeAplicarPoseFlorido, hubFloridoPlanejarArena, HUB_FLORIDO_EST, hubGVentosPlanejarArena, HUB_GVENTOS_EST, hubGRaizesPlanejarArena, hubGRaizesPlanejarEscada, HUB_GRAIZES_EST, hubTriboCasaDoVale, hubTriboPlanejarClareira, HUB_TRIBO_EST, hubTriboCasas, hubCcHabitante, hubCcContarTris, hubCcEmGesto, hubCcPoseNeutra, hubTriboComPreco, hubTriboComPasso, hubWonderQuadro, hubSerpFaseBote, hubSerpLocal, hubSerpPontos3, hubSerpMontar3, hubSerpCabeca, hubSerpDrawCalls, hubSerpCirculosAtuais, hubCineBarras, hubCinePular, hubCineTecla, hubCineEscutar, HUB_PERF2_CFG, HUB_PERF2_EST, hubPerfPlano, hubPerfNoVisivel, hubPerfDeveRodar, hubPerfPlanoFiltraSerp, hubSaveMapa, hubSaveFix, hubSaveBool, hubSavePrimitivos, hubSaveMicro, hubSaveSanearChave, hubSaveSanear, hubTvrDesenhar, hubTvrRemover, hubTvrErro, atualizarLimiteDesenhoRastroMissao, reconstruirGeometriaRastroMissao, calcularIntensidadeProximidadeMarcadorFim, criarModeloBau4L, hubLojaTexVao, hubLojaPlaca, ljxMapaTextura, ljxTobiasFalaPara, hubCaModelo, hubCaPlaca, hubTdMundo, hubTdLocal, hubCvEscolherSlotLivre, hubCvEscolherSlotCheio, hubCvTituloNovo, hubCvQuebrar, hubCvRng, hubCvNotaMesh, hubCvSincNotas, hubCvCaminhoExterior, hubCvDistPorta, hubCvAvancar, hubCvGirar, hubMq3CalcPos, hubMq4FalasDoObjetivo, hubMq4Observar, hubMq5Novas, hubMq5ItensDescoberta, hubMq5ItensCombate, criarPedregulhoVivoCavernaInterior, criarMinhocaMagmaCavernaInterior, HP_CRISTAL_ATIVACAO_CE10, RECOMPENSA_ESTRELAS_CRISTAL_ATIVACAO_CE10, ID_DESAFIO_CRISTAL_ATIVACAO_CE10, criarCristalAtivacaoCavernaInterior, atualizarCristalAtivacaoCE10, criarChaoInstavelCavernaInterior, criarRochaCaindoCavernaInterior, HP_ENTULHO_PONTE_CE10, NUM_ENTULHOS_PONTE_CE10, RECOMPENSA_ESTRELAS_PONTE_CE10, ID_DESAFIO_PONTE_QUEBRADA_CE10, criarEntulhoPonteCavernaInterior, atualizarEntulhoPonteCE10, RAIO_INTERACAO_SEGREDO_CE10, RECOMPENSA_ESTRELAS_SEGREDO_CE10, ID_DESAFIO_CAMINHO_SECRETO_CE10, criarSegredoEntradaCavernaInterior, criarLavaAscendenteCavernaInterior, RAIO_COLETA_POOL_RECOMPENSA_CE11, RECOMPENSA_MIN_POOL_CE11, RECOMPENSA_VAR_POOL_CE11, CORES_POOL_RECOMPENSA_CE11, criarPoolRecompensaCavernaInterior, alturaBalaoFlorNpc, removerIndicadorFlorNpc, equiparFlorNpc, largarFlorNpc, garantirInventarioFlorNpc, encerrarEstadoFlorNpc, sincronizarNPCFamiliaNoBarcoFase26, animarPescaFamiliaFase26, ESPACAMENTO_POSTE_ILUMINACAO_397, criarPosteIluminacaoRua397 };
concluir('lote-folha-18', __t0);
