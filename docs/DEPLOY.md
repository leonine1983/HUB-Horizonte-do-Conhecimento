# DEPLOY — Horizonte do Conhecimento (M8)

Domínio: `horizonte-conhecimento.cauans.solutions.icu` · contato: `cauans.technology@gmail.com`.
Arquivos: `deploy/gunicorn.conf.py`, `deploy/nginx-horizonte.conf`, `deploy/horizonte.service`, `deploy/env.example`, `Dockerfile`, `docker-compose.yml`.
**Nada disto foi executado num servidor real** (só gunicorn local com HTTPS simulado por `X-Forwarded-Proto`); validar na primeira instalação.

## A) VPS (systemd + nginx + certbot)
1. DNS: registro A/AAAA de `horizonte-conhecimento.cauans.solutions.icu` para o IP do servidor.
2. `useradd -r horizonte`; código em `/srv/horizonte_conhecimento`; `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`.
3. `cp deploy/env.example /etc/horizonte.env` e preencher (`DJANGO_SECRET_KEY` longa e aleatória). `chmod 600`.
4. `set -a; . /etc/horizonte.env; set +a; .venv/bin/python manage.py collectstatic --noinput` **a cada deploy** (gera `.br/.gz`).
5. `cp deploy/horizonte.service /etc/systemd/system/` → `systemctl enable --now horizonte`.
6. nginx: `cp deploy/nginx-horizonte.conf /etc/nginx/sites-available/horizonte-conhecimento`; `certbot certonly --webroot -w /var/www/certbot -d horizonte-conhecimento.cauans.solutions.icu`; `nginx -t && systemctl reload nginx`.
7. Em `/etc/horizonte.env`: `DJANGO_HTTPS=1` só depois do TLS ok; HSTS começa em 3600 s e sobe (31536000) após alguns dias sem problemas; `DJANGO_CSP=report-only` → `enforce` depois de observar.

## B) Docker
`cp deploy/env.example .env` (ajustar) · `docker compose up -d --build` · proxy TLS por fora apontando para `127.0.0.1:8000`.

## Verificações pós-deploy
`curl -sI -H 'Accept-Encoding: br' https://horizonte-conhecimento.cauans.solutions.icu/static/jogo/js/modulo-principal.js` → `content-encoding: br` (~1,8 MB) · `curl -sI http://…/` → 301 para https · `Strict-Transport-Security` presente · `/jogo-modular/` abre e o console não mostra "violates the following Content Security Policy".

## Pendências conhecidas
- Banco/sessões: o projeto ainda não usa banco (etapas de contas/salvamento vêm depois); `db.sqlite3` não é necessário hoje.
- Logs/monitoramento, backup e atualização de dependências ainda sem processo definido.
- Vendorizar `BufferGeometryUtils` e `onnxruntime-web` (ver `docs/CSP-M8.md`).
