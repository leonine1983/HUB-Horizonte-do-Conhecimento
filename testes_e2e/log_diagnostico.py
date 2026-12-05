"""Etapa 6 (corte 1): o log de diagnóstico continua funcionando no jogo modular, igual ao original.
Uso: python testes_e2e/log_diagnostico.py <url_original> <url_modular> [origem_estaticos]
Verifica: sessão registrada, espelho do console, persistência em localStorage, setters do módulo (binding vivo)."""
import json, sys
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]
CH = "zonas_conhecimento_log_diagnostico_v1"
def ler(pg):
    return pg.evaluate("(ch) => JSON.parse(localStorage.getItem(ch) || '[]')", CH)
falhas = []
def exige(c, msg):
    print(("OK   " if c else "FALHA ") + msg); (None if c else falhas.append(msg))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rotulo, url in (("original", A), ("modular", B)):
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(8000)
        pg.evaluate("() => console.log('marca-etapa6-log')"); pg.evaluate("() => console.warn('marca-etapa6-warn')")
        pg.wait_for_timeout(6500)  # setInterval de 5 s persiste
        e = ler(pg)
        exige(any(x["tipo"] == "sessao" and "NOVA SESSÃO" in x["msg"] for x in e), f"{rotulo}: sessão registrada")
        exige(any(x["tipo"] == "log" and x["msg"] == "marca-etapa6-log" for x in e), f"{rotulo}: console.log espelhado e salvo")
        exige(any(x["tipo"] == "warn" and x["msg"] == "marca-etapa6-warn" for x in e), f"{rotulo}: console.warn espelhado e salvo")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/log-diagnostico.js');
                const antes = m.logDiagnostico.length;
                m.redefinirLogDiagnostico([{ hora: 'x', tSessao: 0, tipo: 'sessao', msg: '=== LOG LIMPO MANUALMENTE ===' }]);
                m.marcarLogDiagnosticoPendente(true); m.salvarLogDiagnosticoSeNecessario();
                return { antes, depois: m.logDiagnostico.length, salvo: JSON.parse(localStorage.getItem('%s')).length };
            }""" % CH)
            exige(r["antes"] > 1 and r["depois"] >= 1 and r["depois"] < r["antes"], f"modular: setter troca o binding vivo ({r})")
            exige(r["salvo"] == r["depois"], "modular: setter de pendência leva à persistência")
            reg = pg.evaluate("() => window.HUB_MODULOS.listar().map(m => m.nome + ':' + m.estado)")
            exige("log-diagnostico:ativo" in reg, f"modular: registro mostra log-diagnostico ativo ({reg})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
