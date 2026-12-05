"""Etapa 7 (M7 antecipada): entrega — compressão, cache, hosts e domínio público."""
from django.conf import settings
from django.test import Client, SimpleTestCase


class EntregaTests(SimpleTestCase):
    def test_middlewares_de_entrega_na_ordem_certa(self):
        m = settings.MIDDLEWARE
        self.assertLess(m.index("django.middleware.security.SecurityMiddleware"), m.index("whitenoise.middleware.WhiteNoiseMiddleware"))
        self.assertIn("django.middleware.gzip.GZipMiddleware", m)

    def test_estatico_tem_etag_e_cache(self):
        r = Client().get("/static/jogo/js/modulos/toast.js")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.has_header("ETag"))
        self.assertIn("max-age=", r["Cache-Control"])
        r2 = Client().get("/static/jogo/js/modulos/toast.js", headers={"If-None-Match": r["ETag"]})
        self.assertEqual(r2.status_code, 304)

    def test_html_dinamico_e_comprimido_com_gzip(self):
        r = Client().get("/jogo-modular/", headers={"Accept-Encoding": "gzip"})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r["Content-Encoding"], "gzip")

    def test_dominio_publico_aceito_e_host_estranho_recusado(self):
        self.assertEqual(Client().get("/", headers={"Host": settings.DOMINIO_PUBLICO}).status_code, 200)
        self.assertEqual(Client().get("/", headers={"Host": "evil.example"}).status_code, 400)
        self.assertIn(f"https://{settings.DOMINIO_PUBLICO}", settings.CSRF_TRUSTED_ORIGINS)

    def test_storage_de_estaticos_pre_comprime(self):
        self.assertEqual(settings.STORAGES["staticfiles"]["BACKEND"], "whitenoise.storage.CompressedStaticFilesStorage")


class CspTests(SimpleTestCase):
    """M8: CSP medida (docs/CSP-M8.md). Modular estrito (hash do script inline), original permissivo, site estrito."""

    def _csp(self, caminho, modo="report-only"):
        from django.test import override_settings
        with override_settings(CSP_MODO=modo):
            r = Client().get(caminho)
            cab = "Content-Security-Policy" if modo == "enforce" else "Content-Security-Policy-Report-Only"
            val = r.get(cab, "")
            r.close()
        return val

    def _script_src(self, pol):
        return [d for d in pol.split("; ") if d.startswith("script-src ")][0]

    def test_padrao_e_report_only(self):
        self.assertIn("default-src", self._csp("/"))

    def test_modular_estrito_com_hash_sem_unsafe(self):
        ss = self._script_src(self._csp("/jogo-modular/", "enforce"))
        self.assertIn("'sha256-", ss)
        self.assertNotIn("'unsafe-inline'", ss)
        self.assertNotIn("'unsafe-eval'", ss)

    def test_hash_confere_com_o_script_inline_do_html(self):
        import base64, hashlib
        from config.seguranca import hashes_scripts_inline
        html = (settings.BASE_DIR / "apps/hub/jogo_modular/index.html").read_bytes()
        hs = hashes_scripts_inline(html)
        self.assertGreaterEqual(len(hs), 1)
        self.assertTrue(all(h.startswith("'sha256-") and len(base64.b64decode(h[8:-1])) == 32 for h in hs))

    def test_original_permissivo_e_site_estrito(self):
        self.assertIn("'unsafe-inline'", self._script_src(self._csp("/jogo/", "enforce")))
        self.assertEqual(self._script_src(self._csp("/", "enforce")), "script-src 'self'")

    def test_cdns_do_jogo_liberados_so_no_jogo(self):
        self.assertIn("https://unpkg.com", self._csp("/jogo-modular/", "enforce"))
        self.assertNotIn("unpkg.com", self._csp("/", "enforce"))

    def test_off_nao_envia_cabecalho(self):
        from django.test import override_settings
        with override_settings(CSP_MODO="off"):
            r = Client().get("/")
        self.assertFalse(r.has_header("Content-Security-Policy-Report-Only"))
        self.assertFalse(r.has_header("Content-Security-Policy"))

    def test_seguranca_basica_do_django(self):
        self.assertEqual(settings.X_FRAME_OPTIONS, "DENY")
        self.assertIn("django.middleware.csrf.CsrfViewMiddleware", settings.MIDDLEWARE)
        self.assertIn("frame-ancestors 'none'", self._csp("/jogo-modular/", "enforce"))
        self.assertEqual(settings.SECURE_REFERRER_POLICY, "same-origin")
