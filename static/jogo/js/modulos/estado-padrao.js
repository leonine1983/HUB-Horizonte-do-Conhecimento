// [M5 Etapa 6] Constantes e fábricas do estado padrão. O trecho entre os marcadores é ORIGINAL de modulo-principal.js,
// movido sem alterar a lógica (sha256 no manifesto). Trecho puro: sem dependências e sem reatribuição externa.
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-padrao');
//>>> TRECHO ORIGINAL
const FATOR_ESCALA_MUNDO = 1.05;
// colisão continuam alinhados entre si).
const FATOR_ALTURA_EXTRA_AVATAR = 1.485;
// ESTADO GLOBAL E PERSISTÊNCIA
const CHAVE_SAVE = 'zonas_conhecimento_save_v2';
// 1 moeda = 1 estrela).
const TAXA_DIAMANTE_PARA_ESTRELA = 10;
// dois pontos do arquivo).
const PERFIS_GRAFICOS_NOMES = ['realista', 'media', 'simples', 'ultraleve'];
function estadoPadrao(){
  return {
    versao: 2,
    nome: 'Explorador',
    idJogadorLocal: 'player_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,9),
    qualidadeGrafica: null,
    autoAjustePerformance: true,
    // persistir o mapa inteiro, só este número.
    semente: Math.floor(Math.random()*2147483647),
    // (que viviam em campos separados, `moedas` e `creditos`) foram
    // o saldo real que o jogador já tinha.
    estrelas: 1000 + 1000 * TAXA_DIAMANTE_PARA_ESTRELA,
    saldoBancoEstrelas: 0,
    ultimoDiaRendimentoBanco: -1,
    // (Item 7, ainda pendente).
    manualDragaoEncontrado: false,
    // jogador, não é um dado fixo do catálogo. `tierArmaAntiDragao`
    durabilidadeArmaAntiDragao: 0,
    tierArmaAntiDragao: 1,
    tochaVidaRestante: 0,
    // nasce com a vida no máximo (100%), nunca ferido.
    vida: 100,
    vidaMax: 100,
    // 100% compatíveis.
    itensFabricados: 0,
    quizzesCorretos: 0,
    temporadaQuiz: { atual: 1, acertosNaTemporada: 0 },
    // verificarDesbloqueiosLumi()/escolherVersaoLumi().
    versoesLumiDesbloqueadas: ['inicial'],
    versaoLumiAtiva: 'inicial',
    malignosDerrotadosTotal: 0,
    // comprarItem().
    escolaConstruida: false,
    escolaPosicao: null,
    npcsComCasa: [],
    casaAvatarUid: null,
    // altere uma casa já assumida.
    moradiasCasas: {},
    prestigioConstrucoes: 0,
    // (ativarEscolaConstruida já só chama a cerimônia no `primeiraVez`, mas
    // `npcsComCasa` acima, que impede doar a mesma casa duas vezes).
    cerimoniaEscolaRealizada: false,
    narrativaObscuron: {
      introMostrada: false,
      fragmentosColetados: { logica:false, digital:false, cultura:false, financeira:false, coragem:false },
      epilogoMostrado: false,
      // progresso (comportamento antigo), até entregar.
      fragmentosAceitos: { logica:false, digital:false, cultura:false, financeira:false, coragem:false },
    },
    // depuração.
    perfilJogador: {
      agressividade: 0,
      furtividade: 0,
      previsibilidade: 0,
      ultimaDirecaoFuga: null,
      tempoDesdeUltimaAcao: 0,
      combateAdaptativo: { esquivas:0, bloqueios:0, parries:0, janela:0 }
    },
    mundoVoxelModificado: {},
    tutorialAutoMostradoUmaVez: false,
    acessibilidade: {
      daltonismo: 'nenhum', // 'nenhum' | 'protanopia' | 'deuteranopia' | 'tritanopia'
      altoContraste: false,
      tamanhoFonte: 'm', // 'p' | 'm' | 'g'
      teclasCustom: {},
      // efeitos/voz — ver NPCVoiceManager.setMudo). Default `true` mantém
      // NPCVoiceManager mais abaixo no arquivo.
      vozVilaAtiva: true,
      // atualizarEntidadesInteligentes). Default `false`: por padrão a
      vozAutomaticaAoAvistar: false,
      // 4a] false = HUD normal (padrão). true = liga o "Modo Simples
      // `acessibilidade` (não como campo solto em `estadoJogador`) pelo
      // mesmo motivo de `vozVilaAtiva`/`vozAutomaticaAoAvistar` acima:
      // docks/aumenta botões (`body.hud-simples`) é a 4b, ainda a
      // ainda, por decisão de dividir em passos pequenos.
      hudSimples: false
    },
    configuracaoGlobal: {
      // duplica o campo.
      volumeMestre: 1.0,
      volumeSons: 1.0,      // multiplica masterGainAudio (sons naturais/procedurais)
      volumeMusica: 1.0,    // multiplica gainMusica (mundo) e gainFairytail (quest)
      volumeVozNpc: 1.0,    // multiplica NPCVoiceManager.setVolumeGlobal()
      // Seção Lobos
      permitirDomesticarLobos: true,
      raioAvisoLoboLumi: 10, // metros — era fixo em RAIO_AVISO_LOBO_LUMI
      // Seção Jogabilidade
      dificuldadeGeral: 'normal', // 'facil' | 'normal' | 'dificil'
      autoSaveAtivo: true,
      autoSaveIntervaloMs: 15000, // era fixo (setInterval(salvarEstado,15000))
      // feature real for implementada.
      fasesLuaAtivo: false
    },
    // `construcoesNpcSalvas` e recriada da próxima vez que a aldeia for
    // normalmente, só não sobrevivem a um reload.
    persistirConstrucoesNpc: false,
    // um teste rápido de desempenho).
    construcoesNpcSalvas: {},
    // ver `novasOcasSalvas` abaixo pra detalhe de por que ele não persiste.
    expansaoOcasPorPopulacao: false,
    expansaoOcasPorCasais: false,
    // por NPCs ({ x, y, z, rotY }), análogo a `construcoesNpcSalvas` mas
    novasOcasSalvas: {},
    errantesDerrotados: { total: 0, alienado: 0, conspiracionista: 0, toxico: 0, blob: 0, fantasma: 0, corruptor: 0 },
    nivel: 1,
    xp: 0,
    pontosAtributo: 0,
    pontosTalento: 0,
    atributos: { vigor: 0, forca: 0, destreza: 0 },
    talentos: [],
    especializacaoEquipamento: { corpo: { xp:0, nivel:0 }, distancia: { xp:0, nivel:0 }, guardiao: { xp:0, nivel:0 } },
    favoritos: [],
    recentes: [],
    // grupo `oculosAvatarGrupo` (óculos sempre existiram no modelo desde
    // `av.estiloCalca || 'calca'` espalhado pelo código); "bermuda" na
    // este campo continuam calça comprida (fallback `|| 'calca'` nos
    // pontos de leitura, intocado).
    // tem um item `roupa_padrao`/"Ciano Padrão"/`#2fd1c6` que todo
    // personagem novo já possui via `itensComprados` abaixo; como o novo
    avatar: { corPele:'#e0a978', corRoupa:'#8c8c8c', corCalca:'#c9b28a', estiloCalca:'shorts', acessorio:'nenhum', oculosVisivel:true, corArmacaoOculos:'#2a2a2a', corMunhequeira:'#2a2a2a', escalaBarriga:1, escalaPescoco:1, escalaOmbros:1, escalaQuadril:1, escalaCabeca:1, escalaBoca:1, escalaNariz:1, escalaOlhos:1, alturaOlhos:0, escalaOculos:1, escalaBracoSuperior:1, escalaAntebraco:1, escalaMao:1, escalaCoxa:1, escalaCanela:1, escalaPe:1,
      // espelhada num `Set` só por performance de `.has()`, ver
      // `acessoriosDesbloqueadosPremium` global perto de
      // `editorAvatarAberto`); versoesAvatar = histórico de "Salvar
      saldoEstrelas: 250, acessoriosDesbloqueadosPremium: [], versoesAvatar: [],
      pose: 'tpose',
      // `pose`, não afeta o avatar real no mundo).
      // inicial de um personagem novo mudou.
      // tratamento já dado ao corCabelo na Etapa C.
      corCabelo: '#6b4226', corSapato: '#e8ddc7', expressao: 'neutro',
      // idêntica em carregarEstado()).
      corBolsaTransversal: '#5c3f2e',
      // espírito arquitetural de `pose`/`expressao`: só afeta a PRÉVIA 3D
      // diferente do slot único `acessorio` (chapeu/boné/coroa, sistema
      acessoriosPremiumEquipados: {},
      dinamica: null },
    itensComprados: ['roupa_padrao','pele_padrao','acessorio_nenhum'],
    mundoColocado: [],
    inventario: [
      { id:'blocos_logica', icone:'🧩', qtd:3 },
      { id:'scanner_fontes', icone:'🔎', qtd:1 },
      { id:'calculadora', icone:'💹', qtd:2 }
    ],
    // 0 = capacidade inicial (ver MOCHILA_CAPACIDADE_INICIAL); cada ponto
    // soma MOCHILA_SLOTS_POR_UPGRADE slots, até MOCHILA_MAX_NIVEL.
    mochilaNivel: 0,
    mochilaAbertaAlgumaVez: false,
    squad: ['Explorador'],
    zonasVisitadas: [],
    // (`||[]` nos usos) já usado em zonasVisitadas, sem migração explícita
    // necessária pra saves antigos.
    zonasTematicasDescobertas: [],
    // do Portal do Topo da Montanha pela 1ª vez (ver
    eventoPortalMontanhaLiberado: false,
    posicaoHub: { x:0, y:0, z:18 },
    modoCamera: 'terceira',
    areasExploradas: [],
    missoes: {},
    armaEquipada: null,
    ferramentaEquipada: null,
    // recalculável.
    hotbar: new Array(5).fill(null),
    hotbarSelecionado: 0,
    vila: {
      populacao: 12,
      npcs: [],
      casas: [],
      fogueirasAcesas: true,
      ultimoNascimento: 0
    },
    cofreMaligno: { moedas: 0, diamantes: 0 },
    roboQuiz: { ativo: true, timerReaparecer: 0, posX: 0, posZ: 0, ultimaPerguntaIdx: -1 },
    escavacoes: {},
    // Moradia própria: cada casa comprada (identificada pelo seu `uid` em
    interiores: {},
    tesourosColetados: [],
    baus4LColetados: [],
    segredosDescobertos: [],
    gatilhosMundoAtivados: [],
    dungeonsConcluidas: [],
    enciclopediaDescoberta: [],
    bibliotecaDescoberta: [],
    nomesAldeias: {},
    ecologia: { v: 1, rancores: [], estruturas: [] }, // [ECO E04.1/E06.1] memória ecológica persistente (rancor por aldeia)
    batalhasIndiosVencidas: 0,
    // carregarEstado().
    portaisJogador: [],
    // antigos).
    memoriaNPCs: {},
    // carregarEstado() (mesmo padrão dos campos acima).
    localSalvo: null,
    // localSalvo, acima).
    temMontaria: false,
    temMontariaJacare: false, // NOVO — Etapa 12 (Montaria no Jacaré), mesmo padrão de temMontaria acima
    temMontariaDragao: false,
    nomeMontaria: 'Trovão',
    marcosDescobertos: [],
    ultimoLoginData: null,
    sequenciaLogin: 0,
    loginBonusColetadoHoje: false,
    missoesDiarias: {},
    dataMissoesDiarias: null,
    dataUltimaInvasao: null,
    // padrão de ultimoLoginData/sequenciaLogin, acima).
    streakDiasConsecutivos: 0,
    marcosStreakColetados: [],
    // tinha sido persistido — era só uma variável de módulo (`let
    // diaAtualJogo = 0`, ver seção CÉU VIVO), então TODO recarregamento da
    // portaisJogador/memoriaNPCs/localSalvo acima).
    diaAtualJogo: 0,
    conquistasDesbloqueadas: [],
    cartasPostaisRecebidas: [],
    // desatualizar.
    placaresRecebidos: [],
    // "Flagelo dos Chefes" abaixo.
    dragaoAnciaoDerrotadoVezes: 0,
    obscuronDerrotadoVezes: 0,
    // padrão de id já usado por esses sistemas — ver
    // (arvoresMundoEstados) sem nenhuma mudança.
     // igual DADOS_ENCICLOPEDIA/CATALOGO_GALERIA).
    seresMortosPermanente: {},
    idadeNpcsNomeados: {},
    herdeirosNomeados: {},
    // (o `id` — cargo/casa/missão/Fragmento — nunca muda; só nome exibido e gênero do corpo).
    nomeadosSucedidos: {},
    vagasNomeados: {},
    albumPersonagens: {},
    cristaisColetados: 0,
    moedasTotalColetadas: 0,
    // volta na jaula quem já passou dessa fase.
    tutorialAtivo: true,
    modoHardcore: false,
    fogueirasAcesas: [],
    // Dragão chocável. `adquirido` = se o jogador já pegou o ovo no
    // (contador 0-7) e `ultimoDiaAquecido` (dia de jogo, `diaAtualJogo`,
    // confirmado em `ultimoDiaRendimentoBanco`, evita aquecer 2x no
    ovoDragao: { adquirido: false, diasAquecendo: 0, ultimoDiaAquecido: -1, chocado: false },
    // `mundos` guarda progresso POR MUNDO (chave = mundoId), cada um com
    // que misturaria fases de mundos diferentes. `insigniasPermitidas` de
    // frente: reservar espaço, sem implementar ainda).
    progressoFases: {
      faseAtualId: null,
      mundos: {} // preenchido sob demanda: { [mundoId]: { fasesConcluidas: [] } }
    },
    // já existente. Preenchido sob demanda por
    // original do Rogério: "A CAVERNA TEM MEMÓRIA").
    cavernas: {}, // preenchido sob demanda: { [indice]: estadoCavernaPadrao() }
    cavernasSubmersas: {}
  };
}
// Formato de uma entrada de `estadoJogador.cavernas[indice]`. Espelha a
// estrutura `estadoCaverna` pedida na seção 3 do prompt original do
function estadoCavernaPadrao(){
  return {
    visitas: 0,
    nivelAmeaca: 0, // 0=exploração, sobe conforme a seção 8 do prompt original
    melhorNivelAlcancado: 0,
    desafiosConcluidos: [], // ids de desafiosAmbientais já vencidos ao menos uma vez
    recompensasDescobertas: [], // ids de baús/recompensas únicas já encontradas
    criaturasDesbloqueadas: [], // ids de criaturas já encontradas ao menos uma vez
    entradasDescobertas: [], // ids das bocas físicas (A/B) já usadas pelo jogador
    saidaDescoberta: false,
    sementesGeracao: [] // histórico de sementes já usadas (permite reproduzir uma visita específica se necessário)
  };
}

//<<< FIM DO TRECHO ORIGINAL
export { FATOR_ESCALA_MUNDO, FATOR_ALTURA_EXTRA_AVATAR, CHAVE_SAVE, TAXA_DIAMANTE_PARA_ESTRELA, PERFIS_GRAFICOS_NOMES,
         estadoPadrao, estadoCavernaPadrao };
concluir('estado-padrao', __t0);
