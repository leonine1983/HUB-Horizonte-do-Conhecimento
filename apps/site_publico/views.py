import json
import logging

from django.conf import settings
from django.core.mail import EmailMessage
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_http_methods

from . import antispam, conteudo
from .forms import ContatoForm

log = logging.getLogger(__name__)


def _fragmentos():
    """Fragmentos do jogo (HISTORIA) + cor de cada um, como dicionários para o template."""
    chaves = ("n", "nome", "reino", "regente", "titulo", "virtude")
    return [dict(zip(chaves, f), cor=cor) for f, cor in zip(conteudo.HISTORIA["fragmentos"], conteudo.CORES_FRAGMENTOS)]


def _menu():
    return [m for m in conteudo.MENU if m["pronta"]]


@require_GET
def inicio(request):
    """Home imersiva. Só dados verificados: ver conteudo.py. O jogo (/jogo/) segue independente."""
    return render(request, "site_publico/home.html", {
        "hero": conteudo.HERO,
        "slides": conteudo.SLIDES_IMERSIVOS,
        "menu": _menu(),
        "reinos": conteudo.REINOS,
        "fragmentos": _fragmentos(),
        "historia": conteudo.HISTORIA,
        "lenda": conteudo.LENDA_PARAGRAFOS,
        "chefes": conteudo.CHEFES,
        "personagens": conteudo.PERSONAGENS + conteudo.CRIATURAS_SANTUARIO,
        "ecos": conteudo.ECOS, "habitantes": conteudo.HABITANTES,
        "aventuras": conteudo.AVENTURAS, "avatar_acoes": conteudo.AVATAR_ACOES, "avatar_recursos": conteudo.AVATAR_RECURSOS,
        "avatar_etapas": conteudo.AVATAR_ETAPAS, "avatar_etapas_json": json.dumps(conteudo.AVATAR_ETAPAS, ensure_ascii=False), "mochila": conteudo.MOCHILA, "mochila_acoes": conteudo.MOCHILA_ACOES,
        "pedagogia": conteudo.PEDAGOGIA, "bncc": conteudo.BNCC_EIXOS, "bncc_nota": conteudo.BNCC_NOTA, "letras": conteudo.LETRAS,
        "progressao": conteudo.PROGRESSAO, "mundo_vivo": conteudo.MUNDO_VIVO, "publico": conteudo.PUBLICO,
        "construcao": conteudo.CONSTRUCAO, "missoes_extras": conteudo.MISSOES_EXTRAS,
        "autor": conteudo.AUTOR,   # rodapé de base_imersivo.html
        # Dados mínimos para a cena 3D (lidos de um <script type="application/json">: compatível com a CSP).
        "dados_cena": {
            "reinos": conteudo.REINOS,
            "fragmentos": _fragmentos(),
        },
    })


# ---------------------------------------------------------------------------------------------------------------------
# Etapa 8: Sobre e contato
# ---------------------------------------------------------------------------------------------------------------------
MSG_INDISPONIVEL = "O envio de mensagens por este formulário ainda não está disponível."


def _contexto_sobre(request, form, *, estado="", erro_geral=""):
    c = settings.CONTATO
    return {
        "menu": _menu(), "autor": conteudo.AUTOR, "pagina_atual": "sobre",
        "sobre": conteudo.SOBRE, "pedagogia": conteudo.PEDAGOGIA, "bncc_nota": conteudo.BNCC_NOTA, "publico": conteudo.PUBLICO,
        "contato": {"email": c["email"], "telefone": c["telefone"], "telefone_href": _tel(c["telefone"]), "redes": c["redes"],
                    "tem_canal": bool(c["email"] or c["telefone"] or c["redes"])},
        "form": form, "form_ativo": bool(settings.CONTATO_DESTINO), "token": _token(request),
        "estado": estado,            # '' | 'enviado' | 'erro' | 'limite' | 'falha'
        "erro_geral": erro_geral,
    }


def _token(request):
    """Reaproveita o token de um POST recém-recusado (para o tempo mínimo não recomeçar); senão emite um novo."""
    atual = request.POST.get("t", "") if request.method == "POST" else ""
    return atual if antispam.checar_token(atual)[1] in ("ok", "rapido") else antispam.novo_token()


def _tel(telefone):
    from config.contato import telefone_href
    return telefone_href(telefone) if telefone else ""


def _enviar(form, destino):
    d = form.cleaned_data
    corpo = (f"Mensagem recebida pelo formulário de contato do site.\n\n"
             f"Nome: {d['nome']}\nE-mail: {d['email']}\nAssunto: {form.rotulo_assunto()}\n"
             f"Data: {timezone.localtime():%d/%m/%Y %H:%M}\n\n{d['mensagem']}\n")
    # Assunto vem de uma lista fixa (nunca de texto digitado): sem injeção de cabeçalho. O e-mail de quem escreve vai em Reply-To.
    EmailMessage(subject=f"[Horizonte do Conhecimento] {form.rotulo_assunto()}", body=corpo, to=[destino],
                 reply_to=[d["email"]]).send(fail_silently=False)


@never_cache
@require_http_methods(["GET", "POST"])
def sobre(request):
    """Página Sobre + formulário. Nada é gravado: a mensagem só é entregue por e-mail ao destino configurado."""
    if request.method == "GET":
        estado = "enviado" if request.GET.get("enviado") == "1" else ""
        return render(request, "site_publico/sobre.html", _contexto_sobre(request, ContatoForm(), estado=estado))

    if not settings.CONTATO_DESTINO:
        return render(request, "site_publico/sobre.html", _contexto_sobre(request, ContatoForm(request.POST), estado="erro", erro_geral=MSG_INDISPONIVEL), status=503)
    if not antispam.registrar_tentativa(request):
        resp = render(request, "site_publico/sobre.html", _contexto_sobre(request, ContatoForm(request.POST), estado="limite",
                      erro_geral="Muitas tentativas em pouco tempo. Aguarde um pouco e tente de novo."), status=429)
        resp["Retry-After"] = str(antispam.JANELA)
        return resp

    form = ContatoForm(request.POST)
    if request.POST.get("empresa_site", "").strip():
        return redirect(reverse("site_publico:sobre") + "?enviado=1#contato", permanent=False)  # robô: finge sucesso, não envia
    ok_token, motivo = antispam.checar_token(request.POST.get("t", ""))
    if not ok_token:
        msg = {"rapido": "O envio foi rápido demais. Confira os campos e envie de novo.",
               "expirado": "O formulário ficou aberto por muito tempo. Confira os campos e envie de novo.",
               "invalido": "Não foi possível validar o formulário. Confira os campos e envie de novo."}[motivo]
        form.is_valid()  # mostra também os erros de campo, se houver
        return render(request, "site_publico/sobre.html", _contexto_sobre(request, form, estado="erro", erro_geral=msg), status=400)
    if not form.is_valid():
        return render(request, "site_publico/sobre.html", _contexto_sobre(request, form, estado="erro"), status=400)
    try:
        _enviar(form, settings.CONTATO_DESTINO)
    except Exception:  # SMTP fora do ar, credencial errada etc.: não vaza detalhe ao visitante; o log tem o motivo.
        log.exception("Falha ao enviar mensagem do formulário de contato")
        return render(request, "site_publico/sobre.html", _contexto_sobre(request, form, estado="falha",
                      erro_geral="Não conseguimos enviar a sua mensagem agora. O texto continua no formulário: tente novamente em instantes."), status=503)
    return redirect(reverse("site_publico:sobre") + "?enviado=1#contato", permanent=False)


def _legal(request, template, titulo):
    """Páginas de texto legal. A versão exibida é a mesma gravada no aceite do cadastro."""
    return render(request, template, {
        "menu": _menu(), "autor": conteudo.AUTOR, "titulo": titulo, "versao": settings.TERMOS_VERSAO,
        "contato_email": settings.CONTATO["email"] or settings.PRIVACIDADE_EMAIL, "form_ativo": bool(settings.CONTATO_DESTINO),
    })


@require_GET
def privacidade(request):
    return _legal(request, "site_publico/privacidade.html", "Política de privacidade")


@require_GET
def regras(request):
    return _legal(request, "site_publico/regras.html", "Regras de uso")
