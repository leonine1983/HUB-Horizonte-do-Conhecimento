# Versão modular: as Gelatinas reagem quando ameaçadas (andarilhas saltam, voadoras atiram).
# Uso: HUB_SESSIONID=... python testes_e2e/gelatinas_bravas.py http://127.0.0.1:8000
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
falhas = []


def confere(nome, ok, extra=""):
    print(("ok    " if ok else "FALHA ") + nome, extra, flush=True)
    if not ok:
        falhas.append(nome)


# Coloca o avatar a uma distância da Gelatina e avança o módulo passo a passo (sem esperar quadros).
CENA = """([tipo, dist, segundos, semDano])=>{const M=window.GELATINAS_MUNDO_V375,av=window.grupoAvatar,P=window.__HUB_PONTE_V375,est=window.estadoJogador;
const guarda=av.position.clone();
const i=M.lista().findIndex((e,n)=>e.k===tipo&&e.vivo&&!M._entidade(n)._usada&&Math.hypot(e.cx,e.cz)>60);const e=M._entidade(i);e._usada=true;
const ax=e.cx+dist,az=e.cz;const poe=()=>av.position.set(ax,P.terreno(ax,az),az);
est.vida=est.vidaMaxima||est.vidaMax||100;const vida0=est.vida;let tiros=0,menor=1e9,salto=false,quedas=0,antes=est.vida;
for(let n=0;n<segundos/0.05;n++){poe();M._passo(0.05);
  tiros=Math.max(tiros,window.cena.children.filter(o=>o.name==='gelTiro').length);
  menor=Math.min(menor,Math.hypot(e.x-ax,e.z-az));if(e.bote>0)salto=true;if(est.vida<antes)quedas++;antes=est.vida}
const r={vida0,vida:est.vida,quedas,tiros,menor:+menor.toFixed(2),salto,bravo:!!e.modo,i};av.position.copy(guarda);return r}"""

# Leva o avatar para longe e confere que a Gelatina volta ao passeio.
LONGE = """i=>{const M=window.GELATINAS_MUNDO_V375,av=window.grupoAvatar,e=M._entidade(i),g=av.position.clone();
for(let n=0;n<600;n++){av.position.set(e.cx+60,g.y,e.cz);M._passo(0.05)}
const r={bravo:!!e.modo,casa:+Math.hypot(e.x-e.cx,e.z-e.cz).toFixed(2),tiros:window.cena.children.filter(o=>o.name==='gelTiro').length};av.position.copy(g);return r}"""

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ctx = nav.new_context()
    ctx.add_cookies([{"name": "sessionid", "value": os.environ["HUB_SESSIONID"], "url": BASE}])
    ctx.add_init_script("""for(const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"])
WebGL2RenderingContext.prototype[n]=function(){};""")
    pg = ctx.new_page()
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)[:150]))

    def abre(consulta=""):
        pg.goto(f"{BASE}/jogo-modular/{consulta}", timeout=240000)
        pg.wait_for_selector("#ra-jogar:not([disabled])", timeout=240000)
        pg.click("#ra-jogar", timeout=120000)
        for _ in range(40):
            pg.wait_for_timeout(5000)
            pg.evaluate("()=>document.querySelector('#intro-pular')?.click()")
            if not pg.evaluate("()=>document.body.classList.contains('intro-ativa')"):
                break
        pg.wait_for_function("window.GELATINAS_MUNDO_V375.diagnostico().montado", timeout=240000)

    abre()
    r = pg.evaluate(CENA, ["campo", 5, 8])
    confere("andarilha ameaçada salta no avatar", r["salto"] and r["menor"] < 1 and r["vida"] < r["vida0"], r)
    confere("o dano é leve (um ponto por golpe)", r["vida0"] - r["vida"] <= 6, r["vida0"] - r["vida"])
    v = pg.evaluate(LONGE, r["i"])
    confere("de longe ela se acalma e volta ao passeio", not v["bravo"] and v["casa"] < 4, v)
    pg.wait_for_timeout(8000)  # passa o tempo de proteção que o avatar ganha depois de um golpe
    r = pg.evaluate(CENA, ["ar", 9, 8])
    confere("voadora ameaçada atira e acerta quem fica parado", r["tiros"] >= 1 and r["vida"] < r["vida0"], r)
    v = pg.evaluate(LONGE, r["i"])
    confere("de longe a voadora para de atirar", not v["bravo"] and v["tiros"] == 0, v)
    pg.wait_for_timeout(8000)
    t = pg.evaluate("()=>window.testarGelatinasMundoV375().filter(x=>!x.ok)")
    confere("o teste que o próprio módulo traz continua passando", not t, t)
    d = pg.evaluate("()=>window.GELATINAS_MUNDO_V375.diagnostico()")
    confere("módulo sem erros internos", not d["erro"], d["erro"])
    abre("?gelatinasBravas=off")
    r = pg.evaluate(CENA, ["ar", 9, 5])
    confere("?gelatinasBravas=off volta ao jeito manso", r["tiros"] == 0 and not r["bravo"], r)
    confere("sem erros de página", not erros, erros[:3])
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
