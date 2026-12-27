# HUB-009 — Modularização do jogo (migração M5)

## A. Identificação
- **ID:** HUB-009 · **Frente:** Estrutura do jogo 3D
- **Objetivo:** Reduzir o módulo principal sem perder paridade.
- **Status:** REQUER DECISÃO · **Prioridade:** Média · **Dependências:** Autorização para o corte 16; HUB-013 para testes de estado
- **Atualizado em:** 2026-12-26
- **Commit de origem:** `8c69ef4` (merge do PR #27 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
`/jogo/` serve o original; `/jogo-modular/` a versão gerada. Desde 2026-12-26 (autorizado pelo responsável) os botões do site abrem a modular (PR #37).

## C. Histórico
- **Implementado:** Cortes 1–15 e 5 passadas de lotes; principal de ~11,5 MB para ~8,7 MB (números do checkpoint antigo).
- **Modificado:** Nada nesta auditoria.
- **Decisões:** Passadas 6–11 ausentes: não refazer sem autorização.
- **Problemas:** Arquivos das passadas 6–11 continuam ausentes (`tools/verificar_arquivos_ausentes.sh`). Numeração das 14 etapas diverge entre documentos.
- **Testes:** Em 2026-12-24, Chromium com GPU por software e rede externa bloqueada: original e modular abriram com 7 canvas, 82 scripts, 835 ids e sem erros de página; 404 só nas 3 vozes opcionais. Não testa jogabilidade.
- **Pendências:** Corte 16 em diante; decisão sobre numeração e arquivos ausentes.

## D. Estado atual
Parada após o corte 15 e as 5 primeiras passadas.

**Arquivos:** `tools/gerar_jogo_modular.py`, `apps/hub/tests/test_modular.py`; gerados: `static/jogo/`, `apps/hub/jogo_modular/`

## E. Próxima tarefa
O responsável decide: retomar a modularização ou encerrá-la no ponto atual. Se retomar, começar pelos `let` reatribuídos com setters (`docs/GRAFO-CHAMADAS.md`), um corte por PR.

## F. Critérios de aceite
- Decisão registrada.
- Se houver corte: paridade original × modular e `test_modular` verdes.

## G. Testes
- `python manage.py test apps.hub.tests.test_modular`.
- `testes_e2e/paridade_jogo.mjs` (precisa de HUB-013 por causa do login).
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-009 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-009-jogo-modularizacao.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
