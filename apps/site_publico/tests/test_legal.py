from django.conf import settings
from django.test import TestCase, override_settings
from django.urls import reverse


class PaginasLegaisTests(TestCase):
    def test_paginas_abrem_sem_login_com_a_versao_aceita(self):
        for nome in ("privacidade", "regras"):
            r = self.client.get(reverse("site_publico:" + nome))
            self.assertContains(r, settings.TERMOS_VERSAO)

    def test_cadastro_tem_links_para_os_textos(self):
        r = self.client.get(reverse("account_signup"))
        self.assertContains(r, 'href="/privacidade/"')
        self.assertContains(r, 'href="/regras/"')

    @override_settings(CONTATO={"email": "", "telefone": "", "redes": []}, CONTATO_DESTINO="", PRIVACIDADE_EMAIL="")
    def test_nao_inventa_contato(self):
        r = self.client.get("/privacidade/")
        self.assertContains(r, "ainda não foi publicado")
        self.assertNotContains(r, "mailto:")
