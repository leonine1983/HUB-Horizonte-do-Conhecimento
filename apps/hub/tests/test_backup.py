import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock
from urllib.parse import urlsplit, urlunsplit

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

    def test_url_invalida_nao_cai_no_sqlite(self):
        r = self.raiz
        with self.assertRaises(SystemExit):
            backup.criar(r / "db.sqlite3", r / "media", r / "bk", r / "senha", url="mysql://x@h/b")
        self.assertFalse(list((r / "bk").rglob("*.gpg")))

    def test_senha_do_postgres_vai_pelo_ambiente_e_falha_nao_gera_pacote(self):
        r = self.raiz
        falha = mock.Mock(returncode=1)
        with mock.patch.object(backup.shutil, "which", return_value="/usr/bin/x"), \
                mock.patch.object(backup.subprocess, "run", return_value=falha) as run, \
                self.assertRaises(SystemExit):
            backup.criar(None, r / "media", r / "bk", r / "senha", url="postgres://u:s%40gredo@h:5433/b")
        comando, ambiente = run.call_args.args[0], run.call_args.kwargs["env"]
        self.assertNotIn("s@gredo", " ".join(comando))
        self.assertEqual([ambiente[k] for k in ("PGUSER", "PGPASSWORD", "PGHOST", "PGPORT", "PGDATABASE")],
                         ["u", "s@gredo", "h", "5433", "b"])
        self.assertFalse(list((r / "bk").rglob("*.gpg")))


URL_PG = os.environ.get("DATABASE_URL", "")


@unittest.skipUnless(URL_PG and shutil.which("gpg") and shutil.which("pg_dump"),
                     "exige DATABASE_URL (PostgreSQL), pg_dump e gpg")
class BackupPostgresTests(SimpleTestCase):
    """Ensaio completo em bancos descartáveis: migrar, gravar, fazer backup e restaurar num banco vazio."""

    ORIGEM, VOLTA = "hub_ensaio_origem", "hub_ensaio_volta"

    def setUp(self):
        for banco in (self.ORIGEM, self.VOLTA):
            self._sql("postgres", f"DROP DATABASE IF EXISTS {banco}")
            self._sql("postgres", f"CREATE DATABASE {banco}")
            self.addCleanup(self._sql, "postgres", f"DROP DATABASE IF EXISTS {banco}")
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.raiz = Path(tmp.name)
        (self.raiz / "media").mkdir()
        (self.raiz / "media" / "foto.webp").write_bytes(b"foto")
        (self.raiz / "senha").write_text("uma-senha-de-teste-bem-comprida")

    def _url(self, banco):
        return urlunsplit(urlsplit(URL_PG)._replace(path=f"/{banco}"))

    def _sql(self, banco, comando):
        return subprocess.run(["psql", "-qtA", "-v", "ON_ERROR_STOP=1", "-c", comando],
                              env=backup._ambiente_pg(self._url(banco)), check=True,
                              capture_output=True, text=True).stdout.strip()

    def _manage(self, *args):
        subprocess.run([sys.executable, "manage.py", *args], cwd=settings.BASE_DIR, check=True,
                       env={**os.environ, "DATABASE_URL": self._url(self.ORIGEM)}, capture_output=True)

    def test_usuarios_saves_e_midias_voltam_num_banco_vazio(self):
        self._manage("migrate", "--noinput")
        self._manage("shell", "-c",
                     "from django.contrib.auth import get_user_model as g; from apps.hub.models import SaveJogo as S; "
                     "S.objects.create(usuario=g().objects.create_user('ensaio'), chave='k', valor='progresso', versao=1)")
        r = self.raiz
        arquivo = backup.criar(None, r / "media", r / "bk", r / "senha", url=self._url(self.ORIGEM))
        backup.restaurar(arquivo, r / "volta", r / "senha")
        self.assertFalse((r / "volta" / "db.sqlite3").exists())
        self.assertEqual((r / "volta" / "media" / "foto.webp").read_bytes(), b"foto")
        subprocess.run(["pg_restore", "--no-owner", "--exit-on-error", "--dbname", self.VOLTA,
                        str(r / "volta" / "db.dump")], env=backup._ambiente_pg(self._url(self.VOLTA)), check=True)
        self.assertEqual(self._sql(self.VOLTA, "SELECT u.username, s.chave, s.valor, s.versao FROM hub_savejogo s "
                                               "JOIN auth_user u ON u.id = s.usuario_id"), "ensaio|k|progresso|1")
