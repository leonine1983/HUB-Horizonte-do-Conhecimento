"""static_leve/ (código compactado) tem de acompanhar static/jogo."""
import hashlib
import json

from django.conf import settings
from django.contrib.staticfiles import finders
from django.test import SimpleTestCase

ORIGEM = settings.BASE_DIR / "static" / "jogo"
LEVE = settings.BASE_DIR / "static_leve" / "jogo"


def sha(caminho):
    return hashlib.sha256(caminho.read_bytes()).hexdigest()


class JogoLeveTests(SimpleTestCase):
    def setUp(self):
        self.manifesto = json.loads((settings.BASE_DIR / "tools" / "jogo_leve.json").read_text(encoding="utf-8"))["arquivos"]

    def test_cada_fonte_tem_copia_em_dia(self):
        fontes = {p.relative_to(ORIGEM).as_posix() for p in ORIGEM.rglob("*") if p.suffix in (".js", ".css")}
        dica = "rode tools/compactar_jogo.py"
        self.assertEqual(set(self.manifesto), fontes, dica)
        self.assertEqual({p.relative_to(LEVE).as_posix() for p in LEVE.rglob("*") if p.is_file()}, fontes, dica)
        for rel, h in self.manifesto.items():
            self.assertEqual(sha(ORIGEM / rel), h["origem_sha256"], f"{rel}: {dica}")
            self.assertEqual(sha(LEVE / rel), h["leve_sha256"], f"{rel}: {dica}")

    def test_a_copia_compactada_e_a_servida(self):
        if settings.STATICFILES_DIRS[0] != settings.BASE_DIR / "static_leve":
            self.skipTest("HUB_JOGO_LEVE=0")
        self.assertEqual(finders.find("jogo/js/modulo-principal.js"), str(LEVE / "js" / "modulo-principal.js"))
        self.assertEqual(finders.find("jogo/audio/uivo-lobo.mp3"), str(ORIGEM / "audio" / "uivo-lobo.mp3"))
