// [M5 Etapa 6] Estado do jogador (carregar/salvar). Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto). `salvarEstado` e `mortePermanenteAtiva` são reatribuídos fora daqui
// (stubs de autotestes, gancho de morte permanente): use os setters ao final deste arquivo.
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { CHAVE_SAVE, TAXA_DIAMANTE_PARA_ESTRELA, PERFIS_GRAFICOS_NOMES, estadoPadrao, estadoCavernaPadrao } from './estado-padrao.js';
const __t0 = marcar('estado-jogador');
//>>> TRECHO ORIGINAL 1
function estadoSubmersaPadraoCS(){
  return {
    id: null, entrada: { x: 0, z: 0 }, dna: null,
    visitas: 0, nivelAmeaca: 0, melhorNivelAlcancado: 0,
    descoberta: false, saidaDescoberta: false,
    desafiosConcluidos: [], recompensasDescobertas: [], criaturasDesbloqueadas: [],
    sementesVisita: [], checkpoint: null // checkpoint: reservado para a CS14
  };
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function obterOuCriarEstadoCaverna(indice){
  if(indice===undefined || indice===null) return estadoCavernaPadrao();
  const chave = String(indice);
  if(!estadoJogador.cavernas) estadoJogador.cavernas = {};
  if(!estadoJogador.cavernas[chave]){
    estadoJogador.cavernas[chave] = estadoCavernaPadrao();
  }
  return estadoJogador.cavernas[chave];
}
function registrarSerMortoPermanentemente(chave){
  if(!chave) return;
  if(!estadoJogador.seresMortosPermanente) estadoJogador.seresMortosPermanente = {};
  estadoJogador.seresMortosPermanente[chave] = true;
}
function serFoiMortoPermanentemente(chave){
  if(!chave) return false;
  return !!(estadoJogador.seresMortosPermanente && estadoJogador.seresMortosPermanente[chave]);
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
// enquanto os módulos incrementais das fases 4.E/4.F/4.G/4.H são scripts
// clássicos. `const estadoJogador` fica no escopo do módulo e não é visível
// aos scripts clássicos; expor a mesma referência em window evita ReferenceError
// sem criar um segundo estado/sistema de save.
window.estadoJogador = estadoJogador;
// [NOVO v284 — CORREÇÃO DE BUG] Flag que desliga todo e qualquer
// salvamento assim que a morte permanente começa (ver
// processarMortePermanente()). Necessária porque a REDE DE SEGURANÇA DE
// PERSISTÊNCIA (v140, logo abaixo) escuta 'beforeunload', e
// reiniciarAposMortePermanente() chama location.reload() — que DISPARA
// 'beforeunload' antes de recarregar a página. Sem esta flag,
// salvarEstado() rodava de novo nesse instante e reescrevia no
// localStorage o estado de ANTES da morte (vida:0 + todo o progresso
// antigo), sobrescrevendo o localStorage.removeItem() já feito em
// processarMortePermanente() — por isso o jogador não voltava com a
// vida em 100%: o save "apagado" era recriado bem no momento do reload.
let mortePermanenteAtiva = false; window.HUB_SAVE_GUARD = (function(){ var meu = false; return { chave: 'zonas_conhecimento_save_v2', travar: function(){ mortePermanenteAtiva = true; meu = true; }, travado: function(){ return mortePermanenteAtiva === true; }, destravar: function(){ if (meu) { mortePermanenteAtiva = false; meu = false; } } }; })();
// [CORREÇÃO] precisa ser declarada aqui em cima porque reiniciarAutoSave()
// é chamado logo abaixo (linha ~8355), antes de a declaração original
// (lá embaixo, perto da própria função) ser executada — function
// declarations são hoisted, mas `let` fica em temporal dead zone até
// sua própria linha rodar, causando ReferenceError na primeira chamada.
let _idIntervaloAutoSave = null;
function salvarEstado(){
  // [CORREÇÃO v284] nenhum salvamento deve acontecer depois que a morte
  // permanente começou — o save já foi apagado de propósito e deve
  // continuar apagado até o reload completar de verdade.
  if(mortePermanenteAtiva) return;
  try{
    localStorage.setItem(CHAVE_SAVE, JSON.stringify(estadoJogador));
  }catch(e){
    console.warn('Falha ao salvar estado.', e);
  }
}
// [NOVO v140] REDE DE SEGURANCA DE PERSISTENCIA
// setInterval(salvarEstado, 15000) fixo — agora reiniciarAutoSave() lê
// estadoJogador.configuracaoGlobal.autoSaveAtivo/autoSaveIntervaloMs
// (função declarada mais abaixo, mas hoisted — já existe estadoJogador
// aqui, ver linha acima) e guarda o id do interval pra poder recriá-lo
// se o jogador mudar a frequência ou desligar no painel de configuração.
try{ if(window.RA_PREFS && typeof window.RA_PREFS.aplicarNoBoot === 'function') window.RA_PREFS.aplicarNoBoot(estadoJogador, salvarEstado, CHAVE_SAVE); }catch(e){ console.warn('[ABERTURA E3] configurações pendentes não aplicadas', e); }
reiniciarAutoSave();
window.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') salvarEstado(); });
window.addEventListener('pagehide', salvarEstado);
window.addEventListener('beforeunload', salvarEstado);
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function reiniciarAutoSave(){
  if(_idIntervaloAutoSave !== null){ clearInterval(_idIntervaloAutoSave); _idIntervaloAutoSave = null; }
  const cfg = estadoJogador.configuracaoGlobal;
  if(!cfg || cfg.autoSaveAtivo !== false){
    const intervalo = (cfg && cfg.autoSaveIntervaloMs) || 15000;
    _idIntervaloAutoSave = setInterval(salvarEstado, intervalo);
  }
}
//<<< FIM DO TRECHO ORIGINAL 3

export function trocarSalvarEstado(fn) { salvarEstado = fn; }
export function definirMortePermanenteAtiva(v) { mortePermanenteAtiva = v; }
export { estadoSubmersaPadraoCS, obterOuCriarEstadoCaverna, registrarSerMortoPermanentemente, serFoiMortoPermanentemente,
         carregarEstado, estadoJogador, mortePermanenteAtiva, salvarEstado, reiniciarAutoSave };
concluir('estado-jogador', __t0);
