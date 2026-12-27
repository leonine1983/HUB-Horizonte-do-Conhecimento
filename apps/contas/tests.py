from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import AceiteTermos, RegistroRemocao

User = get_user_model()
DADOS = {"username": "jogador01", "email": "jogador01@example.com", "password1": "Horizonte!2026xyz", "password2": "Horizonte!2026xyz", "aceite": "on"}


class PainelBase(TestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser("chefe", "chefe@example.com", "Horizonte!2026xyz")
        self.alvo = User.objects.create_user("aluno01", "aluno01@Example.com", "Horizonte!2026xyz")
        self.url_lista = reverse("gestao:lista")
        self.url_remover = reverse("gestao:remover", args=[self.alvo.pk])


class AcessoTests(PainelBase):
    def test_anonimo_vai_para_o_login(self):
        r = self.client.get(self.url_lista)
        self.assertEqual(r.status_code, 302)
        self.assertIn("/accounts/login/", r["Location"])

    def test_jogador_comum_recebe_404(self):
        self.client.force_login(self.alvo)
        self.assertEqual(self.client.get(self.url_lista).status_code, 404)
        self.assertEqual(self.client.post(self.url_remover, {"confirmacao": "aluno01"}).status_code, 404)
        self.assertTrue(User.objects.filter(pk=self.alvo.pk).exists())

    def test_equipe_sem_permissao_de_excluir_recebe_404(self):
        User.objects.create_user("monitor", "m@example.com", "Horizonte!2026xyz", is_staff=True)
        self.client.force_login(User.objects.get(username="monitor"))
        self.assertEqual(self.client.get(self.url_lista).status_code, 404)

    def test_administrador_ve_a_lista_e_a_busca(self):
        self.client.force_login(self.admin)
        r = self.client.get(self.url_lista, {"q": "aluno01"})
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, "aluno01")
        self.assertNotContains(r, "chefe@example.com")
        self.assertEqual(r["Cache-Control"], "no-store")


class RemocaoTests(PainelBase):
    def setUp(self):
        super().setUp()
        self.client.force_login(self.admin)

    def test_confirmacao_errada_nao_remove(self):
        r = self.client.post(self.url_remover, {"confirmacao": "outro"})
        self.assertEqual(r.status_code, 200)
        self.assertTrue(User.objects.filter(pk=self.alvo.pk).exists())
        self.assertFalse(RegistroRemocao.objects.exists())

    def test_remove_e_registra_sem_dado_pessoal(self):
        AceiteTermos.objects.create(usuario=self.alvo, versao="v1")
        r = self.client.post(self.url_remover, {"confirmacao": "aluno01", "motivo": "pedido do responsável"})
        self.assertRedirects(r, self.url_lista)
        self.assertFalse(User.objects.filter(username="aluno01").exists())
        self.assertFalse(AceiteTermos.objects.exists())
        reg = RegistroRemocao.objects.get()
        self.assertEqual(reg.removido_por, self.admin)
        self.assertEqual(len(reg.email_hash), 64)
        self.assertNotIn("@", reg.email_hash)
        self.assertNotIn("aluno01", str(reg.__dict__))

    def test_get_nao_remove(self):
        self.assertEqual(self.client.get(self.url_remover).status_code, 200)
        self.assertTrue(User.objects.filter(pk=self.alvo.pk).exists())

    def test_nao_remove_conta_da_equipe_nem_a_propria(self):
        outro = User.objects.create_user("monitor", "m@example.com", "Horizonte!2026xyz", is_staff=True)
        for alvo in (outro, self.admin):
            self.client.post(reverse("gestao:remover", args=[alvo.pk]), {"confirmacao": alvo.username})
            self.assertTrue(User.objects.filter(pk=alvo.pk).exists())
        self.assertFalse(RegistroRemocao.objects.exists())


@override_settings(ACCOUNT_EMAIL_VERIFICATION="none")
class AceiteNoCadastroTests(TestCase):
    def test_cadastro_grava_o_aceite_com_a_versao(self):
        r = self.client.post("/accounts/signup/", DADOS)
        form = r.context["form"] if getattr(r, "context", None) and "form" in r.context else None
        self.assertEqual(r.status_code, 302, f"status={r.status_code} erros={form.errors.as_json() if form else None}")
        u = User.objects.get(username="jogador01")
        self.assertEqual(AceiteTermos.objects.get(usuario=u).versao, settings.TERMOS_VERSAO)


@override_settings(ACCOUNT_EMAIL_VERIFICATION="none")
class BoasVindasTests(TestCase):
    def test_cadastro_leva_a_pagina_de_boas_vindas_com_destino(self):
        r = self.client.post("/accounts/signup/", {**DADOS, "destino": "/jogo/"})
        self.assertRedirects(r, "/accounts/boas-vindas/?next=%2Fjogo%2F", fetch_redirect_response=False)

    def test_sem_destino_vai_a_boas_vindas_simples(self):
        r = self.client.post("/accounts/signup/", DADOS)
        self.assertRedirects(r, "/accounts/boas-vindas/", fetch_redirect_response=False)

    def test_destino_externo_e_ignorado(self):
        r = self.client.post("/accounts/signup/", {**DADOS, "destino": "https://malicioso.example/"})
        self.assertRedirects(r, "/accounts/boas-vindas/", fetch_redirect_response=False)

    def test_pagina_mostra_confirmacao_e_botao_do_jogo(self):
        self.client.post("/accounts/signup/", DADOS)
        h = self.client.get("/accounts/boas-vindas/").content.decode()
        self.assertIn("Conta criada!", h)
        self.assertIn("jogador01", h)
        self.assertIn('href="/jogo-modular/"', h)

    def test_destino_externo_na_pagina_cai_no_jogo(self):
        self.client.post("/accounts/signup/", DADOS)
        h = self.client.get("/accounts/boas-vindas/", {"next": "https://malicioso.example/"}).content.decode()
        self.assertNotIn("malicioso.example", h)
        self.assertIn('href="/jogo-modular/"', h)

    def test_pagina_de_cadastro_envia_destino_e_nao_next(self):
        h = self.client.get("/accounts/signup/", {"next": "/jogo/"}).content.decode()
        self.assertIn('name="destino" value="/jogo/"', h)
        self.assertNotIn('name="next"', h)

    def test_fluxo_real_do_cadastro_passa_pelas_boas_vindas(self):
        h = self.client.get("/accounts/signup/", {"next": "/jogo/"}).content.decode()
        self.assertIn('name="destino"', h)
        r = self.client.post("/accounts/signup/", {**DADOS, "destino": "/jogo/"})
        self.assertRedirects(r, "/accounts/boas-vindas/?next=%2Fjogo%2F", fetch_redirect_response=False)

    def test_erro_de_cadastro_mostra_resumo_e_mantem_o_destino(self):
        dados = {**DADOS, "destino": "/jogo/"}
        dados.pop("aceite")
        h = self.client.post("/accounts/signup/", dados).content.decode()
        self.assertIn("Não foi possível criar a conta", h)
        self.assertIn("Para criar a conta é preciso aceitar.", h)
        self.assertIn('name="destino" value="/jogo/"', h)

    def test_anonimo_vai_ao_login(self):
        r = self.client.get("/accounts/boas-vindas/")
        self.assertEqual(r.status_code, 302)
        self.assertIn("/accounts/login/", r["Location"])


@override_settings(ACCOUNT_EMAIL_VERIFICATION="none")
class AvisosTests(TestCase):
    """Sucesso e erro precisam ser visíveis, claros e aparecer na tela certa."""

    def _criar(self):
        return User.objects.create_user("maria", "maria@ex.com", "Senha-forte-123!")

    def test_login_errado_mostra_resumo_claro(self):
        self._criar()
        h = self.client.post("/accounts/login/", {"login": "maria", "password": "errada"}).content.decode()
        self.assertIn("Não foi possível entrar.", h)
        self.assertIn('role="alert"', h)
        self.assertIn("incorretos", h)

    def test_login_vazio_pede_para_preencher(self):
        h = self.client.post("/accounts/login/", {}).content.decode()
        self.assertIn("Preencha os campos destacados para entrar.", h)

    def test_email_repetido_mostra_erro_no_campo(self):
        self._criar()
        h = self.client.post("/accounts/signup/", {**DADOS, "email": "maria@ex.com"}).content.decode()
        self.assertIn("Não foi possível criar a conta", h)
        self.assertIn("já está registrado", h)

    def test_sair_mostra_aviso_na_home(self):
        self.client.force_login(self._criar())
        r = self.client.post("/accounts/logout/", follow=True)
        h = r.content.decode()
        self.assertIn("Você saiu da conta. Até logo!", h)
        self.assertIn('class="mensagem success"', h)
        self.assertIn("mensagens--flutuante", h)

    def test_aviso_so_aparece_uma_vez(self):
        self.client.force_login(self._criar())
        self.client.post("/accounts/logout/", follow=True)
        self.assertNotIn("Você saiu da conta", self.client.get("/").content.decode())

    def test_entrar_para_o_jogo_nao_deixa_aviso_preso(self):
        self._criar()
        self.client.post("/accounts/login/", {"login": "maria", "password": "Senha-forte-123!", "next": "/jogo/"})
        self.assertNotIn("Você entrou como", self.client.get("/").content.decode())

    def test_entrar_normalmente_mostra_aviso_de_boas_vindas(self):
        self._criar()
        r = self.client.post("/accounts/login/", {"login": "maria", "password": "Senha-forte-123!"}, follow=True)
        self.assertIn("Você entrou como maria.", r.content.decode())

    def test_cadastro_nao_duplica_aviso_nas_boas_vindas(self):
        r = self.client.post("/accounts/signup/", DADOS, follow=True)
        h = r.content.decode()
        self.assertIn("Conta criada!", h)
        self.assertNotIn("Você entrou como", h)

    def test_painel_de_gestao_usa_o_mesmo_aviso(self):
        adm = User.objects.create_user("adm", "adm@ex.com", "Senha-forte-123!", is_staff=True)
        from django.contrib.auth.models import Permission
        adm.user_permissions.add(Permission.objects.get(codename="delete_user"))
        self.client.force_login(adm)
        alvo = self._criar()
        h = self.client.post(reverse("gestao:remover", args=[alvo.pk]), {"confirmacao": "errado"}).content.decode()
        self.assertIn("Não foi possível remover.", h)
        r = self.client.post(reverse("gestao:remover", args=[alvo.pk]), {"confirmacao": alvo.username}, follow=True)
        self.assertIn('class="mensagem success"', r.content.decode())
