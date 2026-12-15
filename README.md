# Horizonte do Conhecimento — projeto Django

Estado (verificado em 2026-12-08): `manage.py check` limpo e **144 testes OK**. Portal imersivo (`/`, `/sobre/`) com Home imersiva etapas 1–8 concluídas e 9 parcial; `/jogo/` serve o HTML original byte a byte; `/jogo-modular/` serve a versão modular gerada (modularização na Etapa 6, pausada). Detalhes em `docs/CHECKPOINT.md`.

**2026-12-12:** o jogo exige login e os saves são por conta. Ver `docs/HUB.md`.

## Documentação de continuidade (comece aqui)
- `docs/CHECKPOINT.md` — estado real, pendências, prompt de retomada
- `docs/CONTROLE_DE_ETAPAS.md` — 10 macroetapas + trilhas existentes
- `docs/REGISTRO_TESTES.md` — testes executados e não executados
- `docs/FEEDBACK_EVOLUCAO.md` — ganhos por ciclo
- `docs/SEGURANCA.md` — verificações de segurança e riscos abertos
- `docs/PROMPT_MESTRE_MULTIPLAYER.md` e `docs/ARQUITETURA_MULTIPLAYER.md` — frente multiplayer (plano em 10 etapas e arquitetura; Etapa 0)
- `docs/historico/` — checkpoints antigos (índice em `INDEX.md`); `MIGRACAO-STATUS.md` e `CHANGELOG.md` seguem na raiz

## Executar
```
pip install -r requirements.txt
python manage.py check
python manage.py test
python manage.py runserver        # http://127.0.0.1:8000/  e  /jogo/
```
Produção: defina `DJANGO_DEBUG=0`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS` (endurecimento completo na Etapa M8).

## Regenerar a versão modular
```
python tools/gerar_jogo_modular.py   # lê jogo_original/, escreve static/jogo/ e apps/hub/jogo_modular/
```
Não edite `static/jogo/` nem `jogo_modular/` à mão: são gerados (hash no `manifesto.json`).

## Paridade original x modular (Chromium)
```
cd testes_e2e && npm i && node paridade_jogo.mjs http://127.0.0.1:8000/jogo/ http://127.0.0.1:8000/jogo-modular/ ../apps/hub/jogo_modular/manifesto.json
```

## Portal (Chromium)
```
cd testes_e2e && npm i && node portal_carrossel.mjs http://127.0.0.1:8000/ [captura.png]
node capturar_jogo.mjs http://127.0.0.1:8000/jogo-modular/ saida.png   # captura real do menu
```

## Teste de carga no Chromium
```
cd testes_e2e && npm i && node carga_jogo.mjs http://127.0.0.1:8000/jogo/
```
Saída esperada: status 200, 82 scripts (1 módulo), THREE r185, 7 canvas. Mensagens conhecidas e pré-existentes: 2 CDNs de `BufferGeometryUtils` (sem rede) e 3 HEAD 404 em `audio/voices/...` (vozes locais opcionais).

## Estrutura
- `config/` settings, urls, wsgi/asgi
- `apps/hub/` views do jogo (`FileResponse`, sem templates), `jogo_modular/` (gerado) + testes
- `tools/` gerador da Onda 0
- `static/jogo/` arquivos extraídos (gerados)
- `apps/site_publico/` portal (Home e `/sobre/`), testes em `tests/`
- `templates/base_portal.html` base do portal; `static/portal/` CSS/JS/imagens do portal
- `jogo_original/` HTML imutável (sha256 em `settings.JOGO_ORIGINAL_SHA256`)
- `docs/etapa01/` documentos e scripts da auditoria
- `testes_e2e/` Playwright + Chromium
