#!/usr/bin/env python3
"""Gera static_leve/: cópia compactada do código da versão modular (JS e CSS), servida no lugar de static/jogo.

Rode sempre depois de tools/gerar_jogo_modular.py (o teste test_jogo_leve falha se esquecer).
Só remove espaços, comentários e redundâncias de sintaxe; os nomes continuam os mesmos.
Precisa do esbuild: usa a variável ESBUILD (caminho do binário) ou baixa a versão fixada com npx.
"""
import hashlib
import json
import os
import shutil
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "static" / "jogo"
DESTINO = RAIZ / "static_leve" / "jogo"
MANIFESTO = RAIZ / "tools" / "jogo_leve.json"
VERSAO = "0.28.2"
OPCOES = ["--minify-whitespace", "--minify-syntax", "--charset=utf8", "--legal-comments=inline", "--log-level=error"]


def sha(caminho: Path) -> str:
    return hashlib.sha256(caminho.read_bytes()).hexdigest()


def fontes():
    return sorted(p for p in ORIGEM.rglob("*") if p.suffix in (".js", ".css"))


def main():
    esbuild = [os.environ["ESBUILD"]] if os.environ.get("ESBUILD") else ["npx", "--yes", f"esbuild@{VERSAO}"]
    versao = subprocess.run(esbuild + ["--version"], check=True, capture_output=True, text=True).stdout.strip()
    if versao != VERSAO:
        raise SystemExit(f"ERRO: esperado esbuild {VERSAO}, encontrado {versao}.")
    shutil.rmtree(DESTINO, ignore_errors=True)  # só a pasta gerada por este script
    arquivos = {}
    for fonte in fontes():
        rel = fonte.relative_to(ORIGEM).as_posix()
        saida = DESTINO / rel
        saida.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(esbuild + [str(fonte), f"--outfile={saida}"] + OPCOES, check=True)
        arquivos[rel] = {"origem_sha256": sha(fonte), "leve_sha256": sha(saida)}
    MANIFESTO.write_text(json.dumps({"esbuild": VERSAO, "arquivos": arquivos}, indent=1) + "\n", encoding="utf-8")
    print(f"OK  {len(arquivos)} arquivos, {sum((DESTINO / r).stat().st_size for r in arquivos)} bytes")


if __name__ == "__main__":
    main()
