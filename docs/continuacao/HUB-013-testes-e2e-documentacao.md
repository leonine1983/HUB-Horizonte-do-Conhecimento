# HUB-013 — Testes de navegador compatíveis com login

## A. Identificação
- **ID:** HUB-013 · **Frente:** Testes, documentação e produção
- **Objetivo:** Os e2e do jogo voltam a ser executáveis.
- **Status:** NÃO INICIADA · **Prioridade:** Média · **Dependências:** —
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `6b5e4e0` (merge do PR #23 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Desde 2026-12-12 o jogo exige login; os scripts são anteriores.

## C. Histórico
- **Implementado:** Scripts de paridade e de estado do jogo.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** —
- **Problemas:** Nenhum script em `testes_e2e/` ou `tools/*.py` autentica; o comando de paridade do README cai na tela de login.
- **Testes:** Não executados.
- **Pendências:** Login de teste, reexecução, README.

## D. Estado atual
Pendência já registrada em `docs/HUB.md`.

**Arquivos:** `testes_e2e/`, `tools/`, `README.md`

## E. Próxima tarefa
Fazer `testes_e2e/paridade_jogo.mjs` aceitar o cookie de sessão por variável de ambiente `HUB_SESSIONID`, documentando no README como criar o usuário de teste local. Depois repetir nos demais, um grupo por PR.

## F. Critérios de aceite
- Paridade roda contra `runserver` com login e passa.
- README com o passo a passo.

## G. Testes
- `node paridade_jogo.mjs …` → sem diferenças além de `HUB_MODULOS`.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-013 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-013-testes-e2e-documentacao.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
