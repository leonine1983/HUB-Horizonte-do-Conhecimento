# HUB-003 — Privacidade de menores e LGPD

## A. Identificação
- **ID:** HUB-003 · **Frente:** Segurança e LGPD
- **Objetivo:** Textos revisados e controles adequados ao público de 10 a 15 anos.
- **Status:** REQUER DECISÃO · **Prioridade:** Crítica · **Dependências:** Revisão do responsável e jurídica
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `d72ff9e` (merge do PR #19 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Há aceite versionado (`AceiteTermos`), exclusão da própria conta (`/perfil/excluir/`), perfil privado por padrão e páginas legais marcadas como provisórias (`TERMOS_VERSAO`).

## C. Histórico
- **Implementado:** Políticas publicadas, novo aceite (`DJANGO_EXIGIR_ACEITE`, desligado), exclusão de conta, foto recodificada sem EXIF, data de nascimento não pedida.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** Consentimento do responsável é hoje só declaratório (caixa de aceite).
- **Problemas:** Perfil público (opcional) mostra apelido e biografia livre a qualquer pessoa com o link, sem moderação nem denúncia. Textos provisórios. Exigência de aceite desligada.
- **Testes:** `apps/contas`, `apps/perfil` e `test_legal` rodam no CI.
- **Pendências:** Base legal e consentimento (art. 14 da LGPD); canal de contato; prazos de retenção de backups e logs; destino da biografia pública.

## D. Estado atual
Implementação técnica presente; decisões legais e de produto em aberto.

**Arquivos:** `apps/contas/`, `apps/perfil/`, `apps/site_publico/templates/site_publico/{privacidade,regras}.html`, `config/settings.py`

## E. Próxima tarefa
O responsável responde: (a) a biografia pública continua, é restrita ou sai; (b) como o consentimento do responsável será obtido; (c) quem revisa os textos. Depois, implementar em PR próprio e trocar `TERMOS_VERSAO`.

## F. Critérios de aceite
- Decisões (a)–(c) registradas neste arquivo.
- Textos aprovados e versionados.
- `DJANGO_EXIGIR_ACEITE=1` em produção.
- Perfil público conforme a decisão, com teste.

## G. Testes
- `python manage.py test apps.contas apps.perfil apps.site_publico` → OK.
- Conta sem aceite é levada a `/accounts/aceite/`.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-003 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-003-privacidade-menores.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
