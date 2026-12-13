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

    def add_message(self, request, level, message_template=None, message_context=None, extra_tags="", message=None):
        # O aviso "Você entrou como…" só faz sentido onde ele aparece. O jogo (/jogo/) não mostra avisos e a
        # página de boas-vindas já confirma o cadastro; sem este filtro o aviso ficaria guardado e surgiria
        # tarde, em outra tela.
        if message_template == "account/messages/logged_in.txt":
            destino = request.POST.get("next", "")
            if request.path.startswith("/accounts/signup") or destino.startswith("/jogo"):
                return
        return super().add_message(request, level, message_template, message_context, extra_tags, message)
