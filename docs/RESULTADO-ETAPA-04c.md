# Resultado — Etapa 4c (autor no rodapé, história principal e chefes)

**Pedido:** informações do autor no rodapé; texto da história principal; imagens dos chefes com informações.

**Entregue (Home `/`)**
- **Rodapé:** bloco Autor (Rogério Cerqueira da Silva · Criador do Horizonte do Conhecimento · obra, formato, idioma), Explorar e Jogar. Só dados verificados: sem e-mail, foto ou domínio (pendências em `MIGRACAO-STATUS.md` §7).
- **A história (`#historia`):** lenda de Aurion (texto literal de `KR_DADOS_HISTORIA`), os Sete Fragmentos com reino, governante e virtude, os 3 reinos regentes, as 6 disputas a mediar e a abertura narrada do Reino das Árvores Vivas (`KR_ARV_NARR`).
- **Os chefes (`#chefes`):** 10 chefes do registro da Arena (`ARENA_CHEFES_REGISTRO`), cada um com ilustração, título, região, resumo e ficha (ataques, onde aparece, situação na Arena). Dados de `HUB_*_CFG`, `OC_MINIBOSS` e do bestiário.
- Dados em `apps/site_publico/conteudo.py` (`AUTOR`, `HISTORIA`, `CHEFES`); menu com História e Chefes.

**Importante — imagens:** as 10 imagens são **ilustrações SVG feitas para o portal** (selo "Ilustração" e aviso na seção). **Não são capturas do jogo**: o Three.js não estava disponível neste ambiente (sem rede, sem `vendor/`), então não foi possível renderizar os chefes em 3D. Gerador: `tools/gerar_ilustracoes_chefes.py`. Para usar capturas reais, ver `BRIEFING-ARTE-HOME.md`.

**Provado:** `portal_home.py` no Chromium (desktop 1440, celular 360, movimento reduzido, sem JS) com as novas verificações; `test_home.py` (24 testes) executado contra o HTML renderizado com um shim do Django.
**NÃO provado:** a suíte Django real (`manage.py test`) — rodar na sua máquina. Não confirmei jogando que a lenda de Aurion aparece em tela no jogo; o texto vem dos dados da história no código.
