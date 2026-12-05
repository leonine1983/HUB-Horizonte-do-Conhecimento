"""Etapa 8: defesas do formulário de contato. Sem serviços externos, sem cookies de sessão, sem guardar IP.

- token assinado com horário (django.core.signing): barra envio instantâneo (robô) e formulário velho demais;
- limite por IP e global, por hora, em cache (o IP vira hash salgado com a SECRET_KEY; nunca é gravado);
- honeypot: campo oculto tratado na view.
Limitação: o cache padrão é por processo (LocMem). Com vários workers do gunicorn o limite vale por worker; o nginx
(deploy/nginx-horizonte.conf) aplica um limite por IP à frente. Trocar por cache compartilhado se o volume exigir.
"""
import hashlib
import time

from django.conf import settings
from django.core import signing
from django.core.cache import cache

SAL = "site_publico.contato.v1"
IDADE_MINIMA = 3        # segundos: menos que isso = envio automático
IDADE_MAXIMA = 2 * 3600  # 2 h: formulário expirado
JANELA = 3600


def novo_token() -> str:
    return signing.TimestampSigner(salt=SAL).sign(str(int(time.time())))


def checar_token(token: str, agora=None):
    """Retorna (ok, motivo) com motivo em {'ok', 'invalido', 'expirado', 'rapido'}."""
    agora = time.time() if agora is None else agora
    try:
        valor = signing.TimestampSigner(salt=SAL).unsign(token or "", max_age=IDADE_MAXIMA + 60)
        emitido = int(valor)
    except signing.SignatureExpired:
        return False, "expirado"
    except (signing.BadSignature, ValueError):
        return False, "invalido"
    idade = agora - emitido
    if idade > IDADE_MAXIMA:
        return False, "expirado"
    if idade < IDADE_MINIMA:
        return False, "rapido"
    return True, "ok"


def ip_cliente(request) -> str:
    if getattr(settings, "CONTATO_PROXY_CONFIAVEL", False):
        xff = request.META.get("HTTP_X_FORWARDED_FOR", "")
        if xff:
            return xff.split(",")[-1].strip()[:64]  # o último item é o que o nginx viu (o cliente não controla)
    return (request.META.get("REMOTE_ADDR") or "")[:64]


def _contar(chave: str) -> int:
    cache.add(chave, 0, JANELA)
    try:
        return cache.incr(chave)
    except ValueError:  # expirou entre o add e o incr
        cache.set(chave, 1, JANELA)
        return 1


def registrar_tentativa(request) -> bool:
    """Conta a tentativa. True = dentro do limite; False = bloquear (429)."""
    hash_ip = hashlib.sha256(f"{settings.SECRET_KEY}|{ip_cliente(request)}".encode()).hexdigest()[:32]
    por_ip = _contar(f"contato:ip:{hash_ip}")
    global_ = _contar("contato:global")
    return por_ip <= settings.CONTATO_LIMITE_POR_IP and global_ <= settings.CONTATO_LIMITE_GLOBAL
