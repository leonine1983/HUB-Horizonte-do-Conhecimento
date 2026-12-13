# M8 — imagem simples (gunicorn serve app + estáticos via WhiteNoise). Atrás de um proxy TLS (nginx/Traefik/Caddy).
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN useradd --create-home --uid 10001 app
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN DJANGO_DEBUG=0 DJANGO_SECRET_KEY=build-only python manage.py collectstatic --noinput && chown -R app:app /app
USER app
ENV GUNICORN_BIND=0.0.0.0:8000 DJANGO_DEBUG=0
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request,sys;sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/',timeout=4).status==200 else 1)"
CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi:application -c deploy/gunicorn.conf.py"]
