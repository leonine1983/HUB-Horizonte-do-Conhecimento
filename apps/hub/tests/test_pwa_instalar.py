"""Página /instalar/ (Android · iPhone · Windows · Quest) e o que ela exige do PWA."""
import json
import re
from pathlib import Path

from django.conf import settings
from django.test import SimpleTestCase


class PwaInstalarTests(SimpleTestCase):
    def setUp(self):
        r = self.client.get("/instalar/")
        self.assertEqual(r.status_code, 200)
        self.html = r.content.decode()

    def test_declara_manifesto_e_tags_do_iphone(self):
        for trecho in ('rel="manifest"', 'rel="apple-touch-icon"', 'name="apple-mobile-web-app-capable"',
                       'name="apple-mobile-web-app-title"', "noindex", "viewport-fit=cover"):
            self.assertIn(trecho, self.html)

    def test_tem_um_cartao_por_plataforma(self):
        for pid in ("p-android", "p-iphone", "p-windows", "p-quest"):
            self.assertIn(f'id="{pid}"', self.html)
        self.assertIn('href="/quest/"', self.html)
        self.assertIn("http://testserver/jogo-modular/", self.html)
        self.assertIn("http://testserver/instalar/", self.html)

    def test_sem_script_inline_para_a_csp_do_site(self):
        self.assertEqual(re.findall(r"<script(?![^>]*\bsrc=)[^>]*>", self.html), [], "CSP do site: script-src 'self'")
        self.assertIn("portal/js/instalar.js", self.html)

    def test_arquivos_estaticos_citados_existem(self):
        raiz = Path(settings.BASE_DIR) / "static"
        for rel in ("portal/img/pwa/apple-touch-icon-180.png", "portal/img/pwa/qr-instalar.svg",
                    "portal/img/pwa/icon-192.png", "portal/js/instalar.js"):
            self.assertTrue((raiz / rel).is_file(), rel)

    def test_icone_apple_tem_180x180(self):
        dados = (Path(settings.BASE_DIR) / "static/portal/img/pwa/apple-touch-icon-180.png").read_bytes()
        self.assertEqual(dados[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(int.from_bytes(dados[16:20], "big"), 180)
        self.assertEqual(int.from_bytes(dados[20:24], "big"), 180)

    def test_manifesto_nao_prefere_app_nativo(self):
        m = json.loads(self.client.get("/manifest-horizonte.webmanifest").content)
        self.assertIs(m["prefer_related_applications"], False)
        self.assertEqual(m["display"], "standalone")
