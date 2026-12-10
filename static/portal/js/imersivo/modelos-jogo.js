// GERADO por tools/gerar_modelos_portal.js — não editar à mão.
// Origem: jogo_original/HUB_ECO_E33_leve.html (sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53)
/* eslint-disable */
export function criarModelos(THREE) {
const BASE_Y_NUVEM_CASTELO = 0;
const grupoNuvemCastelo = { add() {} };
const criarSpriteTexto = () => new THREE.Object3D();
const cena = { add() {} };
const camera = new THREE.PerspectiveCamera();

const FATOR_ESCALA_MUNDO = 1.05;

const CHAVE_SAVE = 'zonas_conhecimento_save_v2';

const TAXA_DIAMANTE_PARA_ESTRELA = 10;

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

function carregarEstado(){
  try{
    const bruto = localStorage.getItem(CHAVE_SAVE);
    if(!bruto) return estadoPadrao();
    const dados = JSON.parse(bruto);
    // Garantir que os novos campos existam
    if (!dados.roboQuiz) dados.roboQuiz = { ativo: true, timerReaparecer: 0, posX: 0, posZ: 0, ultimaPerguntaIdx: -1 };
    // ANTES desta versão (ou seja, todo `dados` vindo de
    // padrão defensivo já usado pelas migrações de `avatar` abaixo.
    if (typeof dados.tutorialAtivo !== 'boolean') dados.tutorialAtivo = false;
    // outras migrações desta função.
    if (typeof dados.modoHardcore !== 'boolean') dados.modoHardcore = false;
    if (typeof dados.eventoPortalMontanhaLiberado !== 'boolean') dados.eventoPortalMontanhaLiberado = false;
    if (!Array.isArray(dados.fogueirasAcesas)) dados.fogueirasAcesas = [];
    // tiveram este campo.
    if (!dados.ovoDragao || typeof dados.ovoDragao !== 'object') dados.ovoDragao = { adquirido: false, diasAquecendo: 0, ultimoDiaAquecido: -1 };
    if (typeof dados.ovoDragao.adquirido !== 'boolean') dados.ovoDragao.adquirido = false;
    if (typeof dados.ovoDragao.diasAquecendo !== 'number') dados.ovoDragao.diasAquecendo = 0;
    if (typeof dados.ovoDragao.ultimoDiaAquecido !== 'number') dados.ovoDragao.ultimoDiaAquecido = -1;
    // tiveram este campo.
    if (typeof dados.ovoDragao.chocado !== 'boolean') dados.ovoDragao.chocado = false;
    if (typeof dados.temMontariaDragao !== 'boolean') dados.temMontariaDragao = false;
    // consistência com as migrações acima).
    if (typeof dados.cerimoniaEscolaRealizada !== 'boolean') dados.cerimoniaEscolaRealizada = false;
    // Modo Deus dentro de `avatar` (óculos sempre existiam no modelo
    // corPele/corRoupa/acessorio já salvos.
    if (!dados.avatar || typeof dados.avatar !== 'object') dados.avatar = { corPele:'#e0a978', corRoupa:'#2fd1c6', acessorio:'nenhum' };
    if (typeof dados.avatar.oculosVisivel !== 'boolean') dados.avatar.oculosVisivel = true;
    if (typeof dados.avatar.corArmacaoOculos !== 'string') dados.avatar.corArmacaoOculos = '#2a2a2a';
    if (typeof dados.avatar.corMunhequeira !== 'string') dados.avatar.corMunhequeira = '#2a2a2a';
    if (typeof dados.avatar.corCalca !== 'string') dados.avatar.corCalca = '#2c3a4d';
    if (typeof dados.avatar.escalaBarriga !== 'number') dados.avatar.escalaBarriga = 1;
    if (typeof dados.avatar.escalaPescoco !== 'number') dados.avatar.escalaPescoco = 1;
    if (typeof dados.avatar.escalaOmbros !== 'number') dados.avatar.escalaOmbros = 1;
    if (typeof dados.avatar.escalaQuadril !== 'number') dados.avatar.escalaQuadril = 1;
    if (typeof dados.avatar.escalaCabeca !== 'number') dados.avatar.escalaCabeca = 1;
    if (typeof dados.avatar.escalaBoca !== 'number') dados.avatar.escalaBoca = 1;
    if (typeof dados.avatar.escalaNariz !== 'number') dados.avatar.escalaNariz = 1;
    if (typeof dados.avatar.escalaOlhos !== 'number') dados.avatar.escalaOlhos = 1;
    if (typeof dados.avatar.alturaOlhos !== 'number') dados.avatar.alturaOlhos = 0;
    if (typeof dados.avatar.escalaOculos !== 'number') dados.avatar.escalaOculos = 1;
    if (typeof dados.avatar.escalaBracoSuperior !== 'number') dados.avatar.escalaBracoSuperior = 1;
    if (typeof dados.avatar.escalaAntebraco !== 'number') dados.avatar.escalaAntebraco = 1;
    if (typeof dados.avatar.escalaMao !== 'number') dados.avatar.escalaMao = 1;
    if (typeof dados.avatar.escalaCoxa !== 'number') dados.avatar.escalaCoxa = 1;
    if (typeof dados.avatar.escalaCanela !== 'number') dados.avatar.escalaCanela = 1;
    if (typeof dados.avatar.escalaPe !== 'number') dados.avatar.escalaPe = 1;
    // salvo (corPele, escalas, etc.).
    if (typeof dados.avatar.saldoEstrelas !== 'number') dados.avatar.saldoEstrelas = 250;
    if (!Array.isArray(dados.avatar.acessoriosDesbloqueadosPremium)) dados.avatar.acessoriosDesbloqueadosPremium = [];
    if (!Array.isArray(dados.avatar.versoesAvatar)) dados.avatar.versoesAvatar = [];
    // editor — mesmo padrão defensivo acima.
    if (typeof dados.avatar.pose !== 'string') dados.avatar.pose = 'tpose';
    // acima.
    if (typeof dados.avatar.corCabelo !== 'string') dados.avatar.corCabelo = '#2b1b12';
    if (typeof dados.avatar.corSapato !== 'string') dados.avatar.corSapato = '#1c1c1c';
    if (typeof dados.avatar.expressao !== 'string') dados.avatar.expressao = 'neutro';
    // estadoPadrao()).
    if (typeof dados.avatar.corBolsaTransversal !== 'string') dados.avatar.corBolsaTransversal = '#5c3f2e';
    // equipada, sem afetar `acessorio` (slot único antigo) nem
    // `acessoriosDesbloqueadosPremium` (o que já foi comprado continua
    // comprado — só o que está EQUIPADO agora é que zera).
    if (!dados.avatar.acessoriosPremiumEquipados || typeof dados.avatar.acessoriosPremiumEquipados !== 'object' || Array.isArray(dados.avatar.acessoriosPremiumEquipados)) {
      dados.avatar.acessoriosPremiumEquipados = {};
    }
    // não têm temporadaQuiz — nasce sempre na Temporada 1, sem acertos.
    if (!dados.temporadaQuiz || typeof dados.temporadaQuiz !== 'object' || typeof dados.temporadaQuiz.atual !== 'number') {
      dados.temporadaQuiz = { atual: 1, acertosNaTemporada: 0 };
    }
    if (!dados.escavacoes) dados.escavacoes = {};
    // [ALTERADO — 22-9-26] Pedido do Rogério: "apague todos os buracos
    // rasos, preciso ver como o jogo está sem nenhuma interferência do
    // MUITO profundas (< -3.5, a marca das craveras de caverna), pra não
    // arriscar apagar terraplanagem legítima do jogador feita com a
    // multiferramenta. Agora, a pedido explícito, zera `escavacoes` por
    // completo (rasas e profundas), pra carregar o terreno 100% original,
    // sem nenhum buraco cavado em nenhuma sessão anterior. Flag nova
    // (`_migracaoLimparTodasEscavacoesV2_397`) em vez de reusar a antiga,
    // pra rodar de novo mesmo em saves que já tinham passado pela
    // migração anterior (que só limpava as profundas).
    if (!dados._migracaoLimparTodasEscavacoesV2_397) {
      dados.escavacoes = {};
      dados._migracaoRemoverCrateraCaverna397 = true; // mantém a flag antiga marcada, coerente (superset já aplicado)
      dados._migracaoLimparTodasEscavacoesV2_397 = true;
    }
    // [NOVO v307 — proteção para o Terreno Voxel Destrutível, Fase 6]
    // Saves salvos antes da Fase 1 (v301) não têm este campo. Antes desta
    // sessão isso já era um risco silencioso (registrarModificacaoVoxel,
    // Fase 3, grava direto em estadoJogador.mundoVoxelModificado[chave]
    // sem checar); agora a Fase 6 também LÊ o campo logo na carga da
    // página (ver colunasVoxelModificadas) — motivo suficiente para
    // corrigir aqui, na mesma migração defensiva já usada para os outros
    // campos desta função.
    if (!dados.mundoVoxelModificado || typeof dados.mundoVoxelModificado !== 'object') dados.mundoVoxelModificado = {};
    if (!dados.interiores) dados.interiores = {};
    if (!dados.tesourosColetados) dados.tesourosColetados = [];
    if (!Array.isArray(dados.baus4LColetados)) dados.baus4LColetados = [];
    if (!Array.isArray(dados.enciclopediaDescoberta)) dados.enciclopediaDescoberta = [];
    if (!Array.isArray(dados.bibliotecaDescoberta)) dados.bibliotecaDescoberta = []; // NOVO (sessão #21)
    if (!dados.nomesAldeias || typeof dados.nomesAldeias !== 'object') dados.nomesAldeias = {}; // NOVO (sessão #29)
    // [ECO E04.1] migração/sanitização defensiva: save antigo (sem o campo) ou corrompido nunca derruba o carregamento
    try{
      const _ec = dados.ecologia;
      if(!_ec || typeof _ec !== 'object' || Array.isArray(_ec) || _ec.v !== 1 || !Array.isArray(_ec.rancores)) dados.ecologia = { v: 1, rancores: [], estruturas: [] };
      else dados.ecologia = { v: 1, rancores: _ec.rancores.filter(function(r){ return r && typeof r === 'object' && typeof r.chave === 'string' && r.chave.length > 0 && r.chave.length < 200 && Number.isFinite(r.desde) && Number.isFinite(r.ultimo); }).slice(0, 200).map(function(r){
        return { chave: r.chave, gravidade: Math.max(1, Math.min(5, Math.round(+r.gravidade) || 1)), desde: r.desde, ultimo: r.ultimo, golpes: Math.max(1, Math.min(999, Math.round(+r.golpes) || 1)), tipo: String(r.tipo || '').slice(0, 40) };
      }), estruturas: (Array.isArray(_ec.estruturas) ? _ec.estruturas.filter(function(r){ return r && typeof r === 'object' && typeof r.chave === 'string' && r.chave.length > 0 && r.chave.length < 200 && Number.isFinite(r.x) && Number.isFinite(r.z) && Number.isFinite(r.ate); }).slice(0, 100).map(function(r){ return { chave: r.chave, x: r.x, z: r.z, ate: r.ate }; }) : []) }; // [ECO E06.1]
    }catch(_eEco){ dados.ecologia = { v: 1, rancores: [], estruturas: [] }; }
    if (typeof dados.idJogadorLocal !== 'string' || !dados.idJogadorLocal) {
      dados.idJogadorLocal = 'player_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,9);
    }
    if (!dados.moradiasCasas || typeof dados.moradiasCasas !== 'object' || Array.isArray(dados.moradiasCasas)) dados.moradiasCasas = {};
    if (typeof dados.batalhasIndiosVencidas !== 'number') dados.batalhasIndiosVencidas = 0; // NOVO (v50)
    if (!Array.isArray(dados.conquistasDesbloqueadas)) dados.conquistasDesbloqueadas = []; // NOVO (v267)
    if (typeof dados.dragaoAnciaoDerrotadoVezes !== 'number') dados.dragaoAnciaoDerrotadoVezes = 0; // NOVO (v267)
    if (typeof dados.obscuronDerrotadoVezes !== 'number') dados.obscuronDerrotadoVezes = 0; // NOVO (v267)
    if (typeof dados.semente !== 'number' || !isFinite(dados.semente)) dados.semente = Math.floor(Math.random()*2147483647);
    // NOVO (contador de cristais coletados, sessão 21-8-26): saves antigos
    // não têm este campo — nasce em 0, sem migração de dados retroativa
    // (não dá pra saber quantos cristais o jogador já pegou antes deste
    // contador existir).
    if (typeof dados.cristaisColetados !== 'number' || !isFinite(dados.cristaisColetados)) dados.cristaisColetados = 0;
    // NOVO (marco de 1000 moedas, sessão 23-8-26): saves antigos não têm
    // este campo — nasce em 0, mesma lógica de migração do contador de
    // cristais logo acima (sem retroatividade).
    if (typeof dados.moedasTotalColetadas !== 'number' || !isFinite(dados.moedasTotalColetadas)) dados.moedasTotalColetadas = 0;
    // NOVO (v177 — Mochila): saves anteriores a esta sessão não têm
    // mochilaNivel — assume nível 0 (capacidade inicial), sem impacto nos
    // itens já guardados (o teto só bloqueia adicionar um TIPO NOVO).
    if (typeof dados.mochilaNivel !== 'number' || !isFinite(dados.mochilaNivel) || dados.mochilaNivel < 0) dados.mochilaNivel = 0;
    // Migração de saves com hotbar de 9 slots (versões v171-v209) para 5
    // slots (Fase 4, pedido do usuário): preservamos apenas os itens dos
    // slots 1-5; itens que estavam nos slots 6-9 são perdidos de propósito
    // (decisão confirmada com o usuário — não movemos para a mochila).
    // Também cobre o caso mais antigo ainda (migração 5→9 de antes desta
    // sessão), já que o resultado final é sempre um array de 5 posições.
    if (!Array.isArray(dados.hotbar)) dados.hotbar = new Array(5).fill(null);
    else if (dados.hotbar.length !== 5) {
      const antiga = dados.hotbar;
      dados.hotbar = new Array(5).fill(null);
      for (let i = 0; i < antiga.length && i < 5; i++) dados.hotbar[i] = antiga[i];
    }
    // válido/sentinela para "nenhum dos 5 slots numerados selecionado —
    // luva de boxe (soco) ativa" (ver equiparSoco()). Sem este ajuste,
    // todo save que fosse fechado com o soco selecionado voltaria pro
    // slot 0 ao recarregar a página.
    if (typeof dados.hotbarSelecionado !== 'number' || dados.hotbarSelecionado < -1 || dados.hotbarSelecionado > 4) dados.hotbarSelecionado = 0;
    // Migração de saves anteriores à hotbar: se o save antigo já tinha
    // armaEquipada/ferramentaEquipada mas a hotbar veio vazia (save pré-hotbar),
    // colocamos o que já estava equipado no slot 0 para não "perder" o item
    // que o jogador já tinha selecionado antes desta sessão.
    if (dados.hotbar.every(s => s === null)) {
      if (dados.armaEquipada) dados.hotbar[0] = dados.armaEquipada;
      else if (dados.ferramentaEquipada) dados.hotbar[0] = dados.ferramentaEquipada;
    }
    // antes desta versão têm `moedas` (🪙) e `creditos` (💎, nome
    // histórico enganoso — sempre foi diamantes) como campos separados.
    // Migração defensiva: se o save ainda não tem `estrelas`, funde os
    // dois pela taxa fixa (TAXA_DIAMANTE_PARA_ESTRELA = 10, decisão do
    // usuário) e faz o mesmo com o saldo do banco. Campos antigos não
    // são apagados do JSON (ficam como dado morto, inofensivo) — só
    // deixam de ser lidos/escritos pelo resto do jogo a partir daqui.
    if (typeof dados.estrelas !== 'number' || !isFinite(dados.estrelas)) {
      const moedasAntigas = typeof dados.moedas === 'number' ? dados.moedas : 1000;
      const diamantesAntigos = typeof dados.creditos === 'number' ? dados.creditos : 1000;
      dados.estrelas = moedasAntigas + diamantesAntigos * TAXA_DIAMANTE_PARA_ESTRELA;
    }
    if (typeof dados.saldoBancoEstrelas !== 'number' || !isFinite(dados.saldoBancoEstrelas)) {
      const bancoMoedasAntigo = typeof dados.saldoBancoMoedas === 'number' ? dados.saldoBancoMoedas : 0;
      const bancoDiamantesAntigo = typeof dados.saldoBancoDiamantes === 'number' ? dados.saldoBancoDiamantes : 0;
      dados.saldoBancoEstrelas = bancoMoedasAntigo + bancoDiamantesAntigo * TAXA_DIAMANTE_PARA_ESTRELA;
    }
    // NOVO (Etapa 1): migração de saves anteriores ao sistema de vida/HP.
    if (typeof dados.vidaMax !== 'number' || !isFinite(dados.vidaMax) || dados.vidaMax <= 0) dados.vidaMax = 100;
    if (typeof dados.vida !== 'number' || !isFinite(dados.vida)) dados.vida = dados.vidaMax;
    dados.vida = Math.max(0, Math.min(dados.vida, dados.vidaMax));
    // NOVO (Etapa 2 — Progressão, v162): migração de saves anteriores ao
    // sistema de nível/XP/atributos/talentos.
    if (typeof dados.nivel !== 'number' || !isFinite(dados.nivel) || dados.nivel < 1) dados.nivel = 1;
    if (typeof dados.xp !== 'number' || !isFinite(dados.xp) || dados.xp < 0) dados.xp = 0;
    if (typeof dados.pontosAtributo !== 'number' || !isFinite(dados.pontosAtributo)) dados.pontosAtributo = 0;
    if (typeof dados.pontosTalento !== 'number' || !isFinite(dados.pontosTalento)) dados.pontosTalento = 0;
    if (!dados.atributos || typeof dados.atributos !== 'object') dados.atributos = { vigor:0, forca:0, destreza:0 };
    else { for (const k of ['vigor','forca','destreza']) if (typeof dados.atributos[k] !== 'number') dados.atributos[k] = 0; }
    if (!Array.isArray(dados.talentos)) dados.talentos = [];
    if(!dados.especializacaoEquipamento || typeof dados.especializacaoEquipamento !== 'object') dados.especializacaoEquipamento = {};
    for(const chave of ['corpo','distancia','guardiao']){
      if(!dados.especializacaoEquipamento[chave] || typeof dados.especializacaoEquipamento[chave] !== 'object') dados.especializacaoEquipamento[chave] = {xp:0,nivel:0};
      const m=dados.especializacaoEquipamento[chave];
      if(typeof m.xp !== 'number' || !isFinite(m.xp) || m.xp < 0) m.xp=0;
      if(typeof m.nivel !== 'number' || !isFinite(m.nivel) || m.nivel < 0) m.nivel=0;
      m.nivel=Math.min(5,Math.floor(m.nivel));
    }
    // NOVO (Etapa 7 — Acessibilidade, v168): migração de saves anteriores,
    // mesmo padrão de `atributos` acima — garante as 4 subchaves mesmo se
    // o save só tiver algumas (ex.: editado manualmente ou de uma versão
    // futura que adicione mais campos).
    if (!dados.acessibilidade || typeof dados.acessibilidade !== 'object') {
      dados.acessibilidade = { daltonismo:'nenhum', altoContraste:false, tamanhoFonte:'m', teclasCustom:{}, vozVilaAtiva:true, vozAutomaticaAoAvistar:false, hudSimples:false };
    } else {
      if (typeof dados.acessibilidade.daltonismo !== 'string') dados.acessibilidade.daltonismo = 'nenhum';
      if (typeof dados.acessibilidade.altoContraste !== 'boolean') dados.acessibilidade.altoContraste = false;
      if (typeof dados.acessibilidade.tamanhoFonte !== 'string') dados.acessibilidade.tamanhoFonte = 'm';
      if (!dados.acessibilidade.teclasCustom || typeof dados.acessibilidade.teclasCustom !== 'object') dados.acessibilidade.teclasCustom = {};
      // NOVO: migração da opção de voz da vila (mesmo padrão das linhas acima).
      if (typeof dados.acessibilidade.vozVilaAtiva !== 'boolean') dados.acessibilidade.vozVilaAtiva = true;
      // default false, mesmo padrão das demais.
      if (typeof dados.acessibilidade.vozAutomaticaAoAvistar !== 'boolean') dados.acessibilidade.vozAutomaticaAoAvistar = false;
      // mesmo padrão defensivo das linhas acima, default false (saves
      // antigos nunca tiveram essa opção, então nascem com o HUD normal).
      if (typeof dados.acessibilidade.hudSimples !== 'boolean') dados.acessibilidade.hudSimples = false;
    }
    // anteriores, mesmo padrão defensivo de `acessibilidade` acima.
    const PADRAO_CONFIG_GLOBAL = { volumeMestre:1.0, volumeSons:1.0, volumeMusica:1.0, volumeVozNpc:1.0, permitirDomesticarLobos:true, raioAvisoLoboLumi:10, dificuldadeGeral:'normal', autoSaveAtivo:true, autoSaveIntervaloMs:15000, fasesLuaAtivo:false };
    if (!dados.configuracaoGlobal || typeof dados.configuracaoGlobal !== 'object') {
      dados.configuracaoGlobal = Object.assign({}, PADRAO_CONFIG_GLOBAL);
    } else {
      for (const chaveNum of ['volumeMestre','volumeSons','volumeMusica','volumeVozNpc','raioAvisoLoboLumi','autoSaveIntervaloMs']) {
        if (typeof dados.configuracaoGlobal[chaveNum] !== 'number' || isNaN(dados.configuracaoGlobal[chaveNum])) dados.configuracaoGlobal[chaveNum] = PADRAO_CONFIG_GLOBAL[chaveNum];
      }
      for (const chaveBool of ['permitirDomesticarLobos','autoSaveAtivo','fasesLuaAtivo']) {
        if (typeof dados.configuracaoGlobal[chaveBool] !== 'boolean') dados.configuracaoGlobal[chaveBool] = PADRAO_CONFIG_GLOBAL[chaveBool];
      }
      if (!['facil','normal','dificil'].includes(dados.configuracaoGlobal.dificuldadeGeral)) dados.configuracaoGlobal.dificuldadeGeral = 'normal';
    }
    // NOVO (v200): migração de saves anteriores à opção de persistência de
    // construções de NPC — desligada por padrão, mesmo comportamento de
    // quem nunca viu essa opção.
    if (typeof dados.persistirConstrucoesNpc !== 'boolean') dados.persistirConstrucoesNpc = false;
    if (!dados.construcoesNpcSalvas || typeof dados.construcoesNpcSalvas !== 'object') dados.construcoesNpcSalvas = {};
    // migração de saves anteriores — liga por padrão, mesmo valor de
    // estadoPadrao().
    if (typeof dados.autoAjustePerformance !== 'boolean') dados.autoAjustePerformance = true;
    // NOVO (v201): migração equivalente para as novas ocas habitáveis
    // construídas por NPC — saves de antes desta versão ganham os campos
    // com valor padrão (gatilhos desligados, dicionário vazio), sem
    // mudança de comportamento pra quem já tinha save.
    if (typeof dados.expansaoOcasPorPopulacao !== 'boolean') dados.expansaoOcasPorPopulacao = false;
    if (typeof dados.expansaoOcasPorCasais !== 'boolean') dados.expansaoOcasPorCasais = false;
    if (!dados.novasOcasSalvas || typeof dados.novasOcasSalvas !== 'object') dados.novasOcasSalvas = {};
    // NOVO (persistência de derrotas de Errantes, pedido confirmado com
    // Rogério logo após a Etapa 6/chefão do Castelo Flutuante): garante
    // as 7 subchaves mesmo se o save só tiver algumas (mesmo padrão de
    // `acessibilidade` acima) — cobre tanto um save totalmente anterior
    // a esta versão (campo nem existe) quanto um save editado
    // manualmente ou de uma versão futura.
    if (!dados.errantesDerrotados || typeof dados.errantesDerrotados !== 'object') {
      dados.errantesDerrotados = { total: 0, alienado: 0, conspiracionista: 0, toxico: 0, blob: 0, fantasma: 0, corruptor: 0 };
    } else {
      for (const k of ['total','alienado','conspiracionista','toxico','blob','fantasma','corruptor']) {
        if (typeof dados.errantesDerrotados[k] !== 'number' || !isFinite(dados.errantesDerrotados[k])) dados.errantesDerrotados[k] = 0;
      }
    }
    // NOVO (v257, Fase 2 — narrativa "O Véu de Obscuron"): mesmo padrão de
    // migração de `acessibilidade`/`errantesDerrotados` acima — garante as
    // subchaves mesmo se o save só tiver algumas.
    if(!dados.narrativaObscuron || typeof dados.narrativaObscuron !== 'object'){
      dados.narrativaObscuron = { introMostrada:false, fragmentosColetados:{}, epilogoMostrado:false };
    }
    if(typeof dados.narrativaObscuron.introMostrada !== 'boolean') dados.narrativaObscuron.introMostrada = false;
    if(typeof dados.narrativaObscuron.epilogoMostrado !== 'boolean') dados.narrativaObscuron.epilogoMostrado = false;
    if(!dados.narrativaObscuron.fragmentosColetados || typeof dados.narrativaObscuron.fragmentosColetados !== 'object') dados.narrativaObscuron.fragmentosColetados = {};
    for(const k of ['logica','digital','cultura','financeira','coragem']){
      if(typeof dados.narrativaObscuron.fragmentosColetados[k] !== 'boolean') dados.narrativaObscuron.fragmentosColetados[k] = false;
    }
    // NOVO (v292): mesma migração acima, agora para fragmentosAceitos —
    // saves antigos (de antes do modal de desafio existir) não têm essa
    // chave; tratamos como "ainda não aceitou nenhum" por padrão, o que é
    // seguro (pior caso: o modal aparece de novo 1x pra quem já estava no
    // meio de um Fragmento, sem perder progresso nenhum, já que meta/
    // progresso continuam vindo de estadoJogador, não deste flag).
    if(!dados.narrativaObscuron.fragmentosAceitos || typeof dados.narrativaObscuron.fragmentosAceitos !== 'object') dados.narrativaObscuron.fragmentosAceitos = {};
    for(const k of ['logica','digital','cultura','financeira','coragem']){
      if(typeof dados.narrativaObscuron.fragmentosAceitos[k] !== 'boolean') dados.narrativaObscuron.fragmentosAceitos[k] = false;
    }
    // NOVO (v334 — Qualidade Gráfica): migração de saves anteriores a este
    // campo — tratamos como "ainda não escolhido" (null), mesmo valor do
    // estadoPadrao(), pra cair na decisão automática no boot.
    if(dados.qualidadeGrafica !== null && typeof dados.qualidadeGrafica !== 'string') dados.qualidadeGrafica = null;
    if(dados.qualidadeGrafica && !PERFIS_GRAFICOS_NOMES.includes(dados.qualidadeGrafica)) dados.qualidadeGrafica = null;
    // NOVO (morte permanente de seres vivos, exceto árvores): saves
    // anteriores a esta sessão não têm este campo — mesmo padrão de
    // migração defensiva usado acima (ex.: construcoesNpcSalvas).
    if(!dados.seresMortosPermanente || typeof dados.seresMortosPermanente !== 'object') dados.seresMortosPermanente = {};
    if(!dados.idadeNpcsNomeados || typeof dados.idadeNpcsNomeados !== 'object') dados.idadeNpcsNomeados = {}; // [CV2b.1]
    if(!dados.herdeirosNomeados || typeof dados.herdeirosNomeados !== 'object') dados.herdeirosNomeados = {}; // [CV2b.2]
    if(!dados.nomeadosSucedidos || typeof dados.nomeadosSucedidos !== 'object') dados.nomeadosSucedidos = {}; // [CV2b.3]
    if(!dados.vagasNomeados || typeof dados.vagasNomeados !== 'object') dados.vagasNomeados = {}; // [CV2b.3]
    // NOVO — Álbum de Figurinhas: mesma migração defensiva de sempre.
    if(!dados.albumPersonagens || typeof dados.albumPersonagens !== 'object') dados.albumPersonagens = {};
    // NENHUMA migração nova é necessária aqui. A Oficina, sua sinalização
    // e a bancada dentro dela são objetos de cenário fixo instanciados com
    // `salvar:false` (ver instanciarOficinaFerreiroModelo3D() e a
    // instanciação de `bancada_ferreiro_vila` em construirVila()) — não
    // fazem parte de `estadoJogador`/JSON salvo, então um save gravado
    // ANTES deste plano existir carrega normalmente e a Oficina é
    // reconstruída do zero no boot seguinte, igual a qualquer outra vez.
    // O único dado de progresso ligado à Oficina é `itensFabricados`
    // (linha ~6594 em estadoPadrao()), que já existia antes deste plano e
    // não foi renomeado — o `Object.assign(estadoPadrao(), dados)` logo
    // abaixo já cobre um save antigo que nunca teve esse campo. `id`
    // `bancada_ferreiro_vila` também foi mantido (decisão da Etapa 4),
    // então qualquer lógica futura de save/load que dependa desse id
    // continua funcionando sem alteração.
    // Mesma migração defensiva das demais linhas acima — saves salvos
    // antes desta etapa nunca tiveram `progressoFases`.
    if(!dados.progressoFases || typeof dados.progressoFases !== 'object') dados.progressoFases = { faseAtualId: null, mundos: {} };
    if(dados.progressoFases.faseAtualId !== null && typeof dados.progressoFases.faseAtualId !== 'string') dados.progressoFases.faseAtualId = null;
    if(!dados.progressoFases.mundos || typeof dados.progressoFases.mundos !== 'object') dados.progressoFases.mundos = {};
    for(const mundoId in dados.progressoFases.mundos){
      const m = dados.progressoFases.mundos[mundoId];
      if(!m || typeof m !== 'object' || !Array.isArray(m.fasesConcluidas)) dados.progressoFases.mundos[mundoId] = { fasesConcluidas: [] };
    }
    // [NOVO — CE2, "Sistema de Cavernas Evolutivas", 27-9-26] mesma
    // migração defensiva das linhas acima — saves de antes desta etapa
    // nunca tiveram este campo. Cada entrada individual também é
    // validada (não só o objeto-contêiner), pois estadoCavernaPadrao()
    // pode ganhar campos novos em etapas futuras (C3+) e um save salvo
    // só até C2 não teria esses campos ainda.
    if(!dados.cavernas || typeof dados.cavernas !== 'object' || Array.isArray(dados.cavernas)) dados.cavernas = {};
    for(const idxCaverna in dados.cavernas){
      dados.cavernas[idxCaverna] = Object.assign(estadoCavernaPadrao(), dados.cavernas[idxCaverna]);
    }
    // [NOVO — CS4.1, 28-9-26] migração defensiva (saves antigos não têm o campo; cada entrada é completada
    // com os padrões atuais e um DNA malformado vira null — é regenerado de forma idêntica, pois é determinístico).
    if(!dados.cavernasSubmersas || typeof dados.cavernasSubmersas !== 'object' || Array.isArray(dados.cavernasSubmersas)) dados.cavernasSubmersas = {};
    for(const idSub in dados.cavernasSubmersas){
      const eSub = dados.cavernasSubmersas[idSub];
      if(!eSub || typeof eSub !== 'object' || Array.isArray(eSub)){ delete dados.cavernasSubmersas[idSub]; continue; }
      const completo = Object.assign(estadoSubmersaPadraoCS(), eSub);
      if(!completo.entrada || typeof completo.entrada.x !== 'number' || typeof completo.entrada.z !== 'number') completo.entrada = { x: 0, z: 0 };
      if(!completo.dna || typeof completo.dna !== 'object' || typeof completo.dna.seed !== 'number') completo.dna = null;
      for(const k of ['desafiosConcluidos','recompensasDescobertas','criaturasDesbloqueadas','sementesVisita']) if(!Array.isArray(completo[k])) completo[k] = [];
      dados.cavernasSubmersas[idSub] = completo;
    }
    return Object.assign(estadoPadrao(), dados);
  }catch(e){
    console.warn('Falha ao carregar save, usando padrão.', e);
    return estadoPadrao();
  }
}

const estadoJogador = carregarEstado();

function estadoSubmersaPadraoCS(){
  return {
    id: null, entrada: { x: 0, z: 0 }, dna: null,
    visitas: 0, nivelAmeaca: 0, melhorNivelAlcancado: 0,
    descoberta: false, saidaDescoberta: false,
    desafiosConcluidos: [], recompensasDescobertas: [], criaturasDesbloqueadas: [],
    sementesVisita: [], checkpoint: null // checkpoint: reservado para a CS14
  };
}

function _csGCor3(geo, c0, c1, c2, corte){   // gradiente em 3 paradas por altura normalizada (0..1); `corte` = onde fica a cor do meio
  const p = geo.attributes.position; let mn = 1e9, mx = -1e9;
  for(let i = 0; i < p.count; i++){ const y = p.getY(i); if(y < mn) mn = y; if(y > mx) mx = y; }
  const a = new THREE.Color(c0), b = new THREE.Color(c1), c = new THREE.Color(c2), t = new THREE.Color(), col = new Float32Array(p.count * 3);
  for(let i = 0; i < p.count; i++){ const u = (p.getY(i) - mn) / ((mx - mn) || 1);
    if(u < corte) t.copy(a).lerp(b, u / corte); else t.copy(b).lerp(c, (u - corte) / (1 - corte));
    col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}

const CS_SERPENTE_SEGMENTOS = 14, CS_SERPENTE_ESPACO = 0.5, CS_SERPENTE_ANEIS = 12;

function raioSegmentoSerpenteCS(i){ const f = Math.min(1, Math.max(0, i / (CS_SERPENTE_SEGMENTOS - 1))); return 0.34 * (1 - 0.62 * f * f) + 0.06; }

function criarModeloSerpenteCS(){
  const mats = [], geos = [], cache = {};
  const G = function(g){ geos.push(g); return g; }, M = function(m){ mats.push(m); return m; };
  const matV = M(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x101018, emissiveIntensity: 0.5 }));
  const C = function(hex){ return cache[hex] || (cache[hex] = M(new THREE.MeshLambertMaterial({ color: hex, emissive: 0x101010, emissiveIntensity: 0.3 }))); };
  const Esf = function(r, w, h){ return G(new THREE.SphereGeometry(r, w, h)); };
  const raiz = new THREE.Group();
  const cHead = new THREE.Color(0x1b2466), cTail = new THREE.Color(0x0c4a48), N = CS_SERPENTE_SEGMENTOS, segs = [];
  const geoUnit = G(new THREE.SphereGeometry(1, 8, 6)), geoGlow = G(new THREE.SphereGeometry(1, 6, 4)), spikeGeo = G(new THREE.ConeGeometry(1, 1, 5));
  const spikeMat = M(new THREE.MeshLambertMaterial({ color: 0x9a1226, emissive: 0x500510, emissiveIntensity: 0.8 }));
  const toothMat = M(new THREE.MeshLambertMaterial({ color: 0xfff4d8, emissive: 0x403828, emissiveIntensity: 0.5 }));
  for(let i = 0; i < N; i++){
    const f = i / (N - 1), r = raioSegmentoSerpenteCS(i), g = new THREE.Group(); let glow = null, glowMat = null;
    if(i > 0){
      const topo = cHead.clone().lerp(cTail, f).getHex();
      const m = new THREE.Mesh(G(_csGCor3(geoUnit.toNonIndexed(), 0x8a7a4a, topo, topo, 0.4)), matV); m.scale.set(r, r * 0.92, r * 1.18); g.add(m);
      glowMat = M(new THREE.MeshBasicMaterial({ color: 0xff5030 })); glow = new THREE.Mesh(geoGlow, glowMat); glow.scale.setScalar(r * 0.22); glow.position.set(0, r * 0.95, 0.05); g.add(glow);
      const sp = new THREE.Mesh(spikeGeo, spikeMat); sp.scale.set(r * 0.28, r * (1.5 - f * 0.6), r * 0.28); sp.position.set(0, r * 1.15, -r * 0.1); sp.rotation.x = -0.35; g.add(sp);
      [1, -1].forEach(function(s){ const s2 = new THREE.Mesh(spikeGeo, spikeMat); s2.scale.set(r * 0.16, r * 0.7, r * 0.16); s2.position.set(s * r * 0.75, r * 0.7, -r * 0.1); s2.rotation.set(-0.3, 0, -s * 0.8); g.add(s2); });
    }
    raiz.add(g); segs.push({ g: g, r: r, glow: glow, glowMat: glowMat });
  }
  const caudaFin = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 8, 6).toNonIndexed(), 0x5a0a18, 0x9a1226, 0x300510, 0.5)), matV); caudaFin.scale.set(0.05, 0.5, 0.5); caudaFin.position.z = -0.14; segs[N - 1].g.add(caudaFin);
  const capuz = [];
  [1, -1].forEach(function(s){ const piv = new THREE.Group(); piv.position.set(s * 0.15, 0.05, 0); segs[1].g.add(piv);
    const m = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 8, 6).toNonIndexed(), 0x6a0f20, 0x1b2466, 0x1b2466, 0.5)), matV); m.scale.set(0.03, 0.5, 0.4); m.position.set(s * 0.1, 0.12, 0); piv.add(m); capuz.push({ piv: piv, s: s }); });
  const cabeca = new THREE.Group(); cabeca.scale.setScalar(1.5); segs[0].g.add(cabeca);
  const cranio = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 14, 10).toNonIndexed(), 0x8a7a4a, 0x1b2466, 0x12184a, 0.35)), matV); cranio.scale.set(0.42, 0.3, 0.72); cranio.position.set(0, 0.05, 0.12); cabeca.add(cranio);
  const focinho = new THREE.Mesh(Esf(1, 10, 8), C(0x151c52)); focinho.scale.set(0.3, 0.16, 0.42); focinho.position.set(0, 0, 0.7); cabeca.add(focinho);
  const matBoca = M(new THREE.MeshLambertMaterial({ color: 0x8a0a14, emissive: 0x600008, emissiveIntensity: 0.9 }));
  const interior = new THREE.Mesh(Esf(1, 10, 8), matBoca); interior.scale.set(0.3, 0.1, 0.55); interior.position.set(0, -0.1, 0.42); cabeca.add(interior);
  const mand = new THREE.Group(); mand.position.set(0, -0.1, -0.15); cabeca.add(mand);
  const mm = new THREE.Mesh(G(_csGCor3(new THREE.SphereGeometry(1, 10, 8).toNonIndexed(), 0x8a7a4a, 0x151c52, 0x151c52, 0.4)), matV); mm.scale.set(0.34, 0.1, 0.62); mm.position.set(0, -0.02, 0.5); mand.add(mm);
  const lingua = new THREE.Mesh(G(new THREE.BoxGeometry(0.05, 0.02, 0.5)), C(0xff2a3a)); lingua.position.set(0, 0.03, 0.8); mand.add(lingua);
  [-1, 1].forEach(function(s){ const g1 = new THREE.Mesh(G(new THREE.ConeGeometry(0.03, 0.14, 5)), C(0xff2a3a)); g1.rotation.x = Math.PI / 2; g1.position.set(s * 0.04, 0.03, 1.08); g1.rotation.z = s * 0.3; mand.add(g1); });
  const geoDente = G(new THREE.ConeGeometry(0.025, 0.1, 5));
  for(let k = 0; k < 5; k++) [1, -1].forEach(function(s){ const th = new THREE.Mesh(geoDente, toothMat); th.position.set(s * 0.2, 0.06, 0.2 + k * 0.17); mand.add(th); });
  [1, -1].forEach(function(s){
    const f1 = new THREE.Mesh(G(new THREE.ConeGeometry(0.06, 0.36, 6)), toothMat); f1.rotation.x = Math.PI; f1.position.set(s * 0.17, -0.2, 0.62); f1.rotation.z = -s * 0.12; cabeca.add(f1);
    const f2 = new THREE.Mesh(G(new THREE.ConeGeometry(0.03, 0.2, 5)), toothMat); f2.rotation.x = Math.PI; f2.position.set(s * 0.22, -0.13, 0.38); cabeca.add(f2);
  });
  const olhos = [];
  [1, -1].forEach(function(s){
    const g = new THREE.Group(); g.position.set(s * 0.29, 0.2, 0.4); g.rotation.y = s * 0.5; cabeca.add(g);
    const mat = M(new THREE.MeshBasicMaterial({ color: 0xffb800 })); g.add(new THREE.Mesh(Esf(0.13, 10, 8), mat));
    const pup = new THREE.Mesh(Esf(0.13, 8, 6), M(new THREE.MeshBasicMaterial({ color: 0x000000 }))); pup.scale.set(0.16, 0.95, 0.3); pup.position.z = 0.1; g.add(pup);
    const sob = new THREE.Mesh(G(new THREE.BoxGeometry(0.34, 0.06, 0.16)), C(0x0a0e30)); sob.position.set(0, 0.15, 0.04); sob.rotation.z = s * 0.55; g.add(sob);
    olhos.push({ mat: mat, pup: pup });
  });
  [1, -1].forEach(function(s){ const c = new THREE.Mesh(G(new THREE.ConeGeometry(0.07, 0.5, 6)), C(0x9a1226)); c.position.set(s * 0.24, 0.32, -0.18); c.rotation.set(-0.9, 0, -s * 0.5); cabeca.add(c); });
  const crista = new THREE.Mesh(spikeGeo, spikeMat); crista.scale.set(0.05, 0.28, 0.25); crista.position.set(0, 0.34, 0); crista.rotation.x = -0.3; cabeca.add(crista);
  const aneis = [], geoAnel = G(new THREE.TorusGeometry(1, 0.06, 4, 14));
  for(let j = 0; j < CS_SERPENTE_ANEIS; j++){
    const mat = M(new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0, depthWrite: false })), m = new THREE.Mesh(geoAnel, mat); m.visible = false; raiz.add(m); aneis.push({ m: m, mat: mat, j: j });
  }
  return { tipo: 'serpente_corrente', raiz: raiz, segs: segs, cabeca: cabeca, olhos: olhos, aneis: aneis, mand: mand, lingua: lingua, matBoca: matBoca, capuz: capuz, geometrias: geos, materiais: mats };
}

const CS_GUARDIAO_ONDAS = 3, CS_GUARDIAO_SETAS = 8, CS_GUARDIAO_BOLHAS = 10;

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

const OC_CRIATURA_PECAS = Object.freeze({
  tartaruga: [
    { t: 'e', p: [0, 0.05, 0], s: [0.55, 0.28, 0.72], cor: 0x3f7a4a }, { t: 'c', p: [0, -0.2, 0], s: [0.7, 0.08, 0.95], cor: 0xd8c98a },
    { t: 'e', p: [0, 0.02, 0.82], s: [0.17, 0.15, 0.22], cor: 0x8fb06a },
    { t: 'e', p: [0.7, -0.08, 0.3], s: [0.42, 0.05, 0.18], cor: 0x8fb06a }, { t: 'e', p: [-0.7, -0.08, 0.3], s: [0.42, 0.05, 0.18], cor: 0x8fb06a },
    { t: 'e', p: [0.38, -0.08, -0.62], s: [0.2, 0.04, 0.13], cor: 0x8fb06a }, { t: 'e', p: [-0.38, -0.08, -0.62], s: [0.2, 0.04, 0.13], cor: 0x8fb06a }
  ],
  arraia: [
    { t: 'e', p: [0, 0, 0], s: [1.1, 0.1, 0.8], cor: 0x6f86a8 }, { t: 'e', p: [0, 0.07, 0.15], s: [0.35, 0.1, 0.4], cor: 0x8aa0c0 },
    { t: 'k', eixo: 'z', p: [0, 0, -0.7], s: [0.05, 0.05, -1.3], cor: 0x56688a },
    { t: 'e', p: [0.25, 0.02, 0.72], s: [0.1, 0.07, 0.14], cor: 0x56688a }, { t: 'e', p: [-0.25, 0.02, 0.72], s: [0.1, 0.07, 0.14], cor: 0x56688a }
  ],
  cavalo_marinho: [
    { t: 'e', p: [0, 0, 0], s: [0.12, 0.3, 0.12], cor: 0xf2a33a }, { t: 'e', p: [0, 0.34, 0.07], s: [0.1, 0.1, 0.14], cor: 0xf5b550 },
    { t: 'y', eixo: 'z', p: [0, 0.32, 0.18], s: [0.035, 0.035, 0.16], cor: 0xe08f2a },
    { t: 'k', p: [0, -0.28, -0.05], s: [0.08, -0.3, 0.08], cor: 0xe08f2a }, { t: 'e', p: [0, 0.1, -0.1], s: [0.03, 0.15, 0.04], cor: 0xffd27a }
  ],
  peixe_cristal: [
    { t: 'k', eixo: 'z', p: [0, 0, 0], s: [0.2, 0.2, 0.5], cor: 0xa8f0ff }, { t: 'k', eixo: 'z', p: [0, 0, 0], s: [0.2, 0.2, -0.5], cor: 0x7fd8ff },
    { t: 'k', eixo: 'z', p: [0, 0, -0.5], s: [0.14, 0.14, -0.3], cor: 0xd8fbff }
  ],
  polvo_pequeno: [
    { t: 'e', p: [0, 0.05, -0.05], s: [0.28, 0.32, 0.3], cor: 0xc4513f }, { t: 'e', p: [0, -0.18, 0.2], s: [0.22, 0.12, 0.2], cor: 0xd96a55 },
    { t: 'e', p: [0.28, -0.3, 0.22], s: [0.2, 0.05, 0.1], cor: 0xb04436 }, { t: 'e', p: [-0.28, -0.3, 0.22], s: [0.2, 0.05, 0.1], cor: 0xb04436 },
    { t: 'e', p: [0.25, -0.3, -0.25], s: [0.2, 0.05, 0.1], cor: 0xb04436 }, { t: 'e', p: [-0.25, -0.3, -0.25], s: [0.2, 0.05, 0.1], cor: 0xb04436 }
  ],
  caranguejo: [
    { t: 'e', p: [0, 0, 0], s: [0.26, 0.1, 0.2], cor: 0xe0653a }, { t: 'e', p: [0.3, 0, 0.22], s: [0.09, 0.07, 0.12], cor: 0xf07a4a }, { t: 'e', p: [-0.3, 0, 0.22], s: [0.09, 0.07, 0.12], cor: 0xf07a4a },
    { t: 'c', p: [0.3, -0.1, -0.02], s: [0.14, 0.03, 0.03], cor: 0xb84a2a }, { t: 'c', p: [-0.3, -0.1, -0.02], s: [0.14, 0.03, 0.03], cor: 0xb84a2a },
    { t: 'c', p: [0.28, -0.1, -0.12], s: [0.14, 0.03, 0.03], cor: 0xb84a2a }, { t: 'c', p: [-0.28, -0.1, -0.12], s: [0.14, 0.03, 0.03], cor: 0xb84a2a }
  ],
  criatura_coral: [
    { t: 'e', p: [0, 0, 0], s: [0.36, 0.3, 0.36], cor: 0xe86f9a }, { t: 'k', p: [0.15, 0.2, 0.05], s: [0.07, 0.3, 0.07], cor: 0xf5a0c0 },
    { t: 'k', p: [-0.12, 0.22, -0.08], s: [0.07, 0.34, 0.07], cor: 0xf5a0c0 }, { t: 'k', p: [0, 0.26, 0.14], s: [0.06, 0.26, 0.06], cor: 0xffc0d8 },
    { t: 'e', p: [0.1, 0.05, 0.3], s: [0.05, 0.05, 0.03], cor: 0xffffff }, { t: 'e', p: [-0.1, 0.05, 0.3], s: [0.05, 0.05, 0.03], cor: 0xffffff }
  ],
  agua_viva: [
    { t: 'e', p: [0, 0.2, 0], s: [0.42, 0.28, 0.42], cor: 0xc9a8ff }, { t: 'e', p: [0, 0.38, 0], s: [0.18, 0.1, 0.18], cor: 0xe6d6ff },
    { t: 'y', p: [0.15, -0.55, 0.1], s: [0.025, 0.7, 0.025], cor: 0xb08cf0 }, { t: 'y', p: [-0.15, -0.6, 0.08], s: [0.025, 0.75, 0.025], cor: 0xb08cf0 },
    { t: 'y', p: [0.05, -0.65, -0.16], s: [0.025, 0.8, 0.025], cor: 0xb08cf0 }, { t: 'y', p: [-0.08, -0.5, -0.15], s: [0.025, 0.65, 0.025], cor: 0xb08cf0 }
  ]
});

function _ocPecaTris(pc){
  const sx = pc.s[0], sy = pc.s[1], sz = pc.s[2], px = pc.p[0], py = pc.p[1], pz = pc.p[2], tris = [];
  function V(x, y, z){ if(pc.eixo === 'z'){ const yy = -z, zz = y; y = yy; z = zz; } return [px + x * sx, py + y * sy, pz + z * sz]; }
  function T(a, b, c){ tris.push([a, b, c]); }
  function anel(n, fnY){ const r = []; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; r.push([Math.cos(a), Math.sin(a)]); } return r; }
  if(pc.t === 'c'){
    const h = 0.5, v = [[-h,-h,-h],[h,-h,-h],[h,h,-h],[-h,h,-h],[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]].map(function(q){ return V(q[0], q[1], q[2]); });
    [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]].forEach(function(f){ T(v[f[0]], v[f[1]], v[f[2]]); T(v[f[0]], v[f[2]], v[f[3]]); });
  } else if(pc.t === 'e'){
    const LAT = 4, LON = 8, g = [];
    for(let i = 0; i <= LAT; i++){ const f = -Math.PI / 2 + i / LAT * Math.PI, row = []; for(let j = 0; j < LON; j++){ const a = j / LON * Math.PI * 2; row.push(V(Math.cos(f) * Math.cos(a), Math.sin(f), Math.cos(f) * Math.sin(a))); } g.push(row); }
    for(let i = 0; i < LAT; i++) for(let j = 0; j < LON; j++){ const j2 = (j + 1) % LON; if(i > 0) T(g[i][j], g[i][j2], g[i + 1][j]); if(i < LAT - 1) T(g[i][j2], g[i + 1][j2], g[i + 1][j]); }
  } else {   // 'k' cone e 'y' cilindro: base em y=0, topo em y=1
    const N = 6, a = anel(N), b0 = V(0, 0, 0), t0 = V(0, 1, 0);
    for(let j = 0; j < N; j++){ const k = (j + 1) % N, l0 = V(a[j][0], 0, a[j][1]), l1 = V(a[k][0], 0, a[k][1]);
      T(b0, l1, l0);
      if(pc.t === 'k') T(l0, l1, t0); else { const u0 = V(a[j][0], 1, a[j][1]), u1 = V(a[k][0], 1, a[k][1]); T(l0, l1, u1); T(l0, u1, u0); T(t0, u0, u1); }
    }
  }
  return tris;
}

function montarMalhaCriaturaOC(pecas){
  const todos = []; pecas.forEach(function(pc){
    const tris = _ocPecaTris(pc); let cx = 0, cy = 0, cz = 0, n = 0; tris.forEach(function(t){ t.forEach(function(v){ cx += v[0]; cy += v[1]; cz += v[2]; n++; }); }); cx /= n; cy /= n; cz /= n;
    const r = ((pc.cor >> 16) & 255) / 255, g = ((pc.cor >> 8) & 255) / 255, b = (pc.cor & 255) / 255;
    tris.forEach(function(t){
      let a = t[0], bb = t[1], c = t[2];
      const ux = bb[0] - a[0], uy = bb[1] - a[1], uz = bb[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if(L < 1e-9) return;   // triângulo degenerado
      const mx = (a[0] + bb[0] + c[0]) / 3 - cx, my = (a[1] + bb[1] + c[1]) / 3 - cy, mz = (a[2] + bb[2] + c[2]) / 3 - cz;
      if(nx * mx + ny * my + nz * mz < 0){ const tmp = bb; bb = c; c = tmp; nx = -nx; ny = -ny; nz = -nz; }
      todos.push({ v: [a, bb, c], n: [nx / L, ny / L, nz / L], c: [r, g, b] });
    });
  });
  const pos = new Float32Array(todos.length * 9), nor = new Float32Array(todos.length * 9), cor = new Float32Array(todos.length * 9);
  todos.forEach(function(q, i){ for(let k = 0; k < 3; k++){ const o = i * 9 + k * 3; pos[o] = q.v[k][0]; pos[o + 1] = q.v[k][1]; pos[o + 2] = q.v[k][2]; nor[o] = q.n[0]; nor[o + 1] = q.n[1]; nor[o + 2] = q.n[2]; cor[o] = q.c[0]; cor[o + 1] = q.c[1]; cor[o + 2] = q.c[2]; } });
  return { pos: pos, nor: nor, cor: cor, tris: todos.length };
}

const OC_MB_POSES = Object.freeze(['dormindo', 'normal', 'telegrafando', 'exausto']);

const OC_MB_CORES_GR = Object.freeze({ laranja: 0xff7a2f, laranja2: 0xff9a4d, barriga: 0x2fd3c4, branco: 0xffffff, preto: 0x1b1030, rosa: 0xff5fa2, amarelo: 0xffd93d, roxo: 0xa56bff, verde: 0x4be08a, lingua: 0xff8fb8, vermelho: 0xd01c3c });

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

function montarGeometriasMinibossOC(id){
  if(!pecasMinibossOC(id, 'normal')) return null;
  const out = {}; OC_MB_POSES.forEach(function(p){ out[p] = montarMalhaCriaturaOC(pecasMinibossOC(id, p)); }); return out;
}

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

const OC_MB_CORES_SC = { azul: 0x2f9bff, azul2: 0x6fd0ff, barriga: 0xffe08a, roxo: 0xa56bff, rosa: 0xff5fa2, amarelo: 0xffd93d, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, lingua: 0xff8fb8 };

function pecasSerpenteOC(pose){
  const C = OC_MB_CORES_SC, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', N = 11;
  const pts = [];
  for(let i = 0; i < N; i++){
    const t = i / (N - 1), r = 1.05 * (1 - 0.74 * Math.pow(t, 1.1)); let x, y, z;
    if(dorm){ const a = -i * 0.62, rad = 3.0 - i * 0.2; x = -rad * Math.cos(a); z = rad * Math.sin(a); y = r * 0.9; }
    else if(tel){ if(i < 6){ y = 4.7 - i * 0.78; z = -i * 0.38; x = 0.55 * Math.sin(i * 0.9); } else { y = r * 0.95; z = -1.9 - (i - 5) * 0.95; x = 1.2 * Math.sin(i * 0.8); } }
    else if(ex){ x = 1.5 * Math.sin(i * 0.75); z = 0.2 - i * 0.9; y = r * 0.62; }
    else { x = 1.7 * Math.sin(i * 0.55); z = 0.4 - i * 0.85; y = r + 0.1 + (i < 3 ? (3 - i) * 0.4 : 0); }
    pts.push({ x: x, y: y, z: z, r: r });
  }
  const sq = ex ? 0.66 : 1;
  pts.forEach(function(q, i){
    P.push({ t: 'e', p: [q.x, q.y, q.z], s: [q.r, q.r * sq, q.r * 1.08], cor: i % 2 ? C.azul2 : C.azul });
    if(i % 3 === 1) P.push({ t: 'e', p: [q.x, q.y, q.z], s: [q.r * 1.06, q.r * 1.06 * sq, q.r * 0.34], cor: C.roxo });
    if(i < 6 && !ex) P.push({ t: 'e', p: [q.x, q.y - q.r * 0.5, q.z + 0.1], s: [q.r * 0.8, q.r * 0.55, q.r * 0.95], cor: C.barriga });
    if(i < N - 1) P.push({ t: 'k', p: [q.x, q.y + q.r * 0.8 * sq, q.z], s: [q.r * 0.3, q.r * (tel ? 0.95 : 0.75), q.r * 0.3], cor: i % 2 ? C.amarelo : C.rosa });
  });
  const f = pts[N - 1];   // cauda: ponta + nadadeira
  P.push({ t: 'k', eixo: 'z', p: [f.x, f.y, f.z - 0.2], s: [0.34, 0.34, -1.5], cor: C.azul2 });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [f.x + s * 0.7, f.y, f.z - 1.2], s: [0.85, 0.14, 0.5], cor: C.rosa }); });
  const n0 = pts[0], hx = n0.x, hz = n0.z + 1.15, hy = n0.y + (tel ? 0.55 : ex ? 0.1 : 0.45);
  const H = function(dx, dy, dz){ return [hx + dx, hy + dy, hz + dz]; };
  P.push({ t: 'e', p: H(0, 0, 0), s: [1.4, ex ? 0.95 : 1.12, 1.5], cor: C.azul });
  P.push({ t: 'e', p: H(0, -0.28, 1.0), s: [0.95, ex ? 0.5 : 0.62, 0.85], cor: C.azul2 });
  P.push({ t: 'e', p: H(0, -0.5, 0.5), s: [1.0, 0.45, 0.9], cor: C.barriga });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: H(s * 1.02, -0.22, 0.98), s: [0.34, 0.24, 0.12], cor: C.rosa }); });
  [[-0.35, 0.7, 0.3, C.rosa], [0, 0.85, 0.5, C.amarelo], [0.35, 0.7, 0.3, C.rosa]].forEach(function(c, i){ P.push({ t: 'k', p: H(c[0], (ex ? 0.7 : 0.9) * c[1] / 0.85 * 0.95 , -0.35 - i * 0 ), s: [0.26, c[2] + 0.35, 0.26], cor: c[3] }); });
  [-1, 1].forEach(function(s){
    const ex0 = s * 0.66, ey = ex ? 0.55 : 0.72;
    if(dorm){
      P.push({ t: 'e', p: H(ex0, ey, 0.8), s: [0.55, 0.15, 0.45], cor: C.azul2 });
      P.push({ t: 'e', p: H(ex0, ey + 0.05, 1.18), s: [0.4, 0.05, 0.12], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: H(ex0, ey, 0.85), s: [0.56, 0.56, 0.56], cor: C.branco });
      P.push({ t: 'c', p: H(ex0, ey, 1.36), s: [0.5, 0.1, 0.08], cor: C.preto });
      P.push({ t: 'c', p: H(ex0, ey, 1.36), s: [0.1, 0.5, 0.08], cor: C.preto });
    } else {
      const g = tel ? 1.18 : 1;
      P.push({ t: 'e', p: H(ex0, ey, 0.85), s: [0.64, 0.66, 0.6], cor: C.branco });
      P.push({ t: 'e', p: H(ex0, ey + 0.02, 1.38), s: [0.3 * g, 0.36 * g, 0.2], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: H(ex0 + 0.1, ey + 0.14, 1.54), s: [0.1, 0.1, 0.06], cor: C.branco });
      if(tel) P.push({ t: 'c', p: H(ex0, ey + 0.8, 1.05), s: [0.95, 0.14, 0.2], cor: C.preto });
    }
  });
  if(tel){
    P.push({ t: 'e', p: H(0, -0.62, 1.45), s: [0.75, 0.5, 0.5], cor: C.preto });
    P.push({ t: 'e', p: H(0, -0.8, 1.55), s: [0.4, 0.14, 0.45], cor: C.lingua });
    P.push({ t: 'e', p: H(0, -1.0, 1.0), s: [0.85, 0.28, 0.85], cor: C.azul2 });
    [-1, 1].forEach(function(s){ P.push({ t: 'k', p: H(s * 0.42, -0.45, 1.78), s: [0.12, -0.38, 0.12], cor: C.branco }); });
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [n0.x + s * 1.5, n0.y - 0.3, n0.z + 0.1], s: [0.32, 1.2, 0.9], cor: C.rosa }); P.push({ t: 'e', p: [n0.x + s * 1.75, n0.y - 0.3, n0.z + 0.1], s: [0.2, 0.85, 0.65], cor: C.amarelo }); });
  } else if(ex){
    P.push({ t: 'e', p: H(0, -0.5, 1.75), s: [0.5, 0.18, 0.16], cor: C.preto });
    P.push({ t: 'e', p: H(0.1, -0.62, 2.35), s: [0.3, 0.1, 0.8], cor: C.lingua });
    [[-1.3, 2.0, 0.3], [0, 2.5, 0.1], [1.3, 2.0, 0.3]].forEach(function(q){ P.push({ t: 'k', p: H(q[0], q[1], q[2]), s: [0.3, 0.55, 0.3], cor: C.amarelo }); });
  } else if(dorm){
    P.push({ t: 'e', p: H(0, -0.42, 1.78), s: [0.4, 0.1, 0.14], cor: C.preto });
  } else {
    P.push({ t: 'e', p: H(0, -0.46, 1.8), s: [0.55, 0.14, 0.14], cor: C.preto });
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [n0.x + s * 1.3, n0.y - 0.35, n0.z + 0.3], s: [0.55, 0.15, 0.4], cor: C.rosa }); });
  }
  return P;
}

const OC_MB_CORES_CC = { coral: 0xff6f91, coral2: 0xff9a7a, barriga: 0xffd6b8, punho: 0xff4f7a, roxo: 0xa56bff, amarelo: 0xffd93d, verde: 0x4be08a, turquesa: 0x2fd3c4, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, lingua: 0xff8fb8, rosa: 0xff5fa2 };

function pecasColossoOC(pose){
  const C = OC_MB_CORES_CC, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto';
  const by = dorm ? 2.3 : ex ? 2.7 : tel ? 4.4 : 4.1;                         // centro do corpo
  const rb = dorm ? [3.3, 2.3, 2.9] : ex ? [3.5, 2.5, 3.0] : [3.1, 3.4, 2.7];
  const hy = dorm ? by + 1.9 : ex ? by + 1.6 : by + 3.4, hz = dorm ? 1.5 : ex ? 2.1 : tel ? 0.2 : 0.5;   // centro da cabeça
  P.push({ t: 'e', p: [0, by, 0], s: rb, cor: C.coral });
  P.push({ t: 'e', p: [0, by + rb[1] * 0.25, -0.5], s: [rb[0] * 0.85, rb[1] * 0.8, rb[2] * 0.85], cor: C.coral2 });
  P.push({ t: 'e', p: [0, by - rb[1] * 0.1, rb[2] * 0.55], s: [rb[0] * 0.62, rb[1] * 0.62, rb[2] * 0.55], cor: C.barriga });
  [[-1.0, -0.4], [1.1, 0.1], [0.1, -1.2], [-1.4, 0.9], [1.5, -0.9]].forEach(function(b, i){ P.push({ t: 'e', p: [b[0], by + b[1], rb[2] * 0.92], s: [0.3, 0.3, 0.16], cor: i % 2 ? C.roxo : C.turquesa }); });
  // pernas / pés
  if(ex){
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.8, 1.0, 4.1], s: [1.3, 1.0, 2.2], cor: C.coral }); P.push({ t: 'e', p: [s * 1.8, 0.8, 6.0], s: [1.45, 0.75, 0.9], cor: C.punho }); });
  } else if(dorm){
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 2.0, 0.7, 2.6], s: [1.4, 0.8, 1.5], cor: C.punho }); });
  } else {
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.8, 1.9, 0.1], s: [1.45, 2.1, 1.55], cor: C.coral }); P.push({ t: 'e', p: [s * 1.9, 0.6, 0.9], s: [1.65, 0.65, 2.0], cor: C.punho }); [-0.6, 0.6].forEach(function(o){ P.push({ t: 'e', p: [s * 1.9 + o, 0.6, 2.7], s: [0.45, 0.4, 0.4], cor: C.amarelo }); }); });
  }
  // braços
  const sh = dorm ? [3.1, by + 0.8, 0.6] : ex ? [3.3, by + 0.9, 0.2] : [3.2, by + 1.3, 0.2];
  [-1, 1].forEach(function(s){
    const fist = dorm ? [s * 3.8, 1.1, 2.6] : ex ? [s * 5.2, 1.1, 1.0] : tel ? [s * 1.3, 11.3, 1.4] : [s * 4.1, 2.3, 1.1];
    const sx = s * sh[0], sy = sh[1], sz = sh[2];
    P.push({ t: 'e', p: [sx, sy, sz], s: [1.5, 1.5, 1.5], cor: C.coral2 });
    P.push({ t: 'e', p: [(sx + fist[0]) / 2, (sy + fist[1]) / 2, (sz + fist[2]) / 2], s: [1.35, Math.max(1.0, Math.abs(sy - fist[1]) / 2 + 0.9), Math.max(1.2, Math.abs(sz - fist[2]) / 2 + 0.9) ], cor: C.coral });
    P.push({ t: 'e', p: fist, s: [1.55, 1.4, 1.5], cor: C.punho });
    [-0.55, 0, 0.55].forEach(function(o){ P.push({ t: 'e', p: [fist[0] + o, fist[1] + 0.25, fist[2] + 1.3], s: [0.38, 0.38, 0.3], cor: C.rosa }); });
    P.push({ t: 'k', p: [fist[0], fist[1] + 1.2, fist[2] - 0.1], s: [0.4, 1.1, 0.4], cor: C.amarelo });
    // coral no ombro
    P.push({ t: 'k', p: [sx, sy + 1.2, sz], s: [0.55, 2.0, 0.55], cor: s < 0 ? C.roxo : C.turquesa });
    P.push({ t: 'k', p: [sx + s * 0.6, sy + 1.8, sz], s: [0.3, 1.2, 0.3], cor: C.amarelo }); P.push({ t: 'k', p: [sx - s * 0.3, sy + 1.9, sz + 0.3], s: [0.3, 1.0, 0.3], cor: C.verde });
  });
  // corais nas costas e coroa
  [[-1.5, -2.0, 2.2, C.roxo], [0, -2.3, 2.8, C.turquesa], [1.5, -2.0, 2.3, C.verde], [-0.8, -1.2, 1.8, C.amarelo], [0.9, -1.4, 2.0, C.rosa]].forEach(function(c){ const y0 = by + rb[1] * 0.7; P.push({ t: 'k', p: [c[0], y0, c[1]], s: [0.6, c[2], 0.6], cor: c[3] }); P.push({ t: 'e', p: [c[0], y0 + c[2], c[1]], s: [0.28, 0.28, 0.28], cor: C.amarelo }); });
  P.push({ t: 'e', p: [0, hy, hz], s: [2.1, 1.75, 1.9], cor: C.coral });
  P.push({ t: 'e', p: [0, hy - 0.55, hz + 0.5], s: [1.5, 0.85, 1.4], cor: C.barriga });
  [[-0.9, 0.2, 1.6, C.roxo], [0, -0.2, 2.3, C.amarelo], [0.9, 0.2, 1.7, C.turquesa], [-0.45, 0.7, 1.3, C.verde], [0.5, 0.7, 1.4, C.rosa]].forEach(function(c){ const y0 = hy + 1.35 + (tel ? 0.1 : 0) ; P.push({ t: 'k', p: [c[0], y0 - 0.3, hz + c[1] - 0.5], s: [0.45, c[2], 0.45], cor: c[3] }); P.push({ t: 'e', p: [c[0], y0 - 0.3 + c[2], hz + c[1] - 0.5], s: [0.24, 0.24, 0.24], cor: C.amarelo }); });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.7, hy - 0.3, hz + 0.9], s: [0.4, 0.28, 0.12], cor: C.rosa }); });
  // olhos
  [-1, 1].forEach(function(s){
    const ex0 = s * 0.95, ey = hy + 0.4;
    if(dorm){
      P.push({ t: 'e', p: [ex0, ey, hz + 1.5], s: [0.7, 0.16, 0.5], cor: C.coral2 });
      P.push({ t: 'e', p: [ex0, ey + 0.02, hz + 1.98], s: [0.5, 0.05, 0.12], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: [ex0, ey, hz + 1.5], s: [0.72, 0.72, 0.6], cor: C.branco });
      P.push({ t: 'c', p: [ex0, ey, hz + 2.1], s: [0.62, 0.12, 0.08], cor: C.preto });
      P.push({ t: 'c', p: [ex0, ey, hz + 2.1], s: [0.12, 0.62, 0.08], cor: C.preto });
    } else {
      const g = tel ? 1.15 : 1;
      P.push({ t: 'e', p: [ex0, ey, hz + 1.45], s: [0.8, 0.82, 0.62], cor: C.branco });
      P.push({ t: 'e', p: [ex0, ey + 0.02, hz + 1.98], s: [0.38 * g, 0.44 * g, 0.2], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: [ex0 + 0.12, ey + 0.17, hz + 2.14], s: [0.12, 0.12, 0.06], cor: C.branco });
      if(tel) P.push({ t: 'c', p: [ex0, ey + 0.95, hz + 1.6], s: [1.1, 0.18, 0.25], cor: C.preto });
    }
  });
  // boca
  if(tel){ P.push({ t: 'e', p: [0, hy - 0.75, hz + 1.55], s: [1.0, 0.7, 0.5], cor: C.preto }); P.push({ t: 'e', p: [0, hy - 0.95, hz + 1.7], s: [0.55, 0.2, 0.45], cor: C.lingua }); [-1, 1].forEach(function(s){ P.push({ t: 'k', p: [s * 0.55, hy - 0.38, hz + 1.9], s: [0.15, -0.5, 0.15], cor: C.branco }); }); }
  else if(ex){ P.push({ t: 'e', p: [0, hy - 0.7, hz + 1.8], s: [0.6, 0.22, 0.18], cor: C.preto }); P.push({ t: 'e', p: [0.15, hy - 0.95, hz + 2.3], s: [0.35, 0.12, 0.7], cor: C.lingua }); [[-1.6, 3.2, 0.4], [0, 3.8, 0.1], [1.6, 3.2, 0.4]].forEach(function(q){ P.push({ t: 'k', p: [q[0], hy + q[1], hz + q[2]], s: [0.35, 0.65, 0.35], cor: C.amarelo }); }); }
  else if(dorm){ P.push({ t: 'e', p: [0, hy - 0.7, hz + 1.85], s: [0.5, 0.1, 0.16], cor: C.preto }); }
  else { P.push({ t: 'e', p: [0, hy - 0.7, hz + 1.8], s: [0.7, 0.2, 0.18], cor: C.preto }); }
  return P;
}

const OC_MB_CORES_GA = { roxo: 0x5b3bb5, roxo2: 0x7d5cff, barriga: 0xcfc0ff, ciano: 0x45f0ff, isca: 0xffe45c, isca2: 0xfff59a, iscaApagada: 0xb9a85a, rosa: 0xff5fa2, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, lingua: 0xff8fb8, amarelo: 0xffd93d };

function pecasAbissalOC(pose){
  const C = OC_MB_CORES_GA, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto';
  const sq = dorm ? 0.85 : ex ? 0.7 : tel ? 1.1 : 1, ry = 3.0 * sq, by = dorm ? ry : ex ? ry : tel ? 4.8 : 4.3;
  const R = [3.4 * (ex ? 1.12 : 1), ry, 3.9];
  P.push({ t: 'e', p: [0, by, 0], s: R, cor: C.roxo });
  P.push({ t: 'e', p: [0, by + ry * 0.3, -0.6], s: [R[0] * 0.85, ry * 0.8, R[2] * 0.85], cor: C.roxo2 });
  P.push({ t: 'e', p: [0, by - ry * 0.45, 0.8], s: [R[0] * 0.75, ry * 0.5, R[2] * 0.8], cor: C.barriga });
  // cauda
  P.push({ t: 'k', eixo: 'z', p: [0, by, -R[2] * 0.8], s: [1.7 * (ex ? 1.1 : 1), 1.2 * sq, -3.6], cor: C.roxo });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.3, by, -7.0], s: [1.4, 0.22, 1.0], cor: C.rosa }); });
  // barbatanas dorsais e laterais
  [-2.2, -0.8, 0.6].forEach(function(z, i){ const y0 = by + ry * Math.sqrt(Math.max(0.05, 1 - (z / R[2]) * (z / R[2]))) * 0.92; P.push({ t: 'k', p: [0, y0, z], s: [0.5, (tel ? 2.0 : 1.5) * sq, 0.5], cor: i % 2 ? C.ciano : C.rosa }); });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * (R[0] + 0.5), by - 0.4 * sq, 0.4], s: [tel ? 2.4 : 1.7, 0.26, tel ? 1.8 : 1.4], cor: C.rosa }); });
  // pontos bioluminescentes
  [[-2.6, 0.7], [-1.4, 0.2], [0, 0.8], [1.3, 0.3], [2.4, 0.8], [-0.4, -0.9]].forEach(function(q, i){
    const z = q[0], dy = q[1] * sq, k = 1 - (z / R[2]) * (z / R[2]) - (dy / ry) * (dy / ry); if(k <= 0.02) return;
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * (R[0] * Math.sqrt(k) + 0.02), by + dy, z], s: [0.3, 0.3, 0.3], cor: C.ciano }); });
  });
  // boca
  const jawY = by - 1.5 * sq - (tel ? 1.3 : ex ? 0.1 : 0), mouthH = tel ? 1.7 : ex ? 0.5 : 0.28;
  P.push({ t: 'e', p: [0, by - 1.0 * sq - (tel ? 0.5 : 0), 3.3], s: [2.3, mouthH, 1.5], cor: C.preto });
  P.push({ t: 'e', p: [0, jawY, 2.4], s: [2.7, 0.85, 2.1], cor: C.roxo2 });
  if(!dorm){
    const nDentes = 6;
    for(let i = 0; i < nDentes; i++){ const x = -1.75 + i * 0.7, zf = 3.55 - Math.abs(x) * 0.28;
      P.push({ t: 'k', p: [x, by - 0.78 * sq - (tel ? 0.15 : 0), zf], s: [0.19, -(tel ? 0.75 : 0.5), 0.19], cor: C.branco });
      if(!ex) P.push({ t: 'k', p: [x + 0.35, jawY + 0.55, zf - 0.2], s: [0.17, tel ? 0.7 : 0.42, 0.17], cor: C.branco }); }
  } else { [-1, 1].forEach(function(s){ P.push({ t: 'k', p: [s * 1.2, by - 0.78 * sq, 3.55], s: [0.18, -0.4, 0.18], cor: C.branco }); }); }
  if(ex) P.push({ t: 'e', p: [0.2, jawY + 0.1, 4.9], s: [0.55, 0.14, 1.3], cor: C.lingua });
  if(tel) P.push({ t: 'e', p: [0, jawY + 0.5, 3.4], s: [0.9, 0.22, 0.8], cor: C.lingua });
  // bochechas, chifres
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 2.55, by - 0.2 * sq, 2.55], s: [0.45, 0.3, 0.14], cor: C.rosa }); P.push({ t: 'k', p: [s * 1.1, by + ry * 0.92, 1.8], s: [0.32, 0.9 * sq, 0.32], cor: C.amarelo }); });
  // olhos
  [-1, 1].forEach(function(s){
    const ex0 = s * 1.6, ey = by + 0.95 * sq, ez = 2.7;
    if(dorm){
      P.push({ t: 'e', p: [ex0, ey, ez], s: [1.0, 0.2, 0.7], cor: C.roxo2 });
      P.push({ t: 'e', p: [ex0, ey + 0.02, ez + 0.62], s: [0.7, 0.06, 0.14], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: [ex0, ey, ez], s: [0.95, 0.95, 0.8], cor: C.branco });
      P.push({ t: 'c', p: [ex0, ey, ez + 0.72], s: [0.9, 0.15, 0.1], cor: C.preto });
      P.push({ t: 'c', p: [ex0, ey, ez + 0.72], s: [0.15, 0.9, 0.1], cor: C.preto });
    } else {
      const g = tel ? 1.15 : 1;
      P.push({ t: 'e', p: [ex0, ey, ez], s: [1.05, 1.05, 0.85], cor: C.branco });
      P.push({ t: 'e', p: [ex0, ey + 0.02, ez + 0.72], s: [0.5 * g, 0.58 * g, 0.28], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: [ex0 + 0.18, ey + 0.26, ez + 0.95], s: [0.17, 0.17, 0.1], cor: C.branco });
      if(tel) P.push({ t: 'c', p: [ex0, ey + 1.35, ez + 0.2], s: [1.7, 0.26, 0.35], cor: C.preto });
    }
  });
  // isca luminosa
  const orb = dorm ? [0, by + 0.9, 5.2] : ex ? [0, 0.9, 7.0] : tel ? [0, by + 6.2, 5.4] : [0, by + 5.6, 5.0];
  const haste = dorm ? [[0, by + ry * 0.85, 1.2], [0, by + 1.6, 3.2]] : ex ? [[0, by + 1.0, 1.8], [0, 1.3, 4.6]] : [[0, by + ry * 0.9, 1.0], [0, by + 3.9, 1.9], [0, by + 5.0, 3.4]];
  haste.concat([orb]).forEach(function(q, i, a){ if(i === 0) return; const p0 = a[i - 1]; P.push({ t: 'e', p: [(p0[0] + q[0]) / 2, (p0[1] + q[1]) / 2, (p0[2] + q[2]) / 2], s: [0.3, Math.abs(q[1] - p0[1]) / 2 + 0.25, Math.abs(q[2] - p0[2]) / 2 + 0.25], cor: C.roxo2 }); });
  const rO = dorm ? 0.8 : ex ? 0.85 : tel ? 1.45 : 1.1, corO = (dorm || ex) ? C.iscaApagada : tel ? C.isca2 : C.isca;
  P.push({ t: 'e', p: orb, s: [rO, rO, rO], cor: corO });
  if(!dorm && !ex) [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].forEach(function(d){ P.push({ t: 'k', p: [orb[0] + d[0] * rO * 0.7, orb[1], orb[2] + d[2] * rO * 0.7], s: [0.22, 0.01, 0.22], cor: C.ciano }); });
  if(ex) [[-1.6, 3.8, 0.5], [0, 4.5, 0.2], [1.6, 3.8, 0.5]].forEach(function(q){ P.push({ t: 'k', p: [q[0], by + q[1], q[2] + 1.5], s: [0.38, 0.7, 0.38], cor: C.amarelo }); });
  return P;
}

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

const geoTorsoJacare = new THREE.CylinderGeometry(0.72, 1.02, 2.0, 4);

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

const geoSegmentosCaudaJacare = [
  new THREE.BoxGeometry(0.6,0.6,0.8), new THREE.BoxGeometry(0.5,0.5,0.7),
  new THREE.BoxGeometry(0.42,0.42,0.6), new THREE.BoxGeometry(0.32,0.32,0.5),
  new THREE.BoxGeometry(0.22,0.22,0.4)
];

const matDenteJacare = new THREE.MeshStandardMaterial({ color:0xf3eee4, roughness:0.8 });

const matBocaJacare = new THREE.MeshStandardMaterial({ color:0x262626, roughness:0.6 });

const matBochechaJacare = new THREE.MeshStandardMaterial({ color:0xdf9f76, roughness:0.9 });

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

const materialPele   = new THREE.MeshStandardMaterial({ color: estadoJogador.avatar.corPele, roughness:0.65 });

const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 10), materialPele);

const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), materialPele);

const materialNarizOrelha = new THREE.MeshStandardMaterial({ color: 0xA0622E, roughness:0.6 });

const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 10), materialNarizOrelha);

const materiaisLumi = {
  corpo:       new THREE.MeshStandardMaterial({ color:0xE3342B, roughness:0.35 }),
  cabeca:      new THREE.MeshStandardMaterial({ color:0x141414, roughness:0.5 }),
  pinta:       new THREE.MeshStandardMaterial({ color:0x141414, roughness:0.5 }),
  linhaDorsal: new THREE.MeshStandardMaterial({ color:0x141414, roughness:0.5 }),
  olho:        new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.2 }),
  pupila:      new THREE.MeshStandardMaterial({ color:0x0a0a0a, roughness:0.2 }),
  antena:      new THREE.MeshStandardMaterial({ color:0x222222, roughness:0.5 }),
  asa:         new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.15, transparent:true, opacity:0.55 }),
};

function criarModeloLumi(){
  const grupo = new THREE.Group();
  grupo.name = 'Lumi';
  // Corpo (elipsoide vermelho com pintas pretas)
  const geoCorpo = new THREE.SphereGeometry(0.09, 12, 8);
  geoCorpo.scale(1, 0.85, 1.15);
  const corpo = new THREE.Mesh(geoCorpo, materiaisLumi.corpo);
  corpo.castShadow = true;
  grupo.add(corpo);
  const posicoesPintas = [
    [-0.035,0.03,0.06], [0.035,0.03,0.06],
    [-0.045,-0.01,0.02], [0.045,-0.01,0.02],
    [0,0.045,0.02],
    [-0.025,-0.03,-0.03], [0.025,-0.03,-0.03],
  ];
  posicoesPintas.forEach(p=>{
    const pinta = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), materiaisLumi.pinta);
    pinta.position.set(p[0], p[1], p[2]);
    grupo.add(pinta);
  });
  const linha = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.09, 0.006), materiaisLumi.linhaDorsal);
  linha.position.set(0, 0, 0.06);
  grupo.add(linha);
  // Cabeça + olhos + antenas
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), materiaisLumi.cabeca);
  cabeca.position.set(0, 0.01, 0.11);
  cabeca.castShadow = true;
  grupo.add(cabeca);
  [-1, 1].forEach(lado=>{
    const olho = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), materiaisLumi.olho);
    olho.position.set(lado*0.022, 0.015, 0.14);
    grupo.add(olho);
    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), materiaisLumi.pupila);
    pupila.position.set(lado*0.022, 0.015, 0.146);
    grupo.add(pupila);
    const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 6), materiaisLumi.antena);
    antena.position.set(lado*0.02, 0.05, 0.11);
    antena.rotation.x = -0.5;
    antena.rotation.z = lado*0.3;
    antena.name = lado > 0 ? 'antenaDireita' : 'antenaEsquerda';
    grupo.add(antena);
  });
  // Asas (grupo próprio, achatadas e translúcidas, pra animar o bater de asa)
  const grupoAsas = new THREE.Group();
  grupoAsas.name = 'asasLumi';
  [-1, 1].forEach(lado=>{
    const asa = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), materiaisLumi.asa);
    // Fase 3.3 do roadmap 2.0: asas ~3x maiores (escala aplicada só na asa,
    // não no grupo/corpo). A animação de bater de asas usa apenas
    // asa.rotation.z (ver atualizarLumi), que independe desta escala —
    // continua sincronizada normalmente.
    asa.scale.set(0.4*3, 1*3, 0.15*3);
    asa.position.set(lado*0.05, 0.02, -0.02);
    asa.name = lado > 0 ? 'asaDireita' : 'asaEsquerda';
    grupoAsas.add(asa);
  });
  grupo.add(grupoAsas);
  grupo.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return grupo;
}

const matMantoObscuron = new THREE.MeshStandardMaterial({ color: 0x241a33, roughness: 0.75 });

const matPeleObscuron = new THREE.MeshStandardMaterial({ color: 0x8d8a99, roughness: 0.6 });

const matCoroaObscuron = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.3, metalness: 0.85 });

const matOlhoObscuron = new THREE.MeshStandardMaterial({ color: 0xaa33ff, emissive: 0xaa33ff, emissiveIntensity: 1.8, roughness: 0.4 });

const matCajadoObscuron = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.7 });

const matOrbCajadoObscuron = new THREE.MeshStandardMaterial({ color: 0x9b3fff, emissive: 0x9b3fff, emissiveIntensity: 2.0, roughness: 0.3 });

const matPedestalObscuron = new THREE.MeshStandardMaterial({ color: 0x2e2a33, roughness: 0.9 });

function criarObscuron(x, z, anguloY){
  const grupo = new THREE.Group();
  grupo.position.set(x, BASE_Y_NUVEM_CASTELO, z);
  grupo.rotation.y = anguloY || 0;
  // ESCALA_OBSCURON: constante única (mesma convenção já usada em
  // ESCALA_CASTELO) — presença de "chefe" maior que um soldado comum
  // (humano ~1.8), sem reconstruir a geometria toda do zero.
  const ESCALA_OBSCURON = 1.4;
  grupo.scale.setScalar(ESCALA_OBSCURON);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.3, 12), matPedestalObscuron);
  pedestal.position.set(0, 0.15, 0);
  pedestal.castShadow = true;
  grupo.add(pedestal);
  const pernaL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.8, 8), matMantoObscuron);
  pernaL.position.set(-0.16, 0.7, 0); pernaL.castShadow = true; grupo.add(pernaL);
  const pernaR = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.8, 8), matMantoObscuron);
  pernaR.position.set(0.16, 0.7, 0); pernaR.castShadow = true; grupo.add(pernaR);
  // Manto/túnica em cone truncado (mais largo embaixo), cobrindo boa
  // parte das pernas — silhueta de feiticeiro/senhor sombrio, diferente
  // da armadura cilíndrica reta dos soldados.
  const manto = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.55, 1.3, 10), matMantoObscuron);
  manto.position.set(0, 1.35, 0); manto.castShadow = true; grupo.add(manto);
  const bracoL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 8), matMantoObscuron);
  bracoL.position.set(-0.42, 1.55, 0); bracoL.rotation.z = 0.25; bracoL.castShadow = true; grupo.add(bracoL);
  const bracoR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 8), matMantoObscuron);
  bracoR.position.set(0.42, 1.55, 0); bracoR.rotation.z = -0.25; bracoR.castShadow = true; grupo.add(bracoR);
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), matPeleObscuron);
  cabeca.position.set(0, 2.15, 0); cabeca.castShadow = true; grupo.add(cabeca);
  // Capuz (cone aberto por cima da cabeça, mesma técnica do telhado
  // cônico do castelo) — some parte da cabeça, reforça o visual sombrio.
  const capuz = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.5, 12, 1, true), matMantoObscuron);
  capuz.position.set(0, 2.32, -0.02); capuz.castShadow = true; grupo.add(capuz);
  // Coroa fina sobre o capuz — sinaliza "senhor do castelo" sem precisar
  // de rosto detalhado (mesmo espírito econômico dos NPCs genéricos).
  const coroa = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 6, 10), matCoroaObscuron);
  coroa.position.set(0, 2.28, 0); coroa.rotation.x = Math.PI/2; coroa.castShadow = true; grupo.add(coroa);
  // Olhos — só o brilho emissivo aparece de dentro do capuz (sem
  // esclera/pupila separadas como os NPCs comuns; aqui o efeito
  // pretendido é "olhar que brilha na escuridão do capuz").
  const olhoEsq = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), matOlhoObscuron);
  olhoEsq.position.set(-0.07, 2.16, 0.17); grupo.add(olhoEsq);
  const olhoDir = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), matOlhoObscuron);
  olhoDir.position.set(0.07, 2.16, 0.17); grupo.add(olhoDir);
  // Cajado com orbe — segurado pela mão direita, ponta acima da cabeça.
  const cajado = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 8), matCajadoObscuron);
  cajado.position.set(0.55, 1.7, 0.1); cajado.rotation.z = -0.08; cajado.castShadow = true; grupo.add(cajado);
  const orbeCajado = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), matOrbCajadoObscuron);
  orbeCajado.position.set(0.61, 2.58, 0.11); grupo.add(orbeCajado);
  const sprite = criarSpriteTexto('Obscuron');
  sprite.position.y = 2.75;
  grupo.add(sprite);
  // NOVO (v161 — combate do Obscuron): guardado pra que o sistema de
  // combate possa reescrever o texto do sprite (nome + HP) sem precisar
  // criar um segundo sprite por cima. Antes da batalha começar, o texto
  // continua sendo só "Obscuron" (nada muda visualmente até o 1º dano).
  grupo.userData._spriteNome = sprite;
  // Guardado pra atualizarObscuron() animar o brilho (olhos + orbe) sem
  // precisar de nenhuma THREE.PointLight nova (mesma regra de sempre) —
  // só pulso de emissiveIntensity, igual já é feito com as tochas.
  grupo.userData._brilho = { olhoEsq, olhoDir, orbeCajado };
  grupoNuvemCastelo.add(grupo);
  return grupo;
}

const HUB_FLORIDO_POSES = Object.freeze(['dormindo', 'normal', 'agressivo', 'telegrafando', 'atacando', 'exausto']);

const HUB_FLORIDO_CORES = Object.freeze({ verde: 0x4be08a, verde2: 0x2fb36a, verdeMau: 0x2a9d55, rosa: 0xff5fa2, rosa2: 0xff8fc4, vinho: 0xd01c5a, amarelo: 0xffd93d, laranja: 0xff7a2f, laranjaMau: 0xffb02e, branco: 0xffffff, preto: 0x1b1030, marrom: 0x9a5b2e, vermelho: 0xd01c3c, roxo: 0xa56bff });

function hubChefePecasFlorido(pose){   // PURA → lista de peças | null (pose desconhecida). [v375.101 · ETAPA F] REDESIGN aprovado no Three.js Viewer (25-10-26): rosto fofo, nariz, boca grande, pernas maiores. Mesmo contrato (6 poses, tipos e/y/k/c, frente +z).
  if(HUB_FLORIDO_POSES.indexOf(pose) < 0) return null;
  const C = Object.assign({}, HUB_FLORIDO_CORES, { creme: 0xfff1b8, marrom2: 0x6e4526, boca: 0x5a1020 });
  const P = [], KE = 1.25, DY = 1.74 * KE - 1.7;   // escala do protótipo → jogo; DY mantém os pés no mesmo chão de antes (y≈-1,7)
  const dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', atk = pose === 'atacando', agr = pose === 'agressivo', mau = tel || atk || agr;
  const add = function(t, p, s, cor, rot){ const o = { t: t, p: [p[0] * KE, p[1] * KE + DY, p[2] * KE], s: [s[0] * KE, s[1] * KE, s[2] * KE], cor: cor }; if(rot) o.rot = rot; P.push(o); return o; };
  const E = function(p, s, cor, rot){ return add('e', p, s, cor, rot); };
  const Y = function(p, s, cor, rot){ return add('y', p, s, cor, rot); };
  const N = function(p, s, cor, rot){ return add('k', p, s, cor, rot); };
  const B = function(p, s, cor, rot){ return add('c', p, s, cor, rot); };
  const sq = ex ? 0.85 : 1, by = dorm ? -0.15 : tel ? 0.2 : atk ? -0.1 : agr ? 0.03 : 0, bz = atk ? 0.25 : 0;
  const corpo = mau ? C.verdeMau : C.verde;
  // corpo + barriguinha
  E([0, by, bz], [1.15 * (agr ? 1.08 : 1), 1.0 * sq * (atk ? 0.92 : 1), 1.05], corpo);
  E([0, by - 0.5 * sq, bz + 0.8], [0.78, 0.5 * sq, 0.3], C.creme);
  // pernas (ligadas ao corpo) + pés grandes
  const footY = -1.5 + (ex ? 0.2 : 0) + (atk ? 0.1 : 0), footZ = 0.28 + (atk ? 0.3 : 0), legTop = by - 0.7 * sq;
  [-1, 1].forEach(function(s){
    Y([s * 0.55, (legTop + footY) / 2, footZ - 0.16], [0.27, legTop - footY, 0.27], C.marrom);
    E([s * 0.55, footY, footZ], [0.46, 0.24, 0.62], C.marrom2);
    // braço-folha (+ garra quando bravo)
    const up = tel ? 1.0 : ex ? -0.6 : atk ? -0.9 : agr ? 0.9 : 0.2, ay = by + 0.15 + up * 0.4, az = bz + (atk ? -0.35 : 0);
    E([s * 1.3, ay, az], [0.55, 0.15, 0.28], mau ? C.verdeMau : C.verde2, [0, 0, s * (0.5 + up * 0.5)]);
    if(agr || atk) N([s * 1.85, ay + 0.05, az], [0.08, 0.3, 0.08], C.vinho, [0, 0, -s * 1.4]);
    E([s * 0.8, by + 0.0, bz + 0.85], [0.2, 0.12, 0.06], mau ? C.vinho : C.rosa);   // bochecha
    // olhos
    const ox = s * 0.4, oy = by + 0.4 * sq, oz = bz;
    if(dorm){ E([ox, oy - 0.05, oz + 0.99], [0.26, 0.05, 0.06], C.preto); }
    else if(ex){ B([ox, oy, oz + 1.0], [0.08, 0.5, 0.06], C.preto, [0, 0, 0.78]); B([ox, oy, oz + 1.0], [0.08, 0.5, 0.06], C.preto, [0, 0, -0.78]); }
    else if(mau){
      E([ox, oy, oz + 0.9], [0.3, 0.3, 0.2], C.branco);
      E([ox, oy - 0.03, oz + 1.04], [0.17, 0.2, 0.1], C.vermelho);
      E([ox, oy - 0.03, oz + 1.12], [0.07, 0.09, 0.04], C.preto);
      B([ox, oy + 0.5, oz + 1.0], [0.5, 0.09, 0.07], C.preto, [0, 0, s * -0.55]);
    } else {
      E([ox, oy, oz + 0.9], [0.3, 0.38, 0.2], C.branco);
      E([ox + s * 0.02, oy - 0.02, oz + 1.04], [0.17, 0.22, 0.1], C.preto);
      E([ox + 0.07, oy + 0.1, oz + 1.12], [0.06, 0.06, 0.04], C.branco);   // brilho do olhar
    }
  });
  // nariz
  E([0, by + 0.15 * sq, bz + 1.06], [0.13, 0.1, 0.1], C.laranja);
  E([-0.04, by + 0.18 * sq, bz + 1.15], [0.035, 0.03, 0.03], C.branco);
  // boca grande
  const my = by - 0.27 * sq, mz = bz + 0.98;
  if(dorm){ E([0, my, mz], [0.3, 0.1, 0.1], C.boca); }
  else if(ex){ E([0, my, mz], [0.4, 0.18, 0.1], C.boca); E([0.14, my - 0.22, mz + 0.05], [0.14, 0.26, 0.07], C.rosa2); }
  else if(agr || atk || tel){
    const gr = atk ? 1.1 : tel ? 0.75 : 1;
    E([0, my, mz], [0.58 * gr, (atk ? 0.4 : 0.3) * (tel ? 0.85 : 1), 0.12], C.boca);
    const nd = tel ? 3 : 5;
    for(let i = 0; i < nd; i++) N([(i - (nd - 1) / 2) * 0.15 * gr, my + 0.17, mz + 0.08], [0.06, 0.22, 0.06], C.branco, [Math.PI, 0, 0]);
    if(!tel) for(let i = 0; i < 4; i++) N([(i - 1.5) * 0.15 * gr, my - (atk ? 0.22 : 0.17), mz + 0.08], [0.05, 0.17, 0.05], C.branco);
    if(atk) E([0, my - 0.15, mz + 0.06], [0.24, 0.1, 0.08], C.rosa2);
  } else {
    E([0, my, mz], [0.46, 0.34, 0.12], C.boca);
    E([0, my - 0.18, mz + 0.06], [0.24, 0.12, 0.08], C.rosa2);
    E([0, my + 0.2, mz + 0.07], [0.36, 0.08, 0.06], C.branco);
  }
  // coroa de pétalas
  const topY = by + 0.95 * sq, nP = 8;
  const r0 = dorm ? 0.3 : tel ? 1.0 : ex ? 0.9 : atk ? 1.3 : agr ? 0.9 : 0.85;
  const tilt = dorm ? 1.3 : tel ? 1.0 : ex ? -1.0 : atk ? -0.1 : agr ? -0.25 : 0.3;
  for(let i = 0; i < nP; i++){
    const an = i / nP * Math.PI * 2, cor = mau ? (i % 2 ? C.vinho : C.vermelho) : (i % 2 ? C.rosa : C.rosa2);
    E([Math.cos(an) * r0, topY + (dorm ? 0.25 : 0.12), Math.sin(an) * r0 + bz * 0.5], atk ? [0.7, 0.08, 0.28] : [0.5, 0.17, 0.3], cor, [0, -an, tilt]);
    if(agr) N([Math.cos(an) * (r0 + 0.55), topY + 0.35, Math.sin(an) * (r0 + 0.55)], [0.08, 0.3, 0.08], C.vinho);
  }
  E([0, topY + 0.12, bz * 0.5], [0.42, 0.3, 0.42], mau ? C.laranja : C.amarelo);
  if(agr) for(let i = 0; i < 5; i++){ const an = (i - 2) * 0.45; N([Math.sin(an) * 1.0, by + 0.75, bz - 0.7], [0.1, 0.38, 0.1], C.vinho, [-0.7, 0, 0]); }   // espinhos nas costas
  if(ex){ E([-0.8, topY + 1.0, 0.2], [0.17, 0.17, 0.17], C.amarelo); E([0, topY + 1.3, -0.1], [0.17, 0.17, 0.17], C.roxo); E([0.8, topY + 1.0, 0.2], [0.17, 0.17, 0.17], C.amarelo); }   // estrelas
  if(tel) for(let i = 0; i < 3; i++) Y([-0.4 + i * 0.4, topY + 1.2, 0.3], [0.07, 0.35, 0.07], C.vermelho);   // "!" de aviso
  if(atk) for(let i = 0; i < 4; i++) Y([0, by - 0.15 + (i - 1.5) * 0.3, -1.4 - i * 0.25], [0.04, 0.7, 0.04], C.branco, [Math.PI / 2, 0, 0]);   // rastros de velocidade
  return P;
}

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

function hubChefeGeometriasFlorido(){ const o = {}; HUB_FLORIDO_POSES.forEach(function(p){ o[p] = hubChefeMontarMalha(hubChefePecasFlorido(p)); }); return o; }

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

const HUB_GVENTOS_POSES = Object.freeze(['dormindo', 'normal', 'agressivo', 'telegrafando', 'atacando', 'exausto']);

const HUB_GVENTOS_CORES = Object.freeze({ corpo: 0x4aa3ff, corpo2: 0x2f6fd6, barriga: 0xdff4ff, pena: 0x9fd8ff, penaEscura: 0x1f4fb0, crista: 0xff6fa8, rocha: 0x8a909c, rocha2: 0x646b78, pata: 0xffb62e, garra: 0xf3e9d2, bico: 0xffc83d,
  dente: 0xfffcf0, boca: 0x7a1236, lingua: 0xff6b8b, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, iris: 0xffd23d, nuvem: 0xeaf8ff, estrela: 0xffe14d });

function hubChefePecasGVentos(pose, opc){   // PURA → lista de peças | null (pose desconhecida). [v375.96] opc.asas === 'fechadas' dobra as asas (só a Arena usa). [v375.102 · ETAPA F2] REDESIGN aprovado no Three.js Viewer (25-10-26): ave rechonchuda, olhos ENORMES com brilhos, cachecol, óculos de aviador, espiral de vento, topete rosa
  if(HUB_GVENTOS_POSES.indexOf(pose) < 0) return null;
  const fech = !!(opc && opc.asas === 'fechadas'), C = HUB_GVENTOS_CORES, P = [], KE = 1.4, DY = -0.3, dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', atk = pose === 'atacando', agr = pose === 'agressivo', mau = tel || atk || agr;
  const N2 = { crista2: 0xffb0cf, bochecha: 0xff8fb5, cachecol: 0xff5a4d, cachecol2: 0xffe14d, lente: 0x7fe0ff, aro: 0xffb62e, iris: 0xffa51f, nuvem: C.nuvem };
  const A = function(t, p, s, cor, rot){ const o = { t: t, p: [p[0] * KE, p[1] * KE + DY, p[2] * KE], s: [s[0] * KE, s[1] * KE, s[2] * KE], cor: cor }; if(rot) o.rot = rot; P.push(o); return o; };
  const E = function(p, s, cor, rot){ return A('e', p, s, cor, rot); };
  const Y = function(p, s, cor, rot){ return A('y', p, [s[0], s[1], s[0]], cor, rot); };
  const N = function(p, s, cor, rot){ return A('k', p, s, cor, rot); };
  const B = function(p, s, cor, rot){ return A('c', p, s, cor, rot); };
  const by = ex ? -0.2 : dorm ? -0.35 : tel ? 0.3 : atk ? -0.05 : agr ? 0.1 : 0, dz = atk ? 0.4 : 0, inc = atk ? 0.3 : 0;
  // corpo rechonchudo + barriga + espiral de vento (emblema) + 3 gominhos de pena no peito
  E([0, by + 0.2, dz], [1.45 * (ex ? 1.06 : 1), 1.4 * (ex ? 0.9 : 1), 1.3], C.corpo, inc ? [inc, 0, 0] : undefined);
  E([0, by - 0.05, 0.75 + dz], [0.95, 0.95 * (ex ? 0.9 : 1), 0.7], C.barriga);
  for(let i = 0; i < 6; i++){ const a = i * 0.9, r = 0.08 + i * 0.07; B([Math.cos(a) * r, by - 0.05 + Math.sin(a) * r, 1.43 + dz], [0.15, 0.09, 0.06], C.corpo, [0, 0, a + Math.PI / 2]); }
  for(let i = -1; i <= 1; i++) N([i * 0.4, by + 0.55, 1.0 + dz], [0.17, 0.5, 0.1], C.pena, [Math.PI * 0.95, 0, 0]);
  // cauda em leque (5 penas)
  for(let i = -2; i <= 2; i++) N([i * 0.34, by + 0.35, -1.55], [0.24, 1.5 - Math.abs(i) * 0.1, 0.15], i % 2 ? C.corpo2 : C.penaEscura, [-1.15, i * 0.28, 0]);
  // pernas curtas e pés grandes (chão em y = -2,4)
  [-1, 1].forEach(function(s){
    Y([s * 0.6, -1.05, 0.1 + dz * 0.5], [0.22, 0.5], C.pata);
    E([s * 0.6, -1.32, 0.5 + dz * 0.5], [0.55, 0.17, 0.68], C.pata);
    for(let i = -1; i <= 1; i++) N([s * 0.6 + i * 0.3, -1.3, 1.1 + dz * 0.5], [0.11, 0.38, 0.11], C.garra, [Math.PI / 2, 0, -i * 0.25]);
  });
  // asas: leque de 5 penas por lado (aberta / dobrada / levantada / caída)
  const modo = fech || dorm ? 'fechada' : ex ? 'caida' : tel ? 'susto' : 'aberta', Lm = atk ? 1.35 : tel ? 1.4 : agr ? 1.1 : 1;
  [-1, 1].forEach(function(s){
    const bx = s * 1.6, byy = by + 0.15, bz = -0.1;
    E([bx + s * 0.25, byy, bz], [0.55, 0.5, 0.6], C.corpo2);
    for(let i = 0; i < 5; i++){
      let ang, len = (2.3 - Math.abs(i - 2) * 0.15) * Lm;
      if(modo === 'fechada'){ ang = -1.25 - i * 0.04; len = dorm ? 1.6 : 1.9; }
      else if(modo === 'caida'){ ang = -0.5 - i * 0.22; len = 2.0; }
      else if(modo === 'susto') ang = 0.95 + i * 0.25;
      else ang = (atk ? 0.15 : 0.3) + i * 0.3;
      const dx = s * Math.cos(ang), dy = Math.sin(ang);
      if(dy < -0.05 && byy + dy * len < -1.46) len = (-1.46 - byy) / dy;   // asas penduradas não furam o chão
      N([bx + s * 0.3 + dx * len / 2, byy + dy * len / 2, bz - 0.15 - i * 0.08], [0.36, len, 0.2], i % 2 ? C.pena : C.penaEscura, [0, 0, Math.atan2(-dx, dy)]);
    }
  });
  // cabeça grande e redonda
  const hy = by + (dorm ? 1.35 : ex ? 1.6 : 1.85), ey = hy + 0.12, hz = dz;
  E([0, hy, 0.25 + hz], [1.6, 1.45, 1.35], C.corpo);
  E([0, hy - 0.5, 0.9 + hz], [1.0, 0.6, 0.6], C.barriga);
  // cachecol vermelho/amarelo: anel de 8 blocos no pescoço + ponta que voa para trás
  for(let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; B([Math.cos(a) * 1.05, hy - 1.2, 0.3 + hz + Math.sin(a) * 1.05], [0.62, 0.5, 0.5], k % 2 ? N2.cachecol2 : N2.cachecol, [0, -a, 0]); }
  for(let i = 0; i < 4; i++) B([1.0, hy - 1.2 + Math.sin(i * 0.9) * 0.25 + (ex ? -0.2 : 0), -0.5 - i * 0.42 + hz], [0.4 - i * 0.04, 0.3, 0.45], i % 2 ? N2.cachecol2 : N2.cachecol);
  // óculos de aviador na testa (anéis de 6 blocos + lente + tira)
  const th = -0.5, ct = Math.cos(th), st = Math.sin(th), gy = hy + 0.95, gz = 0.95 + hz;
  const OG = function(x, y, z){ return [x, gy + y * ct - z * st, gz + y * st + z * ct]; };
  [-1, 1].forEach(function(s){
    for(let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2; B(OG(s * 0.5 + Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0), [0.2, 0.2, 0.14], N2.aro, [th, 0, 0]); }
    B(OG(s * 0.5, 0, 0.02), [0.5, 0.5, 0.06], N2.lente, [th, 0, 0]);
  });
  B(OG(0, 0, 0), [0.3, 0.12, 0.12], N2.aro, [th, 0, 0]);
  B(OG(0, 0, -0.9), [2.3, 0.1, 0.1], C.preto, [th, 0, 0]);
  // topete rebelde: 3 plumas rosa
  const arr = (atk || agr || tel) ? 0.55 : ex ? -0.7 : 0;
  [-1, 0, 1].forEach(function(i){ N([i * 0.3, hy + 1.35, 0.0 + hz], [0.2, 1.1 + (i === 0 ? 0.5 : 0), 0.15], C.crista, [-0.35, 0, -i * 0.3 + arr * i * 0.5]); });
  [-1, 1].forEach(function(s){ E([s * 1.1, hy - 0.55, 1.0 + hz], [0.3, 0.2, 0.12], N2.bochecha); });
  // OLHOS ENORMES (esclera + íris + pupila + 2 brilhos) e sobrancelhas
  [-1, 1].forEach(function(s){
    const x = s * 0.68, z0 = 1.0 + hz;
    if(dorm){ B([x, ey - 0.1, z0 + 0.5], [0.7, 0.08, 0.1], C.preto); B([x + s * 0.3, ey - 0.02, z0 + 0.5], [0.2, 0.08, 0.1], C.preto, [0, 0, s * 0.5]); return; }
    E([x, ey, z0 + 0.15], [0.7, 0.8, 0.42], C.branco);
    if(ex){ [0.7, -0.7].forEach(function(a){ Y([x, ey, z0 + 0.6], [0.07, 1.0], C.preto, [0, 0, a]); }); Y([x, ey + 0.95, z0 + 0.15], [0.06, 0.7], C.preto, [0, 0, Math.PI / 2 - s * 0.3]); return; }
    E([x, ey - 0.03, z0 + 0.5], [0.5, 0.56, 0.1], mau ? C.vermelho : N2.iris);
    E([x, ey - 0.03, z0 + 0.6], [mau ? 0.3 : 0.3, 0.34, 0.08], C.preto);
    B([x - s * 0.17, ey + 0.2, z0 + 0.72], [0.2, 0.2, 0.05], C.branco); B([x + s * 0.14, ey - 0.17, z0 + 0.72], [0.1, 0.1, 0.05], C.branco);
    if(mau){ E([x - s * 0.18, ey + 0.62, z0 + 0.52], [0.85, 0.38, 0.2], C.corpo, [0, 0, s * 0.5]); Y([x, ey + 0.95, z0 + 0.25], [0.11, 0.95], C.preto, [0, 0, Math.PI / 2 + s * 0.62]); }
    else { E([x, ey - 0.72, z0 + 0.5], [0.7, 0.22, 0.2], C.corpo); Y([x, ey + 1.0, z0 + 0.15], [0.08, 0.75], C.preto, [0, 0, Math.PI / 2 + s * 0.2]); }
  });
  // bico e boca
  if(mau){   // bravo: bico aberto, interior vinho e 2 presinhas (atacando abre mais)
    const ab = atk ? 0.75 : 0.45;
    E([0, hy - 0.55, 1.4 + hz], [0.45, 0.14, 0.45], C.bico); E([0, hy - 0.55 - ab - 0.0, 1.3 + hz], [0.42, 0.14, 0.42], C.bico); E([0, hy - 0.55 - ab / 2, 1.22 + hz], [0.3, 0.12 + ab / 2, 0.22], C.boca);
    [-0.2, 0.2].forEach(function(x){ N([x, hy - 0.68, 1.55 + hz], [0.07, 0.22, 0.07], C.dente, [Math.PI, 0, 0]); });
  } else if(pose === 'normal'){   // alegre: sorrisão com língua
    N([0, hy - 0.5, 1.6 + hz], [0.24, 0.5, 0.24], C.bico, [Math.PI / 2, 0, 0]);
    E([0, hy - 0.92, 1.28 + hz], [0.6, 0.28, 0.3], C.boca); E([0, hy - 1.02, 1.42 + hz], [0.32, 0.13, 0.14], C.lingua);
  } else {   // dormindo / exausto: bico pequeno + boquinha mole
    E([0, hy - 0.6, 1.35 + hz], [0.36, 0.1, 0.22], C.preto); E([0.05, hy - 0.78, 1.35 + hz], [0.14, 0.1, 0.1], C.lingua); N([0, hy - 0.35, 1.6 + hz], [0.22, 0.45, 0.22], C.bico, [Math.PI / 2, 0, 0]);
  }
  // extras por pose
  if(tel){ for(let k = 0; k < 2; k++) for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2 + k * 0.4, r = 3.0 + k * 0.6; B([Math.cos(a) * r, -0.2 + k * 1.0, Math.sin(a) * r], [1.1, 0.12, 0.35], N2.nuvem, [0, -a - Math.PI / 2, 0]); } }   // 16 anéis de vento
  if(atk) for(let i = 0; i < 3; i++) B([(i - 1) * 0.8, by + 0.4, -2.9 - i * 0.2], [0.12, 0.12, 1.0], N2.nuvem);   // rastros de velocidade
  if(ex) [[-0.8, hy + 2.1, 0.3], [0.2, hy + 2.5, 0], [0.9, hy + 2.05, 0.4]].forEach(function(p, i){ B(p, [0.3, 0.3, 0.3], C.estrela, [0.4 + i, 0.6, 0.3]); });   // 3 estrelas
  return P;
}

function hubChefeGeometriasGVentos(){ const o = {}; HUB_GVENTOS_POSES.forEach(function(p){ o[p] = hubChefeMontarMalha(hubChefePecasGVentos(p)); }); return o; }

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

const HUB_GRAIZES_POSES = Object.freeze(['dormindo', 'normal', 'agressivo', 'telegrafando', 'atacando', 'exausto']);

const HUB_GRAIZES_CORES = Object.freeze({ casca: 0x8a5a2b, casca2: 0x5e3a1c, miolo: 0xd9a066, folha: 0x3fbf4a, folha2: 0x1f7a30, folhaSeca: 0xb7a02e, musgo: 0x7fd35a, raiz: 0x6b4423, raizPonta: 0xc98a4b,
  dente: 0xfffcf0, boca: 0x6a1030, lingua: 0xff6b8b, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, iris: 0x7be04a, cogu: 0xff5a5a, estrela: 0xffe14d });

function hubGRaizesMatEuler(r){   // Euler XYZ (convenção do Three: R = Rx·Ry·Rz) → matriz 3x3 [linha][coluna]
  const a = r[0] || 0, b = r[1] || 0, c = r[2] || 0, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [[cb * cc, -cb * sc, sb], [ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb], [sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb]];
}

function hubGRaizesMatMul(A, B){ const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) R[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]; return R; }

function hubGRaizesEulerDeMat(m){   // matriz → Euler XYZ (mesmo algoritmo do Three)
  const y = Math.asin(Math.max(-1, Math.min(1, m[0][2])));
  if(Math.abs(m[0][2]) < 0.9999999) return [Math.atan2(-m[1][2], m[2][2]), y, Math.atan2(-m[0][1], m[0][0])];
  return [Math.atan2(m[2][1], m[1][1]), y, 0];
}

function hubChefePecasGRaizes(pose){   // PURA → lista de peças | null (pose desconhecida). [v375.103 · ETAPA F3] REDESIGN aprovado no Three.js Viewer (25-10-26): toquinho rechonchudo, olhos ENORMES com brilhos, brotinho, cogumelo, anéis de tronco na barriga
  if(HUB_GRAIZES_POSES.indexOf(pose) < 0) return null;
  const C = HUB_GRAIZES_CORES, P = [], DY = -0.77, dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', atk = pose === 'atacando', agr = pose === 'agressivo', mau = tel || atk || agr;
  const N2 = { casca: 0x9a6431, miolo: 0xe3b073, bochecha: 0xff9a8a, broto: 0x9be564, flor: 0xffd1e6, iris: 0x4cc24c, cogu: 0xe0453a, seca: 0xb7a02e };
  const by = dorm ? -0.5 : tel ? 0.2 : ex ? -0.25 : 0;
  const corpoT = { p: [0, 0, 0], r: [atk ? 0.3 : 0, 0, ex ? 0.15 : 0] };   // grupo do corpo (rotação sobre a origem)
  const mk = function(tipo, grupos){   // construtor de peça com a pilha de grupos (do mais interno para o mais externo) assada na peça
    return function(p, s, cor, rot){
      let v = [p[0], p[1], p[2]], M = hubGRaizesMatEuler(rot || [0, 0, 0]);
      for(let g = 0; g < grupos.length; g++){ const T = grupos[g], R = hubGRaizesMatEuler(T.r); v = [R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2] + T.p[0], R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2] + T.p[1], R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2] + T.p[2]]; M = hubGRaizesMatMul(R, M); }
      const o = { t: tipo, p: [v[0], v[1] + DY, v[2]], s: s, cor: cor }, e = hubGRaizesEulerDeMat(M); if(Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) > 1e-6) o.rot = e;
      P.push(o); return o;
    };
  };
  const bg = [corpoT], E = mk('e', bg), Y = mk('y', bg), N = mk('k', bg), B = mk('c', bg);                 // peças do corpo (grupo do corpo)
  const E0 = mk('e', []), N0 = mk('k', []), B0 = mk('c', []);                                              // peças soltas (pés, raízes do chão, estrelas)
  const YR = function(p, r, h, cor, rot){ return Y(p, [r, h, r], cor, rot); };
  // tronco rechonchudo + barriga clara com anéis de árvore (emblema: 4 discos concentrados)
  E([0, by + 0.2, 0], [1.8, 1.5, 1.6], C.casca);
  E([0, by - 0.05, 0.85], [1.1, 1.0, 0.7], N2.miolo);
  [[0.62, C.casca2], [0.5, N2.miolo], [0.34, C.casca2], [0.2, N2.miolo]].forEach(function(q, i){ YR([0, by - 0.05, 1.5 + i * 0.02], q[0], 0.06, q[1], [Math.PI / 2, 0, 0]); });
  // musgo nos ombros + cogumelinho
  E([-1.15, by + 1.25, 0.2], [0.7, 0.32, 0.7], C.musgo); E([1.2, by + 1.1, -0.3], [0.55, 0.28, 0.55], C.musgo);
  YR([-1.15, by + 1.6, 0.2], 0.1, 0.5, C.branco); E([-1.15, by + 1.9, 0.2], [0.4, 0.25, 0.4], N2.cogu); [[-1.3, 2.05, 0.3], [-1.0, 2.0, 0.1]].forEach(function(q){ B([q[0], by + q[1], q[2]], [0.16, 0.1, 0.16], C.branco); });
  // pés de raiz (2 patas grandes com 3 dedos) + 3 raízes no chão
  [-1, 1].forEach(function(s){ E0([s * 0.85, -1.15, 0.3], [0.65, 0.4, 0.85], C.raiz); for(let i = -1; i <= 1; i++) N0([s * 0.85 + i * 0.32, -1.2, 1.05], [0.15, 0.55, 0.15], C.raizPonta, [Math.PI / 2, 0, -i * 0.25]); });
  [[-1.5, -0.9], [1.5, -0.9], [0, -1.7]].forEach(function(q){ N0([q[0], -1.35, q[1]], [0.3, 1.3, 0.3], C.raiz, [(q[1] < 0 ? -1.2 : 0), q[0] * 0.3, q[0] * 0.4]); });
  // braços de raiz com mãozinha de folha (grupo do braço dentro do grupo do corpo)
  [-1, 1].forEach(function(s){
    const rx = tel ? 0.2 : atk ? -1.4 : dorm ? -0.2 : agr ? -0.5 : 0, rz = s * (tel ? 2.7 : atk ? 0.35 : dorm ? 0.5 : ex ? 0.5 : agr ? 2.0 : 2.3), La = (dorm || ex) ? 0.6 : 1;   // braços pendurados ficam mais curtos (não furam o chão)
    const g = [{ p: [s * 1.85, by + 0.4, 0.2], r: [rx, 0, rz] }, corpoT], Ya = mk('y', g), Ea = mk('e', g), Na = mk('k', g);
    Ya([0, -0.9 * La, 0], [0.33, 1.8 * La, 0.33], C.raiz); Ea([0, -1.85 * La, 0], [0.46, 0.42, 0.46], C.casca2);
    for(let i = -1; i <= 1; i++){ Na([i * 0.3, -2.3 * La, 0], [0.14, 0.7, 0.14], C.raizPonta, [0, 0, Math.PI + i * 0.3]); if(atk || agr) Na([i * 0.3, -2.75 * La, 0], [0.07, 0.3, 0.07], C.dente, [0, 0, Math.PI + i * 0.3]); }
    Ea([0, -2.55 * La, 0], [0.28, 0.55, 0.12], ex ? N2.seca : C.folha);
  });
  // cabeça grande + queixo claro
  const hy = by + (dorm ? 1.7 : 1.9), ey = hy + 0.18;
  E([0, hy, 0.2], [1.95, 1.6, 1.45], C.casca);
  E([0, hy - 0.65, 0.95], [1.15, 0.55, 0.55], N2.miolo);
  // coroa de folhas fofas + brotinho (flor quando alegre; secos quando exausto)
  const cf = ex ? N2.seca : C.folha, cf2 = ex ? N2.seca : C.musgo, cd = ex ? -0.3 : 0;
  [[0, 1.45, 0, 1.05], [-1.1, 1.25, 0.1, 0.8], [1.1, 1.25, 0.1, 0.8], [-0.55, 1.6, -0.5, 0.7], [0.6, 1.6, -0.5, 0.7]].forEach(function(q, i){ E([q[0], hy + q[1] + (Math.abs(q[0]) > 0.9 ? cd : 0), q[2]], [q[3], q[3] * 0.62, q[3]], i % 2 ? cf : cf2); });
  const sy = hy + 2.2, sc0 = ex ? N2.seca : N2.broto;
  YR([0.15, sy + 0.35, 0.3], 0.09, 0.9, sc0);
  E([-0.23, sy + 0.85, 0.3], [0.42, 0.14, 0.2], ex ? N2.seca : C.folha, [0, 0, 0.5 + (ex ? -0.9 : 0)]); E([0.53, sy + 0.85, 0.3], [0.42, 0.14, 0.2], ex ? N2.seca : C.folha, [0, 0, -0.5 - (ex ? -0.9 : 0)]);
  if(pose === 'normal') E([0.15, sy + 1.05, 0.3], [0.22, 0.22, 0.22], N2.flor);
  [-1, 1].forEach(function(s){ E([s * 1.4, hy - 0.6, 0.95], [0.3, 0.2, 0.12], N2.bochecha); });
  // OLHOS ENORMES (esclera + íris + pupila + 2 brilhos) e sobrancelhas de galho
  const KO = 1.25;
  [-1, 1].forEach(function(s){
    const x = s * 0.82;
    if(dorm){ B([x, ey - 0.1, 1.55], [0.9, 0.09, 0.12], C.preto); B([x + s * 0.4, ey - 0.02, 1.55], [0.25, 0.09, 0.12], C.preto, [0, 0, s * 0.5]); return; }
    E([x, ey, 1.15], [0.7 * KO, 0.8 * KO, 0.42], C.branco);
    if(ex){ [0.7, -0.7].forEach(function(a){ YR([x, ey, 1.62], 0.08, 1.25, C.preto, [0, 0, a]); }); }
    else {
      E([x, ey - 0.04, 1.5], [0.5 * KO, 0.56 * KO, 0.1], mau ? C.vermelho : N2.iris);
      E([x, ey - 0.04, 1.62], [0.3 * KO, 0.345 * KO, 0.08], C.preto);
      B([x - s * 0.17 * KO, ey + 0.25, 1.75], [0.24, 0.24, 0.05], C.branco); B([x + s * 0.14 * KO, ey - 0.21, 1.75], [0.12, 0.12, 0.05], C.branco);
      if(mau) E([x - s * 0.18 * KO, ey + 0.62 * KO, 1.52], [0.85 * KO, 0.38 * KO, 0.2], C.casca, [0, 0, s * 0.5]);
      else E([x, ey - 0.72 * KO, 1.5], [0.7 * KO, 0.22 * KO, 0.2], C.casca);
    }
    const yb = ey + (mau ? 1.2 : ex ? 1.3 : 1.25), rot = mau ? Math.PI / 2 + s * 0.6 : ex ? Math.PI / 2 - s * 0.3 : Math.PI / 2 + s * 0.15;
    YR([x, yb, 1.25], 0.11, 1.05, C.casca2, [0, 0, rot]);
    if(!ex) N([x, yb + 0.2, 1.3], [0.07, 0.3, 0.07], C.folha2);
  });
  // nariz de nó + boca
  E([0, hy - 0.38, 1.5], [0.24, 0.2, 0.24], C.casca2);
  const my = hy - 1.0;
  if(mau){ E([0, my, 1.15], [0.7, 0.35, 0.3], C.boca); [-0.4, -0.13, 0.13, 0.4].forEach(function(x){ N([x, my + 0.23, 1.35], [0.1, 0.3, 0.1], C.dente, [Math.PI, 0, 0]); }); }
  else if(pose === 'normal'){ E([0, my, 1.2], [0.62, 0.3, 0.3], C.boca); E([0, my - 0.1, 1.34], [0.34, 0.13, 0.14], C.lingua); }
  else { E([0, my, 1.2], [0.4, 0.1, 0.22], C.preto); E([0.05, my - 0.15, 1.25], [0.14, 0.1, 0.1], C.lingua); }
  // extras por pose
  if(tel){ for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2, r = 3.8 + (i % 2) * 0.6; N0([Math.cos(a) * r, -0.43, Math.sin(a) * r], [0.35, 2.4 + (i % 3) * 0.5, 0.35], C.raiz, [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]); } }   // 8 raízes brotando
  if(atk){ for(let i = 0; i < 5; i++) N0([(i - 2) * 1.1, -0.83, 3.8 + Math.abs(i - 2) * 0.3], [0.3, 1.8, 0.3], C.raiz, [-0.3, 0, 0]); }   // 5 raízes à frente
  if(ex){ [[-0.8, 2.3], [0.2, 2.7], [0.9, 2.25]].forEach(function(q, i){ B0([q[0], hy + q[1], 0.3 + i * 0.1], [0.34, 0.34, 0.12], C.estrela, [0, 0, 0.4 + i]); }); }   // 3 estrelas
  return P;
}

function hubChefeGeometriasGRaizes(){ const o = {}; HUB_GRAIZES_POSES.forEach(function(p){ o[p] = hubChefeMontarMalha(hubChefePecasGRaizes(p)); }); return o; }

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

function hubLojaChapeuCogumelo(E, Q, n, cTopo, cBase){
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(E, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.54); geo.scale(1, Q, 1);
  const pos = geo.attributes.position, cores = new Float32Array(pos.count * 3), cT = new THREE.Color(cTopo), cB = new THREE.Color(cBase), tmp = new THREE.Color();
  geo.computeBoundingBox(); const bb = geo.boundingBox;
  for(let i = 0; i < pos.count; i++){ const k = (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y); tmp.lerpColors(cB, cT, THREE.MathUtils.clamp(k, 0, 1)); cores[i * 3] = tmp.r; cores[i * 3 + 1] = tmp.g; cores[i * 3 + 2] = tmp.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const topo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); topo.castShadow = true; g.add(topo);
  let seed = 7; const rnd = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // pintinhas sempre iguais
  const cp = [16249572, 15984320], up = new THREE.Vector3(0, 1, 0);
  for(let i = 0; i < n; i++){
    const K = 0.22 + rnd() * 0.95, O = rnd() * Math.PI * 2, G = E * (0.96 + rnd() * 0.08);
    const w = new THREE.Vector3(G * Math.sin(K) * Math.cos(O), G * Math.cos(K) * Q, G * Math.sin(K) * Math.sin(O));
    const P = new THREE.Vector3(Math.sin(K) * Math.cos(O), Math.cos(K) / Q, Math.sin(K) * Math.sin(O)).normalize(), f = 0.16 + rnd() * 0.17;
    const pinta = new THREE.Mesh(new THREE.SphereGeometry(f, 16, 12), new THREE.MeshStandardMaterial({ color: cp[i % 2], roughness: 0.85 }));
    pinta.scale.set(1, 0.38, 1); pinta.position.copy(w).addScaledVector(P, 0.015); pinta.quaternion.setFromUnitVectors(up, P); g.add(pinta);
  }
  return g;
}

function hubLojaMusguito(){
  const G = new THREE.Group(), mat = function(c, r){ return new THREE.MeshStandardMaterial({ color: c, roughness: r }); };
  const corpoMat = mat(16116438, 0.9), corpo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), corpoMat); corpo.scale.set(1, 1.15, 0.92); corpo.position.y = 0.62; corpo.castShadow = true; G.add(corpo);
  const olhoMat = mat(2829107, 0.35), brilhoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach(function(w){
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), olhoMat); o.position.set(w * 0.17, 0.74, 0.37); G.add(o);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), brilhoMat); b.position.set(w * 0.17 + 0.032, 0.775, 0.45); G.add(b);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat(16163765, 1)); ch.scale.set(1, 0.7, 0.5); ch.position.set(w * 0.3, 0.58, 0.33); G.add(ch);
  });
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mat(10116959, 0.8)); nariz.scale.set(1.3, 0.55, 0.5); nariz.position.set(0, 0.585, 0.415); G.add(nariz);
  const geoBraco = new THREE.CapsuleGeometry(0.07, 0.26, 6, 12), geoPerna = new THREE.CapsuleGeometry(0.085, 0.2, 6, 12), bracos = [];
  [-1, 1].forEach(function(w){
    const pb = new THREE.Group(); pb.position.set(w * 0.44, 0.74, 0); const mb = new THREE.Mesh(geoBraco, corpoMat); mb.position.y = -0.17; mb.castShadow = true; pb.add(mb); G.add(pb); bracos.push(pb);
    const pp = new THREE.Group(); pp.position.set(w * 0.18, 0.32, 0); const mp = new THREE.Mesh(geoPerna, corpoMat); mp.position.y = -0.13; mp.castShadow = true; pp.add(mp); G.add(pp);
  });
  const chapeu = hubLojaChapeuCogumelo(0.62, 0.58, 6, 0xe8b84b, 0xc08f2a); chapeu.position.y = 1; G.add(chapeu);
  const avental = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.04), mat(0x2f8f4e, 0.8)); avental.position.set(0, 0.42, 0.4); avental.rotation.x = -0.12; G.add(avental);   // avental de vendedor
  return { grupo: G, braco: bracos[1] };
}

function hubCaAurora(){   // personagem-coruja → { grupo, asa }
  const G = new THREE.Group(), mat = function(c, r){ return new THREE.MeshStandardMaterial({ color: c, roughness: r }); };
  const pena = mat(0x8A6A4A, 0.9), barriga = mat(0xF1E4C8, 0.9), bico = mat(0xF2B84B, 0.6), azul = mat(0x2E6FB7, 0.8);
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), pena); corpo.scale.set(1, 1.2, 0.95); corpo.position.y = 0.62; corpo.castShadow = true; G.add(corpo);
  const bar = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 14), barriga); bar.scale.set(1, 1.15, 0.6); bar.position.set(0, 0.55, 0.28); G.add(bar);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 18), pena); cab.scale.set(1.1, 0.9, 1); cab.position.y = 1.2; cab.castShadow = true; G.add(cab);
  [-1, 1].forEach(function(w){
    const ol = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), barriga); ol.position.set(w * 0.19, 1.25, 0.3); G.add(ol);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat(0x2A1F18, 0.3)); pu.position.set(w * 0.19, 1.25, 0.43); G.add(pu);
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); br.position.set(w * 0.19 + 0.03, 1.29, 0.5); G.add(br);
    const tufo = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 8), pena); tufo.position.set(w * 0.3, 1.58, 0.02); tufo.rotation.z = -w * 0.35; G.add(tufo);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 8), bico); pe.position.set(w * 0.18, 0.1, 0.1); G.add(pe);
  });
  const bc = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 8), bico); bc.position.set(0, 1.14, 0.47); bc.rotation.x = Math.PI / 2; G.add(bc);
  const asas = [];
  [-1, 1].forEach(function(w){ const pv = new THREE.Group(); pv.position.set(w * 0.46, 0.85, 0); const a = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), pena); a.scale.set(0.5, 1.6, 0.9); a.position.y = -0.3; a.castShadow = true; pv.add(a); G.add(pv); asas.push(pv); });
  const cach = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.1, 16), azul); cach.position.y = 0.98; G.add(cach);   // cachecol azul da Central
  return { grupo: G, asa: asas[1] };
}

const FabricaYora = (function(){
  'use strict';
  /* ---- caches de geometria/material (permite centenas de NPCs leves) ---- */
  const cacheG = new Map(), cacheM = new Map();
  function geo(k, fn){ if(!cacheG.has(k)) cacheG.set(k, fn()); return cacheG.get(k); }
  const gEsf  = (r,w=14,h=10)=> geo(`e${r}|${w}|${h}`, ()=> new THREE.SphereGeometry(r,w,h));
  // pelos chapéus: boné/capacete/bandana cobrem só o topo da cabeça).
  // Mesma assinatura da demo original (Qwen_html_20260811_9jds4kn3p.html):
  // gEsfCap(raio, ângulo-do-topo-em-radianos). Aditivo puro — nenhum
  // helper existente foi alterado.
  const gEsfCap = (r,tl,w=12,h=8)=> geo(`ec${r}|${tl}|${w}|${h}`, ()=> new THREE.SphereGeometry(r,w,h,0,Math.PI*2,0,tl));
  const gCil  = (rt,rb,h,s=12)=> geo(`c${rt}|${rb}|${h}|${s}`, ()=> new THREE.CylinderGeometry(rt,rb,h,s));
  const gCone = (r,h,s=6)=> geo(`k${r}|${h}|${s}`, ()=> new THREE.ConeGeometry(r,h,s,3));
  const gTor  = (r,t,a=6,b=14)=> geo(`t${r}|${t}|${a}|${b}`, ()=> new THREE.TorusGeometry(r,t,a,b));
  // do pescador e "arco" do caçador — meia argola/curva de arame).
  const gTorArc = (r,t,arc,a=6,b=14)=> geo(`ta${r}|${t}|${arc}`, ()=> new THREE.TorusGeometry(r,t,a,b,arc));
  const gBox  = (w,h,d)=> geo(`b${w}|${h}|${d}`, ()=> new THREE.BoxGeometry(w,h,d));
  // que o jogo NÃO importa hoje (o jogo usa só 'three', sem addons extras).
  // Pra não adicionar uma dependência nova nesta fase (aditividade mínima),
  // gRB cai pra um THREE.BoxGeometry comum — visualmente quase idêntico em
  // baixo/médio detalhe (a diferença é só o chanfro/arredondamento da
  // borda). Revisar em fase futura se o resultado ficar "quadrado demais"
  // nas roupas/mochilas de perto.
  const gRB   = (w,h,d /*, r=.04 (ignorado nesta fase) */)=> geo(`b${w}|${h}|${d}`, ()=> new THREE.BoxGeometry(w,h,d));
  const gCap  = (r,l)=> geo(`p${r}|${l}`, ()=> new THREE.CapsuleGeometry(r,l,4,8));
  function gTuf(r,h,c){ return geo(`f${r}|${h}|${c}`, ()=>{
    const g = new THREE.ConeGeometry(r,h,6,4); g.translate(0,h/2,0);
    const pos = g.attributes.position;
    for(let i=0;i<pos.count;i++){ const y = pos.getY(i)/h; pos.setX(i, pos.getX(i)+c*h*y*y); }
    return g;
  });}
  function MM(cor, flat=true, rough=.85){
    const k = `${cor}|${flat}|${rough}`;
    if(!cacheM.has(k)) cacheM.set(k, new THREE.MeshStandardMaterial({ color:cor, flatShading:flat, roughness:rough, envMapIntensity:.45 }));
    return cacheM.get(k);
  }
  const MS = (cor, rough=.6)=> MM(cor, false, rough);
  /* ---- RNG determinístico por NPC (cabelo/detalhes sempre iguais p/ mesmo seed) ---- */
  function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; } }
  /* ---- paletas (combinações = centenas de versões possíveis) ---- */
  const CORES_PELE   = [0xf6d7b8, 0xf2c79a, 0xe0ac7e, 0xc98d5f, 0xa96f44, 0x8d5a33, 0x6f4526, 0x52351d];
  const CORES_CABELO = [0x1d1a17, 0x3b2a1c, 0x6a4a2c, 0x8f613a, 0xc9973f, 0xb4552e, 0x8a8a8a, 0xe8e8e8, 0xd94f70, 0x3f6fb4];
  const CORES_CAMISA = [0xbcdca6, 0xf2c94c, 0xeb7d5b, 0x6fb4d9, 0xd96fa8, 0x9b7ede, 0xf5f5f5, 0x4a5568, 0xe8912a, 0x58b09c];
  const CORES_CALCA  = [0x4f9159, 0x3b4a6b, 0x5a5a66, 0x7a4a28, 0x2f3a4a, 0x8a8a92, 0x6b3f6b, 0x37543f];
  /* ---- preset padrão + fundir() (merge raso por bloco, ex.: 'cabelo', 'roupa') ---- */
  const PADRAO = {
    nome:'NPC', idade:'adulto', genero:'m', seed:1,
    pele:0xf2c79a,
    cabelo:{ estilo:'curto', cor:0x3b2a1c, cor2:null },
    // `faixas` adicionados aos defaults de roupa (usados por
    // fazendeiro/chef/carpinteiro/ferreiro/padeira/jardineira e por
    // bombeiro/marinheiro/eletricista, respectivamente). Presets antigos
    // (crianças, professor etc.) não os definem — herdam `null` daqui e o
    // visual deles fica 100% inalterado.
    roupa:{ camisa:0xbcdca6, gola:null, calca:0x4f9159, sapato:0x3a3a41, saia:null, logo:false, gravata:null, avental:null, faixas:null },
    // mão direita/esquerda, chapéu + cor do chapéu, cor de bandeira do
    // guia, e os acessórios extra esteto/badge/quiver/violao/bobina).
    // Mesma lógica: default null/false, só as 20 novas PRESETS os usam.
    acessorios:{ mochila:false, bussola:false, oculos:false, bengala:false, livro:false, flor:false, barba:false,
                 ferramenta:null, ferramentaE:null, chapeu:null, chapeuCor:null, corBandeira:null,
                 esteto:false, badge:false, quiver:false, violao:false, bobina:false,
                 // [NOVO — guarda-chuva dos idosos] default false; só true nos
                 // presets idoso/idosa (ver PRESETS abaixo). Visibilidade real
                 // é controlada em runtime por atualizarProtecaoChuvaNPCs().
                 guardaChuva:false },
    detalhe:'alto', sombra:true
  };
  function fundir(pad, o){
    const r = {...pad};
    for(const k in o) r[k] = (o[k] && typeof o[k]==='object' && !Array.isArray(o[k])) ? {...pad[k], ...o[k]} : o[k];
    return r;
  }
  /* ---- PRESETS por tipo de NPC (mapeamento antigo→novo, ver CHECKPOINT v370-PLANEJAMENTO §5) ---- */
  const PRESETS = {};
  PRESETS.criancaM = { nome:'Menino', idade:'crianca', genero:'m', seed:11,
    pele:0xf2c79a, cabelo:{ estilo:'espetado', cor:0x6a4a2c, cor2:0x85603c },
    roupa:{ camisa:0xbcdca6, gola:0x3f8d54, calca:0x4f9159, sapato:0x3a3a41, logo:true },
    acessorios:{ mochila:true, bussola:true } };
  PRESETS.criancaF = { nome:'Menina', idade:'crianca', genero:'f', seed:22,
    pele:0xe0ac7e, cabelo:{ estilo:'rabo', cor:0x74482b, cor2:0x8f613a },
    roupa:{ camisa:0xbcdca6, gola:0x3f8d54, calca:0x4f9159, sapato:0x7a4a28, saia:0x3f7d4c, logo:true },
    acessorios:{ mochila:true, bussola:true, flor:true } };
  PRESETS.teenM = { nome:'Adolescente', idade:'teen', genero:'m', seed:33,
    pele:0xc98d5f, cabelo:{ estilo:'espetado', cor:0x1d1a17, cor2:0x3f6fb4 },
    roupa:{ camisa:0x6fb4d9, calca:0x3b4a6b, sapato:0xf5f5f5 },
    acessorios:{ mochila:true } };
  PRESETS.teenF = { nome:'Adolescente', idade:'teen', genero:'f', seed:44,
    pele:0xf6d7b8, cabelo:{ estilo:'longo', cor:0xc9973f, cor2:0xe8b45a },
    roupa:{ camisa:0xd96fa8, calca:0x5a5a66, sapato:0xf5f5f5, saia:0x6b3f6b },
    acessorios:{ mochila:true, flor:true } };
  PRESETS.adultoM = { nome:'Homem', idade:'adulto', genero:'m', seed:55,
    pele:0xa96f44, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0x58b09c, calca:0x2f3a4a, sapato:0x3a3a41 },
    acessorios:{ mochila:true } };
  PRESETS.adultoF = { nome:'Mulher', idade:'adulto', genero:'f', seed:66,
    pele:0x8d5a33, cabelo:{ estilo:'coque', cor:0x3b2a1c },
    roupa:{ camisa:0xf2c94c, calca:0x7a4a28, sapato:0x6d4425, saia:0xb4552e },
    acessorios:{} };
  PRESETS.professor = { nome:'Professor', idade:'adulto', genero:'m', seed:77,
    pele:0xf2c79a, cabelo:{ estilo:'curto', cor:0x3b2a1c, cor2:0x8a8a8a },
    roupa:{ camisa:0xf5f5f5, calca:0x5a5a66, sapato:0x3a3a41, gravata:0xb4552e },
    acessorios:{ oculos:true, livro:true } };
  PRESETS.professora = { nome:'Professora', idade:'adulto', genero:'f', seed:88,
    pele:0xe0ac7e, cabelo:{ estilo:'coque', cor:0x6a4a2c },
    roupa:{ camisa:0x9b7ede, calca:0x2f3a4a, sapato:0x6d4425, saia:0x3b4a6b },
    acessorios:{ oculos:true, livro:true } };
  PRESETS.idoso = { nome:'Idoso', idade:'idoso', genero:'m', seed:99,
    pele:0xf6d7b8, cabelo:{ estilo:'careca', cor:0xe8e8e8, cor2:0xe8e8e8 },
    roupa:{ camisa:0x8a8a92, calca:0x5a5a66, sapato:0x3a3a41 },
    acessorios:{ oculos:true, bengala:true, barba:true, guardaChuva:true } };
  PRESETS.idosa = { nome:'Idosa', idade:'idoso', genero:'f', seed:111,
    pele:0xf2c79a, cabelo:{ estilo:'coque', cor:0xe8e8e8 },
    roupa:{ camisa:0xeb7d5b, calca:0x8a8a92, sapato:0x6d4425, saia:0x37543f },
    acessorios:{ oculos:true, bengala:true, guardaChuva:true } };
  // ══════════════════════════════════════════════════════════════════════
  // ══════════════════════════════════════════════════════════════════════
  // Portados sem alteração de cor/seed da demo standalone
  // (Qwen "Yora NPCs — Fábrica de Personagens + Profissões"). Seeds
  // 201-220, sem colisão com os seeds 11-111 dos 10 presets acima.
  // `detalhe:'alto', sombra:false` igual à demo (sombra desligada nesses
  // 20 por padrão — ainda pode ser ligada por quem instanciar, passando
  // `sombra:true` no objeto de override de fundir()).
  PRESETS.pescador = { nome:'Pescador', idade:'adulto', genero:'m', seed:201,
    pele:0xe0ac7e, cabelo:{ estilo:'curto', cor:0x3b2a1c },
    roupa:{ camisa:0xf2c94c, calca:0x3b4a6b, sapato:0x6d4425 },
    acessorios:{ ferramenta:'vara', ferramentaE:'balde', chapeu:'bucket', chapeuCor:0xf2c94c }, detalhe:'alto', sombra:false };
  PRESETS.mecanico = { nome:'Mecânico', idade:'adulto', genero:'m', seed:202,
    pele:0xc98d5f, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0x3f6fb4, calca:0x2f3a4a, sapato:0x3a3a41 },
    acessorios:{ ferramenta:'chave', chapeu:'bone', chapeuCor:0xc0392b, barba:true }, detalhe:'alto', sombra:false };
  PRESETS.cacador = { nome:'Caçador', idade:'adulto', genero:'m', seed:203,
    pele:0xa96f44, cabelo:{ estilo:'curto', cor:0x6a4a2c },
    roupa:{ camisa:0x6b8f4e, calca:0x7a4a28, sapato:0x6d4425 },
    acessorios:{ ferramenta:'arco', quiver:true, chapeu:'bucket', chapeuCor:0x6b8f4e }, detalhe:'alto', sombra:false };
  PRESETS.chefe = { nome:'Chef', idade:'adulto', genero:'m', seed:204,
    pele:0xf2c79a, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0xf5f5f5, calca:0x2b2b30, sapato:0x3a3a41 },
    acessorios:{ ferramentaE:'frigideira', chapeu:'toque', barba:true }, detalhe:'alto', sombra:false };
  PRESETS.pintora = { nome:'Pintora', idade:'adulto', genero:'f', seed:205,
    pele:0xf6d7b8, cabelo:{ estilo:'coque', cor:0xb4552e },
    roupa:{ camisa:0x6fb4d9, calca:0x5a5a66, sapato:0x6d4425, avental:0x8a8a92 },
    acessorios:{ ferramenta:'pincel', chapeu:'boina', chapeuCor:0xc0392b }, detalhe:'alto', sombra:false };
  PRESETS.fazendeiro = { nome:'Fazendeiro', idade:'adulto', genero:'m', seed:206,
    pele:0xc98d5f, cabelo:{ estilo:'curto', cor:0xc9973f },
    roupa:{ camisa:0xc0392b, calca:0x3b4a6b, sapato:0x6d4425, avental:0x3b4a6b },
    acessorios:{ ferramenta:'enxada', chapeu:'palha' }, detalhe:'alto', sombra:false };
  PRESETS.carpinteiro = { nome:'Carpinteiro', idade:'adulto', genero:'m', seed:207,
    pele:0xf2c79a, cabelo:{ estilo:'curto', cor:0x8f613a },
    roupa:{ camisa:0xe8912a, calca:0x5a5a66, sapato:0x3a3a41, avental:0x8a5a33 },
    acessorios:{ ferramenta:'martelo', chapeu:'bone', chapeuCor:0x8a5a33, barba:true }, detalhe:'alto', sombra:false };
  PRESETS.medica = { nome:'Médica', idade:'adulto', genero:'f', seed:208,
    pele:0x8d5a33, cabelo:{ estilo:'coque', cor:0x1d1a17 },
    roupa:{ camisa:0xf5f5f5, calca:0x58b09c, sapato:0xf5f5f5 },
    acessorios:{ ferramentaE:'kit', esteto:true, oculos:true }, detalhe:'alto', sombra:false };
  PRESETS.bombeiro = { nome:'Bombeiro', idade:'adulto', genero:'m', seed:209,
    pele:0xa96f44, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0xc0392b, calca:0x2b2b30, sapato:0x3a3a41, faixas:0xf2c94c },
    acessorios:{ ferramenta:'machado', chapeu:'capacete', chapeuCor:0xf2c94c }, detalhe:'alto', sombra:false };
  PRESETS.policial = { nome:'Policial', idade:'adulto', genero:'m', seed:210,
    pele:0xe0ac7e, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0x3b4a6b, calca:0x2f3a4a, sapato:0x3a3a41 },
    acessorios:{ ferramenta:'radio', chapeu:'bone', chapeuCor:0x2f3a4a, badge:true }, detalhe:'alto', sombra:false };
  PRESETS.cientista = { nome:'Cientista', idade:'adulto', genero:'f', seed:211,
    pele:0xf6d7b8, cabelo:{ estilo:'longo', cor:0xc9973f },
    roupa:{ camisa:0xf5f5f5, calca:0x5a5a66, sapato:0x8a8a92 },
    acessorios:{ ferramenta:'lupa', oculos:true }, detalhe:'alto', sombra:false };
  PRESETS.musico = { nome:'Músico', idade:'teen', genero:'m', seed:212,
    pele:0x8d5a33, cabelo:{ estilo:'espetado', cor:0xd94f70, cor2:0x9b7ede },
    roupa:{ camisa:0x9b7ede, calca:0x3b4a6b, sapato:0xf5f5f5 },
    acessorios:{ violao:true }, detalhe:'alto', sombra:false };
  PRESETS.fotografo = { nome:'Fotógrafo', idade:'adulto', genero:'m', seed:213,
    pele:0xf2c79a, cabelo:{ estilo:'curto', cor:0x6a4a2c },
    roupa:{ camisa:0x4a5568, calca:0x7a4a28, sapato:0x6d4425 },
    acessorios:{ ferramenta:'camera', chapeu:'bucket', chapeuCor:0x5a5a66 }, detalhe:'alto', sombra:false };
  PRESETS.minerador = { nome:'Minerador', idade:'adulto', genero:'m', seed:214,
    pele:0xc98d5f, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0x4a5568, calca:0x2b2b30, sapato:0x3a3a41 },
    acessorios:{ ferramenta:'picareta', chapeu:'miner', chapeuCor:0xf2c94c, barba:true }, detalhe:'alto', sombra:false };
  PRESETS.marinheiro = { nome:'Marinheiro', idade:'adulto', genero:'m', seed:215,
    pele:0xf6d7b8, cabelo:{ estilo:'curto', cor:0xc9973f },
    roupa:{ camisa:0xf5f5f5, calca:0x3b4a6b, sapato:0x3a3a41, faixas:0x3f6fb4 },
    acessorios:{ ferramenta:'luneta', chapeu:'marinheiro' }, detalhe:'alto', sombra:false };
  PRESETS.padeira = { nome:'Padeira', idade:'adulto', genero:'f', seed:216,
    pele:0xe0ac7e, cabelo:{ estilo:'rabo', cor:0x6a4a2c },
    roupa:{ camisa:0xf5f5f5, calca:0x8a8a92, sapato:0x6d4425, avental:0xf2c94c },
    acessorios:{ ferramentaE:'pao', chapeu:'bandana', chapeuCor:0xd96fa8 }, detalhe:'alto', sombra:false };
  PRESETS.jardineira = { nome:'Jardineira', idade:'adulto', genero:'f', seed:217,
    pele:0xa96f44, cabelo:{ estilo:'rabo', cor:0x1d1a17 },
    roupa:{ camisa:0xd96fa8, calca:0x37543f, sapato:0x6d4425, avental:0x3f7d4c },
    acessorios:{ ferramenta:'regador', chapeu:'palha', flor:true }, detalhe:'alto', sombra:false };
  // NOTA: a demo original também tem um preset PRESETS.ferreiro (chave
  // com o mesmo nome de um NPC já existente no jogo, `ferreiro_joao`, ver
  // array NPCS). São coisas DIFERENTES sem colisão real: `NPCS` é lore/
  // diálogo do jogo (usa o modelo genérico de 10 presets, sorteado
  // aleatoriamente por criarNPC()); `FabricaYora.PRESETS.ferreiro` é só
  // uma APARÊNCIA de corpo adicional, num namespace próprio. Mantido o
  // nome idêntico à demo por fidelidade à fonte original.
  PRESETS.ferreiro = { nome:'Ferreiro', idade:'adulto', genero:'m', seed:218,
    pele:0x6f4526, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0x4a5568, calca:0x2b2b30, sapato:0x3a3a41, avental:0x6d4425 },
    acessorios:{ ferramenta:'martelo', barba:true }, detalhe:'alto', sombra:false };
  PRESETS.eletricista = { nome:'Eletricista', idade:'adulto', genero:'f', seed:219,
    pele:0xf2c79a, cabelo:{ estilo:'rabo', cor:0x1d1a17 },
    roupa:{ camisa:0xe8912a, calca:0x5a5a66, sapato:0x3a3a41, faixas:0xf2c94c },
    acessorios:{ ferramenta:'tesoura', bobina:true, chapeu:'capacete', chapeuCor:0xf2c94c }, detalhe:'alto', sombra:false };
  PRESETS.guia = { nome:'Guia', idade:'adulto', genero:'m', seed:220,
    pele:0xc98d5f, cabelo:{ estilo:'curto', cor:0x1d1a17 },
    roupa:{ camisa:0x58b09c, calca:0x3b4a6b, sapato:0xf5f5f5 },
    acessorios:{ ferramenta:'bandeira', corBandeira:0xd94f70, chapeu:'bone', chapeuCor:0x58b09c, mochila:true }, detalhe:'alto', sombra:false };
  // ════════════ [FIM] 20 PRESETS DE PROFISSÃO ════════════
  /* ---- gerador aleatório (centenas de combinações, usado p/ multidão/extras) ---- */
  function presetAleatorio(seed){
    const r = mulberry(seed);
    const pick = a => a[(r()*a.length)|0];
    const idades = ['crianca','teen','adulto','adulto','adulto','idoso'];
    const genero = r()<.5?'m':'f';
    const idade  = pick(idades);
    const estilos = genero==='f' ? ['longo','rabo','coque'] : ['espetado','curto','careca'];
    return {
      nome:'NPC'+seed, idade, genero, seed,
      pele: pick(CORES_PELE),
      cabelo:{ estilo: idade==='idoso' ? (genero==='f'?'coque':'careca') : pick(estilos),
               cor: idade==='idoso' ? pick([0x8a8a8a,0xe8e8e8]) : pick(CORES_CABELO),
               cor2: pick(CORES_CABELO) },
      roupa:{ camisa:pick(CORES_CAMISA), calca:pick(CORES_CALCA), sapato:pick([0x3a3a41,0x6d4425,0xf5f5f5]),
              saia: genero==='f' && r()<.5 ? pick(CORES_CALCA) : null,
              gola: r()<.3 ? pick(CORES_CAMISA) : null },
      acessorios:{ mochila:r()<.4, oculos:r()<.25 || idade==='idoso', bengala:idade==='idoso' && r()<.8,
                   livro:r()<.15, flor:genero==='f' && r()<.25, barba:genero==='m' && (idade==='idoso'||r()<.15) },
      detalhe:'baixo', sombra:false
    };
  }
  // ══════════════════════════════════════════════════════════════════════
  // ══════════════════════════════════════════════════════════════════════
  // infraestrutura pura, acima). Esta fase porta a função que MONTA o
  // corpo 3D completo do NPC (pernas, tronco, cabeça, cabelo por estilo,
  // braços, acessórios, casca de gelo pra timeline de morte por gelo).
  // Renomeada de `criarNPC` (nome da fábrica original) para
  // `criarPersonagem`, porque o jogo JÁ TEM uma função global chamada
  // `criarNPC` (o NPC genérico antigo, logo abaixo deste bloco) — nomes
  // diferentes evitam qualquer ambiguidade de leitura, mesmo estando os
  // dois em namespaces diferentes e não colidindo de verdade.
  // IMPORTANTE: esta função ainda NÃO é chamada em lugar nenhum do jogo
  // nesta etapa — só fica definida e pronta. O primeiro NPC de teste real
  // Fonte: Qwen_html_20260811_9jds4kn3p.html, linhas 174-416.
  //
  // Diferenças da fábrica original, registradas por transparência:
  // 1) `cena.add(raiz)` reaproveita a MESMA cena que o jogo já usa (var
  //    `cena`, ver topo do arquivo) — a fábrica original criava sua
  //    própria cena/câmera/renderer isolados (era uma demo standalone);
  //    aqui isso nunca é feito, só a cena existente é usada.
  // 2) A lista interna de NPCs criados pela fábrica (`_npcs`, privada
  //    deste namespace) NÃO se chama `NPCs` como no arquivo original,
  //    pra ficar claramente separada de qualquer lista de NPCs que o
  //    jogo já mantém pros seus próprios sistemas (aldeias, cache de
  //    NPCs ativos etc. — ver obterNPCsAtivosCache no jogo, sistema
  //    daquele lado só é conectado na Fase G/H, não aqui).
  // 3) A linha `qtdTxt.textContent = NPCs.length` da fábrica original
  //    (atualizava um HUD de contagem que só existe na demo standalone)
  //    foi removida — o jogo não tem esse elemento de HUD.
  const _npcs = [];
  function criarPersonagem(o = {}, pos = {}){
    o = fundir(PADRAO, o);
    const rnd = mulberry(o.seed);
    const det = o.detalhe==='alto';
    const npc = {
      o, P:{}, balaoEl:null, balaoAte:0,
      matsOrig:null,
      wander:{ t:0, alvo:new THREE.Vector3() },
      ehProtag:false, // (Fase B: sem conceito de "protagonista" ainda — decidido na Fase E/F)
      maq:{ estado:'idle', fase:0, sec:null, tSec:0, morto:false, morrendo:false,
            tipoMorte:null, tMorte:0, blink:0, proxBlink:1+rnd()*2, externo:null,
            renascendo:0, estilacou:false, flashed:false }
    };
    const raiz = npc.raiz = new THREE.Group();
    const corpo = npc.corpo = new THREE.Group();
    raiz.add(corpo); cena.add(raiz);
    raiz.position.set(pos.x||0, pos.y||0, pos.z||0);
    raiz.rotation.y = pos.ry||0;
    raiz.scale.setScalar({ crianca:.62, teen:.85, adulto:1, idoso:.97 }[o.idade]);
    npc.curv = o.idade==='idoso' ? .16 : 0;                       // corcunda leve
    npc.velBase = { crianca:1.2, teen:1.6, adulto:1.8, idoso:.9 }[o.idade];
    const add = (g, m, pai, x=0,y=0,z=0)=>{ const me = new THREE.Mesh(g, m); me.position.set(x,y,z); me.castShadow = o.sombra; pai.add(me); return me; };
    const P = npc.P;
    const matPele = MS(o.pele, .8);
    /* ---- pernas + sapatos ---- */
    function perna(lado){
      const g = new THREE.Group(); g.position.set(.15*lado, .65, 0); corpo.add(g);
      add(gCil(.095,.085,.50), MM(o.roupa.calca), g, 0,-.24,0);
      if(o.roupa.saia){ add(gCil(.10,.095,.14), MM(0xf3ead8), g, 0,-.50,0); }            // soquete c/ saia
      const pe = add(gRB(.18,.11,.30), MM(o.roupa.sapato), g, 0,-.575,.05); pe.rotation.y = .1*lado;
      add(gEsf(.085), MM(o.roupa.sapato), g, 0,-.575,.18).scale.set(1,.72,1.1);
      add(gRB(.19,.045,.32), MM(0x26262c), g, 0,-.625,.05);
      return g;
    }
    P.pernaE = perna(1); P.pernaD = perna(-1);
    /* ---- quadril / saia / cinto ---- */
    if(o.roupa.saia) add(gCil(.30,.46,.32,12), MM(o.roupa.saia), corpo, 0,.80,0);
    add(gCil(.295,.31,.08,16), MM(o.roupa.gravata?0x2f3a4a:0x3c6b46), corpo, 0,.97,0);
    /* ---- tronco + gola ---- */
    P.tronco = add(gCil(.28,.36,.66,16), MM(o.roupa.camisa), corpo, 0,1.08,0);
    add(gEsf(.28), MM(o.roupa.camisa), corpo, 0,.82,0).scale.set(1.2,.6,1);
    if(o.roupa.gola){ const gl = add(gTor(.14,.045,8,18), MM(o.roupa.gola), corpo, 0,1.42,0); gl.rotation.x = Math.PI/2; }
    add(gCil(.085,.09,.14,10), matPele, corpo, 0,1.46,0);
    if(o.roupa.gravata){                                                              // gravata (professor)
      add(gBox(.07,.07,.02), MM(o.roupa.gravata), corpo, 0,1.36,.29);
      add(gBox(.08,.34,.02), MM(o.roupa.gravata), corpo, 0,1.14,.30).rotation.x = -.06;
    }
    // (bombeiro/marinheiro/eletricista) — dois anéis finos no tronco.
    if(o.roupa.faixas){ const mFx = MM(o.roupa.faixas);
      add(gCil(.345,.355,.05,16), mFx, corpo, 0,1.05,0);
      add(gCil(.315,.325,.05,16), mFx, corpo, 0,1.25,0);
    }
    // avental (fazendeiro/chef/carpinteiro/ferreiro/padeira/jardineira)
    if(o.roupa.avental){ const mAv = MM(o.roupa.avental);
      add(gBox(.36,.55,.03), mAv, corpo, 0,1.02,.325);
      add(gBox(.22,.16,.03), mAv, corpo, 0,1.34,.30);
      [1,-1].forEach(l=> add(gBox(.03,.22,.02), mAv, corpo, .11*l,1.42,.20).rotation.x = .5);
    }
    // crachá (policial) e estetoscópio (médica)
    if(o.acessorios.badge) add(gBox(.05,.07,.012), MM(0xc9a24b), corpo, .15,1.30,.30);
    if(o.acessorios.esteto){ const mEst = MS(0x333338,.4);
      add(gTor(.14,.014,6,16), mEst, corpo, 0,1.42,0).rotation.x = Math.PI/2;
      add(gBox(.014,.28,.014), mEst, corpo, .06,1.24,.30);
      add(gCil(.045,.045,.02,10), mEst, corpo, .06,1.10,.31).rotation.x = Math.PI/2;
    }
    /* ---- logo da camiseta (só qdo flag logo) ---- */
    if(o.roupa.logo && det){
      const cv = document.createElement('canvas'); cv.width=256; cv.height=170;
      const cx = cv.getContext('2d');
      cx.strokeStyle='#2f7d4c'; cx.lineWidth=9;
      cx.beginPath(); cx.arc(128,92,55,Math.PI,0); cx.stroke();
      cx.beginPath(); cx.moveTo(58,92); cx.lineTo(198,92); cx.stroke();
      cx.lineWidth=7; cx.beginPath(); cx.moveTo(92,92); cx.lineTo(92,58); cx.moveTo(164,92); cx.lineTo(164,58); cx.stroke();
      cx.fillStyle='#e8912a'; cx.font='bold 34px Arial'; cx.textAlign='center';
      cx.fillText('YORA CHILD',128,132);
      cx.fillStyle='#2f7d4c'; cx.font='bold 14px Arial'; cx.fillText('TRILHAS & AVENTURAS',128,156);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(.38,.25),
        new THREE.MeshStandardMaterial({ map:tx, transparent:true, roughness:.9 }));
      pl.position.set(0,1.10,.33); corpo.add(pl);
    }
    /* ---- cabeça + rosto ---- */
    P.cabeca = new THREE.Group(); P.cabeca.position.set(0,1.94,0); corpo.add(P.cabeca);
    add(gEsf(.5, det?32:16, det?22:12), matPele, P.cabeca).scale.set(1.05,1,.98);
    add(gEsf(.16), matPele, P.cabeca,  .18,-.28,.36).scale.set(1,.8,.7);
    add(gEsf(.16), matPele, P.cabeca, -.18,-.28,.36).scale.set(1,.8,.7);
    add(gEsf(.09), matPele, P.cabeca,  .50,-.04,0);
    add(gEsf(.09), matPele, P.cabeca, -.50,-.04,0);
    add(gEsf(.032), matPele, P.cabeca, 0,-.12,.50);
    if(o.genero==='f' && det){
      const mb = new THREE.MeshStandardMaterial({ color:0xe8926b, transparent:true, opacity:.32, roughness:1 });
      add(gEsf(.07), mb, P.cabeca,  .30,-.19,.42).castShadow = false;
      add(gEsf(.07), mb, P.cabeca, -.30,-.19,.42).castShadow = false;
    }
    // olhos
    P.olhos = [];
    const matOlho = MS(0x6b4423,.35), matPest = MM(0x4a3423);
    [1,-1].forEach(l=>{
      const g = new THREE.Group(); g.position.set(.20*l,-.03,.42); P.cabeca.add(g);
      add(gEsf(.12,16,12), MS(0xf7f4ea), g).scale.set(1,1.28,.55);
      add(gEsf(.088), matOlho, g, 0,-.012,.055);
      add(gEsf(.042), MS(0x221a14,.35), g, 0,-.012,.095);
      if(det) add(gEsf(.024,8,6), MS(0xf7f4ea), g, .032,.045,.105);
      if(o.genero==='f'){ add(gEsf(.125,12,8), matPest, g, 0,.02,.0).scale.set(1.04,1.1,.62); } // cílios
      P.olhos.push(g);
      add(gBox(o.genero==='f'?.16:.18, o.genero==='f'?.035:.05,.03), MM(o.cabelo.cor), P.cabeca, .20*l,.19,.46).rotation.z = -.14*l;
    });
    add(gTor(.075,.014,6,16), MM(0x4a2c1a), P.cabeca, 0,-.26,.45).rotation.z = Math.PI*1.1; // sorriso
    if(o.acessorios.oculos && det){                                                     // óculos
      const mo = MS(0x222228,.4);
      [1,-1].forEach(l=> add(gTor(.115,.012,6,14), mo, P.cabeca, .20*l,-.02,.50));
      add(gBox(.10,.012,.012), mo, P.cabeca, 0,-.02,.50);
      [1,-1].forEach(l=> add(gBox(.012,.012,.14), mo, P.cabeca, .30*l,-.02,.42));
    }
    if(o.acessorios.barba){                                                             // barba grisalha
      add(gEsf(.24), MM(o.cabelo.cor), P.cabeca, 0,-.30,.30).scale.set(1.25,.9,.8);
      add(gTor(.06,.016,6,12), MM(o.cabelo.cor), P.cabeca, 0,-.20,.47).rotation.z = Math.PI;
    }
    // ════════════════════════════════════════════════════════════════
    // ════════════════════════════════════════════════════════════════
    // Portado da demo (Qwen_html_20260811_9jds4kn3p.html) sem alterações
    // de geometria/posição. `o.acessorios.chapeu` só é preenchido pelas 20
    // novas PRESETS de profissão (pescador..guia) — os 10 presets antigos
    // (crianças/professor/idoso) nunca definem esse campo, então este
    // bloco inteiro fica inerte (nenhum `if` entra) para eles: visual
    // 100% inalterado.
    if(o.acessorios.chapeu){
      const chP = o.acessorios.chapeu, mChP = MM(o.acessorios.chapeuCor||0x333333);
      if(chP==='palha'){ const mPalha=MM(0xd9b45a);
        add(gCil(.36,.38,.05,14),mPalha,P.cabeca,0,.44,0); add(gCil(.24,.27,.20,14),mPalha,P.cabeca,0,.55,0);
        add(gTor(.265,.02,6,14),MM(0xb4552e),P.cabeca,0,.48,0).rotation.x=Math.PI/2; }
      if(chP==='bone'){ add(gEsfCap(.53,Math.PI*.5,14,10),mChP,P.cabeca,0,.06,0);
        add(gBox(.30,.03,.24),mChP,P.cabeca,0,.34,.42).rotation.x=-.15; }
      if(chP==='toque'){ add(gCil(.24,.26,.26,12),MS(0xf5f5f5),P.cabeca,0,.60,0);
        add(gEsf(.24),MS(0xf5f5f5),P.cabeca,0,.74,0); }
      if(chP==='boina'){ add(gEsf(.5),mChP,P.cabeca,0,.42,0).scale.set(1.1,.35,1.1);
        add(gCil(.02,.02,.03,6),mChP,P.cabeca,0,.60,0); }
      if(chP==='capacete'||chP==='miner'){ add(gEsfCap(.55,Math.PI*.55,14,10),mChP,P.cabeca,0,.05,0);
        add(gTor(.52,.025,6,16),mChP,P.cabeca,0,.10,0).rotation.x=Math.PI/2;
        if(chP==='miner') add(gBox(.09,.08,.06),MS(0xf7f4ea),P.cabeca,0,.30,.48); }
      if(chP==='marinheiro'){ add(gCil(.30,.33,.14,12),MS(0xf5f5f5),P.cabeca,0,.50,0);
        add(gTor(.31,.02,6,14),MM(0x3f6fb4),P.cabeca,0,.45,0).rotation.x=Math.PI/2; }
      if(chP==='bucket'){ add(gCil(.32,.42,.24,14),mChP,P.cabeca,0,.50,0);
        add(gEsfCap(.34,Math.PI*.5,12,8),mChP,P.cabeca,0,.60,0); }
      if(chP==='bandana'){ add(gEsfCap(.53,Math.PI*.5,14,10),mChP,P.cabeca,0,.05,0);
        add(gEsf(.05),mChP,P.cabeca,.40,.30,-.20); }
    }
    // ════════════ [FIM] CHAPÉUS PROFISSIONAIS ════════════
    /* ---- CABELO por estilo ---- */
    const mC1 = MM(o.cabelo.cor), mC2 = MM(o.cabelo.cor2 || o.cabelo.cor);
    if(o.cabelo.estilo!=='careca'){
      add(new THREE.SphereGeometry(.55, det?20:10, det?14:8, 0, Math.PI*2, 0, Math.PI*.55), mC1, P.cabeca, 0,.05,-.02);
    }
    const tufo = (g,m,x,y,z, dx,dy,dz, ry)=>{ const t = new THREE.Mesh(g,m); t.position.set(x,y,z);
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(dx,dy,dz).normalize());
      if(ry) t.rotateY(ry); t.castShadow = o.sombra; P.cabeca.add(t); return t; };
    const est = o.cabelo.estilo;
    if(est==='espetado'){
      const n = det?70:12;
      for(let i=0;i<n;i++){
        const a = rnd()*6.28, e = Math.acos(1-rnd()*1.15);
        const d = new THREE.Vector3(Math.sin(e)*Math.cos(a), Math.cos(e)*.95+.08, Math.sin(e)*Math.sin(a)*.92).normalize();
        if(d.z>.45 && d.y<.4) continue;
        tufo(gTuf(.06+rnd()*.05,.2+rnd()*.25,.4), i%2?mC1:mC2, d.x*.46, d.y*.46+.05, d.z*.46, d.x,d.y,d.z, rnd()*6.28);
      }
    }
    if(est==='curto'){
      const n = det?14:6;
      for(let i=0;i<n;i++){ const a=rnd()*6.28, e=rnd()*.9;
        const d=new THREE.Vector3(Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a)).normalize();
        tufo(gTuf(.08,.18,.3), i%2?mC1:mC2, d.x*.5, d.y*.5+.05, d.z*.5, d.x,d.y,d.z, rnd()*6.28); }
    }
    if(est==='longo' || est==='rabo'){
      const vt = add(gEsf(.5), mC2, P.cabeca, 0,-.28,-.36); vt.scale.set(1.05,1.7,.6);
      [[.50,-.05,.12],[-.50,-.05,.12]].forEach(s=> tufo(gTuf(.09,.6,.45), mC1, s[0],s[1],s[2], s[0]>0?.25:-.25,-1,.2));
      [[.28,.32,.42],[-.12,.35,.46],[-.30,.31,.41]].forEach(f=> tufo(gTuf(.075,.26,.5), mC1, f[0],f[1],f[2], f[0]*.5,-.6,.8));
    }
    if(est==='rabo'){
      P.rabo = new THREE.Group(); P.rabo.position.set(0,.30,-.46); P.cabeca.add(P.rabo);
      add(gEsf(.15), mC1, P.rabo, 0,.04,0);
      add(gTor(.085,.028,8,12), MM(0xc0392b), P.rabo, 0,-.02,-.02).rotation.x = 1.25;
      const f1 = new THREE.Mesh(gTuf(.13,.85,.5), mC1); f1.position.set(0,-.04,-.04);
      f1.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(0,-.8,-.55).normalize());
      f1.castShadow = o.sombra; P.rabo.add(f1);
    }
    if(est==='coque'){
      add(gEsf(.16), mC1, P.cabeca, 0,.42,-.30);
      add(gTor(.09,.025,8,12), MM(0xc0392b), P.cabeca, 0,.32,-.22).rotation.x = 1.1;
      [[.28,.32,.42],[-.28,.32,.42]].forEach(f=> tufo(gTuf(.07,.24,.5), mC1, f[0],f[1],f[2], f[0]*.5,-.6,.8));
    }
    if(est==='careca'){
      [1,-1].forEach(l=> add(gEsf(.12), mC2, P.cabeca, .44*l,-.10,-.15).scale.set(.6,1,1.4)); // franja lateral
    }
    if(o.acessorios.flor && det){
      const fl = new THREE.Group(); fl.position.set(.36,.32,.38); fl.rotation.set(-.4,0,-.3); P.cabeca.add(fl);
      for(let i=0;i<5;i++){ const a=i*6.28/5; add(gEsf(.035,8,6), MS(0xffffff,.5), fl, Math.cos(a)*.05, Math.sin(a)*.05, 0).scale.set(1,1,.5); }
      add(gEsf(.028,8,6), MS(0xf2c94c,.5), fl, 0,0,.01);
    }
    /* ---- braços (+ dedos só no alto detalhe) ---- */
    function braco(lado){
      const ombro = new THREE.Group(); ombro.position.set(.32*lado,1.32,0); corpo.add(ombro);
      add(gCil(.095,.11,.24), MM(o.roupa.camisa), ombro, 0,-.08,0);
      add(gCil(.062,.058,.26), matPele, ombro, 0,-.30,0);
      const cot = new THREE.Group(); cot.position.set(0,-.44,0); ombro.add(cot);
      add(gCil(.055,.05,.24), matPele, cot, 0,-.11,0);
      add(gEsf(.08), matPele, cot, 0,-.26,0);
      if(det) for(let i=0;i<3;i++){ const d = add(gCap(.019,.05), matPele, cot, .026*(i-1),-.29,.05); d.rotation.x = Math.PI/2.2; }
      return { ombro, cot };
    }
    P.bracoD = braco(-1); P.bracoE = braco(1);
    /* ---- acessórios de mão: bússola / livro / bengala ---- */
    if(o.acessorios.bussola){
      P.bussola = new THREE.Group(); P.bussola.position.set(0,-.30,.02); P.bracoD.cot.add(P.bussola);
      const b = P.bussola, mO = MS(0xc9a24b,.3);
      add(gCil(.13,.13,.05,20), mO, b).rotation.x = Math.PI/2;
      add(gTor(.125,.016,8,20), mO, b, 0,0,.026);
      add(gEsf(.105,16,12), MS(0xf6f1df), b, 0,0,.028).scale.set(1,1,.3);
      add(gCone(.018,.09), MM(0xc0392b), b, 0,.03,.045);
      const ag = add(gCone(.018,.09), MM(0x2c3e70), b, 0,-.03,.045); ag.rotation.z = Math.PI;
      add(gTor(.03,.011,6,12), mO, b, 0,.165,0);
    }
    if(o.acessorios.livro){
      const lv = new THREE.Group(); lv.position.set(0,-.30,.10); P.bracoE.cot.add(lv);
      add(gRB(.24,.05,.32), MM(0xb4552e), lv);
      add(gBox(.22,.052,.02), MS(0xf7f4ea), lv, 0,0,.15);
    }
    if(o.acessorios.bengala){
      P.bengala = new THREE.Group(); P.bengala.position.set(0,-.28,.06); P.bracoE.cot.add(P.bengala);
      add(gCil(.018,.022,1.05,8), MM(0x6d4425), P.bengala, 0,-.5,0);
      add(gEsf(.045), MM(0xc9a24b), P.bengala, 0,.03,0);
    }
    // [NOVO — pedido do usuário: "npcs idosos devem usar guarda-chuva
    // quando chover e escondê-los quando a chuva passar"] Guarda-chuva
    // preso na mão direita (P.bracoD.cot — livre pros idosos, que não
    // usam bússola). Construído aqui, na criação do NPC, mas começa
    // INVISÍVEL (`.visible = false`): quem liga/desliga a visibilidade
    // é o sistema de clima do mundo (ver atualizarProtecaoChuvaNPCs),
    // trocando P.guardaChuva.visible conforme está chovendo ou não —
    // mesmo NPC, sem recriar geometria, só aparece/some. Aditivo: só
    // existe quando o.acessorios.guardaChuva===true (hoje só idoso/
    // idosa), qualquer outro preset simplesmente não ganha o campo.
    if(o.acessorios.guardaChuva){
      P.guardaChuva = new THREE.Group(); P.guardaChuva.position.set(0,-.30,.05); P.bracoD.cot.add(P.guardaChuva);
      add(gCil(.016,.016,.72,8), MM(0x3a3a41), P.guardaChuva, 0,-.30,0); // cabo
      add(gEsf(.03), MM(0x2c2c33), P.guardaChuva, 0,.07,0); // ponteira
      const cupula = add(gCone(.34,.26,10), MM(0x8a2f3f), P.guardaChuva, 0,.20,0); // cúpula
      cupula.rotation.x = Math.PI; // abre pra cima
      P.guardaChuva.visible = false; // só aparece quando começar a chover (ver atualizarProtecaoChuvaNPCs)
    }
    // ════════════════════════════════════════════════════════════════
    // ════════════════════════════════════════════════════════════════
    // Portado da demo sem alteração de geometria. `o.acessorios.ferramenta`
    // (mão direita) / `ferramentaE` (mão esquerda) só existem nas 20 novas
    // PRESETS de profissão — inerte para todos os outros presets.
    const mFerMetal = MM(0xb9b9bf), mFerMadeira = MM(0x6d4425);
    const ferD = o.acessorios.ferramenta, ferE = o.acessorios.ferramentaE;
    const naMaoProf = cot =>{ const gN = new THREE.Group(); gN.position.set(0,-.30,.06); cot.add(gN); return gN; };
    function buildFerramentaProf(tipo, gF){
      switch(tipo){
        case 'vara': { const v=add(gCil(.012,.016,1.5,6), mFerMadeira, gF); v.rotation.x=-1.15;
          add(gCil(.004,.004,.7,4), MS(0xeeeeee,.3), gF, 0,.62,.62); break; }
        case 'balde': add(gCil(.12,.10,.16,12), MM(0x3f6fb4), gF);
          add(gCil(.10,.10,.02,12), MM(0x274a6b), gF, 0,.07,0);
          add(gTorArc(.12,.012,Math.PI), mFerMetal, gF, 0,.10,0); break;
        case 'chave': add(gBox(.035,.34,.02), mFerMetal, gF); add(gTor(.05,.02,6,10), mFerMetal, gF, 0,.19,0); break;
        case 'arco': { const b=add(gTorArc(.30,.015,Math.PI,6,12), mFerMadeira, gF); b.rotation.z=Math.PI/2;
          add(gCil(.004,.004,.6,4), MS(0xeeeeee,.3), gF); break; }
        case 'frigideira': add(gCil(.14,.13,.04,14), MM(0x2b2b30), gF); add(gBox(.18,.025,.03), MM(0x2b2b30), gF, .20,0,0); break;
        case 'pincel': add(gCil(.014,.014,.16,6), MM(0xe8912a), gF); add(gCone(.02,.06,6), MM(0x4a5568), gF, 0,.11,0); break;
        case 'enxada': add(gCil(.02,.02,1.3,6), mFerMadeira, gF); add(gBox(.18,.14,.02), mFerMetal, gF, 0,.68,.06).rotation.x=.6; break;
        case 'martelo': add(gCil(.02,.02,.42,6), mFerMadeira, gF); add(gBox(.18,.08,.08), mFerMetal, gF, 0,.24,0); break;
        case 'machado': add(gCil(.022,.022,.55,6), mFerMadeira, gF); add(gBox(.03,.18,.12), mFerMetal, gF, .06,.26,0); break;
        case 'picareta': add(gCil(.02,.02,.5,6), mFerMadeira, gF);
          add(gCone(.03,.35,6), mFerMetal, gF, .12,.26,0).rotation.z=-1.9;
          add(gCone(.03,.35,6), mFerMetal, gF, -.12,.26,0).rotation.z=1.2+Math.PI; break;
        case 'camera': add(gBox(.16,.10,.06), MM(0x2b2b30), gF); add(gCil(.035,.035,.06,10), MM(0x4a5568), gF, 0,0,.05).rotation.x=Math.PI/2; break;
        case 'radio': add(gBox(.06,.12,.03), MM(0x2b2b30), gF); add(gCil(.005,.005,.14,4), MM(0x2b2b30), gF, .02,.12,0); break;
        case 'regador': add(gCil(.09,.11,.16,12), MM(0x58b09c), gF);
          add(gCil(.015,.025,.22,6), MM(0x58b09c), gF, .12,.05,0).rotation.z=-1.0;
          add(gTor(.06,.012,6,10), MM(0x58b09c), gF, -.10,.05,0); break;
        case 'bandeira': add(gCil(.014,.014,1.2,6), mFerMadeira, gF);
          add(gBox(.4,.24,.012), MM(o.acessorios.corBandeira||0xe8912a), gF, .21,.45,0); break;
        case 'kit': add(gRB(.24,.16,.10), MS(0xf5f5f5), gF);
          add(gBox(.10,.03,.012), MM(0xc0392b), gF, 0,0,.055); add(gBox(.03,.10,.012), MM(0xc0392b), gF, 0,0,.055); break;
        case 'lupa': add(gTor(.07,.015,6,12), MM(0xc9a24b), gF, 0,.16,0);
          add(gCil(.015,.015,.16,6), mFerMadeira, gF, 0,.02,0);
          add(gCil(.065,.065,.01,12), MS(0xaadfff,.1), gF, 0,.16,0).rotation.x=Math.PI/2; break;
        case 'luneta': add(gCil(.03,.04,.26,10), MM(0xc9a24b), gF).rotation.x=1.2; break;
        case 'pao': add(gBox(.30,.03,.20), mFerMetal, gF, 0,.02,0);
          add(gEsf(.06), MM(0xc9973f), gF, -.08,.07,0).scale.set(1.4,.8,1);
          add(gEsf(.06), MM(0xb4762e), gF, .07,.07,0).scale.set(1.4,.8,1); break;
        case 'tesoura': add(gBox(.02,.22,.01), mFerMetal, gF, .01,0,0).rotation.z=.25;
          add(gBox(.02,.22,.01), mFerMetal, gF, -.01,0,0).rotation.z=-.25;
          add(gTor(.03,.01,4,8), MM(0xc0392b), gF, .035,-.12,0); add(gTor(.03,.01,4,8), MM(0xc0392b), gF, -.035,-.12,0); break;
      }
    }
    if(ferD){ P.ferrD = naMaoProf(P.bracoD.cot); buildFerramentaProf(ferD, P.ferrD); }
    if(ferE){ P.ferrE = naMaoProf(P.bracoE.cot); buildFerramentaProf(ferE, P.ferrE); }
    // paleta de tintas na mão oposta ao pincel (pintora)
    if(ferD==='pincel'){
      add(gCil(.13,.13,.015,12), mFerMadeira, P.bracoE.cot, 0,-.30,.05);
      [0xc0392b,0x3f6fb4,0xf2c94c,0x58b09c].forEach((cTinta,iTinta)=>{ const aTinta=iTinta*1.7;
        add(gEsf(.018,6,5), MM(cTinta), P.bracoE.cot, Math.cos(aTinta)*.07, -.288, Math.sin(aTinta)*.07+.05); });
    }
    // carcás (caçador), violão (músico) e bobina de fio (eletricista) —
    // presos direto ao tronco, não a um braço específico.
    if(o.acessorios.quiver){ const qv = new THREE.Group(); qv.position.set(.18,1.30,-.30); qv.rotation.z=-.3; corpo.add(qv);
      add(gCil(.06,.06,.30,10), MM(0x74452a), qv);
      for(let iQv=0;iQv<3;iQv++) add(gCone(.02,.16,5), MM(0xf5f5f5), qv, (iQv-1)*.03,.22,0); }
    if(o.acessorios.violao){ const vl = new THREE.Group(); vl.position.set(-.12,1.05,-.38); vl.rotation.z=.5; corpo.add(vl);
      add(gEsf(.17), MM(0x8a5a33), vl).scale.set(1,.9,.45);
      add(gEsf(.13), MM(0x8a5a33), vl, 0,.22,0).scale.set(1,.9,.45);
      add(gCil(.02,.02,.45,6), MM(0x4a2c1a), vl, 0,.5,0); }
    if(o.acessorios.bobina) add(gTor(.12,.035,8,14), MM(0xe8912a), corpo, .30,1.38,0).rotation.z=1.2;
    // ════════════ [FIM] FERRAMENTAS DE MÃO ════════════
    /* ---- mochila/bolsa ---- */
    if(o.acessorios.mochila){
      const mB = MM(0x8a5a33), mBE = MM(0x74452a);
      const moch = new THREE.Group(); moch.position.set(.08,1.12,-.36); moch.rotation.y = .18; corpo.add(moch);
      add(gRB(.50,.54,.22), mB, moch);
      add(gRB(.52,.18,.24), mBE, moch, 0,.19,0);
      const bolsa = new THREE.Group(); bolsa.position.set(.48,.92,-.02); bolsa.rotation.y = .30; corpo.add(bolsa);
      add(gRB(.32,.36,.19), mB, bolsa);
      add(gRB(.34,.17,.21), mBE, bolsa, 0,.11,.01);
      add(gBox(.09,.95,.028), mBE, corpo, .28,1.10,.31).rotation.z = -.35;
    }
    P.casca = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),
      new THREE.MeshStandardMaterial({ color:0xaadfff, transparent:true, opacity:.4, flatShading:true, roughness:.2 }));
    P.casca.position.set(0,1.05,0); P.casca.scale.set(.8,1.15,.8);
    P.casca.visible = false; corpo.add(P.casca);
    if(o.idade==='crianca') P.cabeca.scale.multiplyScalar(1.15);   // cabeça grande de criança
    /* ---- pose base conforme acessórios ---- */
    npc.poseBase = function(){
      if(o.acessorios.bussola){ P.bracoD.ombro.rotation.set(-1.2,0,-.3); P.bracoD.cot.rotation.set(-.7,0,0); P.bussola.rotation.x = 1.6; }
      // mesma pose "de trabalho" da demo, só entra pra presets com
      // acessorios.ferramenta definido (as 20 profissões).
      else if(ferD){ P.bracoD.ombro.rotation.set(-.75,0,-.25); P.bracoD.cot.rotation.set(-.45,0,0); }
      else { P.bracoD.ombro.rotation.set(-.25,0,-.12); P.bracoD.cot.rotation.set(-.35,0,0); }
      if(o.acessorios.livro){ P.bracoE.ombro.rotation.set(-1.0,0,.25); P.bracoE.cot.rotation.set(-1.1,0,0); }
      else if(o.acessorios.bengala){ P.bracoE.ombro.rotation.set(-.35,0,.15); P.bracoE.cot.rotation.set(-.35,0,0); P.bengala.rotation.x = .35; }
      else if(ferE){ P.bracoE.ombro.rotation.set(-.85,0,.25); P.bracoE.cot.rotation.set(-.7,0,0); }
      else if(o.acessorios.mochila){ P.bracoE.ombro.rotation.set(-.45,0,.3); P.bracoE.cot.rotation.set(-1.6,0,0); }
      else { P.bracoE.ombro.rotation.set(-.25,0,.12); P.bracoE.cot.rotation.set(-.35,0,0); }
    };
    npc.poseBase();
    // funções que ele chama (falar/morrer/renascer/acenar/olharBussola/
    // mover/parar, definidas logo abaixo nesta mesma Fase C) já estão
    // disponíveis neste ponto do arquivo (closures do namespace
    // FabricaYora, declaradas antes do uso graças a function hoisting
    // dentro da mesma IIFE — mesmo padrão de segurança já usado em outras
    // partes do jogo). Mesmos nomes de método da fábrica original
    // (PT + aliases EN), pedido de ouro nº 4 do prompt original.
    npc.api = {
      morrer:(t)=>morrer(npc,t), renascer:()=>renascer(npc), falar:(t,m)=>falar(npc,t,m),
      acenar:()=>acenar(npc), olharBussola:()=>olharBussola(npc),
      mover:(x,z,c)=>mover(npc,x,z,c), parar:()=>parar(npc),
      die:(t)=>morrer(npc,t), kill:(t)=>morrer(npc,t), respawn:()=>renascer(npc), revive:()=>renascer(npc),
      say:(t,m)=>falar(npc,t,m), talk:(t,m)=>falar(npc,t,m), wave:()=>acenar(npc),
      lookCompass:()=>olharBussola(npc), move:(x,z,c)=>mover(npc,x,z,c), stop:()=>parar(npc),
      get morto(){ return npc.maq.morto; },
      get estado(){ return npc.maq.morto ? 'morto' : npc.maq.estado; },
      get objeto(){ return npc.raiz; },
      get posicao(){ return npc.raiz.position; },
    };
    // NOTA: `atirar`/`shoot` do prompt original (regra de ouro nº 4) fica
    // de fora de `npc.api` de propósito — não é uma ação DE UM NPC
    // específico (é "disparar um projétil genérico que acerta o NPC vivo
    // mais próximo", ação do JOGADOR/dev, não do personagem). Portado
    // como `FabricaYora.atirar(tipo)` avulso, não como npc.api.atirar.
    // Decisão registrada pra rever se o Rogério preferir diferente.
    _npcs.push(npc);
    return npc;
  }
  // ══════════════════════════════════════════════════════════════════════
  // ══════════════════════════════════════════════════════════════════════
  // Esta fase porta tudo que falta pra `npc.api` (montado acima, dentro de
  // criarPersonagem) funcionar de verdade: pools de partículas
  // compartilhadas, as ações por NPC (falar/morrer/renascer/acenar/
  // olharBussola/mover/parar) e as timelines de morte (fogo/gelo/arma).
  // AINDA sem nenhuma chamada dessas ações em lugar nenhum do jogo — e
  // sem o LOOP que anima tudo isso por frame (isso é Fase D, junto com os
  // balões de fala, que também precisam de um loop por frame pra projetar
  // a posição na tela). Fonte: Qwen_html_20260811_9jds4kn3p.html,
  // linhas 507-648 (pools + ações + timelines; SEM a parte de projéteis/
  // teclado/multidão da demo, que não se aplica ao jogo — ver nota no
  // final desta fase).
  /* ---- pools compartilhados de partículas (brasas/fumaça/gelo/penas) ---- */
  function criarPool(g, m, n){
    const itens = [];
    for(let i=0;i<n;i++){ const me = new THREE.Mesh(g,m); me.visible=false; cena.add(me);
      itens.push({ m:me, vel:new THREE.Vector3(), rot:new THREE.Vector3(), vida:0, total:1, grav:0, esc0:1 }); }
    return {
      spawn(pos, vel, vida, grav=0, esc=1){ const it = itens.find(i=>i.vida<=0); if(!it) return;
        it.vida=it.total=vida; it.grav=grav; it.esc0=esc; it.m.visible=true; it.m.position.copy(pos); it.vel.copy(vel);
        it.rot.set((Math.random()-.5)*8,(Math.random()-.5)*8,(Math.random()-.5)*8);
        it.m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3); },
      update(dt){ for(const it of itens){ if(it.vida<=0) continue; it.vida-=dt;
        if(it.vida<=0){ it.m.visible=false; continue; } it.vel.y-=it.grav*dt;
        it.m.position.addScaledVector(it.vel,dt);
        it.m.rotation.x+=it.rot.x*dt; it.m.rotation.y+=it.rot.y*dt; it.m.rotation.z+=it.rot.z*dt;
        it.m.scale.setScalar(it.esc0*(.3+.7*(it.vida/it.total))); } }
    };
  }
  const vTmpFabrica = new THREE.Vector3();
  const velAle = s => vTmpFabrica.set((Math.random()-.5)*s, Math.random()*s, (Math.random()-.5)*s).clone();
  // original. Se o F3 (debug de performance do jogo) mostrar queda de FPS
  // depois que NPCs de verdade forem trocados pra fábrica (Fase F/G), é
  // aqui que dá pra reduzir esses números primeiro — pendência registrada
  // pra Fase J (performance).
  const poolBrasa = criarPool(new THREE.TetrahedronGeometry(.05), new THREE.MeshBasicMaterial({color:0xff7a1a}), 120);
  const poolFumo  = criarPool(new THREE.IcosahedronGeometry(.09,0), new THREE.MeshBasicMaterial({color:0x8a8a8a,transparent:true,opacity:.55}), 60);
  const poolGelo  = criarPool(new THREE.TetrahedronGeometry(.09), new THREE.MeshStandardMaterial({color:0xbfe6ff,flatShading:true}), 100);
  const poolPena  = criarPool(new THREE.PlaneGeometry(.12,.07), new THREE.MeshBasicMaterial({color:0xfafafa,side:THREE.DoubleSide}), 100);
  const luzFlash  = new THREE.PointLight(0xffffff, 0, 10); cena.add(luzFlash);
  /* ---- ações por NPC (ignoram se morto; renascer só se morto) ---- */
  const vivo = n => !n.maq.morto && !n.maq.morrendo;
  function normTipo(t){ t=(t||'').toString().toLowerCase();
    return ({fire:'fogo',burn:'fogo',ice:'gelo',freeze:'gelo',weapon:'arma',gun:'arma',hit:'arma',feather:'arma'})[t]||t; }
  function falar(npc, txt, ms=2600){
    if(!vivo(npc)) return;
    // nº 2 do prompt original) em vez de `.balao` da demo — evita colidir
    // com qualquer CSS `.balao` que o jogo já tenha. O CSS da classe em si
    // (posição/estilo visual do balão) é portado na Fase D — até lá, o
    // `div` é criado mas fica sem estilo (invisível/deselegante se algo
    // chamar falar() antes da Fase D; não é o caso nesta fase, nada chama).
    if(!npc.balaoEl){ npc.balaoEl = document.createElement('div'); npc.balaoEl.className='balaoNpc'; document.body.appendChild(npc.balaoEl); }
    npc.balaoEl.textContent = txt; npc.balaoEl.classList.add('visivel');
    npc.balaoAte = performance.now()+ms;
  }
  function morrer(npc, tipo){
    tipo = normTipo(tipo);
    if(!vivo(npc) || !['fogo','gelo','arma'].includes(tipo)) return;
    // clona materiais só deste NPC pra tingir sem afetar os outros (que
    // compartilham os mesmos materiais cacheados via MM()/MS())
    if(!npc.matsOrig){ npc.matsOrig = new Map();
      npc.corpo.traverse(m=>{ if(m.isMesh && m.material && m.material.color && !m.material.transparent){ npc.matsOrig.set(m, m.material); m.material = m.material.clone(); } }); }
    const M = npc.maq;
    M.morrendo=true; M.tipoMorte=tipo; M.tMorte=0; M.estilacou=false; M.flashed=false; M.sec=null;
    if(tipo==='fogo') falar(npc,'Fogo! FOGO! 🔥',1200);
    if(tipo==='gelo') falar(npc,'Que frio... brrr! 🥶',1200);
    if(tipo==='arma') falar(npc,'Ai! Não de novo! 🪶',1200);
  }
  function renascer(npc){
    if(!npc.maq.morto) return;
    if(npc.matsOrig){ for(const [m, orig] of npc.matsOrig){ m.material.dispose(); m.material = orig; } npc.matsOrig = null; }
    npc.corpo.visible = true; npc.corpo.rotation.set(0,0,0); npc.corpo.position.set(0,0,0);
    npc.P.casca.visible = false;
    npc.corpo.scale.setScalar(.01); npc.maq.renascendo = .6;
    npc.maq.morto = false; npc.maq.morrendo = false;
    falar(npc,'De volta! ✨');
  }
  function acenar(npc){ if(!vivo(npc)) return; npc.maq.sec='acenar'; npc.maq.tSec=2.2; falar(npc,'Oi oi! 👋'); }
  function olharBussola(npc){ if(!vivo(npc)) return; npc.maq.sec='olharBussola'; npc.maq.tSec=3; falar(npc,'O norte é ali! 🧭'); }
  function mover(npc,x,z,c=false){ if(!vivo(npc)) return; npc.maq.externo={x,z,correr:c}; }
  function parar(npc){ npc.maq.externo=null; }
  const corAlvoFabrica = new THREE.Color();
  function tint(npc, cor, k){ corAlvoFabrica.set(cor); for(const [m, orig] of npc.matsOrig) m.material.color.copy(orig.color).lerp(corAlvoFabrica,k); }
  /* ---- timelines de morte (por NPC) ---- */
  function pontoCorpo(npc, out){
    out.copy(npc.raiz.position);
    const s = npc.raiz.scale.y;
    out.x += (Math.random()-.5)*.6*s; out.y += (.3+Math.random()*1.7)*s; out.z += (Math.random()-.5)*.4*s;
    return out;
  }
  function timelineMorte(npc, dt){
    const M = npc.maq; M.tMorte += dt; const t = M.tMorte, corpo = npc.corpo;
    if(M.tipoMorte==='fogo'){
      tint(npc,0x1a1a1a, Math.min(t/1.1,1)*.9);
      corpo.position.x = (Math.random()-.5)*.04;
      if(Math.random()<.7) poolBrasa.spawn(pontoCorpo(npc,vTmpFabrica), velAle(1).add(new THREE.Vector3(0,1.2,0)), .6, 0, 1);
      if(Math.random()<.3) poolFumo.spawn(pontoCorpo(npc,vTmpFabrica), velAle(.4).add(new THREE.Vector3(0,.9,0)), 1.2, 0, 1.4);
      if(t>1.15){ const q=Math.min((t-1.15)/.6,1); corpo.rotation.x=q*1.5; corpo.position.y=q*.2; }
      if(t>1.9){ M.morrendo=false; M.morto=true; }
    }
    if(M.tipoMorte==='gelo'){
      npc.P.casca.visible = t<1.55;
      tint(npc,0xbfe6ff, Math.min(t/.7,1)*.8);
      if(t>.75&&t<1.35){ const q=(t-.75)/.6; corpo.rotation.x=-q*Math.PI/2; corpo.position.y=q*.3; }
      if(t>=1.35&&t<1.55) corpo.position.x=(Math.random()-.5)*.03;
      if(t>=1.55){ corpo.visible=false;
        if(!M.estilacou){ M.estilacou=true;
          for(let i=0;i<30;i++) poolGelo.spawn(pontoCorpo(npc,vTmpFabrica), velAle(4).add(new THREE.Vector3(0,2,0)), 1.1, 6, 1); } }
      if(t>2.1){ M.morrendo=false; M.morto=true; }
    }
    if(M.tipoMorte==='arma'){
      if(!M.flashed){ M.flashed=true;
        luzFlash.position.copy(npc.raiz.position); luzFlash.position.y += 1.2; luzFlash.intensity=60;
        for(let i=0;i<20;i++) poolPena.spawn(pontoCorpo(npc,vTmpFabrica), velAle(4).add(new THREE.Vector3(0,2.5,0)), 1.4, 3, 1); }
      const q=Math.min(t/.9,1), e=1-Math.pow(1-q,3);
      corpo.rotation.z = e*Math.PI*2.5; corpo.position.y = e*.25;
      if(t>1.5){ M.morrendo=false; M.morto=true; }
    }
  }
  // (atirar/atualizarProjetil, teclas 1/2/3) que dispara do jogador
  // contra "o NPC vivo mais próximo" — isso é uma ferramenta de TESTE da
  // demo standalone, não uma feature do jogo. Fica de fora desta
  // integração por ora; o jogo já tem seu próprio sistema de dano
  // (aplicarDanoNpcErrante/aplicarDanoNpcVerme, ver auditoria no
  // CHECKPOINT-v370-integracao-npcs-PLANEJAMENTO.md) que vai chamar
  // `npc.api.morrer(tipo)` diretamente na Fase H — sem precisar de
  // projétil nenhum. Se o Rogério quiser as teclas 1/2/3 como ferramenta
  // de debug (`?debug` já existe no jogo), é um adendo simples pra
  // Fase E ou depois.
  // ══════════════════════════════════════════════════════════════════════
  // ══════════════════════════════════════════════════════════════════════
  // Última peça que faltava pro conjunto Fase C (pools/ações/timelines)
  // funcionar de fato a cada quadro: projeção 2D dos balões de fala
  // (`.balaoNpc`, CSS portado acima, antes do `</style>` do jogo) e um
  // único ponto de entrada por frame — `FabricaYora.atualizar(dt)` — que
  // envelhece as partículas dos 4 pools, apaga o flash de luz aos poucos,
  // roda a timeline de morte de qualquer NPC `morrendo`, e reposiciona os
  // balões visíveis na tela. Fonte: Qwen_html_20260811_9jds4kn3p.html,
  // função `atualizarBaloes` (linhas 768-779) + os 4 trechos de
  // `poolX.update`/`luzFlash` de dentro de `animar()` (linha 786-787).
  // NOTA: a máquina de estados de locomoção/animação por NPC
  // (`atualizarNPC` da demo — corcunda, aceno, wander, marcha) NÃO é
  // portada nesta fase: ela mistura entrada de teclado do protagonista e
  // IA de wander da demo standalone, que não fazem sentido soltos aqui —
  // isso é trabalho da Fase F/G, quando a fábrica assume NPCs de verdade
  // do mundo/aldeia e usa a IA que o jogo já tem.
  // AINDA NÃO chamado em lugar nenhum do loop principal do jogo — isso é
  // Fase E, junto com o primeiro NPC de teste atrás da flag
  // `?debugFabrica`. Com `_npcs` vazia, chamar `atualizar(dt)` hoje seria
  // inofensivo (laços vazios), mas a ligação com o `requestAnimationFrame`
  // do jogo fica pra quando houver algo de fato pra atualizar.
  const vBalaoFabrica = new THREE.Vector3();
  function atualizarBaloesFabrica(){
    for(const n of _npcs){
      if(!n.balaoEl) continue;
      if(performance.now() > n.balaoAte) n.balaoEl.classList.remove('visivel');
      if(!n.balaoEl.classList.contains('visivel')) continue;
      n.P.cabeca.getWorldPosition(vBalaoFabrica); vBalaoFabrica.y += .85*n.raiz.scale.y;
      vBalaoFabrica.project(camera);
      if(vBalaoFabrica.z>1){ n.balaoEl.classList.remove('visivel'); continue; }
      n.balaoEl.style.left = ( vBalaoFabrica.x*.5+.5)*innerWidth +'px';
      n.balaoEl.style.top  = (-vBalaoFabrica.y*.5+.5)*innerHeight +'px';
    }
  }
  function atualizar(dt){
    poolBrasa.update(dt); poolFumo.update(dt); poolGelo.update(dt); poolPena.update(dt);
    if(luzFlash.intensity>0) luzFlash.intensity = Math.max(0, luzFlash.intensity - dt*90);
    for(const n of _npcs){
      if(n.maq.morrendo) timelineMorte(n, dt);
      // `maq.renascendo = .6` de propósito, pensando num "crescimento"
      // de volta ao tamanho normal — mas a demo original tratava isso na
      // máquina de estados `atualizarNPC()`, que o comentário da Fase D
      // (acima) registrou explicitamente como NÃO portada ainda. Sem
      // este bloco, um NPC que renasce ficava permanentemente do
      // tamanho de um alfinete. Cresce de volta a escala 1 em 0.6s
      // (mesmo valor já gravado em maq.renascendo por renascer()) — só
      // consome um número que já existia, não muda nenhum outro sistema.
      if(n.maq.renascendo > 0){
        n.maq.renascendo = Math.max(0, n.maq.renascendo - dt);
        const q = 1 - (n.maq.renascendo / .6);
        n.corpo.scale.setScalar(Math.max(.01, Math.min(1, q)));
      }
    }
    atualizarBaloesFabrica();
  }
  // Nada disso é chamado ainda; existe só pronto pra uso futuro.
  return {
    geo, gEsf, gCil, gCone, gTor, gBox, gRB, gCap, gTuf, MM, MS,
    mulberry, CORES_PELE, CORES_CABELO, CORES_CAMISA, CORES_CALCA,
    PADRAO, fundir, PRESETS, presetAleatorio,
    criarPersonagem, listaInterna: _npcs,
    poolBrasa, poolFumo, poolGelo, poolPena, luzFlash,
    falar, morrer, renascer, acenar, olharBussola, mover, parar,
    timelineMorte, vivo, atualizar
  };
})();

const M_DRAGAO = {
  corpo:   new THREE.MeshStandardMaterial({ color:0x6B2620, roughness:0.7, metalness:0.1 }),
  barriga: new THREE.MeshStandardMaterial({ color:0xD69B5C, roughness:0.6 }),
  asa:     new THREE.MeshStandardMaterial({ color:0x3A120F, roughness:0.8, side:THREE.DoubleSide }),
  chifre:  new THREE.MeshStandardMaterial({ color:0x342620, roughness:0.5, metalness:0.3 }),
  olho:    new THREE.MeshStandardMaterial({ color:0xFFD700, roughness:0.2, metalness:0.3, emissive:0xFF8800, emissiveIntensity:0.4 }),
  garra:   new THREE.MeshStandardMaterial({ color:0x241f1c, roughness:0.4, metalness:0.6 }),
  dente:   new THREE.MeshStandardMaterial({ color:0xF2ECD8, roughness:0.3 }),
  narina:  new THREE.MeshStandardMaterial({ color:0x1A1210, roughness:0.9 }),
};

function criarModeloDragao(){
  const dragao = new THREE.Group();
  const partes = {};
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(2,16,16), M_DRAGAO.corpo);
  corpo.position.set(0,3,0); corpo.scale.set(1.5,1,1.2); corpo.castShadow = true;
  dragao.add(corpo); partes.corpo = corpo;
  const barriga = new THREE.Mesh(new THREE.SphereGeometry(1.8,16,16), M_DRAGAO.barriga);
  barriga.position.set(0,2.5,0.3); barriga.scale.set(1.3,0.8,1);
  dragao.add(barriga);
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.8,1.2,2.5,12), M_DRAGAO.corpo);
  pescoco.position.set(0,4.5,1.5); pescoco.rotation.x = -0.3; pescoco.castShadow = true;
  dragao.add(pescoco);
  const grupoCabeca = new THREE.Group();
  grupoCabeca.position.set(0,5.5,2.5);
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(1.2,16,16), M_DRAGAO.corpo);
  cabeca.scale.set(1,0.9,1.3); cabeca.castShadow = true;
  grupoCabeca.add(cabeca);
  const focinho = new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.7,1.5,12), M_DRAGAO.corpo);
  focinho.position.set(0,-0.2,1.2); focinho.rotation.x = Math.PI/2; focinho.castShadow = true;
  grupoCabeca.add(focinho);
  // Mandíbula separada em grupo próprio, com pivô na dobradiça, pra
  // poder "abrir" rapidamente ao cuspir fogo (ver cuspirFogoDragao) —
  // mesma técnica de grupo-com-pivô-correto usada nas pernas do índio
  // (grupoPernaEsq/Dir, ver criarModeloIndio, correção da sessão #27).
  const grupoMandibula = new THREE.Group();
  grupoMandibula.position.set(0,-0.55,1.2);
  const mandibula = new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.6,0.5,12), M_DRAGAO.corpo);
  mandibula.rotation.x = Math.PI/2; mandibula.position.set(0,-0.05,0.55); mandibula.castShadow = true;
  grupoMandibula.add(mandibula);
  for(let i=0;i<5;i++){
    const dente = new THREE.Mesh(new THREE.ConeGeometry(0.07,0.26,6), M_DRAGAO.dente);
    dente.position.set(-0.32+i*0.16,0.16,1.0); dente.rotation.x = Math.PI;
    grupoMandibula.add(dente);
  }
  grupoCabeca.add(grupoMandibula);
  partes.mandibula = grupoMandibula;
  const narinaEsq = new THREE.Mesh(new THREE.SphereGeometry(0.1,8,8), M_DRAGAO.narina);
  narinaEsq.position.set(-0.2,0,1.9); grupoCabeca.add(narinaEsq);
  const narinaDir = new THREE.Mesh(new THREE.SphereGeometry(0.1,8,8), M_DRAGAO.narina);
  narinaDir.position.set(0.2,0,1.9); grupoCabeca.add(narinaDir);
  // Ponto de origem do jato de fogo (Object3D vazio, sem malha) — fica
  // logo à frente da boca; usado por cuspirFogoDragao via
  // getWorldPosition, pra funcionar corretamente mesmo com o dragão
  // girando/inclinando durante o voo.
  const pontoBoca = new THREE.Object3D(); pontoBoca.position.set(0,-0.2,3.7);
  grupoCabeca.add(pontoBoca); partes.boca = pontoBoca;
  const olhoEsq = new THREE.Mesh(new THREE.SphereGeometry(0.3,12,12), M_DRAGAO.olho);
  olhoEsq.position.set(-0.6,0.3,0.8); grupoCabeca.add(olhoEsq);
  const olhoDir = new THREE.Mesh(new THREE.SphereGeometry(0.3,12,12), M_DRAGAO.olho);
  olhoDir.position.set(0.6,0.3,0.8); grupoCabeca.add(olhoDir);
  const chifreEsq = new THREE.Mesh(new THREE.ConeGeometry(0.2,1.2,8), M_DRAGAO.chifre);
  chifreEsq.position.set(-0.5,1.0,-0.3); chifreEsq.rotation.z = 0.3; chifreEsq.castShadow = true;
  grupoCabeca.add(chifreEsq);
  const chifreDir = new THREE.Mesh(new THREE.ConeGeometry(0.2,1.2,8), M_DRAGAO.chifre);
  chifreDir.position.set(0.5,1.0,-0.3); chifreDir.rotation.z = -0.3; chifreDir.castShadow = true;
  grupoCabeca.add(chifreDir);
  dragao.add(grupoCabeca); partes.cabeca = grupoCabeca;
  // --- Asas: GRUPO com pivô no ombro (igual à referência enviada pelo
  // usuário) — rotacionar o grupo, nunca a malha da membrana direto,
  // senão a asa "voa" longe do corpo em vez de bater a partir do ombro.
  const formaAsa = new THREE.Shape();
  formaAsa.moveTo(0,0);
  formaAsa.quadraticCurveTo(-3.2,2.2,-5.4,1.1);
  formaAsa.quadraticCurveTo(-4.3,0,-3.2,-1.1);
  formaAsa.quadraticCurveTo(-2.1,-0.5,0,0);
  const geoAsa = new THREE.ShapeGeometry(formaAsa);
  const grupoAsaEsq = new THREE.Group(); grupoAsaEsq.position.set(-1.5,4,0);
  const asaEsq = new THREE.Mesh(geoAsa, M_DRAGAO.asa); asaEsq.castShadow = true;
  grupoAsaEsq.add(asaEsq);
  dragao.add(grupoAsaEsq); partes.asaEsq = grupoAsaEsq;
  const grupoAsaDir = new THREE.Group(); grupoAsaDir.position.set(1.5,4,0);
  const asaDir = new THREE.Mesh(geoAsa, M_DRAGAO.asa); asaDir.scale.x = -1; asaDir.castShadow = true;
  grupoAsaDir.add(asaDir);
  dragao.add(grupoAsaDir); partes.asaDir = grupoAsaDir;
  // --- Patas: sem animação de marcha (este dragão só voa, nunca pousa
  // nem anda, ver atualizarDragoes) — ficam fixas numa pose "recolhida
  // em voo", suficiente porque o jogador nunca o vê no chão.
  const geoPerna = new THREE.CylinderGeometry(0.4,0.3,2,10);
  [[-1.2,1.5],[1.2,1.5],[-1.2,-1.5],[1.2,-1.5]].forEach(([x,z])=>{
    const perna = new THREE.Mesh(geoPerna, M_DRAGAO.corpo);
    perna.position.set(x,1.5,z); perna.rotation.x = 0.6; perna.castShadow = true;
    dragao.add(perna);
    const garra = new THREE.Mesh(new THREE.ConeGeometry(0.1,0.4,6), M_DRAGAO.garra);
    garra.position.set(x,0.9,z+0.5); garra.rotation.x = Math.PI*0.65;
    dragao.add(garra);
  });
  // --- Cauda: segmentos em cadeia (mesmo princípio de partes.penas do
  // cocar do índio) — ondulam em atualizarDragoes.
  const grupoCauda = new THREE.Group(); grupoCauda.position.set(0,3,-2);
  const segmentosCauda = [];
  for(let i=0;i<8;i++){
    const r = 0.8 - i*0.08;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r,10,10), M_DRAGAO.corpo);
    seg.position.set(0,-i*0.5,-i*0.8); seg.castShadow = true;
    segmentosCauda.push(seg); grupoCauda.add(seg);
  }
  const pontaCauda = new THREE.Mesh(new THREE.ConeGeometry(0.3,1,8), M_DRAGAO.garra);
  pontaCauda.position.set(0,-8*0.5,-8*0.8); pontaCauda.rotation.x = Math.PI/2;
  grupoCauda.add(pontaCauda);
  dragao.add(grupoCauda); partes.segmentosCauda = segmentosCauda;
  // Espinhos nas costas (só decoração, reaproveita geometria de garra).
  for(let i=0;i<10;i++){
    const espinho = new THREE.Mesh(new THREE.ConeGeometry(0.15,0.6,6), M_DRAGAO.garra);
    espinho.position.set(0,4.2-i*0.1,-i*0.4); espinho.castShadow = true;
    dragao.add(espinho);
  }
  dragao.userData.tipo = 'dragao';
  dragao.userData._partes = partes;
  dragao.userData._faseVoo = Math.random()*Math.PI*2;
  // v43: dragão acompanha o FATOR_ESCALA_MUNDO. Diferente dos objetos
  // sólidos no chão, o dragão nunca pousa (só voa) e sua posição.y é
  // sempre definida pela lógica de voo (atualizarDragoes), não por
  // ancoragem em terreno — então escalar o grupo a partir da origem não
  // tem risco de desancoragem. RAIO_CAPTURA_DRAGAO/RAIO_FOGO_DRAGAO
  // continuam como estavam (áreas de jogo/perigo, não "tamanho físico"
  // do modelo — mesmo critério já usado para luzes na v41/v42).
  dragao.scale.setScalar(FATOR_ESCALA_MUNDO);
  return dragao;
}

const ECOS_MODELOS_CFG_V375 = Object.freeze({ versao:1, alturaAvatarRef:1.98, razaoMin:0.3, razaoMax:0.75,
  alturas:Object.freeze({ nimbo:0.95, solu:0.9, mordisco:1.0, rubi:1.25, tinta:0.92, glub:1.0, trovao:1.45, faisca:1.35 }),
  tiers:Object.freeze({ f:Object.freeze({ esf:[16, 11], esfm:[10, 7], cil:14, cone:14, toro:[7, 18], arco:[6, 12] }), s:Object.freeze({ esf:[8, 6], esfm:[6, 4], cil:7, cone:7, toro:[5, 9], arco:[4, 6] }) }),
  orcamento:Object.freeze({ f:Object.freeze({ triangulos:9000, malhas:130 }), s:Object.freeze({ triangulos:2600, malhas:120 }) }) });

const _ECOS_MOD = { geo:new Map(), mat:new Map(), inst:new Set(), descartados:{ geo:0, mat:0 } };

function _ecosGeo(t, tipo){
  const k = t + ':' + tipo; let g = _ECOS_MOD.geo.get(k); if(g) return g;
  const C = ECOS_MODELOS_CFG_V375.tiers[t];
  switch(tipo){
    case 'esf': g = new THREE.SphereGeometry(1, C.esf[0], C.esf[1]); break;
    case 'esfm': g = new THREE.SphereGeometry(1, C.esfm[0], C.esfm[1]); break;
    case 'cil': g = new THREE.CylinderGeometry(1, 1, 1, C.cil, 1); break;
    case 'cone': g = new THREE.ConeGeometry(1, 1, C.cone, 1); break;
    case 'tronco': g = new THREE.CylinderGeometry(0.62, 1, 1, C.cil, 1); break;
    case 'caixa': g = new THREE.BoxGeometry(1, 1, 1); break;
    case 'toro': g = new THREE.TorusGeometry(1, 0.16, C.toro[0], C.toro[1]); break;
    case 'arco': g = new THREE.TorusGeometry(1, 0.13, C.arco[0], C.arco[1], Math.PI); break;
    default: return null;
  }
  g.userData.ecosCompartilhado = true; _ECOS_MOD.geo.set(k, g); return g;
}

function _ecosMat(t, hex, o){
  o = o || {};
  const rug = o.rug === undefined ? 0.5 : o.rug, op = o.op === undefined ? 1 : o.op;
  const k = [t, String(hex).toLowerCase(), rug, o.em || '', o.emI || 0, op, o.basico ? 1 : 0, o.met || 0].join('|');
  let m = _ECOS_MOD.mat.get(k); if(m) return m;
  const base = { color:new THREE.Color(hex) };
  if(op < 1){ base.transparent = true; base.opacity = op; base.depthWrite = false; }
  if(o.basico) m = new THREE.MeshBasicMaterial(base);
  else if(t === 's'){ if(o.em){ base.emissive = new THREE.Color(o.em); } m = new THREE.MeshLambertMaterial(base); }
  else { base.roughness = rug; base.metalness = o.met || 0; if(o.em){ base.emissive = new THREE.Color(o.em); base.emissiveIntensity = o.emI || 0.6; } m = new THREE.MeshStandardMaterial(base); }
  m.userData.ecosCompartilhado = true; _ECOS_MOD.mat.set(k, m); return m;
}

function _ecosTom(hex, f){ const k = new THREE.Color(hex); k.lerp(new THREE.Color(f > 0 ? '#ffffff' : '#000000'), Math.abs(f)); return '#' + k.getHexString(); }

function _ecosSup(cx, cy, cz, rx, ry, rz, x, y){ const a = (x - cx) / rx, b = (y - cy) / ry; return cz + rz * Math.sqrt(Math.max(0, 1 - a * a - b * b)); }

function _ecosCtx(t, id){
  const raiz = new THREE.Group(); raiz.name = 'ecos_' + id;
  const corpo = new THREE.Group(); corpo.name = 'corpo'; raiz.add(corpo);
  const c = { t:t, id:id, raiz:raiz, corpo:corpo, pai:corpo, olhos:[], boca:false, acess:0, principal:null, flut:0 };
  c.mat = function(hex, o){ return _ecosMat(t, hex, o); };
  c.p = function(tp, mat, pos, esc, rot, nome){
    const m = new THREE.Mesh(_ecosGeo(t, tp), mat); if(nome) m.name = nome;
    if(pos) m.position.set(pos[0], pos[1], pos[2]);
    if(typeof esc === 'number') m.scale.set(esc, esc, esc); else if(esc) m.scale.set(esc[0], esc[1], esc[2]);
    if(rot) m.rotation.set(rot[0], rot[1], rot[2]);
    c.pai.add(m); return m;
  };
  c.g = function(nome, pos, rot, esc){
    const g = new THREE.Group(); g.name = nome;
    if(pos) g.position.set(pos[0], pos[1], pos[2]);
    if(rot) g.rotation.set(rot[0], rot[1], rot[2]);
    if(typeof esc === 'number') g.scale.set(esc, esc, esc);
    c.pai.add(g); return g;
  };
  c.em = function(g, fn){ const a = c.pai; c.pai = g; try{ fn(g); }finally{ c.pai = a; } };
  return c;
}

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

function _ecosBoca(c, tipo, x, y, z, larg, rot){
  const escura = c.mat('#2a1020', { rug:0.4 }), lingua = c.mat('#ff7a9a', { rug:0.5 });
  if(tipo === 'sorriso') c.p('arco', escura, [x, y, z], larg, [rot ? rot[0] : 0, rot ? rot[1] : 0, Math.PI], 'boca');
  else if(tipo === 'aberta'){ c.p('esfm', escura, [x, y, z], [larg, larg * 0.62, larg * 0.3], rot, 'boca'); c.p('esfm', lingua, [x, y - larg * 0.28, z + larg * 0.1], [larg * 0.55, larg * 0.28, larg * 0.16], rot, 'lingua'); }
  else c.p('caixa', escura, [x, y, z], [larg * 1.4, larg * 0.16, larg * 0.14], rot, 'boca');
  c.boca = true;
}

function _ecosBochecha(c, cor, x, y, z, r, giro){ c.p('esfm', c.mat(cor, { rug:0.6, op:0.8 }), [x, y, z], [r, r * 0.62, r * 0.25], [0, giro || 0, 0], 'bochecha'); }

function _ecosNimbo(c){
  const B = '#f4f6ff', A = '#27c4f4'; c.principal = B; c.flut = 0.12;
  const mB = c.mat(B, { rug:0.35, op:0.96, em:'#aab8ee', emI:0.4 }), mA = c.mat(A, { rug:0.3, em:'#1aa5e0', emI:0.7 }), mA2 = c.mat('#0f8fc4', { rug:0.4 }), mF = c.mat('#7fe3ff', { rug:0.3, em:'#3cc6ff', emI:0.9 });
  const mL = c.mat('#ffd76a', { rug:0.3, em:'#ffb300', emI:1.1 }), mLv = c.mat('#fff2a8', { op:0.28, basico:true }), mD = c.mat('#3a4570', { rug:0.5 }), mM = c.mat('#2a1430', { rug:0.4 });
  const BY = 0.72, RX = 0.56, RY = 0.6, RZ = 0.5;
  c.p('esf', mB, [0, BY, 0], [RX, RY, RZ], null, 'lencol');
  for(let k = 0; k < 8; k++){ const a = k * Math.PI / 4 + 0.2; c.p('esf', mB, [Math.cos(a) * 0.38, 0.2, Math.sin(a) * 0.34], [0.2, 0.25, 0.2], null, 'barra'); }
  c.p('esf', mB, [0, 0.2, 0], [0.38, 0.22, 0.34], null, 'barra_centro');
  const ex = 0.2, ey = 0.82, er = 0.215;
  _ecosOlhos(c, ex, ey, _ecosSup(0, BY, 0, RX, RY, RZ, ex, ey) - 0.3 * er, er, '#3a7bd5', 0.16);
  [-1, 1].forEach(function(l){
    const by = ey + er * 1.35;
    c.p('caixa', mD, [ex * l, by, _ecosSup(0, BY, 0, RX, RY, RZ, ex, by) + 0.01], [0.16, 0.035, 0.03], [0, l * 0.2, l * -0.12], 'sobrancelha');
    _ecosBochecha(c, '#ffb3c8', 0.32 * l, 0.62, _ecosSup(0, BY, 0, RX, RY, RZ, 0.32 * l, 0.62) - 0.02, 0.085, 0.7 * l);
    c.p('esfm', mB, [0.56 * l, 0.5, 0.08], [0.12, 0.2, 0.12], [0, 0, l * -0.05 - l * 0.4], 'braco');
  });
  _ecosBoca(c, 'aberta', 0, 0.62, _ecosSup(0, BY, 0, RX, RY, RZ, 0, 0.62) - 0.02, 0.1);
  /* chama-topete (alegre: 3 línguas) */
  c.p('cone', mF, [0, BY + RY + 0.19, 0], [0.11, 0.42, 0.11], null, 'chama');
  c.p('cone', mF, [0.1, BY + RY + 0.1, 0], [0.07, 0.27, 0.07], [0, 0, -0.5], 'chama2');
  c.p('cone', mF, [-0.1, BY + RY + 0.09, 0], [0.065, 0.23, 0.065], [0, 0, 0.5], 'chama3');
  /* cachecol */
  c.p('toro', mA, [0, 0.4, 0], [0.5, 0.5, 0.55], [Math.PI / 2, 0, 0], 'cachecol');
  c.p('caixa', mA, [0.3, 0.2, 0.36], [0.12, 0.32, 0.045], [0, 0, -0.25], 'ponta_cachecol'); c.p('caixa', mA2, [0.33, 0.04, 0.36], [0.12, 0.05, 0.047], [0, 0, -0.25], 'ponta_cachecol2');
  /* lanterninha erguida */
  const lg = c.g('lanterna', [0.72, 0.5, 0.14]);
  c.em(lg, function(){ c.p('esfm', mL, [0, 0, 0], [0.1, 0.12, 0.1], null, 'lanterna_luz'); c.p('esfm', mLv, [0, 0, 0], 0.2, null, 'lanterna_halo'); c.p('cone', mD, [0, 0.13, 0], [0.09, 0.07, 0.09], null, 'lanterna_topo'); c.p('caixa', mD, [0, -0.13, 0], [0.1, 0.03, 0.1], null, 'lanterna_base'); });
  c.acess = 3;
}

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

function _ecosSolu(c){
  const B = '#ffd23f'; c.principal = B; c.flut = 0.1;
  const mB = c.mat(B, { rug:0.35, em:'#ffb703', emI:0.35 }), mR = c.mat('#ff9a14', { rug:0.4, em:'#ff7a00', emI:0.6 }), mR2 = c.mat('#ffe14d', { rug:0.4, em:'#ffd000', emI:0.6 }), mH = c.mat('#ffe066', { rug:0.4, op:0.16, em:'#ffd000', emI:0.6 });
  const mG = c.mat('#4cc35a', { rug:0.5 }), mD = c.mat('#3a2a10', { rug:0.5 }), mM = c.mat('#2a1020', { rug:0.4 }), mW = c.mat('#ffffff', { rug:0.2 }), mL = c.mat('#ff7a9a', { rug:0.5 });
  const mOuro = c.mat('#ffd84a', { rug:0.2, met:0.8, em:'#c98a00', emI:0.35 }), mGema = c.mat('#35e0ff', { rug:0.1, em:'#00b8ff', emI:1.0 });
  const CY = 0.62, RX = 0.56, RY = 0.54, RZ = 0.46, sup = function(x, y){ return _ecosSup(0, CY, 0, RX, RY, RZ, x, y); };
  c.p('esf', mB, [0, CY, 0], [RX, RY, RZ], null, 'rosto_sol');
  c.p('esfm', mH, [0, CY, -0.34], [1.05, 1.05, 0.05], null, 'halo');
  const raios = function(N, r0, L, W, mat, off, zz, nome){ for(let k = 0; k < N; k++){ const a = k / N * Math.PI * 2 + off, rr = r0 + L / 2; c.p('cone', mat, [Math.cos(a) * rr, CY + Math.sin(a) * rr, zz], [W, L, 0.07], [0, 0, a - Math.PI / 2], nome); } };
  raios(12, 0.5, 0.42, 0.16, mR, 0, -0.14, 'raio'); raios(12, 0.5, 0.28, 0.13, mR2, Math.PI / 12, -0.09, 'raio_curto');
  /* folhinha de semente (identidade) + TOPETE de 3 raios jogados para a frente */
  c.p('esfm', mG, [0, CY + RY + 0.02, -0.02], [0.022, 0.09, 0.022], null, 'caule');
  [-1, 1].forEach(function(l){ c.p('esfm', mG, [0.09 * l, CY + RY + 0.1, -0.02], [0.13, 0.05, 0.05], [0, 0, 0.6 * l], 'folha'); });
  [[-0.13, 0.2, 0.3], [0.0, 0.0, 0.38], [0.14, -0.2, 0.3]].forEach(function(q, i){ c.p('cone', mR2, [q[0], CY + RY + 0.05, 0.14 + i * 0.01], [0.075, q[2], 0.07], [0.95, 0, q[1]], 'topete'); });
  /* olhos: direito aberto, esquerdo PISCA (dois arcos finos juntos) */
  const ABERTO = (function(){ try{ return santuarioArteAtivaV375(); }catch(_){ return false; } })();   /* [v375.147 · 4d-4] olhos abertos e simétricos, sobrancelhas simpáticas, sorriso centralizado */
  const er = ABERTO ? 0.235 : 0.2, ex = 0.2, ey = 0.7, ez = sup(ex, ey) - 0.3 * er;
  _ecosOlhoUm(c, 1, ex, ey, ez, er, '#6b3d12', 0.16);
  _ecosOlhoUm(c, -1, ex, ey, ez, er, '#6b3d12', 0.16); /* o olho esquerdo existe (contrato: 2 olhos, piscar do idle) mas fica coberto pela pálpebra da piscadinha */
  if(!ABERTO){
  c.p('esfm', mB, [-ex, ey, ez + 0.35 * er], [er * 1.2, er * 1.25, er * 0.45], null, 'palpebra_fechada');
  c.p('arco', mD, [-ex, ey - 0.02, ez + 0.82 * er], er * 0.95, [0, -0.16, 0], 'olho_piscando'); c.p('arco', mD, [-ex, ey - 0.02, ez + 0.83 * er], er * 0.8, [0, -0.16, 0], 'olho_piscando2'); }
  /* pálpebra caída (olhar de lado) no olho aberto + sobrancelhas assimétricas (direita arqueada) */
  if(ABERTO){
    c.p('caixa', mD, [ex, ey + er * 1.6, sup(ex, ey + er * 1.65) + 0.01], [0.16, 0.045, 0.03], [0, 0.2, -0.04], 'sobrancelha');
    c.p('caixa', mD, [-ex, ey + er * 1.6, sup(ex, ey + er * 1.65) + 0.01], [0.16, 0.045, 0.03], [0, -0.2, 0.04], 'sobrancelha');
  } else {
  c.p('esfm', mB, [ex, ey + er * 0.78, sup(ex, ey) + 0.05], [er * 1.2, er * 0.4, er * 0.5], [0, 0, 0.12], 'palpebra');
  c.p('caixa', mD, [ex, ey + er * 1.4 + 0.07, sup(ex, ey + er * 1.47) + 0.01], [0.16, 0.045, 0.03], [0, 0.2, -0.3], 'sobrancelha');
  c.p('caixa', mD, [-ex, ey + er * 1.4 - 0.02, sup(ex, ey + er * 1.38) + 0.01], [0.16, 0.045, 0.03], [0, -0.2, 0.18], 'sobrancelha');
  }
  [-1, 1].forEach(function(l){
    _ecosBochecha(c, '#ff7a4a', 0.33 * l, 0.5, sup(0.33, 0.5) - 0.02, 0.09, 0.7 * l);
    c.p('esfm', mR, [0.22 * l, 0.08, 0.1], [0.14, 0.09, 0.19], null, 'pe');
  });
  /* braços: direito = JOINHA, esquerdo na cintura */
  const phiD = 1.15, phiE = Math.PI - (-0.5), sxD = 0.52, sxE = -0.52, sy = 0.5;
  c.p('esfm', mB, [sxD + Math.cos(phiD) * 0.15, sy + Math.sin(phiD) * 0.15, 0.04], [0.09, 0.17, 0.09], [0, 0, phiD - Math.PI / 2], 'braco');
  const hx = sxD + Math.cos(phiD) * 0.33, hy = sy + Math.sin(phiD) * 0.33; c.p('esfm', mB, [hx, hy, 0.05], [0.12, 0.11, 0.1], null, 'mao'); c.p('esfm', mB, [hx - 0.01, hy + 0.12, 0.05], [0.045, 0.085, 0.05], null, 'joinha');
  c.p('esfm', mB, [sxE + Math.cos(phiE) * 0.15, sy + Math.sin(phiE) * 0.15, 0.04], [0.09, 0.17, 0.09], [0, 0, phiE - Math.PI / 2], 'braco');
  /* brinco de argola dourada + pedrinha ciano (lado direito) */
  c.p('esfm', mOuro, [0.57, 0.56, 0.1], 0.04, null, 'brinco_pino'); c.p('toro', mOuro, [0.58, 0.46, 0.1], 0.1, null, 'brinco_argola'); c.p('esfm', mGema, [0.58, 0.46 - 0.1, 0.1], 0.045, null, 'brinco_pedra');
  /* boca: sorriso de canto + dentes + língua + covinha */
  const my = 0.5, mz = sup(0, my) - 0.02;
  if(ABERTO){ c.p('esfm', mM, [0, my, mz], [0.2, 0.115, 0.04], null, 'boca'); c.p('caixa', mW, [0, my + 0.062, mz + 0.022], [0.26, 0.042, 0.02], null, 'dentes'); c.p('esfm', mL, [0, my - 0.05, mz + 0.012], [0.1, 0.04, 0.03], null, 'lingua'); c.boca = true; }
  else { c.p('esfm', mM, [0.03, my, mz], [0.16, 0.095, 0.04], [0, 0, 0.14], 'boca'); c.p('caixa', mW, [0.03, my + 0.052, mz + 0.022], [0.21, 0.038, 0.02], [0, 0, 0.14], 'dentes'); c.p('esfm', mL, [0.05, my - 0.045, mz + 0.012], [0.08, 0.035, 0.03], null, 'lingua'); c.boca = true; }
  if(!ABERTO) c.p('esfm', mM, [0.2, my + 0.075, mz - 0.015], [0.03, 0.03, 0.02], null, 'covinha');
  c.p('esfm', c.mat('#ffffff', { basico:true }), [0.36, 0.77, sup(0.36, 0.77) + 0.01], [0.04, 0.04, 0.015], null, 'brilho_bochecha');
  c.corpo.rotation.z = -0.07; /* pose encostada, de boa */
  c.acess = 4;
}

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

function _ecosTrovao(c){
  const B = '#c8742c', S = c.t === 's'; c.principal = B;
  const mB = c.mat(B, { rug:0.65 }), mD = c.mat('#8a4f1f', { rug:0.7 }), mV = c.mat('#ecc08a', { rug:0.6 }), mA = c.mat('#8e97a8', { rug:0.35, met:0.5 }), mM = c.mat('#5aa84a', { rug:0.75 }), mO = c.mat('#161616', { rug:0.15, met:0.3 }), mR = c.mat('#ffb347', { rug:0.4, em:'#ff8a00', emI:0.8 });
  const mGo = c.mat('#e0a030', { rug:0.4, met:0.3 }), mWd = c.mat('#a8743c', { rug:0.8 }), mIn = c.mat('#e39a68', { rug:0.6 }), mNo = c.mat('#d9853f', { rug:0.5 }), mCr = c.mat('#fff4e0', { rug:0.4 }), mW = c.mat('#ffffff', { basico:true });
  /* pernas e pés */
  [-1, 1].forEach(function(l){
    c.p('cil', mD, [0.32 * l, 0.28, 0], [0.23, 0.52, 0.23], null, 'perna');
    c.p('esfm', mD, [0.32 * l, 0.1, 0.12], [0.32, 0.14, 0.4], null, 'pe');
    if(!S) [-0.12, 0, 0.12].forEach(function(tx){ c.p('esfm', mB, [0.32 * l + tx, 0.1, 0.47], [0.09, 0.07, 0.08], null, 'dedo'); });
  });
  /* tronco, barriga, rachaduras, armadura */
  c.p('esf', mB, [0, 1.0, 0], [0.7, 0.6, 0.56], null, 'torso');
  c.p('esf', mV, [0, 0.88, 0.24], [0.44, 0.38, 0.36], null, 'barriga');
  c.p('esfm', mA, [-0.74, 1.5, 0], [0.3, 0.17, 0.3], [0, 0, 0.4], 'ombreira');
  if(!S){
    c.p('caixa', mR, [0.42, 1.18, 0.42], [0.035, 0.24, 0.03], [0, 0.3, 0.5], 'rachadura'); c.p('caixa', mR, [-0.4, 1.02, 0.47], [0.035, 0.18, 0.03], [0, -0.3, -0.45], 'rachadura');
    c.p('esfm', mGo, [-0.8, 1.62, 0.14], 0.05, null, 'rebite'); c.p('esfm', mGo, [-0.66, 1.6, 0.16], 0.05, null, 'rebite');
    c.p('esfm', mM, [-0.84, 1.62, -0.08], 0.1, null, 'musgo'); c.p('esfm', mM, [-0.74, 1.66, -0.1], 0.07, null, 'musgo');
    c.p('caixa', mA, [-0.28, 1.2, 0.5], [0.28, 0.16, 0.06], [0, 0.1, 0.3], 'peca_armadura');
    c.p('esfm', mGo, [-0.38, 1.17, 0.54], 0.035, null, 'rebite'); c.p('esfm', mGo, [-0.18, 1.24, 0.54], 0.035, null, 'rebite');
  }
  /* bumbum: duas bandas redondas atrás */
  [-1, 1].forEach(function(l){ c.p('esfm', mB, [0.17 * l, 0.7, -0.45], [0.26, 0.25, 0.26], null, 'bumbum'); });
  if(!S){ c.p('caixa', mD, [0, 0.7, -0.67], [0.025, 0.34, 0.025], null, 'bumbum_divisoria'); c.p('caixa', mR, [0.2, 0.8, -0.68], [0.025, 0.11, 0.025], [0, 0, 0.5], 'rachadura'); }
  /* cabeça, orelhas grandes, musgo, nariz grande */
  c.p('esf', mB, [0, 1.9, 0.02], [0.74, 0.57, 0.57], null, 'cabeca');
  [-1, 1].forEach(function(l){
    c.p('esfm', mB, [0.8 * l, 2.0, -0.02], [0.2, 0.3, 0.11], [0, 0, -l * 0.2], 'orelha');
    if(!S){ c.p('esfm', mIn, [0.82 * l, 1.99, 0.06], [0.11, 0.2, 0.06], [0, 0, -l * 0.2], 'orelha_interna'); c.p('esfm', mD, [0.4 * l, 2.42, -0.05], [0.13, 0.1, 0.13], null, 'pedrinha'); }
  });
  c.p('esfm', mM, [0, 2.48, -0.12], 0.13, null, 'musgo');
  if(!S){ c.p('esfm', mM, [0.14, 2.44, -0.15], 0.1, null, 'musgo'); c.p('esfm', mM, [-0.13, 2.45, -0.14], 0.1, null, 'musgo'); c.p('cone', mM, [0.02, 2.68, -0.12], [0.04, 0.16, 0.04], null, 'broto'); }
  c.p('esfm', mNo, [0, 1.77, 0.6], [0.16, 0.13, 0.14], null, 'nariz');
  if(!S){ c.p('esfm', mW, [0.05, 1.82, 0.72], [0.04, 0.03, 0.02], null, 'brilho_nariz'); c.p('esfm', mD, [0.06, 1.7, 0.71], [0.03, 0.025, 0.02], null, 'narina'); c.p('esfm', mD, [-0.06, 1.7, 0.71], [0.03, 0.025, 0.02], null, 'narina'); }
  /* rosto */
  _ecosOlhos(c, 0.27, 1.95, 0.49, 0.2, '#6b3d12', 0.1);
  [-1, 1].forEach(function(l){
    if(!S) c.p('caixa', mD, [0.27 * l, 2.28, 0.44], [0.2, 0.045, 0.05], null, 'sobrancelha');
    if(!S) _ecosBochecha(c, '#ff9e7a', 0.52 * l, 1.58, 0.31, 0.12, 0.8 * l);
  });
  _ecosBoca(c, 'aberta', 0, 1.49, 0.41, 0.27);
  if(!S) [-1, 1].forEach(function(l){ c.p('caixa', mCr, [0.1 * l, 1.585, 0.505], [0.07, 0.05, 0.02], null, 'dente'); });
  /* óculos escuros erguidos na testa */
  const og = c.g('oculos', [0, 2.28, 0.45], [-0.55, 0, 0]);
  c.em(og, function(){
    c.p('caixa', mGo, [0, 0, 0], [0.12, 0.03, 0.03], null, 'ponte_oculos');
    [-1, 1].forEach(function(l){
      if(!S) c.p('esfm', mGo, [0.24 * l, 0, -0.01], [0.25, 0.17, 0.04], null, 'aro_oculos');
      c.p('esfm', mO, [0.24 * l, 0, 0.02], [0.22, 0.14, 0.04], null, 'lente');
      if(!S) c.p('esfm', mW, [0.24 * l + 0.07, 0.05, 0.055], [0.05, 0.03, 0.01], null, 'brilho_lente');
    });
  });
  /* braços: direito ergue uma tábua da ponte, esquerdo aberto */
  function braco(l, th, nome){
    const g = c.g(nome, [0.74 * l, 1.28, 0], [0, 0, l * th]);
    c.em(g, function(){
      c.p('cil', mB, [0, -0.3, 0], [0.2, 0.56, 0.2], null, 'braco');
      c.p('esfm', mD, [0, -0.66, 0], 0.27, null, 'punho');
      if(!S) [-0.1, 0, 0.1].forEach(function(kx){ c.p('esfm', mB, [kx, -0.8, 0.12], 0.07, null, 'no_dedo'); });
    });
    return g;
  }
  const bd = braco(1, 2.5, 'braco_direito');
  const tb = c.g('tabua_grupo', [0, -0.8, 0], [0, 0, -2.5 + 0.25]); bd.add(tb);
  c.em(tb, function(){
    c.p('caixa', mWd, [0, 0, 0], [0.85, 0.17, 0.2], null, 'tabua');
    if(!S){ c.p('esfm', mO, [0.32, 0, 0.105], 0.035, null, 'prego'); c.p('esfm', mO, [-0.32, 0, 0.105], 0.035, null, 'prego'); }
  });
  braco(-1, 0.55, 'braco_esquerdo');
  c.acess = S ? 4 : 5;
}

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

const _ECOS_BUILD = Object.freeze({ nimbo:_ecosNimbo, solu:_ecosSolu, mordisco:_ecosMordisco, rubi:_ecosRubi, tinta:_ecosTinta, glub:_ecosGlub, trovao:_ecosTrovao, faisca:_ecosFaisca });

function _ecosFinalizar(c){
  const r = c.raiz; r.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(r); c.corpo.position.y -= box.min.y; r.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(r);
  const h = box.max.y - box.min.y, alvo = ECOS_MODELOS_CFG_V375.alturas[c.id], s = alvo / h; r.scale.setScalar(s);
  let tri = 0, mal = 0; r.traverse(function(o){ if(o.isMesh){ mal++; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  r.userData.ecos = { id:c.id, tier:c.t, alturaAlvo:alvo, alturaBruta:h, escala:s, corPrincipal:c.principal, flutuacao:c.flut, olhos:c.olhos, boca:c.boca, acessorios:c.acess, malhas:mal, triangulos:Math.round(tri), baseY:c.corpo.position.y, descartado:false };
  return r;
}

function santuarioArteAtivaV375(busca){ try{ const b = busca !== undefined ? busca : santuarioBuscaV375(); return santuarioRegioesAtivasV375(b) && !/[?&]santuarioArte=off/.test(b); }catch(e){ return false; } }

function santuarioBuscaV375(){ try{ const b = location.search || ''; return /[?&]santuarioRegioes=/.test(b) ? b : (b ? b + '&santuarioRegioes=on' : '?santuarioRegioes=on'); }catch(e){ return '?santuarioRegioes=on'; } }

function santuarioMapaAtivoV375(busca){ try{ return !/[?&]santuarioMapa=off/.test(busca !== undefined ? busca : santuarioBuscaV375()); }catch(e){ return true; } }

function santuarioRegioesAtivasV375(busca){ try{ const b = busca !== undefined ? busca : santuarioBuscaV375(); return santuarioMapaAtivoV375(b) && /[?&]santuarioRegioes=on/.test(b); }catch(e){ return false; } }

const _SC_PARTES = Object.freeze({
  cascolume:[ ['cap', [0, 0.3, 0], [0.9, 0.75, 1.1], 0x8a8f9e], ['cri', [0, 0.98, 0.2], [0.15, 0.35, 0.15], 0xcfd6ff], ['cri', [0.3, 0.93, -0.25], [0.15, 0.3, 0.15], 0xcfd6ff], ['cri', [-0.3, 0.93, -0.25], [0.15, 0.3, 0.15], 0xcfd6ff], ['cx', [0, 0.22, 0], [1.0, 0.18, 1.25], 0x6f8f6b], ['cap', [0, 0.2, 0.8], [0.26, 0.26, 0.3], 0xb8c97a], ['cil', [0.4, 0.1, 0.45], [0.1, 0.2, 0.1], 0x6f8f6b], ['cil', [-0.4, 0.1, 0.45], [0.1, 0.2, 0.1], 0x6f8f6b], ['cil', [0.4, 0.1, -0.45], [0.1, 0.2, 0.1], 0x6f8f6b], ['cil', [-0.4, 0.1, -0.45], [0.1, 0.2, 0.1], 0x6f8f6b] ],
  ventis:[ ['cx', [0, 0, 0], [0.5, 0.42, 0.95], 0xff9a3c], ['cap', [0, 0.2, 0.6], [0.3, 0.3, 0.3], 0xffb860], ['cri', [0.15, 0.75, 0.55], [0.1, 0.25, 0.08], 0xff7a20], ['cri', [-0.15, 0.75, 0.55], [0.1, 0.25, 0.08], 0xff7a20], ['cap', [0, 0.1, -0.8], [0.3, 0.35, 0.5], 0x7fd8ff], ['cx', [0, -0.1, -1.2], [0.15, 0.05, 0.5], 0xdff6ff] ],
  pipo:[ ['cil', [0, 0.45, 0], [0.35, 0.9, 0.35], 0xf3ead2], ['cap', [0, 0.85, 0], [0.9, 0.65, 0.9], 0xff5a5a], ['cap', [0.35, 1.36, 0.3], [0.18, 0.12, 0.18], 0xffffff], ['cap', [-0.3, 1.36, 0.4], [0.18, 0.12, 0.18], 0xffffff], ['cap', [0, 1.45, -0.25], [0.18, 0.12, 0.18], 0xffffff], ['cil', [0.18, 0.1, 0], [0.12, 0.2, 0.12], 0x8a5a34], ['cil', [-0.18, 0.1, 0], [0.12, 0.2, 0.12], 0x8a5a34], ['cx', [0.12, 0.6, 0.34], [0.08, 0.12, 0.04], 0x2d2a3d], ['cx', [-0.12, 0.6, 0.34], [0.08, 0.12, 0.04], 0x2d2a3d] ],
  lumibolha:[ ['cri', [0, 1.0, 0], [0.42, 0.62, 0.42], 0x8ff0ff], ['cap', [0, 0.55, 0], [0.5, 0.42, 0.5], 0xbff6ff], ['cri', [0.75, 1.0, 0], [0.14, 0.2, 0.14], 0xffffff], ['cri', [-0.4, 1.0, 0.65], [0.14, 0.2, 0.14], 0xffe08f], ['cri', [-0.4, 1.0, -0.65], [0.14, 0.2, 0.14], 0xff9fe8] ],
  trombito:[ ['cx', [0, 1.0, 0], [0.95, 1.05, 0.7], 0x8a8f9e], ['cap', [0, 1.55, 0.05], [0.42, 0.4, 0.42], 0x9aa0b0], ['cri', [0, 1.15, 0.38], [0.22, 0.3, 0.12], 0x6fe8ff], ['cx', [0.68, 1.0, 0], [0.3, 0.95, 0.3], 0x7b8191], ['cx', [-0.68, 1.0, 0], [0.3, 0.95, 0.3], 0x7b8191], ['cil', [0.28, 0.35, 0], [0.24, 0.7, 0.24], 0x6f7585], ['cil', [-0.28, 0.35, 0], [0.24, 0.7, 0.24], 0x6f7585], ['cx', [0.15, 1.6, 0.42], [0.1, 0.06, 0.04], 0xffe08f], ['cx', [-0.15, 1.6, 0.42], [0.1, 0.06, 0.04], 0xffe08f], ['cri', [0, 1.4, -0.42], [0.15, 0.28, 0.12], 0x6fe8ff] ],
  camaleonix:[ ['cap', [0, 0.45, 0], [0.5, 0.42, 0.95], 0xb04dff], ['cap', [0, 0.5, 0.75], [0.32, 0.3, 0.34], 0xc977ff], ['cap', [0.22, 0.72, 0.82], [0.1, 0.1, 0.1], 0xffffff], ['cap', [-0.22, 0.72, 0.82], [0.1, 0.1, 0.1], 0xffffff], ['cx', [0, 0.38, -0.95], [0.14, 0.12, 0.7], 0xb04dff], ['cx', [0, 0.38, -1.5], [0.1, 0.1, 0.25], 0xc977ff], ['cil', [0.35, 0.15, 0.4], [0.08, 0.3, 0.08], 0x9a3fe0], ['cil', [-0.35, 0.15, 0.4], [0.08, 0.3, 0.08], 0x9a3fe0], ['cil', [0.35, 0.15, -0.4], [0.08, 0.3, 0.08], 0x9a3fe0], ['cil', [-0.35, 0.15, -0.4], [0.08, 0.3, 0.08], 0x9a3fe0], ['cri', [0, 0.95, 0.1], [0.1, 0.22, 0.1], 0xff9fe8] ],
  dracofolha:[ ['cx', [0, 0.65, 0], [0.42, 0.4, 1.0], 0x4fae4f], ['cap', [0, 0.85, 0.7], [0.3, 0.3, 0.32], 0x6bc96b], ['cri', [0.12, 1.15, 0.7], [0.07, 0.2, 0.07], 0xffe08f], ['cri', [-0.12, 1.15, 0.7], [0.07, 0.2, 0.07], 0xffe08f], ['cx', [0.85, 0.9, 0], [0.85, 0.04, 0.55], 0x8bd04a], ['cx', [-0.85, 0.9, 0], [0.85, 0.04, 0.55], 0x8bd04a], ['cx', [0, 0.55, -1.05], [0.16, 0.14, 0.75], 0x4fae4f], ['cil', [0.18, 0.2, 0.2], [0.1, 0.35, 0.1], 0x3d8f3d], ['cil', [-0.18, 0.2, 0.2], [0.1, 0.35, 0.1], 0x3d8f3d], ['cri', [0, 0.55, -1.7], [0.1, 0.2, 0.1], 0xffe08f] ],
  cristalga:[ ['cap', [0, 0.5, 0], [0.95, 0.62, 0.8], 0xff8a6a], ['cri', [0, 1.1, 0.05], [0.16, 0.4, 0.16], 0x8ff0ff], ['cri', [0.4, 1.0, -0.2], [0.12, 0.3, 0.12], 0xcfe8ff], ['cri', [-0.4, 1.0, -0.2], [0.12, 0.3, 0.12], 0xcfe8ff], ['cx', [0, 0.28, 0], [1.0, 0.14, 0.85], 0xb8574a], ['cap', [0.95, 0.4, 0.6], [0.3, 0.26, 0.4], 0xff6a4a], ['cap', [-0.95, 0.4, 0.6], [0.3, 0.26, 0.4], 0xff6a4a], ['cil', [0.22, 0.78, 0.65], [0.05, 0.3, 0.05], 0xf3ead2], ['cil', [-0.22, 0.78, 0.65], [0.05, 0.3, 0.05], 0xf3ead2], ['cil', [0.8, 0.12, 0.2], [0.07, 0.26, 0.07], 0xb8574a], ['cil', [-0.8, 0.12, 0.2], [0.07, 0.26, 0.07], 0xb8574a], ['cil', [0.8, 0.12, -0.3], [0.07, 0.26, 0.07], 0xb8574a], ['cil', [-0.8, 0.12, -0.3], [0.07, 0.26, 0.07], 0xb8574a] ]
});

return { hubChefeCriarMalhaFlorido, hubChefeCriarMalhaGVentos, hubChefeCriarMalhaGRaizes, criarMalhaMinibossOC, criarModeloGuardiaoCS, criarModeloDragao, criarObscuron, criarModeloLumi, hubCaAurora, _ECOS_BUILD, _ecosCtx, _ecosFinalizar, _SC_PARTES, hubLojaMusguito, criarModeloPlantaCarnivora, construirModeloLobo, construirRigJacare, CORES_JACARE, criarModeloSerpenteCS, montarMalhaCriaturaOC, OC_CRIATURA_PECAS, FabricaYora };
}
