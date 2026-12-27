import smtplib
import time
from unittest import mock

from django.core import mail
from django.core.cache import cache
from django.test import Client, SimpleTestCase, TestCase, override_settings
from django.urls import reverse

from apps.site_publico import antispam, conteudo
from apps.site_publico.tests.checagens import checar_html, checar_sobre
from config import contato as cfg

DESTINO = "equipe@exemplo.org"
SEM_CONTATO = {"email": "", "telefone": "", "redes": []}
COM_CONTATO = {"email": "oi@exemplo.org", "telefone": "+55 73 99999-0000",
               "redes": [{"nome": "Instagram", "url": "https://exemplo.org/horizonte"}]}
VALIDO = {"nome": "Ana Souza", "email": "ana@exemplo.com", "assunto": "escolas",
          "mensagem": "Somos uma escola municipal e queremos conhecer o projeto.", "consentimento": "on"}
LOCMEM = "django.core.mail.backends.locmem.EmailBackend"


def token_com_idade(segundos):
    """Token que parece ter sido emitido há `segundos` (para testar o tempo mínimo/máximo)."""
    with mock.patch("django.core.signing.time.time", return_value=time.time() - segundos), \
         mock.patch("apps.site_publico.antispam.time.time", return_value=time.time() - segundos):
        return antispam.novo_token()


class Base(TestCase):
    def setUp(self):
        cache.clear()
        self.url = reverse("site_publico:sobre")

    def enviar(self, dados=None, idade=10, **extra):
        d = {**VALIDO, "t": token_com_idade(idade), "empresa_site": ""}
        d.update(dados or {})
        d = {k: v for k, v in d.items() if v is not None}
        return self.client.post(self.url, d, **extra)


@override_settings(CONTATO=SEM_CONTATO, CONTATO_DESTINO="")
class PaginaSemConfiguracaoTests(Base):
    """Estado de fábrica: nada de contato inventado e formulário desativado."""
    def setUp(self):
        super().setUp(); self.r = self.client.get(self.url); self.html = self.r.content.decode()

    def test_rota_e_status(self):
        self.assertEqual(self.url, "/sobre/")
        self.assertEqual(self.r.status_code, 200)

    def test_estrutura_acessibilidade_e_nada_inventado(self):
        self.assertEqual(checar_sobre(self.html, contato_configurado=False), [])
        self.assertNotIn("mailto:", self.html); self.assertNotIn("tel:", self.html)
        self.assertIn("Os canais oficiais de contato serão divulgados", self.html)

    def test_formulario_desativado_e_honesto(self):
        self.assertNotIn("<form", self.html)
        self.assertIn("ainda não está disponível", self.html)

    def test_post_sem_destino_nao_envia_nada(self):
        r = self.enviar()
        self.assertEqual(r.status_code, 503); self.assertEqual(len(mail.outbox), 0)

    def test_menu_marca_pagina_atual_e_mantem_jogo(self):
        self.assertIn('data-secao="sobre" aria-current="page"', self.html)
        self.assertIn('href="/jogo-modular/"', self.html)
        self.assertIn('href="/#aprendizagem"', self.html)  # "Ver exemplos na aventura" leva à Home

    def test_sem_cache_e_csp_estrita(self):
        self.assertIn("no-store", self.r.headers.get("Cache-Control", ""))
        csp = self.r.headers.get("Content-Security-Policy-Report-Only", "") or self.r.headers.get("Content-Security-Policy", "")
        script = csp.split("script-src")[1].split(";")[0]
        self.assertIn("'self'", script); self.assertNotIn("unsafe-inline", script); self.assertIn("form-action 'self'", csp)

    def test_nao_aceita_outros_metodos(self):
        self.assertEqual(self.client.put(self.url).status_code, 405)
        self.assertEqual(self.client.delete(self.url).status_code, 405)


class HomeConectadaTests(TestCase):
    def test_home_continua_valida_e_menu_leva_ao_sobre(self):
        html = self.client.get("/").content.decode()
        self.assertEqual(checar_html(html), [])
        self.assertIn('href="/sobre/" data-secao="sobre"', html)
        self.assertIn('<li><a href="/sobre/">Sobre</a></li>', html)
        self.assertNotIn('aria-current="page"', html)

    def test_sobre_esta_no_menu_pronto(self):
        sobre = [m for m in conteudo.MENU if m["alvo"] == "sobre"]
        self.assertEqual(len(sobre), 1); self.assertTrue(sobre[0]["pronta"])


@override_settings(CONTATO=COM_CONTATO, CONTATO_DESTINO=DESTINO, EMAIL_BACKEND=LOCMEM)
class CanaisConfiguradosTests(Base):
    def test_canais_aparecem_so_quando_configurados(self):
        html = self.client.get(self.url).content.decode()
        self.assertEqual(checar_sobre(html, contato_configurado=True), [])
        self.assertIn('href="mailto:oi@exemplo.org"', html)
        self.assertIn('href="tel:+5573999990000"', html)
        self.assertIn('href="https://exemplo.org/horizonte" rel="noopener noreferrer me"', html)
        self.assertIn("<form", html)


@override_settings(CONTATO=SEM_CONTATO, CONTATO_DESTINO=DESTINO, EMAIL_BACKEND=LOCMEM)
class FormularioTests(Base):
    def test_envio_valido_entrega_email_e_redireciona(self):
        r = self.enviar()
        self.assertEqual(r.status_code, 302)
        self.assertEqual(r["Location"], "/sobre/?enviado=1#contato")
        self.assertEqual(len(mail.outbox), 1)
        m = mail.outbox[0]
        self.assertEqual(m.to, [DESTINO]); self.assertEqual(m.reply_to, ["ana@exemplo.com"])
        self.assertEqual(m.subject, "[Horizonte do Conhecimento] Escolas e professores")
        self.assertIn("Ana Souza", m.body); self.assertIn("escola municipal", m.body)
        ok = self.client.get("/sobre/?enviado=1").content.decode()
        self.assertIn("Mensagem enviada!", ok); self.assertIn('role="status"', ok)

    def test_pagina_do_formulario_e_valida(self):
        html = self.client.get(self.url).content.decode()
        self.assertEqual(checar_sobre(html), [])
        self.assertIn('name="csrfmiddlewaretoken"', html)

    def test_campos_invalidos_mostram_erros_e_preservam_texto(self):
        casos = {
            "nome": ("A", "pelo menos 2 letras"), "email": ("nao-e-email", "parece incompleto"),
            "assunto": ("hackeado", "Escolha um assunto"), "mensagem": ("curta", "pelo menos 10"),
            "consentimento": (None, "Marque a caixa"),
        }
        for campo, (valor, msg) in casos.items():
            with self.subTest(campo=campo):
                cache.clear()
                r = self.enviar({campo: valor})
                self.assertEqual(r.status_code, 400); self.assertEqual(len(mail.outbox), 0)
                html = r.content.decode()
                self.assertIn(msg, html); self.assertIn('role="alert"', html); self.assertIn('aria-invalid="true"', html)
                self.assertIn("Ana Souza" if campo != "nome" else "value=\"A\"", html)

    def test_limites_de_tamanho(self):
        self.assertEqual(self.enviar({"mensagem": "x" * 2001}).status_code, 400)
        cache.clear()
        self.assertEqual(self.enviar({"nome": "n" * 81}).status_code, 400)
        self.assertEqual(len(mail.outbox), 0)

    def test_muitos_links_sao_recusados(self):
        r = self.enviar({"mensagem": "Veja http://a.com e http://b.com e http://c.com agora mesmo"})
        self.assertEqual(r.status_code, 400); self.assertIn("muitos links", r.content.decode())

    def test_injecao_de_cabecalho_e_html_sao_neutralizados(self):
        r = self.enviar({"nome": "Ana\r\nBcc: alvo@exemplo.com", "mensagem": "<script>alert(1)</script> mensagem comprida o bastante"})
        self.assertEqual(r.status_code, 302)
        m = mail.outbox[0]
        self.assertEqual(m.bcc, []); self.assertNotIn("Bcc", m.message().as_string().split("\n\n")[0])
        self.assertIn("Nome: Ana Bcc: alvo@exemplo.com", m.body)
        # exibição: reenvio com erro escapa HTML
        r = self.enviar({"mensagem": "<script>alert(1)</script>", "nome": "A"})
        self.assertNotIn("<script>alert(1)</script>", r.content.decode()); self.assertIn("&lt;script&gt;", r.content.decode())

    def test_caracteres_de_controle_no_nome_sao_removidos(self):
        r = self.enviar({"nome": "Ana\x07\x7fSouza"})
        self.assertEqual(r.status_code, 302)
        self.assertIn("Nome: Ana Souza\n", mail.outbox[0].body)

    def test_honeypot_preenchido_finge_sucesso_e_nao_envia(self):
        r = self.enviar({"empresa_site": "http://spam.exemplo"})
        self.assertEqual(r.status_code, 302); self.assertEqual(r["Location"], "/sobre/?enviado=1#contato")
        self.assertEqual(len(mail.outbox), 0)

    def test_token_ausente_invalido_rapido_e_expirado(self):
        casos = {"ausente": ("", "validar o formulário"), "adulterado": ("lixo:123:abc", "validar o formulário"),
                 "rapido": (token_com_idade(0), "rápido demais"), "expirado": (token_com_idade(3 * 3600), "muito tempo")}
        for nome, (tok, msg) in casos.items():
            with self.subTest(nome):
                cache.clear()
                r = self.client.post(self.url, {**VALIDO, "t": tok, "empresa_site": ""})
                self.assertEqual(r.status_code, 400); self.assertIn(msg, r.content.decode()); self.assertEqual(len(mail.outbox), 0)

    def test_token_rapido_e_reaproveitado_para_nao_recomecar_o_tempo(self):
        # Relógio parado: num runner lento o token de 1 s chegava a 3 s e o envio era aceito (302).
        with mock.patch("time.time", return_value=time.time()):
            tok = token_com_idade(1)
            r = self.client.post(self.url, {**VALIDO, "t": tok, "empresa_site": ""})
        self.assertIn(f'name="t" value="{tok}"', r.content.decode())

    def test_csrf_e_exigido(self):
        c = Client(enforce_csrf_checks=True)
        r = c.post(self.url, {**VALIDO, "t": token_com_idade(10)})
        self.assertEqual(r.status_code, 403); self.assertEqual(len(mail.outbox), 0)
        # com cookie + token do formulário passa
        html = c.get(self.url).content.decode()
        csrf = html.split('name="csrfmiddlewaretoken" value="')[1].split('"')[0]
        r = c.post(self.url, {**VALIDO, "t": token_com_idade(10), "csrfmiddlewaretoken": csrf})
        self.assertEqual(r.status_code, 302); self.assertEqual(len(mail.outbox), 1)

    @override_settings(CONTATO_LIMITE_POR_IP=2)
    def test_limite_por_ip(self):
        self.assertEqual(self.enviar().status_code, 302); self.assertEqual(self.enviar().status_code, 302)
        r = self.enviar()
        self.assertEqual(r.status_code, 429); self.assertIn("Retry-After", r.headers); self.assertEqual(len(mail.outbox), 2)
        self.assertIn("Muitas tentativas", r.content.decode())
        self.assertEqual(self.enviar(REMOTE_ADDR="10.9.9.9").status_code, 302)  # outro IP não é afetado

    @override_settings(CONTATO_LIMITE_GLOBAL=1)
    def test_limite_global(self):
        self.assertEqual(self.enviar().status_code, 302)
        self.assertEqual(self.enviar(REMOTE_ADDR="10.1.1.1").status_code, 429)

    @override_settings(CONTATO_LIMITE_POR_IP=1, CONTATO_PROXY_CONFIAVEL=True)
    def test_ip_atras_do_proxy_usa_o_ultimo_item_e_ignora_forjado(self):
        self.assertEqual(self.enviar(HTTP_X_FORWARDED_FOR="1.1.1.1, 9.9.9.9").status_code, 302)
        # cliente tenta fugir do limite trocando o PRIMEIRO item; o último (visto pelo nginx) é o mesmo
        self.assertEqual(self.enviar(HTTP_X_FORWARDED_FOR="2.2.2.2, 9.9.9.9").status_code, 429)
        self.assertEqual(self.enviar(HTTP_X_FORWARDED_FOR="2.2.2.2, 8.8.8.8").status_code, 302)

    @override_settings(CONTATO_LIMITE_POR_IP=1)
    def test_sem_proxy_confiavel_xff_e_ignorado(self):
        self.assertEqual(self.enviar(HTTP_X_FORWARDED_FOR="1.1.1.1").status_code, 302)
        self.assertEqual(self.enviar(HTTP_X_FORWARDED_FOR="2.2.2.2").status_code, 429)

    def test_falha_do_smtp_nao_perde_o_texto_nem_vaza_detalhes(self):
        with mock.patch("apps.site_publico.views.EmailMessage.send", side_effect=smtplib.SMTPException("senha errada: segredo")), \
             self.assertLogs("apps.site_publico.views", level="ERROR"):
            r = self.enviar()
        html = r.content.decode()
        self.assertEqual(r.status_code, 503); self.assertIn("Não conseguimos enviar", html)
        self.assertIn("Somos uma escola municipal", html); self.assertNotIn("segredo", html)

    def test_nao_guarda_ip_em_claro_no_cache(self):
        self.enviar(REMOTE_ADDR="203.0.113.77")
        chaves = [k for k in cache._cache.keys()] if hasattr(cache, "_cache") else []
        self.assertTrue(chaves); self.assertFalse([k for k in chaves if "203.0.113.77" in str(k)])


class AntispamUnitTests(SimpleTestCase):
    def test_token(self):
        self.assertEqual(antispam.checar_token(token_com_idade(10))[0], True)
        self.assertEqual(antispam.checar_token(token_com_idade(1)), (False, "rapido"))
        self.assertEqual(antispam.checar_token(token_com_idade(antispam.IDADE_MAXIMA + 5)), (False, "expirado"))
        self.assertEqual(antispam.checar_token("")[1], "invalido")
        self.assertEqual(antispam.checar_token("a:b:c")[1], "invalido")


class ConfiguracaoDeContatoTests(SimpleTestCase):
    def test_email(self):
        self.assertEqual(cfg.ler_email(" a@b.co "), "a@b.co")
        for ruim in ("", "sem-arroba", "a@b", "a b@c.com", "a@b.com, x@y.com", "<a@b.com>", "a@b.com\nBcc:x@y.com"):
            self.assertEqual(cfg.ler_email(ruim), "", ruim)

    def test_telefone(self):
        self.assertEqual(cfg.ler_telefone("+55 (73) 99999-0000"), "+55 (73) 99999-0000")
        self.assertEqual(cfg.telefone_href("+55 (73) 99999-0000"), "+5573999990000")
        for ruim in ("", "123", "abc12345678", "javascript:alert(1)", "99999-0000;rm"):
            self.assertEqual(cfg.ler_telefone(ruim), "", ruim)

    def test_redes(self):
        ok = cfg.ler_redes("Instagram=https://instagram.com/x; YouTube=https://youtube.com/@y\nInstagram=https://instagram.com/x")
        self.assertEqual([r["nome"] for r in ok], ["Instagram", "YouTube"])
        for ruim in ("A=http://inseguro.com", "A=javascript:alert(1)", "A=https://u:p@host.com", "=https://x.com", "semigual",
                     "A=https://", "A=//x.com", 'A=https://x.com/"onmouseover=1', "A=data:text/html,x", "A=ftp://x.com"):
            self.assertEqual(cfg.ler_redes(ruim), [], ruim)

    def test_padrao_do_projeto_e_vazio(self):
        """Sem variáveis de ambiente, NENHUM canal existe e o formulário fica desativado (nada inventado)."""
        import json, os, subprocess, sys
        from django.conf import settings
        env = {k: v for k, v in os.environ.items() if not k.startswith("DJANGO_")}
        env["DJANGO_DEBUG"] = "1"
        out = subprocess.run([sys.executable, "-c", "import json;from config import settings as s;print(json.dumps([s.CONTATO, s.CONTATO_DESTINO]))"],
                             cwd=settings.BASE_DIR, env=env, capture_output=True, text=True, check=True).stdout
        self.assertEqual(json.loads(out), [{"email": "", "telefone": "", "redes": []}, ""])

    def test_ambiente_configura_canais_e_descarta_invalidos(self):
        import json, os, subprocess, sys
        from django.conf import settings
        env = {k: v for k, v in os.environ.items() if not k.startswith("DJANGO_")}
        env.update(DJANGO_DEBUG="1", DJANGO_CONTATO_EMAIL="oi@exemplo.org", DJANGO_CONTATO_TELEFONE="abc",
                   DJANGO_CONTATO_REDES="Insta=https://exemplo.org/x;Ruim=http://exemplo.org")
        out = subprocess.run([sys.executable, "-c", "import json;from config import settings as s;print(json.dumps([s.CONTATO, s.CONTATO_DESTINO]))"],
                             cwd=settings.BASE_DIR, env=env, capture_output=True, text=True, check=True).stdout
        self.assertEqual(json.loads(out), [{"email": "oi@exemplo.org", "telefone": "", "redes": [{"nome": "Insta", "url": "https://exemplo.org/x"}]}, "oi@exemplo.org"])
