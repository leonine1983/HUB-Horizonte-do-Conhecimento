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

## 5. Ciclo HOME-E9-FECHAMENTO (2026-12-08)
Ambiente: Chromium 158.0.8127.0 (`@sparticuz/chromium` + `playwright-core`), WebGL2 por software (SwiftShader), Linux, servidor `runserver` com `DJANGO_CSP=enforce`, HTTP sem compressão. Scripts de apoio (fora do repo): `e9.mjs`, `m.mjs`. Evidências no repo: `previa/imersivo/etapa-09/` (PNGs + `resultado.json`). Versão do HTML original: `5caf5322…` (inalterada).

| ID | Tipo | Objetivo | Resultado observado | Status |
|---|---|---|---|---|
| T-E9-01 | AUTOMATIZADO+VISUAL | Console e HTTP em `/` e `/sobre/` (1366×800 e 390×844 móvel) | 0 erros/avisos, 0 respostas ≥400; Home 5 canvas, Sobre 0 | APROVADO |
| T-E9-02 | AUTOMATIZADO | Rolagem horizontal | `scrollWidth == clientWidth` nas 4 combinações | APROVADO |
| T-E9-03 | AUTOMATIZADO | Estrutura SEO/semântica | 1 `h1`, 1 `main`, `lang=pt-br`, canonical e 1 JSON-LD presentes, 0 imagens sem `alt` | APROVADO |
| T-E9-04 | AUTOMATIZADO+VISUAL | Menu em 900/992/1024/1088/1100/1280 | **Antes da correção:** 1024 e 1280 com itens quebrados. **Depois:** hambúrguer ≤1088; 1089–1920 sem quebra (16 medições, 2 páginas) | REPROVADO → corrigido → APROVADO |
| T-E9-05 | AUTOMATIZADO | Foco por teclado (14 Tabs na Home, 1280 px) | 14/14 com contorno visível; 1º foco = "Pular para o conteúdo" | APROVADO |
| T-E9-06 | AUTOMATIZADO | Menu móvel (390 px) | `aria-expanded` false→true ao clicar; →false com Escape | APROVADO |
| T-E9-07 | DESEMPENHO (peso) | Bytes por `Content-Length` | Home ≈2.245 KB (JS ≈2.104 KB, imagens 40 KB, 12 req.); Móvel ≈2.241 KB; Sobre ≈39 KB (4 req.). Sem compressão | APROVADO (informativo) |
| T-E9-08 | AUTOMATIZADO | `manage.py test apps.site_publico` após a correção de CSS | 45 testes OK em 0,4 s | APROVADO |
| T-E9-09 | AUTOMATIZADO | Suíte completa após a correção | 144 testes, OK, 1 skipped, 284,7 s | APROVADO |

Não executado/bloqueado: leitor de tela real (NVDA/VoiceOver/TalkBack); FPS e GPU reais; celular real; peso com gzip/brotli de produção; paridade original×modular e e2e do jogo (não relacionados à mudança, não reexecutados).

### 5.1 Suíte completa
Saída real: `Ran 144 tests in 284.692s — OK (skipped=1)`.

## 6. Bugs encontrados neste ciclo
- **BUG-E9-01 (corrigido):** menu desktop quebrava em 2 linhas em ~992–1088 px e em ~1217–1312 px (incl. 1280 px). Causa: hambúrguer só até 62 rem, compressão do menu só até 76 rem e logo com subtítulo a partir de 76 rem. Correção: `imersivo.css` (3 ajustes). Teste repetido: T-E9-04.
- **ACHADO-E9-02 (aberto):** título em degradê sobre as ilhas 3D da Hero pode ter pouco contraste em alguns quadros.
