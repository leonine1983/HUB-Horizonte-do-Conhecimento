# HUB DO PROJETO — Horizonte do Conhecimento (v1, 2026-12-12)

## Estado
- Base: `main` em `de615a4`; trabalho na branch `feat/login-obrigatorio-saves` (ainda não publicada).
- Etapa atual: login obrigatório e saves por conta — **parcial** (falta navegador real e produção).
- Conclusão geral estimada do projeto: não medida.
- Stack: Django 5.2, django-allauth (Google/Facebook), SQLite, WhiteNoise, Gunicorn, Three.js r185.
- Histórico e arquitetura anteriores: `docs/CHECKPOINT.md` (continua válido, exceto "sem models/login").

# CHECKPOINT — login e saves

## Implementado
- `/jogo/` e `/jogo-modular/` exigem sessão.
- `apps/hub/models.py::SaveJogo` (usuario, chave, valor, versao, origem) + migração `0001`.
- `POST /jogo/save/` (`apps/hub/saves.py`): CSRF, confere o dono, limites, recusa sobrescrever versão mais nova de outro aparelho.
- `static/conta/saves.js`: `localStorage` virtual por usuário, fila offline, vínculo do save antigo com confirmação.
- `apps/hub/views.py::_entregar` injeta o bloco da conta após `<head>`.
- `Procfile`/`Dockerfile` rodam `migrate`.

## Decisões
- Arquivo original continua imutável em disco; a resposta de `/jogo/` deixou de ser byte a byte (só o bloco da conta é acrescentado).
- Todo o `localStorage` do jogo é da conta (inclui log e preferências). O cache de áudio (IndexedDB) é recriável e não sincroniza.
- Botão "Sair" no jogo: envia o pendente, confirma e encerra a sessão.
- Conflito: vence o servidor; a cópia local fica em `hz:<id>:conflito:<chave>`.

## Pendências
- Alta: confirmar credenciais OAuth em produção (sem elas ninguém entra); banco em disco persistente (`DJANGO_DB_PATH`) e backup; testar em navegador/Quest.
- Alta: LGPD/menores (política de privacidade, consentimento; Google/Facebook têm idade mínima).
- Média: adaptar `testes_e2e/` e scripts de `tools/` que abrem o jogo sem login.

## Limitações conhecidas
- `/static/jogo/` e o repositório são públicos: o login protege o acesso pelo site, não o código.

## Próxima etapa
Aplicar o patch, rodar testes, abrir PR e validar login + save em dois navegadores com duas contas.

## Prompt de retomada
> Continue o repo `leonine1983/HUB-Horizonte-do-Conhecimento`. Leia `docs/HUB.md` e `docs/CHECKPOINT.md`. Aplique o patch de login/saves se a branch ainda não existir, rode `python manage.py test`, abra PR (não faça merge sem autorização) e valide no navegador com duas contas. Não altere `jogo_original/`.

## Atualização 2026-12-13 — LEGAL-01
Estado atual em `docs/CHECKPOINT.md`, seção LEGAL-01 (login por conta já está na `main`). Status: parcial até PR, CI e revisão dos textos.
**Prompt de retomada:** Continue o HUB — Horizonte do Conhecimento (Django 5.2, Three.js r185; repo leonine1983/HUB-Horizonte-do-Conhecimento). Leia docs/CHECKPOINT.md (seção LEGAL-01 no fim) e docs/HUB.md. Base: main ea859de; branch feat/privacidade-e-regras (se não estiver no remoto, aplicar legal-01.patch com git am). Confira git status e rode manage.py check e manage.py test antes de mudar algo. Não altere jogo_original/. Commit, push e merge só com autorização do criador. Próximo: publicar a branch, abrir PR e conferir o CI; o criador revisa os textos; depois, pedir novo aceite às contas antigas quando TERMOS_VERSAO mudar.

## Atualização — LEGAL-02
Ver `docs/CHECKPOINT.md`, seção LEGAL-02.
**Prompt de retomada:** Continue o HUB (repo leonine1983/HUB-Horizonte-do-Conhecimento). PR #7 (privacidade e regras, commit d0eff0a) com CI verde, aguardando merge do criador. LEGAL-02 (novo aceite, DJANGO_EXIGIR_ACEITE, desligado por padrão) está no legal-02.patch, sobre a branch feat/privacidade-e-regras: aplicar com git am na branch feat/novo-aceite, rodar manage.py test, push e PR; mesclar depois do #7. Não alterar jogo_original/; sem merge sem autorização.

**LEGAL-02b (2026-12-14):** branch enviada (56f5dd5). Fluxo login, aceite e perfil verificado no Chromium a 390 px; corrigida a mensagem de erro da tela de aceite (`legal-03.patch`). `test_pwa_instalar` 6 OK. PR #7 e PR da `feat/novo-aceite` pendentes.

## BACKUP-01 (2026-12-14)
PR #7/#8: conteúdo LEGAL na `main` (52cf03c), CI do #8 OK. Nesta branch `feat/backup`: mensagem do aceite (LEGAL-02b), `tools/backup.py`, timer systemd, `docs/BACKUP.md`, política cita backups e `TERMOS_VERSAO=2026-12-14-provisoria`. Falta: instalar no servidor, cópia externa, alerta, ensaio de restauração; confirmar se a hospedagem atual permite gpg e agendamento; revisar textos antes de ligar `DJANGO_EXIGIR_ACEITE`.
**Retomada:** aplicar `backup-01.patch` sobre a `main`, testar, PR; não alterar `jogo_original/`; sem merge sem autorização.
