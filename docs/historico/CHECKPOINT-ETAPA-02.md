# CHECKPOINT DE CONTINUIDADE — ETAPA 2 (M2 · Estrutura Django)

## 0. Identificação
Etapa 2 de 14 · **concluída** · Anterior: 1 (M1) · Próxima: 3 (M3 Extração de arquivos) · Risco de limite: não

## 1. Resumo do projeto
Migrar `HUB_ECO_E33_leve.html` (jogo 3D educacional, Three.js, 31,4 MB, criador Rogério Cerqueira da Silva) para Django e criar portal institucional com SEO. Plano de 14 etapas M/P em `MIGRACAO-STATUS.md`. Progresso estimado: 14 %. Python 3.12, Django 5.2.19 (LTS), SQLite, Playwright + Chromium para testes.

## 2. Decisões de arquitetura
Monólito modular Django; portal (`/`) e jogo (`/jogo/`) independentes; o HTML original é imutável e entregue por `FileResponse` sem motor de templates; Onda 0 (áudio, vendor, CSS, scripts clássicos) antes do módulo principal; ordem bloco 15 → bloco 16; save em `localStorage` intocado; settings já leem `DJANGO_DEBUG`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS` (endurecimento em M8); sem SEO vazio.

## 3. Funcionalidades implementadas
- Projeto Django rodando; `manage.py check` sem problemas; 5 testes OK.
- `/jogo/`: 200, resposta idêntica ao original (31.392.630 B, sha256 5caf5322…8bf53), apenas GET.
- `/`: página provisória `noindex`.
- Chromium via Django: 82 scripts, THREE r185, 7 canvas, mesmas mensagens de erro da linha de base.

## 4. Arquivos criados
`manage.py`, `requirements.txt`, `.gitignore`, `README.md`, `CHANGELOG.md`, `MIGRACAO-STATUS.md`, `config/{settings,urls,wsgi,asgi}.py`, `apps/hub/{apps,urls,views}.py`, `apps/hub/tests/test_jogo.py`, `apps/site_publico/{apps,urls,views}.py` + `templates/site_publico/provisoria.html`, `testes_e2e/{package.json,carga_jogo.mjs}`, `docs/RESULTADO-ETAPA-02.md`, `docs/etapa01/*`, `jogo_original/HUB_ECO_E33_leve.html` (cópia idêntica).

## 5. Código crítico
`apps/hub/views.py`: `FileResponse(open(JOGO_ORIGINAL_PATH,"rb"), content_type="text/html; charset=utf-8")`, `@require_GET`. `testes_e2e/carga_jogo.mjs`: usar `args: chromium.args` sem flags GL extras. Contrato `window.*` em `docs/etapa01/dados/contrato-window.md`.

## 6. Pendências
Alta: AST (Acorn) p/ símbolos; vendorizar `BufferGeometryUtils` (hoje vem de CDN) e decidir `onnxruntime-web`. Média: foto do criador, contato, domínio, privacidade/termos, gratuidade, faixa etária. Baixa: 9 `@font-face`; ETag/cache do `/jogo/` (M7); sondas `audio/voices/*` (decidir se serve vozes locais ou remove a sonda).

## 7. Bugs/riscos
R1–R10 em `docs/etapa01/AUDITORIA.md`. Nenhum bug novo. Falhas pré-existentes dos testes do jogo (KrArvoresE08/E09/E09b/E10, Trilhas E04_1/E05_1/E07_1/E08_1) não são regressões.

## 8. Próxima etapa (detalhada)
Etapa 3 (M3, Onda 0): usando `docs/etapa01/dados/blocos-script-style-E33.json`, extrair para `static/`: (a) as 6 constantes de áudio Base64 para arquivos binários, carregadas por URL mantendo `fetch→decodeAudioData`; (b) bloco 15 (Three.js 0.185.0, jsQR, qrcode) e `BufferGeometryUtils` como vendor local; (c) 39 blocos CSS; (d) 80 scripts clássicos. Gerar um segundo HTML (ex.: `/jogo-modular/`) sem substituir o original; comparar com `carga_jogo.mjs` (mesmas 82±N scripts, THREE r185, 0 erros novos). Não dividir o módulo principal antes da Etapa 5.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (Django). Origem imutável: `HUB_ECO_E33_leve.html` (31.392.630 B, sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53): 1 módulo ES de 26,3 MB, 80 scripts clássicos com `window.*`, bloco 15 com Three.js 0.185.0/jsQR/qrcode em Base64 que roda antes do módulo, 14,8 MB de áudio Base64, CSS 577 KB em 39 blocos, WebRTC manual, WebXR, save em localStorage. Etapas 1 e 2 concluídas: projeto Django em `horizonte_conhecimento/` serve o original byte a byte em `/jogo/` (FileResponse), 5 testes OK, Chromium igual à linha de base. Siga `MIGRACAO-STATUS.md`. Faça a Etapa 3 (M3, Onda 0): extrair áudio, vendor, CSS e scripts clássicos para `static/` preservando ordem (bloco 15 → 16) e `window.*`, gerar HTML modular paralelo, comparar com `testes_e2e/carga_jogo.mjs`, entregar zip + checkpoint. Não divida o módulo principal.

## 10. Memória de desenvolvimento
Ver `MIGRACAO-STATUS.md` §9. Novo: flags GL extras quebram o launch do chromium; servidor em segundo plano morre entre chamadas (subir e testar no mesmo comando); `/jogo/` com barra final faz URLs relativas resolverem em `/jogo/...`.

## 11. HUB atualizado
`MIGRACAO-STATUS.md` v2 (etapa 2/14 concluída; próxima: M3).

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
