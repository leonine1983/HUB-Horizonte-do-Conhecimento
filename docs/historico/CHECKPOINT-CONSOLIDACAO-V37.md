# CHECKPOINT DE CONTINUIDADE — v37 (Etapa 7 fechada, Onda 1 pausada)

## 0. Identificação
Etapa 7 (M6/M7, carregamento) fechada por medição · Anterior: v36 · Próxima: Etapa 8 / M8 (validar deploy) · Risco de limite: não

## 1. REGISTRO OBRIGATÓRIO PARA OS PRÓXIMOS CHATS
No início de TODO chat, rodar `sh tools/verificar_arquivos_ausentes.sh` e perguntar/verificar se o criador enviou os arquivos da Etapa 6 (passadas 6–11): `dados/lotes-onda1-6..11.json`, `lote-estado-01`, `lote-folha-22..27`, `docs/PARIDADE-ETAPA06-LOTES6..11.json`. Conferidos em v36 nos uploads (5 zips + MDs): NÃO estão lá. Decisão do criador: pular para a Etapa 7; não refazer sem autorização.

## 2. Resumo
Horizonte do Conhecimento (Three.js r185) em Django 5.2. Rotas: `/` · `/jogo/` (original imutável, sha256 `5caf5322…8bf53`) · `/jogo-modular/` · `/instalar/` · `/quest/`.

## 3. Feito
v36: PNGs do jogo e das prévias. v37: medição de rede do boot (música não baixa no boot; só 2 efeitos na entrada), item 40 no HUB, script de verificação, aviso fixo no topo do HUB. Nenhum código do jogo alterado.

## 4. Não executado
`manage.py test` (sem Django, sem rede), paridade/e2e novos, collectstatic, deploy, aparelhos reais, GPU real.

## 5. Pendências
Alta: verificar arquivos ausentes (item 1); Etapa 8: deploy conforme `docs/DEPLOY.md`. Média: `/instalar/` em aparelhos; `PWA_START_URL`; vendorizar BufferGeometryUtils/onnxruntime-web; CSP report-only→enforce. Baixa: APK; link no menu do portal; cache com hash.

## 6. Como retomar
`pip install "django>=5.2,<5.3" "whitenoise[brotli]>=6.9,<7" gunicorn playwright` · `npm i acorn acorn-walk` · `export ACORN_DIR=<dir>/node_modules` · `python manage.py test` (~5,5 min, segundo plano). Não alterar `/jogo/`, o gerador sem testar, nem a CSP.

## 7. Prompt de retomada
> Continue o Horizonte do Conhecimento (Django 5.2). Leia `MIGRACAO-STATUS.md` v37 e `CHECKPOINT-CONSOLIDACAO-V37.md`. PRIMEIRO rode `sh tools/verificar_arquivos_ausentes.sh` e avise o criador se as passadas 6–11 da Etapa 6 seguem ausentes. Etapa 7 está fechada (medida); siga para a Etapa 8/M8: validar `docs/DEPLOY.md`, `DJANGO_DEBUG=0 collectstatic`, `/instalar/` em aparelhos. Nunca alterar `/jogo/`.

## 8. Declaração
HUB atualizado: sim (v37) · Checkpoint: sim · Prompt de retomada: sim · Risco de limite: não
