# CONTROLE DE ETAPAS — HUB · Horizonte do Conhecimento

Painel oficial. Atualizado em **2026-12-26**, base `8c69ef4` (merge do PR #27 na `main`).
Estados: NÃO INICIADA · EM ANÁLISE · EM DESENVOLVIMENTO · EM TESTES · CONCLUÍDA · BLOQUEADA · REQUER DECISÃO.
Registro anterior (trilhas M, Home e Multiplayer), preservado: [historico/CONTROLE_DE_ETAPAS-ate-2026-12-15.md](historico/CONTROLE_DE_ETAPAS-ate-2026-12-15.md).

## Progresso
**11 de 25 itens verificados (44%)**: 11 entregas concluídas e 14 etapas abertas. É uma contagem de itens, não uma medida de esforço.
Etapas abertas: 6 EM TESTES · 3 BLOQUEADA · 2 EM ANÁLISE · 2 EM DESENVOLVIMENTO · 1 REQUER DECISÃO.

## Entregas concluídas (não reabrir)
"Concluída" significa: código presente e coberto por teste automatizado que rodou no CI. Aparelhos reais e produção ficam nas etapas abertas.

| # | Entrega | Evidência |
|---|---|---|
| E01 | Django servindo o jogo original com login e bloco de conta | `test_jogo`, `test_entrega` · CI do PR #13 |
| E02 | Versão modular gerada (migração M1–M4 e cortes já feitos da M5) | `test_modular` · abertura no Chromium em 2026-12-24 |
| E03 | Portal: Home imersiva, Sobre, contato, SEO | `test_home`, `test_sobre`, `test_seo` |
| E04 | PWA `/instalar/` e `/quest/` | `test_pwa`, `test_pwa_instalar` |
| E05 | Contas: cadastro, login, aceite, gestão | `apps/contas/tests*.py`, `test_login` |
| E06 | Saves por conta | `test_conta` (cobertura pequena: ver HUB-007) |
| E07 | Perfil: edição, avatares, conquistas, estatísticas, jornada, exclusão | `apps/perfil/tests/` |
| E08 | Páginas de privacidade e regras (texto provisório) | `test_legal` |
| E09 | Script de backup para SQLite (não instalado) | `test_backup` |
| E10 | Fundação do multiplayer: consumidor de diagnóstico (não implantado) | `test_diagnostico` |
| E11 | CI `qualidade` configurado | passou no PR #13; hoje bloqueado: ver HUB-014 |

## Etapas abertas

| ID | Etapa | Frente | Situação | Prioridade |
|---|---|---|---|---|
| [HUB-001](continuacao/HUB-001-proxy-limite-upload.md) | Proxy aceita saves e foto de perfil | Fundação e produção | EM TESTES | Alta |
| [HUB-002](continuacao/HUB-002-producao.md) | Implantação e verificação em produção | Testes, documentação e produção | BLOQUEADA | Crítica |
| [HUB-003](continuacao/HUB-003-privacidade-menores.md) | Privacidade de menores e LGPD | Segurança e LGPD | EM ANÁLISE | Crítica |
| [HUB-004](continuacao/HUB-004-backup-postgresql.md) | Backup com PostgreSQL | Persistência e salvamento | EM TESTES | Alta |
| [HUB-005](continuacao/HUB-005-multiplayer-fundacao.md) | Fechar a fundação do multiplayer (Etapa 1) | Multiplayer | EM TESTES | Alta |
| [HUB-006](continuacao/HUB-006-multiplayer-salas.md) | Salas, convites e presença (Etapa 2) | Multiplayer | BLOQUEADA | Média |
| [HUB-007](continuacao/HUB-007-saves-robustez.md) | Robustez do salvamento | Persistência e salvamento | EM TESTES | Alta |
| [HUB-008](continuacao/HUB-008-portal-perfil-conteudo.md) | Pendências de portal e perfil | Portal, contas e perfis | EM DESENVOLVIMENTO | Baixa |
| [HUB-009](continuacao/HUB-009-jogo-modularizacao.md) | Modularização do jogo (migração M5) | Estrutura do jogo 3D | REQUER DECISÃO | Média |
| [HUB-010](continuacao/HUB-010-gameplay-politica.md) | Política de evolução do gameplay, mundo e NPCs | Personagens, mundo, mecânicas e IA | EM TESTES | Média |
| [HUB-011](continuacao/HUB-011-acessibilidade-ux.md) | Acessibilidade e UX | Interface, UX e acessibilidade | EM ANÁLISE | Alta |
| [HUB-012](continuacao/HUB-012-desempenho-dispositivos.md) | Desempenho em aparelhos reais | Desempenho e compatibilidade | BLOQUEADA | Alta |
| [HUB-013](continuacao/HUB-013-testes-e2e-documentacao.md) | Testes de navegador compatíveis com login | Testes, documentação e produção | EM DESENVOLVIMENTO | Média |
| [HUB-014](continuacao/HUB-014-ci-pillow.md) | Destravar o CI: vulnerabilidade no Pillow | Testes, documentação e produção | EM TESTES | Crítica |

**Ordem recomendada:** HUB-005 → HUB-006. Em paralelo, o responsável destrava HUB-002, HUB-003, HUB-010 e HUB-009.

## Fichas
### HUB-001 — Proxy aceita saves e foto de perfil
| Campo | Descrição |
|---|---|
| Objetivo | O nginx de exemplo aceita todo envio que a aplicação aceita. |
| Situação | **EM TESTES** |
| Prioridade | Alta |
| Dependências | HUB-014 (CI) |
| Arquivos envolvidos | `deploy/nginx-horizonte.conf`, `apps/hub/tests/test_deploy.py` |
| Critérios de aceite | Check `qualidade` do PR #14 verde (cumprido em 2026-12-25). PR integrado à `main` (cumprido em 2026-12-25). Foto de 3 MB enviada com sucesso no ambiente publicado. |
| Testes | `python manage.py test apps.hub.tests.test_deploy` → 1 teste OK. `nginx -t` no servidor → sintaxe OK. Envio de foto de 3 MB em `/perfil/` → "Perfil salvo." |
| Evidências | CI do PR #14 (2026-12-24): suíte 227 testes OK (2 pulados), incluindo o novo; o job `qualidade` falhou só na auditoria de dependências (HUB-014). |
| Próxima ação | [seção E do prompt](continuacao/HUB-001-proxy-limite-upload.md) |

### HUB-002 — Implantação e verificação em produção
| Campo | Descrição |
|---|---|
| Objetivo | Saber e comprovar o que está rodando no ambiente publicado. |
| Situação | **BLOQUEADA** |
| Prioridade | Crítica |
| Dependências | Acesso ao servidor ou painel da hospedagem (responsável) |
| Arquivos envolvidos | `deploy/`, `docs/DEPLOY.md`, `Dockerfile`, `Procfile`, `.github/workflows/ci.yml` |
| Critérios de aceite | `DJANGO_DEBUG=0` e HTTPS comprovados por cabeçalhos. Conta e save sobrevivem a um novo deploy. Backup executado e restaurado numa pasta vazia. Regra de proteção da `main` exigindo `qualidade`. |
| Testes | `curl -sI https://<domínio>/` → HSTS e sem página de erro de debug. Criar conta, salvar, reimplantar, entrar de novo → save presente. |
| Evidências | CI do PR #13: `qualidade` = success. O site publicado **não** foi acessado nesta auditoria. |
| Próxima ação | [seção E do prompt](continuacao/HUB-002-producao.md) |

### HUB-003 — Privacidade de menores e LGPD
| Campo | Descrição |
|---|---|
| Objetivo | Textos revisados e controles adequados ao público de 10 a 15 anos. |
| Situação | **EM ANÁLISE** |
| Prioridade | Crítica |
| Dependências | Revisão jurídica; SMTP para o vínculo com responsável |
| Arquivos envolvidos | `docs/PRIVACIDADE-MENORES.md`, `apps/perfil/`, `apps/contas/`, `apps/site_publico/templates/site_publico/{privacidade,regras}.html` |
| Critérios de aceite | Regras registradas (cumprido). Perfil público sem biografia e foto (cumprido). Denúncia e contato publicados (cumprido). Vínculo com responsável antes de perfil público e modos em grupo. Textos revisados por advogado e `DJANGO_EXIGIR_ACEITE=1`. |
| Testes | `python manage.py test apps.contas apps.perfil apps.site_publico` → OK. Conta sem aceite é levada a `/accounts/aceite/`. |
| Evidências | `apps/contas`, `apps/perfil` e `test_legal` rodam no CI. |
| Próxima ação | [seção E do prompt](continuacao/HUB-003-privacidade-menores.md) |

### HUB-004 — Backup com PostgreSQL
| Campo | Descrição |
|---|---|
| Objetivo | O backup cobre o banco realmente em uso. |
| Situação | **EM TESTES** |
| Prioridade | Alta |
| Dependências | Necessária antes de usar `DATABASE_URL` em produção |
| Arquivos envolvidos | `tools/backup.py`, `apps/hub/tests/test_backup.py`, `docs/BACKUP.md` |
| Critérios de aceite | Com `DATABASE_URL`, o pacote contém o dump e as mídias (cumprido no PR #19). Sem `DATABASE_URL`, comportamento preservado (suíte verde). Restauração num banco vazio reproduz usuários e saves (cumprido no CI). |
| Testes | `python manage.py test apps.hub.tests.test_backup` em SQLite e PostgreSQL → OK. |
| Evidências | CI: 232 testes OK (3 pulados); no passo dedicado, o ensaio de usuários, saves e mídias restaurados passou com cliente e servidor 16. |
| Próxima ação | [seção E do prompt](continuacao/HUB-004-backup-postgresql.md) |

### HUB-005 — Fechar a fundação do multiplayer (Etapa 1)
| Campo | Descrição |
|---|---|
| Objetivo | Fundação segura para exposição e validada no servidor. |
| Situação | **EM TESTES** |
| Prioridade | Alta |
| Dependências | HUB-002 (implantação), HUB-004 (antes de migrar o banco) |
| Arquivos envolvidos | `apps/multiplayer/`, `config/asgi.py`, `config/settings.py`, `deploy/nginx-horizonte.conf`, `docker-compose.yml` |
| Critérios de aceite | Conta comum não conecta no diagnóstico (coberto por teste). Handshake `wss://` real com duas contas da equipe. Dados preservados se houver migração para PostgreSQL. |
| Testes | `python manage.py test apps.multiplayer` com e sem `REDIS_URL`/`DATABASE_URL` → OK. Dois navegadores no domínio `…cauans-solutions.icu`. |
| Evidências | 9 testes em `apps/multiplayer` (CI roda com PostgreSQL e Redis). PR #13: `qualidade` = success. |
| Próxima ação | [seção E do prompt](continuacao/HUB-005-multiplayer-fundacao.md) |

### HUB-006 — Salas, convites e presença (Etapa 2)
| Campo | Descrição |
|---|---|
| Objetivo | Salas com código/convite, presença com expiração e lobby em tempo real. |
| Situação | **BLOQUEADA** |
| Prioridade | Média |
| Dependências | HUB-005 concluída; HUB-003 para qualquer recurso social |
| Arquivos envolvidos | `apps/multiplayer/` (modelos, consumidor, rotas); branch prevista `feat/multiplayer-lobbies` |
| Critérios de aceite | Critérios da Etapa 2 do prompt mestre: tipos de sala, convite com expiração e aceite único, presença, transferência de liderança. Isolamento entre salas testado. |
| Testes | Testes de consumidor para autorização, isolamento, expiração e reconexão. |
| Evidências | Nenhum. |
| Próxima ação | [seção E do prompt](continuacao/HUB-006-multiplayer-salas.md) |

### HUB-007 — Robustez do salvamento
| Campo | Descrição |
|---|---|
| Objetivo | Falha de envio nunca fica invisível para o jogador. |
| Situação | **EM TESTES** |
| Prioridade | Alta |
| Dependências | HUB-014 (CI) |
| Arquivos envolvidos | `static/conta/saves.js` (escrito à mão), `apps/hub/saves.py`, `apps/hub/tests/test_conta.py`, `testes_e2e/saves_recusa.py` |
| Critérios de aceite | PR #16 integrado (cumprido). Disputa de criação não responde 500 (cumprido; PR #18 integrado). Saves normais inalterados (suíte verde). |
| Testes | `python testes_e2e/saves_recusa.py` → tudo OK. `python manage.py test apps.hub` → OK. |
| Evidências | Parte 2: os 2 testes novos falharam com `IntegrityError` antes da correção; depois, CI com 229 testes OK (2 pulados). A disputa é simulada no SQLite; não houve concorrência real nem PostgreSQL. |
| Próxima ação | [seção E do prompt](continuacao/HUB-007-saves-robustez.md) |

### HUB-008 — Pendências de portal e perfil
| Campo | Descrição |
|---|---|
| Objetivo | Completar o que foi listado e não entregue. |
| Situação | **EM DESENVOLVIMENTO** |
| Prioridade | Baixa |
| Dependências | Conteúdo do responsável; HUB-003 para vitrine pública |
| Arquivos envolvidos | `apps/perfil/`, `apps/site_publico/conteudo.py`, `static/portal/` |
| Critérios de aceite | Sem 404 de favicon em `/` e `/sobre/`. Cada novo item do perfil com teste. |
| Testes | `python manage.py test apps.site_publico apps.perfil` → OK. |
| Evidências | Testes do site público e do perfil no CI. |
| Próxima ação | [seção E do prompt](continuacao/HUB-008-portal-perfil-conteudo.md) |

### HUB-009 — Modularização do jogo (migração M5)
| Campo | Descrição |
|---|---|
| Objetivo | Reduzir o módulo principal sem perder paridade. |
| Situação | **REQUER DECISÃO** |
| Prioridade | Média |
| Dependências | Autorização para o corte 16; HUB-013 para testes de estado |
| Arquivos envolvidos | `tools/gerar_jogo_modular.py`, `apps/hub/tests/test_modular.py`; gerados: `static/jogo/`, `apps/hub/jogo_modular/` |
| Critérios de aceite | Decisão registrada. Se houver corte: paridade original × modular e `test_modular` verdes. |
| Testes | `python manage.py test apps.hub.tests.test_modular`. `testes_e2e/paridade_jogo.mjs` (precisa de HUB-013 por causa do login). |
| Evidências | Em 2026-12-24, Chromium com GPU por software e rede externa bloqueada: original e modular abriram com 7 canvas, 82 scripts, 835 ids e sem erros de página; 404 só nas 3 vozes opcionais. Não testa jogabilidade. |
| Próxima ação | [seção E do prompt](continuacao/HUB-009-jogo-modularizacao.md) |

### HUB-010 — Política de evolução do gameplay, mundo e NPCs
| Campo | Descrição |
|---|---|
| Objetivo | Definir como o jogo pode evoluir sem violar a imutabilidade do original. |
| Situação | **EM TESTES** |
| Prioridade | Média |
| Dependências | — |
| Arquivos envolvidos | `jogo_original/` (somente leitura), `apps/hub/views.py::_entregar`, `tools/gerar_jogo_modular.py` |
| Critérios de aceite | Opção registrada aqui e no controle (cumprido). Sem o aviso `[Otimização Vila]` nas duas versões (cumprido localmente; verificado no CI). Reversão: desfazer o merge; o original não muda. |
| Testes | Hash do original conferido; testes de entrega e do jogo. |
| Evidências | Chromium local: aviso sumiu, 168 mesclagens no original e no modular (este com CSP estrita), casas com a mesma aparência. |
| Próxima ação | [seção E do prompt](continuacao/HUB-010-gameplay-politica.md) |

### HUB-011 — Acessibilidade e UX
| Campo | Descrição |
|---|---|
| Objetivo | Avançar rumo à WCAG 2.2 AA com testes manuais. |
| Situação | **EM ANÁLISE** |
| Prioridade | Alta |
| Dependências | Testadores com leitor de tela; HUB-010 para mudanças dentro do jogo |
| Arquivos envolvidos | `templates/`, `static/portal/`, `static/conta/`, `docs/ACESSIBILIDADE-P1.md` |
| Critérios de aceite | Relatório por tela com achados classificados. Sem violações graves nas telas de conta. |
| Testes | axe-core + navegação só por teclado; teste manual com NVDA ou TalkBack. |
| Evidências | CI (PR #34): axe-core 4.10.2 (regras A e AA), percurso por Tab e refluxo a 320 px sem falhas em login, cadastro (com e sem erros), redefinição de senha, perfil, aceite e saída, em desktop e celular. Portal público (início, sobre, privacidade, regras, instalar, quest) incluído no PR #35; corrigido o título que causava rolagem lateral a 320 px em `/instalar/` e `/quest/`. Aparência não conferida por uma pessoa; sem leitor de tela. |
| Próxima ação | [seção E do prompt](continuacao/HUB-011-acessibilidade-ux.md) |

### HUB-012 — Desempenho em aparelhos reais
| Campo | Descrição |
|---|---|
| Objetivo | Medir antes de otimizar, em hardware do público. |
| Situação | **BLOQUEADA** |
| Prioridade | Alta |
| Dependências | Android de entrada e computador com GPU integrada |
| Arquivos envolvidos | `testes_e2e/`, `docs/REGISTRO_TESTES.md` |
| Critérios de aceite | Medições de pelo menos um Android de entrada e um PC com GPU integrada. Metas definidas a partir delas. |
| Testes | Roteiro manual acima; opcional: inspeção remota do Chrome. |
| Evidências | Nenhum em aparelho. |
| Próxima ação | [seção E do prompt](continuacao/HUB-012-desempenho-dispositivos.md) |

### HUB-013 — Testes de navegador compatíveis com login
| Campo | Descrição |
|---|---|
| Objetivo | Os e2e do jogo voltam a ser executáveis. |
| Situação | **EM DESENVOLVIMENTO** |
| Prioridade | Média |
| Dependências | — |
| Arquivos envolvidos | `testes_e2e/`, `tools/`, `README.md` |
| Critérios de aceite | Paridade roda com login e passa (cumprido no CI). README com o passo a passo (cumprido). |
| Testes | `node paridade_jogo.mjs …` → sem diferenças além de `HUB_MODULOS`. |
| Evidências | CI: paridade original x modular OK com login; telas de conta e perfil OK em desktop e 360 px. |
| Próxima ação | [seção E do prompt](continuacao/HUB-013-testes-e2e-documentacao.md) |

### HUB-014 — Destravar o CI: vulnerabilidade no Pillow
| Campo | Descrição |
|---|---|
| Objetivo | O job `qualidade` volta a passar sem perder a porta de segurança. |
| Situação | **EM TESTES** |
| Prioridade | Crítica |
| Dependências | Retirada da exceção depende do Pillow 13.1.0 (prevista para 2027-01-02) |
| Arquivos envolvidos | `requirements.txt`, `.github/workflows/ci.yml` |
| Critérios de aceite | PR #17 integrado e CI dos PRs #14–#16 verde (cumprido em 2026-12-25). Exceção removida com o Pillow 13.1.0. `pip-audit` passa sem exceções. |
| Testes | CI completo; envio de foto em `/perfil/` coberto por `apps.perfil`. |
| Evidências | CI `qualidade` success no PR #17, na `main` (`3a32cf3`) e nos PRs #14, #15 e #16 reabertos. |
| Próxima ação | [seção E do prompt](continuacao/HUB-014-ci-pillow.md) |

### HUB-015 — Fase de teste "Voo no Rio"
| Campo | Descrição |
|---|---|
| Objetivo | Fase de voo de asa-delta sobre um rio, com o personagem do jogo, só no endereço de teste (`?fase=rio`). |
| Situação | **EM TESTES** |
| Prioridade | Média |
| Dependências | Integrada (PR #38, 2026-12-27); autorização para ligar a fase ao mundo |
| Arquivos envolvidos | `static/conta/fase-rio.js`, `apps/hub/views.py`, `apps/hub/tests/test_jogo.py`, `testes_e2e/fase_rio.py` |
| Critérios de aceite | Sem o parâmetro nada muda; original imutável; usa o personagem e a aparência do jogo; sai e devolve o jogo como estava. |
| Testes | Suíte Django; `testes_e2e/fase_rio.py` no original e no modular (local); a modular também no CI, job `navegador`. |
| Evidências | 2026-12-27, local, GPU por software: 244 testes OK (2 pulados); navegador sem falhas; percurso completo no modular. |
| Próxima ação | [seção E do prompt](continuacao/HUB-015-fase-voo-no-rio.md) |

### HUB-016 — Inteligência dos inimigos: percepção dos malignos
| Campo | Descrição |
|---|---|
| Objetivo | Malignos que patrulham, reagem com um instante de atraso e procuram o jogador que perderam. Só versão modular. |
| Situação | **EM TESTES** |
| Prioridade | Média |
| Dependências | Autorização para integrar; teste do responsável |
| Arquivos envolvidos | `tools/gerar_jogo_modular.py` (`AJUSTES`), `testes_e2e/inimigos.py`, `testes_e2e/percepcao_inimigos.mjs` |
| Critérios de aceite | Longe: patrulha se move. Perto: hostil após ~0,35 s. Perdeu: procura ~4 s no último lugar visto e volta. Original imutável. |
| Testes | Node (sem navegador) e Chromium; ambos no CI. |
| Evidências | 2026-12-28: antes, 3 malignos longe do jogador andaram 0 em 30 s (o alvo da patrulha era sobrescrito pelo jogador). |
| Próxima ação | [seção E do prompt](continuacao/HUB-016-ia-inimigos.md) |
