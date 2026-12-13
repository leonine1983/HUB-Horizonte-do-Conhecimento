import json

from django.contrib.auth import get_user_model
from django.test import TestCase

from apps.hub.models import SaveJogo


class ContaTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.a, self.b = User.objects.create_user("a"), User.objects.create_user("b")

    def _salvar(self, usuario, valor="1", base=0, origem="x"):
        corpo = {"usuario": usuario.pk, "origem": origem, "itens": [{"chave": "k", "valor": valor, "base": base}]}
        return self.client.post("/jogo/save/", json.dumps(corpo), content_type="application/json")

    def test_anonimo_nao_joga_nem_salva(self):
        for url in ("/jogo/", "/jogo-modular/"):
            self.assertRedirects(self.client.get(url), f"/accounts/login/?next={url}", fetch_redirect_response=False)
        self.assertEqual(self._salvar(self.a).status_code, 401)

    def test_save_fica_na_conta(self):
        self.client.force_login(self.a)
        self.assertEqual(self._salvar(self.a, "segredo-a").status_code, 200)
        self.assertEqual(self._salvar(self.b).status_code, 409)
        self.client.force_login(self.b)
        self.assertNotIn(b"segredo-a", b"".join(self.client.get("/jogo-modular/").streaming_content))
        self.assertEqual(SaveJogo.objects.get().usuario, self.a)

    def test_aparelho_desatualizado_nao_sobrescreve(self):
        self.client.force_login(self.a)
        self._salvar(self.a, "novo")
        self.assertEqual(self._salvar(self.a, "velho", origem="y").json()["conflitos"], ["k"])
        self.assertEqual(SaveJogo.objects.get().valor, "novo")

    def test_sair_encerra_a_sessao(self):
        self.client.force_login(self.a)
        self.assertIn(b'"sair": "/accounts/logout/"', b"".join(self.client.get("/jogo-modular/").streaming_content))
        self.client.post("/accounts/logout/")
        self.assertEqual(self.client.get("/jogo-modular/").status_code, 302)
