import io, tempfile
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image
from apps.hub.models import SaveJogo
from apps.perfil.models import Avatar, Marco, Perfil

@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class PerfilTests(TestCase):
    def setUp(self):
        self.u = User.objects.create_user("ana")
        self.client.force_login(self.u)

    def img(self):
        b = io.BytesIO()
        Image.new("RGB", (800, 600)).save(b, "PNG")
        return SimpleUploadedFile("a.png", b.getvalue(), "image/png")

    def test_exige_login(self):
        self.client.logout()
        self.assertEqual(self.client.get("/perfil/").status_code, 302)

    def test_edita_recorta_e_nao_altera_progressao(self):
        r = self.client.post("/perfil/", {"apelido": "Aninha", "nova_foto": self.img(), "nivel": 99, "xp": 999})
        self.assertEqual(r.status_code, 302)
        p = Perfil.objects.get(usuario=self.u)
        self.assertEqual((p.apelido, p.nivel, p.xp, p.foto.width, p.foto.height), ("Aninha", 1, 0, 512, 512))

    def test_avatar_bloqueado(self):
        a = Avatar.objects.create(nome="M", categoria="Magos", imagem=self.img(), nivel_necessario=5)
        self.client.post(f"/perfil/avatar/{a.pk}/")
        self.assertIsNone(Perfil.objects.get(usuario=self.u).avatar)

    def test_privacidade(self):
        self.client.post("/perfil/", {"nova_foto": self.img()})
        p = Perfil.objects.get()
        self.client.logout()
        self.assertEqual(self.client.get(f"/perfil/{p.codigo}/").status_code, 404)
        Perfil.objects.update(publico=True)
        self.assertEqual(self.client.get(f"/perfil/{p.codigo}/").status_code, 200)
        self.assertEqual(self.client.get(f"/perfil/{p.codigo}/foto/").status_code, 404)

    def test_perfil_publico_nao_mostra_biografia_nem_foto(self):
        self.client.post("/perfil/", {"apelido": "Aninha", "biografia": "moro na rua tal", "publico": "on", "nova_foto": self.img()})
        Perfil.objects.update(mostrar_foto=True)  # marcado antes desta regra: não vale mais
        p = Perfil.objects.get()
        url, foto = f"/perfil/{p.codigo}/", f"/perfil/{p.codigo}/foto/"
        self.assertEqual(self.client.get(foto).status_code, 200)  # a dona continua vendo
        visitante = User.objects.create_user("bia")
        for quem in (None, visitante):
            self.client.logout()
            if quem:
                self.client.force_login(quem)
            r = self.client.get(url)
            self.assertContains(r, "Aninha")
            self.assertNotContains(r, "moro na rua tal")
            self.assertNotContains(r, foto)
            self.assertEqual(self.client.get(foto).status_code, 404)

    def test_denuncia_e_ocultacao_pela_equipe(self):
        self.client.post("/perfil/", {"apelido": "Aninha", "publico": "on"})
        p = Perfil.objects.get()
        url = f"/perfil/{p.codigo}/"
        self.assertNotContains(self.client.get(url), "Denunciar")  # a dona não denuncia a si mesma
        self.client.logout()
        with override_settings(PRIVACIDADE_EMAIL="equipe@exemplo.org"):
            self.assertContains(self.client.get(url), f"mailto:equipe@exemplo.org?subject=Den%C3%BAncia%20do%20perfil%20{p.codigo}")
        Perfil.objects.update(oculto_pela_equipe=True)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.client.force_login(self.u)
        self.client.post("/perfil/", {"publico": "on"})  # salvar de novo não reexibe
        self.assertTrue(Perfil.objects.get().oculto_pela_equipe)
        self.assertContains(self.client.get("/perfil/"), "ocultado pela equipe")

    def test_formulario_nao_oferece_foto_publica(self):
        from apps.perfil.forms import PerfilForm
        self.assertNotIn("mostrar_foto", PerfilForm().fields)

    def test_progresso_vem_do_save_da_propria_conta(self):
        outro = User.objects.create_user("bia")
        SaveJogo.objects.create(usuario=outro, chave="zonas_conhecimento_save_v2", valor='{"nivel": 50}')
        SaveJogo.objects.create(usuario=self.u, chave="zonas_conhecimento_save_v2", valor='{"nivel": 7, "xp": 120}')
        r = self.client.get("/perfil/")
        self.assertContains(r, "Nível 7, 120 XP")

    def test_conquistas_do_save(self):
        SaveJogo.objects.create(usuario=self.u, chave="zonas_conhecimento_save_v2", valor='{"conquistasDesbloqueadas": ["primeiros_passos", "inventada"]}')
        p = Perfil.objects.create(usuario=self.u)
        self.assertEqual([m["id"] for m in p.medalhas if m["feita"]], ["primeiros_passos"])
        self.assertContains(self.client.get("/perfil/"), "Primeiros Passos")

    def test_estatisticas_e_jornada_sem_duplicar(self):
        s = SaveJogo.objects.create(usuario=self.u, chave="zonas_conhecimento_save_v2", valor='{"nivel": 12, "conquistasDesbloqueadas": ["primeiros_passos"], "errantesDerrotados": {"total": 4}}')
        s.save()
        self.assertEqual(Marco.objects.filter(usuario=self.u).count(), 2)
        r = self.client.get("/perfil/")
        self.assertContains(r, "Alcançou o nível 10")
        self.assertContains(r, "<dd>4</dd>")


class MedalhasSemEmojiTests(TestCase):
    """Regra de design do projeto: ícones de linha, nunca emoji colorido, nas medalhas."""

    def test_toda_conquista_do_catalogo_vira_icone_svg(self):
        from django.template import Context, Template
        from apps.perfil import catalogo
        t = Template("{% load perfil_icones %}{{ e|medalha }}")
        for c in catalogo.conquistas():
            html = t.render(Context({"e": c["emoji"]}))
            self.assertIn("<svg", html, c["id"])
            self.assertNotIn(c["emoji"], html, c["id"])

    def test_descricao_troca_a_estrela_pela_palavra(self):
        from django.template import Context, Template
        out = Template("{% load perfil_icones %}{{ d|sem_emoji }}").render(Context({"d": "Tenha 50.000 ⭐ depositadas no banco."}))
        self.assertEqual(out, "Tenha 50.000 estrelas depositadas no banco.")


class MinimizacaoDeDadosTests(TestCase):
    def test_formulario_nao_pede_data_de_nascimento(self):
        from apps.perfil.forms import PerfilForm
        self.assertNotIn("nascimento", PerfilForm().fields)

    def test_formulario_orienta_sobre_dados_pessoais(self):
        from apps.perfil.forms import PerfilForm
        f = PerfilForm().fields
        self.assertIn("dados pessoais", f["biografia"].help_text)
        self.assertIn("link", f["publico"].help_text)


class ExcluirContaTests(TestCase):
    def setUp(self):
        self.u = User.objects.create_user("bia", email="bia@exemplo.com")
        self.client.force_login(self.u)
        SaveJogo.objects.create(usuario=self.u, chave="zonas_conhecimento_save_v2", valor="{}")
        Perfil.objects.create(usuario=self.u, apelido="B")

    def test_exige_login(self):
        self.client.logout()
        self.assertEqual(self.client.get("/perfil/excluir/").status_code, 302)

    def test_confirmacao_errada_nao_apaga(self):
        r = self.client.post("/perfil/excluir/", {"confirmacao": "outra"})
        self.assertEqual(r.status_code, 200)
        self.assertTrue(User.objects.filter(pk=self.u.pk).exists())

    def test_apaga_conta_dados_e_registra_sem_email_legivel(self):
        from apps.contas.models import RegistroRemocao
        r = self.client.post("/perfil/excluir/", {"confirmacao": "bia"})
        self.assertEqual(r.status_code, 302)
        self.assertFalse(User.objects.filter(username="bia").exists())
        self.assertFalse(Perfil.objects.exists() or SaveJogo.objects.exists())
        reg = RegistroRemocao.objects.get()
        self.assertNotIn("bia@exemplo.com", reg.email_hash)
        self.assertEqual(self.client.get("/perfil/").status_code, 302)  # sessão encerrada

    def test_equipe_nao_se_apaga_por_aqui(self):
        self.u.is_staff = True
        self.u.save()
        self.client.post("/perfil/excluir/", {"confirmacao": "bia"})
        self.assertTrue(User.objects.filter(pk=self.u.pk).exists())
