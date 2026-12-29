# Serpente do Vale persegue e volta ao ninho; bola de gelo prende o inimigo numa pedra de gelo (versão modular).
# Uso: HUB_SESSIONID=... python testes_e2e/cobra_gelo.py http://127.0.0.1:8000
# O teste expõe variáveis internas acrescentando uma linha ao módulo só dentro deste navegador.
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
EXTRA = "\nwindow.__ia={get m(){return malignosAtivos},get l(){return lobosSelvagens},get pedras(){return hubPedrasGelo},get serp(){return HUB_SERP_EST},get corpo(){return hubSerpCirculosAtuais()},get bolas(){return projeteisElementaisAtivos},spawn:spawnMaligno,gelo:e=>aplicarConsequenciaElementalEntidade(e,'gelo'),av:grupoAvatar,cena};\n"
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

    VIDA = "window.estadoJogador.vida=window.estadoJogador.vidaMax"
    pg.evaluate("()=>{window.__v=setInterval(()=>{window.estadoJogador.vida=window.estadoJogador.vidaMax},100)}")
    pg.evaluate("()=>{window.__ia.av.position.x=8;window.__ia.av.position.z=8}")  # ela só nasce com o avatar perto do centro
    pg.wait_for_function("window.__ia.serp.grupo", timeout=150000)
    ninho = pg.evaluate("()=>{const s=window.__ia.serp;return [s.pos.x,s.pos.z]}")
    DIST = "()=>{const I=window.__ia,p=I.serp.pos;return {jogador:+Math.hypot(I.av.position.x-p.x,I.av.position.z-p.z).toFixed(1),ninho:+Math.hypot(p.x-(%f),p.z-(%f)).toFixed(1),estado:window.HUB_SERP3_EST.estado}}" % tuple(ninho)
    pg.evaluate("n=>{const I=window.__ia;I.av.position.x=n[0]+16;I.av.position.z=n[1]}", ninho)
    pg.wait_for_timeout(8000)
    r = pg.evaluate(DIST)
    confere("a serpente persegue o avatar", r["ninho"] > 6, r)  # o bote empurra o avatar, então a distância a ele varia
    pg.evaluate("n=>{const I=window.__ia;I.av.position.x=n[0]+90;I.av.position.z=n[1]}", ninho)
    pg.wait_for_timeout(10000)
    r = pg.evaluate(DIST)
    confere("sem o avatar por perto, volta ao ninho", r["ninho"] < 1, r)
    # uma bola de gelo jogada na serpente
    pg.evaluate("n=>{const I=window.__ia;I.av.position.x=n[0]+25;I.av.position.z=n[1]}", ninho)
    pg.wait_for_timeout(1000)
    pg.evaluate("""()=>{const I=window.__ia,p=I.corpo[0],o=I.av.clone(false);o.position.set(p.x,I.serp.pos.y+0.8,p.z);
    I.bolas.push({obj:o,tipo:'gelo',posAnteriorX:p.x,posAnteriorZ:p.z,percorrida:0,direcao:I.av.position.clone().set(0,0,0)})}""")
    pg.wait_for_timeout(500)
    r = pg.evaluate("()=>({pedras:window.__ia.pedras.length,estado:window.HUB_SERP3_EST.estado})")
    confere("a serpente vira pedra de gelo", r["pedras"] == 1 and r["estado"] == "atordoada", r)
    pg.wait_for_function("()=>!window.__ia.pedras.length && window.HUB_SERP3_EST.estado!=='atordoada'", timeout=60000)
    confere("o gelo derrete e a serpente se solta", True)
    for nome, pegar in (("maligno", "(()=>{const I=window.__ia;for(let i=0;i<60&&!I.m.length;i++)I.spawn();return I.m[0]})()"), ("lobo", "window.__ia.l[0]")):
        pg.evaluate("()=>{const I=window.__ia,e=%s;window.__e=e;I.av.position.x=e.obj.position.x+12;I.av.position.z=e.obj.position.z;I.gelo(e);window.__x=[e.obj.position.x,e.obj.position.z]}" % pegar)
        pg.wait_for_timeout(1500)
        r = pg.evaluate("""()=>({pedra:window.__ia.pedras.some(x=>x.ent===window.__e&&x.bloco.parent===window.__ia.cena),
        andou:+Math.hypot(window.__e.obj.position.x-window.__x[0],window.__e.obj.position.z-window.__x[1]).toFixed(2)})""")
        confere(f"o {nome} fica preso na pedra de gelo", r["pedra"] and r["andou"] < 0.1, r)
        pg.wait_for_function("()=>!window.__ia.pedras.length", timeout=60000)
    confere("sem erros de página", not erros, erros[:3])
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
