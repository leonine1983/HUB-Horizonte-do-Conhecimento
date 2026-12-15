from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from apps.perfil.barra import contexto_barra
from apps.perfil.models import Perfil


class BarraLateralTests(TestCase):
    def setUp(self):
        self.u = get_user_model().objects.create_user("ana", "ana@example.com", "x-senha-forte-123")
        self.client.force_login(self.u)

    def test_publico_mostra_barra_com_quem_esta_vendo(self):
        outro = get_user_model().objects.create_user("bia", "bia@example.com", "x-senha-forte-123")
        p = Perfil.objects.create(usuario=outro, publico=True, apelido="Bia")
        r = self.client.get(reverse("perfil:publico", args=[p.codigo]))
        self.assertContains(r, 'id="hz-barra"')
        self.assertContains(r, "<strong>ana</strong>")
        self.assertContains(r, reverse("account_logout"))

    def test_visitante_nao_ve_barra(self):
        p = Perfil.objects.create(usuario=self.u, publico=True)
        self.client.logout()
        self.assertNotContains(self.client.get(reverse("perfil:publico", args=[p.codigo])), "hz-barra")

    def test_dados_nao_criam_perfil_nem_expoem_email(self):
        r = self.client.get("/")
        req = r.wsgi_request
        req.user = self.u
        dados = contexto_barra(req)
        self.assertEqual(dados["nome"], "ana")
        self.assertFalse(Perfil.objects.filter(usuario=self.u).exists())
