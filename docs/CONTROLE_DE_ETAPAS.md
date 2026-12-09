# CONTROLE DE ETAPAS — HUB · Horizonte do Conhecimento

Registro cumulativo. Atualizado em **2026-12-08**. Não apagar histórico: se uma etapa for reaberta, registrar motivo, impacto, correção e testes repetidos.
Status permitidos: PENDENTE · EM ANÁLISE · EM EXECUÇÃO · BLOQUEADA · CONCLUÍDA · NÃO APLICÁVEL (acrescentado aqui: PARCIAL, para o que foi feito só em parte).

> O projeto já tinha três trilhas numeradas por conta própria. Este documento **não renumera nada**: ele mapeia as trilhas existentes sobre as 10 macroetapas globais da skill. O mapeamento é um julgamento deste ciclo e pode ser corrigido pelo criador.

## A. As 10 macroetapas globais

| ID | Macroetapa | Status | Base (trilha / evidência) |
|---|---|---|---|
| M01 | Diagnóstico e inventário | **CONCLUÍDA** | Migração E1 (`docs/etapa01/*`: auditoria, inventário, mapa de dependências); Home E1 (`docs/imersivo/ETAPA-01-AUDITORIA.md`); reauditoria de estado em 2026-12-08 |
| M02 | Arquitetura e preparação | **CONCLUÍDA** | Migração E2 (projeto Django), `docs/imersivo/ETAPA-02-ARQUITETURA.md`, preparo de deploy (`Dockerfile`, `deploy/`, `docs/DEPLOY.md`) |
| M03 | Núcleo funcional | **PARCIAL** | Onda 0 e núcleo (E3, E5) concluídos; **modularização E6 em andamento** (cortes 1–15 + 5 passadas de lotes); portal Home/Sobre funcionais |
| M04 | Interações e gameplay | **PENDENTE (sem escopo autorizado)** | Nenhuma mudança de gameplay no repositório; o jogo original é imutável. Depende de P-GAME |
| M05 | Conteúdo, mundos e progressão | **PARCIAL** | Conteúdo do **portal** feito (Home E5–E7: reinos, personagens, chefes, aventuras, progressão). Conteúdo **do jogo**: nenhum trabalho novo |
| M06 | Interface e experiência | **PARCIAL** | Home/Sobre (E3–E8) concluídas; contraste/movimento reduzido auditados **estaticamente**; **foco por teclado e menu 992–1920 px validados em Chromium (2026-12-08)**; leitor de tela real pendente |
| M07 | Desempenho e compatibilidade | **PARCIAL** | Medição de rede do boot (v37); **peso real da Home medido em 2026-12-08** (≈2,2 MB, sem compressão; `/sobre/` ≈39 KB); **sem** medição em GPU/celular reais nem FPS |
| M08 | Integração global e regressão | **PARCIAL** | Paridade original×modular verde em cada corte (Chromium, sessões anteriores); **não reexecutada em 2026-12-08** |
| M09 | Testes e validação | **PARCIAL** | **144 testes Django OK em 2026-12-08**; e2e Playwright em sessões anteriores; dispositivos reais, GPU real e deploy real **não executados** |
| M10 | Consolidação e continuidade | **EM EXECUÇÃO** | Este ciclo: documentos consolidados, histórico organizado. Falta commit/push confirmado (ver `CHECKPOINT.md` §9) |

## B. Trilha 1 — Migração Django e modularização (14 etapas, `MIGRACAO-STATUS.md`)

| Nº | Cód. | Etapa | Status | Observação |
|---|---|---|---|---|
| 1 | M1 | Auditoria completa | CONCLUÍDA | `docs/etapa01/` |
| 2 | M2 | Estrutura Django | CONCLUÍDA | `/jogo/` byte a byte |
| 3 | M3 | Extração de arquivos (Onda 0) | CONCLUÍDA | `static/jogo/` gerado |
| 4 | P1 | Portal: base e Home | CONCLUÍDA | refeita em P1b e 4c; depois substituída pela Home imersiva |
| 5 | M4 | Núcleo e inicialização | CONCLUÍDA | `bootstrap.js`, registro de módulos |
| 6 | M5 | Modularização funcional | **EM EXECUÇÃO (pausada)** | corte 16 em diante; passadas 6–11 ausentes (decisão v36: não refazer) |
| 7 | M6 | Carregamento progressivo | ver nota | v37 diz "Etapa 7 fechada por medição" |
| 8 | P2 | Seções e páginas do portal | ver nota | coberto na prática pela Home imersiva E8 (`/sobre/`) |
| 9 | P3 | SEO técnico | ver nota | coberto na prática por Home E9 (parcial) |
| 10 | M7 | Otimização | PENDENTE | |
| 11 | M8 | Segurança e backend | PARCIAL | CSP enforce e settings validados localmente; sem models de jogador/progresso; deploy real pendente |
| 12 | P4 | Admin e blog | PENDENTE | |
| 13 | M9 | Testes completos | PENDENTE | |
| 14 | M10 | Entrega | PENDENTE | |

**Nota (divergência):** a numeração da tabela original não coincide com a dos checkpoints v36/v37. Itens "ver nota" **não foram reclassificados** por falta de evidência inequívoca; decisão pendente do criador (P-NUM).

## C. Trilha 2 — Home imersiva (10 etapas, `docs/imersivo/CONTROLE-ETAPAS.md`)
Cópia fiel do estado, sem alteração:

| Nº | Etapa | Status |
|---|---|---|
| 1 | Auditoria da página atual | CONCLUÍDA |
| 2 | Arquitetura da nova experiência | CONCLUÍDA |
| 3 | Identidade visual clara e luminosa | CONCLUÍDA |
| 4 | Hero 3D e carrossel | CONCLUÍDA |
| 5 | História, fragmentos e mapa dos reinos | CONCLUÍDA |
| 6 | Personagens, aventuras e mecânicas | CONCLUÍDA |
| 7 | Aprendizagem, BNCC e Reino das Letras | CONCLUÍDA |
| 8 | Página Sobre e contatos | CONCLUÍDA (sem PNGs; sem Chromium na ocasião) |
| 9 | SEO, acessibilidade e otimização | **PARCIAL (avançada em 2026-12-08)** — Chromium obtido via npm; capturas, menu, foco e peso medidos; 1 defeito de menu corrigido. Faltam: leitor de tela real, peso com compressão de produção, contraste do título sobre o 3D, og:image PNG/JPG |
| 10 | Testes, revisão e entrega | PENDENTE |

## D. Etapa atual (ficha)
- **ID:** CONSOLIDAÇÃO-DOC-01 (M10, subetapa documental).
- **Objetivo:** unificar a memória de continuidade segundo a skill, sem alterar código do jogo nem do portal.
- **Prompt de origem:** "A" (opção A do diagnóstico de 2026-12-08).
- **Ganho esperado:** qualquer chat novo retoma sem depender de ~20 checkpoints dispersos. Ganho **não medido** além de organização.
- **Sistemas afetados:** nenhum sistema de runtime. Apenas documentação e posição de arquivos `.md`.
- **Arquivos afetados:** `docs/CHECKPOINT.md`, `docs/CONTROLE_DE_ETAPAS.md`, `docs/REGISTRO_TESTES.md`, `docs/FEEDBACK_EVOLUCAO.md`, `docs/historico/INDEX.md`, `README.md`, topo de `MIGRACAO-STATUS.md`; `git mv` de 18 arquivos `.md` da raiz para `docs/historico/`.
- **Riscos:** referências textuais a caminhos antigos dentro de documentos históricos (mitigado pelo `INDEX.md`). Nenhum teste referencia esses arquivos (verificado por `grep`).
- **Critérios de aceitação:** (1) documentos existem e refletem o código; (2) suíte Django continua verde; (3) nada foi apagado; (4) hash do original intacto.
- **Reversão:** `git revert` do commit do ciclo.
- **Status:** ver `REGISTRO_TESTES.md` (reexecução pós-movimentação) e `CHECKPOINT.md` §9 para commit/push.
- **Próxima ação:** aguardar autorização do criador (B, P-DEPLOY ou C).

## E. Ciclo seguinte — HOME-E9-FECHAMENTO (2026-12-08, opção B)
- **Autorização:** "Continue" após a consolidação; interpretado como opção B (fechar Etapa 9 da Home).
- **Obstáculo resolvido:** sem Chromium → `@sparticuz/chromium` 158 (pacote npm) + `playwright-core`; WebGL2 funcional (software). Aviso: render por software **não** representa GPU/FPS reais.
- **Sistemas afetados:** apenas `static/portal/css/imersivo.css` (menu do portal). Jogo, CSP, Django e testes intocados.
- **Critérios:** (1) 0 erros de console e 0 HTTP ≥400 em `/` e `/sobre/` (desktop e móvel); (2) menu sem quebra de linha em 1089–1920 px e hambúrguer ≤1088 px; (3) foco visível por teclado; (4) suíte Django verde.
- **Status:** critérios 1–3 APROVADOS por medição; 4 ver `REGISTRO_TESTES.md`. Etapa 9 da Home permanece PARCIAL (itens não verificáveis aqui).
- **Reversão:** `git revert` do commit do ciclo (só CSS + docs + PNGs).
