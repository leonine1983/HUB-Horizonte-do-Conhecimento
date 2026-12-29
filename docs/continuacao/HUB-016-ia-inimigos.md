# HUB-016 — Inteligência dos inimigos

## A. Contexto
Pedido do responsável em 2026-12-28: evoluir a inteligência dos inimigos usando as skills do Projeto.
Consultadas: `game-ai` e `ai-behavior-trees-utility-ai` (gamedev-skills/awesome-gamedev-agent-skills).

## B. Feito (só na versão modular, pela lista `AJUSTES` do gerador)
- Defeito corrigido: o alvo da perseguição sobrescrevia o destino da patrulha, e os malignos ficavam parados.
- `hubPercepcaoMaligno`: atraso de reação (0,35 s), só desiste além de 1,3x o alcance, busca de 4 s no último lugar visto (rótulo ❓).

PR #43, integrado em `3514f76`.

### Lobos (segunda parte, mesma data, só modular)
- Defeito corrigido: lobos entre 40 e 80 de distância andavam a cerca de 0,2 por segundo em vez de 1,4 (só o tempo de um quadro era contado a cada 0,4 s).
- Já de volta ao território, o lobo que retorna torna a notar quem chega perto (alcance 0,75x, para não ficar indo e voltando).
- Quem rosna avisa os companheiros de matilha a até 14. A vaga de um só atacante por matilha continua.

## C. Não verificado
Sensação de dificuldade para 10 a 15 anos, desempenho em aparelho real, invasões e noite longa.
Com a patrulha funcionando, encontros podem ficar mais frequentes.

## D. Fora desta etapa
Plantas e errantes; linha de visão (ver através de paredes); o mesmo defeito continua em `/jogo/` (original).

## E. Prompt para continuar
"Leia este arquivo e `tools/gerar_jogo_modular.py` (`AJUSTES`). Não edite o original. Rode `testes_e2e/percepcao_inimigos.mjs`, `testes_e2e/inimigos.py` e `testes_e2e/lobos.py`.
Próximos passos, um por vez e com autorização: linha de visão atrás de construções; aviso entre malignos próximos."

## F. Serpente do Vale e pedra de gelo (2026-12-29, só modular)
Pedido do responsável após jogar: a cobra ficava parada e a bola de gelo não transformava o inimigo em pedra de gelo.
- A serpente persegue o avatar que chega a menos de 19, até 40 do ninho, e volta quando ele escapa.
- A bola de gelo envolve o alvo em um bloco de gelo por 3 s (chefes: 1,5 s), inclusive a serpente.
- Malignos, lobos e a serpente param de agir. Outros seres ficam presos no lugar, mas ainda podem atacar quem encostar.
- Não verificado: aparência em aparelho real (o teste não desenha a tela) e equilíbrio de dificuldade.
- Teste: `testes_e2e/cobra_gelo.py`.
