"""Etapa 6 (corte 12): estado-construcao no jogo modular (inclui o `+=` reescrito em construcaoRotY).
Uso: python testes_e2e/estado_construcao.py <url_original> <url_modular>"""
import sys, math
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]
falhas = []
def exige(c, msg):
    print(("OK   " if c else "FALHA ") + msg); (None if c else falhas.append(msg))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rotulo, url in (("original", A), ("modular", B)):
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        erros = []; pg.on("pageerror", lambda e, _l=erros: _l.append(str(e)))
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(10000)
        # o botão de girar existe nos dois; clicar não pode lançar erro (no original o handler faz `construcaoRotY += Math.PI/4`)
        pg.evaluate("() => { const g = document.getElementById('bc-girar'); g.click(); g.click(); }"); pg.wait_for_timeout(300)
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e or "Assignment to constant" in e], f"{rotulo}: sem erro de referência após girar ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/estado-construcao.js'); const o = {};
                o.doisCliques = m.construcaoRotY;   // 2 cliques de +π/4 (o clique é o `+=` reescrito)
                document.getElementById('bc-girar').click(); o.tresCliques = m.construcaoRotY;
                const g0 = m.construcaoGrade; document.getElementById('bc-grade').click(); o.gradeAlternou = (m.construcaoGrade === !g0); document.getElementById('bc-grade').click(); o.gradeVolta = (m.construcaoGrade === g0);
                o.setters = (m.trocarConstrucaoAtiva(true) === true && m.construcaoAtiva === true && m.trocarConstrucaoItem('i') === 'i' && m.construcaoItem === 'i' && m.trocarConstrucaoUidOrigem(7) === 7 && m.construcaoUidOrigem === 7
                    && m.trocarConstrucaoColidindo(true) === true && m.trocarConstrucaoFantasma('f') === 'f' && m.construcaoFantasma === 'f');
                m.trocarConstrucaoAtiva(false); m.trocarConstrucaoItem(null); m.trocarConstrucaoUidOrigem(null); m.trocarConstrucaoColidindo(false); m.trocarConstrucaoFantasma(null); m.trocarConstrucaoRotY(0); m.trocarConstrucaoGrade(g0);
                o.restaura = (m.construcaoAtiva === false && m.construcaoItem === null && m.construcaoFantasma === null && m.construcaoUidOrigem === null && m.construcaoRotY === 0 && m.construcaoColidindo === false);
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            exige(abs(r["doisCliques"] - 2 * math.pi / 4) < 1e-9, f"modular: 2 cliques em #bc-girar -> construcaoRotY = π/2 ({r['doisCliques']:.6f})")
            exige(abs(r["tresCliques"] - 3 * math.pi / 4) < 1e-9, f"modular: 3º clique -> 3π/4 ({r['tresCliques']:.6f})")
            for k in ("gradeAlternou", "gradeVolta", "setters", "restaura"):
                exige(r[k] is True, f"modular: {k}")
            exige("estado-construcao:ativo" in r["registro"] and r["registro"][-1] == "modulo-principal:ativo", f"modular: registro {r['registro']}")
            exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e], f"modular: sem erro no total ({erros[:2]})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
