from django.test import TestCase, override_settings

GOOGLE = {"google": {"APPS": [{"client_id": "id-teste", "secret": "segredo-teste"}]}}


class LoginSocialTests(TestCase):
    @override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
    def test_mostra_google_e_nao_pede_senha(self):
        h = self.client.get("/accounts/login/").content.decode()
        self.assertIn("/accounts/google/login/", h)
        self.assertNotIn('type="password"', h)

    @override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
    def test_post_redireciona_ao_google(self):
        r = self.client.post("/accounts/google/login/")
        self.assertEqual(r.status_code, 302)
        self.assertTrue(r["Location"].startswith("https://accounts.google.com/"))

    def test_csp_libera_o_provedor_so_nas_contas(self):
        cab = "Content-Security-Policy-Report-Only"
        self.assertIn("accounts.google.com", self.client.get("/accounts/login/")[cab])
        self.assertNotIn("accounts.google.com", self.client.get("/")[cab])
