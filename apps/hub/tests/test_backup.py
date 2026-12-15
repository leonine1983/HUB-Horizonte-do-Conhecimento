import os
import shutil
import sqlite3
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from django.conf import settings
from django.test import SimpleTestCase

sys.path.insert(0, str(Path(settings.BASE_DIR) / "tools"))
import backup  # noqa: E402


@unittest.skipIf(os.name == "nt" or not shutil.which("gpg"), "o backup roda no servidor Linux, com gpg")
class BackupTests(SimpleTestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        r = self.raiz = Path(tmp.name)
        con = sqlite3.connect(r / "db.sqlite3")
        con.execute("create table t(v)")
        con.execute("insert into t values('segredo-do-jogador')")
        con.commit()
        con.close()
        (r / "media").mkdir()
        (r / "media" / "foto.webp").write_bytes(b"foto")
        (r / "senha").write_text("uma-senha-de-teste-bem-comprida")

    def _criar(self, quando=None):
        r = self.raiz
        return backup.criar(r / "db.sqlite3", r / "media", r / "bk", r / "senha", quando)

    def test_cifra_e_restaura(self):
        arquivo = self._criar()
        self.assertNotIn(b"segredo-do-jogador", arquivo.read_bytes())
        destino = self.raiz / "volta"
        backup.restaurar(arquivo, destino, self.raiz / "senha")
        con = sqlite3.connect(destino / "db.sqlite3")
        self.assertEqual(con.execute("select v from t").fetchone()[0], "segredo-do-jogador")
        con.close()
        self.assertEqual((destino / "media" / "foto.webp").read_bytes(), b"foto")

    def test_retencao_de_30_diarios_e_12_mensais(self):
        inicio = datetime(2025, 1, 1, tzinfo=timezone.utc)
        for i in range(32):
            self._criar(inicio + timedelta(days=i))
        for i in range(2, 14):
            self._criar(datetime(2025 + i // 12, i % 12 + 1, 15, tzinfo=timezone.utc))
        self.assertEqual(len(list((self.raiz / "bk" / "diarios").iterdir())), 30)
        self.assertEqual(len(list((self.raiz / "bk" / "mensais").iterdir())), 12)

    def test_senha_curta_e_recusada(self):
        (self.raiz / "senha").write_text("123")
        with self.assertRaises(SystemExit):
            self._criar()

    def test_pasta_de_midia_ausente_falha(self):
        shutil.rmtree(self.raiz / "media")
        with self.assertRaises(SystemExit):
            self._criar()
        self.assertFalse(list((self.raiz / "bk").rglob("*.gpg")))
