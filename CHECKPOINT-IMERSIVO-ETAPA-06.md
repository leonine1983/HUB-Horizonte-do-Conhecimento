# CHECKPOINT — Home imersiva · Etapas 1–6 fechadas

## 0. Identificação
Base v37 · Etapa 6 concluída · Próxima: Etapa 7 (aprendizagem, BNCC, Reino das Letras) · Risco de limite: não

## 1. Novo nesta etapa (menu agora inclui Aventuras e Avatar; slide 4 do carrossel liga a #aventuras)
- **Personagens (#personagens)**: galeria com filtros (Guias, Regentes, Criaturas do Santuário): Aurion, Aurora, Glub, Lumi, Tobias; os 10 regentes; as 9 criaturas do Santuário. Bloco dos Guardiões ECOS, lista de habitantes dos ambientes e os 10 chefes ilustrados.
- **Aventuras (#aventuras)**: 5 cartões (Exploração, Combate, Construção, Descobertas, Aprendizagem) com emblema animado (CSS).
- **Avatar (#avatar)**: palco 3D com avatar de blocos; 7 movimentos (caminhar, correr, saltar, voar, nadar, combater, interagir) e controle de evolução em 4 etapas (mochila → capa e chapéu → aura).
- **Mochila (#mochila)**: 12 itens + coleta/organização/combinação/utilização. **Construção (#construcao)**: comparador antes/depois (teclado e toque). **Missões (#missoes)**: 6 conflitos (movidos da História), Arena dos Chefes, Santuário (6 missões), Oceano e Cavernas.
- Robustez: `horizonte:saindo` para os laços 3D ao entrar no portal; painéis e filtros funcionam sem WebGL; portal só com transform (compositor).

## 2. Arquivos
Novos: `cena-avatar.js`. Alterados: `secoes.js`, `nucleo.js`, `home.js`, `conteudo.py` (+PERSONAGENS, CRIATURAS_SANTUARIO, ECOS, HABITANTES, AVENTURAS, AVATAR_*, MOCHILA*, CONSTRUCAO, MISSOES_EXTRAS; MENU/slide 4 prontos), `views.py`, `home.html`, `imersivo.css`, `checagens.py`, `testar_home_imersiva.py`, `capturar_secoes.py`. Jogo, hub, config (CSP), deploy: inalterados.

## 3. Testes: 41, todos verdes (Chromium + WebGL por software)
Inclui: 24 cartões na galeria, filtros (10/9/24 e 5 sem WebGL), avatar sob demanda/movimento/etapa, antes/depois, conflitos só em Missões, console limpo com CSP em enforce.
Métricas do Hero: ~10,5 mil triângulos, 338 chamadas. Peso próprio da Home: ~67 KB gzip.

## 4. HONESTIDADE DE CONTEÚDO (importante)
- Os dados do jogo confirmam pouco sobre os personagens. Cartões trazem **só** o que consta no jogo/HISTORIA/briefing; criaturas sem descrição verificada mostram apenas nome, papel e local. Não há retratos: cada cartão usa uma medalha com ícone (nenhuma arte própria dos personagens existe no projeto).
- **Guardiões ECOS**: nomes/papéis dos oito **a confirmar** (bloco placeholder na página).
- As listas de Aventuras, Construção e Mochila seguem o briefing do criador; **não foram conferidas item a item** contra o jogo.
- Avatar e etapas de evolução: demonstração ilustrativa rotulada; as etapas NÃO são níveis oficiais do jogo.

## 5. Limites de teste
Sem `manage.py test`, GPU real, celulares reais, leitor de tela. **Portal → jogo** levou 6–8 s no Chromium de teste porque a desmontagem de cada contexto WebGL por software custa ~1,2 s (sem WebGL: 0,8 s). Não medido em GPU real; se incomodar, reduzir contextos simultâneos.

## 6. Pendências reais
Etapas 7–10. Do criador: nomes/papéis/imagens dos ECOS e dos personagens, arte dos retratos, contatos, domínio, Privacidade e Termos.

## 7. Retomada
> Continue a Home imersiva (base v37, etapas 1–6). Leia `docs/imersivo/CONTROLE-ETAPAS.md` e `CHECKPOINT-IMERSIVO-ETAPA-06.md`. Execute a Etapa 7: Aprendizagem (Freire, Papert, Vygotsky, Piaget com exemplos do universo), BNCC da Computação (3 eixos, sem inventar códigos de habilidade), Reino das Letras (letras 3D formando CASA e "OS PEIXES NADAM NO MAR", demos rotuladas como conceituais), Progressão e Conquistas, Um mundo vivo, Para quem é. Use `nucleo.js` (`sobDemanda`). Nunca altere `/jogo/` nem a CSP. Cuidado com o limite de 300 s por comando: rode capturas e testes separados.
