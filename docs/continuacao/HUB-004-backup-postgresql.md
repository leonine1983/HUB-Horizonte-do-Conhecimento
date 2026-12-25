# HUB-004 — Backup com PostgreSQL

## A. Identificação
- **ID:** HUB-004 · **Frente:** Persistência e salvamento
- **Objetivo:** O backup cobre o banco realmente em uso.
- **Status:** EM TESTES · **Prioridade:** Alta · **Dependências:** Necessária antes de usar `DATABASE_URL` em produção
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `24b6c78` (merge do PR #18 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Desde a Etapa 1 do multiplayer, `DATABASE_URL` troca o SQLite por PostgreSQL. O backup é anterior a isso.

## C. Histórico
- **Implementado:** Com `DATABASE_URL`, o backup leva um `pg_dump` (`db.dump`) e as mídias; sem ela, o SQLite como antes. Ensaio de restauração no CI e restauração documentada.
- **Modificado:** `tools/backup.py`, `apps/hub/tests/test_backup.py`, `docs/BACKUP.md`, `.github/workflows/ci.yml`, branch `feat/backup-postgresql`.
- **Decisões:** Senha do banco só pelo ambiente. `pg_dump`/`pg_restore` na mesma versão principal do servidor.
- **Problemas:** Um `pg_dump` mais novo que o servidor gera o backup sem erro, mas a restauração falha (visto no CI: cliente 18, servidor 16). O `postgres` do `docker-compose.yml` não publica porta, então um backup fora do compose não o alcança.
- **Testes:** CI: 232 testes OK (3 pulados); no passo dedicado, o ensaio de usuários, saves e mídias restaurados passou com cliente e servidor 16.
- **Pendências:** Integrar o PR #19; ensaio no servidor real; cópia externa; alerta de falha; arranjo com compose.

## D. Estado atual
No [PR #19](https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento/pull/19), **aguardando merge**. Não usado em produção.

**Arquivos:** `tools/backup.py`, `apps/hub/tests/test_backup.py`, `docs/BACKUP.md`

## E. Próxima tarefa
1. Com autorização, integrar o PR #19. 2. No servidor, rodar o backup e restaurar num banco vazio, conferindo a versão do `pg_dump`. 3. Definir cópia externa e alerta de falha (decisão do responsável).

## F. Critérios de aceite
- Com `DATABASE_URL`, o pacote contém o dump e as mídias (cumprido no PR #19).
- Sem `DATABASE_URL`, comportamento preservado (suíte verde).
- Restauração num banco vazio reproduz usuários e saves (cumprido no CI).

## G. Testes
- `python manage.py test apps.hub.tests.test_backup` em SQLite e PostgreSQL → OK.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-004 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-004-backup-postgresql.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
