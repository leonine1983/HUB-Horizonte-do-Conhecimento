# HUB-010 — Política de evolução do gameplay, mundo e NPCs

## A. Identificação
- **ID:** HUB-010 · **Frente:** Personagens, mundo, mecânicas e IA
- **Objetivo:** Definir como o jogo pode evoluir sem violar a imutabilidade do original.
- **Status:** REQUER DECISÃO · **Prioridade:** Média · **Dependências:** Decisão do responsável (P-GAME)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `24b6c78` (merge do PR #18 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Personagens, mundo, missões, combate e criaturas estão dentro do arquivo original. O repositório não registra nenhuma mudança de gameplay.

## C. Histórico
- **Implementado:** Somente leitura dos sistemas (ver `docs/ARQUITETURA_MULTIPLAYER.md` §2).
- **Modificado:** Nada.
- **Decisões:** Para o multiplayer, a integração é por bloco injetado (D3). Para gameplay não há decisão.
- **Problemas:** Sem essa decisão, nenhuma melhoria de jogo pode começar.
- **Testes:** Ver HUB-009 (abertura do jogo).
- **Pendências:** Escolher o caminho e a primeira melhoria.

## D. Estado atual
Sem escopo autorizado.

**Arquivos:** `jogo_original/` (somente leitura), `apps/hub/views.py::_entregar`, `tools/gerar_jogo_modular.py`

## E. Próxima tarefa
O responsável escolhe: (A) módulos novos injetados por `_entregar`; (B) alterações aplicadas pelo gerador, só na versão modular; (C) nova versão do original com novo hash. Depois indica uma melhoria pequena para piloto.

## F. Critérios de aceite
- Opção registrada aqui e no controle.
- Piloto com critérios e plano de reversão aprovados.

## G. Testes
- Hash do original conferido; testes de entrega e do jogo.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-010 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-010-gameplay-politica.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
