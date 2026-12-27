from django.test import TestCase
from django.urls import reverse

from apps.site_publico import conteudo
from apps.site_publico.tests.checagens import checar_html


class HomeImersivaTests(TestCase):
    def setUp(self):
        self.r = self.client.get(reverse("site_publico:inicio"))
        self.html = self.r.content.decode()

    def test_status(self):
        self.assertEqual(self.r.status_code, 200)

    def test_estrutura_seo_acessibilidade_e_regras_do_briefing(self):
        self.assertEqual(checar_html(self.html), [])

    def test_acesso_ao_jogo_preservado(self):
        self.assertIn(f'href="{reverse("jogo_modular")}"', self.html)
        self.assertEqual(reverse("jogo_modular"), "/jogo-modular/")

    def test_menu_e_ctas_so_apontam_para_secoes_prontas(self):
        for m in conteudo.MENU:
            self.assertEqual(f'data-secao="{m["alvo"]}"' in self.html, m["pronta"], m["alvo"])
        for s in conteudo.SLIDES_IMERSIVOS:
            self.assertEqual(f'href="#{s["alvo"]}">{s["cta"]}' in self.html, s["pronta"], s["alvo"])

    def test_dados_dos_reinos(self):
        self.assertEqual(len(conteudo.REINOS), 10)
        self.assertEqual(sum(1 for r in conteudo.REINOS if r["fragmento"]), 7)
        self.assertEqual(len(conteudo.CORES_FRAGMENTOS), len(conteudo.HISTORIA["fragmentos"]))

    def test_cena_3d_compativel_com_csp(self):
        self.assertIn('id="dados-cena" type="application/json"', self.html)
        self.assertIn("portal/js/imersivo/home.js", self.html)

    def test_cabecalho_csp_do_site_nao_permite_inline_nem_cdn(self):
        csp = self.r.headers.get("Content-Security-Policy-Report-Only", "") or self.r.headers.get("Content-Security-Policy", "")
        self.assertIn("script-src 'self'", csp)
        self.assertNotIn("unsafe-inline'", csp.split("script-src")[1].split(";")[0])
