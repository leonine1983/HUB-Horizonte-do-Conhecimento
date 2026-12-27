# HUB-011 — Acessibilidade e UX

## A. Identificação
- **ID:** HUB-011 · **Frente:** Interface, UX e acessibilidade
- **Objetivo:** Avançar rumo à WCAG 2.2 AA com testes manuais.
- **Status:** EM ANÁLISE · **Prioridade:** Alta · **Dependências:** Testadores com leitor de tela; HUB-010 para mudanças dentro do jogo
- **Atualizado em:** 2026-12-26
- **Commit de origem:** `8c69ef4` (merge do PR #27 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
O portal teve verificações de teclado, movimento reduzido e contraste (ver `docs/REGISTRO_TESTES.md`).

## C. Histórico
- **Implementado:** Telas de conta e perfil: ajuda e erro ligados aos campos, contraste de bordas e botões, atalho para o conteúdo, nomes da barra de progresso e dos botões de avatar (PR #27).
- **Modificado:** `templates/account/_campo.html`, `apps/site_publico/templatetags/conta.py`, `static/portal/css/conta.css`, `static/perfil/perfil.css`, `apps/perfil/templates/perfil/`, `apps/contas/tests_acessibilidade.py`.
- **Decisões:** Pontuação automática não declara conformidade.
- **Problemas:** O jogo impede zoom (WCAG 1.4.4) por mais de um motivo: a meta `user-scalable=no`, `touch-action: pan-y/none` em menus e telas, e cancelamento de `touchmove` em retrato. Em Chromium com celular emulado, trocar a meta na entrega não bastou, mesmo anulando o `touch-action` por CSS; a causa restante não foi identificada. Leitor de tela nunca testado. Contraste da Hero ainda com 3–5 % dos pixels do título abaixo de 3:1 em desktop (medição de 2026-12-09).
- **Testes:** CI (PR #34): axe-core 4.10.2 (regras A e AA), percurso por Tab e refluxo a 320 px sem falhas em login, cadastro (com e sem erros), redefinição de senha, perfil, aceite e saída, em desktop e celular. Portal público (início, sobre, privacidade, regras, instalar, quest) incluído no PR #35; corrigido o título que causava rolagem lateral a 320 px em `/instalar/` e `/quest/`. Aparência não conferida por uma pessoa; sem leitor de tela.
- **Pendências:** Conferência visual, NVDA/TalkBack, uso dos controles por teclado (Enter, setas, Esc), menu móvel aberto; zoom no jogo.

## D. Estado atual
Conta, perfil e portal verificados por ferramenta no CI; falta o teste por pessoas.

**Arquivos:** `templates/`, `static/portal/`, `static/conta/`, `docs/ACESSIBILIDADE-P1.md`

## E. Próxima tarefa
1. Testar login, cadastro e perfil com NVDA ou TalkBack. 2. Testar o menu móvel aberto por teclado e leitor de tela. 3. Zoom no jogo: depende de HUB-010.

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
