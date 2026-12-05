"""Mede original x modular no Chromium (Playwright Python) e compara: globais, erros, elementos, canvas.
Uso: python tools/medir_paridade.py <url_original> <url_modular> [saida.json] [espera_s=12]"""
import json, re, sys
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]; saida = sys.argv[3] if len(sys.argv) > 3 else None; espera = int(sys.argv[4]) if len(sys.argv) > 4 else 12
JS = """() => { const padrao = new Set(Object.getOwnPropertyNames(Object.getPrototypeOf(window)).concat(Object.getOwnPropertyNames(window).filter(k => k in window && (typeof window[k] === 'function' && /\\[native code\\]/.test(Function.prototype.toString.call(window[k]))))));
 return { globais: Object.getOwnPropertyNames(window).filter(k => !padrao.has(k) && !/^on/.test(k)).sort(), scripts: document.scripts.length, modulos: [...document.scripts].filter(s => s.type === 'module').length,
 canvas: document.querySelectorAll('canvas').length, three: (window.THREE && window.THREE.REVISION) || null, elementos: document.getElementsByTagName('*').length, ids: document.querySelectorAll('[id]').length, titulo: document.title }; }"""
def medir(p, url):
    pg = p.new_page(viewport={"width": 1280, "height": 720}); erros = []
    norm = lambda t: re.sub(r"0x[0-9a-f]+", "0x<id>", re.sub(r"https?://[^ )]+", "<url>", re.sub(r'directive: "[^"]*"?', 'directive: "<csp>"', t)))[:160]  # M8: o texto da política difere (original x modular) por projeto
    pg.on("pageerror", lambda e: erros.append("pageerror: " + norm(str(e))))
    pg.on("console", lambda m: erros.append(m.type + ": " + norm(m.text)) if m.type in ("error", "warning") else None)
    pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(espera * 1000)
    r = pg.evaluate(JS); r["erros"] = sorted(erros); r["registro"] = pg.evaluate("() => window.HUB_MODULOS ? window.HUB_MODULOS.listar().map(m => ({nome: m.nome, estado: m.estado, ms: m.ms, depende: m.depende})) : null"); pg.close(); return r
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ra = medir(b, A); rb = medir(b, B); b.close()
ga, gb = set(ra["globais"]), set(rb["globais"])
ESPERADO_SO_MODULAR = {"HUB_MODULOS"}   # única global nova do núcleo (Etapa 5)
res = {"original": {k: v for k, v in ra.items() if k != "globais"} | {"n_globais": len(ga)}, "modular": {k: v for k, v in rb.items() if k != "globais"} | {"n_globais": len(gb)},
       "so_original": sorted(ga - gb)[:30], "so_modular": sorted(gb - ga)[:30], "erros_iguais": ra["erros"] == rb["erros"],
       "paridade_ok": not (ga - gb) and (gb - ga) <= ESPERADO_SO_MODULAR and ra["erros"] == rb["erros"] and ra["canvas"] == rb["canvas"] and ra["three"] == rb["three"] and ra["scripts"] == rb["scripts"],
       "so_modular_inesperado": sorted((gb - ga) - ESPERADO_SO_MODULAR)}
print(json.dumps(res, ensure_ascii=False, indent=1)); ok = res["paridade_ok"]
if saida: open(saida, "w", encoding="utf-8").write(json.dumps(res, ensure_ascii=False, indent=1))
sys.exit(0 if ok else 1)
