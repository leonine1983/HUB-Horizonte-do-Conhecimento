"""Gera previa/instalar-quest.html: a página /quest/ em UM arquivo HTML (CSS, JS e QR embutidos), para visualizar
mudanças sem atualizar o projeto Django. Uso: python tools/gerar_previa_quest.py [URL_BASE]"""
import base64
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://horizonte-conhecimento.cauans.solutions.icu").rstrip("/")
html = (RAIZ / "templates/pwa/instalar_quest.html").read_text(encoding="utf-8")
img = RAIZ / "static/portal/img/pwa"
js = (RAIZ / "static/portal/js/instalar-quest.js").read_text(encoding="utf-8")


def data(p, mime):
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


html = html.replace("{% load static %}", "")
html = html.replace("{% static 'portal/img/pwa/icon-192.png' %}", data(img / "icon-192.png", "image/png"))
html = html.replace("{% static 'portal/img/pwa/qr-quest.svg' %}", data(img / "qr-quest.svg", "image/svg+xml"))
html = html.replace("{{ url_pagina }}", f"{BASE}/quest/").replace("{{ url_jogo }}", f"{BASE}/jogo-modular/")
html = re.sub(r'<link rel="manifest"[^>]*>\n', "", html)  # na prévia o manifesto não existe
js = js.replace("navigator.serviceWorker.register('/sw-horizonte.js', { scope: '/' })", "Promise.reject()")  # prévia: sem SW
html = re.sub(r'<script src="\{% static \'portal/js/instalar-quest.js\' %\}" defer></script>', lambda m: "<script>\n" + js + "\n</script>", html)
assert "{%" not in html and "{{" not in html
(RAIZ / "previa").mkdir(exist_ok=True)
(RAIZ / "previa/instalar-quest.html").write_text(html, encoding="utf-8")
print("previa/instalar-quest.html", len(html), "bytes")
