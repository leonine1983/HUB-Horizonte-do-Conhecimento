# HUB-014 — Destravar o CI: vulnerabilidade no Pillow

## A. Identificação
- **ID:** HUB-014 · **Frente:** Testes, documentação e produção
- **Objetivo:** O job `qualidade` volta a passar sem perder a porta de segurança.
- **Status:** EM TESTES · **Prioridade:** Crítica · **Dependências:** Merge do PR #17; retirada da exceção depende do Pillow 13.1.0 (prevista para 2027-01-02)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `0f8cf10` (merge do PR #13 na `main`); última alteração da etapa: `85ad7e9`

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
O último passo do CI é `pip-audit -r requirements.txt`. O Pillow processa as fotos de perfil (`apps/perfil/forms.py`).

## C. Histórico
- **Implementado:** Exceção temporária `--ignore-vuln CVE-2026-137940`, autorizada pelo responsável em 2026-12-25.
- **Modificado:** `.github/workflows/ci.yml`, branch `ci/excecao-temporaria-pillow` (`85ad7e9`).
- **Decisões:** Ignorar só essa CVE, com prazo de remoção. Não foi achado uso de `ImageMath` em `apps/`, `tools/` ou `config/`.
- **Problemas:** `pillow 13.0.0` tem a CVE-2026-137940; a correção está na 13.1.0.
- **Testes:** CI do PR #17: `qualidade` success.
- **Pendências:** Integrar o PR #17; reexecutar o CI dos PRs #14, #15 e #16; remover a exceção quando a 13.1.0 sair.

## D. Estado atual
Exceção no [PR #17](https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento/pull/17), **sem merge**.

**Arquivos:** `requirements.txt`, `.github/workflows/ci.yml`

## E. Próxima tarefa
1. Com autorização, integrar o PR #17 primeiro e reexecutar o CI dos demais. 2. A partir de 2027-01-02, confirmar a 13.1.0 no PyPI e, em PR próprio, usar `pillow>=13.1,<14` e remover o `--ignore-vuln` e o comentário.

## F. Critérios de aceite
- PR #17 integrado e CI dos PRs #14–#16 verde.
- Exceção removida com o Pillow 13.1.0.
- `pip-audit` passa sem exceções.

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
