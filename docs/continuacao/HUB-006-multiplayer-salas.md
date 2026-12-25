# HUB-006 — Salas, convites e presença (Etapa 2)

## A. Identificação
- **ID:** HUB-006 · **Frente:** Multiplayer
- **Objetivo:** Salas com código/convite, presença com expiração e lobby em tempo real.
- **Status:** BLOQUEADA · **Prioridade:** Média · **Dependências:** HUB-005 concluída; HUB-003 para qualquer recurso social
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `24b6c78` (merge do PR #18 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Plano em `docs/PROMPT_MESTRE_MULTIPLAYER.md` §6: nenhuma etapa começa sem a anterior concluída. As Etapas 3–9 dessa frente virarão etapas HUB quando a anterior terminar.

## C. Histórico
- **Implementado:** Nada.
- **Modificado:** Nada.
- **Decisões:** Líder administra convites, nunca é host técnico; código de sala não é senha.
- **Problemas:** —
- **Testes:** Nenhum.
- **Pendências:** Toda a etapa.

## D. Estado atual
Não existem modelos de sala no repositório.

**Arquivos:** `apps/multiplayer/` (modelos, consumidor, rotas); branch prevista `feat/multiplayer-lobbies`

## E. Próxima tarefa
Após HUB-005: escrever o contrato (modelos, mensagens, autorização, expiração, rate limit) em `docs/PROTOCOLO_MULTIPLAYER.md` e submetê-lo ao responsável antes de codificar.

## F. Critérios de aceite
- Critérios da Etapa 2 do prompt mestre: tipos de sala, convite com expiração e aceite único, presença, transferência de liderança.
- Isolamento entre salas testado.

## G. Testes
- Testes de consumidor para autorização, isolamento, expiração e reconexão.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-006 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-006-multiplayer-salas.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
