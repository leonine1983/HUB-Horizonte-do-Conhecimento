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
| M08 | Integração global e regressão | **PARCIAL** | Paridade original×modular **OK em 2026-12-08** (`docs/PARIDADE-ETAPA10.json`); 144 testes Django OK; e2e de estado do jogo não reexecutados |
| M09 | Testes e validação | **PARCIAL** | **144 testes Django + 48/48 da Home + paridade + `check --deploy` + `pip-audit` em 2026-12-08**; leitor de tela, GPU/celular reais e servidor real **não executados** |
| M10 | Consolidação e continuidade | **EM EXECUÇÃO** | Documentos consolidados; `docs/SEGURANCA.md` criado; commits enviados ao GitHub em 2026-12-09 (ver `CHECKPOINT.md` §9) |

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
| 10 | Testes, revisão e entrega | **PARCIAL (HOME-E10, 2026-12-08)** — automatizado completo; faltam aparelhos/servidor/leitor de tela reais |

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

## F. Ciclo HOME-E10 (2026-12-08, "Continue" após a E9)
- **Objetivo:** executar a parte automatizável da Etapa 10 da Home: suíte completa, e2e da Home no Django real, paridade do jogo, revisão de segurança, peso comprimido e contraste da Hero.
- **Sistemas afetados:** somente ferramental de teste (`tools/testar_home_imersiva.py`, `testes_e2e/paridade_jogo.mjs`) e documentação. **Nenhum código de runtime.**
- **Critérios e resultado:** (1) 48/48 da Home → APROVADO; (2) paridade → APROVADO após BUG-E10-01; (3) `check --deploy` sem erros → APROVADO COM RESSALVA (2 avisos HSTS conscientes); (4) `pip-audit` limpo → APROVADO; (5) suíte Django completa → ver `REGISTRO_TESTES.md` §7.1; (6) contraste → ACHADO aberto.
- **Status:** Etapa 10 da Home **PARCIAL**; Etapa 9 da Home **PARCIAL** (mesmos itens humanos/aparelho + decisão de design).
- **Reversão:** `git revert` do commit do ciclo.

---

### Ciclo PUBLICAÇÃO-01 (2026-12-10) — M10 em execução
- **Entregue:** correção de `DOMINIO_PUBLICO`, og:image 1200×630, login social (django-allauth), CI de qualidade.
- **Evidência:** PR #1; check `qualidade` = success (run 48695970224, commit `c662948`).
- **Aberto:** merge do PR; regra de proteção da `main`; deploy real; privacidade/LGPD; Redis, cron e backup.
- **Status:** PARCIAL (código e CI prontos; publicação e proteção pendentes).

---

### Ciclo PUBLICAÇÃO-01 (2026-12-10) — M10 em execução
- **Entregue:** correção de `DOMINIO_PUBLICO`, og:image 1200×630, login social (django-allauth), CI de qualidade.
- **Evidência:** PR #1; check `qualidade` = success (run 48695970224, commit `c662948`).
- **Aberto:** merge do PR; regra de proteção da `main`; deploy real; privacidade/LGPD; Redis, cron e backup.
- **Status:** PARCIAL (código e CI prontos; publicação e proteção pendentes).

### Ciclo SIDEBAR-01 (2026-12-14)
- **Pedido:** sidebar com foto, sair, perfil e página inicial no jogo e no perfil (referência: apple-design).
- **Status:** CONCLUÍDA no código; celular real NÃO EXECUTADO.
- **Reversão:** `git revert` do commit do ciclo (sem migração).

## G. Trilha 3 — Multiplayer (10 etapas, 0–9) — aberta em 2026-12-15
Origem: PDF "Arquitetura multiplayer do HUB — plano de evolução". Regras e critérios em `docs/PROMPT_MESTRE_MULTIPLAYER.md`; arquitetura em `docs/ARQUITETURA_MULTIPLAYER.md`. Esta trilha usa os estados do protocolo de desenvolvimento contínuo (`NÃO INICIADA`, `EM PLANEJAMENTO`, `EM DESENVOLVIMENTO`, `EM TESTES`, `BLOQUEADA`, `CONCLUÍDA`). Não renumera as trilhas 1 e 2. Mapeia sobre M03/M05/M08 apenas depois de decisão do criador.

| Etapa | Nome | Status | Dependências | Checkpoint / branch |
|---|---|---|---|---|
| 0 | Auditoria e preparação | **EM TESTES** (docs prontos; aguarda revisão do PR e D1–D3) | — | `CHECKPOINT.md` MULTIPLAYER-E0 · `feat/auditoria-arquitetura-multiplayer` |
| 1 | Fundação técnica (Channels, Redis, PostgreSQL) | **EM TESTES** (código pronto; aguarda CI do PR, revisão e implantação) | 0 + D2 | `CHECKPOINT.md` MULTIPLAYER-E1 · `feat/multiplayer-foundation` |
| 2 | Salas e grupos | NÃO INICIADA | 1 | `feat/multiplayer-lobbies` |
| 3 | Primeira partida cooperativa (2–4) | NÃO INICIADA | 2 + D1, D3 | `feat/multiplayer-coop` |
| 4 | Perfil e progressão verificada | NÃO INICIADA | 3 | `feat/profile-progression` |
| 5 | Comunidade e chat (com moderação) | NÃO INICIADA | 4 + D5 | `feat/community` |
| 6 | PWA e notificações push | NÃO INICIADA | 5 | `feat/push-replays` |
| 7 | Replays e destaques | NÃO INICIADA | 3, 6 | `feat/push-replays` |
| 8 | Voz e expansão de modos | NÃO INICIADA | 5, 7 + D5 | `feat/multiplayer-voz` |
| 9 | Battle Royale "Último Explorador" (8–12) | NÃO INICIADA | 8 e coop estável | `feat/battle-royale` |

### Etapa 0 (ficha)
- **Objetivo:** auditar o estado real, reconciliar a documentação, definir a arquitetura e o ambiente, e registrar decisões abertas.
- **Subetapas:** 0.1 auditoria (feita) · 0.2 mapa de sistemas do jogo e do `coop 5E` (feito) · 0.3 reconciliação documental (feita em nova seção) · 0.4 `ARQUITETURA_MULTIPLAYER.md` (feita) · 0.5 especificação do ambiente local (feita, não implementada) · 0.6 decisões D1–D5 (registradas, sem resposta).
- **Sistemas afetados:** nenhum de runtime. Somente `docs/`.
- **Critérios de aceite:** documentos refletem o código (feito); nada apagado (feito); hash do original conferido (feito); `check` limpo e suíte registrada (213 OK, 1 pulado); PR aberto sem merge (ver `CHECKPOINT.md`).
- **Riscos:** linhas do original citadas valem só para o hash atual; clone raso.
- **Reversão:** `git revert` do commit (somente documentação).
- **Decisões D1–D3 respondidas em 2026-12-15** (ver `CHECKPOINT.md`); falta confirmar o domínio a liberar.
- **Próxima ação:** revisão do PR; confirmar o domínio; iniciar a Etapa 1 (`feat/multiplayer-foundation`).

### Etapa 1 (ficha)
- **Objetivo:** Channels + Redis + PostgreSQL; dois clientes autenticados conectados; testes de conexão, autenticação e autorização.
- **Subetapas:** 1.1 dependências e camada de canais (feita) · 1.2 ASGI, validação de origem e consumidor de diagnóstico (feita) · 1.3 `DATABASE_URL` opcional e PostgreSQL (feita; **migração de dados de produção NÃO feita**) · 1.4 nginx/compose/CI (escritos; **só validados por sintaxe, não implantados**) · 1.5 implantação no servidor e migração SQLite→PostgreSQL (**pendente, do criador/servidor**).
- **Sistemas afetados:** `config/asgi.py`, `config/settings.py`, `apps/multiplayer/` (novo), `requirements.txt`, `deploy/`, `docker-compose.yml`, `.github/workflows/ci.yml`. Produção continua em Gunicorn/SQLite até a implantação.
- **Critérios de aceite:** dois clientes autenticados conectados (feito, inclusive entre 2 processos); anônimo, origem estranha, conta inativa, sem aceite e mensagem inválida recusados (feito); SQLite e PostgreSQL passam (feito); sem perda de contas/saves/perfis (migração real **não executada**).
- **Reversão:** `git revert`; sem `DATABASE_URL`/`REDIS_URL` nada muda no comportamento; o processo Daphne é independente do Gunicorn.
