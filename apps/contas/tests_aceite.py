from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings

from .models import AceiteTermos


@override_settings(EXIGIR_ACEITE=True)
class NovoAceiteTests(TestCase):
    def setUp(self):
        self.u = get_user_model().objects.create_user("antigo", "a@example.com", "Horizonte!2026xyz")
        self.client.force_login(self.u)

    def test_conta_sem_aceite_e_levada_a_tela(self):
        for url in ("/jogo/", "/jogo-modular/", "/perfil/"):
            r = self.client.get(url)
            self.assertEqual(r.status_code, 302, url)
            self.assertTrue(r["Location"].startswith("/accounts/aceite/?next="), url)

    def test_aceitar_grava_a_versao_e_volta_ao_destino(self):
        r = self.client.post("/accounts/aceite/", {"aceite": "on", "next": "/perfil/"})
        self.assertRedirects(r, "/perfil/")
        self.assertTrue(AceiteTermos.objects.filter(usuario=self.u, versao=settings.TERMOS_VERSAO).exists())

    def test_sem_marcar_nao_grava_e_destino_externo_e_recusado(self):
        self.assertContains(self.client.post("/accounts/aceite/", {}), "Para continuar é preciso aceitar.")
        self.assertFalse(AceiteTermos.objects.exists())
        r = self.client.post("/accounts/aceite/", {"aceite": "on", "next": "https://mau.example/"})
        self.assertEqual(r["Location"], "/jogo-modular/")

    def test_excluir_a_conta_continua_livre(self):
        self.assertEqual(self.client.get("/perfil/excluir/").status_code, 200)

    @override_settings(EXIGIR_ACEITE=False)
    def test_desligado_nao_barra(self):
        self.assertEqual(self.client.get("/perfil/").status_code, 200)
