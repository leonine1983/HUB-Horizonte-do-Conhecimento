# HUB-003 — Privacidade de menores e LGPD

## A. Identificação
- **ID:** HUB-003 · **Frente:** Segurança e LGPD
- **Objetivo:** Textos revisados e controles adequados ao público de 10 a 15 anos.
- **Status:** EM ANÁLISE · **Prioridade:** Crítica · **Dependências:** Revisão jurídica; SMTP para o vínculo com responsável
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `6b5e4e0` (merge do PR #23 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Há aceite versionado (`AceiteTermos`), exclusão da própria conta (`/perfil/excluir/`), perfil privado por padrão e páginas legais marcadas como provisórias (`TERMOS_VERSAO`).

## C. Histórico
- **Implementado:** Regras R1–R8 definidas; R2, R6 e R8 implementadas; R7 só com relatório de contas inativas.
- **Modificado:** `docs/PRIVACIDADE-MENORES.md`, `apps/perfil/` (migração `0003`), `apps/contas/management/`, `config/settings.py`, `privacidade.html`.
- **Decisões:** Em 2026-12-25 o responsável delegou a definição à equipe técnica. Ver R1–R8.
- **Problemas:** Denúncia depende de o visitante ter e-mail no aparelho. Modos em grupo do original conectam aparelhos diretamente. Textos provisórios. Fiscalização de aferição de idade a partir de 2027-03-18.
- **Testes:** `apps/contas`, `apps/perfil` e `test_legal` rodam no CI.
- **Pendências:** R3 (depende de SMTP); R7: aviso, remoção e registros de acesso; avatar no perfil público; revisão jurídica.

## D. Estado atual
R2, R6 e R8 integradas (PRs #22 e #23). Relatório da R7 em PR próprio, aguardando merge.

**Arquivos:** `docs/PRIVACIDADE-MENORES.md`, `apps/perfil/`, `apps/contas/`, `apps/site_publico/templates/site_publico/{privacidade,regras}.html`

## E. Próxima tarefa
1. Com autorização, integrar o PR do relatório. 2. No servidor, rodar `migrate` e testar uma denúncia. 3. R3 quando houver SMTP.

## F. Critérios de aceite
- Regras registradas (cumprido).
- Perfil público sem biografia e foto (cumprido).
- Denúncia e contato publicados (cumprido).
- Vínculo com responsável antes de perfil público e modos em grupo.
- Textos revisados por advogado e `DJANGO_EXIGIR_ACEITE=1`.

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
