# Fase de teste "Voo no Rio" no navegador, no original e no modular.
# Uso: HUB_SESSIONID=... python testes_e2e/fase_rio.py http://127.0.0.1:8000 /tmp/capturas [jogo jogo-modular]
# Com GPU por software o desenho fica desligado fora das capturas.
import os
import sys

from playwright.sync_api import sync_playwright

BASE, SAIDA = sys.argv[1].rstrip("/"), sys.argv[2]
ROTAS = sys.argv[3:] or ["jogo", "jogo-modular"]
DESENHO = """window.__p=false;for(const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"]){
const o=WebGL2RenderingContext.prototype[n];WebGL2RenderingContext.prototype[n]=function(...a){if(window.__p)return o.apply(this,a)}}"""
falhas = []


def confere(nome, ok, extra=""):
    print(("ok    " if ok else "FALHA ") + nome, extra, flush=True)
    if not ok:
        falhas.append(nome)


os.makedirs(SAIDA, exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rota in ROTAS:
        ctx = nav.new_context(viewport={"width": 900, "height": 600})
        ctx.add_cookies([{"name": "sessionid", "value": os.environ["HUB_SESSIONID"], "url": BASE}])
        ctx.add_init_script(DESENHO)
        pg = ctx.new_page()
        erros = []
        pg.on("console", lambda m: erros.append(m.text) if "[fase-rio]" in m.text else None)
        pg.goto(f"{BASE}/{rota}/?fase=rio", timeout=240000)
        pg.wait_for_selector("#ra-jogar:not([disabled])", timeout=240000)
        confere(f"{rota}: botão escondido na tela inicial", not pg.is_visible("#fr-entrar"))
        pg.click("#ra-jogar", timeout=120000)
        for _ in range(40):  # a introdução só aceita "pular" depois de montada
            pg.wait_for_timeout(5000)
            pg.evaluate("()=>document.querySelector('#intro-pular')?.click()")
            if pg.is_visible("#fr-entrar"):
                break
        pg.wait_for_selector("#fr-entrar", state="visible", timeout=180000)
        antes = pg.evaluate("()=>[window.HUB_API.avatar.position.x,window.HUB_API.avatar.position.z]")
        pg.evaluate("()=>document.getElementById('fr-entrar').click()")
        pg.wait_for_function("()=>window.HUB_FASE_RIO.estado()?.d>1", timeout=180000)
        e = pg.evaluate("()=>window.HUB_FASE_RIO.estado()")
        confere(f"{rota}: fase aberta e voando com o personagem", e["asas"] > 0, e)
        v = pg.evaluate("""()=>{const e=window.estadoJogador,a=e.vida;e.vida=0;e.vida-=50;return [a,e.vida,JSON.parse(JSON.stringify(e)).vida]}""")
        confere(f"{rota}: a vida não diminui durante a fase (e continua no save)", v[0] > 0 and v[0] <= v[1] == v[2], v)
        pg.keyboard.down("ArrowRight")
        pg.wait_for_function("()=>window.HUB_FASE_RIO.estado().x>1", timeout=120000)
        pg.keyboard.up("ArrowRight")
        confere(f"{rota}: a seta move o personagem", True)
        pg.keyboard.press("p")
        d1 = pg.evaluate("()=>window.HUB_FASE_RIO.estado().d")
        pg.wait_for_timeout(1500)
        confere(f"{rota}: pausa para o voo", pg.evaluate("()=>window.HUB_FASE_RIO.estado().d") == d1)
        pg.evaluate("()=>{window.__p=true}")
        pg.wait_for_timeout(6000)
        pg.screenshot(path=f"{SAIDA}/fase-rio-{rota}.png", timeout=200000)
        pg.evaluate("()=>{window.__p=false}")
        pg.keyboard.press("Escape")
        pg.wait_for_selector("#fr-tela", state="detached", timeout=60000)
        depois = pg.evaluate("()=>[window.HUB_API.avatar.position.x,window.HUB_API.avatar.position.z]")
        confere(f"{rota}: teclas da fase não moveram o mundo", all(abs(a - b) < 0.5 for a, b in zip(antes, depois)), [antes, depois])
        confere(f"{rota}: interface do jogo volta ao sair", pg.evaluate("()=>!document.body.classList.contains('fr-ativa')&&!document.querySelector('.fr-caminho')"))
        v = pg.evaluate("""()=>{const e=window.estadoJogador,a=e.vida;e.vida=a-1;const r=[a,e.vida];e.vida=a;return r}""")
        confere(f"{rota}: fora da fase o dano volta a valer", v[1] == v[0] - 1, v)
        pg.evaluate("()=>window.HUB_FASE_RIO.entrar()")
        pg.wait_for_function("()=>window.HUB_FASE_RIO.estado()?.d>1", timeout=180000)
        confere(f"{rota}: abre uma segunda vez", True)
        pg.evaluate("()=>window.HUB_FASE_RIO.sair()")
        confere(f"{rota}: nenhum erro da fase no console", not erros, erros[:2])
        ctx.close()
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
