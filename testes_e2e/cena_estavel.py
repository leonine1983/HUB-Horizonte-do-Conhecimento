# A cena não pode crescer sem parar com o avatar parado (versão modular).
# Uso: HUB_SESSIONID=... python testes_e2e/cena_estavel.py http://127.0.0.1:8000
# O teste expõe variáveis internas acrescentando uma linha ao módulo só dentro deste navegador.
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
EXTRA = "\nwindow.__ia={cena,av:grupoAvatar};\n"
falhas = []


def confere(nome, ok, extra=""):
    print(("ok    " if ok else "FALHA ") + nome, extra, flush=True)
    if not ok:
        falhas.append(nome)


def rota(r):
    resposta = r.fetch()
    r.fulfill(response=resposta, body=resposta.text() + EXTRA)


with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ctx = nav.new_context()
    ctx.add_cookies([{"name": "sessionid", "value": os.environ["HUB_SESSIONID"], "url": BASE}])
    ctx.add_init_script("""for(const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"])
WebGL2RenderingContext.prototype[n]=function(){};""")
    ctx.route("**/js/modulo-principal.js*", rota)
    pg = ctx.new_page()
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)[:150]))
    pg.goto(f"{BASE}/jogo-modular/", timeout=240000)
    pg.wait_for_selector("#ra-jogar:not([disabled])", timeout=240000)
    pg.click("#ra-jogar", timeout=120000)
    for _ in range(40):
        pg.wait_for_timeout(5000)
        pg.evaluate("()=>document.querySelector('#intro-pular')?.click()")
        if not pg.evaluate("()=>document.body.classList.contains('intro-ativa')"):
            break
    pg.wait_for_function("window.__ia", timeout=60000)

    CONTAR = """()=>{const M=window.__mundoSombrio4E;return {filhos:window.__ia.cena.children.length,pontos:M.ativos.size}}"""
    pg.wait_for_timeout(30000)
    a = pg.evaluate(CONTAR)
    pg.wait_for_timeout(45000)
    b = pg.evaluate(CONTAR)
    confere("com o avatar parado, a cena não cresce sem parar", b["filhos"] - a["filhos"] < 300, {"antes": a, "depois": b})
    confere("cada ponto do Mundo Sombrio é criado uma vez só", 0 < b["pontos"] <= 49 and b["pontos"] == a["pontos"], b)
    # indo longe e voltando, os pontos antigos são retirados
    pg.evaluate("()=>{window.__x=window.__ia.av.position.x;window.__ia.av.position.x+=600}")
    pg.wait_for_timeout(8000)
    c = pg.evaluate(CONTAR)
    confere("longe dali, os pontos antigos dão lugar aos novos", c["pontos"] <= 49, c)
    # viajar várias vezes não pode acumular as estruturas (cada uma traz uma luz)
    LUZES = "()=>{let l=0;window.__ia.cena.traverse(o=>{if(o.isPointLight)l++});return l}"
    x0 = pg.evaluate("window.__x")
    medidas = []
    for _ in range(3):
        for dx in (0, 600):
            pg.evaluate("x=>{window.__ia.av.position.x=x}", x0 + dx)
            pg.wait_for_timeout(5000)
            medidas.append(pg.evaluate(LUZES))
    confere("ir e voltar não acumula luzes", max(medidas[2:]) <= max(medidas[:2]), medidas)
    confere("sem erros de página", not erros, erros[:3])
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
