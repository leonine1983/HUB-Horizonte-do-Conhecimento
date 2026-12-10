"""Conteúdo da Home (P1b). Só dados verificados no jogo E33 e nos documentos do projeto.

Para adicionar uma cena (captura real ou arte conceitual): copie o .webp (1920x1080) para
static/portal/img/ e acrescente um item em SLIDES. `tipo` = "captura" (tirada do jogo) ou
"arte" (conceitual/ilustrativa; a Home exibe o selo "Arte conceitual" automaticamente).
"""

SLIDES = [
    {
        "id": "menu",
        "tipo": "captura",
        "img": "portal/img/captura-menu.webp",
        "img2x": "portal/img/captura-menu-2x.webp",
        "titulo": "Menu inicial",
        "legenda": "Comece a aventura, enfrente os chefes ou visite o Santuário dos Guardiões.",
        "alt": (
            "Tela inicial do jogo: título HUB, Horizonte do Conhecimento, e o menu com Iniciar "
            "aventura, Arena dos Chefes, Santuário dos Guardiões, Personagem, Inventário e "
            "coleção, Loja do HUB, Ajuda e Configurações."
        ),
    },
    {
        "id": "mundo",
        "tipo": "captura",
        "img": "portal/img/captura-mundo.webp",
        "img2x": "portal/img/captura-mundo-2x.webp",
        "titulo": "Mundo central",
        "legenda": "Vista aérea do mundo central, com ilhas, trilhas, bússola, mochila e barra de itens.",
        "alt": (
            "Vista aérea do mundo central do jogo durante a introdução, com ilhas, trilhas, "
            "bússola, mochila e barra de itens na tela."
        ),
    },
]

# Recursos: só o que aparece no menu real do jogo (captura-menu.webp) ou no código E33.
RECURSOS = [
    {"icone": "aventura", "titulo": "Aventura",
     "texto": "Explore o mundo central do HUB em 3D, com trilhas, ilhas, bússola e mochila."},
    {"icone": "arena", "titulo": "Arena dos Chefes",
     "texto": "Reenfrente os chefes em um combate isolado."},
    {"icone": "santuario", "titulo": "Santuário dos Guardiões",
     "texto": "Conheça e teste os Guardiões."},
    {"icone": "personagem", "titulo": "Personagem",
     "texto": "Tela própria para o seu personagem, direto no menu inicial."},
    {"icone": "colecao", "titulo": "Inventário e coleção",
     "texto": "Guarde itens na mochila e acompanhe a sua coleção."},
    {"icone": "loja", "titulo": "Loja do HUB",
     "texto": "Uma loja dentro do jogo, acessível pelo menu."},
]

# Ficha estilo loja (Steam/Epic). Só fatos verificados.
FICHA = [
    ("Criador", "Rogério Cerqueira da Silva"),
    ("Plataforma", "Navegador, sem instalação"),
    ("Tecnologia", "3D com Three.js (WebGL)"),
    ("Idioma", "Português do Brasil"),
]


# ---------------------------------------------------------------------------------------
# Etapa 4c — Autor (rodapé), história principal e chefes.
# Fonte: HUB_ECO_E33_leve.html (KR_DADOS_HISTORIA, ARENA_CHEFES_REGISTRO, OC_MINIBOSS,
# HUB_*_CFG, bestiário). Nada aqui foi inventado; o que não está no jogo não aparece.
# ---------------------------------------------------------------------------------------

# Rodapé: só dados verificados. Sem e-mail, foto ou domínio até existirem (ver MIGRACAO-STATUS §7).
AUTOR = {
    "nome": "Rogério Cerqueira da Silva",
    "papel": "Criador do Horizonte do Conhecimento",
    "linhas": [
        ("Obra", "Horizonte do Conhecimento"),
        ("Formato", "Jogo 3D no navegador"),
        ("Idioma", "Português do Brasil"),
    ],
}

# História principal (texto literal de KR_DADOS_HISTORIA.supremo.lenda, no jogo).
HISTORIA = {
    "intro": (
        "Esta é a lenda por trás da aventura: uma Luz partida em Sete Fragmentos e dez reinos "
        "esperando por um Guardião da Jornada."
    ),
    "supremo": {"nome": "Aurion", "titulo": "Guardião Supremo do Horizonte"},
    "lenda": (
        "No começo, o Horizonte era uma só Luz. No dia do Grande Esquecimento ela se partiu em "
        "Sete Fragmentos, e cada reino ficou com um. Sem a Luz inteira, os reinos esqueceram como "
        "conversar e começaram as disputas. Aurion vigia a Capital e só pode reunir os Fragmentos "
        "com a ajuda de um Guardião da Jornada."
    ),
    # (n, fragmento, reino, governante, título, virtude)
    "fragmentos": [
        (1, "Fragmento da Vida", "Reino das Árvores Vivas", "Dona Jatobá", "Guardiã das Raízes", "paciência"),
        (2, "Fragmento da Energia", "Reino Vulcânico", "Capitão Brasa", "Senhor das Forjas Vivas", "coragem generosa"),
        (3, "Fragmento da Memória", "Reino do Gelo", "Rainha Nívea", "Regente do Silêncio Branco", "lealdade"),
        (4, "Fragmento do Tempo", "Reino Desértico", "Mestre Dunar", "Guia das Caravanas", "justiça nos acordos"),
        (5, "Fragmento do Ritmo", "Reino Submarino", "Almirante Marejada", "Guardiã das Marés", "cuidado"),
        (6, "Fragmento da Liberdade", "Reino Celeste", "Condessa Zéfira", "Regente dos Ventos", "imaginação"),
        (7, "Fragmento da Palavra", "Reino das Letras", "Mestra Vírgula", "Regente das Letras", "sabedoria"),
    ],
    "regentes": (
        "Completam o mapa três reinos regentes, que não guardam fragmento: Reino das Ruínas Antigas "
        "(Arquivista Ecoar), Reino dos Inventores (Engenheira Gira) e Reino dos Seres Fantásticos "
        "(Mãe do Bosque)."
    ),
    # (título, reinos em disputa)
    "disputas": [
        ("A disputa pelo degelo", "Reino Desértico e Reino do Gelo"),
        ("Cinzas sobre as folhas", "Reino Vulcânico e Reino das Árvores Vivas"),
        ("Mensagens levadas pelo vento", "Reino Celeste e Reino das Letras"),
        ("A maré e o porto", "Reino Submarino e Reino dos Inventores"),
        ("De quem é o arquivo antigo?", "Reino das Ruínas Antigas e Reino dos Inventores"),
        ("Limites do bosque", "Reino dos Seres Fantásticos e Reino das Árvores Vivas"),
    ],
    # Abertura narrada do Reino das Árvores Vivas (KR_ARV_NARR.abertura).
    "primeira_jornada": [
        "Há muito tempo, as árvores do Horizonte conversavam e caminhavam devagar, cuidando de cada semente.",
        "Mas algo mudou: as raízes se fecharam, o rio secou e muitos bichos ficaram sem caminho.",
        "Dona Jatobá, a Guardiã das Raízes, procura alguém paciente para ajudar a floresta a respirar de novo.",
        "Esse alguém é você, Guardião da Jornada. Vamos começar?",
    ],
}

_ARENA_SIM = "Disponível"
_ARENA_NAO = "Em breve"
_MINI_OCEANO = "Miniboss do Oceano"


def _chefe(id_, nome, titulo, icone, regiao, resumo, arena, extras=()):
    return {
        "id": id_, "nome": nome, "titulo": titulo, "icone": icone, "regiao": regiao,
        "img": f"portal/img/chefes/{id_}.svg",
        "alt": f"{nome}, {titulo.lower()}.",
        "resumo": resumo,
        "ficha": [("Região", regiao)] + list(extras) + [("Arena dos Chefes", arena)],
    }


CHEFES = [
    _chefe("guardiao-florido", "Guardião Florido", "Guardião do Vale das Flores", "🌸", "Vale das Flores",
           "O maior dos três guardiões da vila e arredores, com corpo em escala 1,6. Investe contra quem chega perto e solta uma onda de choque.",
           _ARENA_SIM, [("Ataques", "Investida e onda")]),
    _chefe("guardiao-dos-ventos", "Guardião dos Ventos", "Guardião dos Penhascos do Vento", "🌬️", "Penhascos do Vento",
           "Luta em três estágios com sequências diferentes de investida e onda. A cada estágio o aviso antes do golpe e o tempo em que ele fica exausto ficam menores.",
           _ARENA_SIM, [("Ataques", "Investida e onda")]),
    _chefe("guardiao-das-raizes", "Guardião das Raízes", "Guardião da Floresta das Raízes", "🌳", "Floresta das Raízes",
           "Também luta em três estágios, com a mesma lógica: golpeie quando ele ficar exausto, e esteja pronto, porque a janela encurta a cada estágio.",
           _ARENA_SIM, [("Ataques", "Investida e onda")]),
    _chefe("guardiao-do-recife", "Guardião do Recife", _MINI_OCEANO, "🪸", "Oceano",
           "Miniboss que só aparece a partir da 3ª visita à mesma área do oceano.",
           _ARENA_NAO, [("Onde aparece", "Recife colorido, região dos corais e jardins submarinos")]),
    _chefe("serpente-das-correntes", "Serpente das Correntes", _MINI_OCEANO, "🐍", "Oceano",
           "Miniboss que só aparece a partir da 3ª visita à mesma área do oceano.",
           _ARENA_NAO, [("Onde aparece", "Cânion submarino e águas profundas")]),
    _chefe("colosso-coralino", "Colosso Coralino", _MINI_OCEANO, "🦀", "Oceano",
           "Miniboss que só aparece a partir da 5ª visita à mesma área do oceano.",
           _ARENA_NAO, [("Onde aparece", "Região dos corais e ilha submersa")]),
    _chefe("guardiao-abissal", "Guardião Abissal", _MINI_OCEANO, "🌊", "Oceano",
           "Miniboss que só aparece a partir da 5ª visita à mesma área do oceano.",
           _ARENA_NAO, [("Onde aparece", "Abismo, área vulcânica e águas profundas")]),
    _chefe("guardiao-do-abismo-cristalino", "Guardião do Abismo Cristalino", "Chefe das Cavernas Submersas", "💎",
           "Cavernas submersas",
           "Mora nas cavernas submersas e ainda está em preparação para a Arena dos Chefes.",
           _ARENA_NAO),
    _chefe("dragao-anciao", "Dragão Ancião", "Senhor do Céu", "🐉", "Céu",
           "O mais antigo dos dragões: um chefe de várias fases, único no jogo, que exige preparo para ser enfrentado.",
           _ARENA_NAO, [("Raridade", "Muito raro (lendário)")]),
    _chefe("obscuron", "Obscuron", "Senhor do Castelo", "👁️", "Castelo nas nuvens",
           "Senhor do castelo flutuante; poucos chegam perto do trono. A luta tem três fases: na segunda ele invoca Errantes e, na terceira, solta a Rajada Sombria. Sua névoa recua conforme você conclui microaventuras.",
           _ARENA_NAO, [("Raridade", "Muito raro (lendário)")]),
]


# ---------------------------------------------------------------------------------------
# Home imersiva (projeto "Horizonte imersivo"). Textos fornecidos pelo criador no briefing.
# `pronta`: a seção/página de destino já existe? Menu e CTAs só aparecem quando True.
# ---------------------------------------------------------------------------------------

HERO = {
    "titulo": ("UM UNIVERSO INTEIRO PARA EXPLORAR.", "UM MUNDO DE CONHECIMENTOS PARA TRANSFORMAR."),
    "texto": (
        "Descubra um universo extraordinário onde aventuras, personagens, desafios, criatividade e "
        "aprendizagem se encontram. Explore reinos fantásticos, construa, investigue, resolva "
        "problemas e escreva sua própria história."
    ),
    "descricao_cena": (
        "Cenário ilustrativo em 3D: uma grande ilha flutuante com vila colorida, cachoeiras, árvores e "
        "um castelo ao longe, cercada por pequenas ilhas, nuvens, pássaros e partículas de luz."
    ),
}

# `vista` = índice da vista de câmera em cena-hero.js.
SLIDES_IMERSIVOS = [
    {"id": "aventura", "vista": 0, "alvo": "historia", "pronta": True, "cta": "Conhecer a história",
     "titulo": "UMA JORNADA POR UM UNIVERSO EXTRAORDINÁRIO.",
     "texto": "Explore lugares extraordinários, descubra segredos e viva aventuras que transformam o conhecimento em novas possibilidades."},
    {"id": "reinos", "vista": 1, "alvo": "reinos", "pronta": True, "cta": "Ver os reinos",
     "titulo": "DEZ REINOS. DEZ IDENTIDADES. INÚMERAS DESCOBERTAS.",
     "texto": "Conheça mundos de florestas, gelo, desertos, oceanos, ilhas celestes, invenções e criaturas fantásticas."},
    {"id": "personagens", "vista": 2, "alvo": "personagens", "pronta": True, "cta": "Conhecer os habitantes",
     "titulo": "PERSONAGENS EXTRAORDINÁRIOS. HISTÓRIAS PARA DESCOBRIR.",
     "texto": "Conheça os habitantes do Horizonte, conquiste sua confiança e participe de histórias que conectam diferentes povos."},
    {"id": "construcao", "vista": 3, "alvo": "aventuras", "pronta": True, "cta": "Ver as aventuras",
     "titulo": "EXPLORE. CONSTRUA. EXPERIMENTE. TRANSFORME.",
     "texto": "Descubra recursos, enfrente desafios, desenvolva habilidades e transforme o ambiente ao seu redor."},
    {"id": "aprendizagem", "vista": 4, "alvo": "aprendizagem", "pronta": True, "cta": "Ver a aprendizagem",
     "titulo": "APRENDER TAMBÉM PODE SER UMA GRANDE AVENTURA.",
     "texto": "Descubra uma experiência que conecta criatividade, alfabetização, pensamento computacional e aprendizagem."},
]

# Menu: só seções/páginas existentes. Etapas seguintes viram `pronta=True`.
MENU = [
    {"rotulo": "Início", "alvo": "inicio", "pronta": True},
    {"rotulo": "História", "alvo": "historia", "pronta": True},
    {"rotulo": "Reinos", "alvo": "reinos", "pronta": True},
    {"rotulo": "Personagens", "alvo": "personagens", "pronta": True},
    {"rotulo": "Aventuras", "alvo": "aventuras", "pronta": True},
    {"rotulo": "Avatar", "alvo": "avatar", "pronta": True},
    {"rotulo": "Aprendizagem", "alvo": "aprendizagem", "pronta": True},
    {"rotulo": "Para Escolas", "alvo": "escolas", "pronta": True},
    # Página própria (Etapa 8): `pagina` = nome da rota; o menu aponta para ela em vez de uma âncora da Home.
    {"rotulo": "Sobre", "alvo": "sobre", "pronta": True, "pagina": "site_publico:sobre"},
]

# Os dez reinos. Fonte: briefing do criador (regentes, temas e missões) + HISTORIA (fragmentos do jogo).
# `fragmento` = None nos três reinos regentes (não guardam fragmento).
def _reino(n, id_, nome, regente, tema, fragmento, missoes, cor):
    return {"n": n, "id": id_, "nome": nome, "regente": regente, "tema": tema,
            "fragmento": fragmento, "missoes": missoes, "cor": cor}


REINOS = [
    _reino(1, "arvores", "Árvores Vivas", "Dona Jatobá",
           "Florestas exuberantes, raízes gigantescas, vegetação, natureza e descobertas.",
           "Fragmento da Vida", ["Cada semente no seu tempo", "A trilha das raízes"], "#4cc16e"),
    _reino(2, "vulcanico", "Vulcânico", "Capitão Brasa",
           "Vulcões, rochas, energia, minerais, forjas e transformações naturais.",
           "Fragmento da Energia", ["Pesos e medidas da forja", "Para onde vão as cinzas?"], "#ff7a45"),
    _reino(3, "gelo", "Gelo", "Rainha Nívea",
           "Montanhas congeladas, cristais, gelo e mistérios.",
           "Fragmento da Memória", ["Cristais de lembrança", "O ritmo do degelo"], "#8fdcff"),
    _reino(4, "deserto", "Desértico", "Mestre Dunar",
           "Dunas, caravanas, oásis, mapas, rotas e orientação.",
           "Fragmento do Tempo", ["A conta da caravana", "Mapa das estrelas"], "#f3c25a"),
    _reino(5, "submarino", "Submarino", "Almirante Marejada",
           "Oceanos, recifes, criaturas marinhas, tesouros e exploração aquática.",
           "Fragmento do Ritmo", ["A tábua das marés", "Quem mora no recife?"], "#27b5cc"),
    _reino(6, "celeste", "Celeste", "Condessa Zéfira",
           "Ilhas flutuantes, ventos, pontes suspensas, voo e exploração aérea.",
           "Fragmento da Liberdade", ["Rosa dos ventos", "Contando ilhas"], "#9cb8ff"),
    _reino(7, "letras", "Letras", "Mestra Vírgula",
           "Biblioteca, torre, jardim, observatório, oficina, linguagem e alfabetização.",
           "Fragmento da Palavra", ["Sílabas que caminham", "A receita do algoritmo"], "#ff8fc2"),
    _reino(8, "ruinas", "Ruínas Antigas", "Arquivista Ecoar",
           "Civilizações antigas, arquivos esquecidos, inscrições e mistérios.",
           None, ["O arquivo esquecido"], "#c2b08a"),
    _reino(9, "inventores", "Inventores", "Engenheira Gira",
           "Engenharia, mecanismos, invenções, robótica e criatividade.",
           None, ["A engrenagem que faltava"], "#8aa0d6"),
    _reino(10, "seres", "Seres Fantásticos", "Mãe do Bosque",
           "Criaturas extraordinárias, natureza, diversidade e cooperação.",
           None, ["O conselho das criaturas"], "#c58cf2"),
]

# Cores dos sete fragmentos, na ordem de HISTORIA["fragmentos"].
CORES_FRAGMENTOS = ["#4cc16e", "#ff7a45", "#9be7ff", "#f3c25a", "#1fb5c7", "#b69cff", "#ff8fc2"]

# Texto da lenda fornecido pelo criador no briefing (versão narrativa para a Home).
LENDA_PARAGRAFOS = [
    "No começo, o Horizonte era uma só Luz.",
    "Tudo estava conectado. Os reinos compartilhavam conhecimentos, respeitavam suas diferenças e viviam em equilíbrio.",
    "Mas, no dia do Grande Esquecimento, a Luz se partiu em Sete Fragmentos. Cada fragmento ficou em um reino. Sem a Luz inteira, os habitantes começaram a esquecer como conversar, cooperar e compreender uns aos outros. Surgiram disputas, desentendimentos e conflitos.",
    "Na Capital do Horizonte, Aurion, o Guardião Supremo, continuava observando os acontecimentos. Ele sabia que somente alguém capaz de explorar os reinos, compreender seus habitantes e reconstruir as conexões poderia restaurar o equilíbrio.",
    "Então surgiu o chamado ao Guardião da Jornada: o jogador.",
    "Sua missão não é simplesmente derrotar inimigos. É explorar, aprender, resolver problemas, construir soluções, mediar conflitos, conquistar a confiança dos povos e recuperar os Sete Fragmentos.",
    "Somente quando os reinos voltarem a compartilhar sua sabedoria será possível restaurar a Luz do Horizonte.",
]


# ---------------------------------------------------------------------------------------
# Etapa 6: personagens, aventuras, avatar, mochila, construção e missões.
# Regra: só entra o que está no projeto (jogo/HISTORIA/CHEFES) ou no briefing do criador.
# Onde não há descrição verificada, o cartão traz apenas nome, papel e local — sem inventar traços.
# ---------------------------------------------------------------------------------------

def _p(id_, nome, grupo, papel, local, cor, icone, detalhe=""):
    return {"id": id_, "nome": nome, "grupo": grupo, "papel": papel, "local": local, "cor": cor, "icone": icone, "detalhe": detalhe}


PERSONAGENS = [
    # Guias e companheiros (fontes: jogo_original + HISTORIA)
    _p("aurion", "Aurion", "guias", "Guardião Supremo do Horizonte", "Capital do Horizonte", "#ffd86b", "✨",
       "Vigia a Capital e só pode reunir os Fragmentos com a ajuda de um Guardião da Jornada."),
    _p("aurora", "Aurora", "guias", "Coruja guia da Central de Aventuras", "Central de Aventuras", "#b69cff", "🦉",
       "Lembra recompensas pendentes e a próxima missão: é onde as missões do HUB se encontram."),
    _p("glub", "Glub", "guias", "Companheiro que pode ser libertado", "Vale das Flores", "#7fe0f0", "🫧",
       "Uma criatura de bolha, com cores de bolha de sabão. Depois de libertado, aprende a Bolha Guardiã e vai com o jogador."),
    _p("lumi", "Lumi", "guias", "Personagem que o jogador pode libertar", "Reino das Letras", "#ff8fc2", "⛏️",
       "Personagem do Reino das Letras que o jogador pode libertar."),
    _p("tobias", "Tobias", "guias", "Atendente da loja", "Loja", "#ffb066", "🛍️",
       "“O Tobias sabe de tudo”: é quem atende quem visita a loja."),
]
# Regentes: derivados de REINOS (nome, reino, tema) — ver função abaixo.
PERSONAGENS += [
    _p("reg-" + r["id"], r["regente"], "regentes", "Regente do Reino " + r["nome"], "Reino " + r["nome"], r["cor"], "👑", r["tema"])
    for r in REINOS
]

CRIATURAS_SANTUARIO = [
    _p("cascolume", "Cascolume", "criaturas", "Criatura nativa do Santuário", "Santuário dos Guardiões", "#8fdcff", "🐚", "Recolhe-se na concha: é preciso esperar que ela saia."),
    _p("ventis", "Ventis", "criaturas", "Criatura nativa do Santuário", "Santuário dos Guardiões", "#9cb8ff", "🍃", "Reage ao jogador e foge quando é tocada."),
    _p("pipo", "Pipo Saltitante", "criaturas", "Criatura nativa do Santuário", "Santuário dos Guardiões", "#ffd86b", "🐇"),
    _p("lumibolha", "Lumibolha", "criaturas", "Criatura nativa do Santuário", "Santuário dos Guardiões", "#7fe0f0", "🫧"),
    _p("trombito", "Trombito", "criaturas", "Criatura sólida do Santuário", "Santuário dos Guardiões", "#ff9a7a", "🐘", "Protagoniza a missão “Ritmo de Trombito”: ler os golpes, esquivar e aproveitar as janelas de vulnerabilidade."),
    _p("camaleonix", "Camaleonix", "criaturas", "Criatura nativa do Santuário", "Santuário dos Guardiões", "#7fe0b4", "🦎"),
    _p("dracofolha", "Dracofolha", "criaturas", "Criatura nativa do Santuário", "Santuário dos Guardiões", "#4cc16e", "🐉"),
    _p("cristalga", "Cristalga", "criaturas", "Criatura sólida do Santuário", "Santuário dos Guardiões", "#c58cf2", "💎"),
    _p("solu", "Solu", "criaturas", "Guardião ECOS que segue o jogador", "Santuário dos Guardiões", "#ffb04a", "🔥", "Passa a seguir o avatar e tem uma habilidade própria."),
]

ECOS = {
    "titulo": "Os oito Guardiões ECOS",
    "texto": "Oito guardiões, com rostos animados e chamas próprias, vivem no Horizonte. Cada um terá aqui o seu cartão.",
    "pendente": "Nomes, papéis e imagens dos oito Guardiões ECOS: a confirmar com o criador antes de publicar.",
}

# Retratos: quem tem modelo 3D no jogo (ver static/portal/js/imersivo/galeria-modelos.js).
# Os demais mostram a inicial do nome.
COM_MODELO_3D = {"glub", "lumi", "aurora", "solu", "cascolume", "ventis", "pipo", "lumibolha",
                 "trombito", "camaleonix", "dracofolha", "cristalga"}
for _item in PERSONAGENS + CRIATURAS_SANTUARIO:
    _item["inicial"] = _item["nome"].split()[-1][0]
    _item["modelo"] = _item["id"] if _item["id"] in COM_MODELO_3D else ""

HABITANTES = [("cogumelos", "Cogumelos"), ("plantas", "Plantas carnívoras"), ("dragoes", "Dragões"), ("lobos", "Lobos"),
              ("crocodilos", "Crocodilos"), ("serpentes", "Serpentes"), ("marinhas", "Criaturas marinhas"), ("npcs", "NPCs")]

AVENTURAS = [
    {"id": "exploracao", "titulo": "Exploração", "cor": "#4cc16e", "icone": "🧭",
     "itens": ["Descobrir ilhas", "Percorrer florestas", "Visitar vilas", "Encontrar cavernas", "Explorar cachoeiras", "Descobrir passagens secretas", "Encontrar tesouros e relíquias"]},
    {"id": "combate", "titulo": "Combate", "cor": "#ff7a45", "icone": "⚔️",
     "itens": ["Enfrentar criaturas", "Utilizar armas e equipamentos", "Lançar poderes elementais", "Utilizar habilidades especiais", "Participar da Arena dos Chefes"]},
    {"id": "construcao", "titulo": "Construção", "cor": "#27b5cc", "icone": "🧱",
     "itens": ["Coletar recursos", "Escavar", "Construir estruturas", "Criar mecanismos", "Transformar ambientes", "Descobrir materiais"]},
    {"id": "descobertas", "titulo": "Descobertas", "cor": "#b69cff", "icone": "🔎",
     "itens": ["Conhecer personagens", "Investigar pistas", "Encontrar objetos raros", "Descobrir segredos", "Registrar conquistas"]},
    {"id": "aprendizagem", "titulo": "Aprendizagem", "cor": "#ff8fc2", "icone": "📚",
     "itens": ["Resolver problemas", "Interpretar textos", "Formar palavras", "Criar frases", "Trabalhar com números", "Organizar sequências", "Experimentar e construir soluções"]},
]

AVATAR_ACOES = [("caminhar", "Caminhar"), ("correr", "Correr"), ("saltar", "Saltar"), ("voar", "Voar"), ("nadar", "Nadar"), ("combater", "Combater"), ("interagir", "Interagir")]
AVATAR_RECURSOS = ["Personalização", "Roupas", "Acessórios", "Equipamentos", "Mochila", "Habilidades", "Evolução"]
# Etapas ilustrativas (demonstração visual; não são níveis oficiais do jogo).
AVATAR_ETAPAS = ["Começo da jornada", "Com mochila", "Com capa e chapéu", "Com aura de guardião"]

MOCHILA = [("Madeira", "🪵"), ("Pedras", "🪨"), ("Fibras", "🧶"), ("Cristais", "💎"), ("Minérios", "⛏️"), ("Flores", "🌸"),
           ("Sementes", "🌱"), ("Frutas", "🍎"), ("Armas", "🗡️"), ("Equipamentos", "🛡️"), ("Relíquias", "🏺"), ("Itens especiais", "🌟")]
MOCHILA_ACOES = [("Coleta", "Recursos são reunidos ao explorar, escavar e vencer desafios."),
                 ("Organização", "A mochila guarda tudo em um só lugar, pronta para consulta."),
                 ("Combinação", "Itens e materiais se combinam para criar equipamentos e estruturas."),
                 ("Utilização", "O que foi reunido volta ao mundo: constrói, abre caminhos e resolve problemas.")]

CONSTRUCAO = ["Mineração", "Escavação", "Construção", "Estruturas", "Pontes", "Torres", "Plataformas", "Mecanismos", "Recursos naturais", "Terrenos modificáveis"]

MISSOES_EXTRAS = {
    "arena": {"titulo": "Arena dos Chefes", "texto": "Desafios de combate, estratégias e habilidades."},
    "santuario": {"titulo": "Santuário dos Guardiões", "missoes": ["A Ponte que Desaparece", "O Cristal Descontrolado", "Ritmo de Trombito", "Voo dos Três Arcos", "Os Dois Selos", "O Julgamento de Orun"]},
    "oceano": {"titulo": "Oceano e Cavernas Submersas", "texto": "Exploração, criaturas marinhas, tesouros, oxigênio, túneis, câmaras e descobertas."},
}


# ---------------------------------------------------------------------------------------
# Etapa 7: aprendizagem, BNCC da Computação, Reino das Letras, progressão, mundo vivo, público.
# Textos do briefing do criador. Associações com o jogo são ILUSTRATIVAS (feitas pelo projeto) e usam
# apenas missões/experiências já listadas. NENHUM código de habilidade da BNCC é citado (conferir nas referências oficiais).
# ---------------------------------------------------------------------------------------

PEDAGOGIA = [
    {"autor": "Paulo Freire", "cor": "#ff8a5c", "foco": "Protagonismo, diálogo, curiosidade, investigação e aprendizagem significativa.",
     "exemplo": "Mediar os conflitos entre reinos: ouvir os dois lados, investigar o problema e reconstruir a confiança."},
    {"autor": "Seymour Papert", "cor": "#27b5cc", "foco": "Construcionismo: aprender fazendo, criar, experimentar e construir soluções.",
     "exemplo": "Coletar recursos e construir pontes, torres e mecanismos para resolver um problema do mundo."},
    {"autor": "Lev Vygotsky", "cor": "#b69cff", "foco": "Interação, colaboração, linguagem e mediação da aprendizagem.",
     "exemplo": "Conversar com os habitantes e com guias, como a coruja Aurora, que ajudam a escolher o próximo passo."},
    {"autor": "Jean Piaget", "cor": "#34c28a", "foco": "Experimentação, observação, classificação, comparação e construção progressiva do conhecimento.",
     "exemplo": "Organizar a mochila, comparar materiais e investigar pistas até chegar a uma conclusão."},
]

BNCC_EIXOS = [
    {"nome": "Pensamento Computacional", "cor": "#27b5cc", "icone": "🧩",
     "texto": "Lógica, sequências, decomposição, padrões, abstração e algoritmos.",
     "jogo": ["A receita do algoritmo (Reino das Letras)", "Sílabas que caminham (Reino das Letras)", "Organizar sequências"]},
    {"nome": "Mundo Digital", "cor": "#8aa0d6", "icone": "⚙️",
     "texto": "Sistemas, representação de informações, mecanismos e interação com tecnologias.",
     "jogo": ["A engrenagem que faltava (Inventores)", "Criar mecanismos", "Mapa das estrelas (Desértico)"]},
    {"nome": "Cultura Digital", "cor": "#ff8fc2", "icone": "🌐",
     "texto": "Criatividade, colaboração, responsabilidade e reflexão sobre o uso da tecnologia.",
     "jogo": ["O conselho das criaturas (Seres Fantásticos)", "Mediar conflitos entre reinos", "Construir e transformar o ambiente"]},
]
BNCC_NOTA = ("As relações acima são ilustrativas e feitas pelo projeto. Este portal não cita códigos de habilidades: "
             "qualquer associação específica deve ser conferida nas referências oficiais da BNCC da Computação.")

LETRAS = {
    "lugares": ["Biblioteca", "Torre", "Jardim", "Observatório", "Oficina"],
    "elementos": ["Lumi", "Sílabas", "Palavras", "Frases", "Interpretação", "Algoritmos"],
    "palavra": "CASA",
    "letras_embaralhadas": ["A", "S", "C", "A"],
    "frase": ["OS", "PEIXES", "NADAM", "NO", "MAR."],
    "missoes": ["Sílabas que caminham", "A receita do algoritmo"],
    "aviso": "Demonstração conceitual: esta mecânica de montar palavras ainda não está confirmada no jogo.",
}

PROGRESSAO = [("Níveis", "🏅"), ("Evolução do avatar", "🧑‍🚀"), ("Moedas", "🪙"), ("Diamantes", "💠"), ("Cristais", "💎"), ("Relíquias", "🏺"),
              ("Emblemas", "🎖️"), ("Figurinhas", "🎴"), ("Enciclopédia", "📖"), ("Conquistas", "🏆"), ("Recompensas", "🎁")]

MUNDO_VIVO = ["Dia e noite", "Sol e lua", "Estações", "Chuva", "Clima", "Animais", "Criaturas", "Vilas", "NPCs", "Rios", "Cachoeiras", "Montanhas", "Florestas", "Ilhas flutuantes"]

PUBLICO = [
    {"nome": "Estudantes", "icone": "🎒", "cor": "#ff8a5c", "texto": "Uma jornada de descobertas, criatividade, desafios e aprendizagem."},
    {"nome": "Professores", "icone": "🧑‍🏫", "cor": "#27b5cc", "texto": "Uma possibilidade de integrar conteúdos, investigação, criatividade e pensamento computacional."},
    {"nome": "Escolas", "icone": "🏫", "cor": "#34c28a", "texto": "Uma proposta de experiência educacional que conecta jogos digitais e aprendizagem."},
    {"nome": "Famílias", "icone": "🏡", "cor": "#ff8fc2", "texto": "Um universo de aventura, imaginação e descoberta."},
    {"nome": "Instituições", "icone": "🏛️", "cor": "#b69cff", "texto": "Uma iniciativa de integração entre educação, tecnologia e experiências digitais."},
]


# ---------------------------------------------------------------------------------------
# Etapa 8: página Sobre e contato (/sobre/).
# Fatos: AUTOR, FICHA, HERO e PUBLICO (já no site). MISSÃO e VISÃO são REDAÇÃO PROPOSTA a partir dos textos já aprovados da
# Home (o briefing original não acompanhou esta etapa): o criador deve revisar/ajustar antes de divulgar.
# Contatos (e-mail, telefone, redes) NÃO estão aqui: vêm de settings.CONTATO e começam vazios. Nada inventado.
# ---------------------------------------------------------------------------------------

SOBRE = {
    "titulo": "Sobre o Horizonte do Conhecimento",
    "lead": ("Um universo de aventura, criatividade e aprendizagem que se explora direto no navegador: "
             "reinos fantásticos, personagens, missões e desafios para escrever a sua própria história."),
    "projeto": [
        ("O Horizonte do Conhecimento é um jogo 3D educativo. Quem joga explora reinos, conhece personagens, constrói, "
         "investiga e resolve problemas, enquanto vive missões ligadas à alfabetização, ao pensamento computacional e à criatividade."),
        "O projeto foi criado por Rogério Cerqueira da Silva e é jogado no navegador, sem instalação, em português do Brasil.",
    ],
    "missao": ("Fazer da aprendizagem uma aventura: um universo em que alfabetização, pensamento computacional e criatividade "
               "são vividos como missões, descobertas e construções."),
    "visao": ("Ser um lugar de descoberta onde estudantes, professores e famílias aprendem com curiosidade, "
              "colaboração e imaginação."),
    "proposta_intro": ("A proposta pedagógica dialoga com quatro ideias: protagonismo e diálogo, aprender fazendo, "
                       "interação e experimentação. Cada uma aparece em missões e experiências do jogo."),
    "tecnologia": [
        {"icone": "🌐", "titulo": "Direto no navegador", "texto": "Não é preciso instalar nada para jogar: basta abrir o endereço do jogo."},
        {"icone": "🧊", "titulo": "Mundo em 3D", "texto": ("Os cenários são desenhados em 3D com o Three.js, uma biblioteca aberta que usa o WebGL, "
                                                          "o recurso do navegador para gráficos 3D.")},
        {"icone": "🧰", "titulo": "Tecnologias web abertas", "texto": "O jogo e este site usam padrões abertos da web, sem plug-ins."},
        {"icone": "📲", "titulo": "Atalho no aparelho", "texto": "Há uma página para criar um atalho do jogo no aparelho.", "link": "instalar"},
    ],
}

# Assuntos do formulário (rótulo fixo: é ele que vai no título do e-mail, nunca texto digitado por quem escreve).
ASSUNTOS = [
    ("escolas", "Escolas e professores"),
    ("parcerias", "Parcerias e instituições"),
    ("imprensa", "Imprensa"),
    ("jogo", "Dúvidas sobre o jogo"),
    ("outro", "Outro assunto"),
]
