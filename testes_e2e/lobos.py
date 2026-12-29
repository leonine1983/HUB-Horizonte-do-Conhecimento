# Lobos no navegador (versão modular): andam na velocidade certa mesmo longe, voltam a notar o jogador e avisam a matilha.
# Uso: HUB_SESSIONID=... python testes_e2e/lobos.py http://127.0.0.1:8000
# O teste expõe variáveis internas acrescentando uma linha ao módulo só dentro deste navegador.
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
EXTRA = "\nwindow.__ia={get l(){return lobosSelvagens},get t(){return tempoTotal},get i(){return indiosCacadores},spawn:()=>criarMatilhaLobos().lobos.forEach(l=>lobosSelvagens.push(l)),av:grupoAvatar};\n"
falhas = []


def confere(nome, ok, extra=""):
    print(("ok    " if ok else "FALHA ") + nome, extra, flush=True)
    if not ok:
        falhas.append(nome)


def rota(r):
    resposta = r.fetch()
    r.fulfill(response=resposta, body=resposta.text() + EXTRA)


# o jogo desfaz saltos de um lobo, então o teste move o jogador; o jogador anda armado para o lobo não se acalmar
PREPARAR = """()=>{const I=window.__ia;
const par=()=>{for(const a of I.l)for(const b of a.matilha.lobos){const d=a.obj.position.distanceTo(b.obj.position);if(a!==b&&d>8&&d<12)return [a,b]}};
for(let i=0;i<30&&!par();i++)I.spawn();[window.__w,window.__o]=par();
window.__armar=()=>{window.estadoJogador.armaEquipada=window.estadoJogador.armaEquipada||'teste';window.estadoJogador.vida=window.estadoJogador.vidaMax};
setInterval(window.__armar,50)}"""
# jogador a 14 de quem vê, do lado oposto ao companheiro (que assim fica fora do próprio alcance de visão)
AVISAR = """()=>{const I=window.__ia,w=window.__w,o=window.__o,p=w.obj.position;
// só os dois: um terceiro lobo poderia rosnar primeiro e mudar o que está sendo medido
for(const x of w.matilha.lobos.slice())if(x!==w&&x!==o){w.matilha.lobos.splice(w.matilha.lobos.indexOf(x),1);I.l.splice(I.l.indexOf(x),1)}
for(const x of w.matilha.lobos){x.estado='territorial';x.fome=0;x.confianca=0}
w.matilha.agressividade=0.5;const v=p.clone().sub(o.obj.position);v.y=0;v.normalize();
I.av.position.x=p.x+v.x*14;I.av.position.z=p.z+v.z*14;window.__armar()}"""
# o lobo ainda está voltando, mas já dentro do território, com o jogador perto
VOLTAR = """()=>{const I=window.__ia,w=window.__w,p=w.obj.position;w.matilha.centro.set(p.x,0,p.z);
w.origem.set(p.x-12,p.y,p.z);w.estado='retornando';w.fome=0;I.av.position.x=p.x+9;I.av.position.z=p.z;window.__armar()}"""
PATRULHAR = """([d,lado])=>{const I=window.__ia,w=window.__w,p=w.obj.position;I.i.length=0;// sem caçadores por perto: eles também são ameaça
w.matilha.centro.set(p.x,0,p.z);w.origem.copy(p);
w.estado='territorial';w.fome=0;w.timerDecisao=999;w.alvo=p.clone();w.alvo.x+=lado[0]*40;w.alvo.z+=lado[1]*40;
I.av.position.x=p.x+d;I.av.position.z=p.z;window.__p=[p.x,p.z];window.__g=I.t}"""
LER = """()=>{const w=window.__w,a=Math.hypot(w.obj.position.x-window.__p[0],w.obj.position.z-window.__p[1]),s=window.__ia.t-window.__g;
return {estado:w.estado,andou:+a.toFixed(2),segundos:+s.toFixed(2),porSegundo:+(a/s).toFixed(2)}}"""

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

    pg.evaluate(PREPARAR)
    pg.wait_for_timeout(500)
    pg.evaluate(AVISAR)
    pg.wait_for_function("()=>['perseguindo','atacar'].includes(window.__w.estado)", timeout=60000, polling=50)
    r = pg.evaluate("()=>({lobo:window.__w.estado,companheiro:window.__o.estado})")
    confere("o companheiro que não viu o jogador é avisado", r["companheiro"] != "territorial", r)
    pg.evaluate(VOLTAR)
    pg.wait_for_timeout(1500)
    r = pg.evaluate("()=>({estado:window.__w.estado})")
    confere("voltando ao território, nota o jogador próximo", r["estado"] in ("alerta", "perseguindo", "atacar"), r)
    for d in (25, 65):
        for lado in ([-1, 0], [0, 1], [0, -1]):  # uma pedra ou árvore pode barrar um dos lados
            pg.evaluate(PATRULHAR, [d, lado])
            pg.wait_for_timeout(7000)
            r = pg.evaluate(LER)
            if r["porSegundo"] > 1.0:
                break
        confere(f"com o jogador a {d}, patrulha na velocidade normal", r["porSegundo"] > 1.0, r)
    confere("sem erros de página", not erros, erros[:3])
    nav.close()
print("falhas:", falhas)
sys.exit(1 if falhas else 0)
