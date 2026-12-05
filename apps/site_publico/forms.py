import re

from django import forms

from .conteudo import ASSUNTOS

_CONTROLE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_LINK = re.compile(r"(https?://|www\.)", re.I)
MAX_LINKS = 2


class ContatoForm(forms.Form):
    nome = forms.CharField(
        label="Seu nome", min_length=2, max_length=80, strip=True,
        error_messages={"required": "Informe o seu nome.", "min_length": "O nome precisa ter pelo menos 2 letras.",
                        "max_length": "O nome pode ter no máximo 80 caracteres."})
    email = forms.EmailField(
        label="Seu e-mail", max_length=254,
        error_messages={"required": "Informe o seu e-mail.", "invalid": "Esse e-mail parece incompleto. Exemplo: nome@exemplo.com."})
    assunto = forms.ChoiceField(
        label="Assunto", choices=[("", "Escolha um assunto")] + ASSUNTOS,
        error_messages={"required": "Escolha um assunto.", "invalid_choice": "Escolha um assunto da lista."})
    mensagem = forms.CharField(
        label="Mensagem", min_length=10, max_length=2000, strip=True, widget=forms.Textarea(attrs={"rows": 6}),
        error_messages={"required": "Escreva a sua mensagem.", "min_length": "Escreva pelo menos 10 caracteres.",
                        "max_length": "A mensagem pode ter no máximo 2000 caracteres."})
    consentimento = forms.BooleanField(
        required=True, label="Concordo em usar meu nome e e-mail só para receber a resposta.",
        error_messages={"required": "Marque a caixa para poder enviar."})
    # Honeypot: humanos não veem nem preenchem (ver template). Qualquer valor = robô.
    empresa_site = forms.CharField(required=False, max_length=200)
    t = forms.CharField(required=False, max_length=200)  # token assinado (antispam.py)

    def clean_nome(self):
        return re.sub(r"\s+", " ", _CONTROLE.sub(" ", self.cleaned_data["nome"])).strip()

    def clean_email(self):
        return self.cleaned_data["email"].lower()

    def clean_mensagem(self):
        m = _CONTROLE.sub("", self.cleaned_data["mensagem"]).replace("\r\n", "\n").replace("\r", "\n")
        if len(_LINK.findall(m)) > MAX_LINKS:
            raise forms.ValidationError("Por segurança, mensagens com muitos links não são aceitas. Deixe no máximo 2.")
        return m

    def rotulo_assunto(self):
        return dict(ASSUNTOS)[self.cleaned_data["assunto"]]
