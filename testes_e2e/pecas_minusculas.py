# Versão modular: peças minúsculas deixam de ser desenhadas, sem mudar as demais (HUB-019).
# Uso: HUB_SESSIONID=... python testes_e2e/pecas_minusculas.py http://127.0.0.1:8000
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
falhas = []


def confere(nome, ok, extra=""):
    print(("ok    " if ok else "FALHA ") + nome, extra, flush=True)
    if not ok:
        falhas.append(nome)


# Pergunta direto ao teste de visibilidade do Three.js, com peças montadas na hora.
JS = """()=>{const T=window.THREE;
const frustum=cam=>{cam.updateMatrixWorld();return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))};
const peca=(raio,z,escala=1)=>{const g=new T.SphereGeometry(raio,6,4);g.computeBoundingSphere();const m=new T.Mesh(g);m.position.z=z;m.scale.setScalar(escala);m.updateMatrixWorld();return m};
const persp=frustum(new T.PerspectiveCamera(60,16/9,0.1,950));
const orto=frustum(new T.OrthographicCamera(-50,50,50,-50,0.1,500));
const ve=(f,o)=>f.intersectsObject(o);
const r={perto:ve(persp,peca(0.1,-5)),longe:ve(persp,peca(0.1,-60)),grande:ve(persp,peca(2,-60)),
ampliada:ve(persp,peca(0.1,-60,10)),atras:ve(persp,peca(2,30)),sombra:ve(orto,peca(0.1,-60))};
window.HUB_PECAS_TODAS=true;r.comparacao=ve(persp,peca(0.1,-60));window.HUB_PECAS_TODAS=false;return r}"""

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ctx = nav.new_context()
    ctx.add_cookies([{"name": "sessionid", "value": os.environ["HUB_SESSIONID"], "url": BASE}])
    ctx.add_init_script("""for(const n of ["drawElements","drawArrays","drawElementsInstanced","drawArraysInstanced"])
WebGL2RenderingContext.prototype[n]=function(){};""")
    pg = ctx.new_page()

    def abre(caminho):
        pg.goto(BASE + caminho, timeout=240000)
        pg.wait_for_function("!!(window.THREE && window.THREE.Frustum)", timeout=240000)
        pg.wait_for_timeout(500)
        return pg.evaluate(JS)

    r = abre("/jogo-modular/")
    confere("peça pequena e perto continua visível", r["perto"], r)
    confere("peça minúscula ao longe não é desenhada", not r["longe"])
    confere("peça grande ou ampliada ao longe continua visível", r["grande"] and r["ampliada"])
    confere("o que está fora da tela continua fora", not r["atras"])
    confere("sombras não mudam", r["sombra"])
    confere("?pecas=todas/comparação desliga o corte", r["comparacao"])
    confere("com ?pecas=todas nada é cortado", abre("/jogo-modular/?pecas=todas")["longe"])
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
