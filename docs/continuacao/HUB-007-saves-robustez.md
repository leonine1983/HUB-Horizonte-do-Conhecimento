# HUB-007 — Robustez do salvamento

## A. Identificação
- **ID:** HUB-007 · **Frente:** Persistência e salvamento
- **Objetivo:** Falha de envio nunca fica invisível para o jogador.
- **Status:** EM TESTES · **Prioridade:** Alta · **Dependências:** HUB-014 (CI)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `162c396` (merge do PR #16 na `main`); última alteração da etapa: `a50abc3`

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
`_entregar` injeta `saves.js`, que troca o `localStorage` por uma versão por conta com fila offline e envia para `POST /jogo/save/`.

## C. Histórico
- **Implementado:** Parte 1: em 400 e 413 o envio para e o jogador é avisado. Parte 2: criação simultânea da mesma chave aplica a regra de versão em vez de responder 500.
- **Modificado:** Parte 1: `static/conta/saves.js`, `testes_e2e/saves_recusa.py` (`164a3e7`). Parte 2: `apps/hub/saves.py`, `apps/hub/tests/test_saves_disputa.py` (`a50abc3`).
- **Decisões:** Em conflito vence o servidor. 400/413 não são repetidos; outros erros (ex.: 500) continuam em nova tentativa. O save não serve para ranking ou prêmio.
- **Problemas:** Aviso fixo no topo cobre o botão Sair até recarregar. Por leitura, sem reprodução: no SQLite, duas gravações concorrentes podem dar `database is locked` (500; o cliente tenta de novo).
- **Testes:** Parte 2: os 2 testes novos falharam com `IntegrityError` antes da correção; depois, CI com 229 testes OK (2 pulados). A disputa é simulada no SQLite; não houve concorrência real nem PostgreSQL.
- **Pendências:** Integrar o PR #18; testar em servidor real e celular.

## D. Estado atual
Parte 1 integrada (PR #16). Parte 2 no [PR #18](https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento/pull/18), **aguardando merge**.

**Arquivos:** `static/conta/saves.js` (escrito à mão), `apps/hub/saves.py`, `apps/hub/tests/test_conta.py`, `testes_e2e/saves_recusa.py`

## E. Próxima tarefa
1. Com autorização, integrar o PR #18. 2. No servidor, num celular, forçar um save recusado e conferir o aviso e o botão Sair.

## F. Critérios de aceite
- PR #16 integrado (cumprido).
- Disputa de criação não responde 500 (cumprido no PR #18; falta o merge).
- Saves normais inalterados (suíte verde).

## G. Testes
- `python testes_e2e/saves_recusa.py` → tudo OK.
- `python manage.py test apps.hub` → OK.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-007 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-007-saves-robustez.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
