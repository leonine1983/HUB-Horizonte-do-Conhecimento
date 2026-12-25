# HUB-012 — Desempenho em aparelhos reais

## A. Identificação
- **ID:** HUB-012 · **Frente:** Desempenho e compatibilidade
- **Objetivo:** Medir antes de otimizar, em hardware do público.
- **Status:** BLOQUEADA · **Prioridade:** Alta · **Dependências:** Android de entrada e computador com GPU integrada
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `d666f9c` (merge do PR #22 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Original com ~31 MB; portal com retratos 3D.

## C. Histórico
- **Implementado:** Peso de rede medido; nenhuma medição de FPS ou memória.
- **Modificado:** Nada.
- **Decisões:** Sem meta de FPS sem medição.
- **Problemas:** Ambientes de teste usam WebGL por software.
- **Testes:** Nenhum em aparelho.
- **Pendências:** FPS, memória, tempo de carga, bateria.

## D. Estado atual
Sem dados de aparelho real.

**Arquivos:** `testes_e2e/`, `docs/REGISTRO_TESTES.md`

## E. Próxima tarefa
Quem tiver os aparelhos anota, para `/` e `/jogo/`: modelo, navegador, tempo até o menu, FPS (parado e andando) e travamentos; colar a tabela em `docs/REGISTRO_TESTES.md`.

## F. Critérios de aceite
- Medições de pelo menos um Android de entrada e um PC com GPU integrada.
- Metas definidas a partir delas.

## G. Testes
- Roteiro manual acima; opcional: inspeção remota do Chrome.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-012 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-012-desempenho-dispositivos.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
