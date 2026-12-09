# CHECKPOINT DE CONTINUIDADE — CONSOLIDAÇÃO v35 (pacote único)

## 0. Identificação
Etapa 6 (M5, Onda 1) + M8 + atalho PWA · pacote consolidado · Anterior: item 36 (atalho /instalar/) · Próxima: restaurar passadas 6–11 de lotes e retomar a Etapa 6 · Risco de limite: não

## 1. Resumo
Horizonte do Conhecimento: jogo 3D (Three.js r185) migrado para Django 5.2 + portal. Rotas: `/` portal · `/jogo/` original imutável (sha256 `5caf5322…8bf53`, conferido) · `/jogo-modular/` gerado · `/instalar/` e `/quest/` (PWA).

## 2. O que este pacote contém
Base `horizonte-etapa06-lotes-01-21-COMPLETO` + patch M8 (settings, CSP, deploy, WhiteNoise) + patch Quest (item 35) + patch Instalar (item 36), já mesclados. `config/urls.py` ligado às rotas PWA.

## 3. Provas desta sessão
`manage.py test` (Django 5.2, `ACORN_DIR` definido): 123 testes. 2 falhas iniciais = as do item 28 do HUB; corrigidas só nos testes (`test_modular.py` linhas 401 e 447). Rotas `/instalar/`, `/quest/`, manifesto, SW, assetlinks, `/`, `/jogo-modular/`: 200 com `DJANGO_CSP=enforce`; `/instalar/` com os 11 ids e sem `<script>` inline.

## 4. LACUNA IMPORTANTE
Não estavam nos uploads: `dados/lotes-onda1-6..11.json`, `lote-estado-01`, `lote-folha-22..27`, `docs/PARIDADE-ETAPA06-LOTES6..11.json`. O HUB (itens 29–30) descreve esse trabalho como feito; aqui só existem lotes 01–21 (principal ~8,7 MB). Restaurar do último backup completo ou refazer pelas receitas dos itens 29–30.

## 5. Não executado
e2e e paridade em Chromium; `collectstatic`; deploy; instalação real em Android/iPhone/Windows/Quest; sessão longa de jogo sob CSP enforce.

## 6. Pendências
Alta: restaurar passadas 6–11; deploy (`docs/DEPLOY.md`, `DJANGO_DEBUG=0 collectstatic` a cada deploy). Média: validar `/instalar/` em aparelhos reais; decidir `PWA_START_URL`; vendorizar BufferGeometryUtils e onnxruntime-web (tirar CDNs da CSP); observar CSP em report-only antes de enforce. Baixa: APK Android; ligar `/instalar/` ao menu do portal.

## 7. Como retomar
`pip install "django>=5.2,<5.3" "whitenoise[brotli]>=6.9,<7" gunicorn playwright` · `npm i acorn acorn-walk` · `export ACORN_DIR=<dir>/node_modules` · `python manage.py test` (~5,5 min; rodar em segundo plano com `setsid nohup`). Não alterar `/jogo/`, o gerador sem testar, nem a CSP.

## 8. Prompt de retomada (copiar para outro chat/IA)
> Continue o Horizonte do Conhecimento (Django 5.2). Leia `MIGRACAO-STATUS.md` v35 (itens 17–37) e `CHECKPOINT-CONSOLIDACAO-V35.md`. O pacote tem lotes 01–21; as passadas 6–11 (`lote-estado-01`, `lote-folha-22..27`) foram feitas antes mas os arquivos estão ausentes: peça-os ao criador ou refaça conforme itens 29–30 (`tools/analisar_estado.mjs`, `tools/planejar_lotes.mjs` com `PERMITE_DEP=1`). Depois, Etapa 6 corte 16 / decisão M6 vs M8, validar paridade (`tools/medir_paridade.py`) e e2e (`testes_e2e/`) a cada passo. Rotas PWA em `config/urls.py` e `config/pwa.py`; deploy em `docs/DEPLOY.md`. Nunca alterar `/jogo/`.

## 9. Declaração
HUB atualizado: sim (v35) · Checkpoint: sim · Prompt de retomada: sim · Risco de limite: não
