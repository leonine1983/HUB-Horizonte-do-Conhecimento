# CHECKPOINT — HUB · Horizonte do Conhecimento

Retomada rápida. Atualizado em **2026-12-31**. Em conflito, vale o código.
Histórico completo anterior: [historico/CHECKPOINT-ate-2026-12-15.md](historico/CHECKPOINT-ate-2026-12-15.md) (seções como MULTIPLAYER-E1 estão lá).

## Projeto
Plataforma educacional (10 a 15 anos): jogo 3D em Three.js r185, portal Django 5.2, contas, perfis, saves e multiplayer em construção.
Repositório: https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento (`main`).

## Estado comprovado
- `main` em `8c69ef4` (merge do PR #27 na `main`). Último marco: **Etapa 1 do multiplayer** (fundação), em teste: não implantada.
- CI: `qualidade` passou no PR #13; **falha em 2026-12-24** nos PRs #14 e #15, só na auditoria do Pillow (testes verdes). Em 2026-12-25, com a exceção do PR #17 na `main`, passou na `main` e nos PRs #14–#16.
- Hash do original conferido em 2026-12-26.
- Original e modular abrem no Chromium (GPU por software, sem rede externa) sem erros de página.
- 11 entregas verificadas e 14 etapas abertas: [controle](CONTROLE_DE_ETAPAS.md).

## Etapas
- **Última concluída:** E10, fundação de código do multiplayer (PR #13). A etapa de fechamento segue aberta (HUB-005).
- **Em andamento:** [HUB-001](continuacao/HUB-001-proxy-limite-upload.md), no [PR #14](https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento/pull/14), e [HUB-007](continuacao/HUB-007-saves-robustez.md). PRs #14 e #16 integrados em 2026-12-25; PR #18 (parte 2 da HUB-007) integrado; HUB-004 integrada (PR #19); HUB-005 integrada (PR #20); regras de proteção de menores definidas; validação no servidor pendente.
- **Último commit relacionado:** `164a3e7` (`fix/saves-aviso-recusa`).
- **Arquivos modificados:** `deploy/nginx-horizonte.conf`, `apps/hub/tests/test_deploy.py` (PR #14); `static/conta/saves.js`, `testes_e2e/saves_recusa.py` (PR #16); `.github/workflows/ci.yml` (PR #17); documentação (PR #15).

- **2026-12-27:** [HUB-015](continuacao/HUB-015-fase-voo-no-rio.md), fase de teste "Voo no Rio", integrada no PR #38 (`cddd831`); servidor não atualizado.
- **2026-12-27:** sons novos entram por `audio/audio/` e vão para `static/sons/` (ver [audio/README.md](../audio/README.md)).
- **2026-12-27:** som de pulo ligado só na versão modular (autorizado), pela lista `AJUSTES` do gerador; o original não mudou.
- **2026-12-28:** PRs #38 a #41 integrados. O teste da fase "Voo no Rio" passa a rodar no CI (job `navegador`, versão modular).
- **2026-12-28:** [HUB-016](continuacao/HUB-016-ia-inimigos.md), percepção dos malignos (só modular), integrado pelo PR #43; lobos (#44), serpente e gelo (#45) integrados. HUB-017 parte 1 (áudio) integrada pelo PR #46; parte 2 (código) integrada pelo PR #47. HUB-018 (cena que crescia sem parar) integrada pelo PR #48.
- **2026-12-31:** [HUB-019](continuacao/HUB-019-pecas-minusculas.md), peças minúsculas não são desenhadas (só modular), integrada pelo PR #49.
- **2026-12-31:** [HUB-020](continuacao/HUB-020-gelatinas-bravas.md), Gelatinas reagem quando ameaçadas (só modular), no ramo `inimigos/gelatinas-bravas`, aguardando autorização.

## Testes desta auditoria
| Verificação | Resultado |
|---|---|
| SHA-256 do original | igual ao travado |
| Sintaxe de 121 arquivos `.py` e do JS de `static/conta` e `static/portal/js` | OK |
| Abertura original e modular no Chromium | OK (7 canvas, 82 scripts, 835 ids) |
| Teste novo do proxy, com stubs | falha na `main`, passa no PR #14 |
| Suíte Django no CI, PR #15 (só documentação) | 226 testes OK, 2 pulados |
| Suíte Django no CI, PR #14 | 227 testes OK, 2 pulados |
| CI do PR #17 (exceção temporária) | `qualidade` success |
| CI na `main` e nos PRs #14–#16 após o merge do #17 | `qualidade` success |
| CI do PR #16 (antes da exceção) | 226 testes OK, 2 pulados |
| `saves_recusa.py` (Chromium, respostas simuladas) | falha antes, passa depois |
| `pip-audit` no CI | **reprovado** (Pillow 13.0.0, CVE-2026-137940) |
| Suíte Django local | não executada (sem Django neste ambiente) |
| Produção, aparelhos reais, leitor de tela, `nginx -t` | não executados |

## Problemas conhecidos
| Grau | Problema | Etapa |
|---|---|---|
| Crítico | Auditoria ignora temporariamente uma CVE do Pillow (PR #17 integrado); remover com a 13.1.0 | HUB-014 |
| Crítico | Ambiente publicado não verificado (DEBUG, disco, backup) | HUB-002 |
| Crítico | Consentimento de menores declaratório; textos provisórios | HUB-003 |
| Alto | Nginx de exemplo recusa fotos e saves grandes (corrigido no PR #14) | HUB-001 |
| Alto | Falha 413/400 ao salvar não avisa o jogador (corrigido no PR #16) | HUB-007 |
| Médio | Jogo bloqueia zoom | HUB-011 |
| Médio | Parte dos e2e ainda não autentica | HUB-013 |

## Bloqueios e decisões do responsável
hospedagem e acesso (HUB-002) · privacidade de menores (HUB-003) · retomar ou encerrar a modularização (HUB-009) · quais mudanças de jogo além de correções técnicas (HUB-010) · aparelhos de teste (HUB-012) · merge dos PRs.

## Próxima ação exata
1. No servidor publicado, validar o limite do proxy (HUB-001) e o aviso de save recusado num celular (HUB-007).
2. Testar o jogo num celular antes de otimizar mais (HUB-010). A publicação no servidor (HUB-002) foi adiada pelo responsável.

## Como abrir um novo chat
Copie a seção I do prompt da etapa ([índice](continuacao/README.md)). Comandos iniciais:
```
git status && git log --oneline -10
pip install -r requirements.txt
python manage.py check && python manage.py test
```
