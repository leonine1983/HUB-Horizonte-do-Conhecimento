"""Etapa 6 (corte 15): camera-principal no jogo modular.
Uso: python testes_e2e/camera_principal.py <url_original> <url_modular>"""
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
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e], f"{rotulo}: sem erro de referência no boot ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/camera-principal.js'); const c = await import('/static/jogo/js/modulos/cena-base.js'); const o = {};
                o.camera = m.camera.isPerspectiveCamera === true && m.camera.fov === 60 && m.camera.near === 0.1 && m.camera.far > 0; // far é ajustado pelo perfil de qualidade do jogo (camera.far = perfil.cameraFar)
                o.rig = m.cameraRig.isGroup === true && m.cameraRig.children.includes(m.camera) && m.cameraRig.parent === c.cena;
                o.constantes = m.TAMANHO_EIXO_PREVIEW_AVATAR === 0.35 && m.PIVOS_EIXOS_PREVIEW_AVATAR.length === 6 && m.PIVOS_EIXOS_PREVIEW_AVATAR[0] === 'grupoTorso';
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("camera", "rig", "constantes"):
                exige(r[k] is True, f"modular: {k}")
            exige("camera-principal:ativo" in r["registro"] and r["registro"][-1] == "modulo-principal:ativo", f"modular: registro termina em {r['registro'][-2:]}")
            exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e], f"modular: sem erro no total ({erros[:2]})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
