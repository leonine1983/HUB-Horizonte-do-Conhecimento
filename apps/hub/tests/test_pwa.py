"""Atalho PWA / Meta Quest: manifesto, service worker, assetlinks e página /quest/."""
import json
import os
import re
from pathlib import Path
from unittest import mock

from django.conf import settings
from django.test import SimpleTestCase


class PwaQuestTests(SimpleTestCase):
    def test_manifesto_valido_e_instalavel(self):
        r = self.client.get("/manifest-horizonte.webmanifest")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r["Content-Type"].startswith("application/manifest+json"))
        m = json.loads(r.content)
        self.assertEqual(m["display"], "standalone")
        self.assertEqual(m["lang"], "pt-BR")
        self.assertTrue(m["start_url"].startswith("/jogo-modular/"))
        tam = {i["sizes"] for i in m["icons"]}
        self.assertTrue({"192x192", "512x512"} <= tam)
        self.assertTrue(any(i["purpose"] == "maskable" for i in m["icons"]))

    def test_icones_do_manifesto_existem_em_disco(self):
        m = json.loads(self.client.get("/manifest-horizonte.webmanifest").content)
        for i in m["icons"]:
            arq = Path(settings.BASE_DIR) / "static" / i["src"].replace(settings.STATIC_URL, "", 1)
            self.assertTrue(arq.is_file(), arq)

    def test_service_worker(self):
        r = self.client.get("/sw-horizonte.js")
        self.assertEqual(r.status_code, 200)
        self.assertIn("javascript", r["Content-Type"])
        self.assertEqual(r["Service-Worker-Allowed"], "/")
        self.assertIn("no-cache", r["Cache-Control"])
        corpo = r.content.decode()
        self.assertIn("addEventListener('fetch'", corpo)  # handler exigido para instalabilidade
        self.assertNotIn("caches.", corpo)  # nunca cachear o jogo (módulos sem hash)

    def test_assetlinks_vazio_sem_config(self):
        with mock.patch.dict(os.environ, {"DJANGO_TWA_PACKAGE": "", "DJANGO_TWA_SHA256": ""}):
            self.assertEqual(json.loads(self.client.get("/.well-known/assetlinks.json").content), [])

    def test_assetlinks_com_config(self):
        with mock.patch.dict(os.environ, {"DJANGO_TWA_PACKAGE": "br.com.exemplo.horizonte", "DJANGO_TWA_SHA256": "AA:BB"}):
            d = json.loads(self.client.get("/.well-known/assetlinks.json").content)
        self.assertEqual(d[0]["target"]["package_name"], "br.com.exemplo.horizonte")
        self.assertEqual(d[0]["target"]["sha256_cert_fingerprints"], ["AA:BB"])

    def test_pagina_quest_sem_script_inline_para_a_csp_do_site(self):
        r = self.client.get("/quest/")
        self.assertEqual(r.status_code, 200)
        html = r.content.decode()
        self.assertIn('rel="manifest"', html)
        self.assertIn("noindex", html)
        self.assertIn("http://testserver/jogo-modular/", html)
        inline = re.findall(r"<script(?![^>]*\bsrc=)[^>]*>", html)
        self.assertEqual(inline, [], "CSP do site é script-src 'self': nada de <script> inline")
