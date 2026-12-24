# HUB-004 — Backup com PostgreSQL

## A. Identificação
- **ID:** HUB-004 · **Frente:** Persistência e salvamento
- **Objetivo:** O backup cobre o banco realmente em uso.
- **Status:** NÃO INICIADA · **Prioridade:** Alta · **Dependências:** Necessária antes de usar `DATABASE_URL` em produção
- **Atualizado em:** 2026-12-24
- **Commit de origem:** `0f8cf10` (merge do PR #13 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Desde a Etapa 1 do multiplayer, `DATABASE_URL` troca o SQLite por PostgreSQL. O backup é anterior a isso.

## C. Histórico
- **Implementado:** Backup AES-256 (gpg) de SQLite e mídias, retenção 30/12, restauração em pasta vazia.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** Só biblioteca padrão e ferramentas do sistema.
- **Problemas:** `tools/backup.py` usa apenas `sqlite3`: com PostgreSQL, as contas e saves ficariam fora do backup.
- **Testes:** `test_backup` (4 testes) no CI, só SQLite.
- **Pendências:** Suporte a `pg_dump`; cópia externa; alerta de falha; ensaio de restauração.

## D. Estado atual
Função `criar()` recebe um caminho de arquivo SQLite; não lê `DATABASE_URL`.

**Arquivos:** `tools/backup.py`, `apps/hub/tests/test_backup.py`, `docs/BACKUP.md`

## E. Próxima tarefa
Em `tools/backup.py`, quando `DATABASE_URL` começar com `postgres`, gerar o dump com `pg_dump -Fc` (senha por `PGPASSWORD`, nunca na linha de comando) no lugar da cópia SQLite; falhar com mensagem clara se `pg_dump` não existir. Acrescentar teste no CI com o serviço PostgreSQL já existente e documentar a restauração.

## F. Critérios de aceite
- Com `DATABASE_URL`, o pacote contém o dump e as mídias.
- Sem `DATABASE_URL`, comportamento atual preservado.
- Restauração do dump num banco vazio reproduz usuários e saves.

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
