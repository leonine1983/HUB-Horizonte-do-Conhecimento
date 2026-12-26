"""HUB-011: os campos de conta apontam para textos de ajuda e erro que existem na página."""
from html.parser import HTMLParser

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse


class _Coletor(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.ids, self.descritos, self.tags = set(), {}, []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if a.get("id"):
            self.ids.add(a["id"])
        if a.get("aria-describedby"):
            self.descritos[a.get("name")] = a["aria-describedby"].split()


class FormulariosAcessiveisTests(TestCase):
    def test_descricoes_dos_campos_existem(self):
        url = reverse("account_signup")
        for resposta in (self.client.get(url), self.client.post(url, {})):
            pagina = _Coletor(resposta.content.decode())
            self.assertIn("password1", pagina.descritos)  # ajuda das regras de senha
            for campo, ids in pagina.descritos.items():
                self.assertLessEqual(set(ids), pagina.ids, campo)
        self.assertIn("id_username_erro", pagina.descritos["username"])

    def test_perfil_tem_atalho_e_nomes(self):
        self.client.force_login(get_user_model().objects.create_user("ana"))
        html = self.client.get("/perfil/").content.decode()
        pagina = _Coletor(html)
        self.assertIn("conteudo", pagina.ids)
        self.assertIn('href="#conteudo"', html)
        progresso = next(a for t, a in pagina.tags if t == "progress")
        self.assertTrue(progresso.get("aria-label"))
