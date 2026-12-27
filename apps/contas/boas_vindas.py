from django.contrib.auth.decorators import login_required
from django.shortcuts import render
from django.utils.http import url_has_allowed_host_and_scheme


@login_required(login_url="account_login")
def boas_vindas(request):
    destino = request.GET.get("next", "")
    if not (destino and url_has_allowed_host_and_scheme(
        destino, allowed_hosts={request.get_host()}, require_https=request.is_secure()
    )):
        destino = "/jogo-modular/"
    return render(request, "account/boas_vindas.html", {"destino": destino})
