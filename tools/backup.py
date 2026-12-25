#!/usr/bin/env python3
"""Backup cifrado (AES-256, via gpg) do banco (SQLite ou PostgreSQL) e das mídias. Só biblioteca padrão.

Ambiente: DJANGO_MEDIA_ROOT e DATABASE_URL ou DJANGO_DB_PATH (os mesmos do site), HUB_BACKUP_DIR e
HUB_BACKUP_SENHA_ARQUIVO. Com DATABASE_URL o pacote leva db.dump (pg_dump -Fc); sem ela, db.sqlite3.
Uso:  python tools/backup.py                      cria o backup e aplica a retenção
      python tools/backup.py restaurar ARQ PASTA  abre um backup numa pasta vazia (nunca sobre a produção)
"""
import os
import shutil
import sqlite3
import subprocess
import sys
import tarfile
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote, urlparse

DIARIOS, MENSAIS = 30, 12
PADRAO = "hub-*.tar.gz.gpg"


def _gpg(senha: Path, pasta_gpg: str, *args):
    subprocess.run(["gpg", "--homedir", pasta_gpg, "--batch", "--yes", "--quiet", "--no-symkey-cache",
                    "--pinentry-mode", "loopback", "--passphrase-file", str(senha), *args], check=True)


def _podar(pasta: Path, manter: int):
    for velho in sorted(pasta.glob(PADRAO))[:-manter]:
        velho.unlink()


def _ambiente_pg(url: str) -> dict:
    """Variáveis do libpq a partir da DATABASE_URL, lida como em config/settings.py.

    A senha vai pelo ambiente: na linha de comando ela apareceria na lista de processos.
    """
    u = urlparse(url)
    if u.scheme not in ("postgres", "postgresql"):
        raise SystemExit("DATABASE_URL deve começar com postgres:// ou postgresql://")
    partes = {"PGDATABASE": unquote(u.path.lstrip("/")), "PGUSER": unquote(u.username or ""),
              "PGPASSWORD": unquote(u.password or ""), "PGHOST": u.hostname or "", "PGPORT": str(u.port or "")}
    if not partes["PGDATABASE"]:
        raise SystemExit("A DATABASE_URL não informa o nome do banco.")
    return {**os.environ, **{k: v for k, v in partes.items() if v}}


def _dump_postgres(url: str, saida: Path):
    ambiente = _ambiente_pg(url)
    for programa in ("pg_dump", "pg_restore"):
        if not shutil.which(programa):
            raise SystemExit(f"{programa} não encontrado. Instale o cliente do PostgreSQL (versão igual ou maior que a do servidor).")
    if subprocess.run(["pg_dump", "--format=custom", "--no-password", "--file", str(saida)], env=ambiente).returncode:
        raise SystemExit("O pg_dump falhou (mensagem acima). Nenhum backup foi criado.")
    if subprocess.run(["pg_restore", "--list", str(saida)], stdout=subprocess.DEVNULL).returncode:
        raise SystemExit("O dump gerado não pôde ser lido pelo pg_restore. Nenhum backup foi criado.")


def _copiar_sqlite(banco: Path, copia: Path):
    origem, alvo = sqlite3.connect(banco), sqlite3.connect(copia)
    try:
        origem.backup(alvo)  # cópia consistente mesmo com o site em uso
        if alvo.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
            raise SystemExit("A cópia do banco falhou na verificação de integridade.")
    finally:
        origem.close()
        alvo.close()


def criar(banco, midia: Path, destino: Path, senha: Path, agora=None, url: str = "") -> Path:
    """Com `url` (DATABASE_URL) o banco é o PostgreSQL e `banco` é ignorado."""
    if not url and not banco.is_file():
        raise SystemExit(f"Banco não encontrado: {banco}")
    if not midia.is_dir():
        raise SystemExit(f"Pasta de mídias não encontrada: {midia}. Corrija DJANGO_MEDIA_ROOT; sem isso o backup sairia sem as fotos.")
    if not senha.is_file() or len(senha.read_text().strip()) < 20:
        raise SystemExit("O arquivo da senha precisa existir e ter ao menos 20 caracteres.")
    agora = agora or datetime.now(timezone.utc)
    diarios, mensais = destino / "diarios", destino / "mensais"
    for pasta in (diarios, mensais):
        pasta.mkdir(parents=True, exist_ok=True)
    saida = diarios / f"hub-{agora:%Y%m%d-%H%M%S}.tar.gz.gpg"
    with tempfile.TemporaryDirectory() as tmp:
        nome = "db.dump" if url else "db.sqlite3"
        copia, pacote = Path(tmp) / nome, Path(tmp) / "pacote.tar.gz"
        if url:
            _dump_postgres(url, copia)
        else:
            _copiar_sqlite(banco, copia)
        with tarfile.open(pacote, "w:gz") as tar:
            tar.add(copia, nome)
            tar.add(midia, "media")
        parcial = saida.with_suffix(".parcial")
        _gpg(senha, tmp, "--symmetric", "--cipher-algo", "AES256", "--output", str(parcial), str(pacote))
        parcial.replace(saida)
    if not list(mensais.glob(f"hub-{agora:%Y%m}*.tar.gz.gpg")):
        shutil.copy2(saida, mensais / saida.name)
    _podar(diarios, DIARIOS)
    _podar(mensais, MENSAIS)
    return saida


def restaurar(arquivo: Path, pasta: Path, senha: Path):
    if not hasattr(tarfile, "data_filter"):
        raise SystemExit("Restaurar exige Python 3.12 ou mais novo (extração segura do tarfile). Use o Python do .venv do site.")
    pasta.mkdir(parents=True, exist_ok=True)
    if any(pasta.iterdir()):
        raise SystemExit(f"A pasta de restauração precisa estar vazia: {pasta}")
    with tempfile.TemporaryDirectory() as tmp:
        pacote = Path(tmp) / "pacote.tar.gz"
        _gpg(senha, tmp, "--decrypt", "--output", str(pacote), str(arquivo))
        with tarfile.open(pacote) as tar:
            tar.extractall(pasta, filter="data")


def _env(nome: str) -> Path:
    valor = os.environ.get(nome, "").strip()
    if not valor:
        raise SystemExit(f"Defina a variável {nome}.")
    return Path(valor)


if __name__ == "__main__":
    os.umask(0o077)
    senha = _env("HUB_BACKUP_SENHA_ARQUIVO")
    if sys.argv[1:2] == ["restaurar"] and len(sys.argv) == 4:
        restaurar(Path(sys.argv[2]), Path(sys.argv[3]), senha)
        print("Restaurado em", sys.argv[3])
    elif len(sys.argv) == 1:
        url = os.environ.get("DATABASE_URL", "").strip()
        banco = None if url else _env("DJANGO_DB_PATH")
        print(criar(banco, _env("DJANGO_MEDIA_ROOT"), _env("HUB_BACKUP_DIR"), senha, url=url))
    else:
        raise SystemExit(__doc__)
