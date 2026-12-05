"""Etapa 6 (cortes 6 e 7): estado-interior e avatar-grupo no jogo modular, comparados ao original.
Uso: python testes_e2e/estado_interior.py <url_original> <url_modular>"""
import sys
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
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(9000)
        r = pg.evaluate("""() => { const g = window.grupoAvatar; return { existe: !!g, ehGrupo: !!g && g instanceof window.THREE.Group,
            filhos: g ? g.children.length : -1, naCena: !!g && !!g.parent }; }""")
        exige(r["existe"] and r["ehGrupo"], f"{rotulo}: window.grupoAvatar é um THREE.Group")
        exige(r["filhos"] > 0, f"{rotulo}: avatar montado ({r['filhos']} filhos diretos)")
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e], f"{rotulo}: sem ReferenceError/TDZ ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/estado-interior.js'); const a = await import('/static/jogo/js/modulos/avatar-grupo.js'); const o = {};
                o.inicial = (m.dentroDeCasa === null && m.grupoSalaAtual === null && Array.isArray(m.entidadesInterior) && m.entidadesInterior.length === 0);
                o.mesmoAvatar = (a.grupoAvatar === window.grupoAvatar);
                const d0 = m.dentroDeCasa, g0 = m.grupoSalaAtual, e0 = m.entidadesInterior;
                const rd = m.trocarDentroDeCasa({ uid: 't' }), rg = m.trocarGrupoSalaAtual('G'), re = m.trocarEntidadesInterior([1, 2]);
                o.troca = (m.dentroDeCasa && m.dentroDeCasa.uid === 't' && m.grupoSalaAtual === 'G' && m.entidadesInterior.length === 2);
                o.devolve = (rd.uid === 't' && rg === 'G' && re.length === 2);
                m.trocarDentroDeCasa(d0); m.trocarGrupoSalaAtual(g0); m.trocarEntidadesInterior(e0);
                o.restaura = (m.dentroDeCasa === d0 && m.grupoSalaAtual === g0 && m.entidadesInterior === e0);
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("inicial", "mesmoAvatar", "troca", "devolve", "restaura"):
                exige(r[k] is True, f"modular: {k}")
            exige("estado-interior:ativo" in r["registro"] and "avatar-grupo:ativo" in r["registro"], f"modular: registro {r['registro']}")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
