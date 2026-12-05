"""Atalho instalável (PWA) para Meta Quest / Horizon OS e qualquer navegador Chromium.

Rotas (ver config/urls.py):  /instalar/  ·  /quest/  ·  /manifest-horizonte.webmanifest  ·  /sw-horizonte.js  ·  /.well-known/assetlinks.json
Configuração opcional em settings/env:
  PWA_START_URL        (padrão "/jogo-modular/")  página que o atalho abre
  DJANGO_TWA_PACKAGE   id do pacote Android do APK (ex.: br.com.cauans.horizonte)   ┐ só para o APK de Biblioteca
  DJANGO_TWA_SHA256    impressão SHA-256 da chave de assinatura do APK            ┘ (Digital Asset Links)
"""
import json
import os
from functools import lru_cache
from pathlib import Path

from django.conf import settings
from django.http import HttpResponse, JsonResponse
from django.shortcuts import render
from django.templatetags.static import static
from django.views.decorators.http import require_GET

NOME = "Horizonte do Conhecimento"
COR_FUNDO = "#0b1020"
COR_TEMA = "#0b1020"


def _start():
    return getattr(settings, "PWA_START_URL", "/jogo-modular/")


@require_GET
def manifesto(request):
    dados = {
        "id": "/jogo-horizonte",
        "name": NOME,
        "short_name": "Horizonte",
        "description": "Jogo educacional 3D em realidade virtual e no navegador, alinhado à BNCC.",
        "prefer_related_applications": False,
        "lang": "pt-BR",
        "dir": "ltr",
        "start_url": _start() + ("&" if "?" in _start() else "?") + "origem=atalho",
        "scope": "/",
        "display": "standalone",
        "orientation": "any",
        "background_color": COR_FUNDO,
        "theme_color": COR_TEMA,
        "categories": ["education", "games"],
        "icons": [
            {"src": static("portal/img/pwa/icon-192.png"), "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": static("portal/img/pwa/icon-512.png"), "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": static("portal/img/pwa/icon-512-maskable.png"), "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }
    r = HttpResponse(json.dumps(dados, ensure_ascii=False), content_type="application/manifest+json; charset=utf-8")
    r["Cache-Control"] = "public, max-age=3600"
    return r


@lru_cache(maxsize=1)
def _sw():
    return (Path(__file__).with_name("sw_horizonte.js")).read_text(encoding="utf-8")


@require_GET
def service_worker(request):
    r = HttpResponse(_sw(), content_type="text/javascript; charset=utf-8")
    r["Cache-Control"] = "no-cache"  # o navegador precisa revalidar o SW a cada visita
    r["Service-Worker-Allowed"] = "/"
    return r


@require_GET
def assetlinks(request):
    pacote = os.environ.get("DJANGO_TWA_PACKAGE", "")
    sha = os.environ.get("DJANGO_TWA_SHA256", "")
    dados = []
    if pacote and sha:
        dados = [{"relation": ["delegate_permission/common.handle_all_urls"],
                  "target": {"namespace": "android_app", "package_name": pacote, "sha256_cert_fingerprints": [sha]}}]
    r = JsonResponse(dados, safe=False)
    r["Cache-Control"] = "public, max-age=300"
    return r


@require_GET
def pagina_quest(request):
    return render(request, "pwa/instalar_quest.html", {
        "url_pagina": request.build_absolute_uri("/quest/"),
        "url_jogo": request.build_absolute_uri(_start()),
    })


@require_GET
def pagina_instalar(request):
    """Página única de instalação: Android, iPhone/iPad, Windows (e computador) e Meta Quest."""
    return render(request, "pwa/instalar.html", {
        "url_pagina": request.build_absolute_uri("/instalar/"),
        "url_jogo": request.build_absolute_uri(_start()),
    })
