"""Etapa 9: SEO. Ligado por padrão (DJANGO_INDEXAR=1). Com DJANGO_INDEXAR=0: site em `noindex`, robots bloqueia, sitemap não existe.
Com DJANGO_INDEXAR=1: canonical, og:url, og:image, JSON-LD, robots liberado e sitemap.xml (usa settings.DOMINIO_PUBLICO)."""
import json

from django.conf import settings
from django.http import Http404, HttpResponse
from django.urls import reverse
from django.views.decorators.http import require_GET

ROTAS_SITEMAP = ("site_publico:inicio", "site_publico:sobre", "site_publico:privacidade", "site_publico:regras")


def _base():
    return f"https://{settings.DOMINIO_PUBLICO}"


def contexto(request):
    if not settings.INDEXAR:
        return {"seo": {"indexar": False}}
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": "Horizonte do Conhecimento",
          "url": _base() + "/", "inLanguage": "pt-BR"}
    # "<" escapado: o bloco nunca fecha a tag <script> por engano.
    return {"seo": {"indexar": True, "base": _base(), "canonica": _base() + request.path,
                    "ld": json.dumps(ld, ensure_ascii=False).replace("<", "\\u003c")}}


@require_GET
def robots(request):
    if not settings.INDEXAR:
        txt = "User-agent: *\nDisallow: /\n"
    else:
        txt = (f"User-agent: *\nDisallow: /jogo-modular/\nAllow: /\n\nSitemap: {_base()}{reverse('site_publico:sitemap')}\n")
    return HttpResponse(txt, content_type="text/plain; charset=utf-8")


@require_GET
def sitemap(request):
    if not settings.INDEXAR:
        raise Http404
    urls = "".join(f"<url><loc>{_base()}{reverse(r)}</loc></url>" for r in ROTAS_SITEMAP)
    return HttpResponse('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                        f"{urls}</urlset>", content_type="application/xml; charset=utf-8")
