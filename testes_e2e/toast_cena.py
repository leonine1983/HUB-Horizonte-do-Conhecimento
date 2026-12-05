"""Etapa 6 (cortes 4 e 5): cena-base e toast no jogo modular, comparados ao original.
Uso: python testes_e2e/toast_cena.py <url_original> <url_modular>"""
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
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(9000)
        # toast pela global (passa pelos wrappers de runtime instalados no boot: HUB_MQ4/HUB_MQ6/HUB_TVR)
        r = pg.evaluate("""() => { const el = document.getElementById('toast-notificacao'); window.mostrarToast('marca-toast-etapa6');
            const t1 = el && el.textContent, a1 = el && el.classList.contains('ativo');
            if (typeof window.mostrarToastAnimado === 'function') window.mostrarToastAnimado('marca-animado-etapa6');
            return { existe: !!el, t1, a1, t2: el && el.textContent, pulsar: el && el.classList.contains('pulsar') }; }""")
        exige(r["existe"] and r["a1"], f"{rotulo}: mostrarToast ativa o elemento")
        exige(r["t1"] == "marca-toast-etapa6", f"{rotulo}: texto do toast ({r['t1']!r})")
        pg.wait_for_timeout(4800)
        exige(pg.evaluate("() => !document.getElementById('toast-notificacao').classList.contains('ativo')"), f"{rotulo}: toast some após o timer")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const t = await import('/static/jogo/js/modulos/toast.js'); const c = await import('/static/jogo/js/modulos/cena-base.js'); const o = {};
                o.cena = (c.cena instanceof window.THREE.Scene) && (c.cenaInterior instanceof window.THREE.Scene) && c.cena !== c.cenaInterior;
                o.interior = (c.cenaInterior.children.length >= 2);
                const orig = t.mostrarToast; let n = 0; const ret = t.trocarMostrarToast(function(){ n++; }); t.mostrarToast('x');
                o.troca = (n === 1 && t.mostrarToast !== orig && typeof ret === 'function'); t.trocarMostrarToast(orig); o.restaura = (t.mostrarToast === orig);
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("cena", "interior", "troca", "restaura"):
                exige(r[k] is True, f"modular: {k}")
            exige("cena-base:ativo" in r["registro"] and "toast:ativo" in r["registro"], f"modular: registro {r['registro']}")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
