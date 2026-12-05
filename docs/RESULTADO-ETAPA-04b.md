# Resultado — Etapa 4b (P1b · Home em nível de loja)

**Pedido:** Home profissional, no padrão de páginas Steam/Epic, com carrossel de cenas do jogo.

**Entregue:** vitrine com fundo desfocado que acompanha a cena, visor 16:9 com setas, miniaturas, barra de progresso e Pausar; painel de loja (título, ficha, **Jogar agora**); seção "O que há no jogo" (6 cartões, só recursos do menu real); Criador; chamada final. Celular: título → cenas → ficha → botões. Dados em `apps/site_publico/conteudo.py` (adicionar cena = 1 item + 2 arquivos).

**Provado:** `portal_home.py` no Chromium: 31/31 (desktop 1440, celular 360, movimento reduzido, sem JS, toque, teclado). HTML renderizado conferido contra as asserções dos testes Django.
**NÃO provado:** a suíte Django (`manage.py test`) **não rodou** neste ambiente (Django indisponível, sem rede) — rodar na sua máquina. Leitor de tela real: não testado. Contraste medido por ferramenta: não feito.

**Decisão revista:** rotação automática agora é ligada por padrão (estilo Steam/Epic), com Pausar visível. Substitui a decisão 10 da P1 ("sem autoplay").
**Limite:** não gero imagens com IA aqui. As 2 cenas são capturas reais ampliadas (Lanczos + nitidez). Ver `BRIEFING-ARTE-HOME.md`.
