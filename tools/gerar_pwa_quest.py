"""Gera os ícones do PWA (192/512/maskable) e o QR Code do atalho do Quest.

Uso:  python tools/gerar_pwa_quest.py [URL_BASE]      (padrão: https://horizonte-conhecimento.cauans.solutions.icu)
Requer: pillow, segno (pip install pillow segno). Saída: static/portal/img/pwa/ e previa/instalar-quest.html
Os ícones são arte própria do portal (gradiente + horizonte), não captura do jogo.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw
import segno

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "static" / "portal" / "img" / "pwa"
BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://horizonte-conhecimento.cauans.solutions.icu").rstrip("/")


def icone(tam, maskable=False):
    s = tam * 4  # supersampling
    im = Image.new("RGB", (s, s))
    d = ImageDraw.Draw(im)
    topo, base = (18, 26, 58), (232, 130, 60)
    for y in range(s):  # céu: azul-noite -> laranja no horizonte
        t = y / (s * 0.66)
        t = min(t, 1)
        d.line([(0, y), (s, y)], fill=tuple(int(topo[i] + (base[i] - topo[i]) * t) for i in range(3)))
    d.rectangle([0, int(s * 0.66), s, s], fill=(14, 20, 40))  # chão
    cx, cy, r = s // 2, int(s * 0.66), int(s * 0.19)  # sol no horizonte
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 180, 360, fill=(255, 214, 120))
    # "livro aberto" simples = conhecimento
    larg = int(s * 0.34 if not maskable else s * 0.28)
    y0 = int(s * 0.74)
    d.polygon([(cx, y0), (cx - larg, y0 - int(s * .05)), (cx - larg, y0 + int(s * .10)), (cx, y0 + int(s * .15))], fill=(245, 245, 250))
    d.polygon([(cx, y0), (cx + larg, y0 - int(s * .05)), (cx + larg, y0 + int(s * .10)), (cx, y0 + int(s * .15))], fill=(210, 215, 230))
    return im.resize((tam, tam), Image.LANCZOS)


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    icone(192).save(SAIDA / "icon-192.png", optimize=True)
    icone(512).save(SAIDA / "icon-512.png", optimize=True)
    icone(512, maskable=True).save(SAIDA / "icon-512-maskable.png", optimize=True)
    qr = segno.make(f"{BASE}/quest/", error="m")
    qr.save(SAIDA / "qr-quest.svg", scale=8, border=2, dark="#0b1020", light="#ffffff")
    print("ok:", sorted(p.name for p in SAIDA.iterdir()), "| QR ->", f"{BASE}/quest/")


if __name__ == "__main__":
    main()
