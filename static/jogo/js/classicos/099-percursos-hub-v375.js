
/* [v375.216 · PLAT-M13c2] PERCURSOS_HUB_V375 — protótipo ÚNICO de percurso de plataformas no Vale Central do Hub.
   Aditivo: usa só window.__HUB_PONTE_V375 (M02), THREE global, RECURSOS_V375 e estadoJogador. Sem tecla nova, sem alterar a física.
   Kill-switch: ?plataformasV375=off (tudo) ou ?plataformasV375=off:vale-central-1 (só este). Rollback: HUB-SANTUARIO-PLAT-02.html. */
(function(){
  'use strict';
  if(window.PERCURSOS_HUB_V375) return;
  var VERSAO = 'percursos.13e', SAVE = 'desafiosPlataformaV375';
  var Q = (typeof location !== 'undefined' && location.search) || '';
  var OFF_TUDO = /[?&]plataformasV375=off(?:&|$)/.test(Q);
  function offId(id){ return OFF_TUDO || new RegExp('[?&]plataformasV375=off:' + id + '(?:&|$)').test(Q); }
  function num(k, d){ var m = new RegExp('[?&]' + k + '=(-?[0-9.]+)').exec(Q); var v = m ? Number(m[1]) : NaN; return isFinite(v) ? v : d; }
  var FX = !/[?&]percursoFx=off(?:&|$)/.test(Q);
  /* M12: molas sólidas (coluna + empurrão horizontal). ?percursoMolaColisao=off desliga. */
  var COL_MOLA = !/[?&]percursoMolaColisao=off(?:&|$)/.test(Q);
  /* M13a: o bloco abre uma pergunta da BNCC (banco do próprio jogo, eixos por percurso); recompensa só ao acertar. ?percursoQuizV375=off volta ao bloco direto. */
  var QUIZ = !/[?&]percursoQuizV375=off(?:&|$)/.test(Q);
  /* M13c-1: relatório do professor (só leitura). ?percursoRelatorio=1 mostra o botão 📊; PERCURSOS_HUB_V375.relatorio() abre/fecha pelo console. */
  var RELAT_BTN = /[?&]percursoRelatorio=1(?:&|$)/.test(Q);
  /* M13e: sinalização — um feixe de luz estático por percurso (sem rAF), visível de longe; some ao montar o percurso e fica cinza depois do bloco concluído. ?percursoSinal=off desliga. */
  var SINAL = !/[?&]percursoSinal=off(?:&|$)/.test(Q);
  /* M13f: segredo — 1 disco extra opcional por percurso, com um orbe que dá +1 cristal (uma vez, salvo em feitos[id].segredo). ?percursoSegredo=off remove disco e orbe. */
  var SEGREDO = !/[?&]percursoSegredo=off(?:&|$)/.test(Q);
  var matSeg = null, matOrbe = null, geoOrbe = null;
  /* M13g: bloco com textura '?' (canvas 64x64 único, compartilhado pelos 4 blocos). ?percursoTextura=off mantém a cor lisa. */
  var TEXTURA = !/[?&]percursoTextura=off(?:&|$)/.test(Q);
  /* M13h: bônus único ao concluir o bloco dos 4 percursos (os 4 eixos). Save: feitos._bonus4eixos. ?percursoBonus=off desliga. */
  var BONUS4 = !/[?&]percursoBonus=off(?:&|$)/.test(Q);
  var BONUS_REC = { cristal:3, fibra:2 };
  /* M13i: borda nos discos — o corpo do disco fica em tom mais escuro e a face de cima (86% do raio, filha do mesmo mesh) na cor do tipo. Só visual: raio e piso inalterados. ?percursoBorda=off. */
  var BORDA = !/[?&]percursoBorda=off(?:&|$)/.test(Q);
  /* M13j: plataforma giratória — disco que percorre um círculo (amp = raio, per = período) e carrega o avatar como o móvel. ?percursoOrbita=off faz o disco virar móvel simples no eixo `eixo` (padrão z). */
  var ORBITA = !/[?&]percursoOrbita=off(?:&|$)/.test(Q);
  /* M14b: plataformas vertical/trajetória, discos ocultos revelados por bloco de mecanismo e blocos extras (secreto/mecanismo/condicional). ?percursoExtras=off remove os blocos extras e mostra os discos ocultos. */
  var EXTRAS = !/[?&]percursoExtras=off(?:&|$)/.test(Q);
  var matBlocoEx = null;
  /* M14c: inimigos 'Gelatina' que patrulham um disco; pular em cima derrota (sem recompensa, reaparecem ao remontar); contato causa dano pelo aplicarDanoJogador via ponte v4. ?percursoInimigos=off. Nível de dificuldade por percurso (nivelDif 1/2/3) escala velocidade e quantidade. */
  var INIM = !/[?&]percursoInimigos=off(?:&|$)/.test(Q);
  var XPG = !/[?&]percursoXp=off(?:&|$)/.test(Q);   /* M14e: XP único por Gelatina */
  var NIVA = !/[?&]percursoNivel=off(?:&|$)/.test(Q);   /* M14f: velocidade da Gelatina sobe até +30% com o nível do avatar */
  var COMB = !/[?&]percursoCombate=off(?:&|$)/.test(Q);   /* M14d: golpes e flechas atingem a Gelatina */
  var geoGel = null, geoOlho = null, geoPupila = null, matGel = null, matOlho = null, matPupila = null;
  var VEL_NIVEL = { 1:0.9, 2:1.3, 3:1.7 };
  var matO = null;
  /* M13k: brilho suave (emissivo) no checkpoint, na recompensa, no segredo e no bloco ainda não usado, para destacar os pontos importantes sem luz nova. ?percursoBrilho=off. */
  var BRILHO = !/[?&]percursoBrilho=off(?:&|$)/.test(Q);
  function brilhar(m, cor, f){ if(BRILHO && m && m.emissive){ m.emissive.setHex(cor); m.emissiveIntensity = f; } return m; }
  var matBorda = {};
  function materialBorda(base){ var k = base.color.getHex(); if(!matBorda[k]){ var c = base.color.clone().multiplyScalar(0.6); matBorda[k] = new T.MeshLambertMaterial({ color:c }); } return matBorda[k]; }
  function texturaBloco(){
    try{
      if(!TEXTURA || typeof document === 'undefined') return null;
      var c = document.createElement('canvas'); c.width = 64; c.height = 64; var x = c.getContext('2d'); if(!x) return null;
      x.fillStyle = '#f5a623'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#b36b00'; x.lineWidth = 6; x.strokeRect(3, 3, 58, 58);
      x.fillStyle = '#b36b00'; [[9, 9], [55, 9], [9, 55], [55, 55]].forEach(function(p){ x.beginPath(); x.arc(p[0], p[1], 2.5, 0, 6.283); x.fill(); });
      x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 4; x.strokeStyle = '#8a4f00'; x.strokeText('?', 32, 35); x.fillStyle = '#fff8e1'; x.fillText('?', 32, 35);
      var t = new T.CanvasTexture(c); if(T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; return t;
    }catch(_){ return null; }
  }
  var BANCO = {"pensamento_computacional":[{"q":"O que é Pensamento Computacional?","a":["Habilidade de programar em várias linguagens","Processo de resolução de problemas usando conceitos da computação","Uso exclusivo de computadores para cálculos","Memorização de algoritmos"],"c":1,"e":"Pensamento Computacional é uma abordagem para resolver problemas que envolve decomposição, reconhecimento de padrões, abstração e algoritmos."},{"q":"Qual das alternativas abaixo NÃO é um pilar do Pensamento Computacional?","a":["Decomposição","Reconhecimento de Padrões","Abstração","Decoração de código"],"c":3,"e":"Os pilares são Decomposição, Reconhecimento de Padrões, Abstração e Algoritmos. \"Decoração de código\" não é um pilar."},{"q":"O que significa \"decomposição\" no Pensamento Computacional?","a":["Dividir um problema complexo em partes menores","Juntar várias partes em um todo","Ignorar detalhes irrelevantes","Criar um algoritmo perfeito"],"c":0,"e":"Decomposição é a técnica de quebrar um problema grande em partes menores e mais gerenciáveis."},{"q":"Qual destes é um exemplo de algoritmo no dia a dia?","a":["Uma receita de bolo","Uma pintura","Uma música","Um poema"],"c":0,"e":"Uma receita de bolo é um algoritmo: uma sequência de passos para alcançar um resultado."},{"q":"A abstração no Pensamento Computacional consiste em:","a":["Focar apenas nos detalhes importantes, ignorando os irrelevantes","Criar cópias de objetos","Escrever código sem comentários","Testar programas"],"c":0,"e":"Abstração é o processo de filtrar informações irrelevantes para se concentrar no que é essencial para resolver o problema."},{"q":"O que é um \"algoritmo\"?","a":["Uma sequência finita de passos para resolver um problema","Um bug em um programa","Um tipo de vírus","Uma linguagem de programação"],"c":0,"e":"Algoritmo é uma sequência de instruções lógicas e finitas para resolver um problema ou executar uma tarefa."},{"q":"O que é \"reconhecimento de padrões\" no Pensamento Computacional?","a":["Identificar semelhanças ou repetições entre problemas","Desenhar um padrão artístico","Copiar o código de outra pessoa","Ignorar dados repetidos"],"c":0,"e":"Reconhecimento de padrões é notar semelhanças entre problemas para reutilizar soluções já conhecidas."},{"q":"Em um fluxograma, o losango geralmente representa:","a":["Início ou fim do processo","Uma decisão (sim/não)","Uma impressão de resultado","Um comentário"],"c":1,"e":"O losango em fluxogramas indica um ponto de decisão, onde o caminho se divide conforme uma condição."},{"q":"Uma \"instrução condicional\" (se... então...) serve para:","a":["Repetir um bloco de código várias vezes","Tomar decisões diferentes conforme uma condição","Guardar dados na memória","Desenhar na tela"],"c":1,"e":"Condicionais permitem que o programa escolha caminhos diferentes dependendo se uma condição é verdadeira ou falsa."},{"q":"O que é um \"loop\" (laço de repetição) em programação?","a":["Um erro no programa","Um bloco de código que se repete enquanto uma condição for válida","Uma variável","Um tipo de dado"],"c":1,"e":"Um loop repete um trecho de código automaticamente enquanto uma condição definida continuar verdadeira."},{"q":"Por que testar um algoritmo com exemplos diferentes é importante?","a":["Para deixar o código mais bonito","Para verificar se ele funciona em vários casos, não só no óbvio","Não é importante","Só serve para atrasar o trabalho"],"c":1,"e":"Testar com casos variados ajuda a encontrar falhas que passariam despercebidas testando só um exemplo."}],"educacao_financeira":[{"q":"O que é Educação Financeira?","a":["Aprender a investir em ações","Conhecimento para tomar decisões financeiras conscientes","Gastar todo o salário","Economizar dinheiro sem gastar nada"],"c":1,"e":"Educação Financeira é o conjunto de conhecimentos que permite às pessoas tomar decisões financeiras mais informadas e responsáveis."},{"q":"Qual a importância de um \"orçamento pessoal\"?","a":["Controlar gastos e planejar o uso do dinheiro","Gastar mais","Não ter controle financeiro","Fazer dívidas"],"c":0,"e":"Um orçamento ajuda a planejar como o dinheiro será usado, evitando gastos desnecessários e dívidas."},{"q":"O que significa \"juros compostos\"?","a":["Juros calculados apenas sobre o valor inicial","Juros calculados sobre o valor inicial mais os juros acumulados","Juros fixos","Ausência de juros"],"c":1,"e":"Juros compostos são calculados sobre o montante total, ou seja, o valor inicial mais os juros já acumulados."},{"q":"Qual a melhor estratégia para começar a investir?","a":["Investir todo o salário de uma vez","Começar com pequenos valores e aprender","Pedir dinheiro emprestado para investir","Investir em algo que não conhece"],"c":1,"e":"O ideal é começar com pequenos valores, aprender sobre os diferentes tipos de investimento e aumentar gradualmente."},{"q":"O que é \"diversificação\" em investimentos?","a":["Investir em um único tipo de ativo","Distribuir investimentos em diferentes tipos de ativos para reduzir riscos","Guardar todo o dinheiro na poupança","Comprar ações de uma única empresa"],"c":1,"e":"Diversificar significa espalhar o dinheiro em diferentes tipos de investimentos para diminuir o risco de perda."},{"q":"O que é \"inflação\"?","a":["Aumento geral e contínuo dos preços","Diminuição dos preços","Estabilidade econômica","Queda do poder de compra"],"c":0,"e":"Inflação é o aumento persistente e generalizado dos preços de bens e serviços, reduzindo o poder de compra da moeda."},{"q":"O que é uma \"reserva de emergência\"?","a":["Dinheiro guardado para imprevistos, de fácil acesso","Um empréstimo bancário","Dinheiro investido em ações de risco","O salário do mês"],"c":0,"e":"A reserva de emergência é uma quantia guardada para cobrir imprevistos (como perda de renda ou despesas médicas), sem precisar recorrer a dívidas."},{"q":"O que diferencia \"necessidade\" de \"desejo\" no consumo consciente?","a":["Não há diferença","Necessidade é essencial para viver bem; desejo é algo que se quer, mas pode esperar","Desejo é sempre mais barato","Necessidade é sempre supérflua"],"c":1,"e":"Consumo consciente envolve distinguir o que é essencial (necessidade) do que é um desejo que pode ser adiado ou planejado."},{"q":"O que é \"poupar\"?","a":["Gastar tudo o que se ganha","Guardar parte do dinheiro recebido para uso futuro","Pedir dinheiro emprestado","Investir sem planejamento"],"c":1,"e":"Poupar é a prática de guardar uma parte do dinheiro recebido, em vez de gastá-lo todo, para usar no futuro."},{"q":"Antes de comprar algo parcelado, é importante verificar principalmente:","a":["A cor do produto","Se as parcelas cabem no orçamento e se há juros embutidos","Se a loja é bonita","Se os amigos também compraram"],"c":1,"e":"É essencial checar se as parcelas cabem no orçamento mensal e entender se existem juros, para evitar dívidas."}],"mundo_digital":[{"q":"O que é um \"NFT\" (Token Não Fungível)?","a":["Um tipo de criptomoeda","Um ativo digital único que representa a posse de algo","Um sistema de armazenamento em nuvem","Um antivírus"],"c":1,"e":"NFTs são tokens que representam a posse de um item digital único, como arte, música ou itens de jogos."},{"q":"Qual a principal característica de um \"Token Não Fungível\"?","a":["Ser divisível","Ser intercambiável","Ser único e não divisível","Ter valor fixo"],"c":2,"e":"NFTs são únicos e não podem ser trocados em uma base de igual para igual (não fungíveis)."},{"q":"O que é um \"Smart Contract\"?","a":["Um contrato de trabalho","Um contrato digital autoexecutável","Um documento impresso","Uma lei"],"c":1,"e":"Smart Contracts são programas armazenados em blockchain que executam automaticamente quando as condições são atendidas."},{"q":"Qual destes é um exemplo de aplicação de NFTs?","a":["Arte digital","Moeda corrente","Livros físicos","Transporte público"],"c":0,"e":"NFTs são amplamente usados para representar arte digital, colecionáveis e itens de jogos."},{"q":"O que significa \"Web3\"?","a":["A terceira versão da internet","A internet das coisas","Uma nova forma de rede descentralizada baseada em blockchain","Um navegador"],"c":2,"e":"Web3 refere-se a uma visão da internet onde os usuários têm mais controle sobre seus dados e identidades, usando tecnologias descentralizadas como blockchain."},{"q":"O que é \"blockchain\"?","a":["Um tipo de banco","Um livro-razão digital descentralizado e seguro","Um navegador","Um sistema de e-mail"],"c":1,"e":"Blockchain é uma tecnologia de registro distribuído que armazena dados em blocos encadeados, garantindo segurança e transparência."},{"q":"O que é a \"nuvem\" (cloud) na computação?","a":["Um clima ruim para os servidores","Armazenamento e processamento de dados via internet, em vez do próprio dispositivo","Um tipo de vírus","Uma marca de computador"],"c":1,"e":"Computação em nuvem é o uso de servidores remotos, acessados pela internet, para guardar ou processar dados."},{"q":"O que caracteriza a \"Inteligência Artificial\" (IA)?","a":["Sistemas que simulam capacidades humanas, como aprender e reconhecer padrões","Um robô físico apenas","Um programa que nunca erra","Um tipo de vírus de computador"],"c":0,"e":"IA é a área que desenvolve sistemas capazes de realizar tarefas que normalmente exigiriam inteligência humana, como aprender e reconhecer padrões."},{"q":"O que é \"senha forte\"?","a":["Uma senha curta e fácil de lembrar","Uma senha longa, com letras, números e símbolos, difícil de adivinhar","A mesma senha usada em todos os sites","O nome do usuário repetido"],"c":1,"e":"Uma senha forte combina letras maiúsculas, minúsculas, números e símbolos, e é difícil de adivinhar ou quebrar."},{"q":"O que é \"phishing\"?","a":["Um jogo online","Uma tentativa de golpe para roubar dados pessoais se passando por algo confiável","Um tipo de conexão de internet","Um antivírus"],"c":1,"e":"Phishing é uma fraude em que criminosos se passam por instituições confiáveis para roubar dados como senhas e números de cartão."}],"cultura_digital":[{"q":"O que é \"Cultura Digital\"?","a":["Conjunto de hábitos e práticas relacionados ao uso de tecnologias digitais","Apenas o uso de redes sociais","A história dos computadores","Programação de software"],"c":0,"e":"Cultura Digital abrange as práticas, valores e formas de interação que surgem com o uso das tecnologias digitais."},{"q":"Qual destes é um exemplo de \"cidadania digital\"?","a":["Respeitar os outros online","Compartilhar senhas","Baixar conteúdo ilegal","Trollar em fóruns"],"c":0,"e":"Cidadania digital envolve o uso responsável, ético e seguro da tecnologia, respeitando os outros no ambiente online."},{"q":"O que é \"desinformação\" no contexto digital?","a":["Informação falsa compartilhada intencionalmente","Informação verdadeira","Um tipo de vírus","Um jogo online"],"c":0,"e":"Desinformação é a disseminação deliberada de informações falsas para enganar ou manipular."},{"q":"Como podemos combater a desinformação?","a":["Verificando a fonte das informações","Compartilhando sem ler","Acreditando em tudo que vê","Ignorando"],"c":0,"e":"A melhor forma de combater a desinformação é verificar a credibilidade da fonte e checar os fatos antes de compartilhar."},{"q":"Qual o papel da \"inclusão digital\"?","a":["Garantir que todos tenham acesso e habilidades para usar a tecnologia","Excluir quem não sabe usar computadores","Criar mais redes sociais","Desenvolver aplicativos"],"c":0,"e":"Inclusão digital visa democratizar o acesso à tecnologia e capacitar as pessoas para usá-la de forma produtiva."},{"q":"O que é \"netiqueta\"?","a":["Um conjunto de regras de etiqueta para o ambiente online","Uma rede social","Um protocolo de internet","Um tipo de computador"],"c":0,"e":"Netiqueta é o conjunto de boas práticas e regras de convivência no ambiente digital."},{"q":"O que é \"pegada digital\"?","a":["O rastro de dados que deixamos ao usar a internet","Uma marca de tênis","Um vírus de computador","Um tipo de senha"],"c":0,"e":"Pegada digital é o conjunto de dados e rastros que uma pessoa deixa ao navegar, postar ou interagir online."},{"q":"O que é \"cyberbullying\"?","a":["Uma brincadeira sem consequências","Intimidação ou assédio praticado por meios digitais","Um jogo em equipe","Um tipo de rede social"],"c":1,"e":"Cyberbullying é o uso de tecnologias digitais para intimidar, humilhar ou assediar alguém repetidamente."},{"q":"Antes de compartilhar uma notícia impactante, o que é mais recomendado fazer?","a":["Compartilhar rápido, antes que outros compartilhem","Verificar a fonte e checar se é verdadeira","Ignorar sempre","Alterar o texto para chamar mais atenção"],"c":1,"e":"Checar a fonte e os fatos antes de compartilhar ajuda a frear a propagação de notícias falsas."},{"q":"O que a LGPD (Lei Geral de Proteção de Dados) busca proteger?","a":["Os dados pessoais dos cidadãos","Apenas empresas de tecnologia","Somente senhas de banco","Direitos autorais de músicas"],"c":0,"e":"A LGPD é a lei brasileira que regula o uso, coleta e tratamento de dados pessoais, protegendo a privacidade dos cidadãos."}]};
  /* M13l: +10 perguntas por eixo (BANCO_EXTRA), redigidas para o nível 10–17 anos, MARCADAS PARA REVISÃO PEDAGÓGICA. ?percursoBancoExtra=off usa só as originais. */
  var BANCO_EXTRA = {"pensamento_computacional":[{"q":"O que é \"depuração\" (debug) em programação?","a":["Encontrar e corrigir erros no programa","Apagar o programa inteiro","Escrever o código mais rápido","Desenhar o fluxograma"],"c":0,"e":"Depurar é procurar e corrigir erros (bugs) para o programa funcionar como esperado."},{"q":"Uma \"variável\" em programação serve para:","a":["Executar o programa duas vezes","Guardar um valor que pode mudar durante o programa","Mudar a cor da tela","Desligar o computador"],"c":1,"e":"Variáveis são como caixinhas com nome onde o programa guarda valores, como a pontuação de um jogo."},{"q":"Em um algoritmo, a ordem dos passos é importante porque:","a":["Só deixa o texto mais bonito","O computador ignora a ordem","Mudar a ordem pode mudar o resultado","Ela nunca muda nada"],"c":2,"e":"Um algoritmo é uma sequência: trocar a ordem dos passos pode dar um resultado diferente ou até errado."},{"q":"Um programa que repete \"dar um passo\" 10 vezes usa:","a":["Uma condição","Uma variável de texto","Um erro","Um laço de repetição"],"c":3,"e":"O laço de repetição (loop) executa o mesmo bloco de instruções várias vezes."},{"q":"Perceber que os dias da semana se repetem em ciclos de 7 é exemplo de:","a":["Reconhecimento de padrões","Armazenamento de dados","Erro de sintaxe","Vírus de computador"],"c":0,"e":"Reconhecer padrões é achar regularidades que ajudam a prever e resolver problemas."},{"q":"O que é \"código-fonte\"?","a":["A tela do celular","O texto com as instruções escritas em uma linguagem de programação","A energia que alimenta o computador","O cabo da internet"],"c":1,"e":"O código-fonte é o conjunto de instruções escritas pelo programador."},{"q":"\"Se estiver chovendo, então levo guarda-chuva\" é um exemplo de:","a":["Variável numérica","Laço infinito","Estrutura condicional","Backup"],"c":2,"e":"A condicional (se... então...) faz o programa escolher o que fazer conforme uma condição."},{"q":"Por que um mapa do metrô mostra só linhas e estações, sem os prédios?","a":["Porque os prédios não existem","Porque o metrô não passa na cidade","Porque o mapa quebrou","Porque abstração mostra só o que importa e esconde detalhes"],"c":3,"e":"Abstração é focar nas informações essenciais para resolver o problema."},{"q":"O que é um \"bug\" em um programa?","a":["Um erro que faz o programa funcionar de forma incorreta","Um tipo de jogo","Um inseto dentro do teclado","Uma linguagem de programação"],"c":0,"e":"Bug é o nome dado a falhas ou erros em programas."},{"q":"Para que serve uma linguagem de programação como Scratch ou Python?","a":["Traduzir idiomas humanos","Escrever instruções que o computador consegue executar","Conectar o celular ao Wi-Fi","Aumentar a memória do celular"],"c":1,"e":"Linguagens de programação permitem dar instruções ao computador de forma organizada."}],"educacao_financeira":[{"q":"Qual é a diferença entre receita e despesa?","a":["São exatamente a mesma coisa","Receita é o dinheiro que sai; despesa é o que entra","Receita é só o salário e despesa só a conta de luz","Receita é o dinheiro que entra; despesa é o dinheiro que sai"],"c":3,"e":"Receitas são entradas de dinheiro e despesas são saídas. Um bom controle compara as duas."},{"q":"O que é uma \"dívida\"?","a":["Valor que devemos pagar depois de comprar ou pegar emprestado","Um desconto na loja","Dinheiro guardado no cofrinho","Um presente em dinheiro"],"c":0,"e":"Dívida é o compromisso de pagar um valor a alguém no futuro."},{"q":"Por que é bom pesquisar preços antes de comprar?","a":["Para comprar sempre o mais caro","Para comparar o mesmo produto em vários lugares e escolher a melhor opção","Para comprar na primeira loja que vir","Para saber só o nome da marca"],"c":1,"e":"Pesquisar preços ajuda a economizar sem abrir mão da qualidade."},{"q":"O que ajuda a alcançar uma meta, como comprar uma bicicleta?","a":["Esperar ganhar na loteria","Gastar tudo logo","Guardar uma parte do dinheiro regularmente","Pedir emprestado sempre que precisar"],"c":2,"e":"Poupar de forma regular transforma uma meta grande em passos possíveis."},{"q":"O que é \"consumo consciente\"?","a":["Comprar tudo que está em promoção","Nunca comprar nada","Comprar só marcas famosas","Comprar pensando nas reais necessidades e nos impactos da compra"],"c":3,"e":"Consumo consciente é refletir antes de comprar, pensando no bolso e no meio ambiente."},{"q":"O que são \"juros\" em um empréstimo?","a":["Um valor extra cobrado por usar o dinheiro emprestado","Um presente do banco","Um desconto no pagamento","O nome do banco"],"c":0,"e":"Juros são o preço de usar um dinheiro que não é seu por algum tempo."},{"q":"Por que é arriscado usar o cartão de crédito sem controle?","a":["O cartão só funciona em dia de semana","Pode gerar dívidas e juros altos se a fatura não for paga","A fatura nunca chega","O cartão perde a cor"],"c":1,"e":"O cartão é um crédito: se a fatura não for paga em dia, os juros crescem."},{"q":"Qual é um bom hábito antes de gastar a mesada?","a":["Gastar tudo no primeiro dia","Esquecer quanto tem","Planejar quanto vai gastar e quanto vai guardar","Emprestar tudo aos amigos"],"c":2,"e":"Planejar a mesada é o primeiro passo da educação financeira."},{"q":"O que é uma \"meta de curto prazo\"?","a":["Uma dívida antiga","Um gasto que não foi planejado","Um objetivo que nunca acaba","Um objetivo que se alcança em pouco tempo, como juntar para um lanche especial"],"c":3,"e":"Metas de curto prazo são alcançadas em dias ou poucos meses."},{"q":"O que é um \"imposto\"?","a":["Valor pago ao governo e usado para financiar serviços como escolas e hospitais","Um juro do cartão","Um tipo de poupança","Dinheiro dado de presente pela loja"],"c":0,"e":"Os impostos ajudam a pagar serviços públicos usados por todos."}],"mundo_digital":[{"q":"O que é um \"endereço IP\"?","a":["O nome do dono do celular","Um número que identifica um dispositivo em uma rede","A senha do Wi-Fi","Um tipo de vírus"],"c":1,"e":"O endereço IP identifica aparelhos conectados em uma rede, como a internet."},{"q":"O que é um \"backup\"?","a":["Um tipo de cabo","Um jogo online","Uma cópia de segurança dos arquivos","Um programa que apaga arquivos"],"c":2,"e":"Fazer backup evita perder fotos e trabalhos se o aparelho quebrar ou for perdido."},{"q":"O que significa \"autenticação em dois fatores\"?","a":["Ter dois e-mails","Digitar a senha duas vezes","Usar duas telas","Confirmar quem você é com duas provas, como senha e código no celular"],"c":3,"e":"Com dois fatores, mesmo que alguém descubra a senha, ainda precisa da segunda prova."},{"q":"O que é um \"vírus de computador\"?","a":["Um programa malicioso que pode danificar ou roubar dados","Um tipo de memória","Uma doença que passa para o usuário","Uma atualização do sistema"],"c":0,"e":"Vírus são programas maliciosos; antivírus e cuidado ao baixar arquivos ajudam a evitar."},{"q":"O que fazer ao receber um link estranho por mensagem?","a":["Encaminhar para todos os contatos","Não clicar e confirmar com quem enviou por outro meio","Clicar para ver o que é","Responder com a sua senha"],"c":1,"e":"Links estranhos podem ser golpes (phishing) ou levar a vírus."},{"q":"O que é a \"Internet das Coisas\" (IoT)?","a":["Um jogo de tabuleiro","Um tipo de computador antigo","Objetos do dia a dia conectados à internet, como lâmpadas e relógios inteligentes","Uma rede social só para objetos antigos"],"c":2,"e":"IoT é a ligação de objetos comuns à internet para coletar dados e receber comandos."},{"q":"Para que serve um navegador (browser)?","a":["Para guardar a energia do notebook","Para desenhar fluxogramas","Para consertar o teclado","Para acessar e exibir páginas da internet"],"c":3,"e":"Navegadores como Chrome e Firefox mostram sites e aplicativos da web."},{"q":"O que é \"criptografia\"?","a":["Técnica que embaralha informações para que só quem tem a chave consiga ler","A velocidade da internet","Um tipo de jogo","Um site de compras"],"c":0,"e":"A criptografia protege mensagens e dados, como em aplicativos de conversa."},{"q":"O que são \"cookies\" em sites?","a":["Vírus que apagam fotos","Pequenos arquivos que guardam informações sobre a sua navegação","Anúncios que não podem ser fechados","Biscoitos virtuais para jogar"],"c":1,"e":"Cookies lembram preferências e login, mas também podem rastrear a navegação."},{"q":"O que é \"realidade virtual\" (VR)?","a":["Uma foto muito nítida","Um site de notícias","Tecnologia que cria um ambiente digital em que a pessoa se sente dentro dele","Um tipo de bateria"],"c":2,"e":"Com óculos de VR, a pessoa explora um mundo 3D como se estivesse nele."}],"cultura_digital":[{"q":"Por que é importante verificar a fonte de uma informação na internet?","a":["Para gastar mais internet","Para a página abrir mais rápido","Porque toda fonte é igual","Para saber se ela é confiável"],"c":3,"e":"Checar a fonte ajuda a evitar desinformação."},{"q":"O que são \"fake news\"?","a":["Notícias falsas espalhadas como se fossem verdadeiras","Notícias muito antigas","Notícias só de esporte","Notícias em outro idioma"],"c":0,"e":"Fake news são informações falsas disfarçadas de notícia."},{"q":"O que é \"direito autoral\"?","a":["O direito de copiar tudo","O direito do criador sobre a sua obra, como música, texto ou desenho","Um tipo de senha","O direito de usar qualquer foto sem pedir"],"c":1,"e":"Quem cria uma obra tem direitos sobre ela, e devemos respeitá-los."},{"q":"Se um colega é ofendido em um grupo online, qual a melhor atitude?","a":["Entrar nas ofensas","Rir e compartilhar","Não participar, apoiar o colega e avisar um adulto de confiança","Fingir que não viu e nunca falar com ninguém"],"c":2,"e":"Apoiar quem é ofendido e pedir ajuda são atitudes de cidadania digital."},{"q":"O que é \"privacidade\" na internet?","a":["Um tipo de rede social","Um aplicativo de jogos","Mostrar todos os seus dados para todos","O direito de controlar quais dados pessoais são compartilhados"],"c":3,"e":"Privacidade é decidir o que compartilhar e com quem."},{"q":"Por que não devemos compartilhar fotos de outras pessoas sem permissão?","a":["Porque a imagem é pessoal e a pessoa tem o direito de decidir sobre ela","Porque gasta bateria","Porque fotos são sempre proibidas","Porque a internet fica mais lenta"],"c":0,"e":"Respeitar a imagem dos outros é parte da convivência online."},{"q":"Qual é um uso positivo das redes sociais?","a":["Espalhar boatos","Aprender, colaborar e divulgar projetos de forma respeitosa","Expor segredos dos colegas","Fingir ser outra pessoa"],"c":1,"e":"As redes podem ajudar a aprender e a colaborar quando usadas com respeito."},{"q":"O que é um tempo de tela equilibrado?","a":["Usar só durante a noite","Nunca usar nenhum aparelho","Usar os aparelhos sem prejudicar o sono, os estudos e a convivência","Ficar conectado o dia todo"],"c":2,"e":"Equilibrar o tempo de tela cuida da saúde e da vida social."},{"q":"O que é uma \"bolha de filtro\" nas redes?","a":["Uma proteção contra vírus","Um filtro de fotos","Um tipo de vídeo curto","Quando os algoritmos mostram principalmente conteúdos parecidos com o que já gostamos"],"c":3,"e":"Na bolha, vemos poucas opiniões diferentes; buscar várias fontes ajuda a sair dela."},{"q":"Ao usar o conteúdo de outra pessoa em um trabalho escolar, o correto é:","a":["Citar a fonte e dar o crédito ao autor","Dizer que foi você quem fez","Apagar o nome do autor","Usar sem avisar porque está na internet"],"c":0,"e":"Citar a fonte é honestidade intelectual e respeita o autor."}]};
  if(!/[?&]percursoBancoExtra=off(?:&|$)/.test(location.search)){ Object.keys(BANCO_EXTRA).forEach(function(k){ if(BANCO[k]) BANCO[k] = BANCO[k].concat(BANCO_EXTRA[k]); }); }
  /* Facilidade (M11, pedido do dono: "difícil de saltar entre um e outro"): discos 0,4 u maiores no raio e 0,5 u de tolerância de pouso além da borda visível. Ajustáveis: ?percursoRaioExtra=, ?percursoTol= (0 = como antes). */
  var RAIO_EXTRA = Math.max(0, Math.min(1.5, num('percursoRaioExtra', 0.9))), TOL = Math.max(0, Math.min(1.5, num('percursoTol', 0.8)));
  /* Dados do percurso (contrato da M02 §4). Coordenadas LOCAIS (dx,dz) a partir de origem; h = altura do TOPO acima do terreno local.
     Degraus ≤ 0,8 u e vão de borda ≤ 1,4 u (salto medido ≥ 2,39 u; validação fina na M05). */
  /* Escala medida no código: salto parado ≈20,4 u (v=30,g=22), andando ≈24,5, correndo ≈41; caminhada 5,5 u/s (×1,7 correndo); tempo no ar parado ≈2,7 s.
     Projeto conservador (≤ metade da capacidade; topo ≤ 9 u sobre o chão mais baixo ao redor para ficar abaixo de qualquer regra de queda longa): degraus ≤ 2,4 u,
     vãos de borda 3–6 u (exigem salto, mas folgados p/ toque), discos r≥2,4. Tipos: principal | movel | some | mola | recompensa. */
  var PERCURSOS = [{
    id: 'vale-central-1', quiz: 'pensamento_computacional',
    origem: { x: num('percursoHubX', 6), z: num('percursoHubZ', 60) },
    raioAtivacao: 22,
    discos: [
      { dx:-14.0, dz: 2.0,  h:1.2, r:2.8, tipo:'principal' },
      { dx: -9.0, dz:-5.5,  h:3.0, r:2.6, tipo:'principal' },
      { dx: -1.5, dz:-10.5, h:4.6, r:2.6, tipo:'principal', checkpoint:true },
      { dx:  7.5, dz:-10.5, h:5.4, r:2.4, tipo:'movel', eixo:'x', amp:1.2, per:8.0 },
      { dx: 14.0, dz: -5.5, h:5.0, r:2.4, tipo:'some', espera:2.0, ausente:1.5 },
      { dx: 15.5, dz:  3.0, h:7.4, r:2.4, tipo:'principal' },
      { dx:  9.0, dz:  9.5, h:8.0, r:3.0, tipo:'principal', bloco:true },
      { dx: -6.0, dz:  5.0, h:1.6, r:2.2, tipo:'mola', vel:24 },
      { dx: -4.5, dz:  6.5, h:7.2, r:3.0, tipo:'recompensa' },
      { dx: 16.0, dz: 15.3, h:8.03, r:2.2, tipo:'principal', segredo:true }
    ],
    nivelDif: 1,
    bloco: { alturaSobreDisco: 5.0, tamanho: 1.2 },
    recompensa: { cristal: 2 }
  }, {
    /* h calculado para a origem padrão (4;-32): topos absolutos 2,6/4,0/5,4/6,6/7,4/8,0/8,6 u. Se mudar a origem por URL, revalidar as quedas. */
    id: 'vale-central-2', quiz: 'educacao_financeira',
    origem: { x: num('percurso2X', -32), z: num('percurso2Z', -75) },
    raioAtivacao: 28,
    texto: 'Bloco! +1 Cristal e +2 Fibras',
    discos: [
      { dx:  0.0, dz:  0.0, h:1.33, r:2.8, tipo:'principal' },
      { dx:  8.6, dz:  1.0, h:2.32, r:2.4, tipo:'principal' },
      { dx: 14.0, dz:  7.0, h:2.91, r:2.4, tipo:'movel', eixo:'z', amp:1.2, per:8.0 },
      { dx: 14.0, dz: 16.0, h:3.28, r:2.4, tipo:'some', espera:2.0, ausente:1.5 },
      { dx:  8.0, dz: 21.0, h:6.12, r:2.6, tipo:'principal', checkpoint:true },
      { dx:  0.0, dz: 21.0, h:7.91, r:2.4, tipo:'movel', eixo:'x', amp:1.2, per:8.0 },
      { dx: -7.0, dz: 16.0, h:8.08, r:3.0, tipo:'principal', bloco:true },
      { dx: 15.5, dz: 25.3, h:4.87, r:2.2, tipo:'principal', segredo:true }
    ],
    nivelDif: 1,
    bloco: { alturaSobreDisco: 5.0, tamanho: 1.2 },
    recompensa: { cristal: 1, fibra: 2 }
  }, {
    /* M13c-2: 3º percurso (Mundo Digital) no Vale das Flores. Mesmo layout do percurso 2 (já medido), sobre um platô de relevo quase plano (terreno 3,0–3,9 u); 1 poste do HUB-FAROIS-FLORES a ~6 u do disco 5. h = altura sobre o terreno local. Origem: ?percurso3X/Z. */
    id: 'vale-das-flores-1', quiz: 'mundo_digital',
    origem: { x: num('percurso3X', 58), z: num('percurso3Z', -53) },
    raioAtivacao: 28,
    texto: 'Bloco! +1 Cristal e +1 Fibra',
    discos: [
      { dx:  0.0, dz:  0.0, h:1.33, r:2.8, tipo:'principal' },
      { dx:  8.6, dz:  1.0, h:2.32, r:2.4, tipo:'principal' },
      { dx: 14.0, dz:  7.0, h:2.91, r:2.4, tipo:'movel', eixo:'z', amp:1.2, per:8.0 },
      { dx: 14.0, dz: 16.0, h:3.28, r:2.4, tipo:'some', espera:2.0, ausente:1.5 },
      { dx:  8.0, dz: 21.0, h:6.12, r:2.6, tipo:'principal', checkpoint:true },
      { dx:  0.0, dz: 21.0, h:7.91, r:2.4, tipo:'movel', eixo:'x', amp:1.2, per:8.0 },
      { dx: -7.0, dz: 16.0, h:8.08, r:3.0, tipo:'principal', bloco:true },
      { dx: 15.0, dz: 26.3, h:6.9, r:2.2, tipo:'principal', segredo:true }
    ],
    extras: [ { id:'sec1', tipo:'secreto', disco:1, alt:4.6, tam:1.0, fibra:1 } ],
    nivelDif: 2, inimigos: [ { disco:0, raio:1.3, vel:1.2, dano:6 } ],
    bloco: { alturaSobreDisco: 5.0, tamanho: 1.2 },
    recompensa: { cristal: 1, fibra: 1 }
  }, {
    /* M13d-1: 4º percurso (Cultura Digital) na borda oeste da Floresta das Raízes. Mesmo layout do percurso 2/3 (já medido). Local por varredura de código (relevo 1,4–2,8 u, sem malhas na área). h = altura sobre o terreno local. Origem: ?percurso4X/Z. */
    id: 'floresta-das-raizes-1', quiz: 'cultura_digital',
    origem: { x: num('percurso4X', -58), z: num('percurso4Z', 66) },
    raioAtivacao: 28,
    texto: 'Bloco! +1 Cristal e +1 Fibra',
    discos: [
      { dx:  0.0, dz:  0.0, h:1.33, r:2.8, tipo:'principal' },
      { dx:  8.6, dz:  1.0, h:2.32, r:2.4, tipo:'principal' },
      { dx: 14.0, dz:  7.0, h:2.91, r:2.4, tipo:'orbita', eixo:'z', amp:1.0, per:10.0 },
      { dx: 14.0, dz: 16.0, h:3.28, r:2.4, tipo:'some', espera:2.0, ausente:1.5 },
      { dx:  8.0, dz: 21.0, h:6.12, r:2.6, tipo:'principal', checkpoint:true },
      { dx:  0.0, dz: 21.0, h:7.91, r:2.4, tipo:'movel', eixo:'x', amp:1.2, per:8.0 },
      { dx: -7.0, dz: 16.0, h:8.08, r:3.0, tipo:'principal', bloco:true },
      { dx: 15.0, dz: 26.3, h:5.75, r:2.2, tipo:'vertical', amp:0.8, per:6.0, oculto:true, revelaPor:'mec1', segredo:true }
    ],
    extras: [ { id:'mec1', tipo:'mecanismo', disco:1, alt:4.6, tam:1.0 } ],
    nivelDif: 3, inimigos: [ { disco:0, raio:1.3, vel:1.2, dano:8 }, { disco:1, raio:1.2, vel:1.2, dano:8 } ],
    bloco: { alturaSobreDisco: 5.0, tamanho: 1.2 },
    recompensa: { cristal: 1, fibra: 1 }
  }, {
    /* M14a: 5º percurso (Pensamento Computacional, 2º do eixo) no Vale dos Cogumelos Azuis. Layout do percurso 2 (já medido). Local por varredura (relevo ≤0,5 u, sem malhas, queda ≤9 u). Origem: ?percurso5X/Z. */
    id: 'cogumelos-azuis-1', quiz: 'pensamento_computacional',
    origem: { x: num('percurso5X', -88), z: num('percurso5Z', 7) },
    raioAtivacao: 28,
    texto: 'Bloco! +1 Cristal e +1 Fibra',
    discos: [
      { dx:  0.0, dz:  0.0, h:1.33, r:2.8, tipo:'principal' },
      { dx:  8.6, dz:  1.0, h:2.32, r:2.4, tipo:'principal' },
      { dx: 14.0, dz:  7.0, h:2.91, r:2.4, tipo:'movel', eixo:'z', amp:1.2, per:8.0 },
      { dx: 14.0, dz: 16.0, h:3.28, r:2.4, tipo:'some', espera:2.0, ausente:1.5 },
      { dx:  8.0, dz: 21.0, h:6.12, r:2.6, tipo:'principal', checkpoint:true },
      { dx:  0.0, dz: 21.0, h:7.91, r:2.4, tipo:'movel', eixo:'x', amp:1.2, per:8.0 },
      { dx: -7.0, dz: 16.0, h:8.08, r:3.0, tipo:'principal', bloco:true },
      { dx: 15.0, dz: 26.3, h:6.43, r:2.2, tipo:'trajetoria', dx2:18.0, dz2:26.3, per:10.0, segredo:true }
    ],
    extras: [ { id:'cond1', tipo:'condicional', disco:1, alt:4.6, tam:1.0, fibra:1 } ],
    nivelDif: 2, inimigos: [ { disco:1, raio:1.2, vel:1.2, dano:6 } ],
    bloco: { alturaSobreDisco: 5.0, tamanho: 1.2 },
    recompensa: { cristal: 1, fibra: 1 }
  }];
  var T = window.THREE, P = window.__HUB_PONTE_V375;
  var estado = { montado:{}, pisoInstalado:false, filtro:0.4, intervalo:null, mountadas:0, desmontadas:0, falhas:0, ultimoCheckpoint:{}, quizAberto:false, quizCool:0, quizAbertas:0, quizAcertos:0, quizErros:0, quizUltima:{} };
  var REG = {};   /* id -> { discos:[{x,z,y,r}], grupo, bloco, ... } */
  var matM = null, matS = null, matMola = null, geoDisco = null, geoBloco = null, matP = null, matR = null, matC = null, matB = null, matBu = null, matMolaCol = null;
  function mats(){
    if(matP || !T) return;
    matP = new T.MeshLambertMaterial({ color:0x6fb0e8 });
    matR = new T.MeshLambertMaterial({ color:0xf2c14e });
    matC = new T.MeshLambertMaterial({ color:0x7ed957 });
    var tb = texturaBloco(); matB = tb ? new T.MeshLambertMaterial({ color:0xffffff, map:tb }) : new T.MeshLambertMaterial({ color:0xf5a623 });
    matBu = new T.MeshLambertMaterial({ color:0x8a8a8a });
    brilhar(matR, 0xf2c14e, 0.35); brilhar(matC, 0x7ed957, 0.3); brilhar(matB, 0xffa000, 0.25);
    matM = new T.MeshLambertMaterial({ color:0xb388ff }); matO = new T.MeshLambertMaterial({ color:0x9ccc65 }); matBlocoEx = { secreto:new T.MeshLambertMaterial({ color:0xf5a623, transparent:true, opacity:0.4 }), mecanismo:new T.MeshLambertMaterial({ color:0x42a5f5, emissive:0x1565c0, emissiveIntensity:0.35 }), condicional:new T.MeshLambertMaterial({ color:0xab47bc, emissive:0x6a1b9a, emissiveIntensity:0.3 }), usado:matBu };
    matS = new T.MeshLambertMaterial({ color:0xff8a65 });
    matMola = new T.MeshLambertMaterial({ color:0xff4081 }); matMolaCol = new T.MeshLambertMaterial({ color:0xc2185b });
    matSeg = new T.MeshLambertMaterial({ color:0x26c6da }); brilhar(matSeg, 0x26c6da, 0.4); matOrbe = new T.MeshBasicMaterial({ color:0xfff176 }); geoOrbe = new T.OctahedronGeometry(0.45);
    geoDisco = new T.CylinderGeometry(1, 1, 0.35, 20);
    geoBloco = new T.BoxGeometry(1, 1, 1);
  }
  /* Efeitos: som via ponte.tom (WebAudio do jogo) e UM pool de 36 partículas (THREE.Points). ?percursoFx=off desliga. Custo zero sem partículas vivas. */
  var NP = 36, pts = null, pPos = null, pCol = null, pVel = null, pVida = null, vivas = 0, proxima = 0;
  function som(f0, f1, dur, vol, tipo){ if(FX && P && P.tom) try{ P.tom(f0, f1, dur, vol, tipo); }catch(_){} }
  function criarPool(){
    if(pts || !FX || !T) return;
    pPos = new Float32Array(NP * 3); pCol = new Float32Array(NP * 3); pVel = new Float32Array(NP * 3); pVida = new Float32Array(NP);
    for(var i = 0; i < NP; i++) pPos[i * 3 + 1] = -999;
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pPos, 3)); geo.setAttribute('color', new T.BufferAttribute(pCol, 3));
    pts = new T.Points(geo, new T.PointsMaterial({ size:0.45, vertexColors:true, transparent:true, opacity:0.95, depthWrite:false }));
    pts.frustumCulled = false; pts.name = 'percursoHub_fx'; window.cena.add(pts);
  }
  function removerPool(){ if(pts){ try{ window.cena.remove(pts); pts.geometry.dispose(); pts.material.dispose(); }catch(_){} pts = null; vivas = 0; } }
  function emitir(x, y, z, cor, n){
    if(!FX || !pts || (typeof document !== 'undefined' && document.hidden)) return;
    var c = new T.Color(cor);
    for(var k = 0; k < n; k++){ var i = proxima; proxima = (proxima + 1) % NP;
      var a = Math.random() * 6.2832, s = 1.5 + Math.random() * 3;
      pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z;
      pVel[i * 3] = Math.cos(a) * s; pVel[i * 3 + 1] = 3 + Math.random() * 4; pVel[i * 3 + 2] = Math.sin(a) * s;
      pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b; pVida[i] = 0.7 + Math.random() * 0.4; }
    vivas = NP; pts.geometry.attributes.color.needsUpdate = true;
  }
  function animarPool(dt){
    if(!pts || !vivas) return; var alguma = false;
    for(var i = 0; i < NP; i++){ if(pVida[i] <= 0) continue; pVida[i] -= dt;
      if(pVida[i] <= 0){ pPos[i * 3 + 1] = -999; continue; } alguma = true;
      pVel[i * 3 + 1] -= 9 * dt; pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt; }
    pts.geometry.attributes.position.needsUpdate = true; if(!alguma) vivas = 0;
  }
  function feitos(id){ try{ var s = window.estadoJogador && window.estadoJogador[SAVE]; return !!(s && s.feitos && s.feitos[id] && s.feitos[id].principal); }catch(_){ return false; } }
  function premiar(r, e){
    if(!XPG || !P || typeof P.xp !== 'function') return; var id = r.def.id, k = 'g_' + e.idx;
    try{ var s0 = window.estadoJogador && window.estadoJogador[SAVE]; if(s0 && s0.feitos && s0.feitos[id] && s0.feitos[id][k]) return; }catch(_){ return; }
    var q = r.def.nivelDif >= 3 ? 8 : 5; if(P.xp(q, 'Gelatina')) marcar(id, k);
  }
  function animarInimigos(dt){
    var av = window.grupoAvatar; if(!av || !P) return; var py = estado.prevY; estado.prevY = av.position.y; var caindo = (py !== undefined) && (py - av.position.y > 0.01);
    var atq = null; if(COMB && P && typeof P.ataque === 'function'){ var a0 = P.ataque(); if(a0){ if(estado.atqT === undefined) estado.atqT = a0.t; else if(a0.t !== estado.atqT){ estado.atqT = a0.t; estado.atq = a0; estado.atqJanela = 0.35; estado.atqId = (estado.atqId || 0) + 1; } } }
    if(estado.atqJanela > 0){ estado.atqJanela -= dt; atq = estado.atq; }
    for(var id in REG){ var r = REG[id]; if(!r.inimigos) continue; var nv = VEL_NIVEL[r.def.nivelDif] || 1; if(NIVA){ try{ var nj = +(window.estadoJogador && window.estadoJogador.nivel) || 1; nv *= 1 + Math.max(0, Math.min(0.3, (nj - 1) * 0.05)); }catch(_){} }
      r.inimigos.forEach(function(e){
        if(e.vivo && COMB){
          if(e.flash > 0) e.flash -= dt;
          if(e.rec > 0) e.rec -= dt;
          var gx = e.g.position.x, gz = e.g.position.z, gy = e.g.position.y, golpe = false;
          if(atq && atq.alcance > 0 && e.atqId !== estado.atqId){ var ddx = gx - av.position.x, ddz = gz - av.position.z, dist = Math.sqrt(ddx * ddx + ddz * ddz), ddy = gy - av.position.y;
            if(dist <= atq.alcance + 1.0 && ddy > -1.5 && ddy < 2.2 && (dist < 0.9 || (ddx * atq.dx + ddz * atq.dz) / dist >= 0.3)){ e.atqId = estado.atqId; golpe = true; } }
          if(!golpe && e.rec <= 0 && P && typeof P.flecha === 'function' && P.flecha(gx, gy + 0.5, gz, 1.2)) golpe = true;
          if(golpe){ e.hp -= 1; e.rec = 0.25; e.flash = 0.2; som(380, 240, 0.1, 0.18, 'square'); emitir(gx, gy + 0.5, gz, 0xffc4cf, 6); e.g.scale.set(1.25, 0.75, 1.25);
            if(e.hp <= 0){ e.vivo = false; e.morte = 0.3; som(520, 180, 0.18, 0.2, 'square'); emitir(gx, gy + 0.5, gz, 0xe85d75, 12); premiar(r, e); return; } }
          else if(e.g.scale.x !== 1 && e.rec <= 0) e.g.scale.set(1, 1, 1);
        }
        if(!e.vivo){ if(e.morte > 0){ e.morte -= dt; var k = Math.max(0, e.morte / 0.3); e.g.scale.set(1 + (1 - k) * 0.6, Math.max(0.05, k), 1 + (1 - k) * 0.6); if(e.morte <= 0) e.g.visible = false; } return; }
        var d = e.disco, rad = Math.max(0.4, Math.min(e.ie.raio || 1.4, d.r - 1.1)); e.ang += dt * (e.ie.vel || 1.2) * nv / rad;
        var x = d.x + Math.cos(e.ang) * rad, z = d.z + Math.sin(e.ang) * rad; e.g.position.set(x, d.y, z); e.g.rotation.y = -e.ang;
        e.g.position.y = d.y + Math.abs(Math.sin(e.ang * 3)) * 0.12;
        var dx = av.position.x - x, dz = av.position.z - z; if(dx * dx + dz * dz > 0.9 * 0.9) return;
        var dy = av.position.y - d.y; if(dy < -0.3 || dy > 1.7) return;
        if(caindo && dy >= 0.55){ premiar(r, e); e.vivo = false; e.morte = 0.3; som(520, 180, 0.18, 0.2, 'square'); emitir(x, d.y + 0.5, z, 0xe85d75, 12); try{ if(P.impulso) P.impulso(16); }catch(_){} }
        else if(dy < 0.9 && (estado.danoGel || 0) <= 0){ estado.danoGel = 1.4; try{ P.danoJogador(e.ie.dano || 1, 'Gelatina'); }catch(_){} }
      });
    }
    if(estado.danoGel > 0) estado.danoGel -= dt;
  }
  function extraFeito(id, eid){ try{ var s = window.estadoJogador && window.estadoJogador[SAVE]; return !!(s && s.feitos && s.feitos[id] && s.feitos[id]['x_' + eid]); }catch(_){ return false; } }
  function revelarDiscos(r, eid, silencioso){
    r.discos.forEach(function(d){ if(d.oculto && d.def.revelaPor === eid){ d.oculto = false; d.ativo = true; d.mesh.visible = true; if(!silencioso) emitir(d.x, d.y, d.z, 0x42a5f5, 14); } });
    if(r.orbe && r.orbe.disco && !r.orbe.disco.oculto) r.orbe.mesh.visible = true;
  }
  var toastEx = 0;
  function dicaEx(txt){ var t = Date.now(); if(t - toastEx > 4000){ toastEx = t; try{ window.mostrarToast(txt); }catch(_){} } }
  function checarExtras(r){
    if(!r.extras || !r.extras.length) return; var av = window.grupoAvatar; if(!av) return;
    r.extras.forEach(function(e){
      if(e.feito) return;
      if(Math.hypot(av.position.x - e.x, av.position.z - e.z) > e.meia + 0.9 || av.position.y + 1.7 < e.baixo - 0.1 || av.position.y > e.baixo + e.meia * 2) return;
      var ex = e.ex;
      if(ex.tipo === 'condicional' && !r.usado){ dicaEx('Bloco selado: conclua primeiro o bloco "?" principal deste percurso'); return; }
      e.feito = true; e.mesh.material = matBu; marcar(r.def.id, 'x_' + ex.id);
      emitir(e.x, e.baixo, e.z, ex.tipo === 'mecanismo' ? 0x42a5f5 : 0xf2c14e, 14);
      if(ex.tipo === 'mecanismo'){ som(300, 900, 0.3, 0.2, 'square'); revelarDiscos(r, ex.id, false); dicaEx('Mecanismo ativado! Uma plataforma apareceu'); }
      else { som(660, 1320, 0.25, 0.2, 'sine'); var rec = ex.fibra ? { fibra:ex.fibra } : { cristal:ex.cristal || 1 }; var okR = false; try{ var rr = window.RECURSOS_V375 && window.RECURSOS_V375.receber(rec); okR = !!(rr && rr.ok); }catch(_){} try{ window.mostrarToast(okR ? (ex.tipo === 'secreto' ? 'Bloco secreto! +' : 'Bloco aberto! +') + (ex.fibra ? ex.fibra + ' Fibra' : (ex.cristal || 1) + ' Cristal') : 'Bloco aberto!'); }catch(_){} }
    });
  }
  function segredoFeito(id){ try{ var s = window.estadoJogador && window.estadoJogador[SAVE]; return !!(s && s.feitos && s.feitos[id] && s.feitos[id].segredo); }catch(_){ return false; } }
  function animarOrbes(dt){ for(var id in REG){ var o = REG[id].orbe; if(!o || !o.mesh) continue; if(o.disco){ o.x = o.disco.x; o.z = o.disco.z; o.y = o.disco.y; o.mesh.position.x = o.x; o.mesh.position.z = o.z; } o.t += dt; o.mesh.rotation.y += dt * 2.2; o.mesh.position.y = o.y + 1.1 + Math.sin(o.t * 2.4) * 0.15; } }
  function coletarSegredo(r){
    var o = r.orbe; if(!o || !o.mesh.visible) return; var av = window.grupoAvatar; if(!av) return;
    if(Math.hypot(av.position.x - o.x, av.position.z - o.z) <= 1.7 && av.position.y >= o.y - 0.5 && av.position.y <= o.y + 3){
      var novo = marcar(r.def.id, 'segredo'); r.grupo.remove(o.mesh); r.orbe = null;
      som(988, 1568, 0.3, 0.2, 'sine'); emitir(o.x, o.y + 1, o.z, 0xfff176, 18);
      var ganho = false; if(novo){ try{ var rr = window.RECURSOS_V375 && window.RECURSOS_V375.receber({ cristal:1 }); ganho = !!(rr && rr.ok); }catch(_){} }
      try{ window.mostrarToast(ganho ? 'Segredo encontrado! +1 Cristal' : 'Segredo encontrado!'); }catch(_){}
    }
  }
  function marcar(id, via){
    try{
      var e = window.estadoJogador; if(!e) return false;
      var s = e[SAVE]; if(!s || typeof s !== 'object') s = e[SAVE] = {};
      if(!s.feitos || typeof s.feitos !== 'object') s.feitos = {};
      var f = s.feitos[id] = (s.feitos[id] && typeof s.feitos[id] === 'object') ? s.feitos[id] : {};
      if(f[via]) return false;
      f[via] = Date.now(); if(P) P.salvar(); return true;
    }catch(_){ return false; }
  }
  function montar(def){
    if(!T || !P || estado.montado[def.id] || offId(def.id)) return false;
    try{
      mats();
      var g = new T.Group(); g.name = 'percursoHub_' + def.id; var discos = [];
      var segCol = false, segPos = null;
      def.discos.forEach(function(d){
        if(d.segredo && !SEGREDO) return;
        var x = def.origem.x + d.dx, z = def.origem.z + d.dz, y = P.terreno(x, z) + d.h;
        var m = new T.Mesh(geoDisco, d.segredo ? matSeg : d.checkpoint ? matC : (d.tipo === 'orbita' && ORBITA) ? matO : (d.tipo === 'recompensa' ? matR : d.tipo === 'movel' ? matM : d.tipo === 'some' ? matS : d.tipo === 'mola' ? matMola : matP));
        if(BORDA){ var topoMat = m.material; m.material = materialBorda(topoMat); var topo = new T.Mesh(geoDisco, topoMat); topo.scale.set(0.86, 0.12, 0.86); topo.position.y = 0.175; m.add(topo); }
        var oc = !!d.oculto && EXTRAS; if(oc) m.visible = false;
        var rr = d.r + RAIO_EXTRA; m.scale.set(rr, 1, rr); m.position.set(x, y - 0.175, z); g.add(m);
        if(d.tipo === 'mola' && COL_MOLA){ var hc = d.h + 4, col = new T.Mesh(geoDisco, matMolaCol); col.scale.set(rr * 0.9, hc / 0.35, rr * 0.9); col.position.set(x, y - 0.35 - hc / 2, z); g.add(col); }
        if(d.segredo) segPos = { x:x, z:z, y:y };
        discos.push({ oculto:oc, y0:y, x1:(d.tipo === 'trajetoria' ? def.origem.x + d.dx2 : x), z1:(d.tipo === 'trajetoria' ? def.origem.z + d.dz2 : z), x:x, z:z, y:y, r:rr, checkpoint:!!d.checkpoint, bloco:!!d.bloco, tipo:(d.tipo === 'orbita' && !ORBITA) ? 'movel' : d.tipo, def:d, mesh:m, x0:x, z0:z, t:0, ativo:true, stand:0, ausente:0, cool:0, ativo0:!oc });
      });
      discos.forEach(function(d){ d.ativo = !d.oculto; });
      var rec = { def:def, discos:discos, grupo:g, bloco:null, usado:feitos(def.id), cooldown:0, orbe:null };
      if(segPos && !segredoFeito(def.id)){ var ob = new T.Mesh(geoOrbe, matOrbe); ob.position.set(segPos.x, segPos.y + 1.1, segPos.z); g.add(ob); var dsg = discos.filter(function(q){ return q.def.segredo; })[0]; if(dsg && dsg.oculto) ob.visible = false; rec.orbe = { mesh:ob, x:segPos.x, z:segPos.z, y:segPos.y, t:0, disco:dsg }; }
      var db = discos.filter(function(d){ return d.bloco; })[0];
      if(db){
        var s = def.bloco.tamanho, b = new T.Mesh(geoBloco, rec.usado ? matBu : matB);
        b.scale.set(s, s, s); b.position.set(db.x, db.y + def.bloco.alturaSobreDisco + s / 2, db.z); g.add(b);
        rec.bloco = { mesh:b, x:db.x, z:db.z, baixo:db.y + def.bloco.alturaSobreDisco, meia:s / 2 };
      }
      rec.inimigos = [];
      if(INIM && def.inimigos && P && typeof P.danoJogador === 'function'){
        if(!geoGel){ geoGel = new T.SphereGeometry(0.55, 12, 10); geoOlho = new T.SphereGeometry(0.17, 8, 6); geoPupila = new T.SphereGeometry(0.08, 6, 5);
          matGel = new T.MeshLambertMaterial({ color:0xe85d75, emissive:0x8a1c2e, emissiveIntensity:0.25 }); matOlho = new T.MeshBasicMaterial({ color:0xffffff }); matPupila = new T.MeshBasicMaterial({ color:0x202020 }); }
        def.inimigos.forEach(function(ie){
          var dd = discos[ie.disco]; if(!dd) return; var gm = new T.Group(); var cp = new T.Mesh(geoGel, matGel); cp.scale.set(1, 0.85, 1); cp.position.y = 0.47; gm.add(cp);
          [-0.2, 0.2].forEach(function(ox){ var o1 = new T.Mesh(geoOlho, matOlho); o1.position.set(ox, 0.6, 0.45); gm.add(o1); var o2 = new T.Mesh(geoPupila, matPupila); o2.position.set(ox, 0.6, 0.58); gm.add(o2); });
          g.add(gm); rec.inimigos.push({ idx:rec.inimigos.length, ie:ie, g:gm, disco:dd, ang:Math.random() * 6.283, vivo:true, morte:0, y:dd.y, hp:(def.nivelDif >= 3 ? 3 : 2), flash:0, rec:0 });
        });
      }
      rec.extras = [];
      if(EXTRAS && def.extras){ def.extras.forEach(function(ex){
        var dd = discos[ex.disco]; if(!dd) return; var tam = ex.tam || 1.0, feitoEx = extraFeito(def.id, ex.id);
        var eb = new T.Mesh(geoBloco, feitoEx ? matBu : matBlocoEx[ex.tipo]); eb.scale.set(tam, tam, tam);
        eb.position.set(dd.x, dd.y + ex.alt + tam / 2, dd.z); g.add(eb);
        rec.extras.push({ ex:ex, mesh:eb, x:dd.x, z:dd.z, baixo:dd.y + ex.alt, meia:tam / 2, feito:feitoEx, t:0 });
      }); }
      rec.extras.forEach(function(e){ if(e.feito && e.ex.tipo === 'mecanismo') revelarDiscos(rec, e.ex.id, true); });
      window.cena.add(g); criarPool(); REG[def.id] = rec; iniciarLoop(); estado.montado[def.id] = true; estado.mountadas++;
      instalarPiso(); return true;
    }catch(_){ estado.falhas++; return false; }
  }
  function desmontar(id){
    var r = REG[id]; if(!r) return false;
    try{ if(estado.quizAberto) fecharPergunta(); window.cena.remove(r.grupo); delete REG[id]; estado.montado[id] = false; estado.desmontadas++; if(!Object.keys(REG).length){ pararLoop(); removerPool(); } return true; }catch(_){ estado.falhas++; return false; }
  }
  /* Piso encadeado com filtro de altura (M02 D3): topo só vale se o avatar estiver acima dele (− 0,4). Anda por baixo, pousa de cima. */
  function pisoPercursos(x, z){
    var melhor = null, ay = window.grupoAvatar ? window.grupoAvatar.position.y : -1e9;
    for(var id in REG){ var ds = REG[id].discos;
      for(var i = 0; i < ds.length; i++){ var d = ds[i], dx = x - d.x, dz = z - d.z;
        if(d.ativo && dx * dx + dz * dz <= (d.r + TOL) * (d.r + TOL) && ay >= d.y - estado.filtro && (melhor === null || d.y > melhor)) melhor = d.y; } }
    return melhor;
  }
  function instalarPiso(){
    if(estado.pisoInstalado || !P) return;
    var prev = P.pisoIlha();
    var ok = P.instalarPisoIlha(function(x, z){ var r = typeof prev === 'function' ? prev(x, z) : null; if(r !== null && r !== undefined) return r; return pisoPercursos(x, z); });
    estado.pisoInstalado = !!ok;
  }
  /* Dinâmica dos discos (móvel / some / mola). Um ÚNICO requestAnimationFrame do módulo, ativo só enquanto há percurso montado. */
  function sobre(d, av){ var dx = av.position.x - d.x, dz = av.position.z - d.z; return d.ativo && dx * dx + dz * dz <= (d.r + TOL) * (d.r + TOL) && av.position.y >= d.y - estado.filtro && av.position.y <= d.y + 0.6; }
  /* M12: a mola é sólida. Abaixo do topo (− filtro) e dentro do raio do disco + corpo do avatar, o avatar é empurrado radialmente para fora. Por cima, nada muda (pouso/impulso). */
  function colidirMola(d, av){
    if(av.position.y >= d.y - estado.filtro) return;
    var dx = av.position.x - d.x, dz = av.position.z - d.z, lim = d.r + 0.35, q = dx * dx + dz * dz;
    if(q >= lim * lim) return;
    var h = Math.sqrt(q); if(h < 0.001){ dx = 1; dz = 0; h = 1; }
    av.position.x = d.x + dx / h * lim; av.position.z = d.z + dz / h * lim; estado.colisoesMola = (estado.colisoesMola || 0) + 1;
  }
  function tick(dt){
    var av = window.grupoAvatar; if(!av || !(dt > 0)) return; if(dt > 0.1) dt = 0.1; animarPool(dt); animarOrbes(dt); animarInimigos(dt); if(estado.quizCool > 0) estado.quizCool -= dt;
    for(var id in REG){ REG[id].discos.forEach(function(d){
      var df = d.def; if(d.oculto) return;
      if(d.tipo === 'movel'){
        var estava = sobre(d, av), px = d.x, pz = d.z; d.t += dt;
        var off = df.amp * Math.sin(2 * Math.PI * d.t / df.per);
        d.x = d.x0 + (df.eixo === 'x' ? off : 0); d.z = d.z0 + (df.eixo === 'z' ? off : 0);
        d.mesh.position.x = d.x; d.mesh.position.z = d.z;
        if(estava){ av.position.x += d.x - px; av.position.z += d.z - pz; }
      } else if(d.tipo === 'vertical'){
        d.t += dt; d.y = d.y0 + df.amp * 0.5 * (1 - Math.cos(2 * Math.PI * d.t / df.per)); d.mesh.position.y = d.y - 0.175;
      } else if(d.tipo === 'trajetoria'){
        var estT = sobre(d, av), pxt = d.x, pzt = d.z; d.t += dt; var k = 0.5 - 0.5 * Math.cos(2 * Math.PI * d.t / df.per);
        d.x = d.x0 + (d.x1 - d.x0) * k; d.z = d.z0 + (d.z1 - d.z0) * k; d.mesh.position.x = d.x; d.mesh.position.z = d.z;
        if(estT){ av.position.x += d.x - pxt; av.position.z += d.z - pzt; }
      } else if(d.tipo === 'orbita'){
        var estavaO = sobre(d, av), pxo = d.x, pzo = d.z; d.t += dt;
        var ang = 2 * Math.PI * d.t / df.per;
        d.x = d.x0 + df.amp * (Math.cos(ang) - 1); d.z = d.z0 + df.amp * Math.sin(ang);
        d.mesh.position.x = d.x; d.mesh.position.z = d.z;
        if(estavaO){ av.position.x += d.x - pxo; av.position.z += d.z - pzo; }
      } else if(d.tipo === 'some'){
        if(d.ativo){ if(sobre(d, av)){ d.stand += dt; d.mesh.position.x = d.x + Math.sin(d.stand * 70) * 0.09; if(d.stand >= df.espera){ d.ativo = false; d.mesh.visible = false; d.mesh.position.x = d.x; d.ausente = df.ausente; som(320, 110, 0.2, 0.16, 'triangle'); emitir(d.x, d.y, d.z, 0xff8a65, 10); } } else { d.stand = 0; d.mesh.position.x = d.x; } }
        else { d.ausente -= dt; if(d.ausente <= 0){ d.ativo = true; d.mesh.visible = true; d.stand = 0; som(520, 780, 0.12, 0.1, 'sine'); emitir(d.x, d.y, d.z, 0xffc2a8, 6); } }
      } else if(d.tipo === 'mola'){
        if(COL_MOLA) colidirMola(d, av);
        if(d.cool > 0) d.cool -= dt;
        else if(sobre(d, av) && P && P.impulso && P.impulso(df.vel)){ d.cool = 1.2; som(200, 950, 0.32, 0.22, 'triangle'); emitir(d.x, d.y, d.z, 0xff4081, 14); var agora = Date.now(); if(agora - (estado.toastMola || 0) > 4000){ estado.toastMola = agora; try{ window.mostrarToast('Mola!'); }catch(_){} } }
      }
    }); }
  }
  var raf = 0, ultimo = 0, loopLivre = true;
  function frame(t){ raf = 0; if(!loopLivre || !Object.keys(REG).length) return; try{ if(ultimo) tick((t - ultimo) / 1000); ultimo = t; }catch(_){ estado.falhas++; } raf = requestAnimationFrame(frame); }
  function iniciarLoop(){ if(!raf && loopLivre){ ultimo = 0; raf = requestAnimationFrame(frame); } }
  function pararLoop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } ultimo = 0; }
  function checarProgresso(){
    var av = window.grupoAvatar; if(!av) return;
    for(var id in REG){ var r = REG[id];
      r.discos.forEach(function(d){ if(d.checkpoint && Math.hypot(av.position.x - d.x, av.position.z - d.z) <= d.r && Math.abs(av.position.y - d.y) < 0.6){
        if(!estado.ultimoCheckpoint[id]){ som(660, 990, 0.25, 0.18, 'sine'); emitir(d.x, d.y, d.z, 0x7ed957, 14); try{ window.mostrarToast('Checkpoint do percurso!'); }catch(_){} }
        estado.ultimoCheckpoint[id] = { x:d.x, y:d.y, z:d.z }; } });
      coletarSegredo(r); checarExtras(r);
      var b = r.bloco; if(b && !r.usado){
        var h = Math.hypot(av.position.x - b.x, av.position.z - b.z);
        if(h <= b.meia + 0.9 && av.position.y + 1.7 >= b.baixo - 0.1 && av.position.y <= b.baixo + b.meia * 2){
          var usaQuiz = QUIZ && BANCO[r.def.quiz] && BANCO[r.def.quiz].length;
          if(!usaQuiz) concluirBloco(r);
          else if(!estado.quizAberto && !(estado.quizCool > 0)) abrirPergunta(r);
        } } }
  }
  function bonusFeito(){ try{ var s = window.estadoJogador && window.estadoJogador[SAVE]; return !!(s && s.bonus4eixos); }catch(_){ return false; } }
  function todosConcluidos(){ var eixos = {}; PERCURSOS.forEach(function(d){ if(!(d.quiz in eixos)) eixos[d.quiz] = false; if(feitos(d.id)) eixos[d.quiz] = true; }); return Object.keys(eixos).every(function(k){ return eixos[k]; }); }
  function verificarBonus(){
    if(!BONUS4 || bonusFeito() || !todosConcluidos()) return false;
    try{
      var e = window.estadoJogador; var s = e[SAVE]; if(!s || typeof s !== 'object') return false;
      s.bonus4eixos = Date.now(); if(P) P.salvar();
      var rr = window.RECURSOS_V375 && window.RECURSOS_V375.receber(BONUS_REC); var ok = !!(rr && rr.ok);
      som(660, 1980, 0.5, 0.22, 'sine'); setTimeout(function(){ som(990, 1980, 0.5, 0.18, 'triangle'); }, 200);
      window.mostrarToast(ok ? 'Quatro eixos concluídos! +3 Cristais e +2 Fibras' : 'Quatro eixos concluídos!');
      return true;
    }catch(_){ return false; }
  }
  function concluirBloco(r){
    var b = r.bloco; if(!b || r.usado) return;
    r.usado = true; b.mesh.material = matBu; som(880, 1760, 0.28, 0.2, 'square'); setTimeout(function(){ som(1175, 1760, 0.3, 0.16, 'sine'); }, 130); emitir(b.x, b.baixo + b.meia, b.z, 0xf2c14e, 24);
    var ganho = false; try{ var rr = window.RECURSOS_V375 && window.RECURSOS_V375.receber(r.def.recompensa); ganho = !!(rr && rr.ok); }catch(_){}
    marcar(r.def.id, 'principal');
    try{ window.mostrarToast(ganho ? (r.def.texto || 'Bloco! +2 Cristais de Luz') : 'Bloco do percurso concluído!'); }catch(_){}
    setTimeout(verificarBonus, 2200);
  }
  /* M13a — pergunta do bloco. Overlay DOM próprio (não usa o Robô Quiz do jogo, sem efeitos colaterais). Errar não tem punição: pode tentar outra pergunta. */
  var ov = null;
  var ROTULO = { pensamento_computacional:'Pensamento Computacional', educacao_financeira:'Educação Financeira', mundo_digital:'Mundo Digital', cultura_digital:'Cultura Digital' };
  /* M13b: registro aditivo por eixo no save do módulo (acertos, erros, índices já vistos). Sanitizado a cada leitura. */
  function regQuiz(eixo){
    try{
      var e = window.estadoJogador; if(!e || !BANCO[eixo]) return null;
      var s = e[SAVE]; if(!s || typeof s !== 'object') s = e[SAVE] = {};
      if(!s.quiz || typeof s.quiz !== 'object') s.quiz = {};
      var q = s.quiz[eixo]; if(!q || typeof q !== 'object') q = s.quiz[eixo] = {};
      var n = BANCO[eixo].length;
      q.acertos = (isFinite(q.acertos) && q.acertos > 0) ? Math.min(99999, Math.floor(q.acertos)) : 0;
      q.erros = (isFinite(q.erros) && q.erros > 0) ? Math.min(99999, Math.floor(q.erros)) : 0;
      q.vistas = Array.isArray(q.vistas) ? q.vistas.filter(function(i, k, a){ return typeof i === 'number' && i % 1 === 0 && i >= 0 && i < n && a.indexOf(i) === k; }) : [];
      return q;
    }catch(_){ return null; }
  }
  function sorteio(r){
    var eixo = r.def.quiz, pool = BANCO[eixo]; if(!pool || !pool.length) return null;
    var q = regQuiz(eixo), vistas = q ? q.vistas : [], u = estado.quizUltima[r.def.id], livres = [], i;
    for(i = 0; i < pool.length; i++) if(vistas.indexOf(i) < 0) livres.push(i);
    if(!livres.length){ vistas.length = 0; for(i = 0; i < pool.length; i++) if(pool.length < 2 || i !== u) livres.push(i); }
    i = livres[Math.floor(Math.random() * livres.length)];
    vistas.push(i); estado.quizUltima[r.def.id] = i; estado.quizEixoAtual = eixo; return pool[i];
  }
  function el(tag, css, txt){ var e = document.createElement(tag); if(css) e.style.cssText = css; if(txt != null) e.textContent = txt; return e; }
  function fecharPergunta(){
    if(ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; estado.quizAberto = false; estado.quizCool = 2;
  }
  function abrirPergunta(r){
    if(typeof document === 'undefined' || estado.quizAberto) return;
    estado.quizAberto = true; estado.quizAbertas++; som(440, 660, 0.12, 0.14, 'square'); if(r.bloco) emitir(r.bloco.x, r.bloco.baixo, r.bloco.z, 0xf2c14e, 10);
    ov = el('div', 'position:fixed;inset:0;z-index:85;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);overscroll-behavior:contain;padding:8px;box-sizing:border-box;');
    ov.id = 'percurso-quiz-overlay';
    document.body.appendChild(ov);
    mostrar(r, sorteio(r));
  }
  function mostrar(r, p){
    if(!ov || !p){ fecharPergunta(); return; }
    ov.textContent = '';
    var card = el('div', 'background:#fff;color:#0d2733;border-radius:16px;padding:14px;max-width:440px;width:100%;max-height:92vh;overflow-y:auto;box-shadow:0 6px 24px rgba(0,0,0,.4);font-family:inherit;');
    var rq = regQuiz(r.def.quiz), nq = BANCO[r.def.quiz].length;
    card.appendChild(el('div', 'font-weight:700;font-size:13px;color:#7b1fa2;margin-bottom:6px;', '❓ Desafio do bloco — ' + (ROTULO[r.def.quiz] || 'BNCC') + (rq ? '  ·  pergunta ' + Math.min(rq.vistas.length, nq) + '/' + nq : '')));
    card.appendChild(el('div', 'font-size:16px;font-weight:600;margin-bottom:10px;line-height:1.3;', p.q));
    var fb = el('div', 'display:none;margin-top:10px;padding:8px 10px;border-radius:10px;font-size:14px;line-height:1.35;');
    var acoes = el('div', 'display:none;margin-top:10px;gap:8px;flex-wrap:wrap;');
    var btns = [], respondido = false;
    p.a.forEach(function(alt, idx){
      var bt = el('button', 'display:block;width:100%;background:#f0f4f8;border:3px solid #E1BEE7;border-radius:12px;padding:11px 12px;margin-bottom:8px;text-align:left;font-size:15px;color:#0d2733;cursor:pointer;min-height:44px;', alt);
      bt.type = 'button'; btns.push(bt);
      bt.addEventListener('click', function(){
        if(respondido) return; respondido = true;
        var ok = idx === p.c;
        btns.forEach(function(x, i){ x.style.cursor = 'default'; if(i === p.c){ x.style.background = '#66BB6A'; x.style.borderColor = '#66BB6A'; } else if(i === idx){ x.style.background = '#EF5350'; x.style.borderColor = '#EF5350'; } else x.style.opacity = '0.5'; });
        fb.style.display = 'block'; fb.style.background = ok ? '#E8F5E9' : '#FFEBEE'; fb.style.color = ok ? '#1B5E20' : '#B71C1C';
        fb.textContent = (ok ? '✅ Correta! ' : '❌ Quase! ') + p.e;
        acoes.style.display = 'flex';
        var rg = regQuiz(r.def.quiz); if(rg){ if(ok) rg.acertos++; else rg.erros++; if(P && P.salvar) try{ P.salvar(); }catch(_){} }
        if(ok){ estado.quizAcertos++; var c = el('button', 'flex:1;background:#66BB6A;color:#fff;border:0;border-radius:12px;padding:12px;font-size:15px;font-weight:700;cursor:pointer;min-height:44px;', 'Pegar recompensa 🎁'); c.type = 'button'; c.className = 'pq-ok';
          c.addEventListener('click', function(){ fecharPergunta(); concluirBloco(r); }); acoes.appendChild(c); }
        else { estado.quizErros++; var t = el('button', 'flex:1;background:#7b1fa2;color:#fff;border:0;border-radius:12px;padding:12px;font-size:15px;font-weight:700;cursor:pointer;min-height:44px;', 'Tentar outra pergunta'); t.type = 'button'; t.className = 'pq-outra';
          t.addEventListener('click', function(){ mostrar(r, sorteio(r)); });
          var f = el('button', 'background:#eceff1;color:#37474f;border:0;border-radius:12px;padding:12px;font-size:15px;cursor:pointer;min-height:44px;', 'Fechar'); f.type = 'button'; f.className = 'pq-fechar'; f.addEventListener('click', fecharPergunta);
          acoes.appendChild(t); acoes.appendChild(f); }
      });
      card.appendChild(bt);
    });
    card.appendChild(fb); card.appendChild(acoes); ov.appendChild(card);
  }
  /* M13c-1 — relatório por eixo (só leitura do save; não grava nada). */
  var relOv = null, relBtn = null;
  function dadosRelatorio(){
    var out = [], s = null; try{ s = window.estadoJogador && window.estadoJogador[SAVE]; }catch(_){}
    var feitos = (s && s.feitos && typeof s.feitos === 'object') ? s.feitos : {};
    PERCURSOS.forEach(function(def){
      var q = def.quiz ? regQuiz(def.quiz) : null, tot = q ? q.acertos + q.erros : 0;
      out.push({ percurso:def.id, eixo:def.quiz || null, rotulo:ROTULO[def.quiz] || def.quiz || '—', acertos:q ? q.acertos : 0, erros:q ? q.erros : 0,
        taxa:tot ? Math.round(q.acertos * 100 / tot) : null, vistas:q ? q.vistas.length : 0, total:def.quiz && BANCO[def.quiz] ? BANCO[def.quiz].length : 0,
        blocoConcluido:!!(feitos[def.id] && feitos[def.id].principal), segredo:!!(feitos[def.id] && feitos[def.id].segredo) });
    });
    return out;
  }
  function relatorio(){
    if(typeof document === 'undefined') return false;
    if(relOv){ if(relOv.parentNode) relOv.parentNode.removeChild(relOv); relOv = null; return false; }
    relOv = el('div', 'position:fixed;inset:0;z-index:84;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);padding:8px;box-sizing:border-box;');
    relOv.id = 'percurso-relatorio-overlay';
    var card = el('div', 'background:#fff;color:#0d2733;border-radius:16px;padding:14px;max-width:440px;width:100%;max-height:92vh;overflow-y:auto;box-shadow:0 6px 24px rgba(0,0,0,.4);font-family:inherit;');
    card.appendChild(el('div', 'font-weight:700;font-size:16px;margin-bottom:8px;', '📊 Desafios de plataforma — resumo por eixo'));
    dadosRelatorio().forEach(function(d){
      var box = el('div', 'border:2px solid #E1BEE7;border-radius:12px;padding:10px;margin-bottom:8px;');
      box.appendChild(el('div', 'font-weight:700;font-size:15px;', d.rotulo + '  ·  ' + d.percurso));
      box.appendChild(el('div', 'font-size:14px;margin-top:4px;line-height:1.4;', '✅ Acertos: ' + d.acertos + '   ❌ Erros: ' + d.erros + '   🎯 Taxa: ' + (d.taxa === null ? '—' : d.taxa + '%')));
      box.appendChild(el('div', 'font-size:13px;color:#546e7a;margin-top:2px;', 'Perguntas vistas neste ciclo: ' + d.vistas + '/' + d.total + '  ·  Bloco concluído: ' + (d.blocoConcluido ? 'sim' : 'não') + '  ·  Segredo: ' + (d.segredo ? 'achado' : 'não')));
      card.appendChild(box);
    });
    card.appendChild(el('div', 'font-weight:700;font-size:13px;color:#7b1fa2;margin-bottom:6px;', '🏆 Bônus dos 4 eixos: ' + (bonusFeito() ? 'recebido' : 'pendente')));
    card.appendChild(el('div', 'font-size:12px;color:#78909c;margin-bottom:8px;', 'Dados deste aparelho/jogador. Todos os eixos (Pensamento Computacional, Educação Financeira, Mundo Digital, Cultura Digital) têm percurso.'));
    var f = el('button', 'width:100%;background:#7b1fa2;color:#fff;border:0;border-radius:12px;padding:12px;font-size:15px;font-weight:700;cursor:pointer;min-height:44px;', 'Fechar'); f.type = 'button'; f.addEventListener('click', relatorio);
    card.appendChild(f); relOv.appendChild(card); document.body.appendChild(relOv); return true;
  }
  function botaoRelatorio(){
    if(!RELAT_BTN || relBtn || typeof document === 'undefined' || !document.body) return;
    relBtn = el('button', 'position:fixed;left:8px;bottom:96px;z-index:60;width:40px;height:40px;border-radius:50%;border:0;background:rgba(123,31,162,.85);color:#fff;font-size:18px;cursor:pointer;', '📊');
    relBtn.type = 'button'; relBtn.id = 'percurso-relatorio-btn'; relBtn.setAttribute('aria-label', 'Resumo dos desafios por eixo'); relBtn.addEventListener('click', relatorio); document.body.appendChild(relBtn);
  }
  /* M13e — sinais. Geometria e materiais compartilhados; 1 malha por percurso (4 no total). Sem animação: custo ~zero. */
  var SIN = { itens:{}, geo:null, mats:null, criado:false };
  var COR_EIXO = { pensamento_computacional:0x6fb0e8, educacao_financeira:0xf2c14e, mundo_digital:0x7ed957, cultura_digital:0xb388ff };
  function percursoFeito(id){ try{ var s = window.estadoJogador && window.estadoJogador[SAVE]; return !!(s && s.feitos && s.feitos[id] && s.feitos[id].principal); }catch(_){ return false; } }
  function criarSinais(){
    if(!SINAL || SIN.criado || !T || !P || !window.cena) return; SIN.criado = true;
    try{
      SIN.geo = new T.CylinderGeometry(0.9, 1.4, 24, 12, 1, true); SIN.geo.translate(0, 12, 0);
      SIN.mats = { feito:new T.MeshBasicMaterial({ color:0x9e9e9e, transparent:true, opacity:0.14, depthWrite:false, side:T.DoubleSide }) };
      PERCURSOS.forEach(function(def){
        var cor = COR_EIXO[def.quiz] || 0xffffff;
        if(!SIN.mats[cor]) SIN.mats[cor] = new T.MeshBasicMaterial({ color:cor, transparent:true, opacity:0.32, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending });
        var sx = 0, sz = 0; def.discos.forEach(function(d){ sx += d.dx; sz += d.dz; }); sx = def.origem.x + sx / def.discos.length; sz = def.origem.z + sz / def.discos.length;
        var m = new T.Mesh(SIN.geo, SIN.mats[cor]); var y = P.terreno(sx, sz); m.position.set(sx, isFinite(y) ? y : 0, sz); m.name = 'percursoHub_sinal_' + def.id; m.visible = false; m.frustumCulled = true;
        window.cena.add(m); SIN.itens[def.id] = { mesh:m, cor:cor, feito:false };
      });
    }catch(_){ estado.falhas++; }
  }
  function atualizarSinais(noHub){
    if(!SIN.criado) return;
    PERCURSOS.forEach(function(def){ var it = SIN.itens[def.id]; if(!it) return;
      var feito = percursoFeito(def.id); if(feito !== it.feito){ it.feito = feito; it.mesh.material = feito ? SIN.mats.feito : SIN.mats[it.cor]; }
      var v = !!(noHub && !estado.montado[def.id]); if(it.mesh.visible !== v) it.mesh.visible = v; });
  }
  function sinais(){ var o = {}; Object.keys(SIN.itens).forEach(function(k){ var it = SIN.itens[k]; o[k] = { visivel:it.mesh.visible, feito:it.feito, x:+it.mesh.position.x.toFixed(1), y:+it.mesh.position.y.toFixed(1), z:+it.mesh.position.z.toFixed(1) }; }); return o; }
  function ciclo(){
    try{
      var av = window.grupoAvatar, noHub = P && P.noHub();
      PERCURSOS.forEach(function(def){
        var perto = av && noHub && Math.hypot(av.position.x - def.origem.x, av.position.z - def.origem.z) <= def.raioAtivacao * (estado.montado[def.id] ? 1.2 : 1);
        if(perto && !estado.montado[def.id]) montar(def); else if(!perto && estado.montado[def.id]) desmontar(def.id);
      });
      checarProgresso(); atualizarSinais(noHub);
    }catch(_){ estado.falhas++; }
  }
  function iniciar(){
    if(OFF_TUDO || !T || !P || !window.cena || estado.intervalo) return;
    botaoRelatorio(); criarSinais();
    estado.intervalo = setInterval(ciclo, 150);
  }
  function voltarCheckpoint(id){
    var c = estado.ultimoCheckpoint[id || 'vale-central-1']; if(!c || !window.grupoAvatar) return false;
    window.grupoAvatar.position.set(c.x, c.y + 0.05, c.z); return true;
  }
  window.PERCURSOS_HUB_V375 = Object.freeze({
    versao: VERSAO, percursos: PERCURSOS,
    diagnostico: function(){ var m = {}; Object.keys(REG).forEach(function(k){ m[k] = { discos:REG[k].discos.length, usado:REG[k].usado, geometrias:1 }; });
      return { versao:VERSAO, desligado:OFF_TUDO, pisoInstalado:estado.pisoInstalado, montados:m, montagens:estado.mountadas, desmontagens:estado.desmontadas, falhas:estado.falhas, checkpoints:estado.ultimoCheckpoint, colisoesMola:estado.colisoesMola || 0, colMola:COL_MOLA, quiz:QUIZ, quizAbertas:estado.quizAbertas, quizAcertos:estado.quizAcertos, quizErros:estado.quizErros, quizAberto:estado.quizAberto }; },
    _sinais: sinais, _criarSinais: criarSinais, _concluir: function(id){ var q = REG[id]; if(!q) return false; concluirBloco(q); return true; }, _bonus: verificarBonus, bonusFeito: bonusFeito,
    _montar: function(id){ for(var i = 0; i < PERCURSOS.length; i++) if(PERCURSOS[i].id === id) return montar(PERCURSOS[i]); return false; },
    _desmontar: desmontar, _piso: pisoPercursos, _registro: function(){ return REG; }, voltarCheckpoint: voltarCheckpoint, _ciclo: ciclo, _tick: tick, relatorio: relatorio, _relatorioDados: dadosRelatorio, quizRegistro: function(){ var o = {}; Object.keys(BANCO).forEach(function(k){ var q = regQuiz(k); if(q) o[k] = { acertos:q.acertos, erros:q.erros, vistas:q.vistas.length, total:BANCO[k].length }; }); return o; }, _checar: checarProgresso, _fx: function(){ return { ativo:FX, pool:!!pts, vivas:vivas }; }, _emitir: emitir, _loop: function(on){ loopLivre = !!on; if(!on) pararLoop(); else if(Object.keys(REG).length) iniciarLoop(); }
  });
  function esperar(n){ if(window.__RA_JOGO_PRONTO && window.__HUB_PONTE_V375 && window.THREE){ T = window.THREE; P = window.__HUB_PONTE_V375; iniciar(); } else if(n < 600) setTimeout(function(){ esperar(n + 1); }, 500); }
  esperar(0);
})();
