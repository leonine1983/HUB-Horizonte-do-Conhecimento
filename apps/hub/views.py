"""View do jogo.

O HTML original tem 31 MB e contém sequências como `{{` e `{%` dentro do
código JavaScript. Por isso ele é entregue com FileResponse, byte a byte,
sem passar pelo motor de templates. Não alterar o arquivo original.
"""
import re

from django.conf import settings
from django.contrib.auth.decorators import login_required
from django.http import Http404, StreamingHttpResponse
from django.middleware.csrf import get_token
from django.template.loader import render_to_string
from django.shortcuts import redirect
from django.templatetags.static import static
from django.urls import reverse
from django.utils.html import format_html, json_script
from django.utils.safestring import mark_safe
from django.views.decorators.http import require_GET

from apps.contas.aceite import exige_aceite
from apps.perfil.barra import contexto_barra

from .importmap import conteudo_importmap
from .saves import dados_do_usuario


def _entregar(request, caminho):
    """Envia o HTML do jogo com o bloco da conta logo após <head>. O arquivo em disco não muda."""
    arquivo = open(caminho, "rb")
    inicio = arquivo.read(65536)
    m = re.search(rb"<head[^>]*>", inicio, re.I)
    corte = m.end() if m else 0
    u = request.user
    cfg = {"usuario": u.pk, "nome": u.get_full_name() or u.email or u.get_username(), "csrf": get_token(request),
           "url": reverse("hub:salvar"), "sair": reverse("account_logout"), "saves": dados_do_usuario(u),
           "barra": {"html": render_to_string("perfil/_barra.html", {"barra": contexto_barra(request)}, request),
                     "css": static("conta/barra.css"), "js": static("conta/barra.js")}}
    # O mapa de importação precisa vir antes de qualquer módulo; desempenho.js, antes do jogo criar materiais.
    bloco = (format_html('<script type="importmap">{}</script>', mark_safe(conteudo_importmap()))
             + format_html('<script src="{}"></script>', static("conta/desempenho.js"))
             + json_script(cfg, "hz-conta") + format_html('<script src="{}"></script>', static("conta/saves.js")))
    if request.GET.get("fase") == "rio":  # fase de teste: só com o endereço próprio
        bloco += format_html('<script src="{}"></script>', static("conta/fase-rio.js"))
    bloco = bloco.encode()

    def partes():
        with arquivo:
            yield inicio[:corte]
            yield bloco
            yield inicio[corte:]
            yield from iter(lambda: arquivo.read(65536), b"")

    r = StreamingHttpResponse(partes(), content_type="text/html; charset=utf-8")
    r["Cache-Control"] = "private, no-store"
    r["X-Content-Type-Options"] = "nosniff"
    return r


@require_GET
def audio(request, nome):
    """O jogo procura os sons em assets/audio/<id>.mp3, ao lado do endereço dele; os arquivos ficam em static/sons/."""
    if not (settings.BASE_DIR / "static" / "sons" / f"{nome}.mp3").is_file():
        raise Http404("Som ainda não enviado.")
    return redirect(static(f"sons/{nome}.mp3"))


@require_GET
@login_required
@exige_aceite
def jogo(request):
    caminho = settings.JOGO_ORIGINAL_PATH
    if not caminho.is_file():
        raise Http404("Arquivo do jogo não encontrado.")
    return _entregar(request, caminho)


@require_GET
@login_required
@exige_aceite
def jogo_modular(request):
    """Versão modular (Onda 0 da M3): HTML esqueleto + arquivos em /static/jogo/.

    Gerada por tools/gerar_jogo_modular.py. Convive com /jogo/ (original) até
    a paridade completa ser provada.
    """
    caminho = settings.BASE_DIR / "apps" / "hub" / "jogo_modular" / "index.html"
    if not caminho.is_file():
        raise Http404("HTML modular não gerado. Rode tools/gerar_jogo_modular.py.")
    return _entregar(request, caminho)
