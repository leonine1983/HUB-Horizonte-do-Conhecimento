# Inimigos no navegador (versão modular): patrulham quando longe, perseguem quando perto, procuram quando perdem.
# Uso: HUB_SESSIONID=... python testes_e2e/inimigos.py http://127.0.0.1:8000
# O teste expõe variáveis internas acrescentando uma linha ao módulo só dentro deste navegador.
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
EXTRA = "\nwindow.__ia={get m(){return malignosAtivos},spawn:spawnMaligno,av:grupoAvatar};\n"
falhas = []


def confere(nome, ok, extra=""):
    print(("ok    " if ok else "FALHA ") + nome, extra, flush=True)
    if not ok:
        falhas.append(nome)


def rota(r):
    resposta = r.fetch()
    r.fulfill(response=resposta, body=resposta.text() + EXTRA)


COLOCAR = """()=>{const I=window.__ia;
// longe da fogueira (os malignos fogem dela)
I.av.position.x=90;I.av.position.z=90;for(let i=0;i<60&&!I.m.length;i++)I.spawn();const e=I.m[0];
e.obj.position.x=170;e.obj.position.z=90;e.ia.origem.copy(e.obj.position);window.__e=e;window.__x=[170,90]}"""
# o jogo desfaz saltos de um inimigo, então quem se move é o jogador
JOGADOR_A = """d=>{const I=window.__ia,p=window.__e.obj.position;I.av.position.x=p.x+d;I.av.position.z=p.z;
window.estadoJogador.vida=window.estadoJogador.vidaMax}"""
LER = """()=>{const e=window.__e;return {estado:e.ia.estadoMaligno,vivo:window.__ia.m.includes(e),
andou:+Math.hypot(e.obj.position.x-window.__x[0],e.obj.position.z-window.__x[1]).toFixed(2)}}"""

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

    pg.evaluate(COLOCAR)
    pg.wait_for_timeout(25000)
    r = pg.evaluate(LER)
    confere("longe do jogador, patrulha andando", r["estado"] == "patrulha" and r["andou"] > 0.5, r)
    pg.evaluate(JOGADOR_A, 5)
    pg.wait_for_function("()=>window.__e.ia.estadoMaligno==='hostil'", timeout=90000)
    confere("perto do jogador, fica hostil", True)
    pg.evaluate(JOGADOR_A, 70)
    pg.wait_for_function("()=>window.__e.ia.estadoMaligno!=='hostil'", timeout=90000, polling=100)
    r = pg.evaluate(LER)
    confere("ao perder o jogador, procura", r["estado"] == "busca", r)
    pg.wait_for_function("()=>window.__e.ia.estadoMaligno==='patrulha'", timeout=150000)
    confere("depois de procurar, volta a patrulhar", True)
    confere("sem erros de página", not erros, erros[:3])
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
