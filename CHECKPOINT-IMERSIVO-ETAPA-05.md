# CHECKPOINT — Home imersiva · Etapas 1–5 fechadas

## 0. Identificação
Base v37 · Etapa 5 concluída · Próxima: Etapa 6 (personagens, aventuras e mecânicas) · Risco de limite: não

## 1. Novo nesta etapa
- **A Lenda dos Sete Fragmentos**: texto narrativo do briefing (revelado ao rolar) + palco 3D com a Luz do Horizonte e os sete fragmentos coloridos orbitando. Clique em um fragmento (ou no cartão correspondente) abre o painel com reino, regente e virtude; botão **Reunir os fragmentos / Partir a Luz** anima a convergência (demonstração conceitual, rotulada como cenário ilustrativo).
- **Mapa 3D dos dez reinos**: Capital do Horizonte ao centro, dez ilhas com a identidade de cada reino (floresta, vulcão, cristais de gelo, dunas, recife, ilhas celestes, letras, ruínas, engrenagem, cogumelos), caminhos luminosos, hover com nome, clique seleciona (a câmera aproxima, anel colorido) e abre painel com regente, tema, missões e fragmento — sem sair da página. Também seleciona pelos botões-chip, pelos cartões ("Ver no mapa") e ao clicar numa ilha do Hero.
- Sem WebGL ou com `?sem3d`: palcos somem; painéis, chips e cartões continuam funcionando.
- `nucleo.js`: `sobDemanda` cria cada cena **uma vez**, ao se aproximar da tela (corrige o estouro de contextos WebGL provocado por criar/destruir a cada rolagem); depois cada cena pausa sozinha fora da tela e tudo é liberado em `pagehide`.

## 2. Arquivos
Novos: `static/portal/js/imersivo/{cena-lenda,cena-mapa,secoes}.js`, `tools/capturar_secoes.py`. Alterados: `nucleo.js`, `home.js`, `conteudo.py` (+LENDA_PARAGRAFOS), `views.py`, `home.html`, `imersivo.css`, `checagens.py`, `testar_home_imersiva.py`. Jogo, hub, config (CSP) e deploy: **inalterados**.

## 3. Testes (34, todos verdes em 2 execuções seguidas; Chromium + WebGL por software)
Todos os da etapa 4 + Lenda/Mapa criados sob demanda, fragmento abre painel, reunir luz alterna, reino abre painel e alterna para o mapa inteiro, cartão "Ver no mapa", 8 ciclos de rolagem sem erro/limite de contextos, painéis funcionando sem WebGL. Console limpo com a CSP em enforce.
Métricas (Hero): ~10,5 mil triângulos, 336 chamadas. Peso próprio da Home: ~64 KB gzip (+ Three.js compartilhado com o jogo).

## 4. NÃO executado / limites
Igual à etapa 4: `manage.py test` (sem Django), GPU real, celulares reais, Lighthouse, leitor de tela real. A Capital do Horizonte é apenas rotulada no mapa (sem painel próprio).

## 5. Pendências reais
Etapas 6–10 (ver CONTROLE-ETAPAS). Contatos, domínio, Privacidade e Termos continuam dependendo do criador.

## 6. Retomada
`python tools/previa_imersiva.py capturar etapa-06` · `python tools/capturar_secoes.py etapa-06` · `python tools/testar_home_imersiva.py etapa-06`.
> Continue a Home imersiva (base v37, etapas 1–5 prontas). Leia `docs/imersivo/CONTROLE-ETAPAS.md` e `CHECKPOINT-IMERSIVO-ETAPA-05.md`. Execute a Etapa 6: galeria de personagens e criaturas (preferir imagens/dados já existentes no jogo), aventuras e mecânicas (exploração, combate, construção, descobertas, aprendizagem), avatar e evolução, mochila, construção antes/depois, missões e seis conflitos. Reaproveite `nucleo.js` (`sobDemanda`, `iniciarCiclo`). Nunca altere `/jogo/` nem a CSP.
