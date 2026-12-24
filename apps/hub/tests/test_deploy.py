"""O proxy de exemplo precisa aceitar tudo o que a aplicação aceita; senão o nginx responde 413 antes do Django."""
import re

from django.conf import settings
from django.test import SimpleTestCase

from apps.hub.saves import MAX_CORPO

FOTO_MAXIMA = 5 * 1024 * 1024  # PerfilForm.clean_nova_foto
FOLGA_MULTIPART = 64 * 1024    # demais campos do formulário e cabeçalhos das partes


class LimiteDeCorpoNoNginxTest(SimpleTestCase):
    def test_limite_cobre_save_e_foto(self):
        conf = (settings.BASE_DIR / "deploy" / "nginx-horizonte.conf").read_text(encoding="utf-8")
        limites = re.findall(r"^\s*client_max_body_size\s+(\d+)([kmg]?)\s*;", conf, re.M | re.I)
        self.assertTrue(limites, "sem client_max_body_size o nginx usa 1m")
        for numero, unidade in limites:
            limite = int(numero) * 1024 ** " kmg".index(unidade.lower() or " ")
            self.assertGreaterEqual(limite, MAX_CORPO)
            self.assertGreaterEqual(limite, FOTO_MAXIMA + FOLGA_MULTIPART)
