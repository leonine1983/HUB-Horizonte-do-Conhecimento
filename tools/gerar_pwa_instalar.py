"""Gera o que a página /instalar/ (Android · iPhone · Windows · Quest) precisa além do que `gerar_pwa_quest.py` já cria:
  - static/portal/img/pwa/apple-touch-icon-180.png   (iPhone/iPad usam este PNG opaco 180x180 para o ícone da Tela de Início)
  - static/portal/img/pwa/qr-instalar.svg            (QR Code de {URL_BASE}/instalar/)
Uso:  python tools/gerar_pwa_instalar.py [URL_BASE]      (padrão: https://horizonte-conhecimento.cauans.solutions.icu)
Requer: pillow, segno. Rode antes `python tools/gerar_pwa_quest.py` se os ícones 192/512 ainda não existirem.
"""
import importlib.util
import sys
from pathlib import Path

import segno

RAIZ = Path(__file__).resolve().parent.parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://horizonte-conhecimento.cauans.solutions.icu").rstrip("/")
SAIDA = RAIZ / "static" / "portal" / "img" / "pwa"

_spec = importlib.util.spec_from_file_location("gerar_pwa_quest", RAIZ / "tools" / "gerar_pwa_quest.py")
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)  # só define funções (main() é protegido por __name__)


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    _mod.icone(180).save(SAIDA / "apple-touch-icon-180.png", optimize=True)
    segno.make(f"{BASE}/instalar/", error="m").save(SAIDA / "qr-instalar.svg", scale=8, border=2, dark="#0b1020", light="#ffffff")
    print("ok: apple-touch-icon-180.png, qr-instalar.svg | QR ->", f"{BASE}/instalar/")


if __name__ == "__main__":
    main()
