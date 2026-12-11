from django import forms
from django.conf import settings


class CadastroForm(forms.Form):
    """Campos extras do cadastro. O aceite barra o cadastro e fica registrado com a versão do texto."""

    aceite = forms.BooleanField(
        label="Li e aceito as regras de uso e a política de privacidade. Se tenho menos de 18 anos, meu responsável sabe e autoriza.",
        error_messages={"required": "Para criar a conta é preciso aceitar."},
    )

    def signup(self, request, user):  # chamado pelo allauth depois de criar o usuário
        from apps.contas.models import AceiteTermos

        AceiteTermos.objects.get_or_create(usuario=user, versao=settings.TERMOS_VERSAO)
