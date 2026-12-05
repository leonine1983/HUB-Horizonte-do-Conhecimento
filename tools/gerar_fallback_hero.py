#!/usr/bin/env python3
"""Gera static/portal/img/hero-fallback.webp a partir de uma captura REAL da cena 3D (sem textos/menu) em 1600x900."""
import importlib.util, sys
from pathlib import Path
from PIL import Image
s = importlib.util.spec_from_file_location("pv", Path(__file__).with_name("previa_imersiva.py")); pv = importlib.util.module_from_spec(s); s.loader.exec_module(pv)
from playwright.sync_api import sync_playwright
srv = pv.servir(); tmp = pv.RAIZ / "previa/imersivo/_fallback.png"
with sync_playwright() as p:
    b = p.chromium.launch(args=pv.ARGS); pg = b.new_page(viewport={"width": 1600, "height": 900})
    pg.goto(f"http://127.0.0.1:{pv.PORTA}/?leve", wait_until="load"); pg.wait_for_timeout(5000)
    pg.add_style_tag(content=".topo,.viagem__grade,.viagem__selo,.dica3d{display:none!important}.viagem::before{display:none}")
    pg.wait_for_timeout(600); pg.screenshot(path=str(tmp)); b.close()
srv.shutdown()
Image.open(tmp).convert("RGB").save(pv.RAIZ / "static/portal/img/hero-fallback.webp", quality=78, method=6)
tmp.unlink(); print((pv.RAIZ / "static/portal/img/hero-fallback.webp").stat().st_size, "bytes")
