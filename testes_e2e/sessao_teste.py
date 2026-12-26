# Cria a conta local "teste_e2e" e imprime o cookie de sessão. Só funciona com DEBUG ligado.
# Uso (na raiz): export HUB_SESSIONID=$(python manage.py shell --no-imports < testes_e2e/sessao_teste.py)
from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import Client

if not settings.DEBUG:
    raise SystemExit("Só em desenvolvimento (DJANGO_DEBUG=1).")
usuario, _ = get_user_model().objects.get_or_create(username="teste_e2e")
cliente = Client()
cliente.force_login(usuario)
print(cliente.cookies[settings.SESSION_COOKIE_NAME].value)
