"""HUB-008: as páginas declaram o ícone, para o navegador não pedir /favicon.ico (404)."""
from django.contrib.staticfiles import finders
from django.test import TestCase


class FaviconTests(TestCase):
    def test_paginas_declaram_o_icone_e_o_arquivo_existe(self):
        for url in ("/", "/sobre/", "/accounts/login/"):
            with self.subTest(url):
                self.assertContains(self.client.get(url), 'rel="icon"')
        self.assertIsNotNone(finders.find("portal/img/pwa/icon-192.png"))
