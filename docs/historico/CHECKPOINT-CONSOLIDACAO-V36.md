# CHECKPOINT DE CONTINUIDADE — v36 (verificação + prévias PNG)

## 0. Identificação
Etapa 6 (M5, Onda 1) em pausa · Anterior: v35 consolidação · Próxima: restaurar passadas 6–11 (ou refazer pelos itens 29–30) · Risco de limite: não

## 1. Resumo
Horizonte do Conhecimento (Three.js r185) em Django 5.2 + portal. Rotas: `/` · `/jogo/` (original imutável, sha256 `5caf5322…8bf53`) · `/jogo-modular/` · `/instalar/` · `/quest/`.

## 2. Feito nesta sessão
Conferida a lacuna: faltam `dados/lotes-onda1-6..11.json`, `lote-estado-01`, `lote-folha-22..27`, `docs/PARIDADE-ETAPA06-LOTES6..11.json`. Gerados PNGs em `previa/`: `previa-instalar.png`, `previa-instalar-mobile.png`, `previa-instalar-quest.png`. HUB (`MIGRACAO-STATUS.md`) → v36, item 38. Nenhum código do jogo alterado.

Capturas do jogo (original e modular, menu, mundo central, Arena) em `previa/jogo-*.png`; modular sem erros de página no boot.

## 3. Não executado
`manage.py test` (sem Django aqui, sem rede), e2e/paridade, collectstatic, deploy, instalação real em aparelhos.

## 4. Pendências
Alta: restaurar passadas 6–11 do último backup completo (ou refazer: `tools/analisar_estado.mjs` com `PLANO=dados/lotes-onda1-6.json NOME=lote-estado-01`, depois `tools/planejar_lotes.mjs` com `PERMITE_DEP=1`, 500/110000); deploy. Média: validar `/instalar/` em aparelhos; `PWA_START_URL`; vendorizar BufferGeometryUtils/onnxruntime-web; CSP report-only antes de enforce. Baixa: APK; link no menu do portal.

## 5. Como retomar
`pip install "django>=5.2,<5.3" "whitenoise[brotli]>=6.9,<7" gunicorn playwright` · `npm i acorn acorn-walk` · `export ACORN_DIR=<dir>/node_modules` · `python manage.py test` (~5,5 min, em segundo plano). Não alterar `/jogo/`, o gerador sem testar, nem a CSP.

## 6. Prompt de retomada
> Continue o Horizonte do Conhecimento (Django 5.2). Leia `MIGRACAO-STATUS.md` v36 (itens 17–38) e `CHECKPOINT-CONSOLIDACAO-V36.md`. O pacote tem lotes 01–21; as passadas 6–11 existem só descritas (itens 29–30): peça os arquivos ao criador ou refaça. Depois, Etapa 6 corte 16 / decisão M6 vs M8; validar com `tools/medir_paridade.py` e `testes_e2e/` a cada passo. Nunca alterar `/jogo/`.

## 7. Declaração
HUB atualizado: sim (v36) · Checkpoint: sim · Prompt de retomada: sim · Risco de limite: não
