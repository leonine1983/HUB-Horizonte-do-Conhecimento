from django.conf import settings
from django.test import SimpleTestCase

from config import seguranca


class DominioMultiplayerTest(SimpleTestCase):
    """O domínio do multiplayer está liberado em hosts, CSRF e CSP, sem curinga."""

    def test_host_e_csrf(self):
        self.assertIn(settings.DOMINIO_MULTIPLAYER, settings.ALLOWED_HOSTS)
        self.assertIn(f"https://{settings.DOMINIO_MULTIPLAYER}", settings.CSRF_TRUSTED_ORIGINS)

    def test_csp_do_jogo_permite_wss_so_do_dominio(self):
        for politica in (seguranca.CSP_ORIGINAL, seguranca.csp_modular([])):
            self.assertIn(f"wss://{settings.DOMINIO_MULTIPLAYER}", politica)
            self.assertNotIn("wss:;", politica)
            self.assertNotIn("wss://*", politica)

    def test_csp_do_portal_nao_muda(self):
        self.assertNotIn("wss://", seguranca.CSP_SITE)

    def test_exemplo_de_ambiente_inclui_o_dominio(self):
        # deploy/env.example é copiado para o servidor e SUBSTITUI os padrões do settings.
        texto = (settings.BASE_DIR / "deploy" / "env.example").read_text(encoding="utf-8")
        self.assertIn(f"DJANGO_ALLOWED_HOSTS=", texto)
        linhas = {l.split("=", 1)[0]: l.split("=", 1)[1] for l in texto.splitlines() if "=" in l and not l.startswith("#")}
        self.assertIn(settings.DOMINIO_MULTIPLAYER, linhas["DJANGO_ALLOWED_HOSTS"].split(","))
        self.assertIn(f"https://{settings.DOMINIO_MULTIPLAYER}", linhas["DJANGO_CSRF_TRUSTED_ORIGINS"].split(","))
