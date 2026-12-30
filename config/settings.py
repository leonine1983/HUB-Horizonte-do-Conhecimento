"""Configurações do Horizonte do Conhecimento (Etapa 2).

Simples de propósito: a separação por ambiente (dev/prod, CSP, rate limit)
entra na Etapa M8. Variáveis de ambiente já são respeitadas aqui.
"""
import os
from pathlib import Path

from .contato import ler_email, ler_redes, ler_telefone

BASE_DIR = Path(__file__).resolve().parent.parent

DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-inseguro-troque-em-producao")
if not DEBUG and SECRET_KEY.startswith("dev-inseguro"):
    raise RuntimeError("Defina DJANGO_SECRET_KEY em produção.")
DOMINIO_PUBLICO = "horizonte-conhecimento.cauans.solutions.icu"  # um único domínio: usado no SEO
DOMINIO_HOSPEDAGEM = "app-producao-hubhorizontedoco-zfex.hospedagemelastica.com.br"
# Domínio liberado pelo criador (2026-12-15) para o multiplayer: hosts, CSRF e WebSocket (wss) na CSP do jogo.
DOMINIO_MULTIPLAYER = "horizonte-conhecimento.cauans-solutions.icu"
_PUBLICOS = (DOMINIO_PUBLICO, DOMINIO_HOSPEDAGEM, DOMINIO_MULTIPLAYER)
ALLOWED_HOSTS = [h for h in os.environ.get("DJANGO_ALLOWED_HOSTS", ",".join(("localhost", "127.0.0.1", "testserver", *_PUBLICOS))).split(",") if h]
CSRF_TRUSTED_ORIGINS = [o for o in os.environ.get("DJANGO_CSRF_TRUSTED_ORIGINS", ",".join(f"https://{h}" for h in _PUBLICOS)).split(",") if o]

INSTALLED_APPS = [
    "django.contrib.staticfiles",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    "allauth.socialaccount.providers.facebook",
    "apps.hub",
    "apps.site_publico",
    "apps.contas",
    "apps.perfil",
    "apps.multiplayer",
    "django.contrib.admin",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",  # M7: estáticos com gzip/brotli pré-comprimidos + ETag/Last-Modified
    "django.middleware.gzip.GZipMiddleware",  # M7: HTML/JSON dinâmicos
    "config.seguranca.SegurancaMiddleware",  # M8: CSP (modo por env) + Permissions-Policy
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",  # M8: sem formulários hoje; pronto para as contas (etapas futuras)
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "allauth.account.middleware.AccountMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",  # M8: aplica X_FRAME_OPTIONS
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {"context_processors": ["django.template.context_processors.request", "apps.site_publico.seo.contexto", "django.contrib.auth.context_processors.auth", "django.contrib.messages.context_processors.messages"]},
    }
]

WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {
    "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": os.environ.get("DJANGO_DB_PATH") or BASE_DIR / "db.sqlite3"}
}
# Multiplayer (Etapa 1): DATABASE_URL (postgres://usuario:senha@host:porta/banco) troca o SQLite por PostgreSQL.
# Sem DATABASE_URL nada muda (desenvolvimento e testes continuam em SQLite).
_URL_BANCO = os.environ.get("DATABASE_URL", "")
if _URL_BANCO:
    from urllib.parse import unquote, urlparse
    _u = urlparse(_URL_BANCO)
    if _u.scheme not in ("postgres", "postgresql"):
        raise RuntimeError("DATABASE_URL deve começar com postgres:// ou postgresql://")
    DATABASES["default"] = {
        "ENGINE": "django.db.backends.postgresql", "NAME": unquote(_u.path.lstrip("/")), "USER": unquote(_u.username or ""),
        "PASSWORD": unquote(_u.password or ""), "HOST": _u.hostname or "", "PORT": str(_u.port or ""),
        "CONN_MAX_AGE": int(os.environ.get("DJANGO_CONN_MAX_AGE", "60")), "CONN_HEALTH_CHECKS": True,
    }

# Multiplayer (Etapa 1): camada de canais. REDIS_URL liga o Redis; sem ele, camada em memória (um processo só: dev e testes).
_URL_REDIS = os.environ.get("REDIS_URL", "")
if _URL_REDIS:
    CHANNEL_LAYERS = {"default": {"BACKEND": "channels_redis.core.RedisChannelLayer", "CONFIG": {"hosts": [_URL_REDIS]}}}
else:
    CHANNEL_LAYERS = {"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}

LANGUAGE_CODE = "pt-br"
TIME_ZONE = "America/Sao_Paulo"
USE_I18N = True
USE_TZ = True

MEDIA_ROOT = os.environ.get("DJANGO_MEDIA_ROOT") or BASE_DIR / "media"  # privado: servido só por views
STATIC_URL = "static/"
# static_leve/ (tools/compactar_jogo.py) tem o código do jogo compactado, nos mesmos endereços; vem antes e por isso é o
# servido. HUB_JOGO_LEVE=0 volta para o código legível de static/jogo (para depurar).
STATICFILES_DIRS = [BASE_DIR / "static"]
if os.environ.get("HUB_JOGO_LEVE", "1") != "0":
    STATICFILES_DIRS.insert(0, BASE_DIR / "static_leve")
STATIC_ROOT = BASE_DIR / "staticfiles"
# M7 (carga): `collectstatic` grava .gz e .br ao lado de cada arquivo comprimível (sem hash no nome: os módulos do jogo
# se importam por caminho relativo). Cache: revalida por ETag (max-age curto); não usar "immutable" sem nome com hash.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"},
}
WHITENOISE_MAX_AGE = int(os.environ.get("DJANGO_STATIC_MAX_AGE", "0" if DEBUG else "3600"))


def _cache_estaticos(headers, path, url):
    """Vendor (three.js etc., versão fixa) e áudio quase nunca mudam: 7 dias (ainda revalida por ETag depois)."""
    if not DEBUG and (url.startswith("/static/jogo/vendor/") or url.startswith("/static/jogo/audio/")):
        headers["Cache-Control"] = "public, max-age=604800"


WHITENOISE_ADD_HEADERS_FUNCTION = _cache_estaticos
WHITENOISE_USE_FINDERS = DEBUG
WHITENOISE_AUTOREFRESH = DEBUG

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Jogo: arquivo original, imutável. Nunca passa pelo motor de templates.
JOGO_ORIGINAL_PATH = BASE_DIR / "jogo_original" / "HUB_ECO_E33_leve.html"
JOGO_ORIGINAL_SHA256 = "5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53"

# --- M8: produção ---------------------------------------------------------------------------------------------------
# Atrás do nginx com TLS: o proxy envia X-Forwarded-Proto. `DJANGO_HTTPS=1` liga redirecionamento, HSTS e cookies seguros.
CSP_MODO = os.environ.get("DJANGO_CSP", "report-only")  # off | report-only | enforce
if os.environ.get("DJANGO_HTTPS", "0") == "1":
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = True
    SECURE_HSTS_SECONDS = int(os.environ.get("DJANGO_HSTS_SECONDS", "3600"))  # subir (31536000) só após validar o TLS
    SECURE_HSTS_INCLUDE_SUBDOMAINS = False  # o domínio está sob cauans.solutions.icu: não forçar HTTPS em subdomínios de terceiros/irmãos
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
SECURE_REFERRER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"  # nenhuma página do projeto é embutida em iframe
SECURE_CONTENT_TYPE_NOSNIFF = True

# --- Etapa 8: contato (página /sobre/) -------------------------------------------------------------------------------
# Contatos institucionais NÃO existem ainda: tudo vazio por padrão (config/contato.py descarta valores inválidos).
CONTATO = {
    "email": ler_email(os.environ.get("DJANGO_CONTATO_EMAIL", "")),
    "telefone": ler_telefone(os.environ.get("DJANGO_CONTATO_TELEFONE", "")),
    "redes": ler_redes(os.environ.get("DJANGO_CONTATO_REDES", "")),  # "Nome=https://...;Outra=https://..."
}
# Quem RECEBE as mensagens do formulário. Vazio = formulário desativado (nada é enviado nem guardado).
CONTATO_DESTINO = ler_email(os.environ.get("DJANGO_CONTATO_DESTINO", "")) or CONTATO["email"]
# Contato público sobre dados e denúncias (HUB-003, R6 e R8), informado pelo responsável em 2026-12-25.
# Separado de CONTATO para não ligar o formulário, que depende de SMTP.
PRIVACIDADE_EMAIL = ler_email(os.environ.get("DJANGO_PRIVACIDADE_EMAIL", "cauans.technology@gmail.com"))
# Atrás do nginx (X-Forwarded-For) o IP real é o ÚLTIMO item da lista; sem proxy confiável usa-se REMOTE_ADDR.
CONTATO_PROXY_CONFIAVEL = os.environ.get("DJANGO_TRUST_PROXY", os.environ.get("DJANGO_HTTPS", "0")) == "1"
CONTATO_LIMITE_POR_IP = int(os.environ.get("DJANGO_CONTATO_LIMITE_IP", "5"))  # tentativas por hora, por IP (guardado só como hash)
CONTATO_LIMITE_GLOBAL = int(os.environ.get("DJANGO_CONTATO_LIMITE_GLOBAL", "100"))  # tentativas por hora, no site todo

# E-mail: em desenvolvimento imprime no terminal; em produção usa SMTP configurado por ambiente.
EMAIL_BACKEND = os.environ.get(
    "DJANGO_EMAIL_BACKEND",
    "django.core.mail.backends.console.EmailBackend" if DEBUG else "django.core.mail.backends.smtp.EmailBackend",
)
EMAIL_HOST = os.environ.get("DJANGO_EMAIL_HOST", "localhost")
EMAIL_PORT = int(os.environ.get("DJANGO_EMAIL_PORT", "587"))
EMAIL_HOST_USER = os.environ.get("DJANGO_EMAIL_USER", "")
EMAIL_HOST_PASSWORD = os.environ.get("DJANGO_EMAIL_PASSWORD", "")
EMAIL_USE_TLS = os.environ.get("DJANGO_EMAIL_TLS", "1") == "1"
EMAIL_TIMEOUT = 10
DEFAULT_FROM_EMAIL = os.environ.get("DJANGO_EMAIL_REMETENTE", "webmaster@localhost")

# --- Etapa 9: SEO ligado por padrão (domínio em DOMINIO_PUBLICO). DJANGO_INDEXAR=0 volta ao modo noindex. ---
INDEXAR = os.environ.get("DJANGO_INDEXAR", "1") == "1"

# --- Login social (django-allauth): só redes sociais, sem senha local ---
AUTHENTICATION_BACKENDS = ["allauth.account.auth_backends.AuthenticationBackend"]
LOGIN_REDIRECT_URL = ACCOUNT_LOGOUT_REDIRECT_URL = "/"
SOCIALACCOUNT_ONLY = True
ACCOUNT_EMAIL_VERIFICATION = "none"
ACCOUNT_DEFAULT_HTTP_PROTOCOL = "http" if DEBUG else "https"


def _provedor(prefixo, escopo):
    """O provedor só aparece quando as duas credenciais existem no ambiente."""
    cid, segredo = os.environ.get(f"{prefixo}_CLIENT_ID", ""), os.environ.get(f"{prefixo}_SECRET", "")
    return {"SCOPE": escopo, "APPS": [{"client_id": cid, "secret": segredo}] if cid and segredo else []}


SOCIALACCOUNT_PROVIDERS = {
    "google": _provedor("GOOGLE", ["profile", "email"]),
    "facebook": _provedor("FACEBOOK", ["public_profile", "email"]),
}

# --- Contas próprias: versão do texto aceito no cadastro e painel de gestão ---
# TROCAR esta versão sempre que o texto legal mudar. O texto atual é PROVISÓRIO (aguarda revisão do criador/jurídico).
TERMOS_VERSAO = os.environ.get("DJANGO_TERMOS_VERSAO", "2026-12-14-provisoria")
# Pede o aceite às contas que não aceitaram TERMOS_VERSAO. Ligar só depois de revisar os textos.
EXIGIR_ACEITE = os.environ.get("DJANGO_EXIGIR_ACEITE", "0") == "1"
# Caminho do painel (obscuridade não é segurança: o acesso real é por equipe + permissão).
GESTAO_URL = os.environ.get("DJANGO_GESTAO_URL", "gestao").strip("/") + "/"

# --- Cadastro próprio (substitui o modo "só social") ---
SOCIALACCOUNT_ONLY = False
ACCOUNT_LOGIN_METHODS = {"username", "email"}
ACCOUNT_SIGNUP_FIELDS = ["username*", "email*", "password1*", "password2*"]
ACCOUNT_SIGNUP_FORM_CLASS = "apps.site_publico.forms_conta.CadastroForm"
ACCOUNT_UNIQUE_EMAIL = True
ACCOUNT_USERNAME_MIN_LENGTH = 3
ACCOUNT_PREVENT_ENUMERATION = True
# none | optional | mandatory. Só ligar depois de validar o SMTP.
ACCOUNT_EMAIL_VERIFICATION = os.environ.get("DJANGO_EMAIL_VERIFICACAO", "none")
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

ACCOUNT_ADAPTER = "apps.site_publico.adapters.ContaAdapter"
