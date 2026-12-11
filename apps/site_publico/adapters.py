from allauth.account.adapter import DefaultAccountAdapter
from django.urls import reverse
from django.utils.http import url_has_allowed_host_and_scheme, urlencode


class ContaAdapter(DefaultAccountAdapter):
    def get_signup_redirect_url(self, request):
        base = reverse("conta_boas_vindas")
        destino = request.POST.get("destino", "")
        if destino and url_has_allowed_host_and_scheme(
            destino, allowed_hosts={request.get_host()}, require_https=request.is_secure()
        ):
            return f"{base}?{urlencode({'next': destino})}"
        return base
