"""HUB-010: o mapa de importação que faz a mesclagem de geometria das casas carregar."""
import json
import re

from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings

from apps.hub.importmap import conteudo_importmap
from config.seguranca import hash_script

UTILS = settings.BASE_DIR / "static/jogo/vendor/three/0.185.0/examples/jsm/utils/BufferGeometryUtils.js"


class ImportMapTests(TestCase):
    def setUp(self):
        self.client.force_login(get_user_model().objects.create_user("aluno", password="x"))

    def test_ponte_exporta_tudo_o_que_o_utilitario_importa(self):
        nomes = lambda texto, padrao: {n.strip() for n in re.search(padrao, texto, re.S).group(1).split(",") if n.strip()}
        importados = nomes(UTILS.read_text(encoding="utf-8"), r"import\s*\{([^}]*)\}\s*from 'three';")
        ponte = (settings.BASE_DIR / "static/conta/three-ponte.js").read_text(encoding="utf-8")
        self.assertEqual(importados, nomes(ponte, r"export const \{([^}]*)\} = window\.THREE;"))

    def test_mapa_aponta_para_arquivos_que_existem(self):
        for destino in json.loads(conteudo_importmap())["imports"].values():
            self.assertTrue((settings.BASE_DIR / "static" / destino.removeprefix("/static/")).is_file(), destino)

    @override_settings(CSP_MODO="enforce")
    def test_mapa_vai_antes_de_qualquer_script_nas_duas_versoes(self):
        marca = f'<script type="importmap">{conteudo_importmap()}</script>'.encode()
        for caminho in ("/jogo/", "/jogo-modular/"):
            with self.subTest(caminho):
                r = self.client.get(caminho)
                html = b"".join(r.streaming_content)
                self.assertEqual(html.count(marca), 1)
                depois_do_head = re.search(rb"<head[^>]*>", html, re.I).end()
                self.assertEqual(html.index(marca), depois_do_head)
                if caminho == "/jogo-modular/":
                    self.assertIn(hash_script(conteudo_importmap()), r["Content-Security-Policy"])
