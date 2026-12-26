# HUB-008 — Pendências de portal e perfil

## A. Identificação
- **ID:** HUB-008 · **Frente:** Portal, contas e perfis
- **Objetivo:** Completar o que foi listado e não entregue.
- **Status:** EM DESENVOLVIMENTO · **Prioridade:** Baixa · **Dependências:** Conteúdo do responsável; HUB-003 para vitrine pública
- **Atualizado em:** 2026-12-26
- **Commit de origem:** `8c69ef4` (merge do PR #27 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Portal (`/`, `/sobre/`) e perfil (`/perfil/`) funcionam e têm testes.

## C. Histórico
- **Implementado:** Ícone declarado em portal, conta e perfil.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** Tema crepúsculo, ícones Lucide, sem emoji.
- **Problemas:** `/favicon.ico` registrado como 404.
- **Testes:** Testes do site público e do perfil no CI.
- **Pendências:** Galeria, vitrine e abas do perfil; modelos 3D de Aurion e dos 10 regentes; confirmar se Musguito é Tobias; contatos, missão e visão.

## D. Estado atual
Favicon no PR #30, aguardando merge.

**Arquivos:** `apps/perfil/`, `apps/site_publico/conteudo.py`, `static/portal/`

## E. Próxima tarefa
Galeria, vitrine e abas do perfil, modelos 3D e textos dependem de conteúdo e decisão do responsável.

## F. Critérios de aceite
- Sem 404 de favicon em `/` e `/sobre/`.
- Cada novo item do perfil com teste.

## G. Testes
- `python manage.py test apps.site_publico apps.perfil` → OK.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-008 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-008-portal-perfil-conteudo.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
