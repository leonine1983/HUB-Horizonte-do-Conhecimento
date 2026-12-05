import json

from django.test import TestCase, override_settings

from apps.site_publico.tests.checagens import checar_html, checar_sobre

DOM = "horizonte-conhecimento.cauans.solutions.icu"


@override_settings(INDEXAR=False)
class SeoDesligadoTests(TestCase):
    def test_padrao_e_noindex_sem_canonical(self):
        for url in ("/", "/sobre/"):
            h = self.client.get(url).content.decode()
            self.assertIn('<meta name="robots" content="noindex">', h)
            for ruim in ("canonical", "og:url", "og:image", "ld+json"):
                self.assertNotIn(ruim, h, url)

    def test_robots_bloqueia_e_sitemap_nao_existe(self):
        r = self.client.get("/robots.txt")
        self.assertEqual(r.status_code, 200); self.assertIn("Disallow: /\n", r.content.decode()); self.assertNotIn("Sitemap", r.content.decode())
        self.assertEqual(self.client.get("/sitemap.xml").status_code, 404)


@override_settings(INDEXAR=True)
class SeoLigadoTests(TestCase):
    def test_metadados_por_pagina_e_paginas_continuam_validas(self):
        h = self.client.get("/").content.decode()
        self.assertEqual(checar_html(h), [])  # JSON-LD não conta como script inline
        self.assertIn(f'<link rel="canonical" href="https://{DOM}/">', h)
        self.assertIn(f'content="https://{DOM}/static/portal/img/hero-fallback.webp"', h)
        self.assertNotIn('content="noindex"', h)
        s = self.client.get("/sobre/").content.decode()
        self.assertIn(f'<link rel="canonical" href="https://{DOM}/sobre/">', s)
        self.assertEqual(checar_sobre(s), [])

    def test_json_ld_valido(self):
        h = self.client.get("/").content.decode()
        bruto = h.split('<script type="application/ld+json">')[1].split("</script>")[0]
        d = json.loads(bruto)
        self.assertEqual((d["@type"], d["url"]), ("WebSite", f"https://{DOM}/"))

    def test_robots_e_sitemap(self):
        t = self.client.get("/robots.txt").content.decode()
        self.assertIn(f"Sitemap: https://{DOM}/sitemap.xml", t); self.assertNotIn("Disallow: /\n", t)
        x = self.client.get("/sitemap.xml")
        self.assertEqual(x["Content-Type"].split(";")[0], "application/xml")
        c = x.content.decode()
        self.assertIn(f"<loc>https://{DOM}/</loc>", c); self.assertIn(f"<loc>https://{DOM}/sobre/</loc>", c)
        self.assertNotIn("/jogo", c)
