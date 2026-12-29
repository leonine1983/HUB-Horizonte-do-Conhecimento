# HUB-016 — Inteligência dos inimigos

## A. Contexto
Pedido do responsável em 2026-12-28: evoluir a inteligência dos inimigos usando as skills do Projeto.
Consultadas: `game-ai` e `ai-behavior-trees-utility-ai` (gamedev-skills/awesome-gamedev-agent-skills).

## B. Feito (só na versão modular, pela lista `AJUSTES` do gerador)
- Defeito corrigido: o alvo da perseguição sobrescrevia o destino da patrulha, e os malignos ficavam parados.
- `hubPercepcaoMaligno`: atraso de reação (0,35 s), só desiste além de 1,3x o alcance, busca de 4 s no último lugar visto (rótulo ❓).

## C. Não verificado
Sensação de dificuldade para 10 a 15 anos, desempenho em aparelho real, invasões e noite longa.
Com a patrulha funcionando, encontros podem ficar mais frequentes.

## D. Fora desta etapa
Lobos, plantas e errantes; linha de visão (ver através de paredes); o mesmo defeito continua em `/jogo/` (original).

## E. Prompt para continuar
"Leia este arquivo e `tools/gerar_jogo_modular.py` (`AJUSTES`). Não edite o original. Rode `testes_e2e/percepcao_inimigos.mjs` e `testes_e2e/inimigos.py`.
Próximos passos, um por vez e com autorização: lobos; linha de visão atrás de construções; aviso entre inimigos próximos."
