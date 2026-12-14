from django import forms
from django.conf import settings
from django.urls import reverse
from django.utils.html import format_html


class CadastroForm(forms.Form):
    """Campos extras do cadastro. O aceite barra o cadastro e fica registrado com a versão do texto."""

    aceite = forms.BooleanField(
        label="Li e aceito as regras de uso e a política de privacidade. Se tenho menos de 18 anos, meu responsável sabe e autoriza.",
        error_messages={"required": "Para criar a conta é preciso aceitar."},
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Links em nova aba para não perder o que já foi digitado no cadastro.
        self.fields["aceite"].label = format_html(
            'Li e aceito as <a href="{}" target="_blank" rel="noopener">regras de uso</a> e a '
            '<a href="{}" target="_blank" rel="noopener">política de privacidade</a>. '
            "Se tenho menos de 18 anos, meu responsável sabe e autoriza.",
            reverse("site_publico:regras"), reverse("site_publico:privacidade"))

    def signup(self, request, user):  # chamado pelo allauth depois de criar o usuário
        from apps.contas.models import AceiteTermos

        AceiteTermos.objects.get_or_create(usuario=user, versao=settings.TERMOS_VERSAO)
