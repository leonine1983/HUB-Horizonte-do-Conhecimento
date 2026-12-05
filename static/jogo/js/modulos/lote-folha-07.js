// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-07');
//>>> TRECHO ORIGINAL 1
function criarGeradorSeedCaverna(seed){
  let s = (seed >>> 0) || 1;
  return function(){
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
// Gera um interior explorável PRÓPRIO para a caverna-tubo de índice
// `indice` (decisão do Rogério: cada caverna com layout próprio, não um
// interior genérico compartilhado). Mesma técnica visual/estrutural de
// `criarCavernaTesteC1_3()` (Box único por trecho, material BackSide,
// percurso ENTRADA → CORREDOR1 → CÂMARA → CORREDOR2 → SAÍDA), mas com
// comprimento de corredor1, tamanho da câmara, comprimento de corredor2
// e o LADO (esquerda/direita) da câmara pra onde a saída vira, todos
// sorteados (de forma determinística) por caverna — layout sempre
// diferente, mesma "receita" estrutural/de colisão já validada na C1.3.
// [NOVO — C3.6] Junções visualmente abertas. Os trechos (caixas BackSide)
// só se ENCOSTAM: a parede de uma caixa no plano de contato continuava
// desenhada e fechava a passagem (a colisão da C3.2, feita por dados,
// deixava passar, mas a parede aparecia). Aqui, pra cada par de trechos
// que se tocam, a face do contato some (material invisível) e são criados
// painéis de parede só onde SÓ UM dos lados tem espaço (a região de
// contato fica aberta). Só visual: não mexe em `trechos`, colisão nem altura.
function abrirJuncoesCavernaProcedural(grupo, trechos, matParede){
  const EPS = 0.02;
  const topo = t => t.piso + t.h;
  const aberturas = new Map();
  const registrar = (i, face, a0, a1, y0, y1) => {
    const k = i + '|' + face;
    if(!aberturas.has(k)) aberturas.set(k, []);
    aberturas.get(k).push([a0, a1, y0, y1]);
  };
  for(let i = 0; i < trechos.length; i++){
    for(let j = i + 1; j < trechos.length; j++){
      const A = trechos[i], B = trechos[j];
      const y0 = Math.max(A.piso, B.piso), y1 = Math.min(topo(A), topo(B));
      if(y1 - y0 <= EPS) continue;
      const zo0 = Math.max(A.cz - A.hl, B.cz - B.hl), zo1 = Math.min(A.cz + A.hl, B.cz + B.hl);
      const xo0 = Math.max(A.cx - A.hw, B.cx - B.hw), xo1 = Math.min(A.cx + A.hw, B.cx + B.hw);
      if(zo1 - zo0 > EPS){
        if(Math.abs((A.cx + A.hw) - (B.cx - B.hw)) < EPS){ registrar(i, 0, zo0, zo1, y0, y1); registrar(j, 1, zo0, zo1, y0, y1); }
        else if(Math.abs((B.cx + B.hw) - (A.cx - A.hw)) < EPS){ registrar(j, 0, zo0, zo1, y0, y1); registrar(i, 1, zo0, zo1, y0, y1); }
      }
      if(xo1 - xo0 > EPS){
        if(Math.abs((A.cz + A.hl) - (B.cz - B.hl)) < EPS){ registrar(i, 4, xo0, xo1, y0, y1); registrar(j, 5, xo0, xo1, y0, y1); }
        else if(Math.abs((B.cz + B.hl) - (A.cz - A.hl)) < EPS){ registrar(j, 4, xo0, xo1, y0, y1); registrar(i, 5, xo0, xo1, y0, y1); }
      }
    }
  }
  if(!aberturas.size) return;
  const matOculta = new THREE.MeshBasicMaterial({ visible: false });
  const matPainel = matParede.clone(); matPainel.side = THREE.FrontSide;
  const subtrair = (rects, ab) => {
    const out = [];
    rects.forEach(r => {
      const h0 = Math.max(r[0], ab[0]), h1 = Math.min(r[1], ab[1]), v0 = Math.max(r[2], ab[2]), v1 = Math.min(r[3], ab[3]);
      if(h1 - h0 <= EPS || v1 - v0 <= EPS){ out.push(r); return; }
      if(h0 - r[0] > EPS) out.push([r[0], h0, r[2], r[3]]);
      if(r[1] - h1 > EPS) out.push([h1, r[1], r[2], r[3]]);
      if(r[3] - v1 > EPS) out.push([h0, h1, v1, r[3]]);
      if(v0 - r[2] > EPS) out.push([h0, h1, r[2], v0]);
    });
    return out;
  };
  const meshDe = nome => grupo.children.find(m => m.isMesh && m.userData && (m.userData.trechoCaverna === nome || m.userData.trechoCavernaAbismo === nome));
  aberturas.forEach((lista, chave) => {
    const [iStr, fStr] = chave.split('|');
    const t = trechos[+iStr], face = +fStr;
    const malha = meshDe(t.nome);
    if(!malha || !Array.isArray(malha.material)) return;
    malha.material = malha.material.slice();
    malha.material[face] = matOculta;
    const ehX = (face === 0 || face === 1);
    let rects = [ehX ? [t.cz - t.hl, t.cz + t.hl, t.piso, topo(t)] : [t.cx - t.hw, t.cx + t.hw, t.piso, topo(t)]];
    lista.forEach(ab => { rects = subtrair(rects, ab); });
    rects.forEach(r => {
      const painel = new THREE.Mesh(new THREE.PlaneGeometry(r[1] - r[0], r[3] - r[2]), matPainel);
      const hm = (r[0] + r[1]) / 2, vm = (r[2] + r[3]) / 2;
      if(face === 0){ painel.position.set(t.cx + t.hw, vm, hm); painel.rotation.y = -Math.PI / 2; }
      else if(face === 1){ painel.position.set(t.cx - t.hw, vm, hm); painel.rotation.y = Math.PI / 2; }
      else if(face === 4){ painel.position.set(hm, vm, t.cz + t.hl); painel.rotation.y = Math.PI; }
      else { painel.position.set(hm, vm, t.cz - t.hl); painel.rotation.y = 0; }
      painel.userData.painelJuncaoCaverna = true;
      grupo.add(painel);
    });
  });
}
// +x do modelo aponta para dentro da caverna; origem = encosto na parede.
const _geoHasteTochaCav = new THREE.CylinderGeometry(0.13, 0.17, 2.2, 6);
const _geoSuporteTochaCav = new THREE.BoxGeometry(0.5, 0.35, 0.9);
const _geoChamaTochaCav = new THREE.ConeGeometry(0.42, 1.25, 7);
const _geoNucleoTochaCav = new THREE.ConeGeometry(0.24, 0.8, 6);
const _matHasteTochaCav = new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 1 });
const _matSuporteTochaCav = new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.9 });
const _matChamaTochaCav = new THREE.MeshBasicMaterial({ color: 0xffa030, fog: false });
const _matNucleoTochaCav = new THREE.MeshBasicMaterial({ color: 0xffe08a, fog: false });
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const NPCS = [
  // NOVO (v79): campo `profissao` — alimenta o gerador de falas sociais
  // contextuais (ver gerarFalaSocialNPC/TOPICOS_POR_PROFISSAO). Não muda
  // nada do diálogo de lore original (dialogo[]), só dá ao NPC um "assunto
  // de trabalho" pra puxar quando conversa com outro NPC ou compõe uma
  // saudação nova pro jogador.
  { id:'professor_marcos', nome:'Professor Marcos', profissao:'professor', dialogo:['Os portais levam a mundos de conhecimento!','Aprenda sobre as 4 competências da BNCC.','O fogo do conhecimento ilumina a escuridão da ignorância.'] },
  { id:'ferreiro_joao', nome:'Ferreiro João', profissao:'ferreiro', dialogo:['Precisa de uma arma? Venha até minha Oficina!','O Antivírus é eficaz contra Malwares.','Forje sua defesa contra a desinformação.'] },
  { id:'vigia_pedro', nome:'Vigia Pedro', profissao:'guarda', dialogo:['À noite, os NFTs malignos aparecem!','Fique perto das fogueiras para se proteger.','O conhecimento é a melhor defesa.'] },
  { id:'bibliotecaria_ana', nome:'Bibliotecária Ana', profissao:'bibliotecaria', dialogo:['Leia sobre a história dos portais!','Cada portal guarda um segredo.','A sabedoria está nos livros.'] },
  { id:'curandeira_maria', nome:'Curandeira Maria', profissao:'curandeira', dialogo:['Tenha sempre uma poção de proteção!','As fogueiras afastam os espíritos corruptos.','Cuide da sua mente e do seu corpo.'] },
  { id:'prefeita_lucia', nome:'Prefeita Lúcia', profissao:'prefeita', dialogo:['Bem-vindo à nossa vila!','Ajude a manter a vila segura.','Juntos somos mais fortes contra a desinformação.'] },
  { id:'astronoma_helena', nome:'Astrônoma Helena', profissao:'astronoma', dialogo:['O ciclo do dia e da noite é como a vida: tem altos e baixos.','Observe as estrelas, elas guiam nossos caminhos.'] },
  { id:'pedrinho', nome:'Pedrinho', profissao:'crianca', dialogo:['Você sabia que o conhecimento pode vencer qualquer monstruosidade?','O que você está aprendendo hoje?'] },
  { id:'aninha', nome:'Aninha', profissao:'crianca', dialogo:['Dizem que há um cofre cheio de moedas escondido na floresta!','Cuidado com os NFTs malignos, eles roubam tudo!'] },
  { id:'lucas', nome:'Lucas', profissao:'crianca', dialogo:['Eu sei um atalho para o portal do Norte!','Quer brincar de esconde-esconde comigo?'] },
  { id:'sofia', nome:'Sofia', profissao:'crianca', dialogo:['A vila cresce a cada dia.','Novas pessoas chegam para aprender.'] },
  { id:'sr_rufino', nome:'Sr. Rufino', profissao:'idoso', dialogo:['No meu tempo, não existiam NFTs malignos...','Mas a sabedoria sempre nos protegeu.'] },
  { id:'vova_clara', nome:'Vovó Clara', profissao:'idoso', dialogo:['Acenda uma fogueira e eles fugirão!','O conhecimento é como o fogo: aquece e ilumina.'] },
  { id:'guarda1', nome:'Guarda da Vila', profissao:'guarda', dialogo:['Mantenha-se dentro das muralhas à noite!','Estamos de vigia, mas precisamos da sua ajuda.'] },
  { id:'guarda2', nome:'Guarda da Vila', profissao:'guarda', dialogo:['Qualquer sinal de NFTs malignos, nos avise!','A vila confia em você, explorador.'] },
  // vila. profissao:'professor' (não 'professora') de propósito — reaproveita
  // os mesmos TOPICOS_PARES_PROFISSAO/TOPICOS_POR_PROFISSAO já existentes
  // pra 'professor' (mesmo padrão já usado por Vovô/Vovó ambos com
  // profissao:'idoso'); a chave 'professora' só existe hoje em
  // FabricaYora.PRESETS (aparência do corpo), não no campo `profissao` de
  // gameplay.
  { id:'juliane', nome:'Juliane', profissao:'professor', dialogo:['Adoro ensinar sobre os portais de conhecimento!','Cada aluno aprende de um jeito diferente.','Vamos decompor esse problema juntos?'] }
];
// Bloco 2 "Mundo mais vivo": falas curtas para conversas ENTRE NPCs
// (diferente de npcData.dialogo, que é reservado à interação com o
// jogador via tecla E — não alterado).
const FALAS_SOCIAIS_NPC = ['😄 E aí, tudo bem?', '📚 Sabia que estudei hoje?', '🌟 Que dia lindo!', '😂 Hahaha, boa essa!', '🤔 Já pensou sobre isso?', '👋 Oi!', '💬 Como vai a vila?'];
// [NOVO — Fase 16.4] Sr. Rufino como "diretor" da Escola. O `dialogo`
// original dele em NPCS (linha ~63364, falas de "idoso" sobre NFTs
// malignos) fica INTOCADO — continua valendo integralmente enquanto a
// escola não existir. Este array só é usado como OVERRIDE pontual dentro
// de interagirComNPC() (ver `const dialogo = ...` logo abaixo, mesmo
// padrão de escolha-antes-de-montar-msg já usado ali pro prefixo de
// saudação), e só quando `estadoJogador.escolaConstruida` for true — a
// mudança de "endereço" dele pra perto da escola já existe desde antes
// desta frente (ver ativarEscolaConstruida/moverNpcParaLocal), esta etapa
// só cobre o QUE ele fala depois de já estar lá.
const DIALOGO_SR_RUFINO_DIRETOR = [
  'Bem-vindo à nossa Escola! As crianças estudam toda manhã, das 7h ao meio-dia.',
  'Como diretor, cuido pra que ninguém falte às aulas — o conhecimento é a melhor defesa contra os NFTs malignos.',
  'Procurando o Pedrinho, a Aninha, o Lucas ou a Sofia de manhã? Estão todos na sala — volte depois do meio-dia!',
];
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const DIST_MIN_CHAMAR_ATENCAO_NPC = 4.3;
// =====================================================================
// IA SOCIAL DOS NPCs — DIÁLOGO CONTEXTUAL/PROCEDURAL (NOVO v79)
// =====================================================================
// Pedido do usuário (prioridade máxima do projeto): NPCs que não repetem
// as mesmas frases sempre, considerando profissão, clima, horário e quem
// é o parceiro de conversa. Em vez de tentar "escrever milhares de frases"
// (impraticável e, na prática, pior — frases fixas em massa ainda soam
// repetitivas), a abordagem foi montar bancos de trechos menores POR
// CONTEXTO e combiná-los de forma procedural (gerarFalaSocialNPC) — é
// literalmente o que o pedido original descreve na seção "QUALIDADE DOS
// DIÁLOGOS": "sistema procedural para combinar trechos... gerar milhões de
// diálogos diferentes". Cada linha aqui é curta o bastante pra caber no
// balão de fala (ver criarTexturaBalaoFala) e no tom "roteiro de animação"
// pedido: leve, natural, às vezes engraçado.
//
// ESCOPO DESTA SESSÃO (documentado em detalhe no CHECKPOINT): implementado
// aqui é a conversa NPC↔NPC contextual (profissão, clima, horário, "mesma
// profissão puxa assunto de trabalho") + memória do jogador (NPC reconhece
// quantas vezes já conversou com você, ver interagirComNPC). NÃO
// implementado nesta sessão (fica pendente): estados emocionais com
// mudança de expressão/postura, IA de curiosidade reagindo a sons/portais
// novos, e rotinas autônomas de objetivo (ir trabalhar, comprar comida
// etc.) — são sistemas grandes o bastante pra merecer sessões próprias.
// "Dois professores conversam sobre alunos" etc. — só entra quando os DOIS
// NPCs da conversa têm a MESMA profissão (ver gerarFalaSocialNPC).
const TOPICOS_PARES_PROFISSAO = {
  professor: ['Os alunos de hoje aprendem rápido sobre algoritmos!', 'Preciso preparar a próxima aula sobre Pensamento Computacional.', 'Você viu como o Pedrinho já entende decomposição de problemas?'],
  guarda: ['Nenhum NFT maligno à vista esta noite.', 'As muralhas seguem firmes.', 'Bora reforçar a vigia perto das fogueiras?'],
  crianca: ['Vamos brincar de esconde-esconde depois?', 'Aposto que chego primeiro no portal!', 'Você já viu o dragão lá em cima da montanha?'],
  idoso: ['No meu tempo, a vila era bem menor...', 'As histórias antigas nunca saem de moda.', 'Bons tempos aqueles, não é mesmo?'],
  aldeao: ['A caçada de hoje rendeu bastante.', 'As crianças da aldeia crescem tão rápido.', 'A fogueira de hoje à noite promete boas histórias.']
};
// Assunto "de trabalho" de cada profissão, dito mesmo com um parceiro de
// profissão diferente (ex.: ferreiro fala de forja pra um professor).
const TOPICOS_POR_PROFISSAO = {
  professor: ['A abstração é como filtrar o que realmente importa.', 'Todo problema grande vira fácil quando você decompõe.', 'Adoro ver os alunos resolvendo desafios sozinhos.'],
  ferreiro: ['Um bom Firewall é como uma armadura bem forjada.', 'Estou temperando uma nova arma de Verificação de Fatos.', 'Venha até a forja quando precisar de equipamento.'],
  guarda: ['Fico de olho nos arredores da vila.', 'As fogueiras continuam acesas, por precaução.', 'Reportar qualquer NFT maligno é essencial.'],
  bibliotecaria: ['Encontrei um livro raro sobre a história dos portais.', 'A leitura é uma armadura contra a desinformação.', 'Recomendo dar uma olhada na minha estante nova.'],
  curandeira: ['Preparei mais poções de proteção hoje.', 'Cuidar da mente é tão importante quanto do corpo.', 'As ervas da floresta têm segredos incríveis.'],
  prefeita: ['A vila cresce mais a cada estação.', 'Obrigada por ajudar a manter tudo seguro.', 'Estou planejando novas construções.'],
  astronoma: ['As estrelas contam histórias, se você souber olhar.', 'Hoje o céu está perfeito pra observação.', 'O ciclo do dia e da noite me fascina.'],
  crianca: ['Vamos brincar mais tarde?', 'Achei um cogumelo brilhante escondido!', 'Adoro explorar a floresta com meus amigos.'],
  idoso: ['Sente-se aqui e ouça uma história antiga.', 'As coisas mudaram muito por aqui.', 'A sabedoria vem com o tempo, meu jovem.'],
  aldeao: ['A aldeia sempre acolhe bons visitantes.', 'As tradições seguem vivas entre nós.', 'A caça de hoje foi generosa.'],
  // (ferreiro já existia acima e é reaproveitado pelo novo NPC "Kaique").
  pescador: ['A pesca exige paciência e observação do rio.', 'Cada peixe conta uma história diferente do dia.', 'A maré muda tudo — é preciso saber a hora certa.'],
  mecanico: ['Toda engrenagem travada tem uma causa raiz.', 'Testar peça por peça é o segredo pra encontrar o defeito.', 'Uma boa manutenção evita problemas maiores depois.'],
  cacador: ['A trilha certa exige leitura atenta do terreno.', 'Respeito a floresta — só levo o necessário.', 'Cada pegada conta uma história de quem passou ali.'],
  chefe: ['Uma receita também é um algoritmo de sabor.', 'Organização na cozinha evita desperdício.', 'O tempero certo transforma qualquer prato simples.'],
  pintora: ['Misturar cores é quase uma ciência.', 'Cada mural conta a história de um lugar.', 'A luz do dia muda completamente uma pintura.'],
  fazendeiro: ['Plantar no tempo certo faz toda diferença.', 'A terra recompensa quem cuida dela com constância.', 'Uma boa colheita começa meses antes, no planejamento.'],
  carpinteiro: ['Medir duas vezes, cortar uma só — evita desperdício.', 'Cada móvel começa com um bom projeto.', 'A madeira certa muda a qualidade de tudo.'],
  medica: ['Prevenção é sempre o melhor remédio.', 'Observar os sintomas com calma evita erros.', 'Cuidar da saúde é cuidar do futuro.'],
  bombeiro: ['Segurança em primeiro lugar, sempre.', 'Um plano de emergência bem ensaiado salva vidas.', 'Melhor prevenir um incêndio do que apagar um.'],
  policial: ['A vila é mais segura quando todos colaboram.', 'Prestar atenção aos detalhes evita problemas maiores.', 'Ordem e respeito mantêm tudo em harmonia.'],
  cientista: ['Toda boa resposta começa com uma boa pergunta.', 'Testar hipóteses é como resolver um quebra-cabeça.', 'A curiosidade é a ferramenta mais importante da ciência.'],
  musico: ['Uma boa melodia também segue um padrão lógico.', 'Praticar todo dia é o segredo de tocar bem.', 'A música une as pessoas da vila.'],
  fotografo: ['O momento certo faz toda a diferença numa foto.', 'Cada ângulo conta uma história diferente.', 'Registrar hoje é lembrar amanhã.'],
  minerador: ['As cavernas escondem tesouros e perigos.', 'Cuidado e planejamento evitam acidentes lá embaixo.', 'Cada camada de rocha conta a história da terra.'],
  marinheiro: ['O mar ensina respeito e paciência.', 'Ler o vento e as correntes é essencial pra navegar bem.', 'Cada viagem traz uma história nova.'],
  padeira: ['O tempo certo de fermentação muda tudo.', 'Um bom pão começa com ingredientes de qualidade.', 'O cheirinho do forno anima a manhã inteira.'],
  jardineira: ['Cada planta tem seu próprio ritmo de cuidado.', 'Regar na medida certa evita desperdício de água.', 'Um jardim bem cuidado alegra toda a vila.'],
  eletricista: ['Segurança primeiro — nunca mexo em fio sem desligar.', 'Cada instalação exige planejamento cuidadoso.', 'Uma boa fiação ilumina a vila à noite com segurança.'],
  guia: ['Conhecer bem o caminho evita perder-se.', 'Cada trilha guarda uma vista diferente.', 'Adoro mostrar os cantos escondidos da região.']
};
const COMENTARIOS_CLIMA = {
  sol: ['🌞 Que sol agradável hoje!', 'Ótimo dia pra ficar ao ar livre.'],
  chuva: ['🌧️ Essa chuva refresca bem.', 'Bom seria uma capa contra a chuva.'],
  neve: ['❄️ Nossa, está frio hoje!', 'A neve deixa tudo tão bonito.']
};
const COMENTARIOS_HORA = {
  manha: ['☀️ Bom dia! Já tomou café?', 'A manhã é perfeita pra começar bem o dia.'],
  tarde: ['A tarde está tranquila por aqui.', 'Já almoçou? Eu vou fazer uma pausa.'],
  noite: ['🌙 A noite chegou, fique perto da luz.', 'Melhor voltarmos antes que escureça mais.']
};
const SAUDACOES_PRIMEIRA_VEZ = ['Olá, ainda não te conhecia!', 'Prazer em te conhecer, viajante!', 'Seja bem-vindo à nossa vila!'];
const SAUDACOES_RETORNO = ['Oi de novo!', 'Que bom te ver por aqui outra vez!', 'Voltou pra mais uma conversa?'];
const SAUDACOES_AMIGO = ['Sempre um prazer falar contigo!', 'Já virou parte da vila, sabia?', 'Adoro nossas conversas!'];
// NOVO (v270, memória de NPC mais rica — 3º e último item de Alta
// prioridade da auditoria v246): antes SAUDACOES_AMIGO era a camada mais
// alta. Agora, ao atingir "melhor amigo" (VEZES_MELHOR_AMIGO_NPC
// conversas), existe uma camada acima, mais calorosa.
const SAUDACOES_MELHOR_AMIGO = ['Ei, meu grande amigo! Como você tem passado?', 'Não canso de te ver por aqui — você já é praticamente da família!', 'Lá vem meu amigo favorito da vila!'];
// Comentário disparado quando muitos dias do jogo (diaAtualJogo) se
// passaram desde a última conversa com ESTE NPC específico — reaproveita
// diaAtualJogo, a mesma fonte de verdade já usada pelo rendimento diário
// do banco (ver ultimoDiaRendimentoBanco) e pelas estações do ano.
const DIAS_PARA_COMENTARIO_AUSENCIA_NPC = 3;
// Limiar de conversas pra virar "melhor amigo" — camada acima do
// SAUDACOES_AMIGO já existente (5 conversas).
const VEZES_MELHOR_AMIGO_NPC = 15;
const FALAS_AUSENCIA_NPC = ['Há dias eu não te via por aqui, onde andou?', 'Fazia tempo! Pensei que tinha se mudado da vila.', 'Que saudade — sumiu por uns dias, hein?'];
// Comentário disparado quando o NPC percebe que o jogador subiu de nível
// desde a última vez que conversaram (compara memoria.ultimoNivel salvo
// com estadoJogador.nivel atual, Etapa 2 já existente).
const FALAS_PERCEBEU_EVOLUCAO_NPC = ['Nossa, você está mais forte desde a última vez!', 'Notei que você evoluiu bastante — parabéns!', 'Você cresceu muito desde nossa última conversa!'];
// =====================================================================
// MEMÓRIA SOCIAL ENTRE NPCs — "quem ajudou, quem brigou" (NOVO v84)
// =====================================================================
// Pedido do usuário: memória social mais rica entre os próprios NPCs
// (não só NPC→jogador, que já existia desde a v79). Cada ia.relacoes é um
// mapa { [uidDoOutro]: { valor, motivo, vezes } }:
//   - valor: número (pode ser negativo) que soma ao longo do tempo,
//     conforme os dois interagem. Não normalizado — descreverRelacao()
//     traduz a faixa em texto/emoji.
//   - motivo: string curta do ÚLTIMO evento relevante ('conversaram',
//     'brigaram', 'defenderam a aldeia juntos', 'se casaram') — não um
//     histórico completo (custaria memória/desempenho à toa com centenas
//     de NPCs de teste espalhados pelo mundo), só o mais recente, que é
//     o que qualquer sistema de fala/decisão precisa consultar.
//   - vezes: contador de interações total (qualquer motivo), usado só
//     pra nunca dividir por zero e pra eventualmente pesar decisões por
//     "quão bem se conhecem", não só "quão bem se dão".
// Simétrico por construção: toda chamada de ajustarRelacaoNPCs atualiza
// os dois lados (ent → outro E outro → ent) no mesmo evento, os dois
// enxergam a mesma história.
function ajustarRelacaoNPCs(entA, entB, delta, motivo){
  if(!entA || !entB || entA === entB) return;
  if(!entA.ia.relacoes) entA.ia.relacoes = {};
  if(!entB.ia.relacoes) entB.ia.relacoes = {};
  const A = entA.ia.relacoes[entB.uid] || { valor: 0, motivo: null, vezes: 0 };
  const B = entB.ia.relacoes[entA.uid] || { valor: 0, motivo: null, vezes: 0 };
  A.valor = Math.max(-8, Math.min(10, A.valor + delta));
  B.valor = Math.max(-8, Math.min(10, B.valor + delta));
  A.motivo = motivo; B.motivo = motivo;
  A.vezes++; B.vezes++;
  entA.ia.relacoes[entB.uid] = A;
  entB.ia.relacoes[entA.uid] = B;
}
// Lê o valor de relação de ent PARA o uid informado (0 se nunca interagiram).
function obterValorRelacao(ent, outroUid){
  if(!ent.ia.relacoes) return 0;
  const r = ent.ia.relacoes[outroUid];
  return r ? r.valor : 0;
}
// Traduz um valor numérico de relação em rótulo curto — usado só pra
// texto/decisão, nunca persistido (o valor numérico é a fonte da verdade).
function descreverRelacao(valor){
  if(valor >= 6) return 'melhor amigo';
  if(valor >= 3) return 'amigo';
  if(valor >= 1) return 'conhecido';
  if(valor <= -4) return 'rival';
  if(valor <= -1) return 'desafeto';
  return 'desconhecido';
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function descreverHumor(valor){
  if(valor >= 3) return 'otimo';
  if(valor >= 1) return 'contente';
  if(valor <= -3) return 'pessimo';
  if(valor <= -1) return 'triste';
  return 'neutro';
}
// Decaimento passivo: o humor sempre puxa de volta pra 0 (neutro) com o
// tempo, representando que nenhum evento — bom ou ruim — deveria deixar
// um NPC preso permanentemente no mesmo estado emocional. Chamado uma
// vez por frame por NPC (ver atualizarEntidadesMundo), custo desprezível
// (uma comparação e uma subtração).
function decairHumor(ent, delta){
  if(!ent.ia || ent.ia.humor === undefined || ent.ia.humor === 0) return;
  const taxa = 0.06; // ~16-17s pra decair 1 ponto inteiro
  if(ent.ia.humor > 0) ent.ia.humor = Math.max(0, ent.ia.humor - taxa*delta);
  else ent.ia.humor = Math.min(0, ent.ia.humor + taxa*delta);
}
// =====================================================================
// COR DE EMOÇÃO — bochecha dinâmica ligada a ia.humor (NOVO, Etapa 2)
// =====================================================================
// Pedido do usuário: "cores mais quentes de emoção" nos NPCs. Reaproveita
// ia.humor (sistema v85, ver ajustarHumor/decairHumor acima) em vez de
// criar um estado emocional paralelo — mesmo padrão arquitetural das
// sessões anteriores (memória social v84, humor v85, curiosidade v86).
// Funciona pros dois tipos de NPC (índio de aldeia e genérico da vila)
// porque ambos guardam blushEsq/blushDir em obj.userData._partes (ver
// criarModeloIndio e criarNPC) — não precisa distinguir tipo aqui.
//   humor > 0 (contente/ótimo, ver descreverHumor) -> bochecha esquenta
//     pro laranja (_corBlushFeliz), opacidade sobe com a intensidade.
//   humor < 0 (triste/péssimo) -> bochecha esfria pro azulado pálido
//     (_corBlushTriste), opacidade também sobe com a intensidade (mais
//     visível quanto mais triste, não só quando feliz).
//   humor ~0 (neutro) -> opacidade tende a 0 (quase invisível). Preferido
//     a alternar mesh.visible toda hora, que forçaria recompilar o
//     shader/estado de render a cada troca — só animar opacity é mais
//     barato com transparent:true já fixo na criação do material.
// Interpolação suave (nunca corte brusco) tanto na cor (Color.lerp)
// quanto na opacidade, na mesma velocidade (~0.33s pra alcançar ~63% do
// alvo), pra não "piscar" a cada pequena variação de humor por frame.
const _corBlushFeliz = new THREE.Color(0xFF8844);
const _corBlushTriste = new THREE.Color(0x88AACC);
const _corBlushNeutro = new THREE.Color(0xCC8866);
function atualizarCorEmocao(ent, delta){
  const partes = ent.obj && ent.obj.userData && ent.obj.userData._partes;
  if(!partes || !partes.blushEsq || !partes.blushDir) return;
  const humor = (ent.ia && ent.ia.humor) || 0;
  const intensidade = Math.min(1, Math.abs(humor) / 6);
  const alvoOpacidade = intensidade * 0.55;
  const corAlvo = humor > 0.05 ? _corBlushFeliz : (humor < -0.05 ? _corBlushTriste : _corBlushNeutro);
  const suaviza = Math.min(1, delta*3);
  partes.blushEsq.material.opacity += (alvoOpacidade - partes.blushEsq.material.opacity) * suaviza;
  partes.blushDir.material.opacity += (alvoOpacidade - partes.blushDir.material.opacity) * suaviza;
  partes.blushEsq.material.color.lerp(corAlvo, suaviza);
  partes.blushDir.material.color.lerp(corAlvo, suaviza);
}
// =====================================================================
// IA DE CURIOSIDADE DOS NPCs (NOVO v86)
// =====================================================================
// Terceiro dos quatro sistemas grandes pendentes (1º memória social v84,
// 2º humor v85). Pedido do usuário: NPCs devem "reagir a portais/
// barulhos do mundo". Mesmo padrão arquitetural das duas sessões
// anteriores: conecta-se aos pontos que já existem (estadoSocial,
// portaisInteragiveis, atualizarAldeiasAborigenes, atualizarMalignos) em
// vez de criar uma máquina de estado paralela.
//
// Dois gatilhos, tratados por um único estadoSocial novo ('curioso' →
// 'observando' → volta a 'livre'):
// 1) PORTAIS: cada NPC 'livre' checa periodicamente (ia.timerCuriosidade)
//    se há um portal de zona (portaisInteragiveis) próximo o bastante
//    pra notar, e tem uma chance de ir dar uma espiada.
// 2) BARULHOS: eventos notáveis do mundo registram uma onda temporária
//    numa lista global (barulhosMundo) via registrarBarulho() — hoje
//    alimentada pelo grito de guerra de uma aldeia sob ataque
//    (atualizarAldeiasAborigenes) e por um NFT maligno engajando o
//    jogador de perto (atualizarMalignos). NPCs livres nas proximidades
//    de um barulho ativo têm a mesma chance de ir espiar que teriam com
//    um portal.
//
// Curiosidade NUNCA interrompe conversa, abrigo ou defesa da aldeia (só
// dispara quando estadoSocial === 'livre'), e NPCs da própria aldeia sob
// ataque são excluídos do gatilho de barulho (eles já estão ocupados
// lutando/alertas, ver checagem ia.grupoAldeia.sobAtaque abaixo) — a
// curiosidade é só para vizinhos e passantes, não para quem já está no
// meio do evento. Depois de investigar por alguns segundos (balão ❓
// depois 👀), o NPC volta sozinho a 'livre' com um cooldown razoável
// antes de poder ficar curioso de novo, pra não oscilar sem parar.
const RAIO_CURIOSIDADE_PORTAL = 16;
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const SistemaLua = (function(){
  'use strict';
  // ---- Helpers de orientação/direção (idênticos à demo de referência) ----
  const _zLua = new THREE.Vector3(0,0,1);
  function orient(obj, dir, rotZ=0){
    obj.quaternion.setFromUnitVectors(_zLua, dir);
    if(rotZ) obj.rotateZ(rotZ);
  }
  function dirFace(x, y){
    return new THREE.Vector3(x, y, Math.sqrt(Math.max(1-x*x-y*y, .08))).normalize();
  }
  // ---- Corpo com crateras REBAIXADAS (borda elevada) + grão de superfície ----
  // Icosaedro de alta subdivisão com deslocamento de vértice por direção
  // (cada "cratera"/"bump" é definido por uma direção normalizada + raio
  // angular, testado via ângulo entre o vértice e essa direção — não usa
  // UV nem textura, só geometria + vertex colors pro sombreamento sutil).
  function geoCorpo(R){
    const geo = new THREE.IcosahedronGeometry(R, 4); // flatShading = visual low-poly
    const craters = [[-0.72,0.52,.16,.05],[-0.45,0.78,.12,.04],[-0.88,0.12,.10,.035],
      [-0.62,-0.02,.14,.045],[-0.35,0.05,.06,.025],[-0.75,-0.35,.09,.03],
      [-0.15,0.72,.07,.03],[0.78,0.5,.12,.04],[0.88,-0.2,.14,.045],
      [-0.2,-0.8,.1,.03],[0.5,-0.75,.08,.03]]
      .map(([x,y,r,p])=>({dir:dirFace(x,y), raio:r, prof:p*R}));
    craters.push({dir:new THREE.Vector3(.2,.6,-.75).normalize(), raio:.15, prof:.05*R},
                 {dir:new THREE.Vector3(-.5,-.4,-.7).normalize(), raio:.12, prof:.04*R},
                 {dir:new THREE.Vector3(.6,-.5,-.6).normalize(), raio:.1, prof:.035*R});
    // relevos (bochechas/sobrancelhas) e rebaixos (soquetes dos olhos)
    const bumps = [
      {dir:dirFace(-0.5,-0.28), raio:.35, amp:.03*R}, {dir:dirFace(0.55,-0.3), raio:.35, amp:.03*R},
      {dir:dirFace(-0.3,0.55), raio:.3, amp:.025*R}, {dir:dirFace(0.34,0.57), raio:.3, amp:.025*R},
      {dir:dirFace(-0.3,0.3), raio:.32, amp:-.04*R}, {dir:dirFace(0.34,0.3), raio:.32, amp:-.04*R}];
    const pos = geo.attributes.position, cols = new Float32Array(pos.count*3), v = new THREE.Vector3();
    for(let i=0;i<pos.count;i++){
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
      let off = 0, dark = 0;
      off += .006*R*Math.sin(v.x*31.7+v.y*17.3)*Math.sin(v.y*41.1+v.z*23.9)*Math.sin(v.z*37.3+v.x*13.7); // grão
      for(const c of craters){
        const th = v.angleTo(c.dir);
        if(th < c.raio){ const k = .5+.5*Math.cos(Math.PI*th/c.raio); off -= c.prof*k; dark = Math.max(dark,k); }
        else if(th < c.raio*1.4){ const k = .5+.5*Math.cos(Math.PI*(th-c.raio)/(c.raio*.4)); off += c.prof*.35*k; }
      }
      for(const b of bumps){
        const th = v.angleTo(b.dir);
        if(th < b.raio){ const k = .5+.5*Math.cos(Math.PI*th/b.raio); off += b.amp*k; }
      }
      pos.setXYZ(i, v.x*(R+off), v.y*(R+off), v.z*(R+off));
      const m = .97+.03*Math.sin(v.x*9.1)*Math.sin(v.y*7.3+2)*Math.sin(v.z*8.7+1); // manchas sutis
      const shade = (1-.28*dark)*m;
      cols[3*i]=.95*shade; cols[3*i+1]=.94*shade; cols[3*i+2]=.88*shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols,3));
    geo.computeVertexNormals();
    return geo;
  }
  // ---- Placa curvada "abraçando" a esfera (lábio/dentes/interior da boca) ----
  function camada(shape, off, mat, R){
    const geo = new THREE.ShapeGeometry(shape, 12);
    const p = geo.attributes.position, rr = R+off;
    for(let i=0;i<p.count;i++){
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, Math.sqrt(Math.max(rr*rr-x*x-y*y, 1e-4)));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true;
    return m;
  }
  // ---- Rosto detalhado (olhos c/ contorno, sorrisão, blush) ----
  // Devolve um THREE.Group com userData.olhos (array de grupos, pro
  // piscar) e userData.boca (grupo, pra animar falando) — mesma
  // convenção da demo de referência, pra Fase B reaproveitar sem
  // precisar reler esta função.
  function montarRostoDetalhado(R){
    const g = new THREE.Group();
    const M = c => new THREE.MeshStandardMaterial({ color:c, roughness:.55, side:THREE.DoubleSide });
    const matPreto=M(0x141414), matOlho=M(0xfdfdfa), matIris=M(0x93a08e),
          matSobr=M(0x6f6f6a), matBoca=M(0x3d0f0f), matDentes=M(0xffffff),
          matLingua=M(0xc93838), matRim=M(0xfaf7ee), matBlush=M(0xe8a090);
    // olhos ovais: contorno preto + branco + íris + anel + pupila + brilho
    const olhos = [];
    for(const [ex,ey] of [[-0.30,0.30],[0.34,0.30]]){
      const dir = dirFace(ex,ey), og = new THREE.Group();
      og.position.copy(dir).multiplyScalar(R*.98); orient(og,dir);
      const mk = (geo,mat,z,px=0,py=0)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(px,py,z); m.castShadow=true; og.add(m); return m; };
      mk(new THREE.SphereGeometry(.295*R,14,12), matPreto, -.02*R);          // contorno
      mk(new THREE.SphereGeometry(.27*R,14,12), matOlho, 0);                 // globo
      mk(new THREE.SphereGeometry(.115*R,12,10), matIris, .21*R);            // íris
      mk(new THREE.TorusGeometry(.115*R,.013*R,6,18), matPreto, .215*R);     // anel da íris
      mk(new THREE.SphereGeometry(.06*R,10,8), matPreto, .26*R);             // pupila
      mk(new THREE.SphereGeometry(.022*R,8,6), matOlho, .30*R, .04*R, .05*R);// brilho
      g.add(og); olhos.push(og);
    }
    // sobrancelhas grossas inclinadas
    for(const [bx,by,tilt] of [[-0.33,0.66,.55],[0.37,0.68,-.18]]){
      const dir = dirFace(bx,by);
      const b = new THREE.Mesh(new THREE.TorusGeometry(.17*R,.05*R,6,14,Math.PI*.8), matSobr);
      b.scale.set(1,.55,.5); b.position.copy(dir).multiplyScalar(R*1.02);
      orient(b,dir,tilt); b.castShadow=true; g.add(b);
    }
    // sorrisão: interior escuro + lábio elevado + dentes + língua
    const boca = new THREE.Group();
    const P = s => {
      const c={x:.02,y:-.42}, Rr=R;
      const f = p => [(c.x+(p[0]-c.x)*s)*Rr, (c.y+(p[1]-c.y)*s)*Rr];
      const A=f([-0.55,-0.18]), B=f([0.58,-0.12]), T=f([0.0,-0.36]), D=f([0.06,-1.12]);
      const p = new THREE.Path(); p.moveTo(...A); p.quadraticCurveTo(...T,...B); p.quadraticCurveTo(...D,...A);
      return p;
    };
    const interior = new THREE.Shape(P(1).getPoints(40));
    const rim = new THREE.Shape(P(1.16).getPoints(40));
    rim.holes.push(new THREE.Path(P(1).getPoints(40)));
    const dentesShape = (()=>{
      const c={x:.02,y:-.42}, Rr=R;
      const f = p => [(c.x+(p[0]-c.x))*Rr, (c.y+(p[1]-c.y))*Rr];
      const A=f([-0.55,-0.18]), B=f([0.58,-0.12]), T=f([0.0,-0.36]), D2=f([0.02,-0.68]);
      const p = new THREE.Path(); p.moveTo(...A); p.quadraticCurveTo(...T,...B); p.quadraticCurveTo(...D2,...A);
      return new THREE.Shape(p.getPoints(40));
    })();
    boca.add(camada(interior,.03,matBoca,R));    // interior escuro
    boca.add(camada(rim,.08,matRim,R));          // lábio/borda elevada
    boca.add(camada(dentesShape,.06,matDentes,R)); // faixa de dentes
    for(const [lx,ly,lr] of [[0.02,-0.60,.21],[0.24,-0.55,.17]]){ // língua volumosa
      const dir = dirFace(lx,ly);
      const l = new THREE.Mesh(new THREE.SphereGeometry(lr*R,10,8), matLingua);
      l.position.copy(dir).multiplyScalar(R*.9); l.scale.z=.7; l.castShadow=true; boca.add(l);
    }
    g.add(boca);
    // blush/marquinhas rosadas nos cantos da boca
    for(const [cx,cy,rot] of [[-0.62,-0.16,2.4],[0.66,-0.10,-0.6]]){
      const dir = dirFace(cx,cy);
      const bl = new THREE.Mesh(new THREE.TorusGeometry(.08*R,.018*R,5,10,Math.PI), matBlush);
      bl.position.copy(dir).multiplyScalar(R*1.01); orient(bl,dir,rot); g.add(bl);
    }
    g.userData = { olhos, boca };
    return g;
  }
  // ---- Geometria da fase "crescente" (usada por crescente/minguante) ----
  function geoCrescente(R){
    const cx=.62*R, r2=Math.hypot(cx,R), a=Math.atan2(R,-cx), N=22, pts=[];
    for(let i=0;i<=N;i++){ const t=Math.PI/2+Math.PI*i/N; pts.push(new THREE.Vector2(Math.cos(t)*R, Math.sin(t)*R)); }
    const t0 = 2*Math.PI-a;
    for(let i=1;i<N;i++){ const t=t0+(a-t0)*i/N; pts.push(new THREE.Vector2(cx+Math.cos(t)*r2, Math.sin(t)*r2)); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts),
      { depth:.3, bevelEnabled:true, bevelThickness:.22, bevelSize:.18, bevelSegments:2, steps:1 });
    geo.center();
    return geo;
  }
  // ---- Rosto simplificado da fase crescente (perfil, só um lado visível) ----
  function montarFaceCresc(R){
    const g = new THREE.Group();
    const M = c => new THREE.MeshStandardMaterial({ color:c, roughness:.55, side:THREE.DoubleSide });
    const matOlho=M(0xfdfdfa), matPreto=M(0x141414), matSobr=M(0x6f6f6a),
          matBoca=M(0x3d0f0f), matDentes=M(0xffffff), matLingua=M(0xc93838);
    const og = new THREE.Group(); og.position.set(-.7*R,.35*R,.3*R);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(.17*R,10,8), matOlho);
    const pp = new THREE.Mesh(new THREE.SphereGeometry(.07*R,8,6), matPreto); pp.position.z=.12*R;
    const ct = new THREE.Mesh(new THREE.SphereGeometry(.185*R,10,8), matPreto); ct.position.z=-.02*R;
    og.add(ct,gl,pp); g.add(og);
    const sb = new THREE.Mesh(new THREE.TorusGeometry(.12*R,.028,5,8,Math.PI), matSobr);
    sb.position.set(-.66*R,.6*R,.3*R); sb.rotation.z=.25; g.add(sb);
    const boca = new THREE.Group();
    const fd = new THREE.Mesh(new THREE.SphereGeometry(.22*R,12,10), matBoca); fd.scale.set(1,.8,.45);
    const dt = new THREE.Mesh(new THREE.BoxGeometry(.24*R,.07*R,.09*R), matDentes); dt.position.set(0,.1*R,.07*R);
    const lg = new THREE.Mesh(new THREE.SphereGeometry(.12*R,10,8), matLingua); lg.position.set(0,-.08*R,.06*R);
    boca.add(fd,dt,lg); boca.position.set(-.6*R,-.4*R,.3*R); boca.rotation.z=-.45; g.add(boca);
    g.userData = { olhos:[og], boca };
    return g;
  }
  // ════════════════════════════════════════════════════════════════════
  // puras da Fase A. Devolve um THREE.Group PRONTO, com um método
  // `setFase('cheia'|'crescente'|'minguante'|'nova')` em userData — mas
  // AINDA sem ser adicionado à `cena` do hub nem a `entidadesMundo`
  // (isso é Fase C). Testável isoladamente: `SistemaLua.criarLua()` e
  // inspecionar o objeto no console, sem nenhum efeito colateral no jogo.
  //
  // Reaproveita literalmente a nota do checkpoint anterior: "crescente e
  // minguante reaproveitam a mesma geometria espelhada (scale.x=-1)" —
  // por isso só existe UM grupo `faseCrescente`, alternado via
  // `scale.x` em vez de duplicar a malha para "minguante".
  //
  // Escala (R): decisão do usuário registrada no checkpoint desta versão
  // — "a Lua deve ter as mesmas proporções do Sol no jogo". O Sol no hub
  // não é um mesh 3D: é luz direcional (`luzSol`) + 2 sprites billboard
  // (`spriteRostoSol` escala 60, `spriteHaloSol` escala 90 — ver bloco
  // "Céu Vivo", ~linha 5480). A Lua ATUAL (pré-SistemaLua) também é
  // híbrida: `luaMesh` (esfera lisa R=14) + sprites de rosto/sombra por
  // cima (`spriteRostoLua` escala 20). Ou seja, a Lua hoje já renderiza
  // MENOR que o Sol (20 vs 60) — não são proporcionais. R_PADRAO abaixo
  // mira o diâmetro do disco do Sol (2×raio ≈ escala do sprite-rosto,
  // 60) em vez do tamanho atual da Lua: R=30. Isso NÃO é aplicado a
  // nada ainda (Fase C decide se o SistemaLua substitui `luaMesh`/
  // sprites ou coexiste — ver pendência nova no checkpoint) — é só o
  // padrão default de `criarLua()` caso a Fase C não passe `cfg.raio`.
  const R_PADRAO = 30;
  function criarLua(cfg = {}){
    const R = cfg.raio ?? R_PADRAO;
    const raiz = new THREE.Group();
    raiz.name = 'Lua';
    // ---- Fase cheia: corpo com crateras + rosto detalhado ----
    const matCorpo = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.85, metalness:0 });
    const corpoCheio = new THREE.Mesh(geoCorpo(R), matCorpo);
    corpoCheio.castShadow = corpoCheio.receiveShadow = true;
    const rostoCheio = montarRostoDetalhado(R);
    const grupoCheia = new THREE.Group();
    grupoCheia.name = 'faseCheia';
    grupoCheia.add(corpoCheio, rostoCheio);
    // ---- Fase crescente/minguante: geometria em foice + rosto simplificado ----
    // geoCrescente() não gera atributo 'color' (não passa pelo mesmo
    // deslocamento por vértice de geoCorpo), então usa cor sólida em vez
    // de vertexColors — evita erro de shader por atributo ausente.
    const matCrescente = new THREE.MeshStandardMaterial({ color:0xf2eee0, roughness:.8, metalness:0 });
    const corpoCrescente = new THREE.Mesh(geoCrescente(R), matCrescente);
    corpoCrescente.castShadow = true;
    const rostoCrescente = montarFaceCresc(R);
    const grupoCrescente = new THREE.Group();
    grupoCrescente.name = 'faseCrescente';
    grupoCrescente.add(corpoCrescente, rostoCrescente);
    raiz.add(grupoCheia, grupoCrescente);
    // Troca de fase: mostra/esconde os dois grupos e espelha
    // `grupoCrescente` (scale.x=-1) para representar "minguante" sem
    // duplicar geometria. "nova" fica com os dois grupos invisíveis por
    // enquanto (Fase D decide se mostra uma silhueta escura em vez de
    // sumir por completo).
    function setFase(fase){
      grupoCheia.visible = (fase === 'cheia');
      grupoCrescente.visible = (fase === 'crescente' || fase === 'minguante');
      grupoCrescente.scale.x = (fase === 'minguante') ? -1 : 1;
      raiz.userData.faseAtual = fase;
    }
    raiz.userData = {
      raio: R,
      grupos: { cheia: grupoCheia, crescente: grupoCrescente }, // minguante reusa 'crescente' espelhado
      olhos: { cheia: rostoCheio.userData.olhos, crescente: rostoCrescente.userData.olhos },
      boca: { cheia: rostoCheio.userData.boca, crescente: rostoCrescente.userData.boca },
      faseAtual: null,
      setFase
    };
    setFase(cfg.fase || 'cheia');
    return raiz;
  }
  // API pública — geometria/rosto da Fase A + fábrica do modelo da Fase B.
  // Ainda NADA disso é chamado em lugar nenhum do jogo (ver nota acima:
  // `criarLua()` devolve o Group pronto, mas ninguém dá `cena.add()` nele
  // nesta fase — isso fica pra Fase C).
  return {
    dirFace, orient, geoCorpo, camada, montarRostoDetalhado, geoCrescente, montarFaceCresc,
    criarLua, R_PADRAO
  };
})();
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function aplicarVisualRegionalNPC(npc, perfil){
  if(!npc || !npc.raiz || !perfil || typeof THREE === 'undefined') return;
  const P = npc.P || {};
  const raiz = npc.raiz;
  const add = (obj)=>{ obj.castShadow=true; obj.receiveShadow=true; raiz.add(obj); return obj; };
  // Guarda para evitar duplicação em respawns/reaplicações.
  if(raiz.userData._visualRegionalNPC) return;
  raiz.userData._visualRegionalNPC = perfil.id;
  const mat = (c, extra={}) => new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:.72}, extra));
  if(perfil.roupa === 'quente' || perfil.roupa === 'leve'){
    // Região quente: visual de roupa fresca; em adultos, parte do tronco
    // fica sem camisa. Para crianças/idosos preservamos uma peça leve.
    const semCamisa = !npc.idade || (npc.idade !== 'crianca' && npc.idade !== 'idoso');
    if(semCamisa && P.tronco){
      const pele = new THREE.Color(npc._corPeleRegional || 0xc98d5f);
      P.tronco.material = mat(pele.getHex(), {roughness:.82});
      [P.bracoE, P.bracoD].forEach(b=>{
        if(b && b.children && b.children[0] && b.children[0].material) b.children[0].material = mat(pele.getHex(), {roughness:.82});
      });
    } else if(P.tronco){ P.tronco.material = mat(0xf2e2c4); }
    // Faixa leve na cintura para não parecer um modelo sem acabamento.
    add(new THREE.Mesh(new THREE.TorusGeometry(.31,.025,6,16), mat(0x6d4425))).position.set(0,.88,0);
  } else if(perfil.roupa === 'quente' || perfil.roupa === 'protecao'){
    // Camada de proteção simples para frio/altitude/caverna.
    const casaco = add(new THREE.Mesh(new THREE.CylinderGeometry(.315,.34,.72,12), mat(perfil.id==='frio'?0x53677a:0x5a5366)));
    casaco.position.set(0,1.08,0);
    casaco.scale.set(1,1,.98);
    const gola = add(new THREE.Mesh(new THREE.TorusGeometry(.17,.045,7,16), mat(0x2e3947)));
    gola.position.set(0,1.43,0); gola.rotation.x=Math.PI/2;
    if(perfil.id==='frio'){
      const cachecol = add(new THREE.Mesh(new THREE.CylinderGeometry(.12,.15,.22,10), mat(0x8b3f4f)));
      cachecol.position.set(0,1.48,.02);
    }
  } else if(perfil.roupa === 'impermeavel'){
    const capa = add(new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.68,12), mat(0x4b6657)));
    capa.position.set(0,1.08,0);
    const capuz = add(new THREE.Mesh(new THREE.TorusGeometry(.16,.035,7,14), mat(0x33483e)));
    capuz.position.set(0,1.45,0); capuz.rotation.x=Math.PI/2;
  } else if(perfil.roupa === 'aventura'){
    const colete = add(new THREE.Mesh(new THREE.CylinderGeometry(.31,.33,.55,12), mat(0x765a36)));
    colete.position.set(0,1.12,.015);
  }
}
function adaptarComportamentoRegionalNPC(ia, perfil){
  if(!ia || !perfil) return;
  ia.regiao = perfil.id;
  ia.regiaoNome = perfil.nome;
  ia.perfilRegional = { fatorAtividade:perfil.fatorAtividade, sociabilidade:perfil.sociabilidade, abrigo:perfil.abrigo };
  ia.perfil = ia.perfil || {};
  ia.perfil.sociabilidade = Math.max(0, Math.min(1, ia.perfil.sociabilidade * perfil.sociabilidade));
  ia.fatorAtividadeRegional = perfil.fatorAtividade;
  ia.preferenciaAbrigoRegional = perfil.abrigo;
  ia.timerSocial = Math.max(1, ia.timerSocial / perfil.fatorAtividade);
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const NPCS_PROFISSOES = [
  { id:'prof_pescador',    nome:'Zeca, o Pescador',      profissao:'pescador',
    dialogo:['A pesca de hoje foi boa, veio com fartura!','O rio guarda muitos segredos, se você souber esperar.'] },
  { id:'prof_mecanico',    nome:'Bento, o Mecânico',     profissao:'mecanico',
    dialogo:['Toda máquina tem um jeito certo de consertar.','Depurar um problema é como ajustar uma engrenagem: passo a passo.'] },
  { id:'prof_cacador',     nome:'Yara, a Caçadora',      profissao:'cacador',
    dialogo:['A floresta ensina paciência a quem sabe observar.','Cada trilha conta uma história, se você prestar atenção.'] },
  { id:'prof_chefe',       nome:'Dudu, o Chef',          profissao:'chefe',
    dialogo:['Uma boa receita também é uma sequência de passos, sabia?','Vem provar o meu ensopado especial da vila!'] },
  { id:'prof_pintora',     nome:'Íris, a Pintora',       profissao:'pintora',
    dialogo:['Cada cor conta uma parte diferente da história.','Venha ver meu mural sobre a vila — ainda estou terminando.'] },
  { id:'prof_fazendeiro',  nome:'Chico, o Fazendeiro',   profissao:'fazendeiro',
    dialogo:['A colheita desse ano promete!','Plantar exige planejamento — nada cresce da noite pro dia.'] },
  { id:'prof_carpinteiro', nome:'Tomé, o Carpinteiro',   profissao:'carpinteiro',
    dialogo:['Toda casa boa começa com uma base bem construída.','Precisa de móveis novos? Procure minha oficina!'] },
  { id:'prof_medica',      nome:'Dra. Beatriz',          profissao:'medica',
    dialogo:['Cuide bem da sua saúde, viajante.','Prevenir é sempre melhor que remediar.'] },
  { id:'prof_bombeiro',    nome:'Renê, o Bombeiro',      profissao:'bombeiro',
    dialogo:['Fique longe das fogueiras à noite, por precaução!','Estamos sempre prontos pra ajudar em uma emergência.'] },
  { id:'prof_policial',    nome:'Marta, a Policial',     profissao:'policial',
    dialogo:['Mantenha a vila segura — qualquer coisa estranha, me avise.','A ordem na vila depende de todos nós.'] },
  { id:'prof_cientista',   nome:'Dr. Ítalo',             profissao:'cientista',
    dialogo:['A ciência responde perguntas com testes, não com achismo.','Estou estudando um novo fenômeno perto do portal!'] },
  { id:'prof_musico',      nome:'Léo, o Músico',         profissao:'musico',
    dialogo:['Uma boa música alegra qualquer dia na vila.','Quer ouvir uma canção nova que estou compondo?'] },
  { id:'prof_fotografo',   nome:'Caio, o Fotógrafo',     profissao:'fotografo',
    dialogo:['Estou registrando os lugares mais bonitos da vila.','Sorria! Essa paisagem merece ser guardada.'] },
  { id:'prof_minerador',   nome:'Gustavo, o Minerador',  profissao:'minerador',
    dialogo:['As cavernas por aqui escondem minérios raros.','Cuidado ao explorar fundo demais sem luz.'] },
  { id:'prof_marinheiro',  nome:'Nando, o Marinheiro',   profissao:'marinheiro',
    dialogo:['Já cruzei águas bem mais agitadas que essas.','O mar ensina respeito por forças maiores que a gente.'] },
  { id:'prof_padeira',     nome:'Elisa, a Padeira',      profissao:'padeira',
    dialogo:['O pão fresquinho sai do forno daqui a pouco!','Nada como o cheirinho de pão pela manhã.'] },
  { id:'prof_jardineira',  nome:'Rosa, a Jardineira',    profissao:'jardineira',
    dialogo:['Cada planta precisa do seu próprio cuidado.','Venha ver as flores que plantei essa semana!'] },
  { id:'prof_ferreiro2',   nome:'Kaique, o Ferreiro',    profissao:'ferreiro',
    dialogo:['Uma boa forja exige fogo constante e paciência.','Trago sempre ferramentas novas pra quem precisar.'] },
  { id:'prof_eletricista', nome:'Vitória, a Eletricista', profissao:'eletricista',
    dialogo:['Cuidado com fios soltos — segurança em primeiro lugar!','Estou instalando novas luzes pra vila à noite.'] },
  { id:'prof_guia',        nome:'Otávio, o Guia',        profissao:'guia',
    dialogo:['Posso te mostrar os melhores caminhos da região!','Conheço cada trilha ao redor da vila como a palma da mão.'] }
];
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function definirNpcAldeiaObjetivoMissao(npcEnt, valor){
  if(npcEnt && npcEnt.item) npcEnt.item.protegidoMissaoAtual = !!valor;
}
// ================================================================
// ROBÔ QUIZ BNCC
// ================================================================
const BANCO_PERGUNTAS_QUIZ = [
  // Pensamento Computacional
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'O que é Pensamento Computacional?', alternativas: ['Habilidade de programar em várias linguagens', 'Processo de resolução de problemas usando conceitos da computação', 'Uso exclusivo de computadores para cálculos', 'Memorização de algoritmos'], correta: 1, explicacao: 'Pensamento Computacional é uma abordagem para resolver problemas que envolve decomposição, reconhecimento de padrões, abstração e algoritmos.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'Qual das alternativas abaixo NÃO é um pilar do Pensamento Computacional?', alternativas: ['Decomposição', 'Reconhecimento de Padrões', 'Abstração', 'Decoração de código'], correta: 3, explicacao: 'Os pilares são Decomposição, Reconhecimento de Padrões, Abstração e Algoritmos. "Decoração de código" não é um pilar.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'O que significa "decomposição" no Pensamento Computacional?', alternativas: ['Dividir um problema complexo em partes menores', 'Juntar várias partes em um todo', 'Ignorar detalhes irrelevantes', 'Criar um algoritmo perfeito'], correta: 0, explicacao: 'Decomposição é a técnica de quebrar um problema grande em partes menores e mais gerenciáveis.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'Qual destes é um exemplo de algoritmo no dia a dia?', alternativas: ['Uma receita de bolo', 'Uma pintura', 'Uma música', 'Um poema'], correta: 0, explicacao: 'Uma receita de bolo é um algoritmo: uma sequência de passos para alcançar um resultado.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'A abstração no Pensamento Computacional consiste em:', alternativas: ['Focar apenas nos detalhes importantes, ignorando os irrelevantes', 'Criar cópias de objetos', 'Escrever código sem comentários', 'Testar programas'], correta: 0, explicacao: 'Abstração é o processo de filtrar informações irrelevantes para se concentrar no que é essencial para resolver o problema.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Mundo Digital
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que é um "NFT" (Token Não Fungível)?', alternativas: ['Um tipo de criptomoeda', 'Um ativo digital único que representa a posse de algo', 'Um sistema de armazenamento em nuvem', 'Um antivírus'], correta: 1, explicacao: 'NFTs são tokens que representam a posse de um item digital único, como arte, música ou itens de jogos.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'Qual a principal característica de um "Token Não Fungível"?', alternativas: ['Ser divisível', 'Ser intercambiável', 'Ser único e não divisível', 'Ter valor fixo'], correta: 2, explicacao: 'NFTs são únicos e não podem ser trocados em uma base de igual para igual (não fungíveis).', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que é um "Smart Contract"?', alternativas: ['Um contrato de trabalho', 'Um contrato digital autoexecutável', 'Um documento impresso', 'Uma lei'], correta: 1, explicacao: 'Smart Contracts são programas armazenados em blockchain que executam automaticamente quando as condições são atendidas.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'Qual destes é um exemplo de aplicação de NFTs?', alternativas: ['Arte digital', 'Moeda corrente', 'Livros físicos', 'Transporte público'], correta: 0, explicacao: 'NFTs são amplamente usados para representar arte digital, colecionáveis e itens de jogos.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que significa "Web3"?', alternativas: ['A terceira versão da internet', 'A internet das coisas', 'Uma nova forma de rede descentralizada baseada em blockchain', 'Um navegador'], correta: 2, explicacao: 'Web3 refere-se a uma visão da internet onde os usuários têm mais controle sobre seus dados e identidades, usando tecnologias descentralizadas como blockchain.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Cultura Digital
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'O que é "Cultura Digital"?', alternativas: ['Conjunto de hábitos e práticas relacionados ao uso de tecnologias digitais', 'Apenas o uso de redes sociais', 'A história dos computadores', 'Programação de software'], correta: 0, explicacao: 'Cultura Digital abrange as práticas, valores e formas de interação que surgem com o uso das tecnologias digitais.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'Qual destes é um exemplo de "cidadania digital"?', alternativas: ['Respeitar os outros online', 'Compartilhar senhas', 'Baixar conteúdo ilegal', 'Trollar em fóruns'], correta: 0, explicacao: 'Cidadania digital envolve o uso responsável, ético e seguro da tecnologia, respeitando os outros no ambiente online.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'O que é "desinformação" no contexto digital?', alternativas: ['Informação falsa compartilhada intencionalmente', 'Informação verdadeira', 'Um tipo de vírus', 'Um jogo online'], correta: 0, explicacao: 'Desinformação é a disseminação deliberada de informações falsas para enganar ou manipular.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'Como podemos combater a desinformação?', alternativas: ['Verificando a fonte das informações', 'Compartilhando sem ler', 'Acreditando em tudo que vê', 'Ignorando'], correta: 0, explicacao: 'A melhor forma de combater a desinformação é verificar a credibilidade da fonte e checar os fatos antes de compartilhar.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'Qual o papel da "inclusão digital"?', alternativas: ['Garantir que todos tenham acesso e habilidades para usar a tecnologia', 'Excluir quem não sabe usar computadores', 'Criar mais redes sociais', 'Desenvolver aplicativos'], correta: 0, explicacao: 'Inclusão digital visa democratizar o acesso à tecnologia e capacitar as pessoas para usá-la de forma produtiva.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Educação Financeira
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que é Educação Financeira?', alternativas: ['Aprender a investir em ações', 'Conhecimento para tomar decisões financeiras conscientes', 'Gastar todo o salário', 'Economizar dinheiro sem gastar nada'], correta: 1, explicacao: 'Educação Financeira é o conjunto de conhecimentos que permite às pessoas tomar decisões financeiras mais informadas e responsáveis.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'Qual a importância de um "orçamento pessoal"?', alternativas: ['Controlar gastos e planejar o uso do dinheiro', 'Gastar mais', 'Não ter controle financeiro', 'Fazer dívidas'], correta: 0, explicacao: 'Um orçamento ajuda a planejar como o dinheiro será usado, evitando gastos desnecessários e dívidas.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que significa "juros compostos"?', alternativas: ['Juros calculados apenas sobre o valor inicial', 'Juros calculados sobre o valor inicial mais os juros acumulados', 'Juros fixos', 'Ausência de juros'], correta: 1, explicacao: 'Juros compostos são calculados sobre o montante total, ou seja, o valor inicial mais os juros já acumulados.', recompensa: { tipo: 'diamante', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'Qual a melhor estratégia para começar a investir?', alternativas: ['Investir todo o salário de uma vez', 'Começar com pequenos valores e aprender', 'Pedir dinheiro emprestado para investir', 'Investir em algo que não conhece'], correta: 1, explicacao: 'O ideal é começar com pequenos valores, aprender sobre os diferentes tipos de investimento e aumentar gradualmente.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que é "diversificação" em investimentos?', alternativas: ['Investir em um único tipo de ativo', 'Distribuir investimentos em diferentes tipos de ativos para reduzir riscos', 'Guardar todo o dinheiro na poupança', 'Comprar ações de uma única empresa'], correta: 1, explicacao: 'Diversificar significa espalhar o dinheiro em diferentes tipos de investimentos para diminuir o risco de perda.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Mais perguntas para completar
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'O que é um "algoritmo"?', alternativas: ['Uma sequência finita de passos para resolver um problema', 'Um bug em um programa', 'Um tipo de vírus', 'Uma linguagem de programação'], correta: 0, explicacao: 'Algoritmo é uma sequência de instruções lógicas e finitas para resolver um problema ou executar uma tarefa.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que é "blockchain"?', alternativas: ['Um tipo de banco', 'Um livro-razão digital descentralizado e seguro', 'Um navegador', 'Um sistema de e-mail'], correta: 1, explicacao: 'Blockchain é uma tecnologia de registro distribuído que armazena dados em blocos encadeados, garantindo segurança e transparência.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'O que é "netiqueta"?', alternativas: ['Um conjunto de regras de etiqueta para o ambiente online', 'Uma rede social', 'Um protocolo de internet', 'Um tipo de computador'], correta: 0, explicacao: 'Netiqueta é o conjunto de boas práticas e regras de convivência no ambiente digital.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que é "inflação"?', alternativas: ['Aumento geral e contínuo dos preços', 'Diminuição dos preços', 'Estabilidade econômica', 'Queda do poder de compra'], correta: 0, explicacao: 'Inflação é o aumento persistente e generalizado dos preços de bens e serviços, reduzindo o poder de compra da moeda.', recompensa: { tipo: 'moeda', valor: 50 } },
  // mais perguntas por eixo pra alimentar as temporadas sem repetir tanto.
  // Pensamento Computacional
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'O que é "reconhecimento de padrões" no Pensamento Computacional?', alternativas: ['Identificar semelhanças ou repetições entre problemas', 'Desenhar um padrão artístico', 'Copiar o código de outra pessoa', 'Ignorar dados repetidos'], correta: 0, explicacao: 'Reconhecimento de padrões é notar semelhanças entre problemas para reutilizar soluções já conhecidas.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'Em um fluxograma, o losango geralmente representa:', alternativas: ['Início ou fim do processo', 'Uma decisão (sim/não)', 'Uma impressão de resultado', 'Um comentário'], correta: 1, explicacao: 'O losango em fluxogramas indica um ponto de decisão, onde o caminho se divide conforme uma condição.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'Uma "instrução condicional" (se... então...) serve para:', alternativas: ['Repetir um bloco de código várias vezes', 'Tomar decisões diferentes conforme uma condição', 'Guardar dados na memória', 'Desenhar na tela'], correta: 1, explicacao: 'Condicionais permitem que o programa escolha caminhos diferentes dependendo se uma condição é verdadeira ou falsa.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'O que é um "loop" (laço de repetição) em programação?', alternativas: ['Um erro no programa', 'Um bloco de código que se repete enquanto uma condição for válida', 'Uma variável', 'Um tipo de dado'], correta: 1, explicacao: 'Um loop repete um trecho de código automaticamente enquanto uma condição definida continuar verdadeira.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'pensamento_computacional', nivel: 1, pergunta: 'Por que testar um algoritmo com exemplos diferentes é importante?', alternativas: ['Para deixar o código mais bonito', 'Para verificar se ele funciona em vários casos, não só no óbvio', 'Não é importante', 'Só serve para atrasar o trabalho'], correta: 1, explicacao: 'Testar com casos variados ajuda a encontrar falhas que passariam despercebidas testando só um exemplo.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Mundo Digital
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que é a "nuvem" (cloud) na computação?', alternativas: ['Um clima ruim para os servidores', 'Armazenamento e processamento de dados via internet, em vez do próprio dispositivo', 'Um tipo de vírus', 'Uma marca de computador'], correta: 1, explicacao: 'Computação em nuvem é o uso de servidores remotos, acessados pela internet, para guardar ou processar dados.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que caracteriza a "Inteligência Artificial" (IA)?', alternativas: ['Sistemas que simulam capacidades humanas, como aprender e reconhecer padrões', 'Um robô físico apenas', 'Um programa que nunca erra', 'Um tipo de vírus de computador'], correta: 0, explicacao: 'IA é a área que desenvolve sistemas capazes de realizar tarefas que normalmente exigiriam inteligência humana, como aprender e reconhecer padrões.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que é "senha forte"?', alternativas: ['Uma senha curta e fácil de lembrar', 'Uma senha longa, com letras, números e símbolos, difícil de adivinhar', 'A mesma senha usada em todos os sites', 'O nome do usuário repetido'], correta: 1, explicacao: 'Uma senha forte combina letras maiúsculas, minúsculas, números e símbolos, e é difícil de adivinhar ou quebrar.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'mundo_digital', nivel: 1, pergunta: 'O que é "phishing"?', alternativas: ['Um jogo online', 'Uma tentativa de golpe para roubar dados pessoais se passando por algo confiável', 'Um tipo de conexão de internet', 'Um antivírus'], correta: 1, explicacao: 'Phishing é uma fraude em que criminosos se passam por instituições confiáveis para roubar dados como senhas e números de cartão.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Cultura Digital
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'O que é "pegada digital"?', alternativas: ['O rastro de dados que deixamos ao usar a internet', 'Uma marca de tênis', 'Um vírus de computador', 'Um tipo de senha'], correta: 0, explicacao: 'Pegada digital é o conjunto de dados e rastros que uma pessoa deixa ao navegar, postar ou interagir online.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'O que é "cyberbullying"?', alternativas: ['Uma brincadeira sem consequências', 'Intimidação ou assédio praticado por meios digitais', 'Um jogo em equipe', 'Um tipo de rede social'], correta: 1, explicacao: 'Cyberbullying é o uso de tecnologias digitais para intimidar, humilhar ou assediar alguém repetidamente.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'Antes de compartilhar uma notícia impactante, o que é mais recomendado fazer?', alternativas: ['Compartilhar rápido, antes que outros compartilhem', 'Verificar a fonte e checar se é verdadeira', 'Ignorar sempre', 'Alterar o texto para chamar mais atenção'], correta: 1, explicacao: 'Checar a fonte e os fatos antes de compartilhar ajuda a frear a propagação de notícias falsas.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'cultura_digital', nivel: 1, pergunta: 'O que a LGPD (Lei Geral de Proteção de Dados) busca proteger?', alternativas: ['Os dados pessoais dos cidadãos', 'Apenas empresas de tecnologia', 'Somente senhas de banco', 'Direitos autorais de músicas'], correta: 0, explicacao: 'A LGPD é a lei brasileira que regula o uso, coleta e tratamento de dados pessoais, protegendo a privacidade dos cidadãos.', recompensa: { tipo: 'diamante', valor: 50 } },
  // Educação Financeira
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que é uma "reserva de emergência"?', alternativas: ['Dinheiro guardado para imprevistos, de fácil acesso', 'Um empréstimo bancário', 'Dinheiro investido em ações de risco', 'O salário do mês'], correta: 0, explicacao: 'A reserva de emergência é uma quantia guardada para cobrir imprevistos (como perda de renda ou despesas médicas), sem precisar recorrer a dívidas.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que diferencia "necessidade" de "desejo" no consumo consciente?', alternativas: ['Não há diferença', 'Necessidade é essencial para viver bem; desejo é algo que se quer, mas pode esperar', 'Desejo é sempre mais barato', 'Necessidade é sempre supérflua'], correta: 1, explicacao: 'Consumo consciente envolve distinguir o que é essencial (necessidade) do que é um desejo que pode ser adiado ou planejado.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'O que é "poupar"?', alternativas: ['Gastar tudo o que se ganha', 'Guardar parte do dinheiro recebido para uso futuro', 'Pedir dinheiro emprestado', 'Investir sem planejamento'], correta: 1, explicacao: 'Poupar é a prática de guardar uma parte do dinheiro recebido, em vez de gastá-lo todo, para usar no futuro.', recompensa: { tipo: 'moeda', valor: 50 } },
  { eixo: 'educacao_financeira', nivel: 1, pergunta: 'Antes de comprar algo parcelado, é importante verificar principalmente:', alternativas: ['A cor do produto', 'Se as parcelas cabem no orçamento e se há juros embutidos', 'Se a loja é bonita', 'Se os amigos também compraram'], correta: 1, explicacao: 'É essencial checar se as parcelas cabem no orçamento mensal e entender se existem juros, para evitar dívidas.', recompensa: { tipo: 'diamante', valor: 50 } },
];
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const ITEM_CASA_VILA = {
  id: 'casa_vila_npc', tipo: 'construcao', subtipo: 'casa_vila',
  nome: 'Casa da Vila', icone: '🏠',
  descricao: 'Uma casinha aconchegante da vila. Pode ser explorada.',
  solido: true, interativo: true, fixo: true
};
// Gerador genérico de trecho reto de rua com calçada (Fase 4c.3) —
// reaproveitável pra qualquer ligação futura entre pontos fixos do mapa,
// mesmo espírito de criarModeloCabana (UMA função parametrizada, não um
// trecho de código por rua). Puramente decorativo/cenário, sem colisão
// própria (mesmo tratamento dos postes decorativos abaixo, em
// construirVila) — adicionado direto em `cena`, fora do pipeline de
// instanciarObjetoMundo/entidadesMundo (não precisa salvar/restaurar).
// calçadas e os postes da muralha são adicionados direto em `cena`
// casa_vila/estabelecimento_trabalho) nunca os alcançava — mesmo depois
// de uma casa distante ficar invisível, a rua/calçada que leva até ela
// continuava sendo desenhada por completo. Este array module-level
// coleta {obj, x, z} de cada trecho curto de rua (mesmo segmento já
// usado pra seguir o relevo, ver loop abaixo) e de cada poste da
// muralha, pra um corte por distância igual em espírito ao das casas —
// SEM tocar em NPC/IA/colisão (nenhum destes objetos tem colisão
// própria, ver comentários originais da função). Só populado quando
// existe (sempre existe; é criado no load do script, antes de qualquer
// chamada a criarTrechoRuaCalcada/construirVila).
const OBJETOS_DECORATIVOS_VILA_PARA_LOD_384 = [];
// [NOVO — Etapa 1.4 do prompt de atualização, "Postes de iluminação"]
// Materiais ÚNICOS e COMPARTILHADOS por todo o mundo (não um por poste,
// nem um por rua) — qualquer rua criada por criarTrechoRuaCalcada usa
// exatamente estas 2 instâncias, então acender/apagar TODOS os postes ao
// mesmo tempo (dia/noite) é 1 write em cada material, não um loop por
// poste. Zero THREE.PointLight nova (regra fixa do projeto, ver as
// dezenas de comentários "sem PointLight nova" espalhados pelo arquivo) —
// mesmo padrão já usado pelas tochas do castelo/vila (esfera/objeto com
// material emissivo, iluminação real vem da luzAmbiente/luzSol/luzLua já
// existentes). "Luz real" aqui significa reagir de verdade ao ciclo
// dia/noite (como a fogueira da vila, ver atualizarPostesIluminacaoRua397
// mais abaixo), não uma THREE.Light de verdade por poste — a otimização
// pedida pro Android É justamente evitar isso.
const matPosteIluminacaoHaste397 = new THREE.MeshStandardMaterial({ color: 0x2e2e30, roughness: 0.75, metalness: 0.3 });
const matPosteIluminacaoLampada397 = new THREE.MeshStandardMaterial({
  color: 0x554021, emissive: 0xffb347, emissiveIntensity: 0, roughness: 0.4
}); // emissiveIntensity começa em 0 (dia); atualizarPostesIluminacaoRua397() acende à noite
const LUZ_POSTE_ILUMINACAO_ACESA_397 = 1.7; // mesma ordem de grandeza de matChamaCastelo (1.6)
// [NOVO — Fase 1.5, "upgrade dos postes pra PointLight limitada"] Decisão
// do usuário (CONTROLE-ETAPAS-HUB-2_0, "DECISÃO TOMADA"): trocar pra
// THREE.PointLight real, mas com limite rígido — só os 1–2 postes mais
// próximos do avatar ganham luz de verdade, o resto continua 100%
// emissivo (comportamento acima, inalterado). Registro leve de todos os
// postes já criados, só com a posição mundial — não usa
// OBJETOS_DECORATIVOS_VILA_PARA_LOD_384 porque aquele array mistura
// postes com trechos de rua/calçada (não dá pra filtrar só postes sem
// custo todo frame). Populado 1x no nascimento de cada poste, nunca
// mexido depois (postes são estáticos, não se movem nem somem).
const TODOS_POSTES_ILUMINACAO_397 = [];
// Quantos postes, no máximo, recebem PointLight real ao mesmo tempo, por
// perfil gráfico (mesmo padrão de PERFIS_GRAFICOS/qualidadeGrafica) —
// decisão assumida (reversível): o teto pedido pelo usuário (1–2) vira
// 2 em média/realista, 1 em simples, e 0 em ultraleve (perfil "usa se o
// jogo estiver travando muito" — mantém só o emissivo, igual era antes
// desta fase). MAX_POSTES_POINTLIGHT_397 é o maior valor da tabela e
// também o tamanho do pool abaixo.
// [ALTERADO — 22-9-26] Teto de PointLight real reduzido de 2 pra 1 em
// TODOS os perfis que tinham 2 (realista/média) — pedido do Rogério pra
// aliviar o custo de luz dinâmica, na mesma rodada em que os postes
// ficaram mais espaçados. `simples` já era 1, `ultraleve` continua 0
// (só emissivo, comportamento mais barato de todos).
const LIMITE_POSTES_POINTLIGHT_POR_PERFIL_397 = { realista: 1, media: 1, simples: 1, ultraleve: 0 };
const MAX_POSTES_POINTLIGHT_397 = 1;
// Pool FIXO de PointLight reais, criado 1x no load do módulo — nunca
// `new THREE.PointLight` em tempo de execução (item 29 do prompt:
// "NÃO criar... centenas de luzes dinâmicas" / "limitar luzes
// dinâmicas"). Cada uma nasce invisível/intensidade 0 e é só
// reposicionada/religada pros postes mais próximos a cada ciclo de
// atualizarPointLightPostesProximos397() (throttled, ver função).
// distance reduzido de 9 pra 7 nesta mesma rodada (22-9-26): a luz real
// cobre só o entorno imediato do poste mais próximo, mais barata pro
// motor de sombra/atenuação sem ficar perceptível pro jogador (o
// emissivo da lâmpada em si continua com o alcance visual de sempre,
// só a luz que ilumina o ENTORNO ficou mais curta). decay=2 é o físico
// padrão do three.js, mesmo usado em luzes pontuais já existentes no jogo.
const POOL_POINTLIGHT_POSTES_397 = [];
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function obterAlturaRua397(x, z, incluirCalcada){ // [P5] 3º parâmetro opcional: inclui calçadas (só o suporte do avatar usa)
  let melhorY = null;
  let melhorDist2 = Infinity;
  for(const rua of SUPERFICIES_RUA_PARA_SUPORTE_397){
    const vx = rua.fimX - rua.iniX, vz = rua.fimZ - rua.iniZ;
    const comp2 = vx*vx + vz*vz;
    if(comp2 <= 0.000001) continue;
    const t = Math.max(0, Math.min(1, ((x-rua.iniX)*vx + (z-rua.iniZ)*vz) / comp2));
    const px = rua.iniX + vx*t, pz = rua.iniZ + vz*t;
    const dx = x-px, dz = z-pz;
    const dist2 = dx*dx + dz*dz;
    const meiaLargura = Math.max(0.1, ((incluirCalcada && rua.larguraTotal) ? rua.larguraTotal : rua.largura)*0.5); // [P5]
    if(dist2 <= meiaLargura*meiaLargura && dist2 < melhorDist2){
      melhorDist2 = dist2;
      melhorY = (rua.yIni !== undefined) ? rua.yIni + (rua.yFim - rua.yIni) * t : rua.y; // [P5] rampa contínua (ruas antigas seguem com y fixo)
    }
  }
  return melhorY;
}
// Etapa 1.2 — faixa de exclusão física/visual das ruas. Usa a mesma
// geometria registrada em SUPERFICIES_RUA_PARA_SUPORTE_397, sem criar um
// segundo sistema de caminhos. O raio do objeto entra no teste para que
// árvores/rochas/construções não encostem na faixa de circulação.
function estaSobreRua397(x, z, raioObjeto=0, margemExtra=0.25){
  const lista = SUPERFICIES_RUA_PARA_SUPORTE_397;
  if(!lista.length) return false;
  for(const rua of lista){
    const vx = rua.fimX - rua.iniX, vz = rua.fimZ - rua.iniZ;
    const comp2 = vx*vx + vz*vz;
    if(comp2 <= 0.000001) continue;
    const t = Math.max(0, Math.min(1, ((x-rua.iniX)*vx + (z-rua.iniZ)*vz) / comp2));
    const px = rua.iniX + vx*t, pz = rua.iniZ + vz*t;
    const dx = x-px, dz = z-pz;
    const meiaFaixa = Math.max(0.1, rua.largura*0.5) + Math.max(0, raioObjeto) + margemExtra;
    if(dx*dx + dz*dz <= meiaFaixa*meiaFaixa) return true;
  }
  return false;
}
// chunks, replantios e plantios manuais também devem respeitar a faixa da rua.
// Mantemos a mesma função de rua, sem criar um segundo cadastro.
function arvorePodeOcuparPosicao397(x, z, raio=0.35){
  return !estaSobreRua397(x, z, raio, 0.35);
}
// recriados a cada chamada. Aqui: (1) alturas por VÉRTICE lidas do terreno CRU (nunca de `alturaTerrenoAvatar`, que já inclui a própria rua → somaria +0,03 por segmento);
// Kill-switch: abrir com ?ruaTijolo=0 (lido na hora de construir a vila) ou window.RUA_TIJOLINHO_P5.ativo = false ANTES de a vila ser criada.
function _ruaP5Estado(){
  if(window.RUA_TIJOLINHO_P5) return window.RUA_TIJOLINHO_P5;
  let on = true; try{ on = !/[?&]ruaTijolo=0/.test(location.search); }catch(e){}
  return (window.RUA_TIJOLINHO_P5 = { ativo: on, tileRua: 1.6, tileCalcada: 1.3, larguraCalcada: 1.3, saia: 0.3, texRua: null, texCalcada: null, matRua: null, matCapRua: null, matCalcada: null, ruas: 0, segmentos: 0, texturasCriadas: 0 });
}
function _ruaP5Rng(seed){ let a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function _ruaP5Materiais(E){
  if(E.matRua) return E;
  const mk = function(w, h, desenhar){ const c = document.createElement('canvas'); c.width = w; c.height = h; desenhar(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; try{ t.colorSpace = THREE.SRGBColorSpace; }catch(e){} try{ t.anisotropy = 4; }catch(e){} E.texturasCriadas++; return t; };
  const rng = _ruaP5Rng(374030);
  E.texRua = mk(256, 256, function(x, w, h){   // tile de 1,6 u: 8 fiadas × 4 tijolos (≈0,4 × 0,2 u), aparelho "meio a meio"
    x.fillStyle = '#c9bfa5'; x.fillRect(0, 0, w, h);
    const linhas = 8, ah = h / linhas, aw = w / 4;
    for(let r = 0; r < linhas; r++){ const off = (r % 2) ? aw / 2 : 0;
      for(let k = -1; k < 4; k++){ const bx = k * aw + off, R = 150 + rng() * 40, G = 70 + rng() * 28, B = 52 + rng() * 22;
        x.fillStyle = 'rgb(' + (R | 0) + ',' + (G | 0) + ',' + (B | 0) + ')'; x.fillRect(bx + 1.5, r * ah + 1.5, aw - 3, ah - 3);
        x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(bx + 1.5, r * ah + ah - 4.5, aw - 3, 3); } }
  });
  E.texCalcada = mk(128, 128, function(x, w, h){   // lajotas claras, 2 por tile de 1,3 u
    x.fillStyle = '#cfcabd'; x.fillRect(0, 0, w, h);
    for(let i = 0; i < 2; i++){ const v = 200 + rng() * 14; x.fillStyle = 'rgb(' + (v | 0) + ',' + ((v - 4) | 0) + ',' + ((v - 14) | 0) + ')'; x.fillRect(2, i * 64 + 2, w - 4, 60); }
  });
  const base = { roughness: 0.92, side: THREE.DoubleSide };
  E.matRua = new THREE.MeshStandardMaterial(Object.assign({ map: E.texRua }, base));
  E.matCapRua = new THREE.MeshStandardMaterial(Object.assign({ map: E.texRua, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, base));
  E.matCalcada = new THREE.MeshStandardMaterial(Object.assign({ map: E.texCalcada }, base));
  return E;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const OFFSET_JOGADOR_GARRAS_DRAGAO = new THREE.Vector3(0, -3.4, 1.2); // abaixo e um pouco à frente do corpo do dragão, como se estivesse preso pelas garras traseiras
// ════════════════════════════════════════════════════════════════════
//
// 9.1 — GARRAS NOS OMBROS. Antes, o avatar carregado ficava num
// deslocamento fixo em coordenadas de MUNDO (OFFSET_JOGADOR_GARRAS_DRAGAO,
// acima — que não girava junto com a guinada do dragão nem acompanhava a
// escala/inclinação dele) e NENHUMA garra encostava nele: as patas do
// dragão terminam ~3 unidades acima dos ombros do avatar, então ele parecia
// "flutuar" pendurado no nada. Agora:
//   (a) o avatar é ancorado num ponto do espaço LOCAL do dragão
//       (ANCORA_OMBROS_CAPTURA_DRAGAO) — acompanha guinada, inclinação e
//       escala; a âncora é o ponto médio dos OMBROS reais do avatar (lidos
//       dos pivôs bracoEsquerdo/bracoDireito), então funciona com qualquer
//       proporção de ombros do Editor de Avatar;
//   (b) duas garras de captura (criadas sob demanda na 1ª captura, filhas
//       de dragao.obj, invisíveis fora da captura) esticam-se todo frame das
//       patas dianteiras até cada ombro, com mão + 4 garras que envolvem o
//       ombro — nunca "flutuam" porque o ponto final é o ombro medido no
//       mesmo frame;
//   (c) o avatar "sobe" até as garras em DURACAO_AGARRE_GARRAS_DRAGAO (0,5s,
//       interpolado no espaço local do dragão) em vez de teleportar.
// O código antigo de posicionamento (OFFSET_JOGADOR_GARRAS_DRAGAO) foi
// MANTIDO e continua rodando antes — as funções novas só sobrescrevem a
// posição depois, dentro de try/catch (se algo falhar, vale o antigo).
//
// 9.2 — DANO POR TICK. Enquanto está nas garras, o jogador sofre dano em
// intervalos fixos, via aplicarDanoJogador() (o mesmo caminho de dano
// unificado da Fase 6: hit-stun de 0,5s, bloqueio/talentos, flash de tela,
// tremor, número flutuante, vibração). O "feedback visual das garras
// pressionando o ombro" é o aperto: a cada tick as garras fecham, engrossam
// e a mão pulsa (apertoGarrasCapturaDragao também sacode braços/pernas do
// avatar em aplicarPoseCapturaDragao).
// DECISÕES ASSUMIDAS (não perguntadas — todas viram constantes abaixo):
//   • dano-base 4 por tick × fatorDificuldadeGeral() (fácil 3 / normal 4 /
//     difícil 5), a cada 1,5s, 1º tick 1,0s depois do agarre;
//   • o dano das garras NÃO mata (CAPTURA_DRAGAO_PODE_MATAR=false): nunca
//     leva abaixo de 1 HP — o risco de morte fica reservado à QUEDA da
//     Fase 10/17. Trocar pra true faz o tick poder matar; nesse caso a
//     captura é encerrada na hora (liberarJogadorDasGarrasDragao) pra não
//     "puxar" o avatar de volta depois do desmaio na fogueira.
const ANCORA_OMBROS_CAPTURA_DRAGAO = new THREE.Vector3(0, -0.9, 1.5); // espaço LOCAL do dragão (frente = +z; barriga ~ y 1.0); onde fica o ponto médio dos ombros
const PONTOS_FIXACAO_GARRAS_CAPTURA_DRAGAO = [ // espaço LOCAL: onde as garras esticadas saem do corpo (perto das patas dianteiras)
  new THREE.Vector3(-1.2, 1.1, 1.6),
  new THREE.Vector3( 1.2, 1.1, 1.6)
];
const ELEVACAO_MAO_ACIMA_OMBRO_CAPTURA_DRAGAO = 0.14;
const DURACAO_AGARRE_GARRAS_DRAGAO = 0.5; // s — avatar sobe do chão até as garras
const POSE_CAPTURA_BRACOS_PARA_CIMA_LEGADA = false; // true = pose antiga (braços erguidos, v186); false = braços soltos/debatendo (com as garras nos ombros, os braços pra cima atravessariam as garras)
const DANO_TICK_CAPTURA_DRAGAO = 4;
const INTERVALO_DANO_CAPTURA_DRAGAO = 1.5; // s
const ATRASO_PRIMEIRO_DANO_CAPTURA_DRAGAO = 1.0; // s
const CAPTURA_DRAGAO_PODE_MATAR = false;
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function resolverCaminhoAudio(caminhoLocal, caminhoDjango){
  const emDjango = typeof window !== 'undefined' && !!window.DJANGO_STATIC_URL;
  return emDjango ? caminhoDjango : caminhoLocal;
}
function gerarSlugSer(nome){
  if(!nome || typeof nome !== 'string') return '';
  return nome
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_') // espaço/pontuação/especial vira "_"
    .replace(/^_+|_+$/g, ''); // sem "_" sobrando nas pontas
}
// Comportamentos sonoros padrão previstos pela Regra 27 (nem todo ser
// usa os 5 — quem chama escolhe o subconjunto real aplicável).
const COMPORTAMENTOS_AUDIO_SER_PADRAO = ['idle', 'movimento', 'ataque', 'dano', 'morte'];
// nomeSer: nome legível do ser (ex. "Cobra Gigante").
// comportamentos: array de strings (ex. ['idle','ataque','morte']) —
// se omitido, usa os 5 padrão da Regra 27.
// Devolve array de { id, ser, comportamento, arquivo, caminhoLocal, caminhoDjango }.
function gerarIdentificadoresAudioSer(nomeSer, comportamentos){
  const slug = gerarSlugSer(nomeSer);
  if(!slug) return [];
  const lista = (Array.isArray(comportamentos) && comportamentos.length) ? comportamentos : COMPORTAMENTOS_AUDIO_SER_PADRAO;
  return lista.map(comportamento=>{
    const comportamentoSlug = gerarSlugSer(comportamento);
    const id = `${slug}_${comportamentoSlug}`;
    const arquivo = `${id}.mp3`;
    return {
      id,
      ser: nomeSer,
      comportamento,
      arquivo,
      caminhoLocal: `assets/audio/${arquivo}`,
      caminhoDjango: `media/hub/audio/${arquivo}`
    };
  });
}
// de seres. `Map` (não objeto plano) pro mesmo padrão já usado em 28
// outros pontos do jogo pra registros indexados por chave. Chave = id
// gerado por gerarIdentificadoresAudioSer (ex. "cobra_gigante_ataque").
// Valor = a entrada inteira ({id, ser, comportamento, arquivo,
// caminhoLocal, caminhoDjango, status}), status sempre "pending" ou
// "ready". "ready" só é setado pela 12.7 (carregamento real bem
// sucedido) — nunca por esta função.
const registroAudioSeres = new Map();
// Gera os identificadores de um ser (via gerarIdentificadoresAudioSer)
// e insere cada um no registroAudioSeres com status "pending" — SALVO
// se já existir uma entrada com aquele id marcada "ready": nesse caso
// a entrada existente é preservada intacta (chamar esta função de novo
// pro mesmo ser, ex. ao recarregar a página, nunca reseta um áudio que
// já estava funcionando). Devolve o array de entradas resultantes
// (já refletindo o que ficou no registro, não o que foi gerado agora).
function registrarAudioSer(nomeSer, comportamentos){
  const geradas = gerarIdentificadoresAudioSer(nomeSer, comportamentos);
  return geradas.map(entrada=>{
    const existente = registroAudioSeres.get(entrada.id);
    if(existente && existente.status === 'ready'){
      return existente; // preserva progresso real, não sobrescreve
    }
    const registrada = { ...entrada, status: 'pending' };
    registroAudioSeres.set(entrada.id, registrada);
    return registrada;
  });
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function dispararFlashCombo(){
  const el = document.getElementById('flash-combo');
  if(!el) return;
  el.classList.remove('ativo');
  void el.offsetWidth; // força reflow para poder reativar a animação em sequência
  el.classList.add('ativo');
}
// combate: é apenas uma camada de feedback acionada pelo pipeline universal
// de dano quando o 4º acerto do combo encontra um maligno comum em estado
// crítico. O alvo precisa já estar abaixo do limiar de execução; o efeito
// apenas transforma aquele acerto de combo em encerramento cinematográfico.
function dispararFlashFinalizador(){
  const el = document.getElementById('flash-finalizador');
  if(!el) return;
  el.classList.remove('ativo');
  void el.offsetWidth;
  el.classList.add('ativo');
}
// Item 8 (pós v186) — Alerta de Perigo: mesmo padrão de reflow forçado do
// combo acima, cor própria (laranja/vermelho, ver #flash-perigo-dragao no
// CSS). Chamada de dentro de atualizarDragoes() junto do toast de aviso já
// existente, reaproveitando o mesmo cooldown (timerAvisoDragaoJogador).
function dispararFlashPerigoDragao(){
  const el = document.getElementById('flash-perigo-dragao');
  if(!el) return;
  el.classList.remove('ativo');
  void el.offsetWidth;
  el.classList.add('ativo');
}
// =====================================================================
// SISTEMA DE FEEDBACK VISUAL PADRÃO (Etapa 6.2 — Redesign Visual)
// =====================================================================
// Combina, atrás de UMA função com receitas nomeadas, os 4 primitivos de
// feedback que já existiam espalhados pelo jogo: partícula
// (explodirEstrelas, ver seção COLETA DE CRISTAIS), tremor de câmera
// (iniciarTremorCamera, ver bloco do Sandworm), flash de tela (mesmo
// padrão de reflow forçado do #flash-combo/#flash-perigo-dragao logo
// acima) e som (novo tocarSomFeedbackPositivo, mesmo espírito 100%
// procedural via Web Audio API já usado em todo o jogo — ver
// tocarSomExplosaoAreia etc.). NENHUM dos 4 primitivos foi alterado; só
// passaram a ser reaproveitados também por aqui. Objetivo (Etapa 6.2,
// escopo escolhido pelo usuário): aplicar em 3 eventos que hoje só
// mostram toast, sem nenhum efeito visual/sonoro — subir de nível
// (ganharXP), desbloquear conquista (verificarDesbloqueiosConquistas) e
// concluir uma fabricação (fabricarItem).
//
// Tremor de câmera fica de fora das 3 receitas abaixo por escolha própria
// (não pedida em detalhe): tremor combina com IMPACTO/dano recebido (uso
// atual, Sandworm/combate), não com eventos de celebração — mas a receita
// aceita um `tremor` porque o sistema é genérico, pra eventos futuros que
// façam sentido (e.g. explosão, chefão derrotado) poderem usá-lo sem
// precisar de nova infraestrutura.
const RECEITAS_FEEDBACK_VISUAL = {
  nivel:     { corFlash: 'rgba(255,224,102,0.42)', corParticula: 0xffe066, tremor: null },
  conquista: { corFlash: 'rgba(255,184,77,0.42)',  corParticula: 0xffb84d, tremor: null },
  craft:     { corFlash: null,                      corParticula: 0x8fe1ff, tremor: null },
};
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const SUBTIPOS_MALIGNOS = ['sussurrador', 'verme', 'sombra', 'enxame', 'virus', 'trojano', 'ransomware', 'zumbi', 'robo_defeituoso', 'cavaleiro_sombrio', 'aranha_dados', 'golem_codigo'];
// =====================================================================
// ENCICLOPÉDIA DA SEGURANÇA DIGITAL (sistema "Sombras Digitais")
// =====================================================================
// Conteúdo educativo fixo por subtipo de maligno. Nada aqui precisa ser
// persistido (só QUAIS subtipos já foram descobertos, em
// estadoJogador.enciclopediaDescoberta) — o texto em si é dado estático,
// igual ao restante de CATALOGO_GALERIA.
const DADOS_ENCICLOPEDIA = {
  sussurrador: {
    nome: 'Sussurrador (Fake News)', emoji: '👻',
    representa: 'Notícias falsas e desinformação espalhadas propositalmente na internet.',
    comoFunciona: 'Cria manchetes chamativas e emocionais, muitas vezes sem fonte confiável, para se espalhar rápido antes de ser verificada.',
    exemplos: 'Correntes de mensagem alarmistas, sites que imitam portais de notícia reais, imagens tiradas de contexto.',
    prevencao: 'Verifique a fonte antes de compartilhar, procure a notícia em veículos confiáveis e desconfie de textos que só querem gerar raiva ou medo.'
  },
  verme: {
    nome: 'Verme de Dados (Malware)', emoji: '🐛',
    representa: 'Programas maliciosos que se espalham sozinhos entre computadores e arquivos.',
    comoFunciona: 'Aproveita falhas de segurança para se copiar automaticamente, sem precisar que a vítima clique em nada.',
    exemplos: 'Worms que se espalham por redes locais ou pen-drives infectados.',
    prevencao: 'Mantenha o sistema e os programas sempre atualizados e use um antivírus confiável.'
  },
  sombra: {
    nome: 'Sombra-Isca (Phishing)', emoji: '🎣',
    representa: 'Golpes que imitam algo confiável (banco, loja, prêmio) para roubar dados ou dinheiro.',
    comoFunciona: 'Cria links, e-mails ou telas falsas muito parecidas com as originais para enganar a vítima a digitar senha ou dados de cartão.',
    exemplos: 'E-mails de "seu prêmio foi liberado", mensagens de "seu banco precisa confirmar seus dados".',
    prevencao: 'Nunca clique em links de mensagens suspeitas; digite o endereço do site direto no navegador e confira sempre a URL.'
  },
  enxame: {
    nome: 'Enxame Spam-bot (Bots)', emoji: '🪲',
    representa: 'Robôs automatizados que agem em massa, sozinhos são fracos, mas em grupo sobrecarregam sistemas.',
    comoFunciona: 'Milhares de contas ou programas automáticos disparam mensagens, comentários ou acessos ao mesmo tempo.',
    exemplos: 'Contas-bot espalhando spam nas redes sociais, ataques que sobrecarregam sites com acessos falsos.',
    prevencao: 'Denuncie contas suspeitas de spam e desconfie de perfis que só repetem a mesma mensagem em massa.'
  },
  virus: {
    nome: 'Vírus de Código', emoji: '🧬',
    representa: 'Programas que se anexam a arquivos ou programas legítimos e se espalham quando esse arquivo é executado.',
    comoFunciona: 'Precisa que a vítima execute o arquivo infectado; a partir daí, se copia para outros arquivos do sistema.',
    exemplos: 'Arquivos ".exe" piratas infectados, anexos de e-mail disfarçados de documentos.',
    prevencao: 'Não abra arquivos de fontes desconhecidas e mantenha um antivírus ativo e atualizado.'
  },
  trojano: {
    nome: 'Cavalo de Troia (Trojan)', emoji: '🎁',
    representa: 'Programas que se disfarçam de algo útil ou desejável para enganar a vítima a instalá-los.',
    comoFunciona: 'Parece um presente, jogo ou programa legítimo, mas ao ser instalado abre portas para invasores ou rouba dados.',
    exemplos: 'Aplicativos falsos de jogos gratuitos, "cracks" de programas pagos.',
    prevencao: 'Baixe programas só de fontes oficiais e desconfie de ofertas boas demais para ser verdade.'
  },
  ransomware: {
    nome: 'Ransomware', emoji: '🔒',
    representa: 'Programas que sequestram (criptografam) arquivos ou sistemas e cobram resgate para liberar de volta.',
    comoFunciona: 'Bloqueia o acesso a arquivos importantes e exige pagamento (geralmente em criptomoeda) para "devolver" o acesso.',
    exemplos: 'Ataques que travam hospitais, empresas e órgãos públicos até que um resgate seja pago.',
    prevencao: 'Mantenha backups regulares dos seus arquivos em outro lugar e nunca pague resgate — isso incentiva novos ataques.'
  },
  zumbi: {
    nome: 'Zumbi Digital (Dispositivo Zumbi)', emoji: '🧟',
    representa: 'Um aparelho infectado que passa a obedecer ordens remotas de um invasor, sem o dono perceber.',
    comoFunciona: 'Depois de infectado por um malware, o dispositivo entra numa rede de "zumbis" (botnet) que o invasor controla à distância, usando-o para atacar outros alvos.',
    exemplos: 'Câmeras e roteadores domésticos infectados usados em ataques em massa contra sites.',
    prevencao: 'Troque senhas padrão de aparelhos conectados à internet e mantenha o firmware sempre atualizado.'
  },
  robo_defeituoso: {
    nome: 'Robô Defeituoso (Bug de Software)', emoji: '🤖',
    representa: 'Um erro de programação (bug) que faz um programa se comportar de forma inesperada.',
    comoFunciona: 'Uma falha na lógica ou no código escapa dos testes e só aparece durante o uso real, às vezes travando o sistema ou abrindo brechas de segurança.',
    exemplos: 'Aplicativos que travam sozinhos, sites que mostram informações erradas por causa de um erro de código.',
    prevencao: 'Sempre instale atualizações — elas costumam trazer correções (patches) para bugs já descobertos.'
  },
  cavaleiro_sombrio: {
    nome: 'Cavaleiro Sombrio (Cibercrime / Dark Web)', emoji: '🗡️',
    representa: 'Uma área escondida da internet, acessível só com ferramentas especiais, usada por criminosos digitais.',
    comoFunciona: 'Criminosos negociam ali dados roubados, senhas vazadas e ferramentas de ataque, longe da vigilância comum da internet.',
    exemplos: 'Venda de listas de senhas vazadas, contratação de serviços de ataque cibernético.',
    prevencao: 'Use senhas diferentes para cada serviço e verifique se seus dados apareceram em vazamentos conhecidos.'
  },
  aranha_dados: {
    nome: 'Aranha de Dados (Coleta sem Consentimento)', emoji: '🕷️',
    representa: 'Programas que vasculham a internet juntando dados pessoais das pessoas sem pedir autorização.',
    comoFunciona: 'Varre perfis, sites e formulários públicos coletando nomes, fotos e outras informações, muitas vezes para vender ou usar em golpes.',
    exemplos: 'Perfis falsos criados a partir de fotos e dados copiados de redes sociais.',
    prevencao: 'Configure seu perfil como privado e pense bem antes de deixar dados pessoais em sites desconhecidos.'
  },
  golem_codigo: {
    nome: 'Golem de Código (Exploit)', emoji: '🗿',
    representa: 'Uma técnica que aproveita uma falha de segurança conhecida em um sistema para invadi-lo.',
    comoFunciona: 'Quanto mais tempo uma falha fica sem correção, mais forte e perigoso o ataque baseado nela pode ficar.',
    exemplos: 'Ataques que exploram versões antigas de programas que nunca foram atualizadas.',
    prevencao: 'Mantenha sempre a versão mais recente de sistemas e programas — é a principal defesa contra exploits conhecidos.'
  }
};
//<<< FIM DO TRECHO ORIGINAL 14

export { criarGeradorSeedCaverna, abrirJuncoesCavernaProcedural, _geoHasteTochaCav, _geoSuporteTochaCav, _geoChamaTochaCav, _geoNucleoTochaCav, _matHasteTochaCav, _matSuporteTochaCav, _matChamaTochaCav, _matNucleoTochaCav, NPCS, FALAS_SOCIAIS_NPC, DIALOGO_SR_RUFINO_DIRETOR, DIST_MIN_CHAMAR_ATENCAO_NPC, TOPICOS_PARES_PROFISSAO, TOPICOS_POR_PROFISSAO, COMENTARIOS_CLIMA, COMENTARIOS_HORA, SAUDACOES_PRIMEIRA_VEZ, SAUDACOES_RETORNO, SAUDACOES_AMIGO, SAUDACOES_MELHOR_AMIGO, DIAS_PARA_COMENTARIO_AUSENCIA_NPC, VEZES_MELHOR_AMIGO_NPC, FALAS_AUSENCIA_NPC, FALAS_PERCEBEU_EVOLUCAO_NPC, ajustarRelacaoNPCs, obterValorRelacao, descreverRelacao, descreverHumor, decairHumor, _corBlushFeliz, _corBlushTriste, _corBlushNeutro, atualizarCorEmocao, RAIO_CURIOSIDADE_PORTAL, SistemaLua, aplicarVisualRegionalNPC, adaptarComportamentoRegionalNPC, NPCS_PROFISSOES, definirNpcAldeiaObjetivoMissao, BANCO_PERGUNTAS_QUIZ, ITEM_CASA_VILA, OBJETOS_DECORATIVOS_VILA_PARA_LOD_384, matPosteIluminacaoHaste397, matPosteIluminacaoLampada397, LUZ_POSTE_ILUMINACAO_ACESA_397, TODOS_POSTES_ILUMINACAO_397, LIMITE_POSTES_POINTLIGHT_POR_PERFIL_397, MAX_POSTES_POINTLIGHT_397, POOL_POINTLIGHT_POSTES_397, obterAlturaRua397, estaSobreRua397, arvorePodeOcuparPosicao397, _ruaP5Estado, _ruaP5Rng, _ruaP5Materiais, OFFSET_JOGADOR_GARRAS_DRAGAO, ANCORA_OMBROS_CAPTURA_DRAGAO, PONTOS_FIXACAO_GARRAS_CAPTURA_DRAGAO, ELEVACAO_MAO_ACIMA_OMBRO_CAPTURA_DRAGAO, DURACAO_AGARRE_GARRAS_DRAGAO, POSE_CAPTURA_BRACOS_PARA_CIMA_LEGADA, DANO_TICK_CAPTURA_DRAGAO, INTERVALO_DANO_CAPTURA_DRAGAO, ATRASO_PRIMEIRO_DANO_CAPTURA_DRAGAO, CAPTURA_DRAGAO_PODE_MATAR, resolverCaminhoAudio, gerarSlugSer, COMPORTAMENTOS_AUDIO_SER_PADRAO, gerarIdentificadoresAudioSer, registroAudioSeres, registrarAudioSer, dispararFlashCombo, dispararFlashFinalizador, dispararFlashPerigoDragao, RECEITAS_FEEDBACK_VISUAL, SUBTIPOS_MALIGNOS, DADOS_ENCICLOPEDIA };
concluir('lote-folha-07', __t0);
