// GERADO por tools/gerar_modelos_portal.js — não editar à mão.
// Origem: jogo_original/HUB_ECO_E33_leve.html (sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53)
/* eslint-disable */
export function criarModelos(THREE) {
const BASE_Y_NUVEM_CASTELO = 0;
const grupoNuvemCastelo = { add() {} };
const criarSpriteTexto = () => new THREE.Object3D();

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

const materialPele   = new THREE.MeshStandardMaterial({ color: estadoJogador.avatar.corPele, roughness:0.65 });

const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 10), materialPele);

const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), materialPele);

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

return { hubChefeCriarMalhaFlorido, hubChefeCriarMalhaGVentos, hubChefeCriarMalhaGRaizes, criarMalhaMinibossOC, criarModeloGuardiaoCS, criarModeloDragao, criarObscuron };
}
