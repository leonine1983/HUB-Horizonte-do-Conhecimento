from django.test import TestCase, override_settings

GOOGLE = {"google": {"APPS": [{"client_id": "id-teste", "secret": "segredo-teste"}]}}


class LoginSocialTests(TestCase):
    @override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
    def test_mostra_google_e_tambem_pede_senha(self):
        h = self.client.get("/accounts/login/").content.decode()
        self.assertIn("/accounts/google/login/", h)
        self.assertIn('type="password"', h)  # login novo: usuario e senha

    @override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
    def test_post_redireciona_ao_google(self):
        r = self.client.post("/accounts/google/login/")
        self.assertEqual(r.status_code, 302)
        self.assertTrue(r["Location"].startswith("https://accounts.google.com/"))

    def test_csp_libera_o_provedor_so_nas_contas(self):
        cab = "Content-Security-Policy-Report-Only"
        self.assertIn("accounts.google.com", self.client.get("/accounts/login/")[cab])
        self.assertNotIn("accounts.google.com", self.client.get("/")[cab])


SEM_CREDENCIAIS = {"google": {"APPS": []}, "facebook": {"APPS": []}}


class LoginLayoutTests(TestCase):
    @override_settings(SOCIALACCOUNT_PROVIDERS=SEM_CREDENCIAIS)
    def test_sem_credenciais_nao_mostra_botao_social(self):
        h = self.client.get("/accounts/login/").content.decode()
        self.assertNotIn("Entrar com Google", h)
        self.assertNotIn("Entrar com Facebook", h)
        self.assertEqual(h.count('aria-disabled="true"'), 0)
        self.assertNotIn("/accounts/google/login/", h)
        self.assertIn("Criar conta", h)

    @override_settings(SOCIALACCOUNT_PROVIDERS=SEM_CREDENCIAIS)
    def test_login_e_cadastro_nao_oferecem_jogar_sem_entrar(self):
        for url in ("/accounts/login/", "/accounts/signup/"):
            h = self.client.get(url).content.decode()
            self.assertNotIn("Jogar sem entrar", h)
            self.assertNotIn('href="/jogo-modular/"', h)
            self.assertNotIn("Não é preciso", h)

    @override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
    def test_com_credenciais_google_vira_botao_real(self):
        h = self.client.get("/accounts/login/").content.decode()
        self.assertIn('class="botao-social google"', h)
        self.assertEqual(h.count('aria-disabled="true"'), 0)  # Facebook nao aparece sem credenciais
        self.assertNotIn("Entrar com Facebook", h)


from django.contrib.auth import get_user_model


class BotaoUnicoDoCabecalhoTests(TestCase):
    def test_visitante_passa_pela_tela_de_entrada(self):
        h = self.client.get("/").content.decode()
        self.assertIn('href="/accounts/login/?next=/jogo-modular/"', h)
        self.assertIn("Jogar agora", h)
        self.assertNotIn("Entrar na conta", h)

    def test_logado_vai_direto_ao_jogo(self):
        self.client.force_login(get_user_model().objects.create_user("jogador"))
        h = self.client.get("/").content.decode()
        self.assertIn("Jogar agora", h)
        self.assertNotIn("/accounts/login/?next=/jogo-modular/", h)
