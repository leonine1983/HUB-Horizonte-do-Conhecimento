# HUB-013 — Testes de navegador compatíveis com login

## A. Identificação
- **ID:** HUB-013 · **Frente:** Testes, documentação e produção
- **Objetivo:** Os e2e do jogo voltam a ser executáveis.
- **Status:** EM DESENVOLVIMENTO · **Prioridade:** Média · **Dependências:** —
- **Atualizado em:** 2026-12-26
- **Commit de origem:** `8c69ef4` (merge do PR #27 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Desde 2026-12-12 o jogo exige login; os scripts são anteriores.

## C. Histórico
- **Implementado:** Paridade aceita `HUB_SESSIONID`; `telas_conta.py`; job `navegador` no CI.
- **Modificado:** `testes_e2e/{paridade_jogo.mjs,sessao_teste.py,telas_conta.py}`, `.github/workflows/ci.yml`, `README.md`.
- **Decisões:** —
- **Problemas:** Os demais scripts (capturas, estados) ainda não autenticam. `/jogo/` é baixado inteiro (cerca de 15 MB comprimidos) a cada acesso. A falha do `BufferGeometryUtils` é tratada na HUB-010.
- **Testes:** CI: paridade original x modular OK com login; telas de conta e perfil OK em desktop e 360 px.
- **Pendências:** Demais scripts; conferir as capturas do CI.

## D. Estado atual
Login nos testes integrado (PR #29) e no teste de carga (PR #36).

**Arquivos:** `testes_e2e/`, `tools/`, `README.md`

## E. Próxima tarefa
1. Responsável decide sobre o download repetido do jogo: o botão Jogar usa `/jogo/`, que baixa cerca de 15 MB comprimidos a cada acesso (`no-store`). 2. Adaptar os demais scripts.

## F. Critérios de aceite
- Paridade roda com login e passa (cumprido no CI).
- README com o passo a passo (cumprido).

## G. Testes
- `node paridade_jogo.mjs …` → sem diferenças além de `HUB_MODULOS`.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-013 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-013-testes-e2e-documentacao.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
