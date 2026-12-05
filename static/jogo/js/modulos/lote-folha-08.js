// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-08');
//>>> TRECHO ORIGINAL 1
const _albMalFreq = (dif) => 'Cada maligno sorteia 1 entre 12 tipos (até 30 no mundo de dia e 60 à noite). Raridade definida pela dificuldade do combate: ' + dif + '.';
const PERSONAGENS_COLECIONAVEIS = [
  {
    id: 'jacare_fofoqueiro',
    nome: 'Jacaré Fofoqueiro',
    categoria: 'fauna', // fauna | personagens | criaturas | tecnologia | lendarios
    raridade: 'raro',   // comum | incomum | raro | epico | lendario | mitico
    icone: '🐊',
    descricao: 'Fica de olho em tudo que acontece no HUB e sempre tem uma fofoca para contar.',
    habitat: 'Regiões próximas à água (lagos, pântano e praia).',
    frequencia: '65% dos lagos, 35% dos pântanos e 12% das praias têm um.'
  },
  {
    // personagem raro, quando o avatar interagir com ele, a figurinha
    // entra pro album") — Sr. Rufino é um dos 16 NPCs fixos da vila
    // (ver array NPCS, profissao:'idoso'), não um personagem novo.
    // Segue 100% o mesmo padrão do Jacaré Fofoqueiro (ver comentário de
    // arquitetura acima): o Álbum só OBSERVA o momento em que o jogo já
    // detecta a interação (dentro de interagirComNPC, ver ponto de
    // chamada de registrarDescobertaPersonagem mais abaixo).
    id: 'sr_rufino',
    nome: 'Sr. Rufino',
    categoria: 'personagens',
    raridade: 'comum',
    icone: '👴',
    descricao: 'Um dos moradores mais antigos da vila. Guarda histórias de um tempo sem NFTs malignos, quando a sabedoria já bastava para proteger todos.',
    habitat: 'Vila central do HUB.',
    frequencia: 'Morador fixo da vila: sempre no mesmo lugar, encontro garantido.'
  },
  // ===================================================================
  // Raridade NUNCA é sorteada: cada nível vem da probabilidade/dificuldade
  // REAL de encontro no código (constantes PROB_*/NUM_*/CHANCE_* citadas
  // em `frequencia`). Critério: COMUM = presente o tempo todo no mapa fixo;
  // INCOMUM = presente, mas ligado a um bioma/papel ou ameaça; RARA = só em
  // ~10% ou menos dos territórios (ou variante minoritária); MUITO RARA =
  // única/quase única, ou difícil de alcançar. Uma figurinha por ESPÉCIE
  // (variantes de cor de lobo/elefante não viram figurinha separada).
  // A descoberta é feita por atualizarDeteccaoAlbumSeres() (fontes
  // declaradas em ALBUM_FONTES_DETECCAO, mais abaixo). Jacaré Fofoqueiro
  // e Sr. Rufino continuam com seus próprios ganchos (v370.x).
  // ===================================================================
  // ---- COMUNS ----
  { id:'coelho', nome:'Coelho', categoria:'fauna', raridade:'comum', icone:'🐇',
    descricao:'Pequeno e arisco: foge assim que alguém se aproxima demais.',
    habitat:'Campos do continente.',
    frequencia:'10 animais selvagens sempre presentes no continente (coelho, gato ou cavalo).' },
  { id:'gato', nome:'Gato', categoria:'fauna', raridade:'comum', icone:'🐈',
    descricao:'Curioso e independente. Mantém distância, mas nunca vai longe.',
    habitat:'Campos do continente.',
    frequencia:'10 animais selvagens sempre presentes no continente (coelho, gato ou cavalo).' },
  { id:'cavalo', nome:'Cavalo', categoria:'fauna', raridade:'comum', icone:'🐎',
    descricao:'Calmo e forte. É o único animal do HUB que não foge de quem chega perto.',
    habitat:'Campos do continente.',
    frequencia:'10 animais selvagens sempre presentes no continente (coelho, gato ou cavalo).' },
  { id:'passaro', nome:'Pássaro', categoria:'fauna', raridade:'comum', icone:'🐦',
    descricao:'Voa em bando sobre o mapa inteiro, sempre em grupo.',
    habitat:'Céu do continente.',
    frequencia:'Um bando de 14 aves sempre voando sobre o mapa.' },
  { id:'peixe', nome:'Peixe', categoria:'fauna', raridade:'comum', icone:'🐟',
    descricao:'Nada em silêncio pelos lagos, ignorando o resto do mundo.',
    habitat:'Lagos.',
    frequencia:'Até 45 peixes espalhados pelos lagos.' },
  // ---- INCOMUNS ----
  { id:'lobo', nome:'Lobo Cinzento', categoria:'fauna', raridade:'incomum', icone:'🐺',
    descricao:'Caça em matilha e defende seu território. Nunca foge de uma briga — só fica mais bravo.',
    habitat:'Montanhas e florestas densas.',
    frequencia:'Cada matilha sorteia 1 de 6 pelagens (esta é 1 em 6). Uma matilha fixa perto da vila; ~10% dos territórios fora do mapa têm uma matilha.' },
  { id:'verme_areia', nome:'Verme da Areia', categoria:'criaturas', raridade:'incomum', icone:'🪱',
    descricao:'Vive enterrado e surge de repente para atacar quem pisa na sua areia.',
    habitat:'Desertos.',
    frequencia:'Todo território de deserto tem um; só 30% deles nascem gigantes.' },
  { id:'indio_cacador', nome:'Índio Caçador', categoria:'personagens', raridade:'incomum', icone:'🏹',
    descricao:'Rastreia a fauna com arco e flecha e reage a quem ameaça a caça.',
    habitat:'Mata aberta do continente.',
    frequencia:'10 caçadores percorrendo o continente.' },
  { id:'errante_alienado', nome:'Alienado', categoria:'criaturas', raridade:'incomum', icone:'🧟',
    descricao:'Um Errante vazio, guiado só pelo que os outros mandam. É a variante mais comum.',
    habitat:'Bordas do mapa.',
    frequencia:'Errantes nascem nas bordas do mapa; metade dos nascimentos são Alienados.' },
  // ---- RARAS ----
  { id:'elefante', nome:'Elefante de Savana', categoria:'fauna', raridade:'raro', icone:'🐘',
    descricao:'Gigante e protetor da manada. Se um é ferido, a manada inteira lembra.',
    habitat:'Savanas e florestas.',
    frequencia:'Só ~10% dos territórios fora do mapa fixo têm uma manada; cada manada sorteia 1 de 3 variantes (esta é 1 em 3).' },
  { id:'verme_gigante', nome:'Verme da Areia Gigante', categoria:'criaturas', raridade:'raro', icone:'🐛',
    descricao:'O chefe dos desertos: muito maior, muito mais resistente e com barra de vida própria.',
    habitat:'Desertos.',
    frequencia:'Só 30% dos territórios de verme nascem gigantes.' },
  { id:'planta_carnivora', nome:'Planta Carnívora', categoria:'criaturas', raridade:'raro', icone:'🌿',
    descricao:'Nasce de sementes e cresce com o tempo. Parece planta, age como predador.',
    habitat:'Fora do mapa fixo.',
    frequencia:'Só ~6% dos territórios elegíveis recebem uma semente.' },
  { id:'indio_aldeia', nome:'Índio da Aldeia', categoria:'personagens', raridade:'raro', icone:'🪶',
    descricao:'Vive em comunidade e grita para chamar a aldeia inteira se alguém a ataca.',
    habitat:'Aldeias aborígenes, longe da vila.',
    frequencia:'~8% dos territórios elegíveis têm uma aldeia, sempre longe do mapa fixo.' },
  { id:'errante_conspiracionista', nome:'Conspiracionista', categoria:'criaturas', raridade:'raro', icone:'📡',
    descricao:'Desconfia de tudo e espalha teorias — variante minoritária dos Errantes.',
    habitat:'Bordas do mapa.',
    frequencia:'~10% dos nascimentos de Errantes.' },
  { id:'errante_toxico', nome:'Tóxico', categoria:'criaturas', raridade:'raro', icone:'☣️',
    descricao:'Contamina tudo ao redor — variante minoritária dos Errantes.',
    habitat:'Bordas do mapa.',
    frequencia:'~10% dos nascimentos de Errantes.' },
  { id:'errante_blob', nome:'Blob', categoria:'criaturas', raridade:'raro', icone:'🟢',
    descricao:'Uma massa que, ao ser derrotada, se divide em miniblobs.',
    habitat:'Bordas do mapa.',
    frequencia:'~10% dos nascimentos de Errantes.' },
  { id:'errante_corruptor', nome:'Corruptor', categoria:'criaturas', raridade:'raro', icone:'🌀',
    descricao:'Deturpa o que toca — variante minoritária dos Errantes.',
    habitat:'Bordas do mapa.',
    frequencia:'~10% dos nascimentos de Errantes.' },
  // ---- MUITO RARAS ----
  { id:'errante_fantasma', nome:'Fantasma', categoria:'criaturas', raridade:'muito_raro', icone:'👻',
    descricao:'Só persegue de verdade na noite fechada — e some quando o dia chega.',
    habitat:'Bordas do mapa, à noite.',
    frequencia:'~10% dos Errantes, e só ativo em janela estreita da noite.' },
  { id:'dragao_montanha', nome:'Dragão das Montanhas', categoria:'lendarios', raridade:'muito_raro', icone:'🐉',
    descricao:'Patrulha o alto das montanhas e captura quem vê como presa.',
    habitat:'Céu sobre as montanhas.',
    frequencia:'Só 1 dragão patrulha o mundo.' },
  { id:'dragao_anciao', nome:'Dragão Ancião', categoria:'lendarios', raridade:'muito_raro', icone:'🔥',
    descricao:'O mais antigo dos dragões: um chefe de várias fases.',
    habitat:'Território do Ancião.',
    frequencia:'Chefe único, exige preparo para enfrentar.' },
  { id:'ovo_dragao', nome:'Ovo de Dragão', categoria:'lendarios', raridade:'muito_raro', icone:'🥚',
    descricao:'Chocado no ninho da dragoa, no topo das ilhas flutuantes.',
    habitat:'Ninho nas ilhas flutuantes.',
    frequencia:'No máximo 3 ovos por vez, num lugar de difícil acesso.' },
  { id:'obscuron', nome:'Obscuron', categoria:'lendarios', raridade:'muito_raro', icone:'👑',
    descricao:'Senhor do castelo nas nuvens. Poucos chegam perto do trono.',
    habitat:'Castelo nas nuvens.',
    frequencia:'Único, num castelo flutuante bem acima do chão.' },
  // ===================================================================
  // Decisões do usuário (18-9-26): meta 25/50 mantida; entram malignos,
  // variantes de lobo/elefante, NPCs da vila e Lumi. Raridades:
  //  - malignos: gradiente por dificuldade de combate (mesma chance de nascer);
  //  - lobos (5 pelagens extras) Incomum; elefantes (2 variantes) Rara;
  //  - NPCs da vila Comum (encontro garantido, como o Sr. Rufino); Lumi Rara.
  // ===================================================================
  // ---- MALIGNOS (categoria criaturas) ----
  { id:'maligno_sussurrador', nome:'Sussurrador', categoria:'criaturas', raridade:'comum', icone:'📢',
    descricao:'Notícias falsas e desinformação espalhadas propositalmente na internet.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('baixa, ataque direto') },
  { id:'maligno_verme', nome:'Verme de Dados', categoria:'criaturas', raridade:'comum', icone:'💽',
    descricao:'Programas maliciosos que se espalham sozinhos entre computadores e arquivos.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('baixa, ataque direto') },
  { id:'maligno_virus', nome:'Vírus de Código', categoria:'criaturas', raridade:'comum', icone:'🧬',
    descricao:'Programas que se anexam a arquivos legítimos e se espalham quando o arquivo é executado.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('baixa, ataque direto') },
  { id:'maligno_sombra', nome:'Sombra-Isca', categoria:'criaturas', raridade:'incomum', icone:'🎣',
    descricao:'Golpes que imitam algo confiável (banco, loja, prêmio) para roubar dados ou dinheiro.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('média, golpeia e recua') },
  { id:'maligno_enxame', nome:'Enxame Spam-bot', categoria:'criaturas', raridade:'incomum', icone:'🪲',
    descricao:'Robôs automatizados que agem em massa: fracos sozinhos, mas em grupo sobrecarregam sistemas.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('média, rápido e em bando') },
  { id:'maligno_zumbi', nome:'Zumbi Digital', categoria:'criaturas', raridade:'incomum', icone:'🖥️',
    descricao:'Um aparelho infectado que passa a obedecer ordens remotas de um invasor, sem o dono perceber.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('média, persistente') },
  { id:'maligno_robo_defeituoso', nome:'Robô Defeituoso', categoria:'criaturas', raridade:'incomum', icone:'🤖',
    descricao:'Um erro de programação (bug) que faz um programa se comportar de forma inesperada.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('média, movimento errático') },
  { id:'maligno_trojano', nome:'Cavalo de Troia', categoria:'criaturas', raridade:'raro', icone:'🎁',
    descricao:'Programas que se disfarçam de algo útil ou desejável para enganar a vítima a instalá-los.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('alta, golpeia com preparo e recua') },
  { id:'maligno_ransomware', nome:'Ransomware', categoria:'criaturas', raridade:'raro', icone:'🔒',
    descricao:'Programas que sequestram arquivos ou sistemas e cobram resgate para liberar de volta.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('alta, golpe lento e pesado') },
  { id:'maligno_aranha_dados', nome:'Aranha de Dados', categoria:'criaturas', raridade:'raro', icone:'🕷️',
    descricao:'Programas que vasculham a internet juntando dados pessoais sem pedir autorização.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('alta, rápida e ataca pelos lados') },
  { id:'maligno_cavaleiro_sombrio', nome:'Cavaleiro Sombrio', categoria:'criaturas', raridade:'muito_raro', icone:'🗡️',
    descricao:'Uma área escondida da internet, acessível só com ferramentas especiais, usada por criminosos digitais.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('muito alta, perseguição veloz e golpes rápidos') },
  { id:'maligno_golem_codigo', nome:'Golem de Código', categoria:'criaturas', raridade:'muito_raro', icone:'🗿',
    descricao:'Uma técnica que aproveita uma falha de segurança conhecida em um sistema para invadi-lo.',
    habitat:'Mundo aberto; mais numerosos à noite e em invasões.',
    frequencia:_albMalFreq('muito alta, golpe demorado e muito pesado') },
  // ---- VARIANTES DE LOBO (categoria fauna, Incomum) ----
  { id:'lobo_negro', nome:'Lobo Negro', categoria:'fauna', raridade:'incomum', icone:'🐺',
    descricao:'Pelagem escura como a noite e olhos vermelhos brilhantes.',
    habitat:'Montanhas e florestas densas.',
    frequencia:'Cada matilha sorteia 1 de 6 pelagens (esta é 1 em 6). ~10% dos territórios fora do mapa têm uma matilha.' },
  { id:'lobo_avermelhado', nome:'Lobo Avermelhado', categoria:'fauna', raridade:'incomum', icone:'🐺',
    descricao:'Pelo cor de ferrugem e olhos âmbar, sempre atento ao território.',
    habitat:'Montanhas e florestas densas.',
    frequencia:'Cada matilha sorteia 1 de 6 pelagens (esta é 1 em 6). ~10% dos territórios fora do mapa têm uma matilha.' },
  { id:'lobo_artico', nome:'Lobo Ártico', categoria:'fauna', raridade:'incomum', icone:'🐺',
    descricao:'Pelagem clara e olhos azuis, com cara de quem nasceu para o frio.',
    habitat:'Montanhas e florestas densas.',
    frequencia:'Cada matilha sorteia 1 de 6 pelagens (esta é 1 em 6). ~10% dos territórios fora do mapa têm uma matilha.' },
  { id:'lobo_prata', nome:'Lobo Prata', categoria:'fauna', raridade:'incomum', icone:'🐺',
    descricao:'Pelo prateado que reluz ao luar e olhos violeta.',
    habitat:'Montanhas e florestas densas.',
    frequencia:'Cada matilha sorteia 1 de 6 pelagens (esta é 1 em 6). ~10% dos territórios fora do mapa têm uma matilha.' },
  { id:'lobo_branco', nome:'Lobo Branco', categoria:'fauna', raridade:'incomum', icone:'🐺',
    descricao:'Pelo branco-creme e olhos azuis; some fácil em paisagens claras.',
    habitat:'Montanhas e florestas densas.',
    frequencia:'Cada matilha sorteia 1 de 6 pelagens (esta é 1 em 6). ~10% dos territórios fora do mapa têm uma matilha.' },
  // ---- VARIANTES DE ELEFANTE (categoria fauna, Rara) ----
  { id:'elefante_floresta', nome:'Elefante da Floresta', categoria:'fauna', raridade:'raro', icone:'🐘',
    descricao:'Pele mais escura e acinzentada. Anda em manada e protege os seus.',
    habitat:'Savanas e florestas.',
    frequencia:'Só ~10% dos territórios fora do mapa fixo têm uma manada; cada manada sorteia 1 de 3 variantes (esta é 1 em 3).' },
  { id:'elefante_claro', nome:'Elefante Claro', categoria:'fauna', raridade:'raro', icone:'🐘',
    descricao:'Pele clara e marfim brilhante. Calmo, mas nunca esquece quem fere a manada.',
    habitat:'Savanas e florestas.',
    frequencia:'Só ~10% dos territórios fora do mapa fixo têm uma manada; cada manada sorteia 1 de 3 variantes (esta é 1 em 3).' },
  // ---- NPCs DA VILA (categoria personagens, Comum) ----
  { id:'professor_marcos', nome:'Professor Marcos', categoria:'personagens', raridade:'comum', icone:'👨‍🏫',
    descricao:'Ensina sobre os portais e as 4 competências da BNCC. Para ele, o conhecimento ilumina a escuridão.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'ferreiro_joao', nome:'Ferreiro João', categoria:'personagens', raridade:'comum', icone:'⚒️',
    descricao:'Forja armas e defesas na Oficina. Garante que o Antivírus é eficaz contra Malwares.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'vigia_pedro', nome:'Vigia Pedro', categoria:'personagens', raridade:'comum', icone:'💂',
    descricao:'Faz a ronda da vila e avisa: à noite, os NFTs malignos aparecem. Fique perto das fogueiras.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'bibliotecaria_ana', nome:'Bibliotecária Ana', categoria:'personagens', raridade:'comum', icone:'📚',
    descricao:'Guarda a história dos portais. Acredita que a sabedoria está nos livros.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'curandeira_maria', nome:'Curandeira Maria', categoria:'personagens', raridade:'comum', icone:'🩹',
    descricao:'Cuida da mente e do corpo de quem vive na vila. Nunca sai sem uma poção de proteção.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'prefeita_lucia', nome:'Prefeita Lúcia', categoria:'personagens', raridade:'comum', icone:'🏛️',
    descricao:'Lidera a vila e recebe todos de braços abertos. Diz que, juntos, somos mais fortes contra a desinformação.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'astronoma_helena', nome:'Astrônoma Helena', categoria:'personagens', raridade:'comum', icone:'🔭',
    descricao:'Observa o céu e compara o ciclo do dia e da noite com a vida: tem altos e baixos.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'pedrinho', nome:'Pedrinho', categoria:'personagens', raridade:'comum', icone:'👦',
    descricao:'Criança curiosa que acredita que o conhecimento vence qualquer monstruosidade.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'aninha', nome:'Aninha', categoria:'personagens', raridade:'comum', icone:'👧',
    descricao:'Criança que jura que há um cofre cheio de moedas escondido na floresta.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'lucas', nome:'Lucas', categoria:'personagens', raridade:'comum', icone:'🧒',
    descricao:'Criança animada que conhece um atalho para o portal do Norte e adora esconde-esconde.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'sofia', nome:'Sofia', categoria:'personagens', raridade:'comum', icone:'🎀',
    descricao:'Criança que vê a vila crescer a cada dia, com novas pessoas chegando para aprender.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  { id:'vova_clara', nome:'Vovó Clara', categoria:'personagens', raridade:'comum', icone:'👵',
    descricao:'Sábia moradora da vila. Ensina que uma fogueira acesa afasta os malignos e que o conhecimento aquece e ilumina.',
    habitat:'Vila central do HUB.',
    frequencia:'Morador fixo da vila: encontro garantido ao conversar.' },
  // ---- COMPANHEIRA (categoria personagens, Rara) ----
  { id:'lumi', nome:'Lumi', categoria:'personagens', raridade:'raro', icone:'🐞',
    descricao:'A joaninha mágica que voa ao seu lado e acompanha o explorador em toda a aventura.',
    habitat:'Sempre ao lado do jogador.',
    frequencia:'Companheira sempre presente (encontro garantido). Raridade Rara por escolha do usuário, pelo valor especial dela, não por probabilidade.' },
  // ===================================================================
  // Antes não tinham figurinha. Descoberta feita por atualizarDeteccaoAlbumCavernaInterior()
  // (dentro da caverna o bloco do HUB que chama atualizarDeteccaoAlbumSeres não roda).
  // Raridades são PROPOSTA (mudar aqui é só trocar o texto de `raridade`).
  // ===================================================================
  { id:'morcego', nome:'Morcego', categoria:'fauna', raridade:'comum', icone:'🦇',
    descricao:'Vive pendurado nas bocas e nos túneis das cavernas. Foge de quem chega perto demais.',
    habitat:'Entradas e interior das cavernas.',
    frequencia:'Todas as cavernas têm morcegos, dentro e na boca de entrada.' },
  { id:'salamandra_magma', nome:'Salamandra de Magma', categoria:'criaturas', raridade:'incomum', icone:'🦎',
    descricao:'Rasteja pelo chão quente das cavernas e salta sobre quem entra no território dela. Some no magma e reaparece em outro ponto.',
    habitat:'Cavernas com conteúdo evolutivo (3 fixas do mapa + caverna vulcânica).',
    frequencia:'Nasce em toda caverna com conteúdo evolutivo; precisa entrar na caverna para encontrá-la.' },
  { id:'morcego_cristalino', nome:'Morcego Cristalino', categoria:'criaturas', raridade:'incomum', icone:'💎',
    descricao:'Morcego de asas de cristal que patrulha o teto e mergulha em picada sobre intrusos.',
    habitat:'Cavernas com conteúdo evolutivo.',
    frequencia:'Nasce em toda caverna com conteúdo evolutivo.' },
  { id:'pedregulho_vivo', nome:'Pedregulho Vivo', categoria:'criaturas', raridade:'incomum', icone:'🪨',
    descricao:'Uma pedra que parece dormir até você chegar perto. Depois de atacar fica atordoado, e é aí que apanha mais.',
    habitat:'Cavernas com conteúdo evolutivo.',
    frequencia:'Nasce em toda caverna com conteúdo evolutivo.' },
  { id:'lagarto_vulcanico', nome:'Lagarto Vulcânico', categoria:'criaturas', raridade:'incomum', icone:'🐉',
    descricao:'Lagarto de couro rachado que brilha como brasa e defende as galerias mais quentes.',
    habitat:'Cavernas com conteúdo evolutivo.',
    frequencia:'Nasce em toda caverna com conteúdo evolutivo.' },
  { id:'minhoca_magma', nome:'Minhoca de Magma', categoria:'criaturas', raridade:'raro', icone:'🪱',
    descricao:'Fica escondida sob o chão e emerge de repente, queimando tudo em volta antes de submergir. Só aparece quando decide surgir.',
    habitat:'Cavernas com conteúdo evolutivo.',
    frequencia:'Nasce escondida; só pode ser descoberta quando emerge perto do jogador.' },
  { id:'golem_nucleo', nome:'Golem do Núcleo', categoria:'criaturas', raridade:'muito_raro', icone:'🗿',
    descricao:'Guardião de rocha e magma do coração da caverna. Um só por caverna, e só desperta para quem já voltou lá antes.',
    habitat:'Cavernas com conteúdo evolutivo, a partir da 2ª visita.',
    frequencia:'Miniboss único por caverna; exige nível de ameaça da caverna ≥ 1 (2ª visita em diante).' }
];
const ALBUM_NPCS_VILA_IDS = ['sr_rufino','professor_marcos','ferreiro_joao','vigia_pedro','bibliotecaria_ana','curandeira_maria','prefeita_lucia','astronoma_helena','pedrinho','aninha','lucas','sofia','vova_clara'];
const ALBUM_ORDEM_RARIDADE = ['comum','incomum','raro','muito_raro'];
function albumListaOrdenada(){
  return PERSONAGENS_COLECIONAVEIS.map((d,i)=>({d,i}))
    .sort((a,b)=> (ALBUM_ORDEM_RARIDADE.indexOf(a.d.raridade) - ALBUM_ORDEM_RARIDADE.indexOf(b.d.raridade)) || (a.i - b.i))
    .map(x=>x.d);
}
// Raridade -> rótulo/estrelas/cor, usado no álbum e na animação de
// descoberta.
// níveis (comum..mitico) para os 4 do roadmap: Comum / Incomum / Rara /
// Muito Rara. Chaves: 'raro' mantida (Jacaré Fofoqueiro já a usa) com
// rótulo "Rara"; 'muito_raro' é nova. O save só guarda `encontrado`/
// datas/contagem (nunca a raridade), então nenhum save antigo quebra.
const RARIDADE_ALBUM_INFO = {
  comum:      { label: 'Comum',      estrelas: 1, cor: '#90A4AE' },
  incomum:    { label: 'Incomum',    estrelas: 2, cor: '#3DDC97' },
  raro:       { label: 'Rara',       estrelas: 3, cor: '#42A5F5' },
  muito_raro: { label: 'Muito Rara', estrelas: 4, cor: '#a855f7' }
};
const TOTAL_ESTRELAS_RARIDADE_ALBUM = 4;
// automáticas (lobo, dragão...) podem acontecer com perigo por perto, e o
// cartão cobre a tela SEM pausar o jogo — então a figurinha é registrada na
// hora (toast), mas o cartão só abre quando estiver seguro. Ver
// atualizarDeteccaoAlbumSeres().
const FILA_CARTOES_ALBUM_PENDENTES = [];
function obterDefinicaoPersonagem(id){
  return PERSONAGENS_COLECIONAVEIS.find(p => p.id === id) || null;
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const MAX_MALIGNOS_DIA = 30;
const RAIO_SPAWN_MALIGNO = 30;
const RAIO_FOGUEIRA = 12;
// Fonte única de verdade para "é noite o suficiente para haver Sombras
// Digitais" — antes existiam DUAS definições de noite (faseAtual, com
// limiares 19.5/5.5, e uma variável local `isNoite` em atualizarMalignos,
// com limiares 20/6), que causavam uma janela de ~30min por lado em que o
// loop achava que era noite mas a função de spawn recusava (ou vice-versa).
// =====================================================================
// FASE 3.3 — PERFIS TÁTICOS DOS MALIGNOS (sem segunda IA)
// =====================================================================
// Cada subtipo continua usando a MESMA máquina existente:
// patrulha -> alerta -> hostil, reação de dano, preparação de ataque,
// cooldown e pipeline universal de dano. O perfil abaixo só calibra
// parâmetros e acrescenta pequenas decisões dentro desses estados.
// Assim há variedade real sem criar uma segunda IA paralela.
//
// Princípio de balanceamento:
// - "variedade de IA": aproximação, distância preferida, movimento lateral,
//   recuo e comportamento errático.
// - "dificuldade tática": preparação/cooldown e velocidade de perseguição.
// - dano e HP NÃO são alterados aqui.
// A implementação já reutiliza os três estados existentes (patrulha/alerta/hostil),
// a reação ao dano, o preparo/cancelamento de ataque e a remoção por morte.
// Os perfis abaixo são a diferenciação tática por subtipo; nenhum novo sistema
// paralelo de IA, HP, dano ou respawn é criado nesta etapa.
const PERFIS_COMBATE_MALIGNOS = Object.freeze({
  sussurrador:       { alerta:20, hostil:8,  perseguicao:0.90, alertaMov:0.45, preparo:0.50, cooldown:2.20, distanciaPreferida:2.25, recuaPerto:true },
  verme:             { alerta:20, hostil:8,  perseguicao:1.00, alertaMov:0.50, preparo:0.46, cooldown:2.00 },
  sombra:            { alerta:21, hostil:8,  perseguicao:0.95, alertaMov:0.48, preparo:0.44, cooldown:2.00, distanciaPreferida:2.20, recuaAposGolpe:true },
  enxame:            { alerta:22, hostil:8, perseguicao:1.45, alertaMov:0.65, preparo:0.30, cooldown:1.55, distanciaPreferida:2.35, lateral:0.55 },
  virus:             { alerta:20, hostil:8, perseguicao:1.10, alertaMov:0.55, preparo:0.40, cooldown:1.90 },
  trojano:           { alerta:18, hostil:7, perseguicao:0.85, alertaMov:0.42, preparo:0.50, cooldown:2.20, distanciaPreferida:2.30, recuaAposGolpe:true },
  ransomware:        { alerta:19, hostil:7, perseguicao:0.72, alertaMov:0.40, preparo:0.58, cooldown:2.40, distanciaPreferida:2.35 },
  zumbi:             { alerta:19, hostil:8, perseguicao:0.92, alertaMov:0.45, preparo:0.55, cooldown:2.30 },
  robo_defeituoso:   { alerta:21, hostil:8, perseguicao:1.05, alertaMov:0.50, preparo:0.38, cooldown:1.85, erratico:true },
  cavaleiro_sombrio: { alerta:22, hostil:8, perseguicao:1.35, alertaMov:0.62, preparo:0.34, cooldown:1.70 },
  aranha_dados:      { alerta:22, hostil:8, perseguicao:1.15, alertaMov:0.58, preparo:0.40, cooldown:1.80, distanciaPreferida:2.20, lateral:0.75 },
  golem_codigo:      { alerta:20, hostil:8, perseguicao:0.78, alertaMov:0.40, preparo:0.65, cooldown:2.70 }
});
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function calcularZonaPressaoMaligno(ent, aliadosHostis, distAvatar){
  const qtd = Math.min(3, aliadosHostis.length);
  const papel = ent.ia?.papelGrupoCombate || 'linha';
  const proximidade = Math.max(0, 1 - distAvatar / 7);
  const pressao = Math.min(1, qtd * 0.28 + proximidade * 0.42);
  if (papel === 'flanqueador') return 1 + pressao * 0.10;
  if (papel === 'suporte') return 1 - pressao * 0.08;
  return 1 + pressao * 0.04;
}
// Reforça somente a repulsão já existente quando vários hostis ocupam
// o mesmo espaço imediato; não cria alvo, HP, dano ou uma nova IA.
function calcularDescongestionamentoFormacao(ent, aliadosHostis){
  const papel = ent.ia?.papelGrupoCombate || 'linha';
  const congestionados = aliadosHostis.filter(aliado => aliado.d < 1.6).length;
  if (!congestionados) return 1;
  const base = Math.min(1, congestionados * 0.28);
  if (papel === 'flanqueador') return 1 + base * 0.22;
  if (papel === 'suporte') return 1 + base * 0.14;
  return 1 + base * 0.18;
}
// Pequeno ajuste de posicionamento dentro da coordenação já existente.
// Não cria estado novo nem altera HP/dano: cada papel recebe apenas um
// deslocamento lateral/recuo muito limitado para reduzir cruzamento entre
// aliados e manter três corredores legíveis de aproximação.
function aplicarCorredorFormacaoMaligno(ent, aliadosHostis, avatarPos, delta){
  const ia = ent && ent.ia;
  const pos = ent && ent.obj && ent.obj.position;
  if(!ia || !pos || !aliadosHostis || aliadosHostis.length === 0) return;
  const papel = ia.papelGrupoCombate || 'linha';
  if(papel !== 'linha' && papel !== 'flanqueador' && papel !== 'suporte') return;
  const dir = new THREE.Vector3().subVectors(avatarPos, pos);
  dir.y = 0;
  const len = dir.length();
  if(len < 0.01) return;
  dir.normalize();
  const lateral = new THREE.Vector3(-dir.z, 0, dir.x);
  const sinal = (String(ent.uid || '').slice(-1).charCodeAt(0) % 2 === 0) ? 1 : -1;
  const intensidade = Math.min(0.14, delta * 0.42);
  if(papel === 'flanqueador'){
    // Abre o corredor lateral sem afastar o inimigo demais do combate.
    pos.x += lateral.x * intensidade * sinal;
    pos.z += lateral.z * intensidade * sinal;
  } else if(papel === 'suporte'){
    // Mantém uma faixa um pouco mais externa, preservando a linha de frente.
    const distanciaSegura = 3.0;
    if(len < distanciaSegura){
      pos.x -= dir.x * intensidade * 0.8;
      pos.z -= dir.z * intensidade * 0.8;
    }
  } else {
    // Linha ocupa o corredor central, mas recebe uma correção mínima quando
    // está praticamente sobre um aliado, evitando empilhamento persistente.
    const aliadoMuitoPerto = aliadosHostis.find(a => a.d < 1.35);
    if(aliadoMuitoPerto){
      const afast = new THREE.Vector3().subVectors(pos, aliadoMuitoPerto.ent.obj.position);
      afast.y = 0;
      if(afast.lengthSq() > 0.0001){
        afast.normalize();
        pos.x += afast.x * intensidade * 0.75;
        pos.z += afast.z * intensidade * 0.75;
      }
    }
  }
}
// Atua somente no deslocamento e reutiliza os papéis hostis existentes.
function calcularReservaEspacialFormacao(ent, aliadosHostis, distAvatar){
  const papel = ent.ia?.papelGrupoCombate || 'linha';
  const proximos = Math.min(3, aliadosHostis.length);
  const proximidade = Math.max(0, Math.min(1, 1 - distAvatar / 6));
  const reserva = proximos * 0.08 + proximidade * 0.08;
  if (papel === 'flanqueador') return 1 + reserva * 0.35;
  if (papel === 'suporte') return 1 - reserva * 0.25;
  return 1;
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const NUM_ERRANTES_BASE = 6;
const NUM_ERRANTES_POR_NIVEL = 0.5; // teto sobe com a progressão do jogador, conforme pedido original
const MAX_ERRANTES_TETO = 20; // trava de performance para esta etapa; pedido original citava até 50 — revisar quando o combate real existir
const RAIO_PERCEPCAO_ERRANTE = 22;
const RAIO_SAIR_PERSEGUICAO_ERRANTE = RAIO_PERCEPCAO_ERRANTE * 1.4;
const RAIO_ATAQUE_ERRANTE = 2.2;
const DANO_ERRANTE_ALIENADO = 2; // HP/seg, valor pedido explicitamente pelo usuário para o zumbi básico
const FRASES_ERRANTE = ['Isso é mentira!', 'Não acredito!', 'Já sabia...', 'Fake news!', 'Não preciso aprender...'];
// ============================================================
// SISTEMA DE ERRANTES — Etapa 5: 5 variantes extras
// ============================================================
// Cada variante nova tem UMA mecânica própria (tema alfabetização
// midiática), mesmo espírito do Alienado (Etapa 1), e modelo 3D PRÓPRIO
// (pedido explícito do usuário: não reaproveitar o modelo base só com cor
// diferente — ver criarModeloErrantePorVariante mais abaixo). Pesos de
// sorteio no spawn: Alienado continua o mais comum (metade dos spawns);
// as 5 extras dividem a outra metade igualmente.
const VARIANTES_ERRANTES_EXTRAS = ['conspiracionista', 'toxico', 'blob', 'fantasma', 'corruptor'];
const PESO_SPAWN_ALIENADO = 0.5; // demais 0.5 dividido igualmente entre as 5 extras (0.1 cada)
// --- Conspiracionista: anda errático e "recruta" Alienados próximos,
// dando um buff temporário de velocidade neles (pedido do usuário) ---
const DANO_ERRANTE_CONSPIRACIONISTA = 2;
const RAIO_BUFF_CONSPIRACIONISTA = 9;
const FATOR_BUFF_VELOCIDADE_CONSPIRACIONISTA = 1.4;
const DURACAO_BUFF_VELOCIDADE_CONSPIRACIONISTA = 3; // segundos, renovado enquanto o Conspiracionista fica por perto
const INTERVALO_PULSO_BUFF_CONSPIRACIONISTA = 1.5; // segundos entre "pulsos" de recrutamento
// --- Tóxico: ataque à distância (cospe) que deixa uma poça de dano no
// chão, em vez de contato corpo a corpo (pedido do usuário) ---
const DANO_ERRANTE_TOXICO_CONTATO = 1; // bem baixo — a ameaça real é a poça, não o contato
const RAIO_ATAQUE_TOXICO = 9; // bem maior que RAIO_ATAQUE_ERRANTE — ataca de longe
const COOLDOWN_CUSPE_TOXICO = 2.6;
const RAIO_POCA_TOXICA = 2.4;
const DANO_POCA_TOXICA_POR_SEG = 4; // aplicado em ticks de 1s, ver atualizarPocasToxicas
const DURACAO_POCA_TOXICA = 6; // segundos até a poça sumir
// --- Blob: bem mais HP, bem mais lento, e ao morrer se divide em 2
// mini-blobs mais fracos (pedido do usuário) ---
const HP_BLOB = 260;
const VELOCIDADE_BLOB_MIN = 0.7, VELOCIDADE_BLOB_MAX = 0.95; // bem abaixo do 1.5-1.9 padrão
const DANO_ERRANTE_BLOB = 3;
const NUM_MINIBLOBS_AO_MORRER = 2;
const HP_MINIBLOB = 45;
const FATOR_ESCALA_MINIBLOB = 0.55;
// --- Fantasma: semi-transparente, atravessa obstáculos (zona segura de
// casas/ocas) e só persegue de verdade durante a "noite fechada" (janela
// mais estreita que a noite inteira usada pro spawn) — pedido do usuário ---
const OPACIDADE_FANTASMA = 0.45;
const DANO_ERRANTE_FANTASMA = 2;
// --- Corruptor: prioriza atacar NPCs de aldeia (não o jogador) pra
// "corromper", com dano maior que o Alienado nos NPCs (pedido do usuário,
// "igual à ameaça de Errante em NPC já existente" — reaproveita
// aplicarDanoNpcErrante(), só com um valor de dano próprio) ---
const DANO_CORRUPTOR_NPC = 14; // bem acima do DANO_ERRANTE_NPC padrão (8)
const DANO_ERRANTE_CORRUPTOR_JOGADOR = 2;//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function _csE4CriarGrade(dados, passo){
  const h = passo || 2, R = 0, idx = new Map(), X = [], Y = [], Z = [];
  const OFF = 4096, A = 8192 * 8192, B = 8192;
  const chave = (ix, iy, iz) => (iy + OFF) * A + (iz + OFF) * B + (ix + OFF);
  dados.trechos.forEach(function(t){
    const x0 = t.cx - t.hw + R, x1 = t.cx + t.hw - R, z0 = t.cz - t.hl + R, z1 = t.cz + t.hl - R, y0 = t.cy - t.hh + R, y1 = t.cy + t.hh - R;
    if(!(x1 >= x0 && z1 >= z0 && y1 >= y0)) return;
    for(let ix = Math.ceil(x0 / h - 1e-9); ix <= Math.floor(x1 / h + 1e-9); ix++) for(let iz = Math.ceil(z0 / h - 1e-9); iz <= Math.floor(z1 / h + 1e-9); iz++) for(let iy = Math.ceil(y0 / h - 1e-9); iy <= Math.floor(y1 / h + 1e-9); iy++){
      const k = chave(ix, iy, iz); if(!idx.has(k)){ idx.set(k, X.length); X.push(ix); Y.push(iy); Z.push(iz); }
    }
  });
  return { h: h, idx: idx, X: Int32Array.from(X), Y: Int32Array.from(Y), Z: Int32Array.from(Z), n: X.length, chave: chave };
}
function _csE4Campo(grade, dados, bolsoes){
  const n = grade.n, h = grade.h, dist = new Float64Array(n).fill(Infinity), fonte = new Uint8Array(n);
  const heap = [], push = function(d, i){ heap.push([d, i]); let c = heap.length - 1; while(c > 0){ const p = (c - 1) >> 1; if(heap[p][0] <= heap[c][0]) break; const t = heap[p]; heap[p] = heap[c]; heap[c] = t; c = p; } };
  const pop = function(){ const top = heap[0], last = heap.pop(); if(heap.length){ heap[0] = last; let c = 0; for(;;){ let l = 2 * c + 1, r = l + 1, m = c; if(l < heap.length && heap[l][0] < heap[m][0]) m = l; if(r < heap.length && heap[r][0] < heap[m][0]) m = r; if(m === c) break; const t = heap[m]; heap[m] = heap[c]; heap[c] = t; c = m; } } return top; };
  for(let i = 0; i < n; i++){
    const x = grade.X[i] * h, y = grade.Y[i] * h, z = grade.Z[i] * h;
    for(let q = 0; q < bolsoes.length; q++){ const b = bolsoes[q]; if(y >= b.ySuperficie - h / 2 && y <= b.cy + b.hh + h / 2 && Math.abs(x - b.cx) <= b.hw + h / 2 && Math.abs(z - b.cz) <= b.hl + h / 2)   /* tolerância de meio voxel: bolsão fino (1 u) não pode ficar sem fonte */{ fonte[i] = 1; dist[i] = 0; push(0, i); break; } }
  }
  const viz = []; for(let dx = -1; dx <= 1; dx++) for(let dy = -1; dy <= 1; dy++) for(let dz = -1; dz <= 1; dz++) if(dx || dy || dz) viz.push([dx, dy, dz, Math.hypot(dx, dy, dz) * h]);
  while(heap.length){
    const e = pop(), d = e[0], i = e[1]; if(d > dist[i]) continue;
    for(let q = 0; q < viz.length; q++){
      const v = viz[q], j = grade.idx.get(grade.chave(grade.X[i] + v[0], grade.Y[i] + v[1], grade.Z[i] + v[2])); if(j === undefined) continue;
      const nd = d + v[3]; if(nd < dist[j]){ dist[j] = nd; push(nd, j); }
    }
  }
  return { dist: dist, fonte: fonte };
}
// Estatística da água (voxels que NÃO são ar de nenhum bolsão da lista `todos`): pior distância, p95 e % acima de cada limite.
function _csE4Estat(grade, campo, limites){
  const v = []; let alem = 0, nAgua = 0, inalc = 0;
  for(let i = 0; i < grade.n; i++){ if(campo.fonte[i]) continue; nAgua++; const d = campo.dist[i]; if(!isFinite(d)){ inalc++; continue; } v.push(d); }
  v.sort(function(a, b){ return a - b; });
  const r = { agua: nAgua, inalcancaveis: inalc, pior: v.length ? +v[v.length - 1].toFixed(1) : 0, p95: v.length ? +v[Math.floor(v.length * 0.95)].toFixed(1) : 0, mediana: v.length ? +v[Math.floor(v.length / 2)].toFixed(1) : 0 };
  Object.keys(limites).forEach(function(k){ let c = 0; for(let i = 0; i < v.length; i++) if(v[i] > limites[k]) c++; r['acima_' + k] = nAgua ? +(100 * (c + inalc) / nAgua).toFixed(2) : 0; });
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const FLAG_ARENA_CHEFES_V375 = !/[?&]arenaChefes=off/.test(location.search);
const ARENA_CHEFES_CFG = Object.freeze({ raio: 24, spawn: Object.freeze({ x: 0, z: 17 }), arenaIA: Object.freeze({ ok: true, x: 0, z: -2, y: 0, raio: 14 }) });
const ARENA_CHEFES_REGISTRO = Object.freeze([
  { id: 'guardiao-florido', nome: 'Guardião Florido', titulo: 'Guardião do Vale das Flores', regiao: 'vale-das-flores', icone: '🌸', categoria: 'hub', pronto: true, motivoPendente: null, etapa: 3, cfgGlobal: 'HUB_FLORIDO_CFG' },
  { id: 'guardiao-dos-ventos', nome: 'Guardião dos Ventos', titulo: 'Guardião dos Penhascos do Vento', regiao: 'penhascos-do-vento', icone: '🌬️', categoria: 'hub', pronto: true, motivoPendente: null, etapa: 4, cfgGlobal: 'HUB_GVENTOS_CFG' },
  { id: 'guardiao-das-raizes', nome: 'Guardião das Raízes', titulo: 'Guardião da Floresta das Raízes', regiao: 'floresta-das-raizes', icone: '🌳', categoria: 'hub', pronto: true, motivoPendente: null, etapa: 4, cfgGlobal: 'HUB_GRAIZES_CFG' },
  { id: 'guardiao_do_recife', nome: 'Guardião do Recife', titulo: 'Miniboss do Oceano', regiao: 'oceano', icone: '🪸', categoria: 'oceano', pronto: false, motivoPendente: 'Núcleo OC9c-1 depende de nadador, oxigênio e layout do oceano (adaptador na Etapa 5).', etapa: 5, cfgGlobal: null },
  { id: 'serpente_das_correntes', nome: 'Serpente das Correntes', titulo: 'Miniboss do Oceano', regiao: 'oceano', icone: '🐍', categoria: 'oceano', pronto: false, motivoPendente: 'Idem Guardião do Recife (Etapa 5).', etapa: 5, cfgGlobal: null },
  { id: 'colosso_coralino', nome: 'Colosso Coralino', titulo: 'Miniboss do Oceano', regiao: 'oceano', icone: '🦀', categoria: 'oceano', pronto: false, motivoPendente: 'Idem Guardião do Recife (Etapa 5).', etapa: 5, cfgGlobal: null },
  { id: 'guardiao_abissal', nome: 'Guardião Abissal', titulo: 'Miniboss do Oceano', regiao: 'oceano', icone: '🌊', categoria: 'oceano', pronto: false, motivoPendente: 'Idem Guardião do Recife (Etapa 5).', etapa: 5, cfgGlobal: null },
  { id: 'guardiao-do-abismo', nome: 'Guardião do Abismo Cristalino', titulo: 'Chefe das Cavernas Submersas', regiao: 'cavernas-submersas', icone: '💎', categoria: 'caverna', pronto: false, motivoPendente: 'Depende da caverna procedural, bolsões e CS6.2 (adaptador maior, Etapa 5).', etapa: 5, cfgGlobal: null },
  { id: 'dragao-anciao', nome: 'Dragão Ancião', titulo: 'Senhor do Céu', regiao: 'ceu', icone: '🐉', categoria: 'ceu', pronto: false, motivoPendente: 'IA ainda não auditada e acoplada ao mundo do HUB (Etapa 6).', etapa: 6, cfgGlobal: null },
  { id: 'obscuron', nome: 'Obscuron', titulo: 'Senhor do Castelo', regiao: 'castelo', icone: '👁️', categoria: 'castelo', pronto: false, motivoPendente: 'IA ainda não auditada e presa ao castelo do HUB (Etapa 6).', etapa: 6, cfgGlobal: null }
].map(function(d){ return Object.freeze(d); }));
const ARENA_CHEFES = { dentro: false, cena: null, sessao: null, erro: null, entradas: 0, saidas: 0, ultimoMotivo: null, chefeId: null, versao: 'arena.03', etapa: 3 };
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const FLAG_COMBATE_V375 = (function(){ try{ return new URLSearchParams(location.search).get('combateV375') !== 'off'; }catch(e){ return true; } })();
function _flagArmaV375(nome){ try{ return new URLSearchParams(location.search).get(nome) !== 'off'; }catch(e){ return true; } }
const CV375_ESTADOS = Object.freeze(['ocioso', 'preparando', 'atacando', 'recuperando', 'habilidade', 'dano', 'esquiva', 'aereo']);
/* Transições permitidas (origem -> destinos). 'esquiva' e 'aereo' são estados de movimento derivados; dano interrompe qualquer golpe. */
const CV375_TRANS = Object.freeze({
  ocioso:      Object.freeze(['preparando', 'atacando', 'habilidade', 'dano', 'esquiva', 'aereo']),
  preparando:  Object.freeze(['atacando', 'ocioso', 'dano', 'esquiva']),
  atacando:    Object.freeze(['recuperando', 'preparando', 'dano', 'ocioso']),
  recuperando: Object.freeze(['ocioso', 'preparando', 'atacando', 'habilidade', 'dano', 'esquiva', 'aereo']),
  habilidade:  Object.freeze(['recuperando', 'ocioso', 'dano']),
  dano:        Object.freeze(['ocioso', 'recuperando', 'esquiva', 'aereo']),
  esquiva:     Object.freeze(['ocioso', 'preparando', 'atacando', 'dano', 'aereo']),
  aereo:       Object.freeze(['ocioso', 'preparando', 'atacando', 'habilidade', 'dano', 'esquiva'])
});
/* Config de arma por id. Tempos em segundos: preparo (antes da janela), janela [abre, fecha) medida a partir do início do golpe,
   recuperacao (depois do fim da janela), cooldown (mínimo entre golpes; também grava em ataqueCooldown). `maxAlvos` limita acertos por golpe.
   `familia` = família de maestria EXISTENTE (corpo/distancia) — domínio da E8 estende isso, não cria XP novo. Valores ASSUMIDOS (calibrar nas E3–E6). */
const CONFIG_ARMAS_V375 = {
  arma_espada_ninja:    { nome: 'Espada Ninja',       familia: 'corpo',     flag: 'armaEspadaNinja',    preparo: 0.05, janelaIni: 0.05, janelaFim: 0.22, recuperacao: 0.18, cooldown: 0.30, maxAlvos: 3, danoBase: 3, alcance: 3.2 },
  arma_martelo_impacto: { nome: 'Martelo de Impacto', familia: 'corpo',     flag: 'armaMarteloImpacto', preparo: 0.30, janelaIni: 0.30, janelaFim: 0.42, recuperacao: 0.45, cooldown: 0.95, maxAlvos: 8, danoBase: 6, alcance: 3.0 },
  arma_arco_energetico: { nome: 'Arco Energético',    familia: 'distancia', flag: 'armaArcoEnergetico', preparo: 0.10, janelaIni: 0.10, janelaFim: 0.16, recuperacao: 0.20, cooldown: 0.45, maxAlvos: 1, danoBase: 3, alcance: 60 },
  arma_manopla_energia: { nome: 'Manopla de Energia', familia: 'corpo',     flag: 'armaManoplaEnergia', preparo: 0.15, janelaIni: 0.15, janelaFim: 0.30, recuperacao: 0.25, cooldown: 0.70, maxAlvos: 4, danoBase: 2, alcance: 12 }
};
function _cv375ConfigValida(c){
  return !!c && [c.preparo, c.janelaIni, c.janelaFim, c.recuperacao, c.cooldown, c.maxAlvos].every(Number.isFinite)
    && c.janelaIni >= 0 && c.janelaFim > c.janelaIni && c.recuperacao >= 0 && c.cooldown >= 0 && c.maxAlvos >= 1 && c.preparo <= c.janelaIni;
}
const COMBATE_V375 = {
  versao: 'v375.52-E2', ativo: FLAG_COMBATE_V375,
  estado: 'ocioso', tEstado: 0, seq: 0, golpe: null, ultimoGolpe: null, tCooldown: 0,
  historico: [], rejeitadas: 0, golpesIniciados: 0, acertosRegistrados: 0, acertosDuplicadosBloqueados: 0, acertosForaDaJanela: 0
};
/* Config efetiva: arma habilitada = flag global ligada, flag da arma ligada e config válida. */
function configArmaV375(armaId){
  if(!COMBATE_V375.ativo) return null;
  const c = CONFIG_ARMAS_V375[armaId];
  if(!c || !_cv375ConfigValida(c) || !_flagArmaV375(c.flag)) return null;
  return c;
}
function registrarArmaV375(armaId, cfg){
  if(typeof armaId !== 'string' || !armaId || !_cv375ConfigValida(cfg)) return false;
  CONFIG_ARMAS_V375[armaId] = Object.assign({ flag: 'arma_' + armaId, familia: 'corpo', danoBase: 1, alcance: 3 }, cfg);
  return true;
}
function transicionarCombateV375(novo, motivo){
  const C = COMBATE_V375;
  if(CV375_ESTADOS.indexOf(novo) < 0) { C.rejeitadas++; return false; }
  if(novo === C.estado) return true;
  if(CV375_TRANS[C.estado].indexOf(novo) < 0) { C.rejeitadas++; return false; }
  C.historico.push({ de: C.estado, para: novo, motivo: motivo || '', t: +C.tEstado.toFixed(3) });
  if(C.historico.length > 40) C.historico.shift();
  C.estado = novo; C.tEstado = 0;
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const _M1_FUNCOES = ['solicitarPulo','atualizarFisicaPulo','atualizarAvatar','atualizarVoo','atualizarCamera','escolherVelocidadeInicialPulo','solicitarImpulsoNado','atualizarNadoAvatarSubmersaCS','atualizarNadoAvatarOceanoOC','obterImpulsoInicialPuloAvatar','obterGravidadePuloAvatar','obterCoyoteTimeAvatar','obterJumpBufferAvatar','obterAlturaVariavelAtivaAvatar','obterVelocidadeCaminhadaAvatar','obterMultiplicadorCorridaAvatar','obterGanhoAceleracaoChaoAvatar','obterArrastoChaoAvatar','tocarSomPuloAvatarWebAudio','atualizarBarraEscaladaUI'];
function _m1Existe(n){ try{ return typeof eval(n) === 'function'; }catch(e){ return false; } }
// Mapa do que foi LIDO no código (arquivo v375_62): linhas aproximadas e situação. "Validado" só com teste real; código existente NÃO = validado.
const _M1_MAPA = [
  { mec:'corrida/andar', onde:'atualizarAvatar ~60270–60340 (lerp velocidadeChaoAtual; ganho 0,35; arrasto 0,82)', teste:'PENDENTE (real)' },
  { mec:'salto normal + altura variável', onde:'solicitarPulo 58161; atualizarFisicaPulo 58249 (gravidade ×2,2 ao soltar)', teste:'PENDENTE (real)' },
  { mec:'impulso maior andando/correndo (×√1,2 / ×√2)', onde:'escolherVelocidadeInicialPulo 57968', teste:'PENDENTE (real)' },
  { mec:'duplo salto (MAX_PULOS_NO_AR=2)', onde:'solicitarPulo: 2º pedido no ar', teste:'PENDENTE (real)' },
  { mec:'coyote 0,12 s / jump buffer 0,15 s', onde:'solicitarPulo + atualizarFisicaPulo', teste:'PENDENTE (real)' },
  { mec:'wall jump', onde:'solicitarPulo (contatoEscaladaAtual) + impulso em atualizarAvatar ~60350', teste:'PENDENTE (real)' },
  { mec:'aterrissagem/squash/rolamento (impacto ≥16)', onde:'atualizarFisicaPulo ~58300–58320', teste:'PENDENTE (real)' },
  { mec:'voo', onde:'atualizarVoo 55957; ramo voando em atualizarAvatar ~60270', teste:'PENDENTE (real)' },
  { mec:'escalada/borda', onde:'escalando, agarradoBordaAtivo (atualizarFisicaPulo retorna cedo)', teste:'PENDENTE (real)' },
  { mec:'natação', onde:'nadando + solicitarImpulsoNado 58140; submersa/oceano tem funções próprias', teste:'PENDENTE (real)' },
  { mec:'câmera', onde:'atualizarCamera 58859', teste:'PENDENTE (real)' },
  { mec:'controles teclado/toque/gamepad', onde:'teclas[\' \'], segurandoBotaoPuloVoo, botaoPularToque', teste:'PENDENTE (real)' }
];
const _M1_CONFLITOS = [
  'Voo e salto: solicitarPulo não age em voo (voando), mas o botão de pulo vira "subir" (segurandoBotaoPuloVoo): um salto longo novo NÃO pode reusar esse botão em voo.',
  'Escalada/borda: atualizarFisicaPulo retorna cedo; qualquer salto novo precisa respeitar escalando/agarradoBordaAtivo.',
  'Wall jump usa pulosNoAr=MAX e impulso horizontal próprio (tempoImpulsoWallJump): um salto triplo/longo não pode zerar nem sobrepor esse impulso.',
  'Natação/submersa/oceano: solicitarPulo sai cedo (nadando, dentroDeSubmersa, dentroDoOceanoOC); novos saltos devem herdar essas saídas.',
  'Gelo (pousandoNoGelo) reduz atrito ×0,3; esquiva (esquivandoAgora) troca a direção alvo; rolamento de pouso (tempoRolamentoPouso) suspende o arrasto.',
  'Jump buffer re-dispara solicitarPulo ao pousar: um salto longo ligado ao buffer pode disparar sozinho (checar ao implementar).',
  'Alturas atuais são muito altas (parado ~20 m, correndo ~41 m; impulso 30, gravidade 22): "ajuste de escala" é decisão do dono e exige teste comparativo.',
  'controleNoAr = 0 na config: hoje o controle aéreo vem só do momentum de velocidadeChaoAtual (confirmar em teste real).'
];
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const ECOS_CFG_V375 = Object.freeze({ versao:1, vinculoMin:0, vinculoMax:100, niveis:Object.freeze([0, 25, 50, 80]), maxEventos:64, maxEpisodios:64, maxRecompensas:128,
  pontosPorTipo:Object.freeze({ missao_pessoal:15, risco:5, memoria:5, combo:3, conversa:2 }) });
const ECOS_NIVEIS_NOME_V375 = Object.freeze(['Curiosidade', 'Confiança', 'Amizade', 'Laço do Horizonte']);
const ECOS_ESTADOS_V375 = Object.freeze(['hidden', 'discovered', 'rescuing', 'unlocked', 'following', 'assisting', 'possessed', 'resting', 'temporarilyUnavailable']);
const ECOS_PERSISTENTES_V375 = Object.freeze(['hidden', 'discovered', 'rescuing', 'unlocked', 'resting', 'temporarilyUnavailable']);
const ECOS_LIBERTADOS_V375 = Object.freeze(['unlocked', 'following', 'assisting', 'possessed', 'resting']);
const ECOS_TRANS_V375 = Object.freeze({
  hidden: ['discovered'], discovered: ['rescuing'], rescuing: ['unlocked', 'discovered', 'temporarilyUnavailable'],
  unlocked: ['following', 'resting', 'temporarilyUnavailable'], following: ['assisting', 'possessed', 'resting', 'unlocked', 'temporarilyUnavailable'],
  assisting: ['following', 'resting', 'temporarilyUnavailable'], possessed: ['following', 'unlocked'], resting: ['unlocked', 'following'],
  temporarilyUnavailable: ['discovered', 'rescuing', 'unlocked'] });
function _ecosR(id, nome, titulo, emoji, cor, regiao, modo, pista, condicao, mId, mNome, mResumo, hab, combo, ctrl, rec){
  return Object.freeze({ id:id, nome:nome, titulo:titulo, emoji:emoji, cor:cor, regiao:regiao,
    descoberta:Object.freeze({ modo:modo, pista:pista, condicao:condicao }), missao:Object.freeze({ id:mId, nome:mNome, resumo:mResumo }),
    habilidade:hab, combo:combo, controleDireto:ctrl, recompensa:rec });
}
const ECOS_REGISTRO_V375 = Object.freeze([
  _ecosR('nimbo', 'Nimbo', 'O Fantasminha Destemido', '👻', '#f4f6ff', 'vale-central', 'exploracao', 'Uma lanterna que pisca sozinha, com risadinhas abafadas lá dentro.', 'Encontrar a lanterna presa no Vale Central.', 'ecos_nimbo_memorias', 'Memórias da Lanterna', 'Recuperar três fragmentos de memória e libertá-lo da lanterna.', 'Susto Fantasma', 'Medo em Dobro', 'Forma espectral e percepção de objetos ocultos', 'habilidade:susto_fantasma'),
  _ecosR('solu', 'Solu', 'A Semente Solar', '🌞', '#ffd23f', 'vale-das-flores', 'missao', 'Um brilho dourado dentro de um jardim murcho.', 'Restaurar o jardim escondido do Vale das Flores.', 'ecos_solu_jardim', 'O Jardim Escondido', 'Recuperar sementes luminosas e reativar uma flor ancestral.', 'Pulso Solar', 'Supernova do Vale', 'Flutuação e mecanismos solares', 'habilidade:pulso_solar'),
  _ecosR('mordisco', 'Mordisco', 'O Devorador de Armadilhas', '🦷', '#5f93ec', 'floresta-das-raizes', 'desafio', 'Raízes roídas e armadilhas devoradas em círculo.', 'Vencer a perseguição pela Floresta das Raízes.', 'ecos_mordisco_banquete', 'Banquete de Cristais', 'Alimentar a criatura com cristais de energia e vencer a perseguição.', 'Mandíbula Titânica', 'Banquete do Chefe', 'Mordidas, investidas e objetos frágeis autorizados', 'habilidade:mandibula_titanica'),
  _ecosR('rubi', 'Rubi', 'A Ladina Escarlate', '🧣', '#d7263d', 'penhascos-do-vento', 'desafio', 'Pegadas rápidas e um capuz vermelho sumindo entre as pedras.', 'Vencer a corrida de obstáculos nos Penhascos do Vento.', 'ecos_rubi_fivela', 'A Fivela e o Santuário', 'Vencer a corrida, recuperar a fivela e localizar o santuário.', 'Corte Relâmpago', 'Dança Escarlate', 'Infiltração, esquivas e escalada curta', 'habilidade:corte_relampago'),
  _ecosR('tinta', 'Tinta', 'A Artista das Profundezas', '🦑', '#e9fbff', 'cavernas-submersas', 'exploracao', 'Símbolos de tinta turquesa desenhados nas paredes.', 'Seguir os símbolos até a concha de cristal.', 'ecos_tinta_simbolos', 'O Mapa Vivo', 'Seguir símbolos, resolver o labirinto submerso e libertá-la.', 'Nuvem Cromática', 'Maré de Tinta', 'Atravessar fendas autorizadas e jatos de tinta', 'habilidade:nuvem_cromatica'),
  _ecosR('glub', 'Glub', 'O Guardião das Bolhas', '🫧', '#9b6cf2', 'cavernas-submersas', 'missao', 'Colunas de bolhas apagadas perto de um redemoinho.', 'Resgatar criaturas marinhas e reativar duas colunas de bolhas.', 'ecos_glub_bolhas', 'Colunas de Bolhas', 'Resgatar criaturas marinhas e reativar duas colunas de bolhas.', 'Bolha Guardiã', 'Prisão Borbulhante', 'Nadar por túneis estreitos e plataformas de bolha', 'habilidade:bolha_guardia'),
  _ecosR('trovao', 'Trovão', 'O Pequeno Colosso', '🪨', '#c8742c', 'penhascos-do-vento', 'missao', 'Uma ponte quebrada e um par de óculos escuros entre os destroços.', 'Reconstruir a ponte dos Penhascos do Vento.', 'ecos_trovao_ponte', 'A Ponte do Colosso', 'Reconstruir a ponte, recuperar peças de armadura e vencer o medo de falhar.', 'Pancada Sísmica', 'Queda do Horizonte', 'Movimentos pesados e blocos especiais', 'habilidade:pancada_sismica'),
  _ecosR('faisca', 'Faísca', 'A Fera do Vulcão', '🔥', '#ff5a4a', 'vale-dos-cogumelos-azuis', 'desafio', 'Marcas de brasa e um rugido tímido atrás de um portão de pedra.', 'Sobreviver às três provas do santuário e escolher libertá-la.', 'ecos_faisca_provas', 'As Três Provas', 'Sobreviver a três provas e escolher libertá-la em vez de submetê-la.', 'Mordida Incandescente', 'Erupção Carmesim', 'Mordidas, rajadas e obstáculos específicos', 'habilidade:mordida_incandescente')
]);
const ECOS_IDS_V375 = Object.freeze(ECOS_REGISTRO_V375.map(function(r){ return r.id; }));
function ecosObterV375(id){ for(let i = 0; i < ECOS_REGISTRO_V375.length; i++) if(ECOS_REGISTRO_V375[i].id === id) return ECOS_REGISTRO_V375[i]; return null; }
function ecosAtivoV375(busca){ try{ const v = (new URLSearchParams(busca !== undefined ? busca : location.search).get('ecosHorizonte') || '').toLowerCase(); return !(v === 'off' || v === '0' || v === 'false'); }catch(e){ return true; } }
function ecosNivelV375(v){ const n = ECOS_CFG_V375.niveis; let k = 0; v = Number(v) || 0; for(let i = 0; i < n.length; i++) if(v >= n[i]) k = i; return { nivel:k + 1, nome:ECOS_NIVEIS_NOME_V375[k] }; }
function _ecosLista(a, rx, max){ const out = []; if(!Array.isArray(a)) return out; for(let i = 0; i < a.length; i++){ const x = a[i]; if(typeof x === 'string' && rx.test(x) && out.indexOf(x) < 0) out.push(x); } return out.slice(Math.max(0, out.length - max)); }
const _ECOS_RX_EV = /^[a-z_]{1,20}:[A-Za-z0-9_.-]{1,40}$/, _ECOS_RX_EP = /^[A-Za-z0-9_.-]{1,48}$/, _ECOS_RX_RC = /^[a-z_]{1,20}:[A-Za-z0-9_.:-]{1,48}$/;
/* PURA: qualquer entrada → estrutura válida e serializável (nunca lança, nunca devolve referência da entrada). */
function ecosSanearV375(raw){
  const out = { versao:ECOS_CFG_V375.versao, selecionado:null, recompensas:[], companheiros:{} };
  const ok = raw && typeof raw === 'object' && !Array.isArray(raw), src = ok && raw.companheiros && typeof raw.companheiros === 'object' && !Array.isArray(raw.companheiros) ? raw.companheiros : {};
  ECOS_IDS_V375.forEach(function(id){
    const c = Object.prototype.hasOwnProperty.call(src, id) && src[id] && typeof src[id] === 'object' && !Array.isArray(src[id]) ? src[id] : {};
    let est = typeof c.estado === 'string' && ECOS_ESTADOS_V375.indexOf(c.estado) >= 0 ? c.estado : 'hidden';
    if(ECOS_PERSISTENTES_V375.indexOf(est) < 0) est = 'unlocked';
    const lib = ECOS_LIBERTADOS_V375.indexOf(est) >= 0;
    let v = Number(c.vinculo); v = Number.isFinite(v) ? Math.floor(Math.min(ECOS_CFG_V375.vinculoMax, Math.max(ECOS_CFG_V375.vinculoMin, v))) : 0; if(!lib) v = 0;
    out.companheiros[id] = { estado:est, vinculo:v, missaoPessoal: lib && c.missaoPessoal === true, eventos: lib ? _ecosLista(c.eventos, _ECOS_RX_EV, ECOS_CFG_V375.maxEventos) : [], episodios: lib ? _ecosLista(c.episodios, _ECOS_RX_EP, ECOS_CFG_V375.maxEpisodios) : [] };
  });
  out.recompensas = _ecosLista(ok ? raw.recompensas : null, _ECOS_RX_RC, ECOS_CFG_V375.maxRecompensas);
  const sel = ok && typeof raw.selecionado === 'string' ? raw.selecionado : null;
  if(sel && out.companheiros[sel] && ECOS_LIBERTADOS_V375.indexOf(out.companheiros[sel].estado) >= 0) out.selecionado = sel;
  return out;
}
/* Regras PURAS sobre o estado `s` (já saneado). */
function ecosTransicaoV375(s, id, novo){
  const c = s && s.companheiros && s.companheiros[id]; if(!c) return { ok:false, motivo:'id-invalido' };
  if(ECOS_ESTADOS_V375.indexOf(novo) < 0) return { ok:false, motivo:'estado-invalido' };
  const de = c.estado; if((ECOS_TRANS_V375[de] || []).indexOf(novo) < 0) return { ok:false, motivo:'transicao-impossivel', de:de, para:novo };
  c.estado = novo; if(ECOS_LIBERTADOS_V375.indexOf(novo) < 0) { c.vinculo = 0; c.missaoPessoal = false; }
  if(s.selecionado === id && ECOS_LIBERTADOS_V375.indexOf(novo) < 0) s.selecionado = null;
  return { ok:true, de:de, para:novo };
}
function ecosVinculoV375(s, id, tipo, ref){
  const c = s && s.companheiros && s.companheiros[id]; if(!c) return { ok:false, motivo:'id-invalido' };
  if(ECOS_LIBERTADOS_V375.indexOf(c.estado) < 0) return { ok:false, motivo:'nao-libertado' };
  const pts = ECOS_CFG_V375.pontosPorTipo[tipo]; if(!(pts > 0)) return { ok:false, motivo:'tipo-invalido' };
  const chave = tipo + ':' + String(ref); if(!_ECOS_RX_EV.test(chave)) return { ok:false, motivo:'ref-invalida' };
  if(c.eventos.indexOf(chave) >= 0) return { ok:false, motivo:'duplicado', vinculo:c.vinculo };
  const antes = c.vinculo; c.vinculo = Math.min(ECOS_CFG_V375.vinculoMax, c.vinculo + pts); c.eventos.push(chave); if(c.eventos.length > ECOS_CFG_V375.maxEventos) c.eventos.shift();
  const n = ecosNivelV375(c.vinculo); return { ok:true, ganho:c.vinculo - antes, vinculo:c.vinculo, nivel:n.nivel, nomeNivel:n.nome };
}
function ecosRecompensaV375(s, chave){
  if(!s || typeof chave !== 'string' || !_ECOS_RX_RC.test(chave)) return { ok:false, motivo:'chave-invalida' };
  if(s.recompensas.indexOf(chave) >= 0) return { ok:false, motivo:'duplicada' };
  s.recompensas.push(chave); if(s.recompensas.length > ECOS_CFG_V375.maxRecompensas) s.recompensas.shift(); return { ok:true };
}
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const ECOS_MISSOES_V375 = Object.freeze({
  solu:Object.freeze({ centro:Object.freeze([88, 52]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([0.6, 2.7, 4.8]), streaming:70, alturaFrag:0.9, regiao:'vale-das-flores', cor:0xffd23f, corMurcha:0x6b5a3a, recompensa:'habilidade:pulso_solar', vinculoRef:'jardim', nomeFrag:'Semente luminosa',
    textoDescobrir:'🌞 Há um brilho dourado dentro de um jardim murcho por aqui... chegue perto.', botao:'🌼 Examinar o jardim', textoExaminar:'🌼 O jardim está seco, mas três sementes luminosas brilham por perto. Encontre todas!', textoLibertar:'🌞 A flor ancestral desabrochou! Solu foi libertado, aprendeu o Pulso Solar e agora vai com você.' }),
  mordisco:Object.freeze({ centro:Object.freeze([-50, 40]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:0.9, regiao:'floresta-das-raizes', cor:0x6fe0ff, corMurcha:0x4a3a2a, recompensa:'habilidade:mandibula_titanica', vinculoRef:'banquete', nomeFrag:'Cristal de energia',
    textoDescobrir:'🦷 Raízes roídas e armadilhas devoradas em círculo... algo faminto se esconde por aqui. Chegue perto.', botao:'🦷 Examinar as raízes', textoExaminar:'🦷 Uma criatura faminta espreita! Encontre os três cristais de energia para o banquete.', textoLibertar:'🦷 Banquete servido! Mordisco foi libertado, aprendeu a Mandíbula Titânica e agora vai com você.' }),
  /* [v375.120 · GUARDIÕES SECRETOS · ETAPA 6/10] Rubi e Trovão (Penhascos do Vento). Só dados: o motor é o mesmo. Coordenadas validadas no jogo real (altura finita, fora d'água, região certa, fora da arena do Guardião dos Ventos). */
  rubi:Object.freeze({ centro:Object.freeze([83, -32]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:0.9, regiao:'penhascos-do-vento', cor:0xd7263d, corMurcha:0x5a3a3a, recompensa:'habilidade:corte_relampago', vinculoRef:'fivela', nomeFrag:'Marca da corrida',
    textoDescobrir:'🧣 Pegadas rápidas e um capuz vermelho entre as pedras... chegue perto.', botao:'🧣 Seguir as pegadas', textoExaminar:'🧣 Uma corrida de obstáculos! Passe pelas três marcas vermelhas para recuperar a fivela de Rubi.', textoLibertar:'🧣 Fivela recuperada! Rubi foi libertada, aprendeu o Corte Relâmpago e agora vai com você.' }),
  trovao:Object.freeze({ centro:Object.freeze([25, -40]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:0.9, regiao:'penhascos-do-vento', cor:0xc8742c, corMurcha:0x4a4034, recompensa:'habilidade:pancada_sismica', vinculoRef:'ponte', nomeFrag:'Pedra da ponte',
    textoDescobrir:'🪨 Uma ponte quebrada e óculos escuros entre os destroços... chegue perto.', botao:'🪨 Examinar a ponte', textoExaminar:'🪨 A ponte está quebrada! Encontre as três pedras para reconstruí-la.', textoLibertar:'🪨 Ponte reconstruída! Trovão foi libertado, aprendeu a Pancada Sísmica e agora vai com você.' }),
  /* [v375.121 · GUARDIÕES SECRETOS · ETAPA 7/10] Faísca (Vale dos Cogumelos Azuis). Só dados: o motor é o mesmo (versão por coleta das 3 provas). Posição validada na varredura do terreno real (altura finita, fora d'água, região certa, a ≈45 u da tribo). */
  faisca:Object.freeze({ centro:Object.freeze([35, 75]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:0.9, regiao:'vale-dos-cogumelos-azuis', cor:0xff5a4a, corMurcha:0x4a2f2a, recompensa:'habilidade:mordida_incandescente', vinculoRef:'provas', nomeFrag:'Brasa da prova',
    textoDescobrir:'🔥 Marcas de brasa e um rugido tímido atrás de pedras escuras... chegue perto.', botao:'🔥 Examinar as marcas de brasa', textoExaminar:'🔥 Três brasas marcam as provas do santuário. Passe por todas para mostrar que você é de confiança.', textoLibertar:'🔥 Provas superadas! Faísca foi libertada, aprendeu a Mordida Incandescente e agora vai com você.' }),
  /* [v375.123 · GUARDIÕES SECRETOS · ETAPA 7/10] Tinta e Glub. DECISÃO (dono delegou o design): o motor só roda no HUB e as Cavernas Submersas são outro mundo; por isso as duas missões ficam na superfície, à beira d'água (lago a ~16–20 u), sem mexer no registro ECOS. Tinta no Vale dos Cogumelos Azuis, longe da tribo (66 u); Glub no Vale das Flores, a leste. Posições escolhidas por varredura do terreno real (plano, fora d'água, marcas a 10 u secas, >50 u de todas as outras missões e da lanterna do Nimbo). */
  tinta:Object.freeze({ centro:Object.freeze([76, 116]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:0.9, regiao:'vale-dos-cogumelos-azuis', cor:0x2fd6c8, corMurcha:0x2a4a4a, recompensa:'habilidade:nuvem_cromatica', vinculoRef:'simbolos', nomeFrag:'Símbolo de tinta',
    textoDescobrir:'🦑 Símbolos de tinta turquesa brilham perto da água... chegue perto.', botao:'🦑 Seguir os símbolos', textoExaminar:'🦑 O mapa vivo está desbotado! Encontre os três símbolos de tinta para completar o desenho.', textoLibertar:'🦑 Mapa vivo completo! Tinta foi libertada, aprendeu a Nuvem Cromática e agora vai com você.' }),
  glub:Object.freeze({ centro:Object.freeze([139, 2]), raioDescobrir:14, raioExaminar:3.5, raioFragmento:1.8, fragRaio:10, fragAngulos:Object.freeze([1.2, 3.3, 5.4]), streaming:70, alturaFrag:0.9, regiao:'vale-das-flores', cor:0x9b6cf2, corMurcha:0x3f3a5a, recompensa:'habilidade:bolha_guardia', vinculoRef:'bolhas', nomeFrag:'Bolha luminosa',
    textoDescobrir:'🫧 Colunas de bolhas apagadas perto da água... chegue perto.', botao:'🫧 Examinar as colunas', textoExaminar:'🫧 As colunas de bolhas se apagaram! Reative-as coletando as três bolhas luminosas.', textoLibertar:'🫧 Colunas reativadas! Glub foi libertado, aprendeu a Bolha Guardiã e agora vai com você.' }) });
const _ECOS_MIS = { pausa:false, falhas:0, desligado:false, porId:{}, somente:null };   // somente: lista de ids (null = todas) — usado só pelas suítes para isolar uma missão
function _ecosMisEst(id){ return _ECOS_MIS.porId[id] || (_ECOS_MIS.porId[id] = { grupo:null, orbes:[], chip:null, prox:0, t:0, coletas:0, criacoes:0, liberacoes:0 }); }
function ecosMissaoPosV375(id, i){ const C = typeof id === 'string' && Object.prototype.hasOwnProperty.call(ECOS_MISSOES_V375, id) ? ECOS_MISSOES_V375[id] : null; if(!C || !(i >= 0 && i < 3) || i !== Math.floor(i)) return null; return [C.centro[0] + Math.cos(C.fragAngulos[i]) * C.fragRaio, C.centro[1] + Math.sin(C.fragAngulos[i]) * C.fragRaio]; }
/* PURA: mesma decisão da E6, por id. */
function ecosMissaoDecidirV375(id, estado, coletados, ax, az){
  const C = typeof id === 'string' && Object.prototype.hasOwnProperty.call(ECOS_MISSOES_V375, id) ? ECOS_MISSOES_V375[id] : null;
  const r = { perto:false, descobrir:false, examinar:false, coletar:[], liberar:false, distCentro:NaN }; if(!C) return r;
  r.distCentro = Math.hypot(ax - C.centro[0], az - C.centro[1]); if(!Number.isFinite(r.distCentro)) return r;
  r.perto = r.distCentro <= C.streaming;
  if(estado === 'hidden' && r.distCentro <= C.raioDescobrir) r.descobrir = true;
  if((estado === 'hidden' || estado === 'discovered') && r.distCentro <= C.raioExaminar) r.examinar = true;
  if(estado === 'rescuing'){ for(let i = 0; i < 3; i++){ if(coletados.indexOf(i) >= 0) continue; const p = ecosMissaoPosV375(id, i); if(Math.hypot(ax - p[0], az - p[1]) <= C.raioFragmento) r.coletar.push(i); } if(coletados.length >= 3) r.liberar = true; }
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const SANTUARIO_TERRENO_PADRAO_V375 = Object.freeze({ passoMax:0.55, quedaMax:1.0, margem:0.02 });
function santuarioTerrenoCriarV375(def){   // valida e congela; devolve terreno ou null
  try{
    if(!def || !Array.isArray(def.superficies) || !def.superficies.length) return null;
    const f = Number.isFinite, ids = {}; const sup = [], obs = [];
    for(const s of def.superficies){
      if(!s || typeof s.id !== 'string' || ids[s.id]) return null; ids[s.id] = 1;
      if(s.tipo === 'disco'){ if(![s.x, s.z, s.r, s.y].every(f) || s.r <= 0) return null; sup.push(Object.freeze({ id:s.id, tipo:'disco', x:s.x, z:s.z, r:s.r, y:s.y })); }
      else if(s.tipo === 'retang'){ if(![s.x, s.z, s.w, s.d, s.y].every(f) || s.w <= 0 || s.d <= 0) return null; const rot = f(s.rot) ? s.rot : 0; sup.push(Object.freeze({ id:s.id, tipo:'retang', x:s.x, z:s.z, w:s.w, d:s.d, rot:rot, c:Math.cos(rot), s_:Math.sin(rot), y:s.y })); }
      else if(s.tipo === 'faixa'){ if(![s.x0, s.z0, s.x1, s.z1, s.larg, s.y0, s.y1].every(f) || s.larg <= 0) return null; const dx = s.x1 - s.x0, dz = s.z1 - s.z0, len = Math.hypot(dx, dz); if(len < 1e-6) return null; sup.push(Object.freeze({ id:s.id, tipo:'faixa', x0:s.x0, z0:s.z0, ux:dx / len, uz:dz / len, len:len, larg:s.larg, y0:s.y0, y1:s.y1 })); }
      else return null;
    }
    for(const o of (def.obstaculos || [])){ if(!o || ![o.x, o.z, o.r, o.y, o.altura].every(f) || o.r <= 0 || o.altura <= 0) return null; obs.push(Object.freeze({ id:String(o.id || ''), x:o.x, z:o.z, r:o.r, y:o.y, altura:o.altura })); }
    const P = SANTUARIO_TERRENO_PADRAO_V375, num = function(v, d){ return (f(v) && v >= 0) ? v : d; };
    return Object.freeze({ superficies:Object.freeze(sup), obstaculos:Object.freeze(obs), passoMax:num(def.passoMax, P.passoMax), quedaMax:num(def.quedaMax, P.quedaMax), margem:num(def.margem, P.margem) });
  }catch(e){ return null; }
}
/* y da superfície s no ponto (x,z), ou null se o ponto está fora dela. */
function _santuarioYSuperficieV375(s, x, z, m){
  if(s.tipo === 'disco'){ const dx = x - s.x, dz = z - s.z; return (dx * dx + dz * dz <= (s.r + m) * (s.r + m)) ? s.y : null; }
  if(s.tipo === 'retang'){ const dx = x - s.x, dz = z - s.z, lx = dx * s.c + dz * s.s_, lz = -dx * s.s_ + dz * s.c; return (Math.abs(lx) <= s.w / 2 + m && Math.abs(lz) <= s.d / 2 + m) ? s.y : null; }
  const dx = x - s.x0, dz = z - s.z0, t = dx * s.ux + dz * s.uz, p = -dx * s.uz + dz * s.ux;
  if(t < -m || t > s.len + m || Math.abs(p) > s.larg / 2 + m) return null;
  const k = Math.min(1, Math.max(0, t / s.len)); return s.y0 + (s.y1 - s.y0) * k;
}
/* PURA → { y, id } da superfície mais alta que o jogador alcança (y ≤ yRef + passoMax); null se não há chão. */
function santuarioAlturaEmV375(T, x, z, yRef){
  if(!T || !Number.isFinite(x) || !Number.isFinite(z)) return null; const ref = Number.isFinite(yRef) ? yRef : 0; let melhor = null;
  for(let i = 0; i < T.superficies.length; i++){ const s = T.superficies[i], y = _santuarioYSuperficieV375(s, x, z, T.margem); if(y === null || y > ref + T.passoMax) continue; if(melhor === null || y > melhor.y) melhor = { y:y, id:s.id }; }
  return melhor;
}
/* PURA → posição (x,z) empurrada para fora dos obstáculos que bloqueiam na altura yRef. */
function santuarioEmpurrarObstaculosV375(T, x, z, yRef){
  if(!T || !T.obstaculos.length) return { x:x, z:z };
  for(let it = 0; it < 2; it++) for(let i = 0; i < T.obstaculos.length; i++){ const o = T.obstaculos[i]; if(yRef >= o.y + o.altura - 0.05) continue; const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if(d < o.r){ if(d < 1e-6){ x = o.x; z = o.z + o.r; } else { x = o.x + dx / d * o.r; z = o.z + dz / d * o.r; } } }
  return { x:x, z:z };
}
/* PURA → destino permitido (com deslizamento). de:{x,z,y}; noAr: no ar pode cruzar vãos. Chão: precisa existir e não pode ser queda > quedaMax. */
function santuarioResolverMovimentoV375(T, de, nx, nz, noAr){
  if(!T) return { x:nx, z:nz, bloqueado:false };
  const yRef = de.y, ok = function(x, z){ if(noAr) return true; const g = santuarioAlturaEmV375(T, x, z, yRef); return g !== null && g.y >= yRef - T.quedaMax; };
  const tenta = function(x, z){ const e = santuarioEmpurrarObstaculosV375(T, x, z, yRef); return ok(e.x, e.z) ? e : null; };
  let r = tenta(nx, nz); if(r) return { x:r.x, z:r.z, bloqueado:false };
  r = tenta(nx, de.z); if(r) return { x:r.x, z:r.z, bloqueado:true };
  r = tenta(de.x, nz); if(r) return { x:r.x, z:r.z, bloqueado:true };
  return { x:de.x, z:de.z, bloqueado:true };
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
const SANTUARIO_ESPECIES_V375 = Object.freeze({
  cascolume:Object.freeze({ nome:'CASCOLUME', papel:'tartaruga rochosa defensiva', status:'implementada', etapa:5, escala:1.15, pr:2.2, vel:0.55, estados:Object.freeze(['descanso', 'patrulha', 'curiosa', 'recolhida', 'recuperando', 'rolando']) }),
  ventis:Object.freeze({ nome:'VENTIS', papel:'raposinho das correntes', status:'implementada', etapa:5, escala:1.1, pr:3.2, vel:1.6, inicial:'patrulha', altIni:1.8, estados:Object.freeze(['patrulha', 'curiosa', 'fugindo', 'recuperando']) }),
  pipo:Object.freeze({ nome:'PIPO SALTITANTE', papel:'cogumelo vivo', status:'implementada', etapa:5, escala:1.2, pr:1.3, mg:0.3, vel:0, estados:Object.freeze(['descanso', 'curioso', 'preparando', 'salto', 'recuperando']) }),
  lumibolha:Object.freeze({ nome:'LUMIBOLHA', papel:'criatura cristalina flutuante', status:'implementada', etapa:6, escala:1.0, pr:3.0, vel:1.1, inicial:'flutuando', altIni:2.2, estados:Object.freeze(['flutuando', 'curiosa', 'pulsando', 'atordoada', 'recuperando']) }),
  trombito:Object.freeze({ nome:'TROMBITO', papel:'pequeno golem rochoso', status:'implementada', etapa:6, escala:1.2, pr:2.4, mg:0.4, vel:0.7, rs:1.1, alcance:2.8, estados:Object.freeze(['descanso', 'patrulha', 'alerta', 'preparando', 'golpe', 'vulneravel', 'recuperando']) }),
  camaleonix:Object.freeze({ nome:'CAMALEONIX', papel:'camaleão camuflado', status:'implementada', etapa:6, escala:1.1, pr:1.8, mg:0.3, vel:2.2, inicial:'camuflado', estados:Object.freeze(['camuflado', 'revelado', 'fugindo', 'recuperando']) }),
  dracofolha:Object.freeze({ nome:'DRACOFOLHA', papel:'pequeno dragão de asas vegetais', status:'implementada', etapa:6, escala:1.1, pr:2.2, mg:0.3, vel:2.4, inicial:'pousado', estados:Object.freeze(['pousado', 'voando', 'mergulho', 'recuperando']) }),
  cristalga:Object.freeze({ nome:'CRISTALGA', papel:'caranguejo de cristais', status:'implementada', etapa:6, escala:1.1, pr:1.8, mg:0.3, vel:0.9, rs:1.0, estados:Object.freeze(['descanso', 'patrulha', 'alerta', 'defendendo', 'atordoada', 'recuperando']) }),
  orun:Object.freeze({ nome:'ORUN, O ECO ANTIGO', papel:'guardião das ruínas (desafio final)', status:'planejada', etapa:8 })
});
const SANTUARIO_CRIATURAS_CFG_V375 = Object.freeze({
  raioAtiva:40, raioLonge:20, max:12, semente:375134,
  casas:Object.freeze([ { esp:'cascolume', surf:'ilha' }, { esp:'cascolume', surf:'pontes-ilhotaA' }, { esp:'ventis', surf:'ilha' }, { esp:'ventis', surf:'pontes-ilhotaB' }, { esp:'pipo', surf:'bosque-clareira' }, { esp:'pipo', surf:'bosque-clareira' }, { esp:'pipo', surf:'pontes-ilhotaC' }, { esp:'lumibolha', surf:'ilha' }, { esp:'trombito', surf:'ilha' }, { esp:'camaleonix', surf:'penhascos-mirante' }, { esp:'dracofolha', surf:'ilha' }, { esp:'cristalga', surf:'pontes-ilhotaC' } ])
});
/* Partes: [primitiva, [lx,ly,lz], [sx,sy,sz], cor]. Frente = +z local. */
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
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const SANTUARIO_MISSOES_CFG_V375 = Object.freeze({ versao:1, maxRecompensas:64, maxEstrelas:200, maxConclusoes:9999, metricas:Object.freeze(['quedas', 'erros', 'impactos', 'tempo']) });
const SANTUARIO_MISSOES_REGIOES_V375 = Object.freeze(['praca', 'pontes', 'bosque', 'penhascos', 'costa', 'ruinas']);
const _SM_RX_ID = /^m[1-9]_[a-z]{3,16}$/, _SM_RX_OBJ = /^[a-z0-9_]{2,24}$/, _SM_RX_RC = /^(m[1-9]_[a-z]{3,16}):(primeira|rank2|rank3)$/, _SM_RX_EMB = /^emb_[a-z]{3,16}$/;
function _smCongelar(o){ if(o && typeof o === 'object' && !Object.isFrozen(o)){ Object.freeze(o); Object.keys(o).forEach(function(k){ _smCongelar(o[k]); }); } return o; }
const SANTUARIO_MISSOES_V375 = _smCongelar([
  { id:'m1_ponte', numero:1, nome:'A Ponte que Desaparece', categoria:'mobilidade', habilidade:'salto', regiao:'pontes', status:'implementada', dificuldade:1,
    descricao:'Percurso de plataformas temporárias: cada pedra some pouco depois de pisada. Testa salto, precisão e controle de movimento.',
    requisitos:{ missoes:[], itens:[] }, emprestimos:[], opcionais:[],
    objetivos:[{ id:'travessia', tipo:'chegar', descricao:'Atravesse todas as plataformas temporárias até a outra margem' }],
    falha:[{ id:'queda', tipo:'queda', efeito:'recomecar' }],
    avaliacao:{ metrica:'quedas', limites:[0, 2] },
    recompensas:{ primeira:{ estrelas:20, emblema:'emb_ponte' }, rank2:{ estrelas:5 }, rank3:{ estrelas:10 } },
    repeticao:{ permitida:true }, cooperacao:null, liberaRegiao:null },
  { id:'m2_cristal', numero:2, nome:'O Cristal Descontrolado', categoria:'energia', habilidade:'manopla', regiao:'costa', status:'implementada', dificuldade:2,
    descricao:'Três cristais precisam ser ativados na ordem certa com a Manopla de Energia, sem estourar a energia. A Manopla é emprestada durante a prova.',
    requisitos:{ missoes:['m1_ponte'], itens:[] }, emprestimos:['arma_manopla_energia'], opcionais:[],
    objetivos:[{ id:'cristal1', tipo:'ativar', ordem:1, descricao:'Ative o primeiro cristal' }, { id:'cristal2', tipo:'ativar', ordem:2, descricao:'Ative o segundo cristal' }, { id:'cristal3', tipo:'ativar', ordem:3, descricao:'Ative o terceiro cristal' }],
    falha:[{ id:'ordem_errada', tipo:'ordem', efeito:'reiniciar_sequencia' }, { id:'energia_zerada', tipo:'energia', efeito:'recarregar_e_reiniciar' }],
    avaliacao:{ metrica:'erros', limites:[0, 2] },
    recompensas:{ primeira:{ estrelas:30, emblema:'emb_cristal' }, rank2:{ estrelas:5 }, rank3:{ estrelas:10 } },
    repeticao:{ permitida:true }, cooperacao:null, liberaRegiao:null },
  { id:'m3_ritmo', numero:3, nome:'O Ritmo de Trombito', categoria:'combate', habilidade:'esquiva', regiao:'praca', status:'implementada', dificuldade:3,
    descricao:'Leia os golpes do Trombito, esquive e aproveite as janelas de vulnerabilidade. Reutiliza o soco e as criaturas do Santuário.',
    requisitos:{ missoes:['m2_cristal'], itens:[] }, emprestimos:[], opcionais:[],
    objetivos:[{ id:'janelas', tipo:'acertar', quantidade:3, descricao:'Acerte o Trombito em 3 janelas de vulnerabilidade' }],
    falha:[{ id:'tempo', tipo:'tempo', limite:180, efeito:'recomecar' }],
    avaliacao:{ metrica:'impactos', limites:[0, 2] },
    recompensas:{ primeira:{ estrelas:40, emblema:'emb_ritmo' }, rank2:{ estrelas:8 }, rank3:{ estrelas:15 } },
    repeticao:{ permitida:true }, cooperacao:null, liberaRegiao:null },
  { id:'m4_arcos', numero:4, nome:'O Voo dos Três Arcos', categoria:'mobilidade', habilidade:'voo', regiao:'penhascos', status:'implementada', dificuldade:4,
    descricao:'Percurso aéreo passando por três arcos, com aterrissagens. O voo só é usado se o jogador tiver uma Asinha Mágica; senão há uma rota terrestre equivalente.',
    requisitos:{ missoes:['m3_ritmo'], itens:[] }, emprestimos:[],
    opcionais:[{ id:'voo', item:'asinha_magica', alternativa:'rota_terrestre' }],
    objetivos:[{ id:'arco1', tipo:'atravessar', descricao:'Atravesse o primeiro arco' }, { id:'arco2', tipo:'atravessar', descricao:'Atravesse o segundo arco' }, { id:'arco3', tipo:'atravessar', descricao:'Atravesse o terceiro arco e aterrisse' }],
    falha:[{ id:'queda', tipo:'queda', efeito:'recomecar_do_ultimo_arco' }],
    avaliacao:{ metrica:'tempo', limites:[60, 100] },
    recompensas:{ primeira:{ estrelas:50, emblema:'emb_arcos' }, rank2:{ estrelas:10 }, rank3:{ estrelas:20 } },
    repeticao:{ permitida:true }, cooperacao:null, liberaRegiao:null },
  { id:'m5_selos', numero:5, nome:'Os Dois Selos', categoria:'cooperacao', habilidade:'cooperacao', regiao:'bosque', status:'implementada', dificuldade:4,
    descricao:'Dois selos precisam estar ativos ao mesmo tempo. Em dupla, cada jogador pisa num selo; no modo solo os selos ficam ativos por tempo suficiente para percorrer os dois.',
    requisitos:{ missoes:['m4_arcos'], itens:[] }, emprestimos:[], opcionais:[],
    objetivos:[{ id:'selo1', tipo:'ativar', descricao:'Ative o primeiro selo' }, { id:'selo2', tipo:'ativar', descricao:'Ative o segundo selo enquanto o primeiro ainda brilha' }],
    falha:[{ id:'selo_apagou', tipo:'tempo', efeito:'reiniciar_selos' }],
    avaliacao:{ metrica:'tempo', limites:[45, 90] },
    recompensas:{ primeira:{ estrelas:60, emblema:'emb_selos' }, rank2:{ estrelas:10 }, rank3:{ estrelas:20 } },
    repeticao:{ permitida:true },
    cooperacao:{ jogadores:{ min:1, max:2 }, soloAlternativa:{ tipo:'temporizadores', segundosAtivo:12, justa:true }, rede:'pendente' }, liberaRegiao:null },
  { id:'m6_orun', numero:6, nome:'O Julgamento de Orun', categoria:'maestria', habilidade:'maestria', regiao:'ruinas', status:'implementada', dificuldade:5,
    descricao:'Prova final nas Ruínas do Primeiro Guardião: exploração, mecanismos, mobilidade e combate com requisitos progressivos. Três câmaras: percorra o corredor, pise as placas na ordem e repita a sequência que Orun mostra.',
    requisitos:{ missoes:['m1_ponte', 'm2_cristal', 'm3_ritmo', 'm4_arcos', 'm5_selos'], itens:[] }, emprestimos:[], opcionais:[],
    objetivos:[{ id:'camaras', tipo:'explorar', descricao:'Percorra as câmaras de prova' }, { id:'mecanismos', tipo:'ativar', descricao:'Ative os mecanismos das Ruínas' }, { id:'orun', tipo:'vencer', descricao:'Vença o desafio de Orun' }],
    falha:[{ id:'tempo', tipo:'tempo', limite:600, efeito:'recomecar_camara' }],
    avaliacao:{ metrica:'erros', limites:[0, 3] },
    recompensas:{ primeira:{ estrelas:100, emblema:'emb_orun' }, rank2:{ estrelas:15 }, rank3:{ estrelas:30 } },
    repeticao:{ permitida:true }, cooperacao:null, liberaRegiao:'ruinas' }
]);
/* PURA: valida um registro de missões → { ok, erros:[] } (nunca lança). ctx.regioes (opcional) = ids de região que existem de verdade no mundo. */
function santuarioMissoesValidarV375(reg, ctx){
  const erros = [], C = SANTUARIO_MISSOES_CFG_V375, e = function(m){ erros.push(m); };
  try{
    if(!Array.isArray(reg) || !reg.length){ return { ok:false, erros:['registro vazio ou inválido'] }; }
    const ids = {}, ints = function(v, a, b){ return Number.isInteger(v) && v >= a && v <= b; };
    reg.forEach(function(m, i){
      if(!m || typeof m !== 'object'){ e('#' + i + ': não é objeto'); return; }
      const w = (m.id || '#' + i) + ': ';
      if(typeof m.id !== 'string' || !_SM_RX_ID.test(m.id)) e(w + 'id inválido'); else if(ids[m.id]) e(w + 'id repetido'); else ids[m.id] = m.numero;
      if(m.numero !== i + 1) e(w + 'numero deve ser ' + (i + 1));
      if(typeof m.nome !== 'string' || !m.nome.trim()) e(w + 'sem nome'); if(typeof m.descricao !== 'string' || m.descricao.length < 10) e(w + 'descrição curta');
      if(SANTUARIO_MISSOES_REGIOES_V375.indexOf(m.regiao) < 0 || (ctx && Array.isArray(ctx.regioes) && ctx.regioes.indexOf(m.regiao) < 0)) e(w + 'região inexistente');
      if(m.status !== 'planejada' && m.status !== 'implementada') e(w + 'status inválido');
      if(!ints(m.dificuldade, 1, 5)) e(w + 'dificuldade fora de 1–5');
      const rq = m.requisitos; if(!rq || !Array.isArray(rq.missoes) || !Array.isArray(rq.itens)) e(w + 'requisitos malformados');
      else rq.missoes.forEach(function(r){ if(!(r in ids) || ids[r] >= m.numero) e(w + 'requisito inexistente ou posterior: ' + r); });
      if(!Array.isArray(m.objetivos) || !m.objetivos.length) e(w + 'sem objetivos'); else { const oi = {}; m.objetivos.forEach(function(o){ if(!o || !_SM_RX_OBJ.test(o.id || '')) e(w + 'objetivo com id inválido'); else if(oi[o.id]) e(w + 'objetivo repetido ' + o.id); else oi[o.id] = 1; if(!o || typeof o.descricao !== 'string' || !o.descricao) e(w + 'objetivo sem descrição'); }); }
      if(!Array.isArray(m.falha) || !m.falha.length) e(w + 'sem condição de falha'); else m.falha.forEach(function(f){ if(!f || !_SM_RX_OBJ.test(f.id || '') || typeof f.efeito !== 'string') e(w + 'falha malformada'); });
      const av = m.avaliacao; if(!av || C.metricas.indexOf(av.metrica) < 0 || !Array.isArray(av.limites) || av.limites.length !== 2 || !(av.limites[0] >= 0) || !(av.limites[1] >= av.limites[0])) e(w + 'avaliação inválida');
      const rc = m.recompensas; if(!rc || !rc.primeira) e(w + 'sem recompensa da 1ª conclusão'); else ['primeira', 'rank2', 'rank3'].forEach(function(k){ const r = rc[k]; if(r === undefined && k !== 'primeira') return; if(!r || !ints(r.estrelas, 0, C.maxEstrelas)) e(w + 'estrelas inválidas em ' + k); if(r && r.emblema !== undefined && !_SM_RX_EMB.test(r.emblema)) e(w + 'emblema inválido em ' + k); });
      if(!m.repeticao || typeof m.repeticao.permitida !== 'boolean') e(w + 'repetição indefinida');
      if(!Array.isArray(m.emprestimos) || m.emprestimos.some(function(x){ return typeof x !== 'string'; })) e(w + 'empréstimos inválidos');
      if(!Array.isArray(m.opcionais)) e(w + 'opcionais inválidos'); else m.opcionais.forEach(function(o){ if(!o || typeof o.item !== 'string' || typeof o.alternativa !== 'string' || !o.alternativa) e(w + 'habilidade opcional sem alternativa'); });
      if(m.habilidade === 'voo' && !(Array.isArray(m.opcionais) && m.opcionais.some(function(o){ return o.id === 'voo' && o.alternativa; }))) e(w + 'prova de voo precisa de alternativa sem voo');
      if(m.categoria === 'cooperacao' && !(m.cooperacao && m.cooperacao.soloAlternativa && m.cooperacao.soloAlternativa.justa === true)) e(w + 'cooperação precisa de alternativa solo justa');
      if(m.cooperacao && m.cooperacao.rede !== 'pendente' && m.cooperacao.rede !== undefined) e(w + 'rede não pode constar como pronta');
      if(m.liberaRegiao !== null && SANTUARIO_MISSOES_REGIOES_V375.indexOf(m.liberaRegiao) < 0) e(w + 'liberaRegiao inválida');
    });
  }catch(x){ e('exceção: ' + String(x && x.message || x)); }
  return { ok:erros.length === 0, erros:erros };
}
/* PURA: qualquer entrada → estado válido e serializável (nunca lança, nunca devolve referência da entrada). */
function santuarioMissoesSanearV375(raw, reg){
  reg = reg || SANTUARIO_MISSOES_V375; const C = SANTUARIO_MISSOES_CFG_V375, out = { versao:C.versao, missoes:{}, recompensas:[] };
  const ok = raw && typeof raw === 'object' && !Array.isArray(raw), src = ok && raw.missoes && typeof raw.missoes === 'object' && !Array.isArray(raw.missoes) ? raw.missoes : {};
  reg.forEach(function(m){
    const c = Object.prototype.hasOwnProperty.call(src, m.id) && src[m.id] && typeof src[m.id] === 'object' && !Array.isArray(src[m.id]) ? src[m.id] : {};
    const conc = c.concluida === true; let mel = Math.floor(Number(c.melhor)), n = Math.floor(Number(c.conclusoes));
    mel = Number.isFinite(mel) ? Math.min(3, Math.max(0, mel)) : 0; n = Number.isFinite(n) ? Math.min(C.maxConclusoes, Math.max(0, n)) : 0;
    out.missoes[m.id] = conc ? { concluida:true, melhor:Math.max(1, mel), conclusoes:Math.max(1, n) } : { concluida:false, melhor:0, conclusoes:0 };
  });
  const vistos = {}, lista = ok && Array.isArray(raw.recompensas) ? raw.recompensas : [];
  for(let i = 0; i < lista.length && out.recompensas.length < C.maxRecompensas; i++){ const k = lista[i], mm = typeof k === 'string' ? _SM_RX_RC.exec(k) : null; if(mm && out.missoes[mm[1]] && out.missoes[mm[1]].concluida && !vistos[k]){ vistos[k] = 1; out.recompensas.push(k); } }
  return out;
}
/* PURA: 'concluida' | 'disponivel' | 'bloqueada' (não considera status de implementação). caps = { itens:[ids] }. */
function santuarioMissaoEstadoV375(s, id, reg, caps){
  reg = reg || SANTUARIO_MISSOES_V375; const m = reg.find(function(q){ return q.id === id; }); if(!m || !s || !s.missoes || !s.missoes[id]) return 'bloqueada';
  if(s.missoes[id].concluida) return 'concluida';
  const itens = (caps && Array.isArray(caps.itens)) ? caps.itens : [];
  return m.requisitos.missoes.every(function(r){ return s.missoes[r] && s.missoes[r].concluida; }) && m.requisitos.itens.every(function(i){ return itens.indexOf(i) >= 0; }) ? 'disponivel' : 'bloqueada';
}
/* PURA → { ok, motivo }. Pode iniciar/repetir? */
function santuarioMissaoPodeIniciarV375(s, id, reg, caps){
  reg = reg || SANTUARIO_MISSOES_V375; const m = reg.find(function(q){ return q.id === id; }); if(!m) return { ok:false, motivo:'id-invalido' };
  if(m.status !== 'implementada') return { ok:false, motivo:'nao-implementada' };
  const est = santuarioMissaoEstadoV375(s, id, reg, caps);
  if(est === 'bloqueada'){ const f = m.requisitos.missoes.find(function(r){ return !(s.missoes[r] && s.missoes[r].concluida); }); return { ok:false, motivo:f ? 'requisito:' + f : 'item-ausente' }; }
  if(est === 'concluida' && !m.repeticao.permitida) return { ok:false, motivo:'repeticao-proibida' };
  return { ok:true, motivo:est === 'concluida' ? 'repeticao' : 'ok' };
}
/* PURA: valor da métrica → rank 1..3 (menor é melhor); 0 se o valor for inválido. */
function santuarioMissaoAvaliarV375(m, valor){
  if(!m || !m.avaliacao || typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) return 0;
  const l = m.avaliacao.limites; return valor <= l[0] ? 3 : (valor <= l[1] ? 2 : 1);
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const SANTUARIO_COOP_CFG_V375 = Object.freeze({
  protocolo:1, maxJogadores:2, maxBytes:512, segurar:1.0, dtMax:0.5, reconexaoMax:30, soloSegundosAtivo:12,
  tipos:Object.freeze(['entrar', 'sair', 'comecar', 'ocupar', 'liberar', 'tick', 'desconectou', 'reconectou', 'abandonar', 'estado'])
});
const _SCOOP_RX_ID = /^[a-z0-9_-]{3,24}$/, _SCOOP_CAMPOS = Object.freeze({
  entrar:['nome'], sair:[], comecar:[], ocupar:['selo'], liberar:[], tick:['dt'], desconectou:['alvo'], reconectou:['alvo'], abandonar:[], estado:['est']
});
function _scoopClone(o){ return JSON.parse(JSON.stringify(o)); }
/* PURA → { ok, msg } | { ok:false, erro }. Aceita objeto ou texto JSON; recusa tamanho, tipo, campos extras, ids e números inválidos, chaves perigosas. */
function santuarioCoopMensagemValidarV375(raw){
  const C = SANTUARIO_COOP_CFG_V375, no = function(e){ return { ok:false, erro:e }; };
  try{
    let m = raw;
    if(typeof raw === 'string'){ if(raw.length > C.maxBytes * 4) return no('grande'); m = JSON.parse(raw); }
    if(!m || typeof m !== 'object' || Array.isArray(m)) return no('formato');
    const txt = JSON.stringify(m); if(txt.length > C.maxBytes * (m.t === 'estado' ? 4 : 1)) return no('grande');
    const ks = Object.keys(m); if(ks.some(function(k){ return k === '__proto__' || k === 'constructor' || k === 'prototype'; })) return no('chave-proibida');
    if(m.v !== C.protocolo) return no('versao');
    if(C.tipos.indexOf(m.t) < 0) return no('tipo');
    if(typeof m.de !== 'string' || !_SCOOP_RX_ID.test(m.de)) return no('de');
    if(!Number.isInteger(m.seq) || m.seq < 1 || m.seq > 1e9) return no('seq');
    const ok = ['v', 't', 'de', 'seq'].concat(_SCOOP_CAMPOS[m.t]); if(ks.some(function(k){ return ok.indexOf(k) < 0; })) return no('campo-extra');
    if(m.t === 'entrar' && m.nome !== undefined && (typeof m.nome !== 'string' || m.nome.length > 16)) return no('nome');
    if(m.t === 'ocupar' && m.selo !== 0 && m.selo !== 1) return no('selo');
    if(m.t === 'tick' && !(typeof m.dt === 'number' && Number.isFinite(m.dt) && m.dt > 0 && m.dt <= C.dtMax)) return no('dt');
    if((m.t === 'desconectou' || m.t === 'reconectou') && (typeof m.alvo !== 'string' || !_SCOOP_RX_ID.test(m.alvo))) return no('alvo');
    if(m.t === 'estado' && !santuarioCoopEstadoValidarV375(m.est).ok) return no('estado');
    return { ok:true, msg:_scoopClone(m) };
  }catch(_){ return no('exceção'); }
}
/* PURA → estado compartilhado inicial. O anfitrião é o 1º jogador e a única autoridade. */
function santuarioCoopEstadoInicialV375(sala, anfitriao){
  if(typeof sala !== 'string' || !_SCOOP_RX_ID.test(sala) || typeof anfitriao !== 'string' || !_SCOOP_RX_ID.test(anfitriao)) return null;
  return { v:SANTUARIO_COOP_CFG_V375.protocolo, missao:'m5_selos', sala:sala, anfitriao:anfitriao, fase:'espera',
    jogadores:[{ id:anfitriao, slot:0, ligado:true }], ocup:[null, null], seg:0, tt:0, pausa:0, rev:0, ult:{}, motivo:null, resultado:null };
}
/* PURA → { ok, erro? } valida a forma de um estado/snapshot (usado em 'estado' e ao carregar). */
function santuarioCoopEstadoValidarV375(e){
  try{
    const C = SANTUARIO_COOP_CFG_V375, fases = ['espera', 'em_curso', 'pausada', 'concluida', 'encerrada'];
    if(!e || typeof e !== 'object' || e.v !== C.protocolo || e.missao !== 'm5_selos') return { ok:false, erro:'forma' };
    if(!_SCOOP_RX_ID.test(String(e.sala)) || !_SCOOP_RX_ID.test(String(e.anfitriao)) || fases.indexOf(e.fase) < 0) return { ok:false, erro:'campos' };
    if(!Array.isArray(e.jogadores) || e.jogadores.length < 1 || e.jogadores.length > C.maxJogadores) return { ok:false, erro:'jogadores' };
    const ids = e.jogadores.map(function(j){ return j && j.id; });
    if(ids.some(function(i, n){ return !_SCOOP_RX_ID.test(String(i)) || ids.indexOf(i) !== n; }) || ids.indexOf(e.anfitriao) < 0) return { ok:false, erro:'ids' };
    if(!Array.isArray(e.ocup) || e.ocup.length !== 2 || e.ocup.some(function(o){ return o !== null && ids.indexOf(o) < 0; })) return { ok:false, erro:'ocup' };
    if(e.ocup[0] !== null && e.ocup[0] === e.ocup[1]) return { ok:false, erro:'ocup-duplo' };
    if(![e.seg, e.tt, e.pausa, e.rev].every(function(n){ return typeof n === 'number' && Number.isFinite(n) && n >= 0 && n < 1e6; })) return { ok:false, erro:'numeros' };
    return { ok:true };
  }catch(_){ return { ok:false, erro:'exceção' }; }
}
/* PURA: aplica UMA mensagem já validada ao estado (nunca altera o original).
   → { ok, est, difundir:bool, erro:null|código, ignorado:null|código }. `difundir` = o anfitrião deve enviar o snapshot novo a todos.
   Regras: seq por remetente estritamente crescente (repetida/antiga = ignorada, idempotente); só o anfitrião manda tick/comecar/desconectou/reconectou;
   um selo só tem 1 ocupante e cada jogador ocupa 1 selo por vez; concluir = os 2 selos ocupados por jogadores diferentes por `segurar` s seguidos;
   queda de conexão pausa (sem penalidade) e depois de `reconexaoMax` s encerra com motivo 'parceiro-ausente'. */
function santuarioCoopReduzirV375(est, msg){
  const C = SANTUARIO_COOP_CFG_V375, r = function(e, ig, dif){ return { ok:!e, est:E, difundir:!!dif, erro:e || null, ignorado:ig || null }; };
  const vm = santuarioCoopMensagemValidarV375(msg); let E = null;
  if(!vm.ok){ return { ok:false, est:est, difundir:false, erro:'msg-' + vm.erro, ignorado:null }; }
  if(!santuarioCoopEstadoValidarV375(est).ok){ return { ok:false, est:est, difundir:false, erro:'estado-invalido', ignorado:null }; }
  E = _scoopClone(est); const m = vm.msg, host = (m.de === E.anfitriao);
  const J = function(id){ for(let i = 0; i < E.jogadores.length; i++) if(E.jogadores[i].id === id) return E.jogadores[i]; return null; };
  if(m.t === 'estado'){ return r('so-anfitriao-envia-estado-ao-anfitriao', null, false); }
  if((E.ult[m.de] || 0) >= m.seq){ return r(null, 'duplicada', false); }
  const aceitar = function(dif){ E.ult[m.de] = m.seq; E.rev += 1; return r(null, null, dif); };
  if(E.fase === 'concluida' || E.fase === 'encerrada'){ return r('sala-encerrada', null, false); }
  switch(m.t){
    case 'entrar': {
      if(J(m.de)){ return aceitar(false); }
      if(E.fase !== 'espera'){ return r('ja-comecou', null, false); }
      if(E.jogadores.length >= C.maxJogadores){ return r('sala-cheia', null, false); }
      E.jogadores.push({ id:m.de, slot:E.jogadores.length, ligado:true }); return aceitar(true);
    }
    case 'sair': case 'abandonar': {
      if(!J(m.de)){ return r('jogador-desconhecido', null, false); }
      E.fase = 'encerrada'; E.motivo = (m.t === 'sair' ? 'saiu' : 'abandono'); E.ocup = [null, null]; return aceitar(true);
    }
    case 'comecar': {
      if(!host){ return r('so-anfitriao', null, false); }
      if(E.fase !== 'espera'){ return r('ja-comecou', null, false); }
      if(E.jogadores.length < C.maxJogadores || E.jogadores.some(function(j){ return !j.ligado; })){ return r('faltam-jogadores', null, false); }
      E.fase = 'em_curso'; E.tt = 0; E.seg = 0; return aceitar(true);
    }
    case 'ocupar': {
      if(!J(m.de)){ return r('jogador-desconhecido', null, false); }
      if(E.fase !== 'em_curso'){ return r('fora-de-curso', null, false); }
      if(E.ocup[m.selo] !== null && E.ocup[m.selo] !== m.de){ return r('selo-ocupado', null, false); }
      E.ocup = E.ocup.map(function(o){ return o === m.de ? null : o; }); E.ocup[m.selo] = m.de; return aceitar(true);
    }
    case 'liberar': {
      if(!J(m.de)){ return r('jogador-desconhecido', null, false); }
      E.ocup = E.ocup.map(function(o){ return o === m.de ? null : o; }); E.seg = 0; return aceitar(true);
    }
    case 'desconectou': case 'reconectou': {
      if(!host){ return r('so-anfitriao', null, false); }
      const j = J(m.alvo); if(!j){ return r('jogador-desconhecido', null, false); }
      j.ligado = (m.t === 'reconectou');
      if(!j.ligado){ E.ocup = E.ocup.map(function(o){ return o === j.id ? null : o; }); E.seg = 0; if(E.fase === 'em_curso'){ E.fase = 'pausada'; E.pausa = 0; } }
      else if(E.fase === 'pausada' && E.jogadores.every(function(x){ return x.ligado; })){ E.fase = 'em_curso'; E.pausa = 0; }
      return aceitar(true);
    }
    case 'tick': {
      if(!host){ return r('so-anfitriao', null, false); }
      if(E.fase === 'pausada'){ E.pausa += m.dt; if(E.pausa >= C.reconexaoMax){ E.fase = 'encerrada'; E.motivo = 'parceiro-ausente'; E.ocup = [null, null]; return aceitar(true); } return aceitar(false); }
      if(E.fase !== 'em_curso'){ return aceitar(false); }
      E.tt += m.dt; E.seg = (E.ocup[0] !== null && E.ocup[1] !== null && E.ocup[0] !== E.ocup[1]) ? E.seg + m.dt : 0;
      if(E.seg + 1e-9 >= C.segurar){ /* epsilon: 10 × 0,1 não é exatamente 1 */ E.fase = 'concluida'; E.motivo = 'selos-juntos'; E.resultado = { tempo:Math.round(E.tt * 100) / 100 }; return aceitar(true); }
      return aceitar(false);
    }
  }
  return r('tipo', null, false);
}
/* PURA: aplica um snapshot do anfitrião no estado local do convidado. Só aceita snapshot válido, da mesma sala/anfitrião, vindo do anfitrião,
   e nunca "volta no tempo" (rev menor ou igual, ou fase terminal substituída). → { ok, est, erro? } */
function santuarioCoopAplicarEstadoV375(local, msg){
  const vm = santuarioCoopMensagemValidarV375(msg); if(!vm.ok || vm.msg.t !== 'estado') return { ok:false, est:local, erro:'msg' };
  const s = vm.msg.est; if(!santuarioCoopEstadoValidarV375(local).ok) return { ok:false, est:local, erro:'local' };
  if(vm.msg.de !== local.anfitriao || s.anfitriao !== local.anfitriao || s.sala !== local.sala) return { ok:false, est:local, erro:'origem' };
  if(local.fase === 'concluida' || local.fase === 'encerrada') return { ok:false, est:local, erro:'terminal' };
  if(s.rev <= local.rev) return { ok:false, est:local, erro:'passado' }; /* rev cresce a cada mudança aceita: snapshot atrasado/repetido nunca vence */
  return { ok:true, est:_scoopClone(s) };
}
/* PURA: modo da M5 dado o que a rede oferece. Hoje o transporte NÃO existe → sempre 'solo' (temporizadores de 12 s, igual a 7c-2). */
function santuarioCoopModoV375(rede){
  const ok = !!(rede && rede.disponivel === true && Number.isInteger(rede.parceiros) && rede.parceiros === SANTUARIO_COOP_CFG_V375.maxJogadores - 1);
  return ok ? 'coop' : 'solo';
}
function santuarioCoopDisponivelV375(){ return { disponivel:false, motivo:'transporte-pendente', modo:santuarioCoopModoV375(null) }; }
/* Contrato legível por máquina e por gente (insumo da 9b: documento de backend). Só descreve; não executa nada. */
const SANTUARIO_COOP_CONTRATOS_V375 = (function(){
  const C = SANTUARIO_COOP_CFG_V375; return Object.freeze({ m5_selos:Object.freeze({
    protocolo:C.protocolo, missao:'m5_selos', autoridade:'anfitriao', jogadores:Object.freeze({ min:2, max:C.maxJogadores }),
    mensagens:Object.freeze(C.tipos.slice()), campos:_SCOOP_CAMPOS, fases:Object.freeze(['espera', 'em_curso', 'pausada', 'concluida', 'encerrada']),
    conclusao:Object.freeze({ regra:'2 selos ocupados por jogadores diferentes', segundosSeguidos:C.segurar }),
    conexao:Object.freeze({ pausaMaxSegundos:C.reconexaoMax, penalidade:'nenhuma', aoExpirar:'encerrada/parceiro-ausente → cada um pode refazer em modo solo' }),
    soloAlternativa:Object.freeze({ tipo:'temporizadores', segundosAtivo:C.soloSegundosAtivo }),
    recompensa:'por jogador, no PRÓPRIO save, pelas mesmas chaves <missao>:primeira|rank2|rank3 (idempotentes); o servidor não grava progresso',
    avaliacao:'metrica tempo, mesmos limites 45/90 s do registro (tempo = resultado.tempo do anfitrião)'
  }) });
})();
/* PURA → { ok, erros } confere contratos × registro de missões (a missão existe, é cooperativa, tem solo justo, `rede` segue 'pendente', mensagens = as do redutor). */
function santuarioCoopContratosValidarV375(contratos, reg){
  const erros = [], e = function(m){ erros.push(m); };
  try{
    if(!contratos || typeof contratos !== 'object') return { ok:false, erros:['contratos inválidos'] };
    const ids = Object.keys(contratos); if(!ids.length) e('nenhum contrato');
    ids.forEach(function(id){
      const c = contratos[id], m = (reg || []).filter(function(x){ return x.id === id; })[0];
      if(!m){ e(id + ': missão inexistente no registro'); return; }
      if(!m.cooperacao){ e(id + ': missão não é cooperativa'); return; }
      if(!m.cooperacao.soloAlternativa || m.cooperacao.soloAlternativa.justa !== true) e(id + ': sem alternativa solo justa');
      if(m.cooperacao.rede !== 'pendente') e(id + ': rede precisa seguir pendente até existir transporte');
      if(c.protocolo !== SANTUARIO_COOP_CFG_V375.protocolo) e(id + ': protocolo diferente');
      if(c.autoridade !== 'anfitriao') e(id + ': autoridade inválida');
      if(!c.jogadores || c.jogadores.max !== m.cooperacao.jogadores.max || c.jogadores.min < 2) e(id + ': jogadores incompatíveis com o registro');
      if(!Array.isArray(c.mensagens) || c.mensagens.join() !== SANTUARIO_COOP_CFG_V375.tipos.join()) e(id + ': mensagens fora do protocolo');
      if(!c.soloAlternativa || c.soloAlternativa.segundosAtivo !== m.cooperacao.soloAlternativa.segundosAtivo) e(id + ': solo diferente do registro');
    });
  }catch(err){ e('exceção: ' + (err && err.message)); }
  return { ok:erros.length === 0, erros:erros };
}
//<<< FIM DO TRECHO ORIGINAL 14

export { _albMalFreq, PERSONAGENS_COLECIONAVEIS, ALBUM_NPCS_VILA_IDS, ALBUM_ORDEM_RARIDADE, albumListaOrdenada, RARIDADE_ALBUM_INFO, TOTAL_ESTRELAS_RARIDADE_ALBUM, FILA_CARTOES_ALBUM_PENDENTES, obterDefinicaoPersonagem, MAX_MALIGNOS_DIA, RAIO_SPAWN_MALIGNO, RAIO_FOGUEIRA, PERFIS_COMBATE_MALIGNOS, calcularZonaPressaoMaligno, calcularDescongestionamentoFormacao, aplicarCorredorFormacaoMaligno, calcularReservaEspacialFormacao, NUM_ERRANTES_BASE, NUM_ERRANTES_POR_NIVEL, MAX_ERRANTES_TETO, RAIO_PERCEPCAO_ERRANTE, RAIO_SAIR_PERSEGUICAO_ERRANTE, RAIO_ATAQUE_ERRANTE, DANO_ERRANTE_ALIENADO, FRASES_ERRANTE, VARIANTES_ERRANTES_EXTRAS, PESO_SPAWN_ALIENADO, DANO_ERRANTE_CONSPIRACIONISTA, RAIO_BUFF_CONSPIRACIONISTA, FATOR_BUFF_VELOCIDADE_CONSPIRACIONISTA, DURACAO_BUFF_VELOCIDADE_CONSPIRACIONISTA, INTERVALO_PULSO_BUFF_CONSPIRACIONISTA, DANO_ERRANTE_TOXICO_CONTATO, RAIO_ATAQUE_TOXICO, COOLDOWN_CUSPE_TOXICO, RAIO_POCA_TOXICA, DANO_POCA_TOXICA_POR_SEG, DURACAO_POCA_TOXICA, HP_BLOB, VELOCIDADE_BLOB_MIN, VELOCIDADE_BLOB_MAX, DANO_ERRANTE_BLOB, NUM_MINIBLOBS_AO_MORRER, HP_MINIBLOB, FATOR_ESCALA_MINIBLOB, OPACIDADE_FANTASMA, DANO_ERRANTE_FANTASMA, DANO_CORRUPTOR_NPC, DANO_ERRANTE_CORRUPTOR_JOGADOR, _csE4CriarGrade, _csE4Campo, _csE4Estat, FLAG_ARENA_CHEFES_V375, ARENA_CHEFES_CFG, ARENA_CHEFES_REGISTRO, ARENA_CHEFES, FLAG_COMBATE_V375, _flagArmaV375, CV375_ESTADOS, CV375_TRANS, CONFIG_ARMAS_V375, _cv375ConfigValida, COMBATE_V375, configArmaV375, registrarArmaV375, transicionarCombateV375, _M1_FUNCOES, _m1Existe, _M1_MAPA, _M1_CONFLITOS, ECOS_CFG_V375, ECOS_NIVEIS_NOME_V375, ECOS_ESTADOS_V375, ECOS_PERSISTENTES_V375, ECOS_LIBERTADOS_V375, ECOS_TRANS_V375, _ecosR, ECOS_REGISTRO_V375, ECOS_IDS_V375, ecosObterV375, ecosAtivoV375, ecosNivelV375, _ecosLista, _ECOS_RX_EV, _ECOS_RX_EP, _ECOS_RX_RC, ecosSanearV375, ecosTransicaoV375, ecosVinculoV375, ecosRecompensaV375, ECOS_MISSOES_V375, _ECOS_MIS, _ecosMisEst, ecosMissaoPosV375, ecosMissaoDecidirV375, SANTUARIO_TERRENO_PADRAO_V375, santuarioTerrenoCriarV375, _santuarioYSuperficieV375, santuarioAlturaEmV375, santuarioEmpurrarObstaculosV375, santuarioResolverMovimentoV375, SANTUARIO_ESPECIES_V375, SANTUARIO_CRIATURAS_CFG_V375, _SC_PARTES, SANTUARIO_MISSOES_CFG_V375, SANTUARIO_MISSOES_REGIOES_V375, _SM_RX_ID, _SM_RX_OBJ, _SM_RX_RC, _SM_RX_EMB, _smCongelar, SANTUARIO_MISSOES_V375, santuarioMissoesValidarV375, santuarioMissoesSanearV375, santuarioMissaoEstadoV375, santuarioMissaoPodeIniciarV375, santuarioMissaoAvaliarV375, SANTUARIO_COOP_CFG_V375, _SCOOP_RX_ID, _SCOOP_CAMPOS, _scoopClone, santuarioCoopMensagemValidarV375, santuarioCoopEstadoInicialV375, santuarioCoopEstadoValidarV375, santuarioCoopReduzirV375, santuarioCoopAplicarEstadoV375, santuarioCoopModoV375, santuarioCoopDisponivelV375, SANTUARIO_COOP_CONTRATOS_V375, santuarioCoopContratosValidarV375 };
concluir('lote-folha-08', __t0);
