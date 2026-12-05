"""Etapa 6 (Onda 1, folhas): módulos lote-folha-* no jogo modular.
Uso: python testes_e2e/lotes_folha.py <url_original> <url_modular>"""
import json, sys, re, pathlib
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]
man = json.loads((pathlib.Path(__file__).parent.parent / "apps/hub/jogo_modular/manifesto.json").read_text(encoding="utf-8"))
lotes = [c["nome"] for c in man["onda1"]["cortes"] if c.get("lote")]
falhas = []
def exige(c, msg):
    print(("OK   " if c else "FALHA ") + msg); (None if c else falhas.append(msg))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rotulo, url in (("original", A), ("modular", B)):
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        erros = []; pg.on("pageerror", lambda e, _l=erros: _l.append(str(e)))
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(10000)
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e or "Assignment to constant" in e], f"{rotulo}: sem erro de referência no boot ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async (lotes) => { const o = {}; const reg = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado);
                for (const n of lotes) { const m = await import('/static/jogo/js/modulos/' + n + '.js'); const ks = Object.keys(m);
                    o[n] = { qtd: ks.length, indefinidos: ks.filter(k => m[k] === undefined).length, funcoes: ks.filter(k => typeof m[k] === 'function').length }; }
                o.__reg = reg; return o; }""", lotes)
            for n in lotes:
                exige(r[n]["qtd"] > 0 and r[n]["indefinidos"] == 0, f"modular: {n} exporta {r[n]['qtd']} nomes ({r[n]['funcoes']} funções), 0 indefinidos")
                exige(f"{n}:ativo" in r["__reg"], f"modular: {n} ativo no registro")
            exige(r["__reg"][-1] == "modulo-principal:ativo", "modular: modulo-principal é o último ativo")
            exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e], f"modular: sem erro no total ({erros[:2]})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
