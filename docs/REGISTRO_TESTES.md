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

## 7. Ciclo HOME-E10 — testes, revisão e entrega (2026-12-08)
Ambiente: Chromium do Playwright 1243 (pré-instalado em `/opt/pw-browsers`) para os scripts Python; `@sparticuz/chromium` 158 para os `.mjs`. WebGL2 por software (SwiftShader). Servidor Django real (`runserver`, `DJANGO_CSP=enforce`). HTML original: SHA `5caf5322…` (inalterado).

> **Correção de registro:** nas seções anteriores deste documento e no checkpoint foi dito que não havia Chromium na sessão. Estava errado: a checagem por `which` não encontrou o Chromium em `/opt/pw-browsers`. O bloqueio de Chromium **não existe** nesta sessão.

| ID | Tipo | Objetivo | Resultado observado | Status |
|---|---|---|---|---|
| T-E10-01 | AUTOMATIZADO+VISUAL | `tools/testar_home_imersiva.py` contra o Django real (`HUB_URL`), 1440×900, sem WebGL, movimento reduzido, 1024 px, 390 px móvel com toque | **48 de 48** verificações OK (3D sob demanda, pausa fora da tela, carrossel por teclado/botões, painéis de reino/fragmento, filtros 10/9/24, avatar, Letras, clima, portal de entrada → `/jogo/`, fallback sem WebGL, sem autoplay em movimento reduzido, menu 1024 sem overflow, alvos de toque ≥40 px). Evidência: `previa/imersivo/testes-etapa10.json` | APROVADO |
| T-E10-02 | DESEMPENHO (peso) | Peso do portal com compressão (gzip nível 9 do Python, **estimativa**; produção usa nginx/brotli) | Portal próprio: 135,7 KB bruto → **69,7 KB** gzip. Three.js reaproveitado do jogo (sem duplicar): **412 KB** gzip. Total ≈ **482 KB** gzip na Home | APROVADO (informativo) |
| T-E10-03 | DESEMPENHO (renderizador) | Métricas do Hero | 338 chamadas de desenho, 10.475 triângulos, 320 geometrias, 20 texturas (quadro inicial, software). **Sem FPS** (software não representa GPU). Sem meta definida | NÃO CONCLUSIVO |
| T-E10-04 | AUTOMATIZADO+VISUAL | Contraste WCAG do título e do parágrafo da Hero sobre o 3D (quadro estático em movimento reduzido; interior dos glifos; fundo local com halo) | h1: mediana **≈5,5:1**; **8,8–12,1 %** dos pixels abaixo de 3:1 em desktop (1440, 1366, 1024) e **0,4 %** no móvel. Parágrafo: mediana ≈10:1; ≈4 % abaixo de 4,5:1. Evidência: `previa/imersivo/etapa-09/contraste-hero.json` e recortes. Método **indicativo** (WCAG não define medida por pixel) e de **um** quadro | ACHADO (não bloqueante) |
| T-E10-05 | AUTOMATIZADO | Paridade original × modular no Chromium (`paridade_jogo.mjs`) | 82 = 82 scripts, 7 = 7 canvas, Three 185, 1745 = 1745 elementos, 834 = 834 ids, 1428 = 1428 regras CSS, mesmos erros (0 só no modular), 6/6 áudios decodificados, jsQR/qrcode executam. Único extra: `HUB_MODULOS` (esperado). Evidência: `docs/PARIDADE-ETAPA10.json` | APROVADO (após ajuste do critério, ver BUG-E10-01) |
| T-E10-06 | AUTOMATIZADO | `check --deploy` (produção simulada) | 2 avisos (HSTS subdomínios/preload), decisão consciente. Detalhes em `docs/SEGURANCA.md` | APROVADO COM RESSALVA |
| T-E10-07 | AUTOMATIZADO | `pip-audit -r requirements.txt` | Nenhuma vulnerabilidade conhecida | APROVADO |
| T-E10-08 | AUTOMATIZADO | `npm i` em `testes_e2e` | 0 vulnerabilidades | APROVADO |
| T-E10-09 | AUTOMATIZADO | Varredura de segredos em arquivos versionados | Nenhum segredo literal | APROVADO |
| T-E10-10 | AUTOMATIZADO | Suíte Django completa no estado final | 144 testes, OK, 1 skipped, 287,2 s | APROVADO |

### 7.1 Suíte completa
Saída real: `Ran 144 tests in 287.229s — OK (skipped=1)`.

### 7.2 Não executado / bloqueado neste ciclo
| Teste | Motivo | Status |
|---|---|---|
| Leitor de tela real (NVDA/VoiceOver/TalkBack) | Exige tecnologia assistiva real | NÃO EXECUTADO |
| FPS, GPU e celular reais (Android/iPhone), Quest, Windows | Sem aparelhos | NÃO EXECUTADO |
| Peso/cabeçalhos em servidor real (brotli, HTTP/2, TLS) | Sem servidor | NÃO EXECUTADO |
| Scripts e2e de estado do jogo (`estado_*.py`, `camera_principal.py`, etc.) | Não relacionados às mudanças do ciclo; não reexecutados | NÃO EXECUTADO |
| Teste de penetração | Fora do escopo | NÃO EXECUTADO |

## 8. Bugs encontrados no ciclo HOME-E10
- **BUG-E10-01 (ferramental, corrigido):** `paridade_jogo.mjs` reprovava sempre por exigir zero globais exclusivos do modular, embora `HUB_MODULOS` seja extra **por design** (Etapa 5). Correção: lista `ESPERADOS_SO_MODULAR = ["HUB_MODULOS"]`; **qualquer outro** extra continua reprovando. O resultado bruto antes do ajuste (mesmas contagens, só `HUB_MODULOS` de diferença) está descrito em `FEEDBACK_EVOLUCAO.md`.
- **BUG-E10-02 (ferramental, corrigido):** `tools/testar_home_imersiva.py` quebrava (`ModuleNotFoundError: django.core`) porque o servidor-stub não cobre o `django.core.mail` adicionado na Etapa 8. Correção retrocompatível: variável `HUB_URL` para testar contra o Django real.
- **ACHADO-E9-02 (aberto, agora quantificado):** ver T-E10-04.

## HOME-E9-CONTRASTE (2026-12-09) — ACHADO-E9-02 mitigado
**Causa:** o véu branco `.viagem::before` tinha o mesmo `z-index:-1` da cena 3D e vinha antes na ordem do DOM, então era pintado por baixo dela. **Correção:** cena e imagem de reserva em `z-index:-2` (`imersivo.css`).

Medição em um quadro estático (movimento reduzido, WebGL por software): contraste de cada pixel do glifo contra o mesmo pixel sem o texto (ignora o halo; não é comparável aos números do T-E10-04). Porcentagem de pixels abaixo do limiar (3:1 no título, 4,5:1 no parágrafo), antes → depois:

| Janela | Título | Parágrafo |
|---|---|---|
| 1440×900 | 11,3 → 3,4 % | 8,1 → 5,9 % |
| 1366×768 | 11,3 → 3,2 % | 7,8 → 4,4 % |
| 1024×768 | 14,0 → 5,1 % | 13,5 → 3,9 % |
| 390×844 | 0,0 → 0,0 % | oculto |

`manage.py test apps.site_publico`: OK. `tools/testar_home_imersiva.py` contra o Django: sem falhas (`previa/imersivo/testes-contraste-hero.json`). **Não testado** em aparelho real.

## HOME-CHEFES-3D (2026-12-09) — retratos com os modelos do jogo
Pedido do criador: usar os personagens do código do jogo em vez de arquivos de imagem. Os 10 cartões de chefes passam a ser desenhados no navegador: `tools/gerar_modelos_portal.js` copia os construtores do jogo original (só leitura) para `static/portal/js/imersivo/modelos-jogo.js` (gerado; regenerar com `ACORN_DIR=<dir>/node_modules node tools/gerar_modelos_portal.js`) e `galeria-chefes.js` desenha cada um uma vez. Os SVGs ficam só como reserva (sem WebGL ou sem JavaScript).
`manage.py test apps.site_publico`: 45 OK. `tools/testar_home_imersiva.py`: sem falhas. Chromium: 10/10 retratos com WebGL; 10/10 ilustrações sem WebGL. **Não testado** em aparelho real.
Próximo: personagens e criaturas (hoje com emoji).

## HOME-TEMA-CREPUSCULO (2026-12-09)
Pedido do criador: página menos infantil e menos clara. Camada "TEMA CREPÚSCULO" no fim de `imersivo.css` (apagar o bloco devolve o CSS claro; as cores das cenas 3D foram trocadas nos `cena-*.js`). Vale para `/` e `/sobre/`.
`manage.py test apps.site_publico`: 45 OK. `tools/testar_home_imersiva.py`: sem falhas. Sem erros de console em 1366 e 390 px. Contraste de texto (estimativa por cor computada): só os emojis das medalhas abaixo de 4,5:1. **Não testado** em aparelho real. Não remedido o contraste por pixel da Hero (agora sobre fundo escuro).

## HOME-PERSONAGENS-3D (2026-12-10)
12 cartões da galeria de personagens passam a usar os modelos do jogo (Glub, Solu, Lumi, Aurora e as 8 criaturas do Santuário); os outros 12 (Aurion, Tobias e os 10 regentes) mostram a inicial do nome: nenhum modelo confirmado foi localizado para eles. As criaturas do Santuário usam as peças do jogo (`_SC_PARTES`) na pose parada, sem a correção de cor ambiente do Santuário. `galeria-chefes.js` virou `galeria-modelos.js`.
`manage.py test apps.site_publico`: 45 OK. `tools/testar_home_imersiva.py`: sem falhas. Chromium: 12/12 personagens e 10/10 chefes com WebGL; sem WebGL, iniciais e ilustrações. **Não testado** em aparelho real.

## HOME-HABITANTES-3D (2026-12-10)
A lista "Quem vive nos ambientes" ganha retratos com os modelos do jogo (cogumelo da loja, planta carnívora, dragão, lobo, jacaré, serpente das correntes, tartaruga e um personagem da FabricaYora). A serpente recebe uma pose fixa (o jogo posiciona o corpo na animação).
`manage.py test apps.site_publico`: OK. `tools/testar_home_imersiva.py`: sem falhas. Chromium com WebGL: 8/8 habitantes, 12/12 personagens, 10/10 chefes. **Não testado** em aparelho real.

## HOME-ICONES (2026-12-10)
Emojis de `/` e `/sobre/` trocados por ícones de linha. `manage.py test apps.site_publico`: 45 OK. `tools/testar_home_imersiva.py`: sem falhas. Chromium: nenhum emoji visível nas duas páginas. **Não testado** em aparelho real.

---

### T-CI-01 — CI no PR #1 (2026-12-10)
- **Etapa:** PUBLICAÇÃO-01. **Ambiente:** GitHub Actions, ubuntu-latest, Python 3.12.
- **Procedimento:** workflow `ci.yml` no PR #1 (commit `c662948`).
- **Esperado:** todos os passos verdes.
- **Observado:** job `qualidade` concluído com **success** (run 48695970224, ≈5m44s). Contagem individual de testes não coletada.
- **Status:** APROVADO (teste automatizado). **Não coberto:** site publicado, leitor de tela, celular real, FPS, login com credenciais reais.

---

### T-CI-01 — CI no PR #1 (2026-12-10)
- **Etapa:** PUBLICAÇÃO-01. **Ambiente:** GitHub Actions, ubuntu-latest, Python 3.12.
- **Procedimento:** workflow `ci.yml` no PR #1 (commit `c662948`).
- **Esperado:** todos os passos verdes.
- **Observado:** job `qualidade` concluído com **success** (run 48695970224, ≈5m44s). Contagem individual de testes não coletada.
- **Status:** APROVADO (teste automatizado). **Não coberto:** site publicado, leitor de tela, celular real, FPS, login com credenciais reais.

### SIDEBAR-01 (2026-12-14)
- `manage.py test apps`: ver resultado no commit (3 testes novos em `apps/perfil/tests/test_barra.py`). APROVADO.
- Visual em Chromium headless 1366×720 e 390×800 (jogo e perfil): APROVADO. Escape fecha a gaveta: APROVADO.
- Celular real e saída pelo sidebar com fila de save pendente: NÃO EXECUTADO.

---

### T-MP-E0-01 — Linha de base da Etapa 0 do multiplayer (2026-12-15)
- **Etapa:** MULTIPLAYER-E0. **Ambiente:** sessão da assistente, Python 3.13.18, Django 5.2.20, SQLite, `main` em `2940274`, clone raso.
- **Procedimento:** `python manage.py check`; `python manage.py test`; `sha256sum jogo_original/HUB_ECO_E33_leve.html`; leitura do código (`config/`, `apps/`, `deploy/`) e busca por rede/laço no original.
- **Esperado:** check limpo, suíte verde, hash igual ao travado em `JOGO_ORIGINAL_SHA256`.
- **Observado:** check sem problemas; **213 testes OK (1 pulado) em 293,6 s**; hash `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53` igual ao travado.
- **Status:** APROVADO (automatizado). Nenhum código de runtime foi alterado nesta etapa.
- **Não executado:** `makemigrations --check`, `check --deploy`, `pip-audit`, navegador/jogo, FPS, celular, Safari/iOS, servidor real, log do CI.

---

### T-MP-E1-01 — Fundação do multiplayer (2026-12-15)
- **Etapa:** MULTIPLAYER-E1. **Ambiente:** sessão da assistente, Python 3.13.18, Django 5.2.20; PostgreSQL 16 e Redis locais temporários.
- **Procedimento:** `manage.py test apps.multiplayer` (SQLite/memória e PostgreSQL/Redis); `manage.py test` completo nas duas configurações; dois processos Daphne + cliente `websockets` (ponta a ponta); `pip-audit -r requirements.txt`; `check`, `check --deploy`, `makemigrations --check`.
- **Esperado:** dois autenticados conectam e se veem; anônimo e origem estranha recusados; suítes verdes.
- **Observado:** 9/9 do app; **226 OK (1 pulado)** em SQLite e em PostgreSQL+Redis; ponta a ponta entre 2 processos OK; anônimo = HTTP 403; pip-audit sem vulnerabilidades; `check --deploy` com os mesmos 3 avisos de antes.
- **Status:** APROVADO (automatizado, local). **Não executado:** servidor real, nginx real, `docker compose up`, CI do PR, navegador/celular, carga, reconexão, migração de dados de produção.

---

### T-AUD-2026-12-24 — Auditoria de retomada
- **Ambiente:** sessão da assistente, Linux, Python 3.13 sem Django, Node 22, Chromium (Playwright) com WebGL por software; `main` em `0f8cf10`.
- **APROVADO:** SHA-256 do original; sintaxe de 121 `.py` e do JS de `static/conta` e `static/portal/js`; original e modular abertos por servidor estático, rede externa bloqueada (7 canvas, 82 scripts, 835 ids, sem erros de página; 404 nas 3 vozes opcionais); teste novo do proxy com stubs (falha na `main`, passa na correção, PR #14).
- **Informativo:** passadas 6–11 continuam ausentes; CI `qualidade` do PR #13 = success.
- **CI (PRs #14 e #15):** suíte 227 e 226 OK (2 pulados); `check --deploy` sem falha; `pip-audit` **reprovado** (Pillow 13.0.0, CVE-2026-137940, HUB-014).
- **NÃO EXECUTADO:** suíte Django local, `nginx -t`, produção, aparelhos reais, leitor de tela, jogabilidade.

---

### T-HUB007-2026-12-24 — Aviso de save recusado
- **Procedimento:** `testes_e2e/saves_recusa.py` (Chromium, sem Django, respostas simuladas) antes e depois da mudança em `saves.js`; CI do PR #16.
- **APROVADO:** 413 e 400 avisam, um único envio, fila preservada; 200 sem aviso; 500 segue tentando. CI: 226 testes OK (2 pulados).
- **REPROVADO no CI:** `pip-audit` (Pillow 13.0.0, HUB-014).
- **NÃO EXECUTADO:** servidor real, celular, leitor de tela.

---

### T-HUB014-2026-12-25 — Exceção temporária de auditoria
- **APROVADO:** CI `qualidade` do PR #17 com `--ignore-vuln CVE-2026-137940` (autorizado pelo responsável).
- **PENDENTE:** merge; remover a exceção quando o Pillow 13.1.0 for publicado.
- **2026-12-25, após o merge (autorizado) do PR #17 (`3a32cf3`):** CI `qualidade` APROVADO na `main` e nos PRs #14, #15 e #16. O item "merge" acima está concluído.
- **2026-12-25:** PRs #14 (`a8f9f39`) e #16 (`162c396`) integrados com autorização. **PENDENTE:** validação no servidor publicado e em celular.

---

### T-HUB007-P2-2026-12-25 — Criação simultânea do mesmo save
- **REPROVADO (antes):** 2 testes novos com `IntegrityError`, CI do PR #18.
- **APROVADO (depois):** CI `qualidade`, 229 testes, 2 pulados.
- **PENDENTE:** concorrência real e PostgreSQL; merge.

---

### T-HUB004-2026-12-25 — Backup com PostgreSQL
- **APROVADO:** local, contra PostgreSQL 16 real: backup, restauração em banco vazio, senha errada sem pacote, SQLite inalterado.
- **REPROVADO (e corrigido):** no CI, dump feito com `pg_dump` 18 não restaurou num servidor 16.
- **APROVADO:** CI `qualidade` do PR #19, 232 testes (3 pulados) e ensaio com usuários, saves e mídias.
- **PENDENTE:** servidor real, cópia externa, merge. PR #18 (HUB-007) integrado em `24b6c78`.

---

### T-HUB005-2026-12-25 — Diagnóstico só para a equipe
- Conta comum recusada com 4403 e sem anúncio de presença: ver o CI `qualidade` do PR (`apps.multiplayer`, PostgreSQL e Redis).
- **PENDENTE:** `wss://` em servidor real. PR #19 (HUB-004) integrado em `d72ff9e`.

---

### T-HUB003-R2-2026-12-25 — Perfil público sem biografia e foto
- Visitante e outra conta não veem biografia nem foto (404): ver o CI `qualidade` do PR.
- **PENDENTE:** conferência visual em navegador e servidor real.

---

### T-HUB003-R6R8-2026-12-25 — Denúncia, ocultação e contato
- Ver o CI `qualidade` do PR (testes e `makemigrations --check`). PR #22 (R2) integrado em `d666f9c`.
- **PENDENTE:** `migrate` e conferência visual no servidor; tela do admin não testada.

---

### T-HUB003-R7-2026-12-25 — Relatório de contas inativas
- Ver o CI `qualidade` do PR. PR #23 integrado em `6b5e4e0`; a `main` passou na 2ª tentativa (teste instável do formulário, corrigido em PR próprio).
- **PENDENTE:** execução no banco real; aviso e remoção não implementados.

---

### T-HUB011-ZOOM-2026-12-25 — Zoom no jogo
- Chromium, celular emulado, pinça com dois toques (método validado em página simples: 4,4x liberado, 1x bloqueado).
- **REPROVADO:** trocar a meta `viewport` na entrega não liberou o zoom em retrato nem paisagem, inclusive com `touch-action: auto` forçado. Nada foi integrado.
- PRs #24 e #25 integrados (`2b8c172`).

---

### T-HUB011-CONTA-2026-12-26 — Acessibilidade de conta e perfil
- **APROVADO:** CI `qualidade` do PR #27, 239 testes (3 pulados). PRs #26 e #27 integrados.
- **NÃO EXECUTADO:** axe-core, navegador, teclado, leitor de tela.

---

### T-HUB013-2026-12-26 — Navegador com login
- **REPROVADO e corrigido:** Playwright não instala Chromium no runner Ubuntu 26.04; job fixado em 24.04.
- **APROVADO:** paridade original x modular OK; `telas_conta.py` sem falhas (PR #29).
- **Achado:** `BufferGeometryUtils` não carrega no original nem no modular.

---

### T-HUB010-2026-12-26 — Mesclagem de geometria das casas
- **Causa confirmada** (Chromium local): `Failed to resolve module specifier "three"`.
- **APROVADO** (Chromium local, WebGL por software, servidor de teste que imita a entrega): aviso ausente; 168 mesclagens no original e no modular; modular com CSP estrita sem bloqueio de script; aparência das casas igual nas capturas; original inalterado.
- **INCONCLUSIVO:** ganho de desempenho. A variação entre medições (18 a 21 mil chamadas de desenho por quadro) é maior que o ganho esperado.
- **NÃO EXECUTADO:** entrar e sair de casa, colisão jogando, aparelho real. Django e paridade: ver CI do PR.

---

### T-HUB010-2026-12-26-B — Medição do desenho (nada alterado)
- **DESEMPENHO** (Chromium local sem GPU, 900x600, chamadas de pintura suprimidas; contagem por objeto desenhado num quadro, sem passada de sombra).
- Cerca de 6.050 desenhos e 970 mil triângulos por quadro. Há um passe extra porque dois objetos usam `transmission: 0.4`: o lago (original, linha ~42602) e uma peça da Lumi (linha ~55544).
- Zerando `transmission` só na memória do navegador: 3.306 desenhos e 486 mil triângulos (cerca de -45% e -50%). Vistas diferentes entre as amostras variam alguns pontos.
- Depois disso, maiores grupos: montagem da vila (756), criaturas carregadas por proximidade (560), flores (394), árvores (304).
- **Correção:** o número de "20 mil chamadas por quadro" registrado antes não se confirmou nesta medição.
- **NÃO MEDIDO:** FPS, GPU real, celular, passada de sombra.

---

### T-HUB010-2026-12-26-C — Transmissão desligada (autorizado pelo responsável)
- **APROVADO** (Chromium local, mesma cena antes e depois): lago e Lumi com aparência quase idêntica; no enquadramento do lago, 708 para 379 desenhos. Com o script da entrega, nenhum material com transmissão.
- **Achado anterior à mudança:** no ponto do lago (-38, 40) há terreno por cima dele; para fotografá-lo foi preciso ocultar o terreno em memória. Não alterado.
- **NÃO EXECUTADO:** versão modular no navegador com o script (ver paridade no CI), FPS, aparelho real.

---

### T-HUB011-2026-12-26-B — Conta e perfil no navegador (PR #34)
- **APROVADO** (CI, Chromium): axe-core 4.10.2 com regras WCAG A/AA, percurso por Tab (todos os controles alcançados, com destaque visível) e refluxo a 320 px, em 7 situações, desktop e celular: 0 falhas.
- O detector é autotestado numa página defeituosa (imagem sem texto, botão sem destaque, conteúdo largo).
- **NÃO EXECUTADO:** leitor de tela, avaliação visual por pessoa, operação dos controles por Enter/setas/Esc, portal público. Isto não é declaração de conformidade WCAG 2.2 AA.

---

### T-HUB011-2026-12-26-C — Portal público (PR #35)
- **REPROVADO e corrigido:** `/instalar/` e `/quest/` tinham 383 px de conteúdo numa tela de 320 px (título ao lado do ícone). O cabeçalho agora quebra a linha.
- **APROVADO na primeira rodada do CI:** `/`, `/sobre/`, `/privacidade/`, `/regras/` (axe A/AA, Tab, refluxo), desktop e celular. O resultado das páginas corrigidas está no CI do PR.
- **NÃO EXECUTADO:** menu móvel aberto, leitor de tela, avaliação visual do portal por pessoa.

---

### T-HUB013-2026-12-26-B — Carga do jogo com login (PR #36)
- **DESEMPENHO** (CI, `runserver`, Chromium sem placa de vídeo, rede local; os tempos não representam aparelhos reais).
- `/jogo/`: 14,93 MB na 1ª visita e 14,88 MB na 2ª (`Cache-Control: private, no-store`). Pronto para jogar em cerca de 4-5 s na 1ª.
- `/jogo-modular/`: 14,95 MB na 1ª e 8,33 MB na 2ª, 171 pedidos. **Não confirmado** se os 8,3 MB de `modulo-principal.js` voltam num navegador real: o contexto de teste usa cache em memória.
- Sem erros nas duas versões.
- **NÃO EXECUTADO:** rede móvel, aparelho real, vários jogadores ao mesmo tempo (este teste mede um só).

---

### T-HUB009-2026-12-26 — Botões passam a abrir a versão modular (PR #37)
- Autorizado pelo responsável ("usar a modular"). Links do site, menu da conta e destino padrão após cadastro/aceite apontam para `/jogo-modular/`. `/jogo/` continua no ar.
- Testes: ver CI do PR.
- **NÃO EXECUTADO:** jogar do começo ao fim na modular, continuar um progresso salvo no original, aparelho real.
