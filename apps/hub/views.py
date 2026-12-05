"""View do jogo.

O HTML original tem 31 MB e contém sequências como `{{` e `{%` dentro do
código JavaScript. Por isso ele é entregue com FileResponse, byte a byte,
sem passar pelo motor de templates. Não alterar o arquivo original.
"""
from django.conf import settings
from django.http import FileResponse, Http404
from django.views.decorators.http import require_GET


@require_GET
def jogo(request):
    caminho = settings.JOGO_ORIGINAL_PATH
    if not caminho.is_file():
        raise Http404("Arquivo do jogo não encontrado.")
    resposta = FileResponse(open(caminho, "rb"), content_type="text/html; charset=utf-8")
    # Revalidação: o arquivo é grande e imutável por etapa; ETag fica para a Etapa M7.
    resposta["Cache-Control"] = "no-cache"
    resposta["X-Content-Type-Options"] = "nosniff"
    return resposta


@require_GET
def jogo_modular(request):
    """Versão modular (Onda 0 da M3): HTML esqueleto + arquivos em /static/jogo/.

    Gerada por tools/gerar_jogo_modular.py. Convive com /jogo/ (original) até
    a paridade completa ser provada.
    """
    caminho = settings.BASE_DIR / "apps" / "hub" / "jogo_modular" / "index.html"
    if not caminho.is_file():
        raise Http404("HTML modular não gerado. Rode tools/gerar_jogo_modular.py.")
    resposta = FileResponse(open(caminho, "rb"), content_type="text/html; charset=utf-8")
    resposta["Cache-Control"] = "no-cache"
    resposta["X-Content-Type-Options"] = "nosniff"
    return resposta
