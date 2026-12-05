"""Etapa 6 (cortes 8 e 9): mundo-dinamica-cena e entidades-mundo no jogo modular.
Uso: python testes_e2e/mundo_entidades.py <url_original> <url_modular>"""
import sys
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]
falhas = []
def exige(c, msg):
    print(("OK   " if c else "FALHA ") + msg); (None if c else falhas.append(msg))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rotulo, url in (("original", A), ("modular", B)):
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        erros = []; pg.on("pageerror", lambda e, _l=erros: _l.append(str(e)))
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(10000)
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e], f"{rotulo}: sem ReferenceError/TDZ ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/mundo-dinamica-cena.js'); const e = await import('/static/jogo/js/modulos/entidades-mundo.js'); const T = window.THREE; const o = {};
                o.cena = m.cenaMundoDinamica instanceof T.Scene && m.cenaMundoDinamica.children.length === 3;
                o.luzes = m.luzAmbienteMundoDinamica instanceof T.AmbientLight && m.luzDirecionalMundoDinamica instanceof T.DirectionalLight;
                o.chao = m.chaoMundoDinamica instanceof T.Mesh && m.chaoMundoDinamica.parent === m.cenaMundoDinamica;
                o.camera = m.cameraMundoDinamica instanceof T.PerspectiveCamera && m.cameraMundoDinamica.fov === 50 && m.cameraMundoDinamica.position.z === 4;
                o.entidades = Array.isArray(e.entidadesMundo);
                o.populada = e.entidadesMundo.length; o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("cena", "luzes", "chao", "camera", "entidades"):
                exige(r[k] is True, f"modular: {k}")
            exige(r["populada"] > 0, f"modular: o jogo preencheu entidadesMundo ({r['populada']} entidades)")
            exige("mundo-dinamica-cena:ativo" in r["registro"] and "entidades-mundo:ativo" in r["registro"] and r["registro"][-1] == "modulo-principal:ativo", f"modular: registro {r['registro']}")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
