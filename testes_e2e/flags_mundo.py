"""Etapa 6 (cortes 10 e 11): flags-paineis e estado-mundo-dinamica no jogo modular.
Uso: python testes_e2e/flags_mundo.py <url_original> <url_modular>"""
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
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(10000)
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e], f"{rotulo}: sem ReferenceError/TDZ ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const f = await import('/static/jogo/js/modulos/flags-paineis.js'); const m = await import('/static/jogo/js/modulos/estado-mundo-dinamica.js'); const o = {};
                const FL = ['mapaAberto','galeriaAberta','editorAvatarAberto','seletorPortalAberto','quizAberto','modoEditarAtivo'];
                o.flagsFalsas = FL.every(n => f[n] === false);
                o.mundoInicial = (m.dentroMundoDinamica === false && m.avatarMundoDinamica === null && m.modoCameraMundoDinamica === 'terceira');
                const ok = [];
                for (const n of FL) { const set = f['trocar' + n[0].toUpperCase() + n.slice(1)]; const v = set(true); ok.push(v === true && f[n] === true); set(false); ok.push(f[n] === false); }
                o.settersFlags = ok.every(Boolean);
                const r1 = m.trocarModoCameraMundoDinamica('vr'), r2 = m.trocarDentroMundoDinamica(true), r3 = m.trocarAvatarMundoDinamica('X');
                o.settersMundo = (r1 === 'vr' && m.modoCameraMundoDinamica === 'vr' && m.dentroMundoDinamica === true && m.avatarMundoDinamica === 'X');
                m.trocarModoCameraMundoDinamica('terceira'); m.trocarDentroMundoDinamica(false); m.trocarAvatarMundoDinamica(null);
                o.restaura = (m.modoCameraMundoDinamica === 'terceira' && m.dentroMundoDinamica === false && m.avatarMundoDinamica === null);
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("flagsFalsas", "mundoInicial", "settersFlags", "settersMundo", "restaura"):
                exige(r[k] is True, f"modular: {k}")
            exige("flags-paineis:ativo" in r["registro"] and "estado-mundo-dinamica:ativo" in r["registro"] and r["registro"][-1] == "modulo-principal:ativo", f"modular: registro {r['registro']}")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
