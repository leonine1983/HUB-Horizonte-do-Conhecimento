"""Etapa 6 (corte 14): estado-editor-avatar no jogo modular (editorAvatarObj com setter).
Uso: python testes_e2e/estado_editor_avatar.py <url_original> <url_modular>"""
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
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e or "Assignment to constant" in e], f"{rotulo}: sem erro de referência no boot ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/estado-editor-avatar.js'); const o = {};
                o.inicial = m.editorAvatarObj === null;
                const x = {a: 1}; o.setter = (m.trocarEditorAvatarObj(x) === x && m.editorAvatarObj === x);
                m.trocarEditorAvatarObj(null); o.restaura = m.editorAvatarObj === null;
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("inicial", "setter", "restaura"):
                exige(r[k] is True, f"modular: {k}")
            exige("estado-editor-avatar:ativo" in r["registro"] and r["registro"][-1] == "modulo-principal:ativo", f"modular: registro termina em {r['registro'][-2:]}")
            print("NOTA  NÃO PROVADO em execução: abrir o Editor de Avatar (as 2 reatribuições em 82199/82212 só rodam ao abrir a prévia; coberto estaticamente nos testes Django)")
            exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e], f"modular: sem erro no total ({erros[:2]})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
