"""HUB-007: quando o servidor recusa o save (400/413), o jogador é avisado e o envio não fica em laço.

Não precisa do Django: carrega static/conta/saves.js numa página mínima e simula as respostas de /jogo/save/.
Uso: python testes_e2e/saves_recusa.py   (requer o pacote playwright com o Chromium instalado)
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

SAVES_JS = (pathlib.Path(__file__).resolve().parent.parent / "static" / "conta" / "saves.js").read_text(encoding="utf-8")
BASE = "http://hub.teste"
CFG = {"usuario": 1, "nome": "Teste", "csrf": "x", "url": "/jogo/save/", "sair": "/sair/", "saves": {},
       "barra": {"html": "", "css": "/barra.css", "js": "/barra.js"}}
PAGINA = (f'<!doctype html><meta charset="utf-8"><script id="hz-conta" type="application/json">{json.dumps(CFG)}</script>'
          '<script src="/saves.js"></script><body></body>')
falhas = []


def conferir(nome, ok, detalhe=""):
    print(("OK   " if ok else "FALHA") + f" {nome} {detalhe}")
    if not ok:
        falhas.append(nome)


def cenario(navegador, status):
    pagina, envios = navegador.new_page(), []

    def rota(r):
        caminho = r.request.url.removeprefix(BASE)
        if caminho == "/jogo/":
            return r.fulfill(content_type="text/html", body=PAGINA)
        if caminho == "/saves.js":
            return r.fulfill(content_type="application/javascript", body=SAVES_JS)
        if caminho == "/jogo/save/":
            corpo = r.request.post_data_json
            envios.append(corpo)
            resposta = {"versoes": {i["chave"]: i["base"] + 1 for i in corpo["itens"]}, "conflitos": []}
            return r.fulfill(status=status, content_type="application/json",
                             body=json.dumps(resposta if status == 200 else {"erro": "x"}))
        return r.fulfill(status=404, body="")

    pagina.route("**/*", rota)
    pagina.clock.install()
    pagina.goto(BASE + "/jogo/")
    pagina.evaluate("localStorage.setItem('progresso', 'nivel-3')")
    for _ in range(8):  # 80 s simulados, com tempo real para as respostas chegarem
        pagina.clock.run_for(10_000)
        pagina.wait_for_timeout(100)
    aviso = pagina.locator("body > a")
    texto = aviso.first.inner_text() if aviso.count() else ""
    fila = pagina.evaluate("""() => { const real = Object.getOwnPropertyDescriptor(Window.prototype, 'localStorage');
        const f = document.createElement('iframe'); document.body.appendChild(f);
        return f.contentWindow.localStorage.getItem('hz:1:p:progresso'); }""")

    if status in (400, 413):
        conferir(f"{status}: avisa o jogador", "só neste aparelho" in texto, repr(texto))
        conferir(f"{status}: aviso anunciado a leitor de tela", aviso.count() == 1 and aviso.get_attribute("role") == "alert")
        conferir(f"{status}: um único envio", len(envios) == 1, f"({len(envios)} envios)")
        conferir(f"{status}: fila local preservada", bool(fila) and "nivel-3" in fila, repr(fila))
        pagina.evaluate("localStorage.setItem('progresso', 'nivel-4')")
        pagina.clock.run_for(20_000)
        pagina.wait_for_timeout(100)
        conferir(f"{status}: não volta a enviar após nova mudança", len(envios) == 1, f"({len(envios)} envios)")
    elif status == 200:
        conferir("200: salva sem aviso", len(envios) == 1 and aviso.count() == 0 and fila is None, f"({len(envios)} envios)")
    else:
        conferir(f"{status}: continua tentando, sem aviso", len(envios) > 1 and aviso.count() == 0, f"({len(envios)} envios)")
    pagina.close()


with sync_playwright() as p:
    navegador = p.chromium.launch()
    for codigo in (413, 400, 200, 500):
        cenario(navegador, codigo)
    navegador.close()
sys.exit(1 if falhas else 0)
