# HUB-005 — Fechar a fundação do multiplayer (Etapa 1)

## A. Identificação
- **ID:** HUB-005 · **Frente:** Multiplayer
- **Objetivo:** Fundação segura para exposição e validada no servidor.
- **Status:** EM TESTES · **Prioridade:** Alta · **Dependências:** HUB-002 (implantação), HUB-004 (antes de migrar o banco)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `24b6c78` (merge do PR #18 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Channels em processo ASGI separado só para `/ws/`; HTTP continua no Gunicorn. Regras em `docs/PROMPT_MESTRE_MULTIPLAYER.md` e `docs/ARQUITETURA_MULTIPLAYER.md`.

## C. Histórico
- **Implementado:** `DiagnosticoConsumer` em `/ws/multiplayer/diagnostico/` com sessão, origem, aceite, limite de 2 KB e protocolo `v:1`; Redis e PostgreSQL opcionais (PR #13).
- **Modificado:** Nada nesta auditoria.
- **Decisões:** D1: `coop 5E`/Arena Bomba 5F são especificação do protocolo v2. D2: hospedagem aceita os serviços (não verificado). D3: cliente entra pelo bloco injetado em `_entregar`.
- **Problemas:** Todos entram no mesmo grupo (`mp_diagnostico`): qualquer conta autenticada vê o nome de usuário de quem conecta. Sem limite de conexões ou de mensagens. A conexão não é reavaliada após logout. Por leitura, sem execução: no `docker-compose.yml`, só `horizonte-ws` recebe `DATABASE_URL`; se o `.env` não a definir, o site usa SQLite e o WebSocket usa PostgreSQL, e a sessão não seria reconhecida.
- **Testes:** 9 testes em `apps/multiplayer` (CI roda com PostgreSQL e Redis). PR #13: `qualidade` = success.
- **Pendências:** Restringir o diagnóstico; implantar; migrar dados; D4 (capacidade) e D5 (menores).

## D. Estado atual
Código na `main`; implantação não comprovada.

**Arquivos:** `apps/multiplayer/`, `config/asgi.py`, `config/settings.py`, `deploy/nginx-horizonte.conf`, `docker-compose.yml`

## E. Próxima tarefa
Antes de expor `/ws/` em produção: restringir `DiagnosticoConsumer.connect` a `usuario.is_staff` (fechar com 4403 para os demais), ajustando os testes. Confirmar essa restrição com o responsável, porque muda o critério "dois jogadores" da Etapa 1.

## F. Critérios de aceite
- Conta comum não recebe presença de outras contas pelo diagnóstico.
- Handshake `wss://` real com duas contas autorizadas.
- Dados preservados se houver migração para PostgreSQL.

## G. Testes
- `python manage.py test apps.multiplayer` com e sem `REDIS_URL`/`DATABASE_URL` → OK.
- Dois navegadores no domínio `…cauans-solutions.icu`.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-005 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-005-multiplayer-fundacao.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
