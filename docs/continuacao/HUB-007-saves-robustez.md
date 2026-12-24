# HUB-007 — Robustez do salvamento

## A. Identificação
- **ID:** HUB-007 · **Frente:** Persistência e salvamento
- **Objetivo:** Falha de envio nunca fica invisível para o jogador.
- **Status:** NÃO INICIADA · **Prioridade:** Alta · **Dependências:** —
- **Atualizado em:** 2026-12-24
- **Commit de origem:** `0f8cf10` (merge do PR #13 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
`_entregar` injeta `saves.js`, que troca o `localStorage` por uma versão por conta com fila offline e envia para `POST /jogo/save/`.

## C. Histórico
- **Implementado:** Versão por aparelho, conflito preserva cópia local, cota de 6 MB/200 chaves.
- **Modificado:** Nada nesta auditoria.
- **Decisões:** Em conflito vence o servidor. O save é do navegador: não serve para ranking ou prêmio.
- **Problemas:** Em 413 (cota ou proxy) e 400, `enviar()` repete a cada 15 s sem avisar (só 401/403/409 avisam). Por leitura, sem reprodução: duas criações simultâneas da mesma chave podem gerar `IntegrityError` (500).
- **Testes:** `test_conta` (4 testes) no CI; não há teste automatizado do `saves.js`.
- **Pendências:** Aviso ao jogador, teste de navegador, concorrência.

## D. Estado atual
O `.catch` de `enviar()` reagenda para qualquer erro.

**Arquivos:** `static/conta/saves.js` (escrito à mão), `apps/hub/saves.py`, `apps/hub/tests/test_conta.py`

## E. Próxima tarefa
Em `static/conta/saves.js`, para respostas 400 e 413: parar o envio e chamar `aviso()` dizendo que o progresso está só neste aparelho (mantendo a fila `hz:<id>:p:*`). Cobrir com um teste Playwright que responde 413 e confere o aviso. Tratar a concorrência em PR separado.

## F. Critérios de aceite
- Com 413 simulado, o aviso aparece e não há nova tentativa em laço.
- Fila local preservada.
- Saves normais inalterados.

## G. Testes
- Teste Playwright novo em `testes_e2e/`.
- `python manage.py test apps.hub` → OK.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-007 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-007-saves-robustez.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
