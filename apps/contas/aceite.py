"""Aceite da versão atual dos textos legais por contas que ainda não a aceitaram."""
from functools import wraps

from django.conf import settings
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils.http import url_has_allowed_host_and_scheme, urlencode
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods

from apps.site_publico.forms_conta import CadastroForm


def exige_aceite(view):
    """Usar DEPOIS de login_required. Desligado até DJANGO_EXIGIR_ACEITE=1; a equipe não é barrada."""
    @wraps(view)
    def interna(request, *args, **kwargs):
        u = request.user
        if (settings.EXIGIR_ACEITE and not u.is_staff
                and not u.aceites.filter(versao=settings.TERMOS_VERSAO).exists()):
            return redirect(f"{reverse('conta_aceite')}?{urlencode({'next': request.get_full_path()})}")
        return view(request, *args, **kwargs)
    return interna


@never_cache
@login_required(login_url="account_login")
@require_http_methods(["GET", "POST"])
def aceite(request):
    destino = request.POST.get("next") or request.GET.get("next") or ""
    if not url_has_allowed_host_and_scheme(destino, allowed_hosts={request.get_host()}, require_https=request.is_secure()):
        destino = "/jogo-modular/"
    form = CadastroForm(request.POST if request.method == "POST" else None)
    form.fields["aceite"].error_messages["required"] = "Para continuar é preciso aceitar."
    if form.is_valid():
        form.signup(request, request.user)
        return redirect(destino)
    return render(request, "account/aceite.html", {"form": form, "destino": destino})
