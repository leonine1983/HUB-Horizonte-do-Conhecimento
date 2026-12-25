# HUB-011 — Acessibilidade e UX

## A. Identificação
- **ID:** HUB-011 · **Frente:** Interface, UX e acessibilidade
- **Objetivo:** Avançar rumo à WCAG 2.2 AA com testes manuais.
- **Status:** EM ANÁLISE · **Prioridade:** Alta · **Dependências:** Testadores com leitor de tela; HUB-010 para mudanças dentro do jogo
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `74fdf8c` (merge do PR #21 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
O portal teve verificações de teclado, movimento reduzido e contraste (ver `docs/REGISTRO_TESTES.md`).

## C. Histórico
- **Implementado:** Foco visível, menu por teclado, redução de movimento, contraste da Hero mitigado.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** Pontuação automática não declara conformidade.
- **Problemas:** O viewport do jogo usa `user-scalable=no, maximum-scale=1.0` (linha 42 do original), o que impede zoom (WCAG 1.4.4). Leitor de tela nunca testado. Contraste da Hero ainda com 3–5 % dos pixels do título abaixo de 3:1 em desktop (medição de 2026-12-09).
- **Testes:** Nenhum novo nesta auditoria.
- **Pendências:** NVDA/TalkBack; zoom no jogo; teclado nas telas do jogo; telas de conta e perfil.

## D. Estado atual
Portal parcialmente auditado; jogo não auditado.

**Arquivos:** `templates/`, `static/portal/`, `static/conta/`, `docs/ACESSIBILIDADE-P1.md`

## E. Próxima tarefa
Auditar com axe-core e teclado as telas `/accounts/login/`, `/accounts/signup/`, `/accounts/aceite/` e `/perfil/`, registrando cada achado em `docs/ACESSIBILIDADE-P1.md`. O zoom do jogo depende de HUB-010.

## F. Critérios de aceite
- Relatório por tela com achados classificados.
- Sem violações graves nas telas de conta.

## G. Testes
- axe-core + navegação só por teclado; teste manual com NVDA ou TalkBack.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-011 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-011-acessibilidade-ux.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
