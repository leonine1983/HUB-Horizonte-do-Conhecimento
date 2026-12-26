"""Telas de conta e perfil no Chromium: atalho por teclado, sem rolagem horizontal no celular, sem erro de JS.

Uso: HUB_SESSIONID=<cookie> python testes_e2e/telas_conta.py http://127.0.0.1:8000 pasta_das_capturas
"""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

base, pasta = sys.argv[1].rstrip("/"), Path(sys.argv[2])
pasta.mkdir(parents=True, exist_ok=True)
sessao = os.environ["HUB_SESSIONID"]
falhas = []


def ok(nome, condicao):
    print("OK   " if condicao else "FALHA", nome)
    if not condicao:
        falhas.append(nome)


with sync_playwright() as p:
    nav = p.chromium.launch()
    for aparelho, opcoes in (("desktop", {"viewport": {"width": 1280, "height": 800}}),
                             ("celular", {"viewport": {"width": 360, "height": 740}, "is_mobile": True, "has_touch": True})):
        for logado, telas in ((False, (("entrar", "/accounts/login/"), ("criar-conta", "/accounts/signup/"))),
                              (True, (("perfil", "/perfil/"),))):
            ctx = nav.new_context(**opcoes)
            if logado:
                ctx.add_cookies([{"name": "sessionid", "value": sessao, "url": base}])
            pg = ctx.new_page()
            erros = []
            pg.on("pageerror", lambda e: erros.append(str(e)))
            for nome, caminho in telas:
                pg.goto(base + caminho, wait_until="load")
                ok(f"{aparelho} {nome}: abriu a tela pedida", pg.url.split(base)[1].startswith(caminho))
                largura = pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")
                ok(f"{aparelho} {nome}: sem rolagem horizontal {largura}", largura[0] <= opcoes["viewport"]["width"])
                pg.screenshot(path=str(pasta / f"{aparelho}-{nome}.png"), full_page=True)
                if nome == "criar-conta":
                    pg.click("form.formulario button[type=submit]")
                    pg.wait_for_selector(".com-erro")
                    pg.screenshot(path=str(pasta / f"{aparelho}-{nome}-com-erros.png"), full_page=True)
                if nome == "perfil":
                    pg.goto(base + caminho, wait_until="load")
                    pg.keyboard.press("Tab")
                    ok(f"{aparelho} perfil: 1º Tab foca o atalho", pg.evaluate("document.activeElement.className") == "pular")
                    ok(f"{aparelho} perfil: atalho visível ao focar", pg.locator(".pular").bounding_box()["x"] >= 0)
                    pg.screenshot(path=str(pasta / f"{aparelho}-perfil-atalho.png"))
                    pg.keyboard.press("Enter")
                    ok(f"{aparelho} perfil: atalho leva ao conteúdo", pg.evaluate("document.activeElement.id") == "conteudo")
            ok(f"{aparelho} {'logado' if logado else 'anônimo'}: sem erros de JS {erros[:2]}", not erros)
            ctx.close()
    nav.close()
print("FALHAS:", falhas or "nenhuma")
sys.exit(1 if falhas else 0)
