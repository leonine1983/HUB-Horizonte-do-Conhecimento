import pathlib
import sys

ARQ = pathlib.Path("apps/site_publico/tests/test_login.py")
texto = ARQ.read_text(encoding="utf-8")

trocas = [
    (
        '        self.assertIn("/accounts/google/login/", h)\n'
        '        self.assertNotIn(\'type="password"\', h)\n',
        '        self.assertIn("/accounts/google/login/", h)\n'
        '        self.assertIn(\'type="password"\', h)  # login novo: usuario e senha\n',
    ),
    (
        "def test_mostra_google_e_nao_pede_senha(self):",
        "def test_mostra_google_e_tambem_pede_senha(self):",
    ),
    (
        '        self.assertIn("Entrar com Google", h)\n'
        '        self.assertIn("Entrar com Facebook", h)\n'
        '        self.assertEqual(h.count(\'aria-disabled="true"\'), 2)\n'
        '        self.assertNotIn("/accounts/google/login/", h)\n',
        '        self.assertNotIn("Entrar com Google", h)\n'
        '        self.assertNotIn("Entrar com Facebook", h)\n'
        '        self.assertEqual(h.count(\'aria-disabled="true"\'), 0)\n'
        '        self.assertNotIn("/accounts/google/login/", h)\n'
        '        self.assertIn("Criar conta", h)\n',
    ),
    (
        "def test_sem_credenciais_botoes_aparecem_desativados(self):",
        "def test_sem_credenciais_nao_mostra_botao_social(self):",
    ),
    (
        '        self.assertEqual(h.count(\'aria-disabled="true"\'), 1)  # só o Facebook segue desativado\n',
        '        self.assertEqual(h.count(\'aria-disabled="true"\'), 0)  # Facebook nao aparece sem credenciais\n'
        '        self.assertNotIn("Entrar com Facebook", h)\n',
    ),
]

for antigo, novo in trocas:
    if texto.count(antigo) != 1:
        sys.exit(f"ERRO: trecho nao encontrado exatamente uma vez:\n{antigo}")
    texto = texto.replace(antigo, novo)

ARQ.write_text(texto, encoding="utf-8")
print("test_login.py ajustado:", len(trocas), "trocas aplicadas")
