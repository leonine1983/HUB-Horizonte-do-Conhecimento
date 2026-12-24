# HUB-014 — Destravar o CI: vulnerabilidade no Pillow

## A. Identificação
- **ID:** HUB-014 · **Frente:** Testes, documentação e produção
- **Objetivo:** O job `qualidade` volta a passar sem perder a porta de segurança.
- **Status:** REQUER DECISÃO · **Prioridade:** Crítica · **Dependências:** Pillow 13.1.0 (prevista para 2027-01-02) ou decisão do responsável
- **Atualizado em:** 2026-12-24
- **Commit de origem:** `0f8cf10` (merge do PR #13 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
O último passo do CI é `pip-audit -r requirements.txt`. O Pillow processa as fotos de perfil (`apps/perfil/forms.py`).

## C. Histórico
- **Implementado:** Causa identificada nos logs dos PRs #14 e #15.
- **Modificado:** Nada.
- **Decisões:** A auditoria de dependências não foi desligada nem ignorada sem autorização.
- **Problemas:** `pillow 13.0.0` tem a CVE-2026-137940 (falha em `ImageMath`), corrigida na 13.1.0, ainda não publicada em 2026-12-24 (o CI instalou a 13.0.0). Uma busca em `apps/`, `tools/` e `config/` não achou uso de `ImageMath`. Todo PR falha enquanto isso.
- **Testes:** Runs 51680107035 (PR #14) e 51680373193 (PR #15): testes verdes, `pip-audit` reprovado.
- **Pendências:** Atualizar o Pillow ou aceitar uma exceção temporária.

## D. Estado atual
`requirements.txt` fixa `pillow>=13,<14`.

**Arquivos:** `requirements.txt`, `.github/workflows/ci.yml`

## E. Próxima tarefa
Se a 13.1.0 já estiver no PyPI: mudar para `pillow>=13.1,<14` em PR próprio. Se não estiver e houver urgência para integrar: com autorização, acrescentar `--ignore-vuln CVE-2026-137940` ao passo do CI, com comentário e data de remoção. Sem urgência: esperar a 13.1.0.

## F. Critérios de aceite
- `pip-audit` passa no CI.
- Nenhuma exceção permanente no workflow.
- PRs #14 e #15 reexecutados e verdes.

## G. Testes
- CI completo; envio de foto em `/perfil/` coberto por `apps.perfil`.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-014 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-014-ci-pillow.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
