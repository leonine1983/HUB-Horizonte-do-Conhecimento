import hashlib

from django.conf import settings
from django.test import SimpleTestCase
from django.urls import reverse


class JogoOriginalTests(SimpleTestCase):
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
        h = hashlib.sha256()
        tamanho = 0
        for bloco in r.streaming_content:
            h.update(bloco)
            tamanho += len(bloco)
        self.assertEqual(h.hexdigest(), settings.JOGO_ORIGINAL_SHA256)
        self.assertEqual(tamanho, 31392630)

    def test_apenas_get(self):
        r = self.client.post("/jogo/")
        self.assertEqual(r.status_code, 405)

    def test_portal_provisorio_aponta_para_jogo(self):
        r = self.client.get("/")
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, 'href="/jogo/"')
