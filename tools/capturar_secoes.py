#!/usr/bin/env python3
"""Capturas das seções interativas. Uso: python tools/capturar_secoes.py <prefixo> <etapas>   ex.: etapa-07 7   |   etapa-06 5,6"""
import importlib.util, sys
from pathlib import Path
s = importlib.util.spec_from_file_location("pv", Path(__file__).with_name("previa_imersiva.py")); pv = importlib.util.module_from_spec(s); s.loader.exec_module(pv)
from playwright.sync_api import sync_playwright
pre = sys.argv[1] if len(sys.argv) > 1 else "etapa-07"; etapas = (sys.argv[2] if len(sys.argv) > 2 else "7").split(","); out = pv.RAIZ / "previa/imersivo"; srv = pv.servir()
JS = lambda pg, c: pg.evaluate(c)

def ir(pg, sel): pg.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block:'center',behavior:'instant'}})"); pg.wait_for_timeout(4200)
def foto(pg, nome, rot): pg.screenshot(path=str(out / f"{pre}-{nome}-{rot}.png"))
def clk(pg, sel): pg.evaluate(f"document.querySelector('{sel}').click()")

def e5(pg, n):
    ir(pg, "#historia .lenda-coluna"); foto(pg, n, "lenda-1"); clk(pg, '[data-frag="3"]'); pg.wait_for_timeout(1500); foto(pg, n, "lenda-2-fragmento")
    clk(pg, "[data-reunir]"); pg.wait_for_timeout(2500); foto(pg, n, "lenda-3-luz-reunida")
    ir(pg, "#mapa-reinos"); foto(pg, n, "mapa-1-geral"); clk(pg, '.chip[data-reino="letras"]'); pg.wait_for_timeout(3500); foto(pg, n, "mapa-2-letras")
    clk(pg, '.chip[data-reino="vulcanico"]'); pg.wait_for_timeout(3500); foto(pg, n, "mapa-3-vulcanico")

def e6(pg, n):
    ir(pg, "#galeria"); foto(pg, n, "personagens"); ir(pg, "#aventuras .aventuras"); foto(pg, n, "aventuras")
    ir(pg, "[data-palco=avatar]"); pg.evaluate("document.querySelector('[data-acao-avatar=\"voar\"]').click(); const r=document.querySelector('#avatar-etapa'); r.value=4; r.dispatchEvent(new Event('input'))"); pg.wait_for_timeout(2500); foto(pg, n, "avatar-voo-evoluido")
    pg.evaluate("document.querySelector('[data-acao-avatar=\"combater\"]').click(); const r=document.querySelector('#avatar-etapa'); r.value=2; r.dispatchEvent(new Event('input'))"); pg.wait_for_timeout(2000); foto(pg, n, "avatar-combate")
    ir(pg, "#mochila .mochila"); foto(pg, n, "mochila"); ir(pg, ".antes-depois"); foto(pg, n, "construcao"); ir(pg, "#missoes .extras"); foto(pg, n, "missoes")

def e7(pg, n):
    ir(pg, "#aprendizagem .pedagogia"); foto(pg, n, "aprendizagem"); ir(pg, "#bncc .eixos"); foto(pg, n, "bncc")
    ir(pg, "[data-palco=letras]"); foto(pg, n, "letras-1-inicio")
    for i in ("2", "0", "1", "3"): clk(pg, f'.tecla[data-cubo="{i}"]'); pg.wait_for_timeout(300)
    pg.wait_for_timeout(900); foto(pg, n, "letras-2-casa")
    clk(pg, '.chip[data-modo="frase"]'); clk(pg, "[data-frase-viva]"); pg.wait_for_timeout(2500); foto(pg, n, "letras-3-frase")
    ir(pg, "#progressao .trilha"); foto(pg, n, "progressao")
    ir(pg, ".janela-mundo"); clk(pg, '.chip[data-mundo="noite"]'); pg.wait_for_timeout(1200); foto(pg, n, "mundo-noite")
    ir(pg, "#escolas .publico"); foto(pg, n, "escolas")

with sync_playwright() as p:
    b = p.chromium.launch(args=pv.ARGS)
    for nome, vw, vh, mob in (("desktop", 1440, 900, False), ("mobile", 390, 844, True)):
        pg = b.new_context(viewport={"width": vw, "height": vh}, is_mobile=mob, has_touch=mob).new_page()
        pg.goto(f"http://127.0.0.1:{pv.PORTA}/", wait_until="load"); pg.wait_for_timeout(3000)
        for e in etapas: {"5": e5, "6": e6, "7": e7}[e](pg, nome)
    b.close()
srv.shutdown(); print("ok")
