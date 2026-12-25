# HUB-007 — Robustez do salvamento

## A. Identificação
- **ID:** HUB-007 · **Frente:** Persistência e salvamento
- **Objetivo:** Falha de envio nunca fica invisível para o jogador.
- **Status:** EM TESTES · **Prioridade:** Alta · **Dependências:** HUB-014 (CI)
- **Atualizado em:** 2026-12-25
- **Commit de origem:** `162c396` (merge do PR #16 na `main`); última alteração da etapa: `164a3e7`

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
`_entregar` injeta `saves.js`, que troca o `localStorage` por uma versão por conta com fila offline e envia para `POST /jogo/save/`.

## C. Histórico
- **Implementado:** Parte 1: em 400 e 413 o envio para e o jogador é avisado (`role="alert"`); a fila local é mantida.
- **Modificado:** `static/conta/saves.js` e `testes_e2e/saves_recusa.py`, branch `fix/saves-aviso-recusa` (`164a3e7`).
- **Decisões:** Em conflito vence o servidor. 400/413 não são repetidos; outros erros (ex.: 500) continuam em nova tentativa. O save não serve para ranking ou prêmio.
- **Problemas:** Por leitura, sem reprodução: duas criações simultâneas da mesma chave podem gerar `IntegrityError` (500). O aviso fixo no topo cobre o botão Sair até a página ser recarregada.
- **Testes:** `saves_recusa.py`: falha antes, passa depois (413, 400, 200, 500). CI do PR #16: 226 testes OK (2 pulados); `pip-audit` reprovado (HUB-014); verde em 2026-12-25 após a exceção. O script de navegador não roda no CI.
- **Pendências:** Testar em servidor real e celular; concorrência (parte 2).

## D. Estado atual
Parte 1 no [PR #16](https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento/pull/16), **integrado** em 2026-12-25. Parte 2 não iniciada.

**Arquivos:** `static/conta/saves.js` (escrito à mão), `apps/hub/saves.py`, `apps/hub/tests/test_conta.py`, `testes_e2e/saves_recusa.py`

## E. Próxima tarefa
Parte 2, em PR próprio: em `apps/hub/saves.py`, tratar a criação simultânea da mesma chave (capturar `IntegrityError`, reler com `select_for_update` e aplicar a regra de versão), com teste que reproduza a disputa antes da correção.

## F. Critérios de aceite
- PR #16 integrado (cumprido em 2026-12-25).
- Disputa de criação não responde 500.
- Saves normais inalterados.

## G. Testes
- `python testes_e2e/saves_recusa.py` → tudo OK.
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
