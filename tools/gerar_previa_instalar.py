"""Gera previa/instalar.html: a página /instalar/ em UM arquivo HTML (CSS, JS, ícones e QR embutidos), para ver o visual
sem o Django. Na prévia não existe manifesto nem service worker (não dá para instalar daqui).
Uso: python tools/gerar_previa_instalar.py [URL_BASE]"""
import base64
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://horizonte-conhecimento.cauans.solutions.icu").rstrip("/")
html = (RAIZ / "templates/pwa/instalar.html").read_text(encoding="utf-8")
img = RAIZ / "static/portal/img/pwa"
js = (RAIZ / "static/portal/js/instalar.js").read_text(encoding="utf-8")


def data(p, mime):
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


html = html.replace("{% load static %}", "")
for nome, mime in (("icon-192.png", "image/png"), ("apple-touch-icon-180.png", "image/png"), ("qr-instalar.svg", "image/svg+xml")):
    html = html.replace("{% static 'portal/img/pwa/" + nome + "' %}", data(img / nome, mime))
html = html.replace("{{ url_pagina }}", f"{BASE}/instalar/").replace("{{ url_jogo }}", f"{BASE}/jogo-modular/")
html = html.replace('href="/quest/"', f'href="{BASE}/quest/"')
html = re.sub(r'<link rel="manifest"[^>]*>\n', "", html)
js = js.replace("navigator.serviceWorker.register('/sw-horizonte.js', { scope: '/' })", "Promise.reject()")
html = re.sub(r'<script src="\{% static \'portal/js/instalar.js\' %\}" defer></script>', lambda m: "<script>\n" + js + "\n</script>", html)
assert "{%" not in html and "{{" not in html
(RAIZ / "previa").mkdir(exist_ok=True)
(RAIZ / "previa/instalar.html").write_text(html, encoding="utf-8")
print("previa/instalar.html", len(html), "bytes")
