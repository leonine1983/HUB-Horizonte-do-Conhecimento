import hashlib
import re

from django.conf import settings
from django.contrib.auth import get_user_model
from django.templatetags.static import static
from django.test import SimpleTestCase, TestCase
from django.urls import reverse

from apps.hub.importmap import conteudo_importmap


class JogoOriginalTests(TestCase):
    def setUp(self):
        self.client.force_login(get_user_model().objects.create_user("t"))

    def test_arquivo_original_imutavel(self):
        h = hashlib.sha256()
        with open(settings.JOGO_ORIGINAL_PATH, "rb") as f:
            for bloco in iter(lambda: f.read(1 << 20), b""):
                h.update(bloco)
        self.assertEqual(h.hexdigest(), settings.JOGO_ORIGINAL_SHA256)

    def test_rota_jogo_status_200(self):
        r = self.client.get(reverse("hub:jogo"))
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r["Content-Type"], "text/html; charset=utf-8")
        r.close()

    def test_resposta_identica_byte_a_byte(self):
        r = self.client.get("/jogo/")
        html = b"".join(r.streaming_content)
        html, n = re.subn(re.escape(f'<script type="importmap">{conteudo_importmap()}</script><script src="{static("conta/desempenho.js")}"></script>'.encode()) + rb'<script id="hz-conta" type="application/json">.*?</script><script src="[^"]*"></script>', b"", html, count=1, flags=re.S)
        self.assertEqual(n, 1)  # só o mapa de importação, desempenho.js e o bloco da conta são acrescentados
        self.assertEqual(hashlib.sha256(html).hexdigest(), settings.JOGO_ORIGINAL_SHA256)

    def test_fase_de_teste_so_com_endereco_proprio(self):
        script = f'<script src="{static("conta/fase-rio.js")}"></script>'.encode()
        for caminho in ("/jogo/", "/jogo-modular/"):
            self.assertNotIn(script, b"".join(self.client.get(caminho).streaming_content))
            self.assertNotIn(script, b"".join(self.client.get(caminho + "?fase=outra").streaming_content))
            self.assertIn(script, b"".join(self.client.get(caminho + "?fase=rio").streaming_content))

    def test_sons_do_jogo_sao_entregues(self):
        for base in ("/jogo/", "/jogo-modular/"):
            for nome in ("jogador_nado_entrada", "jogador_nado_saida", "jogador_nado_bracada", "planta_carnivora_ataque", "jogador_pulo"):
                r = self.client.get(f"{base}assets/audio/{nome}.mp3")
                self.assertRedirects(r, static(f"sons/{nome}.mp3"), fetch_redirect_response=False)
            self.assertEqual(self.client.get(f"{base}assets/audio/nao_existe.mp3").status_code, 404)

    def test_apenas_get(self):
        r = self.client.post("/jogo/")
        self.assertEqual(r.status_code, 405)

    def test_portal_provisorio_aponta_para_jogo(self):
        r = self.client.get("/")
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, 'href="/jogo-modular/"')
