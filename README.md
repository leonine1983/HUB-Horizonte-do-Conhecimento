# Horizonte do Conhecimento — projeto Django

Portal (`/`, `/sobre/`), jogo com login (os botões abrem `/jogo-modular/`, gerado; `/jogo/` serve o original), contas, perfil, saves por conta e fundação do multiplayer (`/ws/`, ainda não implantada). Estado atual em `docs/CHECKPOINT.md`.

## Documentação de continuidade (comece aqui)
- `docs/CHECKPOINT.md` — estado comprovado e próxima ação
- `docs/CONTROLE_DE_ETAPAS.md` — painel de entregas e etapas (HUB-001…)
- `docs/continuacao/` — um prompt de retomada por etapa
- `docs/REGISTRO_TESTES.md` · `docs/SEGURANCA.md` · `docs/FEEDBACK_EVOLUCAO.md`
- `docs/PROMPT_MESTRE_MULTIPLAYER.md` e `docs/ARQUITETURA_MULTIPLAYER.md` — frente multiplayer
- `docs/historico/` — registros anteriores (índice em `INDEX.md`)

**Atenção:** o jogo exige login. A paridade e o teste de carga aceitam a sessão em `HUB_SESSIONID` (abaixo); os demais scripts ainda não autenticam (etapa HUB-013).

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
# na raiz, com o runserver ligado: cria a conta local teste_e2e e imprime o cookie (só com DEBUG)
export HUB_SESSIONID=$(python manage.py shell --no-imports < testes_e2e/sessao_teste.py)
cd testes_e2e && npm i && node paridade_jogo.mjs http://127.0.0.1:8000/jogo/ http://127.0.0.1:8000/jogo-modular/ ../apps/hub/jogo_modular/manifesto.json
```

## Portal (Chromium)
```
cd testes_e2e && npm i && node portal_carrossel.mjs http://127.0.0.1:8000/ [captura.png]
node capturar_jogo.mjs http://127.0.0.1:8000/jogo-modular/ saida.png   # captura real do menu
```

## Teste de carga no Chromium
```
export HUB_SESSIONID=$(python manage.py shell --no-imports < testes_e2e/sessao_teste.py)
cd testes_e2e && npm i && node carga_jogo.mjs http://127.0.0.1:8000/jogo/
```
Informa o tempo até poder jogar, os bytes baixados, os maiores arquivos e os erros. Os 404 de `audio/voices/` (vozes opcionais) são ignorados.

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
