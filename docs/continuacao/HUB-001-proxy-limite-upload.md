# HUB-001 — Proxy aceita saves e foto de perfil

## A. Identificação
- **ID:** HUB-001 · **Frente:** Fundação e produção
- **Objetivo:** O nginx de exemplo aceita todo envio que a aplicação aceita.
- **Status:** EM TESTES · **Prioridade:** Alta · **Dependências:** HUB-014 (CI)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `0f8cf10` (merge do PR #13 na `main`); última alteração da etapa: `a20a54c`

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
O nginx fica na frente do Gunicorn (e do Daphne em `/ws/`). Limites da aplicação: save `MAX_CORPO = 6_000_000` (`apps/hub/saves.py`) e foto até 5 MB (`PerfilForm.clean_nova_foto`).

## C. Histórico
- **Implementado:** `client_max_body_size` de `1m` para `6m`; teste que compara o proxy com os limites do código.
- **Modificado:** Os dois arquivos acima, na branch `fix/nginx-limite-upload` (commit `a20a54c`).
- **Decisões:** Um limite único no bloco `server`, sem duplicar `location` com cabeçalhos de proxy.
- **Problemas:** Com `1m`, fotos comuns de celular e lotes grandes de save recebiam 413.
- **Testes:** CI do PR #14 (2026-12-24): suíte 227 testes OK (2 pulados), incluindo o novo; o job `qualidade` falhou só na auditoria de dependências (HUB-014).
- **Pendências:** CI verde (depende de HUB-014), revisar e integrar o PR; `nginx -t` e verificação no proxy realmente usado.

## D. Estado atual
Correção publicada no [PR #14](https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento/pull/14), **integrado** em 2026-12-25. Enquanto o PR não entrar, a `main` continua com `1m`.

**Arquivos:** `deploy/nginx-horizonte.conf`, `apps/hub/tests/test_deploy.py`

## E. Próxima tarefa
1. Depois de HUB-014, reexecutar o check `qualidade` do PR #14. 2. Com autorização do responsável, fazer o merge. 3. No servidor, rodar `nginx -t`, recarregar e enviar uma foto de 3 MB. Se a hospedagem não usar este arquivo, configurar o limite equivalente no painel dela.

## F. Critérios de aceite
- Check `qualidade` do PR #14 verde.
- PR integrado à `main`.
- Foto de 3 MB enviada com sucesso no ambiente publicado.

## G. Testes
- `python manage.py test apps.hub.tests.test_deploy` → 1 teste OK.
- `nginx -t` no servidor → sintaxe OK.
- Envio de foto de 3 MB em `/perfil/` → "Perfil salvo."
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-001 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-001-proxy-limite-upload.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
