"""gunicorn (M8). Variáveis: GUNICORN_BIND (padrão 127.0.0.1:8000), GUNICORN_WORKERS."""
import multiprocessing
import os

bind = os.environ.get("GUNICORN_BIND", "127.0.0.1:8000")
workers = int(os.environ.get("GUNICORN_WORKERS", max(2, min(4, multiprocessing.cpu_count()))))
threads = 2
timeout = 60            # /jogo/ (15 MB) em conexão lenta usa streaming; 60 s evita matar download legítimo
graceful_timeout = 30
keepalive = 5
max_requests = 2000     # recicla workers (vazamento lento) sem derrubar o serviço
max_requests_jitter = 200
accesslog = "-"
errorlog = "-"
forwarded_allow_ips = os.environ.get("GUNICORN_FORWARDED_ALLOW_IPS", "127.0.0.1")  # só confia no X-Forwarded-* do nginx local
