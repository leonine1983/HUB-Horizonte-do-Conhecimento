"""Servidor local SEM Django, só para testes de navegador (paridade). Imita as rotas:
/jogo/ -> jogo_original/HUB_ECO_E33_leve.html · /jogo-modular/ -> apps/hub/jogo_modular/index.html · /static/... -> static/
Uso: python tools/servir_local.py [porta]  (padrão 8780). Não é para produção."""
import http.server, mimetypes, pathlib, sys
RAIZ = pathlib.Path(__file__).resolve().parent.parent
ROTAS = {"/jogo/": RAIZ / "jogo_original/HUB_ECO_E33_leve.html", "/jogo-modular/": RAIZ / "apps/hub/jogo_modular/index.html"}
mimetypes.add_type("text/javascript", ".js"); mimetypes.add_type("audio/mpeg", ".mp3")
class H(http.server.BaseHTTPRequestHandler):
    def do_HEAD(s): s.do_GET(head=True)
    def do_GET(s, head=False):
        p = s.path.split("?")[0].split("#")[0]
        f = ROTAS.get(p) or (RAIZ / p.lstrip("/") if p.startswith("/static/") else None)
        if not f or not f.is_file() or RAIZ / "static" not in f.resolve().parents and f not in ROTAS.values():
            s.send_response(404); s.end_headers(); return
        d = f.read_bytes(); s.send_response(200)
        s.send_header("Content-Type", "text/html; charset=utf-8" if f.suffix == ".html" else (mimetypes.guess_type(f.name)[0] or "application/octet-stream"))
        s.send_header("Content-Length", str(len(d))); s.send_header("Cache-Control", "no-cache"); s.end_headers()
        if not head: s.wfile.write(d)
    def log_message(s, *a): pass
if __name__ == "__main__":
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8780
    http.server.ThreadingHTTPServer(("127.0.0.1", porta), H).serve_forever()
