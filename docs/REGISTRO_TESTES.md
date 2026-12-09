# REGISTRO DE TESTES — HUB · Horizonte do Conhecimento

Registro cumulativo. Tipos: INSPEÇÃO ESTÁTICA · AUTOMATIZADO · MANUAL · VISUAL · DESEMPENHO.
Status: APROVADO · REPROVADO · BLOQUEADO · NÃO EXECUTADO · APROVADO POR EVIDÊNCIA COMPARTILHADA.
"Versão do HTML" = SHA-256 do original `5caf5322…8bf53` (inalterado em todo o histórico conhecido).

## 1. Execuções reais neste ciclo (2026-12-08)

| ID | Etapa | Tipo | Objetivo | Ambiente | Procedimento | Esperado | Observado | Status |
|---|---|---|---|---|---|---|---|---|
| T-2026-12-08-01 | CONSOLIDAÇÃO-DOC-01 | AUTOMATIZADO | Integridade do projeto Django | Linux, Python 3.12.3, Django 5.2.20 | `python manage.py check` | 0 problemas | "no issues (0 silenced)" | APROVADO |
| T-2026-12-08-02 | idem | AUTOMATIZADO | Suíte completa (antes da movimentação de docs) | idem | `python manage.py test` | todos verdes | 144 testes, OK, 1 skipped, 237,7 s | APROVADO |
| T-2026-12-08-03 | idem | AUTOMATIZADO | Integridade do HTML original | idem | `sha256sum jogo_original/HUB_ECO_E33_leve.html` vs `settings.JOGO_ORIGINAL_SHA256` | iguais | iguais (`5caf5322…8bf53`) | APROVADO |
| T-2026-12-08-04 | idem | AUTOMATIZADO | Arquivos ausentes da Etapa 6 | idem | `sh tools/verificar_arquivos_ausentes.sh` | — | passadas 6–11 continuam AUSENTES | INFORMATIVO (pendência P-MISS) |
| T-2026-12-08-05 | idem | AUTOMATIZADO | Suíte completa **após** `git mv` dos checkpoints | idem | `python manage.py test` | 144 OK | 144 testes, OK, 1 skipped, 240,3 s | APROVADO |

### 1.1 Resultado pós-movimentação
Saída real: `Ran 144 tests in 240.264s — OK (skipped=1)`. A movimentação de `.md` e a edição de `README.md`/`MIGRACAO-STATUS.md` não afetaram nenhum teste.

Composição dos 144 testes (contagem por `def test_`): `apps/hub` 99 (entrega 12, jogo 5, modular 70, pwa 6, pwa_instalar 6) + `apps/site_publico` 45 (home 7, seo 5, sobre 33).

## 2. Não executados neste ciclo (e por quê)
| Teste | Motivo | Status |
|---|---|---|
| Paridade original×modular (Chromium) | Sem Chromium na sessão | NÃO EXECUTADO |
| e2e Playwright (11–12 cenários) | idem | NÃO EXECUTADO |
| Capturas de `/` e `/sobre/`, menu 992/1024/1100 px, foco, peso com 3D (Home E9) | idem | BLOQUEADO |
| `manage.py check --deploy` | Requer variáveis de produção | NÃO EXECUTADO |
| Dispositivos reais (Android, iPhone, Windows, Quest), GPU real | Sem aparelhos | NÃO EXECUTADO |
| Deploy em servidor real | Sem servidor | NÃO EXECUTADO |

## 3. Histórico informado pelos checkpoints (NÃO reexecutado; valor = o que os documentos afirmam)
Classificação: APROVADO POR EVIDÊNCIA COMPARTILHADA somente quando há arquivo de evidência no repositório; caso contrário, "informado".

| Marco | Afirmação do checkpoint | Evidência no repo |
|---|---|---|
| v27 / cortes 12–15 | `manage.py test` 87 → 99 OK; paridade verde (82 scripts, 7 canvas, mesmos erros, só `HUB_MODULOS` a mais) | `docs/PARIDADE-ETAPA06-C12..C15.json` |
| Lotes 1–5 | Paridade idêntica; 11 e2e verdes | `docs/PARIDADE-ETAPA06-LOTES*.json` |
| v35 | 123 testes (na época) | `CHANGELOG.md` |
| M8 | 111 testes, paridade e 12 e2e em CSP enforce | `docs/PARIDADE-M8-CSP-ENFORCE.json`, `docs/CSP-M8.md` |
| Home E8 | 40 testes do site público verdes | informado |
| Home E9 | 45 testes do site público verdes; contraste 11/11 combinações AA (cálculo estático) | informado (cálculo estático, sem navegador) |
| Autotestes internos do jogo | Falhas pré-existentes (Kr Árvores E08/E09/E09b/E10; Trilhas E04_1/E05_1/E07_1/E08_1) | não são regressões, segundo `MIGRACAO-STATUS.md` |

## 4. Bugs encontrados neste ciclo
Nenhum bug de código. Achados documentais: contagem de testes desatualizada no checkpoint da Home (45 vs 144), `README.md` desatualizado, numeração de etapas divergente. Corrigidos/registrados nos documentos.
