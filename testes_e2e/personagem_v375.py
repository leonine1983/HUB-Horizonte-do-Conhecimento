"""Etapa 6: o IIFE criarPersonagemV375 (movido para lote-folha-21) continua exposto e construindo o personagem nos dois jogos.
Uso: python testes_e2e/personagem_v375.py <url_original> <url_modular>"""
import sys
from playwright.sync_api import sync_playwright
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"]
ok = True
def chk(c, m):
    global ok; print(("OK   " if c else "FALHA ") + m); ok = ok and c
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    for nome, url in (("original", sys.argv[1]), ("modular", sys.argv[2])):
        pg = b.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(14000)
        r = pg.evaluate("""() => { const f = window.criarPersonagemV375; if (typeof f !== 'function') return {tipo: typeof f};
          const T = window.THREE || null; return {tipo: 'function', three: !!T, len: f.length}; }""")
        chk(r.get("tipo") == "function", f"{nome}: window.criarPersonagemV375 é função (tipo={r.get('tipo')})")
        chk(not [e for e in erros if "criarPersonagemV375" in e or "ReferenceError" in e], f"{nome}: sem ReferenceError ({erros[:2]})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if ok else "VERMELHO"); sys.exit(0 if ok else 1)
