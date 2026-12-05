#!/usr/bin/env python3
"""Prévia da Home imersiva SEM Django (ambiente sem rede): renderiza os templates com Jinja2, serve static/ e
fotografa com Chromium (WebGL por software). Reaproveita a view real (apps/site_publico/views.py) e a CSP real do site
(config/seguranca.CSP_SITE), aplicada em modo ENFORCE para provar que nada viola `script-src 'self'`.

Uso:  python tools/previa_imersiva.py capturar etapa-04      -> previa/imersivo/etapa-04-*.png
      python tools/previa_imersiva.py servir                 -> http://127.0.0.1:8765/
Dependências: jinja2, playwright (+ chromium). Não substitui `manage.py test`.
"""
import html, http.server, importlib.util, json, mimetypes, re, sys, threading, types
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PORTA = 8765


def _stubs_django():
    """Módulos mínimos de Django para importar a view real e a CSP."""
    def mod(nome, **attrs):
        m = types.ModuleType(nome); m.__dict__.update(attrs); sys.modules[nome] = m; return m
    capturado = {}
    mod("django"); mod("django.shortcuts", render=lambda req, tpl, ctx=None: capturado.update(tpl=tpl, ctx=ctx or {}) or capturado)
    mod("django.views"); mod("django.views.decorators"); mod("django.views.decorators.http", require_GET=lambda f: f)
    mod("django.conf", settings=types.SimpleNamespace(BASE_DIR=RAIZ, CSP_MODO="enforce"))
    return capturado


def _carregar(caminho, nome):
    s = importlib.util.spec_from_file_location(nome, RAIZ / caminho); m = importlib.util.module_from_spec(s)
    sys.modules[nome] = m; s.loader.exec_module(m); return m


def contexto():
    cap = _stubs_django()
    pkg = types.ModuleType("apps"); pkg.__path__ = [str(RAIZ / "apps")]; sys.modules["apps"] = pkg
    sp = types.ModuleType("apps.site_publico"); sp.__path__ = [str(RAIZ / "apps/site_publico")]; sys.modules["apps.site_publico"] = sp
    _carregar("apps/site_publico/conteudo.py", "apps.site_publico.conteudo")
    sp.conteudo = sys.modules["apps.site_publico.conteudo"]
    views = _carregar("apps/site_publico/views.py", "apps.site_publico.views")
    views.inicio(types.SimpleNamespace())
    csp = _carregar("config/seguranca.py", "seg").CSP_SITE
    return cap["ctx"], csp


def _django_para_jinja(src):
    src = re.sub(r"{%\s*load [^%]*%}", "", src)
    src = re.sub(r"{%\s*static\s+([^%]+?)\s*%}", r"{{ static(\1) }}", src)
    src = re.sub(r"{%\s*url\s+'([^']+)'\s*%}", r"{{ url('\1') }}", src)
    src = re.sub(r'{%\s*now\s+"Y"\s*%}', "2026", src)
    src = re.sub(r"{{\s*(\w+)\|json_script:\"([^\"]+)\"\s*}}", r'{{ json_script(\1, "\2") }}', src)
    return (src.replace("forloop.counter0", "loop.index0").replace("forloop.counter", "loop.index")
               .replace("forloop.first", "loop.first").replace("forloop.last", "loop.last"))


def renderizar():
    import jinja2
    ctx, csp = contexto()

    class Carregador(jinja2.FileSystemLoader):
        def get_source(self, env, nome):
            s, f, u = super().get_source(env, nome); return _django_para_jinja(s), f, u

    env = jinja2.Environment(loader=Carregador([str(RAIZ / "templates"), str(RAIZ / "apps/site_publico/templates/site_publico")]), autoescape=True)
    env.globals.update(
        static=lambda p: "/static/" + p,
        url=lambda n: {"site_publico:inicio": "/", "hub:jogo": "/jogo/"}[n],
        json_script=lambda d, i: jinja2.utils.markupsafe.Markup(
            f'<script id="{i}" type="application/json">{json.dumps(d, ensure_ascii=False).replace("<", chr(92) + "u003C")}</script>'))
    return env.get_template("home.html").render(**ctx).encode(), csp


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def do_GET(self):
        caminho = self.path.split("?")[0]
        if caminho == "/":
            corpo, csp = renderizar(); tipo = "text/html; charset=utf-8"
            cab = {"Content-Security-Policy": csp}
        elif caminho == "/jogo/":
            corpo, tipo, cab = "<h1>Jogo (stub da prévia)</h1>".encode(), "text/html; charset=utf-8", {}
        elif caminho.startswith("/static/") and (RAIZ / caminho[1:]).is_file():
            p = RAIZ / caminho[1:]; corpo = p.read_bytes(); tipo = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
            if p.suffix == ".js": tipo = "text/javascript"
            cab = {}
        else:
            self.send_error(404); return
        self.send_response(200); self.send_header("Content-Type", tipo); self.send_header("Content-Length", str(len(corpo)))
        for k, v in cab.items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(corpo)


def servir(bloquear=False):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), H)
    t = threading.Thread(target=srv.serve_forever, daemon=True); t.start(); return srv


ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"]


def capturar(prefixo, extra=""):
    from playwright.sync_api import sync_playwright
    srv = servir(); saida = RAIZ / "previa/imersivo"; saida.mkdir(parents=True, exist_ok=True); relatorio = {"erros": [], "csp": [], "arquivos": []}
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        for nome, vw, vh, mobile in (("desktop", 1440, 900, False), ("mobile", 390, 844, True)):
            ctx = b.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=1, is_mobile=mobile, has_touch=mobile)
            pg = ctx.new_page()
            pg.on("console", lambda m, n=nome: relatorio["erros"].append(f"[{n}] {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e, n=nome: relatorio["erros"].append(f"[{n}] PAGEERROR {e}"))
            pg.goto(f"http://127.0.0.1:{PORTA}/{extra}", wait_until="load"); pg.wait_for_timeout(4500)
            relatorio[f"cena_{nome}"] = pg.evaluate("document.querySelector('.viagem').dataset.cena || 'sem-3d'")
            pg.mouse.move(vw * .62, vh * .4) if not mobile else None
            for i in range(5):                                   # uma captura por vista/slide
                pg.evaluate("window.scrollTo(0,0)"); pg.evaluate(f"document.querySelectorAll('.ponto')[{i}].click()"); pg.wait_for_timeout(3600); pg.evaluate("window.scrollTo(0,0)")
                f = saida / f"{prefixo}-{nome}-hero-{i + 1}.png"; pg.screenshot(path=str(f)); relatorio["arquivos"].append(f.name)
            pg.evaluate("document.querySelectorAll('.ponto')[0].click()"); pg.wait_for_timeout(3200)
            altura = pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, altura, 400): pg.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})"); pg.wait_for_timeout(320)    # dispara a revelação
            pg.evaluate("window.scrollTo({top:0,behavior:'instant'})"); pg.wait_for_timeout(700)
            f = saida / f"{prefixo}-{nome}-pagina-completa.png"; pg.screenshot(path=str(f), full_page=True); relatorio["arquivos"].append(f.name)
            ctx.close()
        b.close()
    srv.shutdown()
    (saida / f"{prefixo}-relatorio.json").write_text(json.dumps(relatorio, ensure_ascii=False, indent=2))
    print(json.dumps(relatorio, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "capturar"
    if cmd == "servir":
        servir(); print(f"http://127.0.0.1:{PORTA}/"); threading.Event().wait()
    else:
        capturar(sys.argv[2] if len(sys.argv) > 2 else "teste")
