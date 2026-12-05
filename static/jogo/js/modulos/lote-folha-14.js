// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-14');
//>>> TRECHO ORIGINAL 1
const CENTRO_CHEFE_DRAGAO_ANCIAO = new THREE.Vector3(420, 0, 420); // pico isolado — fora do anel de dragões ambiente (raio 150-195) e longe do eixo do Castelo (z=-650)
const ESCALA_CHEFE_DRAGAO_ANCIAO = 2.2; // "Ancião" = bem maior que o dragão ambiente comum
const RAIO_PATRULHA_CHEFE_DRAGAO = 26;
const RAIO_ALERTA_CHEFE_DRAGAO = 55;
const RAIO_DESISTENCIA_CHEFE_DRAGAO = 85; // além disso, desiste da perseguição e volta a patrulhar
const RAIO_FOGO_CHEFE_DRAGAO = 16;
const RAIO_GARRA_CHEFE_DRAGAO = 5;
const ALTURA_VOO_CHEFE_DRAGAO = 30;
const HP_MAX_CHEFE_DRAGAO_ANCIAO = 220;
const DANO_FOGO_CHEFE_DRAGAO = 14;
const DANO_GARRA_CHEFE_DRAGAO = 18;
const COOLDOWN_FOGO_CHEFE_DRAGAO = 3.2;
const COOLDOWN_GARRA_CHEFE_DRAGAO = 1.6;
const TEMPO_RENASCER_CHEFE_DRAGAO = 600; // 10min "adormecido" após derrota, depois volta com HP cheio
// NOVO (v268 — Fases reais do chefe, pedido do usuário: mais fases,
// mecânica exclusiva por fase, transição dramática e mudança visual).
// Substitui o limiar fixo "0.5" antigo por um nome, e acrescenta um 2º
// limiar pra Fase 3 "Fúria Ancestral" (chefe volta a voar, mais rápido e
// mais perigoso). Fase 2 (pouso/garra) ganha uma mecânica nova de área —
// golpe de cauda — pra cobrir a distância média entre o alcance da garra
// e o de fogo, que antes não tinha nenhum ataque associado.
const LIMIAR_FASE2_CHEFE_DRAGAO_ANCIAO = 0.66;
const LIMIAR_FASE3_CHEFE_DRAGAO_ANCIAO = 0.33;
const RAIO_CAUDA_CHEFE_DRAGAO = 9; // maior que RAIO_GARRA (5), cobre a "zona morta" entre garra e fogo
const DANO_CAUDA_CHEFE_DRAGAO = 15;
const COOLDOWN_CAUDA_CHEFE_DRAGAO = 4.5;
const RAIO_NOVA_FOGO_CHEFE_DRAGAO = 12; // Nova de Fogo Ancestral — exclusiva da Fase 3
const DANO_NOVA_FOGO_CHEFE_DRAGAO = 22;
const COOLDOWN_NOVA_FOGO_CHEFE_DRAGAO = 6;
const FATOR_COOLDOWN_FOGO_FURIA_CHEFE_DRAGAO = 0.6; // Fase 3: fogo à distância mais frequente
const FATOR_VELOCIDADE_VOO_FURIA_CHEFE_DRAGAO = 1.4; // Fase 3: perseguição mais rápida
// colina por 2s, dando brecha de ataque"). Pouso breve e PERIÓDICO
// durante a patrulha normal (Fase 1), sem relação com dano/HP —
// diferente do pouso definitivo e permanente da Fase 2 (ligado ao
// limiar de HP, estados 'pousando'/'pousado' já existentes). O pouso
// acontece no mesmo lugar onde o chefe já sobrevoa em círculo (seu
// próprio pico/colina, CENTRO_CHEFE_DRAGAO_ANCIAO), não em posição
// aleatória do mapa. Só ocorre na Fase 1 — a Fase 3 "Fúria Ancestral"
// nunca pousa, mantendo-se sempre mais agressiva/rápida por natureza.
const INTERVALO_POUSO_PATRULHA_CHEFE_DRAGAO = 22; // segundos de voo em patrulha entre um pouso e o próximo
const DURACAO_POUSO_PATRULHA_CHEFE_DRAGAO = 2;//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function reverterFuriaChefeDragaoAnciao(chefe){
  if(!chefe.obj.userData._furiaAtiva) return;
  chefe.obj.userData._furiaAtiva = false;
  (chefe.obj.userData._materiaisOriginaisFuria||[]).forEach(({mesh, materialOriginal})=>{
    mesh.material = materialOriginal;
  });
  chefe.obj.userData._materiaisOriginaisFuria = null;
  const spriteAura = chefe.obj.userData._spriteAura;
  if(spriteAura && chefe.obj.userData._texAuraNormal){
    spriteAura.material.map = chefe.obj.userData._texAuraNormal;
    spriteAura.material.needsUpdate = true;
  }
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const COOLDOWN_INVESTIDA_OBSCURON = 3.6;
const COOLDOWN_INVOCACAO_OBSCURON = 12;
const COOLDOWN_TELEPORTE_OBSCURON = 9;
const MAX_LACAIOS_OBSCURON = 3;
const HP_LACAIO_OBSCURON = 18;
// NOVO (Etapa 6 do sistema de Errantes — "chefão do Castelo Flutuante",
// pedido confirmado com Rogério: o próprio Obscuron ganha uma mecânica
// nova ligada aos Errantes, já que ele é a fonte/origem deles E os
// comanda em combate). Cooldown bem mais longo que o dos lacaios —
// intencional: essa é a mecânica de REVELAÇÃO da fase 2 (ver
// atualizarObscuronCombate), não deve competir por frequência com a
// invocação de lacaios que já existe desde a Etapa 7.1/N.
const MAX_ERRANTES_INVOCADOS_OBSCURON = 3;
const COOLDOWN_INVOCACAO_ERRANTES_OBSCURON = 16;
const TEMPO_RENASCER_OBSCURON = 900; // 15min "adormecido" — chefe final, cooldown maior que o Dragão Ancião (10min)
// NOVO (v269 — Fases reais do chefe, parte 2/2: Obscuron. Mesmo pedido
// aplicado ao Dragão Ancião em v268 — mais fases, mecânica exclusiva,
// transição dramática, mudança visual — mas adaptado ao estilo de
// feiticeiro do Obscuron em vez de "voar mais rápido"). Fase 3 "Ruptura
// do Véu": abaixo de 28% de HP, os cooldowns das mecânicas já existentes
// (invocação de lacaios, teleporte, invocação de Errantes) encurtam, e
// ele ganha uma mecânica nova de longo alcance — a Rajada de Fragmentos
// Sombrios (3 pulsos em sequência, pra dificultar esquivar de todos).
const LIMIAR_FASE3_OBSCURON = 0.28;
const DANO_RAJADA_SOMBRIA_OBSCURON = 10; // por pulso (3 pulsos = até 30 se o jogador não sair da área)
const NUM_PULSOS_RAJADA_SOMBRIA_OBSCURON = 3;
const INTERVALO_PULSO_RAJADA_SOMBRIA_OBSCURON = 380;//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const COOLDOWN_RAJADA_SOMBRIA_OBSCURON = 5.5;
const FATOR_COOLDOWN_INVOCACAO_FURIA_OBSCURON = 0.4; // fase 3: lacaios ainda mais frequentes que a fase 2 (*0.6)
const FATOR_COOLDOWN_TELEPORTE_FURIA_OBSCURON = 0.6;
const FATOR_COOLDOWN_ERRANTES_FURIA_OBSCURON = 0.65;
// Cores originais (pra reverter) e cores da "Ruptura do Véu" — mutadas
// direto nos materiais (matOlhoObscuron/matOrbCajadoObscuron/
// matMantoObscuron são EXCLUSIVOS do Obscuron, únicas instâncias, nunca
// compartilhados com soldados/outros NPCs — confirmado por grep antes de
// editar — por isso, diferente do Dragão Ancião, aqui não precisa clonar
// por mesh, só guardar os valores originais pra restaurar depois).
const COR_OLHO_OBSCURON_NORMAL = 0xaa33ff, INTENSIDADE_OLHO_OBSCURON_NORMAL = 1.8;
const COR_OLHO_OBSCURON_FURIA = 0xff2244, INTENSIDADE_OLHO_OBSCURON_FURIA = 3.2;
const COR_ORBE_OBSCURON_NORMAL = 0x9b3fff, INTENSIDADE_ORBE_OBSCURON_NORMAL = 2.0;
const COR_ORBE_OBSCURON_FURIA = 0xff2244, INTENSIDADE_ORBE_OBSCURON_FURIA = 3.6;
const COR_MANTO_OBSCURON_NORMAL = 0x241a33;
const COR_MANTO_OBSCURON_FURIA = 0x120a1a; // manto escurece ainda mais, "engolido" pela ruptura
const FATOR_ESCALA_FURIA_OBSCURON = 1.08;
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function dispararFlashFeedbackPadrao(corRgba){
  const el = document.getElementById('flash-feedback-padrao');
  if(!el) return;
  el.style.background = `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, ${corRgba} 100%)`;
  el.classList.remove('ativo');
  void el.offsetWidth; // força reflow, mesmo truque do flash-combo
  el.classList.add('ativo');
}
// Acorde curto ascendente (3 notas, arpejo), 100% procedural — mesmo
// espírito das outras funções tocarSom* do jogo (osciladores + envelope
// de ganho, sem arquivo de áudio nenhum). Frequência-base varia por tipo
// só pra dar uma leve identidade sonora a cada evento, sem precisar de 3
// implementações separadas.
const FREQUENCIA_BASE_SOM_FEEDBACK = { nivel: 523.25, conquista: 659.25, craft: 392.0 };//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const _pontoProximoHitscan = new THREE.Vector3();
function distanciaLinhaAtePonto(linha, ponto){
  linha.closestPointToPoint(ponto, true, _pontoProximoHitscan);
  return _pontoProximoHitscan.distanceTo(ponto);
}
// =====================================================================
// ITEM 7 (parte 2/2) — COMBATE CONTRA OS DRAGÕES DA MONTANHA (v190).
// DECISÃO CONFIRMADA COM O USUÁRIO (checkpoint v190): antes desta sessão
// dragoesMontanha (ver criarDragao()) não tinha HP nem qualquer mecânica
// de combate — só perseguia e capturava o jogador (item 2, pós v186).
// Agora ganham HP de verdade; atirar neles com a Lança Anti-Dragão
// reduz o HP e, ao zerar, os afugenta (somem por um tempo e voltam com o
// HP cheio — a lista de dragões é FIXA desde o carregamento, nenhum é
// removido/criado em tempo de execução, ver NUM_DRAGOES).
//
// SISTEMA DEDICADO, não reaproveita o pipeline de malignos (atirar() logo
// abaixo, malignosAtivos/ent.ia.hp) — mesma decisão já tomada para o
// Manual Secreto na v189: um dragão não tem entrada em CATALOGO_GALERIA
// como 'maligno', não deve poder ser ferido por armas comuns (Antivírus,
// Firewall etc. são "eficazes contra" subtipos de maligno específicos,
// nada disso se aplica a um dragão) e a Lança não deve, por engano,
// acertar malignos. Por isso atirarArmaAntiDragao() é chamada ANTES de
// qualquer lógica de malignos em atirar(), com um `return` logo depois —
// nunca cai no bloco de malignos quando esta arma está equipada.
//
// `dragao.hp` é TRANSIENTE (não persiste em save, mesmo espírito de
// jogadorCapturadoPorDragao/manualSecretoAtivos) — lido sob demanda como
// `dragao.hp === undefined ? HP_MAX_DRAGAO : dragao.hp`, nunca inicializado
// dentro de criarDragao() de propósito: criarDragao() roda de forma
// síncrona no topo do módulo (`for(...) dragoesMontanha.push(criarDragao())`),
// ANTES da declaração de HP_MAX_DRAGAO mais abaixo no arquivo — referenciar
// a constante ali dispararia um ReferenceError de TDZ. Ler sob demanda
// (dentro de funções só chamadas depois, no loop do jogo) evita o problema
// por completo sem precisar reordenar nada already existente.
// =====================================================================
const HP_MAX_DRAGAO = 60;
const RAIO_ACERTO_DRAGAO = 6; // dragão é um alvo grande (escala 1.4), raio de hitscan maior que o dos malignos
const DURACAO_AFUGENTADO_DRAGAO = 60; // segundos até o dragão voltar a patrulhar com HP cheio
// apavorado (ver dispararFlechaIndio, 3º parâmetro dragaoAlvo, chamada em
// atualizarIndiosCacadores). Bem menor que a Lança Anti-Dragão do jogador
// (dano variável por upgrade, ver danoArmaAntiDragaoAtual) — o índio é
// coadjuvante nessa luta, não substitui o jogador: em ~20 flechas ele
// consegue afugentar um dragão sozinho, mas leva um tempo real pra isso.
const DANO_FLECHA_INDIO_DRAGAO = 3;
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const ALCANCE_SOCO = 3.2;              // era 2.6 — braço agora alcança mais longe
const DANO_SOCO = 1;                    // mesmo patamar da Faca (a arma mais fraca) — soco é útil, mas não substitui armas
const COOLDOWN_SOCO = 0.42;             // permite combo fluido sem virar spam
const ITEM_SOCO = { id:'soco_corporal', tipo:'arma', subtipo:'soco', nome:'Soco', icone:'👊', danoBase: DANO_SOCO, actionType:'atacar' };
// caíam todas no MESMO hitscan genérico de `atirar()` (alcance 80 — valor
// pensado pra armas de longo alcance como Antivírus/Firewall/Bomba, nunca
// pra corpo a corpo) — Espada e Facão eram literalmente idênticas em tudo
// além do ícone. Estas constantes por arma corrigem isso: alcance curto de
// verdade (a própria descrição do Facão já dizia "curto alcance", só não
// batia com o valor real usado) + cooldown diferenciado (faca rápida,
// espada equilibrada, facão lento e pesado). Dano de cada uma continua
// vindo do próprio catálogo (danoBase), não daqui.
const ALCANCE_FACA = 2.2,   COOLDOWN_FACA = 0.3;
const ALCANCE_ESPADA = 3.2, COOLDOWN_ESPADA = 0.5;
const ALCANCE_FACAO = 2.6,  COOLDOWN_FACAO = 0.75;
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const estadoAnimSoco = {
  ativo: false,
  fase: null,     // 'recuo' | 'avanco' | 'retorno'
  tempo: 0,
  lado: null,       // 'direito' | 'esquerdo'
  // [NOVO — Etapa 7.4.2/10] segundos restantes de "recovery"/animation
  // lock pós-soco: mesmo depois de estadoAnimSoco.ativo virar false (fim
  // da fase 'retorno'), a pose de braço golpeador+guarda oposta continua
  // travada em animarMembrosAvatar() até este valor chegar a 0. Setado
  // com obterRecoveryPosSocoAvatar() no fim da fase 'retorno'; decrementa
  // por delta a cada frame. Independente de ataqueCooldown (esse continua
  // controlando só quando um NOVO soco pode ser desferido).
  recoveryRestante: 0
};
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const ORDEM_PRIORIDADE_ANIMACAO_AVATAR = [
  'soco', 'recovery-soco', 'mineracao', 'afogando', 'nadando',
  'voando', 'pulo', 'conversando', 'andar-idle'
];
// [ALTERADO — pedido do usuário: "o soco parece ser muito curto"] avanço e
// retorno alongados (valores antigos: 0.09 e 0.18) para o braço ficar mais
// tempo visivelmente estendido; recuo (fase de "armar o golpe") mantido
// igual — não é a parte que o usuário descreveu como curta.
const DURACAO_RECUO_SOCO = 0.08;
const DURACAO_AVANCO_SOCO = 0.14;   // impacto acontece no fim desta fase — era 0.09
const DURACAO_RETORNO_SOCO = 0.22;//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function ehNpcAtacavelPorArma(ent){
  if(!ent.item || ent.item.tipo !== 'npc' || !ent.ia) return false;
  if(ent.obj.userData._npcFabrica) return !ent.ia._fabricaMorto;
  if(ent.obj.userData.tipo === 'indio') return !ent.ia._aldeiaMorto;
  return false;
}
// legado (array `indiosCacadores`, mundo aberto) e Fauna (array
// `animaisSelvagens`) não vivem em entidadesMundo — por isso não passam
// por ehNpcAtacavelPorArma acima (que assume esse array). Seguem o MESMO
// espírito (guard de "já derrubado, aguardando respawn"/"não é alvo") mas
// como funções próprias, no mesmo padrão que malignosAtivos/chefesAtivos/
// vermesAreiaAtivos/jacarés já usam: array próprio, varredura própria em
// cada um dos 5 pontos de dano (soco, hitscan genérico, área, flecha do
// Arco, projétil elemental).
function ehIndioCacadorAtacavelPorArma(indio){
  return !!(indio.ia && !indio.ia._indioCacadorMorto);
}
function ehFaunaAtacavelPorArma(animal){
  // [NOVO — Fase 18.4] Coelho hibernando (mesh invisível) não pode ser
  // alvo de arma — mesmo raciocínio já aplicado em encontrarPresaProximaLobo().
  return !!(animal.especie && animal.especie.alvoDeArma && animal.ia && !animal.ia._faunaMorta && !animal.hibernando);
}
// [NOVO — PLANO "SISTEMA DE LOBOS", Etapa 6/12 — Combate] Mesmo espírito
// das duas funções acima — lobosSelvagens também não vive em
// entidadesMundo, array próprio, varredura própria nos mesmos 5 pontos
// de dano (soco, hitscan genérico, área, flecha do Arco, projétil
// elemental).
function ehLoboAtacavelPorArma(lobo){
  return !!(lobo.ia && !lobo.ia._loboMorto);
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const materialFlechaArco = new THREE.MeshStandardMaterial({ color: 0x8a5a2a });
// [NOVO — Fase 2.6 / Arremesso] A Bomba de Denúncia é o primeiro item
// explicitamente marcado como `arremessavel`. Em vez de um hitscan instantâneo,
// ela agora viaja pelo mundo, sofre gravidade, colide com alvos e então usa o
// MESMO pipeline de explosão/dano de área já existente. O metadata permite que
// outros itens sejam habilitados futuramente sem criar outro sistema.
const bombasArremessadasAtivas = [];
const VELOCIDADE_ARREMESSO_BOMBA = 13;
const GRAVIDADE_ARREMESSO_BOMBA = 16;
const TEMPO_MAX_ARREMESSO_BOMBA = 3.5;
const RAIO_COLISAO_ARREMESSO_BOMBA = 0.65;
const DURACAO_COOLDOWN_ARREMESSO_BOMBA = 1.25;
const geometriaBombaArremessada = new THREE.SphereGeometry(0.28, 12, 10);
const materialBombaArremessada = new THREE.MeshStandardMaterial({ color: 0x252525, roughness: 0.7, metalness: 0.2 });
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
const DANO_IMEDIATO_BOLA_FOGO = 6;
const DURACAO_QUEIMADURA_FLOR = 4;
const DANO_POR_SEGUNDO_QUEIMADURA_FLOR = 4;
const DANO_IMEDIATO_BOLA_GELO = 3;   // menor que o fogo — o valor do gelo está no controle (congelamento), não no dano
const DURACAO_CONGELAMENTO_FLOR = 3;
// [SUPERADO v348] geometriaProjetilElemental/materialBolaFogo/materialBolaGelo
// (a "bola laranja"/"bola azul" lisa original) — mantidos declarados
// (não removidos, mudanças aditivas) mas sem uso: o visual do projétil
// agora é um pequeno GRUPO (núcleo + chama/cristais + luz), ver
// criarVisualProjetilFogo()/criarVisualProjetilGelo() logo abaixo.
const geometriaProjetilElemental = new THREE.SphereGeometry(0.22, 10, 8);
const materialBolaFogo = new THREE.MeshStandardMaterial({ color:0xff5a2e, emissive:0xff8a3d, emissiveIntensity:1.1, roughness:0.35 });
const materialBolaGelo = new THREE.MeshStandardMaterial({ color:0x9fe8ff, emissive:0x7fd4ff, emissiveIntensity:0.9, roughness:0.25 });
// [NOVO v348] FOGO/GELO COMO ELEMENTOS FÍSICOS — visual da "chama viva"/
// "cristal mágico" (pedido do usuário, itens 1 e 2): textura procedural
// de brilho radial (mesmo espírito de obterTexturaEstrela — canvas gerado
// na hora, sem asset externo) usada como Sprite com blending aditivo, mais
// um pequeno núcleo 3D que gira/flickera a cada frame.
function obterTexturaGlowRadial(corCentro, corBorda){
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const ctx = cv.getContext('2d');
  const grad = ctx.createRadialGradient(32,32,0, 32,32,32);
  grad.addColorStop(0, corCentro);
  grad.addColorStop(0.5, corBorda);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(cv);
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const CONQUISTA_PARA_RECOMPENSA_MOEDAS = {
  colecionador_bronze: 100,
  colecionador_ouro: 500,
};
const CONQUISTA_PARA_RECOMPENSA_DIAMANTES = {
  // (TAXA_DIAMANTE_PARA_ESTRELA) — antes eram diamantes, agora Estrelas.
  colecionador_prata: 10,
  colecionador_lendario: 100,
};
// "item cosmético" (marco de 25) — deixado como comentário em vez de
// código: a Galeria (CATALOGO_GALERIA) não tem hoje nenhum item
// reservado pra isso, e criar um item novo de roupa/skin mudaria a
// economia/visual sem pedido explícito do usuário pra ESSE item
// específico (mesmo cuidado documentado no pedido: "não alterar o
// equilíbrio econômico existente sem necessidade"). Quando o usuário
// quiser um cosmético específico pro marco de 25, basta: (1) cadastrar
// o item em CATALOGO_GALERIA com obtidoPorConquista:true (mesmo padrão
// de roupa_flagelo/roupa_veu/roupa_mecanismo, ver acima) e (2) adicionar
// `colecionador_ouro: 'id_do_item'` em CONQUISTA_PARA_SKIN_ROUPA.
// =====================================================================
// =====================================================================
// Único ponto que decide "o jogador encontrou o ser X" para as figurinhas
// novas (o Jacaré Fofoqueiro e o Sr. Rufino continuam com os ganchos
// próprios de v370.x e NÃO estão nesta tabela).
//
// Decisões de arquitetura:
// - 1 varredura a cada ALBUM_INTERVALO_DETECCAO_S (0,5s), nunca por frame;
//   distância² horizontal; listas pequenas (dezenas de itens no total).
// - Tabela declarativa ALBUM_FONTES_DETECCAO: pra cadastrar um ser novo
//   basta 1 objeto de PERSONAGENS_COLECIONAVEIS + 1 linha aqui.
// - Só o ATO de entrar no raio conta (borda), com cooldown por figurinha,
//   pra "Encontros: N" não subir 2x por segundo enquanto o jogador fica
//   parado perto do ser.
// - Cartão de descoberta adiado enquanto houver ser hostil por perto ou
//   outro cartão aberto (ele cobre a tela sem pausar o jogo). A figurinha
//   é registrada e o toast aparece na hora; só o cartão espera.
// - No máx. 1 descoberta nova por varredura (nunca dois cartões juntos).
// - Cada fonte roda em try/catch: um ser com estrutura inesperada nunca
//   derruba o loop principal nem as outras fontes.
const ALBUM_INTERVALO_DETECCAO_S = 0.5;
const ALBUM_COOLDOWN_REENCONTRO_S = 30;
const _albumVecTmp = new THREE.Vector3();
const _albumEstadoEncontro = {};//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const FORCA_CONTINUIDADE_CORREDOR_ECOLOGICO_MALIGNO = 0.12;
const RAIO_CONTINUIDADE_CORREDOR_ECOLOGICO_MALIGNO = 14;
// A memória do corredor continua útil quando o contexto muda pouco, mas perde
// força quando a alteração territorial é realmente relevante. Isso permite
// conservar trajetórias estáveis sem fazer a continuidade competir com uma
// nova pressão ecológica.
const FATOR_CONTINUIDADE_MUDANCA_LEVE_ECOLOGICA_MALIGNO = 1.0;
const FATOR_CONTINUIDADE_MUDANCA_FORTE_ECOLOGICA_MALIGNO = 0.35;
const LIMIAR_MUDANCA_FORTE_CONTINUIDADE_ECOLOGICA_MALIGNO = 0.38;
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
const FORCA_PRIORIDADE_CONTEXTUAL_DESTINO_ECOLOGICO_MALIGNO = 0.16;
// Uma prioridade territorial pontual não deve, sozinha, substituir um corredor
// ecológico que já demonstrou estabilidade. Cada chunk mantém uma memória EMA
// curta da prioridade observada durante as seleções, com limite global para
// impedir crescimento indefinido. A memória só atua na seleção do corredor.
// A memória da Fase 3.34 continua curta e territorial, mas agora também perde
// força quando um chunk deixa de ser observado. Isso impede que uma prioridade
// antiga reapareça com influência indevida depois de o território se estabilizar.
// O decaimento é aplicado somente à memória usada na seleção do corredor.
// Não altera combate, física, navegação nem a memória territorial original.
const MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = new Map();
const FATOR_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 0.28;
const FORCA_PRIORIDADE_PERSISTENTE_ECOLOGICA_MALIGNO = 0.65;
const LIMITE_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 700;
const MEIA_VIDA_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 28.0;
const EXPIRACAO_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 120.0;
const LN2_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = Math.LN2;
// Ruído territorial muito baixo não cria/renova memória persistente: abaixo
// deste limiar a contribuição contextual é considerada residual. Isso evita
// que pequenas oscilações de ocupação/pressão acumulem influência ao longo
// de consultas sucessivas. O limiar é deliberadamente baixo para preservar
// eventos e conflitos reais.
const LIMIAR_RUIDO_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 0.08;
// Registros que já ultrapassaram a janela de expiração não precisam permanecer
// ocupando o Map até que o mesmo chunk volte a ser consultado. A limpeza é
// limitada e amortizada: ocorre no início de algumas consultas, sem varrer o
// mapa em todos os frames e sem alterar o valor usado pela seleção.
const INTERVALO_LIMPEZA_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 12.0;
const MAX_LIMPEZA_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO = 32;
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
const DURACAO_CONVERGENCIA_CORREDOR_ECOLOGICO_MALIGNO = 2.4;
function iniciarConvergenciaCorredorEcologicoMaligno(ia){
  if(!ia || !ia.alvo || !Number.isFinite(ia.alvo.x) || !Number.isFinite(ia.alvo.z)){
    if(ia){
      ia._convergenciaAlvoEcologico=null;
      ia._convergenciaAlvoEcologicoTimer=0;
    }
    return;
  }
  ia._convergenciaAlvoEcologico={x:ia.alvo.x,z:ia.alvo.z};
  ia._convergenciaAlvoEcologicoTimer=DURACAO_CONVERGENCIA_CORREDOR_ECOLOGICO_MALIGNO;
}
function aplicarConvergenciaCorredorEcologicoMaligno(ia, alvo){
  if(!ia || !alvo) return alvo;
  const timer=Math.max(0,ia._convergenciaAlvoEcologicoTimer || 0);
  const anterior=ia._convergenciaAlvoEcologico;
  if(timer<=0 || !anterior) return alvo;
  const fator=Math.min(1,timer/DURACAO_CONVERGENCIA_CORREDOR_ECOLOGICO_MALIGNO);
  const influencia=0.32*fator;
  alvo.x=alvo.x*(1-influencia)+anterior.x*influencia;
  alvo.z=alvo.z*(1-influencia)+anterior.z*influencia;
  return alvo;
}
// Limita deslocamentos espaciais excessivos do ponto intermediário quando a
// seleção territorial muda. A direção continua respondendo ao novo corredor,
// mas a posição do alvo é aproximada gradualmente, evitando saltos artificiais.
const FORCA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO = 0.28;
const DISTANCIA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO = 10;
function aplicarAmortecimentoEspacialAlvoEcologicoMaligno(ia, alvo, pos){
  if(!ia || !alvo || !pos || !Number.isFinite(alvo.x) || !Number.isFinite(alvo.z)) return alvo;
  const anterior=ia._alvoAmortecidoEcologico;
  if(!anterior || !Number.isFinite(anterior.x) || !Number.isFinite(anterior.z)){
    ia._alvoAmortecidoEcologico={x:alvo.x,z:alvo.z};
    return alvo;
  }
  const deslocamento=Math.hypot(alvo.x-anterior.x,alvo.z-anterior.z);
  const fator=Math.min(FORCA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO,
    deslocamento/DISTANCIA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO*FORCA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO);
  alvo.x=anterior.x+(alvo.x-anterior.x)*fator;
  alvo.z=anterior.z+(alvo.z-anterior.z)*fator;
  ia._alvoAmortecidoEcologico={x:alvo.x,z:alvo.z};
  return alvo;
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const LIMITE_OCUPACAO_TERRITORIAL_MALIGNO = 4;
// Guarda apenas pressão recente por chunk, com decaimento e limite de tamanho.
// Não é estado pesado por maligno: a memória pertence ao território e expira.
const MEMORIA_OCUPACAO_TERRITORIAL_MALIGNO = new Map();
const INTERVALO_MEMORIA_OCUPACAO_MALIGNO = 2.0;
const DURACAO_MEMORIA_OCUPACAO_MALIGNO = 24.0;
const FORCA_MEMORIA_OCUPACAO_MALIGNO = 0.55;
// Eventos locais recentes (engajamento, dano e derrotas) deixam uma pressão
// curta no chunk. Ela influencia apenas a seleção ecológica de destino.
const PRESSAO_TERRITORIAL_DINAMICA_MALIGNO = new Map();
const DURACAO_PRESSAO_TERRITORIAL_DINAMICA_MALIGNO = 18.0;
const LIMITE_PRESSAO_TERRITORIAL_DINAMICA_MALIGNO = 5.0;
const DECAY_PRESSAO_TERRITORIAL_DINAMICA_MALIGNO = 0.62;
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
const PERFIL_MALIGNO_POR_BIOMA = Object.freeze({
  deserto:  { prob:0.34, subtipos:['verme','enxame','ransomware'] },
  floresta: { prob:0.30, subtipos:['sombra','aranha_dados','trojano'] },
  pantano:  { prob:0.32, subtipos:['zumbi','virus','enxame'] },
  montanha: { prob:0.28, subtipos:['golem_codigo','cavaleiro_sombrio','robo_defeituoso'] },
  tundra:   { prob:0.27, subtipos:['sussurrador','sombra','golem_codigo'] },
  praia:    { prob:0.18, subtipos:['verme','sombra','virus'] },
  planicie: { prob:0.22, subtipos:['trojano','zumbi','robo_defeituoso'] }
});
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
const MODIFICADORES_TERRITORIAIS_MALIGNO = Object.freeze({
  deserto:  { alerta:0.96, perseguicao:1.10, alertaMov:1.06, patrulha:1.20, lateral:1.00 },
  floresta: { alerta:1.14, perseguicao:0.94, alertaMov:0.88, patrulha:0.82, lateral:1.18 },
  pantano:  { alerta:1.08, perseguicao:0.82, alertaMov:0.76, patrulha:0.72, lateral:0.88 },
  montanha: { alerta:1.02, perseguicao:0.90, alertaMov:0.80, patrulha:0.78, lateral:0.92 },
  tundra:   { alerta:1.20, perseguicao:0.98, alertaMov:0.92, patrulha:0.90, lateral:1.04 },
  praia:    { alerta:1.00, perseguicao:1.04, alertaMov:1.00, patrulha:1.05, lateral:1.02 },
  planicie: { alerta:1.06, perseguicao:1.12, alertaMov:1.08, patrulha:1.12, lateral:1.00 },
  oceano:   { alerta:0.80, perseguicao:0.60, alertaMov:0.50, patrulha:0.50, lateral:0.70 }
});
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
const REGISTRO_STATUS_EFFECTS = new Map(); // alvo -> array de efeitos ativos nele
const DEFINICOES_STATUS_EFFECTS = {};      // tipo (string) -> { aoAplicar, aoAtualizar, aoRemover }
function registrarTipoStatusEffect(tipo, definicao){
  DEFINICOES_STATUS_EFFECTS[tipo] = definicao;
}
function aplicarEfeito(alvo, tipo, params){
  if(!params) params = {};
  const def = DEFINICOES_STATUS_EFFECTS[tipo];
  if(!def){ console.warn('[StatusEffects] tipo desconhecido: ' + tipo); return null; }
  let lista = REGISTRO_STATUS_EFFECTS.get(alvo);
  if(!lista){ lista = []; REGISTRO_STATUS_EFFECTS.set(alvo, lista); }
  let efeito = lista.find(e => e.tipo === tipo);
  if(efeito){
    // Já ativo: reinicia a duração e atualiza os parâmetros, sem duplicar
    // uma segunda instância do mesmo efeito (ex.: acertar o mesmo alvo com
    // fogo duas vezes seguidas só renova os 4s de queimadura, não soma dano
    // de duas queimaduras simultâneas).
    efeito.duracaoRestante = params.duracao != null ? params.duracao : efeito.duracaoTotal;
    efeito.duracaoTotal = efeito.duracaoRestante;
    Object.assign(efeito.params, params);
  } else {
    efeito = { tipo: tipo, duracaoRestante: params.duracao || 0, duracaoTotal: params.duracao || 0, params: params };
    lista.push(efeito);
    if(def.aoAplicar) def.aoAplicar(alvo, efeito);
  }
  return efeito;
}
function removerEfeito(alvo, tipo){
  const lista = REGISTRO_STATUS_EFFECTS.get(alvo);
  if(!lista) return;
  const idx = lista.findIndex(e => e.tipo === tipo);
  if(idx === -1) return;
  const efeito = lista.splice(idx, 1)[0];
  const def = DEFINICOES_STATUS_EFFECTS[tipo];
  if(def && def.aoRemover) def.aoRemover(alvo, efeito);
  if(lista.length === 0) REGISTRO_STATUS_EFFECTS.delete(alvo);
}
function temEfeito(alvo, tipo){
  const lista = REGISTRO_STATUS_EFFECTS.get(alvo);
  return !!(lista && lista.find(e => e.tipo === tipo));
}
// Chamado 1x por frame no loop principal (ver "atualizarStatusEffects(delta)"
// logo após a chamada de atualizarMalignos(delta), mais abaixo no arquivo).
function atualizarStatusEffects(delta){
  for(const [alvo, lista] of REGISTRO_STATUS_EFFECTS){
    for(let i = lista.length - 1; i >= 0; i--){
      const efeito = lista[i];
      const def = DEFINICOES_STATUS_EFFECTS[efeito.tipo];
      if(def && def.aoAtualizar) def.aoAtualizar(alvo, efeito, delta);
      efeito.duracaoRestante -= delta;
      if(efeito.duracaoRestante <= 0){
        lista.splice(i, 1);
        if(def && def.aoRemover) def.aoRemover(alvo, efeito);
      }
    }
    if(lista.length === 0) REGISTRO_STATUS_EFFECTS.delete(alvo);
  }
}
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function criarModeloErranteBlob(){
  const grupo = new THREE.Group();
  const matGeleia = new THREE.MeshStandardMaterial({ color: 0x6a4a8a, roughness: 0.5, transparent: true, opacity: 0.88, emissive: 0x2a1a4a, emissiveIntensity: 0.4 });
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), matGeleia);
  corpo.position.y = 0.5;
  corpo.scale.set(1.15, 0.72, 1.15); // achatado, "escorrendo" pro chão
  grupo.add(corpo);
  const olhoBase = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  olhoBase.position.set(0, 0.68, 0.42);
  grupo.add(olhoBase);
  const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff3333, emissiveIntensity: 1.8 }));
  pupila.position.set(0, 0.68, 0.52);
  grupo.add(pupila);
  grupo.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return grupo;
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
const DANO_MACHADO_ERRANTE = 35; // dentro da faixa 25-50 pedida pelo usuário
const RAIO_MACHADO_ERRANTE = 2.8; // alcance do golpe corpo a corpo
const RECOMPENSA_MOEDA_ERRANTE_MIN = 5;
const RECOMPENSA_MOEDA_ERRANTE_MAX = 10; // faixa "5-10 moedas" pedida pro zumbi básico
const DURACAO_TOCHA = 30; // segundos, valor pedido explicitamente pelo usuário
const RAIO_TOCHA = 8; // raio de repulsão em torno do jogador enquanto acesa
// NOVO (Etapa 3 — Zonas Seguras): raio de bloqueio ao redor do CENTRO de
// qualquer casa/oca (mesmo valor pra todas — casas variam de tamanho,
// mas um raio único simplifica esta etapa; refinar por subtipo fica pra
// depois se algum caso real de "Errante atravessando parede" aparecer).
const RAIO_ZONA_SEGURA_CASA = 5;
const REGEN_HP_DENTRO_CASA = 3; // HP por tick, ver atualizarRegeneracaoDentroDeCasa
const INTERVALO_REGEN_DENTRO_CASA = 2; // segundos entre ticks
// NOVO (Etapa 4 — IA de NPC): dano por golpe nos NPCs de aldeia expostos
// (maior que o dano contínuo no jogador — NPCs não revidam, não têm
// tocha/machado/casa própria pra fugir, então precisam morrer num tempo
// razoável pro sistema ser sentido pelo jogador, sem serem "esponjas de
// vida" que nunca morrem de verdade).
const DANO_ERRANTE_NPC = 8;
const RECOMPENSA_XP_MORTE_NPC = 15;
// NOVO (v199, "NPCs devem construir por aí"): teto de pequenas construções
// decorativas que os NPCs de uma mesma aldeia podem erguer com o tempo
// (ver estadoSocial 'construindo' em atualizarNPCs) — evita crescimento
// sem controle e mantém o custo de desempenho previsível por aldeia.
const MAX_CONSTRUCOES_NPC_ALDEIA = 6;
// NOVO (v201, "Expansão Habitacional"): teto de ocas NOVAS e HABITÁVEIS
// (não decorativas) que os NPCs de uma mesma aldeia podem erguer, somando
// TODOS os gatilhos juntos (população/casal/periódico aleatório) — pedido
// explícito do usuário: 3. Evita que uma aldeia antiga acabe com dezenas
// de ocas extras depois de muitas sessões.
const MAX_NOVAS_OCAS_ALDEIA = 3;
// NOVO (Etapa 8.6, "Praça / limite de aglomeração"): teto de índios que
// podem estar simultaneamente "na praça" (perto da fogueira/ponto central
// de UMA aldeia, ver grupo.naPraca e o bloco de Perambular). Pedido
// explícito do usuário: 5. Quem chega e encontra a praça cheia
// simplesmente perambula normalmente (ao redor da própria origem) em vez
// de competir por espaço — nunca força entrada além do teto.
const MAX_NPCS_PRACA_ALDEIA = 5;
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
const NPCS_POR_OCA_ESTIMADA = 4;
// =====================================================================
// ETAPA 8.1 — "VILA VIVA": DISTÂNCIA MÍNIMA ENTRE CASAS
// =====================================================================
// Pedido do usuário: "as casas construídas nas imediações da Vila
// Indígena devem respeitar distância mínima de 10 metros entre uma casa e
// outra... a regra deve impedir que duas casas sejam construídas
// sobrepostas ou excessivamente próximas." Antes desta etapa, uma oca NOVA
// (construída por NPC — ver estadoSocial 'indo_construir'/'construindo')
// só tinha colisão FÍSICA (RAIO_COLISAO_OCA_NPC_NOVA, ~2.2 unidades — o
// bastante pra impedir sobreposição visual literal, mas bem menos que os
// 10m pedidos), sem nenhuma checagem de distância às ocas VIZINHAS na hora
// de escolher onde construir. 1 unidade do mundo ≈ 1 metro (mesma base já
// usada pelo resto do jogo — ver ALTURA_TOPO_CABECA_AVATAR ≈ 2.10 pra um
// avatar de ~2.1m).
const DIST_MINIMA_ENTRE_OCAS = 10; // metros
const TENTATIVAS_POSICAO_OCA = 8;//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
const IDADE_ADOLESCENTE_SEGUNDOS = 240;  // ~4 min de jogo desde o nascimento
const IDADE_ADULTO_SEGUNDOS = 600;       // ~10 min de jogo desde o nascimento
const IDADE_IDOSO_SEGUNDOS = 2400;       // ~40 min de jogo desde o nascimento
// Qual variante de criarModeloIndio (e portanto qual PALETAS_INDIO)
// cada fase de vida usa. 'idoso' é sempre 'anciao' (reaproveita 100% o
// visual/guarda-chuva já existente pro ancião da vila fixa — ver
// PALETAS_INDIO/criarModeloIndio, comGuardaChuva). 'crianca' é sempre
// 'crianca'. 'adolescente' e 'adulto' usam a profissão sorteada no
// nascimento (ia.profissaoFutura, ver criarNpcAborigene) — assim o
// mesmo índio não "troca de profissão" ao virar adulto, só cresce.
function variantePorFaseVida(faseVida, profissaoFutura){
  if(faseVida === 'crianca') return 'crianca';
  if(faseVida === 'idoso') return 'anciao';
  return profissaoFutura || 'cacador'; // 'adolescente'/'adulto' — fallback defensivo
}
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
const NOMEADO_MORRE_SEM_HERDEIRO = false;
// Herdeiro assume como ADULTO NOVO (idade = IDADE_ADULTO_SEGUNDOS) — decisão assumida, ajustável.
// Título por cargo/gênero — o nome exibido do herdeiro mantém o cargo visível (id nunca muda).
const TITULO_CARGO_NOMEADO = {
  professor_marcos:   { m: 'Professor',  f: 'Professora' },
  ferreiro_joao:      { m: 'Ferreiro',   f: 'Ferreira' },
  vigia_pedro:        { m: 'Vigia',      f: 'Vigia' },
  bibliotecaria_ana:  { m: 'Bibliotecário', f: 'Bibliotecária' },
  curandeira_maria:   { m: 'Curandeiro', f: 'Curandeira' },
  prefeita_lucia:     { m: 'Prefeito',   f: 'Prefeita' },
  astronoma_helena:   { m: 'Astrônomo',  f: 'Astrônoma' }
};
function nomeExibidoDeHerdeiro(idNomeado, nomeSimples, genero) {
  const t = TITULO_CARGO_NOMEADO[idNomeado];
  const tit = t ? (t[genero === 'f' ? 'f' : 'm']) : '';
  return tit ? (tit + ' ' + nomeSimples) : nomeSimples;
}
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function obterElementoMenuContextual(){
  let el = document.getElementById('menu-contextual-mundo');
  if(!el){
    el = document.createElement('div');
    el.id = 'menu-contextual-mundo';
    el.setAttribute('role', 'menu');
    el.setAttribute('aria-label', 'Menu de contexto do mundo');
    el.style.cssText = 'position:fixed; z-index:80; display:none; min-width:200px; max-width:270px; background:var(--cor-fundo-hud,#1c222b); color:var(--cor-texto-hud,#fff); border:var(--borda-chunky,2px) solid var(--cor-borda,#333); border-radius:14px; padding:6px; box-shadow:0 10px 30px rgba(0,0,0,0.45); backdrop-filter:blur(6px); font-size:13px; font-family:inherit;';
    document.body.appendChild(el);
  }
  return el;
}
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
const ICONES_MATERIAL_MINERACAO = {
  'Areia': '🏖️', 'Lama': '🟤', 'Terra': '🟫', 'Terra Gelada': '🧊', 'Pedra': '🪨'
};
function idRecursoMineracao(nomeMaterial){
  // lá): 'Pedra' minerada do terreno precisa cair no MESMO id 'pedra' que
  // CATALOGO_RECEITAS usa como ingrediente, senão a pedra escavada também
  // nunca contava na Fabricação (só a decorativa do mundo aberto tinha
  // esse bug corrigido). Areia/Lama/Terra/Terra Gelada continuam com o
  // prefixo 'recurso_' de sempre — nenhuma receita usa esses materiais
  // hoje, então não há necessidade (nem precedente) de mudar o padrão
  // delas.
  if(nomeMaterial === 'Pedra') return 'pedra';
  return 'recurso_' + nomeMaterial.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'_');
}
// NOVO (v317) — pedido do usuário: "senti falta da animação das pedras
// voando para todos os lados a medida que o avatar escava". MESMO padrão
// já usado por emitirLascasMadeira/particulasCortePomar (corte de árvore
// do Pomar) — cubos pequenos com física simples (gravidade + rotação),
// removidos sozinhos depois de ~0.7s. Nenhum sistema novo: só a versão
// "pedra/terra" do mesmo efeito, disparada a cada golpe de escavação
// (não só ao completar — dá a sensação de impacto imediato, igual ao som
// tocarSomEscavando que já toca por golpe).
// AUMENTADO (v318 — pedido do usuário: "lançar mais partículas de pedra no
// ar à medida que cava"): 8→16 pedrinhas por golpe, leque de tamanhos
// (algumas maiores, mais visíveis) e velocidade/altura um pouco maiores pra
// reforçar a sensação de impacto. Mesma física/mesmo padrão de sempre, só
// os parâmetros estéticos mudaram — nenhum sistema novo.
// AUMENTADO (v319 — pedido do usuário: "3x a quantidade atual, tamanho
// variando 2 a 3x o tamanho atual"): 16→48 pedrinhas por golpe. O tamanho
// base da v318 (0.07–0.15) agora é multiplicado por um fator aleatório
// entre 2 e 3 (TAMANHO_MIN_FATOR/TAMANHO_MAX_FATOR), resultando numa faixa
// final de ~0.14 a ~0.45 — 2x a 3x maior que antes, exatamente como pedido.
// Nenhuma mudança na física (gravidade/vida/dispose) nem no espírito do
// efeito, só nos parâmetros estéticos.
// AUMENTADO (v320 — pedido do usuário: "quero que ela seja lançadas mais
// alta"): velocidade vertical inicial subiu (era 3+rand*3, agora
// 5+rand*4) pra jogar as pedrinhas visivelmente mais alto no ar. A vida da
// partícula subiu de 0.7s para 0.9s pra dar tempo dela subir E cair de
// volta antes de desaparecer (com a velocidade antiga, 0.7s já dava tempo
// de sobra pro arco completo; com o pico mais alto agora, precisava de um
// pouco mais de tempo pra não sumir no ar ainda subindo/no topo do arco).
// Quantidade e tamanho (v319) não mudaram.
const TAMANHO_MIN_FATOR_DETRITO = 2;
const TAMANHO_MAX_FATOR_DETRITO = 3;
const particulasEscavacao = [];
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
const MATERIAIS_MINERACAO_POR_BIOMA = {
  oceano:   null, // água: não dá pra cavar (mesmo em Minecraft, mineração normal não afeta água)
  // AUMENTADO (v318 — pedido do usuário: "dificultar um pouco mais ao
  // cavar"): todo tempoBase subiu ~40% (mesma proporção entre biomas
  // mantida, areia continua a mais rápida e pedra a mais lenta). Reflete
  // direto na duração da barra de progresso (tempoTotal = tempoBase, ver
  // iniciarMineracaoSegurada/completarCicloMineracaoSegurada).
  // NOVO (v320) — pedido do usuário: "o avata precise da mais de uma
  // pancada no solo com a picareta para quebrar o solo, [...] precisa ser
  // o mais natural possível, do jeito que está o avatar dá apenas uma
  // picaretada e já abre um buracão". Causa raiz: tempoTotal (duração da
  // barra) sempre existiu, mas o balanço do braço (velocidadeGolpe, ver
  // loop de animação) completava só ~1 ciclo de balanço inteiro durante
  // TODO o tempoTotal, não importa o material — ou seja, visualmente
  // parecia 1 picaretada só, mesmo a barra levando mais de 1s pra
  // preencher. Adicionado o campo `golpes` (nº de balanços completos do
  // braço até o solo quebrar, maior em materiais mais resistentes, mesma
  // ordem de dificuldade já existente): a duração total (tempoTotal) NÃO
  // mudou nesta sessão, só foi dividida em `golpes` balanços visíveis e
  // distintos em vez de 1 só — ver velocidadeGolpe no loop de animação e a
  // detecção de golpe intermediário em atualizarMineracaoSegurada.
  praia:    { nome:'Areia',    tempoBase:0.65, cor:0xd9b06a, golpes:2 },
  deserto:  { nome:'Areia',    tempoBase:0.65, cor:0xd9b06a, golpes:2 },
  pantano:  { nome:'Lama',     tempoBase:0.8,  cor:0x4b3b2a, golpes:2 },
  planicie: { nome:'Terra',    tempoBase:1.05, cor:0x6b4423, golpes:3 },
  floresta: { nome:'Terra',    tempoBase:1.05, cor:0x6b4423, golpes:3 },
  tundra:   { nome:'Terra Gelada', tempoBase:1.4,  cor:0xcfd8dc, golpes:3 },
  montanha: { nome:'Pedra',    tempoBase:2.2,  cor:0x8a8f97, golpes:4 }
};
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
const INTERVALO_SOM_MINERACAO = 0.18;
function obterElementoBarraMineracao(){
  return document.getElementById('barra-mineracao-container');
}
function mostrarBarraMineracao(){
  const el = obterElementoBarraMineracao();
  if(el) el.style.display = 'block';
}
function esconderBarraMineracao(){
  const el = obterElementoBarraMineracao();
  if(el) el.style.display = 'none';
  const preenchimento = document.getElementById('barra-mineracao-preenchimento');
  if(preenchimento) preenchimento.style.width = '0%';
}
function atualizarPreenchimentoBarraMineracao(fracao){
  const preenchimento = document.getElementById('barra-mineracao-preenchimento');
  if(preenchimento) preenchimento.style.width = `${Math.min(100, Math.max(0, fracao*100))}%`;
}
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
const SEGREDOS_MECANICOS_MUNDO = [
  { id:'segredo_mec_1', x: 58,  z: 18,  titulo:'Mecanismo da Floresta',
    lore:'Um entalhe antigo em pedra marca caminhos que os primeiros exploradores usavam para não se perder.', moedas:30 },
  { id:'segredo_mec_2', x: -58, z: 18,  titulo:'Mecanismo do Deserto',
    lore:'Engrenagens enferrujadas presas entre rochas parecem ter movido um antigo sistema de irrigação.', moedas:30 },
  { id:'segredo_mec_3', x: 18,  z: 58,  titulo:'Mecanismo da Montanha',
    lore:'Uma alavanca de metal, quase escondida pelo musgo, ainda gira com um estalo satisfatório.', moedas:30 },
  { id:'segredo_mec_4', x: 18,  z: -58, titulo:'Mecanismo do Litoral',
    lore:'Uma bússola de bronze cravada na rocha aponta sempre para o mesmo lugar, não importa a maré.', moedas:30 },
  { id:'segredo_mec_5', x: -18, z: 58,  titulo:'Mecanismo da Vila Antiga',
    lore:'Um tambor de pedra soa oco quando tocado — talvez guarde algo em seu interior.', moedas:30 },
  { id:'segredo_mec_6', x: -18, z: -58, titulo:'Mecanismo das Ruínas',
    lore:'Um sistema de roldanas preso entre pedras ainda funciona, resquício de uma construção esquecida.', moedas:30 },
  { id:'segredo_mec_7', x: 58,  z: -18, titulo:'Mecanismo do Penhasco',
    lore:'Um relógio de sol de pedra marca sombras que já não fazem sentido — o tempo aqui parece ter parado.', moedas:30 },
  { id:'segredo_mec_8', x: -58, z: -18, titulo:'Mecanismo Esquecido',
    lore:'Uma fechadura sem porta, cravada numa rocha isolada, gira sozinha quando alguém se aproxima.', moedas:30 }
];
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
const geoSegredoMecanico = new THREE.OctahedronGeometry(0.4, 0);
const matSegredoMecanico = new THREE.MeshStandardMaterial({ color: 0x8a5cff, emissive: 0x8a5cff, emissiveIntensity: 1.3, roughness: 0.4, metalness: 0.3 });
// Segredos ainda não descobertos e com marcador ativo no mundo, por id.
// Como são só 8 no total (fixos, não procedurais), um THREE.Mesh
// individual por segredo é simples e barato — sem necessidade do
// InstancedMesh/free-list usado pelos tesouros (aquele existe porque o
// número de tesouros ativos cresce sem limite conforme o mapa é
// explorado; aqui o teto é sempre 8).
const segredosMecanicosAtivos = new Map();
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
const elBotaoModoEditar = document.getElementById('botao-modo-editar');
const elBannerModoEditar = document.getElementById('banner-modo-editar');
// Reorganização de botões: no modo de VISUALIZAÇÃO (padrão), o HUD mostra
// só o essencial para jogar — navegação (VR, câmera, mapa, missões,
// pular/interagir) e o que está equipado (arma, ferramenta, atacar,
// cavar). Botões de PERSONALIZAÇÃO (Editor de Avatar; Desfazer/Refazer;
// e, dentro de uma casa, Mobiliar) só aparecem depois que o jogador liga
// o Modo Editar — selecionar e arrastar objetos já dependiam de
// modoEditarAtivo (ver clique no canvas e acionarMultitool/atirar), então
// isso só torna essa regra visível também nos botões, e não só no
// comportamento.
// onde se compra/coloca itens) SAIU desta lista — agora fica acessível
// também no Modo Jogador normal, não só dentro do Modo Editar. Continua
// morando na gaveta "➕ Mais" do dock direito (ver
// grupo "na-gaveta" perto de botao-galeria no HTML), só a
// dependência de modoEditarAtivo que foi removida.
const elementosSomenteEdicao = [
  document.getElementById('botao-editor-avatar'),
  document.getElementById('botao-desfazer-refazer'),
  document.getElementById('botao-mobiliar-casa')
];
// [NOVO] Controles de Modo Jogador que devem ficar ESCONDIDOS enquanto o
// Modo Editar estiver ativo, por não fazerem parte da interação de edição
// (combate/cavar bloqueados no editor, hotbar de itens equipáveis, mira de
// combate, navegação de câmera/VR/mapa/missões). Comportamento espelhado
// ao de elementosSomenteEdicao: visível só em Modo Jogador.
const elementosSomenteJogador = [
  document.getElementById('controle-toque'),
  document.getElementById('botao-vr'),
  document.getElementById('botao-perspectiva'),
  document.getElementById('botao-mapa'),
  document.getElementById('botao-missoes'),
  document.getElementById('botao-fabricacao'),
  document.getElementById('botao-montar'),
  document.getElementById('botao-viagem-rapida'),
  document.getElementById('botao-missoes-diarias'),
  document.getElementById('botao-perfil-toggle'), // NOVO
  document.getElementById('hotbar'),
  document.getElementById('mira'),
  document.getElementById('botao-picareta-voxel'), // NOVO (Fase 8)
  document.getElementById('botao-minerar-voxel'),  // NOVO (Fase 8)
  document.getElementById('botao-colocar-voxel')   // NOVO (Fase 8)
];
// [NOVO — Fase 8] Referências dos 3 botões novos, usadas por
// alternarPicaretaVoxel/aplicarVisibilidadeFerramentaVoxel.
const elBotaoPicaretaVoxel = document.getElementById('botao-picareta-voxel');
const elBotaoMinerarVoxel = document.getElementById('botao-minerar-voxel');
const elBotaoColocarVoxel = document.getElementById('botao-colocar-voxel');
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
const dispositivoToque = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const botaoInteragirToque = document.getElementById('botao-interagir-toque');
// NOVO (Etapa 1.3 — botão contextual): referências diretas aos spans
// internos, lidas uma única vez aqui (mesmo padrão de botaoPularToque
// .icone-pulo/.texto-pulo em atualizarAparenciaBotaoPulo), pra não
// precisar de querySelector a cada frame dentro de
// atualizarPromptInteracaoGeral().
const iconeInteragirToqueEl = botaoInteragirToque.querySelector('.icone-interagir-toque');
const rotuloInteragirToqueEl = botaoInteragirToque.querySelector('.rotulo-interagir-toque');
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
const prefixoInteracaoEl = document.getElementById('prefixo-interacao');
// [ALTERADO — Fase 3 "Gamepad", sub-etapa 3c, 4-9-26] Era uma decisão ÚNICA
// no boot (dispositivoToque ? ícone de mão : "Pressione E"), sem contemplar
// gamepad. Agora é dinâmico: o prefixo troca em tempo real conforme o
// ÚLTIMO tipo de input REALMENTE usado pelo jogador (teclado/toque/
// gamepad) — mesmo componente de HUD compartilhado (#prompt-interacao) que
// já existia, nenhum painel novo. Valor inicial preserva o mesmo critério
// de antes (dispositivoToque ? 'toque' : 'teclado'); a partir daí, os 3
// listeners logo abaixo (mais a checagem dentro de atualizarGamepad(), ver
// Fase 3) mantêm o tipo atualizado sempre que o jogador troca de input no
// meio do jogo (ex.: usar teclado e depois plugar um gamepad).
const ICONES_PREFIXO_INTERACAO_POR_INPUT = {
  toque: '🖐️',
  teclado: 'Pressione <b>E</b>',
  gamepad: '🎮 <b>Y</b>' // Y/Triangle = tentarInteragir() (ver despacharBotaoGamepadPressionado, Fase 3)
};
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
const MobileInputController = window.MobileInputController || (()=>{
  const estado = { moveX:0, moveY:0, jumpPressed:false, actionPressed:false,
    dodgePressed:false, interactPressed:false, sprintHeld:false, crouchHeld:false };
  function clamp(v){ return Math.max(-1, Math.min(1, Number(v)||0)); }
  return Object.freeze({
    get move(){ return { x:estado.moveX, y:estado.moveY }; },
    setMove(x,y){ estado.moveX=clamp(x); estado.moveY=clamp(y); },
    resetMove(){ estado.moveX=0; estado.moveY=0; },
    press(action){ if(Object.prototype.hasOwnProperty.call(estado, action+'Pressed')) estado[action+'Pressed']=true; },
    consume(action){ const k=action+'Pressed'; if(!Object.prototype.hasOwnProperty.call(estado,k)) return false; const v=estado[k]; estado[k]=false; return v; },
    setHeld(action,valor){ const k=action+'Held'; if(Object.prototype.hasOwnProperty.call(estado,k)) estado[k]=!!valor; },
    held(action){ const k=action+'Held'; return Object.prototype.hasOwnProperty.call(estado,k) ? estado[k] : false; }
  });
})();
const joystickBase = document.getElementById('joystick-base');
const joystickManche = document.getElementById('joystick-manche');
const RAIO_JOYSTICK = 42;
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
const indicadorCavernaEl = document.getElementById('indicador-caverna');
const indicadorExocraftEl = document.getElementById('indicador-exocraft');
const indicadorMontariaEl = document.getElementById('indicador-montaria'); // NOVO (Etapa 3 — Locomoção, v164)
const indicadorInvasaoEl = document.getElementById('indicador-invasao'); // NOVO (Etapa 4 — Retenção Diária, v165)
const indicadorEscudoEl = document.getElementById('indicador-escudo'); // NOVO (Etapa 5 — Fabricação, v166)
const indicadorBuffAtaqueEl = document.getElementById('indicador-buff-ataque'); // NOVO (Etapa 6 — Receitas do Verme da Areia, v239)
// NOVO (Etapa 6 — Combate contra o Verme, v239): refs da barra de HP
// dedicada de chefe do Verme Gigante — mesmo padrão dos const acima.
const painelBarraHpChefeVerme = document.getElementById('barra-hp-chefe-verme');
const barraHpChefeVermePreenchidaEl = document.getElementById('barra-hp-chefe-verme-preenchida');
const valorHpChefeVermeTextoEl = document.getElementById('valor-hp-chefe-verme-texto');
const nomeChefeVermeEl = document.getElementById('nome-chefe-verme');
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
const TIPOS_DEMOLIVEIS_MARRETA = ['construcao', 'cenario', 'companion', 'pet'];
function reembolsoMarreta(item){
  return Math.floor((item.preco || 0) * 0.5);
}
// =====================================================================
// MODAL DE CONFIRMAÇÃO CUSTOMIZADO (Marreta) — substitui o confirm()
// nativo do navegador usado até a v213 (pendência registrada desde o
// CHECKPOINT-v210, escolhida como prioridade por Rogério no
// CHECKPOINT-v213). Painel criado dinamicamente via JS, mesmo padrão já
// usado por painel-acessibilidade e outros painéis do jogo (innerHTML +
// estilo inline) — nenhuma linha de HTML/CSS estático foi tocada, então
// não muda a contagem de tags nem as chaves do <style> já validadas nas
// sessões anteriores. Genérica o bastante pra ser reaproveitada por
// qualquer outra confirmação futura, mas usada só pela Marreta por
// enquanto (escopo confirmado por Rogério — o confirm() nativo da
// remoção no Modo Editar, linha ~30920, não foi tocado, fora de escopo).
function mostrarModalConfirmacao(mensagem, textoConfirmar, callbackConfirmar){
  let modal = document.getElementById('modal-confirmacao-custom');
  if(!modal){
    modal = document.createElement('div');
    modal.id = 'modal-confirmacao-custom';
    modal.style.cssText = 'position:fixed; inset:0; z-index:70; display:flex; align-items:center; justify-content:center; background:rgba(10,14,20,0.6); backdrop-filter:blur(3px); overscroll-behavior:contain; touch-action:pan-y;';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:var(--cor-fundo-hud,#1c222b); color:var(--cor-texto-hud,#1a2733); border-radius:16px; padding:20px; max-width:340px; width:88vw; box-shadow:0 8px 30px rgba(0,0,0,0.45); border:var(--borda-chunky,2px) solid var(--cor-borda,#333); text-align:center;">
      <div style="font-size:14px; line-height:1.4; margin-bottom:16px;">${mensagem}</div>
      <div style="display:flex; gap:8px;">
        <button id="btn-modal-confirmacao-cancelar" style="flex:1; padding:10px; border-radius:8px; border:none; font-weight:700; font-size:13px; cursor:pointer; background:#444; color:#fff;">Cancelar</button>
        <button id="btn-modal-confirmacao-confirmar" style="flex:1; padding:10px; border-radius:8px; border:none; font-weight:700; font-size:13px; cursor:pointer; background:#c0392b; color:#fff;">${textoConfirmar}</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
  const fechar = () => { modal.style.display = 'none'; };
  document.getElementById('btn-modal-confirmacao-cancelar').addEventListener('click', fechar);
  document.getElementById('btn-modal-confirmacao-confirmar').addEventListener('click', () => {
    fechar();
    callbackConfirmar();
  });
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function resolverIK2Ossos(alvoLocal, poloLocal, L1, L2){
  let d = alvoLocal.length();
  const alcanceMax = L1 + L2 - 0.001; // -0.001: evita d exatamente igual à soma (singularidade, braço "trava" totalmente reto)
  d = THREE.MathUtils.clamp(d, 0.02, alcanceMax); // 0.02: evita alvo em cima do próprio ombro (direção indefinida)
  const dirAlvo = alvoLocal.clone().normalize();
  // Ângulo interno do cotovelo (lei dos cossenos): 0 = totalmente dobrado, PI = totalmente esticado.
  const cosCotovelo = THREE.MathUtils.clamp((L1*L1 + L2*L2 - d*d) / (2*L1*L2), -1, 1);
  const dobraCotovelo = Math.PI - Math.acos(cosCotovelo); // 0 = braço reto, cresce dobrando
  // Ângulo no ombro entre "ombro→alvo" e "ombro→cotovelo".
  const cosOmbro = THREE.MathUtils.clamp((L1*L1 + d*d - L2*L2) / (2*L1*d), -1, 1);
  const anguloOmbro = Math.acos(cosOmbro);
  // Eixo de dobra (perpendicular ao plano alvo/polo) — decide pra que
  // lado o cotovelo se projeta; `poloLocal` é um ponto de referência
  // (ver aplicarIKBracosVR) representando "pra onde o cotovelo tende a
  // apontar" nesta pose (baixo + um pouco pra fora/frente do corpo).
  const dirPolo = poloLocal.clone().normalize();
  let eixo = new THREE.Vector3().crossVectors(dirAlvo, dirPolo);
  if(eixo.lengthSq() < 1e-8){
    // alvo e polo quase colineares (raro) — eixo de fallback lateral, só
    // pra nunca produzir uma rotação indefinida (NaN).
    eixo = new THREE.Vector3(1,0,0).cross(dirAlvo);
    if(eixo.lengthSq() < 1e-8) eixo = new THREE.Vector3(0,0,1).cross(dirAlvo);
  }
  eixo.normalize();
  // dirCotovelo = dirAlvo rotacionado por +anguloOmbro em torno de `eixo` (Rodrigues).
  const dirCotovelo = dirAlvo.clone().applyAxisAngle(eixo, anguloOmbro);
  // Monta a orientação do ombro a partir de 2 eixos explícitos (em vez de
  // um "shortest-arc" simples): eixo -Y local precisa apontar pra
  // `dirCotovelo` (direção real ombro→cotovelo) E o eixo +X local precisa
  // coincidir com `eixo` (o mesmo plano de dobra), senão o cotovelo
  // (que só gira em X LOCAL, herdado do ombro) dobraria pro lado errado.
  const novoY = dirCotovelo.clone().negate();
  const novoX = eixo.clone().sub(novoY.clone().multiplyScalar(eixo.dot(novoY))).normalize(); // Gram-Schmidt: garante ortogonalidade exata
  const novoZ = new THREE.Vector3().crossVectors(novoX, novoY).normalize();
  const quatOmbro = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(novoX, novoY, novoZ));
  return { quatOmbro, rotXCotovelo: -dobraCotovelo }; // negativo = dobrado, mesma convenção já usada no soco (COTOVELO_GUARDA etc.)
}
// Comprimentos dos ossos do braço — IDÊNTICOS aos usados dentro de
// criarBraco() (cotovelo.position.y=-0.19, pulso.position.y=-0.19).
// Extraídos aqui como consts porque a IK precisa deles fora daquela
// função — não duplica a criação do rig, só o valor numérico do alcance.
const IK_COMPRIMENTO_BRACO_SUP = 0.15;
const IK_COMPRIMENTO_ANTEBRACO = 0.15;
const VELOCIDADE_LERP_IK_BRACO_VR = 18;//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
const relogio = {
  ultimo: performance.now(),
  getDelta(){
    const agora = performance.now();
    const delta = (agora - this.ultimo) / 1000;
    this.ultimo = agora;
    return delta;
  }
};
// ===== [FLORESTA-SOMBRIA, v375.233] Floresta das Raízes sombria e tensa (pedido do dono, 09-11-2026) =====
const FLOR_SOMBRIA = (function(){
  let K = 1; try{ const m = /[?&]florestaSombraK=([0-9.]+)/.exec(location.search); if(m) K = Math.max(0, Math.min(1.5, parseFloat(m[1]) || 0)); }catch(e){}
  let ligado = true; try{ if(/[?&]florestaSombria=off(?:&|$)/.test(location.search)) ligado = false; }catch(e){}
  return { ligado: ligado, K: K, s: 0, centro: [-45, 45], raio: 45, base: null, vinheta: null, osc: null, avisou: false, ultimoAviso: 0,
    corFog: new THREE.Color(0x0a120f), corCeuTopo: new THREE.Color(0x0e1613), corCeuBase: new THREE.Color(0x1c2a24) };
})();
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
const INTERVALO_LOD_CONSTRUCOES_VILA_380 = 0.35;
// meio, onde a maioria das casas ainda cabia dentro do raio de 48m)
// mostrou FPS 10 / render 85ms de 100ms, ainda dominante mesmo após o
// (3012→2118 / 547k→273k), mas o raio de 48m não escondia quase nada
// vindo do próprio centro — reduzido pra 32m. Continua sendo só corte
// visual (colisão/interação/entrada em casa continuam intactas), então
// o único efeito colateral esperado é o pop-in acontecer um pouco mais
// perto do jogador.
const DISTANCIA_LOD_CONSTRUCOES_VILA_380 = 32;
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
const EXPANSAO_HUB_PLANO = Object.freeze({
  versao: 'v374.113', etapaConcluida: 1, etapasTotal: 10,
  raioLimiteAtual: 190,          // RAIO_LIMITE_HUB_E5 (limite escondido); névoa em 202–210; anel de montanhas 150–195
  fatorAreaMeta: 3,
  raioAlvoProvisorio: 320,       // ≈ 190·√3 (329) ajustado pela fração de terra esperada; será calibrado na Etapa 2 com a métrica oficial
  // Zonas planejadas (centros e raios provisórios, em u; ângulo 0 = +x, sentido horário visto de cima = +z). Só ocupam o anel externo (r > 200);
  // as 4 regiões atuais, a vila, os portais e o anel de montanhas (Cordilheira) NÃO se movem.
  zonasPlanejadas: Object.freeze([
    Object.freeze({ id: 'aguas-ocultas',        nome: 'Vale das Águas Ocultas',    centroPolar: [255, 200], raio: 60 }),
    Object.freeze({ id: 'cordilheira-externa',  nome: 'Desfiladeiros da Cordilheira', centroPolar: [235, 300], raio: 55 }),
    Object.freeze({ id: 'jardins-altos',        nome: 'Jardins Altos (Flores)',    centroPolar: [250, 20],  raio: 60 }),
    Object.freeze({ id: 'raizes-fundas',        nome: 'Raízes Fundas (Floresta)',  centroPolar: [255, 135], raio: 60 }),
    Object.freeze({ id: 'cogumelos-profundos',  nome: 'Clareiras Azuis (Cogumelos)', centroPolar: [255, 80],  raio: 55 })
  ])
});
const EXPANSAO_HUB_ETAPA1 = { ligado: !/[?&]expansaoHub=off/.test(location.search), chamadas: 0, erros: 0, ultimoErro: null };
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
const ZONAS_ANEL_E3 = [
  { id: 'aguas-ocultas',       nome: 'Vale das Águas Ocultas',        polar: [255, 200], raio: 62, cor: 0x2aa6b8, forca: 0.40 },
  { id: 'cordilheira-externa', nome: 'Desfiladeiros da Cordilheira',  polar: [235, 300], raio: 55, cor: 0x8a8f97, forca: 0.50 },
  { id: 'jardins-altos',       nome: 'Jardins Altos',                 polar: [250, 20],  raio: 60, cor: 0xf0b6d8, forca: 0.35 },
  { id: 'raizes-fundas',       nome: 'Raízes Fundas',                 polar: [255, 135], raio: 60, cor: 0x1f4d2b, forca: 0.55 },
  { id: 'cogumelos-profundos', nome: 'Clareiras Azuis',               polar: [255, 80],  raio: 55, cor: 0x5b7cf0, forca: 0.40 }
].map(function(z){ const a = z.polar[1] * Math.PI / 180; z.cx = Math.cos(a) * z.polar[0]; z.cz = Math.sin(a) * z.polar[0]; z.alvo = null; return z; });
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function _suavizarCaminhoE3(pts){
  let p = pts;
  for(let it = 0; it < 2; it++){ const q = [p[0]]; for(let i = 0; i < p.length - 1; i++){ q.push([p[i][0] * 0.75 + p[i + 1][0] * 0.25, p[i][1] * 0.75 + p[i + 1][1] * 0.25], [p[i][0] * 0.25 + p[i + 1][0] * 0.75, p[i][1] * 0.25 + p[i + 1][1] * 0.75]); } q.push(p[p.length - 1]); p = q; }
  const out = [p[0]]; let acc = 0;
  for(let i = 1; i < p.length; i++){ acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if(acc >= 2 || i === p.length - 1){ out.push(p[i]); acc = 0; } }
  return out;
}
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function _letreiroE3(nome){
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d');
  c.fillStyle = 'rgba(20,24,30,0.78)'; c.fillRect(0, 0, 512, 96); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(3, 3, 506, 90);
  c.fillStyle = '#ffffff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nome, 256, 50, 490);
  const t = new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
const _estadoE7 = { eventos: [], erros: [], grupo: null, achados: 0, movReduzido: false };
const _TEXTOS_E7 = {
  'aguas-ocultas':       { aviso: '💧 Uma luz azul pulsa nas Águas Ocultas…', achou: '💧 Você encontrou a origem da luz nas Águas Ocultas!' },
  'cordilheira-externa': { aviso: '⛰️ Um clarão aparece entre os desfiladeiros…', achou: '⛰️ Você chegou ao clarão da Cordilheira!' },
  'jardins-altos':       { aviso: '🌸 Pétalas brilham nos Jardins Altos…', achou: '🌸 Você achou o brilho dos Jardins Altos!' },
  'raizes-fundas':       { aviso: '🌳 As Raízes Fundas emitem uma luz verde…', achou: '🌳 Você encontrou o segredo das Raízes Fundas!' },
  'cogumelos-profundos': { aviso: '🍄 Uma luz azul-violeta surge nas Clareiras…', achou: '🍄 Você descobriu o brilho das Clareiras Azuis!' }
};
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
function contarRotasIndependentesCS(dados, de, para){
  const g = dados && dados.grafo; if(!g) return 0;
  de = de || 'N0'; para = para || ((dados.saidas || []).filter(function(s){ return s.principal; })[0] || {}).no; if(!para) return 0;
  const cap = {}, adj = {};
  g.arestas.forEach(function(e){ cap[e.a + '>' + e.b] = 1; cap[e.b + '>' + e.a] = 1; (adj[e.a] = adj[e.a] || []).push(e.b); (adj[e.b] = adj[e.b] || []).push(e.a); });
  let fluxo = 0;
  for(let it = 0; it < 50; it++){
    const prev = {}; prev[de] = null; const fila = [de];
    while(fila.length && !(para in prev)){ const u = fila.shift(); (adj[u] || []).forEach(function(v){ if(!(v in prev) && cap[u + '>' + v] > 0){ prev[v] = u; fila.push(v); } }); }
    if(!(para in prev)) break;
    for(let v = para; prev[v] !== null; v = prev[v]){ cap[prev[v] + '>' + v]--; cap[v + '>' + prev[v]]++; }
    fluxo++;
  }
  return fluxo;
}
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
function analisarRotasCS(dados){
  const g = dados && dados.grafo; if(!g) return null;
  const sai = ((dados.saidas || []).filter(function(s){ return s.principal; })[0] || {}).no; if(!sai) return null;
  const alcanca = function(sem){
    const adj = {}; g.arestas.forEach(function(e, k){ if(k === sem) return; (adj[e.a] = adj[e.a] || []).push(e.b); (adj[e.b] = adj[e.b] || []).push(e.a); });
    const vis = { N0: true }, fila = ['N0']; while(fila.length){ const u = fila.shift(); (adj[u] || []).forEach(function(v){ if(!vis[v]){ vis[v] = true; fila.push(v); } }); }
    return !!vis[sai];
  };
  const nosPr = {}; g.nos.forEach(function(n){ if(n.principal) nosPr[n.id] = true; });
  let trilha = 0, comDesvio = 0;
  g.arestas.forEach(function(e, k){ if(!(e.principal && nosPr[e.a] && nosPr[e.b])) return; trilha++; if(alcanca(k)) comDesvio++; });
  const V = g.nos.length, E = g.arestas.length;
  return { ciclos: E - V + 1, arestasTrilha: trilha, trilhaComDesvio: comDesvio, trilhaSemDesvio: trilha - comDesvio };
}
//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
function _csE4NovaFila(){
  const d = [], v = [], l = [];
  const troca = function(a, b){ let t = d[a]; d[a] = d[b]; d[b] = t; t = v[a]; v[a] = v[b]; v[b] = t; t = l[a]; l[a] = l[b]; l[b] = t; };
  const f = { d: 0, v: 0, l: 0,
    tam: function(){ return d.length; },
    push: function(dd, vv, ll){ d.push(dd); v.push(vv); l.push(ll); let k = d.length - 1; while(k > 0){ const p = (k - 1) >> 1; if(d[p] <= d[k]) break; troca(p, k); k = p; } },
    pop: function(){ f.d = d[0]; f.v = v[0]; f.l = l[0]; const ud = d.pop(), uv = v.pop(), ul = l.pop();
      if(d.length){ d[0] = ud; v[0] = uv; l[0] = ul; let k = 0; for(;;){ const a = 2 * k + 1, b = a + 1; let m = k; if(a < d.length && d[a] < d[m]) m = a; if(b < d.length && d[b] < d[m]) m = b; if(m === k) break; troca(m, k); k = m; } } }
  };
  return f;
}
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
const CS_E6_CFG = Object.freeze({ poolMax: 12, velocidade: 9, vidaMax: 1.6, raio: 0.32, recarga: 0.45, passoMax: 0.25, dano: 1, raioSolta: 0.5 });
const CS_E6_RAIO_ALVO = Object.freeze({ piranha_coral: 0.55, caranguejo_cristal: 0.8, agua_viva: 1.0 });
function criarPoolBolhasE6(cfg){
  const c = Object.assign({}, CS_E6_CFG, cfg || {}), itens = [];
  for(let i = 0; i < c.poolMax; i++) itens.push({ id: i, ativa: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 0 });
  return { cfg: c, itens: itens, t: 0, ultimoTiro: -1e9, ativas: 0, disparos: 0, recusadosRecarga: 0, recusadosCheio: 0, acertos: 0, estouros: 0, eventos: [] };
}
//<<< FIM DO TRECHO ORIGINAL 49
//>>> TRECHO ORIGINAL 50
const CS_E6B_CFG = Object.freeze({ visitaPar: 2, pops: 12, popDur: 0.3, popRaio: 0.7, corBolha: 0xbff0ff, opacidade: 0.55, encolheFim: 0.3, avisoCd: 3 });
const CS_E6B_PECAS = Object.freeze([
  { t: 'e', p: [0, 0, 0], s: [0.5, 0.48, 0.55], cor: 0xf2c14e },
  { t: 'e', p: [0, -0.2, 0.08], s: [0.4, 0.3, 0.45], cor: 0xfff1c9 },
  { t: 'e', p: [0, 0, -0.62], s: [0.06, 0.28, 0.2], cor: 0xe0a830 },
  { t: 'e', p: [0.5, -0.05, 0.0], s: [0.2, 0.05, 0.14], cor: 0xe0a830 }, { t: 'e', p: [-0.5, -0.05, 0.0], s: [0.2, 0.05, 0.14], cor: 0xe0a830 },
  { t: 'e', p: [0.22, 0.15, 0.42], s: [0.1, 0.1, 0.07], cor: 0xffffff }, { t: 'e', p: [-0.22, 0.15, 0.42], s: [0.1, 0.1, 0.07], cor: 0xffffff },
  { t: 'e', p: [0.23, 0.16, 0.48], s: [0.05, 0.05, 0.04], cor: 0x111111 }, { t: 'e', p: [-0.23, 0.16, 0.48], s: [0.05, 0.05, 0.04], cor: 0x111111 },
  { t: 'e', p: [0, -0.08, 0.56], s: [0.08, 0.05, 0.05], cor: 0xd06a3a },
  { t: 'k', p: [0, 0.4, 0], s: [0.05, 0.2, 0.05], cor: 0xd9a22a }, { t: 'k', p: [0.25, 0.36, 0.15], s: [0.05, 0.18, 0.05], cor: 0xd9a22a }, { t: 'k', p: [-0.25, 0.36, 0.15], s: [0.05, 0.18, 0.05], cor: 0xd9a22a },
  { t: 'k', p: [0.2, 0.36, -0.25], s: [0.05, 0.18, 0.05], cor: 0xd9a22a }, { t: 'k', p: [-0.2, 0.36, -0.25], s: [0.05, 0.18, 0.05], cor: 0xd9a22a },
  { t: 'k', p: [0.2, -0.38, 0.1], s: [0.05, -0.16, 0.05], cor: 0xd9a22a }, { t: 'k', p: [-0.2, -0.38, 0.1], s: [0.05, -0.16, 0.05], cor: 0xd9a22a }
]);
const PBE6 = { sessao: null, pool: null, malha: null, pops: null, popsDados: [], popIdx: 0, chip: null, chipOp: '1', tAnt: null, sujo: false, popsSujo: false, disparos: 0, acertos: 0, estouros: 0, recusadosSemForma: 0, erro: false, quadros: 0, ultimoAcerto: null, montagens: 0 };
//<<< FIM DO TRECHO ORIGINAL 50
//>>> TRECHO ORIGINAL 51
const CS_E7_CFG = Object.freeze({
  mare: Object.freeze({ cor: 0x4ff0d8, raioColher: 1.6, ganho: 0.5, qtd: 2, nome: 'Flor de Maré', emoji: '🌸' }),
  gelo: Object.freeze({ cor: 0x9fe4ff, raioColher: 1.6, raioEfeito: 22, duracao: 5, qtd: 1, nome: 'Flor de Gelo Abissal', emoji: '❄️' }),
  congelaveis: Object.freeze({ piranha_coral: 0.9, agua_viva: 1.2, caranguejo_cristal: 1.2, engolidor_bolhas: 1.4 }),
  distPontoMin: 6, distTesouroMin: 2.2, distFlores: 8, margem: 1.4, tentativas: 12, alturaFlutuar: 0.35, saiDur: 0.4, avisoCd: 6, maxBlocos: 8, segura: 0.25
});
//<<< FIM DO TRECHO ORIGINAL 51
//>>> TRECHO ORIGINAL 52
const CS_E8B_CFG = Object.freeze({
  max: 3, tentativas: 24, margem: 3.5, distPontoMin: 20, distEntreMin: 12, imuneS: 1.2, geloRaio: 22,
  variantes: Object.freeze({
    filhote: Object.freeze({ nome: 'Tartaruga Couraça de Espinhos (filhote)', mult: 0.75, r: 0.8, vNad: 0.8, vRola: 4.5, deteccao: 10, telegrafa: 1.1, rola: 1.4, cansada: 2.2, perdaAr: 0.05, empurrao: 2.5 }),
    adulta:  Object.freeze({ nome: 'Tartaruga Couraça de Espinhos', mult: 1, r: 0.8, vNad: 1, vRola: 6, deteccao: 14, telegrafa: 0.9, rola: 1.6, cansada: 1.8, perdaAr: 0.09, empurrao: 4 }),
    ancia:   Object.freeze({ nome: 'Tartaruga Couraça de Espinhos (anciã)', mult: 2, r: 0.8, vNad: 1.1, vRola: 7, deteccao: 18, telegrafa: 0.7, rola: 1.8, cansada: 1.5, perdaAr: 0.15, empurrao: 6 })
  }),
  contatoSemRolar: 0.4
});
const PBE8 = { sessao: null, lista: [], grupo: null, tAnt: null, montagens: 0, quadros: 0, feridas: 0, congeladas: 0, rolagens: 0, perdaAr: 0, ultimoAviso: -99, erro: false };
function _e8VariantesDaVisita(v, rng){
  if(v <= 1) return ['filhote'];
  if(v <= 3) return rng() < 0.5 ? ['adulta', 'filhote'] : ['adulta'];
  return ['ancia', 'filhote'];
}
//<<< FIM DO TRECHO ORIGINAL 52
//>>> TRECHO ORIGINAL 53
function _e8Modelo(){
  const g = new THREE.Group(), esp = new THREE.Group();
  const matC = new THREE.MeshStandardMaterial({ color: 0x4d6b4a, roughness: 0.8 }), matE = new THREE.MeshStandardMaterial({ color: 0xe6d6a8, roughness: 0.5 }), matP = new THREE.MeshStandardMaterial({ color: 0x7c9a5f });
  const casco = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 9), matC); casco.scale.set(1.15, 0.6, 1); g.add(casco);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), matP); cab.position.set(0, 0.02, 0.95); g.add(cab);
  [[0.8, -0.05, 0.55], [-0.8, -0.05, 0.55], [0.75, -0.05, -0.6], [-0.75, -0.05, -0.6]].forEach(function(p){ const n = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 5), matP); n.scale.set(1.3, 0.35, 0.8); n.position.set(p[0], p[1], p[2]); g.add(n); });
  const geoE = new THREE.ConeGeometry(0.11, 0.55, 5);
  for(let i = 0; i < 9; i++){
    const a = i * 2.399, rr = i === 0 ? 0 : 0.2 + 0.07 * i, e = new THREE.Mesh(geoE, matE);
    const x = Math.cos(a) * rr * 1.1, z = Math.sin(a) * rr, y = 0.48 * Math.sqrt(Math.max(0.05, 1 - (x * x) / (0.92 * 0.92) - (z * z) / 0.64));
    e.position.set(x, y + 0.12, z); e.rotation.set(z * 0.6, 0, -x * 0.6); esp.add(e);
  }
  g.add(esp); g.userData._esp = esp; return g;
}
//<<< FIM DO TRECHO ORIGINAL 53
//>>> TRECHO ORIGINAL 54
function arenaChefesPodeEntrar(c){   // PURA → { ok, motivo }. c = { flag, chefe, dentro, chefeAtual, mundo, transicao, bloqueado }
  c = c || {};
  if(!c.flag) return { ok: false, motivo: 'flag_off' };
  if(!c.chefe) return { ok: false, motivo: 'chefe_desconhecido' };
  if(c.dentro) return c.chefeAtual === c.chefe.id ? { ok: true, motivo: 'ja_dentro' } : { ok: false, motivo: 'ja_dentro_outro' };
  if(!c.chefe.pronto) return { ok: false, motivo: 'chefe_pendente' };
  if(c.transicao) return { ok: false, motivo: 'em_transicao' };
  if(c.bloqueado) return { ok: false, motivo: 'bloqueado:' + c.bloqueado };
  if(c.mundo !== 'hub') return { ok: false, motivo: 'fora_do_hub:' + c.mundo };
  return { ok: true, motivo: 'ok' };
}
//<<< FIM DO TRECHO ORIGINAL 54
//>>> TRECHO ORIGINAL 55
const ARENA_CHEFES_ISO_PROIBIDO = /salvarEstado|aplicarDanoJogador|_PERSIST|HUB_[A-Z]+_REC\b|chxDano|chxFerir|explodirEstrelas|adicionarEstrelas|ganharEstrelas|conquista/;
const ARENA_CHEFES_ISO_FUNCOES = ['arenaChefesNovaLuta', 'arenaChefesIniciarLuta', 'arenaChefesReiniciar', 'arenaChefesDanoJogador', 'arenaChefesResultadoGolpe', 'arenaChefesGolpeJogador', 'arenaChefesProjeteis', 'arenaChefesTickCombate', 'arenaChefesHudLuta', 'arenaChefesEntrar', 'arenaChefesSair', 'arenaChefesAtualizarAvatar'];
function _arenaChefesSemComentarios(txt){ return String(txt).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); }
function arenaChefesIsoVarrerFuncoes(lista, obter){   // PURA → { ok, achados[], examinadas } ; obter(nome) devolve a função (padrão: window)
  const achados = []; let n = 0; obter = obter || function(nome){ return (nome === 'arenaChefesEntrar' && window.__arenaChefesEntrarOrig) ? window.__arenaChefesEntrarOrig : window[nome]; };
  (lista || ARENA_CHEFES_ISO_FUNCOES).forEach(function(nome){
    let f = null; try{ f = obter(nome); }catch(_){ f = null; } if(typeof f !== 'function') return; n++;
    const m = _arenaChefesSemComentarios(f.toString()).match(ARENA_CHEFES_ISO_PROIBIDO); if(m) achados.push(nome + ' → ' + m[0]);
  });
  return { ok: achados.length === 0 && n > 0, achados: achados, examinadas: n };
}
//<<< FIM DO TRECHO ORIGINAL 55
//>>> TRECHO ORIGINAL 56
const FLAG_ARENA_C_V375 = (function(){ try{ return !/[?&]arenaC=off/.test(location.search); }catch(_){ return true; } })();
const ARENA_C_CFG = Object.freeze({ versao: 'arenaC.01', folga: 0.45, raioMin: 0.9, raioMax: 3.2, margemColuna: 0.35, stompDano: 1, stompRecarga: 1.2, stompQuique: 7, stompYMax: 2.8, alcanceBorda: 1.7, alcanceEfetivoMax: 2.6,
  laminas: Object.freeze({ espada: Object.freeze({ esc: 2.0, rotX: 2.094 }), katana: Object.freeze({ esc: 1.6, rotX: 2.094 }), facao: Object.freeze({ esc: 1.4, rotX: 2.094 }), faca: Object.freeze({ esc: 1.4, rotX: 2.094 }) }) });
const ARENA_C = { stomps: 0, empurroes: 0, equipadas: 0, bloqueados: 0, erro: null, modelos: {}, ui: null };
//<<< FIM DO TRECHO ORIGINAL 56
//>>> TRECHO ORIGINAL 57
function arenaCEmpurrarV375(px, pz, cx, cz, raio, folga){   // PURA → { x, z, empurrou }. Põe o ponto na borda (raio+folga) do círculo se estiver dentro dele.
  const lim = raio + folga; let dx = px - cx, dz = pz - cz; const d = Math.hypot(dx, dz);
  if(!(d < lim)) return { x: px, z: pz, empurrou: false };
  if(d < 1e-6){ dx = 0; dz = 1; } else { dx /= d; dz /= d; }
  return { x: cx + dx * lim, z: cz + dz * lim, empurrou: true };
}
function arenaCStompV375(c){   // PURA → { ok, motivo }. c = { naColuna, y, vy, stY, recarga, estado, invul, protegido, pulando }
  c = c || {};
  if(!c.naColuna) return { ok: false, motivo: 'fora_da_coluna' };
  if(!c.pulando) return { ok: false, motivo: 'no_chao' };
  if(c.estado === 'dormindo' || c.estado === 'derrotado') return { ok: false, motivo: 'estado_' + c.estado };
  if(!(c.vy < 0)) return { ok: false, motivo: 'subindo' };
  if(c.y > c.stY + 0.3 || c.y < c.stY - 1.2) return { ok: false, motivo: 'fora_da_altura' };
  if(c.protegido) return { ok: false, motivo: 'protegido' };
  if(c.recarga > 0) return { ok: false, motivo: 'recarga' };
  if(c.invul > 0) return { ok: false, motivo: 'invulneravel' };
  return { ok: true, motivo: 'ok' };
}
//<<< FIM DO TRECHO ORIGINAL 57
//>>> TRECHO ORIGINAL 58
function arenaDVooFaseV375(t, sub, trav, queda){   // PURA → { fase:'subida'|'travado'|'queda'|'fim', f }
  if(t < sub) return { fase: 'subida', f: Math.max(0, t / sub) }; if(t < sub + trav) return { fase: 'travado', f: (t - sub) / trav };
  if(t < sub + trav + queda) return { fase: 'queda', f: (t - sub - trav) / queda }; return { fase: 'fim', f: 1 };
}
function arenaDVooAlturaV375(fase, f, H){ if(fase === 'subida') return H * (1 - (1 - f) * (1 - f)); if(fase === 'travado') return H; if(fase === 'queda') return H * (1 - f * f); return 0; }   // PURA
function arenaDEsmagaV375(ax, az, tx, tz, raio, vivo){ return !!vivo && Math.hypot(ax - tx, az - tz) <= raio; }   // PURA
function arenaDAlvoV375(ax, az, cx, cz, raioArena){ const dx = ax - cx, dz = az - cz, d = Math.hypot(dx, dz); return d <= raioArena ? { x: ax, z: az } : { x: cx + dx / d * raioArena, z: cz + dz / d * raioArena }; }//<<< FIM DO TRECHO ORIGINAL 58
//>>> TRECHO ORIGINAL 59
function arenaDragaoValidarCfg(c){   /* PURA → { ok, erros } : nenhum ataque injusto (aviso curto, dano alto, janela curta) */
  const e = []; if(!c) return { ok: false, erros: ['cfg_ausente'] };
  if(!(c.hp >= 40)) e.push('hp');
  const minEx = Math.min.apply(null, c.exaustoFase || [0]);
  ['fogo', 'garra', 'cauda', 'nova'].forEach(function(k){
    const a = c.ataques && c.ataques[k]; if(!a){ e.push('sem_ataque_' + k); return; }
    if(!(a.dano > 0 && a.dano <= 30)) e.push('dano_' + k);
    if(!(a.alc > 0)) e.push('alc_' + k);
    if(!(a.exausto * minEx >= 1.8)) e.push('exausto_curto_' + k);
    if(!a.tel || a.tel.length !== 3 || a.tel.some(function(t){ return !(t >= 0.9); })) e.push('aviso_curto_' + k);
  });
  if(!c.lista || c.lista.length !== 3 || c.lista.some(function(l){ return !l.length || l.some(function(n){ return !c.ataques[n]; }); })) e.push('lista');
  return { ok: e.length === 0, erros: e };
}
//<<< FIM DO TRECHO ORIGINAL 59
//>>> TRECHO ORIGINAL 60
function _arenaDragaoMover(m, dx, dz, passo, limite){
  const n = Math.hypot(dx, dz); if(!(n > 1e-6) || !(passo > 0)) return; const k = Math.min(passo, n) / n; m.x += dx * k; m.z += dz * k;
  const hx = m.x - m.arena.x, hz = m.z - m.arena.z, h = Math.hypot(hx, hz); if(h > limite){ m.x = m.arena.x + hx / h * limite; m.z = m.arena.z + hz / h * limite; }
}
function _arenaDragaoCurar(m, dt){
  if(m.hp >= m.hpMax) return; m.curaAcc += m.cfg.cura * dt; const teto = Math.floor(m.hpMax * (m.fase === 1 ? 1 : m.cfg.lim[m.fase - 2]));
  if(m.curaAcc >= 1){ const n = Math.floor(m.curaAcc); m.hp = Math.min(Math.max(m.hp, teto), m.hp + n); m.curaAcc -= n; }
}
function _arenaDragaoAcerta(m, J){   /* o ataque em curso atinge o jogador? fogo = faixa reta travada no começo do aviso; os outros = círculo ao redor do dragão */
  const a = m.cfg.ataques[m.ataque], dx = J.x - m.x, dz = J.z - m.z;
  if(m.ataque === 'fogo'){ const s = dx * m.dirX + dz * m.dirZ, cr = Math.abs(dx * m.dirZ - dz * m.dirX); return s >= 0 && s <= a.alc && cr <= a.larg; }
  return Math.hypot(dx, dz) <= a.alc;
}
//<<< FIM DO TRECHO ORIGINAL 60
//>>> TRECHO ORIGINAL 61
function arenaDragaoPose(G, m, dt){   /* posa o modelo e os avisos a partir do núcleo; só escreve na malha */
  if(!G || !m) return; const dr = G.dragao, P = G.partes, t = m.t, est = m.estado;
  dr.position.set(m.x, m.y, m.z);
  let d = m.yaw - dr.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); dr.rotation.y += d * Math.min(1, (dt || 0.016) * 4);
  const voa = m.y > 1.5 && est !== 'dormindo', parado = est === 'exausto' || est === 'dormindo' || est === 'derrotado';
  const bat = voa ? Math.sin(t * (est === 'perseguindo' ? 7 : 4)) * 0.6 : (parado ? 0.08 : Math.sin(t * 1.5) * 0.15);
  if(P.asaEsq) P.asaEsq.rotation.z = bat; if(P.asaDir) P.asaDir.rotation.z = -bat;
  if(P.mandibula) P.mandibula.rotation.x = ((est === 'telegrafando' || est === 'atacando') && m.ataque === 'fogo') ? 0.6 : 0;
  if(P.segmentosCauda) P.segmentosCauda.forEach(function(seg, i){ seg.rotation.x = Math.sin(t * 2 + i * 0.3) * 0.12; seg.rotation.z = Math.sin(t * 1.5 + i * 0.4) * 0.1; });
  dr.rotation.x = est === 'exausto' ? 0.12 : 0;
  G.estr.visible = est === 'exausto'; if(G.estr.visible) G.estr.children.forEach(function(e){ const a = e.userData.a + t * 3; e.position.set(Math.cos(a) * 1.8, Math.sin(t * 5 + e.userData.a) * 0.25, Math.sin(a) * 1.8); });
  const av = (est === 'telegrafando' || est === 'atacando') && m.ataque, op = est === 'atacando' ? 0.85 : 0.5 + 0.35 * Math.sin(t * 14);
  G.faixa.visible = !!av && m.ataque === 'fogo'; G.circ.visible = !!av && m.ataque !== 'fogo';
  if(G.faixa.visible){ G.faixa.position.set(m.x, 0.05, m.z); G.faixa.rotation.y = Math.atan2(m.dirX, m.dirZ); G.faixa.children[0].material.opacity = Math.max(0.15, Math.min(0.8, op)); }
  if(G.circ.visible){ const R = m.cfg.ataques[m.ataque].alc; G.circ.position.set(m.x, 0.05, m.z); G.circ.scale.set(R, 1, R); G.circ.children[0].material.opacity = Math.max(0.12, Math.min(0.5, op * 0.5)); }
}
//<<< FIM DO TRECHO ORIGINAL 61
//>>> TRECHO ORIGINAL 62
function arenaObscuronValidarCfg(c){   /* PURA → { ok, erros }: sem ataque injusto */
  const e = []; if(!c) return { ok: false, erros: ['cfg_ausente'] };
  if(!(c.hp >= 40)) e.push('hp');
  const minEx = Math.min.apply(null, c.exaustoFase || [0]);
  ['investida', 'area', 'teleporte', 'invocar', 'rajada'].forEach(function(k){
    const a = c.ataques && c.ataques[k]; if(!a){ e.push('sem_ataque_' + k); return; }
    if(!(a.dano >= 0 && a.dano <= 30)) e.push('dano_' + k);
    if(a.dano > 0 && !(a.alc > 0)) e.push('alc_' + k);
    if(a.dano > 0 && !(a.exausto * minEx >= 1.8)) e.push('exausto_curto_' + k);
    if(!a.tel || a.tel.length !== 3 || a.tel.some(function(t){ return !(t >= 0.9); })) e.push('aviso_curto_' + k);
  });
  if(!c.lista || c.lista.length !== 3 || c.lista.some(function(l){ return !l.length || l.some(function(n){ return !c.ataques[n]; }); })) e.push('lista');
  return { ok: e.length === 0, erros: e };
}
//<<< FIM DO TRECHO ORIGINAL 62
//>>> TRECHO ORIGINAL 63
function _arenaObscuronPrender(m, limite){ const hx = m.x - m.arena.x, hz = m.z - m.arena.z, h = Math.hypot(hx, hz); if(h > limite){ m.x = m.arena.x + hx / h * limite; m.z = m.arena.z + hz / h * limite; } }
function _arenaObscuronMover(m, dx, dz, passo, limite){ const n = Math.hypot(dx, dz); if(!(n > 1e-6) || !(passo > 0)) return; const k = Math.min(passo, n) / n; m.x += dx * k; m.z += dz * k; _arenaObscuronPrender(m, limite); }
function _arenaObscuronCurar(m, dt){ if(m.hp >= m.hpMax) return; m.curaAcc += m.cfg.cura * dt; const teto = Math.floor(m.hpMax * (m.fase === 1 ? 1 : m.cfg.lim[m.fase - 2])); if(m.curaAcc >= 1){ const n = Math.floor(m.curaAcc); m.hp = Math.min(Math.max(m.hp, teto), m.hp + n); m.curaAcc -= n; } }
function _arenaObscuronAcerta(m, J){   /* investida = faixa reta travada; area = círculo no chefe; rajada = círculo TRAVADO no ponto onde o jogador estava no começo do aviso */
  const a = m.cfg.ataques[m.ataque];
  if(m.ataque === 'investida'){ const dx = J.x - m.x, dz = J.z - m.z, s = dx * m.dirX + dz * m.dirZ, cr = Math.abs(dx * m.dirZ - dz * m.dirX); return s >= 0 && s <= a.alc && cr <= a.larg; }
  if(m.ataque === 'rajada') return Math.hypot(J.x - m.cx, J.z - m.cz) <= a.alc;
  if(m.ataque === 'area') return Math.hypot(J.x - m.x, J.z - m.z) <= a.alc;
  return false;
}
//<<< FIM DO TRECHO ORIGINAL 63
//>>> TRECHO ORIGINAL 64
function arenaObscuronGolpearLacaio(m, jogador, dano){
  const r = { acertou: false, morreu: false, restantes: m ? m.lacaios.length : 0 }; if(!m || !jogador || !m.lacaios.length) return r;
  let bi = -1, bd = 2.5; for(let i = 0; i < m.lacaios.length; i++){ const d = Math.hypot(jogador.x - m.lacaios[i].x, jogador.z - m.lacaios[i].z); if(d <= bd){ bd = d; bi = i; } }
  if(bi < 0) return r; const L = m.lacaios[bi]; L.hp -= Math.max(1, Math.floor(+dano || 1)); r.acertou = true;
  if(L.hp <= 0){ m.lacaios.splice(bi, 1); m.stats.lacaiosMortos++; r.morreu = true; } r.restantes = m.lacaios.length; return r;
}
function arenaObscuronVulneravel(m){ return !!m && m.estado === 'exausto' && !(m.invul > 0); }
function arenaObscuronResumo(m){ return m ? { estado: m.estado, fase: m.fase, hp: m.hp, hpMax: m.hpMax, x: +m.x.toFixed(2), z: +m.z.toFixed(2), ataque: m.ataque, ciclo: m.ciclo, lacaios: m.lacaios.length, stats: Object.assign({}, m.stats) } : null; }
//<<< FIM DO TRECHO ORIGINAL 64
//>>> TRECHO ORIGINAL 65
function arenaObscuronPose(G, m, dt){   /* só escreve na malha */
  if(!G || !m) return; const bo = G.boss, t = m.t, est = m.estado;
  bo.position.set(m.x, est === 'derrotado' ? 0 : 0.15 + Math.sin(t * 2) * 0.12, m.z);
  let d = m.yaw - bo.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); bo.rotation.y += d * Math.min(1, (dt || 0.016) * 4);
  bo.rotation.x = est === 'exausto' ? 0.14 : 0; bo.rotation.z = est === 'derrotado' ? 1.2 : 0;
  const sumindo = est === 'telegrafando' && m.ataque === 'teleporte'; G.mod.visible = !sumindo || (Math.floor(t * 14) % 2 === 0);
  G.estr.visible = est === 'exausto'; if(G.estr.visible) G.estr.children.forEach(function(e){ const a = e.userData.a + t * 3; e.position.set(Math.cos(a) * 2.2, Math.sin(t * 5 + e.userData.a) * 0.3, Math.sin(a) * 2.2); });
  const av = (est === 'telegrafando' || est === 'atacando') && m.ataque, op = est === 'atacando' ? 0.85 : 0.5 + 0.35 * Math.sin(t * 14);
  const C = m.cfg.ataques;
  G.faixa.visible = !!av && m.ataque === 'investida' && est === 'telegrafando'; G.circ.visible = !!av && m.ataque === 'area'; G.circR.visible = !!av && m.ataque === 'rajada';
  if(G.faixa.visible){ G.faixa.position.set(m.x, 0.05, m.z); G.faixa.rotation.y = Math.atan2(m.dirX, m.dirZ); G.faixa.children[0].material.opacity = Math.max(0.15, Math.min(0.8, op)); }
  if(G.circ.visible){ const R = C.area.alc; G.circ.position.set(m.x, 0.05, m.z); G.circ.scale.set(R, 1, R); G.circ.children[0].material.opacity = Math.max(0.12, Math.min(0.5, op * 0.5)); }
  if(G.circR.visible){ const R = C.rajada.alc; G.circR.position.set(m.cx, 0.06, m.cz); G.circR.scale.set(R, 1, R); G.circR.children[0].material.opacity = Math.max(0.12, Math.min(0.5, op * 0.5)); }
  for(let i = 0; i < G.lac.length; i++){ const L = m.lacaios[i], mesh = G.lac[i]; mesh.visible = !!L; if(L){ mesh.position.set(L.x, 0.8 + Math.sin(t * 6 + i) * 0.15, L.z); } }
}
//<<< FIM DO TRECHO ORIGINAL 65
//>>> TRECHO ORIGINAL 66
const ESPADA_NINJA_ID = 'arma_espada_ninja';
const ESPADA_NINJA_CFG = Object.freeze({
  janelaComboS: 0.55,
  golpes: Object.freeze([
    Object.freeze({ nome: 'corte_1', cfg: { preparo: 0.05, janelaIni: 0.05, janelaFim: 0.20, recuperacao: 0.12, cooldown: 0.28, maxAlvos: 3 }, mult: 1.0, arcoGraus: 110, alcance: 3.2 }),
    Object.freeze({ nome: 'corte_2', cfg: { preparo: 0.05, janelaIni: 0.05, janelaFim: 0.20, recuperacao: 0.12, cooldown: 0.28, maxAlvos: 3 }, mult: 1.1, arcoGraus: 110, alcance: 3.2 }),
    Object.freeze({ nome: 'corte_3', cfg: { preparo: 0.08, janelaIni: 0.08, janelaFim: 0.26, recuperacao: 0.30, cooldown: 0.50, maxAlvos: 4 }, mult: 1.6, arcoGraus: 140, alcance: 3.5 })
  ]),
  aereo: Object.freeze({ nome: 'aereo', cfg: { preparo: 0.04, janelaIni: 0.04, janelaFim: 0.24, recuperacao: 0.15, cooldown: 0.40, maxAlvos: 4 }, mult: 1.12, multMergulho: 1.35, arcoGraus: 150, alcance: 3.4, dyMax: 3.6 }),
  giro: Object.freeze({ nome: 'giro', cfg: { preparo: 0.10, janelaIni: 0.10, janelaFim: 0.45, recuperacao: 0.35, cooldown: 0.90, maxAlvos: 8 }, mult: 1.4, arcoGraus: 360, alcance: 3.7 }),
  dyMax: 2.6
});
//<<< FIM DO TRECHO ORIGINAL 66
//>>> TRECHO ORIGINAL 67
const MARTELO_ID = 'arma_martelo_impacto';
const MARTELO_CFG = Object.freeze({
  normal: Object.freeze({ nome: 'pancada', cfg: { preparo: 0.30, janelaIni: 0.30, janelaFim: 0.42, recuperacao: 0.45, cooldown: 0.95, maxAlvos: 8 }, mult: 1.0, raio: 2.8, frente: 2.2, empurrao: 7.0 }),
  esmagar: Object.freeze({ nome: 'esmagar', cfg: { preparo: 0.42, janelaIni: 0.42, janelaFim: 0.56, recuperacao: 0.55, cooldown: 1.30, maxAlvos: 10 }, mult: 1.5, raio: 3.6, frente: 2.4, empurrao: 9.0 }),
  aereo: Object.freeze({ nome: 'impacto_aereo', cfg: { preparo: 0.12, janelaIni: 0.12, janelaFim: 0.26, recuperacao: 0.40, cooldown: 1.00, maxAlvos: 8 }, mult: 1.2, raio: 3.0, frente: 1.6, empurrao: 7.5 }),
  dyMax: 2.6, empurraoDur: 0.30, empurraoMaxDist: 2.5
});
//<<< FIM DO TRECHO ORIGINAL 67
//>>> TRECHO ORIGINAL 68
const ARCO_EN_CFG = Object.freeze({
  poolMax: 10, velocidade: 34, vidaMax: 1.8, raio: 0.35, passoMax: 0.25, origemY: 1.35, frente: 0.6, pitchMax: 0.30, pitchMin: 0,
  carregadoMinMs: 600, carregadoMaxMs: 1400, atravessaFator: 0.8,
  normal: Object.freeze({ nome: 'tiro', cfg: { preparo: 0.10, janelaIni: 0.10, janelaFim: 0.16, recuperacao: 0.20, cooldown: 0.45, maxAlvos: 1 }, mult: 1.0, atravessa: 1, vel: 1.0 }),
  carregado: Object.freeze({ nome: 'carregado', cfg: { preparo: 0.16, janelaIni: 0.16, janelaFim: 0.22, recuperacao: 0.30, cooldown: 0.70, maxAlvos: 3 }, multMin: 1.6, multMax: 2.6, atravessaMin: 2, atravessaMax: 3, vel: 1.25 }),
  assist: Object.freeze({ ativo: true, coneGraus: 9, alcance: 45, giroRadS: 2.2, maxAnguloGraus: 30 })
});
//<<< FIM DO TRECHO ORIGINAL 68
//>>> TRECHO ORIGINAL 69
const MANOPLA_ID = 'arma_manopla_energia';
const MANOPLA_CFG = Object.freeze({
  energiaMax: 100, regenPorS: 22, regenAtrasoS: 0.8, maxRegistro: 32, dyMax: 2.6, paraEm: 1.8,
  empurrar: Object.freeze({ nome: 'empurrar', cfg: { preparo: 0.15, janelaIni: 0.15, janelaFim: 0.30, recuperacao: 0.25, cooldown: 0.70, maxAlvos: 4 }, custo: 20, alcance: 12, arcoGraus: 50, dist: 4.5, dur: 0.35, mult: 1.0 }),
  atrair: Object.freeze({ nome: 'atrair', cfg: { preparo: 0.22, janelaIni: 0.22, janelaFim: 0.40, recuperacao: 0.30, cooldown: 1.00, maxAlvos: 4 }, custo: 35, alcance: 12, arcoGraus: 40, dist: 8, dur: 0.50, mult: 0 })
});
//<<< FIM DO TRECHO ORIGINAL 69
//>>> TRECHO ORIGINAL 70
const CENARIOS_E10 = Object.freeze(['C01 4 armas no solo: golpe completo e volta a ocioso', 'C02 troca de arma no meio do golpe interrompe', 'C03 caverna: cai no atirar original', 'C04 submersa: cai no atirar original', 'C05 desarmado: soco, sem golpe novo', 'C06 kill-switch global: nada novo', 'C07 spam 300 cliques x 4 armas: estados validos, sem excecao, sem golpe preso', 'C08 estados sempre dentro da maquina', 'C09 save antigo/dados ausentes: resumo/fator nao quebram', 'C10 voo/salto/queda: portao aereo coerente', 'C11 alvos sinteticos multiplos + chefe: 1 acerto por alvo por golpe', 'C12 limpeza: sem golpe/projetil preso apos o teste']);
//<<< FIM DO TRECHO ORIGINAL 70
//>>> TRECHO ORIGINAL 71
const _M2_FLAGS = { corrida:'movCorridaV375', saltoLongo:'movSaltoLongoV375', continuidade:'movContinuidadeV375', triplo:'movTriploV375', controleAr:'movArV375' };
const _M2_FLAG_CACHE = {};
function _m2Flag(nome){ if(_M2_FLAG_CACHE[nome] !== undefined) return _M2_FLAG_CACHE[nome]; let v = true; try{ v = new URLSearchParams(location.search).get(_M2_FLAGS[nome]) !== 'off'; }catch(e){ v = true; } _M2_FLAG_CACHE[nome] = v; return v; }
// Limites por parâmetro (todo valor é validado e limitado; fora disso é recusado). `ligado` nasce false em TODOS.
const _M2_ESQUEMA = {
  corrida:      { ligado:false, ganhoAceleracao:{v:0.20,min:0.15,max:0.6}, arrasto:{v:0.86,min:0.6,max:0.92}, reversao:{v:1.6,min:1.0,max:3.0}, anguloReversao:{v:120,min:90,max:170} },
  saltoLongo:   { ligado:false, impulsoHorizontal:{v:1.6,min:1.0,max:1.8}, alturaFator:{v:0.6,min:0.5,max:1.0}, velMinima:{v:7.0,min:5.0,max:9.35} },
  continuidade: { ligado:false, janelaPouso:{v:0.25,min:0.0,max:0.3}, conservaVel:{v:0.9,min:0.5,max:1.0} },
  triplo:       { ligado:false, janela:{v:0.25,min:0.1,max:0.5}, alturaFator:{v:1.25,min:1.0,max:1.6}, exigeCorrida:{v:1,min:0,max:1} },
  controleAr:   { ligado:false, ganho:{v:0.10,min:0.0,max:0.6}, velMaxAr:{v:9.35,min:5.0,max:12.0}, arrastoAr:{v:0.985,min:0.9,max:1.0} }
};
const MOV_CFG_V375 = (function(){
  const c = {};
  Object.keys(_M2_ESQUEMA).forEach(function(n){ c[n] = { ligado:false }; Object.keys(_M2_ESQUEMA[n]).forEach(function(k){ if(k !== 'ligado') c[n][k] = _M2_ESQUEMA[n][k].v; }); });
  return c;
})();
//<<< FIM DO TRECHO ORIGINAL 71
//>>> TRECHO ORIGINAL 72
function _m4GanchosNoFonte(){
  try{ const ss = document.scripts; for(let i = 0; i < ss.length; i++){ const t = ss[i].textContent; if(!t || t.length < 100000) continue;
    const a = t.indexOf('function solicitarPulo(){'); if(a < 0) continue; let e = t.indexOf('\nfunction ', a + 20); const sp = t.slice(a, e);
    const b = t.indexOf('function atualizarAvatar(delta){'); let f = t.indexOf('\nfunction ', b + 20); const av = t.slice(b, f);
    return { solicitarPulo: sp.indexOf('_movSaltoLongoAjustarV375(') >= 0, atualizarAvatar: av.indexOf('_movSaltoLongoFatorAlvoV375(') >= 0 }; } }catch(err){}
  return { solicitarPulo:false, atualizarAvatar:false };
}
function _m4Alcance(v, G, sp){ return Math.round(sp * (2 * v / G) * 10) / 10; }
//<<< FIM DO TRECHO ORIGINAL 72
//>>> TRECHO ORIGINAL 73
function _m5GanchosNoFonte(){
  try{ const ss = document.scripts; for(let i = 0; i < ss.length; i++){ const t = ss[i].textContent; if(!t || t.length < 100000) continue;
    const a = t.indexOf('function atualizarFisicaPulo(delta){'); if(a < 0) continue; const e = t.indexOf('\nfunction ', a + 20); const fp = t.slice(a, e);
    const b = t.indexOf('function atualizarAvatar(delta){'); const f = t.indexOf('\nfunction ', b + 20); const av = t.slice(b, f);
    return { pouso: fp.indexOf('_movContinuidadePousoV375(') >= 0, tick: fp.indexOf('_movContinuidadeTickV375(') >= 0, alvo: av.indexOf('_movContinuidadeFatorAlvoV375(') >= 0 }; } }catch(err){}
  return { pouso:false, tick:false, alvo:false };
}
//<<< FIM DO TRECHO ORIGINAL 73
//>>> TRECHO ORIGINAL 74
function _m6GanchosNoFonte(){
  try{ const ss = document.scripts; for(let i = 0; i < ss.length; i++){ const t = ss[i].textContent; if(!t || t.length < 100000) continue;
    const a = t.indexOf('function atualizarFisicaPulo(delta){'); if(a < 0) continue; const fp = t.slice(a, t.indexOf('\nfunction ', a + 20));
    const b = t.indexOf('function solicitarPulo(){'); const sp = t.slice(b, t.indexOf('\nfunction ', b + 20));
    const m4 = t.indexOf('function _movSaltoLongoAjustarV375('); const sl = t.slice(m4, t.indexOf('\nfunction ', m4 + 20));
    return { pouso: fp.indexOf('_movTriploPousoV375(') >= 0, tick: fp.indexOf('_movTriploTickV375(') >= 0, decolar: sp.indexOf('_movTriploDecolarV375(') >= 0, longoConsulta: sl.indexOf('_movTriploPreverV375(') >= 0 }; } }catch(err){}
  return { pouso:false, tick:false, decolar:false, longoConsulta:false };
}
//<<< FIM DO TRECHO ORIGINAL 74
//>>> TRECHO ORIGINAL 75
const _M8_MODOS = [
  { id:'parado',      rotulo:'Parado',                          alvo:0,    andando:false, flags:[] },
  { id:'andando',     rotulo:'Andando',                         alvo:5.5,  andando:true,  flags:[] },
  { id:'correndo',    rotulo:'Correndo (base)',                 alvo:9.35, andando:true,  flags:[] },
  { id:'longo',       rotulo:'Correndo + salto longo (M4)',     alvo:9.35, andando:true,  flags:['saltoLongo'] },
  { id:'duplo',       rotulo:'Correndo + duplo salto',          alvo:9.35, andando:true,  flags:[], duplo:true },
  { id:'triplo',      rotulo:'3º salto encadeado (M6)',         alvo:9.35, andando:true,  flags:['triplo'], seq:3 },
  { id:'longoDuplo',  rotulo:'Salto longo + duplo salto',       alvo:9.35, andando:true,  flags:['saltoLongo'], duplo:true },
  { id:'soltaBase',   rotulo:'Correndo, solta o direcional no ar (base)', alvo:9.35, andando:true, soltar:true, flags:[] },
  { id:'soltaM7',     rotulo:'Correndo, solta o direcional no ar (M7)',   alvo:9.35, andando:true, soltar:true, flags:['controleAr'] }
];
const _M8_COR = { parado:0x9aa7b5, andando:0x5ec4ff, correndo:0x4cd964, longo:0xffd23f, duplo:0xff9f43, triplo:0xff5d8f, longoDuplo:0xb36bff, soltaBase:0x8a8f98, soltaM7:0x2de2c8 };
//<<< FIM DO TRECHO ORIGINAL 75
//>>> TRECHO ORIGINAL 76
const ECOS_MODELOS_CFG_V375 = Object.freeze({ versao:1, alturaAvatarRef:1.98, razaoMin:0.3, razaoMax:0.75,
  alturas:Object.freeze({ nimbo:0.95, solu:0.9, mordisco:1.0, rubi:1.25, tinta:0.92, glub:1.0, trovao:1.45, faisca:1.35 }),
  tiers:Object.freeze({ f:Object.freeze({ esf:[16, 11], esfm:[10, 7], cil:14, cone:14, toro:[7, 18], arco:[6, 12] }), s:Object.freeze({ esf:[8, 6], esfm:[6, 4], cil:7, cone:7, toro:[5, 9], arco:[4, 6] }) }),
  orcamento:Object.freeze({ f:Object.freeze({ triangulos:9000, malhas:130 }), s:Object.freeze({ triangulos:2600, malhas:120 }) }) });
const _ECOS_MOD = { geo:new Map(), mat:new Map(), inst:new Set(), descartados:{ geo:0, mat:0 } };
//<<< FIM DO TRECHO ORIGINAL 76
//>>> TRECHO ORIGINAL 77
function _ecosOlhos(c, x, y, z, r, corIris, giro){
  const branco = c.mat('#ffffff', { rug:0.2 }), pupila = c.mat('#14131c', { rug:0.15 }), iris = c.mat(corIris, { rug:0.25 }), brilho = c.mat('#ffffff', { basico:true });
  const simples = c.t === 's';
  [-1, 1].forEach(function(lado){
    const g = c.g('olho' + (lado < 0 ? 'E' : 'D'), [x * lado, y, z], [0, lado * (giro === undefined ? 0.14 : giro), 0], r);
    c.em(g, function(){
      c.p('esfm', branco, [0, 0, 0], [1, 1.1, 0.55], null, 'esclera');
      c.p('esfm', iris, [0, -0.02, 0.42], [0.66, 0.72, 0.18], null, 'iris');
      if(!simples) c.p('esfm', pupila, [0, -0.02, 0.52], [0.36, 0.42, 0.12], null, 'pupila');
      c.p('esfm', brilho, [0.22, 0.28, 0.6], [0.17, 0.17, 0.08], null, 'brilho');
      if(!simples) c.p('esfm', brilho, [-0.2, -0.26, 0.58], [0.08, 0.08, 0.05], null, 'brilho2');
    });
    g.userData.escBase = r; c.olhos.push(g);
  });
}
/* Bocas: 'sorriso' (arco), 'aberta' (interior escuro + língua), 'reta' */
function _ecosBoca(c, tipo, x, y, z, larg, rot){
  const escura = c.mat('#2a1020', { rug:0.4 }), lingua = c.mat('#ff7a9a', { rug:0.5 });
  if(tipo === 'sorriso') c.p('arco', escura, [x, y, z], larg, [rot ? rot[0] : 0, rot ? rot[1] : 0, Math.PI], 'boca');
  else if(tipo === 'aberta'){ c.p('esfm', escura, [x, y, z], [larg, larg * 0.62, larg * 0.3], rot, 'boca'); c.p('esfm', lingua, [x, y - larg * 0.28, z + larg * 0.1], [larg * 0.55, larg * 0.28, larg * 0.16], rot, 'lingua'); }
  else c.p('caixa', escura, [x, y, z], [larg * 1.4, larg * 0.16, larg * 0.14], rot, 'boca');
  c.boca = true;
}
function _ecosBochecha(c, cor, x, y, z, r, giro){ c.p('esfm', c.mat(cor, { rug:0.6, op:0.8 }), [x, y, z], [r, r * 0.62, r * 0.25], [0, giro || 0, 0], 'bochecha'); }
//<<< FIM DO TRECHO ORIGINAL 77
//>>> TRECHO ORIGINAL 78
function _ecosOlhoUm(c, lado, x, y, z, r, corIris, giro){
  const branco = c.mat('#ffffff', { rug:0.2 }), pupila = c.mat('#14131c', { rug:0.15 }), iris = c.mat(corIris, { rug:0.25 }), brilho = c.mat('#ffffff', { basico:true });
  const simples = c.t === 's';
  const g = c.g('olho' + (lado < 0 ? 'E' : 'D'), [x * lado, y, z], [0, lado * (giro === undefined ? 0.14 : giro), 0], r);
  c.em(g, function(){
    c.p('esfm', branco, [0, 0, 0], [1, 1.1, 0.55], null, 'esclera');
    c.p('esfm', iris, [0, -0.02, 0.42], [0.66, 0.72, 0.18], null, 'iris');
    if(!simples) c.p('esfm', pupila, [0, -0.02, 0.52], [0.36, 0.42, 0.12], null, 'pupila');
    c.p('esfm', brilho, [0.22, 0.28, 0.6], [0.17, 0.17, 0.08], null, 'brilho');
    if(!simples) c.p('esfm', brilho, [-0.2, -0.26, 0.58], [0.08, 0.08, 0.05], null, 'brilho2');
  });
  g.userData.escBase = r; c.olhos.push(g); return g;
}
//<<< FIM DO TRECHO ORIGINAL 78
//>>> TRECHO ORIGINAL 79
function _ecosAnimPrepararV375(g){
  const e = g.userData.ecos, A = { chamas:[], sobr:[], bocas:[], halos:[] }; let n = 0;
  g.traverse(function(o){
    if(!o.isMesh) return; const nm = o.name || '';
    if(/^(chama|topete|costeleta)/.test(nm)){ A.chamas.push({ o:o, rz:o.rotation.z, sy:o.scale.y, ph:n * 1.7 + 0.4 }); n++; }
    else if(nm === 'sobrancelha') A.sobr.push({ o:o, rz:o.rotation.z, lado:o.position.x < 0 ? -1 : 1 });
    else if(nm === 'boca') A.bocas.push({ o:o, sy:o.scale.y });
    else if(nm === 'lanterna_halo') A.halos.push({ o:o, s:o.scale.x });
  });
  e.olhos.forEach(function(o){ if(!o.userData.rotBase) o.userData.rotBase = [o.rotation.x, o.rotation.y]; });
  e.anim = A; return A;
}
function ecosAnimarIdleV375(g, t){
  const e = g && g.userData && g.userData.ecos; if(!e || e.descartado) return false;
  const corpo = g.children[0]; if(!corpo) return false;
  const s = Math.sin(t * 2); corpo.position.y = e.baseY + s * 0.025; corpo.scale.set(1 + s * 0.012, 1 - s * 0.018, 1 + s * 0.012);
  const fase = (t % 3.4), k = fase < 0.16 ? 1 - Math.sin(fase / 0.16 * Math.PI) * 0.93 : 1;
  e.olhos.forEach(function(o){ o.scale.set(o.userData.escBase, o.userData.escBase * k, o.userData.escBase); });
  if(!/[?&]ecosAnimRostoV375=off/.test(location.search)){
    try{
      const A = e.anim || _ecosAnimPrepararV375(g);
      const gx = Math.sin(t * 0.6) * 0.16, gy = Math.sin(t * 0.45) * 0.08;   // olhar passeando
      e.olhos.forEach(function(o){ const b = o.userData.rotBase; if(b){ o.rotation.x = b[0] + gy; o.rotation.y = b[1] + gx; } });
      A.sobr.forEach(function(w){ const q = Math.max(0, Math.sin(t * 0.9 - 0.5)); w.o.rotation.z = w.rz + w.lado * 0.14 * Math.pow(q, 6); });   // sobrancelhas levantam de vez em quando
      A.bocas.forEach(function(w){ w.o.scale.y = w.sy * (1 + Math.sin(t * 2.3) * 0.06); });
      A.chamas.forEach(function(w){ w.o.rotation.z = w.rz + (Math.sin(t * 8 + w.ph) - Math.sin(w.ph)) * 0.1; w.o.scale.y = w.sy * (1 + (Math.sin(t * 11 + w.ph * 1.3) - Math.sin(w.ph * 1.3)) * 0.09); });
      A.halos.forEach(function(w){ w.o.scale.setScalar(w.s * (1 + Math.sin(t * 3) * 0.08)); });
    }catch(_){}
  }
  return true;
}
function ecosContarModeloV375(g){
  let m = 0, tri = 0, geos = new Set(), mats = new Set();
  if(g) g.traverse(function(o){ if(o.isMesh){ m++; geos.add(o.geometry); mats.add(o.material); const q = o.geometry; tri += (q.index ? q.index.count : q.attributes.position.count) / 3; } });
  return { malhas:m, triangulos:Math.round(tri), geometrias:geos.size, materiais:mats.size };
}
//<<< FIM DO TRECHO ORIGINAL 79
//>>> TRECHO ORIGINAL 80
const ECOS_FALAS_V375 = Object.freeze({
  nimbo:Object.freeze(['Oi! Eu... acho que sou um fantasminha. Você não tem medo, tem?', 'Sua luz me deixa mais corajoso. Posso ficar perto?', 'Lembrei de uma memória nossa! Foi a melhor parte do dia.', 'Com você eu não preciso mais ter medo do escuro. Somos o Medo em Dobro!']),
  solu:Object.freeze(['Brilhei um pouquinho! Será que o jardim ainda lembra de mim?', 'Quando você passa, as flores levantam a cabecinha.', 'Eu cresci mais um tiquinho hoje. Obrigado por cuidar de mim!', 'Vamos fazer o vale inteiro florescer? Supernova do Vale, lá vamos nós!']),
  mordisco:Object.freeze(['Nhac? Eu só estava com fome de armadilhas... desculpa!', 'Cristais são tão gostosos! Quer dividir um?', 'Eu cuido das raízes agora. Mordo só o que é perigoso, prometo.', 'Com você eu sou o maior devorador de armadilhas! Banquete do Chefe!']),
  rubi:Object.freeze(['Shh! Não me viu passar, né? Sou rápida demais.', 'Você me acompanha bem. Nada mal para um avatar!', 'Guardei a fivela com carinho. Foi você que me ajudou a achá-la.', 'A Dança Escarlate só funciona em dupla. Pronta?']),
  tinta:Object.freeze(['Glub... digo, oi! Desenhei um mapa só para você.', 'As paredes ficam mais bonitas quando você chega.', 'Cada cor que eu solto conta uma parte da nossa história.', 'Vamos pintar a maré inteira? Maré de Tinta!']),
  glub:Object.freeze(['Blub! As bolhas me protegem, mas estou com um pouquinho de medo.', 'Fico mais calmo quando você está por perto.', 'As colunas de bolhas estão acesas de novo, graças a você!', 'Prisão Borbulhante pronta! Ninguém passa por nós dois.']),
  trovao:Object.freeze(['Eu sou grande, mas tenho medo de falhar... não conta pra ninguém.', 'Você acreditou em mim quando a ponte caiu. Obrigado.', 'Cada pedra que levanto é por um amigo. Por você, levanto duas!', 'Queda do Horizonte? Só se for juntos, pequeno colosso!']),
  faisca:Object.freeze(['Grr... quer dizer, oi. Não mordo, só um pouquinho.', 'Minha chama está mais calma quando você ri.', 'Você me escolheu libertar em vez de me prender. Isso eu nunca esqueço.', 'Erupção Carmesim! Mas só para proteger quem a gente ama.']) });
const ECOS_CONVERSA_CFG_V375 = Object.freeze({ recarga:1.5, duracaoAnim:1.8, maxFala:100 });
const _ECOS_CONV = { chip:null, ultimo:-1e9, conversas:0 };
//<<< FIM DO TRECHO ORIGINAL 80
//>>> TRECHO ORIGINAL 81
const ECOS_NIMBO_CFG_V375 = Object.freeze({ lanterna:Object.freeze([-14, -10]), raioDescobrir:12, raioExaminar:3.5, raioFragmento:1.8, fragRaio:12, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:1.1, intervalo:0.25, falhasMax:5, recompensa:'habilidade:susto_fantasma', vinculoRef:'memorias' });
const _ECOS_NIM = { grupo:null, orbes:[], chip:null, prox:0, t:0, falhas:0, desligado:false, pausa:false, coletas:0, liberacoes:0, criacoes:0 };
const _ecosDescMemo = { b:null, v:true };
//<<< FIM DO TRECHO ORIGINAL 81
//>>> TRECHO ORIGINAL 82
const ECOS_ALBUM_CFG_V375 = Object.freeze({ intervaloMs:1000, falhasMax:5, rotuloEstado:Object.freeze({ hidden:'Escondido', discovered:'Descoberto', rescuing:'Em resgate', unlocked:'Libertado', following:'Libertado', assisting:'Libertado', possessed:'Libertado', resting:'Descansando', temporarilyUnavailable:'Indisponível' }) });
const _ECOS_ALB = { btn:null, painel:null, timer:null, falhas:0, desligado:false, sig:'', aberturas:0, escolhas:0, onKey:null, ultimoMotivo:'' };
const _ecosAlbMemo = { b:null, v:true };
//<<< FIM DO TRECHO ORIGINAL 82
//>>> TRECHO ORIGINAL 83
const FLAG_REFUGIO_V375 = !/[?&]refugio=off/.test(location.search);
/* [v375.150 · ETAPA 11a] ESCALA DO SANTUÁRIO: 3× a área = raio × √3. Calculada UMA vez no carregamento a partir da URL (mesma regra do santuarioBuscaV375: regiões ligadas por padrão). k = fator linear; d = deslocamento radial das regiões (R novo − 20). Desligam: ?santuarioRegioes=off (layout legado), ?santuarioMapa=off, ?santuarioEscala=off. */
const SANT_ESCALA_V375 = (function(){ try{ const b = location.search || '', on = (!/[?&]santuarioRegioes=/.test(b) || /[?&]santuarioRegioes=on/.test(b)) && !/[?&]santuarioMapa=off/.test(b) && !/[?&]santuarioEscala=off/.test(b); const k = on ? Math.sqrt(3) : 1; return Object.freeze({ on:on, k:k, R:20 * k, d:20 * k - 20 }); }catch(e){ return Object.freeze({ on:false, k:1, R:20, d:0 }); } })();
//<<< FIM DO TRECHO ORIGINAL 83
//>>> TRECHO ORIGINAL 84
function refugioLayoutGuardioesV375(ids, cx, cz, raio, desvio){
  const out = [], n = Array.isArray(ids) ? ids.length : 0;
  for(let i = 0; i < n; i++){
    const ang = (desvio || 0) + i * (Math.PI * 2 / n), x = cx + Math.cos(ang) * raio, z = cz + Math.sin(ang) * raio;
    out.push({ id:ids[i], x:x, z:z, ang:ang, rotY:Math.atan2(cx - x, cz - z) });
  }
  return out;
}
function _refugioRotulo(icone, nome, cor){
  try{
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 72; const c = cv.getContext('2d'); if(!c) return null;
    c.fillStyle = 'rgba(20,36,52,0.86)'; c.strokeStyle = cor || '#5fd0ff'; c.lineWidth = 5;
    const r = 24, w = 252, h = 68, x0 = 2, y0 = 2; c.beginPath(); c.moveTo(x0 + r, y0); c.lineTo(x0 + w - r, y0); c.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); c.lineTo(x0 + w, y0 + h - r); c.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); c.lineTo(x0 + r, y0 + h); c.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); c.lineTo(x0, y0 + r); c.quadraticCurveTo(x0, y0, x0 + r, y0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 32px system-ui,sans-serif'; c.fillText(icone + ' ' + nome, 128, 38, 236);
    const tex = new THREE.CanvasTexture(cv); const mat = new THREE.SpriteMaterial({ map:tex, transparent:true, depthWrite:false });
    const sp = new THREE.Sprite(mat); sp.scale.set(2.2, 0.62, 1); sp.name = 'refugio-rotulo-' + nome; return sp;
  }catch(e){ return null; }
}
/* [v375.117 · SANTUÁRIO] ponto do Registro dos Guardiões: perto do pedestal central (raio 2,2; a colisão do pedestal vai até ≈1,65) o avatar vê o botão "📖 Registro dos Guardiões". PURA: refugioPertoDoRegistroV375(x,z,P,raio). */
const GS_REG_V375 = Object.freeze({ raio:2.3 });
const GS_PEDRAS_V375 = Object.freeze([[-15, 9, 1, 0.3], [15, 9, 1.1, -0.2], [-17, -3, 1.2, 0.1], [17, -3, 0.9, 0.5], [-8, -16, 1.15, -0.4], [8, -16, 1, 0.2]]);//<<< FIM DO TRECHO ORIGINAL 84
//>>> TRECHO ORIGINAL 85
function _santCoguCoresV375(){ return [0xff4d4d, 0xff7ac8, 0xffc933, 0xb06cff, 0x35d0c0, 0xff8a3d]; }
function _santManchasV375(O, x, yBase, z, sx, sy, sz, n, sem){   /* manchas brancas = calotas achatadas sobre o chapéu (sem malha nova: vão para a lista cap) */
  for(let i = 0; i < n; i++){ const t = (i / n) * Math.PI * 2 + sem * 1.7, e = 0.5 + ((i * 37 + sem * 11) % 5) * 0.16, ce = Math.cos(e), se = Math.sin(e), r = 0.2 * Math.min(sx, sz) / 1.2;
    O.cap.push({ x:x + Math.cos(t) * ce * sx * 0.97, y:yBase + se * sy * 0.97, z:z + Math.sin(t) * ce * sz * 0.97, sx:r, sy:r * 0.55, sz:r, cor:0xffffff }); } }
function _santArteCorV375(c, on){ if(on){ const h = { h:0, s:0, l:0 }; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * 1.2 + 0.04), Math.min(0.8, h.l * 1.05)); } return c; }
//<<< FIM DO TRECHO ORIGINAL 85
//>>> TRECHO ORIGINAL 86
const _SANT_CEU_V375 = { fundo:null, sol:null, geo:null, mat:null };
function santuarioCeuV375(S){
  const C = _SANT_CEU_V375;
  if(!C.fundo){
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#3fa9f5'); gr.addColorStop(0.45, '#7cd0ff'); gr.addColorStop(0.8, '#c9efff'); gr.addColorStop(1, '#fff1cf'); x.fillStyle = gr; x.fillRect(0, 0, 8, 256);
    C.fundo = new THREE.CanvasTexture(cv); try{ C.fundo.colorSpace = THREE.SRGBColorSpace; }catch(_){}
    const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const y = c2.getContext('2d'), rg = y.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,235,1)'); rg.addColorStop(0.16, 'rgba(255,244,170,1)'); rg.addColorStop(0.2, 'rgba(255,225,120,0.55)'); rg.addColorStop(0.55, 'rgba(255,214,110,0.16)'); rg.addColorStop(1, 'rgba(255,214,110,0)'); y.fillStyle = rg; y.fillRect(0, 0, 128, 128);
    C.sol = new THREE.CanvasTexture(c2); try{ C.sol.colorSpace = THREE.SRGBColorSpace; }catch(_){}
    C.geo = new THREE.IcosahedronGeometry(1, 1); C.mat = new THREE.MeshBasicMaterial({ color:0xffffff, fog:false });
  }
  S.background = C.fundo; S.fog = new THREE.Fog(0xcdeeff, S.fog ? S.fog.near : 120, S.fog ? S.fog.far : 330);
  const dir = new THREE.Vector3(14, 26, 10).normalize().multiplyScalar(420);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map:C.sol, transparent:true, depthWrite:false, depthTest:false, fog:false, blending:THREE.AdditiveBlending })); spr.name = 'santuario-sol-disco'; spr.position.copy(dir); spr.scale.set(150, 150, 1); spr.renderOrder = -10; S.add(spr);
  let sd = 12345; const rnd = function(){ sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const N = 16, P = 5, im = new THREE.InstancedMesh(C.geo, C.mat, N * P), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(); let k = 0;
  for(let i = 0; i < N; i++){
    const a = rnd() * Math.PI * 2, d = 170 + rnd() * 150, cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = 55 + rnd() * 45, tam = 11 + rnd() * 9;
    for(let j = 0; j < P; j++){ const t = (j - (P - 1) / 2), r = tam * (1 - Math.abs(t) * 0.22) * (0.85 + rnd() * 0.3); p.set(cx + t * tam * 0.95, cy + (rnd() - 0.5) * 3 + (1 - Math.abs(t) / 2) * 2, cz + (rnd() - 0.5) * 6); sc.set(r, r * 0.6, r * 0.9); m.compose(p, q, sc); im.setMatrixAt(k++, m); }
  }
  im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.name = 'santuario-nuvens'; S.add(im);
}
//<<< FIM DO TRECHO ORIGINAL 86
//>>> TRECHO ORIGINAL 87
const SANTUARIO_QUEDA_V375 = Object.freeze({ gravidade:24, descidaMax:9, tempoMax:2.0 });
/* PURA → novo estado { y, vy, t, fim }. q = { y, vy, t } (início: vy 0, t 0). dt é limitado a 0,1 s; entradas inválidas → fim:true (recupera). */
function santuarioQuedaAvancarV375(q, dt, chaoY){
  const K = SANTUARIO_QUEDA_V375; if(!q || !Number.isFinite(q.y) || !Number.isFinite(chaoY)) return { y:Number.isFinite(chaoY) ? chaoY : 0, vy:0, t:0, fim:true };
  const d = Number.isFinite(dt) ? Math.min(Math.max(dt, 0), 0.1) : 0, vy = (Number.isFinite(q.vy) ? q.vy : 0) + K.gravidade * d, y = q.y - vy * d, t = (Number.isFinite(q.t) ? q.t : 0) + d;
  return { y:y, vy:vy, t:t, fim:(y < chaoY - K.descidaMax || t >= K.tempoMax) };
}
/* Reaparece no ponto seguro (spawn se inválido) e limpa o estado de pulo. Devolve { x, y, z }. */
function santuarioRecuperarV375(est, spawn){
  const sg = est && est.seguro && Number.isFinite(est.seguro.x) && Number.isFinite(est.seguro.z) ? est.seguro : { x:spawn ? spawn.x : 0, z:spawn ? spawn.z : 0 };
  est.queda = null; est.semChao = false; est.quedas = (est.quedas || 0) + 1; if(Number.isFinite(sg.y)) est.chaoY = sg.y; est.lancY = est.chaoY; return { x:sg.x, y:est.chaoY, z:sg.z };   // [v375.130d] y do ponto seguro quando conhecido
}
//<<< FIM DO TRECHO ORIGINAL 87
//>>> TRECHO ORIGINAL 88
const SANTUARIO_SAIDAS_V375 = Object.freeze([
  Object.freeze({ id:'pontes',    grau:180, nome:'Arquipélago das Pontes', icone:'🌉', cor:0x5fd0ff, estado:'em_breve' }),
  Object.freeze({ id:'bosque',    grau:0,   nome:'Bosque dos Cogumelos',   icone:'🍄', cor:0xff9ad5, estado:'em_breve' }),
  Object.freeze({ id:'penhascos', grau:225, nome:'Penhascos do Vento',     icone:'🌬️', cor:0xffd36a, estado:'em_breve' }),
  Object.freeze({ id:'costa',     grau:315, nome:'Costa dos Cristais',     icone:'💎', cor:0x8fe9ff, estado:'em_breve' }),
  Object.freeze({ id:'ruinas',    grau:135, nome:'Ruínas do Primeiro Guardião', icone:'🗿', cor:0xb9a7ff, estado:'lacrada' })
]);
//<<< FIM DO TRECHO ORIGINAL 88
//>>> TRECHO ORIGINAL 89
const SANTUARIO_PULO_MEDIDO_V375 = Object.freeze({ simplesParado:2.08, simplesAndando:2.52, duploParado:4.16, duploAndando:5.03 });
const SANTUARIO_COSTA_V375 = Object.freeze({
  trilha:Object.freeze({ id:'costa-trilha', t0:1, t1:7, larg:3 }),
  degraus:Object.freeze([ Object.freeze({ id:'costa-plat1', t:10.5, r:1.8, y:1 }), Object.freeze({ id:'costa-duplo', t:16, r:1.8, y:4.4 }), Object.freeze({ id:'costa-mestre', t:22.5, r:3.5, y:4.4 }) ]),
  cristal:Object.freeze({ id:'costa-cristal', r:0.8, altura:3 })
});
//<<< FIM DO TRECHO ORIGINAL 89

export { CENTRO_CHEFE_DRAGAO_ANCIAO, ESCALA_CHEFE_DRAGAO_ANCIAO, RAIO_PATRULHA_CHEFE_DRAGAO, RAIO_ALERTA_CHEFE_DRAGAO, RAIO_DESISTENCIA_CHEFE_DRAGAO, RAIO_FOGO_CHEFE_DRAGAO, RAIO_GARRA_CHEFE_DRAGAO, ALTURA_VOO_CHEFE_DRAGAO, HP_MAX_CHEFE_DRAGAO_ANCIAO, DANO_FOGO_CHEFE_DRAGAO, DANO_GARRA_CHEFE_DRAGAO, COOLDOWN_FOGO_CHEFE_DRAGAO, COOLDOWN_GARRA_CHEFE_DRAGAO, TEMPO_RENASCER_CHEFE_DRAGAO, LIMIAR_FASE2_CHEFE_DRAGAO_ANCIAO, LIMIAR_FASE3_CHEFE_DRAGAO_ANCIAO, RAIO_CAUDA_CHEFE_DRAGAO, DANO_CAUDA_CHEFE_DRAGAO, COOLDOWN_CAUDA_CHEFE_DRAGAO, RAIO_NOVA_FOGO_CHEFE_DRAGAO, DANO_NOVA_FOGO_CHEFE_DRAGAO, COOLDOWN_NOVA_FOGO_CHEFE_DRAGAO, FATOR_COOLDOWN_FOGO_FURIA_CHEFE_DRAGAO, FATOR_VELOCIDADE_VOO_FURIA_CHEFE_DRAGAO, INTERVALO_POUSO_PATRULHA_CHEFE_DRAGAO, DURACAO_POUSO_PATRULHA_CHEFE_DRAGAO, reverterFuriaChefeDragaoAnciao, COOLDOWN_INVESTIDA_OBSCURON, COOLDOWN_INVOCACAO_OBSCURON, COOLDOWN_TELEPORTE_OBSCURON, MAX_LACAIOS_OBSCURON, HP_LACAIO_OBSCURON, MAX_ERRANTES_INVOCADOS_OBSCURON, COOLDOWN_INVOCACAO_ERRANTES_OBSCURON, TEMPO_RENASCER_OBSCURON, LIMIAR_FASE3_OBSCURON, DANO_RAJADA_SOMBRIA_OBSCURON, NUM_PULSOS_RAJADA_SOMBRIA_OBSCURON, INTERVALO_PULSO_RAJADA_SOMBRIA_OBSCURON, COOLDOWN_RAJADA_SOMBRIA_OBSCURON, FATOR_COOLDOWN_INVOCACAO_FURIA_OBSCURON, FATOR_COOLDOWN_TELEPORTE_FURIA_OBSCURON, FATOR_COOLDOWN_ERRANTES_FURIA_OBSCURON, COR_OLHO_OBSCURON_NORMAL, INTENSIDADE_OLHO_OBSCURON_NORMAL, COR_OLHO_OBSCURON_FURIA, INTENSIDADE_OLHO_OBSCURON_FURIA, COR_ORBE_OBSCURON_NORMAL, INTENSIDADE_ORBE_OBSCURON_NORMAL, COR_ORBE_OBSCURON_FURIA, INTENSIDADE_ORBE_OBSCURON_FURIA, COR_MANTO_OBSCURON_NORMAL, COR_MANTO_OBSCURON_FURIA, FATOR_ESCALA_FURIA_OBSCURON, dispararFlashFeedbackPadrao, FREQUENCIA_BASE_SOM_FEEDBACK, _pontoProximoHitscan, distanciaLinhaAtePonto, HP_MAX_DRAGAO, RAIO_ACERTO_DRAGAO, DURACAO_AFUGENTADO_DRAGAO, DANO_FLECHA_INDIO_DRAGAO, ALCANCE_SOCO, DANO_SOCO, COOLDOWN_SOCO, ITEM_SOCO, ALCANCE_FACA, COOLDOWN_FACA, ALCANCE_ESPADA, COOLDOWN_ESPADA, ALCANCE_FACAO, COOLDOWN_FACAO, estadoAnimSoco, ORDEM_PRIORIDADE_ANIMACAO_AVATAR, DURACAO_RECUO_SOCO, DURACAO_AVANCO_SOCO, DURACAO_RETORNO_SOCO, ehNpcAtacavelPorArma, ehIndioCacadorAtacavelPorArma, ehFaunaAtacavelPorArma, ehLoboAtacavelPorArma, materialFlechaArco, bombasArremessadasAtivas, VELOCIDADE_ARREMESSO_BOMBA, GRAVIDADE_ARREMESSO_BOMBA, TEMPO_MAX_ARREMESSO_BOMBA, RAIO_COLISAO_ARREMESSO_BOMBA, DURACAO_COOLDOWN_ARREMESSO_BOMBA, geometriaBombaArremessada, materialBombaArremessada, DANO_IMEDIATO_BOLA_FOGO, DURACAO_QUEIMADURA_FLOR, DANO_POR_SEGUNDO_QUEIMADURA_FLOR, DANO_IMEDIATO_BOLA_GELO, DURACAO_CONGELAMENTO_FLOR, geometriaProjetilElemental, materialBolaFogo, materialBolaGelo, obterTexturaGlowRadial, CONQUISTA_PARA_RECOMPENSA_MOEDAS, CONQUISTA_PARA_RECOMPENSA_DIAMANTES, ALBUM_INTERVALO_DETECCAO_S, ALBUM_COOLDOWN_REENCONTRO_S, _albumVecTmp, _albumEstadoEncontro, FORCA_CONTINUIDADE_CORREDOR_ECOLOGICO_MALIGNO, RAIO_CONTINUIDADE_CORREDOR_ECOLOGICO_MALIGNO, FATOR_CONTINUIDADE_MUDANCA_LEVE_ECOLOGICA_MALIGNO, FATOR_CONTINUIDADE_MUDANCA_FORTE_ECOLOGICA_MALIGNO, LIMIAR_MUDANCA_FORTE_CONTINUIDADE_ECOLOGICA_MALIGNO, FORCA_PRIORIDADE_CONTEXTUAL_DESTINO_ECOLOGICO_MALIGNO, MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, FATOR_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, FORCA_PRIORIDADE_PERSISTENTE_ECOLOGICA_MALIGNO, LIMITE_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, MEIA_VIDA_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, EXPIRACAO_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, LN2_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, LIMIAR_RUIDO_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, INTERVALO_LIMPEZA_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, MAX_LIMPEZA_MEMORIA_PRIORIDADE_CONTEXTUAL_ECOLOGICA_MALIGNO, DURACAO_CONVERGENCIA_CORREDOR_ECOLOGICO_MALIGNO, iniciarConvergenciaCorredorEcologicoMaligno, aplicarConvergenciaCorredorEcologicoMaligno, FORCA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO, DISTANCIA_AMORTECIMENTO_ALVO_ECOLOGICO_MALIGNO, aplicarAmortecimentoEspacialAlvoEcologicoMaligno, LIMITE_OCUPACAO_TERRITORIAL_MALIGNO, MEMORIA_OCUPACAO_TERRITORIAL_MALIGNO, INTERVALO_MEMORIA_OCUPACAO_MALIGNO, DURACAO_MEMORIA_OCUPACAO_MALIGNO, FORCA_MEMORIA_OCUPACAO_MALIGNO, PRESSAO_TERRITORIAL_DINAMICA_MALIGNO, DURACAO_PRESSAO_TERRITORIAL_DINAMICA_MALIGNO, LIMITE_PRESSAO_TERRITORIAL_DINAMICA_MALIGNO, DECAY_PRESSAO_TERRITORIAL_DINAMICA_MALIGNO, PERFIL_MALIGNO_POR_BIOMA, MODIFICADORES_TERRITORIAIS_MALIGNO, REGISTRO_STATUS_EFFECTS, DEFINICOES_STATUS_EFFECTS, registrarTipoStatusEffect, aplicarEfeito, removerEfeito, temEfeito, atualizarStatusEffects, criarModeloErranteBlob, DANO_MACHADO_ERRANTE, RAIO_MACHADO_ERRANTE, RECOMPENSA_MOEDA_ERRANTE_MIN, RECOMPENSA_MOEDA_ERRANTE_MAX, DURACAO_TOCHA, RAIO_TOCHA, RAIO_ZONA_SEGURA_CASA, REGEN_HP_DENTRO_CASA, INTERVALO_REGEN_DENTRO_CASA, DANO_ERRANTE_NPC, RECOMPENSA_XP_MORTE_NPC, MAX_CONSTRUCOES_NPC_ALDEIA, MAX_NOVAS_OCAS_ALDEIA, MAX_NPCS_PRACA_ALDEIA, NPCS_POR_OCA_ESTIMADA, DIST_MINIMA_ENTRE_OCAS, TENTATIVAS_POSICAO_OCA, IDADE_ADOLESCENTE_SEGUNDOS, IDADE_ADULTO_SEGUNDOS, IDADE_IDOSO_SEGUNDOS, variantePorFaseVida, NOMEADO_MORRE_SEM_HERDEIRO, TITULO_CARGO_NOMEADO, nomeExibidoDeHerdeiro, obterElementoMenuContextual, ICONES_MATERIAL_MINERACAO, idRecursoMineracao, TAMANHO_MIN_FATOR_DETRITO, TAMANHO_MAX_FATOR_DETRITO, particulasEscavacao, MATERIAIS_MINERACAO_POR_BIOMA, INTERVALO_SOM_MINERACAO, obterElementoBarraMineracao, mostrarBarraMineracao, esconderBarraMineracao, atualizarPreenchimentoBarraMineracao, SEGREDOS_MECANICOS_MUNDO, geoSegredoMecanico, matSegredoMecanico, segredosMecanicosAtivos, elBotaoModoEditar, elBannerModoEditar, elementosSomenteEdicao, elementosSomenteJogador, elBotaoPicaretaVoxel, elBotaoMinerarVoxel, elBotaoColocarVoxel, dispositivoToque, botaoInteragirToque, iconeInteragirToqueEl, rotuloInteragirToqueEl, prefixoInteracaoEl, ICONES_PREFIXO_INTERACAO_POR_INPUT, MobileInputController, joystickBase, joystickManche, RAIO_JOYSTICK, indicadorCavernaEl, indicadorExocraftEl, indicadorMontariaEl, indicadorInvasaoEl, indicadorEscudoEl, indicadorBuffAtaqueEl, painelBarraHpChefeVerme, barraHpChefeVermePreenchidaEl, valorHpChefeVermeTextoEl, nomeChefeVermeEl, TIPOS_DEMOLIVEIS_MARRETA, reembolsoMarreta, mostrarModalConfirmacao, resolverIK2Ossos, IK_COMPRIMENTO_BRACO_SUP, IK_COMPRIMENTO_ANTEBRACO, VELOCIDADE_LERP_IK_BRACO_VR, relogio, FLOR_SOMBRIA, INTERVALO_LOD_CONSTRUCOES_VILA_380, DISTANCIA_LOD_CONSTRUCOES_VILA_380, EXPANSAO_HUB_PLANO, EXPANSAO_HUB_ETAPA1, ZONAS_ANEL_E3, _suavizarCaminhoE3, _letreiroE3, _estadoE7, _TEXTOS_E7, contarRotasIndependentesCS, analisarRotasCS, _csE4NovaFila, CS_E6_CFG, CS_E6_RAIO_ALVO, criarPoolBolhasE6, CS_E6B_CFG, CS_E6B_PECAS, PBE6, CS_E7_CFG, CS_E8B_CFG, PBE8, _e8VariantesDaVisita, _e8Modelo, arenaChefesPodeEntrar, ARENA_CHEFES_ISO_PROIBIDO, ARENA_CHEFES_ISO_FUNCOES, _arenaChefesSemComentarios, arenaChefesIsoVarrerFuncoes, FLAG_ARENA_C_V375, ARENA_C_CFG, ARENA_C, arenaCEmpurrarV375, arenaCStompV375, arenaDVooFaseV375, arenaDVooAlturaV375, arenaDEsmagaV375, arenaDAlvoV375, arenaDragaoValidarCfg, _arenaDragaoMover, _arenaDragaoCurar, _arenaDragaoAcerta, arenaDragaoPose, arenaObscuronValidarCfg, _arenaObscuronPrender, _arenaObscuronMover, _arenaObscuronCurar, _arenaObscuronAcerta, arenaObscuronGolpearLacaio, arenaObscuronVulneravel, arenaObscuronResumo, arenaObscuronPose, ESPADA_NINJA_ID, ESPADA_NINJA_CFG, MARTELO_ID, MARTELO_CFG, ARCO_EN_CFG, MANOPLA_ID, MANOPLA_CFG, CENARIOS_E10, _M2_FLAGS, _M2_FLAG_CACHE, _m2Flag, _M2_ESQUEMA, MOV_CFG_V375, _m4GanchosNoFonte, _m4Alcance, _m5GanchosNoFonte, _m6GanchosNoFonte, _M8_MODOS, _M8_COR, ECOS_MODELOS_CFG_V375, _ECOS_MOD, _ecosOlhos, _ecosBoca, _ecosBochecha, _ecosOlhoUm, _ecosAnimPrepararV375, ecosAnimarIdleV375, ecosContarModeloV375, ECOS_FALAS_V375, ECOS_CONVERSA_CFG_V375, _ECOS_CONV, ECOS_NIMBO_CFG_V375, _ECOS_NIM, _ecosDescMemo, ECOS_ALBUM_CFG_V375, _ECOS_ALB, _ecosAlbMemo, FLAG_REFUGIO_V375, SANT_ESCALA_V375, refugioLayoutGuardioesV375, _refugioRotulo, GS_REG_V375, GS_PEDRAS_V375, _santCoguCoresV375, _santManchasV375, _santArteCorV375, _SANT_CEU_V375, santuarioCeuV375, SANTUARIO_QUEDA_V375, santuarioQuedaAvancarV375, santuarioRecuperarV375, SANTUARIO_SAIDAS_V375, SANTUARIO_PULO_MEDIDO_V375, SANTUARIO_COSTA_V375 };
concluir('lote-folha-14', __t0);
