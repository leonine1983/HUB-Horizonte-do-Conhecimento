# HUB-010 — Política de evolução do gameplay, mundo e NPCs

## A. Identificação
- **ID:** HUB-010 · **Frente:** Personagens, mundo, mecânicas e IA
- **Objetivo:** Definir como o jogo pode evoluir sem violar a imutabilidade do original.
- **Status:** EM TESTES · **Prioridade:** Média · **Dependências:** —
- **Atualizado em:** 2026-12-26
- **Commit de origem:** `8c69ef4` (merge do PR #27 na `main`)

## B. Contexto
HUB é um portal Django 5.2 com um jogo Three.js r185, contas, perfis, saves e a fundação do multiplayer.
Personagens, mundo, missões, combate e criaturas estão dentro do arquivo original. O repositório não registra nenhuma mudança de gameplay.

## C. Histórico
- **Implementado:** Primeira correção técnica: a mesclagem de geometria das casas passou a carregar (mapa de importação injetado na entrega).
- **Modificado:** `apps/hub/{importmap.py,views.py}`, `static/conta/three-ponte.js`, `config/seguranca.py`, `apps/hub/tests/test_importmap.py`, `testes_e2e/paridade_jogo.mjs`.
- **Decisões:** Responsável autorizou em 2026-12-26 só a opção A: correções técnicas sem mudar a forma de jogar, aplicadas na entrega (`_entregar`). O original não muda. Mudanças de jogo seguem sem autorização.
- **Problemas:** Causa da falha: o BufferGeometryUtils do CDN importa `three` sem mapa de importação. Achado (medição em `docs/REGISTRO_TESTES.md`): dois materiais com `transmission` (lago e Lumi) fazem a cena ser desenhada duas vezes.
- **Testes:** Chromium local: aviso sumiu, 168 mesclagens no original e no modular (este com CSP estrita), casas com a mesma aparência.
- **Pendências:** Ganho de desempenho não medido de forma confiável; porta e colisão não testadas jogando.

## D. Estado atual
Correção integrada (PR #31). Desenho medido; redução proposta aguarda decisão.

**Arquivos:** `jogo_original/` (somente leitura), `apps/hub/views.py::_entregar`, `tools/gerar_jogo_modular.py`

## E. Próxima tarefa
1. Responsável decide se desliga a transmissão do lago e da Lumi (muda um pouco a aparência; aplicável na entrega). 2. Entrar e sair de uma casa num aparelho real. 3. Depois, avaliar instâncias para as peças repetidas da vila.

## F. Critérios de aceite
- Opção registrada aqui e no controle (cumprido).
- Sem o aviso `[Otimização Vila]` nas duas versões (cumprido localmente; verificado no CI).
- Reversão: desfazer o merge; o original não muda.

## G. Testes
- Hash do original conferido; testes de entrega e do jogo.
- Sempre: `python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test`.

## H. Restrições
- Não alterar `jogo_original/HUB_ECO_E33_leve.html` (SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`).
- Não editar `static/jogo/` nem `apps/hub/jogo_modular/`; não rodar o gerador sem necessidade e autorização.
- Preservar Django, Three.js r185 e os modelos de contas, perfil e saves.
- Branch própria e PR; sem merge sem autorização; sem force push, `reset --hard` ou `clean -fd`.

## I. Prompt para o próximo chat
```text
Continue a etapa HUB-010 do HUB — Horizonte do Conhecimento (repositório leonine1983/HUB-Horizonte-do-Conhecimento).
1. Leia README.md.
2. Leia docs/CONTROLE_DE_ETAPAS.md.
3. Leia docs/CHECKPOINT.md.
4. Leia docs/continuacao/HUB-010-gameplay-politica.md.
5. Consulte os arquivos listados na seção D.
6. Rode git status, git branch e git log -10.
7. Confirme que o estado descrito ainda corresponde ao código; se divergir, vale o código: registre a divergência.
8. Continue exatamente da seção E, respeitando a seção H. Se o status for BLOQUEADA ou REQUER DECISÃO, pergunte antes o que falta.
9. Execute os testes da seção G e informe o que não foi executado.
10. Atualize o controle, o checkpoint e este arquivo, deixando a próxima tarefa definida.
```
