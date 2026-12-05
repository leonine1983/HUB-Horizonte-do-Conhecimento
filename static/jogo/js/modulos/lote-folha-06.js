// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-06');
//>>> TRECHO ORIGINAL 1
const CATALOGO_GALERIA = [
  { id:'roupa_padrao',   tipo:'roupa', nome:'Ciano Padrão', valor:'#2fd1c6', preco:0, descricao:'O visual clássico do explorador.', raridade:'comum', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'roupa_vermelha', tipo:'roupa', nome:'Vermelho', valor:'#e0483f', preco:60, descricao:'Roupa vermelha vibrante.', raridade:'raro', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'roupa_azul',     tipo:'roupa', nome:'Azul', valor:'#3f7fe0', preco:60, descricao:'Roupa azul serena.', raridade:'raro', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'roupa_roxa',     tipo:'roupa', nome:'Roxo', valor:'#8a4fe0', preco:60, descricao:'Roupa roxa misteriosa.', raridade:'raro', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'roupa_dourada',  tipo:'roupa', nome:'Dourado', valor:'#e0b53f', preco:150, descricao:'Roupa dourada de dar inveja.', raridade:'epico', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  // NOVO (v274 — item "skins" de Média prioridade da auditoria v246):
  // 3 skins de roupa NÃO compráveis com moeda — só desbloqueadas ao
  // atingir uma conquista/marco específico já existente no jogo (ver
  // CONQUISTAS/segredosDescobertos), mesmo padrão `obtidoPor*` já usado
  // pela Lança Anti-Dragão (`obtidoPorFabricacao`) pra ficar fora da
  // grade da Galeria como "comprável" até serem conquistadas — ver
  // renderizarGaleria() e concederSkinsPorConquista() mais abaixo.
  { id:'roupa_flagelo',   tipo:'roupa', nome:'Traje do Flagelo', valor:'#3a1030', preco:0, descricao:'Vestimenta sombria de quem derrotou o Dragão Ancião e Obscuron. Desbloqueada pela conquista "Flagelo dos Chefes".', raridade:'lendario', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar', obtidoPorConquista:true },
  { id:'roupa_veu',       tipo:'roupa', nome:'Traje do Véu', valor:'#2fbfa8', preco:0, descricao:'Tecido que parece absorver a luz ao redor. Desbloqueado ao reunir os 5 Fragmentos do Conhecimento ("Guardiã do Véu").', raridade:'lendario', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar', obtidoPorConquista:true },
  { id:'roupa_mecanismo', nome:'Traje do Mecanismo', tipo:'roupa', valor:'#8a5cff', preco:0, descricao:'Costurado com fragmentos dos 8 mecanismos antigos espalhados pelo mundo. Desbloqueado ao descobrir todos os Segredos Mecânicos.', raridade:'lendario', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar', obtidoPorConquista:true },
  { id:'pele_padrao',    tipo:'pele', nome:'Padrão', valor:'#e0a978', preco:0, descricao:'Tom de pele padrão.', raridade:'comum', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'pele_clara',     tipo:'pele', nome:'Clara', valor:'#f2d3b0', preco:40, descricao:'Tom de pele claro.', raridade:'comum', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'pele_morena',    tipo:'pele', nome:'Morena', valor:'#a9754a', preco:40, descricao:'Tom de pele morena.', raridade:'comum', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'pele_escura',    tipo:'pele', nome:'Escura', valor:'#6b4226', preco:40, descricao:'Tom de pele escura.', raridade:'comum', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'pele_azulada',   tipo:'pele', nome:'Alienígena', valor:'#7ea0c9', preco:120, descricao:'Tom de pele fora deste mundo.', raridade:'epico', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'acessorio_nenhum', tipo:'acessorio', nome:'Nenhum', valor:'nenhum', preco:0, icone:'🚫', descricao:'Sem acessório.', raridade:'comum', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'acessorio_chapeu', tipo:'acessorio', nome:'Cartola', valor:'chapeu', preco:80, icone:'🎩', descricao:'Uma cartola elegante.', raridade:'raro', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'acessorio_bone',   tipo:'acessorio', nome:'Boné', valor:'bone', preco:70, icone:'🧢', descricao:'Um boné despojado.', raridade:'raro', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'acessorio_coroa',  tipo:'acessorio', nome:'Coroa', valor:'coroa', preco:220, icone:'👑', descricao:'Para quem manda no hub.', raridade:'lendario', categoria:'personalizacao', moeda:'moeda', tipoColocacao:'equipar' },
  { id:'comp_menino',     tipo:'companion', nome:'Menino Explorador', icone:'🧒', preco:1000, corRoupa:'#3f7fe0', corPele:'#e0a978', corCabelo:'#2b1b12', altura:0.75, descricao:'Vagueia pelo hub e visita atrações.', raridade:'raro', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'comp_menina',     tipo:'companion', nome:'Menina Exploradora', icone:'👧', preco:1000, corRoupa:'#e05f9e', corPele:'#e0a978', corCabelo:'#3a1f10', altura:0.75, descricao:'Vagueia pelo hub e visita atrações.', raridade:'raro', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'comp_homem',      tipo:'companion', nome:'Homem Aventureiro', icone:'👨', preco:1400, corRoupa:'#4a5a6b', corPele:'#c98a5c', corCabelo:'#1c1c1c', altura:1, descricao:'Um NPC companheiro autônomo.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'comp_mulher',     tipo:'companion', nome:'Mulher Aventureira', icone:'👩', preco:1400, corRoupa:'#8a4fe0', corPele:'#e0a978', corCabelo:'#4a2a12', altura:1, descricao:'Um NPC companheiro autônomo.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'comp_trans_fem',  tipo:'companion', nome:'Mulher Trans', icone:'👩\u200d🦰', preco:1400, corRoupa:'#e0483f', corPele:'#f2d3b0', corCabelo:'#6b2a12', altura:1, descricao:'Um NPC companheiro autônomo.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'comp_trans_masc', tipo:'companion', nome:'Homem Trans', icone:'👨\u200d🦱', preco:1400, corRoupa:'#2f8f5c', corPele:'#a9754a', corCabelo:'#1c1c1c', altura:1, descricao:'Um NPC companheiro autônomo.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'pet_cavalo',    tipo:'pet', subtipo:'cavalo',    nome:'Cavalo',    icone:'🐴', preco:1800, cor:'#6b4226', descricao:'Galopa pelo hub sem descanso.', raridade:'epico', categoria:'animais', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'pet_coelho',    tipo:'pet', subtipo:'coelho',    nome:'Coelho',    icone:'🐰', preco:600,  cor:'#e8e0d0', descricao:'Pequeno e saltitante.', raridade:'comum', categoria:'animais', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'pet_cachorro',  tipo:'pet', subtipo:'cachorro',  nome:'Cachorro',  icone:'🐶', preco:900,  cor:'#c98a3f', descricao:'Fiel companheiro de quatro patas.', raridade:'raro', categoria:'animais', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'pet_gato',      tipo:'pet', subtipo:'gato',      nome:'Gato',      icone:'🐱', preco:700,  cor:'#787878', descricao:'Independente e curioso.', raridade:'raro', categoria:'animais', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'pet_papagaio',  tipo:'pet', subtipo:'papagaio',  nome:'Papagaio',  icone:'🦜', preco:1100, cor:'#3fa85a', descricao:'Colorido e falante.', raridade:'epico', categoria:'animais', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'maligno_sussurrador', tipo:'maligno', subtipo:'sussurrador', nome:'Sussurrador', icone:'👻', preco:800, descricao:'Um sussurrador de Fake News. Fica camuflado até perceber sua presença.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x2a2a3a, corOlhos:0xff4444, corAura:0x661133, hp:10, velocidade:2.0, danoMoeda:5, danoDiamante:0, termoComputacao:'Fake News / Desinformação', explicacaoBreve:'Informação falsa criada de propósito para enganar e se espalhar rápido antes de ser checada.' },
  { id:'maligno_verme', tipo:'maligno', subtipo:'verme', nome:'Verme de Dados', icone:'🐛', preco:1200, descricao:'Um malware rastejante. Espalha corrupção digital.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x1a4a1a, corOlhos:0x00ff66, corAura:0x003300, hp:8, velocidade:1.5, danoMoeda:0, danoDiamante:1, termoComputacao:'Worm (Verme de Rede)', explicacaoBreve:'Malware que se copia sozinho de computador em computador, sem precisar que alguém clique em nada.' },
  { id:'maligno_sombra', tipo:'maligno', subtipo:'sombra', nome:'Sombra-Isca', icone:'🎣', preco:1500, descricao:'Uma silhueta que imita objetos valiosos para atrair sua atenção.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x1a1a2e, corOlhos:0xffaa00, corAura:0x442200, hp:12, velocidade:2.8, danoMoeda:5, danoDiamante:1, termoComputacao:'Phishing', explicacaoBreve:'Golpe que imita algo confiável (banco, prêmio, loja) para roubar suas senhas ou dados.' },
  { id:'maligno_enxame', tipo:'maligno', subtipo:'enxame', nome:'Enxame Spam-bot', icone:'🪲', preco:2000, descricao:'Um enxame de robôs que sobrecarrega o sistema com informações inúteis.', raridade:'lendario', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x3a3a3a, corOlhos:0xff6600, corAura:0x552200, hp:6, velocidade:3.5, danoMoeda:10, danoDiamante:0, termoComputacao:'Bot / Botnet', explicacaoBreve:'Programas automatizados que agem em massa, disparando mensagens ou acessos ao mesmo tempo.' },
  // ---- Sistema "Sombras Digitais": 3 novos malignos (sessão de expansão) ----
  { id:'maligno_virus', tipo:'maligno', subtipo:'virus', nome:'Vírus de Código', icone:'🧬', preco:1100, descricao:'Um humanoide magro feito de linhas de código quebrado, com rachaduras verdes brilhantes.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x0a1f0a, corOlhos:0x39ff6a, corAura:0x113311, hp:9, velocidade:2.4, danoMoeda:6, danoDiamante:0, termoComputacao:'Vírus (Virus)', explicacaoBreve:'Código malicioso que se anexa a um arquivo e só se espalha quando esse arquivo é executado.' },
  { id:'maligno_trojano', tipo:'maligno', subtipo:'trojano', nome:'Cavalo de Troia', icone:'🎁', preco:1700, descricao:'Parece um NPC amigável carregando presentes — até se aproximar e revelar placas metálicas e espinhos digitais.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x5a4a2a, corOlhos:0xff2200, corAura:0x331100, hp:14, velocidade:1.8, danoMoeda:8, danoDiamante:1, termoComputacao:'Trojan (Cavalo de Troia)', explicacaoBreve:'Programa disfarçado de algo útil ou desejável que, ao ser instalado, esconde uma ameaça.' },
  { id:'maligno_ransomware', tipo:'maligno', subtipo:'ransomware', nome:'Ransomware', icone:'🔒', preco:2400, descricao:'Um humanoide gigante feito de cadeados e correntes criptografadas. Bloqueia temporariamente arma e mochila em vez de roubar.', raridade:'lendario', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x2a2a3a, corOlhos:0xffcc00, corAura:0x443300, hp:22, velocidade:1.1, danoMoeda:0, danoDiamante:0, bloqueiaFerramentas:true, termoComputacao:'Ransomware', explicacaoBreve:'Malware que bloqueia o acesso a arquivos e exige um resgate (pagamento) para liberá-los de volta.' },
  // ---- Etapa 1 (parte B) — Revolução do Combate: 5 novos malignos que
  // causam dano de HP real (danoJogador) via aplicarDanoJogador() em vez de
  // roubar moeda/diamante (ver DECISÕES DE ARQUITETURA no checkpoint v157).
  { id:'maligno_zumbi', tipo:'maligno', subtipo:'zumbi', nome:'Zumbi Digital', icone:'🧟', preco:1800, descricao:'Um dispositivo infectado, controlado à distância por um invasor. Anda cambaleando, sem vontade própria.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x3a4a2a, corOlhos:0x88ff33, corAura:0x223311, hp:16, velocidade:1.6, danoJogador:6, termoComputacao:'Dispositivo Zumbi (Botnet)', explicacaoBreve:'Um aparelho infectado que passa a obedecer ordens remotas de um invasor, sem o dono perceber, formando uma rede de "zumbis" (botnet).' },
  { id:'maligno_robo_defeituoso', tipo:'maligno', subtipo:'robo_defeituoso', nome:'Robô Defeituoso', icone:'🤖', preco:1600, descricao:'Uma máquina que trava, repete movimentos e ataca por erro de programação.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x6a6a6a, corOlhos:0xff3333, corAura:0x332222, hp:14, velocidade:2.2, danoJogador:5, termoComputacao:'Bug de Software', explicacaoBreve:'Um erro (bug) no código faz o programa se comportar de um jeito que ninguém planejou, às vezes causando problemas sérios.' },
  { id:'maligno_cavaleiro_sombrio', tipo:'maligno', subtipo:'cavaleiro_sombrio', nome:'Cavaleiro Sombrio', icone:'🗡️', preco:2600, descricao:'Um vulto blindado que age escondido em cantos obscuros da rede, vendendo dados roubados.', raridade:'lendario', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x1a1a24, corOlhos:0x9933ff, corAura:0x220a44, hp:24, velocidade:2.0, danoJogador:9, termoComputacao:'Cibercrime / Dark Web', explicacaoBreve:'Área escondida da internet, acessível só com ferramentas especiais, usada por criminosos para negociar dados roubados e ataques.' },
  { id:'maligno_aranha_dados', tipo:'maligno', subtipo:'aranha_dados', nome:'Aranha de Dados', icone:'🕷️', preco:1900, descricao:'Tece teias invisíveis pela rede, capturando informações pessoais sem pedir permissão.', raridade:'epico', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x2a1a3a, corOlhos:0xff66ff, corAura:0x330a44, hp:13, velocidade:2.9, danoJogador:5, termoComputacao:'Coleta de Dados sem Consentimento', explicacaoBreve:'Programas que vasculham sites e perfis para juntar dados pessoais das pessoas sem autorização, muitas vezes para vender depois.' },
  { id:'maligno_golem_codigo', tipo:'maligno', subtipo:'golem_codigo', nome:'Golem de Código', icone:'🗿', preco:2800, descricao:'Um colosso feito de blocos de código quebrado, explora falhas de segurança para crescer cada vez mais forte.', raridade:'lendario', categoria:'nfts', moeda:'diamante', tipoColocacao:'mundo', corCorpo:0x4a3a1a, corOlhos:0xffaa33, corAura:0x442a0a, hp:30, velocidade:1.3, danoJogador:10, termoComputacao:'Exploit (Falha Explorada)', explicacaoBreve:'Uma técnica que aproveita uma falha de segurança conhecida em um sistema para invadi-lo ou causar danos.' },
  // Rótulo do botão de ação em toque é "Defender" (Fase 4). NOVO (mecânica
  // real de Defender, pós-Fase 4, a pedido do usuário): o Escudo não ataca
  // mais — equipá-lo faz o botão de ação (toque) e a tecla Z (teclado)
  // engatarem bloqueio DE VERDADE (reduz 80%/90% do dano recebido, ver
  // bloqueandoAtivo/aplicarDanoJogador/iniciarBloqueioToque). Os campos
  // eficazContra/danoBase/danoEficaz abaixo ficaram sem efeito prático
  // (atirar() nunca mais executa o hitscan com o escudo equipado), mas
  // foram mantidos no item por segurança/compatibilidade — não removidos.
  // [ATUALIZADO — Etapa 2/6 "Substituição da Loja pela Coleção", 25-8-26]
  // Descrição alinhada ao visual "Escudo Torre" da Coleção (aço
  // escovado com brasão, 1.2x0.6m). id/actionType/eficazContra/dano
  // 100% intactos — só o texto mudou.
  { id:'arma_escudo', tipo:'arma', subtipo:'escudo', nome:'Escudo de Verificação', icone:'🛡️', preco:80, descricao:'Aço escovado com brasão (1.2x0.6m). Protege contra Fake News. Segure o botão (ou Z) para bloquear de verdade, ou toque rápido para golpear o alvo mais próximo.', raridade:'raro', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', eficazContra:['sussurrador'], danoBase:3, danoEficaz:999, actionType:'bloquear' },
  // NOVO (Fase 4 — mapeamento arma→ação): Espada e Faca, ambas rotuladas
  // "Atacar" (o rótulo padrão do botão de ação). Armas de combate corpo a
  // corpo genéricas, sem bônus específico contra nenhum maligno — reaproveitam
  // 100% a mecânica já existente de atirar()/calcularDanoContraMaligno
  // (dano base, sem eficazContra), mesmo padrão de qualquer arma nova.
  { id:'arma_espada', tipo:'arma', subtipo:'espada', nome:'Espada Longa', icone:'⚔️', preco:35, descricao:'Lâmina com cruz-guarda (1.2m). Uma espada básica de combate corpo a corpo. Sem bônus contra nenhum maligno específico, mas sempre útil.', raridade:'comum', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:2, actionType:'atacar' },
  { id:'arma_faca', tipo:'arma', subtipo:'faca', nome:'Adaga Sombria', icone:'🔪', preco:20, descricao:'Lâmina curta de dupla face (0.3m). Leve e rápida — dano menor que a espada, mas mais barata.', raridade:'comum', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:1, actionType:'atacar' },
  // com soco ou faca, facão"] Facão: mesma família mecânica da Faca/Espada
  // acima (arma corpo a corpo genérica, sem eficazContra específico,
  // mesmo actionType:'atacar' — reaproveita 100% o mesmo pipeline de
  // atirar()/aplicarAcertoArma já usado por toda arma de combate
  // corpo a corpo do jogo, nenhuma lógica nova precisou ser criada pra
  // ele funcionar). Posicionado entre Faca e Espada em preço/dano: lâmina
  // maior que a faca (mais dano), mas ainda uma arma básica/acessível —
  // ver construirModeloItemNaMao mais abaixo para o modelo visual maior
  // na mão (lâmina mais larga e comprida que a da faca/espada genérica).
  // [RECLASSIFICADO — Etapa 2/6 "Substituição da Loja pela Coleção",
  // 25-8-26]: sem equivalente direto na Coleção — movido só de
  // CATEGORIA pra aba 'classicos' (id/actionType/dano 100% intactos).
  { id:'arma_facao', tipo:'arma', subtipo:'facao', nome:'Facão', icone:'🔪', preco:30, descricao:'Uma lâmina grande e pesada. Golpe mais lento, mas o mais forte entre as armas de corte — dano alto e curto alcance.', raridade:'comum', categoria:'classicos', moeda:'moeda', tipoColocacao:'equipar', danoBase:3, actionType:'atacar' },
  // Rótulo do botão de ação em toque é "Atirar" (Fase 4). NOVO (mecânica
  // real de Atirar, pós-Fase 4, a pedido do usuário): em vez do hitscan
  // instantâneo, o Arco agora dispara uma flecha física (ver
  // dispararFlechaArco/atualizarFlechasArco/flechasArcoAtivas) que viaja
  // pelo mundo e pode errar se o alvo se mover a tempo — diferente de
  // qualquer outra arma do jogo, que continua com o hitscan de sempre.
  { id:'arma_arco', tipo:'arma', subtipo:'arco', nome:'Arco Curvo', icone:'🏹', preco:90, descricao:'Madeira recurva com corda (1.5m). Dispara uma flecha física que viaja pelo mundo — pode errar o alvo. Sem bônus contra nenhum maligno específico.', raridade:'raro', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:2, actionType:'atirar' },
  // [RECLASSIFICADO — Etapa 2/6, mesmo motivo do arma_facao acima]:
  // Antivírus/Firewall/Bomba são especiais temáticos do jogo (cada um
  // eficaz contra um maligno específico), sem equivalente na Coleção.
  { id:'arma_antivirus', tipo:'arma', subtipo:'antivirus', nome:'Antivírus', icone:'💉', preco:120, descricao:'Elimina Malwares com um disparo certeiro.', raridade:'epico', categoria:'classicos', moeda:'moeda', tipoColocacao:'equipar', eficazContra:['verme'], danoBase:3, danoEficaz:999, actionType:'atacar' },
  { id:'arma_firewall', tipo:'arma', subtipo:'firewall', nome:'Rede de Firewall', icone:'🔥', preco:1500, descricao:'Cria uma barreira de fogo que neutraliza ataques de Phishing.', raridade:'epico', categoria:'classicos', moeda:'diamante', tipoColocacao:'equipar', eficazContra:['sombra'], danoBase:3, danoEficaz:999, actionType:'atacar' },
  { id:'arma_bomba', tipo:'arma', subtipo:'bomba', nome:'Bomba de Denúncia', icone:'💣', preco:2500, descricao:'Explode em área, destruindo enxames de Spam-bot.', raridade:'lendario', categoria:'classicos', moeda:'diamante', tipoColocacao:'equipar', eficazContra:['enxame'], danoBase:4, danoEficaz:999, area:true, raioArea:5, actionType:'atacar' , arremessavel:true },
  // NOVO (Item 7 — Fabricação de Arma Anti-Dragão, v190): diferente de
  // toda outra arma acima (compradas com moeda/diamante), esta só é
  // obtida fabricando na Fabricação (tecla K, requer o Manual Secreto —
  // ver CATALOGO_RECEITAS/fabricarArmaAntiDragao). `preco:0` nunca chega
  // a ser cobrado porque `obtidoPorFabricacao:true` a mantém FORA da
  // grade da Galeria até o jogador já possuí-la (ver filtro novo em
  // renderizarGaleria) — a partir daí ela aparece normalmente, já
  // "Possuída", reaproveitando 100% o mesmo fluxo de equipar/hotbar de
  // qualquer outra arma (ver itemDesbloqueado/possuiItem/TIPOS_EQUIPAVEIS).
  // dano/durabilidade reais não vêm daqui — são dinâmicos por tier, ver
  // danoArmaAntiDragaoAtual()/durabilidadeMaxArmaAntiDragao().
  { id:'arma_anti_dragao', tipo:'arma', subtipo:'anti_dragao', nome:'Lança Anti-Dragão', icone:'🔱', preco:0, descricao:'Haste longa de ponta larga, no estilo das lanças espartanas (2.2m). Forjada com a receita secreta do Manual perdido. A única arma capaz de ferir os dragões da montanha e afugentá-los.', raridade:'lendario', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', obtidoPorFabricacao:true, actionType:'atacar' },
  // ===================================================================
  // NOVO — Etapa 2/6 "Substituição da Loja pela Coleção" (25-8-26): 7
  // armas da Coleção sem equivalente anterior. Todas funcionais de
  // verdade. A Fase 2.7 passa a dar perfil próprio de alcance/ritmo às
  // armas de combate, sem duplicar o sistema universal de dano.
  // `actionType:'atacar'` continua reaproveitando o mesmo hitscan genérico já usado por
  // Espada/Faca/Antivírus (ver atirar() → branch `const armaItem =
  // CATALOGO_GALERIA.find(...)`), sem `eficazContra` específico (dano
  // base contra qualquer maligno, igual Espada/Faca/Facão). Nenhuma
  // função nova precisou ser criada — mesmo padrão de "arma corpo a
  // corpo genérica" já documentado nos itens antigos. Visual na mão
  // usa o modelo de lâmina genérico (ver construirModeloItemNaMao,
  // branch `else` final) até uma etapa futura de polimento.
  { id:'arma_katana',           tipo:'arma', subtipo:'katana',           nome:'Katana',           icone:'⚔️', preco:160, descricao:'Curva, com hamon brilhante (1.05m). Arma corpo a corpo rápida, sem bônus contra nenhum maligno específico.', raridade:'raro', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:3, actionType:'atacar' },
  { id:'arma_machado_batalha',  tipo:'arma', subtipo:'machado_batalha',  nome:'Machado de Batalha', icone:'🪓', preco:300, descricao:'Duplo gume, estilo viking (0.9m). Golpe pesado, dano alto contra qualquer maligno.', raridade:'epico', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:4, actionType:'atacar' },
  { id:'arma_maca_estrela',     tipo:'arma', subtipo:'maca_estrela',     nome:'Maça Estrela',      icone:'🔨', preco:350, descricao:'Bola com espinhos (0.7m). Golpe pesado e lento, entre as armas de maior dano corpo a corpo.', raridade:'epico', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:4, actionType:'atacar' },
  { id:'arma_besta',            tipo:'arma', subtipo:'besta',            nome:'Besta Pesada',      icone:'🎯', preco:220, descricao:'Corpo de madeira e aço (0.75m). Disparo certeiro à distância, sem bônus contra nenhum maligno específico.', raridade:'raro', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:3, actionType:'atacar' },
  { id:'arma_foice_guerra',     tipo:'arma', subtipo:'foice_guerra',     nome:'Foice de Guerra',   icone:'🌙', preco:320, descricao:'Lâmina lunar em haste longa (1.8m). Alcance maior que a maioria das armas corpo a corpo.', raridade:'epico', categoria:'armas', moeda:'diamante', tipoColocacao:'equipar', danoBase:4, actionType:'atacar' },
  { id:'arma_clava',            tipo:'arma', subtipo:'clava',            nome:'Clava',             icone:'🏏', preco:45, descricao:'Madeira cravejada (0.8m). Arma básica corpo a corpo, alternativa barata à Espada/Adaga.', raridade:'comum', categoria:'armas', moeda:'moeda', tipoColocacao:'equipar', danoBase:2, actionType:'atacar' },
  { id:'arma_tridente',         tipo:'arma', subtipo:'tridente',         nome:'Tridente',          icone:'🔱', preco:900, descricao:'Três pontas, estilo Poseidon (1.9m). Uma das armas corpo a corpo mais poderosas fora das lendárias temáticas.', raridade:'lendario', categoria:'armas', moeda:'diamante', tipoColocacao:'equipar', danoBase:4, actionType:'atacar' },
  // Rótulo do botão de ação em toque passou a ser "Minerar" (Fase 4 —
  // mapeamento ferramenta→ação confirmado com o usuário), mas a mecânica
  // por baixo continua exatamente a mesma (escavarEm + achado de tesouro),
  // ver atualizarVisibilidadeBotoesAcaoToque/acionarMultitool — só o texto
  // exibido mudou, sem nenhuma lógica nova.
  // [ATUALIZADO — Etapa 1/6 "Substituição da Loja pela Coleção", 25-8-26]
  // Descrição/dimensão alinhadas ao visual da Coleção enviada pelo
  // usuário ("Picareta ⛏️ — Dupla ponta para pedra, 0.9m"). id/actionType/
  // tipoColocacao/mecânica de minerar 100% intactos — só o texto mudou.
  { id:'ferr_picareta', tipo:'ferramenta', subtipo:'picareta', nome:'Picareta', icone:'⛏️', preco:40, descricao:'Dupla ponta para pedra (0.9m). Necessária para escavar o terreno. Equipe e aponte com a mira para minerar.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'equipar', actionType:'minerar' },
  // Rótulo do botão de ação em toque passou a ser "Cultivar" (Fase 4 —
  // mesmo espírito da nota acima, mecânica de nivelar terreno inalterada).
  { id:'ferr_enxada', tipo:'ferramenta', subtipo:'enxada', nome:'Enxada', icone:'🌾', preco:40, descricao:'Lâmina larga e curva (1.2m de cabo), boa para capinar. Aplaina e reergue o terreno. Equipe e aponte com a mira para cultivar.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'equipar', actionType:'cultivar' },
  // NOVO (Fase 4 — mapeamento ferramenta→ação): Pá, rotulada "Cavar" nos
  // botões de ação. Reaproveita 100% a mesma mecânica da Picareta
  // (escavarEm + achado de tesouro, ver acionarMultitool) — é uma segunda
  // porta de entrada equipável para a mesma ação, sem lógica nova.
  { id:'ferr_pa', tipo:'ferramenta', subtipo:'pa', nome:'Pá Quadrada', icone:'🪏', preco:45, descricao:'Lâmina reta para construção (1.1m). Cava o terreno em busca de tesouros enterrados. Equipe e aponte com a mira para cavar.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'equipar', actionType:'cavar' },
  // NOVO (Etapa 4/5 do Pomar): machado — necessário para cortar as árvores
  // frutíferas do Pomar do Conhecimento (ver cortarArvorePomar). Sem ele
  // equipado, chegar perto de uma árvore ainda mostra o prompt "Cortar
  // Árvore Frutífera", mas a ação falha com um toast pedindo o machado.
  { id:'ferr_machado', tipo:'ferramenta', subtipo:'machado', nome:'Machado', icone:'🪓', preco:50, descricao:'Corte em cunha (0.85m). Corta as árvores frutíferas do Pomar do Conhecimento e também serve de arma corpo a corpo contra Errantes. Equipe e aproxime-se do alvo.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'equipar', actionType:'cortar' },
  // NOVO (sistema de Errantes, Etapa 2 — Combate): tocha de fogo, item
  // de defesa que AFUGENTA (não mata) Errantes num raio de luz enquanto
  // acesa. Categoria 'ferramentas'/tipoColocacao 'equipar', mesmo padrão
  // do machado — ocupa o slot `ferramentaEquipada`, nunca o de arma.
  // [RECLASSIFICADO — Etapa 1/6 "Substituição da Loja pela Coleção",
  // 25-8-26]: a categoria 'ferramentas' agora espelha a Coleção nova do
  // usuário. Este item não tem equivalente na Coleção mas é funcional
  // (mecânica própria de afugentar Errantes) — movido só de CATEGORIA
  // pra aba 'classicos' (nenhum outro campo mudou: id/actionType/
  // tipoColocacao/mecânica 100% intactos, continua equipável igual antes).
  // a mantém fora da grade da Galeria (só aparece pra quem ainda a possuir de um save antigo,
  // e migrarTochaLegada() converte a posse antiga em tochas fabricáveis). O id 'ferr_tocha'
  // continua sendo o id de ferramentaEquipada da tocha em uso e o actionType 'acender' ainda
  // alimenta CONFIG_ACAO_TOQUE.acender — nenhum outro campo mudou.
  { id:'ferr_tocha', tipo:'ferramenta', subtipo:'tocha', nome:'Tocha de Fogo', icone:'🔥', preco:80, descricao:'[Agora fabricada] Use a Tocha (Fabricação, tecla K).', raridade:'raro', categoria:'classicos', moeda:'moeda', tipoColocacao:'equipar', actionType:'acender', obtidoPorFabricacao:true },
  // NOVO (item "poder ofensivo mágico" de Baixa prioridade da auditoria
  // v246): segunda opção de ATAQUE contra Errantes (o Machado já cobre
  // corpo a corpo). O Cajado ataca à DISTÂNCIA — alcance bem maior que o
  // Machado — mas tem recarga própria entre conjurações, pra não tornar o
  // Machado obsoleto (ver RAIO_CAJADO_ERRANTE/DANO_CAJADO_ERRANTE/
  // COOLDOWN_CAJADO_ERRANTE e conjurarPoderMagico(), seção ERRANTES).
  // Ocupa o slot de FERRAMENTA (mesmo slot do Machado/Tocha), nunca o de
  // arma. Tecla V (livre).
  // [RECLASSIFICADO — Etapa 1/6, mesmo motivo do ferr_tocha acima]
  { id:'ferr_cajado', tipo:'ferramenta', subtipo:'cajado', nome:'Cajado Arcano', icone:'🪄', preco:2200, descricao:'Concentra um poder ofensivo mágico à distância contra Errantes (tecla V). Alcance bem maior que o Machado, mas com recarga entre conjurações.', raridade:'epico', categoria:'classicos', moeda:'diamante', tipoColocacao:'equipar', actionType:'cajado' },
  // NOVO (Fase 4, parte 2 — Marreta/"Demolir", confirmado com o usuário no
  // CHECKPOINT-v210): demole construções/cenários do jogador colocados no
  // mundo (fora do Modo Editar), com reembolso parcial e popup de
  // confirmação — ver acionarMarreta()/reembolsoMarreta() mais abaixo.
  { id:'ferr_marreta', tipo:'ferramenta', subtipo:'marreta', nome:'Marreta', icone:'🔨', preco:55, descricao:'Cabeça maciça de 5kg (0.8m). Demole construções, cenários, companions e pets que você mesmo colocou no mundo, com reembolso parcial. Equipe e aponte com a mira para demolir.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'equipar', actionType:'demolir' },
  // A partir desta sessão, cada item "de mundo" declara suas próprias
  // características físicas como dados: `solido` (bloqueia o avatar,
  // ver verificarColisoes) e `interativo` (pode ser examinado com a tecla
  // E, ver interagirComObjeto). Isso evita ter que codificar regras fixas
  // por `tipo`/`subtipo` espalhadas pelo código sempre que um item novo é
  // adicionado à galeria.
  { id:'constr_casa_simples', tipo:'construcao', subtipo:'casa_simples', nome:'Casa Simples', icone:'🏠', preco:300, descricao:'Uma casinha modesta para o hub.', raridade:'raro', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_casa_luxo',    tipo:'construcao', subtipo:'casa_luxo',    nome:'Casa de Luxo', icone:'🏡', preco:2500, descricao:'Uma mansão à altura de um explorador lendário.', raridade:'lendario', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  // NOVO (v71): Casa de Papelão Interativa — geometria colada pelo
  // usuário, com porta + 3 janelas + luz interna acionáveis pelo
  // personagem (tecla E/toque). Ver criarCasaPapelao()/toggleCasaPapelao().
  { id:'constr_casa_papelao', tipo:'construcao', subtipo:'casa_papelao', nome:'Casa de Papelão', icone:'📦', preco:180, descricao:'Uma casinha de papelão com porta, janelas e luz que você pode abrir e fechar.', raridade:'raro', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  // NOVO (Item 5 — Sistema Bancário): edifício comprável/instalável como
  // qualquer outro da Galeria (mesmo fluxo de construção/mundoColocado).
  // Ver construirModeloMundo() (geometria) e abrirPainelBanco() (o painel
  // de depósito/saque, aberto via interagirComObjeto() com a tecla E).
  { id:'constr_banco', tipo:'construcao', subtipo:'banco', nome:'Banco', icone:'🏦', preco:350, descricao:'Um banco para guardar moedas e diamantes em segurança, com rendimento diário.', raridade:'epico', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'cen_lago',     tipo:'cenario', subtipo:'lago',     nome:'Lago', icone:'🏞️', preco:50, descricao:'Um lago tranquilo para atrair NPCs.', raridade:'comum', categoria:'natureza', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'cen_flores',   tipo:'cenario', subtipo:'flores',   nome:'Canteiro de Flores', icone:'🌸', preco:30, descricao:'Um canteiro colorido e perfumado.', raridade:'comum', categoria:'natureza', moeda:'moeda', tipoColocacao:'mundo', solido:false, interativo:true },
  { id:'cen_piscina',  tipo:'cenario', subtipo:'piscina',  nome:'Piscina', icone:'🏊', preco:90, descricao:'Refrescante em qualquer estação.', raridade:'raro', categoria:'decorativos', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'cen_cercado',  tipo:'cenario', subtipo:'cercado',  nome:'Cercado', icone:'🐾', preco:70, descricao:'Um cercado de madeira para os bichinhos.', raridade:'raro', categoria:'decorativos', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  // [NOVO — Fase 1, sub-etapa 1d.2 (prompt "PROMPT-IMPLANTACAO-HUB", item
  // 1d "Terreno inclinado e física de objetos"), 4-9-26] Objeto placeholder
  // pra dar um alvo concreto à física de "empurrar" (ver `leve:true` —
  // único item do catálogo com essa propriedade até agora, e
  // `empurrarObjetoLeve`/`RAIO_COLISAO_OBJETO_LEVE_PADRAO` em
  // atualizarAvatar). Nenhum modelo 3D de caixote existia no jogo antes
  // desta sub-etapa — geometria simples (BoxGeometry, ver
  // construirModeloItem) documentada aqui como placeholder funcional
  // (regra fixa 10 do projeto), não arte final.
  { id:'cen_caixote', tipo:'cenario', subtipo:'caixote', nome:'Caixote de Madeira', icone:'📦', preco:15, descricao:'Um caixote de madeira robusto — pode ser empurrado ao esbarrar nele.', raridade:'comum', categoria:'decorativos', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false, leve:true },
  { id:'constr_trampolim', tipo:'construcao', subtipo:'trampolim', nome:'Trampolim Impulsor', icone:'🌀', preco:1800, descricao:'Pise sobre ele para ser lançado bem alto — perfeito para alcançar os cristais que flutuam nas alturas!', raridade:'epico', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:false, interativo:false, carregavel:false, impulsor:true },
  // 3 construções pedidas pelo usuário (escola, hospital, prefeitura),
  // mesmo padrão do Banco acima (categoria 'construcoes', tipoColocacao
  // 'mundo', modelo 100% procedural em construirModeloMundo). A Escola tem
  // efeito especial ao ser confirmada no Modo Construção — ver
  // ativarEscolaConstruida(), chamada pelo listener de #bc-confirmar.
  { id:'constr_escola', tipo:'construcao', subtipo:'escola', nome:'Escola', icone:'🏫', preco:600, descricao:'Uma escola para a vila. Ao construir, as crianças passam a ir estudar e o Sr. Rufino se muda para lá — vá conhecê-lo!', raridade:'epico', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_hospital', tipo:'construcao', subtipo:'hospital', nome:'Hospital', icone:'🏥', preco:900, descricao:'Um posto de saúde para cuidar dos moradores da vila.', raridade:'epico', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_prefeitura', tipo:'construcao', subtipo:'prefeitura', nome:'Prefeitura', icone:'🏛️', preco:1200, descricao:'Sede administrativa da vila — símbolo de organização e prestígio.', raridade:'lendario', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  // NOVO: Casa para Doação — mesmo modelo visual da Casa Simples
  // (subtipo:'casa_simples' já cuida do modelo em construirModeloMundo),
  // só que com um id/descrição própria pra deixar claro na Galeria que
  // esta é pensada pra doar a uma família de NPC (ver
  // abrirDialogoDoacaoCasa(), disparado pelo #bc-confirmar pra QUALQUER
  // item cujo subtipo comece com "casa_" — inclusive constr_casa_simples/
  // constr_casa_luxo/constr_casa_papelao já existentes, não só este novo).
  { id:'constr_casa_doacao', tipo:'construcao', subtipo:'casa_simples', nome:'Casa para Família', icone:'🏠', preco:280, descricao:'Uma casinha simples pronta para abrigar sua própria família ou ser doada a uma família de NPC da vila.', raridade:'raro', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  // NOVO — Etapa 4/6 "Substituição da Loja pela Coleção" (25-8-26): 5
  // casas da Coleção 3D. Diferente das etapas 1-3 (fallback genérico),
  // cada uma ganhou geometria própria em construirModeloMundo() —
  // Cozy Cottage/Craftsman Cottage/Family Fence reaproveitam
  // criarModeloCabana() (mesmo gerador paramétrico já usado por
  // casa_simples/casa_luxo/casa_vila, só com dimensões/cores
  // diferentes); L-Villa Pátio combina 2 volumes (ala principal +
  // ala secundária) formando um "L" visual, com pátio entre elas;
  // Japanese Temple é 100% customizado (pagode de 2 níveis), no
  // mesmo estilo procedural já usado em Banco/Escola/Hospital/
  // Prefeitura. Todas com porta funcional e entram no pipeline padrão
  // de entrar/sair de casa (ver ehCasa()). Interior: todas usam o
  // fallback genérico de sala única (dimensaoInteriorCasa() sem
  // entrada própria — mesmo comportamento hoje já usado por
  // casa_simples/casa_vila/oca_indigena), sem mezanino.
  { id:'constr_casa_cozy',      tipo:'construcao', subtipo:'casa_cozy',          nome:'Cozy Cottage',      icone:'🏠', preco:350,  descricao:'Uma cabaninha aconchegante de madeira clara, com varanda e lanterna na entrada.', raridade:'raro', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_casa_craftsman', tipo:'construcao', subtipo:'casa_craftsman',     nome:'Craftsman Cottage', icone:'🏡', preco:950,  descricao:'Casa de estilo artesão, tons esverdeados e telhado escuro, com varanda ampla e 2 janelas.', raridade:'epico', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_casa_family_fence', tipo:'construcao', subtipo:'casa_family_fence', nome:'Family Fence',    icone:'🏘️', preco:420,  descricao:'Casinha familiar cercada por uma cerca de madeira baixa ao redor do terreno.', raridade:'raro', categoria:'construcoes', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_casa_l_villa',   tipo:'construcao', subtipo:'casa_l_villa',       nome:'L-Villa Pátio',     icone:'🏰', preco:1600, descricao:'Vila em formato de L, com 2 alas conectadas e um pátio interno entre elas.', raridade:'epico', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  { id:'constr_casa_templo',    tipo:'construcao', subtipo:'casa_templo',        nome:'Japanese Temple',   icone:'⛩️', preco:2200, descricao:'Templo de 2 níveis em estilo pagode, colunas vermelhas e telhados curvos sobrepostos.', raridade:'lendario', categoria:'construcoes', moeda:'diamante', tipoColocacao:'mundo', solido:true, interativo:true },
  // NOVO (v69): Portal de Viagem — pedido do usuário: comprar um portal na
  // Galeria, levá-lo até um lugar do mundo, colocá-lo (Modo Construção) e
  // dar um nome a ele. Não é sólido nem "interativo" no sentido genérico de
  // interagirComObjeto — tem seu próprio sistema (portaisInteragiveis), ver
  // criarPortalJogador/abrirSeletorDestinoPortal. `tipoColocacao:'mundo'`
  // reaproveita 100% o fluxo padrão de compra > Modo Construção já usado
  // por casas/cenários (ver comprarItem/bc-confirmar).
  { id:'portal_viagem', tipo:'portal_viagem', nome:'Portal de Viagem', icone:'🌀', preco:400, descricao:'Coloque em qualquer lugar do mundo e dê um nome a ele. Ao atravessar o Portal do Topo da Montanha, você poderá escolher viajar direto até aqui.', raridade:'epico', categoria:'portais', moeda:'moeda', tipoColocacao:'mundo', solido:false, interativo:false },
  // NOVO (Etapa 2 — Sistema de Semente): diferente de todo o resto da
  // Galeria (comprado uma vez, colocado quantas vezes quiser), a Semente é
  // CONSUMÍVEL e empilhável — cada compra soma 1 unidade ao inventário
  // (ver comprarSemente) e cada plantio gasta 1 (ver iniciarModoPlantio).
  // `tipoColocacao:'plantar'` é um valor NOVO, tratado à parte em
  // abrirPreview/os dois botões de preview e em construirModeloMundo/
  // bc-confirmar do Modo Construção — nunca cai nos ramos 'equipar' nem
  // 'mundo' já existentes. 3 tiers com preço e valor de fruta crescentes
  // (decisão do usuário, ver CHECKPOINT-v130.md seção 2).
  { id:'semente_comum',    tipo:'semente', subtipo:'comum',    nome:'Semente Comum',    icone:'🌱', preco:15,  descricao:'Plante em qualquer lugar vazio do mundo. Ao crescer, dá Fruta comum ao ser cortada.', raridade:'comum', categoria:'plantio', moeda:'moeda', tipoColocacao:'plantar' },
  { id:'semente_rara',     tipo:'semente', subtipo:'rara',     nome:'Semente Rara',     icone:'🌿', preco:50,  descricao:'Plante em qualquer lugar vazio do mundo. Ao crescer, dá Fruta Rara — mais valiosa — ao ser cortada.', raridade:'raro', categoria:'plantio', moeda:'moeda', tipoColocacao:'plantar' },
  { id:'semente_lendaria', tipo:'semente', subtipo:'lendaria', nome:'Semente Lendária', icone:'🌳', preco:130, descricao:'Plante em qualquer lugar vazio do mundo. Ao crescer, dá Fruta Lendária — a mais valiosa — ao ser cortada.', raridade:'lendario', categoria:'plantio', moeda:'moeda', tipoColocacao:'plantar' },
  // NOVO (Sistema de Nuvens/Queda): Asas de Reserva — consumível
  // empilhável como a Semente (tipoColocacao:'consumivel', mesmo fluxo de
  // comprarSemente/comprarItem consumível, ver botões btn-preview-comprar/
  // btn-preview-adicionar), só que o efeito é 'planar' (ver
  // ITENS_CONSUMIVEIS/consumirItemInventario) em vez de 'plantar'. Item
  // 'ferramenta' pro preview 3D usar o sprite de ícone simples (ver
  // construirPreviewObjeto) em vez do modelo genérico de mundo.
  // [RECLASSIFICADO — Etapa 1/6, mesmo motivo do ferr_tocha acima]
  { id:'asas_reserva', tipo:'ferramenta', nome:'Asas de Reserva', icone:'🪽', preco:60, descricao:'Funcionam sobre a camada de nuvens (ex.: após ser capturado por um dragão) e durante qualquer queda — ative para planar com segurança até o chão. Sem elas, uma queda de grande altura é perigosa.', raridade:'raro', categoria:'classicos', moeda:'moeda', tipoColocacao:'consumivel' },
  // prevista no roadmap; vida/fogo/gelo/planar já tinham itens próprios.
  { id:'powerup_invencibilidade', tipo:'powerup', nome:'Estrela da Invencibilidade', icone:'⭐', preco:120, descricao:'Imunidade a dano por 12 segundos.', raridade:'epico', categoria:'powerups', moeda:'moeda', tipoColocacao:'consumivel' },
  { id:'powerup_velocidade', tipo:'powerup', nome:'Raio de Velocidade', icone:'⚡', preco:70, descricao:'Aumenta a velocidade por 15 segundos.', raridade:'raro', categoria:'powerups', moeda:'moeda', tipoColocacao:'consumivel' },
  { id:'powerup_atravessar', tipo:'powerup', nome:'Fase Fantasma', icone:'👻', preco:100, descricao:'Permite atravessar estruturas sólidas por 8 segundos.', raridade:'epico', categoria:'powerups', moeda:'moeda', tipoColocacao:'consumivel' },
  { id:'powerup_peso', tipo:'powerup', nome:'Peso de Pedra', icone:'🪨', preco:45, descricao:'Mais estabilidade e salto menor por 12 segundos.', raridade:'incomum', categoria:'powerups', moeda:'moeda', tipoColocacao:'consumivel' },
  { id:'powerup_super_salto', tipo:'powerup', nome:'Super Salto', icone:'🚀', preco:65, descricao:'Aumenta o impulso dos saltos por 12 segundos.', raridade:'raro', categoria:'powerups', moeda:'moeda', tipoColocacao:'consumivel' },
  { id:'powerup_respiracao', tipo:'powerup', nome:'Fôlego Aquático', icone:'🌊', preco:75, descricao:'Oxigênio não diminui debaixo d’água por 30 segundos.', raridade:'raro', categoria:'powerups', moeda:'moeda', tipoColocacao:'consumivel' },
  // ===================================================================
  // NOVO — Etapa 1/6 "Substituição da Loja pela Coleção" (25-8-26):
  // 10 ferramentas decorativas da Coleção enviada pelo usuário, sem
  // equivalente funcional anterior. `tipo:'ferramenta_decorativa'` é um
  // tipo NOVO, propositalmente distinto de 'ferramenta' (equipável) —
  // cai automaticamente no "Fallback genérico" já existente em
  // construirModeloMundo() (sprite com ícone+nome, nenhuma função nova
  // precisou ser criada), reaproveitando 100% o fluxo padrão de compra
  // > Modo Construção de qualquer outro item `tipoColocacao:'mundo'`
  // (mesmo pipeline de cenário/construção). `dimsColecao` é só
  // informativo (mostrado na descrição), não lido por nenhuma lógica.
  // Preços/raridade estimados por complexidade aparente do objeto,
  // dentro da faixa já usada por itens 'comum' de ferramentas (30-90).
  { id:'ferr_martelo',   tipo:'ferramenta_decorativa', subtipo:'martelo',   nome:'Martelo',        icone:'🔨', preco:30, descricao:'Martelo de carpinteiro (0.35m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_foice',     tipo:'ferramenta_decorativa', subtipo:'foice',     nome:'Foice',          icone:'🌾', preco:35, descricao:'Lâmina curva de ceifa (0.9m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_ancinho',   tipo:'ferramenta_decorativa', subtipo:'ancinho',   nome:'Ancinho',        icone:'🍂', preco:35, descricao:'12 dentes para folhas (1.4m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_regador',   tipo:'ferramenta_decorativa', subtipo:'regador',   nome:'Regador',        icone:'🚿', preco:25, descricao:'Bico longo, verde pastel (0.4m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_serrote',   tipo:'ferramenta_decorativa', subtipo:'serrote',   nome:'Serrote',        icone:'🪚', preco:35, descricao:'Serra manual de 24 dentes (0.6m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_alicate',   tipo:'ferramenta_decorativa', subtipo:'alicate',   nome:'Alicate',        icone:'🔧', preco:25, descricao:'Mordente universal (0.22m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_chave_inglesa', tipo:'ferramenta_decorativa', subtipo:'chave_inglesa', nome:'Chave Inglesa', icone:'🔧', preco:30, descricao:'Boca ajustável de 12 polegadas (0.3m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_trena',     tipo:'ferramenta_decorativa', subtipo:'trena',     nome:'Trena',          icone:'📏', preco:20, descricao:'Fita de 5m, caixa amarela (0.07m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_furadeira', tipo:'ferramenta_decorativa', subtipo:'furadeira', nome:'Furadeira',      icone:'🛠️', preco:40, descricao:'Corpo pistola, cinza (0.25m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  { id:'ferr_nivel',     tipo:'ferramenta_decorativa', subtipo:'nivel',     nome:'Nível',          icone:'📐', preco:30, descricao:'Alumínio com bolha (0.6m). Item decorativo — coloque no seu terreno do hub.', raridade:'comum', categoria:'ferramentas', moeda:'moeda', tipoColocacao:'mundo', solido:true, interativo:false },
  // NOVO — Etapa 3/6 "Substituição da Loja pela Coleção" (25-8-26):
  // categoria "explosivos" (nova), 10 itens da Coleção 3D.
  // (comentário original preservado no histórico do checkpoint): o
  // usuário testou e pediu explosão de verdade. Agora `interativo:true`
  // — colocado no mundo, aproxime-se e pressione E/toque pra abrir o
  // modal de ativação (ver interagirComObjeto() e
  // abrirModalAtivarExplosivo()). `danoExplosao`/`raioExplosao`/
  // `fusivelSegundos` novos, consultados por detonarExplosivoDecorativo()
  // — dano de área real, atinge NPCs/estruturas E o próprio jogador se
  // ele ficar perto (pedido explícito do usuário). Valores variam por
  // "porte" do item (pequeno/médio/grande), não há precedente de balanço
  // fino por item individual ainda — ajustável depois com uso real.
  { id:'expl_barril_vermelho', tipo:'explosivo_decorativo', subtipo:'barril_vermelho', nome:'Barril Vermelho',  icone:'🛢️', preco:35, descricao:'Barril de metal pintado de vermelho (0.9m). Aproxime-se e interaja para armar.', raridade:'comum', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:8, raioExplosao:4, fusivelSegundos:3 },
  { id:'expl_dinamite',        tipo:'explosivo_decorativo', subtipo:'dinamite',        nome:'Dinamite',         icone:'🧨', preco:30, descricao:'Feixe de 3 bastões com pavio (0.3m). Aproxime-se e interaja para armar.', raridade:'comum', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:7, raioExplosao:3.5, fusivelSegundos:3 },
  { id:'expl_granada_ananas',  tipo:'explosivo_decorativo', subtipo:'granada_ananas',  nome:'Granada Ananás',   icone:'💣', preco:40, descricao:'Corpo serrilhado, pino de segurança (0.12m). Aproxime-se e interaja para armar.', raridade:'raro', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:9, raioExplosao:4, fusivelSegundos:2 },
  { id:'expl_caixa_tnt',       tipo:'explosivo_decorativo', subtipo:'caixa_tnt',       nome:'Caixa TNT',        icone:'📦', preco:45, descricao:'Caixote de madeira com símbolo TNT (0.8m). Aproxime-se e interaja para armar.', raridade:'raro', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:12, raioExplosao:5, fusivelSegundos:4 },
  { id:'expl_mina_terrestre',  tipo:'explosivo_decorativo', subtipo:'mina_terrestre',  nome:'Mina Terrestre',   icone:'⭕', preco:35, descricao:'Disco baixo, quase enterrado (0.4m). Aproxime-se e interaja para armar.', raridade:'comum', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:10, raioExplosao:3, fusivelSegundos:1 },
  { id:'expl_c4',              tipo:'explosivo_decorativo', subtipo:'c4',              nome:'C4',               icone:'⬜', preco:60, descricao:'Bloco plástico cinza com detonador (0.25m). Aproxime-se e interaja para armar.', raridade:'epico', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:16, raioExplosao:5.5, fusivelSegundos:2 },
  { id:'expl_bomba_relogio',   tipo:'explosivo_decorativo', subtipo:'bomba_relogio',   nome:'Bomba-Relógio',   icone:'⏰', preco:55, descricao:'Esfera preta com mostrador analógico (0.35m). Aproxime-se e interaja para armar.', raridade:'epico', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:14, raioExplosao:5, fusivelSegundos:6 },
  { id:'expl_foguete_rpg',     tipo:'explosivo_decorativo', subtipo:'foguete_rpg',     nome:'Foguete RPG',     icone:'🚀', preco:70, descricao:'Ogiva com aletas traseiras (1.1m). Aproxime-se e interaja para armar.', raridade:'epico', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:18, raioExplosao:6, fusivelSegundos:2 },
  { id:'expl_barril_quimico',  tipo:'explosivo_decorativo', subtipo:'barril_quimico',  nome:'Barril Químico',  icone:'☣️', preco:40, descricao:'Barril amarelo com símbolo de risco (0.9m). Aproxime-se e interaja para armar.', raridade:'comum', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:9, raioExplosao:4.5, fusivelSegundos:3 },
  { id:'expl_molotov',         tipo:'explosivo_decorativo', subtipo:'molotov',         nome:'Molotov',         icone:'🍾', preco:25, descricao:'Garrafa de vidro com pavio de pano (0.25m). Aproxime-se e interaja para armar.', raridade:'comum', categoria:'explosivos', moeda:'moeda', tipoColocacao:'consumivel', solido:true, interativo:true, danoExplosao:6, raioExplosao:3, fusivelSegundos:1 },
];
const CAMPO_ESTADO_POR_TIPO = { roupa:'corRoupa', pele:'corPele', acessorio:'acessorio' };
const CATEGORIAS_EQUIP = new Set(['roupa','pele','acessorio']);
const TIPOS_EQUIPAVEIS = new Set(['roupa','pele','acessorio','arma','ferramenta']);
const CATEGORIAS_GALERIA = [
  { id:'todos',          titulo:'🖼️ Todos' },
  { id:'personalizacao', titulo:'👕 Personalização' },
  { id:'nfts',           titulo:'✨ NPCs' },
  { id:'animais',        titulo:'🐾 Animais' },
  { id:'armas',          titulo:'⚔️ Armas' },
  { id:'ferramentas',    titulo:'⛏️ Ferramentas' },
  // NOVO — Etapa 3/6 "Substituição da Loja pela Coleção" (25-8-26):
  // categoria dedicada aos 10 explosivos decorativos da Coleção (ver
  // CATALOGO_GALERIA acima).
  { id:'explosivos',     titulo:'💣 Explosivos' },
  { id:'construcoes',    titulo:'🏠 Construções' },
  { id:'portais',        titulo:'🌀 Portais' },
  { id:'natureza',       titulo:'🌳 Natureza' },
  { id:'plantio',        titulo:'🌱 Sementes' },
  { id:'decorativos',    titulo:'🎨 Decorativos' },
  { id:'nfts_malignos',  titulo:'👾 NPCs Malignos' },
  // NOVO — Etapa 1/6 "Substituição da Loja pela Coleção" (25-8-26): aba
  // dedicada para itens funcionais antigos que não têm equivalente na
  // Coleção nova, mas continuam existindo no jogo (pedido do usuário:
  // "podem ser adicionados numa aba específica"). Primeiros ocupantes:
  // Tocha de Fogo, Cajado Arcano, Asas de Reserva (ver reclassificação
  // acima em CATALOGO_GALERIA).
  { id:'classicos',      titulo:'🗂️ Clássicos' },
];
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const CATEGORIAS_ACESSORIOS_PREMIUM = ['chapeus','oculos','mascaras','brincos','colares','mochilas','asas'];
const PREMIUM_ACESSORIOS_EDITOR_AVATAR = [
  { id:'premium_chapeu_feiticeiro',   categoria:'chapeus',  nome:'Chapéu de Feiticeiro', icone:'🧙', preco:60,  raridade:'raro'    },
  { id:'premium_chapeu_pirata',       categoria:'chapeus',  nome:'Tricórnio Pirata',     icone:'🏴‍☠️', preco:70,  raridade:'raro'    },
  { id:'premium_chapeu_coroaflores',  categoria:'chapeus',  nome:'Coroa de Flores',      icone:'🌸', preco:90,  raridade:'epico'   },
  { id:'premium_oculos_sol_dourado',  categoria:'oculos',   nome:'Óculos de Sol Dourado',icone:'🕶️', preco:50,  raridade:'raro'    },
  { id:'premium_oculos_aviador',      categoria:'oculos',   nome:'Óculos Aviador',       icone:'😎', preco:55,  raridade:'raro'    },
  { id:'premium_mascara_raposa',      categoria:'mascaras', nome:'Máscara de Raposa',    icone:'🦊', preco:80,  raridade:'epico'   },
  { id:'premium_mascara_veneziana',   categoria:'mascaras', nome:'Máscara Veneziana',    icone:'🎭', preco:100, raridade:'epico'   },
  { id:'premium_brinco_argola',       categoria:'brincos',  nome:'Brincos de Argola',    icone:'💍', preco:40,  raridade:'comum'   },
  { id:'premium_brinco_estrela',      categoria:'brincos',  nome:'Brincos de Estrela',   icone:'⭐', preco:45,  raridade:'raro'    },
  { id:'premium_colar_perolas',       categoria:'colares',  nome:'Colar de Pérolas',     icone:'📿', preco:65,  raridade:'raro'    },
  { id:'premium_colar_runas',         categoria:'colares',  nome:'Colar de Runas',       icone:'🔮', preco:95,  raridade:'epico'   },
  { id:'premium_mochila_estelar',     categoria:'mochilas', nome:'Mochila Estelar',      icone:'🎒', preco:110, raridade:'epico'   },
  { id:'premium_mochila_explorador',  categoria:'mochilas', nome:'Mochila de Explorador',icone:'🧭', preco:85,  raridade:'raro'    },
  { id:'premium_asa_borboleta',       categoria:'asas',     nome:'Asas de Borboleta',    icone:'🦋', preco:120, raridade:'epico'   },
  { id:'premium_asa_fada',            categoria:'asas',     nome:'Asas de Fada',         icone:'🧚', preco:130, raridade:'epico'   },
  { id:'premium_asa_dragao',          categoria:'asas',     nome:'Asas de Dragão',       icone:'🐲', preco:200, raridade:'lendario'}
];
// Ponto de ancoragem POR CATEGORIA (não por item — todo item de uma
// categoria nasce no mesmo ponto do corpo, só a geometria interna muda).
// Offsets escolhidos pra não colidir entre categorias diferentes quando
// várias estão equipadas ao mesmo tempo (chapéu no topo, óculos/máscara
// um pouco à frente do rosto em alturas levemente diferentes, brincos nas
// laterais da cabeça, colar no pescoço, mochila/asas nas costas).
const ANCORA_ACESSORIO_PREMIUM = {
  chapeus:  { x:0,     y:1.7,  z:0     },
  oculos:   { x:0,     y:1.63, z:0.17  },
  mascaras: { x:0,     y:1.58, z:0.18  },
  brincos:  { x:0,     y:1.6,  z:0     },
  colares:  { x:0,     y:1.48, z:0     },
  mochilas: { x:0,     y:1.25, z:-0.24 },
  asas:     { x:0,     y:1.35, z:-0.22 }
};
// Constrói o grupo 3D de UM item premium equipado, já posicionado no
// ponto de ancoragem da sua categoria. Reaproveita o mesmo estilo de
// `construirGrupoAcessorio` acima (primitivas simples do Three.js,
// `MeshStandardMaterial`, sem geometria externa) — consistente com a
// convenção do projeto de não introduzir modelos/assets carregados.
function construirAcessorioPremium(idItem){
  const item = PREMIUM_ACESSORIOS_EDITOR_AVATAR.find(i=> i.id === idItem);
  if(!item) return null;
  const ancora = ANCORA_ACESSORIO_PREMIUM[item.categoria];
  const g = new THREE.Group();
  g.position.set(ancora.x, ancora.y, ancora.z);
  if(idItem === 'premium_chapeu_feiticeiro'){
    const matChapeu = new THREE.MeshStandardMaterial({color:0x4a2c8a, roughness:0.55});
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.025,16), matChapeu);
    aba.position.y = 0.24; g.add(aba);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16,0.55,12), matChapeu);
    cone.position.y = 0.55; cone.rotation.z = 0.12; g.add(cone);
    const estrela = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshStandardMaterial({color:0xf4c542, emissive:0xf4c542, emissiveIntensity:0.4}));
    estrela.position.set(0.06,0.78,0); g.add(estrela);
  }else if(idItem === 'premium_chapeu_pirata'){
    const matChapeu = new THREE.MeshStandardMaterial({color:0x1c1c1c, roughness:0.5});
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.26,16,10,0,Math.PI*2,0,Math.PI*0.55), matChapeu);
    corpo.position.y = 0.25; corpo.scale.set(1,0.6,1.4); g.add(corpo);
    const caveira = new THREE.Mesh(new THREE.SphereGeometry(0.035,8,8), new THREE.MeshStandardMaterial({color:0xffffff}));
    caveira.position.set(0,0.3,0.22); g.add(caveira);
  }else if(idItem === 'premium_chapeu_coroaflores'){
    const matFolha = new THREE.MeshStandardMaterial({color:0x4a9c4a, roughness:0.7});
    const base = new THREE.Mesh(new THREE.TorusGeometry(0.19,0.02,8,16), matFolha);
    base.position.y = 0.34; base.rotation.x = Math.PI/2; g.add(base);
    const coresFlor = [0xf28fb0,0xf4c542,0xffffff,0xd06fe0];
    for(let i=0;i<8;i++){
      const ang = (i/8)*Math.PI*2;
      const flor = new THREE.Mesh(new THREE.SphereGeometry(0.025,6,6), new THREE.MeshStandardMaterial({color:coresFlor[i%coresFlor.length]}));
      flor.position.set(Math.cos(ang)*0.19, 0.34, Math.sin(ang)*0.19); g.add(flor);
    }
  }else if(idItem === 'premium_oculos_sol_dourado' || idItem === 'premium_oculos_aviador'){
    const dourado = idItem === 'premium_oculos_sol_dourado';
    const matAro = new THREE.MeshStandardMaterial({color: dourado?0xf4c542:0x2a2a2a, roughness:0.3, metalness: dourado?0.7:0.4});
    const matLente = new THREE.MeshStandardMaterial({color:0x1c2430, roughness:0.15, metalness:0.2, transparent:true, opacity:0.85});
    [-0.1,0.1].forEach(x=>{
      const lente = new THREE.Mesh(new THREE.CircleGeometry(0.065,16), matLente);
      lente.position.set(x,0,0); g.add(lente);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.065,0.008,8,16), matAro);
      aro.position.set(x,0,0); g.add(aro);
    });
    const ponte = new THREE.Mesh(new THREE.BoxGeometry(0.05,0.012,0.012), matAro);
    g.add(ponte);
  }else if(idItem === 'premium_mascara_raposa'){
    const matMascara = new THREE.MeshStandardMaterial({color:0xe07a3f, roughness:0.6});
    const rosto = new THREE.Mesh(new THREE.ConeGeometry(0.14,0.16,4), matMascara);
    rosto.rotation.x = Math.PI/2; rosto.rotation.z = Math.PI/4; g.add(rosto);
    [-0.08,0.08].forEach(x=>{
      const orelha = new THREE.Mesh(new THREE.ConeGeometry(0.035,0.09,6), matMascara);
      orelha.position.set(x,0.13,-0.02); g.add(orelha);
    });
  }else if(idItem === 'premium_mascara_veneziana'){
    const matMascara = new THREE.MeshStandardMaterial({color:0xd4af37, roughness:0.25, metalness:0.6});
    const rosto = new THREE.Mesh(new THREE.SphereGeometry(0.13,16,10,0,Math.PI*2,0,Math.PI*0.6), matMascara);
    rosto.rotation.x = Math.PI; g.add(rosto);
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.18,6), matMascara);
    haste.position.set(0.16,-0.05,0); haste.rotation.z = Math.PI/2.3; g.add(haste);
  }else if(idItem === 'premium_brinco_argola' || idItem === 'premium_brinco_estrela'){
    const argola = idItem === 'premium_brinco_argola';
    const mat = new THREE.MeshStandardMaterial({color:0xf4c542, roughness:0.25, metalness:0.7});
    [-0.255,0.255].forEach(x=>{
      const peca = argola
        ? new THREE.Mesh(new THREE.TorusGeometry(0.035,0.007,8,16), mat)
        : new THREE.Mesh(new THREE.OctahedronGeometry(0.03), mat);
      peca.position.set(x,-0.06,0);
      g.add(peca);
    });
  }else if(idItem === 'premium_colar_perolas'){
    const matPerola = new THREE.MeshStandardMaterial({color:0xf5f0e6, roughness:0.35});
    for(let i=0;i<10;i++){
      const ang = Math.PI + (i/9)*Math.PI;
      const perola = new THREE.Mesh(new THREE.SphereGeometry(0.02,8,8), matPerola);
      perola.position.set(Math.cos(ang)*0.14, -0.02 + Math.sin(ang)*0.05, Math.abs(Math.sin(ang))*0.1 + 0.05);
      g.add(perola);
    }
  }else if(idItem === 'premium_colar_runas'){
    const matCorrente = new THREE.MeshStandardMaterial({color:0x8a8a8a, roughness:0.4, metalness:0.6});
    const corrente = new THREE.Mesh(new THREE.TorusGeometry(0.13,0.006,8,16,Math.PI), matCorrente);
    corrente.position.y = 0.02; corrente.rotation.z = Math.PI; g.add(corrente);
    const runa = new THREE.Mesh(new THREE.OctahedronGeometry(0.04), new THREE.MeshStandardMaterial({color:0x5c2ea8, emissive:0x5c2ea8, emissiveIntensity:0.5}));
    runa.position.set(0,-0.14,0.05); g.add(runa);
  }else if(idItem === 'premium_mochila_estelar' || idItem === 'premium_mochila_explorador'){
    const estelar = idItem === 'premium_mochila_estelar';
    const mat = new THREE.MeshStandardMaterial({color: estelar?0x2c3e6b:0x6b4a2c, roughness:0.6});
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.26,0.32,0.14), mat);
    g.add(corpo);
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.12,0.05), mat);
    bolso.position.set(0,-0.08,-0.09); g.add(bolso);
    if(estelar){
      const brilho = new THREE.Mesh(new THREE.OctahedronGeometry(0.025), new THREE.MeshStandardMaterial({color:0xf4e542, emissive:0xf4e542, emissiveIntensity:0.6}));
      brilho.position.set(0,0.08,-0.09); g.add(brilho);
    }
  }else if(idItem === 'premium_asa_borboleta' || idItem === 'premium_asa_fada' || idItem === 'premium_asa_dragao'){
    const cores = { premium_asa_borboleta:0x4fc3f7, premium_asa_fada:0xf28fd0, premium_asa_dragao:0x8a2c2c };
    const mat = new THREE.MeshStandardMaterial({color:cores[idItem], roughness:0.4, transparent:true, opacity: idItem==='premium_asa_dragao'?1:0.75, side:THREE.DoubleSide});
    const forma = idItem === 'premium_asa_dragao' ? new THREE.ConeGeometry(0.22,0.4,4,1,true) : new THREE.CircleGeometry(0.22,16,0,Math.PI);
    [-1,1].forEach(lado=>{
      const asa = new THREE.Mesh(forma, mat);
      asa.position.set(lado*0.05,0.08,0);
      asa.rotation.y = lado>0 ? -0.5 : Math.PI+0.5;
      asa.rotation.z = lado>0 ? -0.2 : 0.2;
      g.add(asa);
    });
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const LJX_PODER_GRUPOS = Object.freeze({ poder: '⚡ Poder temporário', equip: '🪽 Equipamento especial' });
const LJX_PODER_ALVO = Object.freeze({ velocidade: 'velocidade', super_salto: 'salto', peso: 'salto' });   // a que o multiplicadorPowerup se aplica (lido em multiplicadorVelocidadePowerup/multiplicadorPuloPowerup)
const LJX_PODER_EXTRA = Object.freeze({ peso: [{ alvo: 'velocidade', mult: 0.78 }] });   // valor fixo no código do jogo (multiplicadorVelocidadePowerup)
const LJX_EQUIP_CURADO = Object.freeze({   // texto tirado da descrição real em ITENS_CONSUMIVEIS
  asas_reserva: { dica: 'Funciona sobre as Nuvens dos Dragões e em qualquer queda: ative para planar até o chão.' }
});
function ljxPoderNum(v){ return typeof v === 'number' && isFinite(v) && v > 0 ? v : null; }
function ljxPoderFmt(n){ return String(n).replace('.', ','); }
function ljxPoderDestaques(lista){   // PURA: [{id, duracaoS}] → { id: ['maior duração' | 'menor duração'] } (só entre os próprios dados)
  const dest = {}; if(!lista || lista.length < 2) return dest;
  const mx = Math.max.apply(null, lista.map(function(x){ return x.duracaoS; })), mn = Math.min.apply(null, lista.map(function(x){ return x.duracaoS; }));
  if(mx === mn) return dest;
  lista.forEach(function(x){ if(x.duracaoS === mx) (dest[x.id] = dest[x.id] || []).push('maior duração'); if(x.duracaoS === mn) (dest[x.id] = dest[x.id] || []).push('menor duração'); });
  return dest;
}
function ljxPoderDe(r, def, destaques){   // PURA → { grupo, grupoTitulo, duracaoS, efeitos:[{alvo,mult}], destaques, dica } | null
  if(!r) return null;
  if(r.tipo === 'powerup'){
    const d = def || {}, dur = ljxPoderNum(d.duracaoPowerup) || ljxPoderNum(r.duracaoSegundos), m = ljxPoderNum(d.multiplicadorPowerup);
    const efeitos = []; if(m && LJX_PODER_ALVO[r.efeito]) efeitos.push({ alvo: LJX_PODER_ALVO[r.efeito], mult: m });
    (LJX_PODER_EXTRA[r.efeito] || []).forEach(function(x){ efeitos.push({ alvo: x.alvo, mult: x.mult }); });
    let dica = String(d.descricao || r.descricao || '').replace(/\s+por\s+\d+\s+segundos/i, '').replace(/\s+$/, '');
    if(dica && !/[.!?]$/.test(dica)) dica += '.';
    return { grupo: 'poder', grupoTitulo: LJX_PODER_GRUPOS.poder, duracaoS: dur, efeitos: efeitos, destaques: (destaques && destaques[r.id]) || [], dica: dica || null };
  }
  const cur = LJX_EQUIP_CURADO[r.id];
  if(cur) return { grupo: 'equip', grupoTitulo: LJX_PODER_GRUPOS.equip, duracaoS: null, efeitos: [], destaques: [], dica: cur.dica };
  return null;
}
function ljxPoderLinha(p){   // PURA → "⚡ Poder temporário · ⏱️ 15 s · velocidade ×1,45 (maior duração) — dica"
  if(!p) return '';
  const partes = [p.grupoTitulo];
  if(p.duracaoS) partes.push('⏱️ ' + ljxPoderFmt(p.duracaoS) + ' s');
  (p.efeitos || []).forEach(function(e){ partes.push(e.alvo + ' ×' + ljxPoderFmt(e.mult)); });
  let s = partes.join(' · ');
  if(p.destaques && p.destaques.length) s += ' (' + p.destaques.join(', ') + ')';
  return s + (p.dica ? ' — ' + p.dica : '');
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const HUB_TD = { ligado: !/[?&]ilhaTenda=off/.test(location.search || ''), leo: !/[?&]leoIA=off/.test(location.search || ''), S: 0.72, tendas: 0, leos: 0, erro: null, ultimoTick: -1 };
const HUB_TD_PALETAS = [
  { nome: 'Coral',  tela: 15983280, bandeira: 16734826 },
  { nome: 'Maré',   tela: 0xCFE8F5, bandeira: 0x2F80ED },
  { nome: 'Bosque', tela: 0xDDEBC4, bandeira: 0x3C9D5A },
  { nome: 'Lilás',  tela: 0xE9D9F5, bandeira: 0x9B51E0 }
];
function hubTdHash(s){ s = String(s || ''); let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function hubTdMat(c, o){ return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, metalness: 0.02 }, o || {})); }
function hubTdBox(w, h, d, m, x, y, z){ const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; return o; }
function hubTdCil(rt, rb, h, m, x, y, z, seg){ const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 14), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; return o; }
function hubTdEsf(r, m, x, y, z, sx, sy, sz){ const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); o.position.set(x || 0, y || 0, z || 0); o.scale.set(sx || 1, sy || 1, sz || 1); o.castShadow = true; return o; }
function hubTendaConstruir(item, uid){   // → THREE.Group (origem no chão, +z = frente/porta) com userData.hubTenda
  const P = HUB_TD_PALETAS[hubTdHash(uid) % HUB_TD_PALETAS.length], S = HUB_TD.S, M = hubTdMat;
  const raiz = new THREE.Group(), g = new THREE.Group(); g.position.y = -0.78 * S; g.scale.setScalar(S); raiz.add(g);
  const mad = M(9067059), madEsc = M(6109728), tela = M(P.tela, { side: THREE.DoubleSide }), bandeira = M(P.bandeira, { side: THREE.DoubleSide });
  // base, lona, costelas, mastro e ponteira
  g.add(hubTdCil(4.35, 4.6, 0.34, madEsc, 0, 0.72, 0, 28));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(5.05, 6.4, 28, 1), tela); cone.position.y = 3.85; cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
  for(let i = 0; i < 22; i++){ const a = i / 22 * Math.PI * 2; g.add(hubTdEsf(0.34, tela, Math.cos(a) * 4.95, 0.78, Math.sin(a) * 4.95, 1, 0.72, 1)); }
  for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4, c = hubTdCil(0.035, 0.035, 6.3, M(14269821), Math.cos(a) * 2.45, 3.9, Math.sin(a) * 2.45, 6); c.rotation.z = Math.cos(a) * 0.66; c.rotation.x = -Math.sin(a) * 0.66; g.add(c); }
  g.add(hubTdCil(0.09, 0.12, 7.9, madEsc, 0, 4.25, 0, 10));
  [0.62, -0.62].forEach(function(r){ const t = hubTdBox(0.1, 1.55, 0.1, M(9067054), 0, 7.35, 0); t.rotation.z = r; g.add(t); });
  g.add(hubTdBox(0.34, 0.16, 0.34, M(7029795), 0, 7.02, 0));
  const estaca = M(7029795);
  [[-5.4, 2.6], [5.4, 2.6], [-4.8, -3.4], [4.8, -3.4]].forEach(function(p){
    const a = new THREE.Vector3(0, 6.8, 0), b = new THREE.Vector3(p[0], 0.6, p[1]), d = b.clone().sub(a), len = d.length();
    const corda = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 6), M(16774102)); corda.position.copy(a).add(b).multiplyScalar(0.5); corda.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(corda);
    const e = hubTdCil(0.06, 0.07, 0.55, estaca, p[0], 0.72, p[1], 8); e.rotation.z = p[0] > 0 ? -0.3 : 0.3; g.add(e);
  });
  // entrada: moldura inclinada + porta de tábuas (pivô para abrir) + lanternas de bandeira
  const c1 = new THREE.Group(); c1.position.set(0, 0.58, 4.92); c1.rotation.x = -0.62; g.add(c1);
  const claro = M(13081180), trilho = M(9067059);
  c1.add(hubTdBox(2.62, 4.15, 0.22, claro, 0, 2.08, 0), hubTdBox(2.86, 0.24, 0.44, trilho, 0, 4.28, 0.08), hubTdBox(0.26, 4.35, 0.32, trilho, -1.38, 2.08, 0.04), hubTdBox(0.26, 4.35, 0.32, trilho, 1.38, 2.08, 0.04));
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 3.75), new THREE.MeshBasicMaterial({ color: 16762462, transparent: true, opacity: 0.28, side: THREE.DoubleSide })); luz.position.set(0, 2.02, 0.13); c1.add(luz);
  const abaP = new THREE.Group(); abaP.position.set(-1.06, 0.14, 0.18); c1.add(abaP); const porta = new THREE.Group(); abaP.add(porta);
  const portaMat = M(2759184, { side: THREE.DoubleSide, emissive: 16747306, emissiveIntensity: 0 }), tabuaMat = M(3810327, { side: THREE.DoubleSide, emissive: 16747306, emissiveIntensity: 0 });
  porta.add(hubTdBox(2.12, 3.82, 0.14, portaMat, 1.06, 1.91, 0)); for(let i = 0; i < 4; i++) porta.add(hubTdBox(0.46, 3.7, 0.06, tabuaMat, 0.28 + i * 0.53, 1.91, 0.09));
  porta.add(hubTdBox(2, 0.2, 0.06, trilho, 1.06, 0.62, 0.1), hubTdBox(2, 0.2, 0.06, trilho, 1.06, 3.22, 0.1));
  const maca = M(16765503, { emissive: 16757504, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.25 }); porta.add(hubTdEsf(0.14, maca, 1.82, 1.5, 0.15));
  const luminaria = [];   // bandeiras-lanterna (acendem à noite)
  [-1.52, 1.52].forEach(function(x){ c1.add(hubTdBox(0.48, 2.7, 0.1, bandeira, x, 2.65, -0.18)); const l = hubTdEsf(0.16, M(16769162, { emissive: 16758861, emissiveIntensity: 0.3, roughness: 0.3 }), x, 1.45, -0.16, 1, 1.15, 1); c1.add(l); luminaria.push(l.material); });
  const lanterna = new THREE.Group(); lanterna.position.set(1.82, 4.05, 0.55); c1.add(lanterna); lanterna.add(hubTdCil(0.22, 0.26, 0.1, M(3089952), 0, 0.08, 0, 8), hubTdCil(0.26, 0.26, 0.08, M(3089952), 0, -0.42, 0, 8));
  const brilho = M(16769162, { emissive: 16758861, emissiveIntensity: 1.4, roughness: 0.3 }); lanterna.add(hubTdEsf(0.17, brilho, 0, -0.16, 0)); luminaria.push(brilho);
  c1.add(hubTdBox(2.9, 0.18, 1.05, mad, 0, 0.02, 0.6));
  const toldo = hubTdBox(3.05, 0.1, 1.05, M(P.tela), 0, 4.52, 0.55); toldo.rotation.x = 0.38; c1.add(toldo);
  g.add(hubTdBox(2, 0.22, 0.95, mad, 0, 0.62, 4.35));
  // interior simples (visto com a porta aberta): piso, tapete, cama, lamparina, estante, baú
  const piso = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.55, 0.08, 28), M(11565637)); piso.position.y = 0.98; piso.receiveShadow = true; g.add(piso);
  const tapete = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.05, 24), M(16742952)); tapete.position.set(0.1, 1.04, 0.8); g.add(tapete);
  const cama = new THREE.Group(); cama.position.set(-2.15, 1.33, -0.8); g.add(cama);
  cama.add(hubTdBox(1.55, 0.32, 2.4, madEsc), hubTdBox(1.45, 0.18, 2.3, M(16773577), 0, 0.25, 0), hubTdBox(1.45, 0.14, 1.1, bandeira, 0, 0.32, 0.55), hubTdBox(1.45, 0.35, 0.28, M(16777215), 0, 0.32, -1.05));
  const lam = new THREE.Group(); lam.position.set(0.9, 2.08, 0.4); g.add(lam); lam.add(hubTdCil(0.04, 0.04, 1.1, madEsc, 0, -0.55, 0, 8), hubTdCil(0.16, 0.16, 0.18, M(3810327), 0, 0.05, 0, 10));
  const lamBrilho = M(16769162, { emissive: 16758861, emissiveIntensity: 0.3 }); lam.add(hubTdEsf(0.2, lamBrilho, 0, 0.32, 0)); luminaria.push(lamBrilho);
  const estante = new THREE.Group(); estante.position.set(-0.6, 2.73, -3.15); g.add(estante); estante.add(hubTdBox(2.2, 0.08, 0.42, madEsc));
  for(let i = 0; i < 4; i++) estante.add(hubTdBox(0.13, 0.38, 0.28, M([16739179, 7259903, 16765503, 9095462][i]), -0.8 + i * 0.52, 0.25, 0));
  g.add(hubTdBox(1.05, 0.6, 0.62, mad, 2.55, 1.3, -1.55), hubTdBox(1.09, 0.22, 0.66, M(7029795), 2.55, 1.36, -1.55));
  g.userData.hubTenda = true;
  raiz.userData.hubTenda = { paleta: P.nome, porta: porta, abaP: abaP, luminaria: luminaria, portaMat: portaMat, tabuaMat: tabuaMat, S: S };
  raiz.userData.alturaPlaca = 5.2;
  HUB_TD.tendas++;
  return raiz;
}
// ---- pátio (mesa, barril, roda d'água, galinha Pipoca): grupo à parte para NÃO aumentar a área sólida da casa ----
function hubTendaPatio(casaObj){
  const S = HUB_TD.S, M = hubTdMat, p = new THREE.Group(); p.userData.hubTendaPatio = true; p.scale.setScalar(S);
  const mesa = new THREE.Group(); mesa.position.set(2.25, 0.14, 4.25); p.add(mesa);
  mesa.add(hubTdBox(0.8, 0.08, 0.6, M(6109728), 0, 0.55, 0)); [[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]].forEach(function(q){ mesa.add(hubTdBox(0.07, 0.58, 0.07, M(6109728), q[0], 0.28, q[1])); });
  const moeda = hubTdEsf(0.2, M(16765503, { emissive: 16757504, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.25 }), 0, 0.78, 0); mesa.add(moeda);
  const barril = new THREE.Group(); barril.position.set(7.9, 0.4, 0.9); barril.scale.setScalar(1.35); p.add(barril);
  barril.add(hubTdCil(0.34, 0.38, 0.82, M(8079908), 0, 0.2, 0, 14)); [0.2, -0.2].forEach(function(y){ const a = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 8, 20), M(3089952)); a.rotation.x = Math.PI / 2; a.position.y = y + 0.2; barril.add(a); });
  const roda = new THREE.Group(); roda.position.set(4.75, 0.6, 2.1); roda.rotation.y = 0.85; p.add(roda);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.1, 10, 32), M(6109728)); aro.castShadow = true; roda.add(aro); for(let i = 0; i < 8; i++){ const r = hubTdBox(0.08, 1.9, 0.08, M(11106888)); r.rotation.z = i * Math.PI / 8; roda.add(r); } roda.position.y = 1.35;
  const gal = new THREE.Group(); gal.position.set(1.1, 0.0, 7.6); p.add(gal); const br = M(16777215), olho = M(1907997);
  gal.add(hubTdEsf(0.42, br, 0, 0.62, 0, 1, 0.95, 1.1), hubTdEsf(0.27, br, 0, 1.08, 0.3), hubTdEsf(0.045, olho, 0.13, 1.08, 0.44), hubTdEsf(0.045, olho, -0.13, 1.08, 0.44), hubTdEsf(0.2, br, 0, 0.74, -0.46, 0.7, 1, 0.4), hubTdBox(0.07, 0.26, 0.07, M(15218762), 0, 1.34, 0.28));
  const bico = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 8), M(16747306)); bico.rotation.x = Math.PI / 2; bico.position.set(0, 1.06, 0.6); gal.add(bico);
  gal.add(hubTdCil(0.04, 0.04, 0.3, M(16758815), 0.13, 0.15, 0, 6), hubTdCil(0.04, 0.04, 0.3, M(16758815), -0.13, 0.15, 0, 6));
  p.userData.partes = { roda: roda, gal: gal, moeda: moeda };
  return p;
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const HUB_MQ_REGIOES = Object.freeze({   // texto infantil por região (nomes iguais aos de HUB_REGIOES_META)
  'vale-das-flores': Object.freeze({ nome: 'Vale das Flores', icone: '🌸', chefe: 'guardiao-florido', chefeNome: 'Guardião Florido' }),
  'penhascos-do-vento': Object.freeze({ nome: 'Penhascos do Vento', icone: '🌬️', chefe: 'guardiao-dos-ventos', chefeNome: 'Guardião dos Ventos' }),
  'floresta-das-raizes': Object.freeze({ nome: 'Floresta das Raízes', icone: '🌳', chefe: 'guardiao-das-raizes', chefeNome: 'Guardião das Raízes' }),
  'vale-dos-cogumelos-azuis': Object.freeze({ nome: 'Vale dos Cogumelos Azuis', icone: '🍄', chefe: null, chefeNome: null })
});
const HUB_MQ_TEXTOS = Object.freeze({   // id da microaventura → { titulo, instrucao } (curtos, um verbo de ação por frase)
  'flores-chegada': Object.freeze({ titulo: 'Vale das Flores', instrucao: 'Vá até o Vale das Flores.' }),
  'flores-trilha': Object.freeze({ titulo: 'Trilha das Flores', instrucao: 'Toque nos 3 faróis cor-de-rosa do Vale das Flores.' }),
  'flores-colheita': Object.freeze({ titulo: 'Colheita de Flores', instrucao: 'Colha 3 flores no Vale das Flores.' }),
  'ventos-chegada': Object.freeze({ titulo: 'Penhascos do Vento', instrucao: 'Vá até os Penhascos do Vento.' }),
  'ventos-trilha': Object.freeze({ titulo: 'Trilha dos Ventos', instrucao: 'Toque nos 3 faróis azuis dos Penhascos do Vento.' }),
  'ventos-resistir': Object.freeze({ titulo: 'Resista ao Vento', instrucao: 'Suba ao topo da mesa e resista ao vento por 6 segundos.' }),
  'raizes-chegada': Object.freeze({ titulo: 'Floresta das Raízes', instrucao: 'Vá até a Floresta das Raízes.' }),
  'raizes-trilha': Object.freeze({ titulo: 'Trilha das Raízes', instrucao: 'Toque nos 3 faróis verdes da Floresta das Raízes.' }),
  'raizes-explorar': Object.freeze({ titulo: 'Explore a Floresta', instrucao: 'Explore a Floresta das Raízes por 20 segundos.' }),
  'cogumelos-chegada': Object.freeze({ titulo: 'Tribo dos Cogumelos', instrucao: 'Vá até a clareira da Tribo dos Cogumelos Azuis.' }),
  'cogumelos-confianca': Object.freeze({ titulo: 'Amizade da Tribo', instrucao: 'Converse com a Tribo e ganhe a amizade deles.' }),
  'cogumelos-entrega': Object.freeze({ titulo: 'Cogumelos Azuis', instrucao: 'Entregue 3 Cogumelos Azuis à Tribo.' })
});
function hubMqNum(v, pad){ v = +v; return Number.isFinite(v) ? v : pad; }
function hubMqEhChefe(id){ return typeof id === 'string' && id.indexOf('chefe:') === 0; }
function hubMqRegiaoDoId(id, micros){ const ks = Object.keys(micros || {}); for(let i = 0; i < ks.length; i++){ if(Array.isArray(micros[ks[i]]) && micros[ks[i]].indexOf(id) >= 0) return ks[i]; } return null; }
function hubMqDistancia(a, b){ return (a && b) ? Math.hypot(hubMqNum(a.x, 0) - hubMqNum(b.x, 0), hubMqNum(a.z, 0) - hubMqNum(b.z, 0)) : 0; }
function hubMqEscolherRegiao(ctx, pendentes){   // PURA → id da região: a do avatar (se pendente) › a mais adiantada (já tem microaventura feita) › a 1ª pendente
  if(ctx.regiaoAtual && pendentes.indexOf(ctx.regiaoAtual) >= 0) return ctx.regiaoAtual;
  let melhor = null, melhorN = 0;
  pendentes.forEach(function(r){ const n = (ctx.micros[r] || []).filter(function(id){ return ctx.concluida(id); }).length; if(n > melhorN){ melhorN = n; melhor = r; } });
  return melhor || pendentes[0];
}
function hubMqEscolher(ctx){   // PURA: ctx = { ordem:[ids de região], micros:{regiao:[ids]}, concluida(id)->bool, progresso(id)->{atual,meta}, dominada(regiao)->bool, regiaoAtual, explorador, correntes:{desp,total}, chefes:{feitos,total}, final:{concluido,recompensado}, destino(id,regiao)->{x,z,tipo}|null }
  const nenhum = { fase: 'nenhum', chave: 'nenhum', regiao: null, microId: null, icone: '', titulo: '', instrucao: '', progresso: null, destino: null, guia: null, feitos: 0, total: 0 };
  if(!ctx || typeof ctx !== 'object' || !ctx.micros || typeof ctx.concluida !== 'function') return nenhum;
  const ordem = (ctx.ordem || Object.keys(ctx.micros)).filter(function(r){ return Array.isArray(ctx.micros[r]) && ctx.micros[r].length > 0; });
  const total = ordem.length, feitas = ordem.filter(function(r){ return ctx.dominada(r) === true; }).length;
  const base = Object.assign({}, nenhum, { feitos: feitas, total: total });
  if(ctx.final && (ctx.final.recompensado === true || ctx.final.concluido === true)) return Object.assign(base, { fase: 'concluida', chave: 'concluida', icone: '🌅', titulo: 'Horizonte Restaurado!', instrucao: 'Você restaurou o HUB! Continue explorando e aventurando.', guia: 'lumi' });
  if(total === 0) return nenhum;
  const pendentes = ordem.filter(function(r){ return ctx.dominada(r) !== true; });
  if(pendentes.length === 0){   // todas as regiões dominadas: o que falta é derivado (Correntes/guardiões/Explorador) — o jogo conclui sozinho
    const c = ctx.correntes || { desp: 0, total: 0 };
    if(c.total > 0 && c.desp < c.total) return Object.assign(base, { fase: 'aguardando', chave: 'aguardando:correntes', icone: '⚡', titulo: 'Correntes de Energia', instrucao: 'Desperte as Correntes de Energia que ainda dormem.', progresso: { atual: c.desp, meta: c.total } });
    return Object.assign(base, { fase: 'aguardando', chave: 'aguardando:final', icone: '🌅', titulo: 'O Horizonte desperta', instrucao: 'Tudo pronto! O Horizonte já está sendo restaurado.', guia: 'lumi' });
  }
  const regiao = hubMqEscolherRegiao(ctx, pendentes), meta = HUB_MQ_REGIOES[regiao] || { nome: regiao, icone: '🗺️', chefe: null, chefeNome: null };
  const lista = ctx.micros[regiao], microId = lista.filter(function(id){ return !ctx.concluida(id); })[0];
  if(!microId) return Object.assign(base, { fase: 'aguardando', chave: 'aguardando:' + regiao, regiao: regiao, icone: meta.icone, titulo: meta.nome, instrucao: 'A região está quase dominada. Continue por aqui!' });
  const prog = (typeof ctx.progresso === 'function' ? ctx.progresso(microId) : null) || null;
  let dest = null; try{ dest = (typeof ctx.destino === 'function') ? ctx.destino(microId, regiao) : null; }catch(e){ dest = null; }
  if(dest && !(Number.isFinite(+dest.x) && Number.isFinite(+dest.z))) dest = null;
  const nenhumDominada = ordem.every(function(r){ return !ctx.dominada(r); }) && !ordem.some(function(r){ return (ctx.micros[r] || []).some(function(id){ return ctx.concluida(id); }); });
  if(hubMqEhChefe(microId)){
    return Object.assign(base, { fase: 'chefe', chave: 'chefe:' + microId.slice(6), regiao: regiao, microId: microId, icone: '🛡️', titulo: meta.chefeNome || 'Guardião da região', instrucao: 'Derrote o ' + (meta.chefeNome || 'guardião') + ' de ' + meta.nome + '!', progresso: { atual: 0, meta: 1 }, destino: dest, guia: 'lumi' });
  }
  const T = HUB_MQ_TEXTOS[microId] || { titulo: meta.nome, instrucao: 'Explore ' + meta.nome + '.' };
  return Object.assign(base, { fase: nenhumDominada ? 'inicio' : 'micro', chave: 'micro:' + microId, regiao: regiao, microId: microId, icone: meta.icone, titulo: nenhumDominada ? 'Uma nova aventura!' : T.titulo, instrucao: T.instrucao, progresso: prog, destino: dest, guia: nenhumDominada ? 'lumi' : null });
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const HUB_MQ6_LUMI = Object.freeze({
  dominada: 'Isso! Mais uma região restaurada! 🎉',
  explorador: 'Você é o Explorador do Vale! Que orgulho! 🌟',
  final: 'Conseguimos! O Horizonte está restaurado! 🌅'
});
function hubMq6TipoDoToast(msg){   // PURA: texto do toast do jogo → tipo
  if(typeof msg !== 'string') return null;
  if(msg.indexOf('🏅 Região dominada') === 0) return 'dominada';
  if(msg.indexOf('🌟 Explorador do Vale') === 0) return 'explorador';
  if(msg.indexOf('🌅 HORIZONTE RESTAURADO') === 0) return 'final';
  return null;
}
function hubMq6ExtrairRec(msg){ if(typeof msg !== 'string') return null; const m = /\+\s*(\d{1,6})\s*⭐/.exec(msg); return m ? +m[1] : null; }   // PURA: o valor vem do toast real
function hubMq6Novos(S, est){   // PURA (muta S): est = { dominadas:[ids], explorador:bool, final:bool } | null. 1ª leitura = linha de base (→ []). Ordem: regiões, Explorador, final
  if(!est || typeof est !== 'object') return [];
  const ids = []; (Array.isArray(est.dominadas) ? est.dominadas : []).forEach(function(r){ ids.push({ id: 'dominada:' + r, tipo: 'dominada', regiao: r }); });
  if(est.explorador === true) ids.push({ id: 'explorador', tipo: 'explorador', regiao: null });
  if(est.final === true) ids.push({ id: 'final', tipo: 'final', regiao: null });
  if(!S.vistas){ S.vistas = {}; ids.forEach(function(e){ S.vistas[e.id] = true; }); return []; }
  const novos = []; ids.forEach(function(e){ if(!S.vistas[e.id]){ S.vistas[e.id] = true; novos.push(e); } });
  return novos;
}
function hubMq6Casar(S, ev, agora){   // PURA (muta S): liga o evento ao toast que o jogo emitiu → { modo:'cartao'|'toast', msg, rec }
  const tipo = ev.tipo;
  for(let i = 0; i < S.engolidas.length; i++){ if(S.engolidas[i].tipo === tipo){ const e = S.engolidas.splice(i, 1)[0]; return { modo: 'cartao', msg: e.msg, rec: hubMq6ExtrairRec(e.msg) }; } }
  if((S.passaram[tipo] || 0) > 0){ S.passaram[tipo]--; return { modo: 'toast', msg: null, rec: null }; }   // o jogo já avisou por toast (cartão não pôde aparecer): não repete
  return { modo: 'cartao', msg: null, rec: null };   // conquista sem toast: cartão sem valor
}
function hubMq6Proximo(S, c){   // PURA (muta S): c = { agora, pode, vr, cartaoMq2Visivel } → { ocultar:bool, mostrar:item|null, fallbacks:[msg] }
  const r = { ocultar: false, mostrar: null, fallbacks: [] };
  for(let i = S.engolidas.length - 1; i >= 0; i--){ if((c.agora - S.engolidas[i].t) > S.gracaMs){ r.fallbacks.push(S.engolidas[i].msg); S.engolidas.splice(i, 1); } }   // toast guardado que ninguém casou
  for(let i = S.fila.length - 1; i >= 0; i--){ if((c.agora - S.fila[i].t) > S.validadeMs){ if(S.fila[i].msg) r.fallbacks.push(S.fila[i].msg); S.fila.splice(i, 1); } }   // cartão que nunca coube
  if(S.atual && (c.agora >= S.ate || c.pode !== true)){ r.ocultar = true; S.atual = null; S.tFim = c.agora; }
  if(!S.atual && S.fila.length && c.pode === true && !c.vr && !c.cartaoMq2Visivel && (c.agora - S.tFim) >= S.gapMs){
    const it = S.fila.shift(); S.atual = it; S.ate = c.agora + (S.dur[it.tipo] || 4500); r.mostrar = it;
  }
  return r;
}
function hubMq6Textos(it){   // PURA → { t, l, s }
  const rec = Number.isFinite(it.rec) ? '+' + it.rec + ' ⭐' : '';
  if(it.tipo === 'dominada') return { t: '🏅 REGIÃO DOMINADA!', l: it.nome || 'Você dominou a região!', s: rec };
  if(it.tipo === 'explorador') return { t: '🌟 EXPLORADOR DO VALE!', l: 'Você dominou todas as regiões!', s: rec };
  return { t: '🌅 HORIZONTE RESTAURADO!', l: 'Regiões dominadas, guardiões vencidos e Correntes despertas!', s: rec };
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const RAIO_PRE_CHECAGEM_CASA_EXOCRAFT = 40;
function criarSpriteTexto(texto){
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const ctx = cv.getContext('2d');
  function desenhar(t){
    ctx.clearRect(0,0,256,64);
    ctx.fillStyle = 'rgba(8,14,20,0.78)';
    if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(4,14,248,36,10); ctx.fill(); }
    else { ctx.fillRect(4,14,248,36); }
    ctx.fillStyle = '#eafcff';
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, 128, 33);
  }
  desenhar(texto);
  const textura = new THREE.CanvasTexture(cv);
  const mat = new THREE.SpriteMaterial({ map:textura, transparent:true, depthWrite:false });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(1.5, 0.38, 1);
  spr.userData.atualizarTexto = (t)=>{ desenhar(t); textura.needsUpdate = true; };
  return spr;
}
// os npcs e seres vivos, pra indicar a quantidade de vida deles"]
// Barra de vida flutuante 3D, SEMPRE visível — diferente do balão
// ia.sprite (criarSpriteTexto acima), que é usado como fala/reação e só
// aparece por alguns segundos (ver ia.sprite.visible=true + timeout
// espalhados pelo arquivo). Canvas pequeno (mais barato que o balão de
// texto, 96x16) redesenhado só quando o HP muda de verdade — cada
// atualizarVida(hp,hpMax) já é chamado 1x por frame pelos loops de cada
// sistema (ver sincronizarBarraVidaEntidade logo abaixo), mas só
// redesenha o canvas se a % preenchida realmente mudou desde o frame
// anterior, pra não pagar getContext/fillRect todo frame por entidade
// parada com vida cheia (mesmo espírito de cache "só redesenha quando
// muda" já usado noutros painéis do jogo, ex. atualizarBarraVida do HUD).
function criarBarraVidaFlutuante(){
  const LARGURA = 96, ALTURA = 16;
  const cv = document.createElement('canvas'); cv.width = LARGURA; cv.height = ALTURA;
  const ctx = cv.getContext('2d');
  function desenhar(pct){
    pct = Math.max(0, Math.min(1, pct));
    ctx.clearRect(0,0,LARGURA,ALTURA);
    // fundo (moldura escura translúcida)
    ctx.fillStyle = 'rgba(10,10,14,0.75)';
    if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(1,1,LARGURA-2,ALTURA-2,4); ctx.fill(); }
    else { ctx.fillRect(1,1,LARGURA-2,ALTURA-2); }
    // preenchimento proporcional — verde (cheia) → amarelo → vermelho
    // (crítica), mesmo esquema de 3 faixas já usado noutras barras de
    // chefe do jogo (ver atualizarBarraHpVermeGigante).
    const cor = pct > 0.5 ? '#5ee65e' : (pct > 0.25 ? '#ffcc33' : '#ff4d4d');
    const largPreenchida = Math.max(0, (LARGURA-6) * pct);
    ctx.fillStyle = cor;
    if(largPreenchida > 0){
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(3,3,largPreenchida,ALTURA-6,3); ctx.fill(); }
      else { ctx.fillRect(3,3,largPreenchida,ALTURA-6); }
    }
    // borda
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(1,1,LARGURA-2,ALTURA-2,4); ctx.stroke(); }
  }
  desenhar(1);
  const textura = new THREE.CanvasTexture(cv);
  const mat = new THREE.SpriteMaterial({ map:textura, transparent:true, depthWrite:false, depthTest:false });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(0.85, 0.14, 1);
  spr.renderOrder = 999;
  let _ultimoPctDesenhado = 1;
  spr.userData.atualizarVida = (hpAtual, hpMax)=>{
    const max = (typeof hpMax === 'number' && hpMax > 0) ? hpMax : 100;
    const pct = Math.max(0, Math.min(1, hpAtual / max));
    if(Math.abs(pct - _ultimoPctDesenhado) < 0.001) return; // nada mudou, evita redesenhar à toa
    _ultimoPctDesenhado = pct;
    desenhar(pct);
    textura.needsUpdate = true;
  };
  return spr;
}
// Cria (na 1ª chamada) e sincroniza, todo frame, a barra de vida de UMA
// entidade de combate. `alvo` é o objeto que guarda hp/hpMax/sprite —
// normalmente `ent.ia` (NPCs de aldeia, malignos, Jacaré Fofoqueiro,
// Vermes da Areia, Lacaios do Obscuron, chefes Dragão Ancião/Obscuron),
// mas também aceita a própria entidade quando ela guarda hp/hpMax direto
// nela (caso dos Errantes — ver criarEntidadeErrante). `obj` é o
// THREE.Group onde a barra deve ser pendurada (sempre a raiz do modelo,
// pra herdar posição/rotação de graça, igual o balão de fala já faz).
// `alturaFallback` só é usado quando `alvo` não tem `.sprite` pra basear
// a altura automaticamente (a barra fica um pouco acima do balão
// existente sempre que ele existe, senão usa 1.7 — altura razoável pra
// corpo humanoide padrão do jogo).
function sincronizarBarraVidaEntidade(alvo, obj, alturaFallback){
  if(!alvo || typeof alvo.hp !== 'number' || !obj) return;
  if(!alvo._barraVida){
    const barra = criarBarraVidaFlutuante();
    let altura = (typeof alturaFallback === 'number') ? alturaFallback : 1.7;
    if(alvo.sprite && alvo.sprite.position && alvo.sprite.position.y){
      altura = alvo.sprite.position.y + 0.32;
    }
    barra.position.y = altura;
    obj.add(barra);
    alvo._barraVida = barra;
  }
  const hpMax = (typeof alvo.hpMax === 'number' && alvo.hpMax > 0) ? alvo.hpMax : 100;
  const hpAtual = Math.max(0, alvo.hp);
  alvo._barraVida.userData.atualizarVida(hpAtual, hpMax);
  // Some só quando a entidade morre de vez (hp<=0) — o objeto costuma
  // ser removido da cena logo em seguida pela função de morte de cada
  // sistema; isto é só uma garantia extra pro frame entre o hp zerar e
  // a remoção de fato acontecer.
  alvo._barraVida.visible = hpAtual > 0;
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function criarJanelaCabana(matVidro, matMoldura, largura, altura){
  const grupo = new THREE.Group();
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, 0.06), matVidro);
  grupo.add(vidro);
  const t = 0.08;
  const topo = new THREE.Mesh(new THREE.BoxGeometry(largura + t*2, t, t), matMoldura);
  topo.position.y = altura/2 + t/2; grupo.add(topo);
  const base = new THREE.Mesh(new THREE.BoxGeometry(largura + t*2, t, t), matMoldura);
  base.position.y = -altura/2 - t/2; grupo.add(base);
  const esq = new THREE.Mesh(new THREE.BoxGeometry(t, altura + t*2, t), matMoldura);
  esq.position.x = -largura/2 - t/2; grupo.add(esq);
  const dir = new THREE.Mesh(new THREE.BoxGeometry(t, altura + t*2, t), matMoldura);
  dir.position.x = largura/2 + t/2; grupo.add(dir);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(largura, t*0.7, t*0.7), matMoldura);
  grupo.add(crossH);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(t*0.7, altura, t*0.7), matMoldura);
  grupo.add(crossV);
  return grupo;
}
// NOVO (Etapa 6/9 — "Vilas, Elementos e Escala de Fauna": casas com
// cores diferentes). Escopo confirmado com o Rogério: vila central (15
// casas) + casas compradas na Galeria (casa_luxo/casa_simples/
// casa_cozy/casa_craftsman/casa_family_fence/casa_l_villa — todas via
// criarModeloCabana). Fora do escopo: casa_papelao (geometria própria,
// não usa criarModeloCabana) e casa_templo/oficina_ferreiro/
// estabelecimento_trabalho/banco/prefeitura (identidade visual própria
// por profissão/função, não são "casas" no sentido do pedido).
//
// Em vez de uma paleta de cores totalmente nova e desligada da cor
// original de cada tipo de casa (o que quebraria a identidade visual já
// pensada por tipo — ex. Craftsman verde-acinzentado viraria marrom
// aleatório), a variação é um FATOR DE TOM aplicado sobre a
// `corMadeira` já configurada em cada chamada de criarModeloCabana.
// Isso preserva o estilo de cada casa e ainda cria variedade visível
// entre cópias do mesmo tipo (ex. 2 Casas Simples compradas na Galeria
// não ficam mais idênticas; as 15 casas da vila central, que hoje
// usam a MESMA corMadeira fixa, passam a variar entre si).
const VARIANTES_TOM_FACHADA_CASA = [
  { id:'padrao',      nome:'Padrão' },
  { id:'claro',       nome:'Claro' },
  { id:'escuro',      nome:'Escuro' },
  { id:'quente',      nome:'Quente' },
  { id:'frio',        nome:'Frio' },
  { id:'acinzentado', nome:'Acinzentado' },
];
// Hash simples e determinístico de string -> inteiro não-negativo (mesmo
// espírito de hashChunkAldeia, só que sobre string em vez de coordenadas
// de chunk). Usado só pra ESCOLHER a variante de tom, nunca pra nada que
// precise de aleatoriedade criptográfica.
function hashStringSimplesCasa(str){
  let h = 0;
  for(let i=0; i<str.length; i++){ h = ((h<<5) - h + str.charCodeAt(i)) | 0; }
  return Math.abs(h);
}
// Escolhe a variante de tom pra uma casa a partir do seu `uid` (uid da
// entidade em `entidadesMundo`/`estadoJogador.mundoColocado`, já
// estável entre sessões — tanto pras 15 casas da vila central, que usam
// uid fixo 'casa_vila_'+i, quanto pras casas da Galeria, cujo uid é
// gerado uma vez na primeira colocação e persistido em
// `estadoJogador.mundoColocado`). Sem `uid` (chamada fora do fluxo
// normal), cai sempre em 'padrao' — nunca quebra por falta do dado.
function obterVarianteTomFachadaCasa(uid){
  if(!uid) return VARIANTES_TOM_FACHADA_CASA[0];
  const idx = hashStringSimplesCasa(String(uid)) % VARIANTES_TOM_FACHADA_CASA.length;
  return VARIANTES_TOM_FACHADA_CASA[idx];
}
// Aplica o fator de tom da variante sobre uma cor-base (hex), devolvendo
// outro hex. Usa THREE.Color pra fazer a matemática de cor (evita erro
// manual de RGB) e sempre retorna um valor válido (clamp 0-1 por canal).
function aplicarVarianteTomFachadaCasa(corBaseHex, variante){
  const cor = new THREE.Color(corBaseHex);
  switch((variante && variante.id) || 'padrao'){
    case 'claro':
      cor.multiplyScalar(1.22);
      break;
    case 'escuro':
      cor.multiplyScalar(0.72);
      break;
    case 'quente':
      cor.r = cor.r * 1.15;
      cor.g = cor.g * 1.02;
      cor.b = cor.b * 0.88;
      break;
    case 'frio':
      cor.r = cor.r * 0.90;
      cor.g = cor.g * 0.98;
      cor.b = cor.b * 1.18;
      break;
    case 'acinzentado': {
      const cinza = (cor.r + cor.g + cor.b) / 3;
      cor.lerp(new THREE.Color(cinza, cinza, cinza), 0.45);
      break;
    }
    default:
      break; // 'padrao' — mantém a cor original sem alteração
  }
  cor.r = Math.min(1, Math.max(0, cor.r));
  cor.g = Math.min(1, Math.max(0, cor.g));
  cor.b = Math.min(1, Math.max(0, cor.b));
  return cor.getHex();
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const CATALOGO_ESTABELECIMENTOS_TRABALHO = {
  medica:            { nome:'Clínica',              icone:'🏥', corMadeira:0xf5f0e6, corTelhado:0xd44b4b, corPorta:0xffffff },
  bombeiro:          { nome:'Quartel dos Bombeiros', icone:'🚒', corMadeira:0xb33b3b, corTelhado:0x8a2e2e, corPorta:0xffd54a },
  policial:          { nome:'Delegacia',             icone:'👮', corMadeira:0x36455c, corTelhado:0x232d3d, corPorta:0xc9c9c9 },
  padeira:           { nome:'Padaria',               icone:'🥖', corMadeira:0xd9a35e, corTelhado:0x8b4a2b, corPorta:0x6b3a1e },
  cientista:         { nome:'Laboratório',           icone:'🔬', corMadeira:0xd8e0e6, corTelhado:0x5a7a8a, corPorta:0x3a4a52 },
  chefe:             { nome:'Restaurante',           icone:'🍽️', corMadeira:0x7a2e2e, corTelhado:0x3a2416, corPorta:0xd4af37 },
  carpinteiro:       { nome:'Marcenaria',            icone:'🪚', corMadeira:0x8b5a2b, corTelhado:0x5a3d1e, corPorta:0x3a2416 },
  mecanico:          { nome:'Oficina Mecânica',      icone:'🔧', corMadeira:0x4a4a4a, corTelhado:0x2e2e2e, corPorta:0xc9a227 },
  // NOVO (Fase 4c.4 "Grupo B") — as 12 entradas abaixo:
  pescador:          { nome:'Barraca do Pescador',   icone:'🎣', corMadeira:0x5a7a8a, corTelhado:0x3a5a68, corPorta:0x2e4a52 },
  cacador:           { nome:'Cabana de Caça',        icone:'🏹', corMadeira:0x4a3c2a, corTelhado:0x2e2416, corPorta:0x1e1810 },
  pintora:           { nome:'Ateliê de Pintura',     icone:'🎨', corMadeira:0xe8d5b5, corTelhado:0xbb6bd9, corPorta:0x7a3d99 },
  fazendeiro:        { nome:'Celeiro',               icone:'🌾', corMadeira:0xa83a2e, corTelhado:0x4a2e1e, corPorta:0x2e1c12 },
  musico:            { nome:'Casa de Música',        icone:'🎵', corMadeira:0x6b4a8a, corTelhado:0x3a2a52, corPorta:0xd4af37 },
  fotografo:         { nome:'Estúdio de Fotografia', icone:'📷', corMadeira:0x2e2e2e, corTelhado:0x1a1a1a, corPorta:0xc9c9c9 },
  minerador:         { nome:'Posto de Mineração',    icone:'⛏️', corMadeira:0x5a4a3a, corTelhado:0x3a332a, corPorta:0xc9a227 },
  marinheiro:        { nome:'Casa do Marinheiro',    icone:'⚓', corMadeira:0x1e4a5a, corTelhado:0x14323d, corPorta:0xe8d5b5 },
  jardineira:        { nome:'Viveiro de Plantas',    icone:'🌱', corMadeira:0x4a7a3a, corTelhado:0x2e5222, corPorta:0x8b5a2b },
  // ferreiro: paleta igual à Oficina do Ferreiro pessoal do Kaique (ver
  // criarModeloCabana do subtipo 'oficina_ferreiro' acima) — mesmo tema
  // visual, prédio adicional gerado automaticamente pelo mesmo pipeline
  // de todo Grupo A/B (a bancada física do Kaique continua existindo à
  // parte, sem conflito — são dois objetos distintos).
  ferreiro:          { nome:'Ferraria',              icone:'🔨', corMadeira:0x3a2c1e, corTelhado:0x6b6b70, corPorta:0x2a1f15 },
  eletricista:       { nome:'Oficina Elétrica',      icone:'💡', corMadeira:0xd4d4d4, corTelhado:0xf2c94c, corPorta:0x36455c },
  guia:              { nome:'Posto do Guia',         icone:'🧭', corMadeira:0x6b8a4a, corTelhado:0x8b5a2b, corPorta:0x3a2416 }
};
// NOVO (Etapa 4/9 da frente "Vilas, Elementos e Escala de Fauna" — pedido
// do usuário: "Casas: escala 2x"): mesmo padrão já usado em
// FATOR_ESCALA_LOBO/FATOR_ESCALA_ELEFANTE — a escala é aplicada no
// GRUPO já pronto retornado por criarModeloCabana(), não embutida nas
// dimensões (largura/altura/profundidade) passadas a ela, senão a
// espessura de parede/telhado/porta seria recalculada errado por dentro
// do gerador. Cobre as 3 casas explicitamente pedidas pelo usuário
// (casa_vila, casa_luxo, e casa_simples — esta última é o branch `else`
// padrão logo abaixo, ver comentário lá). As demais casas compradas na
// Galeria (casa_cozy/casa_craftsman/casa_family_fence/casa_l_villa/
// casa_templo) e oca_indigena/oficina_ferreiro/estabelecimento_trabalho
// (também cobertos por ehCasa(), mas fora do pedido desta etapa) foram
// DEIXADAS DE FORA de propósito — mesma decisão de escopo restrito já
// tomada nas Etapas 2-3 (elefante/lobo), revisável se pedido.
const FATOR_ESCALA_CASA = 2;
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function construirEscadaEMezanino(grupo, cfg, lado){
  const matConcreto = new THREE.MeshStandardMaterial({ color:0xb9b6ad, roughness:0.85 });
  const matConcretoEscuro = new THREE.MeshStandardMaterial({ color:0x8f8c85, roughness:0.9 });
  const larguraEscada = cfg.stairXMax - cfg.stairXMin;
  const centroXEscada = (cfg.stairXMin + cfg.stairXMax) / 2;
  const comprimentoEscada = cfg.stairZBase - cfg.stairZTopo; // sempre positivo
  const NUM_DEGRAUS = 14;
  const alturaDegrau = cfg.alturaSuperior / NUM_DEGRAUS;
  const profundidadeDegrau = comprimentoEscada / NUM_DEGRAUS;
  const grupoEscada = new THREE.Group();
  for(let i = 0; i < NUM_DEGRAUS; i++){
    // i=0 é o degrau mais baixo (perto de stairZBase/térreo), subindo em
    // direção a stairZTopo conforme i cresce.
    const alturaDoDegrauNoTopo = alturaDegrau * (i + 1);
    const zDoDegrau = cfg.stairZBase - profundidadeDegrau * (i + 0.5);
    const degrau = new THREE.Mesh(
      new THREE.BoxGeometry(larguraEscada, alturaDoDegrauNoTopo, profundidadeDegrau * 0.98),
      matConcreto
    );
    degrau.position.set(centroXEscada, alturaDoDegrauNoTopo / 2, zDoDegrau);
    degrau.castShadow = true; degrau.receiveShadow = true;
    grupoEscada.add(degrau);
  }
  grupo.add(grupoEscada);
  // Guarda-corpo de concreto (parapeito maciço, estilo "luxo minimalista")
  // nas duas laterais abertas da escada, acompanhando a inclinação.
  const alturaParapeito = 0.9;
  const anguloRampa = Math.atan2(cfg.alturaSuperior, comprimentoEscada);
  const comprimentoParapeito = Math.hypot(comprimentoEscada, cfg.alturaSuperior);
  [cfg.stairXMin - 0.08, cfg.stairXMax + 0.08].forEach(xLateral=>{
    const parapeito = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, alturaParapeito, comprimentoParapeito),
      matConcretoEscuro
    );
    parapeito.position.set(xLateral, cfg.alturaSuperior/2 + alturaParapeito/2 * Math.cos(anguloRampa), (cfg.stairZBase + cfg.stairZTopo)/2);
    parapeito.rotation.x = -anguloRampa;
    parapeito.castShadow = true;
    grupoEscada.add(parapeito);
  });
  // Laje do mezanino (piso do andar de cima) — um único bloco maciço, já
  // que o vão da escada fica numa faixa de Z que NÃO se sobrepõe à faixa
  // de Z do mezanino (stairZTopo === plataformaZTopo é a fronteira exata
  // entre os dois, ver alturaPisoInterior), então não é preciso recortar
  // buraco nenhum na laje.
  const larguraMezanino = lado - 0.6; // ligeiramente menor que `lado`, encostado nas paredes
  const profundidadeMezanino = cfg.plataformaZTopo - cfg.plataformaZFundo;
  const laje = new THREE.Mesh(
    new THREE.BoxGeometry(larguraMezanino, cfg.espessuraLaje, Math.abs(profundidadeMezanino)),
    matConcreto
  );
  laje.position.set(0, cfg.alturaSuperior - cfg.espessuraLaje/2, (cfg.plataformaZTopo + cfg.plataformaZFundo)/2);
  laje.receiveShadow = true; laje.castShadow = true;
  grupo.add(laje);
  // Parapeito na borda aberta do mezanino (onde não há escada), pra dar
  // acabamento visual de "sacada interna" e reforçar visualmente o limite
  // que atualizarAvatar() já trava (ver bloqueio da borda em `dentroDeCasa`).
  const parapeitoBordaLargura = cfg.stairXMin - (-lado/2 + 0.3);
  [{ x: (-lado/2 + 0.3 + cfg.stairXMin)/2, largura: cfg.stairXMin - (-lado/2 + 0.3) },
   { x: (cfg.stairXMax + lado/2 - 0.3)/2, largura: (lado/2 - 0.3) - cfg.stairXMax }].forEach(seg=>{
    if(seg.largura <= 0) return;
    const parapeitoBorda = new THREE.Mesh(new THREE.BoxGeometry(seg.largura, alturaParapeito, 0.14), matConcretoEscuro);
    parapeitoBorda.position.set(seg.x, cfg.alturaSuperior + alturaParapeito/2, cfg.plataformaZTopo);
    parapeitoBorda.castShadow = true;
    grupo.add(parapeitoBorda);
  });
}
// (e tirados da cena ao sair), mas geometrias/materiais NUNCA eram liberados: cada entrada deixava buffers de GPU
// órfãos (a sala 8x8+ com porta, janelas e cada móvel criam geometria/material próprios, nada compartilhado).
// Descartar é seguro mesmo para algo compartilhado: o three.js reenvia à GPU sozinho se o recurso voltar a ser usado.
const FLAG_INTERIOR_SOB_DEMANDA_E8 = true;
const estatisticasInteriorSobDemandaE8 = { descartes: 0, geometrias: 0, materiais: 0 };
function descartarObjetoCenaE8(obj){
  if(!FLAG_INTERIOR_SOB_DEMANDA_E8 || !obj) return;
  const geos = new Set(), mats = new Set();
  obj.traverse(o => {
    if(o.isInstancedMesh){ try{ o.dispose(); }catch(e){} }
    if(o.geometry) geos.add(o.geometry);
    if(o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if(m) mats.add(m); });
  });
  geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose());
  estatisticasInteriorSobDemandaE8.descartes++; estatisticasInteriorSobDemandaE8.geometrias += geos.size; estatisticasInteriorSobDemandaE8.materiais += mats.size;
}
//<<< FIM DO TRECHO ORIGINAL 10

export { CATALOGO_GALERIA, CAMPO_ESTADO_POR_TIPO, CATEGORIAS_EQUIP, TIPOS_EQUIPAVEIS, CATEGORIAS_GALERIA, CATEGORIAS_ACESSORIOS_PREMIUM, PREMIUM_ACESSORIOS_EDITOR_AVATAR, ANCORA_ACESSORIO_PREMIUM, construirAcessorioPremium, LJX_PODER_GRUPOS, LJX_PODER_ALVO, LJX_PODER_EXTRA, LJX_EQUIP_CURADO, ljxPoderNum, ljxPoderFmt, ljxPoderDestaques, ljxPoderDe, ljxPoderLinha, HUB_TD, HUB_TD_PALETAS, hubTdHash, hubTdMat, hubTdBox, hubTdCil, hubTdEsf, hubTendaConstruir, hubTendaPatio, HUB_MQ_REGIOES, HUB_MQ_TEXTOS, hubMqNum, hubMqEhChefe, hubMqRegiaoDoId, hubMqDistancia, hubMqEscolherRegiao, hubMqEscolher, HUB_MQ6_LUMI, hubMq6TipoDoToast, hubMq6ExtrairRec, hubMq6Novos, hubMq6Casar, hubMq6Proximo, hubMq6Textos, RAIO_PRE_CHECAGEM_CASA_EXOCRAFT, criarSpriteTexto, criarBarraVidaFlutuante, sincronizarBarraVidaEntidade, criarJanelaCabana, VARIANTES_TOM_FACHADA_CASA, hashStringSimplesCasa, obterVarianteTomFachadaCasa, aplicarVarianteTomFachadaCasa, CATALOGO_ESTABELECIMENTOS_TRABALHO, FATOR_ESCALA_CASA, construirEscadaEMezanino, FLAG_INTERIOR_SOB_DEMANDA_E8, estatisticasInteriorSobDemandaE8, descartarObjetoCenaE8 };
concluir('lote-folha-06', __t0);
