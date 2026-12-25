# HUB-002 — Implantação e verificação em produção

## A. Identificação
- **ID:** HUB-002 · **Frente:** Testes, documentação e produção
- **Objetivo:** Saber e comprovar o que está rodando no ambiente publicado.
- **Status:** BLOQUEADA · **Prioridade:** Crítica · **Dependências:** Acesso ao servidor ou painel da hospedagem (responsável)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `0f8cf10` (merge do PR #13 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Há duas hipóteses de implantação no repositório (VPS com systemd/nginx e Docker). Um host de hospedagem (`DOMINIO_HOSPEDAGEM` em `config/settings.py`) respondia em 2026-12-10, segundo o checkpoint antigo.

## C. Histórico
- **Implementado:** Arquivos de deploy, CI com `check --deploy`, `collectstatic` e `pip-audit`.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** HSTS começa em 3600 s; CSP começa em `report-only`.
- **Problemas:** `DJANGO_DEBUG` vale `1` se não for definido (o `Dockerfile` define `0`). Proteção da `main` registrada como não ativada. `docs/DEPLOY.md` ainda diz que o projeto não usa banco.
- **Testes:** CI do PR #13: `qualidade` = success. O site publicado **não** foi acessado nesta auditoria.
- **Pendências:** DEBUG/HTTPS/cabeçalhos no servidor; disco persistente (`DJANGO_DB_PATH`, `DJANGO_MEDIA_ROOT`); `migrate`; credenciais OAuth; SMTP; backup agendado; proteção da `main`; CSP em `enforce`.

## D. Estado atual
Sem evidência de como o ambiente publicado está configurado.

**Arquivos:** `deploy/`, `docs/DEPLOY.md`, `Dockerfile`, `Procfile`, `.github/workflows/ci.yml`

## E. Próxima tarefa
O responsável informa: qual hospedagem, qual processo web roda, se há disco persistente e acesso a variáveis de ambiente. Com isso, preencher uma tabela item a item em `docs/DEPLOY.md` (verificado / não verificado) e corrigir a frase sobre banco.

## F. Critérios de aceite
- `DJANGO_DEBUG=0` e HTTPS comprovados por cabeçalhos.
- Conta e save sobrevivem a um novo deploy.
- Backup executado e restaurado numa pasta vazia.
- Regra de proteção da `main` exigindo `qualidade`.

## G. Testes
- `curl -sI https://<domínio>/` → HSTS e sem página de erro de debug.
- Criar conta, salvar, reimplantar, entrar de novo → save presente.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-002 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-002-producao.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
