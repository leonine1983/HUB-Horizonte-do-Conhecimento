"""Etapa 7 (C): cobertura de JS no boot do jogo modular, por arquivo.
Uso: python tools/medir_cobertura_boot.py <url_modular> <saida.json> [segundos_apos_load=12]
Conta bytes de funções/blocos EXECUTADOS (cobertura de bloco do V8) vs tamanho do arquivo."""
import json, sys, time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

URL, SAIDA = sys.argv[1], sys.argv[2]
ESPERA = float(sys.argv[3]) if len(sys.argv) > 3 else 12
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    cdp = pg.context.new_cdp_session(pg)
    cdp.send("Profiler.enable"); cdp.send("Profiler.startPreciseCoverage", {"callCount": False, "detailed": True})
    pg.goto(URL, wait_until="load", timeout=120000); time.sleep(ESPERA)
    cob = cdp.send("Profiler.takePreciseCoverage")["result"]
    b.close()
linhas = []
for s in cob:
    u = s["url"]
    if "/static/jogo/js/" not in u: continue
    # intervalos NÃO executados (count==0) dentro do escopo; o resto conta como executado
    tam = 0; nao = []
    for f in s["functions"]:
        for r in f["ranges"]:
            tam = max(tam, r["endOffset"])
            if r["count"] == 0: nao.append((r["startOffset"], r["endOffset"]))
    nao.sort(); fund = []
    for a, c in nao:  # união dos intervalos
        if fund and a <= fund[-1][1]: fund[-1][1] = max(fund[-1][1], c)
        else: fund.append([a, c])
    inex = sum(c - a for a, c in fund)
    linhas.append({"arquivo": urlparse(u).path.split("/js/")[-1], "bytes": tam, "executado": tam - inex, "pct_exec": round(100 * (tam - inex) / tam, 1) if tam else 0})
linhas.sort(key=lambda x: -x["bytes"])
tot = sum(l["bytes"] for l in linhas); ex = sum(l["executado"] for l in linhas)
json.dump({"url": URL, "espera_s": ESPERA, "total_bytes": tot, "executado_bytes": ex, "arquivos": linhas}, open(SAIDA, "w"), indent=1)
print(f"JS do jogo: {tot/1e6:.2f} MB; executado no boot: {ex/1e6:.2f} MB ({100*ex/tot:.1f}%)")
for l in linhas[:12]: print(f"{l['bytes']:>9}  exec {l['pct_exec']:>5}%  {l['arquivo']}")
print("módulos com <5% executado e >20 KB:", [(l['arquivo'], l['bytes']//1024) for l in linhas if l['pct_exec'] < 5 and l['bytes'] > 20480])
