"""M8: mede violações de CSP no jogo real. Uso: python tools/medir_csp.py <url_pagina> <saida.json> [segundos=12]
Injeta cada política candidata como Content-Security-Policy-Report-Only na resposta do documento e coleta `securitypolicyviolation`."""
import json, sys, time
from playwright.sync_api import sync_playwright
URL, SAIDA = sys.argv[1], sys.argv[2]; ESPERA = float(sys.argv[3]) if len(sys.argv) > 3 else 12
BASE = {"default-src": ["'self'"], "style-src": ["'self'", "'unsafe-inline'"], "img-src": ["'self'", "data:", "blob:"], "media-src": ["'self'", "data:", "blob:"],
        "font-src": ["'self'", "data:"], "connect-src": ["'self'", "data:", "blob:"], "worker-src": ["'self'", "blob:"], "object-src": ["'none'"],
        "base-uri": ["'self'"], "form-action": ["'self'"], "frame-ancestors": ["'self'"]}
def pol(script): return "; ".join(f"{k} {' '.join(v)}" for k, v in {**BASE, "script-src": script}.items())
CAND = {"P0_atual(inline+eval+blob)": pol(["'self'", "'unsafe-inline'", "'unsafe-eval'", "blob:"]),
        "P1_sem_eval": pol(["'self'", "'unsafe-inline'", "blob:"]),
        "P2_sem_inline": pol(["'self'", "'unsafe-eval'", "blob:"]),
        "P3_estrita(self)": pol(["'self'"])}
INIT = "window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push({d:e.effectiveDirective,b:(e.blockedURI||'').slice(0,60),s:(e.sample||'').slice(0,40)}));"
import os
REAL = os.environ.get("CSP_REAL") == "1"  # 1 = não injeta política: mede o cabeçalho REAL do servidor (DJANGO_CSP=report-only|enforce)
if REAL: CAND = {"cabecalho_real_do_servidor": None}
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for nome, politica in CAND.items():
        pg = b.new_page(viewport={"width": 1280, "height": 720}); pg.add_init_script(INIT)
        def fabrica(politica):
            def h(route):  # fábrica: o Playwright pode passar (route, request); argumento com padrão seria sobrescrito
                r = route.fetch(); hd = dict(r.headers); hd.pop("content-security-policy", None); hd["content-security-policy-report-only"] = politica
                route.fulfill(response=r, headers=hd)
            return h
        if not REAL: pg.route(lambda u: u.rstrip("/") == URL.rstrip("/"), fabrica(politica))
        pg.goto(URL, wait_until="load", timeout=120000); time.sleep(ESPERA)
        v = pg.evaluate("window.__csp"); pg.close()
        por = {}
        for x in v: k = x["d"] + " <- " + (x["b"] or "(inline/eval)"); por[k] = por.get(k, 0) + 1
        res[nome] = {"total": len(v), "por_diretiva": dict(sorted(por.items(), key=lambda kv: -kv[1])[:12])}
        print(nome, "violações:", len(v)); [print("   ", k, n) for k, n in list(res[nome]["por_diretiva"].items())[:6]]
    b.close()
json.dump({"url": URL, "politicas": CAND, "resultado": res}, open(SAIDA, "w"), indent=1, ensure_ascii=False)
